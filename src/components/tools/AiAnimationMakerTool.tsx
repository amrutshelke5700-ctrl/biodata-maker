import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Film,
  ImagePlus,
  Link2,
  Loader2,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  ANIMATION_MODEL_OPTIONS,
  ANIMATION_STARTERS,
  ANIMATION_STYLE_OPTIONS,
  AnimationArtStyle,
  AnimationAspectRatio,
  AnimationCameraMotion,
  AnimationLanguage,
  AnimationMode,
  AnimationModelId,
  AnimationParticleEffect,
  AnimationSourceImage,
  CAMERA_MOTION_OPTIONS,
  PARTICLE_EFFECT_OPTIONS,
  enhanceAnimationPromptApi,
  fetchAnimationStatusApi,
  pollAnimationJobApi,
  processAnimationImageUpload,
  submitAnimationJobApi,
} from '../../services/animationService';
import {
  exportAnimationPreviewVideo,
  getAnimationCanvasSize,
  renderAnimationFrame,
} from '../../utils/animationRenderer';
import { fetchPollinationsObjectUrl } from '../../utils/pollinations';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiAnimationMakerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type ImageSourceTab = 'upload' | 'url';

const LANG_OPTIONS: { id: AnimationLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'en', label: 'English' },
];

export const AiAnimationMakerTool: React.FC<AiAnimationMakerToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-animation-maker')!,
    []
  );

  const [falConfigured, setFalConfigured] = useState<boolean | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [mode, setMode] = useState<AnimationMode>('text');
  const [imageSourceTab, setImageSourceTab] = useState<ImageSourceTab>('upload');
  const [sourceImage, setSourceImage] = useState<AnimationSourceImage | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [language, setLanguage] = useState<AnimationLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [prompt, setPrompt] = useState(ANIMATION_STARTERS[0].prompt);
  const [overlayTitle, setOverlayTitle] = useState(ANIMATION_STARTERS[0].overlayTitle);
  const [showTitleCard, setShowTitleCard] = useState(true);

  const [artStyle, setArtStyle] = useState<AnimationArtStyle>('3d-cartoon');
  const [cameraMotion, setCameraMotion] = useState<AnimationCameraMotion>('zoom-in');
  const [particleEffect, setParticleEffect] = useState<AnimationParticleEffect>('golden-bokeh');
  const [primaryHex, setPrimaryHex] = useState('#1E1B4B');
  const [secondaryHex, setSecondaryHex] = useState('#9A3412');
  const [accentHex, setAccentHex] = useState('#FBBF24');

  const [modelId, setModelId] = useState<AnimationModelId>(
    'fal-ai/wan/v2.1/1.3b/text-to-video'
  );
  const [aspectRatio, setAspectRatio] = useState<AnimationAspectRatio>('9:16');
  const [durationSec, setDurationSec] = useState<number>(5);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [outputVideoUrl, setOutputVideoUrl] = useState('');
  const [outputSourceLabel, setOutputSourceLabel] = useState('');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm'>('mp4');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const animRafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const trackedImageUrl = useRef<string | null>(null);
  const trackedOutputUrl = useRef<string | null>(null);

  useEffect(() => {
    trackedImageUrl.current = sourceImage?.objectUrl || null;
  }, [sourceImage]);

  useEffect(() => {
    trackedOutputUrl.current = outputVideoUrl || null;
  }, [outputVideoUrl]);

  useEffect(() => {
    void fetchAnimationStatusApi().then((st) => {
      setFalConfigured(st.falConfigured);
      setGeminiConfigured(st.geminiConfigured);
    });
    return () => {
      if (trackedImageUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedImageUrl.current);
      }
      if (trackedOutputUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedOutputUrl.current);
      }
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      abortRef.current?.abort();
    };
  }, []);

  // Keep modelId matched to text vs image mode
  useEffect(() => {
    const validForMode = ANIMATION_MODEL_OPTIONS.filter((m) => m.mode === mode);
    if (!validForMode.some((m) => m.id === modelId)) {
      setModelId(validForMode[0].id);
    }
  }, [mode, modelId]);

  // Preload reference image for canvas live preview
  useEffect(() => {
    let active = true;
    const srcUrl =
      mode === 'image'
        ? imageSourceTab === 'upload'
          ? sourceImage?.objectUrl || ''
          : imageUrlInput.trim()
        : '';

    if (!srcUrl) {
      previewImgRef.current = null;
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) previewImgRef.current = img;
    };
    img.onerror = () => {
      if (active) previewImgRef.current = null;
    };
    img.src = srcUrl;

    return () => {
      active = false;
    };
  }, [mode, imageSourceTab, sourceImage, imageUrlInput]);

  const drawPreviewAtTime = useCallback(
    (timeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const { width, height } = getAnimationCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      renderAnimationFrame({
        ctx,
        width,
        height,
        mode,
        sourceImg: previewImgRef.current,
        artStyle,
        cameraMotion,
        particleEffect,
        primaryHex,
        secondaryHex,
        accentHex,
        overlayTitle,
        showTitleCard,
        timeSec,
        durationSec,
      });
    },
    [
      accentHex,
      artStyle,
      aspectRatio,
      cameraMotion,
      durationSec,
      mode,
      overlayTitle,
      particleEffect,
      primaryHex,
      secondaryHex,
      showTitleCard,
    ]
  );

  useEffect(() => {
    if (!isPreviewPlaying && !outputVideoUrl) {
      const t = window.setTimeout(() => drawPreviewAtTime(durationSec * 0.35), 40);
      return () => window.clearTimeout(t);
    }
  }, [drawPreviewAtTime, durationSec, isPreviewPlaying, outputVideoUrl, sourceImage, imageUrlInput]);

  const stopPreviewLoop = useCallback(() => {
    if (animRafRef.current) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    setIsPreviewPlaying(false);
  }, []);

  const togglePlayPreview = () => {
    if (isPreviewPlaying) {
      stopPreviewLoop();
      return;
    }
    setIsPreviewPlaying(true);
    const startMs = performance.now();
    const tick = () => {
      const elapsed = ((performance.now() - startMs) / 1000) % durationSec;
      drawPreviewAtTime(elapsed);
      animRafRef.current = requestAnimationFrame(tick);
    };
    animRafRef.current = requestAnimationFrame(tick);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const processed = await processAnimationImageUpload(file);
      if (sourceImage?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(sourceImage.objectUrl);
      }
      setSourceImage(processed);
      setImageSourceTab('upload');
      setMode('image');
      if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
      setOutputVideoUrl('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      e.target.value = '';
    }
  };

  const applyStarterPreset = (presetId: string) => {
    const found = ANIMATION_STARTERS.find((p) => p.id === presetId);
    if (!found) return;
    stopPreviewLoop();
    setMode(found.mode);
    setLanguage(found.language);
    setArtStyle(found.artStyle);
    setCameraMotion(found.cameraMotion);
    setParticleEffect(found.particleEffect);
    setPrompt(found.prompt);
    setOverlayTitle(found.overlayTitle);
    setPrimaryHex(found.primaryHex);
    setSecondaryHex(found.secondaryHex);
    setAccentHex(found.accentHex);
    setErrorMessage(null);
  };

  useToolSampleLoader('/ai-animation-maker', () => {
    const lang: AnimationLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const found = ANIMATION_STARTERS.find((p) => p.language === lang) || ANIMATION_STARTERS[0];
    applyStarterPreset(found.id);
  });

  const applyStyleOption = (styleId: AnimationArtStyle) => {
    const found = ANIMATION_STYLE_OPTIONS.find((s) => s.id === styleId);
    setArtStyle(styleId);
    if (found) {
      setPrimaryHex(found.primaryHex);
      setSecondaryHex(found.secondaryHex);
      setAccentHex(found.accentHex);
      setParticleEffect(found.defaultEffect);
    }
  };

  const handleEnhancePrompt = async () => {
    if (prompt.trim().length < 3) {
      setErrorMessage('Enter a brief scene idea first so Gemini AI can choreograph it.');
      return;
    }
    setErrorMessage(null);
    setInfoNotice(null);
    setIsEnhancing(true);
    try {
      const result = await enhanceAnimationPromptApi({
        prompt,
        language,
        artStyle,
        mode,
      });
      setPrompt(result.enhancedPrompt);
      setOverlayTitle(result.overlayTitle);
      setCameraMotion(result.cameraMotion);
      setParticleEffect(result.particleEffect);
      setPrimaryHex(result.primaryHex);
      setSecondaryHex(result.secondaryHex);
      setAccentHex(result.accentHex);
      setInfoNotice('Gemini AI enhanced your motion prompt, camera drift & color palette.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to enhance prompt.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerateAnimation = async () => {
    if (prompt.trim().length < 4) {
      setErrorMessage('Please describe the animation motion or scene (at least 4 characters).');
      return;
    }
    if (mode === 'image' && imageSourceTab === 'upload' && !sourceImage) {
      setErrorMessage('Please upload a starting illustration or photo first.');
      return;
    }
    if (mode === 'image' && imageSourceTab === 'url' && !imageUrlInput.trim()) {
      setErrorMessage('Please paste a valid HTTPS image URL.');
      return;
    }

    stopPreviewLoop();
    setErrorMessage(null);
    setInfoNotice(null);
    setIsGenerating(true);
    setProgressPercent(8);
    setStageMessage('Submitting animation job...');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const submitRes = await submitAnimationJobApi(
        {
          mode,
          prompt: prompt.trim(),
          imageDataUrl: mode === 'image' && imageSourceTab === 'upload' ? sourceImage?.dataUrl : undefined,
          imageUrl: mode === 'image' && imageSourceTab === 'url' ? imageUrlInput.trim() : undefined,
          modelId,
          aspectRatio,
        },
        controller.signal
      );

      if (submitRes.mode === 'fal' && submitRes.requestId) {
        setStageMessage('Rendering animation in cloud studio...');
        setProgressPercent(22);

        const maxAttempts = 50;
        let finalVideoUrl = '';
        let finalSize: number | undefined;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          if (controller.signal.aborted) break;
          await new Promise((r) => setTimeout(r, 3200));
          const poll = await pollAnimationJobApi(
            submitRes.modelId,
            submitRes.requestId,
            controller.signal
          );
          if (poll.status === 'COMPLETED' && poll.videoUrl) {
            finalVideoUrl = poll.videoUrl;
            finalSize = poll.fileSizeBytes;
            break;
          }
          const pct = Math.min(92, 24 + attempt * 2);
          setProgressPercent(pct);
          setStageMessage(`Rendering AI animation frames (${poll.status})...`);
        }

        if (finalVideoUrl) {
          if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
          setOutputVideoUrl(finalVideoUrl);
          setOutputExt('mp4');
          setOutputBytes(finalSize || null);
          setOutputSourceLabel('Cloud AI Animation');
          setProgressPercent(100);
          setStageMessage('AI animation video ready!');
          onToolDownload();
          return;
        }
      }

      // Free Pollinations AI + Browser Kinetic Studio Render
      let pollinationsBlobUrl: string | null = null;
      if (mode === 'text') {
        setStageMessage('Generating free Pollinations AI keyframe artwork...');
        setProgressPercent(18);
        pollinationsBlobUrl = await fetchPollinationsObjectUrl(
          `${prompt.trim()}, ${artStyle} art style, vibrant detailed illustration`,
          aspectRatio,
          Math.floor(Date.now() % 10000),
          10000
        );
      }

      setInfoNotice(
        pollinationsBlobUrl
          ? 'Generated free Pollinations AI artwork + 30fps kinetic motion studio MP4.'
          : 'Exporting 100% free 30fps animated MP4 in your browser studio.'
      );
      const localSrcUrl =
        mode === 'image'
          ? imageSourceTab === 'upload'
            ? sourceImage?.objectUrl
            : imageUrlInput.trim()
          : pollinationsBlobUrl || undefined;

      const exported = await exportAnimationPreviewVideo({
        mode: localSrcUrl ? 'image' : mode,
        sourceImageUrl: localSrcUrl,
        artStyle,
        cameraMotion,
        particleEffect,
        primaryHex,
        secondaryHex,
        accentHex,
        overlayTitle,
        showTitleCard,
        aspectRatio,
        quality,
        durationSec,
        onProgress: (pct, msg) => {
          setProgressPercent(pct);
          setStageMessage(msg);
        },
      });
      if (pollinationsBlobUrl) URL.revokeObjectURL(pollinationsBlobUrl);

      const nextUrl = URL.createObjectURL(exported.blob);
      if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
      setOutputVideoUrl(nextUrl);
      setOutputExt(exported.extension);
      setOutputBytes(exported.blob.size);
      setOutputSourceLabel(
        `Browser Studio Master (${exported.width}x${exported.height} · ${exported.durationSec}s)`
      );
      onToolDownload();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate AI animation video.'
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadOutput = () => {
    if (!outputVideoUrl) return;
    const anchor = document.createElement('a');
    anchor.href = outputVideoUrl;
    anchor.download = `sadhanbox-ai-animation-${Date.now()}.${outputExt}`;
    if (outputVideoUrl.startsWith('https://')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    onToolDownload();
  };

  const visibleModels = ANIMATION_MODEL_OPTIONS.filter((m) => m.mode === mode);

  return (
    <ToolShell
      route="/ai-animation-maker"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-5">
        {/* Top Mode Bar & Starters */}
        <div
          data-preserve-light="true"
          className="rounded-2xl bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200 p-4 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('text');
                  if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
                  setOutputVideoUrl('');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === 'text'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                <span>Text to Animation</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('image');
                  if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
                  setOutputVideoUrl('');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === 'image'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>Image to Animation</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>
                {falConfigured
                  ? '100% Free Pollinations + Browser Studio'
                  : 'Browser Studio + Pollinations Ready'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-600 mr-1">Quick Presets:</span>
            {ANIMATION_STARTERS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyStarterPreset(preset.id)}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-200 text-[11px] font-semibold text-slate-800 cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Step 1: Image Upload when Image-to-Animation is active */}
            {mode === 'image' && (
              <section
                data-preserve-light="true"
                className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>1. Starting Artwork or Portrait Image</span>
                  </h2>
                  <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setImageSourceTab('upload')}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        imageSourceTab === 'upload'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageSourceTab('url')}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        imageSourceTab === 'url'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      HTTPS URL
                    </button>
                  </div>
                </div>

                {imageSourceTab === 'upload' ? (
                  sourceImage ? (
                    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={sourceImage.objectUrl}
                          alt="Starting keyframe"
                          className="w-14 h-14 rounded-xl object-cover border border-amber-300 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {sourceImage.name}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {sourceImage.width} x {sourceImage.height}px · Ready to animate
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (sourceImage.objectUrl.startsWith('blob:')) {
                            URL.revokeObjectURL(sourceImage.objectUrl);
                          }
                          setSourceImage(null);
                        }}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/40 hover:bg-amber-50 p-6 text-center cursor-pointer transition-colors">
                      <ImagePlus className="w-7 h-7 text-amber-600" aria-hidden="true" />
                      <div className="text-xs sm:text-sm font-bold text-slate-800">
                        Upload JPG, PNG, or WebP Artwork / Photo
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Works great with AI Avatars, posters, landscapes &amp; character art (Max 11 MB)
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageFileChange}
                        className="sr-only"
                      />
                    </label>
                  )
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="anim-image-url" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                      <span>Public HTTPS Image URL</span>
                    </label>
                    <input
                      id="anim-image-url"
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://example.com/illustration.jpg"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                )}
              </section>
            )}

            {/* Step 2: Motion Prompt & Title */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span>{mode === 'image' ? '2. Motion & Scene Prompt' : '1. Describe Your Animated Scene'}</span>
                </h2>
                <div className="flex items-center gap-1">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        language === opt.id
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe characters, scenery, lighting, and camera motion in Marathi, Hindi, or English..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleEnhancePrompt}
                  disabled={isEnhancing || isGenerating}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {isEnhancing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {geminiConfigured === false
                      ? 'Enhance Prompt (Gemini Ready)'
                      : 'Enhance Motion Prompt with AI'}
                  </span>
                </button>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {prompt.trim().length}/1200 chars
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1 border-t border-slate-100">
                <div className="sm:col-span-8 space-y-1">
                  <label htmlFor="anim-overlay-title" className="text-xs font-bold text-slate-700">
                    On-Screen Title Card (Marathi / Hindi / English)
                  </label>
                  <input
                    id="anim-overlay-title"
                    type="text"
                    value={overlayTitle}
                    onChange={(e) => setOverlayTitle(e.target.value)}
                    placeholder="e.g., सणांचा लखलखाट ✨"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="sm:col-span-4 flex items-end">
                  <label className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50">
                    <span>Show Title</span>
                    <input
                      type="checkbox"
                      checked={showTitleCard}
                      onChange={(e) => setShowTitleCard(e.target.checked)}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Step 3: Visual Style, Motion & Model Controls */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4 shadow-2xs"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>Animation Style, Engine &amp; Export Settings</span>
              </h2>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">Art &amp; Color Direction</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ANIMATION_STYLE_OPTIONS.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => applyStyleOption(style.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all ${
                        artStyle === style.id
                          ? 'bg-amber-50 border-amber-500 text-amber-900 ring-1 ring-amber-400'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white shadow-2xs"
                        style={{
                          background: `linear-gradient(135deg, ${style.primaryHex}, ${style.accentHex})`,
                        }}
                      />
                      <span className="truncate">{style.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="anim-camera-motion" className="text-xs font-bold text-slate-700">
                    Camera Motion
                  </label>
                  <select
                    id="anim-camera-motion"
                    value={cameraMotion}
                    onChange={(e) => setCameraMotion(e.target.value as AnimationCameraMotion)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {CAMERA_MOTION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="anim-particle-effect" className="text-xs font-bold text-slate-700">
                    Atmospheric FX
                  </label>
                  <select
                    id="anim-particle-effect"
                    value={particleEffect}
                    onChange={(e) => setParticleEffect(e.target.value as AnimationParticleEffect)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {PARTICLE_EFFECT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="anim-fal-model" className="text-xs font-bold text-slate-700">
                  Animation Motion Engine ({mode === 'text' ? 'Text-to-Video' : 'Image-to-Video'})
                </label>
                <select
                  id="anim-fal-model"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value as AnimationModelId)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {visibleModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} — {m.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="anim-aspect" className="text-xs font-bold text-slate-700">
                    Aspect Ratio
                  </label>
                  <select
                    id="anim-aspect"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AnimationAspectRatio)}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="9:16">9:16 Reels</option>
                    <option value="16:9">16:9 YouTube</option>
                    <option value="1:1">1:1 Square</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="anim-duration" className="text-xs font-bold text-slate-700">
                    Clip Length
                  </label>
                  <select
                    id="anim-duration"
                    value={durationSec}
                    onChange={(e) => setDurationSec(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value={3}>3 Seconds</option>
                    <option value={5}>5 Seconds</option>
                    <option value={8}>8 Seconds</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="anim-quality" className="text-xs font-bold text-slate-700">
                    Resolution
                  </label>
                  <select
                    id="anim-quality"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value as '720p' | '1080p')}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Full HD</option>
                  </select>
                </div>
              </div>

              {errorMessage && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs font-semibold text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoNotice && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-900">
                  {infoNotice}
                </div>
              )}

              <button
                type="button"
                onClick={handleGenerateAnimation}
                disabled={isGenerating}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#D97706] via-[#EA580C] to-[#E11D48] hover:brightness-105 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer transition-all"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{stageMessage || 'Generating Animation...'}</span>
                  </>
                ) : (
                  <>
                    <Film className="w-4 h-4" />
                    <span>Generate AI Animated Clip (MP4)</span>
                  </>
                )}
              </button>

              {isGenerating && (
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 text-right tabular-nums">
                    {progressPercent}%
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Preview & Download Stage */}
          <div className="lg:col-span-5 space-y-4">
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-slate-950 border border-slate-800 p-4 text-white space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  {outputVideoUrl ? 'Rendered Animation Output' : 'Live Motion Stage'}
                </div>
                {!outputVideoUrl && (
                  <button
                    type="button"
                    onClick={togglePlayPreview}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    {isPreviewPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Motion</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play Motion Preview</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center max-h-[520px]">
                {outputVideoUrl ? (
                  <video
                    src={outputVideoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full max-h-[500px] object-contain bg-black"
                  />
                ) : (
                  <canvas
                    ref={previewCanvasRef}
                    className="w-full h-auto max-h-[500px] object-contain"
                  />
                )}
              </div>

              {outputVideoUrl && (
                <div className="space-y-3 pt-1">
                  <div className="text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-400">{outputSourceLabel}</span>
                    {outputBytes ? (
                      <span className="tabular-nums text-slate-400">
                        {(outputBytes / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadOutput}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {outputExt.toUpperCase()}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
                        setOutputVideoUrl('');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Edit Settings
                    </button>
                  </div>
                </div>
              )}
            </section>

            {outputVideoUrl && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-animation-maker"
                toolTitle={toolMeta.title[uiLang]}
                fileSizeBytes={outputBytes || undefined}
                detailText={outputSourceLabel}
              />
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
