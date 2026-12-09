import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type SubtitleTargetLanguage = 'auto' | 'mr' | 'hi' | 'en' | 'hinglish';
export type SubtitleCaptionMode = 'reels' | 'standard' | 'bilingual';
export type CaptionStylePresetId =
  | 'yellow-pop'
  | 'saffron-bold'
  | 'clean-pill'
  | 'dark-cinema'
  | 'neon-cyan'
  | 'bilingual-stack';
export type SubtitlePosition = 'bottom' | 'center' | 'top';
export type SubtitleAspectRatio = 'original' | '9:16' | '16:9' | '1:1';

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  secondaryText?: string;
}

export interface CaptionStylePresetMeta {
  id: CaptionStylePresetId;
  label: string;
  desc: string;
  textColor: string;
  highlightColor: string;
  bgColor: string;
  bgOpacity: number;
  strokeColor: string;
}

export const CAPTION_STYLE_PRESETS: CaptionStylePresetMeta[] = [
  {
    id: 'yellow-pop',
    label: 'Viral Yellow Pop',
    desc: 'Bold Reels/Shorts text with dark stroke & active highlight',
    textColor: '#FFFFFF',
    highlightColor: '#FACC15',
    bgColor: '#0F172A',
    bgOpacity: 0,
    strokeColor: '#020617',
  },
  {
    id: 'saffron-bold',
    label: 'Saffron Devanagari',
    desc: 'High-contrast crisp capsule ideal for Marathi & Hindi Reels',
    textColor: '#FFFFFF',
    highlightColor: '#FEF08A',
    bgColor: '#EA580C',
    bgOpacity: 0.92,
    strokeColor: '#7C2D12',
  },
  {
    id: 'clean-pill',
    label: 'Studio White Pill',
    desc: 'Clean modern rounded white pill with dark ink text',
    textColor: '#0F172A',
    highlightColor: '#2563EB',
    bgColor: '#FFFFFF',
    bgOpacity: 0.94,
    strokeColor: 'transparent',
  },
  {
    id: 'dark-cinema',
    label: 'Cinema Slate Bar',
    desc: 'Readable YouTube & documentary soft dark subtitle strip',
    textColor: '#F8FAFC',
    highlightColor: '#38BDF8',
    bgColor: '#0F172A',
    bgOpacity: 0.82,
    strokeColor: '#020617',
  },
  {
    id: 'neon-cyan',
    label: 'Creator Neon Capsule',
    desc: 'Dark obsidian badge with vibrant cyan active highlight',
    textColor: '#ECFEFF',
    highlightColor: '#22D3EE',
    bgColor: '#090D16',
    bgOpacity: 0.88,
    strokeColor: '#083344',
  },
  {
    id: 'bilingual-stack',
    label: 'Dual-Line Bilingual',
    desc: 'Primary caption + secondary translated line stacked below',
    textColor: '#FFFFFF',
    highlightColor: '#FACC15',
    bgColor: '#1E1B4B',
    bgOpacity: 0.86,
    strokeColor: '#020617',
  },
];

export interface SubtitleStarterScript {
  id: string;
  label: string;
  language: SubtitleTargetLanguage;
  captionMode: SubtitleCaptionMode;
  preset: CaptionStylePresetId;
  transcriptText: string;
  cues: SubtitleCue[];
}

