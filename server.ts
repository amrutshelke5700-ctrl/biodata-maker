import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-4-hydrogen';
const TTS_MODEL_ID = 'gemini-3.8-flash-lite-tts';
const MAX_TRANSCRIPT_CHARS = 55000;

interface YouTubeContextResult {
  videoId: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
  durationSec: number;
  transcriptText: string;
  descriptionText: string;
  captionLanguage: string;
  captionExtractionError?: string;
}

interface SummarizeRequestBody {
  youtubeUrl?: string;
  transcript?: string;
  focusLang?: 'mr' | 'hi' | 'en' | 'all';
  summaryStyle?: 'detailed' | 'bullets' | 'reels';
}

interface FacelessPlanRequestBody {
  topic?: string;
  language?: 'mr' | 'hi' | 'en';
  tone?: 'educational' | 'motivational' | 'story' | 'promo';
  durationTargetSec?: number;
}

interface FacelessTtsRequestBody {
  scenes?: Array<{ sceneNumber?: number; text?: string }>;
  voiceName?: string;
  language?: 'mr' | 'hi' | 'en';
  tone?: 'educational' | 'motivational' | 'story' | 'promo';
}

function getConfiguredGeminiApiKey(): string {
  const candidates = [process.env.GEMINI_API_KEY, process.env.VITE_GEMINI_API_KEY];
  for (const candidate of candidates) {
    const trimmed = (candidate || '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return '';
}

let cachedGeminiKey = '';
let sharedAiClient: GoogleGenAI | null = null;
let sharedTtsAiClient: GoogleGenAI | null = null;

function getAiClients(): { ai: GoogleGenAI; ttsAi: GoogleGenAI } | null {
  const apiKey = getConfiguredGeminiApiKey();
  if (!apiKey) return null;
  if (!sharedAiClient || !sharedTtsAiClient || cachedGeminiKey !== apiKey) {
    cachedGeminiKey = apiKey;
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    sharedTtsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return { ai: sharedAiClient, ttsAi: sharedTtsAiClient };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCharCode(Number(dec)))
    .replace(/\u200B/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatSecondsTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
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

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function extractBalancedJsonObject(source: string, marker: string): string | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf('{', idx);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escapeNext = false;

  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          return source.slice(start, i + 1);
        }
      }
    }
  }
  return null;
}

function parseTimedTextXml(xml: string): string {
  const lines: string[] = [];
  const regex = /<text\b[^>]*start="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let match: RegExpExecArray | null = null;
  while ((match = regex.exec(xml)) !== null) {
    const sec = Number(match[1]) || 0;
    const rawText = match[2].replace(/<[^>]+>/g, ' ');
    const text = decodeHtmlEntities(rawText);
    if (text) {
      lines.push(`[${formatSecondsTimestamp(sec)}] ${text}`);
    }
  }
  return lines.join('\n');
}

function parseJson3Captions(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson) as {
      events?: Array<{
        tStartMs?: number;
        segs?: Array<{ utf8?: string }>;
      }>;
    };
    const lines: string[] = [];
    for (const ev of parsed.events || []) {
      const startMs = typeof ev.tStartMs === 'number' ? ev.tStartMs : 0;
      const text = decodeHtmlEntities((ev.segs || []).map((s) => s.utf8 || '').join(''));
      if (text) {
        lines.push(`[${formatSecondsTimestamp(startMs / 1000)}] ${text}`);
      }
    }
    return lines.join('\n');
  } catch {
    return '';
  }
}

async function fetchYouTubeContext(videoId: string): Promise<YouTubeContextResult> {
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  let title = '';
  let authorName = '';
  let durationSec = 0;
  let descriptionText = '';
  let transcriptText = '';
  let captionLanguage = '';
  let captionExtractionError: string | undefined;

  // 1. Fetch lightweight oEmbed metadata
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`
    )}&format=json`;
    const oembedRes = await fetchWithTimeout(oembedUrl, {}, 6000);
    if (oembedRes.ok) {
      const data = (await oembedRes.json()) as {
        title?: string;
        author_name?: string;
        thumbnail_url?: string;
      };
      title = data.title?.trim() || '';
      authorName = data.author_name?.trim() || '';
    }
  } catch {
    // Non-fatal; continue to watch page metadata
  }

  // 2. Fetch watch page HTML for captions & full video details
  try {
    const watchRes = await fetchWithTimeout(
      `https://www.youtube.com/watch?v=${videoId}&hl=en`,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9,mr;q=0.8,hi;q=0.8',
        },
      },
      8000
    );

    if (watchRes.ok) {
      const html = await watchRes.text();
      const playerJsonStr =
        extractBalancedJsonObject(html, 'var ytInitialPlayerResponse =') ||
        extractBalancedJsonObject(html, 'ytInitialPlayerResponse =');

      if (playerJsonStr) {
        const player = JSON.parse(playerJsonStr) as {
          videoDetails?: {
            title?: string;
            author?: string;
            lengthSeconds?: string;
            shortDescription?: string;
          };
          captions?: {
            playerCaptionsTracklistRenderer?: {
              captionTracks?: Array<{
                baseUrl?: string;
                languageCode?: string;
                kind?: string;
              }>;
            };
          };
        };

        if (player.videoDetails) {
          title = title || player.videoDetails.title?.trim() || '';
          authorName = authorName || player.videoDetails.author?.trim() || '';
          durationSec = Number(player.videoDetails.lengthSeconds || 0) || 0;
          descriptionText = player.videoDetails.shortDescription?.trim() || '';
        }

        const tracks = player.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
        if (tracks.length > 0) {
          const priorityScore = (t: { languageCode?: string; kind?: string }) => {
            const code = (t.languageCode || '').toLowerCase();
            const isManual = t.kind !== 'asr' ? 10 : 0;
            if (code === 'en' || code.startsWith('en-')) return 50 + isManual;
            if (code === 'mr' || code.startsWith('mr-')) return 45 + isManual;
            if (code === 'hi' || code.startsWith('hi-')) return 40 + isManual;
            return 10 + isManual;
          };

          const sorted = [...tracks].sort((a, b) => priorityScore(b) - priorityScore(a));
          const chosen = sorted.find((t) => Boolean(t.baseUrl));

          if (chosen?.baseUrl) {
            captionLanguage = chosen.languageCode || 'unknown';
            const json3Url = chosen.baseUrl.includes('fmt=')
              ? chosen.baseUrl
              : `${chosen.baseUrl}&fmt=json3`;
            const capRes = await fetchWithTimeout(json3Url, {}, 7000);
            if (capRes.ok) {
              const rawCap = await capRes.text();
              transcriptText = rawCap.trim().startsWith('{')
                ? parseJson3Captions(rawCap)
                : parseTimedTextXml(rawCap);
            }
          }
        } else {
          captionExtractionError = 'No caption tracks found on this YouTube video.';
        }
      } else {
        captionExtractionError = 'YouTube player metadata could not be parsed automatically.';
      }
    } else {
      captionExtractionError = `YouTube returned HTTP ${watchRes.status}.`;
    }
  } catch (err) {
    captionExtractionError = err instanceof Error ? err.message : 'Unable to fetch YouTube captions.';
  }

  return {
    videoId,
    title,
    authorName,
    thumbnailUrl,
    durationSec,
    transcriptText: transcriptText.slice(0, MAX_TRANSCRIPT_CHARS),
    descriptionText: descriptionText.slice(0, 6000),
    captionLanguage,
    captionExtractionError,
  };
}

function parseTimestampSeconds(ts: string): number {
  const parts = ts
    .trim()
    .split(':')
    .map((p) => Number(p.replace(/[^\d]/g, '')));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

const app = express();
const defaultJsonParser = express.json({ limit: '2mb' });
const lipSyncMediaJsonParser = express.json({ limit: '16mb' });
const animationMediaJsonParser = express.json({ limit: '16mb' });
app.use((req, res, next) => {
  if (req.path === '/api/lip-sync/submit' || req.path === '/api/animation/submit') {
    next();
    return;
  }
  defaultJsonParser(req, res, next);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
  });
});

