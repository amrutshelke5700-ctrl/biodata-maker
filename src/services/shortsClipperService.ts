import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type ShortTargetLanguage = 'auto' | 'mr' | 'hi' | 'en' | 'hinglish';

export type ShortCropLayout = '9:16-blur' | '9:16-zoom' | '1:1' | '16:9';

export interface ShortHighlightCaption {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface ShortHighlightClip {
  id: string;
  title: string;
  hookHeadline: string;
  startSec: number;
  endSec: number;
  viralityScore: number;
  reason: string;
  captions: ShortHighlightCaption[];
}

export interface ShortsStarterPreset {
  id: string;
  label: string;
  targetLanguage: ShortTargetLanguage;
  sourceTranscript: string;
  highlights: ShortHighlightClip[];
}

export const SHORTS_LANGUAGE_OPTIONS: Array<{ id: ShortTargetLanguage; label: string }> = [
  { id: 'auto', label: 'Auto Match Speech' },
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'English' },
];

export const SHORTS_LAYOUT_OPTIONS: Array<{
  id: ShortCropLayout;
  label: string;
  ratioHint: string;
}> = [
  { id: '9:16-blur', label: '9:16 Blurred Frame', ratioHint: 'Reels / Shorts (Full Frame)' },
  { id: '9:16-zoom', label: '9:16 Center Fill', ratioHint: 'Reels / Shorts (Zoom Crop)' },
  { id: '1:1', label: '1:1 Square Feed', ratioHint: 'Instagram / LinkedIn' },
  { id: '16:9', label: '16:9 Landscape', ratioHint: 'YouTube Standard' },
];

export const SHORTS_STARTERS: ShortsStarterPreset[] = [
  {
    id: 'creator-tips-en',
    label: 'Creator Hook · Lighting Secrets',
    targetLanguage: 'en',
    sourceTranscript:
      'Most creators spend thousands on cameras while ignoring window light. Place your phone 45 degrees from a window, lock exposure down 10 percent, and watch your Reels look cinematic immediately.',
    highlights: [
      {
        id: 'clip-1',
        title: '45° Window Light Trick',
        hookHeadline: 'Stop Buying Costly Studio Lights',
        startSec: 0.2,
        endSec: 4.8,
        viralityScore: 95,
        reason: 'Strong contrarian hook challenges common spending myths in the first 3 seconds.',
        captions: [
          { id: 'cap-1-1', startSec: 0, endSec: 2.2, text: 'Ignore expensive lights—' },
          { id: 'cap-1-2', startSec: 2.2, endSec: 4.6, text: 'use a 45° window angle instead!' },
        ],
      },
      {
        id: 'clip-2',
        title: 'Exposure Lock Pro Tip',
        hookHeadline: '1 Tap for Instant Cinema Video',
        startSec: 5.0,
        endSec: 9.6,
        viralityScore: 91,
        reason: 'Actionable mobile setting viewers save and test right away.',
        captions: [
          { id: 'cap-2-1', startSec: 0, endSec: 2.3, text: 'Tap & lock exposure down 10%' },
          { id: 'cap-2-2', startSec: 2.3, endSec: 4.6, text: 'for rich skin tones instantly.' },
        ],
      },
    ],
  },
  {
    id: 'maharashtra-story-mr',
    label: 'Marathi · Sahyadri Travel Reel',
    targetLanguage: 'mr',
    sourceTranscript:
      'सह्याद्रीतील किल्ल्यांवर पावसाळ्यात जाताना ही एक गोष्ट लक्षात ठेवा. सकाळी सातच्या आत चढाई सुरू करा, म्हणजे धुक्यात हरवलेली दृश्ये आणि स्वच्छ फोटो दोन्ही मिळतात.',
    highlights: [
      {
        id: 'clip-1',
        title: 'किल्ले भ्रमंतीची गोल्डन वेळ',
        hookHeadline: 'पावसाळ्यात ट्रेक करताना ही चूक टाळा!',
        startSec: 0.3,
        endSec: 5.0,
        viralityScore: 94,
        reason: 'Immediate curiosity hook tailored to weekend trek viewers.',
        captions: [
          { id: 'cap-1-1', startSec: 0, endSec: 2.4, text: 'सकाळी ७ च्या आत चढाई सुरू करा' },
          { id: 'cap-1-2', startSec: 2.4, endSec: 4.7, text: 'स्वच्छ धुक्याची दृश्ये अनुभवा!' },
        ],
      },
      {
        id: 'clip-2',
        title: 'धुक्यातील फोटोग्राफी टिप',
        hookHeadline: 'असे काढाल तर रील व्हायरल नक्की!',
        startSec: 5.1,
        endSec: 9.7,
        viralityScore: 89,
        reason: 'High shareability among travel Reels creators.',
        captions: [
          { id: 'cap-2-1', startSec: 0, endSec: 2.3, text: 'गडावरून दरीचा वाइड शॉट घ्या' },
          { id: 'cap-2-2', startSec: 2.3, endSec: 4.6, text: 'मग व्हिडिओची जादू पहा.' },
        ],
      },
    ],
  },
  {
    id: 'business-growth-hi',
    label: 'Hindi · Small Business Savings',
    targetLanguage: 'hi',
    sourceTranscript:
      'छोटे दुकानदार हर महीने 10 घंटे सिर्फ पुराने बिल ढूंढने में गंवाते हैं। आज से हर बिल डिजिटल रखें ताकि GST फाइलिंग 5 मिनट में हो जाए।',
    highlights: [
      {
        id: 'clip-1',
        title: '10 घंटे कैसे बचाएं?',
        hookHeadline: 'हर दुकानदार की सबसे बड़ी गलती!',
        startSec: 0.2,
        endSec: 5.1,
        viralityScore: 93,
        reason: 'Direct pain point triggers instant viewer retention.',
        captions: [
          { id: 'cap-1-1', startSec: 0, endSec: 2.4, text: 'पुराने बिल ढूंढने में 10 घंटे बर्बाद?' },
          { id: 'cap-1-2', startSec: 2.4, endSec: 4.9, text: 'आज ही स्मार्ट डिजिटल तरीका अपनाएं!' },
        ],
      },
      {
        id: 'clip-2',
        title: '5 मिनट में GST फाइलिंग',
        hookHeadline: 'GST रिपोर्ट 5 मिनट में तैयार',
        startSec: 5.2,
        endSec: 9.8,
        viralityScore: 88,
        reason: 'Clear time-saving promise encourages saves and shares.',
        captions: [
          { id: 'cap-2-1', startSec: 0, endSec: 2.3, text: 'हर इनवॉइस एक जगह सेव रखें' },
          { id: 'cap-2-2', startSec: 2.3, endSec: 4.6, text: 'और महीने के अंत में समय बचाएं।' },
        ],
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

export async function fetchShortsStatusApi(): Promise<{
  geminiConfigured: boolean;
  transcribeModel: string;
  analysisModel: string;
}> {
  const res = await fetchWithTimeout('/api/shorts/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function analyzeShortsHighlightsApi(payload: {
  audioBase64?: string;
  mimeType?: string;
  sourceText?: string;
  targetLanguage: ShortTargetLanguage;
  targetClipCount: number;
  durationSec: number;
}): Promise<{
  sourceTranscript: string;
  detectedLanguage: string;
  highlights: ShortHighlightClip[];
}> {
  const res = await fetchWithTimeout(
    '/api/shorts/analyze-highlights',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}
