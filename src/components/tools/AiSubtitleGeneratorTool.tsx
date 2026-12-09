import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Captions,
  Download,
  FileText,
  Film,
  Languages,
  Loader2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  CAPTION_STYLE_PRESETS,
  CaptionStylePresetId,
  SUBTITLE_STARTERS,
  SubtitleAspectRatio,
  SubtitleCaptionMode,
  SubtitleCue,
  SubtitlePosition,
  SubtitleTargetLanguage,
  fetchSubtitleStatusApi,
  transcribeSubtitlesApi,
  translateSubtitlesApi,
} from '../../services/subtitleService';
import {
  createDemoVideoFile,
  cuesToSrt,
  cuesToVtt,
  exportBurnedCaptionVideo,
  extractCompactMonoWavBase64,
  getSubtitleCanvasSize,
  parseSrtOrVtt,
  renderSubtitledVideoFrame,
} from '../../utils/subtitleRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiSubtitleGeneratorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const TARGET_LANG_OPTIONS: { id: SubtitleTargetLanguage; label: string }[] = [
  { id: 'auto', label: 'Auto Detect' },
  { id: 'mr', label: 'मराठी' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'English' },
];

export const AiSubtitleGeneratorTool: React.FC<AiSubtitleGeneratorToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-subtitle-generator')!,
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [inputMode, setInputMode] = useState<'media' | 'script'>('media');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaObjectUrl, setMediaObjectUrl] = useState('');
  const [isVideoSource, setIsVideoSource] = useState(true);
  const [sourceWidth, setSourceWidth] = useState(720);
  const [sourceHeight, setSourceHeight] = useState(1280);
  const [durationSec, setDurationSec] = useState(10);

  const [scriptInput, setScriptInput] = useState(SUBTITLE_STARTERS[0].transcriptText);
  const [targetLanguage, setTargetLanguage] = useState<SubtitleTargetLanguage>('auto');
  const [captionMode, setCaptionMode] = useState<SubtitleCaptionMode>('reels');

  const [cues, setCues] = useState<SubtitleCue[]>(SUBTITLE_STARTERS[0].cues);
  const [presetId, setPresetId] = useState<CaptionStylePresetId>('saffron-bold');
  const [aspectRatio, setAspectRatio] = useState<SubtitleAspectRatio>('original');
  const [position, setPosition] = useState<SubtitlePosition>('bottom');
  const [fontSizeScale, setFontSizeScale] = useState(44);
  const [karaokeHighlight, setKaraokeHighlight] = useState(true);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [outputVideoUrl, setOutputVideoUrl] = useState('');
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm'>('mp4');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputSummary, setOutputSummary] = useState('');

  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const srtInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const hiddenAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackRafRef = useRef<number | null>(null);
  const trackedMediaUrl = useRef('');
  const trackedOutputUrl = useRef('');

  useEffect(() => {
    trackedMediaUrl.current = mediaObjectUrl;
  }, [mediaObjectUrl]);

  useEffect(() => {
    trackedOutputUrl.current = outputVideoUrl;
  }, [outputVideoUrl]);

  useEffect(() => {
    void fetchSubtitleStatusApi().then((res) => setGeminiConfigured(res.geminiConfigured));
    return () => {
      if (trackedMediaUrl.current) URL.revokeObjectURL(trackedMediaUrl.current);
      if (trackedOutputUrl.current.startsWith('blob:')) URL.revokeObjectURL(trackedOutputUrl.current);
      if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current);
    };
  }, []);

  const drawFrameAt = useCallback(
    (timeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const { width, height } = getSubtitleCanvasSize(aspectRatio, sourceWidth, sourceHeight, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      renderSubtitledVideoFrame({
        ctx,
        videoEl: isVideoSource && mediaObjectUrl ? hiddenVideoRef.current : null,
        width,
        height,
        timeSec,
        cues,
        presetId,
        position,
        fontSizeScale,
        karaokeHighlight,
        backdropTitle: mediaFile ? mediaFile.name : 'SadhanBox Auto Subtitles',
      });
    },
    [
      aspectRatio,
      cues,
      fontSizeScale,
      isVideoSource,
      karaokeHighlight,
      mediaFile,
      mediaObjectUrl,
      position,
      presetId,
      sourceHeight,
      sourceWidth,
    ]
  );

  useEffect(() => {
    if (!isPlaying) {
      const t = window.setTimeout(() => drawFrameAt(currentTimeSec), 30);
      return () => window.clearTimeout(t);
    }
  }, [currentTimeSec, drawFrameAt, isPlaying]);

  const stopPlayback = useCallback(() => {
    if (playbackRafRef.current) {
      cancelAnimationFrame(playbackRafRef.current);
      playbackRafRef.current = null;
    }
    hiddenVideoRef.current?.pause();
    hiddenAudioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const seekToTime = useCallback(
    (nextSec: number) => {
      const clamped = Math.max(0, Math.min(durationSec, nextSec));
      setCurrentTimeSec(clamped);
      if (hiddenVideoRef.current && mediaObjectUrl && isVideoSource) {
        hiddenVideoRef.current.currentTime = clamped;
      }
      if (hiddenAudioRef.current && mediaObjectUrl && !isVideoSource) {
        hiddenAudioRef.current.currentTime = clamped;
      }
      drawFrameAt(clamped);
    },
    [drawFrameAt, durationSec, isVideoSource, mediaObjectUrl]
  );

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    setIsPlaying(true);
    const activeMedia =
      mediaObjectUrl && (isVideoSource ? hiddenVideoRef.current : hiddenAudioRef.current);
    if (activeMedia) {
      if (activeMedia.currentTime >= durationSec - 0.1) activeMedia.currentTime = 0;
      void activeMedia.play();
    }

    const startWall = performance.now() - currentTimeSec * 1000;
    const tick = () => {
      let nextTime = currentTimeSec;
      if (activeMedia) {
        nextTime = activeMedia.currentTime;
        if (activeMedia.ended || nextTime >= durationSec) {
          stopPlayback();
          seekToTime(0);
          return;
        }
      } else {
        nextTime = (performance.now() - startWall) / 1000;
        if (nextTime >= durationSec) {
          stopPlayback();
          seekToTime(0);
          return;
        }
      }
      setCurrentTimeSec(nextTime);
      drawFrameAt(nextTime);
      playbackRafRef.current = requestAnimationFrame(tick);
    };
    playbackRafRef.current = requestAnimationFrame(tick);
  };

  const loadMediaFile = (file: File) => {
    stopPlayback();
    setErrorMessage(null);
    setInfoNotice(null);
    if (mediaObjectUrl) URL.revokeObjectURL(mediaObjectUrl);
    if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
    setOutputVideoUrl('');

    const url = URL.createObjectURL(file);
    const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    setMediaFile(file);
    setMediaObjectUrl(url);
    setIsVideoSource(isVid);
    setInputMode('media');
    setCurrentTimeSec(0);
  };

  const handleLoadSampleDemo = async (starterId = SUBTITLE_STARTERS[0].id) => {
    const found = SUBTITLE_STARTERS.find((s) => s.id === starterId) || SUBTITLE_STARTERS[0];
    setErrorMessage(null);
    setInfoNotice('Loaded 10-second sample clip with synced captions ready to style or export.');
    setTargetLanguage(found.language);
    setCaptionMode(found.captionMode);
    setPresetId(found.preset);
    setScriptInput(found.transcriptText);
    setCues(found.cues.map((c) => ({ ...c })));

    try {
      const sampleFile = await createDemoVideoFile();
      loadMediaFile(sampleFile);
    } catch {
      setDurationSec(10);
      setCurrentTimeSec(0.5);
    }
  };

  useToolSampleLoader('/ai-subtitle-generator', () => {
    const lang: SubtitleTargetLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'auto';
    const found = SUBTITLE_STARTERS.find((s) => s.language === lang) || SUBTITLE_STARTERS[0];
    void handleLoadSampleDemo(found.id);
  });

  const handleGenerateSubtitles = async () => {
    stopPlayback();
    setErrorMessage(null);
    setInfoNotice(null);
    setIsTranscribing(true);

    try {
      let audioBase64: string | undefined;
      let mimeType: string | undefined;
      let effectiveDuration = durationSec;

      if (inputMode === 'media' && mediaFile) {
        const extracted = await extractCompactMonoWavBase64(mediaFile);
        if (extracted.audioBase64) {
          audioBase64 = extracted.audioBase64;
          mimeType = extracted.mimeType;
          if (extracted.durationSec > 1) {
            effectiveDuration = extracted.durationSec;
            setDurationSec(extracted.durationSec);
          }
        } else if (scriptInput.trim().length < 4) {
          throw new Error(
            'No speech audio track could be decoded from this file. Switch to Script / Paste mode or try an MP4/MP3 with speech audio.'
          );
        }
      } else if (scriptInput.trim().length < 4) {
        throw new Error('Please upload a video/audio file or enter at least 4 characters of script.');
      }

      const result = await transcribeSubtitlesApi({
        audioBase64,
        mimeType,
        transcriptText: inputMode === 'script' || !audioBase64 ? scriptInput.trim() : undefined,
        targetLanguage,
        durationSec: effectiveDuration,
        captionMode,
      });

      setCues(result.cues);
      if (result.rawTranscript) {
        setScriptInput(result.rawTranscript);
      }
      setInfoNotice(
        `Generated ${result.cues.length} timed subtitle cues (${result.detectedLanguage}). Edit any line or export MP4 / SRT below.`
      );
      seekToTime(result.cues[0]?.startSec || 0);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate AI subtitles.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleTranslateAllCues = async (lang: SubtitleTargetLanguage) => {
    if (cues.length === 0) return;
    setErrorMessage(null);
    setInfoNotice(null);
    setIsTranslating(true);
    try {
      const translated = await translateSubtitlesApi({ cues, targetLanguage: lang });
      setCues(translated);
      setTargetLanguage(lang);
      setInfoNotice(`Translated all ${translated.length} subtitle cues while preserving timing.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to translate subtitles.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImportSrtFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseSrtOrVtt(text);
      if (parsed.length === 0) {
        setErrorMessage('Could not parse subtitle cues from this .SRT/.VTT file.');
        return;
      }
      setCues(parsed);
      const maxEnd = parsed[parsed.length - 1]?.endSec || 10;
      if (!mediaFile) setDurationSec(maxEnd);
      setInfoNotice(`Imported ${parsed.length} cues from ${file.name}.`);
      setErrorMessage(null);
    } catch {
      setErrorMessage('Unable to read subtitle file.');
    }
  };

  const handleDownloadTextSubtitle = (format: 'srt' | 'vtt') => {
    if (cues.length === 0) return;
    const content = format === 'srt' ? cuesToSrt(cues) : cuesToVtt(cues);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sadhanbox-subtitles-${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToolDownload();
  };

  const handleExportBurnedVideo = async () => {
    if (cues.length === 0) {
      setErrorMessage('Generate or add at least one subtitle cue before exporting video.');
      return;
    }
    stopPlayback();
    setErrorMessage(null);
    setInfoNotice(null);
    setIsExporting(true);
    setExportProgress(4);
    setExportStage('Starting caption burn-in render...');

    try {
      const result = await exportBurnedCaptionVideo({
        mediaFile,
        isVideoSource,
        durationSec,
        cues,
        aspectRatio,
        quality,
        presetId,
        position,
        fontSizeScale,
        karaokeHighlight,
        backdropTitle: mediaFile ? mediaFile.name : 'SadhanBox Subtitles',
        onProgress: (pct, st) => {
          setExportProgress(pct);
          setExportStage(st);
        },
      });

      const url = URL.createObjectURL(result.blob);
      if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
      setOutputVideoUrl(url);
      setOutputExt(result.extension);
      setOutputBytes(result.blob.size);
      setOutputSummary(
        `Captioned Video (${result.width}x${result.height} · ${cues.length} cues · ${result.extension.toUpperCase()})`
      );
      onToolDownload();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to export captioned video in this browser.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadOutputVideo = () => {
    if (!outputVideoUrl) return;
    const a = document.createElement('a');
    a.href = outputVideoUrl;
    a.download = `sadhanbox-captioned-${Date.now()}.${outputExt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToolDownload();
  };

  const updateCueField = (id: string, patch: Partial<SubtitleCue>) => {
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCue = () => {
    const lastEnd = cues.length > 0 ? cues[cues.length - 1].endSec : 0;
    const startSec = Number(Math.min(durationSec - 0.5, lastEnd).toFixed(2));
    const endSec = Number(Math.min(durationSec, startSec + 2.5).toFixed(2));
    setCues((prev) => [
      ...prev,
      {
        id: `cue-${Date.now()}`,
        startSec: Math.max(0, startSec),
        endSec: Math.max(startSec + 0.5, endSec),
        text: 'New subtitle line...',
      },
    ]);
  };

  const deleteCue = (id: string) => {
    setCues((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <ToolShell
      route="/ai-subtitle-generator"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-5">
        {/* Hidden playback elements for frame-accurate preview */}
        {mediaObjectUrl && isVideoSource && (
          <video
            ref={hiddenVideoRef}
            src={mediaObjectUrl}
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              if (v.duration && Number.isFinite(v.duration)) {
                setDurationSec(Math.min(300, Math.max(2, v.duration)));
              }
              if (v.videoWidth && v.videoHeight) {
                setSourceWidth(v.videoWidth);
                setSourceHeight(v.videoHeight);
              }
              drawFrameAt(0.2);
            }}
            className="hidden"
          />
        )}
        {mediaObjectUrl && !isVideoSource && (
          <audio
            ref={hiddenAudioRef}
            src={mediaObjectUrl}
            preload="auto"
            onLoadedMetadata={(e) => {
              const a = e.currentTarget;
              if (a.duration && Number.isFinite(a.duration)) {
                setDurationSec(Math.min(300, Math.max(2, a.duration)));
              }
            }}
            className="hidden"
          />
        )}

        {/* Top Bar: Demo Starters + Transcribe Controls */}
        <div
          data-preserve-light="true"
          className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#312E81] border border-indigo-500/40 p-4 text-white space-y-3 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Captions className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-white">
                  AI Auto Subtitle &amp; Burn-In Caption Studio
                </div>
                <div className="text-[11px] text-indigo-200">
                  Transcribe Video/Audio -&gt; Edit &amp; Translate (MR/HI/Hinglish/EN) -&gt; Export SRT, VTT or Captioned MP4
                </div>
              </div>
            </div>

            <div className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-amber-300">
              {geminiConfigured === false ? 'Browser Editor Ready' : 'Gemini Speech AI Ready'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-indigo-200 mr-1">Sample Clips:</span>
            {SUBTITLE_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                onClick={() => void handleLoadSampleDemo(starter.id)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white cursor-pointer transition-colors"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Upload / Transcribe / Timeline / Style */}
          <div className="lg:col-span-7 space-y-4">
            {/* Step 1: Media or Transcript Input */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>1. Source Video, Audio or Script</span>
                </h2>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setInputMode('media')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      inputMode === 'media'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Video / Audio File
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('script')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      inputMode === 'script'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Paste Script / SRT
                  </button>
                </div>
              </div>

              <input
                ref={mediaInputRef}
                type="file"
                accept="video/*,audio/*,.mp4,.webm,.mov,.mp3,.wav,.m4a"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadMediaFile(file);
                }}
              />
              <input
                ref={srtInputRef}
                type="file"
                accept=".srt,.vtt,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImportSrtFile(file);
                }}
              />

              {inputMode === 'media' ? (
                <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {mediaFile ? mediaFile.name : 'Upload MP4, WebM, MOV video or MP3/WAV audio'}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {mediaFile
                        ? `${(mediaFile.size / (1024 * 1024)).toFixed(2)} MB · ${durationSec.toFixed(1)}s`
                        : 'Audio is extracted cleanly in your browser before speech transcription.'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => mediaInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {mediaFile ? 'Change File' : 'Upload Media'}
                    </button>
                    <button
                      type="button"
                      onClick={() => srtInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Import .SRT
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={scriptInput}
                    onChange={(e) => setScriptInput(e.target.value)}
                    placeholder="Paste your Marathi, Hindi, Hinglish, or English video script..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <button
                      type="button"
                      onClick={() => srtInputRef.current?.click()}
                      className="text-indigo-700 font-bold hover:underline cursor-pointer"
                    >
                      Or import an existing .SRT / .VTT file
                    </button>
                    <span className="tabular-nums">Target Duration: {durationSec.toFixed(1)}s</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="sub-target-lang" className="text-xs font-bold text-slate-700">
                    Caption Language Output
                  </label>
                  <select
                    id="sub-target-lang"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value as SubtitleTargetLanguage)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white"
                  >
                    {TARGET_LANG_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="sub-pacing-mode" className="text-xs font-bold text-slate-700">
                    Caption Pacing Format
                  </label>
                  <select
                    id="sub-pacing-mode"
                    value={captionMode}
                    onChange={(e) => setCaptionMode(e.target.value as SubtitleCaptionMode)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white"
                  >
                    <option value="reels">Reels / Shorts (Fast 3–6 words)</option>
                    <option value="standard">Standard YouTube (6–10 words)</option>
                    <option value="bilingual">Bilingual Dual-Line Subtitles</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleGenerateSubtitles()}
                disabled={isTranscribing || isExporting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#2563EB] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transcribing &amp; Timing Subtitles with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    <span>Generate AI Timed Subtitles</span>
                  </>
                )}
              </button>
            </section>

            {/* Step 2: Interactive Subtitle Cue Editor + Translate */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>2. Subtitle Timeline Editor ({cues.length} cues)</span>
                </h2>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={addCue}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Cue</span>
                  </button>
                </div>
              </div>

              {/* Quick 1-click Translate Strip */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-3 py-2">
                <span className="text-[11px] font-bold text-indigo-900 inline-flex items-center gap-1 mr-1">
                  <Languages className="w-3.5 h-3.5" />
                  Translate All:
                </span>
                {(['mr', 'hi', 'hinglish', 'en'] as SubtitleTargetLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    disabled={isTranslating || cues.length === 0}
                    onClick={() => void handleTranslateAllCues(lang)}
                    className="px-2 py-1 rounded-md bg-white hover:bg-indigo-100 border border-indigo-200 text-[11px] font-bold text-indigo-800 disabled:opacity-50 cursor-pointer"
                  >
                    {lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिंदी' : lang === 'hinglish' ? 'Hinglish' : 'English'}
                  </button>
                ))}
                {isTranslating && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600 ml-1" />}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {cues.map((cue, index) => {
                  const isActive = currentTimeSec >= cue.startSec && currentTimeSec <= cue.endSec;
                  return (
                    <div
                      key={cue.id}
                      className={`rounded-xl border p-2.5 space-y-2 transition-colors ${
                        isActive
                          ? 'bg-indigo-50/80 border-indigo-400'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => seekToTime(cue.startSec + 0.05)}
                          className="text-[11px] font-extrabold text-indigo-700 hover:underline cursor-pointer tabular-nums"
                        >
                          #{index + 1} · Jump {cue.startSec.toFixed(1)}s
                        </button>
                        <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
                          <label className="flex items-center gap-1 text-slate-600">
                            Start
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={cue.startSec}
                              onChange={(e) =>
                                updateCueField(cue.id, {
                                  startSec: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-16 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-800"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-slate-600">
                            End
                            <input
                              type="number"
                              step="0.1"
                              min="0.3"
                              value={cue.endSec}
                              onChange={(e) =>
                                updateCueField(cue.id, {
                                  endSec: Math.max(cue.startSec + 0.3, Number(e.target.value) || 0.5),
                                })
                              }
                              className="w-16 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-800"
                            />
                          </label>
                          <button
                            type="button"
                            aria-label="Delete cue"
                            onClick={() => deleteCue(cue.id)}
                            className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={cue.text}
                        onChange={(e) => updateCueField(cue.id, { text: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-900"
                      />

                      {(captionMode === 'bilingual' || Boolean(cue.secondaryText)) && (
                        <input
                          type="text"
                          value={cue.secondaryText || ''}
                          onChange={(e) => updateCueField(cue.id, { secondaryText: e.target.value })}
                          placeholder="Optional secondary translation line..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Caption Styling & Export */}
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4 shadow-2xs"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <span>3. Caption Style &amp; Burn-In MP4 Export</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CAPTION_STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPresetId(preset.id)}
                    className={`px-3 py-2 rounded-xl border text-left space-y-0.5 cursor-pointer transition-all ${
                      presetId === preset.id
                        ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-400'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded-full border border-slate-300 shrink-0"
                        style={{ backgroundColor: preset.highlightColor }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{preset.desc}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
                <div className="space-y-1">
                  <label htmlFor="sub-aspect" className="text-xs font-bold text-slate-700">
                    Frame Size
                  </label>
                  <select
                    id="sub-aspect"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as SubtitleAspectRatio)}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="original">Match Source</option>
                    <option value="9:16">9:16 Reels</option>
                    <option value="16:9">16:9 YouTube</option>
                    <option value="1:1">1:1 Square</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="sub-position" className="text-xs font-bold text-slate-700">
                    Position
                  </label>
                  <select
                    id="sub-position"
                    value={position}
                    onChange={(e) => setPosition(e.target.value as SubtitlePosition)}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="bottom">Bottom</option>
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="sub-font-size" className="text-xs font-bold text-slate-700 tabular-nums">
                    Size ({fontSizeScale}px)
                  </label>
                  <input
                    id="sub-font-size"
                    type="range"
                    min={26}
                    max={68}
                    value={fontSizeScale}
                    onChange={(e) => setFontSizeScale(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50">
                  <span>Word Pop</span>
                  <input
                    type="checkbox"
                    checked={karaokeHighlight}
                    onChange={(e) => setKaraokeHighlight(e.target.checked)}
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDownloadTextSubtitle('srt')}
                  disabled={cues.length === 0}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .SRT</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTextSubtitle('vtt')}
                  disabled={cues.length === 0}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .VTT</span>
                </button>
                <select
                  aria-label="Export video resolution"
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as '720p' | '1080p')}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                >
                  <option value="720p">720p HD MP4</option>
                  <option value="1080p">1080p Full HD MP4</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => void handleExportBurnedVideo()}
                disabled={isExporting || cues.length === 0}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#312E81] to-[#4F46E5] hover:brightness-110 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{exportStage || 'Burning Captions into MP4...'}</span>
                  </>
                ) : (
                  <>
                    <Film className="w-4 h-4 text-amber-300" />
                    <span>Burn Subtitles &amp; Export MP4</span>
                  </>
                )}
              </button>

              {isExporting && (
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-amber-500 transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 text-right tabular-nums">
                    {exportProgress}%
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Live Monitor & Burned Video Output */}
          <div className="lg:col-span-5 space-y-4">
            <section
              data-preserve-light="true"
              className="rounded-2xl bg-slate-950 border border-slate-800 p-4 text-white space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Captions className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{outputVideoUrl ? 'Captioned MP4 Master' : 'Live Subtitle Preview'}</span>
                </div>
                {!outputVideoUrl && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="w-full rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center max-h-[520px]">
                {outputVideoUrl ? (
                  <video
                    src={outputVideoUrl}
                    controls
                    autoPlay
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

              {!outputVideoUrl && (
                <div className="space-y-1">
                  <input
                    aria-label="Preview scrubber"
                    type="range"
                    min={0}
                    max={durationSec}
                    step={0.05}
                    value={currentTimeSec}
                    onChange={(e) => seekToTime(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>{currentTimeSec.toFixed(1)}s</span>
                    <span>{durationSec.toFixed(1)}s</span>
                  </div>
                </div>
              )}

              {outputVideoUrl && (
                <div className="space-y-3 pt-1">
                  <div className="text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-400">{outputSummary}</span>
                    {outputBytes ? (
                      <span className="tabular-nums text-slate-400">
                        {(outputBytes / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadOutputVideo}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Captioned {outputExt.toUpperCase()}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
                        setOutputVideoUrl('');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Edit Style
                    </button>
                  </div>
                </div>
              )}
            </section>

            {outputVideoUrl && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-subtitle-generator"
                toolTitle={toolMeta.title[uiLang]}
                fileSizeBytes={outputBytes || undefined}
                detailText={outputSummary}
              />
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
