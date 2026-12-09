import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type SummaryFocusLang = 'all' | 'mr' | 'hi' | 'en';
export type SummaryStyle = 'detailed' | 'bullets' | 'reels';

export interface LocalizedTextBlock {
  en: string;
  mr: string;
  hi: string;
}

export interface VideoChapterItem {
  timestamp: string;
  seconds: number;
  titleEn: string;
  titleMr: string;
  titleHi: string;
  summaryEn: string;
  summaryMr: string;
  summaryHi: string;
}

export interface VideoSummaryMetadata {
  videoId: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
  durationSec: number;
}

export interface VideoSummaryResponse {
  videoTitle: string;
  detectedLanguage: string;
  estimatedReadTimeMin: number;
  summary: LocalizedTextBlock;
  keyTakeaways: LocalizedTextBlock[];
  chapters: VideoChapterItem[];
  actionItems: LocalizedTextBlock[];
  reelsHooks: LocalizedTextBlock[];
  sourceUsed: 'user-transcript' | 'youtube-captions' | 'youtube-metadata';
  transcriptPreview: string;
  transcriptLength: number;
  metadata?: VideoSummaryMetadata;
}

export class VideoSummarizerApiError extends Error {
  code?: string;
  metadata?: VideoSummaryMetadata;

  constructor(message: string, code?: string, metadata?: VideoSummaryMetadata) {
    super(message);
    this.name = 'VideoSummarizerApiError';
    this.code = code;
    this.metadata = metadata;
  }
}

