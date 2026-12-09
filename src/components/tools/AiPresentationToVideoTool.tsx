import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  FileText,
  FileUp,
  Film,
  ImagePlus,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  Presentation,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  PRESENTATION_STARTER_OUTLINES,
  PRESENTATION_STYLE_OPTIONS,
  PRESENTATION_THEME_OPTIONS,
  PRESENTATION_VOICE_OPTIONS,
  PresentationAspectRatio,
  PresentationDeckPlan,
  PresentationLanguage,
  PresentationSlideItem,
  PresentationStyle,
  PresentationThemeId,
  PresentationVoiceName,
  SlideTransitionType,
  extractSlidesFromImages,
  extractSlidesFromPdf,
  generatePresentationDeckApi,
  generatePresentationVoiceoverApi,
} from '../../services/presentationVideoService';
import {
  PresentationExportResult,
  buildPresentationSrtFile,
  exportPresentationVideo,
  getPresentationCanvasSize,
  preloadPresentationSlideImages,
  renderPresentationSlideFrame,
} from '../../utils/presentationVideoRenderer';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { createSamplePdfFile, useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiPresentationToVideoToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type InputSourceTab = 'pdf' | 'images' | 'outline';

const LANG_OPTIONS: { id: PresentationLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

const SLIDE_COUNTS: (4 | 5 | 6 | 8)[] = [4, 5, 6, 8];

export const AiPresentationToVideoTool: React.FC<AiPresentationToVideoToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-presentation-to-video')!,
    []
  );

  const [sourceTab, setSourceTab] = useState<InputSourceTab>('pdf');
  const [sourceText, setSourceText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [hasUploadedVisuals, setHasUploadedVisuals] = useState(false);

  const [language, setLanguage] = useState<PresentationLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [style, setStyle] = useState<PresentationStyle>('professional');
  const [slideCount, setSlideCount] = useState<4 | 5 | 6 | 8>(5);
  const [voiceName, setVoiceName] = useState<PresentationVoiceName>('Kore');

  const [aspectRatio, setAspectRatio] = useState<PresentationAspectRatio>('16:9');
  const [theme, setTheme] = useState<PresentationThemeId>('royal-indigo');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [exportQuality, setExportQuality] = useState<'720p' | '1080p'>('720p');
  const [includeMusic, setIncludeMusic] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.16);

  const [plan, setPlan] = useState<PresentationDeckPlan | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const [isBusy, setIsBusy] = useState(false);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelinePercent, setPipelinePercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);

  const [exportResult, setExportResult] = useState<PresentationExportResult | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const slideImageUrlsRef = useRef<string[]>([]);

  const revokeTrackedSlideUrls = useCallback((urls?: string[]) => {
    const list = urls ?? slideImageUrlsRef.current;
    list.forEach((u) => {
      if (u.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      }
    });
    if (!urls) {
      slideImageUrlsRef.current = [];
    }
  }, []);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
      slideImageUrlsRef.current.forEach((u) => {
        if (u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
      if (previewAudioRef.current) previewAudioRef.current.pause();
      abortControllerRef.current?.abort();
    };
  }, [exportedVideoUrl]);

  useEffect(() => {
    if (!plan) return;
    let mounted = true;
    void preloadPresentationSlideImages(plan.slides).then((imgMap) => {
      if (mounted) loadedImagesRef.current = imgMap;
    });
    return () => {
      mounted = false;
    };
  }, [plan]);

  const totalDurationSec = useMemo(() => {
    if (!plan) return 0;
    return plan.slides.reduce((sum, s) => sum + Math.max(2, s.durationSec || 5), 0);
  }, [plan]);

  const hasVoiceoverAudio = useMemo(
    () => Boolean(plan && plan.slides.length > 0 && plan.slides.every((s) => Boolean(s.audioBase64))),
    [plan]
  );

  const drawFrameAt = useCallback(
    (slideIdx: number, localTimeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas || !plan || !plan.slides[slideIdx]) return;
      const { width, height } = getPresentationCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const slide = plan.slides[slideIdx];
      const nextSlide =
        slideIdx + 1 < plan.slides.length ? plan.slides[slideIdx + 1] : undefined;

      renderPresentationSlideFrame({
        ctx,
        width,
        height,
        slide,
        nextSlide,
        slideIndex: slideIdx,
        totalSlides: plan.slides.length,
        deckTitle: plan.deckTitle,
        theme,
        slideLocalTimeSec: localTimeSec,
        slideDurationSec: Math.max(2, slide.durationSec || 5),
        showSubtitles,
        loadedImages: loadedImagesRef.current,
      });
    },
    [aspectRatio, plan, showSubtitles, theme]
  );

  useEffect(() => {
    if (!plan || plan.slides.length === 0) return;
    const safeIdx = Math.min(activeSlideIdx, plan.slides.length - 1);
    if (!isPlayingPreview) {
      drawFrameAt(safeIdx, Math.max(0.8, (plan.slides[safeIdx]?.durationSec || 5) * 0.55));
    }
  }, [activeSlideIdx, drawFrameAt, isPlayingPreview, plan]);

  useEffect(() => {
    if (!isPlayingPreview || !plan || plan.slides.length === 0) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let currentIdx = Math.min(activeSlideIdx, plan.slides.length - 1);
    let slideStartWall = performance.now();

    const playSlideAudio = (slide: PresentationSlideItem) => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      if (slide.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${slide.audioBase64}`);
        previewAudioRef.current = audio;
        void audio.play().catch(() => undefined);
      }
    };

    playSlideAudio(plan.slides[currentIdx]);

    const tick = () => {
      if (cancelled) return;
      const now = performance.now();
      const slide = plan.slides[currentIdx];
      if (!slide) {
        setIsPlayingPreview(false);
        return;
      }
      const dur = Math.max(2, slide.durationSec || 5);
      const localSec = (now - slideStartWall) / 1000;
      if (localSec >= dur) {
        if (currentIdx + 1 < plan.slides.length) {
          currentIdx += 1;
          setActiveSlideIdx(currentIdx);
          slideStartWall = now;
          playSlideAudio(plan.slides[currentIdx]);
          drawFrameAt(currentIdx, 0);
        } else {
          setIsPlayingPreview(false);
          setActiveSlideIdx(0);
          return;
        }
      } else {
        drawFrameAt(currentIdx, localSec);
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
  }, [activeSlideIdx, drawFrameAt, isPlayingPreview, plan]);

  const clearExportedVideo = () => {
    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
    }
    setExportedVideoUrl('');
    setExportResult(null);
  };

  const handleCancelBusy = () => {
    abortControllerRef.current?.abort();
    setIsBusy(false);
    setPipelineStage(null);
    setPipelinePercent(0);
  };

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Extracting PDF slides in browser...');
    setPipelinePercent(20);

    try {
      const extracted = await extractSlidesFromPdf(file, (msg) => {
        setPipelineStage(msg);
      });
      if (extracted.length === 0) {
        throw new Error('Could not extract slides from this PDF file.');
      }

      revokeTrackedSlideUrls();
      slideImageUrlsRef.current = extracted
        .map((s) => s.slideImageUrl)
        .filter((u): u is string => Boolean(u));

      const cleanDeckTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
      setUploadedFileName(file.name);
      setHasUploadedVisuals(true);
      setPlan({
        deckTitle: cleanDeckTitle || 'Presentation Video',
        musicMood: 'calm',
        slides: extracted,
      });
      setActiveSlideIdx(0);
      setPipelinePercent(100);
      setPipelineStage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to read this PDF deck.');
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
    }
  };

  const handleUploadSlideImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('Loading slide images...');
    setPipelinePercent(30);

    try {
      const extracted = await extractSlidesFromImages(files);
      e.target.value = '';
      if (extracted.length === 0) {
        throw new Error('Please choose valid PNG, JPG, or WebP slide images.');
      }

      const newUrls = extracted
        .map((s) => s.slideImageUrl)
        .filter((u): u is string => Boolean(u));

      if (hasUploadedVisuals && plan && sourceTab === 'images' && plan.slides.length < 12) {
        const remaining = 12 - plan.slides.length;
        const appended = extracted.slice(0, remaining).map((sl, i) => ({
          ...sl,
          slideNumber: plan.slides.length + i + 1,
          kickerLabel: `SLIDE ${plan.slides.length + i + 1}`,
        }));
        slideImageUrlsRef.current = [...slideImageUrlsRef.current, ...newUrls];
        setPlan({
          ...plan,
          slides: [...plan.slides, ...appended],
        });
      } else {
        revokeTrackedSlideUrls();
        slideImageUrlsRef.current = newUrls;
        setHasUploadedVisuals(true);
        setUploadedFileName(`${extracted.length} slide image${extracted.length > 1 ? 's' : ''}`);
        setPlan({
          deckTitle: extracted[0]?.slideTitle || 'Slide Image Presentation',
          musicMood: 'calm',
          slides: extracted,
        });
        setActiveSlideIdx(0);
      }

      setPipelinePercent(100);
      setPipelineStage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load slide images.');
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
    }
  };

  useToolSampleLoader('/ai-presentation-to-video', async () => {
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setSourceTab('pdf');
    setSourceText(PRESENTATION_STARTER_OUTLINES[0]?.text || '');
    setIsBusy(true);
    setPipelineStage('Loading sample presentation deck...');
    setPipelinePercent(25);
    try {
      const samplePdf = await createSamplePdfFile(2, 'sadhanbox-sample-deck.pdf');
      const extracted = await extractSlidesFromPdf(samplePdf, (msg) => {
        setPipelineStage(msg);
      });
      if (extracted.length > 0) {
        revokeTrackedSlideUrls();
        slideImageUrlsRef.current = extracted
          .map((s) => s.slideImageUrl)
          .filter((u): u is string => Boolean(u));
        setUploadedFileName(samplePdf.name);
        setHasUploadedVisuals(true);
        setPlan({
          deckTitle: 'SadhanBox Sample Business Deck',
          musicMood: 'calm',
          slides: extracted,
        });
        setActiveSlideIdx(0);
      }
      setPipelinePercent(100);
      setPipelineStage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load sample deck.');
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
    }
  });

  const handleGenerateScriptsForUploadedSlides = async (
    targetPlan: PresentationDeckPlan | null = plan
  ): Promise<PresentationDeckPlan | null> => {
    if (!targetPlan || targetPlan.slides.length === 0) {
      setErrorMessage('Upload a PDF deck or slide images first.');
      return null;
    }
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('AI is writing natural slide-by-slide presenter scripts...');
    setPipelinePercent(35);

    try {
      const generated = await generatePresentationDeckApi({
        mode: 'script-for-slides',
        slides: targetPlan.slides.map((sl) => ({
          slideNumber: sl.slideNumber,
          slideTitle: sl.slideTitle,
          rawText: sl.rawText || sl.speakerScript,
        })),
        language,
        style,
      });

      const mergedSlides: PresentationSlideItem[] = targetPlan.slides.map((orig, idx) => {
        const match =
          generated.slides.find((g) => g.slideNumber === orig.slideNumber) ||
          generated.slides[idx];
        return {
          ...orig,
          slideTitle: match?.slideTitle || orig.slideTitle,
          kickerLabel: match?.kickerLabel || orig.kickerLabel,
          speakerScript: match?.speakerScript || orig.speakerScript,
          transition: match?.transition || orig.transition,
          durationSec: match?.durationSec || orig.durationSec,
          audioBase64: undefined,
          audioMimeType: undefined,
        };
      });

      const mergedPlan: PresentationDeckPlan = {
        deckTitle: generated.deckTitle || targetPlan.deckTitle,
        musicMood: generated.musicMood || targetPlan.musicMood,
        slides: mergedSlides,
      };
      setPlan(mergedPlan);
      setPipelinePercent(100);
      setPipelineStage(null);
      return mergedPlan;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate presenter scripts.'
      );
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateSlidesFromOutline = async (): Promise<PresentationDeckPlan | null> => {
    if (sourceText.trim().length < 10) {
      setErrorMessage('Please enter presentation notes or pick a starter outline.');
      return null;
    }
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage('AI is structuring slides & speaker scripts...');
    setPipelinePercent(30);

    try {
      revokeTrackedSlideUrls();
      setHasUploadedVisuals(false);
      setUploadedFileName('');

      const created = await generatePresentationDeckApi({
        mode: 'from-outline',
        sourceText: sourceText.trim(),
        language,
        style,
        slideCount,
      });
      setPlan(created);
      setActiveSlideIdx(0);
      setPipelinePercent(100);
      setPipelineStage(null);
      return created;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate slide deck from text.'
      );
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const handleSynthesizeVoiceover = async (
    targetPlan: PresentationDeckPlan | null = plan
  ): Promise<PresentationDeckPlan | null> => {
    if (!targetPlan || targetPlan.slides.length === 0) return null;
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);
    setPipelineStage(`Synthesizing slide-by-slide ${voiceName} voiceover...`);
    setPipelinePercent(45);

    try {
      const { clips } = await generatePresentationVoiceoverApi({
        slides: targetPlan.slides.map((s) => ({
          slideNumber: s.slideNumber,
          text: s.speakerScript,
        })),
        voiceName,
        language,
        style,
      });

      const clipMap = new Map(clips.map((c) => [c.slideNumber, c]));
      const updated: PresentationDeckPlan = {
        ...targetPlan,
        slides: targetPlan.slides.map((sl) => {
          const clip = clipMap.get(sl.slideNumber);
          if (!clip) return sl;
          return {
            ...sl,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.45).toFixed(2))),
          };
        }),
      };

      setPlan(updated);
      setPipelinePercent(100);
      setPipelineStage(null);
      return updated;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate presentation voiceover.'
      );
      setPipelineStage(null);
      setPipelinePercent(0);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const runVideoExport = async (targetPlan: PresentationDeckPlan) => {
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();
    setIsBusy(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await exportPresentationVideo({
        slides: targetPlan.slides,
        deckTitle: targetPlan.deckTitle,
        aspectRatio,
        quality: exportQuality,
        theme,
        showSubtitles,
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
          err instanceof Error ? err.message : 'Unable to export presentation video.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const handleOneClickBuildVideo = async () => {
    setErrorMessage(null);
    setIsPlayingPreview(false);
    clearExportedVideo();

    if (sourceTab === 'outline') {
      if (sourceText.trim().length < 10 && !plan) {
        setErrorMessage('Please paste notes or select a starter outline first.');
        return;
      }
      setIsBusy(true);
      try {
        let activePlan = plan;
        if (!activePlan || hasUploadedVisuals) {
          setPipelineStage('1/3 · Designing slides & speaker scripts...');
          setPipelinePercent(18);
          revokeTrackedSlideUrls();
          setHasUploadedVisuals(false);
          activePlan = await generatePresentationDeckApi({
            mode: 'from-outline',
            sourceText: sourceText.trim(),
            language,
            style,
            slideCount,
          });
          setPlan(activePlan);
          setActiveSlideIdx(0);
        }

        setPipelineStage(`2/3 · Generating ${voiceName} slide voiceover...`);
        setPipelinePercent(48);
        const { clips } = await generatePresentationVoiceoverApi({
          slides: activePlan.slides.map((s) => ({
            slideNumber: s.slideNumber,
            text: s.speakerScript,
          })),
          voiceName,
          language,
          style,
        });

        const clipMap = new Map(clips.map((c) => [c.slideNumber, c]));
        const voicedPlan: PresentationDeckPlan = {
          ...activePlan,
          slides: activePlan.slides.map((sl) => {
            const clip = clipMap.get(sl.slideNumber);
            if (!clip) return sl;
            return {
              ...sl,
              audioBase64: clip.audioBase64,
              audioMimeType: clip.mimeType,
              durationSec: Math.max(2.2, Number((clip.durationSec + 0.45).toFixed(2))),
            };
          }),
        };
        setPlan(voicedPlan);

        const controller = new AbortController();
        abortControllerRef.current = controller;
        const result = await exportPresentationVideo({
          slides: voicedPlan.slides,
          deckTitle: voicedPlan.deckTitle,
          aspectRatio,
          quality: exportQuality,
          theme,
          showSubtitles,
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
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to build presentation video.'
          );
        }
        setPipelineStage(null);
        setPipelinePercent(0);
      } finally {
        setIsBusy(false);
        abortControllerRef.current = null;
      }
      return;
    }

    // Uploaded PDF or Slide Images flow
    if (!plan || plan.slides.length === 0) {
      setErrorMessage('Upload a PDF deck or slide images first.');
      return;
    }

    setIsBusy(true);
    try {
      setPipelineStage('1/3 · Writing AI presenter scripts for uploaded slides...');
      setPipelinePercent(20);
      const generated = await generatePresentationDeckApi({
        mode: 'script-for-slides',
        slides: plan.slides.map((sl) => ({
          slideNumber: sl.slideNumber,
          slideTitle: sl.slideTitle,
          rawText: sl.rawText || sl.speakerScript,
        })),
        language,
        style,
      });

      const scriptedPlan: PresentationDeckPlan = {
        deckTitle: generated.deckTitle || plan.deckTitle,
        musicMood: generated.musicMood || plan.musicMood,
        slides: plan.slides.map((orig, idx) => {
          const match =
            generated.slides.find((g) => g.slideNumber === orig.slideNumber) ||
            generated.slides[idx];
          return {
            ...orig,
            slideTitle: match?.slideTitle || orig.slideTitle,
            kickerLabel: match?.kickerLabel || orig.kickerLabel,
            speakerScript: match?.speakerScript || orig.speakerScript,
            transition: match?.transition || orig.transition,
            durationSec: match?.durationSec || orig.durationSec,
            audioBase64: undefined,
            audioMimeType: undefined,
          };
        }),
      };
      setPlan(scriptedPlan);

      setPipelineStage(`2/3 · Generating ${voiceName} slide voiceover...`);
      setPipelinePercent(50);
      const { clips } = await generatePresentationVoiceoverApi({
        slides: scriptedPlan.slides.map((s) => ({
          slideNumber: s.slideNumber,
          text: s.speakerScript,
        })),
        voiceName,
        language,
        style,
      });

      const clipMap = new Map(clips.map((c) => [c.slideNumber, c]));
      const voicedPlan: PresentationDeckPlan = {
        ...scriptedPlan,
        slides: scriptedPlan.slides.map((sl) => {
          const clip = clipMap.get(sl.slideNumber);
          if (!clip) return sl;
          return {
            ...sl,
            audioBase64: clip.audioBase64,
            audioMimeType: clip.mimeType,
            durationSec: Math.max(2.2, Number((clip.durationSec + 0.45).toFixed(2))),
          };
        }),
      };
      setPlan(voicedPlan);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const result = await exportPresentationVideo({
        slides: voicedPlan.slides,
        deckTitle: voicedPlan.deckTitle,
        aspectRatio,
        quality: exportQuality,
        theme,
        showSubtitles,
        musicMood: voicedPlan.musicMood,
        includeMusic,
        musicVolume,
        signal: controller.signal,
        onProgress: (p) => {
          setPipelinePercent(Math.max(62, Math.round(62 + p.percent * 0.38)));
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
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to build presentation video.'
        );
      }
      setPipelineStage(null);
      setPipelinePercent(0);
    } finally {
      setIsBusy(false);
      abortControllerRef.current = null;
    }
  };

  const updateSlide = (idx: number, patch: Partial<PresentationSlideItem>) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slides: prev.slides.map((sl, i) => (i === idx ? { ...sl, ...patch } : sl)),
      };
    });
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.slides.length) return prev;
      const copy = [...prev.slides];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      const renumbered = copy.map((sl, i) => ({
        ...sl,
        slideNumber: i + 1,
      }));
      return { ...prev, slides: renumbered };
    });
    setActiveSlideIdx((curr) => (curr === idx ? idx + dir : curr));
  };

  const removeSlide = (idx: number) => {
    setPlan((prev) => {
      if (!prev || prev.slides.length <= 1) return prev;
      const removed = prev.slides[idx];
      if (removed?.slideImageUrl && removed.slideImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(removed.slideImageUrl);
        slideImageUrlsRef.current = slideImageUrlsRef.current.filter(
          (u) => u !== removed.slideImageUrl
        );
      }
      const nextSlides = prev.slides
        .filter((_, i) => i !== idx)
        .map((sl, i) => ({ ...sl, slideNumber: i + 1 }));
      return { ...prev, slides: nextSlides };
    });
    setActiveSlideIdx((curr) => Math.max(0, curr >= idx ? curr - 1 : curr));
  };

  const handlePlaySlideVoice = (slide: PresentationSlideItem) => {
    if (!slide.audioBase64) return;
    setIsPlayingPreview(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    const audio = new Audio(`data:audio/wav;base64,${slide.audioBase64}`);
    previewAudioRef.current = audio;
    void audio.play().catch(() => undefined);
  };

  const handleCopySpeakerScript = async () => {
    if (!plan) return;
    const text = plan.slides
      .map((s) => `Slide ${s.slideNumber}: ${s.slideTitle}\n${s.speakerScript}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadSrt = () => {
    if (!plan) return;
    const srt = buildPresentationSrtFile(plan.slides);
    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sadhanbox-presentation-captions-${Date.now()}.srt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadVideo = () => {
    if (!exportedVideoUrl || !exportResult) return;
    const a = document.createElement('a');
    a.href = exportedVideoUrl;
    a.download = `sadhanbox-presentation-${aspectRatio.replace(':', 'x')}-${Date.now()}.${exportResult.extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToolDownload();
  };

  return (
    <ToolShell
      route="/ai-presentation-to-video"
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
            <strong>Gemini API Key Required for AI Narration &amp; Deck Writing:</strong> PDF/Image
            slide import and MP4/WebM video export still work 100% client-side. Configure{' '}
            <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> on
            the server to enable AI slide script writing and voiceovers.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Workspace */}
        <div className="lg:col-span-7 space-y-5">
          {/* Source Selector & Deck Builder */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                  <Presentation className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    1. Upload Slides or Paste Notes
                  </h2>
                  <p className="text-xs text-slate-500">
                    PDF decks, slide PNG/JPG images, or text outlines up to 12 slides
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 whitespace-nowrap">
                Browser PDF + AI Voice
              </span>
            </div>

            {/* Source Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setSourceTab('pdf')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  sourceTab === 'pdf'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>PDF Deck</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setSourceTab('images')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  sourceTab === 'images'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImagePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Slide Images</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setSourceTab('outline')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  sourceTab === 'outline'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Text / Notes</span>
              </button>
            </div>

            {sourceTab === 'pdf' && (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 px-4 py-6 text-center cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={isBusy}
                    onChange={(e) => void handleUploadPdf(e)}
                    className="hidden"
                  />
                  <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                    <FileUp className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-extrabold text-slate-900">
                      {uploadedFileName && hasUploadedVisuals
                        ? `Loaded: ${uploadedFileName}`
                        : 'Click to upload Presentation PDF'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Exports from PowerPoint, Canva, or Google Slides (max 12 pages processed privately in browser)
                    </p>
                  </div>
                </label>

                {hasUploadedVisuals && plan && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                    <span className="font-bold text-slate-700">
                      {plan.slides.length} slide{plan.slides.length > 1 ? 's' : ''} extracted from PDF
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleGenerateScriptsForUploadedSlides(plan)}
                      className="inline-flex items-center gap-1.5 font-bold text-indigo-700 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>AI Write Presenter Scripts</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {sourceTab === 'images' && (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 px-4 py-6 text-center cursor-pointer transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isBusy}
                    onChange={(e) => void handleUploadSlideImages(e)}
                    className="hidden"
                  />
                  <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                    <ImagePlus className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-extrabold text-slate-900">
                      Select Slide Images (PNG / JPG / WebP)
                    </p>
                    <p className="text-xs text-slate-500">
                      Pick multiple slides in order (up to 12 slides) — stays on your device
                    </p>
                  </div>
                </label>

                {hasUploadedVisuals && plan && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                    <span className="font-bold text-slate-700">
                      {plan.slides.length} image slide{plan.slides.length > 1 ? 's' : ''} ready
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleGenerateScriptsForUploadedSlides(plan)}
                      className="inline-flex items-center gap-1.5 font-bold text-indigo-700 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>AI Write Presenter Scripts</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {sourceTab === 'outline' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PRESENTATION_STARTER_OUTLINES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setSourceText(sample.text);
                        setLanguage(sample.language);
                        setStyle(sample.style);
                        setErrorMessage(null);
                      }}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 transition-colors cursor-pointer text-left"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div>
                  <textarea
                    rows={5}
                    value={sourceText}
                    disabled={isBusy}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder="Paste your presentation topic, meeting notes, lecture outline, or key bullet points in Marathi, Hindi, or English..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-y"
                  />
                </div>
              </div>
            )}

            {/* Common Presentation & Presenter Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div>
                <label
                  htmlFor="pres-lang-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Presenter Language
                </label>
                <select
                  id="pres-lang-select"
                  value={language}
                  disabled={isBusy}
                  onChange={(e) => setLanguage(e.target.value as PresentationLanguage)}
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
                  htmlFor="pres-style-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Tone &amp; Format
                </label>
                <select
                  id="pres-style-select"
                  value={style}
                  disabled={isBusy}
                  onChange={(e) => setStyle(e.target.value as PresentationStyle)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {PRESENTATION_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pres-voice-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  AI Presenter Voice
                </label>
                <select
                  id="pres-voice-select"
                  value={voiceName}
                  disabled={isBusy}
                  onChange={(e) => setVoiceName(e.target.value as PresentationVoiceName)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {PRESENTATION_VOICE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {sourceTab === 'outline' ? (
                <div>
                  <label
                    htmlFor="pres-count-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Slide Count
                  </label>
                  <select
                    id="pres-count-select"
                    value={slideCount}
                    disabled={isBusy}
                    onChange={(e) => setSlideCount(Number(e.target.value) as 4 | 5 | 6 | 8)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                  >
                    {SLIDE_COUNTS.map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {cnt} Slides
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="pres-theme-select-main"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Stage Backdrop
                  </label>
                  <select
                    id="pres-theme-select-main"
                    value={theme}
                    disabled={isBusy}
                    onChange={(e) => setTheme(e.target.value as PresentationThemeId)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                  >
                    {PRESENTATION_THEME_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleOneClickBuildVideo()}
                className="flex-1 min-w-[220px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2D1B8F] to-[#4F46E5] hover:opacity-95 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap shadow-xs"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>AI Script + Voiceover + Export MP4</span>
              </button>

              {sourceTab === 'outline' ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleGenerateSlidesFromOutline()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-800 font-bold text-xs py-3 px-3.5 cursor-pointer whitespace-nowrap"
                >
                  <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Generate Slides Only</span>
                </button>
              ) : (
                plan && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleGenerateScriptsForUploadedSlides(plan)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-800 font-bold text-xs py-3 px-3.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Write Scripts Only</span>
                  </button>
                )
              )}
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

          {/* Slide-by-Slide Deck & Presenter Script Editor */}
          {plan && plan.slides.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="deck-title-input"
                    className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1"
                  >
                    2. Presentation Deck &amp; Slide Scripts ({plan.slides.length} slides ·{' '}
                    <span className="tabular-nums">{totalDurationSec.toFixed(1)}s</span>)
                  </label>
                  <input
                    id="deck-title-input"
                    type="text"
                    value={plan.deckTitle}
                    disabled={isBusy}
                    onChange={(e) =>
                      setPlan((prev) => (prev ? { ...prev, deckTitle: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSynthesizeVoiceover(plan)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs px-3 py-2 cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{hasVoiceoverAudio ? 'Refresh Voiceover' : 'Generate Slide Voices'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopySpeakerScript()}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-2.5 py-2 cursor-pointer whitespace-nowrap"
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
                    onClick={handleDownloadSrt}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-2.5 py-2 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>.SRT</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {plan.slides.map((slide, idx) => {
                  const isActive = idx === activeSlideIdx;
                  return (
                    <div
                      key={`${slide.slideNumber}-${idx}`}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`rounded-2xl border p-3.5 space-y-3 transition-colors ${
                        isActive
                          ? 'border-indigo-400 bg-indigo-50/35'
                          : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {slide.slideImageUrl ? (
                            <img
                              src={slide.slideImageUrl}
                              alt={`Slide ${slide.slideNumber}`}
                              className="w-14 h-9 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">
                              Slide {idx + 1} · {slide.kickerLabel}
                            </span>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {slide.durationSec.toFixed(1)}s{' '}
                              {slide.audioBase64 ? '· Voice Ready' : '· Silent Preview'}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            aria-label={`Slide ${idx + 1} transition`}
                            value={slide.transition}
                            disabled={isBusy}
                            onChange={(e) =>
                              updateSlide(idx, {
                                transition: e.target.value as SlideTransitionType,
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                          >
                            <option value="crossfade">Crossfade</option>
                            <option value="slide-left">Slide Left</option>
                            <option value="push-up">Push Up</option>
                          </select>

                          {slide.audioBase64 && (
                            <button
                              type="button"
                              onClick={() => handlePlaySlideVoice(slide)}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-2.5 py-1 cursor-pointer whitespace-nowrap"
                            >
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                              <span>Voice</span>
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label="Move slide up"
                            disabled={idx === 0 || isBusy}
                            onClick={() => moveSlide(idx, -1)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move slide down"
                            disabled={idx === plan.slides.length - 1 || isBusy}
                            onClick={() => moveSlide(idx, 1)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete slide"
                            disabled={plan.slides.length <= 1 || isBusy}
                            onClick={() => removeSlide(idx)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={slide.slideTitle}
                          disabled={isBusy}
                          onChange={(e) => updateSlide(idx, { slideTitle: e.target.value })}
                          placeholder="Slide heading..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-400"
                        />

                        {!slide.slideImageUrl && (
                          <textarea
                            rows={2}
                            value={slide.bullets.join('\n')}
                            disabled={isBusy}
                            onChange={(e) =>
                              updateSlide(idx, {
                                bullets: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean)
                                  .slice(0, 4),
                              })
                            }
                            placeholder="Slide bullet points (one per line, up to 4 bullets)..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400 resize-y"
                          />
                        )}

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            Presenter Voiceover Script
                          </label>
                          <textarea
                            rows={2}
                            value={slide.speakerScript}
                            disabled={isBusy}
                            onChange={(e) =>
                              updateSlide(idx, {
                                speakerScript: e.target.value,
                                audioBase64: undefined,
                                audioMimeType: undefined,
                              })
                            }
                            placeholder="What should the AI presenter speak on this slide..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-400 resize-y"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Presenter Stage & Export */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-700" aria-hidden="true" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Presenter Stage &amp; Video Export
                </h2>
              </div>
              {plan && (
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  {plan.slides.length} slides · {totalDurationSec.toFixed(1)}s
                </span>
              )}
            </div>

            {exportedVideoUrl ? (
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
                    <span>
                      Download {exportResult?.extension.toUpperCase()} Video
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={clearExportedVideo}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3 py-3 cursor-pointer whitespace-nowrap"
                  >
                    Back to Preview
                  </button>
                </div>

                {exportResult && (
                  <PostDownloadSuccessBar
                    uiLang={uiLang}
                    route="/ai-presentation-to-video"
                    toolTitle={toolMeta.title[uiLang]}
                    fileSizeBytes={exportResult.blob.size}
                    detailText={`${exportResult.width}×${exportResult.height} · ${exportResult.durationSec.toFixed(1)}s`}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center min-h-[220px]">
                  {plan && plan.slides.length > 0 ? (
                    <canvas
                      ref={previewCanvasRef}
                      className="w-full max-h-[360px] object-contain block"
                    />
                  ) : (
                    <div className="text-center px-6 py-10 space-y-2">
                      <Presentation
                        className="w-10 h-10 text-indigo-400/70 mx-auto"
                        aria-hidden="true"
                      />
                      <p className="text-xs font-bold text-slate-300">
                        Upload a PDF/slide images or generate slides from notes to preview live
                      </p>
                    </div>
                  )}
                </div>

                {plan && plan.slides.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setIsPlayingPreview((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-2 cursor-pointer whitespace-nowrap"
                    >
                      {isPlayingPreview ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause Deck</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Play Presentation</span>
                        </>
                      )}
                    </button>

                    <div className="flex flex-wrap items-center gap-1">
                      {plan.slides.map((sl, i) => (
                        <button
                          key={sl.slideNumber}
                          type="button"
                          onClick={() => {
                            setIsPlayingPreview(false);
                            setActiveSlideIdx(i);
                          }}
                          className={`w-7 h-7 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                            i === activeSlideIdx
                              ? 'bg-indigo-600 text-white'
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

            {/* Video Render Settings */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>Video Export Settings</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(['16:9', '9:16', '1:1'] as PresentationAspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      aspectRatio === ratio
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {ratio === '16:9'
                      ? '16:9 Slides'
                      : ratio === '9:16'
                        ? '9:16 Reels'
                        : '1:1 Square'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="pres-theme-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Visual Theme
                  </label>
                  <select
                    id="pres-theme-select"
                    value={theme}
                    disabled={isBusy}
                    onChange={(e) => setTheme(e.target.value as PresentationThemeId)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {PRESENTATION_THEME_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pres-quality-select"
                    className="block text-[11px] font-bold text-slate-600 mb-1"
                  >
                    Resolution
                  </label>
                  <select
                    id="pres-quality-select"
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
                  Show Presenter Captions Bar
                </span>
                <input
                  type="checkbox"
                  checked={showSubtitles}
                  onChange={(e) => setShowSubtitles(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMusic}
                    onChange={(e) => setIncludeMusic(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <Music className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>Ambient Background Score</span>
                </label>

                {includeMusic && (
                  <input
                    type="range"
                    min={0.05}
                    max={0.4}
                    step={0.05}
                    value={musicVolume}
                    aria-label="Presentation music volume"
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-24 accent-indigo-600"
                  />
                )}
              </div>

              <button
                type="button"
                disabled={isBusy || !plan}
                onClick={() => plan && void runVideoExport(plan)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Export Presentation MP4</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
