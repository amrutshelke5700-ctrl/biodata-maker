const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash-lite';
const FALLBACK_GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
];
const TTS_GEMINI_MODEL = 'gemini-3.8-flash-lite-tts';
const PODCAST_TTS_GEMINI_MODEL = 'gemini-3.8-flash-tts';
const FALLBACK_TTS_MODELS = [TTS_GEMINI_MODEL, PODCAST_TTS_GEMINI_MODEL];

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function isRetryableGeminiFailure(status, message) {
  if ([404, 429, 500, 502, 503, 504].includes(Number(status))) {
    return true;
  }
  const lower = String(message || '').toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota') ||
    lower.includes('try again') ||
    lower.includes('temporarily')
  );
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function getApiKey(env) {
  const candidate = (env?.GEMINI_API_KEY || '').trim();
  if (!candidate || candidate === 'MY_GEMINI_API_KEY') return '';
  return candidate;
}

function normalizeAction(raw) {
  return String(raw || '')
    .trim()
    .replace(/^\/+/, '')
    .replace(/^api\//i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function normalizeHexColor(val, fallback) {
  if (typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

function formatSecondsTimestamp(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseTimestampSeconds(ts) {
  const parts = String(ts || '')
    .trim()
    .split(':')
    .map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function stripJsonCodeFence(raw) {
  let text = String(raw || '').trim();
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    text = fencedMatch[1].trim();
  } else {
    text = text
      .replace(/^```(?:json)?\s*/gi, '')
      .replace(/\s*```$/gi, '')
      .replace(/```json\s*/gi, '')
      .replace(/```/g, '')
      .trim();
  }
  return text;
}

function parseJsonStrict(raw, fallbackMsg) {
  const cleaned = stripJsonCodeFence(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstObj = cleaned.indexOf('{');
    const lastObj = cleaned.lastIndexOf('}');
    const firstArr = cleaned.indexOf('[');
    const lastArr = cleaned.lastIndexOf(']');
    const candidates = [];
    if (firstObj !== -1 && lastObj > firstObj) {
      candidates.push(cleaned.slice(firstObj, lastObj + 1));
    }
    if (firstArr !== -1 && lastArr > firstArr) {
      candidates.push(cleaned.slice(firstArr, lastArr + 1));
    }
    for (const candidate of candidates) {
      try {
        return JSON.parse(candidate);
      } catch {
        // continue trying next candidate
      }
    }
    throw new Error(fallbackMsg || 'Gemini AI returned malformed JSON. Please retry.');
  }
}

async function callGeminiRest({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  contents,
  systemInstruction,
  responseMimeType,
  responseSchema,
  maxOutputTokens,
  generationConfigExtra,
}) {
  const formattedContents = Array.isArray(contents)
    ? contents.map((item) => {
        if (typeof item === 'string') {
          return { role: 'user', parts: [{ text: item }] };
        }
        return item;
      })
    : typeof contents === 'string'
      ? [{ role: 'user', parts: [{ text: contents }] }]
      : [contents];

  const payload = {
    contents: formattedContents,
  };

  if (systemInstruction) {
    payload.systemInstruction =
      typeof systemInstruction === 'string'
        ? { parts: [{ text: systemInstruction }] }
        : systemInstruction;
  }

  const generationConfig = { ...(generationConfigExtra || {}) };
  if (responseMimeType) generationConfig.responseMimeType = responseMimeType;
  if (responseSchema) generationConfig.responseSchema = responseSchema;
  if (maxOutputTokens) generationConfig.maxOutputTokens = maxOutputTokens;

  if (Object.keys(generationConfig).length > 0) {
    payload.generationConfig = generationConfig;
  }

  const isTtsModel = model === TTS_GEMINI_MODEL || model === PODCAST_TTS_GEMINI_MODEL;
  const requestedModel = typeof model === 'string' && model.trim() ? model.trim() : DEFAULT_GEMINI_MODEL;
  const candidateModels = isTtsModel
    ? Array.from(new Set([requestedModel, ...FALLBACK_TTS_MODELS]))
    : Array.from(
        new Set(
          requestedModel === DEFAULT_GEMINI_MODEL || requestedModel === 'gemini-4-hydrogen'
            ? FALLBACK_GEMINI_MODELS
            : [requestedModel, ...FALLBACK_GEMINI_MODELS]
        )
      );

  let lastError = null;
  for (let i = 0; i < candidateModels.length; i++) {
    const activeModel = candidateModels[i];
    const endpoint = `${GEMINI_API_BASE}/${activeModel}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        return data;
      }

      const errMessage =
        data?.error?.message ||
        (typeof data?.error === 'string' ? data.error : '') ||
        `Gemini API request failed (HTTP ${resp.status}).`;
      const err = new Error(errMessage);
      err.status = resp.status;
      lastError = err;

      const shouldRetry = isRetryableGeminiFailure(resp.status, errMessage);
      if (!shouldRetry || i === candidateModels.length - 1) {
        throw err;
      }
    } catch (fetchErr) {
      const err = fetchErr instanceof Error ? fetchErr : new Error(String(fetchErr));
      lastError = err;
      const status = Number(err.status) || 503;
      const shouldRetry = !err.status || isRetryableGeminiFailure(status, err.message);
      if (!shouldRetry || i === candidateModels.length - 1) {
        throw err;
      }
    }
  }

  throw lastError || new Error('Gemini API request failed across all fallback models.');
}

function extractTextFromGeminiResponse(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, sub);
  }
  return btoa(binary);
}

function ensureWavBase64(base64Audio, mimeType = '') {
  const rawBytes = base64ToUint8Array(base64Audio);
  const isRiff =
    rawBytes.length >= 12 &&
    rawBytes[0] === 0x52 &&
    rawBytes[1] === 0x49 &&
    rawBytes[2] === 0x46 &&
    rawBytes[3] === 0x46;

  if (isRiff) {
    const dataBytes = Math.max(0, rawBytes.length - 44);
    const durationSec = Math.max(0.8, Number((dataBytes / 48000).toFixed(2)));
    return { audioBase64: base64Audio, durationSec };
  }

  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);

  const wavBytes = new Uint8Array(44 + rawBytes.length);
  const view = new DataView(wavBytes.buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + rawBytes.length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, rawBytes.length, true);
  wavBytes.set(rawBytes, 44);

  const durationSec = Math.max(0.8, Number((rawBytes.length / byteRate).toFixed(2)));
  return {
    audioBase64: uint8ArrayToBase64(wavBytes),
    durationSec,
  };
}

async function synthesizeTtsClip({ apiKey, text, voiceName = 'Kore' }) {
  const data = await callGeminiRest({
    apiKey,
    model: TTS_GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfigExtra: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => Boolean(p?.inlineData?.data));
  if (!audioPart?.inlineData?.data) {
    throw new Error('Gemini TTS returned empty audio.');
  }

  return ensureWavBase64(audioPart.inlineData.data, audioPart.inlineData.mimeType || '');
}

function extractYouTubeVideoId(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProto);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const vParam = u.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
        return /^[A-Za-z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchYouTubeContext(videoId) {
  const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
  let title = `YouTube Video (${videoId})`;
  let authorName = 'YouTube Creator';
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  try {
    const oeRes = await fetch(oembedUrl);
    if (oeRes.ok) {
      const oe = await oeRes.json();
      if (typeof oe?.title === 'string' && oe.title.trim()) title = oe.title.trim();
      if (typeof oe?.author_name === 'string' && oe.author_name.trim()) {
        authorName = oe.author_name.trim();
      }
    }
  } catch {
    // Ignore oEmbed failure
  }

  let transcriptText = '';
  let descriptionText = '';
  let captionLanguage = 'Auto';

  try {
    const watchResp = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,mr;q=0.8,hi;q=0.8',
      },
    });
    if (watchResp.ok) {
      const html = await watchResp.text();
      const descMatch = /"shortDescription":"((?:\\.|[^"\\])*)"/.exec(html);
      if (descMatch) {
        try {
          descriptionText = JSON.parse(`"${descMatch[1]}"`);
        } catch {
          descriptionText = descMatch[1];
        }
      }
      const tracksMatch = /"captionTracks":(\[.*?\])/.exec(html);
      if (tracksMatch) {
        try {
          const tracks = JSON.parse(tracksMatch[1]);
          if (Array.isArray(tracks) && tracks.length > 0) {
            const preferred =
              tracks.find((t) => /^(mr|hi|en)/i.test(t.languageCode || '')) || tracks[0];
            if (preferred?.baseUrl) {
              captionLanguage = preferred.languageCode || 'Auto';
              const capResp = await fetch(`${preferred.baseUrl}&fmt=json3`);
              if (capResp.ok) {
                const capJson = await capResp.json();
                const events = Array.isArray(capJson?.events) ? capJson.events : [];
                const lines = [];
                for (const ev of events) {
                  if (!Array.isArray(ev?.segs)) continue;
                  const txt = ev.segs
                    .map((s) => s?.utf8 || '')
                    .join('')
                    .replace(/\s+/g, ' ')
                    .trim();
                  if (!txt) continue;
                  const sec = Math.floor((Number(ev.tStartMs) || 0) / 1000);
                  lines.push(`[${formatSecondsTimestamp(sec)}] ${txt}`);
                }
                transcriptText = lines.join('\n').slice(0, 50000);
              }
            }
          }
        } catch {
          // Ignore caption parsing errors
        }
      }
    }
  } catch {
    // Ignore watch fetch failure
  }

  return {
    videoId,
    title,
    authorName,
    thumbnailUrl,
    transcriptText,
    descriptionText,
    captionLanguage,
  };
}

function sanitizeSubtitleCues(rawCues, durationSec) {
  const safeDur = Math.max(2, Math.min(3600, Number(durationSec) || 15));
  const out = [];
  let cursor = 0;

  for (const c of (rawCues || []).slice(0, 150)) {
    const text =
      typeof c?.text === 'string' ? c.text.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
    if (!text) continue;
    let startSec = Number.isFinite(Number(c?.startSec)) ? Number(c.startSec) : cursor;
    let endSec = Number.isFinite(Number(c?.endSec)) ? Number(c.endSec) : startSec + 2.5;
    startSec = Math.max(cursor, Math.min(safeDur - 0.3, startSec));
    endSec = Math.max(startSec + 0.3, Math.min(safeDur, endSec));
    const secondaryText =
      typeof c?.secondaryText === 'string'
        ? c.secondaryText.replace(/\s+/g, ' ').trim().slice(0, 200)
        : undefined;

    out.push({
      id: `cue-${out.length + 1}`,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      text,
      ...(secondaryText ? { secondaryText } : {}),
    });
    cursor = Number(endSec.toFixed(2));
    if (cursor >= safeDur - 0.2) break;
  }
  return out;
}

async function handleAction(action, body, apiKey) {
  // 1. AI ATS Resume Tailor
  if (action === 'ats-resume/tailor') {
    const resumeText = typeof body.resumeText === 'string' ? body.resumeText.trim().slice(0, 18000) : '';
    const jobDescription =
      typeof body.jobDescription === 'string' ? body.jobDescription.trim().slice(0, 12000) : '';
    const candidateName =
      typeof body.candidateName === 'string' ? body.candidateName.trim().slice(0, 80) : '';
    const targetRole =
      typeof body.targetRole === 'string' ? body.targetRole.trim().slice(0, 100) : '';
    const companyName =
      typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 100) : '';
    const tone = typeof body.tone === 'string' ? body.tone : 'impact';

    if (resumeText.length < 30) {
      return jsonResponse(
        { error: 'Paste your current resume or experience bullets (at least 30 characters).' },
        400
      );
    }
    if (jobDescription.length < 30) {
      return jsonResponse(
        { error: 'Paste the target Job Description (at least 30 characters).' },
        400
      );
    }

    const toneGuide =
      tone === 'executive'
        ? 'authoritative, leadership-oriented, boardroom-ready tone'
        : tone === 'concise'
          ? 'ultra-crisp, tight, bullet-sharp recruiter-friendly tone'
          : tone === 'startup'
            ? 'high-ownership, fast-execution, product-and-growth builder tone'
            : 'metrics-driven, action-verb-first high-impact ATS optimization tone';

    const data = await callGeminiRest({
      apiKey,
      contents: [
        `Optimize the candidate's resume for maximum Applicant Tracking System (ATS) compatibility and write a tailored, persuasive cover letter (${toneGuide}).`,
        `Candidate Name: ${candidateName || 'Infer from resume or leave clean placeholder if missing'}`,
        `Target Role: ${targetRole || 'Infer from Job Description'}`,
        `Target Company: ${companyName || 'Infer from Job Description or use "Hiring Team"'}`,
        'Rules:\n- Never fabricate fake employers, degrees, or unverifiable credentials; reframe and quantify existing achievements honestly using strong action verbs and exact ATS keywords from the Job Description.\n- Provide 4 to 6 crisp, high-impact rewritten bullets.\n- Keep each cover letter paragraph concise (2 to 3 sentences), specific to the company & role.\n- Return up to 8 matchedKeywords, up to 6 missingKeywords, up to 12 coreSkills, and 3 concise recruiterTips.',
        `--- CANDIDATE RESUME / EXPERIENCE ---\n${resumeText}`,
        `--- TARGET JOB DESCRIPTION ---\n${jobDescription}`,
      ].join('\n\n'),
      systemInstruction:
        'You are an expert executive resume writer, technical recruiter, and ATS optimization specialist.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          estimatedScoreBefore: { type: 'INTEGER' },
          estimatedScoreAfter: { type: 'INTEGER' },
          matchedKeywords: { type: 'ARRAY', items: { type: 'STRING' } },
          missingKeywords: { type: 'ARRAY', items: { type: 'STRING' } },
          tailoredHeadline: { type: 'STRING' },
          professionalSummary: { type: 'STRING' },
          coreSkills: { type: 'ARRAY', items: { type: 'STRING' } },
          tailoredBullets: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                originalContext: { type: 'STRING' },
                rewrittenBullet: { type: 'STRING' },
                impactFocus: { type: 'STRING' },
              },
              required: ['originalContext', 'rewrittenBullet', 'impactFocus'],
            },
          },
          coverLetter: {
            type: 'OBJECT',
            properties: {
              salutation: { type: 'STRING' },
              openingParagraph: { type: 'STRING' },
              bodyParagraph1: { type: 'STRING' },
              bodyParagraph2: { type: 'STRING' },
              closingParagraph: { type: 'STRING' },
              signOff: { type: 'STRING' },
            },
            required: [
              'salutation',
              'openingParagraph',
              'bodyParagraph1',
              'bodyParagraph2',
              'closingParagraph',
              'signOff',
            ],
          },
          recruiterTips: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: [
          'estimatedScoreBefore',
          'estimatedScoreAfter',
          'matchedKeywords',
          'missingKeywords',
          'tailoredHeadline',
          'professionalSummary',
          'coreSkills',
          'tailoredBullets',
          'coverLetter',
          'recruiterTips',
        ],
      },
      maxOutputTokens: 2800,
    });

    const raw = parseJsonStrict(extractTextFromGeminiResponse(data));
    const scoreBefore = Math.max(25, Math.min(89, Math.round(Number(raw.estimatedScoreBefore) || 54)));
    const scoreAfter = Math.max(
      scoreBefore + 8,
      Math.min(99, Math.round(Number(raw.estimatedScoreAfter) || 91))
    );
    const toArr = (v, max) =>
      Array.isArray(v)
        ? v.map((x) => (typeof x === 'string' ? x.trim().slice(0, 140) : '')).filter(Boolean).slice(0, max)
        : [];
    const tailoredBullets = (Array.isArray(raw.tailoredBullets) ? raw.tailoredBullets : [])
      .slice(0, 10)
      .map((b) => ({
        originalContext: String(b?.originalContext || 'Experience Highlight').trim().slice(0, 160),
        rewrittenBullet: String(b?.rewrittenBullet || '').trim().slice(0, 420),
        impactFocus: String(b?.impactFocus || 'ATS Keyword & Impact').trim().slice(0, 80),
      }))
      .filter((b) => b.rewrittenBullet);

    const cl = raw.coverLetter || {};
    const pick = (v, fb, max = 900) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fb);

    return jsonResponse({
      estimatedScoreBefore: scoreBefore,
      estimatedScoreAfter: scoreAfter,
      matchedKeywords: toArr(raw.matchedKeywords, 14),
      missingKeywords: toArr(raw.missingKeywords, 10),
      tailoredHeadline: pick(raw.tailoredHeadline, targetRole || 'Tailored Professional Profile', 140),
      professionalSummary: pick(
        raw.professionalSummary,
        'Results-driven professional aligned with target role requirements and measurable delivery.',
        700
      ),
      coreSkills: toArr(raw.coreSkills, 18),
      tailoredBullets,
      coverLetter: {
        salutation: pick(cl.salutation, companyName ? `Dear ${companyName} Hiring Team,` : 'Dear Hiring Manager,', 100),
        openingParagraph: pick(cl.openingParagraph, `I am excited to apply for the ${targetRole || 'open'} role.`),
        bodyParagraph1: pick(cl.bodyParagraph1, 'Throughout my career, I have delivered measurable impact across teams.'),
        bodyParagraph2: pick(cl.bodyParagraph2, 'My skills align closely with your core priorities and goals.'),
        closingParagraph: pick(cl.closingParagraph, 'Thank you for your time and consideration.'),
        signOff: pick(cl.signOff, `Sincerely,\n${candidateName || 'Candidate'}`, 140),
      },
      recruiterTips: toArr(raw.recruiterTips, 4),
    });
  }

  // 2. AI Video Summarizer
  if (action === 'summarize-video') {
    const youtubeUrl = typeof body.youtubeUrl === 'string' ? body.youtubeUrl.trim() : '';
    const manualTranscript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    const focusLang = ['mr', 'hi', 'en', 'all'].includes(body.focusLang) ? body.focusLang : 'all';
    const summaryStyle = ['detailed', 'bullets', 'reels'].includes(body.summaryStyle)
      ? body.summaryStyle
      : 'detailed';

    let ytContext = null;
    if (youtubeUrl) {
      const videoId = extractYouTubeVideoId(youtubeUrl);
      if (!videoId) {
        return jsonResponse({ error: 'Please enter a valid YouTube video URL.' }, 400);
      }
      ytContext = await fetchYouTubeContext(videoId);
    }

    const effectiveTranscript = (manualTranscript || ytContext?.transcriptText || '').slice(0, 50000);
    const hasTranscript = effectiveTranscript.trim().length >= 30;
    const hasDescription = Boolean(ytContext?.descriptionText && ytContext.descriptionText.trim().length >= 30);

    if (!hasTranscript && !hasDescription) {
      return jsonResponse(
        {
          code: 'TRANSCRIPT_UNAVAILABLE',
          error:
            'Could not auto-extract captions for this YouTube link. Paste the video transcript or SRT/VTT text below to summarize instantly.',
          metadata: ytContext || undefined,
        },
        422
      );
    }

    const styleInstruction =
      summaryStyle === 'bullets'
        ? 'Keep summaries punchy, scannable, and executive-bullet focused for fast reading.'
        : summaryStyle === 'reels'
          ? 'Emphasize viral hooks, key retention points, and creator script angles alongside clear summary notes.'
          : 'Provide thorough, well-structured educational study notes with clear context.';

    const contextHeader = [
      ytContext?.title ? `YouTube Title: ${ytContext.title}` : '',
      ytContext?.authorName ? `Channel / Creator: ${ytContext.authorName}` : '',
      `Primary Focus Language: ${focusLang === 'mr' ? 'Marathi' : focusLang === 'hi' ? 'Hindi' : focusLang === 'en' ? 'English' : 'Marathi, Hindi, and English equally'}`,
      `Summary Style: ${styleInstruction}`,
    ]
      .filter(Boolean)
      .join('\n');

    const contentPayload = hasTranscript
      ? `${contextHeader}\n\nSOURCE TRANSCRIPT:\n${effectiveTranscript}`
      : `${contextHeader}\n\nVIDEO DESCRIPTION & METADATA:\n${ytContext?.descriptionText || ''}`;

    const data = await callGeminiRest({
      apiKey,
      contents: `Analyze the following video transcript/content and generate a complete multilingual summary package in English, natural Marathi (मराठी in Devanagari), and natural Hindi (हिंदी in Devanagari).\n\n${contentPayload}`,
      systemInstruction:
        'You are SadhanBox AI Video Analyst, an expert multilingual educator and content strategist for Indian audiences. Stay grounded in the source without inventing unsupported facts. Write natural idiomatic Marathi and Hindi alongside crisp English.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          videoTitle: { type: 'STRING' },
          detectedLanguage: { type: 'STRING' },
          estimatedReadTimeMin: { type: 'INTEGER' },
          summary: {
            type: 'OBJECT',
            properties: {
              en: { type: 'STRING' },
              mr: { type: 'STRING' },
              hi: { type: 'STRING' },
            },
            required: ['en', 'mr', 'hi'],
          },
          keyTakeaways: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                en: { type: 'STRING' },
                mr: { type: 'STRING' },
                hi: { type: 'STRING' },
              },
              required: ['en', 'mr', 'hi'],
            },
          },
          chapters: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                timestamp: { type: 'STRING' },
                seconds: { type: 'INTEGER' },
                titleEn: { type: 'STRING' },
                titleMr: { type: 'STRING' },
                titleHi: { type: 'STRING' },
                summaryEn: { type: 'STRING' },
                summaryMr: { type: 'STRING' },
                summaryHi: { type: 'STRING' },
              },
              required: [
                'timestamp',
                'seconds',
                'titleEn',
                'titleMr',
                'titleHi',
                'summaryEn',
                'summaryMr',
                'summaryHi',
              ],
            },
          },
          actionItems: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                en: { type: 'STRING' },
                mr: { type: 'STRING' },
                hi: { type: 'STRING' },
              },
              required: ['en', 'mr', 'hi'],
            },
          },
          reelsHooks: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                en: { type: 'STRING' },
                mr: { type: 'STRING' },
                hi: { type: 'STRING' },
              },
              required: ['en', 'mr', 'hi'],
            },
          },
        },
        required: [
          'videoTitle',
          'detectedLanguage',
          'estimatedReadTimeMin',
          'summary',
          'keyTakeaways',
          'chapters',
          'actionItems',
          'reelsHooks',
        ],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const chapters = (parsed.chapters || []).map((ch) => {
      const secs =
        typeof ch?.seconds === 'number' && Number.isFinite(ch.seconds) && ch.seconds >= 0
          ? Math.floor(ch.seconds)
          : parseTimestampSeconds(ch?.timestamp || '00:00');
      return {
        timestamp: ch?.timestamp || formatSecondsTimestamp(secs),
        seconds: secs,
        titleEn: ch?.titleEn || '',
        titleMr: ch?.titleMr || ch?.titleEn || '',
        titleHi: ch?.titleHi || ch?.titleEn || '',
        summaryEn: ch?.summaryEn || '',
        summaryMr: ch?.summaryMr || ch?.summaryEn || '',
        summaryHi: ch?.summaryHi || ch?.summaryEn || '',
      };
    });

    return jsonResponse({
      videoTitle: parsed.videoTitle || ytContext?.title || 'AI Video Summary',
      detectedLanguage: parsed.detectedLanguage || ytContext?.captionLanguage || 'Auto-detected',
      estimatedReadTimeMin: Math.max(1, Math.min(15, Number(parsed.estimatedReadTimeMin) || 2)),
      summary: {
        en: parsed.summary?.en || '',
        mr: parsed.summary?.mr || parsed.summary?.en || '',
        hi: parsed.summary?.hi || parsed.summary?.en || '',
      },
      keyTakeaways: Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways : [],
      chapters,
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
      reelsHooks: Array.isArray(parsed.reelsHooks) ? parsed.reelsHooks : [],
      metadata: ytContext
        ? {
            videoId: ytContext.videoId,
            title: ytContext.title,
            authorName: ytContext.authorName,
            thumbnailUrl: ytContext.thumbnailUrl,
            captionLanguage: ytContext.captionLanguage,
            sourceUsed: manualTranscript
              ? 'manual-transcript'
              : hasTranscript
                ? 'youtube-captions'
                : 'youtube-description',
          }
        : { sourceUsed: 'manual-transcript' },
    });
  }

  // 3. AI Subtitle Generator (Transcribe)
  if (action === 'subtitles/transcribe') {
    let rawTranscript = typeof body.transcriptText === 'string' ? body.transcriptText.trim().slice(0, 18000) : '';
    const targetLanguage = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'auto';
    const captionMode = typeof body.captionMode === 'string' ? body.captionMode : 'reels';
    const durationSec = Math.max(3, Math.min(3600, Number(body.durationSec) || 15));
    let sourceUsed = 'text-script';

    if (!rawTranscript && typeof body.audioBase64 === 'string' && body.audioBase64.trim()) {
      let mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/wav';
      let cleanB64 = body.audioBase64.trim();
      const m = /^data:([^;]+);base64,(.+)$/i.exec(cleanB64);
      if (m) {
        mimeType = m[1];
        cleanB64 = m[2];
      }
      const trResp = await callGeminiRest({
        apiKey,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: mimeType === 'audio/m4a' ? 'audio/mp4' : mimeType, data: cleanB64 } },
              {
                text: 'Transcribe all spoken words verbatim in the original language (Marathi, Hindi, English, or Hinglish) with clear punctuation.',
              },
            ],
          },
        ],
      });
      rawTranscript = extractTextFromGeminiResponse(trResp).slice(0, 18000);
      if (!rawTranscript) {
        return jsonResponse({ error: 'Audio transcription returned empty text.' }, 502);
      }
      sourceUsed = 'audio-transcribe';
    }

    if (!rawTranscript) {
      return jsonResponse({ error: 'Upload audio/video or paste a script to generate subtitles.' }, 400);
    }

    const langDirective =
      targetLanguage === 'mr'
        ? 'Write subtitle text in natural Marathi (मराठी Devanagari script).'
        : targetLanguage === 'hi'
          ? 'Write subtitle text in natural Hindi (हिंदी Devanagari script).'
          : targetLanguage === 'hinglish'
            ? 'Write subtitle text in conversational Hinglish (Roman script).'
            : targetLanguage === 'en'
              ? 'Write subtitle text in crisp, natural English.'
              : 'Keep the exact spoken language of the transcript (Marathi, Hindi, or English).';

    const pacingDirective =
      captionMode === 'reels'
        ? 'Split into short punchy Reels/Shorts captions (3 to 6 words per cue).'
        : captionMode === 'bilingual'
          ? 'Split into readable subtitle lines (5 to 9 words) and add a secondary translation in secondaryText.'
          : 'Split into balanced standard YouTube subtitle cues (6 to 10 words per cue).';

    const data = await callGeminiRest({
      apiKey,
      contents: [
        `Format the following transcript into timed subtitle cues covering 0 to ${durationSec.toFixed(1)} seconds.`,
        langDirective,
        pacingDirective,
        `Transcript:\n${rawTranscript}`,
      ].join('\n\n'),
      systemInstruction:
        'You are an expert subtitle timing editor. Produce accurate non-overlapping cues fitting strictly inside [0, durationSec].',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          detectedLanguage: { type: 'STRING' },
          summaryLine: { type: 'STRING' },
          cues: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                startSec: { type: 'NUMBER' },
                endSec: { type: 'NUMBER' },
                text: { type: 'STRING' },
                secondaryText: { type: 'STRING' },
              },
              required: ['startSec', 'endSec', 'text'],
            },
          },
        },
        required: ['detectedLanguage', 'summaryLine', 'cues'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const cues = sanitizeSubtitleCues(parsed.cues, durationSec);
    return jsonResponse({
      source: sourceUsed,
      rawTranscript,
      detectedLanguage: parsed.detectedLanguage || targetLanguage,
      summaryLine: parsed.summaryLine || '',
      cues,
    });
  }

  // 4. AI Subtitle Generator (Translate)
  if (action === 'subtitles/translate') {
    const rawCues = Array.isArray(body.cues) ? body.cues.slice(0, 150) : [];
    const targetLanguage = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'mr';
    const sanitized = rawCues
      .map((c, idx) => ({
        id: typeof c?.id === 'string' && c.id.trim() ? c.id.trim() : `cue-${idx + 1}`,
        startSec: Number.isFinite(Number(c?.startSec)) ? Number(c.startSec) : idx * 2.5,
        endSec: Number.isFinite(Number(c?.endSec)) ? Number(c.endSec) : idx * 2.5 + 2.4,
        text: typeof c?.text === 'string' ? c.text.trim().slice(0, 220) : '',
      }))
      .filter((c) => c.text);

    if (sanitized.length === 0) {
      return jsonResponse({ error: 'Provide at least one subtitle cue to translate.' }, 400);
    }

    const langLabel =
      targetLanguage === 'mr'
        ? 'Marathi (मराठी Devanagari)'
        : targetLanguage === 'hi'
          ? 'Hindi (हिंदी Devanagari)'
          : targetLanguage === 'hinglish'
            ? 'Hinglish (Roman letters)'
            : 'English';

    const data = await callGeminiRest({
      apiKey,
      contents:
        `Translate every subtitle cue into crisp, natural ${langLabel} suited for video captions. Keep the exact array length (${sanitized.length}) and matching cue IDs:\n\n` +
        JSON.stringify(sanitized.map((c) => ({ id: c.id, text: c.text }))),
      systemInstruction: 'Translate subtitle lines concisely while keeping natural spoken rhythm.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          translations: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING' },
                text: { type: 'STRING' },
              },
              required: ['id', 'text'],
            },
          },
        },
        required: ['translations'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const list = Array.isArray(parsed.translations) ? parsed.translations : [];
    const cues = sanitized.map((orig, idx) => {
      const match = list.find((t) => t?.id === orig.id) || list[idx];
      return {
        id: orig.id,
        startSec: orig.startSec,
        endSec: orig.endSec,
        text: typeof match?.text === 'string' && match.text.trim() ? match.text.trim().slice(0, 220) : orig.text,
      };
    });
    return jsonResponse({ cues });
  }

  // 5. AI Faceless Video Script
  if (action === 'faceless-video/generate-plan') {
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    if (topic.length < 3) {
      return jsonResponse({ error: 'Please enter a video topic (at least 3 characters).' }, 400);
    }
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const tone = ['educational', 'motivational', 'story', 'promo'].includes(body.tone)
      ? body.tone
      : 'educational';
    const durationTargetSec = Number(body.durationTargetSec) || 30;
    const sceneCount = durationTargetSec <= 20 ? 4 : durationTargetSec >= 45 ? 6 : 5;
    const langLabel =
      language === 'mr' ? 'Marathi (मराठी Devanagari)' : language === 'hi' ? 'Hindi (हिंदी Devanagari)' : 'English';

    const data = await callGeminiRest({
      apiKey,
      model: DEFAULT_GEMINI_MODEL,
      maxOutputTokens: 1500,
      contents:
        `Create a ${durationTargetSec}-second vertical faceless short video script in ${langLabel} for this topic:\n"${topic}"\n\n` +
        `Generate exactly ${sceneCount} sequential scenes in ${tone} tone.\n` +
        `Each scene narration: 12 to 22 words natural spoken audio. Each visualHeadline: 2 to 5 words.\n` +
        `Each visualCue must be a vivid English photographic image prompt (10-18 words, concrete subject, environment, mood, no text) for AI background generation.\n` +
        `Pick rich dark hex colors (palettePrimary, paletteSecondary) and bright accentColor.`,
      systemInstruction:
        'You are an expert Indian short-form video director for Instagram Reels and YouTube Shorts. Start Scene 1 with a strong hook and end with a clear call-to-action.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          videoTitle: { type: 'STRING' },
          hookHeadline: { type: 'STRING' },
          captionSummary: { type: 'STRING' },
          hashtags: { type: 'ARRAY', items: { type: 'STRING' } },
          musicMood: { type: 'STRING' },
          scenes: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                sceneNumber: { type: 'INTEGER' },
                visualHeadline: { type: 'STRING' },
                narration: { type: 'STRING' },
                visualCue: { type: 'STRING' },
                motif: { type: 'STRING' },
                palettePrimary: { type: 'STRING' },
                paletteSecondary: { type: 'STRING' },
                accentColor: { type: 'STRING' },
              },
              required: [
                'sceneNumber',
                'visualHeadline',
                'narration',
                'visualCue',
                'motif',
                'palettePrimary',
                'paletteSecondary',
                'accentColor',
              ],
            },
          },
        },
        required: ['videoTitle', 'hookHeadline', 'captionSummary', 'hashtags', 'musicMood', 'scenes'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const validMotifs = new Set(['sunrise', 'growth', 'tech', 'spark', 'spotlight', 'heritage', 'focus', 'wave']);
    const rawMood = String(parsed.musicMood || 'inspiring').toLowerCase();
    const musicMood = ['upbeat', 'calm', 'dramatic'].includes(rawMood) ? rawMood : 'inspiring';
    const scenes = (parsed.scenes || []).slice(0, 8).map((sc, idx) => {
      const cue = String(sc?.visualCue || sc?.imagePrompt || '').trim();
      return {
        sceneNumber: idx + 1,
        visualHeadline: String(sc?.visualHeadline || `Scene ${idx + 1}`).trim(),
        narration: String(sc?.narration || '').trim(),
        visualCue: cue,
        imagePrompt: cue,
        motif: validMotifs.has(String(sc?.motif || '').toLowerCase()) ? sc.motif.toLowerCase() : 'spark',
        palettePrimary: normalizeHexColor(sc?.palettePrimary, '#0B1444'),
        paletteSecondary: normalizeHexColor(sc?.paletteSecondary, '#4C1D95'),
        accentColor: normalizeHexColor(sc?.accentColor, '#FACC15'),
        durationSec: 4.5,
      };
    });

    return jsonResponse({
      videoTitle: parsed.videoTitle || topic.slice(0, 60),
      hookHeadline: parsed.hookHeadline || topic.slice(0, 60),
      captionSummary: parsed.captionSummary || '',
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 10) : [],
      musicMood,
      scenes,
    });
  }

  // 6. AI Story to Video Storyboard
  if (action === 'story-video/generate-storyboard') {
    const storyPrompt = typeof body.storyPrompt === 'string' ? body.storyPrompt.trim() : '';
    if (storyPrompt.length < 10) {
      return jsonResponse({ error: 'Please describe your story idea (at least 10 characters).' }, 400);
    }
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const genre = typeof body.genre === 'string' ? body.genre : 'moral';
    const reqCount = Number(body.sceneCount);
    const sceneCount = [4, 6, 8].includes(reqCount) ? reqCount : 5;
    const langLabel =
      language === 'mr' ? 'Marathi (मराठी Devanagari)' : language === 'hi' ? 'Hindi (हिंदी Devanagari)' : 'English';

    const data = await callGeminiRest({
      apiKey,
      contents:
        `Turn this story prompt into a cohesive ${sceneCount}-scene visual storyboard and spoken voiceover script in ${langLabel} (genre: ${genre}):\n"${storyPrompt.slice(0, 3000)}"\n` +
        `Follow a complete story arc, keep narration 16-28 words per scene, chapterTitle 2-5 words, pick artScene (village-dawn, mountain-quest, starry-night, forest-mystic, royal-fort, city-dreams, ocean-horizon, festival-lights), cameraMotion (zoom-in, zoom-out, pan-left, pan-right), transition (crossfade, slide-left, zoom-dissolve), and hex colors.`,
      systemInstruction:
        'You are an acclaimed Indian storybook filmmaker and visual storyboard director.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          storyTitle: { type: 'STRING' },
          logline: { type: 'STRING' },
          moralOrTakeaway: { type: 'STRING' },
          musicMood: { type: 'STRING' },
          scenes: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                sceneNumber: { type: 'INTEGER' },
                chapterTitle: { type: 'STRING' },
                narration: { type: 'STRING' },
                visualDirection: { type: 'STRING' },
                characterFocus: { type: 'STRING' },
                artScene: { type: 'STRING' },
                cameraMotion: { type: 'STRING' },
                transition: { type: 'STRING' },
                skyTopHex: { type: 'STRING' },
                skyBottomHex: { type: 'STRING' },
                accentHex: { type: 'STRING' },
              },
              required: [
                'sceneNumber',
                'chapterTitle',
                'narration',
                'visualDirection',
                'characterFocus',
                'artScene',
                'cameraMotion',
                'transition',
                'skyTopHex',
                'skyBottomHex',
                'accentHex',
              ],
            },
          },
        },
        required: ['storyTitle', 'logline', 'moralOrTakeaway', 'musicMood', 'scenes'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const artKeys = ['village-dawn', 'mountain-quest', 'starry-night', 'forest-mystic', 'royal-fort', 'city-dreams', 'ocean-horizon', 'festival-lights'];
    const motionKeys = ['zoom-in', 'zoom-out', 'pan-left', 'pan-right'];
    const transKeys = ['crossfade', 'slide-left', 'zoom-dissolve'];
    const rawMood = String(parsed.musicMood || 'calm').toLowerCase();
    const musicMood = ['upbeat', 'inspiring', 'dramatic'].includes(rawMood) ? rawMood : 'calm';

    const scenes = (parsed.scenes || []).slice(0, 8).map((sc, idx) => ({
      sceneNumber: idx + 1,
      chapterTitle: String(sc?.chapterTitle || `Chapter ${idx + 1}`).trim(),
      narration: String(sc?.narration || '').trim(),
      visualDirection: String(sc?.visualDirection || '').trim(),
      characterFocus: String(sc?.characterFocus || '').trim(),
      artScene: artKeys.includes(String(sc?.artScene || '').toLowerCase()) ? sc.artScene.toLowerCase() : artKeys[idx % artKeys.length],
      cameraMotion: motionKeys.includes(String(sc?.cameraMotion || '').toLowerCase()) ? sc.cameraMotion.toLowerCase() : motionKeys[idx % motionKeys.length],
      transition: transKeys.includes(String(sc?.transition || '').toLowerCase()) ? sc.transition.toLowerCase() : transKeys[idx % transKeys.length],
      skyTopHex: normalizeHexColor(sc?.skyTopHex, '#0F172A'),
      skyBottomHex: normalizeHexColor(sc?.skyBottomHex, '#312E81'),
      accentHex: normalizeHexColor(sc?.accentHex, '#FBBF24'),
      durationSec: 5.2,
    }));

    return jsonResponse({
      storyTitle: parsed.storyTitle || storyPrompt.slice(0, 60),
      logline: parsed.logline || '',
      moralOrTakeaway: parsed.moralOrTakeaway || '',
      musicMood,
      scenes,
    });
  }

  // 7. AI Presentation to Video Deck
  if (action === 'presentation-video/generate-deck') {
    const mode = body.mode === 'script-for-slides' ? 'script-for-slides' : 'from-outline';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const style = typeof body.style === 'string' ? body.style : 'educational';
    const langLabel =
      language === 'mr' ? 'Marathi (मराठी Devanagari)' : language === 'hi' ? 'Hindi (हिंदी Devanagari)' : 'English';

    if (mode === 'script-for-slides') {
      const rawSlides = Array.isArray(body.slides) ? body.slides : [];
      if (rawSlides.length === 0) {
        return jsonResponse({ error: 'Upload at least one slide to generate scripts.' }, 400);
      }
      const norm = rawSlides.slice(0, 12).map((s, idx) => ({
        slideNumber: Number(s?.slideNumber) || idx + 1,
        slideTitle: String(s?.slideTitle || `Slide ${idx + 1}`).trim(),
        rawText: String(s?.rawText || '').trim(),
      }));
      const promptLines = norm
        .map((s) => `Slide ${s.slideNumber}: Title="${s.slideTitle}"\nContent="${s.rawText || s.slideTitle}"`)
        .join('\n\n');

      const data = await callGeminiRest({
        apiKey,
        contents: `Create natural presenter speaker scripts in ${langLabel} (${style} tone) for these ${norm.length} slides.\n\n${promptLines}`,
        systemInstruction: 'You are an expert presentation coach and voiceover scriptwriter.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            deckTitle: { type: 'STRING' },
            musicMood: { type: 'STRING' },
            slides: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  slideNumber: { type: 'INTEGER' },
                  slideTitle: { type: 'STRING' },
                  speakerScript: { type: 'STRING' },
                },
                required: ['slideNumber', 'slideTitle', 'speakerScript'],
              },
            },
          },
          required: ['deckTitle', 'musicMood', 'slides'],
        },
      });
      const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
      const map = new Map((parsed.slides || []).map((s, idx) => [s?.slideNumber || idx + 1, s]));
      const slides = norm.map((inp) => {
        const match = map.get(inp.slideNumber);
        return {
          slideNumber: inp.slideNumber,
          kickerLabel: `SLIDE ${inp.slideNumber}`,
          slideTitle: String(match?.slideTitle || inp.slideTitle).trim(),
          bullets: [],
          speakerScript: String(match?.speakerScript || inp.rawText.slice(0, 180) || `Slide ${inp.slideNumber}.`).trim(),
          transition: 'crossfade',
          durationSec: 5.5,
        };
      });
      return jsonResponse({
        deckTitle: parsed.deckTitle || 'Uploaded Presentation Deck',
        musicMood: 'calm',
        slides,
      });
    }

    const sourceText = typeof body.sourceText === 'string' ? body.sourceText.trim() : '';
    if (sourceText.length < 10) {
      return jsonResponse({ error: 'Paste your presentation notes, outline, or topic (at least 10 characters).' }, 400);
    }
    const reqCount = Number(body.slideCount);
    const slideCount = [4, 6, 8].includes(reqCount) ? reqCount : 5;

    const data = await callGeminiRest({
      apiKey,
      contents: `Transform these presentation notes into a ${slideCount}-slide deck with 3-4 crisp bullets per slide and spoken presenter script (20-36 words) in ${langLabel} (${style} tone).\n\nSOURCE:\n${sourceText.slice(0, 12000)}`,
      systemInstruction: 'You are an executive presentation designer and speechwriter.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          deckTitle: { type: 'STRING' },
          musicMood: { type: 'STRING' },
          slides: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                slideNumber: { type: 'INTEGER' },
                kickerLabel: { type: 'STRING' },
                slideTitle: { type: 'STRING' },
                bullets: { type: 'ARRAY', items: { type: 'STRING' } },
                speakerScript: { type: 'STRING' },
              },
              required: ['slideNumber', 'kickerLabel', 'slideTitle', 'bullets', 'speakerScript'],
            },
          },
        },
        required: ['deckTitle', 'musicMood', 'slides'],
      },
    });
    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const rawMood = String(parsed.musicMood || 'calm').toLowerCase();
    const musicMood = ['upbeat', 'inspiring', 'dramatic'].includes(rawMood) ? rawMood : 'calm';
    const slides = (parsed.slides || []).slice(0, 12).map((sl, idx) => ({
      slideNumber: idx + 1,
      kickerLabel: String(sl?.kickerLabel || `SLIDE ${idx + 1}`).trim(),
      slideTitle: String(sl?.slideTitle || `Slide ${idx + 1}`).trim(),
      bullets: (sl?.bullets || []).map((b) => String(b).trim()).filter(Boolean).slice(0, 5),
      speakerScript: String(sl?.speakerScript || '').trim(),
      transition: idx % 2 === 0 ? 'crossfade' : 'slide-left',
      durationSec: 5.5,
    }));

    return jsonResponse({
      deckTitle: parsed.deckTitle || 'AI Presentation Deck',
      musicMood,
      slides,
    });
  }

  // 8. AI Social Media Ad Maker
  if (action === 'social-ad/generate-campaign') {
    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
    const offerText = typeof body.offerText === 'string' ? body.offerText.trim() : '';
    if (!productName && !offerText) {
      return jsonResponse({ error: 'Enter a product name or offer details.' }, 400);
    }
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const langLabel =
      language === 'mr' ? 'Marathi (मराठी Devanagari)' : language === 'hi' ? 'Hindi (हिंदी Devanagari)' : 'English';
    const parts = [];
    if (body.productImageBase64) {
      parts.push({
        inlineData: {
          mimeType: body.productImageMimeType || 'image/jpeg',
          data: body.productImageBase64,
        },
      });
    }
    parts.push({
      text:
        `Create a social media ad copy + 4-scene promo reel campaign in ${langLabel}.\n` +
        `Product: ${productName}\nOffer: ${offerText}\n` +
        `${body.brandName ? `Brand: ${body.brandName}\n` : ''}` +
        `${body.priceOriginal ? `Original Price: ${body.priceOriginal}\n` : ''}` +
        `${body.priceOffer ? `Offer Price: ${body.priceOffer}\n` : ''}` +
        `${body.ctaText ? `CTA: ${body.ctaText}\n` : ''}` +
        `${body.contactInfo ? `Contact: ${body.contactInfo}\n` : ''}` +
        `Tone: ${body.tone || 'festive'}, Platform: ${body.platform || 'instagram-reel'}.`,
    });

    const data = await callGeminiRest({
      apiKey,
      contents: [{ role: 'user', parts }],
      systemInstruction:
        'You are an expert Indian performance marketing copywriter and short-form video ad director.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          headline: { type: 'STRING' },
          subheadline: { type: 'STRING' },
          offerBadge: { type: 'STRING' },
          ctaLabel: { type: 'STRING' },
          socialCaption: { type: 'STRING' },
          hashtags: { type: 'ARRAY', items: { type: 'STRING' } },
          musicMood: { type: 'STRING' },
          reelScenes: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                sceneNumber: { type: 'INTEGER' },
                badgeText: { type: 'STRING' },
                headlineText: { type: 'STRING' },
                subtext: { type: 'STRING' },
                voiceoverLine: { type: 'STRING' },
                motionType: { type: 'STRING' },
              },
              required: ['sceneNumber', 'badgeText', 'headlineText', 'subtext', 'voiceoverLine', 'motionType'],
            },
          },
        },
        required: ['headline', 'subheadline', 'offerBadge', 'ctaLabel', 'socialCaption', 'hashtags', 'musicMood', 'reelScenes'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const validMotions = new Set(['zoom-in', 'float-product', 'slide-showcase', 'cta-spotlight']);
    const reelScenes = (parsed.reelScenes || []).slice(0, 6).map((sc, idx) => ({
      sceneNumber: idx + 1,
      badgeText: String(sc?.badgeText || `SCENE ${idx + 1}`).trim(),
      headlineText: String(sc?.headlineText || productName || 'Featured Offer').trim(),
      subtext: String(sc?.subtext || offerText).trim(),
      voiceoverLine: String(sc?.voiceoverLine || offerText || productName).trim(),
      motionType: validMotions.has(String(sc?.motionType || '').toLowerCase())
        ? sc.motionType.toLowerCase()
        : idx === 3
          ? 'cta-spotlight'
          : 'zoom-in',
      durationSec: 3.8,
    }));

    return jsonResponse({
      headline: String(parsed.headline || productName).trim(),
      subheadline: String(parsed.subheadline || offerText).trim(),
      offerBadge: String(parsed.offerBadge || 'SPECIAL OFFER').trim(),
      ctaLabel: String(parsed.ctaLabel || body.ctaText || 'Order Now').trim(),
      socialCaption: String(parsed.socialCaption || offerText).trim(),
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 8) : [],
      musicMood: ['calm', 'inspiring', 'dramatic'].includes(String(parsed.musicMood || '').toLowerCase())
        ? parsed.musicMood.toLowerCase()
        : 'upbeat',
      reelScenes,
    });
  }

  // 9. AI Viral Clip Extractor
  if (action === 'viral-clips/extract') {
    let sourceTranscript = typeof body.transcriptText === 'string' ? body.transcriptText.trim().slice(0, 22000) : '';
    const durationSec = Math.max(10, Math.min(3600, Number(body.durationSec) || 60));
    const targetClipCount = Math.max(1, Math.min(5, Number(body.targetClipCount) || 3));
    const nicheFocus = typeof body.nicheFocus === 'string' ? body.nicheFocus.trim() : '';
    const captionStyle = typeof body.captionStyle === 'string' ? body.captionStyle : 'bold-pop';

    if (!sourceTranscript && typeof body.audioBase64 === 'string' && body.audioBase64.trim()) {
      let mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/wav';
      let cleanB64 = body.audioBase64.trim();
      const m = /^data:([^;]+);base64,(.+)$/i.exec(cleanB64);
      if (m) {
        mimeType = m[1];
        cleanB64 = m[2];
      }
      const trResp = await callGeminiRest({
        apiKey,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: mimeType === 'audio/m4a' ? 'audio/mp4' : mimeType, data: cleanB64 } },
              { text: 'Transcribe all spoken dialogue verbatim with approximate [MM:SS] timestamps at natural sentence or topic shifts.' },
            ],
          },
        ],
      });
      sourceTranscript = extractTextFromGeminiResponse(trResp).slice(0, 22000);
    }

    if (!sourceTranscript) {
      return jsonResponse({ error: 'Upload audio/video or paste a transcript to extract viral clips.' }, 400);
    }

    const data = await callGeminiRest({
      apiKey,
      contents: [
        `Analyze this ${durationSec.toFixed(1)}-second video transcript and extract top ${targetClipCount} high-retention viral short clips (${captionStyle} captions).`,
        nicheFocus ? `Creator Niche: ${nicheFocus}` : '',
        `Keep every clip startSec/endSec inside [0, ${durationSec.toFixed(1)}]. Break each clip's lines into 3-7 local 0-based caption chunks with emphasisWord.`,
        `--- TRANSCRIPT ---\n${sourceTranscript}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      systemInstruction: 'You are an expert short-form viral video strategist and retention editor.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          detectedTopic: { type: 'STRING' },
          clips: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                title: { type: 'STRING' },
                hookHeadline: { type: 'STRING' },
                hookType: { type: 'STRING' },
                viralScore: { type: 'INTEGER' },
                whyItGoesViral: { type: 'STRING' },
                suggestedPlatform: { type: 'STRING' },
                startSec: { type: 'NUMBER' },
                endSec: { type: 'NUMBER' },
                captions: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      startSec: { type: 'NUMBER' },
                      endSec: { type: 'NUMBER' },
                      text: { type: 'STRING' },
                      emphasisWord: { type: 'STRING' },
                    },
                    required: ['startSec', 'endSec', 'text', 'emphasisWord'],
                  },
                },
              },
              required: [
                'title',
                'hookHeadline',
                'hookType',
                'viralScore',
                'whyItGoesViral',
                'suggestedPlatform',
                'startSec',
                'endSec',
                'captions',
              ],
            },
          },
        },
        required: ['detectedTopic', 'clips'],
      },
      maxOutputTokens: 3200,
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const rawClips = Array.isArray(parsed.clips) ? parsed.clips.slice(0, 5) : [];
    const clips = rawClips.map((item, idx) => {
      const span = Math.max(4, Math.min(25, durationSec / Math.max(2, rawClips.length)));
      let startSec = Number.isFinite(Number(item?.startSec)) ? Number(item.startSec) : idx * span;
      startSec = Math.max(0, Math.min(Math.max(0, durationSec - 3), startSec));
      let endSec = Number.isFinite(Number(item?.endSec)) ? Number(item.endSec) : startSec + span;
      endSec = Math.max(startSec + 2.5, Math.min(durationSec, endSec));
      const clipDur = endSec - startSec;
      const captions = (Array.isArray(item?.captions) ? item.captions : [])
        .slice(0, 10)
        .map((c, cIdx) => {
          const text = String(c?.text || '').replace(/\s+/g, ' ').trim().slice(0, 110);
          if (!text) return null;
          let cs = Number.isFinite(Number(c?.startSec)) ? Number(c.startSec) : cIdx * 1.6;
          cs = Math.max(0, Math.min(Math.max(0, clipDur - 0.5), cs));
          let ce = Number.isFinite(Number(c?.endSec)) ? Number(c.endSec) : cs + 1.6;
          ce = Math.max(cs + 0.4, Math.min(clipDur, ce));
          return {
            id: `vcap-${idx + 1}-${cIdx + 1}`,
            startSec: Number(cs.toFixed(2)),
            endSec: Number(ce.toFixed(2)),
            text,
            emphasisWord: String(c?.emphasisWord || '').trim().slice(0, 32),
          };
        })
        .filter(Boolean);

      return {
        id: `viral-clip-${idx + 1}`,
        title: String(item?.title || `Viral Clip #${idx + 1}`).trim().slice(0, 80),
        hookHeadline: String(item?.hookHeadline || 'Stop Scrolling For This Insight').trim().slice(0, 75),
        hookType: String(item?.hookType || 'High-Retention Hook').trim().slice(0, 40),
        viralScore: Math.max(70, Math.min(99, Math.round(Number(item?.viralScore) || 92 - idx * 3))),
        whyItGoesViral: String(item?.whyItGoesViral || 'Strong opening hook and clear takeaway.').trim(),
        suggestedPlatform: String(item?.suggestedPlatform || 'TikTok · Reels · Shorts').trim(),
        startSec: Number(startSec.toFixed(2)),
        endSec: Number(endSec.toFixed(2)),
        captions:
          captions.length > 0
            ? captions
            : [
                {
                  id: `vcap-${idx + 1}-1`,
                  startSec: 0,
                  endSec: Number(clipDur.toFixed(2)),
                  text: String(item?.hookHeadline || 'Key Viral Takeaway').trim(),
                  emphasisWord: 'Viral',
                },
              ],
      };
    });

    return jsonResponse({
      sourceTranscript,
      detectedTopic: parsed.detectedTopic || 'Creator Video Highlights',
      clips,
    });
  }

  // 10. AI Shorts Clipper
  if (action === 'shorts/analyze-highlights') {
    let sourceTranscript = typeof body.sourceText === 'string' ? body.sourceText.trim().slice(0, 18000) : '';
    const durationSec = Math.max(10, Math.min(3600, Number(body.durationSec) || 60));
    const targetClipCount = Math.max(1, Math.min(5, Number(body.targetClipCount) || 3));
    const targetLanguage = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'auto';

    if (!sourceTranscript && typeof body.audioBase64 === 'string' && body.audioBase64.trim()) {
      let mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/wav';
      let cleanB64 = body.audioBase64.trim();
      const m = /^data:([^;]+);base64,(.+)$/i.exec(cleanB64);
      if (m) {
        mimeType = m[1];
        cleanB64 = m[2];
      }
      const trResp = await callGeminiRest({
        apiKey,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: mimeType === 'audio/m4a' ? 'audio/mp4' : mimeType, data: cleanB64 } },
              { text: 'Transcribe all spoken words verbatim with approximate [MM:SS] timestamps.' },
            ],
          },
        ],
      });
      sourceTranscript = extractTextFromGeminiResponse(trResp).slice(0, 18000);
    }

    if (!sourceTranscript) {
      return jsonResponse({ error: 'Provide video/audio or transcript text.' }, 400);
    }

    const data = await callGeminiRest({
      apiKey,
      contents: `Analyze this ${durationSec.toFixed(1)}-second transcript and extract top ${targetClipCount} viral short highlight clips (${targetLanguage}). Keep startSec/endSec inside [0, ${durationSec.toFixed(1)}].\n\nTranscript:\n${sourceTranscript}`,
      systemInstruction: 'You are a viral short-form video editor.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          detectedLanguage: { type: 'STRING' },
          highlights: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                title: { type: 'STRING' },
                hookHeadline: { type: 'STRING' },
                startSec: { type: 'NUMBER' },
                endSec: { type: 'NUMBER' },
                viralityScore: { type: 'INTEGER' },
                reason: { type: 'STRING' },
                captions: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      startSec: { type: 'NUMBER' },
                      endSec: { type: 'NUMBER' },
                      text: { type: 'STRING' },
                    },
                    required: ['startSec', 'endSec', 'text'],
                  },
                },
              },
              required: ['title', 'hookHeadline', 'startSec', 'endSec', 'viralityScore', 'reason', 'captions'],
            },
          },
        },
        required: ['detectedLanguage', 'highlights'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const highlights = (parsed.highlights || []).slice(0, 5).map((h, idx) => ({
      id: `short-${idx + 1}`,
      title: String(h?.title || `Highlight ${idx + 1}`),
      hookHeadline: String(h?.hookHeadline || 'Key Moment'),
      startSec: Math.max(0, Number(h?.startSec) || idx * 10),
      endSec: Math.min(durationSec, Math.max(3, Number(h?.endSec) || idx * 10 + 12)),
      viralityScore: Math.max(70, Math.min(99, Math.round(Number(h?.viralityScore) || 90))),
      reason: String(h?.reason || 'High-retention creator insight.'),
      captions: Array.isArray(h?.captions) ? h.captions : [],
    }));

    return jsonResponse({
      sourceTranscript,
      detectedLanguage: parsed.detectedLanguage || targetLanguage,
      highlights,
    });
  }

  // 11. AI Video Dubber (Transcribe & Translate)
  if (action === 'dubbing/transcribe-translate') {
    let sourceTranscript = typeof body.sourceText === 'string' ? body.sourceText.trim().slice(0, 18000) : '';
    const targetLanguage = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'mr';
    const durationSec = Math.max(3, Math.min(3600, Number(body.durationSec) || 15));
    const deliveryTone = typeof body.deliveryTone === 'string' ? body.deliveryTone : 'natural';

    if (!sourceTranscript && typeof body.audioBase64 === 'string' && body.audioBase64.trim()) {
      let mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/wav';
      let cleanB64 = body.audioBase64.trim();
      const m = /^data:([^;]+);base64,(.+)$/i.exec(cleanB64);
      if (m) {
        mimeType = m[1];
        cleanB64 = m[2];
      }
      const trResp = await callGeminiRest({
        apiKey,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: mimeType === 'audio/m4a' ? 'audio/mp4' : mimeType, data: cleanB64 } },
              { text: 'Transcribe all spoken words verbatim in the original language.' },
            ],
          },
        ],
      });
      sourceTranscript = extractTextFromGeminiResponse(trResp).slice(0, 18000);
    }

    if (!sourceTranscript) {
      return jsonResponse({ error: 'Upload media or paste dialogue text.' }, 400);
    }

    const data = await callGeminiRest({
      apiKey,
      contents: `Adapt and translate the following spoken transcript into ${targetLanguage} for a ${durationSec.toFixed(1)}-second video voiceover (${deliveryTone} tone). Split into 2 to 8 sequential dubbing segments inside [0, ${durationSec.toFixed(1)}].\n\nTranscript:\n${sourceTranscript}`,
      systemInstruction: 'You are a professional localization dubbing scriptwriter.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          detectedSourceLanguage: { type: 'STRING' },
          segments: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                startSec: { type: 'NUMBER' },
                endSec: { type: 'NUMBER' },
                originalText: { type: 'STRING' },
                dubbedText: { type: 'STRING' },
              },
              required: ['startSec', 'endSec', 'originalText', 'dubbedText'],
            },
          },
        },
        required: ['detectedSourceLanguage', 'segments'],
      },
    });

    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const segments = (parsed.segments || []).slice(0, 12).map((s, idx) => ({
      id: `dub-${idx + 1}`,
      startSec: Math.max(0, Number(s?.startSec) || idx * 3),
      endSec: Math.min(durationSec, Math.max(1, Number(s?.endSec) || (idx + 1) * 3)),
      originalText: String(s?.originalText || '').trim(),
      dubbedText: String(s?.dubbedText || '').trim(),
    }));

    return jsonResponse({
      sourceTranscript,
      detectedSourceLanguage: parsed.detectedSourceLanguage || 'Detected Speech',
      targetLanguage,
      segments,
    });
  }

  // 12. AI Avatar Generator
  if (action === 'avatar/generate') {
    const promptText = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const stylePreset = typeof body.stylePreset === 'string' ? body.stylePreset : '3d-studio';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const genderPresentation = typeof body.genderPresentation === 'string' ? body.genderPresentation : 'auto';
    const parts = [];
    if (body.selfieBase64) {
      parts.push({
        inlineData: { mimeType: body.selfieMimeType || 'image/jpeg', data: body.selfieBase64 },
      });
    }
    parts.push({
      text:
        `Design 4 distinct stylized avatar variations.\nPrompt: ${promptText || 'Stylized social profile avatars'}\nStyle: ${stylePreset}\nGender: ${genderPresentation}\nLanguage: ${language}\n` +
        `Use exact enum values: styleId (3d-studio, anime, cyberpunk, royal-ethnic, pop-art, oil-paint, ink-noir, minimal-vector), hairStyle (short-fade, side-part, curly-volume, long-waves, bun-classic, bob-sleek, spiky-modern, turban-royal), facialHair (none, light-stubble, trimmed-beard, mustache-classic), eyewear (none, round-gold, classic-black, neon-visor, aviator), expression (confident-smile, warm-grin, calm-focus, bold-wink), outfitStyle (blazer-pro, kurta-festive, hoodie-street, cyber-jacket, saree-drape, tshirt-clean), bgType (radial-glow, duotone-split, halftone-pop, nebula-mesh, studio-clean), accessory (none, headphones, earrings-gold, bindi-tilak, collar-pin).`,
    });

    const data = await callGeminiRest({
      apiKey,
      contents: [{ role: 'user', parts }],
      systemInstruction: 'You are a lead character designer and digital portrait illustrator.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          subjectSummary: { type: 'STRING' },
          variants: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                variantTitle: { type: 'STRING' },
                tagline: { type: 'STRING' },
                styleId: { type: 'STRING' },
                skinToneHex: { type: 'STRING' },
                hairStyle: { type: 'STRING' },
                hairColorHex: { type: 'STRING' },
                facialHair: { type: 'STRING' },
                eyewear: { type: 'STRING' },
                expression: { type: 'STRING' },
                outfitStyle: { type: 'STRING' },
                outfitColorHex: { type: 'STRING' },
                accentColorHex: { type: 'STRING' },
                bgType: { type: 'STRING' },
                bgStartHex: { type: 'STRING' },
                bgEndHex: { type: 'STRING' },
                accessory: { type: 'STRING' },
              },
              required: [
                'variantTitle',
                'tagline',
                'styleId',
                'skinToneHex',
                'hairStyle',
                'hairColorHex',
                'facialHair',
                'eyewear',
                'expression',
                'outfitStyle',
                'outfitColorHex',
                'accentColorHex',
                'bgType',
                'bgStartHex',
                'bgEndHex',
                'accessory',
              ],
            },
          },
        },
        required: ['subjectSummary', 'variants'],
      },
    });
    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    return jsonResponse({
      subjectSummary: parsed.subjectSummary || 'Stylized AI Avatar Pack',
      variants: Array.isArray(parsed.variants) ? parsed.variants.slice(0, 4) : [],
    });
  }

  // 13. AI Podcast Studio (Generate Script)
  if (action === 'podcast/generate-script') {
    const topicOrNotes = typeof body.topicOrNotes === 'string' ? body.topicOrNotes.trim() : '';
    const host1Name = typeof body.host1Name === 'string' ? body.host1Name.trim() : 'Aarav';
    const host2Name = typeof body.host2Name === 'string' ? body.host2Name.trim() : 'Meera';
    const turnCount = Math.max(4, Math.min(12, Number(body.turnCount) || 6));
    const language = typeof body.language === 'string' ? body.language : 'mr';
    const showStyle = typeof body.showStyle === 'string' ? body.showStyle : 'conversational';

    const data = await callGeminiRest({
      apiKey,
      contents: `Write a lively ${turnCount}-turn 2-host podcast script between "${host1Name}" (host1) and "${host2Name}" (host2) in language "${language}" (${showStyle} style).\n\nTopic:\n${topicOrNotes}`,
      systemInstruction: 'You are a top podcast producer writing natural two-host dialogue scripts.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          episodeTitle: { type: 'STRING' },
          subtitle: { type: 'STRING' },
          turns: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                speakerSlot: { type: 'STRING' },
                text: { type: 'STRING' },
              },
              required: ['speakerSlot', 'text'],
            },
          },
        },
        required: ['episodeTitle', 'subtitle', 'turns'],
      },
    });
    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    const turns = (parsed.turns || []).slice(0, 12).map((t, idx) => ({
      id: `turn-${idx + 1}`,
      speakerSlot: t?.speakerSlot === 'host2' ? 'host2' : t?.speakerSlot === 'host1' ? 'host1' : idx % 2 === 0 ? 'host1' : 'host2',
      text: String(t?.text || '').trim(),
    }));
    return jsonResponse({
      episodeTitle: parsed.episodeTitle || 'SadhanBox Creator Podcast',
      subtitle: parsed.subtitle || `${host1Name} & ${host2Name}`,
      turns,
    });
  }

  // 14. AI Music Studio (Compose)
  if (action === 'music/compose') {
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const genre = typeof body.genre === 'string' ? body.genre : 'lofi';
    const durationSec = Math.max(10, Math.min(120, Number(body.durationSec) || 24));
    const data = await callGeminiRest({
      apiKey,
      contents: `Compose a structured musical background score arrangement for: "${prompt}". Genre: ${genre}, Duration: ${durationSec}s. Return rootMidi (48..65), scaleIntervals (5-7 integers starting at 0), chordRoots (4 integers), melodySteps (16 integers -1..10), bassSteps (16 integers -1..2), leadSynth, drumStyle.`,
      systemInstruction: 'You are a film composer and music producer creating royalty-free background music blueprints.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          trackTitle: { type: 'STRING' },
          moodSummary: { type: 'STRING' },
          musicalKey: { type: 'STRING' },
          bpm: { type: 'INTEGER' },
          rootMidi: { type: 'INTEGER' },
          scaleIntervals: { type: 'ARRAY', items: { type: 'INTEGER' } },
          chordRoots: { type: 'ARRAY', items: { type: 'INTEGER' } },
          melodySteps: { type: 'ARRAY', items: { type: 'INTEGER' } },
          bassSteps: { type: 'ARRAY', items: { type: 'INTEGER' } },
          leadSynth: { type: 'STRING' },
          drumStyle: { type: 'STRING' },
          productionNotes: { type: 'STRING' },
        },
        required: [
          'trackTitle',
          'moodSummary',
          'musicalKey',
          'bpm',
          'rootMidi',
          'scaleIntervals',
          'chordRoots',
          'melodySteps',
          'bassSteps',
          'leadSynth',
          'drumStyle',
          'productionNotes',
        ],
      },
    });
    const raw = parseJsonStrict(extractTextFromGeminiResponse(data));
    return jsonResponse({
      trackTitle: raw.trackTitle || 'SadhanBox Studio Score',
      moodSummary: raw.moodSummary || 'Atmospheric background groove',
      musicalKey: raw.musicalKey || 'C Minor',
      bpm: Math.max(60, Math.min(165, Math.round(Number(raw.bpm) || 96))),
      rootMidi: Math.max(48, Math.min(65, Math.round(Number(raw.rootMidi) || 57))),
      scaleIntervals: Array.isArray(raw.scaleIntervals) && raw.scaleIntervals.length >= 4 ? raw.scaleIntervals : [0, 2, 3, 5, 7, 10],
      chordRoots: Array.isArray(raw.chordRoots) && raw.chordRoots.length === 4 ? raw.chordRoots : [0, -4, -2, -5],
      melodySteps: Array.isArray(raw.melodySteps) && raw.melodySteps.length === 16 ? raw.melodySteps : [0, -1, 2, 3, 4, -1, 3, 2, 1, -1, 2, 4, 5, 4, 2, -1],
      bassSteps: Array.isArray(raw.bassSteps) && raw.bassSteps.length === 16 ? raw.bassSteps : [0, -1, -1, 1, 0, -1, 2, -1, 0, -1, 1, -1, 0, -1, 2, 1],
      leadSynth: raw.leadSynth || 'warm-piano',
      drumStyle: raw.drumStyle || 'lofi-chill',
      productionNotes: raw.productionNotes || 'Balanced studio loop.',
    });
  }

  // 15. AI Animation Maker Prompt Enhancer & AI Cinematic Director
  if (action === 'animation/enhance-prompt') {
    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const data = await callGeminiRest({
      apiKey,
      contents: `Mode: ${body.mode || 'text'}, Art Style: ${body.artStyle || 'anime'}, Language: ${body.language || 'en'}, Prompt: "${rawPrompt}". Rewrite a vivid 25-45 word English motion prompt, short overlayTitle, cameraMotion (zoom-in, zoom-out, pan-left, pan-right, orbit-drift), particleEffect (fireflies, sakura-drift, neon-rain, golden-bokeh, speed-lines, starfield), and 3 hex colors.`,
      systemInstruction: 'You are a creative animation director.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          enhancedPrompt: { type: 'STRING' },
          overlayTitle: { type: 'STRING' },
          cameraMotion: { type: 'STRING' },
          particleEffect: { type: 'STRING' },
          primaryHex: { type: 'STRING' },
          secondaryHex: { type: 'STRING' },
          accentHex: { type: 'STRING' },
        },
        required: ['enhancedPrompt', 'overlayTitle', 'cameraMotion', 'particleEffect', 'primaryHex', 'secondaryHex', 'accentHex'],
      },
    });
    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    return jsonResponse({
      enhancedPrompt: String(parsed.enhancedPrompt || rawPrompt).trim(),
      overlayTitle: String(parsed.overlayTitle || rawPrompt).trim().slice(0, 60),
      cameraMotion: parsed.cameraMotion || 'zoom-in',
      particleEffect: parsed.particleEffect || 'fireflies',
      primaryHex: normalizeHexColor(parsed.primaryHex, '#1E1B4B'),
      secondaryHex: normalizeHexColor(parsed.secondaryHex, '#6D28D9'),
      accentHex: normalizeHexColor(parsed.accentHex, '#FBBF24'),
    });
  }

  if (action === 'cinematic/direct-shot') {
    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const data = await callGeminiRest({
      apiKey,
      contents: `Film idea: "${rawPrompt}", colorGrade: ${body.colorGrade || 'teal-orange'}, language: ${body.language || 'en'}. Write a 35mm 24fps cinema shot prompt (cinematicPrompt), filmTitle, slateTag, cameraMove, colorGrade.`,
      systemInstruction: 'You are an award-winning cinematographer.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          cinematicPrompt: { type: 'STRING' },
          filmTitle: { type: 'STRING' },
          slateTag: { type: 'STRING' },
          cameraMove: { type: 'STRING' },
          colorGrade: { type: 'STRING' },
        },
        required: ['cinematicPrompt', 'filmTitle', 'slateTag', 'cameraMove', 'colorGrade'],
      },
    });
    const parsed = parseJsonStrict(extractTextFromGeminiResponse(data));
    return jsonResponse({
      cinematicPrompt: String(parsed.cinematicPrompt || rawPrompt).trim(),
      filmTitle: String(parsed.filmTitle || rawPrompt).trim().slice(0, 60),
      slateTag: String(parsed.slateTag || 'CINEMA STUDIO · 35MM · 24FPS').trim(),
      cameraMove: parsed.cameraMove || 'dolly-push',
      colorGrade: parsed.colorGrade || body.colorGrade || 'teal-orange',
    });
  }

  // 16. TTS Voiceover Routes
  if (action === 'faceless-video/generate-tts') {
    const rawScenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 8) : [];
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const validScenes = rawScenes
      .map((s, idx) => ({
        sceneNumber: Number(s?.sceneNumber) || idx + 1,
        text: String(s?.text || '').trim(),
      }))
      .filter((s) => s.text.length > 0);
    const clips = await Promise.all(
      validScenes.map(async (s) => {
        const wav = await synthesizeTtsClip({ apiKey, text: s.text, voiceName });
        return {
          sceneNumber: s.sceneNumber,
          audioBase64: wav.audioBase64,
          mimeType: 'audio/wav',
          durationSec: wav.durationSec,
        };
      })
    );
    return jsonResponse({ clips });
  }

  if (action === 'story-video/generate-narration') {
    const rawScenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 8) : [];
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const clips = [];
    for (const [idx, s] of rawScenes.entries()) {
      const text = String(s?.text || '').trim();
      if (!text) continue;
      const wav = await synthesizeTtsClip({ apiKey, text, voiceName });
      clips.push({
        sceneNumber: Number(s?.sceneNumber) || idx + 1,
        audioBase64: wav.audioBase64,
        mimeType: 'audio/wav',
        durationSec: wav.durationSec,
      });
    }
    return jsonResponse({ clips });
  }

  if (action === 'presentation-video/generate-voiceover') {
    const rawSlides = Array.isArray(body.slides) ? body.slides.slice(0, 12) : [];
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const clips = [];
    for (const [idx, s] of rawSlides.entries()) {
      const text = String(s?.text || '').trim();
      if (!text) continue;
      const wav = await synthesizeTtsClip({ apiKey, text, voiceName });
      clips.push({
        slideNumber: Number(s?.slideNumber) || idx + 1,
        audioBase64: wav.audioBase64,
        mimeType: 'audio/wav',
        durationSec: wav.durationSec,
      });
    }
    return jsonResponse({ clips });
  }

  if (action === 'social-ad/generate-voiceover') {
    const rawScenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 6) : [];
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const clips = [];
    for (const [idx, s] of rawScenes.entries()) {
      const text = String(s?.text || '').trim();
      if (!text) continue;
      const wav = await synthesizeTtsClip({ apiKey, text, voiceName });
      clips.push({
        sceneNumber: Number(s?.sceneNumber) || idx + 1,
        audioBase64: wav.audioBase64,
        mimeType: 'audio/wav',
        durationSec: wav.durationSec,
      });
    }
    return jsonResponse({ clips });
  }

  if (action === 'dubbing/synthesize-voice') {
    const rawSegs = Array.isArray(body.segments) ? body.segments.slice(0, 10) : [];
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const clips = [];
    for (const [idx, seg] of rawSegs.entries()) {
      const text = String(seg?.dubbedText || '').trim();
      if (!text) continue;
      const wav = await synthesizeTtsClip({ apiKey, text, voiceName });
      clips.push({
        id: String(seg?.id || `dub-${idx + 1}`),
        startSec: Number(seg?.startSec) || 0,
        endSec: Number(seg?.endSec) || wav.durationSec,
        audioBase64: wav.audioBase64,
        mimeType: 'audio/wav',
        durationSec: wav.durationSec,
      });
    }
    return jsonResponse({ clips });
  }

  if (action === 'lip-sync/tts-audio') {
    const text = String(body.scriptText || '').trim();
    if (!text) return jsonResponse({ error: 'Enter script text for speech synthesis.' }, 400);
    const voiceName = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
    const wav = await synthesizeTtsClip({ apiKey, text, voiceName });
    return jsonResponse({
      audioBase64: wav.audioBase64,
      mimeType: 'audio/wav',
      durationSec: wav.durationSec,
    });
  }

  if (action === 'podcast/synthesize-episode') {
    const turns = Array.isArray(body.turns) ? body.turns.slice(0, 12) : [];
    const host1 = String(body.host1Name || 'Aarav').trim();
    const host2 = String(body.host2Name || 'Meera').trim();
    const scriptText = turns
      .map((t) => `${t?.speakerSlot === 'host2' ? host2 : host1}: ${String(t?.text || '').trim()}`)
      .filter(Boolean)
      .join('\n');
    const data = await callGeminiRest({
      apiKey,
      model: PODCAST_TTS_GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: scriptText }] }],
      generationConfigExtra: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              { speaker: host1, voiceConfig: { prebuiltVoiceConfig: { voiceName: body.host1Voice || 'Charon' } } },
              { speaker: host2, voiceConfig: { prebuiltVoiceConfig: { voiceName: body.host2Voice || 'Kore' } } },
            ],
          },
        },
      },
    });
    const audioPart = (data?.candidates?.[0]?.content?.parts || []).find((p) => Boolean(p?.inlineData?.data));
    if (!audioPart?.inlineData?.data) {
      return jsonResponse({ error: 'Multi-speaker TTS returned empty audio.' }, 502);
    }
    const wav = ensureWavBase64(audioPart.inlineData.data, audioPart.inlineData.mimeType || '');
    return jsonResponse({
      audioBase64: wav.audioBase64,
      mimeType: 'audio/wav',
      durationSec: wav.durationSec,
    });
  }

  return null;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const apiKey = getApiKey(context.env);
  return jsonResponse({
    ok: true,
    geminiConfigured: Boolean(apiKey),
    model: DEFAULT_GEMINI_MODEL,
    transcribeModel: DEFAULT_GEMINI_MODEL,
    analysisModel: DEFAULT_GEMINI_MODEL,
    composerModel: DEFAULT_GEMINI_MODEL,
    scriptModel: DEFAULT_GEMINI_MODEL,
    ttsModel: TTS_GEMINI_MODEL,
    podcastTtsModel: PODCAST_TTS_GEMINI_MODEL,
    provider: 'cloudflare-pages',
  });
}

