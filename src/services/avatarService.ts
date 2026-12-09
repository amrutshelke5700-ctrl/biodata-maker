import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type AvatarLanguage = 'mr' | 'hi' | 'en';
export type AvatarStyleId =
  | '3d-studio'
  | 'anime'
  | 'cyberpunk'
  | 'royal-ethnic'
  | 'pop-art'
  | 'oil-paint'
  | 'ink-noir'
  | 'minimal-vector';

export type AvatarHairStyle =
  | 'short-fade'
  | 'side-part'
  | 'curly-volume'
  | 'long-waves'
  | 'bun-classic'
  | 'bob-sleek'
  | 'spiky-modern'
  | 'turban-royal';

export type AvatarFacialHair = 'none' | 'light-stubble' | 'trimmed-beard' | 'mustache-classic';
export type AvatarEyewear = 'none' | 'round-gold' | 'classic-black' | 'neon-visor' | 'aviator';
export type AvatarExpression = 'confident-smile' | 'warm-grin' | 'calm-focus' | 'bold-wink';
export type AvatarOutfitStyle =
  | 'blazer-pro'
  | 'kurta-festive'
  | 'hoodie-street'
  | 'cyber-jacket'
  | 'saree-drape'
  | 'tshirt-clean';
export type AvatarBgType =
  | 'radial-glow'
  | 'duotone-split'
  | 'halftone-pop'
  | 'nebula-mesh'
  | 'studio-clean';
export type AvatarAccessory = 'none' | 'headphones' | 'earrings-gold' | 'bindi-tilak' | 'collar-pin';
export type AvatarFrameShape = 'square' | 'squircle' | 'circle' | 'portrait' | 'wallpaper';
export type AvatarRenderMode = 'illustrated' | 'selfie-fx';

export interface AvatarVariant {
  id: string;
  variantTitle: string;
  tagline: string;
  styleId: AvatarStyleId;
  skinToneHex: string;
  hairStyle: AvatarHairStyle;
  hairColorHex: string;
  facialHair: AvatarFacialHair;
  eyewear: AvatarEyewear;
  expression: AvatarExpression;
  outfitStyle: AvatarOutfitStyle;
  outfitColorHex: string;
  accentColorHex: string;
  bgType: AvatarBgType;
  bgStartHex: string;
  bgEndHex: string;
  accessory: AvatarAccessory;
}

export interface AvatarSelfiePhoto {
  name: string;
  objectUrl: string;
  visionBase64: string;
  visionMimeType: 'image/jpeg';
}

export interface AvatarGenerateResponse {
  subjectSummary: string;
  variants: AvatarVariant[];
}

export const AVATAR_STYLE_OPTIONS: {
  id: AvatarStyleId;
  label: string;
  hint: string;
  swatch: string;
}[] = [
  { id: '3d-studio', label: '3D Studio', hint: 'Soft sculpted rim lighting', swatch: '#4F46E5' },
  { id: 'anime', label: 'Anime Cel', hint: 'Crisp ink & vibrant tones', swatch: '#EC4899' },
  { id: 'cyberpunk', label: 'Cyber Neon', hint: 'Futuristic cyan & magenta', swatch: '#06B6D4' },
  { id: 'royal-ethnic', label: 'Royal Festive', hint: 'Saffron gold & heritage trim', swatch: '#EA580C' },
  { id: 'pop-art', label: 'Pop Art', hint: 'Comic halftone punch', swatch: '#E11D48' },
  { id: 'oil-paint', label: 'Oil Portrait', hint: 'Warm textured brush finish', swatch: '#D97706' },
  { id: 'ink-noir', label: 'Ink Noir', hint: 'Dramatic monochrome contrast', swatch: '#1E293B' },
  { id: 'minimal-vector', label: 'Minimal Flat', hint: 'Clean modern LinkedIn PFP', swatch: '#0EA5E9' },
];

export const AVATAR_FRAME_OPTIONS: { id: AvatarFrameShape; label: string }[] = [
  { id: 'squircle', label: '1:1 Squircle' },
  { id: 'circle', label: 'Circle PFP' },
  { id: 'square', label: '1:1 Square' },
  { id: 'portrait', label: '3:4 Card' },
  { id: 'wallpaper', label: '9:16 Story' },
];

export interface AvatarStarterPreset {
  id: string;
  label: string;
  language: AvatarLanguage;
  styleId: AvatarStyleId;
  genderPresentation: 'auto' | 'male' | 'female' | 'neutral';
  prompt: string;
  nameplate: string;
}

export const AVATAR_STARTER_PRESETS: AvatarStarterPreset[] = [
  {
    id: 'mr-royal-founder',
    label: 'मराठी शाही फेटा व कुर्ता लूक',
    language: 'mr',
    styleId: 'royal-ethnic',
    genderPresentation: 'male',
    prompt:
      'आत्मविश्वासपूर्ण मराठी तरुण उद्योजक, केशरी शाही फेटा व पारंपारिक कुर्ता, सोनेरी चष्मा, सणासुदीचा उबदार प्रकाश आणि स्मितहास्य',
    nameplate: 'मराठी क्रिएटर',
  },
  {
    id: 'hi-tech-girl',
    label: 'हिंदी सायबर गेमिंग व कोडर अवतार',
    language: 'hi',
    styleId: 'cyberpunk',
    genderPresentation: 'female',
    prompt:
      'आत्मविश्वासी भारतीय महिला टेक क्रिएटर, स्टाइलिश बॉब हेयर, गेमिंग हेडफोन्स, नियॉन सियान जैकेट और फ्यूचरिस्टिक लाइटिंग',
    nameplate: 'TECH CREATOR',
  },
  {
    id: 'en-pro-founder',
    label: 'English Clean Executive LinkedIn PFP',
    language: 'en',
    styleId: '3d-studio',
    genderPresentation: 'auto',
    prompt:
      'Warm, approachable modern startup founder in navy tailored blazer, subtle golden studio rim lighting, clean smile, confident eyes',
    nameplate: '',
  },
];

