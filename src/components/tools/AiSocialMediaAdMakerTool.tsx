import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Megaphone,
  Mic,
  Music,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  AD_THEME_OPTIONS,
  AD_TONE_OPTIONS,
  AD_VOICE_OPTIONS,
  AdMotionType,
  AdProductPhoto,
  AdReelSceneItem,
  AdThemeId,
  AdVoiceName,
  SOCIAL_AD_STARTERS,
  SocialAdAspectRatio,
  SocialAdCampaignPlan,
  SocialAdLanguage,
  SocialAdTone,
  generateSocialAdCampaignApi,
  generateSocialAdVoiceoverApi,
  processProductPhotoFile,
} from '../../services/socialAdService';
import {
  SocialAdVideoExportResult,
  exportAdCreativePng,
  exportPromoReelVideo,
  getSocialAdCanvasSize,
  preloadAdPhotos,
  renderPromoReelFrame,
  renderStaticAdPosterFrame,
} from '../../utils/socialAdRenderer';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { createSamplePhotoFile, useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiSocialMediaAdMakerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type StageMode = 'poster' | 'reel';

const LANG_OPTIONS: { id: SocialAdLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

export const AiSocialMediaAdMakerTool: React.FC<AiSocialMediaAdMakerToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-social-media-ad-maker')!,
    []
  );

  const [photos, setPhotos] = useState<AdProductPhoto[]>([]);
  const [brandName, setBrandName] = useState('');
  const [productName, setProductName] = useState('');
  const [offerText, setOfferText] = useState('');
  const [priceOriginal, setPriceOriginal] = useState('');
  const [priceOffer, setPriceOffer] = useState('');
  const [ctaText, setCtaText] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const [language, setLanguage] = useState<SocialAdLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [tone, setTone] = useState<SocialAdTone>('urgent');
  const [aspectRatio, setAspectRatio] = useState<SocialAdAspectRatio>('9:16');
  const [theme, setTheme] = useState<AdThemeId>('royal-violet');
  const [voiceName, setVoiceName] = useState<AdVoiceName>('Puck');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [exportQuality, setExportQuality] = useState<'720p' | '1080p'>('720p');
  const [includeMusic, setIncludeMusic] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.2);

  const [plan, setPlan] = useState<SocialAdCampaignPlan | null>(null);
  const [stageMode, setStageMode] = useState<StageMode>('poster');
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlayingReel, setIsPlayingReel] = useState(false);

  const [isBusy, setIsBusy] = useState(false);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelinePercent, setPipelinePercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);

  const [exportedVideoResult, setExportedVideoResult] =
    useState<SocialAdVideoExportResult | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState('');
  const [lastPngBytes, setLastPngBytes] = useState<number | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const trackedPhotoUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    trackedPhotoUrlsRef.current = photos.map((p) => p.objectUrl);
  }, [photos]);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
      trackedPhotoUrlsRef.current.forEach((u) => {
        if (u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
      if (previewAudioRef.current) previewAudioRef.current.pause();
      abortControllerRef.current?.abort();
    };
  }, [exportedVideoUrl]);

  useEffect(() => {
    let mounted = true;
    void preloadAdPhotos(photos).then((map) => {
      if (mounted) loadedImagesRef.current = map;
    });
    return () => {
      mounted = false;
    };
  }, [photos]);

  const effectiveHeadline =
    plan?.headline.trim() || productName.trim() || 'Your Product Launch Offer';
  const effectiveSubheadline =
    plan?.subheadline.trim() ||
    offerText.trim() ||
    'Upload your product photo & offer text for high-converting creatives';
  const effectiveOfferBadge =
    plan?.offerBadge.trim() || (priceOffer ? 'SPECIAL OFFER' : 'NEW LAUNCH');
  const effectiveCta = plan?.ctaLabel.trim() || ctaText.trim() || 'Order Now';

  const totalReelDurationSec = useMemo(() => {
    if (!plan) return 0;
    return plan.reelScenes.reduce((sum, s) => sum + Math.max(2, s.durationSec || 3.8), 0);
  }, [plan]);

  const hasVoiceoverAudio = useMemo(
    () =>
      Boolean(
        plan && plan.reelScenes.length > 0 && plan.reelScenes.every((s) => Boolean(s.audioBase64))
      ),
    [plan]
  );

  const drawCanvasFrame = useCallback(
    (sceneIdx: number, localTimeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const { width, height } = getSocialAdCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      if (stageMode === 'poster' || !plan || plan.reelScenes.length === 0) {
        renderStaticAdPosterFrame({
          ctx,
          width,
          height,
          theme,
          brandName,
          productName: productName || 'Featured Product',
          headline: effectiveHeadline,
          subheadline: effectiveSubheadline,
          offerBadge: effectiveOfferBadge,
          priceOriginal,
          priceOffer,
          ctaLabel: effectiveCta,
          contactInfo,
          photoUrl: photos[0]?.objectUrl,
          loadedImages: loadedImagesRef.current,
        });
        return;
      }

      const safeIdx = Math.min(sceneIdx, plan.reelScenes.length - 1);
      const scene = plan.reelScenes[safeIdx];
      renderPromoReelFrame({
        ctx,
        width,
        height,
        theme,
        plan,
        brandName,
        productName: productName || 'Featured Product',
        priceOriginal,
        priceOffer,
        contactInfo,
        sceneIndex: safeIdx,
        sceneLocalTimeSec: localTimeSec,
        sceneDurationSec: Math.max(2, scene?.durationSec || 3.8),
        showSubtitles,
        photos,
        loadedImages: loadedImagesRef.current,
      });
    },
    [
      aspectRatio,
      brandName,
      contactInfo,
      effectiveCta,
      effectiveHeadline,
      effectiveOfferBadge,
      effectiveSubheadline,
      photos,
      plan,
      priceOffer,
      priceOriginal,
      productName,
      showSubtitles,
      stageMode,
      theme,
    ]
  );

  useEffect(() => {
    if (!isPlayingReel) {
      drawCanvasFrame(activeSceneIdx, 1.4);
    }
  }, [activeSceneIdx, drawCanvasFrame, isPlayingReel, photos, plan, theme, aspectRatio, stageMode]);

  useEffect(() => {
    if (!isPlayingReel || stageMode !== 'reel' || !plan || plan.reelScenes.length === 0) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let currentIdx = Math.min(activeSceneIdx, plan.reelScenes.length - 1);
    let sceneStartWall = performance.now();

    const playSceneAudio = (sc: AdReelSceneItem) => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      if (sc.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${sc.audioBase64}`);
        previewAudioRef.current = audio;
        void audio.play().catch(() => undefined);
      }
    };

    playSceneAudio(plan.reelScenes[currentIdx]);

    const tick = () => {
      if (cancelled) return;
      const now = performance.now();
      const sc = plan.reelScenes[currentIdx];
      if (!sc) {
        setIsPlayingReel(false);
        return;
      }
      const dur = Math.max(2, sc.durationSec || 3.8);
      const localSec = (now - sceneStartWall) / 1000;
      if (localSec >= dur) {
        if (currentIdx + 1 < plan.reelScenes.length) {
          currentIdx += 1;
          setActiveSceneIdx(currentIdx);
          sceneStartWall = now;
          playSceneAudio(plan.reelScenes[currentIdx]);
          drawCanvasFrame(currentIdx, 0);
        } else {
          setIsPlayingReel(false);
          setActiveSceneIdx(0);
          return;
        }
      } else {
        drawCanvasFrame(currentIdx, localSec);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, [activeSceneIdx, drawCanvasFrame, isPlayingReel, plan, stageMode]);

  const clearExportedVideo = () => {
    if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
    setExportedVideoUrl('');
    setExportedVideoResult(null);
  };

  const handleCancelBusy = () => {
    abortControllerRef.current?.abort();
    setIsBusy(false);
    setPipelineStage(null);
    setPipelinePercent(0);
  };

  useToolSampleLoader('/ai-social-media-ad-maker', async () => {
    const lang: SocialAdLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const preset =
      SOCIAL_AD_STARTERS.find((p) => p.language === lang) || SOCIAL_AD_STARTERS[0];
    setLanguage(preset.language);
    setTone(preset.tone);
    setTheme(preset.theme);
    setBrandName(preset.brandName);
    setProductName(preset.productName);
    setOfferText(preset.offerText);
    setPriceOriginal(preset.priceOriginal);
    setPriceOffer(preset.priceOffer);
    setCtaText(preset.ctaText);
    setContactInfo(preset.contactInfo);
    setErrorMessage(null);
    if (photos.length === 0) {
      try {
        const sampleFile = await createSamplePhotoFile('sample-product.jpg');
        const processed = await processProductPhotoFile(sampleFile);
        setPhotos([processed]);
      } catch {
        // Ignore sample image failures; text fields are loaded
      }
    }
  });

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    e.target.value = '';
    if (!files || files.length === 0) return;

    const slotsRemaining = Math.max(0, 4 - photos.length);
    if (slotsRemaining === 0) {
      setErrorMessage('Maximum 4 product photos supported per ad campaign.');
      return;
    }

    setErrorMessage(null);
    try {
      const incoming = Array.from(files).slice(0, slotsRemaining);
      const processed = await Promise.all(incoming.map((f) => processProductPhotoFile(f)));
      setPhotos((prev) => [...prev, ...processed]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load product photo.');
    }
  };

  const removePhoto = (photoId: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (target && target.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(target.objectUrl);
      }
      return prev.filter((p) => p.id !== photoId);
    });
  };

  const getPlatformApiCode = (
    ratio: SocialAdAspectRatio
  ): 'instagram-reel' | 'whatsapp-status' | 'instagram-post' | 'youtube-short' => {
    if (ratio === '4:5') return 'instagram-post';
    if (ratio === '1:1') return 'instagram-post';
    if (ratio === '16:9') return 'youtube-short';
    return 'instagram-reel';
  };

  const handleGenerateCopyOnly = async (): Promise<SocialAdCampaignPlan | null> => {
    if (productName.trim().length + offerText.trim().length < 3) {
      setErrorMessage('Enter your product name and offer text (or click a starter template).');
      return null;
    }
    setErrorMessage(null);
    setIsPlayingReel(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('AI is crafting ad poster copy, social caption & 4-scene reel script...');
    setPipelinePercent(32);

    try {
      const primaryPhoto = photos[0];
      const generated = await generateSocialAdCampaignApi({
        productName: productName.trim(),
        offerText: offerText.trim(),
        brandName: brandName.trim(),
        priceOriginal: priceOriginal.trim(),
        priceOffer: priceOffer.trim(),
        ctaText: ctaText.trim(),
        contactInfo: contactInfo.trim(),
        language,
        tone,
        platform: getPlatformApiCode(aspectRatio),
        productImageBase64: primaryPhoto?.visionBase64,
        productImageMimeType: primaryPhoto?.visionMimeType,
      });
      setPlan(generated);
      setActiveSceneIdx(0);
      setStageMode('reel');
      setPipelinePercent(100);
      setPipelineStage(null);
      return generated;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate ad campaign.');
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const handleSynthesizeVoiceover = async (
    targetPlan: SocialAdCampaignPlan | null = plan
  ): Promise<SocialAdCampaignPlan | null> => {
    if (!targetPlan || targetPlan.reelScenes.length === 0) return null;
    setErrorMessage(null);
    setIsPlayingReel(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage(`Recording ${voiceName} ad announcer voiceover...`);
    setPipelinePercent(45);

    try {
      const { clips } = await generateSocialAdVoiceoverApi({
        scenes: targetPlan.reelScenes.map((s) => ({
          sceneNumber: s.sceneNumber,
          text: s.voiceoverLine,
        })),
        voiceName,
        language,
        tone,
      });

      const clipMap = new Map(clips.map((c) => [c.sceneNumber, c]));
      const updated: SocialAdCampaignPlan = {
        ...targetPlan,
        reelScenes: targetPlan.reelScenes.map((sc) => {
          const clip = clipMap.get(sc.sceneNumber);
          if (!clip) return sc;
          return {
            ...sc,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.35).toFixed(2))),
          };
        }),
      };
      setPlan(updated);
      setPipelinePercent(100);
      setPipelineStage(null);
      return updated;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate ad voiceover audio.'
      );
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const runReelVideoExport = async (targetPlan: SocialAdCampaignPlan) => {
    setErrorMessage(null);
    setIsPlayingReel(false);
    clearExportedVideo();
    setIsBusy(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await exportPromoReelVideo({
        plan: targetPlan,
        aspectRatio,
        quality: exportQuality,
        theme,
        brandName,
        productName: productName || 'Featured Product',
        priceOriginal,
        priceOffer,
        contactInfo,
        showSubtitles,
        includeMusic,
        musicVolume,
        photos,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(p.percent);
          setPipelineStage(p.stage);
        },
      });
      const url = URL.createObjectURL(res.blob);
      setExportedVideoResult(res);
      setExportedVideoUrl(url);
      setStageMode('reel');
      setPipelineStage(null);
      setPipelinePercent(100);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to export promo reel MP4.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const handleOneClickFullBuild = async () => {
    if (productName.trim().length + offerText.trim().length < 3) {
      setErrorMessage('Enter your product name and offer text (or pick a starter template).');
      return;
    }
    setErrorMessage(null);
    setIsPlayingReel(false);
    clearExportedVideo();
    setIsBusy(true);

    try {
      setPipelineStage('1/3 · Crafting high-converting ad copy & 4-scene reel...');
      setPipelinePercent(18);
      const primaryPhoto = photos[0];
      const generated = await generateSocialAdCampaignApi({
        productName: productName.trim(),
        offerText: offerText.trim(),
        brandName: brandName.trim(),
        priceOriginal: priceOriginal.trim(),
        priceOffer: priceOffer.trim(),
        ctaText: ctaText.trim(),
        contactInfo: contactInfo.trim(),
        language,
        tone,
        platform: getPlatformApiCode(aspectRatio),
        productImageBase64: primaryPhoto?.visionBase64,
        productImageMimeType: primaryPhoto?.visionMimeType,
      });
      setPlan(generated);
      setStageMode('reel');
      setActiveSceneIdx(0);

      setPipelineStage(`2/3 · Generating ${voiceName} promo voiceover...`);
      setPipelinePercent(48);
      const { clips } = await generateSocialAdVoiceoverApi({
        scenes: generated.reelScenes.map((s) => ({
          sceneNumber: s.sceneNumber,
          text: s.voiceoverLine,
        })),
        voiceName,
        language,
        tone,
      });

      const clipMap = new Map(clips.map((c) => [c.sceneNumber, c]));
      const voicedPlan: SocialAdCampaignPlan = {
        ...generated,
        reelScenes: generated.reelScenes.map((sc) => {
          const clip = clipMap.get(sc.sceneNumber);
          if (!clip) return sc;
          return {
            ...sc,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.35).toFixed(2))),
          };
        }),
      };
      setPlan(voicedPlan);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const result = await exportPromoReelVideo({
        plan: voicedPlan,
        aspectRatio,
        quality: exportQuality,
        theme,
        brandName,
        productName: productName || 'Featured Product',
        priceOriginal,
        priceOffer,
        contactInfo,
        showSubtitles,
        includeMusic,
        musicVolume,
        photos,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(Math.max(60, Math.round(60 + p.percent * 0.4)));
          setPipelineStage(`3/3 · ${p.stage}`);
        },
      });
      const url = URL.createObjectURL(result.blob);
      setExportedVideoResult(result);
      setExportedVideoUrl(url);
      setPipelineStage(null);
      setPipelinePercent(100);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to build promo reel campaign.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const handleDownloadPosterPng = async () => {
    setErrorMessage(null);
    setIsBusy(true);
    setPipelineStage('Rendering HD Static Ad Creative PNG...');
    setPipelinePercent(65);
    try {
      const res = await exportAdCreativePng({
        aspectRatio,
        theme,
        brandName,
        productName: productName || 'Featured Product',
        headline: effectiveHeadline,
        subheadline: effectiveSubheadline,
        offerBadge: effectiveOfferBadge,
        priceOriginal,
        priceOffer,
        ctaLabel: effectiveCta,
        contactInfo,
        photoUrl: photos[0]?.objectUrl,
        photos,
      });
      const pngUrl = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `sadhanbox-ad-creative-${aspectRatio.replace(':', 'x')}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 5000);
      setLastPngBytes(res.blob.size);
      onToolDownload();
      setPipelineStage(null);
      setPipelinePercent(100);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'PNG export failed.');
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDownloadVideo = () => {
    if (!exportedVideoUrl || !exportedVideoResult) return;
    const a = document.createElement('a');
    a.href = exportedVideoUrl;
    a.download = `sadhanbox-promo-reel-${aspectRatio.replace(':', 'x')}-${Date.now()}.${exportedVideoResult.extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToolDownload();
  };

  const handleCopySocialCaption = async () => {
    if (!plan) return;
    const fullText = `${plan.socialCaption}\n\n${plan.hashtags
      .map((h) => (h.startsWith('#') ? h : `#${h}`))
      .join(' ')}`;
    try {
      await navigator.clipboard.writeText(fullText.trim());
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // ignore
    }
  };

  const updateScene = (idx: number, patch: Partial<AdReelSceneItem>) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        reelScenes: prev.reelScenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc)),
      };
    });
  };

  const playSceneAudio = (sc: AdReelSceneItem) => {
    if (!sc.audioBase64) return;
    setIsPlayingReel(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    const audio = new Audio(`data:audio/wav;base64,${sc.audioBase64}`);
    previewAudioRef.current = audio;
    void audio.play().catch(() => undefined);
  };

  return (
    <ToolShell
      route="/ai-social-media-ad-maker"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {geminiConfigured === false && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Gemini API Key Required for AI Ad Copy &amp; Voiceover:</strong> Static Ad
            Poster PNG design and export still work 100% client-side. Configure{' '}
            <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> on
            the server to generate AI promo scripts and voiceovers.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Product Inputs + Ad Creative & Reel Editor */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                  <Megaphone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    1. Product Photos &amp; Offer Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload up to 4 product images or test right away with a starter campaign
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                {photos.length}/4 photos
              </span>
            </div>

            {/* Starter Presets */}
            <div className="flex flex-wrap gap-1.5">
              {SOCIAL_AD_STARTERS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setLanguage(preset.language);
                    setTone(preset.tone);
                    setTheme(preset.theme);
                    setBrandName(preset.brandName);
                    setProductName(preset.productName);
                    setOfferText(preset.offerText);
                    setPriceOriginal(preset.priceOriginal);
                    setPriceOffer(preset.priceOffer);
                    setCtaText(preset.ctaText);
                    setContactInfo(preset.contactInfo);
                    setErrorMessage(null);
                  }}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 transition-colors cursor-pointer text-left"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Product Photos Upload + Thumbnails */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="relative group rounded-xl border border-slate-200 bg-slate-50 overflow-hidden aspect-square"
                  >
                    <img
                      src={photo.objectUrl}
                      alt={`Product ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Remove product photo ${idx + 1}`}
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-slate-950/75 text-white hover:bg-rose-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-950/70 text-white text-[10px] font-bold">
                      {idx === 0 ? 'Hero' : `#${idx + 1}`}
                    </span>
                  </div>
                ))}

                {photos.length < 4 && (
                  <label className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-rose-200 bg-rose-50/40 hover:bg-rose-50/80 aspect-square p-2 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      disabled={isBusy}
                      onChange={(e) => void handleUploadPhotos(e)}
                      className="hidden"
                    />
                    <ImagePlus className="w-5 h-5 text-rose-600" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-slate-700 leading-tight">
                      Add Product Photo
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* Product & Offer Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ad-brand-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Brand / Shop Name
                </label>
                <input
                  id="ad-brand-input"
                  type="text"
                  value={brandName}
                  disabled={isBusy}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Suvarna Silk House"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-500 px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-product-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Product or Service Name
                </label>
                <input
                  id="ad-product-input"
                  type="text"
                  value={productName}
                  disabled={isBusy}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Handloom Paithani Saree Collection"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-500 px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ad-offer-input"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Offer / Discount Details &amp; Key Benefit
              </label>
              <textarea
                id="ad-offer-input"
                rows={2}
                value={offerText}
                disabled={isBusy}
                onChange={(e) => setOfferText(e.target.value)}
                placeholder="e.g. Flat 30% Festive Discount + Free Home Delivery across Maharashtra for 3 days!"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-500 px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none resize-y"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label
                  htmlFor="ad-mrp-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Original Price
                </label>
                <input
                  id="ad-mrp-input"
                  type="text"
                  value={priceOriginal}
                  disabled={isBusy}
                  onChange={(e) => setPriceOriginal(e.target.value)}
                  placeholder="₹2,999"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-2 text-xs text-slate-900 outline-none tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-sale-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Offer Price
                </label>
                <input
                  id="ad-sale-input"
                  type="text"
                  value={priceOffer}
                  disabled={isBusy}
                  onChange={(e) => setPriceOffer(e.target.value)}
                  placeholder="₹1,999"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-2 text-xs font-bold text-emerald-700 outline-none tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-cta-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Button CTA
                </label>
                <input
                  id="ad-cta-input"
                  type="text"
                  value={ctaText}
                  disabled={isBusy}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Order Now"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-contact-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  WhatsApp / Tag
                </label>
                <input
                  id="ad-contact-input"
                  type="text"
                  value={contactInfo}
                  disabled={isBusy}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="WhatsApp 98XXX..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-2 text-xs text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Language, Tone, Voice */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label
                  htmlFor="ad-lang-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Ad Language
                </label>
                <select
                  id="ad-lang-select"
                  value={language}
                  disabled={isBusy}
                  onChange={(e) => setLanguage(e.target.value as SocialAdLanguage)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ad-tone-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Campaign Tone
                </label>
                <select
                  id="ad-tone-select"
                  value={tone}
                  disabled={isBusy}
                  onChange={(e) => setTone(e.target.value as SocialAdTone)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {AD_TONE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ad-voice-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Promo Voiceover
                </label>
                <select
                  id="ad-voice-select"
                  value={voiceName}
                  disabled={isBusy}
                  onChange={(e) => setVoiceName(e.target.value as AdVoiceName)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {AD_VOICE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Triggers */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleOneClickFullBuild()}
                className="flex-1 min-w-[220px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#7C3AED] hover:opacity-95 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap shadow-xs"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>AI Generate Ad Copy + Voice + Promo Reel MP4</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleGenerateCopyOnly()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-800 font-bold text-xs py-3 px-3.5 cursor-pointer whitespace-nowrap"
              >
                <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Write Ad Copy Only</span>
              </button>
            </div>

            {pipelineStage && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-indigo-900">
                  <span className="truncate">{pipelineStage}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="tabular-nums">{pipelinePercent}%</span>
                    <button
                      type="button"
                      onClick={handleCancelBusy}
                      className="text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-indigo-200 text-slate-700 hover:text-rose-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, pipelinePercent))}%` }}
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Generated High-Converting Copy & 4-Scene Reel Editor */}
          {plan && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    2. Editable Ad Creative Copy &amp; 4-Scene Promo Script
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {plan.reelScenes.length} promo scenes · {totalReelDurationSec.toFixed(1)}s reel
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSynthesizeVoiceover(plan)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs px-3 py-2 cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{hasVoiceoverAudio ? 'Refresh Voiceover' : 'Generate Reel Voice'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopySocialCaption()}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-2.5 py-2 cursor-pointer whitespace-nowrap"
                  >
                    {copiedCaption ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedCaption ? 'Copied' : 'Copy Post Caption'}</span>
                  </button>
                </div>
              </div>

              {/* Static Poster Copy Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Poster Offer Badge
                  </label>
                  <input
                    type="text"
                    value={plan.offerBadge}
                    disabled={isBusy}
                    onChange={(e) =>
                      setPlan((prev) => (prev ? { ...prev, offerBadge: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Poster CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={plan.ctaLabel}
                    disabled={isBusy}
                    onChange={(e) =>
                      setPlan((prev) => (prev ? { ...prev, ctaLabel: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Main Ad Headline
                  </label>
                  <input
                    type="text"
                    value={plan.headline}
                    disabled={isBusy}
                    onChange={(e) =>
                      setPlan((prev) => (prev ? { ...prev, headline: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-extrabold text-slate-900 outline-none focus:border-indigo-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Instagram / WhatsApp Caption &amp; Hashtags
                  </label>
                  <textarea
                    rows={3}
                    value={plan.socialCaption}
                    disabled={isBusy}
                    onChange={(e) =>
                      setPlan((prev) => (prev ? { ...prev, socialCaption: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-400 resize-y"
                  />
                  {plan.hashtags.length > 0 && (
                    <p className="text-[11px] font-semibold text-indigo-700 mt-1 break-words">
                      {plan.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}
                    </p>
                  )}
                </div>
              </div>

              {/* 4 Reel Scenes */}
              <div className="space-y-3 pt-1">
                {plan.reelScenes.map((sc, idx) => {
                  const isActive = idx === activeSceneIdx;
                  return (
                    <div
                      key={sc.sceneNumber}
                      onClick={() => {
                        setStageMode('reel');
                        setActiveSceneIdx(idx);
                      }}
                      className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-rose-400 bg-rose-50/35'
                          : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <span className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center text-[11px] tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{sc.badgeText}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 tabular-nums">
                            {sc.durationSec.toFixed(1)}s
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            aria-label={`Scene ${idx + 1} motion`}
                            value={sc.motionType}
                            disabled={isBusy}
                            onChange={(e) =>
                              updateScene(idx, { motionType: e.target.value as AdMotionType })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                          >
                            <option value="zoom-in">Zoom In Hero</option>
                            <option value="float-product">Float Showcase</option>
                            <option value="slide-showcase">Slide Pan</option>
                            <option value="cta-spotlight">CTA Spotlight</option>
                          </select>

                          {sc.audioBase64 && (
                            <button
                              type="button"
                              onClick={() => playSceneAudio(sc)}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold px-2.5 py-1 cursor-pointer whitespace-nowrap"
                            >
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                              <span>Voice</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={sc.headlineText}
                          disabled={isBusy}
                          onChange={(e) => updateScene(idx, { headlineText: e.target.value })}
                          placeholder="On-screen headline..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-400"
                        />
                        <textarea
                          rows={2}
                          value={sc.voiceoverLine}
                          disabled={isBusy}
                          onChange={(e) =>
                            updateScene(idx, {
                              voiceoverLine: e.target.value,
                              audioBase64: undefined,
                              audioMimeType: undefined,
                            })
                          }
                          placeholder="Spoken voiceover line..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-400 resize-y"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Column: Live Ad Creative + Promo Reel Studio */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingReel(false);
                    setStageMode('poster');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    stageMode === 'poster'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ad Poster (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode('reel')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    stageMode === 'reel'
                      ? 'bg-white text-rose-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Film className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Promo Reel (MP4)</span>
                </button>
              </div>
              <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                {aspectRatio}
              </span>
            </div>

            {exportedVideoUrl && stageMode === 'reel' ? (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  <video
                    src={exportedVideoUrl}
                    controls
                    playsInline
                    className="w-full max-h-[380px] object-contain mx-auto"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadVideo}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Download {exportedVideoResult?.extension.toUpperCase()} Reel</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearExportedVideo}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3 py-3 cursor-pointer whitespace-nowrap"
                  >
                    Edit Scenes
                  </button>
                </div>

                {exportedVideoResult && (
                  <PostDownloadSuccessBar
                    uiLang={uiLang}
                    route="/ai-social-media-ad-maker"
                    toolTitle={toolMeta.title[uiLang]}
                    fileSizeBytes={exportedVideoResult.blob.size}
                    detailText={`${exportedVideoResult.width}×${exportedVideoResult.height} · ${exportedVideoResult.durationSec.toFixed(1)}s`}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center min-h-[240px]">
                  <canvas
                    ref={previewCanvasRef}
                    className="w-full max-h-[380px] object-contain block"
                  />
                </div>

                {stageMode === 'reel' && plan && plan.reelScenes.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setIsPlayingReel((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-2 cursor-pointer whitespace-nowrap"
                    >
                      {isPlayingReel ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause Reel</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Preview Reel</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      {plan.reelScenes.map((sc, i) => (
                        <button
                          key={sc.sceneNumber}
                          type="button"
                          onClick={() => {
                            setIsPlayingReel(false);
                            setActiveSceneIdx(i);
                          }}
                          className={`w-7 h-7 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                            i === activeSceneIdx
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Format, Studio Theme & Export Actions */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Sliders className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                <span>Format &amp; Brand Theme</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(['9:16', '4:5', '1:1', '16:9'] as SocialAdAspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2 px-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      aspectRatio === ratio
                        ? 'border-rose-600 bg-rose-50 text-rose-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {ratio === '9:16'
                      ? '9:16 Reel'
                      : ratio === '4:5'
                        ? '4:5 Feed'
                        : ratio === '1:1'
                          ? '1:1 Post'
                          : '16:9 Wide'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="ad-theme-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Creative Theme
                  </label>
                  <select
                    id="ad-theme-select"
                    value={theme}
                    disabled={isBusy}
                    onChange={(e) => setTheme(e.target.value as AdThemeId)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {AD_THEME_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ad-quality-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Video Resolution
                  </label>
                  <select
                    id="ad-quality-select"
                    value={exportQuality}
                    disabled={isBusy}
                    onChange={(e) => setExportQuality(e.target.value as '720p' | '1080p')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <option value="720p">720p HD (Fast)</option>
                    <option value="1080p">1080p Full HD</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 cursor-pointer">
                <span className="text-xs font-bold text-slate-700">
                  Burn Voiceover Captions in Reel
                </span>
                <input
                  type="checkbox"
                  checked={showSubtitles}
                  onChange={(e) => setShowSubtitles(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMusic}
                    onChange={(e) => setIncludeMusic(e.target.checked)}
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                  />
                  <Music className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                  <span>Promo Beat Soundtrack</span>
                </label>

                {includeMusic && (
                  <input
                    type="range"
                    min={0.05}
                    max={0.45}
                    step={0.05}
                    value={musicVolume}
                    aria-label="Promo reel music volume"
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-24 accent-rose-600"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleDownloadPosterPng()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-900 font-bold text-xs py-3 px-3 cursor-pointer whitespace-nowrap"
                >
                  <ImageIcon className="w-4 h-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span>Download Ad PNG</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy || !plan}
                  onClick={() => plan && void runReelVideoExport(plan)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs py-3 px-3 cursor-pointer whitespace-nowrap"
                >
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Export Promo MP4</span>
                </button>
              </div>

              {lastPngBytes !== null && !exportedVideoUrl && (
                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/ai-social-media-ad-maker"
                  toolTitle={toolMeta.title[uiLang]}
                  fileSizeBytes={lastPngBytes}
                  detailText={`${aspectRatio} HD Creative PNG`}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
