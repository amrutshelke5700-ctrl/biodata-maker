import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PresentationLanguage = 'mr' | 'hi' | 'en';
export type PresentationStyle = 'professional' | 'classroom' | 'pitch' | 'training';
export type PresentationAspectRatio = '16:9' | '9:16' | '1:1';
export type PresentationVoiceName = 'Kore' | 'Charon' | 'Zephyr' | 'Puck' | 'Fenrir';
export type PresentationThemeId =
  | 'royal-indigo'
  | 'clean-light'
  | 'midnight-slate'
  | 'emerald-academic';
export type SlideTransitionType = 'crossfade' | 'slide-left' | 'push-up';
export type PresentationMusicMood = 'calm' | 'inspiring' | 'upbeat' | 'dramatic';

export interface PresentationSlideItem {
  slideNumber: number;
  kickerLabel: string;
  slideTitle: string;
  bullets: string[];
  speakerScript: string;
  rawText?: string;
  slideImageUrl?: string;
  transition: SlideTransitionType;
  durationSec: number;
  audioBase64?: string;
  audioMimeType?: 'audio/wav';
}

export interface PresentationDeckPlan {
  deckTitle: string;
  musicMood: PresentationMusicMood;
  slides: PresentationSlideItem[];
}

export const PRESENTATION_STYLE_OPTIONS: { id: PresentationStyle; label: string }[] = [
  { id: 'professional', label: 'Business Briefing' },
  { id: 'classroom', label: 'Classroom / Lecture' },
  { id: 'pitch', label: 'Startup / Product Pitch' },
  { id: 'training', label: 'Workshop / Training' },
];

export const PRESENTATION_THEME_OPTIONS: { id: PresentationThemeId; label: string }[] = [
  { id: 'royal-indigo', label: 'Royal Indigo' },
  { id: 'clean-light', label: 'Clean Executive Light' },
  { id: 'midnight-slate', label: 'Midnight Slate' },
  { id: 'emerald-academic', label: 'Emerald Academic' },
];

export const PRESENTATION_VOICE_OPTIONS: {
  id: PresentationVoiceName;
  label: string;
}[] = [
  { id: 'Kore', label: 'Kore · Clear Presenter' },
  { id: 'Charon', label: 'Charon · Executive Deep' },
  { id: 'Zephyr', label: 'Zephyr · Calm Educator' },
  { id: 'Puck', label: 'Puck · Energetic Pitch' },
  { id: 'Fenrir', label: 'Fenrir · Bold Keynote' },
];

export interface PresentationStarterOutline {
  id: string;
  label: string;
  language: PresentationLanguage;
  style: PresentationStyle;
  text: string;
}

export const PRESENTATION_STARTER_OUTLINES: PresentationStarterOutline[] = [
  {
    id: 'mr-digital-business',
    label: 'डिजिटल मार्केटिंग व्यवसाय प्रेझेंटेशन (मराठी)',
    language: 'mr',
    style: 'training',
    text:
      'स्थानिक व्यवसायांसाठी डिजिटल मार्केटिंग आणि WhatsApp Business वाढ:\n' +
      '१. Google Business Profile पूर्ण कसे भरावे आणि लोकेशन रँक कसे करावे.\n' +
      '२. दररोजच्या Reels आणि Short Video द्वारे ग्राहकांचा विश्वास जिंकणे.\n' +
      '३. WhatsApp Catalogue, ऑटो-रिप्लाय आणि पेमेंट लिंकचा वापर.\n' +
      '४. सणासुदीच्या ऑफर्स आणि रिपीट कस्टमर लोयल्टी प्लॅन.',
  },
  {
    id: 'hi-startup-pitch',
    label: 'एडटेक क्लास / कोचिंग पिच डेक (हिंदी)',
    language: 'hi',
    style: 'pitch',
    text:
      'ग्रामीण और टियर-2 छात्रों के लिए स्मार्ट स्किल व एग्जाम प्रेप प्लेटफॉर्म:\n' +
      '- समस्या: छोटे शहरों में किफायती और मातृभाषा आधारित प्रैक्टिस टेस्ट की कमी।\n' +
      '- समाधान: मराठी व हिंदी में AI वीडियो लेक्चर और ऑफलाइन मॉक टेस्ट ऐप।\n' +
      '- बिजनेस मॉडल: ₹199 मासिक छात्र पास और स्कूल पार्टनरशिप।\n' +
      '- लक्ष्य: अगले 12 महीनों में 50,000 सक्रिय छात्र जोड़ना।',
  },
  {
    id: 'en-quarterly-review',
    label: 'Q3 Growth & Product Roadmap (English)',
    language: 'en',
    style: 'professional',
    text:
      'Q3 Product Growth & Customer Retention Briefing:\n' +
      '- Revenue & User Milestones: 42% quarter-over-quarter growth in active mobile creators.\n' +
      '- Key Bottleneck Identified: First-time onboarding drop-off before first export.\n' +
      '- Q4 Action Plan: One-click starter templates, faster browser export, and multilingual voice support.\n' +
      '- Expected Outcome: Lift Week-4 retention from 31% to 48%.',
  },
];