export async function onRequestPost(context) {
  try {
    const apiKey = getApiKey(context.env);
    if (!apiKey) {
      return jsonResponse(
        {
          code: 'API_KEY_MISSING',
          geminiConfigured: false,
          error:
            'Gemini API key is not configured on Cloudflare Pages (GEMINI_API_KEY). Add GEMINI_API_KEY in Cloudflare Pages Environment Variables.',
        },
        503
      );
    }

    const body = await context.request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
    }

    const reqUrl = new URL(context.request.url);
    const rawAction = body.action || body.endpoint || reqUrl.searchParams.get('action') || '';
    const action = normalizeAction(rawAction);
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;

    if (action) {
      const actionResp = await handleAction(action, payload, apiKey);
      if (actionResp) return actionResp;
    }

    // Generic Gemini REST passthrough for direct { prompt / contents } callers
    const contents = payload.contents || payload.prompt;
    if (!contents) {
      return jsonResponse(
        { error: 'Provide either a supported tool "action" or "prompt" / "contents".' },
        400
      );
    }

    const data = await callGeminiRest({
      apiKey,
      model: typeof payload.model === 'string' && payload.model.trim() ? payload.model.trim() : DEFAULT_GEMINI_MODEL,
      contents,
      systemInstruction: payload.systemInstruction,
      responseMimeType: payload.responseMimeType,
      responseSchema: payload.responseSchema,
      maxOutputTokens: payload.maxOutputTokens,
    });

    const text = extractTextFromGeminiResponse(data);
    let parsedData = null;
    if (payload.responseMimeType === 'application/json' && text) {
      try {
        parsedData = parseJsonStrict(text);
      } catch {
        parsedData = null;
      }
    }

    return jsonResponse({
      ok: true,
      model: DEFAULT_GEMINI_MODEL,
      text,
      data: parsedData,
      candidates: data?.candidates || [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini request failed.';
    const status = Number(err?.status) || 500;
    return jsonResponse({ error: message }, status >= 400 && status < 600 ? status : 500);
  }
}