app.post('/api/summarize-video', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as SummarizeRequestBody;
    const rawYoutubeUrl = typeof body.youtubeUrl === 'string' ? body.youtubeUrl.trim() : '';
    const rawTranscript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    const focusLang = body.focusLang || 'all';
    const summaryStyle = body.summaryStyle || 'detailed';

    if (!rawYoutubeUrl && !rawTranscript) {
      res.status(400).json({
        error: 'Please enter a YouTube video URL or paste a video transcript / subtitle file.',
      });
      return;
    }

    const videoId = rawYoutubeUrl ? extractYouTubeVideoId(rawYoutubeUrl) : null;
    if (rawYoutubeUrl && !videoId && !rawTranscript) {
      res.status(400).json({
        error:
          'Invalid YouTube URL. Please enter a valid link like https://www.youtube.com/watch?v=... or https://youtu.be/...',
      });
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets or environment variables to run live AI summarization.',
      });
      return;
    }

    let ytContext: YouTubeContextResult | null = null;
    if (videoId) {
      ytContext = await fetchYouTubeContext(videoId);
    }

    const effectiveTranscript = (rawTranscript || ytContext?.transcriptText || '').slice(
      0,
      MAX_TRANSCRIPT_CHARS
    );
    const hasTranscript = effectiveTranscript.length >= 30;
    const hasSubstantialDescription =
      Boolean(ytContext?.descriptionText) && (ytContext?.descriptionText.length || 0) >= 180;

    if (!hasTranscript && !hasSubstantialDescription) {
      res.status(422).json({
        code: 'CAPTION_UNAVAILABLE',
        error:
          'Automatic captions are unavailable or disabled for this YouTube video. Please paste the video transcript or upload an .srt / .vtt subtitle file below so Gemini AI can summarize it accurately.',
        metadata: ytContext
          ? {
              videoId: ytContext.videoId,
              title: ytContext.title,
              authorName: ytContext.authorName,
              thumbnailUrl: ytContext.thumbnailUrl,
              durationSec: ytContext.durationSec,
            }
          : undefined,
      });
      return;
    }

    const sourceUsed: 'user-transcript' | 'youtube-captions' | 'youtube-metadata' = rawTranscript
      ? 'user-transcript'
      : hasTranscript
        ? 'youtube-captions'
        : 'youtube-metadata';

    const styleInstruction =
      summaryStyle === 'bullets'
        ? 'Keep summaries punchy, scannable, and executive-bullet focused for fast reading.'
        : summaryStyle === 'reels'
          ? 'Emphasize viral hooks, key retention points, and creator script angles alongside clear summary notes.'
          : 'Provide thorough, well-structured educational study notes with clear context and practical clarity.';

    const contextHeader = [
      ytContext?.title ? `YouTube Title: ${ytContext.title}` : '',
      ytContext?.authorName ? `Channel / Creator: ${ytContext.authorName}` : '',
      ytContext?.durationSec
        ? `Video Duration: ${formatSecondsTimestamp(ytContext.durationSec)} (${ytContext.durationSec}s)`
        : '',
      `Primary Focus Language: ${focusLang === 'mr' ? 'Marathi' : focusLang === 'hi' ? 'Hindi' : focusLang === 'en' ? 'English' : 'Marathi, Hindi, and English equally'}`,
      `Summary Style: ${styleInstruction}`,
    ]
      .filter(Boolean)
      .join('\n');

    const contentPayload = hasTranscript
      ? `${contextHeader}\n\nSOURCE TRANSCRIPT:\n${effectiveTranscript}`
      : `${contextHeader}\n\nVIDEO DESCRIPTION & METADATA (captions were unavailable):\n${ytContext?.descriptionText || ''}`;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Analyze the following video transcript/content and generate a complete multilingual summary package in English, natural Marathi (मराठी in Devanagari), and natural Hindi (हिंदी in Devanagari).\n\n${contentPayload}`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'You are SadhanBox AI Video Analyst, an expert multilingual educator and content strategist for Indian audiences. ' +
          'Stay strictly grounded in the provided transcript or video metadata without inventing facts or quotes not supported by the source. ' +
          'Write natural, fluent, idiomatic Marathi (मराठी) and Hindi (हिंदी) alongside crisp English—avoid robotic literal translations. ' +
          'For chapters, derive 3 to 7 chronological chapters with MM:SS timestamps matching transcript cues when present (or sensible progressive timestamps).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            videoTitle: {
              type: Type.STRING,
              description: 'Concise title describing the video topic.',
            },
            detectedLanguage: {
              type: Type.STRING,
              description: 'Detected source language of the transcript (e.g. English, Marathi, Hindi, Hinglish).',
            },
            estimatedReadTimeMin: {
              type: Type.INTEGER,
              description: 'Estimated reading time of these summary notes in minutes (1 to 10).',
            },
            summary: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: 'Clear 2-3 sentence summary in English.' },
                mr: { type: Type.STRING, description: 'Natural 2-3 sentence summary in Marathi (मराठी).' },
                hi: { type: Type.STRING, description: 'Natural 2-3 sentence summary in Hindi (हिंदी).' },
              },
              required: ['en', 'mr', 'hi'],
            },
            keyTakeaways: {
              type: Type.ARRAY,
              description: '5 to 7 high-signal bulleted insights from the video.',
              items: {
                type: Type.OBJECT,
                properties: {
                  en: { type: Type.STRING },
                  mr: { type: Type.STRING },
                  hi: { type: Type.STRING },
                },
                required: ['en', 'mr', 'hi'],
              },
            },
            chapters: {
              type: Type.ARRAY,
              description: '3 to 7 timestamped chapters covering the flow of the video.',
              items: {
                type: Type.OBJECT,
                properties: {
                  timestamp: { type: Type.STRING, description: 'Timestamp like 00:00 or 02:15.' },
                  seconds: { type: Type.INTEGER, description: 'Timestamp offset in integer seconds.' },
                  titleEn: { type: Type.STRING },
                  titleMr: { type: Type.STRING },
                  titleHi: { type: Type.STRING },
                  summaryEn: { type: Type.STRING },
                  summaryMr: { type: Type.STRING },
                  summaryHi: { type: Type.STRING },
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
              type: Type.ARRAY,
              description: '3 to 5 practical next steps, study points, or implementation tips.',
              items: {
                type: Type.OBJECT,
                properties: {
                  en: { type: Type.STRING },
                  mr: { type: Type.STRING },
                  hi: { type: Type.STRING },
                },
                required: ['en', 'mr', 'hi'],
              },
            },
            reelsHooks: {
              type: Type.ARRAY,
              description: '3 catchy short-video / Reels / Shorts hook ideas inspired by the video insights.',
              items: {
                type: Type.OBJECT,
                properties: {
                  en: { type: Type.STRING },
                  mr: { type: Type.STRING },
                  hi: { type: Type.STRING },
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
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({
        error: 'Gemini AI returned an empty response. Please try again with a clearer transcript.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      videoTitle?: string;
      detectedLanguage?: string;
      estimatedReadTimeMin?: number;
      summary?: { en?: string; mr?: string; hi?: string };
      keyTakeaways?: Array<{ en: string; mr: string; hi: string }>;
      chapters?: Array<{
        timestamp: string;
        seconds: number;
        titleEn: string;
        titleMr: string;
        titleHi: string;
        summaryEn: string;
        summaryMr: string;
        summaryHi: string;
      }>;
      actionItems?: Array<{ en: string; mr: string; hi: string }>;
      reelsHooks?: Array<{ en: string; mr: string; hi: string }>;
    };

    const normalizedChapters = (parsed.chapters || []).map((ch) => {
      const secs =
        typeof ch.seconds === 'number' && Number.isFinite(ch.seconds) && ch.seconds >= 0
          ? Math.floor(ch.seconds)
          : parseTimestampSeconds(ch.timestamp || '00:00');
      return {
        timestamp: ch.timestamp || formatSecondsTimestamp(secs),
        seconds: secs,
        titleEn: ch.titleEn || '',
        titleMr: ch.titleMr || ch.titleEn || '',
        titleHi: ch.titleHi || ch.titleEn || '',
        summaryEn: ch.summaryEn || '',
        summaryMr: ch.summaryMr || ch.summaryEn || '',
        summaryHi: ch.summaryHi || ch.summaryEn || '',
      };
    });

    res.json({
      videoTitle: parsed.videoTitle || ytContext?.title || 'AI Video Summary',
      detectedLanguage: parsed.detectedLanguage || ytContext?.captionLanguage || 'Auto-detected',
      estimatedReadTimeMin: Math.max(1, Math.min(15, Number(parsed.estimatedReadTimeMin) || 2)),
      summary: {
        en: parsed.summary?.en || '',
        mr: parsed.summary?.mr || parsed.summary?.en || '',
        hi: parsed.summary?.hi || parsed.summary?.en || '',
      },
      keyTakeaways: parsed.keyTakeaways || [],
      chapters: normalizedChapters,
      actionItems: parsed.actionItems || [],
      reelsHooks: parsed.reelsHooks || [],
      sourceUsed,
      transcriptPreview: effectiveTranscript.slice(0, 1200),
      transcriptLength: effectiveTranscript.length,
      metadata: ytContext
        ? {
            videoId: ytContext.videoId,
            title: ytContext.title,
            authorName: ytContext.authorName,
            thumbnailUrl: ytContext.thumbnailUrl,
            durationSec: ytContext.durationSec,
          }
        : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error while summarizing video.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({
        error: `Gemini API rate limit or quota reached: ${message}`,
      });
      return;
    }
    res.status(500).json({
      error: message,
    });
  }
});

const VALID_MOTIFS = new Set([
  'sunrise',
  'growth',
  'tech',
  'spark',
  'spotlight',
  'heritage',
  'focus',
  'wave',
]);

function normalizeHexColor(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : fallback;
}

function computeWavDurationSec(wavBuffer: Buffer): number {
  if (wavBuffer.length <= 44) return 2.5;
  const isRiff =
    wavBuffer.toString('ascii', 0, 4) === 'RIFF' &&
    wavBuffer.toString('ascii', 8, 12) === 'WAVE';
  let byteRate = 48000; // 24kHz * 1ch * 16-bit default
  if (isRiff) {
    const headerByteRate = wavBuffer.readUInt32LE(28);
    if (headerByteRate >= 8000 && headerByteRate <= 384000) {
      byteRate = headerByteRate;
    }
  }
  const pcmBytes = Math.max(0, wavBuffer.length - 44);
  return Math.max(1.4, Number((pcmBytes / byteRate).toFixed(2)));
}

app.post('/api/faceless-video/generate-plan', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as FacelessPlanRequestBody;
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const tone =
      body.tone === 'motivational' || body.tone === 'story' || body.tone === 'promo'
        ? body.tone
        : 'educational';
    const durationTargetSec =
      body.durationTargetSec === 20 || body.durationTargetSec === 45 ? body.durationTargetSec : 30;
    const sceneCount = durationTargetSec === 20 ? 4 : durationTargetSec === 45 ? 6 : 5;

    if (topic.length < 3) {
      res.status(400).json({
        error: 'Please enter a video topic or idea (at least 3 characters).',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate scripts.',
      });
      return;
    }

    const langLabel =
      language === 'mr'
        ? 'natural Marathi (मराठी in Devanagari script)'
        : language === 'hi'
          ? 'natural Hindi (हिंदी in Devanagari script)'
          : 'crisp conversational English';

    const toneLabel =
      tone === 'motivational'
        ? 'energetic, inspiring, high-retention motivational hook style'
        : tone === 'story'
          ? 'vivid narrative storytelling with curiosity hook and payoff'
          : tone === 'promo'
            ? 'persuasive small-business product/service promotional reel with clear call-to-action'
            : 'clear, high-value educational facts broken into bite-sized points';

    const planRequestPayload = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `Create a ${durationTargetSec}-second vertical faceless short video script in ${langLabel} for this topic:\n` +
                `"${topic}"\n\n` +
                `Generate exactly ${sceneCount} sequential scenes.\n` +
                `Tone: ${toneLabel}.\n` +
                `Each scene's narration should be natural spoken audio (12 to 22 words per scene so it fits cleanly when spoken aloud).\n` +
                `Each scene's visualHeadline should be a short 2 to 5 word on-screen banner in the same language.\n` +
                `Each scene's visualCue must be a vivid English photographic image prompt (10 to 18 words, concrete subject, atmosphere, no text) for AI background art.\n` +
                `Choose rich dark atmospheric hex color pairs (palettePrimary, paletteSecondary) with high-contrast bright accentColor so white captions remain super legible.`,
            },
          ],
        },
      ],
      config: {
        maxOutputTokens: 1500,
        systemInstruction:
          'You are an expert Indian short-form video director for Instagram Reels and YouTube Shorts. ' +
          'Write natural, spoken-friendly scripts in the exact requested language (Marathi Devanagari, Hindi Devanagari, or English). ' +
          'Start Scene 1 with a strong 2-second scroll-stopping hook and end the final scene with a clean takeaway or call-to-action.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            videoTitle: { type: Type.STRING },
            hookHeadline: { type: Type.STRING },
            captionSummary: { type: Type.STRING },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            musicMood: {
              type: Type.STRING,
              description: 'One of: upbeat, inspiring, calm, dramatic',
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  visualHeadline: { type: Type.STRING },
                  narration: { type: Type.STRING },
                  visualCue: { type: Type.STRING },
                  motif: {
                    type: Type.STRING,
                    description:
                      'One of: sunrise, growth, tech, spark, spotlight, heritage, focus, wave',
                  },
                  palettePrimary: { type: Type.STRING },
                  paletteSecondary: { type: Type.STRING },
                  accentColor: { type: Type.STRING },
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
      },
    };

    const facelessPlanModels = [
      'gemini-2.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-3.5-flash-lite',
      MODEL_ID,
    ];
    let response: Awaited<ReturnType<typeof clients.ai.models.generateContent>> | null = null;
    let lastPlanErr: unknown = null;

    for (let i = 0; i < facelessPlanModels.length; i += 1) {
      const candidateModel = facelessPlanModels[i];
      try {
        response = await clients.ai.models.generateContent({
          model: candidateModel,
          contents: planRequestPayload.contents,
          config:
            candidateModel === MODEL_ID
              ? {
                  ...planRequestPayload.config,
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                }
              : planRequestPayload.config,
        });
        break;
      } catch (modelErr) {
        lastPlanErr = modelErr;
        const msg = (modelErr instanceof Error ? modelErr.message : String(modelErr)).toLowerCase();
        const retryable =
          msg.includes('503') ||
          msg.includes('429') ||
          msg.includes('404') ||
          msg.includes('high demand') ||
          msg.includes('overloaded') ||
          msg.includes('unavailable') ||
          msg.includes('resource_exhausted') ||
          msg.includes('quota');
        if (!retryable || i === facelessPlanModels.length - 1) {
          throw modelErr;
        }
      }
    }

    if (!response) {
      throw lastPlanErr instanceof Error ? lastPlanErr : new Error('Unable to generate video script.');
    }

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({
        error: 'Gemini AI returned an empty script. Please try again.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      videoTitle?: string;
      hookHeadline?: string;
      captionSummary?: string;
      hashtags?: string[];
      musicMood?: string;
      scenes?: Array<{
        sceneNumber?: number;
        visualHeadline?: string;
        narration?: string;
        visualCue?: string;
        motif?: string;
        palettePrimary?: string;
        paletteSecondary?: string;
        accentColor?: string;
      }>;
    };

    const rawMood = (parsed.musicMood || 'inspiring').toLowerCase();
    const musicMood =
      rawMood === 'upbeat' || rawMood === 'calm' || rawMood === 'dramatic' ? rawMood : 'inspiring';

    const scenes = (parsed.scenes || []).slice(0, 8).map((sc, idx) => {
      const cue = (sc.visualCue || '').trim();
      return {
        sceneNumber: idx + 1,
        visualHeadline: (sc.visualHeadline || `Scene ${idx + 1}`).trim(),
        narration: (sc.narration || '').trim(),
        visualCue: cue,
        imagePrompt: cue,
        motif: VALID_MOTIFS.has((sc.motif || '').toLowerCase())
          ? (sc.motif || 'spark').toLowerCase()
          : 'spark',
        palettePrimary: normalizeHexColor(sc.palettePrimary, '#0B1444'),
        paletteSecondary: normalizeHexColor(sc.paletteSecondary, '#4C1D95'),
        accentColor: normalizeHexColor(sc.accentColor, '#FACC15'),
        durationSec: 4.5,
      };
    });

    if (scenes.length === 0) {
      res.status(502).json({
        error: 'No scenes were generated. Please refine your topic and try again.',
      });
      return;
    }

    res.json({
      videoTitle: parsed.videoTitle || topic,
      hookHeadline: parsed.hookHeadline || scenes[0].visualHeadline,
      captionSummary: parsed.captionSummary || topic,
      hashtags: (parsed.hashtags || []).slice(0, 8),
      musicMood,
      scenes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate video script.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

const ALLOWED_TTS_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

app.post('/api/faceless-video/generate-tts', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as FacelessTtsRequestBody;
    const rawScenes = Array.isArray(body.scenes) ? body.scenes : [];
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const tone =
      body.tone === 'motivational' || body.tone === 'story' || body.tone === 'promo'
        ? body.tone
        : 'educational';

    const validScenes = rawScenes
      .map((s, idx) => ({
        sceneNumber: typeof s.sceneNumber === 'number' ? s.sceneNumber : idx + 1,
        text: typeof s.text === 'string' ? s.text.trim() : '',
      }))
      .filter((s) => s.text.length > 0)
      .slice(0, 8);

    if (validScenes.length === 0) {
      res.status(400).json({
        error: 'At least one scene narration line is required to generate voiceover.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate AI voiceovers.',
      });
      return;
    }

    const langDisplay =
      language === 'mr' ? 'Marathi' : language === 'hi' ? 'Hindi' : 'Indian English';
    const styleDesc =
      tone === 'motivational'
        ? `Energetic, inspiring ${langDisplay} short-video narrator with crisp pacing`
        : tone === 'story'
          ? `Warm, expressive ${langDisplay} storyteller with engaging natural pauses`
          : tone === 'promo'
            ? `Confident, upbeat ${langDisplay} commercial narrator`
            : `Clear, friendly ${langDisplay} explainer narrator`;

    const clips: Array<{
      sceneNumber: number;
      audioBase64: string;
      mimeType: 'audio/wav';
      durationSec: number;
    }> = [];

    for (let i = 0; i < validScenes.length; i += 6) {
      const batch = validScenes.slice(i, i + 6);
      const batchResults = await Promise.all(
        batch.map(async (scene) => {
          const ttsResponse = await clients.ttsAi.models.generateContent({
            model: TTS_MODEL_ID,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: scene.text,
                    speechMetadata: {
                      style: styleDesc,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((part) =>
            Boolean(part.inlineData?.data)
          );
          const base64Audio = audioPart?.inlineData?.data;
          if (!base64Audio) {
            throw new Error(
              `Voiceover synthesis returned empty audio for scene ${scene.sceneNumber}.`
            );
          }
          const wavBuffer = Buffer.from(base64Audio, 'base64');
          const durationSec = computeWavDurationSec(wavBuffer);
          return {
            sceneNumber: scene.sceneNumber,
            audioBase64: base64Audio,
            mimeType: 'audio/wav' as const,
            durationSec,
          };
        })
      );
      clips.push(...batchResults);
    }

    res.json({ clips });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate AI voiceover.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface StoryboardRequestBody {
  storyPrompt?: string;
  language?: 'mr' | 'hi' | 'en';
  genre?: 'moral' | 'folklore' | 'scifi' | 'kids' | 'motivation' | 'history';
  sceneCount?: number;
}

interface StoryNarrationRequestBody {
  scenes?: Array<{ sceneNumber?: number; text?: string }>;
  voiceName?: string;
  language?: 'mr' | 'hi' | 'en';
  genre?: 'moral' | 'folklore' | 'scifi' | 'kids' | 'motivation' | 'history';
}

const VALID_ART_SCENES = new Set([
  'village-dawn',
  'mountain-quest',
  'starry-night',
  'forest-mystic',
  'royal-fort',
  'city-dreams',
  'ocean-horizon',
  'festival-lights',
]);

const VALID_CAMERA_MOTIONS = new Set(['zoom-in', 'zoom-out', 'pan-left', 'pan-right']);
const VALID_TRANSITIONS = new Set(['crossfade', 'slide-left', 'zoom-dissolve']);

app.post('/api/story-video/generate-storyboard', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as StoryboardRequestBody;
    const storyPrompt = typeof body.storyPrompt === 'string' ? body.storyPrompt.trim() : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const genre =
      body.genre === 'folklore' ||
      body.genre === 'scifi' ||
      body.genre === 'kids' ||
      body.genre === 'motivation' ||
      body.genre === 'history'
        ? body.genre
        : 'moral';
    const requestedCount = Number(body.sceneCount);
    const sceneCount =
      requestedCount === 4 || requestedCount === 6 || requestedCount === 8 ? requestedCount : 5;

    if (storyPrompt.length < 10) {
      res.status(400).json({
        error: 'Please write a story idea or prompt (at least 10 characters).',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate storyboards.',
      });
      return;
    }

    const langLabel =
      language === 'mr'
        ? 'natural, rich Marathi (मराठी in Devanagari script)'
        : language === 'hi'
          ? 'natural, expressive Hindi (हिंदी in Devanagari script)'
          : 'vivid, cinematic English';

    const genreInstruction =
      genre === 'folklore'
        ? 'Indian folklore / traditional village storytelling with warmth and cultural depth'
        : genre === 'scifi'
          ? 'hopeful futuristic / science-fiction adventure with atmospheric wonder'
          : genre === 'kids'
            ? 'charming bedtime children story with gentle magic, clarity, and heart'
            : genre === 'motivation'
              ? 'inspiring real-life struggle-to-triumph narrative arc'
              : genre === 'history'
                ? 'epic historical storytelling honoring heritage and courage'
                : 'memorable moral story with relatable characters and a clear life lesson';

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `Turn this story prompt into a cohesive ${sceneCount}-scene visual storyboard and spoken voiceover script in ${langLabel}:\n\n` +
                `"${storyPrompt.slice(0, 3000)}"\n\n` +
                `Genre & Mood: ${genreInstruction}.\n` +
                `Requirements:\n` +
                `1. Follow a complete story arc across the ${sceneCount} scenes: opening hook & setting, rising tension, turning point, climax, and heartwarming resolution.\n` +
                `2. Keep each scene's narration vivid and natural to speak aloud (16 to 28 words per scene).\n` +
                `3. Give each scene a short 2 to 5 word chapterTitle in the target language.\n` +
                `4. Provide a detailed visualDirection (what happens visually, lighting, framing) and characterFocus.\n` +
                `5. Pick the best matching illustrated backdrop from artScene (village-dawn, mountain-quest, starry-night, forest-mystic, royal-fort, city-dreams, ocean-horizon, festival-lights), along with rich atmospheric skyTopHex, skyBottomHex, and high-contrast accentHex colors.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'You are an acclaimed Indian storybook filmmaker and visual storyboard director. ' +
          'Craft emotionally resonant, chronological stories in natural Marathi, Hindi, or English without robotic phrasing. ' +
          'Ensure seamless scene-to-scene continuity and varied cameraMotion and artScene selections.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storyTitle: { type: Type.STRING },
            logline: { type: Type.STRING },
            moralOrTakeaway: { type: Type.STRING },
            musicMood: {
              type: Type.STRING,
              description: 'One of: calm, inspiring, dramatic, upbeat',
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  chapterTitle: { type: Type.STRING },
                  narration: { type: Type.STRING },
                  visualDirection: { type: Type.STRING },
                  characterFocus: { type: Type.STRING },
                  artScene: {
                    type: Type.STRING,
                    description:
                      'One of: village-dawn, mountain-quest, starry-night, forest-mystic, royal-fort, city-dreams, ocean-horizon, festival-lights',
                  },
                  cameraMotion: {
                    type: Type.STRING,
                    description: 'One of: zoom-in, zoom-out, pan-left, pan-right',
                  },
                  transition: {
                    type: Type.STRING,
                    description: 'One of: crossfade, slide-left, zoom-dissolve',
                  },
                  skyTopHex: { type: Type.STRING },
                  skyBottomHex: { type: Type.STRING },
                  accentHex: { type: Type.STRING },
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
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty storyboard. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      storyTitle?: string;
      logline?: string;
      moralOrTakeaway?: string;
      musicMood?: string;
      scenes?: Array<{
        sceneNumber?: number;
        chapterTitle?: string;
        narration?: string;
        visualDirection?: string;
        characterFocus?: string;
        artScene?: string;
        cameraMotion?: string;
        transition?: string;
        skyTopHex?: string;
        skyBottomHex?: string;
        accentHex?: string;
      }>;
    };

    const rawMood = (parsed.musicMood || 'calm').toLowerCase();
    const musicMood =
      rawMood === 'upbeat' || rawMood === 'inspiring' || rawMood === 'dramatic' ? rawMood : 'calm';

    const artKeys = Array.from(VALID_ART_SCENES);
    const motionKeys = Array.from(VALID_CAMERA_MOTIONS);
    const transKeys = Array.from(VALID_TRANSITIONS);

    const scenes = (parsed.scenes || []).slice(0, 8).map((sc, idx) => {
      const artRaw = (sc.artScene || '').toLowerCase();
      const motionRaw = (sc.cameraMotion || '').toLowerCase();
      const transRaw = (sc.transition || '').toLowerCase();
      return {
        sceneNumber: idx + 1,
        chapterTitle: (sc.chapterTitle || `Chapter ${idx + 1}`).trim(),
        narration: (sc.narration || '').trim(),
        visualDirection: (sc.visualDirection || '').trim(),
        characterFocus: (sc.characterFocus || '').trim(),
        artScene: VALID_ART_SCENES.has(artRaw) ? artRaw : artKeys[idx % artKeys.length],
        cameraMotion: VALID_CAMERA_MOTIONS.has(motionRaw)
          ? motionRaw
          : motionKeys[idx % motionKeys.length],
        transition: VALID_TRANSITIONS.has(transRaw) ? transRaw : transKeys[idx % transKeys.length],
        skyTopHex: normalizeHexColor(sc.skyTopHex, '#0F172A'),
        skyBottomHex: normalizeHexColor(sc.skyBottomHex, '#312E81'),
        accentHex: normalizeHexColor(sc.accentHex, '#FBBF24'),
        durationSec: 5.2,
      };
    });

    if (scenes.length === 0) {
      res.status(502).json({ error: 'No storyboard scenes were created. Please expand your story prompt.' });
      return;
    }

    res.json({
      storyTitle: parsed.storyTitle || 'AI Illustrated Story',
      logline: parsed.logline || storyPrompt.slice(0, 140),
      moralOrTakeaway: parsed.moralOrTakeaway || '',
      musicMood,
      scenes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate story storyboard.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/story-video/generate-narration', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as StoryNarrationRequestBody;
    const rawScenes = Array.isArray(body.scenes) ? body.scenes : [];
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Charon';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const genre = body.genre || 'moral';

    const validScenes = rawScenes
      .map((s, idx) => ({
        sceneNumber: typeof s.sceneNumber === 'number' ? s.sceneNumber : idx + 1,
        text: typeof s.text === 'string' ? s.text.trim() : '',
      }))
      .filter((s) => s.text.length > 0)
      .slice(0, 8);

    if (validScenes.length === 0) {
      res.status(400).json({
        error: 'At least one scene narration is required to synthesize story audio.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate story narration.',
      });
      return;
    }

    const langDisplay =
      language === 'mr' ? 'Marathi' : language === 'hi' ? 'Hindi' : 'Indian English';
    const styleDesc =
      genre === 'kids'
        ? `Gentle, warm, expressive ${langDisplay} bedtime storyteller for children`
        : genre === 'history' || genre === 'scifi'
          ? `Cinematic, dramatic, richly paced ${langDisplay} audiobook narrator`
          : genre === 'motivation'
            ? `Inspiring, heartfelt, uplifting ${langDisplay} storyteller`
            : `Warm, wise, engaging ${langDisplay} story narrator with natural pauses`;

    const clips: Array<{
      sceneNumber: number;
      audioBase64: string;
      mimeType: 'audio/wav';
      durationSec: number;
    }> = [];

    for (let i = 0; i < validScenes.length; i += 2) {
      const batch = validScenes.slice(i, i + 2);
      const batchResults = await Promise.all(
        batch.map(async (scene) => {
          const ttsResponse = await clients.ttsAi.models.generateContent({
            model: TTS_MODEL_ID,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: scene.text,
                    speechMetadata: {
                      style: styleDesc,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((part) =>
            Boolean(part.inlineData?.data)
          );
          const base64Audio = audioPart?.inlineData?.data;
          if (!base64Audio) {
            throw new Error(
              `Story narration returned empty audio for scene ${scene.sceneNumber}.`
            );
          }
          const wavBuffer = Buffer.from(base64Audio, 'base64');
          const durationSec = computeWavDurationSec(wavBuffer);
          return {
            sceneNumber: scene.sceneNumber,
            audioBase64: base64Audio,
            mimeType: 'audio/wav' as const,
            durationSec,
          };
        })
      );
      clips.push(...batchResults);
    }

    res.json({ clips });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate story narration.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface PresentationDeckRequestBody {
  mode?: 'from-outline' | 'script-for-slides';
  sourceText?: string;
  slides?: Array<{
    slideNumber?: number;
    slideTitle?: string;
    rawText?: string;
  }>;
  language?: 'mr' | 'hi' | 'en';
  style?: 'professional' | 'classroom' | 'pitch' | 'training';
  slideCount?: number;
}

interface PresentationVoiceoverRequestBody {
  slides?: Array<{ slideNumber?: number; text?: string }>;
  voiceName?: string;
  language?: 'mr' | 'hi' | 'en';
  style?: 'professional' | 'classroom' | 'pitch' | 'training';
}

app.post('/api/presentation-video/generate-deck', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as PresentationDeckRequestBody;
    const mode = body.mode === 'script-for-slides' ? 'script-for-slides' : 'from-outline';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const style =
      body.style === 'classroom' || body.style === 'pitch' || body.style === 'training'
        ? body.style
        : 'professional';

    const langLabel =
      language === 'mr'
        ? 'natural, clear Marathi (मराठी in Devanagari script)'
        : language === 'hi'
          ? 'natural, clear Hindi (हिंदी in Devanagari script)'
          : 'crisp, natural executive English';

    const styleDesc =
      style === 'classroom'
        ? 'clear, structured academic teacher explaining concepts step by step'
        : style === 'pitch'
          ? 'persuasive startup or business presenter highlighting value and clarity'
          : style === 'training'
            ? 'practical workshop trainer walking learners through actionable steps'
            : 'confident, concise corporate presenter delivering a polished briefing';

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate presentation voiceover scripts.',
      });
      return;
    }

    if (mode === 'script-for-slides') {
      const inputSlides = Array.isArray(body.slides) ? body.slides.slice(0, 12) : [];
      if (inputSlides.length === 0) {
        res.status(400).json({
          error: 'At least one uploaded slide or PDF page is required to generate speaker scripts.',
        });
        return;
      }

      const normalizedInput = inputSlides.map((sl, idx) => ({
        slideNumber: idx + 1,
        slideTitle: typeof sl.slideTitle === 'string' ? sl.slideTitle.trim().slice(0, 140) : '',
        rawText: typeof sl.rawText === 'string' ? sl.rawText.trim().slice(0, 1500) : '',
      }));

      const promptLines = normalizedInput
        .map(
          (sl) =>
            `Slide ${sl.slideNumber}${sl.slideTitle ? ` (Title: ${sl.slideTitle})` : ''}:\n${
              sl.rawText || '[Visual slide without extracted text — infer concise transition remark]'
            }`
        )
        .join('\n\n');

      const response = await clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text:
                  `Create natural presenter speaker scripts in ${langLabel} for these ${normalizedInput.length} uploaded presentation slides.\n` +
                  `Presenter tone: ${styleDesc}.\n` +
                  `Return exactly ${normalizedInput.length} items matching slideNumber 1 to ${normalizedInput.length}.\n` +
                  `For each slide:\n` +
                  `- Keep slideTitle clean and concise.\n` +
                  `- Write speakerScript as natural spoken narration (18 to 38 words) that explains the slide clearly without reading bullet punctuation aloud.\n\n` +
                  promptLines,
              },
            ],
          },
        ],
        config: {
          systemInstruction:
            'You are an expert presentation coach and voiceover scriptwriter. ' +
            'Generate smooth, natural presenter narration in exact 1-to-1 correspondence with the provided slide numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              deckTitle: { type: Type.STRING },
              musicMood: { type: Type.STRING },
              slides: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slideNumber: { type: Type.INTEGER },
                    slideTitle: { type: Type.STRING },
                    speakerScript: { type: Type.STRING },
                  },
                  required: ['slideNumber', 'slideTitle', 'speakerScript'],
                },
              },
            },
            required: ['deckTitle', 'musicMood', 'slides'],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Gemini AI returned an empty speaker script. Please retry.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        deckTitle?: string;
        musicMood?: string;
        slides?: Array<{
          slideNumber?: number;
          slideTitle?: string;
          speakerScript?: string;
        }>;
      };

      const returnedMap = new Map(
        (parsed.slides || []).map((s, idx) => [s.slideNumber || idx + 1, s])
      );

      const slides = normalizedInput.map((inp) => {
        const match = returnedMap.get(inp.slideNumber);
        return {
          slideNumber: inp.slideNumber,
          kickerLabel: `SLIDE ${inp.slideNumber}`,
          slideTitle: (match?.slideTitle || inp.slideTitle || `Slide ${inp.slideNumber}`).trim(),
          bullets: [],
          speakerScript: (
            match?.speakerScript ||
            inp.rawText.slice(0, 180) ||
            `Welcome to slide ${inp.slideNumber}.`
          ).trim(),
          transition: 'crossfade' as const,
          durationSec: 5.5,
        };
      });

      res.json({
        deckTitle: parsed.deckTitle || 'Uploaded Presentation Deck',
        musicMood: 'calm',
        slides,
      });
      return;
    }

    // Mode: 'from-outline' (Text / Lecture Notes / Topic -> Designed Slides + Speaker Script)
    const sourceText = typeof body.sourceText === 'string' ? body.sourceText.trim() : '';
    if (sourceText.length < 10) {
      res.status(400).json({
        error: 'Please paste your presentation notes, outline, or topic (at least 10 characters).',
      });
      return;
    }

    const reqCount = Number(body.slideCount);
    const slideCount =
      reqCount === 4 || reqCount === 6 || reqCount === 8 ? reqCount : 5;

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `Transform the following presentation notes or topic into a structured ${slideCount}-slide deck with crisp on-slide bullets and spoken presenter narration in ${langLabel}.\n` +
                `Presenter tone: ${styleDesc}.\n\n` +
                `SOURCE CONTENT:\n${sourceText.slice(0, 12000)}\n\n` +
                `Requirements:\n` +
                `1. Generate exactly ${slideCount} chronological slides (Title / Overview, Core Points, Examples/Process, Closing Takeaways).\n` +
                `2. Keep each slideTitle short (3 to 7 words).\n` +
                `3. Include 3 to 4 crisp, scannable bullet points per slide (max 12 words per bullet).\n` +
                `4. Write natural speakerScript (20 to 36 words per slide) that sounds great when spoken aloud by a narrator.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'You are an executive presentation designer and speechwriter. ' +
          'Distill source notes into clean visual slides with concise bullet points and warm, natural spoken speaker notes.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            deckTitle: { type: Type.STRING },
            musicMood: {
              type: Type.STRING,
              description: 'One of: calm, inspiring, upbeat, dramatic',
            },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  slideNumber: { type: Type.INTEGER },
                  kickerLabel: { type: Type.STRING },
                  slideTitle: { type: Type.STRING },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  speakerScript: { type: Type.STRING },
                },
                required: ['slideNumber', 'kickerLabel', 'slideTitle', 'bullets', 'speakerScript'],
              },
            },
          },
          required: ['deckTitle', 'musicMood', 'slides'],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty slide deck. Please retry.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      deckTitle?: string;
      musicMood?: string;
      slides?: Array<{
        slideNumber?: number;
        kickerLabel?: string;
        slideTitle?: string;
        bullets?: string[];
        speakerScript?: string;
      }>;
    };

    const rawMood = (parsed.musicMood || 'calm').toLowerCase();
    const musicMood =
      rawMood === 'upbeat' || rawMood === 'inspiring' || rawMood === 'dramatic' ? rawMood : 'calm';

    const slides = (parsed.slides || []).slice(0, 12).map((sl, idx) => ({
      slideNumber: idx + 1,
      kickerLabel: (sl.kickerLabel || `SLIDE ${idx + 1}`).trim(),
      slideTitle: (sl.slideTitle || `Slide ${idx + 1}`).trim(),
      bullets: (sl.bullets || []).map((b) => String(b).trim()).filter(Boolean).slice(0, 5),
      speakerScript: (sl.speakerScript || '').trim(),
      transition: idx % 2 === 0 ? ('crossfade' as const) : ('slide-left' as const),
      durationSec: 5.5,
    }));

    if (slides.length === 0) {
      res.status(502).json({ error: 'No slides could be structured from this text.' });
      return;
    }

    res.json({
      deckTitle: parsed.deckTitle || 'AI Presentation Video',
      musicMood,
      slides,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate presentation deck.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/presentation-video/generate-voiceover', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as PresentationVoiceoverRequestBody;
    const rawSlides = Array.isArray(body.slides) ? body.slides : [];
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const style = body.style || 'professional';

    const validSlides = rawSlides
      .map((s, idx) => ({
        slideNumber: typeof s.slideNumber === 'number' ? s.slideNumber : idx + 1,
        text: typeof s.text === 'string' ? s.text.trim().slice(0, 1200) : '',
      }))
      .filter((s) => s.text.length > 0)
      .slice(0, 12);

    if (validSlides.length === 0) {
      res.status(400).json({
        error: 'At least one slide speaker script is required to generate voiceover.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to synthesize voiceover.',
      });
      return;
    }

    const langDisplay =
      language === 'mr' ? 'Marathi' : language === 'hi' ? 'Hindi' : 'Indian English';
    const styleDesc =
      style === 'classroom'
        ? `Warm, articulate ${langDisplay} teacher explaining slides clearly`
        : style === 'pitch'
          ? `Confident, persuasive ${langDisplay} keynote speaker`
          : style === 'training'
            ? `Friendly, practical ${langDisplay} workshop instructor`
            : `Clear, poised ${langDisplay} corporate presenter`;

    const clips: Array<{
      slideNumber: number;
      audioBase64: string;
      mimeType: 'audio/wav';
      durationSec: number;
    }> = [];

    for (let i = 0; i < validSlides.length; i += 2) {
      const batch = validSlides.slice(i, i + 2);
      const batchResults = await Promise.all(
        batch.map(async (sl) => {
          const ttsResponse = await clients.ttsAi.models.generateContent({
            model: TTS_MODEL_ID,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: sl.text,
                    speechMetadata: {
                      style: styleDesc,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((part) =>
            Boolean(part.inlineData?.data)
          );
          const base64Audio = audioPart?.inlineData?.data;
          if (!base64Audio) {
            throw new Error(
              `Presentation voiceover returned empty audio for slide ${sl.slideNumber}.`
            );
          }
          const wavBuffer = Buffer.from(base64Audio, 'base64');
          const durationSec = computeWavDurationSec(wavBuffer);
          return {
            slideNumber: sl.slideNumber,
            audioBase64: base64Audio,
            mimeType: 'audio/wav' as const,
            durationSec,
          };
        })
      );
      clips.push(...batchResults);
    }

    res.json({ clips });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate presentation voiceover.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface SocialAdCampaignRequestBody {
  productName?: string;
  offerText?: string;
  brandName?: string;
  priceOriginal?: string;
  priceOffer?: string;
  ctaText?: string;
  contactInfo?: string;
  language?: 'mr' | 'hi' | 'en';
  tone?: 'urgent' | 'luxury' | 'friendly' | 'festive';
  platform?: 'instagram-reel' | 'whatsapp-status' | 'instagram-post' | 'youtube-short';
  productImageBase64?: string;
  productImageMimeType?: string;
}

interface SocialAdVoiceoverRequestBody {
  scenes?: Array<{ sceneNumber?: number; text?: string }>;
  voiceName?: string;
  language?: 'mr' | 'hi' | 'en';
  tone?: 'urgent' | 'luxury' | 'friendly' | 'festive';
}

const VALID_AD_MOTIONS = new Set([
  'zoom-in',
  'float-product',
  'slide-showcase',
  'cta-spotlight',
]);

app.post('/api/social-ad/generate-campaign', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as SocialAdCampaignRequestBody;
    const productName = typeof body.productName === 'string' ? body.productName.trim().slice(0, 200) : '';
    const offerText = typeof body.offerText === 'string' ? body.offerText.trim().slice(0, 300) : '';
    const brandName = typeof body.brandName === 'string' ? body.brandName.trim().slice(0, 120) : '';
    const priceOriginal =
      typeof body.priceOriginal === 'string' ? body.priceOriginal.trim().slice(0, 40) : '';
    const priceOffer =
      typeof body.priceOffer === 'string' ? body.priceOffer.trim().slice(0, 40) : '';
    const ctaText = typeof body.ctaText === 'string' ? body.ctaText.trim().slice(0, 80) : '';
    const contactInfo =
      typeof body.contactInfo === 'string' ? body.contactInfo.trim().slice(0, 120) : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const tone =
      body.tone === 'luxury' || body.tone === 'friendly' || body.tone === 'festive'
        ? body.tone
        : 'urgent';
    const platform =
      body.platform === 'whatsapp-status' ||
      body.platform === 'instagram-post' ||
      body.platform === 'youtube-short'
        ? body.platform
        : 'instagram-reel';

    if (productName.length + offerText.length < 3) {
      res.status(400).json({
        error: 'Please enter your product name and offer details (at least 3 characters).',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate ad copy and promo reels.',
      });
      return;
    }

    const langLabel =
      language === 'mr'
        ? 'punchy, persuasive Marathi (मराठी in Devanagari script)'
        : language === 'hi'
          ? 'punchy, persuasive Hindi (हिंदी in Devanagari script)'
          : 'high-converting conversational English';

    const toneLabel =
      tone === 'luxury'
        ? 'refined, aspirational boutique/luxury brand voice focusing on craftsmanship & exclusivity'
        : tone === 'friendly'
          ? 'warm, trustworthy neighborhood & D2C conversational tone'
          : tone === 'festive'
            ? 'celebratory Indian festive offer voice with joyful urgency'
            : 'high-energy flash-sale urgency highlighting savings and fast action';

    const promptParts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (
      typeof body.productImageBase64 === 'string' &&
      body.productImageBase64.length > 40 &&
      body.productImageBase64.length < 3_500_000
    ) {
      const safeMime =
        body.productImageMimeType === 'image/png' || body.productImageMimeType === 'image/webp'
          ? body.productImageMimeType
          : 'image/jpeg';
      promptParts.push({
        inlineData: {
          mimeType: safeMime,
          data: body.productImageBase64,
        },
      });
    }

    promptParts.push({
      text:
        `Create a high-converting social media ad creative copy pack and 4-scene animated promo reel script in ${langLabel}.\n\n` +
        `Product / Service: ${productName || 'Featured Product'}\n` +
        `Offer / Hook: ${offerText || 'Special Launch Offer'}\n` +
        `${brandName ? `Brand / Shop Name: ${brandName}\n` : ''}` +
        `${priceOriginal ? `Original Price: ${priceOriginal}\n` : ''}` +
        `${priceOffer ? `Offer Price: ${priceOffer}\n` : ''}` +
        `${ctaText ? `Preferred CTA: ${ctaText}\n` : ''}` +
        `${contactInfo ? `Contact / Store Handle: ${contactInfo}\n` : ''}` +
        `Target Format: ${platform}\n` +
        `Campaign Tone: ${toneLabel}\n\n` +
        `Requirements:\n` +
        `1. headline: Scroll-stopping main headline (3 to 6 words) for the static ad poster.\n` +
        `2. subheadline: Persuasive benefit line (6 to 12 words).\n` +
        `3. offerBadge: Short ribbon label (2 to 4 words, e.g. FLAT 30% OFF, Festive Offer).\n` +
        `4. ctaLabel: Crisp button CTA (2 to 4 words).\n` +
        `5. socialCaption: Ready-to-post Instagram/Facebook/WhatsApp caption with 2 short bullet benefits.\n` +
        `6. hashtags: 6 relevant tags (no spaces).\n` +
        `7. reelScenes: Exactly 4 promo reel scenes (1: Problem/Hook, 2: Product Hero Showcase, 3: Offer & Value Breakdown, 4: Urgent Call-to-Action) with short badgeText (2-3 words), headlineText (3-6 words), subtext (5-10 words), natural spoken voiceoverLine (12-20 words), and motionType (zoom-in, float-product, slide-showcase, cta-spotlight).`,
    });

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: 'user', parts: promptParts }],
      config: {
        systemInstruction:
          'You are an expert Indian performance marketing copywriter and short-form video ad director. ' +
          'Craft high-converting, concise ad creative text and natural spoken voiceovers in the requested language without fluff.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
            offerBadge: { type: Type.STRING },
            ctaLabel: { type: Type.STRING },
            socialCaption: { type: Type.STRING },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            musicMood: {
              type: Type.STRING,
              description: 'One of: upbeat, inspiring, calm, dramatic',
            },
            reelScenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  badgeText: { type: Type.STRING },
                  headlineText: { type: Type.STRING },
                  subtext: { type: Type.STRING },
                  voiceoverLine: { type: Type.STRING },
                  motionType: {
                    type: Type.STRING,
                    description: 'One of: zoom-in, float-product, slide-showcase, cta-spotlight',
                  },
                },
                required: [
                  'sceneNumber',
                  'badgeText',
                  'headlineText',
                  'subtext',
                  'voiceoverLine',
                  'motionType',
                ],
              },
            },
          },
          required: [
            'headline',
            'subheadline',
            'offerBadge',
            'ctaLabel',
            'socialCaption',
            'hashtags',
            'musicMood',
            'reelScenes',
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty ad campaign. Please retry.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      headline?: string;
      subheadline?: string;
      offerBadge?: string;
      ctaLabel?: string;
      socialCaption?: string;
      hashtags?: string[];
      musicMood?: string;
      reelScenes?: Array<{
        sceneNumber?: number;
        badgeText?: string;
        headlineText?: string;
        subtext?: string;
        voiceoverLine?: string;
        motionType?: string;
      }>;
    };

    const rawMood = (parsed.musicMood || 'upbeat').toLowerCase();
    const musicMood =
      rawMood === 'calm' || rawMood === 'inspiring' || rawMood === 'dramatic'
        ? rawMood
        : 'upbeat';

    const reelScenes = (parsed.reelScenes || []).slice(0, 6).map((sc, idx) => {
      const mRaw = (sc.motionType || '').toLowerCase();
      const motionType = VALID_AD_MOTIONS.has(mRaw)
        ? mRaw
        : idx === 3
          ? 'cta-spotlight'
          : idx === 1
            ? 'float-product'
            : idx === 2
              ? 'slide-showcase'
              : 'zoom-in';
      return {
        sceneNumber: idx + 1,
        badgeText: (sc.badgeText || `SCENE ${idx + 1}`).trim(),
        headlineText: (sc.headlineText || productName || 'Featured Offer').trim(),
        subtext: (sc.subtext || offerText || '').trim(),
        voiceoverLine: (sc.voiceoverLine || offerText || productName).trim(),
        motionType,
        durationSec: 3.8,
      };
    });

    if (reelScenes.length === 0) {
      res.status(502).json({ error: 'No promo scenes could be generated. Please retry.' });
      return;
    }

    res.json({
      headline: (parsed.headline || productName).trim(),
      subheadline: (parsed.subheadline || offerText).trim(),
      offerBadge: (parsed.offerBadge || 'LIMITED OFFER').trim(),
      ctaLabel: (parsed.ctaLabel || ctaText || 'Order Now').trim(),
      socialCaption: (parsed.socialCaption || `${productName} — ${offerText}`).trim(),
      hashtags: (parsed.hashtags || []).map((h) => String(h).trim()).filter(Boolean).slice(0, 8),
      musicMood,
      reelScenes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate ad campaign.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/social-ad/generate-voiceover', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as SocialAdVoiceoverRequestBody;
    const rawScenes = Array.isArray(body.scenes) ? body.scenes : [];
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Puck';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const tone = body.tone || 'urgent';

    const validScenes = rawScenes
      .map((s, idx) => ({
        sceneNumber: typeof s.sceneNumber === 'number' ? s.sceneNumber : idx + 1,
        text: typeof s.text === 'string' ? s.text.trim().slice(0, 800) : '',
      }))
      .filter((s) => s.text.length > 0)
      .slice(0, 6);

    if (validScenes.length === 0) {
      res.status(400).json({
        error: 'At least one promo scene voiceover line is required.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to synthesize promo voiceover.',
      });
      return;
    }

    const langDisplay =
      language === 'mr' ? 'Marathi' : language === 'hi' ? 'Hindi' : 'Indian English';
    const styleDesc =
      tone === 'luxury'
        ? `Poised, luxurious ${langDisplay} boutique brand announcer`
        : tone === 'friendly'
          ? `Warm, trustworthy ${langDisplay} D2C commercial presenter`
          : tone === 'festive'
            ? `Joyful, celebratory ${langDisplay} festive sale narrator`
            : `High-energy, crisp ${langDisplay} social media ad announcer`;

    const clips: Array<{
      sceneNumber: number;
      audioBase64: string;
      mimeType: 'audio/wav';
      durationSec: number;
    }> = [];

    for (let i = 0; i < validScenes.length; i += 2) {
      const batch = validScenes.slice(i, i + 2);
      const batchResults = await Promise.all(
        batch.map(async (sc) => {
          const ttsResponse = await clients.ttsAi.models.generateContent({
            model: TTS_MODEL_ID,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: sc.text,
                    speechMetadata: {
                      style: styleDesc,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((part) =>
            Boolean(part.inlineData?.data)
          );
          const base64Audio = audioPart?.inlineData?.data;
          if (!base64Audio) {
            throw new Error(
              `Ad voiceover returned empty audio for scene ${sc.sceneNumber}.`
            );
          }
          const wavBuffer = Buffer.from(base64Audio, 'base64');
          const durationSec = computeWavDurationSec(wavBuffer);
          return {
            sceneNumber: sc.sceneNumber,
            audioBase64: base64Audio,
            mimeType: 'audio/wav' as const,
            durationSec,
          };
        })
      );
      clips.push(...batchResults);
    }

    res.json({ clips });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate ad voiceover.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface AvatarGenerateRequestBody {
  prompt?: string;
  selfieBase64?: string;
  selfieMimeType?: string;
  stylePreset?: string;
  language?: 'mr' | 'hi' | 'en';
  genderPresentation?: 'auto' | 'male' | 'female' | 'neutral';
}

const VALID_AVATAR_STYLES = new Set([
  '3d-studio',
  'anime',
  'cyberpunk',
  'royal-ethnic',
  'pop-art',
  'oil-paint',
  'ink-noir',
  'minimal-vector',
]);

const VALID_AVATAR_HAIR = new Set([
  'short-fade',
  'side-part',
  'curly-volume',
  'long-waves',
  'bun-classic',
  'bob-sleek',
  'spiky-modern',
  'turban-royal',
]);

const VALID_AVATAR_FACIAL_HAIR = new Set(['none', 'light-stubble', 'trimmed-beard', 'mustache-classic']);
const VALID_AVATAR_EYEWEAR = new Set(['none', 'round-gold', 'classic-black', 'neon-visor', 'aviator']);
const VALID_AVATAR_EXPRESSION = new Set(['confident-smile', 'warm-grin', 'calm-focus', 'bold-wink']);
const VALID_AVATAR_OUTFIT = new Set([
  'blazer-pro',
  'kurta-festive',
  'hoodie-street',
  'cyber-jacket',
  'saree-drape',
  'tshirt-clean',
]);
const VALID_AVATAR_BG = new Set(['radial-glow', 'duotone-split', 'halftone-pop', 'nebula-mesh', 'studio-clean']);
const VALID_AVATAR_ACCESSORY = new Set(['none', 'headphones', 'earrings-gold', 'bindi-tilak', 'collar-pin']);

app.post('/api/avatar/generate', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AvatarGenerateRequestBody;
    const promptText = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1500) : '';
    const hasSelfie =
      typeof body.selfieBase64 === 'string' &&
      body.selfieBase64.length > 40 &&
      body.selfieBase64.length < 3_500_000;
    const stylePreset =
      typeof body.stylePreset === 'string' && VALID_AVATAR_STYLES.has(body.stylePreset)
        ? body.stylePreset
        : '3d-studio';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const genderPresentation =
      body.genderPresentation === 'male' ||
      body.genderPresentation === 'female' ||
      body.genderPresentation === 'neutral'
        ? body.genderPresentation
        : 'auto';

    if (!hasSelfie && promptText.length < 4) {
      res.status(400).json({
        error: 'Please enter an avatar description (at least 4 characters) or upload a selfie photo.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Add GEMINI_API_KEY in AI Studio Secrets to generate AI avatars.',
      });
      return;
    }

    const langLabel =
      language === 'mr'
        ? 'Marathi (मराठी in Devanagari script)'
        : language === 'hi'
          ? 'Hindi (हिंदी in Devanagari script)'
          : 'English';

    const promptParts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (hasSelfie && body.selfieBase64) {
      const safeMime =
        body.selfieMimeType === 'image/png' || body.selfieMimeType === 'image/webp'
          ? body.selfieMimeType
          : 'image/jpeg';
      promptParts.push({
        inlineData: {
          mimeType: safeMime,
          data: body.selfieBase64,
        },
      });
    }

    promptParts.push({
      text:
        `Design 4 distinct, cohesive, visually striking stylized avatar variations based on the ${hasSelfie ? 'uploaded selfie portrait and ' : ''}user request.\n\n` +
        `User Prompt: ${promptText || 'Create 4 stylized social profile avatars matching the person in the selfie.'}\n` +
        `Primary Art Direction: ${stylePreset}\n` +
        `Presentation Preference: ${genderPresentation}\n` +
        `Title & Bio Language: ${langLabel}\n\n` +
        `Instructions:\n` +
        `1. ${hasSelfie ? 'Carefully observe skin tone, hair shape/color, glasses, facial hair, and clothing vibe from the selfie so all 4 illustrated avatars clearly resemble the person.' : 'Infer cohesive character traits (skin tone, hairstyle, outfit, eyewear, accessories) matching the prompt.'}\n` +
        `2. Produce 4 distinct variations in the variants array: Variant 1 stays closest to "${stylePreset}", while Variants 2–4 explore complementary palettes, lighting, expressions, or accessories.\n` +
        `3. Write short, punchy titles (title: 2–4 words) and persona taglines (tagline: 4–8 words) in ${langLabel}.\n` +
        `4. Use valid hex color codes (#RRGGBB) with strong foreground/background contrast.\n` +
        `5. Use only the listed enum values for hairStyle, facialHair, eyewear, expression, outfitStyle, bgType, and accessory.`,
    });

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: 'user', parts: promptParts }],
      config: {
        systemInstruction:
          'You are a lead character designer and digital portrait illustrator. ' +
          'When analyzing a portrait or text description, produce accurate, tasteful facial traits, cohesive studio color palettes, and expressive avatar variants.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectSummary: { type: Type.STRING },
            variants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  variantTitle: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  styleId: {
                    type: Type.STRING,
                    description:
                      'One of: 3d-studio, anime, cyberpunk, royal-ethnic, pop-art, oil-paint, ink-noir, minimal-vector',
                  },
                  skinToneHex: { type: Type.STRING },
                  hairStyle: {
                    type: Type.STRING,
                    description:
                      'One of: short-fade, side-part, curly-volume, long-waves, bun-classic, bob-sleek, spiky-modern, turban-royal',
                  },
                  hairColorHex: { type: Type.STRING },
                  facialHair: {
                    type: Type.STRING,
                    description: 'One of: none, light-stubble, trimmed-beard, mustache-classic',
                  },
                  eyewear: {
                    type: Type.STRING,
                    description: 'One of: none, round-gold, classic-black, neon-visor, aviator',
                  },
                  expression: {
                    type: Type.STRING,
                    description: 'One of: confident-smile, warm-grin, calm-focus, bold-wink',
                  },
                  outfitStyle: {
                    type: Type.STRING,
                    description:
                      'One of: blazer-pro, kurta-festive, hoodie-street, cyber-jacket, saree-drape, tshirt-clean',
                  },
                  outfitColorHex: { type: Type.STRING },
                  accentColorHex: { type: Type.STRING },
                  bgType: {
                    type: Type.STRING,
                    description:
                      'One of: radial-glow, duotone-split, halftone-pop, nebula-mesh, studio-clean',
                  },
                  bgStartHex: { type: Type.STRING },
                  bgEndHex: { type: Type.STRING },
                  accessory: {
                    type: Type.STRING,
                    description: 'One of: none, headphones, earrings-gold, bindi-tilak, collar-pin',
                  },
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
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty avatar pack. Please retry.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      subjectSummary?: string;
      variants?: Array<Record<string, unknown>>;
    };

    const rawVariants = Array.isArray(parsed.variants) ? parsed.variants.slice(0, 4) : [];
    if (rawVariants.length === 0) {
      res.status(502).json({ error: 'No avatar variations could be created. Please refine your prompt.' });
      return;
    }

    const pickEnum = (val: unknown, allowed: Set<string>, fallback: string): string => {
      const s = typeof val === 'string' ? val.trim().toLowerCase() : '';
      return allowed.has(s) ? s : fallback;
    };

    const variants = rawVariants.map((v, idx) => ({
      id: `avatar-v${idx + 1}`,
      variantTitle:
        typeof v.variantTitle === 'string' && v.variantTitle.trim()
          ? v.variantTitle.trim().slice(0, 48)
          : `Avatar Style ${idx + 1}`,
      tagline:
        typeof v.tagline === 'string' && v.tagline.trim()
          ? v.tagline.trim().slice(0, 80)
          : 'Custom Stylized Profile Portrait',
      styleId: pickEnum(v.styleId, VALID_AVATAR_STYLES, stylePreset),
      skinToneHex: normalizeHexColor(
        typeof v.skinToneHex === 'string' ? v.skinToneHex : undefined,
        '#D99B72'
      ),
      hairStyle: pickEnum(v.hairStyle, VALID_AVATAR_HAIR, 'side-part'),
      hairColorHex: normalizeHexColor(
        typeof v.hairColorHex === 'string' ? v.hairColorHex : undefined,
        '#1F2430'
      ),
      facialHair: pickEnum(v.facialHair, VALID_AVATAR_FACIAL_HAIR, 'none'),
      eyewear: pickEnum(v.eyewear, VALID_AVATAR_EYEWEAR, 'none'),
      expression: pickEnum(v.expression, VALID_AVATAR_EXPRESSION, 'confident-smile'),
      outfitStyle: pickEnum(v.outfitStyle, VALID_AVATAR_OUTFIT, 'blazer-pro'),
      outfitColorHex: normalizeHexColor(
        typeof v.outfitColorHex === 'string' ? v.outfitColorHex : undefined,
        '#312E81'
      ),
      accentColorHex: normalizeHexColor(
        typeof v.accentColorHex === 'string' ? v.accentColorHex : undefined,
        '#F59E0B'
      ),
      bgType: pickEnum(v.bgType, VALID_AVATAR_BG, 'radial-glow'),
      bgStartHex: normalizeHexColor(
        typeof v.bgStartHex === 'string' ? v.bgStartHex : undefined,
        '#1E1B4B'
      ),
      bgEndHex: normalizeHexColor(
        typeof v.bgEndHex === 'string' ? v.bgEndHex : undefined,
        '#4338CA'
      ),
      accessory: pickEnum(v.accessory, VALID_AVATAR_ACCESSORY, 'none'),
    }));

    res.json({
      subjectSummary:
        typeof parsed.subjectSummary === 'string' && parsed.subjectSummary.trim()
          ? parsed.subjectSummary.trim()
          : '4 stylized avatar portraits generated',
      variants,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate AI avatars.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

function getConfiguredFalKey(): string {
  const candidates = [process.env.FAL_KEY, process.env.VITE_FAL_KEY];
  for (const candidate of candidates) {
    const trimmed = (candidate || '').trim();
    if (trimmed && trimmed !== 'MY_FAL_KEY') {
      return trimmed;
    }
  }
  return '';
}

function isSafePublicHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const ALLOWED_LIP_SYNC_MODELS = new Set([
  'fal-ai/sadtalker',
  'fal-ai/latentsync',
  'fal-ai/sync-lipsync/v2',
]);

async function uploadDataUrlToFalStorage(
  dataUrl: string,
  falKey: string,
  fallbackFileName: string
): Promise<string> {
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Invalid uploaded media format.');
  }
  const mimeType = match[1].toLowerCase();
  const allowedMimes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'audio/wav',
    'audio/mpeg',
    'audio/mp3',
    'audio/webm',
    'audio/ogg',
  ]);
  if (!allowedMimes.has(mimeType)) {
    throw new Error(`Unsupported media type: ${mimeType}`);
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.byteLength === 0 || buffer.byteLength > 11 * 1024 * 1024) {
    throw new Error('Uploaded file must be between 1 byte and 11 MB.');
  }

  const initResp = await fetch('https://rest.alpha.fal.ai/storage/upload/initiate', {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      file_name: fallbackFileName,
      content_type: mimeType,
    }),
  });

  if (!initResp.ok) {
    // Fallback to inline data URI if storage initiation is unavailable
    return dataUrl;
  }

  const initData = (await initResp.json().catch(() => ({}))) as {
    upload_url?: string;
    file_url?: string;
  };
  if (!initData.upload_url || !initData.file_url || !isSafePublicHttpsUrl(initData.upload_url)) {
    return dataUrl;
  }

  const putResp = await fetch(initData.upload_url, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType,
    },
    body: buffer,
  });

  if (!putResp.ok) {
    throw new Error(`Media upload to fal storage failed (HTTP ${putResp.status}).`);
  }

  return initData.file_url;
}

app.get('/api/lip-sync/status', (_req: Request, res: Response) => {
  res.json({
    falConfigured: Boolean(getConfiguredFalKey()),
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
  });
});

interface LipSyncTtsBody {
  scriptText?: string;
  language?: 'mr' | 'hi' | 'en';
  voiceName?: string;
  deliveryStyle?: 'natural' | 'energetic' | 'news' | 'story';
}

app.post('/api/lip-sync/tts-audio', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as LipSyncTtsBody;
    const scriptText = typeof body.scriptText === 'string' ? body.scriptText.trim().slice(0, 1200) : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const deliveryStyle =
      body.deliveryStyle === 'energetic' ||
      body.deliveryStyle === 'news' ||
      body.deliveryStyle === 'story'
        ? body.deliveryStyle
        : 'natural';

    if (scriptText.length < 4) {
      res.status(400).json({
        error: 'Please enter at least 4 characters of spoken dialogue to synthesize audio.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured on the server (GEMINI_API_KEY). Upload a WAV/MP3 audio file directly or configure GEMINI_API_KEY.',
      });
      return;
    }

    const langDisplay =
      language === 'mr' ? 'Marathi' : language === 'hi' ? 'Hindi' : 'Indian English';
    const styleDesc =
      deliveryStyle === 'energetic'
        ? `Expressive, upbeat ${langDisplay} social creator speaking clearly on camera`
        : deliveryStyle === 'news'
          ? `Crisp, authoritative ${langDisplay} news anchor delivery`
          : deliveryStyle === 'story'
            ? `Warm, expressive ${langDisplay} presenter with natural pauses`
            : `Clear, natural ${langDisplay} conversational speaker`;

    const ttsResponse = await clients.ttsAi.models.generateContent({
      model: TTS_MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: scriptText,
              speechMetadata: {
                style: styleDesc,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((part) =>
      Boolean(part.inlineData?.data)
    );
    const base64Audio = audioPart?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'Voice synthesis returned empty audio. Please try again.' });
      return;
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    const durationSec = computeWavDurationSec(wavBuffer);

    res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      durationSec,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to synthesize dialogue audio.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface LipSyncSubmitBody {
  sourceKind?: 'image' | 'video';
  sourceDataUrl?: string;
  sourceUrl?: string;
  audioDataUrl?: string;
  audioUrl?: string;
  modelId?: string;
  stillMode?: boolean;
  syncMode?: 'cut_off' | 'loop' | 'bounce';
}

app.post('/api/lip-sync/submit', lipSyncMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as LipSyncSubmitBody;
    const sourceKind = body.sourceKind === 'video' ? 'video' : 'image';
    const rawSourceUrl = typeof body.sourceUrl === 'string' ? body.sourceUrl.trim() : '';
    const rawSourceData = typeof body.sourceDataUrl === 'string' ? body.sourceDataUrl.trim() : '';
    const rawAudioUrl = typeof body.audioUrl === 'string' ? body.audioUrl.trim() : '';
    const rawAudioData = typeof body.audioDataUrl === 'string' ? body.audioDataUrl.trim() : '';

    if (!rawSourceUrl && !rawSourceData) {
      res.status(400).json({
        error: 'Please upload a portrait photo/video or provide a valid HTTPS media URL.',
      });
      return;
    }
    if (!rawAudioUrl && !rawAudioData) {
      res.status(400).json({
        error: 'Please upload an audio file, record voice, or synthesize speech first.',
      });
      return;
    }

    if (rawSourceUrl && !isSafePublicHttpsUrl(rawSourceUrl)) {
      res.status(400).json({ error: 'Portrait URL must be a valid public https:// URL.' });
      return;
    }
    if (rawAudioUrl && !isSafePublicHttpsUrl(rawAudioUrl)) {
      res.status(400).json({ error: 'Audio URL must be a valid public https:// URL.' });
      return;
    }

    const requestedModel = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const defaultModel = sourceKind === 'image' ? 'fal-ai/sadtalker' : 'fal-ai/sync-lipsync/v2';
    const modelId = ALLOWED_LIP_SYNC_MODELS.has(requestedModel) ? requestedModel : defaultModel;

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({
        mode: 'browser-preview',
        modelId,
        message:
          'Rendering instant audio-synced MP4 lip-sync studio clip 100% free in your browser.',
      });
      return;
    }

    const resolvedSourceUrl = rawSourceUrl
      ? rawSourceUrl
      : await uploadDataUrlToFalStorage(
          rawSourceData,
          falKey,
          sourceKind === 'video' ? 'portrait-video.mp4' : 'portrait-photo.jpg'
        );

    const resolvedAudioUrl = rawAudioUrl
      ? rawAudioUrl
      : await uploadDataUrlToFalStorage(rawAudioData, falKey, 'speech-audio.wav');

    const falPayload =
      modelId === 'fal-ai/sadtalker'
        ? {
            source_image_url: resolvedSourceUrl,
            driven_audio_url: resolvedAudioUrl,
            still: Boolean(body.stillMode),
            preprocess: 'crop',
            enhancer: 'gfpgan',
          }
        : modelId === 'fal-ai/latentsync'
          ? {
              video_url: resolvedSourceUrl,
              audio_url: resolvedAudioUrl,
            }
          : {
              model: 'lipsync-2',
              video_url: resolvedSourceUrl,
              audio_url: resolvedAudioUrl,
              sync_mode:
                body.syncMode === 'loop' || body.syncMode === 'bounce'
                  ? body.syncMode
                  : 'cut_off',
            };

    const submitResp = await fetch(`https://queue.fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(falPayload),
    });

    const submitData = (await submitResp.json().catch(() => ({}))) as {
      request_id?: string;
      detail?: string;
      error?: string;
    };

    if (!submitResp.ok || !submitData.request_id) {
      res.status(submitResp.status >= 400 ? submitResp.status : 502).json({
        error:
          submitData.detail ||
          submitData.error ||
          `fal.ai lip-sync submission failed (HTTP ${submitResp.status}).`,
      });
      return;
    }

    res.json({
      mode: 'fal',
      modelId,
      requestId: submitData.request_id,
      status: 'IN_QUEUE',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start AI Lip Sync job.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/lip-sync/poll', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { modelId?: string; requestId?: string };
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';

    if (!ALLOWED_LIP_SYNC_MODELS.has(modelId)) {
      res.status(400).json({ error: 'Unsupported lip-sync model identifier.' });
      return;
    }
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(requestId)) {
      res.status(400).json({ error: 'Invalid lip-sync request identifier.' });
      return;
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({ status: 'COMPLETED', mode: 'browser-preview', videoUrl: '' });
      return;
    }

    const statusResp = await fetch(
      `https://queue.fal.run/${modelId}/requests/${requestId}/status`,
      {
        headers: {
          Authorization: `Key ${falKey}`,
        },
      }
    );

    const statusData = (await statusResp.json().catch(() => ({}))) as {
      status?: string;
      error?: string;
      queue_position?: number;
    };

    if (!statusResp.ok) {
      res.status(statusResp.status).json({
        error: statusData.error || `Status check failed (HTTP ${statusResp.status}).`,
      });
      return;
    }

    const jobStatus = (statusData.status || 'IN_PROGRESS').toUpperCase();
    if (jobStatus !== 'COMPLETED') {
      res.json({
        status: jobStatus,
        queuePosition: statusData.queue_position,
      });
      return;
    }

    const resultResp = await fetch(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
      headers: {
        Authorization: `Key ${falKey}`,
      },
    });
    const resultData = (await resultResp.json().catch(() => ({}))) as {
      video?: { url?: string; content_type?: string; file_size?: number };
      output?: { url?: string };
      error?: string;
    };

    const outputUrl = resultData.video?.url || resultData.output?.url || '';
    if (!resultResp.ok || !outputUrl || !isSafePublicHttpsUrl(outputUrl)) {
      res.status(502).json({
        error: resultData.error || 'Completed job returned an invalid or missing video URL.',
      });
      return;
    }

    res.json({
      status: 'COMPLETED',
      videoUrl: outputUrl,
      fileSizeBytes: resultData.video?.file_size,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to poll AI Lip Sync status.';
    res.status(500).json({ error: message });
  }
});

const ALLOWED_ANIMATION_MODELS = new Set([
  'fal-ai/wan/v2.1/1.3b/text-to-video',
  'fal-ai/kling-video/v1.6/standard/text-to-video',
  'fal-ai/kling-video/v1.6/standard/image-to-video',
  'fal-ai/wan/v2.1/1.3b/image-to-video',
  'fal-ai/minimax/video-01-live/image-to-video',
]);

const VALID_ANIMATION_EFFECTS = new Set([
  'fireflies',
  'sakura-drift',
  'neon-rain',
  'golden-bokeh',
  'speed-lines',
  'starfield',
]);

const VALID_ANIMATION_CAMERA_MOTIONS = new Set([
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
  'orbit-drift',
]);

app.get('/api/animation/status', (_req: Request, res: Response) => {
  res.json({
    falConfigured: Boolean(getConfiguredFalKey()),
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
  });
});

interface AnimationEnhanceBody {
  prompt?: string;
  language?: 'mr' | 'hi' | 'en';
  artStyle?: string;
  mode?: 'text' | 'image';
}

app.post('/api/animation/enhance-prompt', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AnimationEnhanceBody;
    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 800) : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const artStyle = typeof body.artStyle === 'string' ? body.artStyle.trim().slice(0, 40) : '3d-cartoon';
    const mode = body.mode === 'image' ? 'image' : 'text';

    if (rawPrompt.length < 3) {
      res.status(400).json({ error: 'Please enter an animation idea (at least 3 characters).' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const langLabel =
      language === 'mr' ? 'Marathi (Devanagari)' : language === 'hi' ? 'Hindi (Devanagari)' : 'English';

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `Mode: ${mode === 'image' ? 'Image-to-Animation motion choreography' : 'Text-to-Animation scene'}\n` +
                `Art Style: ${artStyle}\n` +
                `Overlay Language: ${langLabel}\n` +
                `User Prompt: "${rawPrompt}"\n\n` +
                `1. Write a vivid English video-animation prompt optimized for AI motion models (25-45 words, describing subject movement, lighting, atmosphere, and camera motion).\n` +
                `2. Write a short 3-to-6-word overlayTitle in ${langLabel}.\n` +
                `3. Pick matching cameraMotion, particleEffect, and 3 rich hex colors (primaryHex, secondaryHex, accentHex).`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'You are a creative animation director for short animated reels and motion art. Keep descriptions visual, family-friendly, and cleanly structured.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enhancedPrompt: { type: Type.STRING },
            overlayTitle: { type: Type.STRING },
            cameraMotion: {
              type: Type.STRING,
              description: 'One of: zoom-in, zoom-out, pan-left, pan-right, orbit-drift',
            },
            particleEffect: {
              type: Type.STRING,
              description:
                'One of: fireflies, sakura-drift, neon-rain, golden-bokeh, speed-lines, starfield',
            },
            primaryHex: { type: Type.STRING },
            secondaryHex: { type: Type.STRING },
            accentHex: { type: Type.STRING },
          },
          required: [
            'enhancedPrompt',
            'overlayTitle',
            'cameraMotion',
            'particleEffect',
            'primaryHex',
            'secondaryHex',
            'accentHex',
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty motion plan.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      enhancedPrompt?: string;
      overlayTitle?: string;
      cameraMotion?: string;
      particleEffect?: string;
      primaryHex?: string;
      secondaryHex?: string;
      accentHex?: string;
    };

    res.json({
      enhancedPrompt: (parsed.enhancedPrompt || rawPrompt).trim(),
      overlayTitle: (parsed.overlayTitle || rawPrompt).trim().slice(0, 60),
      cameraMotion: VALID_ANIMATION_CAMERA_MOTIONS.has(parsed.cameraMotion || '')
        ? parsed.cameraMotion
        : 'zoom-in',
      particleEffect: VALID_ANIMATION_EFFECTS.has(parsed.particleEffect || '')
        ? parsed.particleEffect
        : 'fireflies',
      primaryHex: normalizeHexColor(parsed.primaryHex, '#1E1B4B'),
      secondaryHex: normalizeHexColor(parsed.secondaryHex, '#6D28D9'),
      accentHex: normalizeHexColor(parsed.accentHex, '#FBBF24'),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to enhance animation prompt.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface AnimationSubmitBody {
  mode?: 'text' | 'image';
  prompt?: string;
  imageDataUrl?: string;
  imageUrl?: string;
  modelId?: string;
  aspectRatio?: '9:16' | '16:9' | '1:1';
}

app.post('/api/animation/submit', animationMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AnimationSubmitBody;
    const mode = body.mode === 'image' ? 'image' : 'text';
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1200) : '';
    const rawImageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const rawImageData = typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : '';
    const aspectRatio =
      body.aspectRatio === '16:9' || body.aspectRatio === '1:1' ? body.aspectRatio : '9:16';

    if (prompt.length < 4) {
      res.status(400).json({
        error: 'Please describe the animation motion or scene (at least 4 characters).',
      });
      return;
    }

    if (mode === 'image' && !rawImageUrl && !rawImageData) {
      res.status(400).json({
        error: 'Please upload a starting image or provide a valid HTTPS image URL.',
      });
      return;
    }

    if (rawImageUrl && !isSafePublicHttpsUrl(rawImageUrl)) {
      res.status(400).json({ error: 'Starting image URL must be a valid public https:// URL.' });
      return;
    }

    const requestedModel = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const defaultModel =
      mode === 'image'
        ? 'fal-ai/kling-video/v1.6/standard/image-to-video'
        : 'fal-ai/wan/v2.1/1.3b/text-to-video';
    const modelId = ALLOWED_ANIMATION_MODELS.has(requestedModel) ? requestedModel : defaultModel;

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({
        mode: 'browser-preview',
        modelId,
        message:
          'Rendering instant animated MP4 & HD GIF studio clip 100% free in your browser.',
      });
      return;
    }

    let resolvedImageUrl = rawImageUrl;
    if (mode === 'image' && !resolvedImageUrl && rawImageData) {
      resolvedImageUrl = await uploadDataUrlToFalStorage(
        rawImageData,
        falKey,
        'animation-keyframe.jpg'
      );
    }

    let falPayload: Record<string, unknown>;
    if (modelId === 'fal-ai/wan/v2.1/1.3b/text-to-video') {
      falPayload = {
        prompt,
        aspect_ratio: aspectRatio,
        resolution: '480p',
      };
    } else if (modelId === 'fal-ai/kling-video/v1.6/standard/text-to-video') {
      falPayload = {
        prompt,
        duration: '5',
        aspect_ratio: aspectRatio,
      };
    } else if (modelId === 'fal-ai/kling-video/v1.6/standard/image-to-video') {
      falPayload = {
        prompt,
        image_url: resolvedImageUrl,
        duration: '5',
        aspect_ratio: aspectRatio,
      };
    } else if (modelId === 'fal-ai/wan/v2.1/1.3b/image-to-video') {
      falPayload = {
        prompt,
        image_url: resolvedImageUrl,
        aspect_ratio: aspectRatio,
      };
    } else {
      falPayload = {
        prompt,
        image_url: resolvedImageUrl,
      };
    }

    const submitResp = await fetch(`https://queue.fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(falPayload),
    });

    const submitData = (await submitResp.json().catch(() => ({}))) as {
      request_id?: string;
      detail?: string;
      error?: string;
    };

    if (!submitResp.ok || !submitData.request_id) {
      res.status(submitResp.status >= 400 ? submitResp.status : 502).json({
        error:
          submitData.detail ||
          submitData.error ||
          `fal.ai animation submission failed (HTTP ${submitResp.status}).`,
      });
      return;
    }

    res.json({
      mode: 'fal',
      modelId,
      requestId: submitData.request_id,
      status: 'IN_QUEUE',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start AI Animation job.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/animation/poll', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { modelId?: string; requestId?: string };
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';

    if (!ALLOWED_ANIMATION_MODELS.has(modelId)) {
      res.status(400).json({ error: 'Unsupported animation model identifier.' });
      return;
    }
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(requestId)) {
      res.status(400).json({ error: 'Invalid animation request identifier.' });
      return;
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({ status: 'COMPLETED', mode: 'browser-preview', videoUrl: '' });
      return;
    }

    const statusResp = await fetch(
      `https://queue.fal.run/${modelId}/requests/${requestId}/status`,
      {
        headers: {
          Authorization: `Key ${falKey}`,
        },
      }
    );

    const statusData = (await statusResp.json().catch(() => ({}))) as {
      status?: string;
      error?: string;
      queue_position?: number;
    };

    if (!statusResp.ok) {
      res.status(statusResp.status).json({
        error: statusData.error || `Status check failed (HTTP ${statusResp.status}).`,
      });
      return;
    }

    const jobStatus = (statusData.status || 'IN_PROGRESS').toUpperCase();
    if (jobStatus !== 'COMPLETED') {
      res.json({
        status: jobStatus,
        queuePosition: statusData.queue_position,
      });
      return;
    }

    const resultResp = await fetch(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
      headers: {
        Authorization: `Key ${falKey}`,
      },
    });
    const resultData = (await resultResp.json().catch(() => ({}))) as {
      video?: { url?: string; content_type?: string; file_size?: number };
      output?: { url?: string };
      error?: string;
    };

    const outputUrl = resultData.video?.url || resultData.output?.url || '';
    if (!resultResp.ok || !outputUrl || !isSafePublicHttpsUrl(outputUrl)) {
      res.status(502).json({
        error: resultData.error || 'Completed animation returned an invalid or missing video URL.',
      });
      return;
    }

    res.json({
      status: 'COMPLETED',
      videoUrl: outputUrl,
      fileSizeBytes: resultData.video?.file_size,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to poll AI Animation status.';
    res.status(500).json({ error: message });
  }
});

const ALLOWED_CINEMATIC_MODELS = new Set([
  'fal-ai/kling-video/v1.6/pro/text-to-video',
  'fal-ai/luma-dream-machine/ray-2',
  'fal-ai/minimax/video-01',
  'fal-ai/wan/v2.1/1.3b/text-to-video',
]);

const VALID_CINEMATIC_CAMERAS = new Set([
  'dolly-push',
  'crane-rise',
  'tracking-pan',
  'drone-pullback',
  'steadicam-orbit',
]);

const VALID_CINEMATIC_GRADES = new Set([
  'teal-orange',
  'golden-anamorphic',
  'noir-silver',
  'monsoon-emerald',
  'crimson-dusk',
]);

app.get('/api/cinematic/status', (_req: Request, res: Response) => {
  res.json({
    falConfigured: Boolean(getConfiguredFalKey()),
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
  });
});

interface CinematicDirectBody {
  prompt?: string;
  language?: 'mr' | 'hi' | 'en';
  colorGrade?: string;
}

app.post('/api/cinematic/direct-shot', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as CinematicDirectBody;
    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 800) : '';
    const language = body.language === 'mr' || body.language === 'hi' ? body.language : 'en';
    const colorGrade =
      typeof body.colorGrade === 'string' && VALID_CINEMATIC_GRADES.has(body.colorGrade)
        ? body.colorGrade
        : 'teal-orange';

    if (rawPrompt.length < 3) {
      res.status(400).json({ error: 'Please describe your cinematic shot idea (at least 3 characters).' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const langLabel =
      language === 'mr' ? 'Marathi (Devanagari)' : language === 'hi' ? 'Hindi (Devanagari)' : 'English';

    const response = await clients.ai.models.generateContent({
      model: MODEL_ID,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `User Film Idea: "${rawPrompt}"\n` +
                `Color Grade Mood: ${colorGrade}\n` +
                `Title Language: ${langLabel}\n\n` +
                `1. Rewrite this as a rich 5-second photorealistic cinema camera shot prompt in English (30-55 words): include lens focal length (e.g. 35mm or 50mm anamorphic), camera movement, lighting (golden hour / volumetric / neon reflections), atmospheric depth, and 24fps film realism.\n` +
                `2. Create a concise 2-to-5-word filmTitle in ${langLabel}.\n` +
                `3. Create an uppercase 3-part slateTag like "SAHYADRI · GOLDEN HOUR · 24FPS".\n` +
                `4. Pick the matching cameraMove and colorGrade.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'You are an award-winning cinematographer and director of photography designing 5-second film opening shots.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cinematicPrompt: { type: Type.STRING },
            filmTitle: { type: Type.STRING },
            slateTag: { type: Type.STRING },
            cameraMove: {
              type: Type.STRING,
              description:
                'One of: dolly-push, crane-rise, tracking-pan, drone-pullback, steadicam-orbit',
            },
            colorGrade: {
              type: Type.STRING,
              description:
                'One of: teal-orange, golden-anamorphic, noir-silver, monsoon-emerald, crimson-dusk',
            },
          },
          required: ['cinematicPrompt', 'filmTitle', 'slateTag', 'cameraMove', 'colorGrade'],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Gemini AI returned an empty director shot sheet.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      cinematicPrompt?: string;
      filmTitle?: string;
      slateTag?: string;
      cameraMove?: string;
      colorGrade?: string;
    };

    res.json({
      cinematicPrompt: (parsed.cinematicPrompt || rawPrompt).trim(),
      filmTitle: (parsed.filmTitle || rawPrompt).trim().slice(0, 60),
      slateTag: (parsed.slateTag || 'CINEMA STUDIO · 35MM · 24FPS').trim().slice(0, 60),
      cameraMove: VALID_CINEMATIC_CAMERAS.has(parsed.cameraMove || '')
        ? parsed.cameraMove
        : 'dolly-push',
      colorGrade: VALID_CINEMATIC_GRADES.has(parsed.colorGrade || '')
        ? parsed.colorGrade
        : colorGrade,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate director shot sheet.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    res.status(500).json({ error: message });
  }
});

interface CinematicSubmitBody {
  prompt?: string;
  modelId?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1';
}

app.post('/api/cinematic/submit', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as CinematicSubmitBody;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1200) : '';
    const aspectRatio =
      body.aspectRatio === '9:16' || body.aspectRatio === '1:1' ? body.aspectRatio : '16:9';

    if (prompt.length < 4) {
      res.status(400).json({
        error: 'Please enter a cinematic scene prompt (at least 4 characters).',
      });
      return;
    }

    const requestedModel = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const modelId = ALLOWED_CINEMATIC_MODELS.has(requestedModel)
      ? requestedModel
      : 'fal-ai/kling-video/v1.6/pro/text-to-video';

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({
        mode: 'browser-preview',
        modelId,
        message:
          'Rendering instant 5-second anamorphic MP4 & HD GIF cinema preview 100% free in your browser.',
      });
      return;
    }

    let falPayload: Record<string, unknown>;
    if (modelId === 'fal-ai/kling-video/v1.6/pro/text-to-video') {
      falPayload = {
        prompt,
        duration: '5',
        aspect_ratio: aspectRatio,
      };
    } else if (modelId === 'fal-ai/luma-dream-machine/ray-2') {
      falPayload = {
        prompt,
        aspect_ratio: aspectRatio,
        duration: '5s',
      };
    } else if (modelId === 'fal-ai/wan/v2.1/1.3b/text-to-video') {
      falPayload = {
        prompt,
        aspect_ratio: aspectRatio,
        resolution: '720p',
      };
    } else {
      falPayload = {
        prompt,
      };
    }

    const submitResp = await fetch(`https://queue.fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(falPayload),
    });

    const submitData = (await submitResp.json().catch(() => ({}))) as {
      request_id?: string;
      detail?: string;
      error?: string;
    };

    if (!submitResp.ok || !submitData.request_id) {
      res.status(submitResp.status >= 400 ? submitResp.status : 502).json({
        error:
          submitData.detail ||
          submitData.error ||
          `fal.ai cinematic video submission failed (HTTP ${submitResp.status}).`,
      });
      return;
    }

    res.json({
      mode: 'fal',
      modelId,
      requestId: submitData.request_id,
      status: 'IN_QUEUE',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start AI Cinematic Video job.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/cinematic/poll', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { modelId?: string; requestId?: string };
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';

    if (!ALLOWED_CINEMATIC_MODELS.has(modelId)) {
      res.status(400).json({ error: 'Unsupported cinematic model identifier.' });
      return;
    }
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(requestId)) {
      res.status(400).json({ error: 'Invalid cinematic request identifier.' });
      return;
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({ status: 'COMPLETED', mode: 'browser-preview', videoUrl: '' });
      return;
    }

    const statusResp = await fetch(
      `https://queue.fal.run/${modelId}/requests/${requestId}/status`,
      {
        headers: {
          Authorization: `Key ${falKey}`,
        },
      }
    );

    const statusData = (await statusResp.json().catch(() => ({}))) as {
      status?: string;
      error?: string;
      queue_position?: number;
    };

    if (!statusResp.ok) {
      res.status(statusResp.status).json({
        error: statusData.error || `Status check failed (HTTP ${statusResp.status}).`,
      });
      return;
    }

    const jobStatus = (statusData.status || 'IN_PROGRESS').toUpperCase();
    if (jobStatus !== 'COMPLETED') {
      res.json({
        status: jobStatus,
        queuePosition: statusData.queue_position,
      });
      return;
    }

    const resultResp = await fetch(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
      headers: {
        Authorization: `Key ${falKey}`,
      },
    });
    const resultData = (await resultResp.json().catch(() => ({}))) as {
      video?: { url?: string; content_type?: string; file_size?: number };
      output?: { url?: string };
      error?: string;
    };

    const outputUrl = resultData.video?.url || resultData.output?.url || '';
    if (!resultResp.ok || !outputUrl || !isSafePublicHttpsUrl(outputUrl)) {
      res.status(502).json({
        error: resultData.error || 'Completed cinematic clip returned an invalid or missing video URL.',
      });
      return;
    }

    res.json({
      status: 'COMPLETED',
      videoUrl: outputUrl,
      fileSizeBytes: resultData.video?.file_size,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to poll AI Cinematic Video status.';
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// Tool #11: AI Auto Subtitle & Caption Generator (Gemini 3.5 Transcribe + 4-Hydrogen)
// ============================================================================
const SUBTITLE_TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const subtitleMediaJsonParser = express.json({ limit: '25mb' });
const ALLOWED_SUBTITLE_AUDIO_MIMES = new Set([
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/m4a',
  'audio/aac',
]);
const VALID_SUBTITLE_TARGET_LANGS = new Set(['auto', 'mr', 'hi', 'en', 'hinglish']);
const VALID_SUBTITLE_MODES = new Set(['reels', 'standard', 'bilingual']);

interface SubtitleCuePayload {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  secondaryText?: string;
}

function sanitizeSubtitleCues(
  rawCues: Array<{
    startSec?: number;
    endSec?: number;
    text?: string;
    secondaryText?: string;
  }>,
  durationHintSec: number
): SubtitleCuePayload[] {
  const maxDur = Math.max(5, Math.min(3600, Number.isFinite(durationHintSec) ? durationHintSec : 30));
  const cleaned: SubtitleCuePayload[] = [];
  let cursor = 0;

  for (let i = 0; i < Math.min(rawCues.length, 160); i++) {
    const item = rawCues[i];
    const text = typeof item?.text === 'string' ? item.text.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
    if (!text) continue;

    let startSec = Number.isFinite(item?.startSec) ? Number(item.startSec) : cursor;
    let endSec = Number.isFinite(item?.endSec) ? Number(item.endSec) : startSec + 2.4;

    startSec = Math.max(cursor, Math.min(maxDur - 0.35, startSec));
    endSec = Math.max(startSec + 0.35, Math.min(maxDur, endSec));
    if (endSec - startSec < 0.35) continue;

    const secondaryText =
      typeof item?.secondaryText === 'string'
        ? item.secondaryText.replace(/\s+/g, ' ').trim().slice(0, 200)
        : '';

    cleaned.push({
      id: `cue-${cleaned.length + 1}`,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      text,
      ...(secondaryText ? { secondaryText } : {}),
    });
    cursor = Number(endSec.toFixed(2));
    if (cursor >= maxDur - 0.25) break;
  }

  return cleaned;
}

app.get('/api/subtitles/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    transcribeModel: SUBTITLE_TRANSCRIBE_MODEL,
  });
});

app.post('/api/subtitles/transcribe', subtitleMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      transcriptText?: string;
      targetLanguage?: string;
      durationSec?: number;
      captionMode?: string;
    };

    const rawAudioInput = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const requestedMime = typeof body.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : 'audio/wav';
    const transcriptInput = typeof body.transcriptText === 'string' ? body.transcriptText.trim().slice(0, 18000) : '';
    const targetLanguage =
      typeof body.targetLanguage === 'string' && VALID_SUBTITLE_TARGET_LANGS.has(body.targetLanguage)
        ? body.targetLanguage
        : 'auto';
    const captionMode =
      typeof body.captionMode === 'string' && VALID_SUBTITLE_MODES.has(body.captionMode)
        ? body.captionMode
        : 'reels';
    const durationSec = Math.max(
      4,
      Math.min(1800, Number.isFinite(body.durationSec) ? Number(body.durationSec) : 20)
    );

    if (!rawAudioInput && transcriptInput.length < 4) {
      res.status(400).json({
        error: 'Upload a video/audio file or enter at least 4 characters of transcript text.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    let rawTranscript = transcriptInput;
    let sourceUsed: 'audio-transcribe' | 'text-script' = 'text-script';

    if (rawAudioInput) {
      let cleanBase64 = rawAudioInput;
      let resolvedMime = requestedMime;

      const dataUrlMatch = rawAudioInput.match(/^data:([^;]+);base64,(.+)$/i);
      if (dataUrlMatch) {
        resolvedMime = dataUrlMatch[1].trim().toLowerCase();
        cleanBase64 = dataUrlMatch[2].trim();
      }

      if (!ALLOWED_SUBTITLE_AUDIO_MIMES.has(resolvedMime)) {
        res.status(400).json({ error: 'Unsupported audio MIME type for transcription.' });
        return;
      }

      const audioBuffer = Buffer.from(cleanBase64, 'base64');
      if (audioBuffer.length < 64 || audioBuffer.length > 16 * 1024 * 1024) {
        res.status(400).json({
          error: 'Audio payload must be between 64 bytes and 16 MB for transcription.',
        });
        return;
      }

      const transcribeResponse = await clients.ai.models.generateContent({
        model: SUBTITLE_TRANSCRIBE_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMime === 'audio/m4a' ? 'audio/mp4' : resolvedMime,
                data: cleanBase64,
              },
            },
            {
              text:
                'Transcribe all spoken words verbatim in the original language (Marathi, Hindi, English, or Hinglish) with clear sentence punctuation. If speech is silent or purely instrumental, respond briefly describing the beat or silence.',
            },
          ],
        },
      });

      const transcribedText = (transcribeResponse.text || '').trim();
      if (!transcribedText) {
        res.status(502).json({
          error: 'Audio transcription returned empty text. Try a clearer speech clip or paste a script.',
        });
        return;
      }
      rawTranscript = transcribedText.slice(0, 18000);
      sourceUsed = 'audio-transcribe';
    }

    const langDirective =
      targetLanguage === 'mr'
        ? 'Write subtitle text in natural Marathi (मराठी Devanagari script).'
        : targetLanguage === 'hi'
        ? 'Write subtitle text in natural Hindi (हिंदी Devanagari script).'
        : targetLanguage === 'hinglish'
        ? 'Write subtitle text in conversational Hinglish (Roman script, e.g. "Aaj hum dekhenge...").'
        : targetLanguage === 'en'
        ? 'Write subtitle text in crisp, natural English.'
        : 'Keep the exact spoken language of the transcript (Marathi Devanagari, Hindi Devanagari, or English).';

    const pacingDirective =
      captionMode === 'reels'
        ? 'Split into short, punchy Reels/Shorts captions (3 to 6 words per cue) with fast readable pacing.'
        : captionMode === 'bilingual'
        ? 'Split into clear readable subtitle lines (5 to 9 words per cue) and also provide a concise English or Marathi/Hindi secondary translation in secondaryText.'
        : 'Split into balanced standard YouTube subtitle cues (6 to 10 words per cue).';

    const withTimeout = <T,>(promise: Promise<T>, ms = 25000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('AI subtitle request timed out. Please try again.')), ms)
        ),
      ]);

    const segmentResponse = await withTimeout(
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          'Format the following transcript into timed subtitle cues covering 0 to ' +
            durationSec.toFixed(1) +
            ' seconds.',
          langDirective,
          pacingDirective,
          'Transcript:',
          rawTranscript,
        ].join('\n\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an expert subtitle timing editor for Indian creators. Produce accurate, non-overlapping subtitle cues fitting strictly inside [0, totalDurationSec]. Never fabricate extra unrelated monologue.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: { type: Type.STRING },
              summaryLine: { type: Type.STRING },
              cues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    startSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    text: { type: Type.STRING },
                    secondaryText: { type: Type.STRING },
                  },
                  required: ['startSec', 'endSec', 'text'],
                },
              },
            },
            required: ['detectedLanguage', 'summaryLine', 'cues'],
          },
        },
      })
    );

    const parsed = JSON.parse((segmentResponse.text || '{}').trim()) as {
      detectedLanguage?: string;
      summaryLine?: string;
      cues?: Array<{
        startSec?: number;
        endSec?: number;
        text?: string;
        secondaryText?: string;
      }>;
    };

    const cues = sanitizeSubtitleCues(Array.isArray(parsed.cues) ? parsed.cues : [], durationSec);
    if (cues.length === 0) {
      res.status(502).json({ error: 'Unable to build timed subtitle cues from this input.' });
      return;
    }

    res.json({
      source: sourceUsed,
      rawTranscript,
      detectedLanguage: parsed.detectedLanguage || targetLanguage,
      summaryLine: parsed.summaryLine || '',
      cues,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate AI subtitles.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/subtitles/translate', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      cues?: Array<{ id?: string; startSec?: number; endSec?: number; text?: string }>;
      targetLanguage?: string;
    };

    const rawCues = Array.isArray(body.cues) ? body.cues.slice(0, 150) : [];
    const targetLanguage =
      typeof body.targetLanguage === 'string' && VALID_SUBTITLE_TARGET_LANGS.has(body.targetLanguage)
        ? body.targetLanguage
        : 'mr';

    if (rawCues.length === 0) {
      res.status(400).json({ error: 'Provide at least one subtitle cue to translate.' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const sanitizedInputs = rawCues
      .map((c, idx) => ({
        id: typeof c.id === 'string' && c.id.trim() ? c.id.trim() : `cue-${idx + 1}`,
        startSec: Number.isFinite(c.startSec) ? Number(c.startSec) : idx * 2.5,
        endSec: Number.isFinite(c.endSec) ? Number(c.endSec) : idx * 2.5 + 2.4,
        text: typeof c.text === 'string' ? c.text.trim().slice(0, 220) : '',
      }))
      .filter((c) => c.text.length > 0);

    if (sanitizedInputs.length === 0) {
      res.status(400).json({ error: 'No valid subtitle text lines found to translate.' });
      return;
    }

    const langLabel =
      targetLanguage === 'mr'
        ? 'Marathi (मराठी Devanagari)'
        : targetLanguage === 'hi'
        ? 'Hindi (हिंदी Devanagari)'
        : targetLanguage === 'hinglish'
        ? 'Hinglish (conversational Hindi in Roman letters)'
        : 'English';

    const translateResp = await Promise.race([
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents:
          `Translate every subtitle cue into crisp, natural ${langLabel} suited for video captions. Keep the exact array length (${sanitizedInputs.length}) and matching cue IDs:\n\n` +
          JSON.stringify(sanitizedInputs.map((c) => ({ id: c.id, text: c.text }))),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You translate subtitle lines concisely while keeping natural spoken rhythm for video captions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: ['id', 'text'],
                },
              },
            },
            required: ['translations'],
          },
        },
      }),
      new Promise<never>((_resolve, reject) =>
        setTimeout(() => reject(new Error('Subtitle translation timed out. Please try again.')), 25000)
      ),
    ]);

    const parsed = JSON.parse((translateResp.text || '{}').trim()) as {
      translations?: Array<{ id?: string; text?: string }>;
    };
    const translatedList = Array.isArray(parsed.translations) ? parsed.translations : [];

    const merged: SubtitleCuePayload[] = sanitizedInputs.map((orig, idx) => {
      const matched =
        translatedList.find((t) => t.id === orig.id) || translatedList[idx];
      const nextText =
        typeof matched?.text === 'string' && matched.text.trim()
          ? matched.text.trim().slice(0, 220)
          : orig.text;
      return {
        id: orig.id,
        startSec: orig.startSec,
        endSec: orig.endSec,
        text: nextText,
      };
    });

    res.json({ cues: merged });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to translate subtitle cues.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// Tool #12: AI Video Dubbing & Voice Translator (Transcribe + Translate + TTS)
