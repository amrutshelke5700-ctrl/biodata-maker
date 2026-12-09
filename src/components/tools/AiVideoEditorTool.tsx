import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crop,
  Download,
  Film,
  Grid3X3,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Scissors,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { UiLang } from '../../utils/siteI18n';
import { TOOL_CATALOG } from '../../utils/routes';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import {
  AspectRatioMode,
  ColorPreset,
  ExportProgressInfo,
  ExportQuality,
  ExportResult,
  FitMode,
  TextAnimation,
  TextOverlayItem,
  TextPositionPreset,
  VideoEditorState,
  createProceduralMusicWavBlob,
  createSampleVideoFile,
  exportEditedVideo,
  getCanvasDimensions,
  renderEditedVideoFrame,
} from '../../utils/videoEditorRenderer';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiVideoEditorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type InspectorTab = 'trim' | 'crop' | 'text' | 'audio';

const INITIAL_EDITOR_STATE: VideoEditorState = {
  trimStart: 0,
  trimEnd: 6,
  playbackSpeed: 1,
  aspectRatio: '9:16',
  fitMode: 'blur-fit',
  zoom: 1,
  panX: 0,
  panY: 0,
  colorPreset: 'original',
  brightness: 100,
  contrast: 100,
  videoVolume: 1,
  bgVolume: 0.45,
  bgOffset: 0,
  loopBgAudio: true,
  overlays: [],
};

const COLOR_PRESETS: { id: ColorPreset; label: string; swatch: string }[] = [
  { id: 'original', label: 'Original', swatch: 'from-slate-200 to-slate-400' },
  { id: 'vibrant', label: 'Vibrant', swatch: 'from-blue-500 to-fuchsia-500' },
  { id: 'warm-gold', label: 'Warm Gold', swatch: 'from-amber-400 to-orange-500' },
  { id: 'cinematic', label: 'Cinematic', swatch: 'from-slate-700 to-indigo-900' },
  { id: 'bw', label: 'B & W', swatch: 'from-slate-800 to-slate-300' },
];

const TEXT_COLOR_SWATCHES = ['#FFFFFF', '#FACC15', '#38BDF8', '#FB7185', '#4ADE80', '#0F172A'];
const BG_COLOR_SWATCHES = ['#0F172A', '#1E40AF', '#7C3AED', '#BE123C', '#047857', '#000000'];

