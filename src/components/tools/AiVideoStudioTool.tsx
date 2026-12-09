import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clapperboard,
  Clock,
  Crown,
  Download,
  Film,
  Image as ImageIcon,
  ImagePlus,
  Instagram,
  Loader2,
  MessageCircle,
  Mic,
  Move3d,
  Play,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Type,
  Upload,
  UserSquare2,
  Video,
  X,
  Youtube,
  Zap,
} from 'lucide-react';
import {
  AI_VIDEO_MODELS,
  CREDIT_PACKS,
  GENERATION_LOADING_MESSAGE,
  buildCinematicEnglishPrompt,
  generateVideoViaApi,
} from '../../services/videoApiService';
import { TOOL_CATALOG } from '../../utils/routes';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { UiLang } from '../../utils/siteI18n';
import { ToolShell } from './ToolShell';

interface AiVideoStudioToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type StudioMode =
  | 'text-to-video'
  | 'image-to-video'
  | 'talking-avatar'
  | 'business-ad'
  | 'photo-to-promo';

type StudioLanguage = 'mr' | 'hi' | 'en';
type StudioModelId = 'h3-max-turbo' | 'minimax-h3-max' | 'kling-v2.5-pro';
type StylePreset = 'Cinematic' | 'Realistic' | '3D' | 'Spiritual' | 'Motivational';
type AdTemplate = 'Real Estate' | 'Shop Sale' | 'Food/Cafe' | 'Online Product';
type CameraMotionType = 'Smooth Zoom In' | 'Drone Aerial Pan' | '3D Product Orbit';
type StudioAspectRatio = '9:16' | '16:9' | '1:1';
type VideoDuration = '5s' | '10s';
type VoiceStyle =
  | 'Marathi Female'
  | 'Marathi Male'
  | 'Hindi Female'
  | 'Hindi Male'
  | 'Indian English';

interface UploadedImageItem {
  id: string;
  name: string;
  dataUrl: string;
}

interface RecentCreationItem {
  id: string;
  videoUrl: string;
  mode: StudioMode;
  modelLabel: string;
  aspectRatio: StudioAspectRatio;
  duration: VideoDuration;
  promptSummary: string;
  createdAt: string;
  creditsUsed: number;
  watermarked: boolean;
}

const STORAGE_KEY_CREDITS = 'sadhanbox_video_demo_credits_v1';
const STORAGE_KEY_PAID_TIER = 'sadhanbox_video_paid_tier_v1';
const STORAGE_KEY_RECENT = 'sadhanbox_recent_video_creations_v1';
const DEFAULT_DEMO_CREDITS = 15;
const RAZORPAY_KEY_ID = 'rzp_live_U5s3746D4uzybv';
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

const STUDIO_LANGUAGES: { code: StudioLanguage; label: string }[] = [
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'en', label: 'English' },
];

const STUDIO_MODES: {
  id: StudioMode;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'text-to-video', label: 'Text to Video', shortLabel: 'Text', icon: Type },
  { id: 'image-to-video', label: 'Image to Video', shortLabel: 'Image', icon: ImageIcon },
  { id: 'talking-avatar', label: 'Talking Avatar', shortLabel: 'Avatar', icon: UserSquare2 },
  { id: 'business-ad', label: 'Business Ad', shortLabel: 'Biz Ad', icon: Store },
  { id: 'photo-to-promo', label: 'Photo to Promo', shortLabel: 'Promo', icon: Film },
];

const STYLE_PRESETS: StylePreset[] = [
  'Cinematic',
  'Realistic',
  '3D',
  'Spiritual',
  'Motivational',
];

const AD_TEMPLATES: { id: AdTemplate; hint: string }[] = [
  { id: 'Real Estate', hint: 'Flat, Villa & Plot' },
  { id: 'Shop Sale', hint: 'Festive Retail Offer' },
  { id: 'Food/Cafe', hint: 'Menu & Restaurant' },
  { id: 'Online Product', hint: 'D2C & E-Commerce' },
];

const VOICE_STYLES: VoiceStyle[] = [
  'Marathi Female',
  'Marathi Male',
  'Hindi Female',
  'Hindi Male',
  'Indian English',
];

const CAMERA_MOTIONS: { value: CameraMotionType; label: string; desc: string }[] = [
  { value: 'Smooth Zoom In', label: 'Smooth Zoom In', desc: 'Focal push-in' },
  { value: 'Drone Aerial Pan', label: 'Drone Aerial Pan', desc: 'Sweeping glide' },
  { value: '3D Product Orbit', label: '3D Product Orbit', desc: 'Hero parallax' },
];

const FORMAT_OPTIONS: { value: StudioAspectRatio; label: string; tag: string }[] = [
  { value: '9:16', label: '9:16 Reels / Shorts', tag: 'Vertical' },
  { value: '16:9', label: '16:9 YouTube', tag: 'Landscape' },
  { value: '1:1', label: '1:1 Post', tag: 'Square' },
];

const DURATION_OPTIONS: { value: VideoDuration; label: string }[] = [
  { value: '5s', label: '5s' },
  { value: '10s', label: '10s' },
];

const QUICK_PROMPTS: Record<StudioLanguage, string[]> = {
  mr: [
    'दिवाळी धमाका सेल! आमच्या कपड्यांच्या दुकानात सर्व साड्यांवर ३०% खास सूट.',
    'पुण्यातील सकाळच्या निसर्गरम्य टेकड्यांवर उगवणारा सूर्य आणि शांत मंदिर आरती.',
    'शेतकरी दादांचा मेहनतीचा प्रेरणादायी प्रवास, हिरवेगार शेत आणि सकाळची किरणे.',
  ],
  hi: [
    'दिवाली महा सेल! नए फेस्टिव कलेक्शन पर 40% की भारी छूट, आज ही पधारें।',
    'सुबह की सुनहरी धूप में प्राचीन भारतीय मंदिर और चमकते पीतल के दीये।',
    'युवा उद्यमी का प्रेरणादायक सफर, आधुनिक स्टूडियो और सफलता की कहानी।',
  ],
  en: [
    'Grand Indian festive boutique showroom with warm golden lights and silk sarees.',
    'Serene sunrise over misty Sahyadri mountain peaks with glowing temple lamps.',
    'Modern D2C skincare bottle rotating on marble pedestal with water droplets.',
  ],
};