// ============================================================================
const dubbingMediaJsonParser = express.json({ limit: '25mb' });
const VALID_DUB_TARGET_LANGUAGES = new Set([
  'mr',
  'hi',
  'en',
  'gu',
  'bn',
  'ta',
  'te',
  'kn',
  'pa',
]);
const VALID_DUB_TONES = new Set(['natural', 'energetic', 'documentary', 'news']);

const DUB_LANGUAGE_NAMES: Record<string, string> = {
  mr: 'Marathi (मराठी Devanagari)',
  hi: 'Hindi (हिंदी Devanagari)',
  en: 'Indian English',
  gu: 'Gujarati (ગુજરાતી)',
  bn: 'Bengali (বাংলা)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  kn: 'Kannada (ಕನ್ನಡ)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
};

interface DubbingSegmentPayload {
  id: string;
  startSec: number;
  endSec: number;
  originalText: string;
  dubbedText: string;
}

app.get('/api/dubbing/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    transcribeModel: SUBTITLE_TRANSCRIBE_MODEL,
    ttsModel: TTS_MODEL_ID,
  });
});

app.post('/api/dubbing/transcribe-translate', dubbingMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      sourceText?: string;
      targetLanguage?: string;
      durationSec?: number;
      deliveryTone?: string;
    };

    const rawAudioInput = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const requestedMime =
      typeof body.mimeType === 'string'
        ? body.mimeType.split(';')[0].trim().toLowerCase()
        : 'audio/wav';
    const sourceTextInput =
      typeof body.sourceText === 'string' ? body.sourceText.trim().slice(0, 14000) : '';
    const targetLanguage =
      typeof body.targetLanguage === 'string' && VALID_DUB_TARGET_LANGUAGES.has(body.targetLanguage)
        ? body.targetLanguage
        : 'mr';
    const deliveryTone =
      typeof body.deliveryTone === 'string' && VALID_DUB_TONES.has(body.deliveryTone)
        ? body.deliveryTone
        : 'natural';
    const durationSec = Math.max(
      4,
      Math.min(600, Number.isFinite(body.durationSec) ? Number(body.durationSec) : 15)
    );

    if (!rawAudioInput && sourceTextInput.length < 4) {
      res.status(400).json({
        error: 'Upload a video/audio file or enter at least 4 characters of source dialogue.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const withTimeout = <T,>(promise: Promise<T>, ms = 25000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('AI dubbing request timed out. Please try again.')), ms)
        ),
      ]);

    let sourceTranscript = sourceTextInput;

    if (rawAudioInput) {
      let cleanBase64 = rawAudioInput;
      let resolvedMime = requestedMime;
      const dataUrlMatch = rawAudioInput.match(/^data:([^;]+);base64,(.+)$/i);
      if (dataUrlMatch) {
        resolvedMime = dataUrlMatch[1].trim().toLowerCase();
        cleanBase64 = dataUrlMatch[2].trim();
      }

      if (!ALLOWED_SUBTITLE_AUDIO_MIMES.has(resolvedMime)) {
        res.status(400).json({ error: 'Unsupported audio MIME type for dubbing.' });
        return;
      }

      const audioBuffer = Buffer.from(cleanBase64, 'base64');
      if (audioBuffer.length < 64 || audioBuffer.length > 16 * 1024 * 1024) {
        res.status(400).json({
          error: 'Audio payload must be between 64 bytes and 16 MB for dubbing.',
        });
        return;
      }

      const transcribeResp = await withTimeout(
        clients.ai.models.generateContent({
          model: SUBTITLE_TRANSCRIBE_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: resolvedMime === 'audio/m4a' ? 'audio/mp4' : resolvedMime,
                  data: cleanBase64,
                },
              },
              {
                text: 'Transcribe all spoken dialogue verbatim in the original spoken language with clear sentence boundaries.',
              },
            ],
          },
        })
      );

      const textOut = (transcribeResp.text || '').trim();
      if (!textOut) {
        res.status(502).json({
          error: 'Speech transcription returned empty dialogue. Try pasting your script.',
        });
        return;
      }
      sourceTranscript = textOut.slice(0, 14000);
    }

    const targetLangLabel = DUB_LANGUAGE_NAMES[targetLanguage] || 'Marathi (मराठी Devanagari)';
    const toneHint =
      deliveryTone === 'energetic'
        ? 'punchy, enthusiastic creator voiceover'
        : deliveryTone === 'documentary'
          ? 'calm, articulate documentary narration'
          : deliveryTone === 'news'
            ? 'crisp broadcast presenter style'
            : 'warm, natural conversational dubbing';

    let translateResp;
    try {
      translateResp = await withTimeout(
        clients.ai.models.generateContent({
          model: MODEL_ID,
          contents: [
            `Adapt and translate the following spoken transcript into ${targetLangLabel} for a ${durationSec.toFixed(
              1
            )}-second video voiceover (${toneHint}).`,
            'Split into 2 to 8 sequential dubbing segments whose syllable length matches natural speaking time inside [0, totalDurationSec]. Keep both originalText and dubbedText.',
            'Source transcript:',
            sourceTranscript,
          ].join('\n\n'),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              'You are a professional localization dubbing scriptwriter. Write natural spoken dialogue matching the timing window of each video segment.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                detectedSourceLanguage: { type: Type.STRING },
                segments: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      startSec: { type: Type.NUMBER },
                      endSec: { type: Type.NUMBER },
                      originalText: { type: Type.STRING },
                      dubbedText: { type: Type.STRING },
                    },
                    required: ['startSec', 'endSec', 'originalText', 'dubbedText'],
                  },
                },
              },
              required: ['detectedSourceLanguage', 'segments'],
            },
          },
        })
      );
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        translateResp = await withTimeout(
          clients.ai.models.generateContent({
            model: MODEL_ID,
            contents: [
              `Adapt and translate the following spoken transcript into ${targetLangLabel} for a ${durationSec.toFixed(
                1
              )}-second video voiceover (${toneHint}).`,
              'Split into 2 to 8 sequential dubbing segments whose syllable length matches natural speaking time inside [0, totalDurationSec]. Keep both originalText and dubbedText.',
              'Source transcript:',
              sourceTranscript,
            ].join('\n\n'),
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction:
                'You are a professional localization dubbing scriptwriter. Write natural spoken dialogue matching the timing window of each video segment.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  detectedSourceLanguage: { type: Type.STRING },
                  segments: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        startSec: { type: Type.NUMBER },
                        endSec: { type: Type.NUMBER },
                        originalText: { type: Type.STRING },
                        dubbedText: { type: Type.STRING },
                      },
                      required: ['startSec', 'endSec', 'originalText', 'dubbedText'],
                    },
                  },
                },
                required: ['detectedSourceLanguage', 'segments'],
              },
            },
          })
        );
      } else {
        throw firstErr;
      }
    }

    const parsed = JSON.parse((translateResp.text || '{}').trim()) as {
      detectedSourceLanguage?: string;
      segments?: Array<{
        startSec?: number;
        endSec?: number;
        originalText?: string;
        dubbedText?: string;
      }>;
    };

    const rawSegs = Array.isArray(parsed.segments) ? parsed.segments.slice(0, 12) : [];
    const segments: DubbingSegmentPayload[] = [];
    let cursor = 0;

    for (const seg of rawSegs) {
      const dubbedText =
        typeof seg?.dubbedText === 'string' ? seg.dubbedText.replace(/\s+/g, ' ').trim().slice(0, 320) : '';
      const originalText =
        typeof seg?.originalText === 'string'
          ? seg.originalText.replace(/\s+/g, ' ').trim().slice(0, 320)
          : '';
      if (!dubbedText) continue;

      let startSec = Number.isFinite(seg?.startSec) ? Number(seg.startSec) : cursor;
      let endSec = Number.isFinite(seg?.endSec) ? Number(seg.endSec) : startSec + 3.2;
      startSec = Math.max(cursor, Math.min(durationSec - 0.5, startSec));
      endSec = Math.max(startSec + 0.5, Math.min(durationSec, endSec));

      segments.push({
        id: `dub-${segments.length + 1}`,
        startSec: Number(startSec.toFixed(2)),
        endSec: Number(endSec.toFixed(2)),
        originalText: originalText || dubbedText,
        dubbedText,
      });
      cursor = Number(endSec.toFixed(2));
      if (cursor >= durationSec - 0.3) break;
    }

    if (segments.length === 0) {
      res.status(502).json({ error: 'Unable to produce dubbing segments from this dialogue.' });
      return;
    }

    res.json({
      sourceTranscript,
      detectedSourceLanguage: parsed.detectedSourceLanguage || 'Detected Speech',
      targetLanguage,
      segments,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to transcribe and translate video.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI translation model is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/dubbing/synthesize-voice', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      segments?: Array<{ id?: string; startSec?: number; endSec?: number; dubbedText?: string }>;
      targetLanguage?: string;
      voiceName?: string;
      deliveryTone?: string;
    };

    const rawSegs = Array.isArray(body.segments) ? body.segments.slice(0, 10) : [];
    const targetLanguage =
      typeof body.targetLanguage === 'string' && VALID_DUB_TARGET_LANGUAGES.has(body.targetLanguage)
        ? body.targetLanguage
        : 'mr';
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const deliveryTone =
      typeof body.deliveryTone === 'string' && VALID_DUB_TONES.has(body.deliveryTone)
        ? body.deliveryTone
        : 'natural';

    const validSegs = rawSegs
      .map((s, idx) => ({
        id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `dub-${idx + 1}`,
        startSec: Number.isFinite(s.startSec) ? Math.max(0, Number(s.startSec)) : idx * 3,
        endSec: Number.isFinite(s.endSec) ? Math.max(0.5, Number(s.endSec)) : idx * 3 + 2.8,
        dubbedText: typeof s.dubbedText === 'string' ? s.dubbedText.trim().slice(0, 350) : '',
      }))
      .filter((s) => s.dubbedText.length > 0);

    if (validSegs.length === 0) {
      res.status(400).json({ error: 'Provide at least one dubbed dialogue line to synthesize.' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const langLabel = DUB_LANGUAGE_NAMES[targetLanguage] || 'Marathi';
    const speechStyle =
      deliveryTone === 'energetic'
        ? `Energetic, expressive ${langLabel} creator dubbing voice`
        : deliveryTone === 'documentary'
          ? `Calm, authoritative ${langLabel} documentary voice actor`
          : deliveryTone === 'news'
            ? `Crisp, confident ${langLabel} broadcast presenter`
            : `Warm, natural conversational ${langLabel} dubbing actor`;

    const clips: Array<{
      id: string;
      startSec: number;
      endSec: number;
      audioBase64: string;
      mimeType: 'audio/wav';
      durationSec: number;
    }> = [];

    for (let i = 0; i < validSegs.length; i += 2) {
      const batch = validSegs.slice(i, i + 2);
      const batchResults = await Promise.all(
        batch.map(async (seg) => {
          const ttsResponse = await Promise.race([
            clients.ttsAi.models.generateContent({
              model: TTS_MODEL_ID,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: seg.dubbedText,
                      speechMetadata: {
                        style: speechStyle,
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
              },
            }),
            new Promise<never>((_resolve, reject) =>
              setTimeout(() => reject(new Error('Dubbing voice synthesis timed out.')), 25000)
            ),
          ]);

          const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((p) =>
            Boolean(p.inlineData?.data)
          );
          const base64Audio = audioPart?.inlineData?.data;
          if (!base64Audio) {
            throw new Error(`Voice synthesis returned empty audio for segment ${seg.id}.`);
          }
          const wavBuffer = Buffer.from(base64Audio, 'base64');
          return {
            id: seg.id,
            startSec: seg.startSec,
            endSec: seg.endSec,
            audioBase64: base64Audio,
            mimeType: 'audio/wav' as const,
            durationSec: computeWavDurationSec(wavBuffer),
          };
        })
      );
      clips.push(...batchResults);
    }

    res.json({ clips });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to synthesize dubbed voiceover.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini voice synthesis is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// Tool #13: AI Viral Shorts & Highlight Clipper
// ============================================================================
const shortsMediaJsonParser = express.json({ limit: '25mb' });
const VALID_SHORTS_LANGUAGES = new Set(['auto', 'mr', 'hi', 'en', 'hinglish']);

app.get('/api/shorts/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    transcribeModel: SUBTITLE_TRANSCRIBE_MODEL,
    analysisModel: MODEL_ID,
  });
});

app.post('/api/shorts/analyze-highlights', shortsMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      sourceText?: string;
      targetLanguage?: string;
      targetClipCount?: number;
      durationSec?: number;
    };

    const rawAudioInput = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const requestedMime =
      typeof body.mimeType === 'string'
        ? body.mimeType.split(';')[0].trim().toLowerCase()
        : 'audio/wav';
    const sourceTextInput =
      typeof body.sourceText === 'string' ? body.sourceText.trim().slice(0, 18000) : '';
    const targetLanguage =
      typeof body.targetLanguage === 'string' && VALID_SHORTS_LANGUAGES.has(body.targetLanguage)
        ? body.targetLanguage
        : 'auto';
    const targetClipCount = Math.max(
      2,
      Math.min(5, Number.isFinite(body.targetClipCount) ? Math.round(Number(body.targetClipCount)) : 3)
    );
    const durationSec = Math.max(
      6,
      Math.min(600, Number.isFinite(body.durationSec) ? Number(body.durationSec) : 30)
    );

    if (!rawAudioInput && sourceTextInput.length < 12) {
      res.status(400).json({
        error: 'Upload a video/audio file or paste at least 12 characters of transcript.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const withTimeout = <T,>(promise: Promise<T>, ms = 25000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('AI highlight analysis timed out. Please try again.')), ms)
        ),
      ]);

    let sourceTranscript = sourceTextInput;

    if (rawAudioInput) {
      let cleanBase64 = rawAudioInput;
      let resolvedMime = requestedMime;
      const dataUrlMatch = rawAudioInput.match(/^data:([^;]+);base64,(.+)$/i);
      if (dataUrlMatch) {
        resolvedMime = dataUrlMatch[1].trim().toLowerCase();
        cleanBase64 = dataUrlMatch[2].trim();
      }

      if (!ALLOWED_SUBTITLE_AUDIO_MIMES.has(resolvedMime)) {
        res.status(400).json({ error: 'Unsupported audio MIME type for highlight detection.' });
        return;
      }

      const audioBuffer = Buffer.from(cleanBase64, 'base64');
      if (audioBuffer.length < 64 || audioBuffer.length > 16 * 1024 * 1024) {
        res.status(400).json({
          error: 'Audio payload must be between 64 bytes and 16 MB for highlight detection.',
        });
        return;
      }

      const transcribeResp = await withTimeout(
        clients.ai.models.generateContent({
          model: SUBTITLE_TRANSCRIBE_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: resolvedMime === 'audio/m4a' ? 'audio/mp4' : resolvedMime,
                  data: cleanBase64,
                },
              },
              {
                text: 'Transcribe all spoken dialogue verbatim with clear sentence boundaries.',
              },
            ],
          },
        })
      );

      const textOut = (transcribeResp.text || '').trim();
      if (!textOut) {
        res.status(502).json({
          error: 'Speech transcription returned empty dialogue. Try pasting a transcript instead.',
        });
        return;
      }
      sourceTranscript = textOut.slice(0, 18000);
    }

    const langDirective =
      targetLanguage === 'mr'
        ? 'Write titles, hookHeadlines, and clip captions in natural Marathi (मराठी Devanagari).'
        : targetLanguage === 'hi'
          ? 'Write titles, hookHeadlines, and clip captions in natural Hindi (हिंदी Devanagari).'
          : targetLanguage === 'hinglish'
            ? 'Write titles, hookHeadlines, and clip captions in catchy Indian creator Hinglish (Roman script).'
            : targetLanguage === 'en'
              ? 'Write titles, hookHeadlines, and clip captions in crisp Indian English.'
              : 'Match the dominant spoken language of the transcript (Marathi, Hindi, Hinglish, or English).';

    const buildAnalysisRequest = () =>
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          `Analyze this ${durationSec.toFixed(1)}-second video/podcast transcript and extract the top ${targetClipCount} most engaging, viral short highlight clips for YouTube Shorts and Instagram Reels.`,
          langDirective,
          `Every clip startSec/endSec must stay inside [0, ${durationSec.toFixed(
            1
          )}] and have local captions with timestamps starting at 0 relative to that clip's start.`,
          'Transcript:',
          sourceTranscript,
        ].join('\n\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a viral short-form video editor. Identify high-retention moments with punchy hook headlines (max 7 words) and tight timed captions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: { type: Type.STRING },
              highlights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    hookHeadline: { type: Type.STRING },
                    startSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    viralityScore: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                    captions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          startSec: { type: Type.NUMBER },
                          endSec: { type: Type.NUMBER },
                          text: { type: Type.STRING },
                        },
                        required: ['startSec', 'endSec', 'text'],
                      },
                    },
                  },
                  required: [
                    'title',
                    'hookHeadline',
                    'startSec',
                    'endSec',
                    'viralityScore',
                    'reason',
                    'captions',
                  ],
                },
              },
            },
            required: ['detectedLanguage', 'highlights'],
          },
        },
      });

    let analysisResp;
    try {
      analysisResp = await withTimeout(buildAnalysisRequest());
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        analysisResp = await withTimeout(buildAnalysisRequest());
      } else {
        throw firstErr;
      }
    }

    const parsed = JSON.parse((analysisResp.text || '{}').trim()) as {
      detectedLanguage?: string;
      highlights?: Array<{
        title?: string;
        hookHeadline?: string;
        startSec?: number;
        endSec?: number;
        viralityScore?: number;
        reason?: string;
        captions?: Array<{ startSec?: number; endSec?: number; text?: string }>;
      }>;
    };

    const rawList = Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 5) : [];
    const highlights = rawList
      .map((item, idx) => {
        const defaultSpan = Math.max(2.5, durationSec / Math.max(2, rawList.length));
        let startSec = Number.isFinite(item?.startSec)
          ? Number(item.startSec)
          : idx * defaultSpan;
        startSec = Math.max(0, Math.min(durationSec - 2, startSec));
        let endSec = Number.isFinite(item?.endSec)
          ? Number(item.endSec)
          : startSec + Math.min(12, defaultSpan);
        endSec = Math.max(startSec + 2, Math.min(durationSec, endSec));
        const clipDuration = endSec - startSec;

        const rawCaps = Array.isArray(item?.captions) ? item.captions.slice(0, 8) : [];
        const captions = rawCaps
          .map((c, cIdx) => {
            const text = typeof c?.text === 'string' ? c.text.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
            if (!text) return null;
            let cs = Number.isFinite(c?.startSec) ? Number(c.startSec) : cIdx * 1.8;
            cs = Math.max(0, Math.min(clipDuration - 0.5, cs));
            let ce = Number.isFinite(c?.endSec) ? Number(c.endSec) : cs + 1.8;
            ce = Math.max(cs + 0.4, Math.min(clipDuration, ce));
            return {
              id: `cap-${idx + 1}-${cIdx + 1}`,
              startSec: Number(cs.toFixed(2)),
              endSec: Number(ce.toFixed(2)),
              text,
            };
          })
          .filter((x): x is { id: string; startSec: number; endSec: number; text: string } => Boolean(x));

        return {
          id: `clip-${idx + 1}`,
          title:
            (typeof item?.title === 'string' ? item.title.trim().slice(0, 80) : '') ||
            `Highlight Clip #${idx + 1}`,
          hookHeadline:
            (typeof item?.hookHeadline === 'string' ? item.hookHeadline.trim().slice(0, 70) : '') ||
            `Watch Highlight #${idx + 1}`,
          startSec: Number(startSec.toFixed(2)),
          endSec: Number(endSec.toFixed(2)),
          viralityScore: Math.max(
            65,
            Math.min(99, Math.round(Number(item?.viralityScore) || 88 - idx * 3))
          ),
          reason:
            (typeof item?.reason === 'string' ? item.reason.trim().slice(0, 220) : '') ||
            'Strong opening hook and clear takeaway ideal for Shorts.',
          captions:
            captions.length > 0
              ? captions
              : [
                  {
                    id: `cap-${idx + 1}-1`,
                    startSec: 0,
                    endSec: Number(clipDuration.toFixed(2)),
                    text:
                      (typeof item?.hookHeadline === 'string' ? item.hookHeadline.trim() : '') ||
                      'Key Creator Insight',
                  },
                ],
        };
      })
      .filter((h) => h.endSec > h.startSec);

    if (highlights.length === 0) {
      res.status(502).json({ error: 'Unable to detect viral highlights from this input.' });
      return;
    }

    res.json({
      sourceTranscript,
      detectedLanguage: parsed.detectedLanguage || 'Detected Speech',
      highlights,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze video highlights.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI highlight analyzer is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// Tool #14: AI Podcast & Multi-Speaker Voiceover Studio
// ============================================================================
const PODCAST_TTS_MODEL_ID = 'gemini-3.8-flash-tts';
const VALID_PODCAST_LANGUAGES = new Set(['mr', 'hi', 'hinglish', 'en']);
const VALID_PODCAST_STYLES = new Set(['conversational', 'morning-show', 'educational', 'roundtable']);

app.get('/api/podcast/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    scriptModel: MODEL_ID,
    podcastTtsModel: PODCAST_TTS_MODEL_ID,
  });
});