export function extractYouTubeIdClient(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./i, '').replace(/^m\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
      const vParam = parsed.searchParams.get('v') || '';
      if (/^[A-Za-z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
        const candidate = parts[1];
        return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function normalizeSrtTimeToShort(timeToken: string): string {
  const clean = timeToken.trim().split(/[.,]/)[0] || '';
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    const [h, m, s] = parts;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  if (parts.length === 2 && parts.every((n) => !Number.isNaN(n))) {
    return `${String(parts[0]).padStart(2, '0')}:${String(parts[1]).padStart(2, '0')}`;
  }
  return '00:00';
}

export function parseSubtitleFileText(rawText: string, fileName: string): string {
  const lower = fileName.toLowerCase();
  if (!lower.endsWith('.srt') && !lower.endsWith('.vtt')) {
    return rawText.trim();
  }

  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalized.split(/\n{2,}/);
  const outputLines: string[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (lines[0].startsWith('WEBVTT') || lines[0].startsWith('NOTE') || lines[0].startsWith('STYLE')) {
      continue;
    }

    const timeLineIndex = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIndex !== -1) {
      const startToken = lines[timeLineIndex].split('-->')[0]?.trim() || '00:00';
      const ts = normalizeSrtTimeToShort(startToken);
      const captionText = lines
        .slice(timeLineIndex + 1)
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (captionText) {
        outputLines.push(`[${ts}] ${captionText}`);
      }
    } else {
      const plain = lines
        .filter((l) => !/^\d+$/.test(l))
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .trim();
      if (plain) {
        outputLines.push(plain);
      }
    }
  }

  return outputLines.join('\n').trim();
}

export interface SampleTranscriptPreset {
  id: string;
  label: string;
  badge: string;
  youtubeUrl: string;
  transcript: string;
}

export const SAMPLE_VIDEO_TRANSCRIPTS: SampleTranscriptPreset[] = [
  {
    id: 'small-business-reels',
    label: 'Shop Reels Marketing (Marathi)',
    badge: 'Marathi · 04:10',
    youtubeUrl: '',
    transcript: `[00:00] नमस्कार मित्रांनो, आज आपण पाहणार आहोत की स्थानिक दुकानदार आणि छोटे व्यवसाय इंस्टाग्राम रील्स वापरून ग्राहक कसे वाढवू शकतात.
[00:45] पहिली चूक म्हणजे थेट किंमत आणि ऑफर सांगून व्हिडिओ सुरू करणे. पहिल्या ३ सेकंदात ग्राहकाची समस्या किंवा गरज दाखवा. उदाहरणार्थ, "उन्हाळ्यात घर थंड ठेवण्याचे ३ सोपे उपाय" असा हुक वापरा.
[01:35] दुसरी महत्त्वाची गोष्ट म्हणजे मराठी आणि सोप्या हिंदी भाषेत बोलणे. स्थानिक लोक जेव्हा त्यांच्या भाषेत माहिती ऐकतात तेव्हा विश्वास लवकर बसतो आणि शेअरिंग वाढते.
[02:25] तिसरी टीप: तुमच्या उत्पादनाचा जवळून व्हिडिओ काढा, प्रकाशाची काळजी घ्या आणि स्क्रीनवर मोठे स्पष्ट सबटायटल्स टाका कारण ६० टक्के लोक आवाज बंद ठेवून रील्स पाहतात.
[03:15] चौथी टीप: व्हिडिओच्या शेवटी स्पष्ट Call-to-Action द्या — जसे की "तुमच्या शहराचे नाव कमेंट करा" किंवा "व्हॉट्सॲप नंबर बायोमध्ये आहे". दर आठवड्याला किमान ३ रील्स टाकल्यास ३० दिवसांत चांगला प्रतिसाद मिळतो.`,
  },
  {
    id: 'ai-study-workflow',
    label: 'AI Productivity & Study Workflow',
    badge: 'English · 06:20',
    youtubeUrl: '',
    transcript: `[00:00] Welcome back! Today we are breaking down a practical five-step workflow to study faster and summarize long lectures without losing comprehension.
[00:55] Step one is active framing. Before watching a 45-minute lecture, write down three questions you want answered. This forces your brain to filter signal from noise.
[02:10] Step two is extracting key concepts into structured chapters. Instead of writing verbatim sentences, group ideas into problem, mechanism, and real-world example.
[03:30] Step three is multilingual reinforcement. Explaining a complex concept in your native language like Marathi or Hindi immediately reveals gaps in your understanding.
[04:45] Step four is spaced recall. Turn your summary takeaways into five quick self-test prompts and review them after 24 hours and 7 days.
[05:35] Finally, convert the summary into an actionable checklist so every video you watch leads to one concrete skill or mini-project completed this week.`,
  },
  {
    id: 'sip-finance-hindi',
    label: 'SIP & Mutual Fund Basics (Hindi)',
    badge: 'Hindi · 05:00',
    youtubeUrl: '',
    transcript: `[00:00] नमस्ते दोस्तों, आज के वीडियो में हम आसान भाषा में समझेंगे कि SIP यानी Systematic Investment Plan क्या होता है और कंपाउंडिंग कैसे काम करती है।
[00:50] सबसे पहले, SIP कोई अलग प्रोडक्ट नहीं है बल्कि म्यूचुअल फंड में हर महीने थोड़ी-थोड़ी रकम निवेश करने का एक अनुशासित तरीका है। आप सिर्फ 500 रुपये महीने से भी शुरुआत कर सकते हैं।
[01:55] दूसरा बड़ा फायदा है Rupee Cost Averaging। जब बाजार नीचे होता है तो आपको उसी रकम में ज्यादा यूनिट्स मिलती हैं और जब बाजार ऊपर जाता है तो आपकी यूनिट्स की वैल्यू बढ़ती है।
[03:10] तीसरा नियम है समय का जादू यानी Compounding। अगर आप 10 साल के बजाय 20 साल तक निवेश जारी रखते हैं, तो आखिरी 5 सालों में वेल्थ सबसे तेज़ी से बढ़ती है।
[04:15] शुरुआत करने से पहले हमेशा 6 महीने का इमरजेंसी फंड अलग रखें और अपनी रिस्क क्षमता के अनुसार इंडेक्स या फ्लेक्सी-कैप फंड चुनें।`,
  },
];

export async function summarizeVideoWithApi(params: {
  youtubeUrl: string;
  transcript: string;
  focusLang: SummaryFocusLang;
  summaryStyle: SummaryStyle;
}): Promise<VideoSummaryResponse> {
  const response = await fetchWithTimeout(
    '/api/summarize-video',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    },
    60000
  );

  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    if (!response.ok) {
      throw new VideoSummarizerApiError(
        `Server error (HTTP ${response.status}): ${text.slice(0, 180) || 'Unable to reach summarization API.'}`
      );
    }
    throw new VideoSummarizerApiError('Received an unexpected non-JSON response from the server.');
  }

  if (!response.ok) {
    const errMsg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : `Summarization failed (HTTP ${response.status}).`;
    const code = typeof parsed.code === 'string' ? parsed.code : undefined;
    const metadata = parsed.metadata as VideoSummaryMetadata | undefined;
    throw new VideoSummarizerApiError(errMsg, code, metadata);
  }

  return parsed as unknown as VideoSummaryResponse;
}