export const DEFAULT_AVATAR_VARIANTS: AvatarVariant[] = [
  {
    id: 'default-v1',
    variantTitle: 'Studio Founder',
    tagline: 'Clean sculpted executive look',
    styleId: '3d-studio',
    skinToneHex: '#D89B73',
    hairStyle: 'side-part',
    hairColorHex: '#1E2433',
    facialHair: 'light-stubble',
    eyewear: 'round-gold',
    expression: 'confident-smile',
    outfitStyle: 'blazer-pro',
    outfitColorHex: '#1E3A8A',
    accentColorHex: '#F59E0B',
    bgType: 'radial-glow',
    bgStartHex: '#0F172A',
    bgEndHex: '#312E81',
    accessory: 'collar-pin',
  },
  {
    id: 'default-v2',
    variantTitle: 'Royal Heritage',
    tagline: 'Marigold festive portrait vibe',
    styleId: 'royal-ethnic',
    skinToneHex: '#D29269',
    hairStyle: 'turban-royal',
    hairColorHex: '#1F2937',
    facialHair: 'mustache-classic',
    eyewear: 'none',
    expression: 'warm-grin',
    outfitStyle: 'kurta-festive',
    outfitColorHex: '#9A3412',
    accentColorHex: '#FACC15',
    bgType: 'nebula-mesh',
    bgStartHex: '#450A0A',
    bgEndHex: '#B45309',
    accessory: 'bindi-tilak',
  },
  {
    id: 'default-v3',
    variantTitle: 'Cyber Streamer',
    tagline: 'Neon edge creator energy',
    styleId: 'cyberpunk',
    skinToneHex: '#DFAA84',
    hairStyle: 'spiky-modern',
    hairColorHex: '#111827',
    facialHair: 'none',
    eyewear: 'neon-visor',
    expression: 'bold-wink',
    outfitStyle: 'cyber-jacket',
    outfitColorHex: '#0F172A',
    accentColorHex: '#22D3EE',
    bgType: 'duotone-split',
    bgStartHex: '#083344',
    bgEndHex: '#701A75',
    accessory: 'headphones',
  },
  {
    id: 'default-v4',
    variantTitle: 'Anime Creator',
    tagline: 'Crisp comic studio highlights',
    styleId: 'anime',
    skinToneHex: '#E5B492',
    hairStyle: 'long-waves',
    hairColorHex: '#27272A',
    facialHair: 'none',
    eyewear: 'classic-black',
    expression: 'confident-smile',
    outfitStyle: 'hoodie-street',
    outfitColorHex: '#6D28D9',
    accentColorHex: '#F472B6',
    bgType: 'halftone-pop',
    bgStartHex: '#3B0764',
    bgEndHex: '#DB2777',
    accessory: 'earrings-gold',
  },
];

export async function processSelfiePhotoFile(file: File): Promise<AvatarSelfiePhoto> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to load photo "${file.name}".`));
      el.src = rawUrl;
    });

    const targetSize = 1024;
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 800;
    const side = Math.min(w, h);
    const sx = Math.max(0, (w - side) / 2);
    const sy = Math.max(0, (h - side) * 0.25); // bias slightly upper-center for faces

    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to initialize canvas for selfie.');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, targetSize, targetSize);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

    // Downscaled 512px version for fast Gemini vision payload
    const visionCanvas = document.createElement('canvas');
    visionCanvas.width = 512;
    visionCanvas.height = 512;
    const vCtx = visionCanvas.getContext('2d', { alpha: false });
    if (vCtx) {
      vCtx.drawImage(canvas, 0, 0, 512, 512);
    }
    const visionDataUrl = (vCtx ? visionCanvas : canvas).toDataURL('image/jpeg', 0.84);
    const visionBase64 = visionDataUrl.split(',')[1] || '';

    const displayBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.94)
    );
    const objectUrl = displayBlob ? URL.createObjectURL(displayBlob) : visionDataUrl;

    return {
      name: file.name,
      objectUrl,
      visionBase64,
      visionMimeType: 'image/jpeg',
    };
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

export async function generateAvatarPackApi(
  payload: {
    prompt: string;
    selfieBase64?: string;
    selfieMimeType?: string;
    stylePreset: AvatarStyleId;
    language: AvatarLanguage;
    genderPresentation: 'auto' | 'male' | 'female' | 'neutral';
  },
  signal?: AbortSignal
): Promise<AvatarGenerateResponse> {
  const response = await fetchWithTimeout(
    '/api/avatar/generate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await response.json().catch(() => ({}))) as {
    subjectSummary?: string;
    variants?: AvatarVariant[];
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || `Avatar generation failed (HTTP ${response.status}).`);
  }
  if (!Array.isArray(data.variants) || data.variants.length === 0) {
    throw new Error('No avatar variants were returned by the AI.');
  }

  return {
    subjectSummary: data.subjectSummary || 'Stylized avatars generated',
    variants: data.variants,
  };
}