app.post('/api/podcast/generate-script', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      topicOrNotes?: string;
      language?: string;
      showStyle?: string;
      host1Name?: string;
      host2Name?: string;
      turnCount?: number;
    };

    const topicOrNotes =
      typeof body.topicOrNotes === 'string' ? body.topicOrNotes.trim().slice(0, 12000) : '';
    const language =
      typeof body.language === 'string' && VALID_PODCAST_LANGUAGES.has(body.language)
        ? body.language
        : 'mr';
    const showStyle =
      typeof body.showStyle === 'string' && VALID_PODCAST_STYLES.has(body.showStyle)
        ? body.showStyle
        : 'conversational';
    const host1Name =
      (typeof body.host1Name === 'string' ? body.host1Name.trim().slice(0, 28) : '') || 'Aarav';
    const host2Name =
      (typeof body.host2Name === 'string' ? body.host2Name.trim().slice(0, 28) : '') || 'Meera';
    const turnCount = Math.max(
      4,
      Math.min(10, Number.isFinite(body.turnCount) ? Math.round(Number(body.turnCount)) : 6)
    );

    if (topicOrNotes.length < 6) {
      res.status(400).json({ error: 'Enter a podcast topic or notes (at least 6 characters).' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const langInstruction =
      language === 'mr'
        ? 'Write the episodeTitle, subtitle, and all spoken dialogue in natural spoken Marathi (मराठी Devanagari).'
        : language === 'hi'
          ? 'Write the episodeTitle, subtitle, and all spoken dialogue in natural spoken Hindi (हिंदी Devanagari).'
          : language === 'hinglish'
            ? 'Write the episodeTitle, subtitle, and all spoken dialogue in energetic Hinglish (Roman script).'
            : 'Write the episodeTitle, subtitle, and all spoken dialogue in crisp Indian English.';

    const styleTone =
      showStyle === 'morning-show'
        ? 'bright, humorous morning radio banter with quick reactions'
        : showStyle === 'educational'
          ? 'insightful, clear explainer discussion breaking down practical takeaways'
          : showStyle === 'roundtable'
            ? 'sharp debate & analysis between two hosts'
            : 'warm, authentic conversational podcast banter';

    const withTimeout = <T,>(promise: Promise<T>, ms = 40000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('Podcast script generation timed out.')), ms)
        ),
      ]);

    const buildPrompt = () =>
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          `Write a lively 2-host podcast script of ${turnCount} alternating turns between "${host1Name}" and "${host2Name}" (${styleTone}).`,
          langInstruction,
          'Keep each line concise (1–2 natural spoken sentences) so the episode sounds spontaneous and rhythmic.',
          'Topic or source notes:',
          topicOrNotes,
        ].join('\n\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a top podcast producer writing natural two-host dialogue scripts with crisp hooks and smooth back-and-forth pacing.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              episodeTitle: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              turns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speakerSlot: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: ['speakerSlot', 'text'],
                },
              },
            },
            required: ['episodeTitle', 'subtitle', 'turns'],
          },
        },
      });

    let scriptResp;
    try {
      scriptResp = await withTimeout(buildPrompt());
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        scriptResp = await withTimeout(buildPrompt());
      } else {
        throw firstErr;
      }
    }

    const parsed = JSON.parse((scriptResp.text || '{}').trim()) as {
      episodeTitle?: string;
      subtitle?: string;
      turns?: Array<{ speakerSlot?: string; text?: string }>;
    };

    const rawTurns = Array.isArray(parsed.turns) ? parsed.turns.slice(0, 12) : [];
    const turns = rawTurns
      .map((t, idx) => {
        const text = typeof t?.text === 'string' ? t.text.replace(/\s+/g, ' ').trim().slice(0, 420) : '';
        if (!text) return null;
        const slot =
          typeof t?.speakerSlot === 'string' && t.speakerSlot.trim() === 'host2'
            ? ('host2' as const)
            : typeof t?.speakerSlot === 'string' && t.speakerSlot.trim() === 'host1'
              ? ('host1' as const)
              : idx % 2 === 0
                ? ('host1' as const)
                : ('host2' as const);
        return {
          id: `turn-${idx + 1}`,
          speakerSlot: slot,
          text,
        };
      })
      .filter((x): x is { id: string; speakerSlot: 'host1' | 'host2'; text: string } => Boolean(x));

    if (turns.length === 0) {
      res.status(502).json({ error: 'Unable to generate podcast dialogue turns.' });
      return;
    }

    res.json({
      episodeTitle:
        (typeof parsed.episodeTitle === 'string' ? parsed.episodeTitle.trim().slice(0, 100) : '') ||
        'SadhanBox Creator Podcast',
      subtitle:
        (typeof parsed.subtitle === 'string' ? parsed.subtitle.trim().slice(0, 140) : '') ||
        `${host1Name} & ${host2Name}`,
      turns,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate podcast script.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI script writer is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

app.post('/api/podcast/synthesize-episode', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      host1Name?: string;
      host2Name?: string;
      host1Voice?: string;
      host2Voice?: string;
      showStyle?: string;
      turns?: Array<{ speakerSlot?: string; text?: string }>;
    };

    const host1Name =
      (typeof body.host1Name === 'string' ? body.host1Name.replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 24) : '') ||
      'HostA';
    const host2Raw =
      (typeof body.host2Name === 'string' ? body.host2Name.replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 24) : '') ||
      'HostB';
    const host2Name = host2Raw === host1Name ? `${host2Raw}2` : host2Raw;

    const host1Voice =
      typeof body.host1Voice === 'string' && ALLOWED_TTS_VOICES.has(body.host1Voice)
        ? body.host1Voice
        : 'Puck';
    const host2Voice =
      typeof body.host2Voice === 'string' && ALLOWED_TTS_VOICES.has(body.host2Voice)
        ? body.host2Voice
        : 'Kore';
    const showStyle =
      typeof body.showStyle === 'string' && VALID_PODCAST_STYLES.has(body.showStyle)
        ? body.showStyle
        : 'conversational';

    const rawTurns = Array.isArray(body.turns) ? body.turns.slice(0, 12) : [];
    const cleanTurns = rawTurns
      .map((t, idx) => ({
        speakerSlot: t?.speakerSlot === 'host2' ? ('host2' as const) : t?.speakerSlot === 'host1' ? ('host1' as const) : idx % 2 === 0 ? ('host1' as const) : ('host2' as const),
        text: typeof t?.text === 'string' ? t.text.replace(/\s+/g, ' ').trim().slice(0, 380) : '',
      }))
      .filter((t) => t.text.length > 0);

    if (cleanTurns.length === 0) {
      res.status(400).json({ error: 'Provide at least one dialogue turn to synthesize.' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const host1Style =
      showStyle === 'morning-show'
        ? 'Enthusiastic, witty podcast host'
        : showStyle === 'educational'
          ? 'Clear, curious podcast host asking sharp questions'
          : showStyle === 'roundtable'
            ? 'Bold analytical podcast host'
            : 'Warm, engaging podcast host';
    const host2Style =
      showStyle === 'morning-show'
        ? 'Upbeat, playful co-host'
        : showStyle === 'educational'
          ? 'Articulate domain expert co-host'
          : showStyle === 'roundtable'
            ? 'Thoughtful counterpoint co-host'
            : 'Friendly, expressive co-host';

    const parts = cleanTurns.map((turn) => {
      const speaker = turn.speakerSlot === 'host2' ? host2Name : host1Name;
      return {
        text: `${speaker}: ${turn.text}`,
        speechMetadata: {
          speaker,
          style: turn.speakerSlot === 'host2' ? host2Style : host1Style,
        },
      };
    });

    const ttsResponse = await Promise.race([
      clients.ttsAi.models.generateContent({
        model: PODCAST_TTS_MODEL_ID,
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: host1Name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: host1Voice },
                  },
                },
                {
                  speaker: host2Name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: host2Voice },
                  },
                },
              ],
            },
          },
        },
      }),
      new Promise<never>((_resolve, reject) =>
        setTimeout(() => reject(new Error('Multi-speaker podcast synthesis timed out.')), 25000)
      ),
    ]);

    const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find((p) =>
      Boolean(p.inlineData?.data)
    );
    const base64Audio = audioPart?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'Multi-speaker TTS returned empty audio.' });
      return;
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      durationSec: computeWavDurationSec(wavBuffer),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to synthesize podcast episode.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini TTS rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini multi-speaker TTS is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// Tool #15: AI Music & Background Score Studio
// ============================================================================
const VALID_MUSIC_GENRES = new Set([
  'lofi-chill',
  'cinematic-epic',
  'indian-fusion',
  'upbeat-reels',
  'ambient-focus',
  'corporate-clean',
]);
const VALID_MUSIC_LEADS = new Set([
  'warm-piano',
  'plucked-sitar',
  'ambient-pad',
  'retro-synth',
  'acoustic-pluck',
]);
const VALID_MUSIC_LANGS = new Set(['en', 'mr', 'hi']);

