import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type AnimationMode = 'text' | 'image';
export type AnimationLanguage = 'mr' | 'hi' | 'en';
export type AnimationArtStyle =
  | '3d-cartoon'
  | 'anime'
  | 'watercolor'
  | 'cyber-neon'
  | 'cinematic'
  | 'pixel-retro';
export type AnimationCameraMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'orbit-drift';
export type AnimationParticleEffect =
  | 'fireflies'
  | 'sakura-drift'
  | 'neon-rain'
  | 'golden-bokeh'
  | 'speed-lines'
  | 'starfield';
export type AnimationAspectRatio = '9:16' | '16:9' | '1:1';
export type AnimationModelId =
  | 'fal-ai/wan/v2.1/1.3b/text-to-video'
  | 'fal-ai/kling-video/v1.6/standard/text-to-video'
  | 'fal-ai/kling-video/v1.6/standard/image-to-video'
  | 'fal-ai/wan/v2.1/1.3b/image-to-video'
  | 'fal-ai/minimax/video-01-live/image-to-video';

export interface AnimationSourceImage {
  name: string;
  objectUrl: string;
  dataUrl: string;
  width: number;
  height: number;
}

export interface AnimationStarterPreset {
  id: string;
  label: string;
  mode: AnimationMode;
  language: AnimationLanguage;
  artStyle: AnimationArtStyle;
  cameraMotion: AnimationCameraMotion;
  particleEffect: AnimationParticleEffect;
  prompt: string;
  overlayTitle: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export const ANIMATION_STARTERS: AnimationStarterPreset[] = [
  {
    id: 'mr-diwali-lanterns',
    label: 'मराठी सण (3D Lanterns & Stars)',
    mode: 'text',
    language: 'mr',
    artStyle: '3d-cartoon',
    cameraMotion: 'zoom-in',
    particleEffect: 'golden-bokeh',
    prompt:
      'Stylized 3D Pixar-inspired glowing Diwali sky lanterns floating gently above a peaceful Indian heritage courtyard at twilight, warm golden bokeh, smooth upward camera pan.',
    overlayTitle: 'सणांचा लखलखाट ✨',
    primaryHex: '#1E1B4B',
    secondaryHex: '#9A3412',
    accentHex: '#FBBF24',
  },
  {
    id: 'hi-anime-rain',
    label: 'हिंदी अ‍ॅनिमे (Cyber Rain)',
    mode: 'text',
    language: 'hi',
    artStyle: 'anime',
    cameraMotion: 'orbit-drift',
    particleEffect: 'neon-rain',
    prompt:
      'Vibrant anime night skyline inspired by Mumbai monsoon rain, glowing neon signboards reflecting on wet streets, dreamy parallax camera drift.',
    overlayTitle: 'सपनों की रात 🌧️',
    primaryHex: '#090D24',
    secondaryHex: '#4C1D95',
    accentHex: '#38BDF8',
  },
  {
    id: 'en-nature-fireflies',
    label: 'Enchanted Forest (Fireflies)',
    mode: 'text',
    language: 'en',
    artStyle: 'watercolor',
    cameraMotion: 'pan-right',
    particleEffect: 'fireflies',
    prompt:
      'Lush watercolor fantasy forest bathed in moonlight with glowing fireflies drifting between ancient trees, gentle breeze and smooth cinematic camera pan.',
    overlayTitle: 'Moonlit Forest',
    primaryHex: '#064E3B',
    secondaryHex: '#0F172A',
    accentHex: '#A7F3D0',
  },
  {
    id: 'en-product-orbit',
    label: '3D Studio Orbit (Creator Loop)',
    mode: 'text',
    language: 'en',
    artStyle: 'cyber-neon',
    cameraMotion: 'zoom-out',
    particleEffect: 'starfield',
    prompt:
      'Futuristic 3D holographic rings rotating smoothly in deep cosmic studio lighting with glowing energy trails and crisp motion depth.',
    overlayTitle: 'Studio Motion Loop',
    primaryHex: '#0F172A',
    secondaryHex: '#1D4ED8',
    accentHex: '#F472B6',
  },
];

export const ANIMATION_STYLE_OPTIONS: {
  id: AnimationArtStyle;
  label: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  defaultEffect: AnimationParticleEffect;
}[] = [
  {
    id: '3d-cartoon',
    label: '3D Pixar Studio',
    primaryHex: '#1E1B4B',
    secondaryHex: '#6D28D9',
    accentHex: '#FBBF24',
    defaultEffect: 'golden-bokeh',
  },
  {
    id: 'anime',
    label: 'Anime Cel',
    primaryHex: '#0F172A',
    secondaryHex: '#BE185D',
    accentHex: '#F472B6',
    defaultEffect: 'sakura-drift',
  },
  {
    id: 'cyber-neon',
    label: 'Cyber Neon',
    primaryHex: '#090D24',
    secondaryHex: '#0E7490',
    accentHex: '#22D3EE',
    defaultEffect: 'neon-rain',
  },
  {
    id: 'watercolor',
    label: 'Watercolor Dream',
    primaryHex: '#064E3B',
    secondaryHex: '#1E3A8A',
    accentHex: '#6EE7B7',
    defaultEffect: 'fireflies',
  },
  {
    id: 'cinematic',
    label: 'Epic Motion',
    primaryHex: '#18181B',
    secondaryHex: '#7C2D12',
    accentHex: '#FB923C',
    defaultEffect: 'speed-lines',
  },
  {
    id: 'pixel-retro',
    label: 'Cosmic Synth',
    primaryHex: '#1A103D',
    secondaryHex: '#4338CA',
    accentHex: '#A855F7',
    defaultEffect: 'starfield',
  },
];

export const ANIMATION_MODEL_OPTIONS: {
  id: AnimationModelId;
  mode: AnimationMode;
  label: string;
  desc: string;
}[] = [
  {
    id: 'fal-ai/wan/v2.1/1.3b/text-to-video',
    mode: 'text',
    label: 'Wan 2.1 Text-to-Animation',
    desc: 'Fast stylized animated clips directly from text prompts',
  },
  {
    id: 'fal-ai/kling-video/v1.6/standard/text-to-video',
    mode: 'text',
    label: 'Kling 1.6 Animation (5s)',
    desc: 'Smooth 5-second motion choreography & rich lighting',
  },
  {
    id: 'fal-ai/kling-video/v1.6/standard/image-to-video',
    mode: 'image',
    label: 'Kling 1.6 Image-to-Video',
    desc: 'Breathe natural 5-second motion into any illustration or portrait',
  },
  {
    id: 'fal-ai/wan/v2.1/1.3b/image-to-video',
    mode: 'image',
    label: 'Wan 2.1 Image-to-Animation',
    desc: 'Fluid camera movement & character animation from keyframe image',
  },
  {
    id: 'fal-ai/minimax/video-01-live/image-to-video',
    mode: 'image',
    label: 'MiniMax Hailuo Live2D',
    desc: 'Expressive anime & stylized illustration character animation',
  },
];

export const CAMERA_MOTION_OPTIONS: { id: AnimationCameraMotion; label: string }[] = [
  { id: 'zoom-in', label: 'Push-In Zoom' },
  { id: 'zoom-out', label: 'Reveal Pull-Out' },
  { id: 'pan-left', label: 'Glide Pan Left' },
  { id: 'pan-right', label: 'Glide Pan Right' },
  { id: 'orbit-drift', label: 'Floating Orbit' },
];

export const PARTICLE_EFFECT_OPTIONS: { id: AnimationParticleEffect; label: string }[] = [
  { id: 'golden-bokeh', label: 'Golden Lantern Bokeh' },
  { id: 'sakura-drift', label: 'Petals & Sakura Drift' },
  { id: 'fireflies', label: 'Moonlit Fireflies' },
  { id: 'neon-rain', label: 'Cyber Neon Rain' },
  { id: 'speed-lines', label: 'Anime Kinetic Beams' },
  { id: 'starfield', label: 'Cosmic Starfield' },
];

export async function processAnimationImageUpload(file: File): Promise<AnimationSourceImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid JPG, PNG, or WebP image file.');
  }
  if (file.size > 11 * 1024 * 1024) {
    throw new Error('Image must be under 11 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to read image "${file.name}".`));
      el.src = objectUrl;
    });

    const maxEdge = 1280;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(2, Math.round((img.naturalWidth || 720) * scale));
    const h = Math.max(2, Math.round((img.naturalHeight || 720) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to normalize starting image.');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    );
    URL.revokeObjectURL(objectUrl);
    const cleanUrl = blob ? URL.createObjectURL(blob) : dataUrl;

    return {
      name: file.name,
      objectUrl: cleanUrl,
      dataUrl,
      width: w,
      height: h,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function fetchAnimationStatusApi(): Promise<{
  falConfigured: boolean;
  geminiConfigured: boolean;
}> {
  const resp = await fetchWithTimeout('/api/animation/status', {}, 8000);
  if (!resp.ok) return { falConfigured: false, geminiConfigured: false };
  return (await resp.json()) as { falConfigured: boolean; geminiConfigured: boolean };
}

export interface AnimationEnhanceResult {
  enhancedPrompt: string;
  overlayTitle: string;
  cameraMotion: AnimationCameraMotion;
  particleEffect: AnimationParticleEffect;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export async function enhanceAnimationPromptApi(
  payload: {
    prompt: string;
    language: AnimationLanguage;
    artStyle: AnimationArtStyle;
    mode: AnimationMode;
  },
  signal?: AbortSignal
): Promise<AnimationEnhanceResult> {
  const resp = await fetchWithTimeout(
    '/api/animation/enhance-prompt',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as Partial<AnimationEnhanceResult> & {
    error?: string;
  };
  if (!resp.ok || !data.enhancedPrompt) {
    throw new Error(data.error || `Prompt enhancement failed (HTTP ${resp.status}).`);
  }

  return {
    enhancedPrompt: data.enhancedPrompt,
    overlayTitle: data.overlayTitle || payload.prompt.slice(0, 40),
    cameraMotion: data.cameraMotion || 'zoom-in',
    particleEffect: data.particleEffect || 'golden-bokeh',
    primaryHex: data.primaryHex || '#1E1B4B',
    secondaryHex: data.secondaryHex || '#6D28D9',
    accentHex: data.accentHex || '#FBBF24',
  };
}

export interface AnimationSubmitResult {
  mode: 'fal' | 'browser-preview';
  modelId: AnimationModelId;
  requestId?: string;
  message?: string;
}

export async function submitAnimationJobApi(
  payload: {
    mode: AnimationMode;
    prompt: string;
    imageDataUrl?: string;
    imageUrl?: string;
    modelId: AnimationModelId;
    aspectRatio: AnimationAspectRatio;
  },
  signal?: AbortSignal
): Promise<AnimationSubmitResult> {
  const resp = await fetchWithTimeout(
    '/api/animation/submit',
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
    modelId?: AnimationModelId;
    requestId?: string;
    message?: string;
    error?: string;
  };

  if (!resp.ok) {
    throw new Error(data.error || `Animation submission failed (HTTP ${resp.status}).`);
  }

  return {
    mode: data.mode || 'browser-preview',
    modelId: data.modelId || payload.modelId,
    requestId: data.requestId,
    message: data.message,
  };
}

export async function pollAnimationJobApi(
  modelId: AnimationModelId,
  requestId: string,
  signal?: AbortSignal
): Promise<{
  status: string;
  queuePosition?: number;
  videoUrl?: string;
  fileSizeBytes?: number;
}> {
  const resp = await fetchWithTimeout(
    '/api/animation/poll',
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
    throw new Error(data.error || `Animation polling failed (HTTP ${resp.status}).`);
  }

  return {
    status: data.status || 'IN_PROGRESS',
    queuePosition: data.queuePosition,
    videoUrl: data.videoUrl,
    fileSizeBytes: data.fileSizeBytes,
  };
}