export const SUBTITLE_STARTERS: SubtitleStarterScript[] = [
  {
    id: 'mr-creator-hook',
    label: 'मराठी Reel Demo (10s)',
    language: 'mr',
    captionMode: 'reels',
    preset: 'saffron-bold',
    transcriptText:
      'तुमच्या Instagram Reels आणि YouTube Shorts साठी काही सेकंदांत मराठी सबटायटल्स तयार करा! आता प्रत्येक व्हिडिओ जास्त लोकांपर्यंत पोहोचेल.',
    cues: [
      { id: 'cue-1', startSec: 0.2, endSec: 2.6, text: 'तुमच्या Instagram Reels साठी' },
      { id: 'cue-2', startSec: 2.6, endSec: 5.2, text: 'काही सेकंदांत मराठी सबटायटल्स!' },
      { id: 'cue-3', startSec: 5.2, endSec: 7.7, text: 'आता प्रत्येक व्हिडिओ जाईल' },
      { id: 'cue-4', startSec: 7.7, endSec: 9.8, text: 'लाखो प्रेक्षकांपर्यंत!' },
    ],
  },
  {
    id: 'hi-tech-explainer',
    label: 'हिंदी Shorts Demo (10s)',
    language: 'hi',
    captionMode: 'reels',
    preset: 'yellow-pop',
    transcriptText:
      'क्या आप जानते हैं 80% लोग बिना आवाज़ के Reels देखते हैं? इसलिए स्मार्ट क्रिएटर्स हर वीडियो में हिंदी और हिंग्लिश कैप्शन जरूर लगाते हैं।',
    cues: [
      { id: 'cue-1', startSec: 0.2, endSec: 2.6, text: 'क्या आप जानते हैं 80% लोग' },
      { id: 'cue-2', startSec: 2.6, endSec: 5.1, text: 'बिना आवाज़ के Reels देखते हैं?' },
      { id: 'cue-3', startSec: 5.1, endSec: 7.6, text: 'इसलिए हर वीडियो में जोड़ें' },
      { id: 'cue-4', startSec: 7.6, endSec: 9.8, text: 'स्मार्ट हिंदी और हिंग्लिश कैप्शन!' },
    ],
  },
  {
    id: 'en-bilingual-sample',
    label: 'English + Bilingual (10s)',
    language: 'en',
    captionMode: 'bilingual',
    preset: 'bilingual-stack',
    transcriptText:
      'Stop losing viewers in the first three seconds. Add crisp synced captions directly in your browser and export watermark-free MP4.',
    cues: [
      {
        id: 'cue-1',
        startSec: 0.2,
        endSec: 2.8,
        text: 'Stop losing viewers fast',
        secondaryText: 'दर्शकों का ध्यान तुरंत पकड़ें',
      },
      {
        id: 'cue-2',
        startSec: 2.8,
        endSec: 5.4,
        text: 'in the first three seconds.',
        secondaryText: 'पहले तीन सेकंड में ही।',
      },
      {
        id: 'cue-3',
        startSec: 5.4,
        endSec: 7.8,
        text: 'Add crisp synced captions',
        secondaryText: 'स्पष्ट सिंक्ड कैप्शन जोड़ें',
      },
      {
        id: 'cue-4',
        startSec: 7.8,
        endSec: 9.8,
        text: 'and export watermark-free MP4!',
        secondaryText: 'बिना वॉटरमार्क MP4 डाउनलोड करें!',
      },
    ],
  },
];

export async function fetchSubtitleStatusApi(): Promise<{
  geminiConfigured: boolean;
  transcribeModel: string;
}> {
  const resp = await fetchWithTimeout('/api/subtitles/status', {}, 8000);
  if (!resp.ok) {
    return { geminiConfigured: false, transcribeModel: 'gemini-3.5-transcribe' };
  }
  return (await resp.json()) as { geminiConfigured: boolean; transcribeModel: string };
}

export interface TranscribeSubtitlesResponse {
  source: 'audio-transcribe' | 'text-script';
  rawTranscript: string;
  detectedLanguage: string;
  summaryLine: string;
  cues: SubtitleCue[];
}

export async function transcribeSubtitlesApi(
  payload: {
    audioBase64?: string;
    mimeType?: string;
    transcriptText?: string;
    targetLanguage: SubtitleTargetLanguage;
    durationSec: number;
    captionMode: SubtitleCaptionMode;
  },
  signal?: AbortSignal
): Promise<TranscribeSubtitlesResponse> {
  const resp = await fetchWithTimeout(
    '/api/subtitles/transcribe',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as Partial<TranscribeSubtitlesResponse> & {
    error?: string;
  };
  if (!resp.ok || !Array.isArray(data.cues) || data.cues.length === 0) {
    throw new Error(data.error || `Subtitle generation failed (HTTP ${resp.status}).`);
  }

  return {
    source: data.source || 'text-script',
    rawTranscript: data.rawTranscript || '',
    detectedLanguage: data.detectedLanguage || payload.targetLanguage,
    summaryLine: data.summaryLine || '',
    cues: data.cues,
  };
}

export async function translateSubtitlesApi(
  payload: {
    cues: SubtitleCue[];
    targetLanguage: SubtitleTargetLanguage;
  },
  signal?: AbortSignal
): Promise<SubtitleCue[]> {
  const resp = await fetchWithTimeout(
    '/api/subtitles/translate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    cues?: SubtitleCue[];
    error?: string;
  };
  if (!resp.ok || !Array.isArray(data.cues) || data.cues.length === 0) {
    throw new Error(data.error || `Subtitle translation failed (HTTP ${resp.status}).`);
  }
  return data.cues;
}