app.get('/api/music/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    composerModel: MODEL_ID,
  });
});

app.post('/api/music/compose', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      prompt?: string;
      genre?: string;
      language?: string;
      durationSec?: number;
      bpmHint?: number;
    };

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1200) : '';
    const genre =
      typeof body.genre === 'string' && VALID_MUSIC_GENRES.has(body.genre)
        ? body.genre
        : 'lofi-chill';
    const language =
      typeof body.language === 'string' && VALID_MUSIC_LANGS.has(body.language)
        ? body.language
        : 'en';
    const durationSec = [15, 30, 45, 60].includes(Number(body.durationSec))
      ? Number(body.durationSec)
      : 30;
    const bpmHint =
      typeof body.bpmHint === 'number' && Number.isFinite(body.bpmHint)
        ? Math.max(60, Math.min(155, Math.round(body.bpmHint)))
        : null;

    if (prompt.length < 4) {
      res.status(400).json({ error: 'Describe the mood, scene, or music vibe (at least 4 characters).' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const noteLangHint =
      language === 'mr'
        ? 'Write trackTitle, moodSummary, and productionNotes in natural Marathi (मराठी).'
        : language === 'hi'
          ? 'Write trackTitle, moodSummary, and productionNotes in natural Hindi (हिंदी).'
          : 'Write trackTitle, moodSummary, and productionNotes in crisp English.';

    const withTimeout = <T,>(promise: Promise<T>, ms = 40000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('AI music composition timed out.')), ms)
        ),
      ]);

    const buildComposeCall = () =>
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          `Compose a structured musical background score arrangement for: "${prompt}".`,
          `Target genre/feel: ${genre}. Target duration: ${durationSec}s.${bpmHint ? ` Preferred tempo near ${bpmHint} BPM.` : ''}`,
          noteLangHint,
          'Choose:',
          '- rootMidi: MIDI root note integer between 48 (C3) and 65 (F4).',
          '- scaleIntervals: array of 5 to 7 ascending semitone offsets starting at 0 (e.g. [0,2,3,5,7,10] minor pentatonic/dorian, [0,2,4,5,7,9,11] major/Yaman, [0,1,4,5,7,8,11] Indian Bhairav).',
          '- chordRoots: array of 4 integers representing scale-degree semitone offsets for a 4-bar progression (e.g. [0, -4, -2, -5] or [0, 5, 7, 5]).',
          '- melodySteps: array of exactly 16 integers from -1 (rest) or 0..10 (index into extended scale notes) forming a catchy memorable motif.',
          '- bassSteps: array of exactly 16 integers (-1 for rest, 0 for root, 1 for fifth, 2 for octave).',
          '- leadSynth: one of "warm-piano", "plucked-sitar", "ambient-pad", "retro-synth", "acoustic-pluck".',
          '- drumStyle: one of "lofi-chill", "cinematic-pulse", "indian-fusion", "upbeat-reels", "ambient-focus", "corporate-clean".',
        ].join('\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a film composer and music producer creating catchy, harmonious royalty-free background music blueprints.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trackTitle: { type: Type.STRING },
              moodSummary: { type: Type.STRING },
              musicalKey: { type: Type.STRING },
              bpm: { type: Type.INTEGER },
              rootMidi: { type: Type.INTEGER },
              scaleIntervals: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              chordRoots: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              melodySteps: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              bassSteps: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              leadSynth: { type: Type.STRING },
              drumStyle: { type: Type.STRING },
              productionNotes: { type: Type.STRING },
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
        },
      });

    let composeResp;
    try {
      composeResp = await withTimeout(buildComposeCall());
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        composeResp = await withTimeout(buildComposeCall());
      } else {
        throw firstErr;
      }
    }

    const raw = JSON.parse((composeResp.text || '{}').trim()) as Record<string, unknown>;
    const rawScale = Array.isArray(raw.scaleIntervals)
      ? raw.scaleIntervals
          .map((n) => Math.max(0, Math.min(11, Math.round(Number(n)))))
          .filter((n, i, arr) => Number.isFinite(n) && arr.indexOf(n) === i)
      : [];
    const scaleIntervals = rawScale.length >= 4 ? (rawScale.includes(0) ? rawScale : [0, ...rawScale]).sort((a, b) => a - b) : [0, 2, 3, 5, 7, 10];

    const rawChords = Array.isArray(raw.chordRoots)
      ? raw.chordRoots.slice(0, 4).map((n) => Math.max(-12, Math.min(12, Math.round(Number(n) || 0))))
      : [];
    const chordRoots = rawChords.length === 4 ? rawChords : [0, -4, -2, -5];

    const normalizeSteps = (arr: unknown, fallback: number[], minVal: number, maxVal: number): number[] => {
      if (!Array.isArray(arr) || arr.length === 0) return fallback;
      const out: number[] = [];
      for (let i = 0; i < 16; i++) {
        const val = Number(arr[i % arr.length]);
        out.push(Number.isFinite(val) ? Math.max(minVal, Math.min(maxVal, Math.round(val))) : fallback[i]);
      }
      return out;
    };

    const melodySteps = normalizeSteps(
      raw.melodySteps,
      [0, -1, 2, 3, 4, -1, 3, 2, 1, -1, 2, 4, 5, 4, 2, -1],
      -1,
      10
    );
    const bassSteps = normalizeSteps(
      raw.bassSteps,
      [0, -1, -1, 0, -1, -1, 1, -1, 0, -1, 2, -1, 1, -1, 0, -1],
      -1,
      2
    );

    const leadSynth =
      typeof raw.leadSynth === 'string' && VALID_MUSIC_LEADS.has(raw.leadSynth)
        ? raw.leadSynth
        : genre === 'indian-fusion'
          ? 'plucked-sitar'
          : genre === 'ambient-focus'
            ? 'ambient-pad'
            : genre === 'upbeat-reels'
              ? 'retro-synth'
              : 'warm-piano';

    const drumStyle =
      typeof raw.drumStyle === 'string' && VALID_MUSIC_GENRES.has(raw.drumStyle)
        ? raw.drumStyle
        : genre;

    const bpm = Math.max(
      60,
      Math.min(155, Math.round(Number(raw.bpm) || bpmHint || (genre === 'upbeat-reels' ? 118 : 88)))
    );
    const rootMidi = Math.max(48, Math.min(65, Math.round(Number(raw.rootMidi) || 60)));

    res.json({
      trackTitle:
        (typeof raw.trackTitle === 'string' ? raw.trackTitle.trim().slice(0, 80) : '') ||
        'SadhanBox Original Score',
      moodSummary:
        (typeof raw.moodSummary === 'string' ? raw.moodSummary.trim().slice(0, 140) : '') ||
        prompt.slice(0, 100),
      musicalKey:
        (typeof raw.musicalKey === 'string' ? raw.musicalKey.trim().slice(0, 40) : '') || 'C Minor',
      bpm,
      rootMidi,
      scaleIntervals,
      chordRoots,
      melodySteps,
      bassSteps,
      leadSynth,
      drumStyle,
      productionNotes:
        (typeof raw.productionNotes === 'string' ? raw.productionNotes.trim().slice(0, 260) : '') ||
        'Layered warm chords, scale-locked melody, bass pulse, and clean stereo master.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to compose AI score.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI music composer is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// International Tool A: AI ATS Resume Tailor & Cover Letter
// ============================================================================
const VALID_ATS_TONES = new Set(['executive', 'impact', 'concise', 'startup']);

app.get('/api/ats-resume/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    model: MODEL_ID,
  });
});

