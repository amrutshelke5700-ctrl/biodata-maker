import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type TryOnPoseId =
  | 'studio-front'
  | 'editorial-walk'
  | 'casual-three-quarter'
  | 'ecommerce-clean';

export type TryOnCategory = 'auto' | 'tops' | 'bottoms' | 'one-pieces';

export type SampleGarmentId =
  | 'tailored-blazer'
  | 'silk-kurta-dress'
  | 'streetwear-hoodie'
  | 'denim-overshirt';

export interface TryOnPoseOption {
  id: TryOnPoseId;
  label: string;
  subtitle: string;
  backdropTop: string;
  backdropBottom: string;
  accentGlow: string;
  shoulderWidthRatio: number;
  garmentScale: number;
  garmentCenterY: number;
  shoulderTiltDeg: number;
}

export interface TryOnSampleGarment {
  id: SampleGarmentId;
  label: string;
  category: TryOnCategory;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface TryOnGeneratedShot {
  id: string;
  label: string;
  tag: string;
  imageUrl: string;
  source: 'fal-ai' | 'studio-preview';
}

export const TRYON_POSES: TryOnPoseOption[] = [
  {
    id: 'studio-front',
    label: 'Studio Front',
    subtitle: 'Symmetric e-commerce catalog lookbook',
    backdropTop: '#F1F5F9',
    backdropBottom: '#CBD5E1',
    accentGlow: 'rgba(99, 102, 241, 0.16)',
    shoulderWidthRatio: 0.44,
    garmentScale: 1.0,
    garmentCenterY: 0.44,
    shoulderTiltDeg: 0,
  },
  {
    id: 'editorial-walk',
    label: 'Editorial Walk',
    subtitle: 'Runway motion · Warm fashion backdrop',
    backdropTop: '#FAF5FF',
    backdropBottom: '#E9D5FF',
    accentGlow: 'rgba(217, 70, 239, 0.18)',
    shoulderWidthRatio: 0.43,
    garmentScale: 1.02,
    garmentCenterY: 0.43,
    shoulderTiltDeg: -3,
  },
  {
    id: 'casual-three-quarter',
    label: 'Casual 3/4 Pose',
    subtitle: 'Natural lifestyle turn · Soft daylight',
    backdropTop: '#FFFBEB',
    backdropBottom: '#FDE68A',
    accentGlow: 'rgba(245, 158, 11, 0.18)',
    shoulderWidthRatio: 0.41,
    garmentScale: 0.98,
    garmentCenterY: 0.445,
    shoulderTiltDeg: 4,
  },
  {
    id: 'ecommerce-clean',
    label: 'Clean Shopify White',
    subtitle: 'Pure store-ready catalog framing',
    backdropTop: '#FFFFFF',
    backdropBottom: '#F1F5F9',
    accentGlow: 'rgba(148, 163, 184, 0.14)',
    shoulderWidthRatio: 0.45,
    garmentScale: 1.03,
    garmentCenterY: 0.44,
    shoulderTiltDeg: 0,
  },
];

export const TRYON_CATEGORIES: { id: TryOnCategory; label: string }[] = [
  { id: 'tops', label: 'Tops / Blazers / Shirts' },
  { id: 'one-pieces', label: 'Dresses / Kurtas / One-Piece' },
  { id: 'bottoms', label: 'Trousers / Skirts / Bottoms' },
  { id: 'auto', label: 'Auto Detect Garment' },
];

export const SAMPLE_GARMENTS: TryOnSampleGarment[] = [
  {
    id: 'tailored-blazer',
    label: 'Navy Wool Blazer',
    category: 'tops',
    description: 'Tailored midnight navy wool blazer with crisp lapel and gold buttons',
    primaryColor: '#1E293B',
    secondaryColor: '#0F172A',
    accentColor: '#FBBF24',
  },
  {
    id: 'silk-kurta-dress',
    label: 'Coral Silk Tunic Dress',
    category: 'one-pieces',
    description: 'Festive coral crimson silk dress with gold zari neckline trim',
    primaryColor: '#E11D48',
    secondaryColor: '#9F1239',
    accentColor: '#FDE047',
  },
  {
    id: 'streetwear-hoodie',
    label: 'Emerald Street Hoodie',
    category: 'tops',
    description: 'Heavyweight emerald cotton hoodie with kangaroo pocket',
    primaryColor: '#047857',
    secondaryColor: '#064E3B',
    accentColor: '#ECFDF5',
  },
  {
    id: 'denim-overshirt',
    label: 'Indigo Denim Jacket',
    category: 'tops',
    description: 'Structured indigo selvedge denim overshirt with copper stitching',
    primaryColor: '#1D4ED8',
    secondaryColor: '#1E3A8A',
    accentColor: '#F59E0B',
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchVirtualTryOnStatusApi(): Promise<{
  falConfigured: boolean;
  geminiConfigured: boolean;
  model: string;
}> {
  const res = await fetchWithTimeout('/api/virtual-tryon/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function generateVirtualTryOnApi(payload: {
  garmentDataUrl: string;
  modelDataUrl: string;
  poseId: TryOnPoseId;
  category: TryOnCategory;
  garmentDescription?: string;
}): Promise<
  | {
      mode: 'browser-preview';
      poseId: TryOnPoseId;
      category: TryOnCategory;
      message: string;
    }
  | {
      mode: 'fal-queue';
      modelId: string;
      requestId: string;
      poseId: TryOnPoseId;
      category: TryOnCategory;
    }
> {
  const res = await fetchWithTimeout(
    '/api/virtual-tryon/generate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    45000
  );
  return parseJsonOrThrow(res);
}

export async function pollVirtualTryOnResultApi(payload: {
  modelId: string;
  requestId: string;
}): Promise<{
  status: string;
  queuePosition?: number;
  imageUrls?: string[];
}> {
  const res = await fetchWithTimeout(
    '/api/virtual-tryon/result',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    25000
  );
  return parseJsonOrThrow(res);
}
