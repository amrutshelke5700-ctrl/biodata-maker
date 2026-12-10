import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Video,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  CINEMATIC_CAMERA_OPTIONS,
  CINEMATIC_GRADE_OPTIONS,
  CINEMATIC_MODEL_OPTIONS,
  CINEMATIC_STARTERS,
  CinematicAspectRatio,
  CinematicCameraMove,
  CinematicColorGrade,
  CinematicLanguage,
  CinematicModelId,
  directCinematicShotApi,
  fetchCinematicStatusApi,
  pollCinematicJobApi,
  submitCinematicJobApi,
} from '../../services/cinematicService';
import {
  exportCinematicGif,
  exportCinematicPreviewVideo,
  getCinematicCanvasSize,
  renderCinematicFrame,
} from '../../utils/cinematicRenderer';
import { fetchPollinationsObjectUrl } from '../../utils/pollinations';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiCinematicVideoMakerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const LANG_OPTIONS: { id: CinematicLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'en', label: 'English' },
];

export const AiCinematicVideoMakerTool: React.FC<AiCinematicVideoMakerToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-cinematic-video-maker')!,
    []
  );

  const [falConfigured, setFalConfigured] = useState<boolean | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [language, setLanguage] = useState<CinematicLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [prompt, setPrompt] = useState(CINEMATIC_STARTERS[0].prompt);
  const [filmTitle, setFilmTitle] = useState(CINEMATIC_STARTERS[0].filmTitle);
  const [slateTag, setSlateTag] = useState(CINEMATIC_STARTERS[0].slateTag);
  const [cameraMove, setCameraMove] = useState<CinematicCameraMove>(
    CINEMATIC_STARTERS[0].cameraMove
  );
  const [colorGrade, setColorGrade] = useState<CinematicColorGrade>(
    CINEMATIC_STARTERS[0].colorGrade
  );
  const [aspectRatio, setAspectRatio] = useState<CinematicAspectRatio>('16:9');
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');
  const [anamorphicBars, setAnamorphicBars] = useState(true);
  const [showSlate, setShowSlate] = useState(true);
  const [modelId, setModelId] = useState<CinematicModelId>(
    'fal-ai/kling-video/v1.6/pro/text-to-video'
  );

  const [isDirecting, setIsDirecting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [outputVideoUrl, setOutputVideoUrl] = useState('');
  const [outputSourceLabel, setOutputSourceLabel] = useState('');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm' | 'gif'>('mp4');
  const [backdropUrl, setBackdropUrl] = useState<string | null>(null);
  const [backdropImgEl, setBackdropImgEl] = useState<HTMLImageElement | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const trackedOutputUrl = useRef<string | null>(null);
  const trackedBackdropUrl = useRef<string | null>(null);

  useEffect(() => {
    trackedOutputUrl.current = outputVideoUrl || null;
  }, [outputVideoUrl]);

  useEffect(() => {
    trackedBackdropUrl.current = backdropUrl;
  }, [backdropUrl]);

  useEffect(() => {
    void fetchCinematicStatusApi().then((st) => {
      setFalConfigured(st.falConfigured);
      setGeminiConfigured(st.geminiConfigured);
    });
    return () => {
      if (trackedOutputUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedOutputUrl.current);
      }
      if (trackedBackdropUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedBackdropUrl.current);
      }
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const drawPreviewAtTime = useCallback(
    (timeSec: number, overrideBackdrop?: HTMLImageElement | null) => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const { width, height } = getCinematicCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      renderCinematicFrame({
        ctx,
        width,
        height,
        cameraMove,
        colorGrade,
        filmTitle,
        slateTag,
        anamorphicBars,
        showSlate,
        timeSec,
        durationSec: 5,
        backdropImg: overrideBackdrop !== undefined ? overrideBackdrop : backdropImgEl,
      });
    },
    [
      anamorphicBars,
      aspectRatio,
      backdropImgEl,
      cameraMove,
      colorGrade,
      filmTitle,
      showSlate,
      slateTag,
    ]
  );

  useEffect(() => {
    if (!isPreviewPlaying && !outputVideoUrl) {
      const t = window.setTimeout(() => drawPreviewAtTime(2.0), 40);
      return () => window.clearTimeout(t);
    }
  }, [drawPreviewAtTime, isPreviewPlaying, outputVideoUrl]);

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
      const elapsed = ((performance.now() - startMs) / 1000) % 5;
      drawPreviewAtTime(elapsed);
      animRafRef.current = requestAnimationFrame(tick);
    };
    animRafRef.current = requestAnimationFrame(tick);
  };

  const applyStarterPreset = (presetId: string) => {
    const found = CINEMATIC_STARTERS.find((s) => s.id === presetId);
    if (!found) return;
    stopPreviewLoop();
    setLanguage(found.language);
    setCameraMove(found.cameraMove);
    setColorGrade(found.colorGrade);
    setAspectRatio(found.aspectRatio);
    setPrompt(found.prompt);
    setFilmTitle(found.filmTitle);
    setSlateTag(found.slateTag);
    setErrorMessage(null);
  };

  useToolSampleLoader('/ai-cinematic-video-maker', () => {
    const lang: CinematicLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const found = CINEMATIC_STARTERS.find((s) => s.language === lang) || CINEMATIC_STARTERS[0];
    applyStarterPreset(found.id);
  });

  const handleDirectShot = async () => {
    if (prompt.trim().length < 3) {
      setErrorMessage('Enter a brief film idea first so Gemini Director can build the shot sheet.');
      return;
    }
    setErrorMessage(null);
    setInfoNotice(null);
    setIsDirecting(true);
    try {
      const directed = await directCinematicShotApi({
        prompt,
        language,
        colorGrade,
      });
      setPrompt(directed.cinematicPrompt);
      setFilmTitle(directed.filmTitle);
      setSlateTag(directed.slateTag);
      setCameraMove(directed.cameraMove);
      setColorGrade(directed.colorGrade);
      setInfoNotice('Gemini Shot Director upgraded your prompt with 35mm lens & lighting cues.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate shot sheet.');
    } finally {
      setIsDirecting(false);
    }
  };

  const ensurePollinationsBackdrop = async (): Promise<string | undefined> => {
    setStageMessage('Generating free Pollinations AI cinema frame...');
    setProgressPercent(14);
    const objUrl = await fetchPollinationsObjectUrl(
      `${prompt.trim()}, cinematic 35mm film still, atmospheric lighting`,
      aspectRatio,
      Math.floor(Date.now() % 10000),
      10000
    );
    if (objUrl) {
      if (backdropUrl && backdropUrl.startsWith('blob:')) URL.revokeObjectURL(backdropUrl);
      setBackdropUrl(objUrl);
      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => resolve(null);
        el.src = objUrl;
      });
      if (img) {
        setBackdropImgEl(img);
        drawPreviewAtTime(2.0, img);
      }
      return objUrl;
    }
    return backdropUrl || undefined;
  };

  const handleGenerateClip = async (targetFormat: 'mp4' | 'gif' = 'mp4') => {
    if (prompt.trim().length < 4) {
      setErrorMessage('Please describe your cinematic 5-second shot (at least 4 characters).');
      return;
    }

    stopPreviewLoop();
    setErrorMessage(null);
    setInfoNotice(null);
    setIsGenerating(true);
    setProgressPercent(6);
    setStageMessage(
      targetFormat === 'gif'
        ? 'Preparing HD Animated GIF studio...'
        : 'Dispatching 5s cinema render...'
    );

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const resolvedBackdrop = await ensurePollinationsBackdrop();

      if (targetFormat === 'gif') {
        const gifResult = await exportCinematicGif({
          cameraMove,
          colorGrade,
          filmTitle,
          slateTag,
          anamorphicBars,
          showSlate,
          aspectRatio,
          durationSec: 4,
          backdropImageUrl: resolvedBackdrop,
          onProgress: (pct, msg) => {
            setProgressPercent(pct);
            setStageMessage(msg);
          },
        });
        const nextUrl = URL.createObjectURL(gifResult.blob);
        if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
        setOutputVideoUrl(nextUrl);
        setOutputExt('gif');
        setOutputBytes(gifResult.blob.size);
        setOutputSourceLabel(
          `HD Animated GIF (${gifResult.width}x${gifResult.height} · ${gifResult.durationSec}s Loop)`
        );
        onToolDownload();
        return;
      }

      const submitRes = await submitCinematicJobApi(
        {
          prompt: prompt.trim(),
          modelId,
          aspectRatio,
        },
        controller.signal
      );

      if (submitRes.mode === 'fal' && submitRes.requestId) {
        setStageMessage('Rendering 5s cloud cinema shot...');
        setProgressPercent(22);

        const maxAttempts = 55;
        let finalVideoUrl = '';
        let finalSize: number | undefined;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          if (controller.signal.aborted) break;
          await new Promise((r) => setTimeout(r, 3400));
          const poll = await pollCinematicJobApi(
            submitRes.modelId,
            submitRes.requestId,
            controller.signal
          );
          if (poll.status === 'COMPLETED' && poll.videoUrl) {
            finalVideoUrl = poll.videoUrl;
            finalSize = poll.fileSizeBytes;
            break;
          }
          setProgressPercent(Math.min(92, 24 + attempt * 2));
          setStageMessage(`Rendering 5s cinema master (${poll.status})...`);
        }

        if (finalVideoUrl) {
          if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
          setOutputVideoUrl(finalVideoUrl);
          setOutputExt('mp4');
          setOutputBytes(finalSize || null);
          setOutputSourceLabel(`Cloud AI Cinema · 5s`);
          setProgressPercent(100);
          setStageMessage('Cinematic clip ready!');
          onToolDownload();
          return;
        }
      }

      setInfoNotice(
        'Rendered 100% free with Pollinations AI visual + 24fps anamorphic camera studio.'
      );
      const exported = await exportCinematicPreviewVideo({
        cameraMove,
        colorGrade,
        filmTitle,
        slateTag,
        anamorphicBars,
        showSlate,
        aspectRatio,
        quality,
        durationSec: 5,
        backdropImageUrl: resolvedBackdrop,
        onProgress: (pct, msg) => {
          setProgressPercent(pct);
          setStageMessage(msg);
        },
      });

      const nextUrl = URL.createObjectURL(exported.blob);
      if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
      setOutputVideoUrl(nextUrl);
      setOutputExt(exported.extension);
      setOutputBytes(exported.blob.size);
      setOutputSourceLabel(
        `Cinema Studio Master (${exported.width}x${exported.height} · 24fps · 5s)`
      );
      onToolDownload();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate cinematic video clip.'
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
    anchor.download = `sadhanbox-cinema-5s-${Date.now()}.${outputExt}`;
    if (outputVideoUrl.startsWith('https://')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    onToolDownload();
  };

  return (
    <ToolShell
      route="/ai-cinematic-video-maker"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-5">
        {/* Top Director Preset Strip */}
        <div
          data-preserve-light="true"
          className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/40 p-4 text-white space-y-3 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Video className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-white">
                  5-Second Anamorphic Film Shot Director
                </div>
                <div className="text-[11px] text-indigo-200">
                  Prompt -&gt; 24fps Cinematic Video (MP4) or Looping HD GIF · 100% Free Studio
                </div>
              </div>
            </div>

            <div className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-amber-300">
              {falConfigured ? '100% Free MP4 + HD GIF Studio Ready' : '24fps MP4 + HD GIF Ready'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-indigo-200 mr-1">Director Slates:</span>
            {CINEMATIC_STARTERS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyStarterPreset(preset.id)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Shot Prompt & Director */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>1. Film Scene Prompt (5s Shot)</span>
                </h2>
                <div className="flex items-center gap-1">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        language === opt.id
                          ? 'bg-indigo-600 text-white'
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
                placeholder="Describe subject, camera movement, lens focal length, lighting & mood in Marathi, Hindi, or English..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleDirectShot}
                  disabled={isDirecting || isGenerating}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {isDirecting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {geminiConfigured === false
                      ? 'Direct Shot (Gemini Ready)'
                      : 'AI Shot Director (35mm Lens & Lighting)'}
                  </span>
                </button>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {prompt.trim().length}/1200 chars
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                <div className="space-y-1">
                  <label htmlFor="cinema-film-title" className="text-xs font-bold text-slate-700">
                    Film Title Card
                  </label>
                  <input
                    id="cinema-film-title"
                    type="text"
                    value={filmTitle}
                    onChange={(e) => setFilmTitle(e.target.value)}
                    placeholder="e.g., सह्याद्रीची पहाट"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="cinema-slate-tag" className="text-xs font-bold text-slate-700">
                    Camera Slate Tag
                  </label>
                  <input
                    id="cinema-slate-tag"
                    type="text"
                    value={slateTag}
                    onChange={(e) => setSlateTag(e.target.value)}
                    placeholder="35MM ANAMORPHIC · 24FPS"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </section>

            {/* Camera, LUT Color Grade & Engine */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4 shadow-2xs"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <span>2. Cinematography, LUT Color Grade &amp; Motion Style</span>
              </h2>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">Film Color Grade LUT</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CINEMATIC_GRADE_OPTIONS.map((grade) => (
                    <button
                      key={grade.id}
                      type="button"
                      onClick={() => setColorGrade(grade.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all ${
                        colorGrade === grade.id
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-1 ring-indigo-400'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white shadow-2xs"
                        style={{
                          background: `linear-gradient(135deg, ${grade.skyMid}, ${grade.horizon})`,
                        }}
                      />
                      <span className="truncate">{grade.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="cinema-camera-move" className="text-xs font-bold text-slate-700">
                    Camera Rig Movement
                  </label>
                  <select
                    id="cinema-camera-move"
                    value={cameraMove}
                    onChange={(e) => setCameraMove(e.target.value as CinematicCameraMove)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {CINEMATIC_CAMERA_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="cinema-fal-model" className="text-xs font-bold text-slate-700">
                    Cinema Visual Preset
                  </label>
                  <select
                    id="cinema-fal-model"
                    value={modelId}
                    onChange={(e) => setModelId(e.target.value as CinematicModelId)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {CINEMATIC_MODEL_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
                <div className="space-y-1">
                  <label htmlFor="cinema-aspect" className="text-xs font-bold text-slate-700">
                    Aspect Ratio
                  </label>
                  <select
                    id="cinema-aspect"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as CinematicAspectRatio)}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="16:9">16:9 Widescreen</option>
                    <option value="9:16">9:16 Vertical</option>
                    <option value="1:1">1:1 Square</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="cinema-quality" className="text-xs font-bold text-slate-700">
                    Master Quality
                  </label>
                  <select
                    id="cinema-quality"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value as '720p' | '1080p')}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Cinema</option>
                  </select>
                </div>

                <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50">
                  <span>2.39:1 Bars</span>
                  <input
                    type="checkbox"
                    checked={anamorphicBars}
                    onChange={(e) => setAnamorphicBars(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50">
                  <span>Film Slate</span>
                  <input
                    type="checkbox"
                    checked={showSlate}
                    onChange={(e) => setShowSlate(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4"
                  />
                </label>
              </div>

              {errorMessage && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs font-semibold text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoNotice && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-xs font-semibold text-indigo-900">
                  {infoNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleGenerateClip('mp4')}
                  disabled={isGenerating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#1E293B] via-[#312E81] to-[#4F46E5] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer transition-all"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{stageMessage || 'Rendering Cinema Clip...'}</span>
                    </>
                  ) : (
                    <>
                      <Film className="w-4 h-4 text-amber-300" />
                      <span>Generate 5s Video (MP4)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleGenerateClip('gif')}
                  disabled={isGenerating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer transition-all"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Create HD Animated GIF</span>
                </button>
              </div>

              {isGenerating && (
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-amber-500 transition-all duration-300"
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

          {/* Right Cinema Monitor & Download */}
          <div className="lg:col-span-5 space-y-4">
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-slate-950 border border-slate-800 p-4 text-white space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{outputVideoUrl ? 'Master 5s Cinema Output' : 'Director Monitor (24fps)'}</span>
                </div>
                {!outputVideoUrl && (
                  <button
                    type="button"
                    onClick={togglePlayPreview}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    {isPreviewPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Monitor</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play 5s Shot</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="w-full rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center max-h-[520px]">
                {outputVideoUrl ? (
                  outputExt === 'gif' ? (
                    <img
                      src={outputVideoUrl}
                      alt="Generated HD Cinematic GIF"
                      className="w-full max-h-[500px] object-contain bg-black"
                    />
                  ) : (
                    <video
                      src={outputVideoUrl}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="w-full max-h-[500px] object-contain bg-black"
                    />
                  )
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
                      <span>Download 5s {outputExt.toUpperCase()}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
                        setOutputVideoUrl('');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Edit Shot
                    </button>
                  </div>
                </div>
              )}
            </section>

            {outputVideoUrl && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-cinematic-video-maker"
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