app.post('/api/ats-resume/tailor', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      resumeText?: string;
      jobDescription?: string;
      candidateName?: string;
      targetRole?: string;
      companyName?: string;
      tone?: string;
    };

    const resumeText = typeof body.resumeText === 'string' ? body.resumeText.trim().slice(0, 18000) : '';
    const jobDescription =
      typeof body.jobDescription === 'string' ? body.jobDescription.trim().slice(0, 12000) : '';
    const candidateName =
      typeof body.candidateName === 'string' ? body.candidateName.trim().slice(0, 80) : '';
    const targetRole =
      typeof body.targetRole === 'string' ? body.targetRole.trim().slice(0, 100) : '';
    const companyName =
      typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 100) : '';
    const tone =
      typeof body.tone === 'string' && VALID_ATS_TONES.has(body.tone) ? body.tone : 'impact';

    if (resumeText.length < 30) {
      res.status(400).json({ error: 'Paste your current resume or experience bullets (at least 30 characters).' });
      return;
    }
    if (jobDescription.length < 30) {
      res.status(400).json({ error: 'Paste the target Job Description (at least 30 characters).' });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const toneGuide =
      tone === 'executive'
        ? 'authoritative, leadership-oriented, boardroom-ready tone'
        : tone === 'concise'
          ? 'ultra-crisp, tight, bullet-sharp recruiter-friendly tone'
          : tone === 'startup'
            ? 'high-ownership, fast-execution, product-and-growth builder tone'
            : 'metrics-driven, action-verb-first high-impact ATS optimization tone';

    const withTimeout = <T,>(promise: Promise<T>, ms = 80000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('ATS resume tailoring timed out.')), ms)
        ),
      ]);

    const buildTailorCall = () =>
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          `Optimize the candidate's resume for maximum Applicant Tracking System (ATS) compatibility and write a tailored, persuasive cover letter (${toneGuide}).`,
          `Candidate Name: ${candidateName || 'Infer from resume or leave clean placeholder if missing'}`,
          `Target Role: ${targetRole || 'Infer from Job Description'}`,
          `Target Company: ${companyName || 'Infer from Job Description or use "Hiring Team"'}`,
          'Rules:',
          '- Never fabricate fake employers, degrees, or unverifiable credentials; reframe and quantify existing achievements honestly using strong action verbs and exact ATS keywords from the Job Description.',
          '- Provide 4 to 6 crisp, high-impact rewritten bullets.',
          '- Keep each cover letter paragraph concise (2 to 3 sentences), specific to the company & role, and ready for US/UK/Global recruiters.',
          '- Return up to 8 matchedKeywords, up to 6 missingKeywords, up to 12 coreSkills, and 3 concise recruiterTips.',
          '--- CANDIDATE RESUME / EXPERIENCE ---',
          resumeText,
          '--- TARGET JOB DESCRIPTION ---',
          jobDescription,
        ].join('\n\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          maxOutputTokens: 2800,
          systemInstruction:
            'You are an expert executive resume writer, technical recruiter, and ATS optimization specialist helping global candidates pass Fortune 500 and top startup ATS screening.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              estimatedScoreBefore: { type: Type.INTEGER },
              estimatedScoreAfter: { type: Type.INTEGER },
              matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              tailoredHeadline: { type: Type.STRING },
              professionalSummary: { type: Type.STRING },
              coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              tailoredBullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalContext: { type: Type.STRING },
                    rewrittenBullet: { type: Type.STRING },
                    impactFocus: { type: Type.STRING },
                  },
                  required: ['originalContext', 'rewrittenBullet', 'impactFocus'],
                },
              },
              coverLetter: {
                type: Type.OBJECT,
                properties: {
                  salutation: { type: Type.STRING },
                  openingParagraph: { type: Type.STRING },
                  bodyParagraph1: { type: Type.STRING },
                  bodyParagraph2: { type: Type.STRING },
                  closingParagraph: { type: Type.STRING },
                  signOff: { type: Type.STRING },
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
              recruiterTips: { type: Type.ARRAY, items: { type: Type.STRING } },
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
        },
      });

    let aiResp;
    try {
      aiResp = await withTimeout(buildTailorCall());
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        aiResp = await withTimeout(buildTailorCall());
      } else {
        throw firstErr;
      }
    }

    const raw = JSON.parse((aiResp.text || '{}').trim()) as Record<string, unknown>;
    const scoreBefore = Math.max(25, Math.min(89, Math.round(Number(raw.estimatedScoreBefore) || 54)));
    const scoreAfter = Math.max(
      scoreBefore + 8,
      Math.min(99, Math.round(Number(raw.estimatedScoreAfter) || 91))
    );

    const toStringArr = (val: unknown, limit: number): string[] =>
      Array.isArray(val)
        ? val
            .map((x) => (typeof x === 'string' ? x.trim().slice(0, 140) : ''))
            .filter(Boolean)
            .slice(0, limit)
        : [];

    const rawBullets = Array.isArray(raw.tailoredBullets) ? raw.tailoredBullets.slice(0, 10) : [];
    const tailoredBullets = rawBullets
      .map((item) => {
        const b = (item || {}) as {
          originalContext?: unknown;
          rewrittenBullet?: unknown;
          impactFocus?: unknown;
        };
        const rewrittenBullet =
          typeof b.rewrittenBullet === 'string' ? b.rewrittenBullet.trim().slice(0, 420) : '';
        if (!rewrittenBullet) return null;
        return {
          originalContext:
            (typeof b.originalContext === 'string' ? b.originalContext.trim().slice(0, 160) : '') ||
            'Experience Highlight',
          rewrittenBullet,
          impactFocus:
            (typeof b.impactFocus === 'string' ? b.impactFocus.trim().slice(0, 80) : '') ||
            'ATS Keyword & Impact',
        };
      })
      .filter(
        (x): x is { originalContext: string; rewrittenBullet: string; impactFocus: string } =>
          Boolean(x)
      );

    if (tailoredBullets.length === 0) {
      res.status(502).json({ error: 'Unable to generate tailored resume bullets.' });
      return;
    }

    const rawCl = (raw.coverLetter || {}) as Record<string, unknown>;
    const pickStr = (v: unknown, fallback: string, maxLen = 900): string =>
      typeof v === 'string' && v.trim() ? v.trim().slice(0, maxLen) : fallback;

    res.json({
      estimatedScoreBefore: scoreBefore,
      estimatedScoreAfter: scoreAfter,
      matchedKeywords: toStringArr(raw.matchedKeywords, 14),
      missingKeywords: toStringArr(raw.missingKeywords, 10),
      tailoredHeadline: pickStr(raw.tailoredHeadline, targetRole || 'Tailored Professional Profile', 140),
      professionalSummary: pickStr(
        raw.professionalSummary,
        'Results-driven professional aligned with target role requirements and measurable delivery.',
        700
      ),
      coreSkills: toStringArr(raw.coreSkills, 18),
      tailoredBullets,
      coverLetter: {
        salutation: pickStr(
          rawCl.salutation,
          companyName ? `Dear ${companyName} Hiring Team,` : 'Dear Hiring Manager,',
          100
        ),
        openingParagraph: pickStr(
          rawCl.openingParagraph,
          `I am excited to apply for the ${targetRole || 'open'} role${companyName ? ` at ${companyName}` : ''}.`
        ),
        bodyParagraph1: pickStr(
          rawCl.bodyParagraph1,
          'Throughout my career, I have delivered measurable outcomes across cross-functional teams.'
        ),
        bodyParagraph2: pickStr(
          rawCl.bodyParagraph2,
          'My experience aligns closely with your core priorities, and I am eager to bring immediate impact.'
        ),
        closingParagraph: pickStr(
          rawCl.closingParagraph,
          'Thank you for your time and consideration. I welcome the opportunity to discuss how I can contribute to your team.'
        ),
        signOff: pickStr(rawCl.signOff, `Sincerely,\n${candidateName || 'Candidate'}`, 140),
      },
      recruiterTips: toStringArr(raw.recruiterTips, 4),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to tailor resume right now.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI ATS optimizer is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// International Tool B: AI Long-to-Short Viral Clip Extractor
// ============================================================================
const viralClipMediaJsonParser = express.json({ limit: '25mb' });
const VALID_CLIP_STYLES = new Set(['hormozi', 'mrbeast-pop', 'neon-box', 'clean-creator']);

app.get('/api/viral-clips/status', (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    transcribeModel: SUBTITLE_TRANSCRIBE_MODEL,
    analysisModel: MODEL_ID,
  });
});

