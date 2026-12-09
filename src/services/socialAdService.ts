import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type SocialAdLanguage = 'mr' | 'hi' | 'en';
export type SocialAdTone = 'urgent' | 'luxury' | 'friendly' | 'festive';
export type SocialAdAspectRatio = '9:16' | '4:5' | '1:1' | '16:9';
export type AdThemeId =
  | 'festive-saffron'
  | 'royal-violet'
  | 'obsidian-gold'
  | 'fresh-emerald'
  | 'coral-pop';
export type AdVoiceName = 'Puck' | 'Kore' | 'Charon' | 'Zephyr' | 'Fenrir';
export type AdMotionType = 'zoom-in' | 'float-product' | 'slide-showcase' | 'cta-spotlight';
export type AdMusicMood = 'upbeat' | 'inspiring' | 'calm' | 'dramatic';

export interface AdProductPhoto {
  id: string;
  name: string;
  objectUrl: string;
  visionBase64: string;
  visionMimeType: 'image/jpeg';
}

export interface AdReelSceneItem {
  sceneNumber: number;
  badgeText: string;
  headlineText: string;
  subtext: string;
  voiceoverLine: string;
  motionType: AdMotionType;
  durationSec: number;
  audioBase64?: string;
  audioMimeType?: 'audio/wav';
}

export interface SocialAdCampaignPlan {
  headline: string;
  subheadline: string;
  offerBadge: string;
  ctaLabel: string;
  socialCaption: string;
  hashtags: string[];
  musicMood: AdMusicMood;
  reelScenes: AdReelSceneItem[];
}

export const AD_TONE_OPTIONS: { id: SocialAdTone; label: string }[] = [
  { id: 'urgent', label: 'Flash Sale / Urgent' },
  { id: 'festive', label: 'Festive Dhamaka Offer' },
  { id: 'luxury', label: 'Luxury / Boutique' },
  { id: 'friendly', label: 'Friendly / Local Trust' },
];

export const AD_THEME_OPTIONS: { id: AdThemeId; label: string; swatch: string }[] = [
  { id: 'royal-violet', label: 'Royal Blue & Violet', swatch: '#4F46E5' },
  { id: 'festive-saffron', label: 'Festive Marigold & Maroon', swatch: '#EA580C' },
  { id: 'obsidian-gold', label: 'Luxury Dark & Gold', swatch: '#D97706' },
  { id: 'fresh-emerald', label: 'Organic Fresh Emerald', swatch: '#059669' },
  { id: 'coral-pop', label: 'Modern Rose & Coral', swatch: '#E11D48' },
];

export const AD_VOICE_OPTIONS: { id: AdVoiceName; label: string }[] = [
  { id: 'Puck', label: 'Puck · Energetic Ad Host' },
  { id: 'Kore', label: 'Kore · Warm Brand Voice' },
  { id: 'Fenrir', label: 'Fenrir · Bold Promo Announcer' },
  { id: 'Zephyr', label: 'Zephyr · Friendly Lifestyle' },
  { id: 'Charon', label: 'Charon · Deep Luxury Tone' },
];

export interface SocialAdStarterPreset {
  id: string;
  label: string;
  language: SocialAdLanguage;
  tone: SocialAdTone;
  theme: AdThemeId;
  brandName: string;
  productName: string;
  offerText: string;
  priceOriginal: string;
  priceOffer: string;
  ctaText: string;
  contactInfo: string;
}

export const SOCIAL_AD_STARTERS: SocialAdStarterPreset[] = [
  {
    id: 'mr-boutique-saree',
    label: 'मराठी सिल्क साडी व बुटीक सेल',
    language: 'mr',
    tone: 'festive',
    theme: 'festive-saffron',
    brandName: 'सुवर्णा पैठणी & सिल्क हाऊस',
    productName: 'हँडलूम सेमिकथ पैठणी साडी कलेक्शन',
    offerText: 'लग्नसराई स्पेशल फ्लॅट ३०% सूट + फ्री होम डिलिव्हरी (फक्त ३ दिवस!)',
    priceOriginal: '₹4,999',
    priceOffer: '₹3,499',
    ctaText: 'WhatsApp वर ऑर्डर करा',
    contactInfo: 'Order: +91 98XXX XXXXX · पुणे & संपूर्ण महाराष्ट्र',
  },
  {
    id: 'hi-homemade-snacks',
    label: 'हिंदी होममेड फूड / क्लाउड किचन ऑफर',
    language: 'hi',
    tone: 'friendly',
    theme: 'fresh-emerald',
    brandName: 'माँ की रसोई स्पेशल',
    productName: 'शुद्ध देसी घी मिठाई व स्पेशल फरसाण कॉम्बो बॉक्स (1kg)',
    offerText: 'पहली ऑर्डर पर सीधा 25% ऑफ + ताज़ा होम डिलीवरी 45 मिनट में',
    priceOriginal: '₹799',
    priceOffer: '₹599',
    ctaText: 'अभी ऑर्डर बुक करें',
    contactInfo: 'WhatsApp Order: 98XXX XXXXX',
  },
  {
    id: 'en-d2c-watch',
    label: 'English D2C Gadget Flash Sale',
    language: 'en',
    tone: 'urgent',
    theme: 'obsidian-gold',
    brandName: 'PulseFit Studio',
    productName: 'AMOLED Smart Calling Watch (7-Day Battery + Waterproof)',
    offerText: 'Weekend Mega Drop: Save ₹2,000 + Free Magnetic Strap Inside',
    priceOriginal: '₹3,999',
    priceOffer: '₹1,999',
    ctaText: 'Grab Deal Now',
    contactInfo: 'COD Available · Free Pan-India Shipping',
  },
];

export async function processProductPhotoFile(file: File): Promise<AdProductPhoto> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to load image "${file.name}".`));
      el.src = rawUrl;
    });

    const maxEdge = 1024;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to process product photo.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const visionBase64 = dataUrl.split(',')[1] || '';

    const displayBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    );
    const objectUrl = displayBlob ? URL.createObjectURL(displayBlob) : dataUrl;

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      objectUrl,
      visionBase64,
      visionMimeType: 'image/jpeg',
    };
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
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

export async function generateSocialAdCampaignApi(params: {
  productName: string;
  offerText: string;
  brandName?: string;
  priceOriginal?: string;
  priceOffer?: string;
  ctaText?: string;
  contactInfo?: string;
  language: SocialAdLanguage;
  tone: SocialAdTone;
  platform: 'instagram-reel' | 'whatsapp-status' | 'instagram-post' | 'youtube-short';
  productImageBase64?: string;
  productImageMimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
}): Promise<SocialAdCampaignPlan> {
  return postJson<SocialAdCampaignPlan>('/api/social-ad/generate-campaign', params);
}

export async function generateSocialAdVoiceoverApi(params: {
  scenes: Array<{ sceneNumber: number; text: string }>;
  voiceName: AdVoiceName;
  language: SocialAdLanguage;
  tone: SocialAdTone;
}): Promise<{
  clips: Array<{
    sceneNumber: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  return postJson('/api/social-ad/generate-voiceover', params);
}