async function fileToOptimizedDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  if (typeof document === 'undefined') return rawDataUrl;

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

async function audioFileToDataUrl(file: File): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected audio file.'));
    reader.readAsDataURL(file);
  });
}

async function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.Razorpay) return true;
  return await new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      window.setTimeout(() => resolve(Boolean(window.Razorpay)), 6000);
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function loadInitialCredits(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CREDITS);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed);
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_DEMO_CREDITS;
}

function loadInitialPaidTier(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_PAID_TIER) === 'true';
  } catch {
    return false;
  }
}

function loadRecentCreations(): RecentCreationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECENT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export const AiVideoStudioTool: React.FC<AiVideoStudioToolProps> = ({
  uiLang,
  isPro,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = TOOL_CATALOG.find((t) => t.route === '/ai-video-studio')!;

  const imageToVideoInputRef = useRef<HTMLInputElement | null>(null);
  const avatarPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const avatarAudioInputRef = useRef<HTMLInputElement | null>(null);
  const businessPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const promoPhotosInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Header & Wallet state
  const [studioLang, setStudioLang] = useState<StudioLanguage>(
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [selectedModelId, setSelectedModelId] = useState<StudioModelId>('h3-max-turbo');
  const [credits, setCredits] = useState<number>(loadInitialCredits);
  const [hasPaidCredits, setHasPaidCredits] = useState<boolean>(loadInitialPaidTier);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [checkoutLoadingPackId, setCheckoutLoadingPackId] = useState<string | null>(null);

  // Mode & Common Format Controls
  const [activeMode, setActiveMode] = useState<StudioMode>('text-to-video');
  const [aspectRatio, setAspectRatio] = useState<StudioAspectRatio>('9:16');
  const [duration, setDuration] = useState<VideoDuration>('5s');

  // Mode 1: Text to Video
  const [textPrompt, setTextPrompt] = useState<string>(
    'आमच्या नवीन कलेक्शनवर खास सणासुदीची ऑफर! ३०% सूट फक्त या आठवड्यासाठी.'
  );
  const [stylePreset, setStylePreset] = useState<StylePreset>('Cinematic');

  // Mode 2: Image to Video
  const [i2vImage, setI2vImage] = useState<UploadedImageItem | null>(null);
  const [i2vMotionPrompt, setI2vMotionPrompt] = useState<string>(
    'Smooth slow zoom in with golden sunlight sparkles and gentle fabric motion'
  );
  const [isI2vDragOver, setIsI2vDragOver] = useState(false);

  // Mode 3: Talking Avatar
  const [avatarPhoto, setAvatarPhoto] = useState<UploadedImageItem | null>(null);
  const [avatarInputType, setAvatarInputType] = useState<'script' | 'audio'>('script');
  const [avatarScript, setAvatarScript] = useState<string>(
    'नमस्कार! सधनबॉक्स एआय स्टुडिओमध्ये आपले स्वागत आहे. आजच तुमचा व्यावसायिक व्हिडिओ तयार करा!'
  );
  const [avatarAudioName, setAvatarAudioName] = useState<string>('');
  const [avatarAudioDataUrl, setAvatarAudioDataUrl] = useState<string | null>(null);
  const [voiceStyle, setVoiceStyle] = useState<VoiceStyle>('Marathi Female');

  // Mode 4: Business Ad Generator
  const [businessPhoto, setBusinessPhoto] = useState<UploadedImageItem | null>(null);
  const [adBrandName, setAdBrandName] = useState<string>('Shree Ganesh Collection');
  const [adOfferText, setAdOfferText] = useState<string>('Flat 40% Off · Starting ₹499 Only!');
  const [adTemplate, setAdTemplate] = useState<AdTemplate>('Shop Sale');

  // Mode 5: Photo to Promo
  const [promoImages, setPromoImages] = useState<UploadedImageItem[]>([]);
  const [cameraMotion, setCameraMotion] = useState<CameraMotionType>('Smooth Zoom In');
  const [promoOverlayText, setPromoOverlayText] = useState<string>(
    'Grand Festive Sale · Limited Time Offer!'
  );

  // Generation, Output & Gallery state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressLabel, setProgressLabel] = useState(GENERATION_LOADING_MESSAGE);
  const [pollAttempt, setPollAttempt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [showWatermarkToggle, setShowWatermarkToggle] = useState<boolean>(() => !loadInitialPaidTier());
  const [recentCreations, setRecentCreations] = useState<RecentCreationItem[]>(loadRecentCreations);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showTranslatedPreview, setShowTranslatedPreview] = useState(false);

  useToolSampleLoader('/ai-video-studio', () => {
    const lang: StudioLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    setActiveMode('text-to-video');
    setStudioLang(lang);
    setTextPrompt(QUICK_PROMPTS[lang][0]);
    setStylePreset('Cinematic');
    setAspectRatio('9:16');
    setDuration('5s');
    setErrorMsg('');
    setStatusNotice('Sample script & studio presets loaded. Click Generate Video above to render.');
  });

  const selectedModel = useMemo(
    () => AI_VIDEO_MODELS.find((m) => m.id === selectedModelId) || AI_VIDEO_MODELS[0],
    [selectedModelId]
  );

  const requiredCredits = selectedModel.credits;

  const translatedEnglishPrompt = useMemo(
    () =>
      buildCinematicEnglishPrompt({
        mode: activeMode,
        sourceLang: studioLang,
        rawPrompt: activeMode === 'photo-to-promo' ? promoOverlayText : textPrompt,
        stylePreset,
        motionPrompt: i2vMotionPrompt,
        dialogueScript: avatarScript,
        voiceStyle,
        brandName: adBrandName,
        offerText: adOfferText,
        adTemplate,
        cameraMotion,
        aspectRatio,
        duration,
      }),
    [
      activeMode,
      studioLang,
      textPrompt,
      promoOverlayText,
      stylePreset,
      i2vMotionPrompt,
      avatarScript,
      voiceStyle,
      adBrandName,
      adOfferText,
      adTemplate,
      cameraMotion,
      aspectRatio,
      duration,
    ]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CREDITS, String(credits));
    } catch {
      // Ignore storage errors
    }
  }, [credits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PAID_TIER, hasPaidCredits ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
  }, [hasPaidCredits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(recentCreations.slice(0, 8)));
    } catch {
      // Ignore storage errors
    }
  }, [recentCreations]);

  useEffect(() => {
    if (hasPaidCredits) {
      setShowWatermarkToggle(false);
    }
  }, [hasPaidCredits]);

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopUpModalOpen && !checkoutLoadingPackId) {
        setIsTopUpModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTopUpModalOpen, checkoutLoadingPackId]);

  const handleLanguagePillChange = (nextLang: StudioLanguage) => {
    setStudioLang(nextLang);
    if (nextLang === 'mr') setVoiceStyle('Marathi Female');
    if (nextLang === 'hi') setVoiceStyle('Hindi Female');
    if (nextLang === 'en') setVoiceStyle('Indian English');
  };

  const handleSingleImageUpload = async (
    file: File | undefined,
    setter: React.Dispatch<React.SetStateAction<UploadedImageItem | null>>
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid JPG, PNG, or WebP image.');
      return;
    }
    setErrorMsg('');
    try {
      const dataUrl = await fileToOptimizedDataUrl(file);
      setter({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        dataUrl,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process uploaded image.');
    }
  };

  const handleAvatarAudioUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setErrorMsg('Please select a valid MP3, WAV, or M4A audio file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Voice audio file must be under 8 MB.');
      return;
    }
    setErrorMsg('');
    try {
      const dataUrl = await audioFileToDataUrl(file);
      setAvatarAudioName(file.name);
      setAvatarAudioDataUrl(dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read audio file.');
    }
  };

  const handlePromoImagesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg('');

    const remainingSlots = 5 - promoImages.length;
    if (remainingSlots <= 0) {
      setErrorMsg('Maximum 5 photos allowed for Photo to Promo.');
      return;
    }

    const validFiles = Array.from(fileList)
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, remainingSlots);

    if (validFiles.length === 0) {
      setErrorMsg('Please select valid JPG, PNG, or WebP images.');
      return;
    }

    try {
      const converted = await Promise.all(
        validFiles.map(async (file) => ({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          dataUrl: await fileToOptimizedDataUrl(file),
        }))
      );
      setPromoImages((prev) => [...prev, ...converted]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process selected images.');
    }
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    setErrorMsg('');
    setStatusNotice('');

    if (activeMode === 'text-to-video' && !textPrompt.trim()) {
      setErrorMsg('Please enter a video prompt in मराठी, हिंदी, or English.');
      return;
    }
    if (activeMode === 'image-to-video' && !i2vImage) {
      setErrorMsg('Please upload a reference photo for Image to Video.');
      return;
    }
    if (activeMode === 'talking-avatar') {
      if (!avatarPhoto) {
        setErrorMsg('Please upload a character or person photo for Talking Avatar.');
        return;
      }
      if (avatarInputType === 'script' && !avatarScript.trim()) {
        setErrorMsg('Please enter a dialogue script for your Talking Avatar.');
        return;
      }
      if (avatarInputType === 'audio' && !avatarAudioDataUrl) {
        setErrorMsg('Please upload a voice audio clip for your Talking Avatar.');
        return;
      }
    }
    if (activeMode === 'business-ad' && !businessPhoto) {
      setErrorMsg('Please upload a product, shop, or property photo for Business Ad.');
      return;
    }
    if (activeMode === 'photo-to-promo' && promoImages.length === 0) {
      setErrorMsg('Please upload 1 to 5 photos for Photo to Promo.');
      return;
    }

    if (credits < requiredCredits) {
      setErrorMsg(
        `You need ${requiredCredits} credits for ${selectedModel.shortName} (current balance: ${credits}). Top up credits to continue.`
      );
      setIsTopUpModalOpen(true);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setGeneratedVideoUrl(null);
    setIsGenerating(true);
    setPollAttempt(0);
    setProgressPercent(12);
    setProgressLabel(GENERATION_LOADING_MESSAGE);

    const imageForBackend =
      activeMode === 'image-to-video'
        ? i2vImage?.dataUrl || null
        : activeMode === 'talking-avatar'
          ? avatarPhoto?.dataUrl || null
          : activeMode === 'business-ad'
            ? businessPhoto?.dataUrl || null
            : activeMode === 'photo-to-promo'
              ? promoImages[0]?.dataUrl || null
              : null;

    const rawSummary =
      activeMode === 'text-to-video'
        ? textPrompt.trim()
        : activeMode === 'image-to-video'
          ? i2vMotionPrompt.trim() || i2vImage?.name || 'Image animation'
          : activeMode === 'talking-avatar'
            ? avatarInputType === 'audio'
              ? `Avatar voice: ${avatarAudioName}`
              : avatarScript.trim()
            : activeMode === 'business-ad'
              ? `${adBrandName.trim()} — ${adOfferText.trim()}`
              : promoOverlayText.trim() || 'Photo to Promo';

    const effectiveWatermark = hasPaidCredits ? false : showWatermarkToggle;

    try {
      const result = await generateVideoViaApi(
        {
          mode: activeMode,
          model: selectedModel.id,
          prompt: translatedEnglishPrompt,
          originalPrompt: rawSummary,
          sourceLanguage: studioLang,
          imageUrl: imageForBackend,
          audioUrl:
            activeMode === 'talking-avatar' && avatarInputType === 'audio'
              ? avatarAudioDataUrl
              : null,
          aspectRatio,
          duration,
          qualityTier: selectedModel.qualityTier,
          voiceLang: voiceStyle,
          stylePreset: activeMode === 'business-ad' ? adTemplate : stylePreset,
          adTemplate: activeMode === 'business-ad' ? adTemplate : null,
          watermark: effectiveWatermark,
          requiredCredits,
          currentCredits: credits,
        },
        (progress: { percent: number; label: string; status: string; attempt: number }) => {
          setProgressPercent(progress.percent);
          setProgressLabel(progress.label);
          setPollAttempt(progress.attempt);
        },
        controller.signal
      );

      setCredits(result.remainingCredits);
      setGeneratedVideoUrl(result.videoUrl);

      const newCreation: RecentCreationItem = {
        id: `${Date.now()}`,
        videoUrl: result.videoUrl,
        mode: activeMode,
        modelLabel: selectedModel.shortName,
        aspectRatio,
        duration,
        promptSummary: rawSummary.slice(0, 90),
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        creditsUsed: result.creditsDeducted,
        watermarked: effectiveWatermark,
      };
      setRecentCreations((prev) => [newCreation, ...prev].slice(0, 8));
      setStatusNotice(
        `Video ready! ${result.creditsDeducted} credits used (${result.remainingCredits} remaining).`
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Video generation failed. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadVideo = async (overrideUrl?: string) => {
    const targetUrl = overrideUrl || generatedVideoUrl;
    if (!targetUrl || isDownloading) return;
    setIsDownloading(true);
    setErrorMsg('');

    const filename = `sadhanbox-ai-${activeMode}-${Date.now()}.mp4`;

    try {
      const response = await fetch(targetUrl);
      if (!response.ok) {
        throw new Error(`Download failed (HTTP ${response.status})`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      onToolDownload();
    } catch {
      const link = document.createElement('a');
      link.href = targetUrl;
      link.download = filename;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onToolDownload();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleNativeOrCopyShare = async (platform: 'Instagram Reels' | 'YouTube Shorts') => {
    if (!generatedVideoUrl) return;
    setErrorMsg('');
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Created with SadhanBox AI Video Studio`,
          text: `Check out this AI reel created on SadhanBox.in: ${generatedVideoUrl}`,
          url: generatedVideoUrl,
        });
        setStatusNotice(`Shared to ${platform} sheet.`);
        return;
      } catch {
        // User cancelled or share unsupported for payload; fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(generatedVideoUrl);
      setStatusNotice(
        `Video link copied! Download MP4 or paste into ${platform} upload.`
      );
    } catch {
      setStatusNotice(`Download the MP4 below and upload directly to ${platform}.`);
    }
  };

  const handleBuyPack = async (packId: string) => {
    const pack = CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack || checkoutLoadingPackId) return;

    setCheckoutLoadingPackId(pack.id);
    setErrorMsg('');

    const loaded = await loadRazorpayCheckoutScript();
    if (loaded && window.Razorpay) {
      try {
        const rzp = new window.Razorpay({
          key: RAZORPAY_KEY_ID,
          amount: pack.priceInr * 100,
          currency: 'INR',
          name: 'SadhanBox AI Video Studio',
          description: `${pack.name} — ${pack.credits} AI Video Credits`,
          notes: {
            pack_id: pack.id,
            credits: String(pack.credits),
          },
          handler: () => {
            setCredits((prev) => prev + pack.credits);
            setHasPaidCredits(true);
            setShowWatermarkToggle(false);
            setIsTopUpModalOpen(false);
            setCheckoutLoadingPackId(null);
            setStatusNotice(
              `${pack.name} activated! +${pack.credits} credits added & watermark removed.`
            );
          },
          modal: {
            ondismiss: () => {
              setCheckoutLoadingPackId(null);
            },
          },
          theme: {
            color: '#6366F1',
          },
        });
        rzp.open();
        return;
      } catch {
        // Fallback below if Razorpay fails to open
      }
    }

    setCheckoutLoadingPackId(null);
    setErrorMsg(
      'Razorpay UPI Checkout could not open right now. Please check your connection and try again.'
    );
  };

  const estimatedRemainingSeconds = Math.max(
    5,
    selectedModel.etaSeconds - elapsedSeconds
  );

  const previewFrameClass =
    aspectRatio === '16:9'
      ? 'aspect-video max-w-full'
      : aspectRatio === '1:1'
        ? 'aspect-square max-w-[330px]'
        : 'aspect-[9/16] max-w-[260px]';

  const whatsappShareHref = generatedVideoUrl
    ? `https://api.whatsapp.com/send?text=${encodeURIComponent(
        `Made with SadhanBox AI Video Studio: ${generatedVideoUrl}`
      )}`
    : '#';

  const facebookShareHref = generatedVideoUrl
    ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(generatedVideoUrl)}`
    : '#';

  const watermarkVisibleOnPlayer = !hasPaidCredits && showWatermarkToggle;

  return (
    <ToolShell
      route="/ai-video-studio"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      isPro={isPro}
      darkSurface
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-5">
        {/* 1. Top Header Bar */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          {/* Left: Brand Title + Language Selector Pill */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
                <Clapperboard className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight truncate">
                  SadhanBox AI Video Studio
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  {hasPaidCredits ? 'Paid Studio · Watermark-Free' : 'Free Trial · Auto English Prompting'}
                </p>
              </div>
            </div>

            {/* Language Selector Pill: मराठी | हिंदी | English */}
            <div
              role="group"
              aria-label="Prompt Language Selector"
              className="inline-flex items-center rounded-full bg-[#0B0F19] border border-slate-800 p-1 shrink-0"
            >
              {STUDIO_LANGUAGES.map((lang) => {
                const active = studioLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguagePillChange(lang.code)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Unified AI Model Selector + Live Credits Badge + Buy Credits */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="min-w-[220px] flex-1 sm:flex-initial">
              <label htmlFor="unified-ai-model-select" className="sr-only">
                Unified AI Model Selector
              </label>
              <select
                id="unified-ai-model-select"
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value as StudioModelId)}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2 text-xs sm:text-sm font-semibold text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {AI_VIDEO_MODELS.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0F19] border border-indigo-500/40 text-indigo-300 shrink-0">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-extrabold tabular-nums text-white">
                ⚡ {credits} Credits
              </span>
            </div>

            {!hasPaidCredits && credits < DEFAULT_DEMO_CREDITS && (
              <button
                type="button"
                onClick={() => {
                  setCredits(DEFAULT_DEMO_CREDITS);
                  setStatusNotice('Trial credits reset to 15 Credits.');
                }}
                aria-label="Reset trial credits"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-700 bg-[#0B0F19] hover:border-slate-600 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsTopUpModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>+ Buy Credits</span>
            </button>
          </div>
        </div>

        {/* Status / Error Banners */}
        {statusNotice && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-950/50 border border-emerald-800/70 text-xs sm:text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-xs sm:text-sm font-semibold text-rose-300"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="break-words">{errorMsg}</span>
          </div>
        )}

        {/* Unified Workspace Grid: Left Control Panel + Right Preview & Share Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 2. Left Control Panel */}
          <div className="lg:col-span-7 space-y-4">
            {/* 5 Studio Mode Icon Tabs */}
            <div
              role="tablist"
              aria-label="Studio Creation Modes"
              className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-[#111827] border border-slate-800"
            >
              {STUDIO_MODES.map((modeItem) => {
                const Icon = modeItem.icon;
                const active = activeMode === modeItem.id;
                return (
                  <button
                    key={modeItem.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveMode(modeItem.id);
                      setErrorMsg('');
                    }}
                    className={`flex items-center justify-center sm:flex-col gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{modeItem.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Mode Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
              {/* TAB 1: Text to Video */}
              {activeMode === 'text-to-video' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="studio-text-prompt"
                        className="text-xs sm:text-sm font-bold text-slate-200"
                      >
                        Video Prompt (मराठी / हिंदी / English)
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowTranslatedPreview((prev) => !prev)}
                        className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        {showTranslatedPreview
                          ? 'Hide English AI Prompt'
                          : 'View Auto-Translated English Prompt'}
                      </button>
                    </div>

                    <textarea
                      id="studio-text-prompt"
                      rows={4}
                      value={textPrompt}
                      onChange={(e) => setTextPrompt(e.target.value)}
                      placeholder={
                        studioLang === 'mr'
                          ? 'तुमचा व्हिडिओ विषय मराठीत लिहा — आपोआप सिनेमॅटिक इंग्लिश प्रॉम्प्टमध्ये रूपांतरित होईल...'
                          : studioLang === 'hi'
                            ? 'अपना वीडियो आइडिया हिंदी में लिखें — यह अपने आप सिनेमैटिक इंग्लिश प्रॉम्प्ट में बदल जाएगा...'
                            : 'Describe the scene, lighting, camera movement, and subject...'
                      }
                      className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />

                    {showTranslatedPreview && (
                      <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/30 px-3 py-2 text-xs text-indigo-200 leading-relaxed">
                        <span className="font-bold text-indigo-300">Auto-Enhanced English Prompt: </span>
                        {translatedEnglishPrompt}
                      </div>
                    )}

                    {/* Quick sample prompts in selected studio language */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] font-semibold text-slate-400">Ideas:</span>
                      {QUICK_PROMPTS[studioLang].map((sample, idx) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => setTextPrompt(sample)}
                          className="px-2.5 py-1 rounded-lg bg-[#0B0F19] hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer truncate max-w-[230px]"
                        >
                          Idea #{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style Presets */}
                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-bold text-slate-200">
                      Visual Style Preset
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {STYLE_PRESETS.map((preset) => {
                        const active = stylePreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setStylePreset(preset)}
                            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'border-indigo-500 bg-indigo-600/20 text-indigo-200'
                                : 'border-slate-800 bg-[#0B0F19] text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Image to Video */}
              {activeMode === 'image-to-video' && (
                <div className="space-y-4">
                  <input
                    ref={imageToVideoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      void handleSingleImageUpload(e.target.files?.[0], setI2vImage);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  <div className="space-y-2">
                    <span className="block text-xs sm:text-sm font-bold text-slate-200">
                      Upload Reference Photo (Drag &amp; Drop)
                    </span>
                    {i2vImage ? (
                      <div className="relative rounded-xl border border-slate-700 bg-[#0B0F19] p-3 flex items-center gap-3">
                        <img
                          src={i2vImage.dataUrl}
                          alt={i2vImage.name}
                          className="w-20 h-20 rounded-lg object-cover border border-slate-800 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">
                            {i2vImage.name}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Ready for cinematic camera animation
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => imageToVideoInputRef.current?.click()}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                            >
                              Replace Photo
                            </button>
                            <button
                              type="button"
                              onClick={() => setI2vImage(null)}
                              className="px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-[11px] font-semibold text-rose-300 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => imageToVideoInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsI2vDragOver(true);
                        }}
                        onDragLeave={() => setIsI2vDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsI2vDragOver(false);
                          void handleSingleImageUpload(e.dataTransfer.files?.[0], setI2vImage);
                        }}
                        className={`w-full rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                          isI2vDragOver
                            ? 'border-indigo-500 bg-indigo-950/30'
                            : 'border-slate-700 bg-[#0B0F19] hover:border-indigo-500/70'
                        }`}
                      >
                        <Upload
                          className="w-7 h-7 text-indigo-400 mx-auto mb-2"
                          aria-hidden="true"
                        />
                        <div className="text-xs sm:text-sm font-bold text-slate-200">
                          Drop an image here or click to browse
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          JPG, PNG, or WebP · Ideal for bringing portraits, shops &amp; scenery to life
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="i2v-motion-prompt"
                      className="block text-xs sm:text-sm font-bold text-slate-200"
                    >
                      Motion Prompt
                    </label>
                    <textarea
                      id="i2v-motion-prompt"
                      rows={3}
                      value={i2vMotionPrompt}
                      onChange={(e) => setI2vMotionPrompt(e.target.value)}
                      placeholder="Describe how the camera and subject should move (e.g., slow dolly zoom, clouds drifting, gentle smile)..."
                      className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: Talking Avatar */}
              {activeMode === 'talking-avatar' && (
                <div className="space-y-4">
                  <input
                    ref={avatarPhotoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      void handleSingleImageUpload(e.target.files?.[0], setAvatarPhoto);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                  <input
                    ref={avatarAudioInputRef}
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/x-m4a"
                    onChange={(e) => {
                      void handleAvatarAudioUpload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  {/* Character Photo Upload */}
                  <div className="space-y-2">
                    <span className="block text-xs sm:text-sm font-bold text-slate-200">
                      1. Upload Character / Person Photo
                    </span>
                    {avatarPhoto ? (
                      <div className="rounded-xl border border-slate-700 bg-[#0B0F19] p-3 flex items-center gap-3">
                        <img
                          src={avatarPhoto.dataUrl}
                          alt={avatarPhoto.name}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-800 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {avatarPhoto.name}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => avatarPhotoInputRef.current?.click()}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                            >
                              Change Face
                            </button>
                            <button
                              type="button"
                              onClick={() => setAvatarPhoto(null)}
                              className="px-2.5 py-1 rounded-lg bg-rose-950/60 text-[11px] font-semibold text-rose-300 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => avatarPhotoInputRef.current?.click()}
                        className="w-full rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500/70 bg-[#0B0F19] p-4 flex items-center justify-center gap-3 cursor-pointer"
                      >
                        <UserSquare2 className="w-6 h-6 text-indigo-400 shrink-0" aria-hidden="true" />
                        <div className="text-left">
                          <div className="text-xs sm:text-sm font-bold text-slate-200">
                            Upload Portrait / Character Photo
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Front-facing portrait works best for lip-sync
                          </div>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Dialogue Script OR Voice Audio Toggle */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-200">
                        2. Dialogue Script or Voice Audio
                      </span>
                      <div className="inline-flex rounded-lg bg-[#0B0F19] border border-slate-800 p-0.5">
                        <button
                          type="button"
                          onClick={() => setAvatarInputType('script')}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                            avatarInputType === 'script'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Type Script
                        </button>
                        <button
                          type="button"
                          onClick={() => setAvatarInputType('audio')}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                            avatarInputType === 'audio'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Upload Audio
                        </button>
                      </div>
                    </div>

                    {avatarInputType === 'script' ? (
                      <textarea
                        rows={3}
                        aria-label="Talking Avatar Dialogue Script"
                        value={avatarScript}
                        onChange={(e) => setAvatarScript(e.target.value)}
                        placeholder="Enter Marathi, Hindi, or English dialogue..."
                        className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => avatarAudioInputRef.current?.click()}
                        className="w-full rounded-xl border border-slate-700 hover:border-indigo-500 bg-[#0B0F19] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Mic className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                          <span className="text-xs sm:text-sm font-semibold text-slate-200 truncate">
                            {avatarAudioName || 'Click to upload voice audio (MP3, WAV, M4A)'}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-indigo-400 shrink-0">
                          Browse
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Voice Style Selector */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="avatar-voice-style"
                      className="block text-xs sm:text-sm font-bold text-slate-200"
                    >
                      Voice Style
                    </label>
                    <select
                      id="avatar-voice-style"
                      value={voiceStyle}
                      onChange={(e) => setVoiceStyle(e.target.value as VoiceStyle)}
                      className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      {VOICE_STYLES.map((vs) => (
                        <option key={vs} value={vs}>
                          {vs}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* TAB 4: Business Ad Generator */}
              {activeMode === 'business-ad' && (
                <div className="space-y-4">
                  <input
                    ref={businessPhotoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      void handleSingleImageUpload(e.target.files?.[0], setBusinessPhoto);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  <div className="space-y-2">
                    <span className="block text-xs sm:text-sm font-bold text-slate-200">
                      Upload Product / Shop / Property Photo
                    </span>
                    {businessPhoto ? (
                      <div className="rounded-xl border border-slate-700 bg-[#0B0F19] p-3 flex items-center gap-3">
                        <img
                          src={businessPhoto.dataUrl}
                          alt={businessPhoto.name}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-800 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {businessPhoto.name}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => businessPhotoInputRef.current?.click()}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                            >
                              Replace Photo
                            </button>
                            <button
                              type="button"
                              onClick={() => setBusinessPhoto(null)}
                              className="px-2.5 py-1 rounded-lg bg-rose-950/60 text-[11px] font-semibold text-rose-300 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => businessPhotoInputRef.current?.click()}
                        className="w-full rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500/70 bg-[#0B0F19] p-4 flex items-center justify-center gap-3 cursor-pointer"
                      >
                        <Store className="w-6 h-6 text-indigo-400 shrink-0" aria-hidden="true" />
                        <div className="text-left">
                          <div className="text-xs sm:text-sm font-bold text-slate-200">
                            Upload Product, Shopfront, or Property Photo
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Used as hero visual for your commercial ad reel
                          </div>
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="ad-brand-name"
                        className="block text-xs font-bold text-slate-200"
                      >
                        Brand / Shop Name
                      </label>
                      <input
                        id="ad-brand-name"
                        type="text"
                        value={adBrandName}
                        onChange={(e) => setAdBrandName(e.target.value)}
                        placeholder="e.g., Sai Krupa Jewellers"
                        className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="ad-offer-text"
                        className="block text-xs font-bold text-slate-200"
                      >
                        Offer / Price Text
                      </label>
                      <input
                        id="ad-offer-text"
                        type="text"
                        value={adOfferText}
                        onChange={(e) => setAdOfferText(e.target.value)}
                        placeholder="e.g., Flat 30% Off · Starting ₹999"
                        className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Ad Template Selector */}
                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-bold text-slate-200">
                      Ad Template
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {AD_TEMPLATES.map((tpl) => {
                        const active = adTemplate === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => setAdTemplate(tpl.id)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'border-indigo-500 bg-indigo-600/20 text-white'
                                : 'border-slate-800 bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <div className="text-xs font-bold truncate">{tpl.id}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                              {tpl.hint}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: Photo to Promo */}
              {activeMode === 'photo-to-promo' && (
                <div className="space-y-4">
                  <input
                    ref={promoPhotosInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => {
                      void handlePromoImagesSelected(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-200">
                        Upload Photos (1 to 5 Images)
                      </span>
                      <span className="text-xs font-bold text-indigo-400 tabular-nums">
                        {promoImages.length} / 5 selected
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={promoImages.length >= 5}
                      onClick={() => promoPhotosInputRef.current?.click()}
                      className="w-full rounded-2xl border-2 border-dashed border-slate-700 hover:border-indigo-500/70 bg-[#0B0F19] p-4 text-center transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <ImagePlus
                        className="w-6 h-6 text-indigo-400 mx-auto mb-1.5"
                        aria-hidden="true"
                      />
                      <div className="text-xs sm:text-sm font-bold text-slate-200">
                        Click to Upload 1–5 Product Photos
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Supports JPG, PNG, WebP
                      </div>
                    </button>

                    {promoImages.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {promoImages.map((img, idx) => (
                          <div
                            key={img.id}
                            className="relative aspect-square rounded-xl overflow-hidden border border-slate-700 bg-[#0B0F19]"
                          >
                            <img
                              src={img.dataUrl}
                              alt={`Promo ${idx + 1}: ${img.name}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setPromoImages((prev) => prev.filter((item) => item.id !== img.id))
                              }
                              aria-label={`Remove photo ${idx + 1}`}
                              className="absolute top-1 right-1 p-1 rounded-md bg-slate-950/80 hover:bg-rose-600 text-white cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-200">
                      <Move3d className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                      <span>Camera Motion</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {CAMERA_MOTIONS.map((motion) => {
                        const active = cameraMotion === motion.value;
                        return (
                          <button
                            key={motion.value}
                            type="button"
                            onClick={() => setCameraMotion(motion.value)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'border-indigo-500 bg-indigo-600/20 text-white'
                                : 'border-slate-800 bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <div className="text-xs font-bold">{motion.label}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{motion.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="promo-overlay-text"
                      className="block text-xs sm:text-sm font-bold text-slate-200"
                    >
                      Promo Text Overlay
                    </label>
                    <input
                      id="promo-overlay-text"
                      type="text"
                      value={promoOverlayText}
                      onChange={(e) => setPromoOverlayText(e.target.value)}
                      placeholder="e.g., Flat 40% Off · Weekend Sale!"
                      className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Common Format & Duration Controls */}
              <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8 space-y-2">
                  <div className="text-xs font-bold text-slate-300">Video Format</div>
                  <div className="grid grid-cols-3 gap-2">
                    {FORMAT_OPTIONS.map((fmt) => {
                      const active = aspectRatio === fmt.value;
                      return (
                        <button
                          key={fmt.value}
                          type="button"
                          onClick={() => setAspectRatio(fmt.value)}
                          className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'border-indigo-500 bg-indigo-600/20 text-white'
                              : 'border-slate-800 bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <div className="text-[11px] font-bold leading-tight">{fmt.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                    <span>Duration</span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Video Duration"
                    className="grid grid-cols-2 gap-2"
                  >
                    {DURATION_OPTIONS.map((dur) => {
                      const active = duration === dur.value;
                      return (
                        <button
                          key={dur.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setDuration(dur.value)}
                          className={`py-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer tabular-nums ${
                            active
                              ? 'border-indigo-500 bg-indigo-600/20 text-white'
                              : 'border-slate-800 bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {dur.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Generate Video Primary CTA */}
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => void handleGenerate()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold transition-all cursor-pointer disabled:opacity-60 shadow-lg shadow-indigo-950/40"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>{GENERATION_LOADING_MESSAGE}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>
                      Generate with {selectedModel.shortName} ({requiredCredits} Credits)
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3. Right Preview & Direct Share Panel */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Video className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  Preview &amp; Direct Share
                </h3>
              </div>
              <span className="text-[11px] font-bold text-slate-300 bg-[#0B0F19] border border-slate-800 px-2.5 py-0.5 rounded-md tabular-nums">
                {aspectRatio} · {duration}
              </span>
            </div>

            {/* Watermark Toggle for Free Trial (Auto-removed for Paid Credits) */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B0F19] px-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-200">
                  &ldquo;Made with SadhanBox.in&rdquo; Watermark
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {hasPaidCredits
                    ? 'Automatically removed for Paid Credits'
                    : 'Free Trial watermark toggle (upgrade removes on export)'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Toggle Made with SadhanBox.in watermark"
                aria-checked={watermarkVisibleOnPlayer}
                disabled={hasPaidCredits}
                onClick={() => setShowWatermarkToggle((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  hasPaidCredits
                    ? 'bg-emerald-600/30 opacity-70 cursor-not-allowed'
                    : watermarkVisibleOnPlayer
                      ? 'bg-indigo-600 cursor-pointer'
                      : 'bg-slate-700 cursor-pointer'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    watermarkVisibleOnPlayer ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {isGenerating ? (
              <div className="rounded-2xl border border-indigo-500/40 bg-[#0B0F19] p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 text-xs sm:text-sm font-bold text-indigo-300">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>{progressLabel}</span>
                  </span>
                  <span className="tabular-nums shrink-0 text-white">{progressPercent}%</span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                  <span>
                    {pollAttempt > 0
                      ? `Status check #${pollAttempt} (every 5s)`
                      : `Dispatching to ${selectedModel.shortName}...`}
                  </span>
                  <span>Est. ~{estimatedRemainingSeconds}s remaining</span>
                </div>
              </div>
            ) : generatedVideoUrl ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div
                    className={`w-full ${previewFrameClass} mx-auto rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-xl flex items-center justify-center relative`}
                  >
                    <video
                      src={generatedVideoUrl}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="w-full h-full object-contain"
                    />
                    {watermarkVisibleOnPlayer && (
                      <div className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-slate-950/75 border border-white/15 text-[10px] font-bold tracking-tight text-white/90">
                        Made with SadhanBox.in
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Social Share Action Bar */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                    <Share2 className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                    <span>Share or Download MP4</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <a
                      href={whatsappShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleNativeOrCopyShare('Instagram Reels')}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-gradient-to-r from-[#E1306C] to-[#833AB4] hover:opacity-90 text-white text-xs font-bold transition-opacity cursor-pointer"
                    >
                      <Instagram className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Reels</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleNativeOrCopyShare('YouTube Shorts')}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Youtube className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Shorts</span>
                    </button>

                    <a
                      href={facebookShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-bold transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Facebook</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={() => void handleDownloadVideo()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>Downloading MP4...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Download MP4</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-2 space-y-3">
                <div
                  className={`w-full ${previewFrameClass} mx-auto rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0B0F19] via-[#131C33] to-indigo-950/70 text-white p-5 flex flex-col justify-between relative`}
                >
                  {watermarkVisibleOnPlayer && (
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-slate-950/75 border border-white/10 text-[10px] font-bold text-slate-300">
                      Made with SadhanBox.in
                    </div>
                  )}

                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300">
                    {selectedModel.shortName}
                  </div>

                  <div className="text-center space-y-2.5 my-auto">
                    <div className="w-11 h-11 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center mx-auto">
                      <Play className="w-5 h-5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-100 leading-snug line-clamp-3">
                      {activeMode === 'text-to-video'
                        ? textPrompt
                        : activeMode === 'image-to-video'
                          ? i2vMotionPrompt
                          : activeMode === 'talking-avatar'
                            ? avatarScript
                            : activeMode === 'business-ad'
                              ? `${adBrandName}: ${adOfferText}`
                              : promoOverlayText}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 text-center">
                    {aspectRatio} · {duration} · {requiredCredits} Credits
                  </div>
                </div>

                <p className="text-xs text-slate-400 text-center">
                  Select a studio mode, configure your prompt or media, and click Generate to render your MP4.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Creations Mini Gallery */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Recent Creations</h3>
            <span className="text-xs text-slate-400 tabular-nums">
              {recentCreations.length} {recentCreations.length === 1 ? 'video' : 'videos'} saved
            </span>
          </div>

          {recentCreations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#0B0F19] px-4 py-6 text-center text-xs text-slate-400">
              Your generated AI videos will appear here for quick replay, direct social sharing, and MP4 download.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {recentCreations.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-[#0B0F19] p-3 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-indigo-300">
                      <span className="truncate">{item.modelLabel}</span>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {item.aspectRatio} · {item.duration}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 line-clamp-2 leading-snug">
                      {item.promptSummary}
                    </p>
                    <div className="text-[10px] text-slate-500 tabular-nums">
                      {item.createdAt} · -{item.creditsUsed} Cr
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setGeneratedVideoUrl(item.videoUrl);
                        setAspectRatio(item.aspectRatio);
                        setDuration(item.duration);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-bold text-indigo-200 cursor-pointer"
                    >
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>Play</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadVideo(item.videoUrl)}
                      aria-label={`Download ${item.promptSummary}`}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRecentCreations((prev) => prev.filter((c) => c.id !== item.id))
                      }
                      aria-label={`Delete ${item.promptSummary}`}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/80 text-slate-400 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Credit Top-Up Modal (₹49, ₹99, ₹199 UPI / Razorpay Packs) */}
      {isTopUpModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-credit-modal-title"
          onClick={() => {
            if (!checkoutLoadingPackId) setIsTopUpModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-[#111827] border border-slate-800 shadow-2xl overflow-hidden my-auto text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-800 bg-[#0B0F19]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 text-amber-400" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="studio-credit-modal-title"
                    className="text-base sm:text-lg font-extrabold text-white"
                  >
                    Buy AI Video Credits (UPI / Razorpay)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    One-time ₹ INR packs · Removes &ldquo;Made with SadhanBox.in&rdquo; watermark automatically
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(checkoutLoadingPackId)}
                onClick={() => setIsTopUpModalOpen(false)}
                aria-label="Close credit top-up modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {CREDIT_PACKS.map((pack) => {
                  const isPopular = pack.badge === 'Popular';
                  return (
                    <div
                      key={pack.id}
                      className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 border ${
                        isPopular
                          ? 'border-indigo-500 bg-indigo-950/25 ring-1 ring-indigo-500/40'
                          : 'border-slate-800 bg-[#0B0F19]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold text-indigo-300">
                              {pack.highlight}
                            </div>
                            <h3 className="text-base font-extrabold text-white mt-0.5">
                              {pack.name}
                            </h3>
                          </div>
                          {pack.badge && (
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                                isPopular
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-amber-400/20 border border-amber-400/40 text-amber-300'
                              }`}
                            >
                              {pack.badge}
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-3xl font-extrabold text-white tabular-nums">
                            ₹{pack.priceInr}
                          </div>
                          <div className="text-xs font-bold text-emerald-400 mt-0.5 tabular-nums">
                            {pack.credits} AI Video Credits
                          </div>
                        </div>

                        <ul className="space-y-2 text-xs text-slate-300">
                          {pack.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(checkoutLoadingPackId)}
                        onClick={() => void handleBuyPack(pack.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold text-white transition-all cursor-pointer disabled:opacity-60 ${
                          isPopular
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500'
                            : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'
                        }`}
                      >
                        {checkoutLoadingPackId === pack.id ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Opening Razorpay UPI...</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 text-amber-300" aria-hidden="true" />
                            <span>Pay ₹{pack.priceInr} via UPI</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  Razorpay UPI Ready (GPay, PhonePe, Paytm, BHIM) · Credits never expire
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
};