app.post('/api/viral-clips/extract', viralClipMediaJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      transcriptText?: string;
      durationSec?: number;
      targetClipCount?: number;
      nicheFocus?: string;
      captionStyle?: string;
    };

    const rawAudioInput = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const requestedMime =
      typeof body.mimeType === 'string'
        ? body.mimeType.split(';')[0].trim().toLowerCase()
        : 'audio/wav';
    const transcriptInput =
      typeof body.transcriptText === 'string' ? body.transcriptText.trim().slice(0, 22000) : '';
    const nicheFocus =
      typeof body.nicheFocus === 'string' ? body.nicheFocus.trim().slice(0, 120) : '';
    const captionStyle =
      typeof body.captionStyle === 'string' && VALID_CLIP_STYLES.has(body.captionStyle)
        ? body.captionStyle
        : 'hormozi';
    const targetClipCount = Math.max(
      2,
      Math.min(5, Number.isFinite(body.targetClipCount) ? Math.round(Number(body.targetClipCount)) : 3)
    );
    const durationSec = Math.max(
      10,
      Math.min(7200, Number.isFinite(body.durationSec) ? Number(body.durationSec) : 60)
    );

    if (!rawAudioInput && transcriptInput.length < 20) {
      res.status(400).json({
        error: 'Upload a video/audio file or paste a transcript with at least 20 characters.',
      });
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const withTimeout = <T,>(promise: Promise<T>, ms = 80000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_resolve, reject) =>
          setTimeout(() => reject(new Error('AI viral clip extraction timed out.')), ms)
        ),
      ]);

    let sourceTranscript = transcriptInput;

    if (rawAudioInput) {
      let cleanBase64 = rawAudioInput;
      let resolvedMime = requestedMime;
      const dataUrlMatch = rawAudioInput.match(/^data:([^;]+);base64,(.+)$/i);
      if (dataUrlMatch) {
        resolvedMime = dataUrlMatch[1].trim().toLowerCase();
        cleanBase64 = dataUrlMatch[2].trim();
      }

      if (!ALLOWED_SUBTITLE_AUDIO_MIMES.has(resolvedMime)) {
        res.status(400).json({ error: 'Unsupported audio MIME type for viral clip extraction.' });
        return;
      }

      const audioBuffer = Buffer.from(cleanBase64, 'base64');
      if (audioBuffer.length < 64 || audioBuffer.length > 16 * 1024 * 1024) {
        res.status(400).json({
          error: 'Extracted audio track must be between 64 bytes and 16 MB.',
        });
        return;
      }

      const transcribeResp = await withTimeout(
        clients.ai.models.generateContent({
          model: SUBTITLE_TRANSCRIBE_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: resolvedMime === 'audio/m4a' ? 'audio/mp4' : resolvedMime,
                  data: cleanBase64,
                },
              },
              {
                text: 'Transcribe all spoken dialogue verbatim with approximate [MM:SS] timestamps at natural sentence or topic shifts.',
              },
            ],
          },
        }),
        45000
      );

      const textOut = (transcribeResp.text || '').trim();
      if (!textOut) {
        res.status(502).json({
          error: 'Audio transcription returned empty text. Paste your transcript/timestamps instead.',
        });
        return;
      }
      sourceTranscript = textOut.slice(0, 22000);
    }

    const buildExtractCall = () =>
      clients.ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          `Analyze this ${durationSec.toFixed(1)}-second video/podcast transcript and extract the top ${targetClipCount} highest-retention viral short clips for TikTok, YouTube Shorts, and Instagram Reels.`,
          nicheFocus ? `Creator Niche / Goal: ${nicheFocus}` : '',
          `Caption Aesthetic Preset: ${captionStyle}.`,
          `Rules:`,
          `- Respect any [MM:SS] or MM:SS timestamps present in the transcript when choosing startSec and endSec.`,
          `- Every clip startSec and endSec MUST stay within [0, ${durationSec.toFixed(1)}] with duration between 4s and 45s (proportional to source duration).`,
          `- Keep hookHeadline punchy (3 to 7 words) to stop scrolling in frame 1.`,
          `- Break each clip's spoken lines into 3 to 7 rapid-fire caption chunks (captions startSec/endSec must be local 0-based seconds relative to the clip start), and pick 1 powerful emphasisWord per caption chunk.`,
          '--- SOURCE TRANSCRIPT ---',
          sourceTranscript,
        ]
          .filter(Boolean)
          .join('\n\n'),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          maxOutputTokens: 3200,
          systemInstruction:
            'You are an expert short-form viral video strategist and retention editor for top global TikTok, Reels, and YouTube Shorts creators.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedTopic: { type: Type.STRING },
              clips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    hookHeadline: { type: Type.STRING },
                    hookType: { type: Type.STRING },
                    viralScore: { type: Type.INTEGER },
                    whyItGoesViral: { type: Type.STRING },
                    suggestedPlatform: { type: Type.STRING },
                    startSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    captions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          startSec: { type: Type.NUMBER },
                          endSec: { type: Type.NUMBER },
                          text: { type: Type.STRING },
                          emphasisWord: { type: Type.STRING },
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
        },
      });

    let extractResp;
    try {
      extractResp = await withTimeout(buildExtractCall());
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : '';
      if (msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand')) {
        await new Promise((r) => setTimeout(r, 900));
        extractResp = await withTimeout(buildExtractCall());
      } else {
        throw firstErr;
      }
    }

    const parsed = JSON.parse((extractResp.text || '{}').trim()) as {
      detectedTopic?: string;
      clips?: Array<{
        title?: string;
        hookHeadline?: string;
        hookType?: string;
        viralScore?: number;
        whyItGoesViral?: string;
        suggestedPlatform?: string;
        startSec?: number;
        endSec?: number;
        captions?: Array<{
          startSec?: number;
          endSec?: number;
          text?: string;
          emphasisWord?: string;
        }>;
      }>;
    };

    const rawClips = Array.isArray(parsed.clips) ? parsed.clips.slice(0, 5) : [];
    const clips = rawClips
      .map((item, idx) => {
        const fallbackSpan = Math.max(4, Math.min(25, durationSec / Math.max(2, rawClips.length)));
        let startSec = Number.isFinite(item?.startSec)
          ? Number(item.startSec)
          : idx * fallbackSpan;
        startSec = Math.max(0, Math.min(Math.max(0, durationSec - 3), startSec));
        let endSec = Number.isFinite(item?.endSec)
          ? Number(item.endSec)
          : startSec + Math.min(25, fallbackSpan);
        endSec = Math.max(startSec + 2.5, Math.min(durationSec, endSec));
        const clipDuration = endSec - startSec;

        const rawCaps = Array.isArray(item?.captions) ? item.captions.slice(0, 10) : [];
        const captions = rawCaps
          .map((c, cIdx) => {
            const text =
              typeof c?.text === 'string' ? c.text.replace(/\s+/g, ' ').trim().slice(0, 110) : '';
            if (!text) return null;
            let cs = Number.isFinite(c?.startSec) ? Number(c.startSec) : cIdx * 1.6;
            cs = Math.max(0, Math.min(Math.max(0, clipDuration - 0.5), cs));
            let ce = Number.isFinite(c?.endSec) ? Number(c.endSec) : cs + 1.6;
            ce = Math.max(cs + 0.4, Math.min(clipDuration, ce));
            const emphasisWord =
              typeof c?.emphasisWord === 'string'
                ? c.emphasisWord.trim().slice(0, 32)
                : '';
            return {
              id: `vcap-${idx + 1}-${cIdx + 1}`,
              startSec: Number(cs.toFixed(2)),
              endSec: Number(ce.toFixed(2)),
              text,
              emphasisWord,
            };
          })
          .filter(
            (
              x
            ): x is {
              id: string;
              startSec: number;
              endSec: number;
              text: string;
              emphasisWord: string;
            } => Boolean(x)
          );

        return {
          id: `viral-clip-${idx + 1}`,
          title:
            (typeof item?.title === 'string' ? item.title.trim().slice(0, 80) : '') ||
            `Viral Clip #${idx + 1}`,
          hookHeadline:
            (typeof item?.hookHeadline === 'string' ? item.hookHeadline.trim().slice(0, 75) : '') ||
            `Stop Scrolling For This Insight`,
          hookType:
            (typeof item?.hookType === 'string' ? item.hookType.trim().slice(0, 40) : '') ||
            'High-Retention Hook',
          viralScore: Math.max(
            70,
            Math.min(99, Math.round(Number(item?.viralScore) || 93 - idx * 3))
          ),
          whyItGoesViral:
            (typeof item?.whyItGoesViral === 'string'
              ? item.whyItGoesViral.trim().slice(0, 240)
              : '') || 'Opens with pattern-interrupt curiosity and delivers a fast, shareable payoff.',
          suggestedPlatform:
            (typeof item?.suggestedPlatform === 'string'
              ? item.suggestedPlatform.trim().slice(0, 48)
              : '') || 'TikTok · Reels · Shorts',
          startSec: Number(startSec.toFixed(2)),
          endSec: Number(endSec.toFixed(2)),
          captions:
            captions.length > 0
              ? captions
              : [
                  {
                    id: `vcap-${idx + 1}-1`,
                    startSec: 0,
                    endSec: Number(clipDuration.toFixed(2)),
                    text:
                      (typeof item?.hookHeadline === 'string' ? item.hookHeadline.trim() : '') ||
                      'Key Viral Takeaway',
                    emphasisWord: 'Viral',
                  },
                ],
        };
      })
      .filter((c) => c.endSec > c.startSec);

    if (clips.length === 0) {
      res.status(502).json({ error: 'Unable to extract viral clip moments from this input.' });
      return;
    }

    res.json({
      sourceTranscript,
      detectedTopic: parsed.detectedTopic || 'Creator Video Highlights',
      clips,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to extract viral clips.';
    const lower = message.toLowerCase();
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      res.status(429).json({ error: `Gemini API rate limit reached: ${message}` });
      return;
    }
    if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
      res.status(503).json({
        error: 'Gemini AI clip extractor is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    if (lower.includes('timed out')) {
      res.status(504).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// International Tool C: AI Professional Headshot Generator
// ============================================================================
const headshotJsonParser = express.json({ limit: '16mb' });
const ALLOWED_HEADSHOT_MODELS = new Set([
  'fal-ai/flux-pulid',
  'fal-ai/flux/dev/image-to-image',
]);
const VALID_HEADSHOT_STYLES = new Set([
  'corporate-suit',
  'tech-startup',
  'linkedin-studio',
  'executive-charcoal',
  'venture-keynote',
  'minimal-white',
]);

const HEADSHOT_STYLE_PROMPTS: Record<string, string> = {
  'corporate-suit':
    'Editorial corporate studio headshot, tailored charcoal navy wool suit and crisp collar, soft key lighting, clean slate-gray seamless studio backdrop, Leica 85mm f/1.8 lens, natural skin texture, confident approachable expression',
  'tech-startup':
    'Modern Silicon Valley founder headshot, fitted dark merino knit blazer over crew tee, sunlit glass architectural office bokeh background, warm daylight rim light, 85mm portrait photography, authentic natural skin',
  'linkedin-studio':
    'High-converting LinkedIn executive headshot, smart business attire, soft cool blue-gray studio backdrop, flattering beauty-dish lighting with subtle catchlights in eyes, ultra-sharp editorial portrait',
  'executive-charcoal':
    'Fortune 500 executive portrait against deep charcoal gradient backdrop, sculpted three-point Rembrandt studio lighting, crisp tailored jacket, timeless magazine cover depth',
  'venture-keynote':
    'Conference keynote speaker portrait, warm amber and slate ambient stage bokeh, sharp business-casual jacket, authoritative yet friendly smile, cinematic 85mm f/1.4 shallow depth of field',
  'minimal-white':
    'Clean Scandinavian minimal high-key studio portrait on bright soft off-white backdrop, tailored neutral attire, diffused softbox illumination, crisp recruiter-ready framing',
};

app.get('/api/headshot/status', (_req: Request, res: Response) => {
  res.json({
    falConfigured: Boolean(getConfiguredFalKey()),
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    model: 'fal-ai/flux-pulid',
  });
});

app.post('/api/headshot/generate', headshotJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      selfieDataUrl?: string;
      styleId?: string;
      aspectRatio?: '1:1' | '4:5';
      modelId?: string;
      customPrompt?: string;
    };

    const selfieDataUrl =
      typeof body.selfieDataUrl === 'string' ? body.selfieDataUrl.trim() : '';
    const styleId =
      typeof body.styleId === 'string' && VALID_HEADSHOT_STYLES.has(body.styleId)
        ? body.styleId
        : 'linkedin-studio';
    const aspectRatio = body.aspectRatio === '4:5' ? '4:5' : '1:1';
    const requestedModel = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const modelId = ALLOWED_HEADSHOT_MODELS.has(requestedModel)
      ? requestedModel
      : 'fal-ai/flux-pulid';
    const customPrompt =
      typeof body.customPrompt === 'string' ? body.customPrompt.trim().slice(0, 320) : '';

    const isDataUrl = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(
      selfieDataUrl
    );
    const isRemoteHttps = isSafePublicHttpsUrl(selfieDataUrl);

    if (!isDataUrl && !isRemoteHttps) {
      res.status(400).json({
        error: 'Upload a clear JPG, PNG, or WebP selfie photo to generate professional headshots.',
      });
      return;
    }

    if (isDataUrl) {
      const b64 = selfieDataUrl.split(',')[1] || '';
      const bytes = Buffer.from(b64, 'base64').byteLength;
      if (bytes < 64 || bytes > 10 * 1024 * 1024) {
        res.status(400).json({ error: 'Selfie image must be between 64 bytes and 10 MB.' });
        return;
      }
    }

    const basePrompt = HEADSHOT_STYLE_PROMPTS[styleId] || HEADSHOT_STYLE_PROMPTS['linkedin-studio'];
    const studioPrompt = customPrompt ? `${basePrompt}. ${customPrompt}` : basePrompt;

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({
        mode: 'browser-preview',
        styleId,
        aspectRatio,
        studioPrompt,
        message:
          'Rendering instant studio cutout & relit 4-shot AI headshot pack 100% free in your browser.',
      });
      return;
    }

    const resolvedReferenceUrl = isDataUrl
      ? await uploadDataUrlToFalStorage(selfieDataUrl, falKey, 'headshot-selfie.jpg')
      : selfieDataUrl;

    const imageSize = aspectRatio === '4:5' ? { width: 896, height: 1120 } : { width: 1024, height: 1024 };
    const falPayload =
      modelId === 'fal-ai/flux-pulid'
        ? {
            prompt: studioPrompt,
            reference_image_url: resolvedReferenceUrl,
            image_size: imageSize,
            num_images: 4,
            id_weight: 1.0,
            guidance_scale: 4,
          }
        : {
            prompt: studioPrompt,
            image_url: resolvedReferenceUrl,
            strength: 0.62,
            num_images: 4,
          };

    const submitResp = await fetch(`https://queue.fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(falPayload),
    });

    const submitData = (await submitResp.json().catch(() => ({}))) as {
      request_id?: string;
      error?: string;
      detail?: string;
    };

    if (!submitResp.ok || !submitData.request_id) {
      res.status(submitResp.status || 502).json({
        error:
          submitData.error ||
          submitData.detail ||
          `Headshot cloud job submission failed (HTTP ${submitResp.status}).`,
      });
      return;
    }

    res.json({
      mode: 'fal-queue',
      modelId,
      requestId: submitData.request_id,
      styleId,
      aspectRatio,
      studioPrompt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start headshot generation.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/headshot/result', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { modelId?: string; requestId?: string };
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';

    if (!ALLOWED_HEADSHOT_MODELS.has(modelId)) {
      res.status(400).json({ error: 'Unsupported headshot model identifier.' });
      return;
    }
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(requestId)) {
      res.status(400).json({ error: 'Invalid headshot request identifier.' });
      return;
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({ status: 'COMPLETED', imageUrls: [] });
      return;
    }

    const statusResp = await fetch(
      `https://queue.fal.run/${modelId}/requests/${requestId}/status`,
      {
        headers: {
          Authorization: `Key ${falKey}`,
        },
      }
    );

    const statusData = (await statusResp.json().catch(() => ({}))) as {
      status?: string;
      error?: string;
      queue_position?: number;
    };

    if (!statusResp.ok) {
      res.status(statusResp.status).json({
        error: statusData.error || `Headshot status check failed (HTTP ${statusResp.status}).`,
      });
      return;
    }

    const jobStatus = (statusData.status || 'IN_PROGRESS').toUpperCase();
    if (jobStatus !== 'COMPLETED') {
      res.json({
        status: jobStatus,
        queuePosition: statusData.queue_position,
      });
      return;
    }

    const resultResp = await fetch(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
      headers: {
        Authorization: `Key ${falKey}`,
      },
    });
    const resultData = (await resultResp.json().catch(() => ({}))) as {
      images?: Array<{ url?: string; width?: number; height?: number }>;
      image?: { url?: string };
      error?: string;
    };

    const imageUrls = Array.isArray(resultData.images)
      ? resultData.images
          .map((img) => img?.url || '')
          .filter((u) => Boolean(u) && isSafePublicHttpsUrl(u))
      : resultData.image?.url && isSafePublicHttpsUrl(resultData.image.url)
        ? [resultData.image.url]
        : [];

    if (!resultResp.ok || imageUrls.length === 0) {
      res.status(502).json({
        error: resultData.error || 'Completed headshot job returned no valid image URLs.',
      });
      return;
    }

    res.json({
      status: 'COMPLETED',
      imageUrls,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to poll headshot status.';
    res.status(500).json({ error: message });
  }
});

