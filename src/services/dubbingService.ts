import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type DubTargetLanguage =
  | 'mr'
  | 'hi'
  | 'en'
  | 'gu'
  | 'bn'
  | 'ta'
  | 'te'
  | 'kn'
  | 'pa';

export type DubTone = 'natural' | 'energetic' | 'documentary' | 'news';

export type DubVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface DubSegment {
  id: string;
  startSec: number;
  endSec: number;
  originalText: string;
  dubbedText: string;
  audioBase64?: string;
  clipDurationSec?: number;
}

export interface DubbingStatusResponse {
  geminiConfigured: boolean;
  transcribeModel: string;
  ttsModel: string;
}

export interface DubStarterPreset {
  id: string;
  label: string;
  badge: string;
  targetLanguage: DubTargetLanguage;
  voiceName: DubVoiceName;
  deliveryTone: DubTone;
  sourceTranscript: string;
  segments: DubSegment[];
}

export const DUB_LANGUAGE_OPTIONS: Array<{
  id: DubTargetLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { id: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { id: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { id: 'en', label: 'English (India)', nativeLabel: 'English' },
  { id: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { id: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { id: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { id: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { id: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { id: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' },
];

export const DUB_VOICE_OPTIONS: Array<{
  id: DubVoiceName;
  label: string;
  style: string;
}> = [
  { id: 'Kore', label: 'Kore', style: 'Warm Female · Balanced & Clear' },
  { id: 'Puck', label: 'Puck', style: 'Upbeat Male · Creator Energy' },
  { id: 'Charon', label: 'Charon', style: 'Deep Male · Documentary' },
  { id: 'Fenrir', label: 'Fenrir', style: 'Bold Male · News & Promo' },
  { id: 'Zephyr', label: 'Zephyr', style: 'Bright Female · Storytelling' },
];

export const DUB_TONE_OPTIONS: Array<{
  id: DubTone;
  label: string;
  hint: string;
}> = [
  { id: 'natural', label: 'Natural Conversational', hint: 'Balanced everyday speech' },
  { id: 'energetic', label: 'Energetic Creator', hint: 'Punchy Reels & YouTube Shorts' },
  { id: 'documentary', label: 'Calm Documentary', hint: 'Steady explanatory narration' },
  { id: 'news', label: 'Broadcast Anchor', hint: 'Crisp news & announcement pace' },
];

export const DUB_STARTERS: DubStarterPreset[] = [
  {
    id: 'en-to-mr',
    label: 'English → Marathi Reel',
    badge: 'Popular in MH',
    targetLanguage: 'mr',
    voiceName: 'Kore',
    deliveryTone: 'energetic',
    sourceTranscript:
      'Welcome back creators! Today I am sharing three quick smartphone lighting tricks so your videos look studio grade in seconds.',
    segments: [
      {
        id: 'dub-1',
        startSec: 0.2,
        endSec: 3.1,
        originalText: 'Welcome back creators!',
        dubbedText: 'नमस्कार क्रिएटर्स! आपल्या चॅनेलवर पुन्हा एकदा स्वागत आहे.',
      },
      {
        id: 'dub-2',
        startSec: 3.2,
        endSec: 6.5,
        originalText: 'Today I am sharing three quick smartphone lighting tricks',
        dubbedText: 'आज आपण पाहणार आहोत स्मार्टफोनसाठी तीन झटपट लाइटिंग टिप्स,',
      },
      {
        id: 'dub-3',
        startSec: 6.6,
        endSec: 9.8,
        originalText: 'so your videos look studio grade in seconds.',
        dubbedText: 'ज्यामुळे तुमचे व्हिडिओ काही सेकंदांत स्टुडिओसारखे दिसतील!',
      },
    ],
  },
  {
    id: 'en-to-hi',
    label: 'English → Hindi Explainer',
    badge: 'Pan-India',
    targetLanguage: 'hi',
    voiceName: 'Puck',
    deliveryTone: 'natural',
    sourceTranscript:
      'Small businesses across India save hours every week when invoices and GST reports stay neatly organized in one place.',
    segments: [
      {
        id: 'dub-1',
        startSec: 0.2,
        endSec: 3.4,
        originalText: 'Small businesses across India save hours every week',
        dubbedText: 'भारत भर के छोटे बिज़नेस हर हफ्ते कई घंटे बचाते हैं,',
      },
      {
        id: 'dub-2',
        startSec: 3.5,
        endSec: 6.8,
        originalText: 'when invoices and GST reports stay neatly organized',
        dubbedText: 'जब उनके इनवॉइस और जीएसटी रिपोर्ट्स एक ही जगह व्यवस्थित रहते हैं',
      },
      {
        id: 'dub-3',
        startSec: 6.9,
        endSec: 9.8,
        originalText: 'in one simple dashboard.',
        dubbedText: 'एक आसान और तेज़ डिजिटल डैशबोर्ड में।',
      },
    ],
  },
  {
    id: 'mr-to-en',
    label: 'Marathi → English Global',
    badge: 'Global Reach',
    targetLanguage: 'en',
    voiceName: 'Zephyr',
    deliveryTone: 'documentary',
    sourceTranscript:
      'सह्याद्रीच्या कुशीत वसलेला हा प्राचीन किल्ला पावसाळ्यात ढगांच्या चादरीत न्हाऊन निघतो.',
    segments: [
      {
        id: 'dub-1',
        startSec: 0.2,
        endSec: 3.4,
        originalText: 'सह्याद्रीच्या कुशीत वसलेला हा प्राचीन किल्ला',
        dubbedText: 'Nestled deep inside the Sahyadri ranges, this ancient fort',
      },
      {
        id: 'dub-2',
        startSec: 3.5,
        endSec: 6.8,
        originalText: 'पावसाळ्यात ढगांच्या चादरीत',
        dubbedText: 'comes alive during the monsoon wrapped in rolling mist',
      },
      {
        id: 'dub-3',
        startSec: 6.9,
        endSec: 9.8,
        originalText: 'न्हाऊन निघतो.',
        dubbedText: 'and breathtaking emerald waterfalls.',
      },
    ],
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchDubbingStatusApi(): Promise<DubbingStatusResponse> {
  const res = await fetchWithTimeout('/api/dubbing/status', {}, 8000);
  return parseJsonOrThrow<DubbingStatusResponse>(res);
}

export async function transcribeAndTranslateForDubApi(payload: {
  audioBase64?: string;
  mimeType?: string;
  sourceText?: string;
  targetLanguage: DubTargetLanguage;
  durationSec: number;
  deliveryTone: DubTone;
}): Promise<{
  sourceTranscript: string;
  detectedSourceLanguage: string;
  targetLanguage: DubTargetLanguage;
  segments: DubSegment[];
}> {
  const res = await fetchWithTimeout(
    '/api/dubbing/transcribe-translate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}

export async function synthesizeDubVoiceApi(payload: {
  segments: Array<{ id: string; startSec: number; endSec: number; dubbedText: string }>;
  targetLanguage: DubTargetLanguage;
  voiceName: DubVoiceName;
  deliveryTone: DubTone;
}): Promise<{
  clips: Array<{
    id: string;
    startSec: number;
    endSec: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  const res = await fetchWithTimeout(
    '/api/dubbing/synthesize-voice',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}