export async function extractSlidesFromPdf(
  file: File,
  onProgress?: (msg: string) => void
): Promise<PresentationSlideItem[]> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const maxPages = Math.min(pdf.numPages, 12);
  const extracted: PresentationSlideItem[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    onProgress?.(`Rendering PDF slide ${pageNum} of ${maxPages}...`);
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.8 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9)
    );
    const slideImageUrl = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/jpeg', 0.9);

    let rawText = '';
    try {
      const textContent = await page.getTextContent();
      rawText = (textContent.items || [])
        .map((item) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch {
      rawText = '';
    }

    const guessedTitle =
      rawText.split(/[.!?\n]/)[0]?.trim().slice(0, 65) || `Slide ${pageNum}`;

    extracted.push({
      slideNumber: pageNum,
      kickerLabel: `SLIDE ${pageNum}`,
      slideTitle: guessedTitle,
      bullets: [],
      speakerScript: rawText
        ? rawText.slice(0, 260)
        : `Presenting slide ${pageNum} of ${file.name.replace(/\.pdf$/i, '')}.`,
      rawText,
      slideImageUrl,
      transition: 'crossfade',
      durationSec: 5.5,
    });
  }

  return extracted;
}

export async function extractSlidesFromImages(files: FileList | File[]): Promise<PresentationSlideItem[]> {
  const list = Array.from(files).slice(0, 12);
  return list.map((file, idx) => {
    const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    return {
      slideNumber: idx + 1,
      kickerLabel: `SLIDE ${idx + 1}`,
      slideTitle: cleanName || `Slide ${idx + 1}`,
      bullets: [],
      speakerScript: `On slide ${idx + 1}, we look at ${cleanName || 'this key point'}.`,
      rawText: cleanName,
      slideImageUrl: URL.createObjectURL(file),
      transition: idx % 2 === 0 ? 'crossfade' : 'slide-left',
      durationSec: 5.5,
    };
  });
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    60000
  );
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
    const msg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : `Request failed (HTTP ${res.status}).`;
    throw new Error(msg);
  }
  return parsed as unknown as T;
}

export async function generatePresentationDeckApi(params: {
  mode: 'from-outline' | 'script-for-slides';
  sourceText?: string;
  slides?: Array<{ slideNumber: number; slideTitle?: string; rawText?: string }>;
  language: PresentationLanguage;
  style: PresentationStyle;
  slideCount?: 4 | 5 | 6 | 8;
}): Promise<PresentationDeckPlan> {
  return postJson<PresentationDeckPlan>('/api/presentation-video/generate-deck', params);
}

export async function generatePresentationVoiceoverApi(params: {
  slides: Array<{ slideNumber: number; text: string }>;
  voiceName: PresentationVoiceName;
  language: PresentationLanguage;
  style: PresentationStyle;
}): Promise<{
  clips: Array<{
    slideNumber: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  return postJson('/api/presentation-video/generate-voiceover', params);
}