// ============================================================================
// International Tool D: AI Virtual Model / Cloth Try-On
// ============================================================================
const virtualTryOnJsonParser = express.json({ limit: '20mb' });
const ALLOWED_TRYON_MODELS = new Set([
  'fal-ai/fashn/tryon/v1.6',
  'fal-ai/idm-vton',
  'fal-ai/kling/v1-5/kolors-virtual-try-on',
]);
const VALID_TRYON_CATEGORIES = new Set(['auto', 'tops', 'bottoms', 'one-pieces']);
const VALID_TRYON_POSES = new Set([
  'studio-front',
  'editorial-walk',
  'casual-three-quarter',
  'ecommerce-clean',
]);

function validateImageInputString(raw: string, label: string): {
  ok: boolean;
  isDataUrl: boolean;
  error?: string;
} {
  const isDataUrl = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw);
  const isRemoteHttps = isSafePublicHttpsUrl(raw);
  if (!isDataUrl && !isRemoteHttps) {
    return {
      ok: false,
      isDataUrl: false,
      error: `Upload a clear JPG, PNG, or WebP ${label} photo.`,
    };
  }
  if (isDataUrl) {
    const b64 = raw.split(',')[1] || '';
    const bytes = Buffer.from(b64, 'base64').byteLength;
    if (bytes < 64 || bytes > 10 * 1024 * 1024) {
      return {
        ok: false,
        isDataUrl: true,
        error: `${label} image must be between 64 bytes and 10 MB.`,
      };
    }
  }
  return { ok: true, isDataUrl };
}

app.get('/api/virtual-tryon/status', (_req: Request, res: Response) => {
  res.json({
    falConfigured: Boolean(getConfiguredFalKey()),
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    model: 'fal-ai/fashn/tryon/v1.6',
  });
});

app.post('/api/virtual-tryon/generate', virtualTryOnJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      garmentDataUrl?: string;
      modelDataUrl?: string;
      poseId?: string;
      category?: string;
      garmentDescription?: string;
      modelId?: string;
    };

    const garmentDataUrl =
      typeof body.garmentDataUrl === 'string' ? body.garmentDataUrl.trim() : '';
    const modelDataUrl =
      typeof body.modelDataUrl === 'string' ? body.modelDataUrl.trim() : '';
    const poseId =
      typeof body.poseId === 'string' && VALID_TRYON_POSES.has(body.poseId)
        ? body.poseId
        : 'studio-front';
    const category =
      typeof body.category === 'string' && VALID_TRYON_CATEGORIES.has(body.category)
        ? body.category
        : 'tops';
    const garmentDescription =
      typeof body.garmentDescription === 'string'
        ? body.garmentDescription.trim().slice(0, 240)
        : 'Fashion studio garment lookbook fit';
    const requestedModel = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const modelId = ALLOWED_TRYON_MODELS.has(requestedModel)
      ? requestedModel
      : 'fal-ai/fashn/tryon/v1.6';

    const garmentCheck = validateImageInputString(garmentDataUrl, 'garment');
    if (!garmentCheck.ok) {
      res.status(400).json({ error: garmentCheck.error });
      return;
    }

    let modelCheck: { ok: boolean; isDataUrl: boolean; error?: string } = {
      ok: false,
      isDataUrl: false,
    };
    if (modelDataUrl) {
      modelCheck = validateImageInputString(modelDataUrl, 'model pose');
      if (!modelCheck.ok) {
        res.status(400).json({ error: modelCheck.error });
        return;
      }
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({
        mode: 'browser-preview',
        poseId,
        category,
        message:
          'Rendering instant studio garment fit & fashion lookbook shots 100% free in your browser.',
      });
      return;
    }

    if (!modelDataUrl || !modelCheck.ok) {
      res.status(400).json({
        error: 'Model pose reference image is required for cloud Virtual Try-On rendering.',
      });
      return;
    }

    const [resolvedGarmentUrl, resolvedModelUrl] = await Promise.all([
      garmentCheck.isDataUrl
        ? uploadDataUrlToFalStorage(garmentDataUrl, falKey, 'tryon-garment.png')
        : Promise.resolve(garmentDataUrl),
      modelCheck.isDataUrl
        ? uploadDataUrlToFalStorage(modelDataUrl, falKey, 'tryon-model.png')
        : Promise.resolve(modelDataUrl),
    ]);

    const falPayload =
      modelId === 'fal-ai/fashn/tryon/v1.6'
        ? {
            model_image: resolvedModelUrl,
            garment_image: resolvedGarmentUrl,
            category,
            mode: 'balanced',
            garment_photo_type: 'auto',
            num_samples: 2,
          }
        : modelId === 'fal-ai/idm-vton'
          ? {
              human_image_url: resolvedModelUrl,
              garment_image_url: resolvedGarmentUrl,
              description: garmentDescription,
              category: category === 'one-pieces' ? 'dresses' : category === 'bottoms' ? 'lower_body' : 'upper_body',
            }
          : {
              human_image_url: resolvedModelUrl,
              garment_image_url: resolvedGarmentUrl,
            };

    const submitResp = await fetch(`https://queue.fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(falPayload),
    });

    const submitData = (await submitResp.json().catch(() => ({}))) as {
      request_id?: string;
      error?: string;
      detail?: string;
    };

    if (!submitResp.ok || !submitData.request_id) {
      res.status(submitResp.status || 502).json({
        error:
          submitData.error ||
          submitData.detail ||
          `Virtual Try-On job submission failed (HTTP ${submitResp.status}).`,
      });
      return;
    }

    res.json({
      mode: 'fal-queue',
      modelId,
      requestId: submitData.request_id,
      poseId,
      category,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start virtual try-on.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/virtual-tryon/result', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { modelId?: string; requestId?: string };
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : '';
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';

    if (!ALLOWED_TRYON_MODELS.has(modelId)) {
      res.status(400).json({ error: 'Unsupported virtual try-on model identifier.' });
      return;
    }
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(requestId)) {
      res.status(400).json({ error: 'Invalid virtual try-on request identifier.' });
      return;
    }

    const falKey = getConfiguredFalKey();
    if (!falKey) {
      res.json({ status: 'COMPLETED', imageUrls: [] });
      return;
    }

    const statusResp = await fetch(
      `https://queue.fal.run/${modelId}/requests/${requestId}/status`,
      {
        headers: {
          Authorization: `Key ${falKey}`,
        },
      }
    );

    const statusData = (await statusResp.json().catch(() => ({}))) as {
      status?: string;
      error?: string;
      queue_position?: number;
    };

    if (!statusResp.ok) {
      res.status(statusResp.status).json({
        error: statusData.error || `Try-on status check failed (HTTP ${statusResp.status}).`,
      });
      return;
    }

    const jobStatus = (statusData.status || 'IN_PROGRESS').toUpperCase();
    if (jobStatus !== 'COMPLETED') {
      res.json({
        status: jobStatus,
        queuePosition: statusData.queue_position,
      });
      return;
    }

    const resultResp = await fetch(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
      headers: {
        Authorization: `Key ${falKey}`,
      },
    });
    const resultData = (await resultResp.json().catch(() => ({}))) as {
      images?: Array<{ url?: string }>;
      image?: { url?: string };
      error?: string;
    };

    const imageUrls = Array.isArray(resultData.images)
      ? resultData.images
          .map((img) => img?.url || '')
          .filter((u) => Boolean(u) && isSafePublicHttpsUrl(u))
      : resultData.image?.url && isSafePublicHttpsUrl(resultData.image.url)
        ? [resultData.image.url]
        : [];

    if (!resultResp.ok || imageUrls.length === 0) {
      res.status(502).json({
        error: resultData.error || 'Completed virtual try-on job returned no valid image URLs.',
      });
      return;
    }

    res.json({
      status: 'COMPLETED',
      imageUrls,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to poll virtual try-on status.';
    res.status(500).json({ error: message });
  }
});

// Unified /api/gemini & /api/fal parity routes (mirrors Cloudflare Pages Functions in functions/api/)
const unifiedGatewayJsonParser = express.json({ limit: '20mb' });

app.get('/api/gemini', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    model: MODEL_ID,
    transcribeModel: SUBTITLE_TRANSCRIBE_MODEL,
    analysisModel: MODEL_ID,
    composerModel: MODEL_ID,
    scriptModel: MODEL_ID,
    ttsModel: TTS_MODEL_ID,
    podcastTtsModel: PODCAST_TTS_MODEL_ID,
    provider: 'express-server',
  });
});

app.post('/api/gemini', unifiedGatewayJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      action?: string;
      endpoint?: string;
      payload?: Record<string, unknown>;
      prompt?: string;
      contents?: unknown;
      systemInstruction?: string;
      responseMimeType?: string;
      responseSchema?: Record<string, unknown>;
    };
    const rawAction = String(body.action || body.endpoint || '').trim();
    if (rawAction) {
      const cleanAction = rawAction.replace(/^\/+/, '').replace(/^api\//i, '').replace(/\/+$/, '');
      const forwardPayload = body.payload && typeof body.payload === 'object' ? body.payload : body;
      const forwardResp = await fetch(`http://127.0.0.1:${PORT}/api/${cleanAction}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forwardPayload),
      });
      const text = await forwardResp.text();
      res.status(forwardResp.status).setHeader('Content-Type', 'application/json; charset=utf-8').send(text);
      return;
    }

    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        geminiConfigured: false,
        error: 'Gemini API key is not configured on the server (GEMINI_API_KEY).',
      });
      return;
    }

    const contents = body.contents || body.prompt;
    if (!contents) {
      res.status(400).json({ error: 'Provide either an "action" or a "prompt" / "contents".' });
      return;
    }

    const candidateModels = [MODEL_ID, 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.5-flash'];
    let text = '';
    let usedModel = MODEL_ID;
    let lastErr: unknown = null;
    for (const candidate of candidateModels) {
      try {
        const aiResp = await clients.ai.models.generateContent({
          model: candidate,
          contents: contents as Parameters<typeof clients.ai.models.generateContent>[0]['contents'],
          config: {
            ...(body.systemInstruction ? { systemInstruction: body.systemInstruction } : {}),
            ...(body.responseMimeType ? { responseMimeType: body.responseMimeType } : {}),
            ...(body.responseSchema ? { responseSchema: body.responseSchema } : {}),
          },
        });
        text = (aiResp.text || '').trim();
        usedModel = candidate;
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (lastErr) {
      throw lastErr;
    }
    res.json({ ok: true, model: usedModel, text });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini gateway request failed.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/fal', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    falConfigured: true,
    geminiConfigured: Boolean(getConfiguredGeminiApiKey()),
    DEMO_MODE: false,
    demoMode: false,
    freeMode: true,
    provider: 'express-pollinations-studio',
  });
});

app.post('/api/fal', unifiedGatewayJsonParser, async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      action?: string;
      endpoint?: string;
      payload?: Record<string, unknown>;
    };
    const rawAction = String(body.action || body.endpoint || '').trim();
    if (rawAction) {
      const cleanAction = rawAction.replace(/^\/+/, '').replace(/^api\//i, '').replace(/\/+$/, '');
      const forwardPayload = body.payload && typeof body.payload === 'object' ? body.payload : body;
      const forwardResp = await fetch(`http://127.0.0.1:${PORT}/api/${cleanAction}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forwardPayload),
      });
      const text = await forwardResp.text();
      res.status(forwardResp.status).setHeader('Content-Type', 'application/json; charset=utf-8').send(text);
      return;
    }

    res.json({
      ok: true,
      DEMO_MODE: false,
      demoMode: false,
      falConfigured: true,
      mode: 'browser-preview',
      message: 'Running 100% free in instant browser & Pollinations studio mode.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Studio proxy request failed.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const hmrDisabled = process.env.DISABLE_HMR === 'true';
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) {
            next();
            return;
          }
          const patchedCode = transformed.code.replace(
            'const createWebSocketModuleRunnerTransport = (options) => {',
            'const createWebSocketModuleRunnerTransport = () => ({ async connect() {}, disconnect() {}, send() {} }); const __unusedCreateWsTransport = (options) => {'
          );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(patchedCode);
        } catch {
          next();
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');

    app.use((req, res, next) => {
      const rawPath = (req.url || '').split('?')[0];
      let decodedPath = rawPath;
      try {
        decodedPath = decodeURIComponent(rawPath);
      } catch {
        decodedPath = rawPath;
      }
      if (decodedPath.replace(/\/+$/, '').toLowerCase() === '/digital visiting card') {
        res.redirect(301, 'https://sadhanbox.in/visiting-card-maker');
        return;
      }
      next();
    });

    app.get('/.well-known/ard.json', (_req, res) => {
      const ardPath = path.join(distDir, '.well-known/ard.json');
      if (fs.existsSync(ardPath)) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.sendFile(ardPath);
      } else {
        res.status(404).send('Not found');
      }
    });

    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`SadhanBox server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
