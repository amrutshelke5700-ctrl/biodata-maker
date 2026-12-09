import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AudioWaveform,
  CheckCircle2,
  Disc3,
  Download,
  Loader2,
  Music,
  Pause,
  Play,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  MUSIC_GENRE_OPTIONS,
  MUSIC_LEAD_OPTIONS,
  MUSIC_STARTERS,
  MUSIC_VISUAL_THEMES,
  MusicArrangementSpec,
  MusicAspectRatio,
  MusicGenreId,
  MusicLeadSynthId,
  MusicStemLevels,
  MusicVisualizerThemeId,
  composeMusicArrangementApi,
  fetchMusicStatusApi,
} from '../../services/musicStudioService';
import {
  exportMusicVisualizerMp4,
  getMusicCanvasSize,
  renderMusicArrangementToWav,
  renderMusicVisualizerFrame,
} from '../../utils/musicSynthRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiMusicStudioToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiMusicStudioTool: React.FC<AiMusicStudioToolProps> = ({
  uiLang,
  isPro,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-music-studio'),
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [genre, setGenre] = useState<MusicGenreId>(MUSIC_STARTERS[0].genre);
  const [prompt, setPrompt] = useState(MUSIC_STARTERS[0].prompt);
  const [durationSec, setDurationSec] = useState<15 | 30 | 45 | 60>(30);
  const [spec, setSpec] = useState<MusicArrangementSpec>(MUSIC_STARTERS[0].spec);
  const [stems, setStems] = useState<MusicStemLevels>({
    melody: 0.85,
    chords: 0.78,
    bass: 0.82,
    drums: 0.75,
  });

  const [isComposing, setIsComposing] = useState(false);
  const [isRenderingAudio, setIsRenderingAudio] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [wavBlob, setWavBlob] = useState<Blob | null>(null);
  const [wavUrl, setWavUrl] = useState<string>('');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [peakTimeline, setPeakTimeline] = useState<number[]>([]);

  const [aspectRatio, setAspectRatio] = useState<MusicAspectRatio>('16:9');
  const [themeId, setThemeId] = useState<MusicVisualizerThemeId>('midnight-vinyl');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [lastDownloadBytes, setLastDownloadBytes] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wavUrlRef = useRef<string>('');

  useEffect(() => {
    void fetchMusicStatusApi()
      .then((res) => setGeminiConfigured(res.geminiConfigured))
      .catch(() => setGeminiConfigured(null));
  }, []);

  useEffect(() => {
    return () => {
      if (wavUrlRef.current) {
        URL.revokeObjectURL(wavUrlRef.current);
      }
    };
  }, []);

  const renderTrackAudio = useCallback(
    async (targetSpec: MusicArrangementSpec, dur: number, targetStems: MusicStemLevels) => {
      setIsRenderingAudio(true);
      setErrorMsg('');
      try {
        const result = await renderMusicArrangementToWav(targetSpec, dur, targetStems);
        if (wavUrlRef.current) {
          URL.revokeObjectURL(wavUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(result.wavBlob);
        wavUrlRef.current = nextUrl;
        setWavBlob(result.wavBlob);
        setWavUrl(nextUrl);
        setAudioBuffer(result.audioBuffer);
        setPeakTimeline(result.peakTimeline);
        setIsPlaying(false);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to synthesize audio.');
      } finally {
        setIsRenderingAudio(false);
      }
    },
    []
  );

  // Render starter score automatically on mount so studio is immediately playable
  useEffect(() => {
    void renderTrackAudio(MUSIC_STARTERS[0].spec, 30, {
      melody: 0.85,
      chords: 0.78,
      bass: 0.82,
      drums: 0.75,
    });
  }, [renderTrackAudio]);

  // Live canvas drawing loop synced with audio playback
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = getMusicCanvasSize(aspectRatio);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const draw = () => {
      const el = audioRef.current;
      const currentSec = el ? el.currentTime : 0;
      const idx = Math.min(
        Math.max(0, peakTimeline.length - 1),
        Math.floor(currentSec * 12)
      );
      const energy = isPlaying ? peakTimeline[idx] ?? 0.55 : 0.35;

      renderMusicVisualizerFrame(ctx, width, height, {
        spec,
        themeId,
        currentSec,
        durationSec,
        energyLevel: energy,
      });

      if (isPlaying) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [aspectRatio, durationSec, isPlaying, peakTimeline, spec, themeId]);

  const handleLoadStarter = (starterId: string) => {
    const found = MUSIC_STARTERS.find((s) => s.id === starterId);
    if (!found) return;
    setGenre(found.genre);
    setPrompt(found.prompt);
    setSpec(found.spec);
    setStatusMsg(`Loaded "${found.label}" — rendering stereo audio.`);
    void renderTrackAudio(found.spec, durationSec, stems);
  };

  useToolSampleLoader('/ai-music-studio', () => {
    handleLoadStarter(MUSIC_STARTERS[0].id);
  });

  const handleComposeWithAi = async () => {
    setErrorMsg('');
    setStatusMsg('');
    if (prompt.trim().length < 4) {
      setErrorMsg('Please enter a short scene or mood description (e.g., "sunset travel vlog lofi").');
      return;
    }
    setIsComposing(true);
    try {
      const lang: 'en' | 'mr' | 'hi' =
        uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
      const composed = await composeMusicArrangementApi({
        prompt: prompt.trim(),
        genre,
        language: lang,
        durationSec,
        bpmHint: spec.bpm,
      });
      setSpec(composed);
      setStatusMsg(`Composed "${composed.trackTitle}" (${composed.musicalKey}, ${composed.bpm} BPM).`);
      await renderTrackAudio(composed, durationSec, stems);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to compose score right now.');
    } finally {
      setIsComposing(false);
    }
  };

  const handleReRenderAudio = () => {
    setStatusMsg('Updated mix & re-rendered studio master.');
    void renderTrackAudio(spec, durationSec, stems);
  };

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el || !wavUrl) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleDownloadWav = () => {
    if (!wavBlob) return;
    const safeSlug = spec.trackTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'sadhanbox-score';
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}-${durationSec}s.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setLastDownloadBytes(wavBlob.size);
    onToolDownload();
  };

  const handleExportVideo = async () => {
    if (!audioBuffer) return;
    setErrorMsg('');
    setIsExportingVideo(true);
    setExportProgress(0);
    try {
      const { blob, ext } = await exportMusicVisualizerMp4({
        spec,
        audioBuffer,
        peakTimeline,
        aspectRatio,
        themeId,
        onProgress: setExportProgress,
      });
      const safeSlug = spec.trackTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'sadhanbox-score';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeSlug}-${aspectRatio.replace(':', 'x')}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setLastDownloadBytes(blob.size);
      onToolDownload();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to export music video.');
    } finally {
      setIsExportingVideo(false);
      setExportProgress(0);
    }
  };

  return (
    <ToolShell
      route="/ai-music-studio"
      title={toolMeta?.title[uiLang] ?? 'AI Music & Background Score Studio'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ??
        'Describe any mood or video scene -> Gemini AI composes scale, chords & melody -> mix stems & download stereo WAV or animated MP4.'
      }
      uiLang={uiLang}
      isPro={isPro}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="p-4 sm:p-6 space-y-6">
        {/* Starter Preset Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mr-1">
            <Music className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Instant Scores:</span>
          </span>
          {MUSIC_STARTERS.map((starter) => (
            <button
              key={starter.id}
              type="button"
              onClick={() => handleLoadStarter(starter.id)}
              className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-xs font-bold text-indigo-800 transition-colors cursor-pointer"
            >
              {starter.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: AI Composer & Stem Mixer */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>1. AI Score Composer</span>
                </h2>
                {geminiConfigured !== null && (
                  <span className="text-[11px] font-semibold text-emerald-700">
                    {geminiConfigured ? 'Gemini Composer Ready' : 'Local Studio Mode'}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="music-prompt-input"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Describe Scene Mood, Reel Vibe, or Emotion
                </label>
                <textarea
                  id="music-prompt-input"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Uplifting sunrise travel reel in Konkan with acoustic warmth and crisp beat..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="music-genre-select"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Genre &amp; Feel
                  </label>
                  <select
                    id="music-genre-select"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value as MusicGenreId)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    {MUSIC_GENRE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">
                    Track Length
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([15, 30, 45, 60] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setDurationSec(sec);
                          void renderTrackAudio(spec, sec, stems);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          durationSec === sec
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleComposeWithAi()}
                disabled={isComposing || isRenderingAudio}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:brightness-105 text-white font-bold text-sm py-3 px-4 transition-all cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {isComposing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Composing Original Arrangement...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Compose Score with Gemini AI</span>
                  </>
                )}
              </button>
            </div>

            {/* Arrangement Customizer & Stem Mixer */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>2. Studio Arrangement &amp; Stem Mixer</span>
                </h2>
                <span className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                  {spec.musicalKey} · {spec.bpm} BPM
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="track-title-input"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Track Title
                  </label>
                  <input
                    id="track-title-input"
                    type="text"
                    value={spec.trackTitle}
                    onChange={(e) => setSpec((prev) => ({ ...prev, trackTitle: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-synth-select"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Lead Instrument
                  </label>
                  <select
                    id="lead-synth-select"
                    value={spec.leadSynth}
                    onChange={(e) =>
                      setSpec((prev) => ({ ...prev, leadSynth: e.target.value as MusicLeadSynthId }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    {MUSIC_LEAD_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <label htmlFor="bpm-range">Tempo (BPM)</label>
                  <span className="tabular-nums text-indigo-700">{spec.bpm} BPM</span>
                </div>
                <input
                  id="bpm-range"
                  type="range"
                  min={60}
                  max={155}
                  value={spec.bpm}
                  onChange={(e) => setSpec((prev) => ({ ...prev, bpm: Number(e.target.value) }))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                {(
                  [
                    { key: 'melody', label: 'Lead Melody' },
                    { key: 'chords', label: 'Warm Chords' },
                    { key: 'bass', label: 'Sub Bass' },
                    { key: 'drums', label: 'Drums & Groove' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>{item.label}</span>
                      <span className="tabular-nums">{Math.round(stems[item.key] * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(stems[item.key] * 100)}
                      onChange={(e) =>
                        setStems((prev) => ({
                          ...prev,
                          [item.key]: Number(e.target.value) / 100,
                        }))
                      }
                      aria-label={item.label}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleReRenderAudio}
                disabled={isRenderingAudio}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold text-xs sm:text-sm py-2.5 px-4 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isRenderingAudio ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Rendering 44.1kHz Stereo Master...</span>
                  </>
                ) : (
                  <>
                    <AudioWaveform className="w-4 h-4" />
                    <span>Apply Mix &amp; Re-Render Audio</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Visualizer Canvas, Playback & Export */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-3 sm:p-4 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Disc3
                    className={`w-4 h-4 text-indigo-400 ${isPlaying ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold text-white">
                    Live Visualizer &amp; Master Preview
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        aspectRatio === ratio
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center max-h-[340px]">
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[330px] w-auto h-auto object-contain"
                />
              </div>

              {/* Theme Swatches */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {MUSIC_VISUAL_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        themeId === theme.id
                          ? 'border-indigo-400 bg-indigo-600/30 text-white'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleTogglePlay()}
                    disabled={!wavUrl || isRenderingAudio}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play Score'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLooping((v) => !v)}
                    aria-pressed={isLooping}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      isLooping
                        ? 'bg-indigo-600/40 border-indigo-400 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>Loop</span>
                  </button>
                </div>
              </div>

              {wavUrl && (
                <audio
                  ref={audioRef}
                  src={wavUrl}
                  controls
                  loop={isLooping}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-10"
                />
              )}
            </div>

            {/* Production Notes */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-slate-700 space-y-1">
              <div className="font-extrabold text-indigo-900 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>Producer Arrangement Notes</span>
              </div>
              <p className="leading-relaxed">{spec.productionNotes}</p>
            </div>

            {statusMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{statusMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Export Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadWav}
                disabled={!wavBlob || isRenderingAudio}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm py-3 px-4 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download Stereo .WAV</span>
              </button>

              <button
                type="button"
                onClick={() => void handleExportVideo()}
                disabled={!audioBuffer || isExportingVideo || isRenderingAudio}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 text-white font-bold text-xs sm:text-sm py-3 px-4 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {isExportingVideo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting MP4 ({exportProgress}%)...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export Visualizer .MP4</span>
                  </>
                )}
              </button>
            </div>

            {lastDownloadBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-music-studio"
                toolTitle={spec.trackTitle}
                fileSizeBytes={lastDownloadBytes}
              />
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
