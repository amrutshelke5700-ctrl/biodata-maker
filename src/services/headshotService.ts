import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type HeadshotStyleId =
  | 'corporate-suit'
  | 'tech-startup'
  | 'linkedin-studio'
  | 'executive-charcoal'
  | 'venture-keynote'
  | 'minimal-white';

export type HeadshotAspectRatio = '1:1' | '4:5';

export interface HeadshotStyleOption {
  id: HeadshotStyleId;
  label: string;
  subtitle: string;
  backdropTop: string;
  backdropBottom: string;
  glowColor: string;
  rimTint: string;
  suitHint: string;
}

export interface HeadshotGeneratedShot {
  id: string;
  label: string;
  lightingTag: string;
  imageUrl: string;
  source: 'fal-ai' | 'studio-preview';
}

export const HEADSHOT_STYLES: HeadshotStyleOption[] = [
  {
    id: 'corporate-suit',
    label: 'Corporate Suit',
    subtitle: 'Slate studio backdrop · Crisp executive contrast',
    backdropTop: '#1E293B',
    backdropBottom: '#334155',
    glowColor: 'rgba(148, 163, 184, 0.36)',
    rimTint: 'rgba(226, 232, 240, 0.35)',
    suitHint: 'Navy / Charcoal Suit Ready',
  },
  {
    id: 'tech-startup',
    label: 'Tech Startup',
    subtitle: 'Modern warm glass office bokeh · Daylight glow',
    backdropTop: '#0F172A',
    backdropBottom: '#1D4ED8',
    glowColor: 'rgba(56, 189, 248, 0.34)',
    rimTint: 'rgba(253, 224, 71, 0.28)',
    suitHint: 'Founder / Smart Casual',
  },
  {
    id: 'linkedin-studio',
    label: 'LinkedIn Studio',
    subtitle: 'Soft ice-blue studio gradient · Recruiter favorite',
    backdropTop: '#0C4A6E',
    backdropBottom: '#0284C7',
    glowColor: 'rgba(186, 230, 253, 0.42)',
    rimTint: 'rgba(224, 242, 254, 0.4)',
    suitHint: 'High-Trust Profile Shot',
  },
  {
    id: 'executive-charcoal',
    label: 'Executive Charcoal',
    subtitle: 'Deep editorial vignette · Rembrandt key light',
    backdropTop: '#09090B',
    backdropBottom: '#27272A',
    glowColor: 'rgba(212, 212, 216, 0.25)',
    rimTint: 'rgba(251, 191, 36, 0.25)',
    suitHint: 'Boardroom & Press Kit',
  },
  {
    id: 'venture-keynote',
    label: 'Venture Keynote',
    subtitle: 'Warm indigo & amber stage depth · Speaker vibe',
    backdropTop: '#1E1B4B',
    backdropBottom: '#4338CA',
    glowColor: 'rgba(251, 146, 60, 0.34)',
    rimTint: 'rgba(253, 186, 116, 0.38)',
    suitHint: 'Stage & Podcast Guest',
  },
  {
    id: 'minimal-white',
    label: 'Minimal White Studio',
    subtitle: 'High-key clean ivory & alabaster softbox',
    backdropTop: '#E2E8F0',
    backdropBottom: '#F8FAFC',
    glowColor: 'rgba(255, 255, 255, 0.85)',
    rimTint: 'rgba(148, 163, 184, 0.28)',
    suitHint: 'CV & Global Visa Clean',
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchHeadshotStatusApi(): Promise<{
  falConfigured: boolean;
  geminiConfigured: boolean;
  model: string;
}> {
  const res = await fetchWithTimeout('/api/headshot/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function generateHeadshotsApi(payload: {
  selfieDataUrl: string;
  styleId: HeadshotStyleId;
  aspectRatio: HeadshotAspectRatio;
  customPrompt?: string;
}): Promise<
  | {
      mode: 'browser-preview';
      styleId: HeadshotStyleId;
      aspectRatio: HeadshotAspectRatio;
      studioPrompt: string;
      message: string;
    }
  | {
      mode: 'fal-queue';
      modelId: string;
      requestId: string;
      styleId: HeadshotStyleId;
      aspectRatio: HeadshotAspectRatio;
      studioPrompt: string;
    }
> {
  const res = await fetchWithTimeout(
    '/api/headshot/generate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    45000
  );
  return parseJsonOrThrow(res);
}

export async function pollHeadshotResultApi(payload: {
  modelId: string;
  requestId: string;
}): Promise<{
  status: string;
  queuePosition?: number;
  imageUrls?: string[];
}> {
  const res = await fetchWithTimeout(
    '/api/headshot/result',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    25000
  );
  return parseJsonOrThrow(res);
}