export function buildSummaryMarkdown(
  data: VideoSummaryResponse,
  viewLang: SummaryFocusLang
): string {
  const langs: Array<'mr' | 'hi' | 'en'> =
    viewLang === 'all' ? ['mr', 'hi', 'en'] : [viewLang];

  const langHeading: Record<'mr' | 'hi' | 'en', string> = {
    mr: 'मराठी (Marathi)',
    hi: 'हिंदी (Hindi)',
    en: 'English',
  };

  const lines: string[] = [
    `# ${data.videoTitle}`,
    '',
    `- **Detected Language:** ${data.detectedLanguage}`,
    `- **Estimated Read Time:** ${data.estimatedReadTimeMin} min`,
  ];

  if (data.metadata?.videoId) {
    lines.push(`- **YouTube Link:** https://www.youtube.com/watch?v=${data.metadata.videoId}`);
  }

  lines.push('', '## Summary');
  for (const l of langs) {
    lines.push(`### ${langHeading[l]}`, data.summary[l], '');
  }

  lines.push('## Key Takeaways');
  data.keyTakeaways.forEach((item, idx) => {
    if (langs.length === 1) {
      lines.push(`${idx + 1}. ${item[langs[0]]}`);
    } else {
      lines.push(
        `${idx + 1}. **MR:** ${item.mr}`,
        `   **HI:** ${item.hi}`,
        `   **EN:** ${item.en}`
      );
    }
  });

  if (data.chapters.length > 0) {
    lines.push('', '## Timestamped Chapters');
    data.chapters.forEach((ch) => {
      if (langs.length === 1) {
        const l = langs[0];
        const title = l === 'mr' ? ch.titleMr : l === 'hi' ? ch.titleHi : ch.titleEn;
        const body = l === 'mr' ? ch.summaryMr : l === 'hi' ? ch.summaryHi : ch.summaryEn;
        lines.push(`- **[${ch.timestamp}] ${title}:** ${body}`);
      } else {
        lines.push(
          `- **[${ch.timestamp}] ${ch.titleEn}**`,
          `  - MR: ${ch.titleMr} — ${ch.summaryMr}`,
          `  - HI: ${ch.titleHi} — ${ch.summaryHi}`,
          `  - EN: ${ch.summaryEn}`
        );
      }
    });
  }

  if (data.actionItems.length > 0) {
    lines.push('', '## Action Items');
    data.actionItems.forEach((item) => {
      if (langs.length === 1) {
        lines.push(`- ${item[langs[0]]}`);
      } else {
        lines.push(`- MR: ${item.mr} | HI: ${item.hi} | EN: ${item.en}`);
      }
    });
  }

  if (data.reelsHooks.length > 0) {
    lines.push('', '## Reels / Shorts Hook Ideas');
    data.reelsHooks.forEach((item) => {
      if (langs.length === 1) {
        lines.push(`- ${item[langs[0]]}`);
      } else {
        lines.push(`- MR: ${item.mr} | HI: ${item.hi} | EN: ${item.en}`);
      }
    });
  }

  lines.push('', '---', 'Generated with SadhanBox AI Video Summarizer (https://sadhanbox.in/ai-video-summarizer)');
  return lines.join('\n');
}
