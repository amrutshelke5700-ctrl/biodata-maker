import { postApiWithGatewayFallback } from '../utils/fetchWithTimeout';

export type FacelessLanguage = 'mr' | 'hi' | 'en';
export type FacelessTone = 'educational' | 'motivational' | 'story' | 'promo';
export type FacelessAspectRatio = '9:16' | '16:9' | '1:1';
export type FacelessVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
export type CaptionStyleMode = 'highlight-box' | 'bold-center' | 'clean-subtitle';
export type MusicMood = 'upbeat' | 'inspiring' | 'calm' | 'dramatic';
export type SceneMotif =
  | 'sunrise'
  | 'growth'
  | 'tech'
  | 'spark'
  | 'spotlight'
  | 'heritage'
  | 'focus'
  | 'wave';

export interface FacelessSceneItem {
  sceneNumber: number;
  visualHeadline: string;
  narration: string;
  visualCue: string;
  motif: SceneMotif;
  palettePrimary: string;
  paletteSecondary: string;
  accentColor: string;
  durationSec: number;
  audioBase64?: string;
  audioMimeType?: 'audio/wav';
  customImageUrl?: string;
  pollinationsImageUrl?: string;
}

export interface FacelessVideoPlan {
  videoTitle: string;
  hookHeadline: string;
  captionSummary: string;
  hashtags: string[];
  musicMood: MusicMood;
  scenes: FacelessSceneItem[];
  voiceSource?: 'gemini-tts' | 'browser-speech';
}

export const FACELESS_API_TIMEOUT_MS = 60000;
export const FACELESS_AUTO_TTS_BUDGET_MS = 15000;

export interface FacelessVoiceOption {
  id: FacelessVoiceName;
  label: string;
  desc: string;
}

export const FACELESS_VOICE_OPTIONS: FacelessVoiceOption[] = [
  { id: 'Kore', label: 'Kore · Warm & Clear', desc: 'Balanced female narrator' },
  { id: 'Puck', label: 'Puck · Energetic', desc: 'Upbeat Reels & Shorts voice' },
  { id: 'Charon', label: 'Charon · Deep & Bold', desc: 'Authoritative storytelling voice' },
  { id: 'Zephyr', label: 'Zephyr · Smooth', desc: 'Calm educational tone' },
  { id: 'Fenrir', label: 'Fenrir · Dynamic', desc: 'Punchy hook & promo delivery' },
];

export interface TopicStarterPreset {
  id: string;
  label: string;
  language: FacelessLanguage;
  tone: FacelessTone;
  topic: string;
}

export const FACELESS_TOPIC_PRESETS: TopicStarterPreset[] = [
  {
    id: 'mr-morning-habits',
    label: 'सकाळच्या ५ यशस्वी सवयी (मराठी)',
    language: 'mr',
    tone: 'motivational',
    topic: 'सकाळच्या ५ सवयी ज्या तुमचे आयुष्य आणि करिअर ३० दिवसांत बदलू शकतात',
  },
  {
    id: 'mr-shop-promo',
    label: 'स्थानिक व्यवसाय Reels जाहिरात (मराठी)',
    language: 'mr',
    tone: 'promo',
    topic: 'साडी आणि कापड दुकानासाठी सणासुदीची खास २०% सूट आणि नवीन कलेक्शन जाहिरात',
  },
  {
    id: 'hi-sip-power',
    label: '₹500 SIP की ताकत (हिंदी)',
    language: 'hi',
    tone: 'educational',
    topic: 'सिर्फ ₹500 महीने की SIP से 15 साल में कंपाउंडिंग कैसे बड़ा फंड बनाती है',
  },
  {
    id: 'en-ai-focus',
    label: '3 AI Habits for Deep Focus (English)',
    language: 'en',
    tone: 'educational',
    topic: '3 simple morning productivity habits to save 2 hours every day for students and creators',
  },
];

async function postJson<T>(
  url: string,
  body: unknown,
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? FACELESS_API_TIMEOUT_MS;
  const res = await postApiWithGatewayFallback(url, body, 'gemini', timeoutMs, options?.signal);
  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    if (!res.ok) {
      throw new Error(
        `Server error (HTTP ${res.status}): ${text.slice(0, 160) || 'Unable to reach AI server.'}`
      );
    }
    throw new Error('Unexpected non-JSON response from server.');
  }

  if (!res.ok) {
    const errMsg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : `Request failed (HTTP ${res.status}).`;
    throw new Error(errMsg);
  }
  return parsed as unknown as T;
}

export async function generateFacelessPlanApi(
  params: {
    topic: string;
    language: FacelessLanguage;
    tone: FacelessTone;
    durationTargetSec: 20 | 30 | 45;
  },
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<FacelessVideoPlan> {
  return postJson<FacelessVideoPlan>('/api/faceless-video/generate-plan', params, options);
}

export async function generateFacelessTtsApi(
  params: {
    scenes: Array<{ sceneNumber: number; text: string }>;
    voiceName: FacelessVoiceName;
    language: FacelessLanguage;
    tone: FacelessTone;
  },
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<{
  clips: Array<{
    sceneNumber: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  return postJson('/api/faceless-video/generate-tts', params, options);
}

export function estimateNarrationDurationSec(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 3.5;
  return Number(Math.max(2.6, Math.min(8.5, words / 2.5 + 0.6)).toFixed(2));
}

export function stopBrowserSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore speech synthesis cancellation errors
    }
  }
}

export function speakSceneWithBrowserSpeech(
  text: string,
  language: FacelessLanguage
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    const langTag = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.lang = langTag;
    utterance.rate = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
      (language === 'mr'
        ? voices.find((v) => v.lang.toLowerCase().startsWith('hi'))
        : undefined);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
