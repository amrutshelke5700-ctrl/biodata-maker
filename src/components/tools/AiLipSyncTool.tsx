import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileAudio,
  Film,
  ImagePlus,
  Link2,
  Loader2,
  Mic,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  LIP_SYNC_MODEL_OPTIONS,
  LIP_SYNC_STARTERS,
  LIP_SYNC_VOICE_OPTIONS,
  LipSyncAspectRatio,
  LipSyncAudioTrack,
  LipSyncDeliveryStyle,
  LipSyncLanguage,
  LipSyncModelId,
  LipSyncSourceMedia,
  LipSyncVoiceName,
  fetchLipSyncStatusApi,
  pollLipSyncJobApi,
  processAudioUpload,
  processPortraitUpload,
  submitLipSyncJobApi,
  synthesizeLipSyncAudioApi,
} from '../../services/lipSyncService';
import {
  analyzeAudioSpeechEnvelope,
  exportLipSyncPreviewVideo,
  getLipSyncCanvasSize,
  renderLipSyncStageFrame,
} from '../../utils/lipSyncRenderer';
import { createSamplePortraitFile, useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiLipSyncToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type PortraitInputMode = 'upload' | 'url';
type AudioInputTab = 'tts' | 'upload' | 'record';

const LANG_OPTIONS: { id: LipSyncLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

export const AiLipSyncTool: React.FC<AiLipSyncToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-lip-sync')!,
    []
  );

  const [falConfigured, setFalConfigured] = useState<boolean | null>(null);

  const [portraitMode, setPortraitMode] = useState<PortraitInputMode>('upload');
  const [sourceMedia, setSourceMedia] = useState<LipSyncSourceMedia | null>(null);
  const [portraitUrlInput, setPortraitUrlInput] = useState('');
  const [portraitUrlKind, setPortraitUrlKind] = useState<'image' | 'video'>('image');

  const [audioTab, setAudioTab] = useState<AudioInputTab>('tts');
  const [audioTrack, setAudioTrack] = useState<LipSyncAudioTrack | null>(null);
  const [scriptText, setScriptText] = useState('');
  const [language, setLanguage] = useState<LipSyncLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [voiceName, setVoiceName] = useState<LipSyncVoiceName>('Kore');
  const [deliveryStyle, setDeliveryStyle] = useState<LipSyncDeliveryStyle>('natural');

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);

  const [modelId, setModelId] = useState<LipSyncModelId>('fal-ai/sadtalker');
  const [stillMode, setStillMode] = useState(false);
  const [syncMode, setSyncMode] = useState<'cut_off' | 'loop' | 'bounce'>('cut_off');
  const [aspectRatio, setAspectRatio] = useState<LipSyncAspectRatio>('9:16');
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');
  const [showWaveform, setShowWaveform] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);

  const [isSynthesizingAudio, setIsSynthesizingAudio] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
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
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const animRafRef = useRef<number | null>(null);
  const envelopeRef = useRef<{ amplitudes: number[]; durationSec: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const trackedPortraitUrl = useRef<string | null>(null);
  const trackedAudioUrl = useRef<string | null>(null);
  const trackedOutputUrl = useRef<string | null>(null);

  useEffect(() => {
    trackedPortraitUrl.current = sourceMedia?.objectUrl || null;
  }, [sourceMedia]);

  useEffect(() => {
    trackedAudioUrl.current = audioTrack?.objectUrl || null;
  }, [audioTrack]);

  useEffect(() => {
    trackedOutputUrl.current = outputVideoUrl || null;
  }, [outputVideoUrl]);

  useEffect(() => {
    void fetchLipSyncStatusApi().then((st) => setFalConfigured(st.falConfigured));
    return () => {
      if (trackedPortraitUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedPortraitUrl.current);
      }
      if (trackedAudioUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedAudioUrl.current);
      }
      if (trackedOutputUrl.current?.startsWith('blob:')) {
        URL.revokeObjectURL(trackedOutputUrl.current);
      }
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      previewAudioRef.current?.pause();
      abortRef.current?.abort();
    };
  }, []);

  const effectiveSourceKind: 'image' | 'video' =
    portraitMode === 'upload' ? sourceMedia?.kind || 'image' : portraitUrlKind;

  useEffect(() => {
    if (effectiveSourceKind === 'video' && modelId === 'fal-ai/sadtalker') {
      setModelId('fal-ai/sync-lipsync/v2');
    } else if (effectiveSourceKind === 'image' && modelId !== 'fal-ai/sadtalker') {
      setModelId('fal-ai/sadtalker');
    }
  }, [effectiveSourceKind, modelId]);

  useEffect(() => {
    let active = true;
    if (portraitMode === 'upload' && sourceMedia?.kind === 'image') {
      const img = new Image();
      img.onload = () => {
        if (active) previewImgRef.current = img;
      };
      img.src = sourceMedia.objectUrl;
    } else if (portraitMode === 'url' && portraitUrlKind === 'image' && portraitUrlInput.trim()) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (active) previewImgRef.current = img;
      };
      img.onerror = () => {
        if (active) previewImgRef.current = null;
      };
      img.src = portraitUrlInput.trim();
    } else {
      previewImgRef.current = null;
    }
    return () => {
      active = false;
    };
  }, [portraitMode, sourceMedia, portraitUrlInput, portraitUrlKind]);

  useEffect(() => {
    if (!audioTrack) {
      envelopeRef.current = null;
      return;
    }
    let active = true;
    void analyzeAudioSpeechEnvelope(audioTrack.objectUrl, 30)
      .then((res) => {
        if (active) {
          envelopeRef.current = {
            amplitudes: res.amplitudes,
            durationSec: res.durationSec,
          };
        }
      })
      .catch(() => {
        if (active) envelopeRef.current = null;
      });
    return () => {
      active = false;
    };
  }, [audioTrack]);

  const drawStaticPreview = useCallback(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const { width, height } = getLipSyncCanvasSize(aspectRatio, '720p');
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    renderLipSyncStageFrame({
      ctx,
      width,
      height,
      sourceImg: previewImgRef.current,
      speechAmplitude: 0.18,
      timeSec: 0,
      totalDurationSec: audioTrack?.durationSec || 4,
      captionText: scriptText,
      showWaveform,
      showCaptions,
    });
  }, [aspectRatio, audioTrack, scriptText, showCaptions, showWaveform]);

  useEffect(() => {
    if (!isPreviewPlaying && !outputVideoUrl) {
      const t = window.setTimeout(drawStaticPreview, 60);
      return () => window.clearTimeout(t);
    }
  }, [drawStaticPreview, isPreviewPlaying, outputVideoUrl, sourceMedia, portraitUrlInput]);

  const handleTogglePreviewPlay = () => {
    if (!audioTrack) return;
    if (isPreviewPlaying) {
      previewAudioRef.current?.pause();
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      setIsPreviewPlaying(false);
      return;
    }

    const audio = new Audio(audioTrack.objectUrl);
    previewAudioRef.current = audio;
    setIsPreviewPlaying(true);

    const loop = () => {
      const canvas = previewCanvasRef.current;
      if (canvas) {
        const { width, height } = getLipSyncCanvasSize(aspectRatio, '720p');
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const ctx = canvas.getContext('2d', { alpha: false });
        if (ctx) {
          const env = envelopeRef.current;
          const tSec = audio.currentTime || 0;
          const idx = env ? Math.min(env.amplitudes.length - 1, Math.floor(tSec * 30)) : 0;
          const amp = env ? env.amplitudes[idx] || 0 : 0.35;
          renderLipSyncStageFrame({
            ctx,
            width,
            height,
            sourceImg: previewImgRef.current,
            speechAmplitude: amp,
            timeSec: tSec,
            totalDurationSec: audioTrack.durationSec,
            captionText: scriptText,
            showWaveform,
            showCaptions,
          });
        }
      }
      if (!audio.paused && !audio.ended) {
        animRafRef.current = requestAnimationFrame(loop);
      }
    };

    audio.onended = () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      setIsPreviewPlaying(false);
      drawStaticPreview();
    };

    void audio.play().then(() => {
      animRafRef.current = requestAnimationFrame(loop);
    });
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    try {
      const processed = await processPortraitUpload(file);
      if (sourceMedia?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(sourceMedia.objectUrl);
      }
      setSourceMedia(processed);
      setOutputVideoUrl('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load portrait media.');
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    try {
      const track = await processAudioUpload(file, 'upload');
      if (audioTrack?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioTrack.objectUrl);
      }
      setAudioTrack(track);
      setOutputVideoUrl('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load audio file.');
    }
  };

  const handleStartRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage('Microphone recording is not supported in this browser.');
      return;
    }
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
        setIsRecording(false);
        const blob = new Blob(chunks, { type: mimeType });
        const file = new File([blob], 'recorded-voice.webm', { type: mimeType });
        try {
          const track = await processAudioUpload(file, 'recorded');
          if (audioTrack?.objectUrl.startsWith('blob:')) {
            URL.revokeObjectURL(audioTrack.objectUrl);
          }
          setAudioTrack(track);
          setOutputVideoUrl('');
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : 'Unable to save recorded voice.');
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordingSec(0);
      setIsRecording(true);
      recorder.start();
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSec((s) => {
          if (s >= 45) {
            recorder.stop();
            return 45;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setErrorMessage('Microphone access denied. Please allow mic permissions or upload an audio file.');
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  const handleApplyStarter = (presetId: string) => {
    const found = LIP_SYNC_STARTERS.find((p) => p.id === presetId);
    if (!found) return;
    setAudioTab('tts');
    setScriptText(found.scriptText);
    setLanguage(found.language);
    setVoiceName(found.voiceName);
    setDeliveryStyle(found.deliveryStyle);
    setErrorMessage(null);
  };

  useToolSampleLoader('/ai-lip-sync', async () => {
    const lang: LipSyncLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const found = LIP_SYNC_STARTERS.find((p) => p.language === lang) || LIP_SYNC_STARTERS[0];
    handleApplyStarter(found.id);
    try {
      const samplePortrait = await createSamplePortraitFile('sample-portrait.jpg');
      const processed = await processPortraitUpload(samplePortrait);
      if (sourceMedia?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(sourceMedia.objectUrl);
      }
      setPortraitMode('upload');
      setSourceMedia(processed);
      setOutputVideoUrl('');
      setInfoNotice('Loaded sample portrait and starter script. Click Synthesize Voice above.');
    } catch {
      // Starter script still loaded
    }
  });

  const handleSynthesizeSpeech = async () => {
    if (scriptText.trim().length < 4) {
      setErrorMessage('Please enter spoken dialogue text (at least 4 characters).');
      return;
    }
    setIsSynthesizingAudio(true);
    setErrorMessage(null);
    try {
      const track = await synthesizeLipSyncAudioApi({
        scriptText: scriptText.trim(),
        language,
        voiceName,
        deliveryStyle,
      });
      if (audioTrack?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioTrack.objectUrl);
      }
      setAudioTrack(track);
      setOutputVideoUrl('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Speech synthesis failed.');
    } finally {
      setIsSynthesizingAudio(false);
    }
  };

  const handleGenerateLipSyncVideo = async () => {
    const hasSource =
      portraitMode === 'upload' ? Boolean(sourceMedia) : Boolean(portraitUrlInput.trim());
    if (!hasSource) {
      setErrorMessage('Please upload a portrait photo/video or enter an HTTPS portrait URL first.');
      return;
    }
    if (!audioTrack) {
      setErrorMessage('Please synthesize, upload, or record a voice track first.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (isPreviewPlaying) {
      previewAudioRef.current?.pause();
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      setIsPreviewPlaying(false);
    }

    setIsGeneratingVideo(true);
    setErrorMessage(null);
    setInfoNotice(null);
    setProgressPercent(8);
    setStageMessage('Preparing portrait and speech track...');

    try {
      const submitRes = await submitLipSyncJobApi(
        {
          sourceKind: effectiveSourceKind,
          sourceDataUrl: portraitMode === 'upload' ? sourceMedia?.dataUrl : undefined,
          sourceUrl: portraitMode === 'url' ? portraitUrlInput.trim() : undefined,
          audioDataUrl: audioTrack.dataUrl,
          modelId,
          stillMode,
          syncMode,
        },
        controller.signal
      );

      if (submitRes.mode === 'fal' && submitRes.requestId) {
        setStageMessage('Queued on fal.ai Neural Lip Sync engine...');
        setProgressPercent(22);

        let completedUrl = '';
        let fileSizeBytes: number | undefined;
        for (let attempt = 0; attempt < 60; attempt++) {
          if (controller.signal.aborted) return;
          await new Promise((r) => window.setTimeout(r, 2500));
          const pollRes = await pollLipSyncJobApi(
            submitRes.modelId,
            submitRes.requestId,
            controller.signal
          );
          if (pollRes.status === 'COMPLETED' && pollRes.videoUrl) {
            completedUrl = pollRes.videoUrl;
            fileSizeBytes = pollRes.fileSizeBytes;
            break;
          }
          const pct = Math.min(92, 26 + attempt * 2);
          setProgressPercent(pct);
          setStageMessage(
            pollRes.queuePosition !== undefined
              ? `Neural rendering in queue (position ${pollRes.queuePosition})...`
              : `Rendering realistic lip sync (${pollRes.status.toLowerCase()})...`
          );
        }

        if (!completedUrl) {
          throw new Error('Neural lip sync timed out before completion. Please try a shorter clip.');
        }

        if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
        setOutputVideoUrl(completedUrl);
        setOutputSourceLabel(`fal.ai ${submitRes.modelId}`);
        setOutputExt('mp4');
        setOutputBytes(fileSizeBytes || 2_400_000);
        setProgressPercent(100);
        setStageMessage(null);
        onToolDownload();
        return;
      }

      // Browser-local fallback preview/MP4 rendering when FAL_KEY is not configured yet
      const portraitSrc =
        portraitMode === 'upload' && sourceMedia ? sourceMedia.objectUrl : portraitUrlInput.trim();
      setInfoNotice(
        submitRes.message ||
          'Rendered instant audio-synced portrait MP4 in your browser. Add FAL_KEY in server Secrets for full cloud neural lip motion.'
      );

      const exported = await exportLipSyncPreviewVideo({
        sourceImageUrl: portraitSrc,
        sourceKind: effectiveSourceKind,
        audioTrack,
        aspectRatio,
        quality,
        captionText: scriptText,
        showWaveform,
        showCaptions,
        onProgress: (pct, msg) => {
          setProgressPercent(pct);
          setStageMessage(msg);
        },
      });

      if (outputVideoUrl.startsWith('blob:')) URL.revokeObjectURL(outputVideoUrl);
      const url = URL.createObjectURL(exported.blob);
      setOutputVideoUrl(url);
      setOutputSourceLabel('Browser Audio-Sync Studio MP4');
      setOutputExt(exported.extension);
      setOutputBytes(exported.blob.size);
      setProgressPercent(100);
      setStageMessage(null);
      onToolDownload();
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate lip-synced video.');
      setStageMessage(null);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleDownloadOutput = () => {
    if (!outputVideoUrl) return;
    const a = document.createElement('a');
    a.href = outputVideoUrl;
    a.download = `sadhanbox-lipsync-${Date.now()}.${outputExt}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const filteredModels = LIP_SYNC_MODEL_OPTIONS.filter(
    (m) => m.bestFor === effectiveSourceKind
  );

  return (
    <ToolShell
      uiLang={uiLang}
      route="/ai-lip-sync"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Controls Column */}
        <div className="lg:col-span-6 space-y-4">
          {/* Card 1: Portrait Image / Video */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-cyan-600 shrink-0" aria-hidden="true" />
                <span>1. Portrait Image or Video</span>
              </h2>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setPortraitMode('upload')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    portraitMode === 'upload'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setPortraitMode('url')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    portraitMode === 'url'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  HTTPS URL
                </button>
              </div>
            </div>

            {portraitMode === 'upload' ? (
              <div className="rounded-xl border border-dashed border-cyan-300 bg-cyan-50/40 p-3 flex flex-wrap items-center justify-between gap-3">
                {sourceMedia ? (
                  <div className="flex items-center gap-3 min-w-0">
                    {sourceMedia.kind === 'video' ? (
                      <video
                        src={sourceMedia.objectUrl}
                        muted
                        className="w-14 h-14 rounded-xl object-cover bg-slate-900 shrink-0"
                      />
                    ) : (
                      <img
                        src={sourceMedia.objectUrl}
                        alt="Portrait preview"
                        className="w-14 h-14 rounded-xl object-cover border border-cyan-300 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{sourceMedia.name}</p>
                      <p className="text-[11px] font-semibold text-cyan-800">
                        {sourceMedia.kind === 'video'
                          ? `Portrait Video · ${Math.round(sourceMedia.durationSec || 5)}s`
                          : 'Portrait Photo Ready'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-600">
                    Upload a clear front-facing portrait photo (JPG/PNG) or short talking video (MP4/WebM, max 11MB).
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-cyan-50 border border-cyan-300 text-xs font-bold text-cyan-900 cursor-pointer whitespace-nowrap">
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{sourceMedia ? 'Replace Media' : 'Upload Portrait'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                      onChange={handlePortraitUpload}
                      className="sr-only"
                    />
                  </label>
                  {sourceMedia && (
                    <button
                      type="button"
                      onClick={() => {
                        if (sourceMedia.objectUrl.startsWith('blob:')) {
                          URL.revokeObjectURL(sourceMedia.objectUrl);
                        }
                        setSourceMedia(null);
                      }}
                      aria-label="Remove portrait"
                      className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="url"
                    value={portraitUrlInput}
                    onChange={(e) => setPortraitUrlInput(e.target.value)}
                    placeholder="https://example.com/portrait-face.jpg"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-600">Media Type:</span>
                  <button
                    type="button"
                    onClick={() => setPortraitUrlKind('image')}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      portraitUrlKind === 'image'
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Portrait Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortraitUrlKind('video')}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      portraitUrlKind === 'video'
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Portrait Video
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Card 2: Speech Audio Source */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>2. Speech Audio Track</span>
              </h2>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setAudioTab('tts')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    audioTab === 'tts' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  AI Voice
                </button>
                <button
                  type="button"
                  onClick={() => setAudioTab('upload')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    audioTab === 'upload' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Upload Audio
                </button>
                <button
                  type="button"
                  onClick={() => setAudioTab('record')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    audioTab === 'record' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Record Mic
                </button>
              </div>
            </div>

            {audioTab === 'tts' && (
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  placeholder="Write dialogue in Marathi, Hindi, or English for your portrait to speak..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900"
                />

                <div className="flex flex-wrap gap-1.5">
                  {LIP_SYNC_STARTERS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyStarter(preset.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-800 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LipSyncLanguage)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                  >
                    {LANG_OPTIONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value as LipSyncVoiceName)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                  >
                    {LIP_SYNC_VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={deliveryStyle}
                    onChange={(e) => setDeliveryStyle(e.target.value as LipSyncDeliveryStyle)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="natural">Natural Tone</option>
                    <option value="energetic">Energetic Reel</option>
                    <option value="news">News Anchor</option>
                    <option value="story">Storyteller</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleSynthesizeSpeech}
                  disabled={isSynthesizingAudio}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-2.5 px-4 cursor-pointer whitespace-nowrap"
                >
                  {isSynthesizingAudio ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Synthesizing Studio Speech...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Synthesize Speech Audio</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {audioTab === 'upload' && (
              <div className="rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-700">
                  Upload WAV, MP3, M4A, or WebM dialogue audio (max 11 MB).
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-300 text-xs font-bold text-indigo-800 cursor-pointer whitespace-nowrap">
                  <FileAudio className="w-4 h-4" aria-hidden="true" />
                  <span>Select Audio File</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            )}

            {audioTab === 'record' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3">
                <div className="text-xs font-semibold text-slate-700">
                  {isRecording
                    ? `Recording voice... ${recordingSec}s / 45s`
                    : 'Record your own voice directly from microphone.'}
                </div>
                {isRecording ? (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
                    <span>Stop Recording</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Start Mic Recording</span>
                  </button>
                )}
              </div>
            )}

            {audioTrack && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-emerald-900">
                  <span className="truncate">{audioTrack.name}</span>
                  <span className="tabular-nums shrink-0">{audioTrack.durationSec.toFixed(1)}s</span>
                </div>
                <audio controls src={audioTrack.objectUrl} className="w-full h-9" />
              </div>
            )}
          </section>

          {/* Card 3: Lip Sync Engine & Settings */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-violet-600 shrink-0" aria-hidden="true" />
                <span>3. Lip Sync Model &amp; Output Settings</span>
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                {falConfigured ? 'fal.ai Cloud Ready' : 'Browser Studio Preview Ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {filteredModels.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModelId(m.id)}
                  className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                    modelId === m.id
                      ? 'border-cyan-600 bg-cyan-50/70 ring-1 ring-cyan-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">{m.label}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>

            {modelId === 'fal-ai/sadtalker' ? (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stillMode}
                  onChange={(e) => setStillMode(e.target.checked)}
                  className="rounded text-cyan-600"
                />
                <span>Still Head Mode (minimize head movement, focus on lips)</span>
              </label>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Clip Sync Mode:</span>
                {(['cut_off', 'loop', 'bounce'] as const).map((sm) => (
                  <button
                    key={sm}
                    type="button"
                    onClick={() => setSyncMode(sm)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      syncMode === sm
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {sm}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {(['9:16', '1:1', '16:9'] as LipSyncAspectRatio[]).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    aspectRatio === ar
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {ar}
                </button>
              ))}
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as '720p' | '1080p')}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-slate-900"
              >
                <option value="720p">720p HD</option>
                <option value="1080p">1080p Full HD</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showWaveform}
                  onChange={(e) => setShowWaveform(e.target.checked)}
                />
                <span>Show Vocal Waveform</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCaptions}
                  onChange={(e) => setShowCaptions(e.target.checked)}
                />
                <span>Burn-in Dialogue Captions</span>
              </label>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {infoNotice && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs font-medium text-sky-900">
                {infoNotice}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerateLipSyncVideo}
              disabled={isGeneratingVideo}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#4F46E5] hover:from-[#0369A1] hover:to-[#4338CA] disabled:opacity-60 text-white font-extrabold text-sm py-3 px-4 shadow-sm cursor-pointer whitespace-nowrap"
            >
              {isGeneratingVideo ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{stageMessage || `Processing (${progressPercent}%)...`}</span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" aria-hidden="true" />
                  <span>Generate Lip-Synced Video</span>
                </>
              )}
            </button>

            {isGeneratingVideo && (
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-indigo-600 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Stage */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {outputVideoUrl ? 'Final Lip-Synced Video' : 'Talking Portrait Stage Preview'}
                </h2>
                <p className="text-xs text-slate-500">
                  {outputVideoUrl
                    ? outputSourceLabel
                    : 'Upload portrait & speech audio to preview or export'}
                </p>
              </div>

              {!outputVideoUrl && audioTrack && (
                <button
                  type="button"
                  onClick={handleTogglePreviewPlay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  {isPreviewPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause Preview</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Play Preview</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-slate-950 p-3 sm:p-4 flex items-center justify-center overflow-hidden">
              {outputVideoUrl ? (
                <video
                  src={outputVideoUrl}
                  controls
                  playsInline
                  className="max-h-[460px] w-auto max-w-full rounded-xl shadow-lg"
                />
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  className={`max-w-full rounded-xl shadow-lg ${
                    aspectRatio === '9:16'
                      ? 'max-h-[440px] w-auto'
                      : aspectRatio === '1:1'
                        ? 'max-h-[380px] w-auto'
                        : 'w-full h-auto'
                  }`}
                />
              )}
            </div>

            {outputVideoUrl && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#4F46E5] hover:from-[#1E3A8A] hover:to-[#4338CA] text-white font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Lip-Synced {outputExt.toUpperCase()}</span>
                </button>

                {outputBytes !== null && (
                  <PostDownloadSuccessBar
                    uiLang={uiLang}
                    route="/ai-lip-sync"
                    toolTitle={toolMeta.title[uiLang]}
                    fileSizeBytes={outputBytes}
                    detailText={`${outputSourceLabel} · ${aspectRatio}`}
                  />
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolShell>
  );
};
