import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type CinematicLanguage = 'mr' | 'hi' | 'en';
export type CinematicCameraMove =
  | 'dolly-push'
  | 'crane-rise'
  | 'tracking-pan'
  | 'drone-pullback'
  | 'steadicam-orbit';
export type CinematicColorGrade =
  | 'teal-orange'
  | 'golden-anamorphic'
  | 'noir-silver'
  | 'monsoon-emerald'
  | 'crimson-dusk';
export type CinematicAspectRatio = '16:9' | '9:16' | '1:1';
export type CinematicModelId =
  | 'fal-ai/kling-video/v1.6/pro/text-to-video'
  | 'fal-ai/luma-dream-machine/ray-2'
  | 'fal-ai/minimax/video-01'
  | 'fal-ai/wan/v2.1/1.3b/text-to-video';

export interface CinematicStarterPreset {
  id: string;
  label: string;
  language: CinematicLanguage;
  cameraMove: CinematicCameraMove;
  colorGrade: CinematicColorGrade;
  aspectRatio: CinematicAspectRatio;
  prompt: string;
  filmTitle: string;
  slateTag: string;
}

export const CINEMATIC_STARTERS: CinematicStarterPreset[] = [
  {
    id: 'mr-sahyadri-dawn',
    label: 'सह्याद्री पहाट (Drone Reveal)',
    language: 'mr',
    cameraMove: 'drone-pullback',
    colorGrade: 'golden-anamorphic',
    aspectRatio: '16:9',
    prompt:
      'Cinematic 35mm anamorphic aerial drone pullback above misty Sahyadri mountain peaks at golden sunrise, warm sunbeams piercing valley fog, ultra-sharp film grain, 24fps epic opening shot.',
    filmTitle: 'सह्याद्रीची पहाट',
    slateTag: 'SAHYADRI PEAKS · 35MM ANAMORPHIC · 24FPS',
  },
  {
    id: 'hi-mumbai-monsoon',
    label: 'मुंबई मानसून नाइट (Teal & Amber)',
    language: 'hi',
    cameraMove: 'tracking-pan',
    colorGrade: 'teal-orange',
    aspectRatio: '16:9',
    prompt:
      'Low-angle 50mm tracking shot along a rain-slicked Mumbai marine boulevard at night, warm amber streetlamps and teal neon reflections shimmering on wet asphalt, volumetric mist, cinematic depth.',
    filmTitle: 'बारिश की रात',
    slateTag: 'MARINE DRIVE · 50MM PRIME · 24FPS',
  },
  {
    id: 'en-heritage-palace',
    label: 'Royal Courtyard (Dolly Push)',
    language: 'en',
    cameraMove: 'dolly-push',
    colorGrade: 'crimson-dusk',
    aspectRatio: '16:9',
    prompt:
      'Smooth motorized dolly push-in through carved sandstone palace arches at crimson twilight, flickering brass oil lamps casting warm shadows across marble floors, shallow depth of field.',
    filmTitle: 'TWILIGHT ARCHES',
    slateTag: 'JAIPUR HERITAGE · DOLLY IN · 24FPS',
  },
  {
    id: 'en-cyber-noir',
    label: 'Neo-Noir Rain (Reels 9:16)',
    language: 'en',
    cameraMove: 'crane-rise',
    colorGrade: 'noir-silver',
    aspectRatio: '9:16',
    prompt:
      'Dramatic silver-halide noir crane rise through backlit steam and rain droplets in an architectural canyon, crisp silhouette highlights, timeless monochrome film texture.',
    filmTitle: 'SILENT RAIN',
    slateTag: 'NOIR SLATE · CRANE UP · 24FPS',
  },
];

export const CINEMATIC_GRADE_OPTIONS: {
  id: CinematicColorGrade;
  label: string;
  skyTop: string;
  skyMid: string;
  horizon: string;
  accent: string;
}[] = [
  {
    id: 'golden-anamorphic',
    label: 'Golden Hour 35mm',
    skyTop: '#0F172A',
    skyMid: '#7C2D12',
    horizon: '#F59E0B',
    accent: '#FDE68A',
  },
  {
    id: 'teal-orange',
    label: 'Teal & Amber Blockbuster',
    skyTop: '#042F2E',
    skyMid: '#0E7490',
    horizon: '#EA580C',
    accent: '#FB923C',
  },
  {
    id: 'crimson-dusk',
    label: 'Crimson Twilight',
    skyTop: '#1E1B4B',
    skyMid: '#881337',
    horizon: '#E11D48',
    accent: '#FDA4AF',
  },
  {
    id: 'monsoon-emerald',
    label: 'Monsoon Emerald',
    skyTop: '#022C22',
    skyMid: '#065F46',
    horizon: '#34D399',
    accent: '#A7F3D0',
  },
  {
    id: 'noir-silver',
    label: 'Noir Silver Halide',
    skyTop: '#09090B',
    skyMid: '#27272A',
    horizon: '#71717A',
    accent: '#F4F4F5',
  },
];

