import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Clapperboard,
  Copy,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  ArtSceneTheme,
  CameraMotionMode,
  STORY_ART_SCENE_OPTIONS,
  STORY_GENRE_OPTIONS,
  STORY_STARTER_PROMPTS,
  STORY_VOICE_OPTIONS,
  SlideTransitionMode,
  StoryAspectRatio,
  StoryGenre,
  StoryLanguage,
  StorySceneItem,
  StoryStoryboardPlan,
  StorySubtitleMode,
  StoryVoiceName,
  generateStoryNarrationApi,
  generateStoryboardApi,
} from '../../services/storyVideoService';
import {
  StoryExportResult,
  buildStorySrtFile,
  exportStorySlideshowVideo,
  getStoryCanvasSize,
  preloadStoryImages,
  renderStorySceneFrame,
} from '../../utils/storyVideoRenderer';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiStoryToVideoToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const LANG_OPTIONS: { id: StoryLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

const SCENE_COUNTS: (4 | 5 | 6 | 8)[] = [4, 5, 6, 8];

export const AiStoryToVideoTool: React.FC<AiStoryToVideoToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-story-to-video')!,
    []
  );

  const [storyPrompt, setStoryPrompt] = useState('');
  const [language, setLanguage] = useState<StoryLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [genre, setGenre] = useState<StoryGenre>('moral');
  const [sceneCount, setSceneCount] = useState<4 | 5 | 6 | 8>(5);
  const [voiceName, setVoiceName] = useState<StoryVoiceName>('Charon');

  const [aspectRatio, setAspectRatio] = useState<StoryAspectRatio>('16:9');
  const [subtitleMode, setSubtitleMode] = useState<StorySubtitleMode>('chapter-and-subtitles');
  const [exportQuality, setExportQuality] = useState<'720p' | '1080p'>('720p');
  const [includeMusic, setIncludeMusic] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.2);

  const [plan, setPlan] = useState<StoryStoryboardPlan | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const [isBusy, setIsBusy] = useState(false);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelinePercent, setPipelinePercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);

  const [exportResult, setExportResult] = useState<StoryExportResult | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const customImageUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
      customImageUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      if (previewAudioRef.current) previewAudioRef.current.pause();
      abortControllerRef.current?.abort();
    };
  }, [exportedVideoUrl]);

  useEffect(() => {
    if (!plan) return;
    let mounted = true;
    void preloadStoryImages(plan.scenes).then((imgMap) => {
      if (mounted) loadedImagesRef.current = imgMap;
    });
    return () => {
      mounted = false;
    };
  }, [plan]);

  const totalDurationSec = useMemo(() => {
    if (!plan) return 0;
    return plan.scenes.reduce((sum, s) => sum + Math.max(2, s.durationSec || 5), 0);
  }, [plan]);

  const hasNarrationAudio = useMemo(
    () => Boolean(plan && plan.scenes.length > 0 && plan.scenes.every((s) => Boolean(s.audioBase64))),
    [plan]
  );

  const drawFrameAt = useCallback(
    (sceneIdx: number, localTimeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas || !plan || !plan.scenes[sceneIdx]) return;
      const { width, height } = getStoryCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const scene = plan.scenes[sceneIdx];
      const nextScene =
        sceneIdx + 1 < plan.scenes.length ? plan.scenes[sceneIdx + 1] : undefined;

      renderStorySceneFrame({
        ctx,
        width,
        height,
        scene,
        nextScene,
        sceneIndex: sceneIdx,
        totalScenes: plan.scenes.length,
        sceneLocalTimeSec: localTimeSec,
        sceneDurationSec: Math.max(2, scene.durationSec || 5),
        subtitleMode,
        loadedImages: loadedImagesRef.current,
      });
    },
    [aspectRatio, plan, subtitleMode]
  );

  useEffect(() => {
    if (!plan || isPlayingPreview) return;
    const safeIdx = Math.min(activeSceneIdx, Math.max(0, plan.scenes.length - 1));
    const sc = plan.scenes[safeIdx];
    if (!sc) return;
    drawFrameAt(safeIdx, Math.min(1.4, (sc.durationSec || 5) * 0.3));
  }, [activeSceneIdx, aspectRatio, drawFrameAt, isPlayingPreview, plan, subtitleMode]);

  useEffect(() => {
    if (!isPlayingPreview || !plan || plan.scenes.length === 0) return;

    let cancelled = false;
    let rafId = 0;

    const runPreview = async () => {
      for (let i = activeSceneIdx; i < plan.scenes.length; i++) {
        if (cancelled) break;
        setActiveSceneIdx(i);
        const scene = plan.scenes[i];
        const dur = Math.max(2, scene.durationSec || 5);

        if (previewAudioRef.current) {
          previewAudioRef.current.pause();
          previewAudioRef.current = null;
        }
        if (scene.audioBase64) {
          const audio = new Audio(`data:audio/wav;base64,${scene.audioBase64}`);
          previewAudioRef.current = audio;
          void audio.play().catch(() => undefined);
        }

        const startWall = performance.now();
        await new Promise<void>((resolve) => {
          const tick = () => {
            if (cancelled) {
              resolve();
              return;
            }
            const elapsed = (performance.now() - startWall) / 1000;
            drawFrameAt(i, Math.min(dur, elapsed));
            if (elapsed >= dur) {
              resolve();
              return;
            }
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        });
      }
      if (!cancelled) {
        setIsPlayingPreview(false);
        setActiveSceneIdx(0);
      }
    };

    void runPreview();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, [activeSceneIdx, drawFrameAt, isPlayingPreview, plan]);

  const clearExportedVideo = () => {
    if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
    setExportedVideoUrl('');
    setExportResult(null);
  };

  useToolSampleLoader('/ai-story-to-video', () => {
    const lang: StoryLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const preset =
      STORY_STARTER_PROMPTS.find((p) => p.language === lang) || STORY_STARTER_PROMPTS[0];
    setIsPlayingPreview(false);
    clearExportedVideo();
    setStoryPrompt(preset.prompt);
    setLanguage(preset.language);
    setGenre(preset.genre);
    setErrorMessage(null);
  });

  const handleGenerateStoryboardOnly = async (): Promise<StoryStoryboardPlan | null> => {
    if (storyPrompt.trim().length < 10) {
      setErrorMessage('Please enter a story idea (at least 10 characters) or pick a starter story.');
      return null;
    }

    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Drafting story arc, visual scenes & narration...');
    setPipelinePercent(22);

    try {
      const nextPlan = await generateStoryboardApi({
        storyPrompt: storyPrompt.trim(),
        language,
        genre,
        sceneCount,
      });
      setPlan(nextPlan);
      setActiveSceneIdx(0);
      setPipelinePercent(100);
      setPipelineStage(null);
      return nextPlan;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate storyboard.');
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const synthesizeNarrationForPlan = async (
    targetPlan: StoryStoryboardPlan
  ): Promise<StoryStoryboardPlan | null> => {
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage(`Recording AI narration with ${voiceName}...`);
    setPipelinePercent(55);

    try {
      const { clips } = await generateStoryNarrationApi({
        scenes: targetPlan.scenes.map((s) => ({
          sceneNumber: s.sceneNumber,
          text: s.narration,
        })),
        voiceName,
        language,
        genre,
      });

      const clipMap = new Map(clips.map((c) => [c.sceneNumber, c]));
      const updatedPlan: StoryStoryboardPlan = {
        ...targetPlan,
        scenes: targetPlan.scenes.map((sc) => {
          const clip = clipMap.get(sc.sceneNumber);
          if (!clip) return sc;
          return {
            ...sc,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.45).toFixed(2))),
          };
        }),
      };

      setPlan(updatedPlan);
      setPipelinePercent(100);
      setPipelineStage(null);
      return updatedPlan;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to generate narration.');
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const runSlideshowExport = async (targetPlan: StoryStoryboardPlan) => {
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await exportStorySlideshowVideo({
        scenes: targetPlan.scenes,
        aspectRatio,
        quality: exportQuality,
        subtitleMode,
        musicMood: targetPlan.musicMood,
        includeMusic,
        musicVolume,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(p.percent);
          setPipelineStage(p.stage);
        },
      });
      const url = URL.createObjectURL(res.blob);
      setExportResult(res);
      setExportedVideoUrl(url);
      setPipelineStage(null);
      setPipelinePercent(100);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to export animated story slideshow.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const handleAutoBuildStoryVideo = async () => {
    if (storyPrompt.trim().length < 10) {
      setErrorMessage('Please enter a story idea (at least 10 characters) or pick a starter story.');
      return;
    }
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);

    try {
      setPipelineStage('1/3 · Crafting visual storyboard & chapters...');
      setPipelinePercent(18);
      const createdPlan = await generateStoryboardApi({
        storyPrompt: storyPrompt.trim(),
        language,
        genre,
        sceneCount,
      });
      setPlan(createdPlan);
      setActiveSceneIdx(0);

      setPipelineStage(`2/3 · Generating ${voiceName} story narration...`);
      setPipelinePercent(48);
      const { clips } = await generateStoryNarrationApi({
        scenes: createdPlan.scenes.map((s) => ({
          sceneNumber: s.sceneNumber,
          text: s.narration,
        })),
        voiceName,
        language,
        genre,
      });

      const clipMap = new Map(clips.map((c) => [c.sceneNumber, c]));
      const voicedPlan: StoryStoryboardPlan = {
        ...createdPlan,
        scenes: createdPlan.scenes.map((sc) => {
          const clip = clipMap.get(sc.sceneNumber);
          if (!clip) return sc;
          return {
            ...sc,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.45).toFixed(2))),
          };
        }),
      };
      setPlan(voicedPlan);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const result = await exportStorySlideshowVideo({
        scenes: voicedPlan.scenes,
        aspectRatio,
        quality: exportQuality,
        subtitleMode,
        musicMood: voicedPlan.musicMood,
        includeMusic,
        musicVolume,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(Math.max(60, Math.round(60 + p.percent * 0.4)));
          setPipelineStage(`3/3 · ${p.stage}`);
        },
      });
      const url = URL.createObjectURL(result.blob);
      setExportResult(result);
      setExportedVideoUrl(url);
      setPipelineStage(null);
      setPipelinePercent(100);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMessage(err instanceof Error ? err.message : 'Story video pipeline failed.');
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const updateScene = (sceneNumber: number, patch: Partial<StorySceneItem>) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        scenes: prev.scenes.map((sc) =>
          sc.sceneNumber === sceneNumber ? { ...sc, ...patch } : sc
        ),
      };
    });
  };

  const handleUploadSceneArtwork = (sceneNumber: number, file: File | null) => {
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    customImageUrlsRef.current.push(objUrl);
    updateScene(sceneNumber, { customImageUrl: objUrl });
  };

  const playSingleSceneAudio = (scene: StorySceneItem) => {
    if (!scene.audioBase64) return;
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    const audio = new Audio(`data:audio/wav;base64,${scene.audioBase64}`);
    previewAudioRef.current = audio;
    void audio.play().catch(() => undefined);
  };

  const handleDownloadVideo = () => {
    if (!exportResult || !exportedVideoUrl) return;
    const safeSlug = (plan?.storyTitle || 'sadhanbox-story')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 38);
    const a = document.createElement('a');
    a.href = exportedVideoUrl;
    a.download = `${safeSlug || 'story-video'}.${exportResult.extension}`;
    a.click();
    onToolDownload();
  };

  const handleDownloadStoryboardSrt = () => {
    if (!plan) return;
    const srt = buildStorySrtFile(plan.scenes);
    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'story-subtitles.srt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyFullStory = async () => {
    if (!plan) return;
    const lines = [
      plan.storyTitle,
      plan.logline ? `Premise: ${plan.logline}` : '',
      '',
      ...plan.scenes.map(
        (sc) =>
          `Scene ${sc.sceneNumber} (${sc.chapterTitle}):\nVisual: ${sc.visualDirection}\nNarration: ${sc.narration}`
      ),
      plan.moralOrTakeaway ? `\nMoral / Takeaway: ${plan.moralOrTakeaway}` : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      setErrorMessage('Unable to copy story text to clipboard.');
    }
  };

  const previewAspectClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-[270px]'
      : aspectRatio === '1:1'
        ? 'aspect-square max-w-[340px]'
        : 'aspect-video max-w-full';

  return (
    <ToolShell
      route="/ai-story-to-video"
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
            <strong>Gemini API Key Required:</strong> Configure{' '}
            <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> on
            the server to generate AI storyboards and multi-scene narration. Browser artwork
            themes, scene editing, and video export work locally.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Story Prompt + Visual Storyboard Builder */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* Step 1: Story Prompt & Director Controls */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>01. Story Prompt &amp; Narrator Setup</span>
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Marathi · हिंदी · English
              </span>
            </div>

            {/* Starter Story Presets */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-600">
                Try a starter story prompt:
              </div>
              <div className="flex flex-wrap gap-2">
                {STORY_STARTER_PROMPTS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setStoryPrompt(preset.prompt);
                      setLanguage(preset.language);
                      setGenre(preset.genre);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/60 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="story-prompt-input"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Write your story idea, plot, or moral tale
              </label>
              <textarea
                id="story-prompt-input"
                rows={3}
                value={storyPrompt}
                onChange={(e) => setStoryPrompt(e.target.value)}
                disabled={isBusy}
                placeholder="Example: A young potter in a quiet Konkan village invents water-saving clay lamps before Diwali..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>

            {/* Selectors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <span className="block text-xs font-bold text-slate-700 mb-1.5">
                  Story Language
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setLanguage(opt.id)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer truncate ${
                        language === opt.id
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.id === 'mr' ? 'मराठी' : opt.id === 'hi' ? 'हिंदी' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-slate-700 mb-1.5">
                  Scenes in Storyboard
                </span>
                <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
                  {SCENE_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setSceneCount(cnt)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        sceneCount === cnt
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="story-genre-select"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Story Genre
                </label>
                <select
                  id="story-genre-select"
                  value={genre}
                  disabled={isBusy}
                  onChange={(e) => setGenre(e.target.value as StoryGenre)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {STORY_GENRE_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="story-voice-select"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  AI Storyteller Voice
                </label>
                <select
                  id="story-voice-select"
                  value={voiceName}
                  disabled={isBusy}
                  onChange={(e) => setVoiceName(e.target.value as StoryVoiceName)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {STORY_VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleAutoBuildStoryVideo()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-3 px-4 shadow-sm cursor-pointer whitespace-nowrap transition-transform active:scale-[0.99]"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Auto-Build Storyboard + Voice + Video</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleGenerateStoryboardOnly()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-800 font-bold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
              >
                <Clapperboard className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>Storyboard Only</span>
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="break-words">{errorMessage}</span>
            </div>
          )}

          {pipelineStage && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-indigo-900">
                <span className="truncate">{pipelineStage}</span>
                <span className="tabular-nums shrink-0">{pipelinePercent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-indigo-200/70 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-200"
                  style={{ width: `${pipelinePercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Step 2: Scene-by-Scene Visual Storyboard Editor */}
          {plan && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs font-semibold text-indigo-700">
                      02. Visual Storyboard · {plan.scenes.length} Scenes ·{' '}
                      <span className="tabular-nums">{totalDurationSec.toFixed(1)}s</span>
                    </div>
                    <input
                      type="text"
                      value={plan.storyTitle}
                      onChange={(e) =>
                        setPlan((prev) => (prev ? { ...prev, storyTitle: e.target.value } : prev))
                      }
                      aria-label="Story title"
                      className="w-full text-base sm:text-lg font-extrabold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none py-0.5"
                    />
                    {plan.logline && (
                      <p className="text-xs text-slate-600 leading-relaxed">{plan.logline}</p>
                    )}
                    {plan.moralOrTakeaway && (
                      <p className="text-xs font-semibold text-emerald-700 pt-0.5">
                        Takeaway: {plan.moralOrTakeaway}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyFullStory()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      {copiedScript ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedScript ? 'Copied' : 'Copy Script'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadStoryboardSrt}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download .SRT</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    Edit any scene narration or scene artwork below, then synthesize audio or export MP4.
                  </span>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void synthesizeNarrationForPlan(plan)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-indigo-800 cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hasNarrationAudio ? 'Re-Record Voiceover' : 'Generate AI Voiceover'}</span>
                  </button>
                </div>
              </div>

              {/* Scene Cards */}
              <div className="space-y-3">
                {plan.scenes.map((scene, idx) => {
                  const isActive = idx === activeSceneIdx;
                  return (
                    <div
                      key={scene.sceneNumber}
                      onClick={() => {
                        if (!isPlayingPreview) setActiveSceneIdx(idx);
                      }}
                      className={`rounded-2xl border p-4 transition-colors cursor-pointer space-y-3 ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-50/35'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className="w-7 h-7 rounded-lg text-xs font-extrabold text-white flex items-center justify-center shrink-0 tabular-nums"
                            style={{
                              background: `linear-gradient(135deg, ${scene.skyTopHex}, ${scene.skyBottomHex})`,
                            }}
                          >
                            {scene.sceneNumber}
                          </span>
                          <input
                            type="text"
                            value={scene.chapterTitle}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateScene(scene.sceneNumber, { chapterTitle: e.target.value })
                            }
                            aria-label={`Scene ${scene.sceneNumber} chapter title`}
                            className="flex-1 min-w-0 text-sm font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            {scene.durationSec.toFixed(1)}s
                          </span>
                          {scene.audioBase64 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                playSingleSceneAudio(scene);
                              }}
                              aria-label={`Play scene ${scene.sceneNumber} narration`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Voice</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 leading-relaxed">
                        <span className="font-bold text-slate-700">Visual Direction:</span>{' '}
                        {scene.visualDirection}
                        {scene.characterFocus ? ` · Focus: ${scene.characterFocus}` : ''}
                      </div>

                      <textarea
                        rows={2}
                        value={scene.narration}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          updateScene(scene.sceneNumber, { narration: e.target.value })
                        }
                        aria-label={`Scene ${scene.sceneNumber} narration`}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />

                      <div
                        className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={scene.artScene}
                          aria-label={`Scene ${scene.sceneNumber} backdrop`}
                          onChange={(e) =>
                            updateScene(scene.sceneNumber, {
                              artScene: e.target.value as ArtSceneTheme,
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          {STORY_ART_SCENE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              Scene: {opt.label}
                            </option>
                          ))}
                        </select>

                        <select
                          value={scene.cameraMotion}
                          aria-label={`Scene ${scene.sceneNumber} camera motion`}
                          onChange={(e) =>
                            updateScene(scene.sceneNumber, {
                              cameraMotion: e.target.value as CameraMotionMode,
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <option value="zoom-in">Camera: Slow Zoom In</option>
                          <option value="zoom-out">Camera: Zoom Out</option>
                          <option value="pan-left">Camera: Pan Left</option>
                          <option value="pan-right">Camera: Pan Right</option>
                        </select>

                        <select
                          value={scene.transition}
                          aria-label={`Scene ${scene.sceneNumber} transition`}
                          onChange={(e) =>
                            updateScene(scene.sceneNumber, {
                              transition: e.target.value as SlideTransitionMode,
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <option value="crossfade">Transition: Crossfade</option>
                          <option value="slide-left">Transition: Slide</option>
                          <option value="zoom-dissolve">Transition: Zoom Dissolve</option>
                        </select>
                      </div>

                      <div
                        className="flex flex-wrap items-center justify-between gap-2 text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                            <span>
                              {scene.customImageUrl ? 'Replace Scene Image' : 'Upload Custom Image'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleUploadSceneArtwork(
                                  scene.sceneNumber,
                                  e.target.files?.[0] || null
                                )
                              }
                            />
                          </label>
                          {scene.customImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                updateScene(scene.sceneNumber, { customImageUrl: undefined })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Use Illustrated Art</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-slate-600">
                          <ImageIcon className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          <span>
                            {scene.customImageUrl ? 'Custom Photo Active' : 'Illustrated World'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Cinema Player & Slideshow Export */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4 min-w-0">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>Story Slideshow Preview</span>
              </h2>
              {plan && (
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  {totalDurationSec.toFixed(1)}s · {aspectRatio}
                </span>
              )}
            </div>

            {exportedVideoUrl && exportResult ? (
              <div className="space-y-3">
                <video
                  src={exportedVideoUrl}
                  controls
                  playsInline
                  className="w-full rounded-xl bg-slate-950 max-h-[360px] mx-auto"
                />

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadVideo}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Download {exportResult.extension.toUpperCase()} ({exportResult.width}×
                      {exportResult.height})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={clearExportedVideo}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    Back to Live Preview
                  </button>
                </div>

                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/ai-story-to-video"
                  toolTitle={plan?.storyTitle || 'AI Story Slideshow Video'}
                  fileSizeBytes={exportResult.blob.size}
                  detailText={`${exportResult.durationSec.toFixed(1)}s ${exportResult.extension.toUpperCase()}`}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-full rounded-2xl bg-[#070B16] p-3 flex items-center justify-center min-h-[220px]">
                  {plan ? (
                    <canvas
                      ref={previewCanvasRef}
                      className={`w-full ${previewAspectClass} rounded-xl shadow-lg bg-slate-950`}
                    />
                  ) : (
                    <div className="text-center space-y-2 py-8 px-4">
                      <Clapperboard
                        className="w-10 h-10 text-indigo-400 mx-auto"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-bold text-white">
                        Your animated story preview appears here
                      </p>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        Enter a story prompt on the left and click Auto-Build to generate illustrated scenes, narration, and MP4 slideshow export.
                      </p>
                    </div>
                  )}
                </div>

                {plan && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlayingPreview((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      {isPlayingPreview ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause Story</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Play Storyboard</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1 overflow-x-auto max-w-full">
                      {plan.scenes.map((s, idx) => (
                        <button
                          key={s.sceneNumber}
                          type="button"
                          onClick={() => {
                            setIsPlayingPreview(false);
                            setActiveSceneIdx(idx);
                          }}
                          className={`w-7 h-7 rounded-lg text-xs font-bold tabular-nums cursor-pointer shrink-0 ${
                            idx === activeSceneIdx
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {s.sceneNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Slideshow Export Settings */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>Slideshow Export Settings</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(['16:9', '9:16', '1:1'] as StoryAspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                      aspectRatio === ratio
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ratio === '16:9'
                      ? '16:9 YouTube'
                      : ratio === '9:16'
                        ? '9:16 Reels'
                        : '1:1 Square'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="story-subtitles-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Captions &amp; Chapters
                  </label>
                  <select
                    id="story-subtitles-select"
                    value={subtitleMode}
                    disabled={isBusy}
                    onChange={(e) => setSubtitleMode(e.target.value as StorySubtitleMode)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <option value="chapter-and-subtitles">Chapter + Subtitles</option>
                    <option value="cinema-subtitles">Subtitles Only</option>
                    <option value="none">Clean Visuals Only</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="story-quality-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Resolution
                  </label>
                  <select
                    id="story-quality-select"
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

              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMusic}
                    onChange={(e) => setIncludeMusic(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <Music className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>Ambient Story Score</span>
                </label>

                {includeMusic && (
                  <input
                    type="range"
                    min={0.05}
                    max={0.45}
                    step={0.05}
                    value={musicVolume}
                    aria-label="Story soundtrack volume"
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-24 accent-indigo-600"
                  />
                )}
              </div>

              <button
                type="button"
                disabled={isBusy || !plan}
                onClick={() => plan && void runSlideshowExport(plan)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Export Animated Slideshow MP4</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
