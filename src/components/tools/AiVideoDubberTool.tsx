import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AudioLines,
  CheckCircle2,
  Download,
  Film,
  Languages,
  Loader2,
  Mic2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  DUB_LANGUAGE_OPTIONS,
  DUB_STARTERS,
  DUB_TONE_OPTIONS,
  DUB_VOICE_OPTIONS,
  DubSegment,
  DubTargetLanguage,
  DubTone,
  DubVoiceName,
  fetchDubbingStatusApi,
  synthesizeDubVoiceApi,
  transcribeAndTranslateForDubApi,
} from '../../services/dubbingService';
import {
  audioBufferToWavBlob,
  base64ToUint8Array,
  buildMixedDubAudioBuffer,
  createDemoVideoFile,
  decodeBase64WavToAudioBuffer,
  exportDubbedVideo,
  extractCompactMonoWavBase64,
  renderDubPreviewFrame,
} from '../../utils/dubbingRenderer';
import { getSubtitleCanvasSize } from '../../utils/subtitleRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiVideoDubberToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiVideoDubberTool: React.FC<AiVideoDubberToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-video-dubber'),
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

  const [sourceTranscript, setSourceTranscript] = useState(DUB_STARTERS[0].sourceTranscript);
  const [detectedSourceLang, setDetectedSourceLang] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState<DubTargetLanguage>(
    DUB_STARTERS[0].targetLanguage
  );
  const [voiceName, setVoiceName] = useState<DubVoiceName>(DUB_STARTERS[0].voiceName);
  const [deliveryTone, setDeliveryTone] = useState<DubTone>(DUB_STARTERS[0].deliveryTone);
  const [segments, setSegments] = useState<DubSegment[]>(DUB_STARTERS[0].segments);

  const [originalVolumePct, setOriginalVolumePct] = useState(20);
  const [dubVolumePct, setDubVolumePct] = useState(110);
  const [showCaptions, setShowCaptions] = useState(true);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingSegId, setPlayingSegId] = useState<string | null>(null);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [outputUrl, setOutputUrl] = useState('');
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm' | 'wav'>('mp4');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputSummary, setOutputSummary] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackRafRef = useRef<number | null>(null);
  const previewAudioCtxRef = useRef<AudioContext | null>(null);
  const previewAudioNodesRef = useRef<AudioBufferSourceNode[]>([]);
  const singleSegAudioRef = useRef<HTMLAudioElement | null>(null);
  const singleSegUrlRef = useRef('');
  const exportAbortRef = useRef<AbortController | null>(null);
  const trackedMediaUrl = useRef('');
  const trackedOutputUrl = useRef('');

  useEffect(() => {
    trackedMediaUrl.current = mediaObjectUrl;
  }, [mediaObjectUrl]);

  useEffect(() => {
    trackedOutputUrl.current = outputUrl;
  }, [outputUrl]);

  const stopAllPlayback = useCallback(() => {
    setIsPlaying(false);
    if (playbackRafRef.current !== null) {
      cancelAnimationFrame(playbackRafRef.current);
      playbackRafRef.current = null;
    }
    if (hiddenVideoRef.current) {
      hiddenVideoRef.current.pause();
    }
    previewAudioNodesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // ignore
      }
    });
    previewAudioNodesRef.current = [];
    if (previewAudioCtxRef.current) {
      previewAudioCtxRef.current.close().catch(() => undefined);
      previewAudioCtxRef.current = null;
    }
  }, []);

  const stopSingleSegmentAudio = useCallback(() => {
    if (singleSegAudioRef.current) {
      singleSegAudioRef.current.pause();
      singleSegAudioRef.current = null;
    }
    if (singleSegUrlRef.current) {
      URL.revokeObjectURL(singleSegUrlRef.current);
      singleSegUrlRef.current = '';
    }
    setPlayingSegId(null);
  }, []);

  useEffect(() => {
    let active = true;
    fetchDubbingStatusApi()
      .then((res) => {
        if (active) setGeminiConfigured(res.geminiConfigured);
      })
      .catch(() => {
        if (active) setGeminiConfigured(null);
      });

    return () => {
      active = false;
      stopAllPlayback();
      stopSingleSegmentAudio();
      exportAbortRef.current?.abort();
      if (trackedMediaUrl.current) URL.revokeObjectURL(trackedMediaUrl.current);
      if (trackedOutputUrl.current) URL.revokeObjectURL(trackedOutputUrl.current);
    };
  }, [stopAllPlayback, stopSingleSegmentAudio]);

  const drawCanvasAtTime = useCallback(
    (timeSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const { width, height } = getSubtitleCanvasSize(
        'original',
        sourceWidth,
        sourceHeight,
        '720p'
      );
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      renderDubPreviewFrame({
        ctx,
        videoEl: isVideoSource ? hiddenVideoRef.current : null,
        width,
        height,
        timeSec,
        segments,
        showCaptions,
        backdropTitle: mediaFile ? mediaFile.name : 'AI Video Dubbing Studio',
      });
    },
    [isVideoSource, mediaFile, segments, showCaptions, sourceHeight, sourceWidth]
  );

  useEffect(() => {
    drawCanvasAtTime(currentTimeSec);
  }, [currentTimeSec, drawCanvasAtTime]);

  const handleLoadStarter = (starterId: string) => {
    const starter = DUB_STARTERS.find((s) => s.id === starterId);
    if (!starter) return;
    stopAllPlayback();
    stopSingleSegmentAudio();
    setSourceTranscript(starter.sourceTranscript);
    setTargetLanguage(starter.targetLanguage);
    setVoiceName(starter.voiceName);
    setDeliveryTone(starter.deliveryTone);
    setSegments(starter.segments.map((s) => ({ ...s })));
    setCurrentTimeSec(0);
    setErrorMessage(null);
    setInfoNotice(`Loaded "${starter.label}" template. Click Synthesize Voice to hear it!`);
  };

  const applyUploadedMediaFile = async (file: File) => {
    stopAllPlayback();
    stopSingleSegmentAudio();
    setErrorMessage(null);
    setInfoNotice(null);

    if (mediaObjectUrl) URL.revokeObjectURL(mediaObjectUrl);
    const nextUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name);

    setMediaFile(file);
    setMediaObjectUrl(nextUrl);
    setIsVideoSource(isVideo);
    setInputMode('media');
    setCurrentTimeSec(0);

    if (!isVideo) {
      // Extract duration from audio decode
      const extracted = await extractCompactMonoWavBase64(file);
      if (extracted.durationSec > 0) {
        setDurationSec(Number(Math.min(300, extracted.durationSec).toFixed(2)));
      } else {
        setDurationSec(15);
      }
      setSourceWidth(1280);
      setSourceHeight(720);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await applyUploadedMediaFile(file);
  };

  const handleLoadSampleVideo = async () => {
    setIsLoadingDemo(true);
    setErrorMessage(null);
    try {
      const sampleFile = await createDemoVideoFile();
      await applyUploadedMediaFile(sampleFile);
      setInfoNotice('Loaded 10s sample reel. Synthesize voice or edit lines below!');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate sample video.');
    } finally {
      setIsLoadingDemo(false);
    }
  };

  useToolSampleLoader('/ai-video-dubber', () => {
    const targetLang: DubTargetLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const starter =
      DUB_STARTERS.find((s) => s.targetLanguage === targetLang) || DUB_STARTERS[0];
    handleLoadStarter(starter.id);
    void handleLoadSampleVideo();
  });

  const handleHiddenVideoLoaded = () => {
    const v = hiddenVideoRef.current;
    if (!v) return;
    setSourceWidth(v.videoWidth || 720);
    setSourceHeight(v.videoHeight || 1280);
    if (Number.isFinite(v.duration) && v.duration > 0) {
      setDurationSec(Number(Math.min(300, v.duration).toFixed(2)));
    }
    drawCanvasAtTime(0);
  };

  const handleTranscribeAndTranslate = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopAllPlayback();

    const useMediaAudio = inputMode === 'media' && mediaFile;
    if (!useMediaAudio && sourceTranscript.trim().length < 4) {
      setErrorMessage('Upload a video/audio file or paste at least 4 characters of source dialogue.');
      return;
    }

    setIsTranscribing(true);
    try {
      let audioBase64: string | undefined;
      let mimeType: string | undefined;
      let resolvedDuration = durationSec;

      if (useMediaAudio && mediaFile) {
        const extracted = await extractCompactMonoWavBase64(mediaFile);
        if (extracted.audioBase64) {
          audioBase64 = extracted.audioBase64;
          mimeType = extracted.mimeType;
          if (extracted.durationSec > 0) {
            resolvedDuration = Math.max(4, Math.min(300, Number(extracted.durationSec.toFixed(2))));
            setDurationSec(resolvedDuration);
          }
        } else if (sourceTranscript.trim().length < 4) {
          throw new Error(
            'Could not extract spoken audio from this file. Switch to Paste Script or try another clip.'
          );
        }
      }

      const result = await transcribeAndTranslateForDubApi({
        ...(audioBase64 ? { audioBase64, mimeType } : { sourceText: sourceTranscript.trim() }),
        targetLanguage,
        durationSec: resolvedDuration,
        deliveryTone,
      });

      setSourceTranscript(result.sourceTranscript);
      setDetectedSourceLang(result.detectedSourceLanguage);
      setSegments(result.segments);
      setInfoNotice(
        `Translated ${result.segments.length} dubbing lines from ${result.detectedSourceLanguage}. Next, synthesize the AI voiceover!`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to transcribe and translate.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSynthesizeVoices = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopAllPlayback();
    stopSingleSegmentAudio();

    const readyLines = segments.filter((s) => s.dubbedText.trim().length > 0);
    if (readyLines.length === 0) {
      setErrorMessage('Add at least one translated dialogue line before generating AI voice.');
      return;
    }

    setIsSynthesizing(true);
    try {
      const resp = await synthesizeDubVoiceApi({
        segments: readyLines.slice(0, 10).map((s) => ({
          id: s.id,
          startSec: s.startSec,
          endSec: s.endSec,
          dubbedText: s.dubbedText,
        })),
        targetLanguage,
        voiceName,
        deliveryTone,
      });

      const clipMap = new Map(resp.clips.map((c) => [c.id, c]));
      setSegments((prev) =>
        prev.map((seg) => {
          const matched = clipMap.get(seg.id);
          if (!matched) return seg;
          return {
            ...seg,
            audioBase64: matched.audioBase64,
            clipDurationSec: matched.durationSec,
          };
        })
      );
      setInfoNotice(
        `Generated ${resp.clips.length} AI dubbed voice clips using ${voiceName}. Press Play to preview or export MP4!`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to synthesize AI voiceover.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handlePlaySegmentClip = (seg: DubSegment) => {
    if (!seg.audioBase64) return;
    if (playingSegId === seg.id) {
      stopSingleSegmentAudio();
      return;
    }
    stopAllPlayback();
    stopSingleSegmentAudio();

    const bytes = base64ToUint8Array(seg.audioBase64);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    singleSegUrlRef.current = url;
    singleSegAudioRef.current = audio;
    setPlayingSegId(seg.id);
    audio.onended = () => stopSingleSegmentAudio();
    audio.onerror = () => stopSingleSegmentAudio();
    void audio.play();
  };

  const handleToggleFullPreview = async () => {
    if (isPlaying) {
      stopAllPlayback();
      return;
    }

    stopSingleSegmentAudio();
    setErrorMessage(null);
    const startOffset = currentTimeSec >= durationSec - 0.15 ? 0 : currentTimeSec;
    if (startOffset === 0) setCurrentTimeSec(0);

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx) {
      const ctx = new AudioCtx();
      previewAudioCtxRef.current = ctx;
      const nodes: AudioBufferSourceNode[] = [];
      const now = ctx.currentTime + 0.04;

      if (mediaFile && originalVolumePct > 0) {
        try {
          const decodedOrig = await ctx.decodeAudioData((await mediaFile.arrayBuffer()).slice(0));
          const origNode = ctx.createBufferSource();
          origNode.buffer = decodedOrig;
          const origGain = ctx.createGain();
          origGain.gain.value = originalVolumePct / 100;
          origNode.connect(origGain);
          origGain.connect(ctx.destination);
          origNode.start(now, Math.min(decodedOrig.duration, startOffset));
          nodes.push(origNode);
        } catch {
          // ignore if video has no audio track
        }
      }

      const dubGainVal = dubVolumePct / 100;
      if (dubGainVal > 0.01) {
        for (const seg of segments) {
          if (!seg.audioBase64) continue;
          const clipDur = seg.clipDurationSec || Math.max(1, seg.endSec - seg.startSec);
          if (seg.startSec + clipDur < startOffset) continue;
          try {
            const buf = await decodeBase64WavToAudioBuffer(seg.audioBase64, ctx);
            const node = ctx.createBufferSource();
            node.buffer = buf;
            const g = ctx.createGain();
            g.gain.value = dubGainVal;
            node.connect(g);
            g.connect(ctx.destination);
            if (seg.startSec >= startOffset) {
              node.start(now + (seg.startSec - startOffset));
            } else {
              const trimOffset = startOffset - seg.startSec;
              if (trimOffset < buf.duration) {
                node.start(now, trimOffset);
              }
            }
            nodes.push(node);
          } catch {
            // skip
          }
        }
      }
      previewAudioNodesRef.current = nodes;
    }

    if (hiddenVideoRef.current && isVideoSource) {
      hiddenVideoRef.current.muted = true; // Web Audio plays controlled volume track
      hiddenVideoRef.current.currentTime = startOffset;
      void hiddenVideoRef.current.play();
    }

    setIsPlaying(true);
    const startedWallMs = performance.now();

    const tick = () => {
      const elapsed = startOffset + (performance.now() - startedWallMs) / 1000;
      if (elapsed >= durationSec) {
        setCurrentTimeSec(durationSec);
        stopAllPlayback();
        return;
      }
      setCurrentTimeSec(elapsed);
      drawCanvasAtTime(elapsed);
      playbackRafRef.current = requestAnimationFrame(tick);
    };
    playbackRafRef.current = requestAnimationFrame(tick);
  };

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(durationSec, nextSec));
    if (isPlaying) stopAllPlayback();
    setCurrentTimeSec(clamped);
    if (hiddenVideoRef.current && isVideoSource) {
      hiddenVideoRef.current.currentTime = clamped;
    }
    drawCanvasAtTime(clamped);
  };

  const updateSegment = (id: string, patch: Partial<DubSegment>) => {
    setSegments((prev) =>
      prev.map((seg) => {
        if (seg.id !== id) return seg;
        const textChanged =
          typeof patch.dubbedText === 'string' && patch.dubbedText !== seg.dubbedText;
        return {
          ...seg,
          ...patch,
          ...(textChanged ? { audioBase64: undefined, clipDurationSec: undefined } : {}),
        };
      })
    );
  };

  const handleAddSegment = () => {
    const lastEnd = segments.length > 0 ? segments[segments.length - 1].endSec : 0;
    const startSec = Number(Math.min(durationSec - 0.5, lastEnd + 0.1).toFixed(2));
    const endSec = Number(Math.min(durationSec, startSec + 2.5).toFixed(2));
    setSegments((prev) => [
      ...prev,
      {
        id: `dub-${Date.now().toString(36)}`,
        startSec,
        endSec,
        originalText: 'New dialogue line',
        dubbedText: '',
      },
    ]);
  };

  const handleRemoveSegment = (id: string) => {
    setSegments((prev) => prev.filter((s) => s.id !== id));
  };

  const triggerFileDownload = (blob: Blob, filename: string, ext: 'mp4' | 'webm' | 'wav', summary: string) => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    const nextUrl = URL.createObjectURL(blob);
    setOutputUrl(nextUrl);
    setOutputExt(ext);
    setOutputBytes(blob.size);
    setOutputSummary(summary);

    const a = document.createElement('a');
    a.href = nextUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToolDownload();
  };

  const handleExportWavAudio = async () => {
    const synthesizedCount = segments.filter((s) => Boolean(s.audioBase64)).length;
    if (synthesizedCount === 0) {
      setErrorMessage('Synthesize at least one AI voice clip before downloading dubbed audio.');
      return;
    }
    setErrorMessage(null);
    setIsExporting(true);
    setExportProgress(25);
    setExportStage('Mixing multi-track dubbed WAV audio...');

    try {
      const mixed = await buildMixedDubAudioBuffer({
        mediaFile,
        segments,
        totalDurationSec: durationSec,
        originalVolume: originalVolumePct / 100,
        dubVolume: dubVolumePct / 100,
      });
      setExportProgress(90);
      const wavBlob = audioBufferToWavBlob(mixed);
      setExportProgress(100);
      setExportStage('Dubbed WAV audio ready!');
      triggerFileDownload(
        wavBlob,
        `sadhanbox-dubbed-${targetLanguage}-${Date.now()}.wav`,
        'wav',
        `${synthesizedCount} AI dubbed segments (${voiceName})`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export dubbed audio.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportDubbedVideo = async () => {
    const synthesizedCount = segments.filter((s) => Boolean(s.audioBase64)).length;
    if (synthesizedCount === 0) {
      setErrorMessage(
        'Click "2. Synthesize AI Dubbed Voiceover" first so your video has dubbed speech.'
      );
      return;
    }

    stopAllPlayback();
    setErrorMessage(null);
    setIsExporting(true);
    setExportProgress(4);
    setExportStage('Preparing dubbed video export...');

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const result = await exportDubbedVideo({
        mediaFile,
        isVideoSource,
        totalDurationSec: durationSec,
        segments,
        originalVolume: originalVolumePct / 100,
        dubVolume: dubVolumePct / 100,
        showCaptions,
        quality,
        backdropTitle: mediaFile ? mediaFile.name : `AI Dub (${targetLanguage.toUpperCase()})`,
        onProgress: (pct, stage) => {
          setExportProgress(pct);
          setExportStage(stage);
        },
        signal: controller.signal,
      });

      triggerFileDownload(
        result.blob,
        `sadhanbox-dubbed-${targetLanguage}-${Date.now()}.${result.extension}`,
        result.extension,
        `${result.width}x${result.height} · ${synthesizedCount} dubbed lines (${voiceName})`
      );
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to export dubbed video.');
      }
    } finally {
      exportAbortRef.current = null;
      setIsExporting(false);
    }
  };

  const synthesizedCount = useMemo(
    () => segments.filter((s) => Boolean(s.audioBase64)).length,
    [segments]
  );

  return (
    <ToolShell
      route="/ai-video-dubber"
      title={toolMeta?.title[uiLang] || 'AI Video Dubbing & Voice Translator'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ||
        'Translate and dub Reels, tutorials, or voice notes into Marathi, Hindi, English, and 6 more Indian languages with synchronized AI voiceovers.'
      }
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {/* Hidden video decoder for canvas rendering */}
      {mediaObjectUrl && isVideoSource && (
        <video
          ref={hiddenVideoRef}
          src={mediaObjectUrl}
          playsInline
          muted
          preload="auto"
          onLoadedMetadata={handleHiddenVideoLoaded}
          className="hidden"
        />
      )}

      <div className="space-y-6">
        {geminiConfigured === false && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              AI voice translation service is temporarily unconfigured on the server. You can still
              edit dubbing timelines and export audio-mixed videos locally.
            </span>
          </div>
        )}

        {/* Quick Templates Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1E3A8A]">
            <Sparkles className="w-4 h-4 text-[#FF6B00] shrink-0" />
            <span>Try a Quick Dubbing Preset:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {DUB_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                onClick={() => handleLoadStarter(starter.id)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-100/70 border border-indigo-200 text-xs font-bold text-[#0F172A] transition-colors cursor-pointer"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT WORKFLOW (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Step 1: Source Media or Dialogue */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#1E40AF]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    Step 1 · Source Video / Audio & Target Language
                  </h2>
                </div>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('media')}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      inputMode === 'media'
                        ? 'bg-white text-[#1E40AF] shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Upload Media
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('script')}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      inputMode === 'script'
                        ? 'bg-white text-[#1E40AF] shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Paste Dialogue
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
                      <span>Load 10s Sample Clip</span>
                    </button>
                    {mediaFile && (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                        {mediaFile.name} · {durationSec.toFixed(1)}s
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Original Spoken Script (any language — AI auto-translates & splits into timed
                    dubbing segments)
                  </label>
                  <textarea
                    rows={3}
                    value={sourceTranscript}
                    onChange={(e) => setSourceTranscript(e.target.value)}
                    placeholder="Paste spoken dialogue here..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Language, Voice & Tone grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                    Dub Into Language
                  </label>
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value as DubTargetLanguage)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {DUB_LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.nativeLabel} ({lang.label})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                    AI Voice Actor
                  </label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value as DubVoiceName)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {DUB_VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.style}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                    Delivery Tone
                  </label>
                  <select
                    value={deliveryTone}
                    onChange={(e) => setDeliveryTone(e.target.value as DubTone)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {DUB_TONE_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isTranscribing}
                onClick={handleTranscribeAndTranslate}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#312E81] hover:opacity-95 text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transcribing Speech & Translating Script...</span>
                  </>
                ) : (
                  <>
                    <Languages className="w-4 h-4" />
                    <span>1. Auto-Transcribe & Translate Script</span>
                  </>
                )}
              </button>
            </div>

            {/* Step 2: Dubbing Segments Editor + Voice Synthesis */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mic2 className="w-4 h-4 text-[#FF6B00]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    Step 2 · Edit Dubbed Lines & Generate Voice ({segments.length})
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                    Source: {detectedSourceLang}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSegment}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#1E40AF] text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Line</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {segments.map((seg, idx) => (
                  <div
                    key={seg.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#1E40AF]">
                          #{idx + 1}
                        </span>
                        <label className="flex items-center gap-1">
                          <span className="text-slate-400">Start</span>
                          <input
                            type="number"
                            step="0.1"
                            min={0}
                            max={durationSec}
                            value={seg.startSec}
                            onChange={(e) =>
                              updateSegment(seg.id, {
                                startSec: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold tabular-nums"
                          />
                        </label>
                        <label className="flex items-center gap-1">
                          <span className="text-slate-400">End</span>
                          <input
                            type="number"
                            step="0.1"
                            min={0.5}
                            max={durationSec}
                            value={seg.endSec}
                            onChange={(e) =>
                              updateSegment(seg.id, {
                                endSec: Math.max(seg.startSec + 0.4, Number(e.target.value) || 1),
                              })
                            }
                            className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold tabular-nums"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {seg.audioBase64 ? (
                          <button
                            type="button"
                            onClick={() => handlePlaySegmentClip(seg)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-bold cursor-pointer"
                          >
                            {playingSegId === seg.id ? (
                              <Pause className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            <span>
                              {playingSegId === seg.id
                                ? 'Stop'
                                : `Listen (${(seg.clipDurationSec || 1).toFixed(1)}s)`}
                            </span>
                          </button>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
                            Needs Voice
                          </span>
                        )}
                        {segments.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSegment(seg.id)}
                            aria-label="Remove segment"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={seg.originalText}
                      onChange={(e) => updateSegment(seg.id, { originalText: e.target.value })}
                      placeholder="Original dialogue..."
                      className="w-full rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    />
                    <textarea
                      rows={2}
                      value={seg.dubbedText}
                      onChange={(e) => updateSegment(seg.id, { dubbedText: e.target.value })}
                      placeholder="Translated dubbed dialogue to speak..."
                      className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={isSynthesizing}
                onClick={handleSynthesizeVoices}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-extrabold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSynthesizing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing {voiceName} AI Dubbing Clips...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>2. Synthesize AI Dubbed Voiceover ({voiceName})</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT STUDIO: Preview, Audio Mixer & Export (5 cols) */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            {/* Synchronized Preview Player */}
            <div className="rounded-2xl border border-slate-200 bg-[#070B16] p-4 space-y-3 text-white">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <AudioLines className="w-4 h-4 text-[#FACC15]" />
                  <span>Mixed Dubbing Preview</span>
                </span>
                <span className="font-semibold text-emerald-400">
                  {synthesizedCount}/{segments.length} Voice Clips Ready
                </span>
              </div>

              <div className="relative w-full aspect-[9/12] max-h-[340px] rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
                <canvas
                  ref={previewCanvasRef}
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              {/* Scrubber & Play */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleFullPreview}
                  className="w-10 h-10 rounded-full bg-[#FF6B00] hover:bg-[#EA580C] flex items-center justify-center text-white shrink-0 cursor-pointer"
                  aria-label={isPlaying ? 'Pause preview' : 'Play mixed preview'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1 space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={durationSec}
                    step={0.05}
                    value={currentTimeSec}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    className="w-full accent-[#FF6B00] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                    <span>{currentTimeSec.toFixed(1)}s</span>
                    <span>{durationSec.toFixed(1)}s</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Audio Mixer & Export Panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#1E40AF]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                  Step 3 · Audio Mixer & Final Export
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Original Video Audio (Ducking)</span>
                    <span className="tabular-nums text-[#1E40AF]">{originalVolumePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={originalVolumePct}
                    onChange={(e) => setOriginalVolumePct(Number(e.target.value))}
                    className="w-full accent-[#1E40AF] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>AI Dubbed Voiceover Gain</span>
                    <span className="tabular-nums text-[#FF6B00]">{dubVolumePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={150}
                    value={dubVolumePct}
                    onChange={(e) => setDubVolumePct(Number(e.target.value))}
                    className="w-full accent-[#FF6B00] cursor-pointer"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCaptions}
                      onChange={(e) => setShowCaptions(e.target.checked)}
                      className="rounded border-slate-300 text-[#1E40AF]"
                    />
                    <span>Burn Translated Captions</span>
                  </label>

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
              </div>

              {isExporting && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1E3A8A]">
                    <span>{exportStage || 'Exporting...'}</span>
                    <span>{exportProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-indigo-200 overflow-hidden">
                    <div
                      className="h-full bg-[#1E40AF] transition-all duration-200"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleExportDubbedVideo}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>Export Dubbed Video (MP4)</span>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleExportWavAudio}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <AudioLines className="w-4 h-4" />
                  <span>Download Dubbed WAV</span>
                </button>
              </div>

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
                  route="/ai-video-dubber"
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
