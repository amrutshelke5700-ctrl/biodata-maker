import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Languages,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  RefreshCw,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Volume2,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  CaptionStyleMode,
  FACELESS_API_TIMEOUT_MS,
  FACELESS_AUTO_TTS_BUDGET_MS,
  FACELESS_IMAGE_TIMEOUT_MS,
  FACELESS_TOPIC_PRESETS,
  FACELESS_VOICE_OPTIONS,
  FacelessAspectRatio,
  FacelessLanguage,
  FacelessSceneItem,
  FacelessTone,
  FacelessVideoPlan,
  FacelessVoiceName,
  buildFacelessPollinationsUrl,
  buildLocalFallbackFacelessPlan,
  estimateNarrationDurationSec,
  fetchFacelessSceneImageUrl,
  generateFacelessPlanApi,
  generateFacelessTtsApi,
  speakSceneWithBrowserSpeech,
  stopBrowserSpeech,
} from '../../services/facelessVideoService';
import {
  FacelessExportResult,
  exportFacelessVideo,
  getFacelessCanvasSize,
  preloadSceneImages,
  renderFacelessSceneFrame,
} from '../../utils/facelessVideoRenderer';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiFacelessVideoMakerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const LANG_OPTIONS: { id: FacelessLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

const TONE_OPTIONS: { id: FacelessTone; label: string }[] = [
  { id: 'educational', label: 'Educational' },
  { id: 'motivational', label: 'Motivational' },
  { id: 'story', label: 'Storytelling' },
  { id: 'promo', label: 'Promo / Ad' },
];

export const AiFacelessVideoMakerTool: React.FC<AiFacelessVideoMakerToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-faceless-video-maker')!,
    []
  );

  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState<FacelessLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [tone, setTone] = useState<FacelessTone>('educational');
  const [durationTargetSec, setDurationTargetSec] = useState<20 | 30 | 45>(30);
  const [aspectRatio, setAspectRatio] = useState<FacelessAspectRatio>('9:16');
  const [voiceName, setVoiceName] = useState<FacelessVoiceName>('Kore');
  const [captionStyle, setCaptionStyle] = useState<CaptionStyleMode>('highlight-box');
  const [exportQuality, setExportQuality] = useState<'720p' | '1080p'>('720p');
  const [includeAmbientMusic, setIncludeAmbientMusic] = useState(true);
  const [ambientMusicVolume, setAmbientMusicVolume] = useState(0.18);

  const [plan, setPlan] = useState<FacelessVideoPlan | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelinePercent, setPipelinePercent] = useState<number>(0);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);

  const [exportResult, setExportResult] = useState<FacelessExportResult | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string>('');
  const [copiedMeta, setCopiedMeta] = useState(false);
  const [regeneratingScenes, setRegeneratingScenes] = useState<Record<number, boolean>>({});

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const customImageUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
    };
  }, [exportedVideoUrl]);

  useEffect(() => {
    return () => {
      customImageUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      stopBrowserSpeech();
      abortControllerRef.current?.abort();
    };
  }, []);

  // Preload custom or Pollinations scene images whenever scenes change
  useEffect(() => {
    if (!plan) return;
    let active = true;
    void preloadSceneImages(plan.scenes).then((map) => {
      if (!active) return;
      loadedImagesRef.current = map;
      const canvas = previewCanvasRef.current;
      const safeIdx = Math.min(activeSceneIdx, Math.max(0, plan.scenes.length - 1));
      const scene = plan.scenes[safeIdx];
      if (!canvas || !scene) return;
      const { width, height } = getFacelessCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      renderFacelessSceneFrame({
        ctx,
        width,
        height,
        scene,
        sceneIndex: safeIdx,
        totalScenes: plan.scenes.length,
        sceneLocalTimeSec: Math.min(1.2, (scene.durationSec || 4) * 0.35),
        sceneDurationSec: Math.max(1.5, scene.durationSec || 4),
        captionStyle,
        loadedImages: map,
      });
    });
    return () => {
      active = false;
    };
  }, [plan, activeSceneIdx, aspectRatio, captionStyle]);

  const totalDurationSec = useMemo(() => {
    if (!plan) return 0;
    return plan.scenes.reduce((acc, s) => acc + Math.max(1.5, s.durationSec || 4), 0);
  }, [plan]);

  const hasVoiceoverReady = useMemo(
    () => Boolean(plan && plan.scenes.length > 0 && plan.scenes.every((s) => Boolean(s.audioBase64))),
    [plan]
  );

  // Render static or animated live Canvas preview
  const drawPreviewAt = useCallback(
    (sceneIdx: number, localTimeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas || !plan || !plan.scenes[sceneIdx]) return;
      const { width, height } = getFacelessCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const scene = plan.scenes[sceneIdx];
      renderFacelessSceneFrame({
        ctx,
        width,
        height,
        scene,
        sceneIndex: sceneIdx,
        totalScenes: plan.scenes.length,
        sceneLocalTimeSec: localTimeSec,
        sceneDurationSec: Math.max(1.5, scene.durationSec || 4),
        captionStyle,
        loadedImages: loadedImagesRef.current,
      });
    },
    [aspectRatio, captionStyle, plan]
  );

  useEffect(() => {
    if (!plan || isPlayingPreview) return;
    const safeIdx = Math.min(activeSceneIdx, Math.max(0, plan.scenes.length - 1));
    const scene = plan.scenes[safeIdx];
    if (!scene) return;
    drawPreviewAt(safeIdx, Math.min(1.2, (scene.durationSec || 4) * 0.35));
  }, [activeSceneIdx, captionStyle, aspectRatio, drawPreviewAt, isPlayingPreview, plan]);

  // Animated Canvas + Audio Preview playback loop
  useEffect(() => {
    if (!isPlayingPreview || !plan || plan.scenes.length === 0) return;

    let cancelled = false;
    let rafId = 0;

    const playSequence = async () => {
      for (let i = activeSceneIdx; i < plan.scenes.length; i++) {
        if (cancelled) break;
        setActiveSceneIdx(i);
        const scene = plan.scenes[i];
        const dur = Math.max(1.5, scene.durationSec || 4);

        if (previewAudioRef.current) {
          previewAudioRef.current.pause();
          previewAudioRef.current = null;
        }
        stopBrowserSpeech();
        if (scene.audioBase64) {
          const audio = new Audio(`data:audio/wav;base64,${scene.audioBase64}`);
          previewAudioRef.current = audio;
          void audio.play().catch(() => undefined);
        } else {
          speakSceneWithBrowserSpeech(scene.narration, language);
        }

        const startMs = performance.now();
        await new Promise<void>((resolve) => {
          const step = () => {
            if (cancelled) {
              resolve();
              return;
            }
            const elapsed = (performance.now() - startMs) / 1000;
            drawPreviewAt(i, Math.min(dur, elapsed));
            if (elapsed >= dur) {
              resolve();
              return;
            }
            rafId = requestAnimationFrame(step);
          };
          rafId = requestAnimationFrame(step);
        });
      }

      if (!cancelled) {
        stopBrowserSpeech();
        setIsPlayingPreview(false);
        setActiveSceneIdx(0);
      }
    };

    void playSequence();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      stopBrowserSpeech();
    };
  }, [isPlayingPreview, plan, activeSceneIdx, drawPreviewAt, language]);

  const clearExportedVideo = () => {
    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
    }
    setExportedVideoUrl('');
    setExportResult(null);
  };

  useToolSampleLoader('/ai-faceless-video-maker', () => {
    const lang: FacelessLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const preset =
      FACELESS_TOPIC_PRESETS.find((p) => p.language === lang) || FACELESS_TOPIC_PRESETS[0];
    setIsPlayingPreview(false);
    clearExportedVideo();
    setTopic(preset.topic);
    setLanguage(preset.language);
    setTone(preset.tone);
    setErrorMessage(null);
  });

  const resolveSceneImagePrompt = useCallback(
    (scene: FacelessSceneItem, topicHint: string): string => {
      const raw = (scene.imagePrompt || scene.visualCue || scene.visualHeadline || topicHint).trim();
      const asciiOnly = raw
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (asciiOnly.length >= 6) return asciiOnly;
      return `cinematic atmospheric reel scene ${scene.sceneNumber}, moody studio lighting, vibrant depth, ${topicHint.slice(0, 60)}`;
    },
    []
  );

  const loadPollinationsForScenes = useCallback(
    async (
      scenes: FacelessSceneItem[],
      targetAspectRatio: FacelessAspectRatio,
      topicHint: string,
      onSceneLoaded?: (sceneIdx: number, updatedScene: FacelessSceneItem) => void
    ): Promise<FacelessSceneItem[]> => {
      return Promise.all(
        scenes.map(async (scene, idx) => {
          const promptText = resolveSceneImagePrompt(scene, topicHint);
          const remoteUrl =
            scene.pollinationsRemoteUrl || buildFacelessPollinationsUrl(promptText, targetAspectRatio);

          if (scene.customImageUrl || scene.pollinationsImageUrl) {
            return {
              ...scene,
              imagePrompt: promptText,
              pollinationsRemoteUrl: remoteUrl,
              imageStatus: 'ready' as const,
            };
          }

          const { objectUrl } = await fetchFacelessSceneImageUrl(
            promptText,
            targetAspectRatio,
            undefined,
            FACELESS_IMAGE_TIMEOUT_MS
          );

          if (objectUrl) {
            customImageUrlsRef.current.push(objectUrl);
            const updated: FacelessSceneItem = {
              ...scene,
              imagePrompt: promptText,
              pollinationsImageUrl: objectUrl,
              pollinationsRemoteUrl: remoteUrl,
              imageStatus: 'ready',
            };
            onSceneLoaded?.(idx, updated);
            return updated;
          }

          const fallbackScene: FacelessSceneItem = {
            ...scene,
            imagePrompt: promptText,
            pollinationsRemoteUrl: undefined,
            imageStatus: 'fallback',
          };
          onSceneLoaded?.(idx, fallbackScene);
          return fallbackScene;
        })
      );
    },
    [resolveSceneImagePrompt]
  );

  const handleRegenerateSceneImage = async (idx: number) => {
    if (!plan || !plan.scenes[idx]) return;
    const targetScene = plan.scenes[idx];
    const promptText = resolveSceneImagePrompt(targetScene, topic.trim() || plan.videoTitle);

    setRegeneratingScenes((prev) => ({ ...prev, [idx]: true }));
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        scenes: prev.scenes.map((sc, sIdx) =>
          sIdx === idx ? { ...sc, imageStatus: 'loading' } : sc
        ),
      };
    });

    try {
      const freshSeed = Math.floor((Date.now() % 100000) + idx * 37 + Math.random() * 999);
      const { objectUrl, remoteUrl } = await fetchFacelessSceneImageUrl(
        promptText,
        aspectRatio,
        freshSeed,
        FACELESS_IMAGE_TIMEOUT_MS
      );

      if (objectUrl) {
        customImageUrlsRef.current.push(objectUrl);
        setPlan((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            scenes: prev.scenes.map((sc, sIdx) =>
              sIdx === idx
                ? {
                    ...sc,
                    imagePrompt: promptText,
                    customImageUrl: undefined,
                    pollinationsImageUrl: objectUrl,
                    pollinationsRemoteUrl: remoteUrl,
                    imageStatus: 'ready',
                  }
                : sc
            ),
          };
        });
        setActiveSceneIdx(idx);
      } else {
        setPlan((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            scenes: prev.scenes.map((sc, sIdx) =>
              sIdx === idx
                ? {
                    ...sc,
                    imageStatus: sc.customImageUrl || sc.pollinationsImageUrl ? 'ready' : 'fallback',
                  }
                : sc
            ),
          };
        });
      }
    } finally {
      setRegeneratingScenes((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const handleGenerateScriptOnly = async (): Promise<FacelessVideoPlan | null> => {
    if (topic.trim().length < 3) {
      setErrorMessage('Please enter a video topic (at least 3 characters) or pick a starter idea.');
      return null;
    }

    setErrorMessage(null);
    setInfoNotice(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Step 1/1 · Writing scenes & narration with Gemini AI...');
    setPipelinePercent(25);

    try {
      let pacedPlan: FacelessVideoPlan;
      try {
        const generated = await generateFacelessPlanApi(
          {
            topic: topic.trim(),
            language,
            tone,
            durationTargetSec,
          },
          { timeoutMs: FACELESS_API_TIMEOUT_MS }
        );
        pacedPlan = {
          ...generated,
          scenes: generated.scenes.map((sc) => ({
            ...sc,
            durationSec: estimateNarrationDurationSec(sc.narration),
          })),
        };
      } catch {
        pacedPlan = buildLocalFallbackFacelessPlan({
          topic: topic.trim(),
          language,
          tone,
        });
        setInfoNotice(
          'AI server is experiencing temporary high demand — built a clean 4-scene script locally with Pollinations AI visuals and browser Web Speech preview.'
        );
      }

      const loadingPlan: FacelessVideoPlan = {
        ...pacedPlan,
        scenes: pacedPlan.scenes.map((sc) => ({
          ...sc,
          imagePrompt: resolveSceneImagePrompt(sc, topic.trim()),
          imageStatus: sc.customImageUrl || sc.pollinationsImageUrl ? 'ready' : 'loading',
        })),
      };
      setPlan(loadingPlan);
      setActiveSceneIdx(0);
      setPipelineStage(null);
      setPipelinePercent(0);

      // Load Pollinations 9:16 AI images directly in the browser (8s timeout per scene)
      void loadPollinationsForScenes(
        loadingPlan.scenes,
        aspectRatio,
        topic.trim(),
        (sceneIdx, updatedScene) => {
          setPlan((prev) => {
            if (!prev || prev.videoTitle !== loadingPlan.videoTitle) return prev;
            return {
              ...prev,
              scenes: prev.scenes.map((sc, i) =>
                i === sceneIdx && !sc.customImageUrl
                  ? {
                      ...sc,
                      imagePrompt: updatedScene.imagePrompt,
                      pollinationsImageUrl: updatedScene.pollinationsImageUrl,
                      pollinationsRemoteUrl: updatedScene.pollinationsRemoteUrl,
                      imageStatus: updatedScene.imageStatus,
                    }
                  : sc
              ),
            };
          });
        }
      );

      return loadingPlan;
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateVoiceoverOnly = async (
    targetPlan?: FacelessVideoPlan
  ): Promise<FacelessVideoPlan | null> => {
    const activePlan = targetPlan || plan;
    if (!activePlan || activePlan.scenes.length === 0) return null;

    setErrorMessage(null);
    setInfoNotice(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Synthesizing natural Gemini AI voiceover for all scenes...');
    setPipelinePercent(45);

    try {
      const ttsRes = await generateFacelessTtsApi(
        {
          scenes: activePlan.scenes.map((s) => ({
            sceneNumber: s.sceneNumber,
            text: s.narration,
          })),
          voiceName,
          language,
          tone,
        },
        { timeoutMs: FACELESS_API_TIMEOUT_MS }
      );

      const clipMap = new Map(ttsRes.clips.map((c) => [c.sceneNumber, c]));
      const updatedScenes: FacelessSceneItem[] = activePlan.scenes.map((scene) => {
        const clip = clipMap.get(scene.sceneNumber);
        if (!clip) return scene;
        return {
          ...scene,
          audioBase64: clip.audioBase64,
          audioMimeType: clip.mimeType,
          durationSec: clip.durationSec,
        };
      });

      const updatedPlan: FacelessVideoPlan = {
        ...activePlan,
        voiceSource: 'gemini-tts',
        scenes: updatedScenes,
      };
      setPlan(updatedPlan);
      setPipelineStage(null);
      setPipelinePercent(0);
      return updatedPlan;
    } catch {
      const fallbackPlan: FacelessVideoPlan = {
        ...activePlan,
        voiceSource: 'browser-speech',
        scenes: activePlan.scenes.map((sc) => ({
          ...sc,
          durationSec: estimateNarrationDurationSec(sc.narration),
        })),
      };
      setPlan(fallbackPlan);
      setInfoNotice(
        'Voice server is currently busy — switched smoothly to browser Web Speech preview and client-side background soundtrack for MP4 export.'
      );
      setPipelineStage(null);
      setPipelinePercent(0);
      return fallbackPlan;
    } finally {
      setIsBusy(false);
    }
  };

  const handleAssembleMp4 = async (targetPlan?: FacelessVideoPlan) => {
    const activePlan = targetPlan || plan;
    if (!activePlan || activePlan.scenes.length === 0) return;

    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Loading Pollinations visuals & initializing MP4 assembly...');
    setPipelinePercent(8);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const scenesWithVisuals = await loadPollinationsForScenes(
        activePlan.scenes,
        aspectRatio,
        topic.trim() || activePlan.videoTitle
      );
      const readyPlan: FacelessVideoPlan = {
        ...activePlan,
        scenes: scenesWithVisuals,
      };
      setPlan(readyPlan);

      const result = await exportFacelessVideo({
        scenes: readyPlan.scenes,
        aspectRatio,
        quality: exportQuality,
        captionStyle,
        musicMood: readyPlan.musicMood,
        includeAmbientMusic,
        ambientMusicVolume,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(p.percent);
          setPipelineStage(p.stage);
        },
      });
      const url = URL.createObjectURL(result.blob);
      setExportResult(result);
      setExportedVideoUrl(url);
      setPipelineStage(null);
      setPipelinePercent(0);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setErrorMessage(err instanceof Error ? err.message : 'Video assembly failed.');
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      abortControllerRef.current = null;
      setIsBusy(false);
    }
  };

  const handleAutoBuildFullVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setErrorMessage('Please enter a video topic (at least 3 characters) or pick a starter idea.');
      return;
    }

    setErrorMessage(null);
    setInfoNotice(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);

    try {
      // Step 1: Fast JSON script & scenes call (60s timeout) with guaranteed local 4-scene fallback on API high demand
      setPipelineStage('Step 1/3 · Generating fast JSON script & scenes...');
      setPipelinePercent(12);
      let initialPlan: FacelessVideoPlan;
      let usedLocalScriptFallback = false;
      try {
        const generatedPlan = await generateFacelessPlanApi(
          {
            topic: topic.trim(),
            language,
            tone,
            durationTargetSec,
          },
          { timeoutMs: FACELESS_API_TIMEOUT_MS }
        );
        initialPlan = {
          ...generatedPlan,
          scenes: generatedPlan.scenes.map((sc) => ({
            ...sc,
            durationSec: estimateNarrationDurationSec(sc.narration),
          })),
        };
      } catch {
        usedLocalScriptFallback = true;
        initialPlan = buildLocalFallbackFacelessPlan({
          topic: topic.trim(),
          language,
          tone,
        });
        setInfoNotice(
          'AI server is experiencing temporary high demand — created a clean 4-scene script locally with Pollinations AI visuals, browser Web Speech voiceover, and background audio.'
        );
      }
      initialPlan = {
        ...initialPlan,
        scenes: initialPlan.scenes.map((sc) => ({
          ...sc,
          imagePrompt: resolveSceneImagePrompt(sc, topic.trim()),
          imageStatus: sc.customImageUrl || sc.pollinationsImageUrl ? 'ready' : 'loading',
        })),
      };
      setPlan(initialPlan);
      setActiveSceneIdx(0);

      // Step 2: Generate voiceover audio (fallback gracefully to Web Speech / client-side audio if >15s or server busy)
      let voicedPlan: FacelessVideoPlan = initialPlan;
      if (usedLocalScriptFallback) {
        setPipelineStage('Step 2/3 · Activating browser Web Speech & background audio...');
        setPipelinePercent(36);
        voicedPlan = {
          ...initialPlan,
          voiceSource: 'browser-speech',
        };
      } else {
        setPipelineStage('Step 2/3 · Generating voiceover audio (15s fast budget)...');
        setPipelinePercent(32);
        try {
          const ttsRes = await generateFacelessTtsApi(
            {
              scenes: initialPlan.scenes.map((s) => ({
                sceneNumber: s.sceneNumber,
                text: s.narration,
              })),
              voiceName,
              language,
              tone,
            },
            { timeoutMs: FACELESS_AUTO_TTS_BUDGET_MS }
          );

          const clipMap = new Map(ttsRes.clips.map((c) => [c.sceneNumber, c]));
          voicedPlan = {
            ...initialPlan,
            voiceSource: 'gemini-tts',
            scenes: initialPlan.scenes.map((sc) => {
              const clip = clipMap.get(sc.sceneNumber);
              return clip
                ? {
                    ...sc,
                    audioBase64: clip.audioBase64,
                    audioMimeType: clip.mimeType,
                    durationSec: clip.durationSec,
                  }
                : sc;
            }),
          };
        } catch {
          voicedPlan = {
            ...initialPlan,
            voiceSource: 'browser-speech',
          };
          setInfoNotice(
            'Server voiceover took longer than 15s, so Auto-Build switched smoothly to browser Web Speech preview & client-side audio score. You can click "Generate AI Voice" anytime to retry.'
          );
        }
      }
      setPlan(voicedPlan);

      // Step 3: Load Pollinations scene images directly in browser canvas (8s timeout) & render MP4 preview immediately
      setPipelineStage('Step 3/3 · Loading Pollinations 9:16 AI scene visuals...');
      setPipelinePercent(50);
      const scenesWithVisuals = await loadPollinationsForScenes(
        voicedPlan.scenes,
        aspectRatio,
        topic.trim(),
        (sceneIdx, updatedScene) => {
          setPlan((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              scenes: prev.scenes.map((sc, i) => (i === sceneIdx ? updatedScene : sc)),
            };
          });
        }
      );
      const visualPlan: FacelessVideoPlan = {
        ...voicedPlan,
        scenes: scenesWithVisuals,
      };
      const preloadedMap = await preloadSceneImages(visualPlan.scenes, FACELESS_IMAGE_TIMEOUT_MS);
      loadedImagesRef.current = preloadedMap;
      setPlan(visualPlan);

      setPipelineStage('Step 3/3 · Rendering MP4 preview in browser canvas...');
      setPipelinePercent(60);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const result = await exportFacelessVideo({
        scenes: visualPlan.scenes,
        aspectRatio,
        quality: exportQuality,
        captionStyle,
        musicMood: visualPlan.musicMood,
        includeAmbientMusic,
        ambientMusicVolume,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(Math.round(60 + p.percent * 0.4));
          setPipelineStage(`Step 3/3 · ${p.stage}`);
        },
      });

      const url = URL.createObjectURL(result.blob);
      setExportResult(result);
      setExportedVideoUrl(url);
      setPipelineStage(null);
      setPipelinePercent(0);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to render video in this browser.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      abortControllerRef.current = null;
      setIsBusy(false);
    }
  };

  const handleSceneFieldUpdate = (
    idx: number,
    patch: Partial<Pick<FacelessSceneItem, 'visualHeadline' | 'narration'>>
  ) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const nextScenes = prev.scenes.map((sc, sIdx) =>
        sIdx === idx
          ? {
              ...sc,
              ...patch,
              ...(patch.narration !== undefined
                ? { audioBase64: undefined, audioMimeType: undefined }
                : {}),
            }
          : sc
      );
      return { ...prev, scenes: nextScenes };
    });
  };

  const handleSceneImageUpload = (idx: number, file: File | undefined) => {
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    customImageUrlsRef.current.push(objUrl);
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        scenes: prev.scenes.map((sc, sIdx) =>
          sIdx === idx ? { ...sc, customImageUrl: objUrl } : sc
        ),
      };
    });
    setActiveSceneIdx(idx);
  };

  const handlePlaySingleSceneAudio = (scene: FacelessSceneItem) => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    stopBrowserSpeech();
    if (scene.audioBase64) {
      const audio = new Audio(`data:audio/wav;base64,${scene.audioBase64}`);
      previewAudioRef.current = audio;
      void audio.play().catch(() => undefined);
    } else {
      speakSceneWithBrowserSpeech(scene.narration, language);
    }
  };

  const handleDownloadExportedVideo = () => {
    if (!exportResult || !exportedVideoUrl) return;
    const slug = (plan?.videoTitle || 'faceless-reel')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42);
    const link = document.createElement('a');
    link.href = exportedVideoUrl;
    link.download = `${slug || 'faceless-reel'}.${exportResult.extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    onToolDownload();
  };

  const handleCopyCaptionAndTags = async () => {
    if (!plan) return;
    const text = `${plan.hookHeadline}\n\n${plan.captionSummary}\n\n${plan.hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMeta(true);
      window.setTimeout(() => setCopiedMeta(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <ToolShell
      route="/ai-faceless-video-maker"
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
            the server to generate AI scripts and voiceovers. Scene styling, custom image uploads,
            and browser MP4/WebM rendering remain ready.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Setup & Scene Storyboard */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <form
            onSubmit={(e) => void handleAutoBuildFullVideo(e)}
            className="rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-5 space-y-4 shadow-2xs"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="faceless-topic-input"
                  className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2"
                >
                  <Wand2 className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                  <span>Video Topic or Reel Idea</span>
                </label>
                {topic && (
                  <button
                    type="button"
                    onClick={() => setTopic('')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <textarea
                id="faceless-topic-input"
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., सकाळच्या ५ सवयी ज्या तुमचे आयुष्य बदलू शकतात / 5 money habits for beginners / Festive saree sale offer..."
                className="w-full rounded-xl border border-indigo-200/90 bg-slate-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 focus:bg-white"
              />

              {/* Quick Starter Ideas */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {FACELESS_TOPIC_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setTopic(preset.topic);
                      setLanguage(preset.language);
                      setTone(preset.tone);
                    }}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg border border-indigo-200/80 bg-indigo-50/50 hover:bg-indigo-100/70 text-[11px] font-bold text-[#1E40AF] cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Language & Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                  <span>Script &amp; Voice Language</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`min-h-[42px] px-2 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                        language === opt.id
                          ? 'bg-[#1E40AF] border-[#1E40AF] text-white shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {opt.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                  <span>Video Style / Tone</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTone(opt.id)}
                      className={`min-h-[42px] px-2 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                        tone === opt.id
                          ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Duration, Format, Voice */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5">
                <span className="block text-xs font-extrabold text-slate-800">Target Length</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {([20, 30, 45] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDurationTargetSec(sec)}
                      className={`min-h-[40px] rounded-xl border text-xs font-extrabold tabular-nums cursor-pointer ${
                        durationTargetSec === sec
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-extrabold text-slate-800">Aspect Ratio</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['9:16', '16:9', '1:1'] as const).map((ar) => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setAspectRatio(ar)}
                      className={`min-h-[40px] rounded-xl border text-xs font-extrabold tabular-nums cursor-pointer ${
                        aspectRatio === ar
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="faceless-voice-select"
                  className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                  <span>AI Narrator Voice</span>
                </label>
                <select
                  id="faceless-voice-select"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value as FacelessVoiceName)}
                  className="w-full min-h-[40px] rounded-xl border border-indigo-200/90 bg-slate-50 px-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                >
                  {FACELESS_VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Caption Style & Ambient Music */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <span className="block text-xs font-extrabold text-slate-800">Caption Style</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'highlight-box', label: 'Highlight' },
                      { id: 'clean-subtitle', label: 'Subtitle' },
                      { id: 'bold-center', label: 'Center' },
                    ] as const
                  ).map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => setCaptionStyle(cs.id)}
                      className={`min-h-[38px] rounded-xl border text-[11px] font-bold cursor-pointer ${
                        captionStyle === cs.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {cs.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                  <span className="flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                    <span>Background Score</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIncludeAmbientMusic((v) => !v)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                      includeAmbientMusic
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {includeAmbientMusic ? 'ON' : 'OFF'}
                  </button>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.45}
                  step={0.02}
                  disabled={!includeAmbientMusic}
                  value={ambientMusicVolume}
                  onChange={(e) => setAmbientMusicVolume(Number(e.target.value))}
                  aria-label="Background music volume"
                  className="w-full accent-[#4F46E5]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isBusy}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] hover:brightness-105 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-md cursor-pointer transition-all"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Auto-Build Video (Script + Voice + MP4)</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleGenerateScriptOnly()}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100 disabled:opacity-60 text-[#1E40AF] text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
              >
                <Film className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Generate Script &amp; Edit Scenes First</span>
              </button>
            </div>

            {pipelineStage && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1E40AF] tabular-nums">
                  <span className="truncate">{pipelineStage}</span>
                  <span>{pipelinePercent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    style={{ width: `${pipelinePercent}%` }}
                    className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] transition-all"
                  />
                </div>
                {abortControllerRef.current && (
                  <button
                    type="button"
                    onClick={() => abortControllerRef.current?.abort()}
                    className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                  >
                    Cancel Export
                  </button>
                )}
              </div>
            )}

            {infoNotice && (
              <div
                role="status"
                className="rounded-xl border border-indigo-200 bg-indigo-50/75 p-3.5 flex items-start gap-2 text-xs font-bold text-indigo-900"
              >
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{infoNotice}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex items-start gap-2 text-xs font-bold text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}
          </form>

          {/* Editable Storyboard Scenes */}
          {plan && (
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Scene Storyboard ({plan.scenes.length} Scenes · {totalDurationSec.toFixed(1)}s)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Edit lines, upload custom photos per scene, or synthesize fresh AI voiceover.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleGenerateVoiceoverOnly()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hasVoiceoverReady ? 'Regenerate Voice' : 'Generate AI Voice'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleAssembleMp4()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Assemble MP4</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {plan.scenes.map((scene, idx) => (
                  <div
                    key={scene.sceneNumber}
                    className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                      activeSceneIdx === idx
                        ? 'border-indigo-400 bg-indigo-50/35'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlayingPreview(false);
                          setActiveSceneIdx(idx);
                        }}
                        className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1E40AF] cursor-pointer"
                      >
                        <span
                          className="w-6 h-6 rounded-lg text-white flex items-center justify-center text-[11px] tabular-nums"
                          style={{ backgroundColor: scene.paletteSecondary }}
                        >
                          {scene.sceneNumber}
                        </span>
                        <span>Scene {scene.sceneNumber}</span>
                        <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                          ({scene.durationSec.toFixed(1)}s)
                        </span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePlaySingleSceneAudio(scene)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            scene.audioBase64
                              ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                              : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-800'
                          }`}
                        >
                          <Play
                            className={`w-3 h-3 ${
                              scene.audioBase64 ? 'fill-emerald-800' : 'fill-indigo-800'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{scene.audioBase64 ? 'AI Voice' : 'Speak'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(regeneratingScenes[idx]) || isBusy}
                          onClick={() => void handleRegenerateSceneImage(idx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 disabled:opacity-60 text-violet-800 text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${
                              regeneratingScenes[idx] || scene.imageStatus === 'loading'
                                ? 'animate-spin'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {regeneratingScenes[idx] ? 'Generating...' : 'Regenerate Image'}
                          </span>
                        </button>

                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-[#1E40AF] text-[11px] font-bold cursor-pointer">
                          <Upload className="w-3 h-3" aria-hidden="true" />
                          <span>{scene.customImageUrl ? 'Change Photo' : 'Add Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              handleSceneImageUpload(idx, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor={`scene-headline-${idx}`}
                          className="block text-[10px] font-bold text-slate-500 mb-1"
                        >
                          On-Screen Headline
                        </label>
                        <input
                          id={`scene-headline-${idx}`}
                          type="text"
                          value={scene.visualHeadline}
                          onChange={(e) =>
                            handleSceneFieldUpdate(idx, { visualHeadline: e.target.value })
                          }
                          className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-7">
                        <label
                          htmlFor={`scene-narration-${idx}`}
                          className="block text-[10px] font-bold text-slate-500 mb-1"
                        >
                          Voiceover &amp; Captions
                        </label>
                        <textarea
                          id={`scene-narration-${idx}`}
                          rows={2}
                          value={scene.narration}
                          onChange={(e) =>
                            handleSceneFieldUpdate(idx, { narration: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 leading-relaxed"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pt-0.5">
                      {scene.customImageUrl || scene.pollinationsImageUrl ? (
                        <img
                          src={scene.customImageUrl || scene.pollinationsImageUrl}
                          alt={scene.visualHeadline}
                          className="w-9 h-14 rounded-md object-cover border border-slate-200 shrink-0 bg-slate-900"
                        />
                      ) : (
                        <div
                          className="w-9 h-14 rounded-md border border-slate-200 shrink-0 flex items-center justify-center"
                          style={{
                            background: `linear-gradient(135deg, ${scene.palettePrimary}, ${scene.paletteSecondary})`,
                          }}
                        >
                          {scene.imageStatus === 'loading' || regeneratingScenes[idx] ? (
                            <Loader2 className="w-3.5 h-3.5 text-white animate-spin" aria-hidden="true" />
                          ) : (
                            <ImageIcon className="w-3.5 h-3.5 text-white/75" aria-hidden="true" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 text-[11px] font-semibold">
                        {scene.customImageUrl ? (
                          <span className="text-emerald-700">
                            Custom photo background active (Ken Burns zoom + caption vignette)
                          </span>
                        ) : scene.pollinationsImageUrl ? (
                          <span className="text-emerald-700">
                            Pollinations AI cinematic background ready (Ken Burns zoom + dark vignette)
                          </span>
                        ) : scene.imageStatus === 'loading' || regeneratingScenes[idx] ? (
                          <span className="text-indigo-700">
                            Loading Pollinations 9:16 cinematic image (8s fast timeout)...
                          </span>
                        ) : (
                          <span className="text-slate-600">
                            Animated gradient + subtle particle fallback active — click Regenerate Image to fetch AI art
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Live Vertical Video Preview & Exported MP4 */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4 min-w-0">
          <div className="rounded-2xl border border-indigo-200/80 bg-[#0B0F19] text-white p-4 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-indigo-200 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                <span>
                  {aspectRatio} {exportQuality} Stage Preview
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(['720p', '1080p'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setExportQuality(q)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                      exportQuality === q
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {plan ? (
              <div className="space-y-3">
                <div className="w-full flex justify-center bg-black/60 rounded-xl p-2 border border-slate-800">
                  <canvas
                    ref={previewCanvasRef}
                    className={`rounded-lg bg-slate-950 ${
                      aspectRatio === '9:16'
                        ? 'h-[360px] sm:h-[420px] w-auto aspect-[9/16]'
                        : aspectRatio === '16:9'
                          ? 'w-full h-auto aspect-video'
                          : 'h-[300px] sm:h-[340px] w-auto aspect-square'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlayingPreview((p) => !p)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-indigo-50 text-xs font-extrabold cursor-pointer"
                  >
                    {isPlayingPreview ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause Preview</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-slate-950" aria-hidden="true" />
                        <span>
                          {hasVoiceoverReady ? 'Play With Voiceover' : 'Preview Scenes'}
                        </span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1 overflow-x-auto">
                    {plan.scenes.map((sc, i) => (
                      <button
                        key={sc.sceneNumber}
                        type="button"
                        onClick={() => {
                          setIsPlayingPreview(false);
                          setActiveSceneIdx(i);
                        }}
                        className={`w-7 h-7 rounded-lg text-[11px] font-extrabold tabular-nums cursor-pointer shrink-0 ${
                          activeSceneIdx === i
                            ? 'bg-[#FACC15] text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {sc.sceneNumber}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/60 p-8 text-center space-y-3 min-h-[300px] flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#FACC15]" aria-hidden="true" />
                </div>
                <div className="space-y-1 max-w-xs">
                  <h2 className="text-sm font-extrabold text-white">
                    Vertical Faceless Video Stage
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Enter a topic in Marathi, Hindi, or English and click{' '}
                    <strong>Auto-Build Video</strong> to generate your script, Gemini AI voiceover,
                    and captioned MP4 Reel.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Exported MP4 Output Player */}
          {exportResult && exportedVideoUrl && (
            <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Faceless Video Ready!</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 tabular-nums">
                  {exportResult.width}×{exportResult.height} ·{' '}
                  {exportResult.extension.toUpperCase()} ·{' '}
                  {(exportResult.blob.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>

              <video
                src={exportedVideoUrl}
                controls
                playsInline
                className="w-full max-h-[340px] rounded-xl bg-black border border-emerald-200"
              />

              <button
                type="button"
                onClick={handleDownloadExportedVideo}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Download {exportResult.extension.toUpperCase()} Video</span>
              </button>

              {plan && (
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-800">
                      Reels Caption &amp; Hashtags
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyCaptionAndTags()}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E40AF] hover:underline cursor-pointer"
                    >
                      {copiedMeta ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedMeta ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {plan.captionSummary}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4F46E5]">
                    {plan.hashtags.join(' ')}
                  </p>
                </div>
              )}

              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-faceless-video-maker"
                toolTitle={toolMeta.title[uiLang]}
                fileSizeBytes={exportResult.blob.size}
              />
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};