export const CINEMATIC_CAMERA_OPTIONS: { id: CinematicCameraMove; label: string }[] = [
  { id: 'dolly-push', label: 'Motorized Dolly Push-In' },
  { id: 'drone-pullback', label: 'Aerial Drone Pullback' },
  { id: 'crane-rise', label: 'Crane Jib Rise' },
  { id: 'tracking-pan', label: 'Anamorphic Tracking Pan' },
  { id: 'steadicam-orbit', label: 'Steadicam Arc Orbit' },
];

export const CINEMATIC_MODEL_OPTIONS: {
  id: CinematicModelId;
  label: string;
  desc: string;
}[] = [
  {
    id: 'fal-ai/kling-video/v1.6/pro/text-to-video',
    label: 'Kling 1.6 Pro (5s Cinema)',
    desc: 'High-fidelity 5s realistic lighting, physics & camera motion',
  },
  {
    id: 'fal-ai/luma-dream-machine/ray-2',
    label: 'Luma Ray 2 (Photoreal 5s)',
    desc: 'Natural volumetric atmosphere & smooth lens movement',
  },
  {
    id: 'fal-ai/minimax/video-01',
    label: 'MiniMax Hailuo Film-01',
    desc: 'Rich theatrical framing & dramatic character depth',
  },
  {
    id: 'fal-ai/wan/v2.1/1.3b/text-to-video',
    label: 'Wan 2.1 Cinema Fast (5s)',
    desc: 'Rapid stylized & realistic 5-second shot generation',
  },
];

export async function fetchCinematicStatusApi(): Promise<{
  falConfigured: boolean;
  geminiConfigured: boolean;
}> {
  const resp = await fetchWithTimeout('/api/cinematic/status', {}, 8000);
  if (!resp.ok) return { falConfigured: false, geminiConfigured: false };
  return (await resp.json()) as { falConfigured: boolean; geminiConfigured: boolean };
}

export interface CinematicDirectResult {
  cinematicPrompt: string;
  filmTitle: string;
  slateTag: string;
  cameraMove: CinematicCameraMove;
  colorGrade: CinematicColorGrade;
}

export async function directCinematicShotApi(
  payload: {
    prompt: string;
    language: CinematicLanguage;
    colorGrade: CinematicColorGrade;
  },
  signal?: AbortSignal
): Promise<CinematicDirectResult> {
  const resp = await fetchWithTimeout(
    '/api/cinematic/direct-shot',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as Partial<CinematicDirectResult> & {
    error?: string;
  };
  if (!resp.ok || !data.cinematicPrompt) {
    throw new Error(data.error || `Shot direction failed (HTTP ${resp.status}).`);
  }

  return {
    cinematicPrompt: data.cinematicPrompt,
    filmTitle: data.filmTitle || payload.prompt.slice(0, 40),
    slateTag: data.slateTag || 'CINEMA STUDIO · 35MM · 24FPS',
    cameraMove: data.cameraMove || 'dolly-push',
    colorGrade: data.colorGrade || payload.colorGrade,
  };
}

export interface CinematicSubmitResult {
  mode: 'fal' | 'browser-preview';
  modelId: CinematicModelId;
  requestId?: string;
  message?: string;
}

export async function submitCinematicJobApi(
  payload: {
    prompt: string;
    modelId: CinematicModelId;
    aspectRatio: CinematicAspectRatio;
  },
  signal?: AbortSignal
): Promise<CinematicSubmitResult> {
  const resp = await fetchWithTimeout(
    '/api/cinematic/submit',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    mode?: 'fal' | 'browser-preview';
    modelId?: CinematicModelId;
    requestId?: string;
    message?: string;
    error?: string;
  };

  if (!resp.ok) {
    throw new Error(data.error || `Cinematic submission failed (HTTP ${resp.status}).`);
  }

  return {
    mode: data.mode || 'browser-preview',
    modelId: data.modelId || payload.modelId,
    requestId: data.requestId,
    message: data.message,
  };
}

export async function pollCinematicJobApi(
  modelId: CinematicModelId,
  requestId: string,
  signal?: AbortSignal
): Promise<{
  status: string;
  queuePosition?: number;
  videoUrl?: string;
  fileSizeBytes?: number;
}> {
  const resp = await fetchWithTimeout(
    '/api/cinematic/poll',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelId, requestId }),
      signal,
    },
    25000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    status?: string;
    queuePosition?: number;
    videoUrl?: string;
    fileSizeBytes?: number;
    error?: string;
  };

  if (!resp.ok) {
    throw new Error(data.error || `Cinematic polling failed (HTTP ${resp.status}).`);
  }

  return {
    status: data.status || 'IN_PROGRESS',
    queuePosition: data.queuePosition,
    videoUrl: data.videoUrl,
    fileSizeBytes: data.fileSizeBytes,
  };
}
