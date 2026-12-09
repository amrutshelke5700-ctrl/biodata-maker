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
  Scissors,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  VIRAL_ASPECT_OPTIONS,
  VIRAL_CAPTION_STYLE_OPTIONS,
  VIRAL_CLIP_STARTERS,
  ViralAspectLayout,
  ViralCaptionChunk,
  ViralCaptionStyle,
  ViralExtractedClip,
  extractViralClipsApi,
  fetchViralClipStatusApi,
} from '../../services/viralClipService';
import {
  createDemoVideoFile,
  exportViralClipMp4,
  extractCompactMonoWavBase64,
  getViralExportSize,
  renderViralClipFrame,
} from '../../utils/viralClipRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiViralClipExtractorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const DEFAULT_STARTER = VIRAL_CLIP_STARTERS[0];

export const AiViralClipExtractorTool: React.FC<AiViralClipExtractorToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-viral-clip-extractor'),
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [inputMode, setInputMode] = useState<'media' | 'transcript'>('media');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaObjectUrl, setMediaObjectUrl] = useState('');
  const [isVideoSource, setIsVideoSource] = useState(true);
  const [durationSec, setDurationSec] = useState(DEFAULT_STARTER.durationSec);

  const [transcriptText, setTranscriptText] = useState(DEFAULT_STARTER.transcriptText);
  const [nicheFocus, setNicheFocus] = useState(DEFAULT_STARTER.nicheFocus);
  const [detectedTopic, setDetectedTopic] = useState('SaaS Growth & Creator Hooks');
  const [targetClipCount, setTargetClipCount] = useState(3);

  const [clips, setClips] = useState<ViralExtractedClip[]>(DEFAULT_STARTER.clips);
  const [selectedClipId, setSelectedClipId] = useState<string>(DEFAULT_STARTER.clips[0].id);

  const [layout, setLayout] = useState<ViralAspectLayout>('9:16-blur');
  const [captionStyle, setCaptionStyle] = useState<ViralCaptionStyle>('hormozi');
  const [showHookBanner, setShowHookBanner] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [localTimeSec, setLocalTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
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
    () => clips.find((c) => c.id === selectedClipId) || clips[0] || null,
    [clips, selectedClipId]
  );

  const selectedClipDuration = selectedClip
    ? Math.max(1, selectedClip.endSec - selectedClip.startSec)
    : 5;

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
    fetchViralClipStatusApi()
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

      const { width, height } = getViralExportSize(layout, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      renderViralClipFrame({
        ctx,
        videoEl: isVideoSource ? hiddenVideoRef.current : null,
        width,
        height,
        localTimeSec: localT,
        clip: selectedClip,
        layout,
        captionStyle,
        showHookBanner,
        showCaptions,
        backdropTitle: mediaFile ? mediaFile.name : selectedClip.title,
      });
    },
    [captionStyle, isVideoSource, layout, mediaFile, selectedClip, showCaptions, showHookBanner]
  );

  useEffect(() => {
    drawCanvasAtLocalTime(localTimeSec);
  }, [drawCanvasAtLocalTime, localTimeSec]);

  const loadSelectedFile = (file: File) => {
    stopPlayback();
    setErrorMessage(null);
    setInfoNotice(null);
    if (trackedMediaUrl.current) URL.revokeObjectURL(trackedMediaUrl.current);

    const isVideo =
      file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name);
    const url = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaObjectUrl(url);
    setIsVideoSource(isVideo);
    setInputMode('media');
    setLocalTimeSec(0);

    if (!isVideo) {
      const tempAudio = document.createElement('audio');
      tempAudio.preload = 'metadata';
      tempAudio.src = url;
      tempAudio.onloadedmetadata = () => {
        if (Number.isFinite(tempAudio.duration) && tempAudio.duration > 1) {
          setDurationSec(Math.round(tempAudio.duration * 10) / 10);
        }
      };
    }
  };

  const handleLoadStarter = (starterId: string) => {
    const starter = VIRAL_CLIP_STARTERS.find((s) => s.id === starterId);
    if (!starter) return;
    stopPlayback();
    setTranscriptText(starter.transcriptText);
    setNicheFocus(starter.nicheFocus);
    setDurationSec(starter.durationSec);
    const cloned = starter.clips.map((c) => ({
      ...c,
      captions: c.captions.map((cap) => ({ ...cap })),
    }));
    setClips(cloned);
    setSelectedClipId(cloned[0].id);
    setLocalTimeSec(0);
    setErrorMessage(null);
    setInfoNotice(`Loaded "${starter.label}" template. Click any clip or export vertical 9:16 MP4.`);
  };

  const handleLoadSampleVideo = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    setIsLoadingSample(true);
    try {
      const sampleFile = await createDemoVideoFile();
      loadSelectedFile(sampleFile);
      setInfoNotice('Sample 10s video loaded. Click "Detect Viral Hooks" or customize & export.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate sample video.');
    } finally {
      setIsLoadingSample(false);
    }
  };

  useToolSampleLoader('/ai-viral-clip-extractor', () => {
    handleLoadStarter(VIRAL_CLIP_STARTERS[0].id);
    void handleLoadSampleVideo();
  });

  const handleExtractViralClips = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopPlayback();

    if (inputMode === 'media' && !mediaFile && transcriptText.trim().length < 20) {
      setErrorMessage('Upload a video/audio file or switch to Transcript mode and paste text.');
      return;
    }
    if (inputMode === 'transcript' && transcriptText.trim().length < 20) {
      setErrorMessage('Paste at least 20 characters of transcript or timestamped dialogue.');
      return;
    }

    setIsExtracting(true);
    try {
      let audioBase64: string | undefined;
      let mimeType: string | undefined;
      let resolvedDur = durationSec;

      if (inputMode === 'media' && mediaFile) {
        const extracted = await extractCompactMonoWavBase64(mediaFile);
        if (extracted.audioBase64) {
          audioBase64 = extracted.audioBase64;
          mimeType = extracted.mimeType;
        }
        resolvedDur = Math.max(10, Math.round(extracted.durationSec * 10) / 10);
        setDurationSec(resolvedDur);
      }

      if (!audioBase64 && transcriptText.trim().length < 20) {
        setErrorMessage(
          'No spoken audio track was detected in this file. Paste a transcript/timestamps instead.'
        );
        setIsExtracting(false);
        return;
      }

      const result = await extractViralClipsApi({
        audioBase64,
        mimeType,
        transcriptText: !audioBase64 ? transcriptText.trim() : undefined,
        durationSec: resolvedDur,
        targetClipCount,
        nicheFocus: nicheFocus.trim(),
        captionStyle,
      });

      setTranscriptText(result.sourceTranscript);
      setDetectedTopic(result.detectedTopic);
      setClips(result.clips);
      setSelectedClipId(result.clips[0].id);
      setLocalTimeSec(0);
      setInfoNotice(
        `Extracted ${result.clips.length} viral clip${result.clips.length === 1 ? '' : 's'} with animated captions.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to extract viral clips.');
    } finally {
      setIsExtracting(false);
    }
  };

  const togglePlayPreview = async () => {
    if (!selectedClip) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }

    setIsPlaying(true);
    const clipStart = selectedClip.startSec;
    const startOffset = localTimeSec >= selectedClipDuration - 0.1 ? 0 : localTimeSec;

    if (isVideoSource && hiddenVideoRef.current && mediaObjectUrl) {
      try {
        hiddenVideoRef.current.currentTime = clipStart + startOffset;
        hiddenVideoRef.current.muted = false;
        await hiddenVideoRef.current.play();
      } catch {
        // Fallback silently if browser autoplay blocks unmuted playback
        try {
          hiddenVideoRef.current.muted = true;
          await hiddenVideoRef.current.play();
        } catch {
          // ignore
        }
      }
    } else if (mediaFile && !isVideoSource) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const decoded = await ctx.decodeAudioData((await mediaFile.arrayBuffer()).slice(0));
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        src.connect(ctx.destination);
        const offset = Math.min(decoded.duration - 0.2, clipStart + startOffset);
        src.start(0, Math.max(0, offset), Math.max(0.2, selectedClipDuration - startOffset));
        audioSourceRef.current = src;
      } catch {
        // ignore audio preview errors
      }
    }

    const originPerf = performance.now();
    const tick = () => {
      const elapsed = startOffset + (performance.now() - originPerf) / 1000;
      if (elapsed >= selectedClipDuration) {
        setLocalTimeSec(selectedClipDuration);
        drawCanvasAtLocalTime(selectedClipDuration);
        stopPlayback();
        return;
      }
      setLocalTimeSec(elapsed);
      drawCanvasAtLocalTime(elapsed);
      playbackRafRef.current = requestAnimationFrame(tick);
    };
    playbackRafRef.current = requestAnimationFrame(tick);
  };

  const updateSelectedClip = (patch: Partial<ViralExtractedClip>) => {
    if (!selectedClip) return;
    setClips((prev) => prev.map((c) => (c.id === selectedClip.id ? { ...c, ...patch } : c)));
  };

  const updateCaptionItem = (captionId: string, patch: Partial<ViralCaptionChunk>) => {
    if (!selectedClip) return;
    updateSelectedClip({
      captions: selectedClip.captions.map((cap) =>
        cap.id === captionId ? { ...cap, ...patch } : cap
      ),
    });
  };

  const handleAddCaptionLine = () => {
    if (!selectedClip) return;
    const lastEnd =
      selectedClip.captions.length > 0
        ? selectedClip.captions[selectedClip.captions.length - 1].endSec
        : 0;
    const nextStart = Math.min(selectedClipDuration - 0.8, Number(lastEnd.toFixed(2)));
    const nextEnd = Math.min(selectedClipDuration, Number((nextStart + 1.8).toFixed(2)));
    updateSelectedClip({
      captions: [
        ...selectedClip.captions,
        {
          id: `vcap-custom-${Date.now()}`,
          startSec: Math.max(0, nextStart),
          endSec: Math.max(nextStart + 0.5, nextEnd),
          text: 'New viral punchline',
          emphasisWord: 'viral',
        },
      ],
    });
  };

  const handleDeleteCaptionLine = (captionId: string) => {
    if (!selectedClip || selectedClip.captions.length <= 1) return;
    updateSelectedClip({
      captions: selectedClip.captions.filter((c) => c.id !== captionId),
    });
  };

  const handleExportMp4 = async () => {
    if (!selectedClip) return;
    stopPlayback();
    setErrorMessage(null);
    setIsExporting(true);
    setExportProgress(2);
    setExportStage('Starting 9:16 encoder...');

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const rendered = await exportViralClipMp4({
        mediaFile,
        isVideoSource,
        clip: selectedClip,
        layout,
        captionStyle,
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

      if (trackedOutputUrl.current) URL.revokeObjectURL(trackedOutputUrl.current);
      const nextUrl = URL.createObjectURL(rendered.blob);
      setOutputUrl(nextUrl);
      setOutputExt(rendered.extension);
      setOutputBytes(rendered.blob.size);
      setOutputSummary(
        `${selectedClip.title} (${rendered.width}×${rendered.height} ${rendered.extension.toUpperCase()})`
      );
      onToolDownload();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to export clip video.');
      }
    } finally {
      setIsExporting(false);
      exportAbortRef.current = null;
    }
  };

  const handleDownloadOutput = () => {
    if (!outputUrl || !selectedClip) return;
    const safeSlug =
      selectedClip.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'viral-short-clip';
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = `${safeSlug}-${layout.replace(':', 'x')}.${outputExt}`;
    a.click();
    onToolDownload();
  };

  return (
    <ToolShell
      route="/ai-viral-clip-extractor"
      title={toolMeta?.title[uiLang] || 'AI Long-to-Short Viral Clip Extractor'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ||
        'Upload long video or paste transcript/timestamps -> Gemini AI finds viral hook moments & generates vertical 9:16 clips with bold animated captions.'
      }
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-6">
        {geminiConfigured === false && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <p>
              Server AI key is currently unavailable. You can still load presets, edit timestamps,
              customize animated captions, and export 9:16 clips cleanly.
            </p>
          </div>
        )}

        {/* Input & AI Hook Detection Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Input + Clips + Customization */}
          <div className="lg:col-span-7 space-y-5">
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    1. Source Video or Timestamped Transcript
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Podcasts, interviews, YouTube videos, webinars · $0 Free vs $29/mo clippers
                  </p>
                </div>

                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setInputMode('media')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      inputMode === 'media'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Upload Video / Audio
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('transcript')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      inputMode === 'transcript'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Paste Transcript &amp; Timestamps
                  </button>
                </div>
              </div>

              {inputMode === 'media' ? (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) loadSelectedFile(file);
                    }}
                  />
                  <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 text-center space-y-3">
                    <div className="mx-auto w-11 h-11 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {mediaFile ? mediaFile.name : 'Drop MP4, WebM, MOV, MP3, or WAV file'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {mediaFile
                          ? `${(mediaFile.size / (1024 * 1024)).toFixed(2)} MB · ${durationSec.toFixed(1)}s duration`
                          : 'Audio stays browser-processed; compact speech track analyzed by Gemini'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity min-h-[40px]"
                      >
                        {mediaFile ? 'Change File' : 'Choose Video / Audio'}
                      </button>
                      <button
                        type="button"
                        disabled={isLoadingSample}
                        onClick={handleLoadSampleVideo}
                        className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 transition-colors min-h-[40px] inline-flex items-center gap-1.5"
                      >
                        {isLoadingSample ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Film className="w-3.5 h-3.5 text-rose-600" />
                        )}
                        Load Sample Video (10s)
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {VIRAL_CLIP_STARTERS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleLoadStarter(preset.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-rose-400 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={5}
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    placeholder="Paste YouTube transcript with timestamps like [00:15] Most creators miss this hook..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Source Duration (seconds)
                      <input
                        type="number"
                        min={10}
                        max={7200}
                        value={durationSec}
                        onChange={(e) => setDurationSec(Math.max(10, Number(e.target.value) || 60))}
                        className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Target Niche / Audience
                      <input
                        type="text"
                        value={nicheFocus}
                        onChange={(e) => setNicheFocus(e.target.value)}
                        placeholder="e.g. SaaS Founders, Tech Reviews, Fitness"
                        className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Clips to Extract:</span>
                  {[2, 3, 4, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setTargetClipCount(cnt)}
                      className={`w-8 h-8 rounded-lg font-bold tabular-nums transition-colors ${
                        targetClipCount === cnt
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isExtracting}
                  onClick={handleExtractViralClips}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 text-white text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity inline-flex items-center gap-2 min-h-[44px]"
                >
                  {isExtracting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Detecting Viral Hooks...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Detect Viral Hooks
                    </>
                  )}
                </button>
              </div>

              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}
              {infoNotice && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{infoNotice}</span>
                </div>
              )}
            </section>

            {/* 2. Ranked Viral Clips */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    2. Ranked Viral Hook Moments
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {detectedTopic} · {clips.length} clips ready
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {clips.map((clip, idx) => {
                  const isActive = clip.id === selectedClip?.id;
                  const clipLen = Math.max(0.5, clip.endSec - clip.startSec);
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setSelectedClipId(clip.id);
                        setLocalTimeSec(0);
                      }}
                      className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                        isActive
                          ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-black text-rose-600 tabular-nums">
                            #{idx + 1}
                          </span>
                          <span className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                            {clip.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                          <span className="text-emerald-600 inline-flex items-center gap-1 font-bold">
                            <Flame className="w-3.5 h-3.5" />
                            {clip.viralScore}/100
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {clip.startSec.toFixed(1)}s–{clip.endSec.toFixed(1)}s ({clipLen.toFixed(1)}s)
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                        {clip.hookType} · {clip.suggestedPlatform} — {clip.whyItGoesViral}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Selected Clip Trim + Animated Caption Editor */}
            {selectedClip && (
              <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
                    <Scissors className="w-4 h-4 text-rose-600" />
                    3. Hook Headline, Trim &amp; Bold Animated Captions
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddCaptionLine}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Caption Chunk
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="sm:col-span-3 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Top Hook Banner Text
                    <input
                      type="text"
                      value={selectedClip.hookHeadline}
                      onChange={(e) => updateSelectedClip({ hookHeadline: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Start (sec)
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={Math.max(0, selectedClip.endSec - 1)}
                      value={selectedClip.startSec}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        updateSelectedClip({
                          startSec: Math.min(val, selectedClip.endSec - 1),
                        });
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    End (sec)
                    <input
                      type="number"
                      step="0.5"
                      min={selectedClip.startSec + 1}
                      max={Math.max(selectedClip.startSec + 1, durationSec)}
                      value={selectedClip.endSec}
                      onChange={(e) => {
                        const val = Number(e.target.value) || selectedClip.startSec + 2;
                        updateSelectedClip({
                          endSec: Math.max(selectedClip.startSec + 1, Math.min(durationSec, val)),
                        });
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
                    />
                  </label>
                  <div className="flex items-end pb-1 gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showHookBanner}
                        onChange={(e) => setShowHookBanner(e.target.checked)}
                        className="rounded accent-rose-600"
                      />
                      Hook Banner
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showCaptions}
                        onChange={(e) => setShowCaptions(e.target.checked)}
                        className="rounded accent-rose-600"
                      />
                      Captions
                    </label>
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selectedClip.captions.map((cap, cIdx) => (
                    <div
                      key={cap.id}
                      className="grid grid-cols-12 gap-2 items-center rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <span className="col-span-1 text-xs font-bold text-slate-400 tabular-nums text-center">
                        {cIdx + 1}
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        value={cap.startSec}
                        aria-label="Caption start seconds"
                        onChange={(e) =>
                          updateCaptionItem(cap.id, {
                            startSec: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs tabular-nums"
                      />
                      <input
                        type="number"
                        step="0.1"
                        min={0.5}
                        value={cap.endSec}
                        aria-label="Caption end seconds"
                        onChange={(e) =>
                          updateCaptionItem(cap.id, {
                            endSec: Math.max(cap.startSec + 0.4, Number(e.target.value) || 1),
                          })
                        }
                        className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs tabular-nums"
                      />
                      <input
                        type="text"
                        value={cap.text}
                        aria-label="Caption spoken text"
                        onChange={(e) => updateCaptionItem(cap.id, { text: e.target.value })}
                        className="col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={cap.emphasisWord}
                        placeholder="Highlight word"
                        aria-label="Emphasis word"
                        onChange={(e) => updateCaptionItem(cap.id, { emphasisWord: e.target.value })}
                        className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs text-rose-600 font-semibold"
                      />
                      <button
                        type="button"
                        disabled={selectedClip.captions.length <= 1}
                        onClick={() => handleDeleteCaptionLine(cap.id)}
                        aria-label="Delete caption line"
                        className="col-span-1 p-1.5 rounded-lg text-slate-400 hover:text-red-600 disabled:opacity-30 flex justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Live 9:16 Studio Preview & Export */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
            <section className="bg-slate-950 text-white rounded-2xl border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold">
                  <Smartphone className="w-4 h-4 text-rose-400" />
                  <span>Vertical 9:16 Studio</span>
                </div>
                <span className="text-xs text-slate-400 tabular-nums">
                  {localTimeSec.toFixed(1)}s / {selectedClipDuration.toFixed(1)}s
                </span>
              </div>

              {/* Hidden source video element driving frame sampling */}
              {mediaObjectUrl && isVideoSource && (
                <video
                  ref={hiddenVideoRef}
                  src={mediaObjectUrl}
                  playsInline
                  preload="auto"
                  className="hidden"
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 1) {
                      setDurationSec(Math.round(dur * 10) / 10);
                    }
                    drawCanvasAtLocalTime(0);
                  }}
                />
              )}

              <div className="flex justify-center">
                <div
                  className={`relative rounded-2xl overflow-hidden border border-slate-800 bg-black shadow-2xl ${
                    layout === '1:1'
                      ? 'w-full max-w-[320px] aspect-square'
                      : layout === '4:5'
                        ? 'w-full max-w-[300px] aspect-[4/5]'
                        : 'w-full max-w-[270px] aspect-[9/16]'
                  }`}
                >
                  <canvas
                    ref={previewCanvasRef}
                    className="w-full h-full object-contain block"
                  />
                </div>
              </div>

              {/* Transport & Scrub Bar */}
              <div className="space-y-2">
                <input
                  type="range"
                  min={0}
                  max={selectedClipDuration}
                  step={0.05}
                  value={Math.min(selectedClipDuration, localTimeSec)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setLocalTimeSec(val);
                    if (hiddenVideoRef.current && selectedClip) {
                      hiddenVideoRef.current.currentTime = selectedClip.startSec + val;
                    }
                    drawCanvasAtLocalTime(val);
                  }}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={togglePlayPreview}
                    className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pause Preview
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Play Short
                      </>
                    )}
                  </button>

                  <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs font-semibold">
                    {(['720p', '1080p'] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuality(q)}
                        className={`px-2.5 py-1 rounded-lg transition-colors ${
                          quality === q ? 'bg-rose-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Caption Style Picker */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Animated Caption Style</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {VIRAL_CAPTION_STYLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCaptionStyle(opt.id)}
                      className={`text-left rounded-xl border px-3 py-2 transition-colors ${
                        captionStyle === opt.id
                          ? 'border-amber-400 bg-amber-400/10 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[11px] text-slate-400 truncate">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio Picker */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5">
                  <Crop className="w-3.5 h-3.5 text-sky-400" />
                  <span>Framing Layout</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {VIRAL_ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLayout(opt.id)}
                      className={`text-left rounded-xl border px-3 py-2 transition-colors ${
                        layout === opt.id
                          ? 'border-rose-500 bg-rose-500/15 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[11px] text-slate-400 truncate">{opt.ratioHint}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Export CTA */}
              {isExporting ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{exportStage}</span>
                    <span className="tabular-nums text-amber-400">{exportProgress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => exportAbortRef.current?.abort()}
                    className="w-full py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Cancel Export
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!selectedClip}
                  onClick={handleExportMp4}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 text-sm font-black hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2 min-h-[46px]"
                >
                  <Download className="w-4 h-4" />
                  Export 9:16 Clip MP4 (No Watermark)
                </button>
              )}

              {outputUrl && (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-emerald-300 truncate">{outputSummary}</span>
                    {outputBytes !== null && (
                      <span className="text-emerald-200 tabular-nums shrink-0">
                        {(outputBytes / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadOutput}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black hover:bg-emerald-400 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Download {outputExt.toUpperCase()} Clip
                  </button>
                </div>
              )}
            </section>

            {outputUrl && outputBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-viral-clip-extractor"
                toolTitle={toolMeta?.title[uiLang] || 'AI Long-to-Short Viral Clip Extractor'}
                detailText={outputSummary || 'Viral Short Clip'}
                fileSizeBytes={outputBytes}
              />
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};

export default AiViralClipExtractorTool;
