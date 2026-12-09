import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Languages,
  Link2,
  ListChecks,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  Upload,
  Youtube,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  SAMPLE_VIDEO_TRANSCRIPTS,
  SummaryFocusLang,
  SummaryStyle,
  VideoSummaryMetadata,
  VideoSummaryResponse,
  VideoSummarizerApiError,
  buildSummaryMarkdown,
  extractYouTubeIdClient,
  parseSubtitleFileText,
  summarizeVideoWithApi,
} from '../../services/videoSummarizerService';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiVideoSummarizerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const LANGUAGE_TABS: { id: SummaryFocusLang; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'All 3 Languages', shortLabel: 'All 3' },
  { id: 'mr', label: 'मराठी (Marathi)', shortLabel: 'मराठी' },
  { id: 'hi', label: 'हिंदी (Hindi)', shortLabel: 'हिंदी' },
  { id: 'en', label: 'English', shortLabel: 'English' },
];

const SUMMARY_STYLES: { id: SummaryStyle; label: string; desc: string }[] = [
  { id: 'detailed', label: 'Study Notes', desc: 'Balanced chapters & insights' },
  { id: 'bullets', label: 'Quick Bullets', desc: 'Crisp executive takeaways' },
  { id: 'reels', label: 'Reels Hooks', desc: 'Creator angles & viral hooks' },
];

