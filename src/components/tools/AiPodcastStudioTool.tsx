import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AudioWaveform,
  CheckCircle2,
  Download,
  Headphones,
  Loader2,
  MessageSquare,
  Mic2,
  Pause,
  Play,
  Plus,
  Podcast,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  PODCAST_LANGUAGE_OPTIONS,
  PODCAST_STARTERS,
  PODCAST_STYLE_OPTIONS,
  PODCAST_THEME_OPTIONS,
  PODCAST_VOICE_OPTIONS,
  PodcastAspectRatio,
  PodcastLanguage,
  PodcastShowStyle,
  PodcastThemeId,
  PodcastTurn,
  PodcastVoiceName,
  fetchPodcastStatusApi,
  generatePodcastScriptApi,
  synthesizePodcastEpisodeApi,
} from '../../services/podcastStudioService';
import {
  base64WavToBlob,
  exportPodcastAudiogramMp4,
  getPodcastCanvasSize,
  renderPodcastAudiogramFrame,
} from '../../utils/podcastAudiogramRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiPodcastStudioToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiPodcastStudioTool: React.FC<AiPodcastStudioToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-podcast-studio'),
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [language, setLanguage] = useState<PodcastLanguage>(PODCAST_STARTERS[0].language);
  const [showStyle, setShowStyle] = useState<PodcastShowStyle>(PODCAST_STARTERS[0].showStyle);
  const [topicOrNotes, setTopicOrNotes] = useState(PODCAST_STARTERS[0].topicOrNotes);
  const [turnCount, setTurnCount] = useState(6);

  const [host1Name, setHost1Name] = useState(PODCAST_STARTERS[0].host1Name);
  const [host2Name, setHost2Name] = useState(PODCAST_STARTERS[0].host2Name);
  const [host1Voice, setHost1Voice] = useState<PodcastVoiceName>(PODCAST_STARTERS[0].host1Voice);
  const [host2Voice, setHost2Voice] = useState<PodcastVoiceName>(PODCAST_STARTERS[0].host2Voice);

  const [episodeTitle, setEpisodeTitle] = useState(PODCAST_STARTERS[0].episodeTitle);
  const [subtitle, setSubtitle] = useState(PODCAST_STARTERS[0].subtitle);
  const [turns, setTurns] = useState<PodcastTurn[]>(PODCAST_STARTERS[0].turns);

  const [synthesizedAudioBase64, setSynthesizedAudioBase64] = useState('');
  const [synthesizedWavUrl, setSynthesizedWavUrl] = useState('');
  const [audioDurationSec, setAudioDurationSec] = useState(14);

  const [aspectRatio, setAspectRatio] = useState<PodcastAspectRatio>('16:9');
  const [themeId, setThemeId] = useState<PodcastThemeId>('midnight-indigo');
  const [showCaptions, setShowCaptions] = useState(true);
  const [quality, setQuality] = useState<'720p' | '1080p'>('720p');

  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isSynthesizingAudio, setIsSynthesizingAudio] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [outputUrl, setOutputUrl] = useState('');
  const [outputExt, setOutputExt] = useState<'mp4' | 'webm' | 'wav'>('mp4');
  const [outputBytes, setOutputBytes] = useState<number | null>(null);
  const [outputSummary, setOutputSummary] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const trackedWavUrl = useRef('');
  const trackedOutputUrl = useRef('');

  useEffect(() => {
    trackedWavUrl.current = synthesizedWavUrl;
  }, [synthesizedWavUrl]);

  useEffect(() => {
    trackedOutputUrl.current = outputUrl;
  }, [outputUrl]);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchPodcastStatusApi()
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
      if (trackedWavUrl.current) URL.revokeObjectURL(trackedWavUrl.current);
      if (trackedOutputUrl.current) URL.revokeObjectURL(trackedOutputUrl.current);
    };
  }, [stopPlayback]);

  const drawFrameAt = useCallback(
    (tSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const { width, height } = getPodcastCanvasSize(aspectRatio, '720p');
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      renderPodcastAudiogramFrame({
        ctx,
        width,
        height,
        timeSec: tSec,
        totalDurationSec: audioDurationSec,
        episodeTitle,
        subtitle,
        host1Name,
        host2Name,
        turns,
        themeId,
        showCaptions,
      });
    },
    [
      aspectRatio,
      audioDurationSec,
      episodeTitle,
      host1Name,
      host2Name,
      showCaptions,
      subtitle,
      themeId,
      turns,
    ]
  );

  useEffect(() => {
    drawFrameAt(currentTimeSec);
  }, [currentTimeSec, drawFrameAt]);

  const handleLoadStarter = (starterId: string) => {
    const starter = PODCAST_STARTERS.find((s) => s.id === starterId);
    if (!starter) return;
    stopPlayback();
    setLanguage(starter.language);
    setShowStyle(starter.showStyle);
    setHost1Name(starter.host1Name);
    setHost2Name(starter.host2Name);
    setHost1Voice(starter.host1Voice);
    setHost2Voice(starter.host2Voice);
    setTopicOrNotes(starter.topicOrNotes);
    setEpisodeTitle(starter.episodeTitle);
    setSubtitle(starter.subtitle);
    setTurns(starter.turns.map((t) => ({ ...t })));
    setSynthesizedAudioBase64('');
    if (synthesizedWavUrl) URL.revokeObjectURL(synthesizedWavUrl);
    setSynthesizedWavUrl('');
    setCurrentTimeSec(0);
    setErrorMessage(null);
    setInfoNotice(`Loaded "${starter.label}" show! Click Generate Podcast Audio to hear both hosts.`);
  };

  useToolSampleLoader('/ai-podcast-studio', () => {
    const targetLang: PodcastLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const starter =
      PODCAST_STARTERS.find((s) => s.language === targetLang) || PODCAST_STARTERS[0];
    handleLoadStarter(starter.id);
  });

  const handleGenerateScript = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopPlayback();

    if (topicOrNotes.trim().length < 6) {
      setErrorMessage('Enter a podcast topic or show notes (at least 6 characters).');
      return;
    }

    setIsGeneratingScript(true);
    try {
      const result = await generatePodcastScriptApi({
        topicOrNotes: topicOrNotes.trim(),
        language,
        showStyle,
        host1Name,
        host2Name,
        turnCount,
      });

      setEpisodeTitle(result.episodeTitle);
      setSubtitle(result.subtitle);
      setTurns(result.turns);
      setSynthesizedAudioBase64('');
      if (synthesizedWavUrl) URL.revokeObjectURL(synthesizedWavUrl);
      setSynthesizedWavUrl('');
      setCurrentTimeSec(0);
      setInfoNotice(
        `Generated ${result.turns.length} dual-host dialogue turns! Review lines and click Generate Podcast Audio.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate podcast script.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleSynthesizeEpisode = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    stopPlayback();

    const validTurns = turns.filter((t) => t.text.trim().length > 0);
    if (validTurns.length === 0) {
      setErrorMessage('Add at least one dialogue turn before synthesizing podcast audio.');
      return;
    }

    setIsSynthesizingAudio(true);
    try {
      const result = await synthesizePodcastEpisodeApi({
        host1Name,
        host2Name,
        host1Voice,
        host2Voice,
        showStyle,
        turns: validTurns.map((t) => ({
          speakerSlot: t.speakerSlot,
          text: t.text,
        })),
      });

      if (synthesizedWavUrl) URL.revokeObjectURL(synthesizedWavUrl);
      const wavBlob = base64WavToBlob(result.audioBase64);
      const nextWavUrl = URL.createObjectURL(wavBlob);

      setSynthesizedAudioBase64(result.audioBase64);
      setSynthesizedWavUrl(nextWavUrl);
      setAudioDurationSec(Math.max(2, result.durationSec || 12));
      setCurrentTimeSec(0);
      setInfoNotice(
        `Studio episode synthesized (${(result.durationSec || 0).toFixed(1)}s)! Press Play to preview or export MP4 / WAV.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to synthesize podcast episode.');
    } finally {
      setIsSynthesizingAudio(false);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const startOffset = currentTimeSec >= audioDurationSec - 0.15 ? 0 : currentTimeSec;
    if (startOffset === 0) setCurrentTimeSec(0);

    if (audioRef.current && synthesizedWavUrl) {
      audioRef.current.currentTime = startOffset;
      void audioRef.current.play();
    }

    setIsPlaying(true);
    const startWall = performance.now();

    const tick = () => {
      const elapsed =
        audioRef.current && synthesizedWavUrl && !audioRef.current.paused
          ? audioRef.current.currentTime
          : startOffset + (performance.now() - startWall) / 1000;

      if (elapsed >= audioDurationSec) {
        setCurrentTimeSec(audioDurationSec);
        stopPlayback();
        return;
      }
      setCurrentTimeSec(elapsed);
      drawFrameAt(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(audioDurationSec, nextSec));
    if (isPlaying) stopPlayback();
    setCurrentTimeSec(clamped);
    if (audioRef.current && synthesizedWavUrl) {
      audioRef.current.currentTime = clamped;
    }
    drawFrameAt(clamped);
  };

  const updateTurn = (id: string, patch: Partial<PodcastTurn>) => {
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleAddTurn = () => {
    const lastSlot = turns.length > 0 ? turns[turns.length - 1].speakerSlot : 'host2';
    setTurns((prev) => [
      ...prev,
      {
        id: `turn-${Date.now().toString(36)}`,
        speakerSlot: lastSlot === 'host1' ? 'host2' : 'host1',
        text: '',
      },
    ]);
  };

  const handleRemoveTurn = (id: string) => {
    setTurns((prev) => prev.filter((t) => t.id !== id));
  };

  const triggerDownload = (blob: Blob, filename: string, ext: 'mp4' | 'webm' | 'wav', summary: string) => {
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

  const handleDownloadWav = () => {
    if (!synthesizedAudioBase64) {
      setErrorMessage('Generate podcast audio first before downloading the WAV file.');
      return;
    }
    const blob = base64WavToBlob(synthesizedAudioBase64);
    triggerDownload(
      blob,
      `sadhanbox-podcast-${Date.now()}.wav`,
      'wav',
      `${host1Name} & ${host2Name} (${audioDurationSec.toFixed(1)}s Studio Audio)`
    );
  };

  const handleExportAudiogramMp4 = async () => {
    if (!synthesizedAudioBase64) {
      setErrorMessage(
        'Click "2. Generate Multi-Speaker Podcast Audio" first so your audiogram has synchronized speech.'
      );
      return;
    }

    stopPlayback();
    setErrorMessage(null);
    setIsExporting(true);
    setExportProgress(5);
    setExportStage('Preparing audiogram render...');

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const result = await exportPodcastAudiogramMp4({
        audioBase64: synthesizedAudioBase64,
        aspectRatio,
        quality,
        episodeTitle,
        subtitle,
        host1Name,
        host2Name,
        turns,
        themeId,
        showCaptions,
        onProgress: (pct, stage) => {
          setExportProgress(pct);
          setExportStage(stage);
        },
        signal: controller.signal,
      });

      triggerDownload(
        result.blob,
        `sadhanbox-podcast-${aspectRatio.replace(':', 'x')}-${Date.now()}.${result.extension}`,
        result.extension,
        `${result.width}x${result.height} · ${episodeTitle.slice(0, 32)}`
      );
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to export audiogram video.');
      }
    } finally {
      exportAbortRef.current = null;
      setIsExporting(false);
    }
  };

  return (
    <ToolShell
      route="/ai-podcast-studio"
      title={toolMeta?.title[uiLang] || 'AI Podcast & Multi-Speaker Voiceover Studio'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ||
        'Turn any topic or notes into a lively 2-host podcast in Marathi, Hindi, Hinglish, or English with AI multi-speaker voices and animated audiogram MP4 export.'
      }
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {synthesizedWavUrl && (
        <audio
          ref={audioRef}
          src={synthesizedWavUrl}
          onEnded={() => stopPlayback()}
          className="hidden"
        />
      )}

      <div className="space-y-6">
        {geminiConfigured === false && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              AI podcast synthesis service is currently unconfigured on the server.
            </span>
          </div>
        )}

        {/* Quick Templates */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F172A]">
            <Sparkles className="w-4 h-4 text-[#FF6B00] shrink-0" />
            <span>Quick Podcast Show Templates:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PODCAST_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                onClick={() => handleLoadStarter(starter.id)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SCRIPT & VOICE STUDIO (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* 01. Topic & Hosts Setup */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Podcast className="w-4 h-4 text-[#1E40AF]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                  01. Episode Topic &amp; Dual-Host Cast
                </h2>
              </div>

              <textarea
                rows={3}
                value={topicOrNotes}
                onChange={(e) => setTopicOrNotes(e.target.value)}
                placeholder="Enter any topic, blog notes, YouTube outline, or product story..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as PodcastLanguage)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
                  >
                    {PODCAST_LANGUAGE_OPTIONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Show Format</label>
                  <select
                    value={showStyle}
                    onChange={(e) => setShowStyle(e.target.value as PodcastShowStyle)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
                  >
                    {PODCAST_STYLE_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dialogue Turns</label>
                  <select
                    value={turnCount}
                    onChange={(e) => setTurnCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
                  >
                    <option value={4}>4 Quick Turns</option>
                    <option value={6}>6 Balanced Turns</option>
                    <option value={8}>8 Deep Episode Turns</option>
                  </select>
                </div>
              </div>

              {/* Dual Hosts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
                  <div className="text-xs font-bold text-[#1E40AF]">Host 1</div>
                  <input
                    type="text"
                    value={host1Name}
                    onChange={(e) => setHost1Name(e.target.value)}
                    placeholder="Host 1 Name"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-bold"
                  />
                  <select
                    value={host1Voice}
                    onChange={(e) => setHost1Voice(e.target.value as PodcastVoiceName)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {PODCAST_VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.desc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
                  <div className="text-xs font-bold text-[#EA580C]">Host 2 (Co-Host)</div>
                  <input
                    type="text"
                    value={host2Name}
                    onChange={(e) => setHost2Name(e.target.value)}
                    placeholder="Host 2 Name"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-bold"
                  />
                  <select
                    value={host2Voice}
                    onChange={(e) => setHost2Voice(e.target.value as PodcastVoiceName)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {PODCAST_VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.desc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isGeneratingScript}
                onClick={handleGenerateScript}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#4338CA] hover:opacity-95 text-white text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
              >
                {isGeneratingScript ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Writing Dual-Host Podcast Script...</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4" />
                    <span>1. Write AI Dual-Host Script</span>
                  </>
                )}
              </button>
            </div>

            {/* 02. Script Editor & Multi-Speaker TTS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mic2 className="w-4 h-4 text-[#FF6B00]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    02. Dialogue Turns Editor ({turns.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleAddTurn}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Turn</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={episodeTitle}
                  onChange={(e) => setEpisodeTitle(e.target.value)}
                  placeholder="Episode Title"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#0F172A]"
                />
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Show Subtitle"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-700"
                />
              </div>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {turns.map((turn) => (
                  <div
                    key={turn.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => updateTurn(turn.id, { speakerSlot: 'host1' })}
                          className={`px-2.5 py-1 rounded-md cursor-pointer ${
                            turn.speakerSlot === 'host1'
                              ? 'bg-[#1E40AF] text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          {host1Name || 'Host 1'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateTurn(turn.id, { speakerSlot: 'host2' })}
                          className={`px-2.5 py-1 rounded-md cursor-pointer ${
                            turn.speakerSlot === 'host2'
                              ? 'bg-[#EA580C] text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          {host2Name || 'Host 2'}
                        </button>
                      </div>

                      {turns.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTurn(turn.id)}
                          aria-label="Remove turn"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <textarea
                      rows={2}
                      value={turn.text}
                      onChange={(e) => updateTurn(turn.id, { text: e.target.value })}
                      placeholder="Spoken line..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={isSynthesizingAudio}
                onClick={handleSynthesizeEpisode}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
              >
                {isSynthesizingAudio ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Recording Dual-Host AI Voices...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>2. Generate Multi-Speaker Podcast Audio</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT AUDIOGRAM STUDIO & EXPORT (5 cols) */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-slate-200 bg-[#070B16] p-4 space-y-3 text-white">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold flex items-center gap-1.5">
                  <AudioWaveform className="w-4 h-4 text-[#FF6B00]" />
                  <span>Audiogram Studio Preview</span>
                </span>
                <span className="tabular-nums text-slate-400">
                  {synthesizedWavUrl ? `${audioDurationSec.toFixed(1)}s Ready` : 'Preview Draft'}
                </span>
              </div>

              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
                <canvas ref={canvasRef} className="max-w-full max-h-full object-contain" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-full bg-[#FF6B00] hover:bg-[#EA580C] flex items-center justify-center text-white shrink-0 cursor-pointer"
                  aria-label={isPlaying ? 'Pause podcast preview' : 'Play podcast preview'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1 space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={audioDurationSec}
                    step={0.05}
                    value={currentTimeSec}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    className="w-full accent-[#FF6B00] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                    <span>{currentTimeSec.toFixed(1)}s</span>
                    <span>{audioDurationSec.toFixed(1)}s</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#1E40AF]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                  03. Audiogram Style &amp; Export
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['16:9', '9:16', '1:1'] as PodcastAspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold cursor-pointer ${
                      aspectRatio === ratio
                        ? 'border-[#1E40AF] bg-indigo-50 text-[#1E3A8A]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {PODCAST_THEME_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`rounded-xl border p-2 text-left cursor-pointer ${
                      themeId === t.id
                        ? 'border-[#FF6B00] bg-orange-50/70 text-[#0F172A]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <div className={`w-full h-3 rounded-md bg-gradient-to-r ${t.bgPreview} mb-1.5`} />
                    <div className="text-[11px] font-bold truncate">{t.label}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCaptions}
                    onChange={(e) => setShowCaptions(e.target.checked)}
                    className="rounded border-slate-300 text-[#1E40AF]"
                  />
                  <span>Live Speaker Captions</span>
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

              {isExporting && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1E3A8A]">
                    <span>{exportStage || 'Exporting audiogram...'}</span>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleExportAudiogramMp4}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>Export Audiogram (MP4)</span>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleDownloadWav}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <AudioWaveform className="w-4 h-4" />
                  <span>Download Audio (.WAV)</span>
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
                  route="/ai-podcast-studio"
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