function formatTimecode(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export const AiVideoEditorTool: React.FC<AiVideoEditorToolProps> = ({
  uiLang,
  isPro = false,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-video-editor')!,
    []
  );

  // Media files & object URLs
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number>(6);
  const [videoNativeRes, setVideoNativeRes] = useState<{ w: number; h: number } | null>(null);

  const [bgAudioFile, setBgAudioFile] = useState<File | null>(null);
  const [bgAudioUrl, setBgAudioUrl] = useState<string>('');
  const [bgAudioName, setBgAudioName] = useState<string>('');

  // Editor state
  const [editorState, setEditorState] = useState<VideoEditorState>(INITIAL_EDITOR_STATE);
  const [activeTab, setActiveTab] = useState<InspectorTab>('trim');
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [exportQuality, setExportQuality] = useState<ExportQuality>('720p');
  const [showSafeZone, setShowSafeZone] = useState<boolean>(false);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMutedPreview, setIsMutedPreview] = useState<boolean>(false);
  const [loopTrim, setLoopTrim] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);

  // Loading / Export / Output state
  const [isLoadingSample, setIsLoadingSample] = useState<boolean>(false);
  const [isGeneratingTrack, setIsGeneratingTrack] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<ExportProgressInfo>({
    percent: 0,
    stage: '',
  });
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // DOM & Web Audio Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const bgAudioElRef = useRef<HTMLAudioElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const editorStateRef = useRef<VideoEditorState>(editorState);
  editorStateRef.current = editorState;

  // Cleanup object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  useEffect(() => {
    return () => {
      if (bgAudioUrl) URL.revokeObjectURL(bgAudioUrl);
    };
  }, [bgAudioUrl]);

  useEffect(() => {
    return () => {
      if (exportedVideoUrl) URL.revokeObjectURL(exportedVideoUrl);
    };
  }, [exportedVideoUrl]);

  const drawCurrentFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const videoEl = videoElRef.current;
    if (!canvas || !videoEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const st = editorStateRef.current;
    renderEditedVideoFrame(
      ctx,
      videoEl,
      canvas.width,
      canvas.height,
      st,
      videoEl.currentTime || 0
    );
  }, []);

  // Resize preview canvas cleanly whenever aspect ratio changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dims = getCanvasDimensions(editorState.aspectRatio, '720p');
    // Keep preview canvas lightweight while preserving exact aspect proportions
    const scale = 0.65;
    canvas.width = Math.round(dims.width * scale);
    canvas.height = Math.round(dims.height * scale);
    drawCurrentFrame();
  }, [editorState.aspectRatio, drawCurrentFrame]);

  // Re-render frame immediately whenever visual settings change while paused
  useEffect(() => {
    drawCurrentFrame();
  }, [editorState, currentTime, drawCurrentFrame]);

  // Sync audio volumes and playback rate to live preview elements
  useEffect(() => {
    const videoEl = videoElRef.current;
    if (videoEl) {
      videoEl.playbackRate = editorState.playbackSpeed;
      videoEl.muted = isMutedPreview || editorState.videoVolume <= 0.01;
      videoEl.volume = Math.min(1, Math.max(0, editorState.videoVolume));
    }
    const bgEl = bgAudioElRef.current;
    if (bgEl) {
      bgEl.muted = isMutedPreview || editorState.bgVolume <= 0.01;
      bgEl.volume = Math.min(1, Math.max(0, editorState.bgVolume));
      bgEl.loop = editorState.loopBgAudio;
    }
  }, [
    editorState.playbackSpeed,
    editorState.videoVolume,
    editorState.bgVolume,
    editorState.loopBgAudio,
    isMutedPreview,
  ]);

  // 60fps animation loop during active playback
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;

    const step = () => {
      const videoEl = videoElRef.current;
      const st = editorStateRef.current;
      if (!videoEl) return;

      const t = videoEl.currentTime;
      setCurrentTime(t);
      drawCurrentFrame();

      if (t >= st.trimEnd || videoEl.ended) {
        if (loopTrim) {
          videoEl.currentTime = st.trimStart;
          if (bgAudioElRef.current && bgAudioUrl) {
            bgAudioElRef.current.currentTime = st.bgOffset;
            void bgAudioElRef.current.play().catch(() => undefined);
          }
          void videoEl.play().catch(() => undefined);
        } else {
          videoEl.pause();
          bgAudioElRef.current?.pause();
          setIsPlaying(false);
          return;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, loopTrim, bgAudioUrl, drawCurrentFrame]);

  const loadVideoIntoEditor = (file: File) => {
    setErrorMsg('');
    setExportResult(null);
    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
      setExportedVideoUrl('');
    }
    setIsPlaying(false);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const nextUrl = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoUrl(nextUrl);
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setErrorMsg('Please select a valid video file (MP4, WebM, MOV).');
      return;
    }
    loadVideoIntoEditor(file);
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handleLoadSampleClip = async () => {
    setErrorMsg('');
    setIsLoadingSample(true);
    try {
      const sampleFile = await createSampleVideoFile();
      loadVideoIntoEditor(sampleFile);
      // Add an example welcome overlay so user immediately sees text overlay editing
      const sampleOverlay: TextOverlayItem = {
        id: `txt-${Date.now()}`,
        text: 'SadhanBox Studio Reel',
        startTime: 0.4,
        endTime: 3.2,
        position: 'bottom',
        offsetYPercent: 0,
        fontSize: 40,
        textColor: '#FFFFFF',
        bgColor: '#1E40AF',
        bgOpacity: 0.85,
        animation: 'pop',
      };
      setEditorState((prev) => ({
        ...prev,
        overlays: prev.overlays.length === 0 ? [sampleOverlay] : prev.overlays,
      }));
      setSelectedOverlayId((prev) => prev ?? sampleOverlay.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create sample video.');
    } finally {
      setIsLoadingSample(false);
    }
  };

  useToolSampleLoader('/ai-video-editor', () => {
    void handleLoadSampleClip();
  });

  const handleVideoLoadedMetadata = () => {
    const videoEl = videoElRef.current;
    if (!videoEl) return;
    const dur = Math.max(0.5, Number.isFinite(videoEl.duration) ? videoEl.duration : 6);
    setVideoDuration(dur);
    setVideoNativeRes({
      w: videoEl.videoWidth || 1280,
      h: videoEl.videoHeight || 720,
    });
    setEditorState((prev) => ({
      ...prev,
      trimStart: 0,
      trimEnd: Number(dur.toFixed(1)),
      overlays: prev.overlays.map((ov) => ({
        ...ov,
        startTime: Math.min(ov.startTime, Math.max(0, dur - 0.5)),
        endTime: Math.min(ov.endTime, dur),
      })),
    }));
    videoEl.currentTime = 0;
    setCurrentTime(0);
    window.setTimeout(drawCurrentFrame, 60);
  };

  const handleTogglePlay = async () => {
    const videoEl = videoElRef.current;
    if (!videoEl || !videoFile) return;

    if (isPlaying) {
      videoEl.pause();
      bgAudioElRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (videoEl.currentTime < editorState.trimStart || videoEl.currentTime >= editorState.trimEnd) {
      videoEl.currentTime = editorState.trimStart;
      setCurrentTime(editorState.trimStart);
    }

    try {
      await videoEl.play();
      if (bgAudioElRef.current && bgAudioUrl) {
        const relPos = (videoEl.currentTime - editorState.trimStart) / editorState.playbackSpeed;
        bgAudioElRef.current.currentTime = Math.max(0, editorState.bgOffset + relPos);
        void bgAudioElRef.current.play().catch(() => undefined);
      }
      setIsPlaying(true);
    } catch {
      setErrorMsg('Browser blocked autoplay. Tap Play again to preview.');
    }
  };

  const handleSeekTo = (timeSec: number) => {
    const clamped = Math.max(0, Math.min(videoDuration, timeSec));
    setCurrentTime(clamped);
    if (videoElRef.current) {
      videoElRef.current.currentTime = clamped;
    }
    if (bgAudioElRef.current && bgAudioUrl && isPlaying) {
      const relPos = Math.max(0, clamped - editorState.trimStart) / editorState.playbackSpeed;
      bgAudioElRef.current.currentTime = Math.max(0, editorState.bgOffset + relPos);
    }
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setErrorMsg('Please choose a valid audio file (MP3, WAV, AAC, OGG).');
      return;
    }
    if (bgAudioUrl) URL.revokeObjectURL(bgAudioUrl);
    const nextUrl = URL.createObjectURL(file);
    setBgAudioFile(file);
    setBgAudioUrl(nextUrl);
    setBgAudioName(file.name);
    setErrorMsg('');
    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const handleLoadBuiltInAudio = async (preset: 'lofi' | 'upbeat' | 'ambient') => {
    setErrorMsg('');
    setIsGeneratingTrack(true);
    try {
      const wavBlob = await createProceduralMusicWavBlob(preset, 10);
      const label =
        preset === 'lofi'
          ? 'Lo-Fi Chill Beat.wav'
          : preset === 'upbeat'
          ? 'Upbeat Promo Pulse.wav'
          : 'Warm Ambient Pad.wav';
      const file = new File([wavBlob], label, { type: 'audio/wav' });
      if (bgAudioUrl) URL.revokeObjectURL(bgAudioUrl);
      setBgAudioFile(file);
      setBgAudioUrl(URL.createObjectURL(file));
      setBgAudioName(label);
    } catch {
      setErrorMsg('Could not synthesize background audio track.');
    } finally {
      setIsGeneratingTrack(false);
    }
  };

  const handleRemoveBgAudio = () => {
    bgAudioElRef.current?.pause();
    if (bgAudioUrl) URL.revokeObjectURL(bgAudioUrl);
    setBgAudioFile(null);
    setBgAudioUrl('');
    setBgAudioName('');
  };

  const handleAddOverlay = () => {
    const id = `txt-${Date.now()}`;
    const start = Number(Math.min(Math.max(editorState.trimStart, currentTime), Math.max(0, videoDuration - 1)).toFixed(1));
    const end = Number(Math.min(editorState.trimEnd, start + 3).toFixed(1));
    const nextItem: TextOverlayItem = {
      id,
      text: 'New Text Overlay',
      startTime: start,
      endTime: Math.max(start + 0.5, end),
      position: 'bottom',
      offsetYPercent: 0,
      fontSize: 42,
      textColor: '#FFFFFF',
      bgColor: '#0F172A',
      bgOpacity: 0.78,
      animation: 'fade',
    };
    setEditorState((prev) => ({
      ...prev,
      overlays: [...prev.overlays, nextItem],
    }));
    setSelectedOverlayId(id);
    setActiveTab('text');
  };

  const activeOverlay = useMemo(
    () =>
      editorState.overlays.find((o) => o.id === selectedOverlayId) ||
      editorState.overlays[0] ||
      null,
    [editorState.overlays, selectedOverlayId]
  );

  const updateActiveOverlay = (patch: Partial<TextOverlayItem>) => {
    if (!activeOverlay) return;
    setEditorState((prev) => ({
      ...prev,
      overlays: prev.overlays.map((item) =>
        item.id === activeOverlay.id ? { ...item, ...patch } : item
      ),
    }));
  };

  const deleteActiveOverlay = (id: string) => {
    setEditorState((prev) => {
      const next = prev.overlays.filter((item) => item.id !== id);
      if (selectedOverlayId === id) {
        setSelectedOverlayId(next[0]?.id ?? null);
      }
      return { ...prev, overlays: next };
    });
  };

  const handleStartExport = async () => {
    if (!videoFile) {
      setErrorMsg('Upload a video or click "Try Sample Clip" first.');
      return;
    }

    if (isPlaying) {
      videoElRef.current?.pause();
      bgAudioElRef.current?.pause();
      setIsPlaying(false);
    }

    setErrorMsg('');
    setExportResult(null);
    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
      setExportedVideoUrl('');
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsExporting(true);
    setExportProgress({ percent: 2, stage: 'Starting video export...' });

    try {
      const result = await exportEditedVideo({
        videoFile,
        videoDuration,
        bgAudioFile,
        state: editorState,
        quality: exportQuality,
        onProgress: setExportProgress,
        signal: controller.signal,
      });
      const outUrl = URL.createObjectURL(result.blob);
      setExportResult(result);
      setExportedVideoUrl(outUrl);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('Export cancelled.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Video export failed. Try a shorter trim duration or 720p mode.'
        );
      }
    } finally {
      setIsExporting(false);
      abortControllerRef.current = null;
    }
  };

  const handleDownloadOutput = () => {
    if (!exportedVideoUrl || !exportResult) return;
    const baseName = videoFile?.name.replace(/\.[^.]+$/, '') || 'sadhanbox-edited';
    const link = document.createElement('a');
    link.href = exportedVideoUrl;
    link.download = `${baseName}-${editorState.aspectRatio.replace(':', 'x')}.${exportResult.extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onToolDownload();
  };

  const trimmedDuration = Math.max(0.1, editorState.trimEnd - editorState.trimStart);
  const outputDuration = trimmedDuration / Math.max(0.25, editorState.playbackSpeed);
  const previewContainerAspectClass =
    editorState.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[460px]'
      : editorState.aspectRatio === '16:9'
      ? 'aspect-video max-h-[380px] w-full'
      : 'aspect-square max-h-[420px]';

  return (
    <ToolShell
      route="/ai-video-editor"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      isPro={isPro}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {/* Hidden backing media elements for Canvas + Audio sync */}
      {videoUrl && (
        <video
          ref={videoElRef}
          src={videoUrl}
          playsInline
          preload="auto"
          onLoadedMetadata={handleVideoLoadedMetadata}
          onSeeked={drawCurrentFrame}
          className="hidden"
        />
      )}
      {bgAudioUrl && <audio ref={bgAudioElRef} src={bgAudioUrl} preload="auto" className="hidden" />}

      <div className="space-y-5">
        {/* Top Upload / Quick Media Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoFileChange}
              className="hidden"
              id="ai-video-editor-file-input"
            />
            <label
              htmlFor="ai-video-editor-file-input"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 rounded-xl cursor-pointer shadow-xs transition-all whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{videoFile ? 'Replace Video' : 'Upload Video (MP4 / WebM / MOV)'}</span>
            </label>

            <button
              type="button"
              onClick={() => void handleLoadSampleClip()}
              disabled={isLoadingSample || isExporting}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] bg-indigo-50/70 hover:bg-indigo-100/80 border border-indigo-200/80 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isLoadingSample ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isLoadingSample ? 'Preparing Sample...' : 'Try Sample Clip'}</span>
            </button>
          </div>

          {videoFile && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 tabular-nums">
              <span className="font-bold text-slate-900 truncate max-w-[190px]">{videoFile.name}</span>
              {videoNativeRes && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {videoNativeRes.w}×{videoNativeRes.h}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Out: {outputDuration.toFixed(1)}s</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-800"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="flex-1 break-words">{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              aria-label="Dismiss error"
              className="p-1 text-rose-600 hover:text-rose-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main 12-Column Responsive Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: Live Canvas Stage + Multi-Track Timeline */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {/* Dark Studio Canvas Stage */}
            <div
              data-preserve-light="true"
              className="relative rounded-2xl bg-[#0B0F19] border border-slate-800 p-3 sm:p-4 flex flex-col items-center justify-center gap-3 overflow-hidden"
            >
              {/* Top Stage Bar */}
              <div className="w-full flex items-center justify-between gap-2 text-xs text-slate-300">
                <div className="flex items-center gap-2 tabular-nums">
                  <Film className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-white">Canvas {editorState.aspectRatio}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400">
                    {getCanvasDimensions(editorState.aspectRatio, exportQuality).width}×
                    {getCanvasDimensions(editorState.aspectRatio, exportQuality).height}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSafeZone((prev) => !prev)}
                  aria-pressed={showSafeZone}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    showSafeZone
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Safe Grid</span>
                </button>
              </div>

              {/* Canvas Frame or Empty Dropzone */}
              {!videoFile ? (
                <label
                  htmlFor="ai-video-editor-file-input"
                  className="w-full min-h-[300px] sm:min-h-[360px] rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-400 bg-slate-900/60 flex flex-col items-center justify-center text-center p-6 gap-3 cursor-pointer transition-colors"
                >
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                    <Upload className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <p className="text-sm sm:text-base font-bold text-white">
                      Drop a video here or tap to upload
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Trim clips, smart-crop to 9:16 Reels / 16:9 YouTube / 1:1 Square, add Marathi/Hindi/English text overlays, mix background music &amp; export MP4 directly inside your browser.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Select Video File</span>
                  </span>
                </label>
              ) : (
                <div className="relative w-full flex items-center justify-center py-1">
                  <div
                    className={`relative mx-auto overflow-hidden rounded-xl border border-slate-700 bg-black shadow-2xl ${previewContainerAspectClass}`}
                  >
                    <canvas
                      ref={canvasRef}
                      className="w-full h-full object-contain block"
                    />
                    {showSafeZone && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 border-2 border-amber-400/40"
                      >
                        <div className="absolute inset-x-[8%] top-[12%] bottom-[18%] border border-dashed border-cyan-300/60 rounded-md" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Transport Controls */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/90">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!videoFile}
                    onClick={() => void handleTogglePlay()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[96px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 shrink-0" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 shrink-0" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!videoFile}
                    onClick={() => setIsMutedPreview((m) => !m)}
                    aria-label={isMutedPreview ? 'Unmute preview' : 'Mute preview'}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition-colors cursor-pointer"
                  >
                    {isMutedPreview ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!videoFile}
                    onClick={() => setLoopTrim((l) => !l)}
                    aria-pressed={loopTrim}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                      loopTrim
                        ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>Loop Trim</span>
                  </button>
                </div>

                <div className="text-xs font-mono font-bold text-slate-200 tabular-nums">
                  {formatTimecode(currentTime)} <span className="text-slate-500">/</span>{' '}
                  {formatTimecode(videoDuration)}
                </div>
              </div>
            </div>

            {/* Interactive Multi-Track Timeline */}
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <Scissors className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                  <span>Timeline &amp; Trim Window</span>
                </div>
                <span className="text-xs font-semibold text-[#1E40AF] tabular-nums">
                  Selected: {formatTimecode(editorState.trimStart)} –{' '}
                  {formatTimecode(editorState.trimEnd)} ({trimmedDuration.toFixed(1)}s)
                </span>
              </div>

              {/* Scrubber Slider */}
              <div className="space-y-1.5">
                <label htmlFor="timeline-playhead-range" className="sr-only">
                  Timeline Playhead Position
                </label>
                <input
                  id="timeline-playhead-range"
                  type="range"
                  min={0}
                  max={videoDuration}
                  step={0.05}
                  disabled={!videoFile}
                  value={currentTime}
                  onChange={(e) => handleSeekTo(Number(e.target.value))}
                  className="w-full accent-[#4F46E5] cursor-pointer disabled:opacity-40"
                />

                {/* Visual Multi-Track Strip */}
                <div className="relative rounded-xl bg-white border border-indigo-200/75 p-2 space-y-1.5 overflow-hidden">
                  {/* Playhead marker line */}
                  {videoDuration > 0 && (
                    <div
                      aria-hidden="true"
                      style={{
                        left: `${Math.min(100, Math.max(0, (currentTime / videoDuration) * 100))}%`,
                      }}
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10"
                    />
                  )}

                  {/* Track 1: Video Clip Trim Range */}
                  <div className="relative h-7 rounded-lg bg-slate-100 overflow-hidden flex items-center">
                    <div
                      style={{
                        left: `${(editorState.trimStart / Math.max(0.1, videoDuration)) * 100}%`,
                        width: `${Math.max(
                          2,
                          ((editorState.trimEnd - editorState.trimStart) /
                            Math.max(0.1, videoDuration)) *
                            100
                        )}%`,
                      }}
                      className="absolute inset-y-0.5 rounded-md bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white text-[10px] font-bold px-2 flex items-center truncate"
                    >
                      Video Clip ({editorState.playbackSpeed}x)
                    </div>
                  </div>

                  {/* Track 2: Text Overlay Bars */}
                  <div className="relative h-6 rounded-lg bg-slate-100 overflow-hidden flex items-center">
                    {editorState.overlays.length === 0 ? (
                      <span className="px-2 text-[10px] font-medium text-slate-500">
                        No text overlays yet — add one in Text tab
                      </span>
                    ) : (
                      editorState.overlays.map((ov) => (
                        <button
                          key={ov.id}
                          type="button"
                          onClick={() => {
                            setSelectedOverlayId(ov.id);
                            setActiveTab('text');
                            handleSeekTo(ov.startTime);
                          }}
                          style={{
                            left: `${(ov.startTime / Math.max(0.1, videoDuration)) * 100}%`,
                            width: `${Math.max(
                              5,
                              ((ov.endTime - ov.startTime) / Math.max(0.1, videoDuration)) * 100
                            )}%`,
                          }}
                          className={`absolute inset-y-0.5 rounded px-1.5 text-[10px] font-bold truncate cursor-pointer text-left transition-colors ${
                            activeOverlay?.id === ov.id
                              ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-600'
                              : 'bg-amber-200 text-amber-950 hover:bg-amber-300'
                          }`}
                        >
                          {ov.text || 'Text'}
                        </button>
                      ))
                    )}
                  </div>

                  {/* Track 3: Audio Mix Track */}
                  <div className="relative h-6 rounded-lg bg-slate-100 overflow-hidden flex items-center">
                    {bgAudioFile ? (
                      <div className="w-full h-full bg-emerald-100 border border-emerald-300 rounded px-2 flex items-center justify-between text-[10px] font-bold text-emerald-900">
                        <span className="truncate">🎵 {bgAudioName}</span>
                        <span className="tabular-nums shrink-0">
                          {Math.round(editorState.bgVolume * 100)}%
                        </span>
                      </div>
                    ) : (
                      <span className="px-2 text-[10px] font-medium text-slate-500">
                        Background Audio: None (optional)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Set In / Out Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!videoFile}
                    onClick={() =>
                      setEditorState((prev) => ({
                        ...prev,
                        trimStart: Number(
                          Math.min(currentTime, Math.max(0, prev.trimEnd - 0.3)).toFixed(1)
                        ),
                      }))
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 text-xs font-bold text-[#1E40AF] cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    Set Start Here
                  </button>
                  <button
                    type="button"
                    disabled={!videoFile}
                    onClick={() =>
                      setEditorState((prev) => ({
                        ...prev,
                        trimEnd: Number(
                          Math.max(currentTime, Math.min(videoDuration, prev.trimStart + 0.3)).toFixed(
                            1
                          )
                        ),
                      }))
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 text-xs font-bold text-[#1E40AF] cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    Set End Here
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!videoFile}
                  onClick={handleAddOverlay}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Text Overlay</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: 4-Tab Studio Inspector & Export Card */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            {/* Segmented Inspector Tabs */}
            <div
              role="tablist"
              aria-label="Video Editor Controls"
              className="grid grid-cols-4 gap-1 p-1 bg-indigo-100/80 border border-indigo-200/75 rounded-2xl"
            >
              {(
                [
                  { id: 'trim', label: 'Trim', icon: Scissors },
                  { id: 'crop', label: 'Crop', icon: Crop },
                  { id: 'text', label: 'Text', icon: Type },
                  { id: 'audio', label: 'Audio', icon: Music },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white shadow-xs'
                        : 'text-slate-700 hover:text-[#1E40AF]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Inspector Panel */}
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 space-y-4">
              {activeTab === 'trim' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="trim-start-input" className="block text-xs font-bold text-slate-700">
                        Start (sec)
                      </label>
                      <input
                        id="trim-start-input"
                        type="number"
                        min={0}
                        max={Math.max(0, editorState.trimEnd - 0.3)}
                        step={0.1}
                        disabled={!videoFile}
                        value={editorState.trimStart}
                        onChange={(e) => {
                          const v = Math.max(
                            0,
                            Math.min(Number(e.target.value) || 0, editorState.trimEnd - 0.3)
                          );
                          setEditorState((prev) => ({ ...prev, trimStart: Number(v.toFixed(1)) }));
                        }}
                        className="w-full min-h-[42px] rounded-xl border border-indigo-200/80 px-3 py-2 text-sm font-bold tabular-nums text-slate-900"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="trim-end-input" className="block text-xs font-bold text-slate-700">
                        End (sec)
                      </label>
                      <input
                        id="trim-end-input"
                        type="number"
                        min={editorState.trimStart + 0.3}
                        max={videoDuration}
                        step={0.1}
                        disabled={!videoFile}
                        value={editorState.trimEnd}
                        onChange={(e) => {
                          const v = Math.min(
                            videoDuration,
                            Math.max(Number(e.target.value) || 0.3, editorState.trimStart + 0.3)
                          );
                          setEditorState((prev) => ({ ...prev, trimEnd: Number(v.toFixed(1)) }));
                        }}
                        className="w-full min-h-[42px] rounded-xl border border-indigo-200/80 px-3 py-2 text-sm font-bold tabular-nums text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Playback Speed */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-700">Playback Speed</span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[0.5, 1, 1.25, 1.5, 2].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setEditorState((prev) => ({ ...prev, playbackSpeed: spd }))}
                          className={`min-h-[40px] rounded-xl border text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                            editorState.playbackSpeed === spd
                              ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                              : 'bg-indigo-50/45 border-indigo-200/75 text-slate-700 hover:bg-indigo-50'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Look Presets */}
                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Sliders className="w-3.5 h-3.5 text-[#4F46E5]" />
                      <span>Color Preset</span>
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {COLOR_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setEditorState((prev) => ({ ...prev, colorPreset: preset.id }))
                          }
                          className={`min-h-[44px] p-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-all ${
                            editorState.colorPreset === preset.id
                              ? 'border-indigo-600 ring-2 ring-indigo-600/20 bg-indigo-50/70 text-[#1E40AF]'
                              : 'border-indigo-200/75 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-full bg-gradient-to-br ${preset.swatch}`}
                          />
                          <span className="truncate w-full text-center">{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Brightness & Contrast */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>Brightness</span>
                        <span className="tabular-nums">{editorState.brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min={70}
                        max={140}
                        value={editorState.brightness}
                        onChange={(e) =>
                          setEditorState((prev) => ({ ...prev, brightness: Number(e.target.value) }))
                        }
                        aria-label="Brightness"
                        className="w-full accent-[#4F46E5] cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>Contrast</span>
                        <span className="tabular-nums">{editorState.contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min={70}
                        max={140}
                        value={editorState.contrast}
                        onChange={(e) =>
                          setEditorState((prev) => ({ ...prev, contrast: Number(e.target.value) }))
                        }
                        aria-label="Contrast"
                        className="w-full accent-[#4F46E5] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'crop' && (
                <div className="space-y-4">
                  {/* Aspect Ratio Selector */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-700">
                      Aspect Ratio (Crop Format)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: '9:16', label: '9:16', sub: 'Reels / Shorts' },
                          { id: '16:9', label: '16:9', sub: 'YouTube' },
                          { id: '1:1', label: '1:1', sub: 'Square Post' },
                        ] as const
                      ).map((ratio) => (
                        <button
                          key={ratio.id}
                          type="button"
                          onClick={() =>
                            setEditorState((prev) => ({ ...prev, aspectRatio: ratio.id as AspectRatioMode }))
                          }
                          className={`min-h-[52px] rounded-xl border p-2 text-center cursor-pointer transition-all ${
                            editorState.aspectRatio === ratio.id
                              ? 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] border-transparent text-white shadow-xs'
                              : 'bg-indigo-50/45 border-indigo-200/75 text-slate-800 hover:bg-indigo-50'
                          }`}
                        >
                          <div className="text-xs font-extrabold">{ratio.label}</div>
                          <div
                            className={`text-[10px] ${
                              editorState.aspectRatio === ratio.id
                                ? 'text-indigo-100'
                                : 'text-slate-500'
                            }`}
                          >
                            {ratio.sub}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fit Mode */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-700">Frame Fit Mode</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'blur-fit', label: 'Blur Fit' },
                          { id: 'cover', label: 'Crop Fill' },
                          { id: 'contain', label: 'Fit Black' },
                        ] as const
                      ).map((fm) => (
                        <button
                          key={fm.id}
                          type="button"
                          onClick={() =>
                            setEditorState((prev) => ({ ...prev, fitMode: fm.id as FitMode }))
                          }
                          className={`min-h-[40px] rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            editorState.fitMode === fm.id
                              ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                              : 'bg-white border-indigo-200/80 text-slate-700 hover:bg-indigo-50'
                          }`}
                        >
                          {fm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Zoom & Pan Sliders */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>Zoom</span>
                        <span className="tabular-nums">{editorState.zoom.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={editorState.zoom}
                        onChange={(e) =>
                          setEditorState((prev) => ({ ...prev, zoom: Number(e.target.value) }))
                        }
                        aria-label="Zoom"
                        className="w-full accent-[#4F46E5] cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Pan X</span>
                          <span className="tabular-nums">{editorState.panX}%</span>
                        </div>
                        <input
                          type="range"
                          min={-100}
                          max={100}
                          value={editorState.panX}
                          onChange={(e) =>
                            setEditorState((prev) => ({ ...prev, panX: Number(e.target.value) }))
                          }
                          aria-label="Pan Horizontal"
                          className="w-full accent-[#4F46E5] cursor-pointer"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Pan Y</span>
                          <span className="tabular-nums">{editorState.panY}%</span>
                        </div>
                        <input
                          type="range"
                          min={-100}
                          max={100}
                          value={editorState.panY}
                          onChange={(e) =>
                            setEditorState((prev) => ({ ...prev, panY: Number(e.target.value) }))
                          }
                          aria-label="Pan Vertical"
                          className="w-full accent-[#4F46E5] cursor-pointer"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setEditorState((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0 }))
                      }
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-indigo-200/80 text-xs font-bold text-[#1E40AF] hover:bg-indigo-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Framing</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'text' && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Text Layers ({editorState.overlays.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddOverlay}
                      className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Text</span>
                    </button>
                  </div>

                  {editorState.overlays.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {editorState.overlays.map((ov, idx) => (
                        <button
                          key={ov.id}
                          type="button"
                          onClick={() => {
                            setSelectedOverlayId(ov.id);
                            handleSeekTo(ov.startTime);
                          }}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-bold max-w-[140px] truncate cursor-pointer ${
                            activeOverlay?.id === ov.id
                              ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                              : 'bg-indigo-50/50 text-slate-700 border-indigo-200'
                          }`}
                        >
                          {idx + 1}. {ov.text || 'Text'}
                        </button>
                      ))}
                    </div>
                  )}

                  {!activeOverlay ? (
                    <div className="rounded-xl border border-dashed border-indigo-200 p-4 text-center text-xs text-slate-600">
                      Tap <strong>Add Text</strong> to place captions, titles, or Marathi/Hindi offers onto your video.
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label
                          htmlFor="overlay-text-input"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Caption / Overlay Text
                        </label>
                        <textarea
                          id="overlay-text-input"
                          rows={2}
                          value={activeOverlay.text}
                          onChange={(e) => updateActiveOverlay({ text: e.target.value })}
                          placeholder="Type English, मराठी or हिंदी text..."
                          className="w-full rounded-xl border border-indigo-200/80 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Show From (s)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={Math.max(0, activeOverlay.endTime - 0.2)}
                            step={0.1}
                            value={activeOverlay.startTime}
                            onChange={(e) =>
                              updateActiveOverlay({
                                startTime: Math.max(
                                  0,
                                  Math.min(Number(e.target.value) || 0, activeOverlay.endTime - 0.2)
                                ),
                              })
                            }
                            className="w-full min-h-[40px] rounded-xl border border-indigo-200/80 px-2.5 text-xs font-bold tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Hide At (s)
                          </label>
                          <input
                            type="number"
                            min={activeOverlay.startTime + 0.2}
                            max={videoDuration}
                            step={0.1}
                            value={activeOverlay.endTime}
                            onChange={(e) =>
                              updateActiveOverlay({
                                endTime: Math.min(
                                  videoDuration,
                                  Math.max(Number(e.target.value) || 0.2, activeOverlay.startTime + 0.2)
                                ),
                              })
                            }
                            className="w-full min-h-[40px] rounded-xl border border-indigo-200/80 px-2.5 text-xs font-bold tabular-nums"
                          />
                        </div>
                      </div>

                      {/* Position + Animation */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="block text-xs font-semibold text-slate-700 mb-1">
                            Position
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {(['top', 'center', 'bottom'] as TextPositionPreset[]).map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => updateActiveOverlay({ position: pos })}
                                className={`min-h-[36px] rounded-lg border text-[11px] font-bold capitalize cursor-pointer ${
                                  activeOverlay.position === pos
                                    ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                                    : 'bg-white border-indigo-200 text-slate-700'
                                }`}
                              >
                                {pos}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="overlay-anim-select"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Animation
                          </label>
                          <select
                            id="overlay-anim-select"
                            value={activeOverlay.animation}
                            onChange={(e) =>
                              updateActiveOverlay({ animation: e.target.value as TextAnimation })
                            }
                            className="w-full min-h-[36px] rounded-lg border border-indigo-200/80 px-2 text-xs font-bold text-slate-900"
                          >
                            <option value="none">None</option>
                            <option value="fade">Smooth Fade</option>
                            <option value="pop">Pop Scale</option>
                            <option value="slide-up">Slide Up</option>
                          </select>
                        </div>
                      </div>

                      {/* Size & Background Opacity */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                            <span>Size</span>
                            <span className="tabular-nums">{activeOverlay.fontSize}px</span>
                          </div>
                          <input
                            type="range"
                            min={22}
                            max={78}
                            value={activeOverlay.fontSize}
                            onChange={(e) =>
                              updateActiveOverlay({ fontSize: Number(e.target.value) })
                            }
                            className="w-full accent-[#4F46E5] cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                            <span>Box Opacity</span>
                            <span className="tabular-nums">
                              {Math.round(activeOverlay.bgOpacity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={activeOverlay.bgOpacity}
                            onChange={(e) =>
                              updateActiveOverlay({ bgOpacity: Number(e.target.value) })
                            }
                            className="w-full accent-[#4F46E5] cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Text & Box Color Swatches */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="block text-xs font-semibold text-slate-700 mb-1">
                            Text Color
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {TEXT_COLOR_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                aria-label={`Text color ${hex}`}
                                data-preserve-light="true"
                                onClick={() => updateActiveOverlay({ textColor: hex })}
                                style={{ backgroundColor: hex }}
                                className={`w-7 h-7 rounded-full border cursor-pointer ${
                                  activeOverlay.textColor === hex
                                    ? 'ring-2 ring-indigo-600 ring-offset-1 border-white'
                                    : 'border-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-semibold text-slate-700 mb-1">
                            Box Color
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {BG_COLOR_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                aria-label={`Box color ${hex}`}
                                data-preserve-light="true"
                                onClick={() => updateActiveOverlay({ bgColor: hex })}
                                style={{ backgroundColor: hex }}
                                className={`w-7 h-7 rounded-full border cursor-pointer ${
                                  activeOverlay.bgColor === hex
                                    ? 'ring-2 ring-indigo-600 ring-offset-1 border-white'
                                    : 'border-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => deleteActiveOverlay(activeOverlay.id)}
                          className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Layer</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'audio' && (
                <div className="space-y-4">
                  {/* Original Video Volume */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>Original Video Audio</span>
                      <span className="tabular-nums">{Math.round(editorState.videoVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={editorState.videoVolume}
                      onChange={(e) =>
                        setEditorState((prev) => ({
                          ...prev,
                          videoVolume: Number(e.target.value),
                        }))
                      }
                      aria-label="Original Video Volume"
                      className="w-full accent-[#4F46E5] cursor-pointer"
                    />
                  </div>

                  {/* Background Audio Upload */}
                  <div className="space-y-2 pt-2 border-t border-indigo-100">
                    <span className="block text-xs font-bold text-slate-700">
                      Background Music / Voiceover Track
                    </span>
                    <input
                      ref={audioInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileChange}
                      className="hidden"
                      id="ai-video-editor-audio-input"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="ai-video-editor-audio-input"
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-[#1E40AF] cursor-pointer"
                      >
                        <Music className="w-4 h-4" />
                        <span>{bgAudioFile ? 'Change Audio' : 'Upload MP3 / WAV'}</span>
                      </label>
                      {bgAudioFile && (
                        <button
                          type="button"
                          onClick={handleRemoveBgAudio}
                          className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    {bgAudioFile && (
                      <p className="text-xs font-semibold text-emerald-700 truncate">
                        Active Track: {bgAudioName}
                      </p>
                    )}

                    {/* Built-in Synthesized Royalty-Free Loops */}
                    <div className="space-y-1.5 pt-1">
                      <span className="block text-[11px] font-semibold text-slate-500">
                        Or generate instant royalty-free music in browser:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'lofi', label: 'Lo-Fi Chill' },
                            { id: 'upbeat', label: 'Upbeat Promo' },
                            { id: 'ambient', label: 'Soft Ambient' },
                          ] as const
                        ).map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={isGeneratingTrack}
                            onClick={() => void handleLoadBuiltInAudio(preset.id)}
                            className="min-h-[38px] px-2 py-1.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50 text-[11px] font-bold text-[#1E40AF] cursor-pointer disabled:opacity-50"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {bgAudioFile && (
                    <div className="space-y-3 pt-2 border-t border-indigo-100">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                          <span>Background Music Volume</span>
                          <span className="tabular-nums">
                            {Math.round(editorState.bgVolume * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={editorState.bgVolume}
                          onChange={(e) =>
                            setEditorState((prev) => ({
                              ...prev,
                              bgVolume: Number(e.target.value),
                            }))
                          }
                          aria-label="Background Music Volume"
                          className="w-full accent-[#4F46E5] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <label className="text-xs font-semibold text-slate-700">
                          Loop audio to match video length
                        </label>
                        <input
                          type="checkbox"
                          checked={editorState.loopBgAudio}
                          onChange={(e) =>
                            setEditorState((prev) => ({ ...prev, loopBgAudio: e.target.checked }))
                          }
                          className="w-4 h-4 accent-[#4F46E5] cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Export Resolution & Main CTA */}
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/45 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">Export Quality</span>
                <div className="inline-flex p-0.5 rounded-xl bg-white border border-indigo-200/80">
                  {(['720p', '1080p'] as ExportQuality[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setExportQuality(q)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        exportQuality === q
                          ? 'bg-[#4F46E5] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {q === '1080p' ? '1080p Full HD' : '720p Fast'}
                    </button>
                  ))}
                </div>
              </div>

              {isExporting ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1E40AF] tabular-nums">
                    <span className="truncate">{exportProgress.stage}</span>
                    <span>{exportProgress.percent}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-indigo-100 overflow-hidden">
                    <div
                      style={{ width: `${exportProgress.percent}%` }}
                      className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => abortControllerRef.current?.abort()}
                    className="w-full min-h-[42px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 cursor-pointer"
                  >
                    Cancel Export
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!videoFile}
                  onClick={() => void handleStartExport()}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] hover:brightness-105 disabled:opacity-45 text-white text-sm font-extrabold shadow-md cursor-pointer transition-all"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Export &amp; Preview MP4</span>
                </button>
              )}
            </div>

            {/* Exported Output Video Player */}
            {exportResult && exportedVideoUrl && (
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Export Ready</span>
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
                  className="w-full max-h-[280px] rounded-xl bg-black border border-emerald-200"
                />

                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download {exportResult.extension.toUpperCase()} File</span>
                </button>

                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/ai-video-editor"
                  toolTitle={toolMeta.title[uiLang]}
                  fileSizeBytes={exportResult.blob.size}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