export const AiVideoSummarizerTool: React.FC<AiVideoSummarizerToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-video-summarizer')!,
    []
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [focusLang, setFocusLang] = useState<SummaryFocusLang>('all');
  const [summaryStyle, setSummaryStyle] = useState<SummaryStyle>('detailed');

  const [viewLang, setViewLang] = useState<'mr' | 'hi' | 'en' | 'all'>(() => {
    if (uiLang === 'mr') return 'mr';
    if (uiLang === 'hi') return 'hi';
    return 'all';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [partialMetadata, setPartialMetadata] = useState<VideoSummaryMetadata | null>(null);
  const [summaryResult, setSummaryResult] = useState<VideoSummaryResponse | null>(null);

  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [downloadedBytes, setDownloadedBytes] = useState<number | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);

  const liveYoutubeId = useMemo(() => extractYouTubeIdClient(youtubeUrl), [youtubeUrl]);

  const transcriptStats = useMemo(() => {
    const trimmed = transcript.trim();
    if (!trimmed) return { words: 0, chars: 0 };
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    return { words, chars: trimmed.length };
  }, [transcript]);

  const handleSubtitleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const raw = await file.text();
      const parsed = parseSubtitleFileText(raw, file.name);
      if (!parsed) {
        setErrorMessage('The uploaded file appears to be empty.');
        return;
      }
      setTranscript(parsed);
    } catch {
      setErrorMessage('Could not read the selected transcript/subtitle file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoadSample = (presetId: string) => {
    const preset = SAMPLE_VIDEO_TRANSCRIPTS.find((p) => p.id === presetId);
    if (!preset) return;
    setErrorMessage(null);
    setPartialMetadata(null);
    setYoutubeUrl(preset.youtubeUrl);
    setTranscript(preset.transcript);
  };

  useToolSampleLoader('/ai-video-summarizer', () => {
    handleLoadSample(SAMPLE_VIDEO_TRANSCRIPTS[0].id);
  });

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setPartialMetadata(null);
    setDownloadedBytes(null);

    if (!youtubeUrl.trim() && !transcript.trim()) {
      setErrorMessage('Enter a YouTube URL or paste a video transcript / .SRT file to summarize.');
      return;
    }

    if (youtubeUrl.trim() && !liveYoutubeId && !transcript.trim()) {
      setErrorMessage(
        'That does not look like a valid YouTube link. Paste a URL like youtube.com/watch?v=... or youtu.be/..., or paste the transcript below.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const res = await summarizeVideoWithApi({
        youtubeUrl: youtubeUrl.trim(),
        transcript: transcript.trim(),
        focusLang,
        summaryStyle,
      });
      setSummaryResult(res);
      if (focusLang !== 'all') {
        setViewLang(focusLang);
      } else if (uiLang === 'mr' || uiLang === 'hi' || uiLang === 'en') {
        setViewLang(uiLang === 'en' ? 'all' : uiLang);
      }
    } catch (err) {
      if (err instanceof VideoSummarizerApiError) {
        setErrorMessage(err.message);
        if (err.metadata) {
          setPartialMetadata(err.metadata);
        }
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate summary right now.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(key);
      window.setTimeout(() => setCopiedSection((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in some embedded contexts
    }
  };

  const handleDownloadNotes = (ext: 'md' | 'txt') => {
    if (!summaryResult) return;
    const content = buildSummaryMarkdown(summaryResult, viewLang);
    const cleanText =
      ext === 'txt' ? content.replace(/^#+\s*/gm, '').replace(/\*\*/g, '') : content;
    const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (summaryResult.videoTitle || 'video-summary')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'video-summary'}-${viewLang}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedBytes(blob.size);
    onToolDownload();
  };

  const activeYoutubeId =
    summaryResult?.metadata?.videoId || partialMetadata?.videoId || liveYoutubeId;

  const activeLangs: Array<'mr' | 'hi' | 'en'> =
    viewLang === 'all' ? ['mr', 'hi', 'en'] : [viewLang];

  return (
    <ToolShell
      route="/ai-video-summarizer"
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
            the server to enable live AI YouTube and transcript summarization. Sample transcripts and{' '}
            <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">.SRT</code> file loading
            still work in your browser.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Control Column */}
        <form onSubmit={(e) => void handleSummarize(e)} className="lg:col-span-5 space-y-4 min-w-0">
          {/* YouTube URL Card */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="yt-url-input"
                className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900"
              >
                <Youtube className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                <span>YouTube Video URL</span>
              </label>
              {youtubeUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setYoutubeUrl('');
                    setPartialMetadata(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="relative">
              <Link2
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="yt-url-input"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                className="w-full min-h-[44px] rounded-xl border border-indigo-200/90 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>

            {/* Live YouTube Thumbnail Preview */}
            {liveYoutubeId && (
              <div className="rounded-xl border border-indigo-200/80 bg-white p-2.5 flex items-center gap-3">
                <img
                  src={`https://i.ytimg.com/vi/${liveYoutubeId}/hqdefault.jpg`}
                  alt="YouTube video thumbnail preview"
                  className="w-24 h-14 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-100"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-bold text-[#15803D] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Valid YouTube Video ID</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-700 truncate font-mono">
                    ID: {liveYoutubeId}
                  </div>
                  <a
                    href={`https://www.youtube.com/watch?v=${liveYoutubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E40AF] hover:underline"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Transcript / Subtitle Input Card */}
          <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="video-transcript-input"
                className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900"
              >
                <FileText className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span>Transcript or Captions (.SRT / .VTT / Text)</span>
              </label>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.srt,.vtt,text/plain"
                  onChange={(e) => void handleSubtitleUpload(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-bold text-[#1E40AF] cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Upload .SRT / .TXT</span>
                </button>
                {transcript && (
                  <button
                    type="button"
                    onClick={() => setTranscript('')}
                    className="inline-flex items-center gap-1 min-h-[36px] px-2 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="video-transcript-input"
              rows={7}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste YouTube transcript, lecture notes, or upload an .srt / .vtt subtitle file. If you entered a YouTube URL above, leaving this blank will auto-fetch captions when available."
              className="w-full rounded-xl border border-indigo-200/90 bg-slate-50/50 px-3 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 focus:bg-white leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 tabular-nums">
              <span>
                {transcriptStats.words} words · {transcriptStats.chars} chars
              </span>
              <span>Optional if YouTube captions exist</span>
            </div>

            {/* 1-Click Sample Transcripts */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                <span>Try a Sample Video Transcript:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_VIDEO_TRANSCRIPTS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSample(sample.id)}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-[11px] font-bold text-slate-700 hover:text-[#1E40AF] cursor-pointer transition-colors"
                  >
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Language & Style Options */}
          <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Languages className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span>Output Language Focus</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGE_TABS.map((langOpt) => {
                  const active = focusLang === langOpt.id;
                  return (
                    <button
                      key={langOpt.id}
                      type="button"
                      onClick={() => setFocusLang(langOpt.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] border-transparent text-white shadow-xs'
                          : 'bg-indigo-50/40 border-indigo-200/80 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {langOpt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <BookOpen className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span>Summary Style</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SUMMARY_STYLES.map((styleOpt) => {
                  const active = summaryStyle === styleOpt.id;
                  return (
                    <button
                      key={styleOpt.id}
                      type="button"
                      onClick={() => setSummaryStyle(styleOpt.id)}
                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-center cursor-pointer transition-all ${
                        active
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200'
                      }`}
                    >
                      <div className="text-xs font-extrabold leading-tight">{styleOpt.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] hover:brightness-105 disabled:opacity-60 text-white text-sm font-extrabold shadow-md cursor-pointer transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Analyzing Video &amp; Translating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Generate AI Summary &amp; Chapters</span>
                </>
              )}
            </button>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-2"
              >
                <div className="flex items-start gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>

                {partialMetadata && (
                  <div className="rounded-lg border border-rose-200/80 bg-white p-2.5 flex items-center gap-2.5 text-slate-800">
                    <img
                      src={partialMetadata.thumbnailUrl}
                      alt={partialMetadata.title || 'YouTube thumbnail'}
                      className="w-16 h-10 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold truncate">
                        {partialMetadata.title || `Video ${partialMetadata.videoId}`}
                      </div>
                      {partialMetadata.authorName && (
                        <div className="text-[11px] text-slate-500 truncate">
                          {partialMetadata.authorName}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Right Output Workspace */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!summaryResult && !isLoading && (
            <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/40 via-white to-slate-50/50 p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4F46E5]">
                  <Film className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Tool 2 · Gemini Multilingual Video Analyst</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Turn Any Long Video or Transcript into Clear Notes in Seconds
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Paste a YouTube link, upload an <code>.srt</code> / <code>.vtt</code> subtitle
                  file, or load a sample transcript on the left. Gemini AI extracts structured
                  chapters, key takeaways, action steps, and Reels hooks in{' '}
                  <strong>मराठी (Marathi)</strong>, <strong>हिंदी (Hindi)</strong>, and{' '}
                  <strong>English</strong> simultaneously.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-indigo-100 bg-white p-3.5 space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Languages className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Instant मराठी / हिंदी / English Switch</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Read natural Devanagari summaries for students, professionals, and Indian
                    creators with one-click switching.
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-100 bg-white p-3.5 space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Clickable Timestamp Chapters</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Jump straight to exact YouTube moments from generated <code>MM:SS</code>{' '}
                    chapter markers.
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-100 bg-white p-3.5 space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <ListChecks className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Key Takeaways &amp; Action Plan</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Get bulleted insights, study revision points, and creator hook ideas ready to
                    export.
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-100 bg-white p-3.5 space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Markdown &amp; TXT Export</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Copy formatted notes for WhatsApp/Notion or download clean <code>.md</code> /{' '}
                    <code>.txt</code> files.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="rounded-2xl border border-indigo-200 bg-white p-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-[#4F46E5] animate-spin" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-extrabold text-slate-900">
                  Generating Multilingual AI Video Summary...
                </h2>
                <p className="text-xs text-slate-600 max-w-md">
                  Extracting transcript context and building structured chapters, takeaways, and
                  Marathi / Hindi / English notes with Gemini.
                </p>
              </div>
            </div>
          )}

          {summaryResult && !isLoading && (
            <div className="space-y-4">
              {/* Top Result Meta & Language View Switcher */}
              <div className="rounded-2xl border border-indigo-200/90 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3.5">
                  {summaryResult.metadata?.thumbnailUrl && (
                    <img
                      src={summaryResult.metadata.thumbnailUrl}
                      alt={summaryResult.videoTitle}
                      className="w-full sm:w-32 h-36 sm:h-20 object-cover rounded-xl border border-slate-200 shrink-0 bg-slate-100"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500 tabular-nums">
                      <span className="text-[#15803D]">
                        {summaryResult.sourceUsed === 'youtube-captions'
                          ? 'YouTube Captions'
                          : summaryResult.sourceUsed === 'youtube-metadata'
                            ? 'YouTube Metadata'
                            : 'Transcript Input'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Source: {summaryResult.detectedLanguage}</span>
                      <span aria-hidden="true">·</span>
                      <span>{summaryResult.estimatedReadTimeMin} min read</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug break-words">
                      {summaryResult.videoTitle}
                    </h2>
                    {summaryResult.metadata?.authorName && (
                      <div className="text-xs font-semibold text-slate-600">
                        Channel: {summaryResult.metadata.authorName}
                      </div>
                    )}
                  </div>
                </div>

                {/* Language Filter + Export Controls */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Summary display language"
                    className="inline-flex flex-wrap p-1 rounded-xl bg-indigo-50/80 border border-indigo-200/75 gap-1"
                  >
                    {LANGUAGE_TABS.map((tab) => {
                      const active = viewLang === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setViewLang(tab.id)}
                          className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                            active
                              ? 'bg-[#1E40AF] text-white shadow-2xs'
                              : 'text-slate-700 hover:text-[#1E40AF]'
                          }`}
                        >
                          {tab.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          'all',
                          buildSummaryMarkdown(summaryResult, viewLang)
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-xs font-bold text-[#1E40AF] cursor-pointer"
                    >
                      {copiedSection === 'all' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedSection === 'all' ? 'Copied' : 'Copy Notes'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadNotes('md')}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download .MD</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadNotes('txt')}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>.TXT</span>
                    </button>
                  </div>
                </div>

                {downloadedBytes !== null && (
                  <PostDownloadSuccessBar
                    uiLang={uiLang}
                    route="/ai-video-summarizer"
                    toolTitle={toolMeta.title[uiLang]}
                    fileSizeBytes={downloadedBytes}
                  />
                )}
              </div>

              {/* Executive Summary */}
              <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Executive Summary</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        'summary',
                        activeLangs.map((l) => summaryResult.summary[l]).join('\n\n')
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E40AF] hover:underline cursor-pointer"
                  >
                    {copiedSection === 'summary' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedSection === 'summary' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {activeLangs.map((langCode) => (
                    <div
                      key={langCode}
                      className="rounded-xl bg-indigo-50/45 border border-indigo-100 p-3.5 space-y-1"
                    >
                      <div className="text-[11px] font-extrabold text-[#4F46E5]">
                        {langCode === 'mr'
                          ? 'मराठी सारांश'
                          : langCode === 'hi'
                            ? 'हिंदी सारांश'
                            : 'English Summary'}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {summaryResult.summary[langCode]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Takeaways */}
              <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>Key Takeaways ({summaryResult.keyTakeaways.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        'takeaways',
                        summaryResult.keyTakeaways
                          .map((t, i) => `${i + 1}. ${activeLangs.map((l) => t[l]).join(' / ')}`)
                          .join('\n')
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E40AF] hover:underline cursor-pointer"
                  >
                    {copiedSection === 'takeaways' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedSection === 'takeaways' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <ul className="space-y-2.5">
                  {summaryResult.keyTakeaways.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 flex items-start gap-3"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#1E40AF] text-white text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="space-y-1 min-w-0 flex-1">
                        {activeLangs.map((langCode) => (
                          <p
                            key={langCode}
                            className={`text-xs sm:text-sm leading-relaxed ${
                              langCode === activeLangs[0]
                                ? 'font-semibold text-slate-900'
                                : 'text-slate-600'
                            }`}
                          >
                            {activeLangs.length > 1 && (
                              <span className="font-extrabold text-[#4F46E5] mr-1.5 uppercase text-[10px]">
                                {langCode}:
                              </span>
                            )}
                            {item[langCode]}
                          </p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Timestamped Chapters */}
              {summaryResult.chapters.length > 0 && (
                <div className="rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    <span>Timestamped Chapters ({summaryResult.chapters.length})</span>
                  </h3>

                  <div className="space-y-2.5">
                    {summaryResult.chapters.map((ch, idx) => {
                      const ytTimestampHref = activeYoutubeId
                        ? `https://www.youtube.com/watch?v=${activeYoutubeId}&t=${ch.seconds}s`
                        : null;

                      return (
                        <div
                          key={`${ch.timestamp}-${idx}`}
                          className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-3.5 flex flex-col sm:flex-row sm:items-start gap-3"
                        >
                          {ytTimestampHref ? (
                            <a
                              href={ytTimestampHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open YouTube at this timestamp"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E40AF] hover:bg-[#1D4ED8] text-white text-xs font-extrabold font-mono tabular-nums shrink-0 self-start transition-colors"
                            >
                              <Play className="w-3 h-3 fill-white" aria-hidden="true" />
                              <span>{ch.timestamp}</span>
                            </a>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-extrabold font-mono tabular-nums shrink-0 self-start">
                              {ch.timestamp}
                            </span>
                          )}

                          <div className="space-y-1.5 min-w-0 flex-1">
                            {activeLangs.map((langCode) => {
                              const title =
                                langCode === 'mr'
                                  ? ch.titleMr
                                  : langCode === 'hi'
                                    ? ch.titleHi
                                    : ch.titleEn;
                              const body =
                                langCode === 'mr'
                                  ? ch.summaryMr
                                  : langCode === 'hi'
                                    ? ch.summaryHi
                                    : ch.summaryEn;
                              return (
                                <div key={langCode} className="space-y-0.5">
                                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                                    {activeLangs.length > 1 && (
                                      <span className="text-[#4F46E5] mr-1.5 uppercase text-[10px]">
                                        [{langCode}]
                                      </span>
                                    )}
                                    {title}
                                  </div>
                                  <p className="text-xs text-slate-600 leading-relaxed">{body}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Items + Reels Hooks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {summaryResult.actionItems.length > 0 && (
                  <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2.5">
                    <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span>Action Plan</span>
                    </h3>
                    <ul className="space-y-2">
                      {summaryResult.actionItems.map((item, idx) => (
                        <li
                          key={idx}
                          className="rounded-xl bg-white border border-emerald-200/70 p-2.5 text-xs text-slate-800 space-y-1"
                        >
                          {activeLangs.map((langCode) => (
                            <p key={langCode} className="leading-relaxed">
                              {activeLangs.length > 1 && (
                                <strong className="text-emerald-700 uppercase text-[10px] mr-1">
                                  {langCode}:
                                </strong>
                              )}
                              {item[langCode]}
                            </p>
                          ))}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {summaryResult.reelsHooks.length > 0 && (
                  <div className="rounded-2xl border border-purple-200/80 bg-purple-50/40 p-4 space-y-2.5">
                    <h3 className="text-sm font-extrabold text-purple-950 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" aria-hidden="true" />
                      <span>Reels &amp; Shorts Hooks</span>
                    </h3>
                    <ul className="space-y-2">
                      {summaryResult.reelsHooks.map((item, idx) => (
                        <li
                          key={idx}
                          className="rounded-xl bg-white border border-purple-200/70 p-2.5 text-xs text-slate-800 space-y-1"
                        >
                          {activeLangs.map((langCode) => (
                            <p key={langCode} className="leading-relaxed">
                              {activeLangs.length > 1 && (
                                <strong className="text-purple-700 uppercase text-[10px] mr-1">
                                  {langCode}:
                                </strong>
                              )}
                              {item[langCode]}
                            </p>
                          ))}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};
