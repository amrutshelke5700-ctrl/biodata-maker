import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crop,
  Download,
  Film,
  Flame,
  Loader2,
  Pause,
  Play,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  SHORTS_LANGUAGE_OPTIONS,
  SHORTS_LAYOUT_OPTIONS,
  SHORTS_STARTERS,
  ShortCropLayout,
  ShortHighlightCaption,
  ShortHighlightClip,
  ShortTargetLanguage,
  analyzeShortsHighlightsApi,
  fetchShortsStatusApi,
} from '../../services/shortsClipperService';
import {
  createDemoVideoFile,
  exportShortHighlightMp4,
  extractCompactMonoWavBase64,
  getShortExportSize,
  renderShortClipFrame,
} from '../../utils/shortsClipperRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiShortsClipperToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiShortsClipperTool: React.FC<AiShortsClipperToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-shorts-clipper'),
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [inputMode, setInputMode] = useState<'media' | 'transcript'>('media');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaObjectUrl, setMediaObjectUrl] = useState('');
  const [isVideoSource, setIsVideoSource] = useState(true);
  const [durationSec, setDurationSec] = useState(10);

  const [sourceTranscript, setSourceTranscript] = useState(SHORTS_STARTERS[0].sourceTranscript);
  const [detectedLanguage, setDetectedLanguage] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState<ShortTargetLanguage>(
    SHORTS_STARTERS[0].targetLanguage
  );
  const [targetClipCount, setTargetClipCount] = useState(3);

  const [highlights, setHighlights] = useState<ShortHighlightClip[]>(
    SHORTS_STARTERS[0].highlights
  );
  const [selectedClipId, setSelectedClipId] = useState<string>(
    SHORTS_STARTERS[0].highlights[0].id
  );

  const [layout, setLayout] = useState<ShortCropLayout>('9:16-blur');
  const [showHookBanner, setShowHookBanner] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [localTimeSec, setLocalTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [outputUrl, setOutputUrl] = useState('');
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm'>('mp4');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputSummary, setOutputSummary] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const trackedMediaUrl = useRef('');
  const trackedOutputUrl = useRef('');

  useEffect(() => {
    trackedMediaUrl.current = mediaObjectUrl;
  }, [mediaObjectUrl]);

  useEffect(() => {
    trackedOutputUrl.current = outputUrl;
  }, [outputUrl]);

  const selectedClip = useMemo(
    () => highlights.find((h) => h.id === selectedClipId) || highlights[0] || null,
    [highlights, selectedClipId]
  );

  const selectedClipDuration = selectedClip
    ? Math.max(1, selectedClip.endSec - selectedClip.startSec)
    : 4;

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (playbackRafRef.current !== null) {
      cancelAnimationFrame(playbackRafRef.current);
      playbackRafRef.current = null;
    }
    if (hiddenVideoRef.current) {
      hiddenVideoRef.current.pause();
    }
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch {
        // ignore
      }
      audioSourceRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchShortsStatusApi()
      .then((res) => {
        if (active) setGeminiConfigured(res.geminiConfigured);
      })
      .catch(() => {
        if (active) setGeminiConfigured(null);
      });

    return () => {
      active = false;
      stopPlayback();
      exportAbortRef.current?.abort();
      if (trackedMediaUrl.current) URL.revokeObjectURL(trackedMediaUrl.current);
      if (trackedOutputUrl.current) URL.revokeObjectURL(trackedOutputUrl.current);
    };
  }, [stopPlayback]);

  const drawCanvasAtLocalTime = useCallback(
    (localT: number) => {
      if (!selectedClip) return;
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const { width, height } = getShortExportSize(layout, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      renderShortClipFrame({
        ctx,
        videoEl: isVideoSource ? hiddenVideoRef.current : null,
        width,
        height,
        localTimeSec: localT,
        clip: selectedClip,
        layout,
        showHookBanner,
        showCaptions,
        backdropTitle: mediaFile ? mediaFile.name : selectedClip.title,
      });
    },
    [isVideoSource, layout, mediaFile, selectedClip, showCaptions, showHookBanner]
  );

  useEffect(() => {
    drawCanvasAtLocalTime(localTimeSec);
  }, [drawCanvasAtLocalTime, localTimeSec]);

  const handleLoadStarter = (starterId: string) => {
    const starter = SHORTS_STARTERS.find((s) => s.id === starterId);
    if (!starter) return;
    stopPlayback();
    setSourceTranscript(starter.sourceTranscript);
    setTargetLanguage(starter.targetLanguage);
    const cloned = starter.highlights.map((h) => ({
      ...h,
      captions: h.captions.map((c) => ({ ...c })),
    }));
    setHighlights(cloned);
    setSelectedClipId(cloned[0].id);
    setLocalTimeSec(0);
    setErrorMessage(null);
    setInfoNotice(`Loaded "${starter.label}" highlights. Preview or customize any clip below.`);
  };

  const applyUploadedFile = async (file: File) => {
    stopPlayback();
    setErrorMessage(null);
    setInfoNotice(null);

    if (mediaObjectUrl) URL.revokeObjectURL(mediaObjectUrl);
    const nextUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name);

    setMediaFile(file);
    setMediaObjectUrl(nextUrl);
    setIsVideoSource(isVideo);
    setInputMode('media');
    setLocalTimeSec(0);

    if (!isVideo) {
      const extracted = await extractCompactMonoWavBase64(file);
      if (extracted.durationSec > 0) {
        setDurationSec(Number(Math.min(600, extracted.durationSec).toFixed(2)));
      } else {
        setDurationSec(30);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await applyUploadedFile(file);
  };

  const handleLoadSampleVideo = async () => {
    setIsLoadingDemo(true);
    setErrorMessage(null);
    try {
      const sampleFile = await createDemoVideoFile();
      await applyUploadedFile(sampleFile);
      setInfoNotice('Loaded 10s sample video with viral highlight timestamps.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load sample video.');
    } finally {
      setIsLoadingDemo(false);
    }
  };

  useToolSampleLoader('/ai-shorts-clipper', () => {
    const targetLang: ShortTargetLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const starter =
      SHORTS_STARTERS.find((s) => s.targetLanguage === targetLang) || SHORTS_STARTERS[0];
    handleLoadStarter(starter.id);
    void handleLoadSampleVideo();
  });

  const handleVideoLoadedMetadata = () => {
    const v = hiddenVideoRef.current;
    if (!v) return;
    if (Number.isFinite(v.duration) && v.duration > 0) {
      setDurationSec(Number(Math.min(600, v.duration).toFixed(2)));
    }
    if (selectedClip) {
      v.currentTime = Math.min(v.duration, selectedClip.startSec);
    }
    drawCanvasAtLocalTime(0);
  };

  const handleAnalyzeHighlights = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopPlayback();

    const useMedia = inputMode === 'media' && mediaFile;
    if (!useMedia && sourceTranscript.trim().length < 12) {
      setErrorMessage('Upload a video/audio file or paste at least 12 characters of transcript.');
      return;
    }

    setIsAnalyzing(true);
    try {
      let audioBase64: string | undefined;
      let mimeType: string | undefined;
      let resolvedDuration = durationSec;

      if (useMedia && mediaFile) {
        const extracted = await extractCompactMonoWavBase64(mediaFile);
        if (extracted.audioBase64) {
          audioBase64 = extracted.audioBase64;
          mimeType = extracted.mimeType;
          if (extracted.durationSec > 0) {
            resolvedDuration = Math.max(6, Math.min(600, Number(extracted.durationSec.toFixed(2))));
            setDurationSec(resolvedDuration);
          }
        } else if (sourceTranscript.trim().length < 12) {
          throw new Error(
            'Could not decode audio from this file. Switch to Paste Transcript or try another clip.'
          );
        }
      }

      const result = await analyzeShortsHighlightsApi({
        ...(audioBase64 ? { audioBase64, mimeType } : { sourceText: sourceTranscript.trim() }),
        targetLanguage,
        targetClipCount,
        durationSec: resolvedDuration,
      });

      setSourceTranscript(result.sourceTranscript);
      setDetectedLanguage(result.detectedLanguage);
      setHighlights(result.highlights);
      setSelectedClipId(result.highlights[0].id);
      setLocalTimeSec(0);
      setInfoNotice(
        `Extracted ${result.highlights.length} high-retention Short highlights (${result.detectedLanguage}). Select any clip to preview or export!`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to analyze highlights.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectClip = (clip: ShortHighlightClip) => {
    stopPlayback();
    setSelectedClipId(clip.id);
    setLocalTimeSec(0);
    if (hiddenVideoRef.current && isVideoSource) {
      hiddenVideoRef.current.currentTime = Math.min(durationSec, clip.startSec);
    }
  };

  const handleTogglePlay = async () => {
    if (!selectedClip) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const startOffset = localTimeSec >= selectedClipDuration - 0.15 ? 0 : localTimeSec;
    if (startOffset === 0) setLocalTimeSec(0);

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx && mediaFile) {
      try {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const decoded = await ctx.decodeAudioData((await mediaFile.arrayBuffer()).slice(0));
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        src.connect(ctx.destination);
        const absStart = Math.max(0, Math.min(decoded.duration - 0.2, selectedClip.startSec + startOffset));
        const remainingDur = Math.max(0.2, selectedClipDuration - startOffset);
        src.start(ctx.currentTime + 0.03, absStart, remainingDur);
        audioSourceRef.current = src;
      } catch {
        // Silent fallback if source has no audio
      }
    }

    if (hiddenVideoRef.current && isVideoSource) {
      hiddenVideoRef.current.muted = true;
      hiddenVideoRef.current.currentTime = selectedClip.startSec + startOffset;
      void hiddenVideoRef.current.play();
    }

    setIsPlaying(true);
    const startWall = performance.now();

    const step = () => {
      const elapsed = startOffset + (performance.now() - startWall) / 1000;
      if (elapsed >= selectedClipDuration) {
        setLocalTimeSec(selectedClipDuration);
        stopPlayback();
        return;
      }
      setLocalTimeSec(elapsed);
      drawCanvasAtLocalTime(elapsed);
      playbackRafRef.current = requestAnimationFrame(step);
    };
    playbackRafRef.current = requestAnimationFrame(step);
  };

  const handleSeek = (nextLocalSec: number) => {
    if (!selectedClip) return;
    const clamped = Math.max(0, Math.min(selectedClipDuration, nextLocalSec));
    if (isPlaying) stopPlayback();
    setLocalTimeSec(clamped);
    if (hiddenVideoRef.current && isVideoSource) {
      hiddenVideoRef.current.currentTime = Math.min(durationSec, selectedClip.startSec + clamped);
    }
    drawCanvasAtLocalTime(clamped);
  };

  const updateSelectedClip = (patch: Partial<ShortHighlightClip>) => {
    if (!selectedClip) return;
    setHighlights((prev) =>
      prev.map((item) => (item.id === selectedClip.id ? { ...item, ...patch } : item))
    );
  };

  const updateCaptionLine = (capId: string, patch: Partial<ShortHighlightCaption>) => {
    if (!selectedClip) return;
    updateSelectedClip({
      captions: selectedClip.captions.map((c) => (c.id === capId ? { ...c, ...patch } : c)),
    });
  };

  const handleAddCaptionLine = () => {
    if (!selectedClip) return;
    const lastEnd =
      selectedClip.captions.length > 0
        ? selectedClip.captions[selectedClip.captions.length - 1].endSec
        : 0;
    const startSec = Number(Math.min(selectedClipDuration - 0.5, lastEnd).toFixed(2));
    const endSec = Number(Math.min(selectedClipDuration, startSec + 2).toFixed(2));
    updateSelectedClip({
      captions: [
        ...selectedClip.captions,
        {
          id: `cap-${Date.now().toString(36)}`,
          startSec,
          endSec,
          text: 'New highlight caption line',
        },
      ],
    });
  };

  const handleRemoveCaptionLine = (capId: string) => {
    if (!selectedClip) return;
    updateSelectedClip({
      captions: selectedClip.captions.filter((c) => c.id !== capId),
    });
  };

  const handleExportShortMp4 = async () => {
    if (!selectedClip) return;
    stopPlayback();
    setErrorMessage(null);
    setIsExporting(true);
    setExportProgress(5);
    setExportStage('Preparing Short highlight export...');

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const result = await exportShortHighlightMp4({
        mediaFile,
        isVideoSource,
        clip: selectedClip,
        layout,
        showHookBanner,
        showCaptions,
        quality,
        backdropTitle: mediaFile ? mediaFile.name : selectedClip.title,
        onProgress: (pct, stage) => {
          setExportProgress(pct);
          setExportStage(stage);
        },
        signal: controller.signal,
      });

      if (outputUrl) URL.revokeObjectURL(outputUrl);
      const nextUrl = URL.createObjectURL(result.blob);
      setOutputUrl(nextUrl);
      setOutputExt(result.extension);
      setOutputBytes(result.blob.size);
      setOutputSummary(
        `${result.width}x${result.height} · ${selectedClip.title} (${selectedClipDuration.toFixed(1)}s)`
      );

      const a = document.createElement('a');
      a.href = nextUrl;
      a.download = `sadhanbox-short-${selectedClip.id}-${Date.now()}.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      onToolDownload();
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to export Short clip.');
      }
    } finally {
      exportAbortRef.current = null;
      setIsExporting(false);
    }
  };

  return (
    <ToolShell
      route="/ai-shorts-clipper"
      title={toolMeta?.title[uiLang] || 'AI Viral Shorts & Highlight Clipper'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ||
        'Turn long videos, podcasts, or transcripts into viral 9:16 Reels & YouTube Shorts with AI highlight detection, hook banners, and burned-in captions.'
      }
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {mediaObjectUrl && isVideoSource && (
        <video
          ref={hiddenVideoRef}
          src={mediaObjectUrl}
          playsInline
          muted
          preload="auto"
          onLoadedMetadata={handleVideoLoadedMetadata}
          className="hidden"
        />
      )}

      <div className="space-y-6">
        {geminiConfigured === false && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              AI highlight analyzer is temporarily unconfigured on the server. You can still trim
              clips manually, style 9:16 hook banners, and export MP4 Shorts locally.
            </span>
          </div>
        )}

        {/* Quick Starter Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F172A]">
            <Flame className="w-4 h-4 text-[#FF6B00] shrink-0" />
            <span>Starter Highlight Projects:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SHORTS_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                onClick={() => handleLoadStarter(starter.id)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT WORKFLOW (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Source Media & Highlight Finder */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#1E40AF]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    01. Long Video / Podcast Source
                  </h2>
                </div>
                <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('media')}
                    className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                      inputMode === 'media' ? 'bg-white text-[#1E40AF] shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Upload Media
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('transcript')}
                    className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                      inputMode === 'transcript'
                        ? 'bg-white text-[#1E40AF] shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Paste Transcript
                  </button>
                </div>
              </div>

              {inputMode === 'media' ? (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,audio/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{mediaFile ? 'Replace Video / Audio' : 'Upload MP4 / WebM / MP3'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoadingDemo}
                      onClick={handleLoadSampleVideo}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isLoadingDemo ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                      )}
                      <span>Load 10s Sample Video</span>
                    </button>
                  </div>
                  {mediaFile && (
                    <div className="text-xs font-medium text-slate-600">
                      Loaded: <span className="font-bold text-[#0F172A]">{mediaFile.name}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{durationSec.toFixed(1)}s total</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Podcast / Video Transcript
                  </label>
                  <textarea
                    rows={3}
                    value={sourceTranscript}
                    onChange={(e) => setSourceTranscript(e.target.value)}
                    placeholder="Paste your long video or podcast transcript here..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hook &amp; Caption Language
                  </label>
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value as ShortTargetLanguage)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {SHORTS_LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Highlight Clips to Extract
                  </label>
                  <select
                    value={targetClipCount}
                    onChange={(e) => setTargetClipCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={2}>2 Best Highlights</option>
                    <option value={3}>3 Viral Highlights</option>
                    <option value={4}>4 Viral Highlights</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleAnalyzeHighlights}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Scanning Speech for High-Retention Moments...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Find Viral Shorts Highlights</span>
                  </>
                )}
              </button>
            </div>

            {/* Step 2: Highlight Clips Selector & Fine-Tune Editor */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#FF6B00]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    02. Detected Shorts ({highlights.length})
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Language: {detectedLanguage}
                </span>
              </div>

              {/* Clean interactive clip selector list (unboxed quiet metadata) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {highlights.map((clip, idx) => {
                  const isActive = selectedClip?.id === clip.id;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => handleSelectClip(clip)}
                      className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer space-y-1.5 ${
                        isActive
                          ? 'border-[#FF6B00] bg-orange-50/60 ring-1 ring-[#FF6B00]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-500 tabular-nums">
                        Clip #{idx + 1} · Hook Score {clip.viralityScore}/100 · {clip.startSec}s–
                        {clip.endSec}s
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A] line-clamp-1">
                        {clip.title}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{clip.reason}</p>
                    </button>
                  );
                })}
              </div>

              {/* Active Clip Editor */}
              {selectedClip && (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Top Hook Banner Text
                      </label>
                      <input
                        type="text"
                        value={selectedClip.hookHeadline}
                        onChange={(e) => updateSelectedClip({ hookHeadline: e.target.value })}
                        placeholder="Catchy 3-second hook headline..."
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Trim Start (s)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          max={Math.max(0, selectedClip.endSec - 1)}
                          value={selectedClip.startSec}
                          onChange={(e) =>
                            updateSelectedClip({
                              startSec: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-semibold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Trim End (s)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min={selectedClip.startSec + 1}
                          max={durationSec}
                          value={selectedClip.endSec}
                          onChange={(e) =>
                            updateSelectedClip({
                              endSec: Math.max(
                                selectedClip.startSec + 1,
                                Math.min(durationSec, Number(e.target.value) || 3)
                              ),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-semibold tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Captions inside selected clip */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        Short Clip Captions ({selectedClip.captions.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddCaptionLine}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Caption</span>
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                      {selectedClip.captions.map((cap) => (
                        <div key={cap.id} className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.1"
                            min={0}
                            max={selectedClipDuration}
                            value={cap.startSec}
                            onChange={(e) =>
                              updateCaptionLine(cap.id, {
                                startSec: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            aria-label="Caption start seconds"
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                          <input
                            type="number"
                            step="0.1"
                            min={0.3}
                            max={selectedClipDuration}
                            value={cap.endSec}
                            onChange={(e) =>
                              updateCaptionLine(cap.id, {
                                endSec: Math.max(cap.startSec + 0.3, Number(e.target.value) || 1),
                              })
                            }
                            aria-label="Caption end seconds"
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                          <input
                            type="text"
                            value={cap.text}
                            onChange={(e) => updateCaptionLine(cap.id, { text: e.target.value })}
                            className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                          />
                          {selectedClip.captions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCaptionLine(cap.id)}
                              aria-label="Remove caption"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PREVIEW & EXPORT (5 cols) */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-slate-200 bg-[#070B16] p-4 space-y-3 text-white">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold">{selectedClip?.title || 'Short Preview'}</span>
                <span className="tabular-nums text-slate-400">
                  {selectedClipDuration.toFixed(1)}s Clip
                </span>
              </div>

              <div className="relative w-full aspect-[9/14] max-h-[380px] rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
                <canvas ref={previewCanvasRef} className="max-w-full max-h-full object-contain" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-full bg-[#FF6B00] hover:bg-[#EA580C] flex items-center justify-center text-white shrink-0 cursor-pointer"
                  aria-label={isPlaying ? 'Pause clip preview' : 'Play clip preview'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1 space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={selectedClipDuration}
                    step={0.05}
                    value={localTimeSec}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    className="w-full accent-[#FF6B00] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                    <span>{localTimeSec.toFixed(1)}s</span>
                    <span>{selectedClipDuration.toFixed(1)}s</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reframe & Export Options */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Crop className="w-4 h-4 text-[#1E40AF]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                  03. Reframe &amp; Export Short MP4
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {SHORTS_LAYOUT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayout(opt.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      layout === opt.id
                        ? 'border-[#1E40AF] bg-indigo-50/70 text-[#1E3A8A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{opt.label}</div>
                    <div className="text-[11px] text-slate-500">{opt.ratioHint}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showHookBanner}
                      onChange={(e) => setShowHookBanner(e.target.checked)}
                      className="rounded border-slate-300 text-[#FF6B00]"
                    />
                    <span>Hook Banner</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCaptions}
                      onChange={(e) => setShowCaptions(e.target.checked)}
                      className="rounded border-slate-300 text-[#1E40AF]"
                    />
                    <span>Captions</span>
                  </label>
                </div>

                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
                  {(['720p', '1080p'] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        quality === q ? 'bg-white text-[#1E40AF] shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {isExporting && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1E3A8A]">
                    <span>{exportStage || 'Rendering Short MP4...'}</span>
                    <span className="tabular-nums">{exportProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-indigo-200 overflow-hidden">
                    <div
                      className="h-full bg-[#1E40AF] transition-all duration-200"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isExporting || !selectedClip}
                onClick={handleExportShortMp4}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting Short Clip...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export Short Clip (MP4)</span>
                  </>
                )}
              </button>

              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoNotice && !errorMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoNotice}</span>
                </div>
              )}

              {outputUrl && (
                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/ai-shorts-clipper"
                  toolTitle={toolMeta?.title[uiLang]}
                  fileSizeBytes={outputBytes}
                  detailText={`${outputSummary} · .${outputExt.toUpperCase()}`}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
