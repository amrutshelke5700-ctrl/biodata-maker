import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Sliders,
  Sparkles,
  Upload,
  UserCheck,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  HEADSHOT_STYLES,
  HeadshotAspectRatio,
  HeadshotGeneratedShot,
  HeadshotStyleId,
  fetchHeadshotStatusApi,
  generateHeadshotsApi,
  pollHeadshotResultApi,
} from '../../services/headshotService';
import {
  createSampleSelfieDataUrl,
  exportHeadshotBlob,
  isolateSelfieForegroundUrl,
  readFileAsResizedDataUrl,
  renderStudioHeadshotPack,
} from '../../utils/headshotRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiHeadshotGeneratorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiHeadshotGeneratorTool: React.FC<AiHeadshotGeneratorToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-headshot-generator'),
    []
  );

  const [falConfigured, setFalConfigured] = useState<boolean | null>(null);
  const [selfieDataUrl, setSelfieDataUrl] = useState<string>('');
  const [selfieLabel, setSelfieLabel] = useState<string>('Sample Portrait');
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);
  const [enableCutout, setEnableCutout] = useState(true);

  const [styleId, setStyleId] = useState<HeadshotStyleId>('corporate-suit');
  const [aspectRatio, setAspectRatio] = useState<HeadshotAspectRatio>('1:1');
  const [customPrompt, setCustomPrompt] = useState('');
  const [zoomAdjust, setZoomAdjust] = useState(1.0);
  const [verticalAdjust, setVerticalAdjust] = useState(0);

  const [shots, setShots] = useState<HeadshotGeneratedShot[]>([]);
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [showOriginalCompare, setShowOriginalCompare] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastDownloadBytes, setLastDownloadBytes] = useState<number | null>(null);
  const [lastDownloadDetail, setLastDownloadDetail] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedCutoutUrl = useRef<string | null>(null);
  const pollCancelRef = useRef(false);

  useEffect(() => {
    trackedCutoutUrl.current = cutoutUrl;
  }, [cutoutUrl]);

  const rebuildLocalStudioPack = useCallback(
    async (
      sourceSelfie: string,
      activeCutout: string | null,
      targetStyle: HeadshotStyleId,
      targetRatio: HeadshotAspectRatio,
      z: number,
      v: number
    ) => {
      if (!sourceSelfie) return;
      const pack = await renderStudioHeadshotPack({
        selfieDataUrl: sourceSelfie,
        cutoutObjectUrl: activeCutout,
        styleId: targetStyle,
        aspectRatio: targetRatio,
        zoomAdjust: z,
        verticalAdjust: v,
      });
      setShots(pack);
      setSelectedShotIdx(0);
    },
    []
  );

  useEffect(() => {
    let active = true;
    fetchHeadshotStatusApi()
      .then((res) => {
        if (active) setFalConfigured(res.falConfigured);
      })
      .catch(() => {
        if (active) setFalConfigured(null);
      });

    const sample = createSampleSelfieDataUrl();
    if (sample) {
      setSelfieDataUrl(sample);
      setSelfieLabel('Sample Indoor Selfie');
      void rebuildLocalStudioPack(sample, null, 'corporate-suit', '1:1', 1.0, 0);
    }

    return () => {
      active = false;
      pollCancelRef.current = true;
      if (trackedCutoutUrl.current) URL.revokeObjectURL(trackedCutoutUrl.current);
    };
  }, [rebuildLocalStudioPack]);

  const handleUploadSelfie = async (file: File) => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setErrorMessage('Please upload a JPG, PNG, or WebP selfie image.');
      return;
    }
    try {
      const resizedDataUrl = await readFileAsResizedDataUrl(file, 1100);
      if (trackedCutoutUrl.current) {
        URL.revokeObjectURL(trackedCutoutUrl.current);
        setCutoutUrl(null);
      }
      setSelfieDataUrl(resizedDataUrl);
      setSelfieLabel(file.name);
      setShowOriginalCompare(false);
      await rebuildLocalStudioPack(resizedDataUrl, null, styleId, aspectRatio, zoomAdjust, verticalAdjust);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to process uploaded selfie.');
    }
  };

  const handleLoadSample = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (trackedCutoutUrl.current) {
      URL.revokeObjectURL(trackedCutoutUrl.current);
      setCutoutUrl(null);
    }
    const sample = createSampleSelfieDataUrl();
    setSelfieDataUrl(sample);
    setSelfieLabel('Sample Indoor Selfie');
    setShowOriginalCompare(false);
    await rebuildLocalStudioPack(sample, null, styleId, aspectRatio, zoomAdjust, verticalAdjust);
  };

  useToolSampleLoader('/ai-headshot-generator', () => {
    void handleLoadSample();
  });

  const handleGenerateHeadshots = async () => {
    if (!selfieDataUrl) {
      setErrorMessage('Upload a clear selfie photo or load the sample selfie first.');
      return;
    }

    setErrorMessage(null);
    setStatusMessage('Analyzing selfie and preparing studio headshot render...');
    setIsGenerating(true);
    pollCancelRef.current = false;

    try {
      const startRes = await generateHeadshotsApi({
        selfieDataUrl,
        styleId,
        aspectRatio,
        customPrompt: customPrompt.trim() || undefined,
      });

      if (startRes.mode === 'fal-queue') {
        setStatusMessage('fal.ai neural studio is generating 4 photorealistic headshots...');
        let attempts = 0;
        while (!pollCancelRef.current && attempts < 45) {
          attempts += 1;
          await new Promise((r) => setTimeout(r, 1800));
          if (pollCancelRef.current) return;

          const poll = await pollHeadshotResultApi({
            modelId: startRes.modelId,
            requestId: startRes.requestId,
          });

          if (poll.status === 'COMPLETED' && poll.imageUrls && poll.imageUrls.length > 0) {
            const labels = [
              'Studio Shot #1',
              'Studio Shot #2',
              'Studio Shot #3',
              'Studio Shot #4',
            ];
            setShots(
              poll.imageUrls.map((url, idx) => ({
                id: `fal-shot-${idx + 1}`,
                label: labels[idx] || `Studio Shot #${idx + 1}`,
                lightingTag: 'fal.ai Studio Portrait',
                imageUrl: url,
                source: 'fal-ai',
              }))
            );
            setSelectedShotIdx(0);
            setStatusMessage('Generated 4 fal.ai studio headshots ready for HD download.');
            setIsGenerating(false);
            return;
          }

          if (typeof poll.queuePosition === 'number') {
            setStatusMessage(`Cloud render queued (position ${poll.queuePosition})...`);
          }
        }
        throw new Error('Cloud headshot generation timed out. Switching to studio preview...');
      }

      // Clean browser-preview fallback using AI foreground segmentation + studio relighting
      setStatusMessage(
        enableCutout
          ? 'Isolating portrait subject & compositing 4 studio-lit backdrops...'
          : 'Rendering 4 studio-lit headshot variations...'
      );

      let activeCutout = cutoutUrl;
      if (enableCutout && !activeCutout) {
        activeCutout = await isolateSelfieForegroundUrl(selfieDataUrl);
        if (activeCutout) {
          setCutoutUrl(activeCutout);
        }
      }

      await rebuildLocalStudioPack(
        selfieDataUrl,
        enableCutout ? activeCutout : null,
        styleId,
        aspectRatio,
        zoomAdjust,
        verticalAdjust
      );
      setStatusMessage(
        startRes.message ||
          '4 studio headshot variations ready! Select your favorite shot to download HD PNG or JPG.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate headshots.';
      setErrorMessage(msg);
      // Still ensure user sees clean preview pack
      if (shots.length === 0 && selfieDataUrl) {
        await rebuildLocalStudioPack(
          selfieDataUrl,
          enableCutout ? cutoutUrl : null,
          styleId,
          aspectRatio,
          zoomAdjust,
          verticalAdjust
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Live update studio framing when sliders/style/ratio change in browser-preview mode
  useEffect(() => {
    const activeShot = shots[0];
    if (!selfieDataUrl || activeShot?.source === 'fal-ai') return;
    void rebuildLocalStudioPack(
      selfieDataUrl,
      enableCutout ? cutoutUrl : null,
      styleId,
      aspectRatio,
      zoomAdjust,
      verticalAdjust
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [styleId, aspectRatio, zoomAdjust, verticalAdjust, enableCutout]);

  const activeShot = shots[selectedShotIdx] || shots[0] || null;

  const handleDownloadShot = async (format: 'png' | 'jpg') => {
    if (!activeShot) return;
    setErrorMessage(null);
    try {
      const blob = await exportHeadshotBlob(activeShot.imageUrl, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sadhanbox-headshot-${styleId}-${selectedShotIdx + 1}.${format}`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      setLastDownloadBytes(blob.size);
      setLastDownloadDetail(`${activeShot.label} (${format.toUpperCase()})`);
      onToolDownload();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export headshot image.');
    }
  };

  return (
    <ToolShell
      route="/ai-headshot-generator"
      title={toolMeta?.title[uiLang] || 'AI Professional Headshot Generator'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ||
        'Upload a casual selfie and choose Corporate Suit, Tech Startup, or LinkedIn Studio styles to generate 4 studio-lit headshots ($0 vs $29–$49 headshot apps).'
      }
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-6">
        {falConfigured === false && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm text-indigo-900 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 text-indigo-600 mt-0.5" />
            <span>
              Running in <strong>Browser Studio Preview Mode</strong> (add <code>FAL_KEY</code> on
              the server anytime to enable cloud fal.ai photorealistic wardrobe synthesis). Studio
              background removal, relighting, and HD exports work right now at $0.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls Column */}
          <div className="lg:col-span-6 space-y-5">
            {/* Step 1: Upload Selfie */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    1. Upload Your Selfie
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Front-facing photo in good light · {selfieLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sample Photo
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadSelfie(file);
                }}
              />

              <div className="flex items-center gap-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 shrink-0">
                  {selfieDataUrl ? (
                    <img
                      src={selfieDataUrl}
                      alt="Uploaded selfie preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Supports JPG, PNG, or WebP up to 10 MB. Works for LinkedIn, resumes, company
                    About pages, and speaker bios.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Selfie Photo
                  </button>
                </div>
              </div>
            </section>

            {/* Step 2: Select Studio Style */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  2. Choose Studio Style &amp; Framing
                </h2>

                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-semibold">
                  {(
                    [
                      { id: '1:1', label: '1:1 LinkedIn' },
                      { id: '4:5', label: '4:5 Portrait' },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatio(r.id)}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${
                        aspectRatio === r.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HEADSHOT_STYLES.map((st) => {
                  const selected = styleId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStyleId(st.id)}
                      className={`text-left rounded-xl border p-3 transition-colors flex items-start gap-3 ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg shrink-0 border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${st.backdropTop}, ${st.backdropBottom})`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {st.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {st.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 pt-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Optional Outfit / Background Direction (for Cloud GPU)
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="e.g. Navy blazer, subtle warm smile, neutral soft architectural office"
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <label className="block">
                    Crop Zoom ({zoomAdjust.toFixed(2)}x)
                    <input
                      type="range"
                      min={0.85}
                      max={1.45}
                      step={0.02}
                      value={zoomAdjust}
                      onChange={(e) => setZoomAdjust(Number(e.target.value))}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </label>
                  <label className="block">
                    Vertical Position ({Math.round(verticalAdjust * 100)}%)
                    <input
                      type="range"
                      min={-0.18}
                      max={0.18}
                      step={0.01}
                      value={verticalAdjust}
                      onChange={(e) => setVerticalAdjust(Number(e.target.value))}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </label>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableCutout}
                    onChange={(e) => setEnableCutout(e.target.checked)}
                    className="rounded accent-blue-600"
                  />
                  <span>AI Cutout &amp; Studio Backdrop Replacement in Browser Preview</span>
                </label>
              </div>

              <button
                type="button"
                disabled={isGenerating || !selfieDataUrl}
                onClick={handleGenerateHeadshots}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity inline-flex items-center justify-center gap-2 min-h-[46px]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating 4 Studio Headshots...
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    Generate 4 Studio Headshots
                  </>
                )}
              </button>

              {statusMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </section>
          </div>

          {/* Right Preview & Download Pack Column */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
            <section className="bg-slate-950 text-white rounded-2xl border border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold">
                  <Sliders className="w-4 h-4 text-sky-400" />
                  <span>
                    {activeShot ? activeShot.label : 'Studio Preview'}
                  </span>
                </div>

                <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setShowOriginalCompare(false)}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      !showOriginalCompare ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Studio Result
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOriginalCompare(true)}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      showOriginalCompare ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Original Selfie
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <div
                  className={`relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 ${
                    aspectRatio === '4:5' ? 'max-w-[360px] aspect-[4/5]' : 'max-w-[380px] aspect-square'
                  }`}
                >
                  {showOriginalCompare && selfieDataUrl ? (
                    <img
                      src={selfieDataUrl}
                      alt="Original uploaded selfie"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : activeShot ? (
                    <img
                      src={activeShot.imageUrl}
                      alt={activeShot.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                      Upload a selfie to preview your studio headshot
                    </div>
                  )}
                </div>
              </div>

              {/* 4-Shot Studio Pack Thumbnails */}
              {shots.length > 0 && (
                <div className="grid grid-cols-4 gap-2.5">
                  {shots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => {
                        setSelectedShotIdx(idx);
                        setShowOriginalCompare(false);
                      }}
                      className={`group rounded-xl overflow-hidden border-2 transition-all text-left ${
                        selectedShotIdx === idx && !showOriginalCompare
                          ? 'border-sky-400 ring-2 ring-sky-400/30'
                          : 'border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="aspect-square bg-slate-900">
                        <img
                          src={shot.imageUrl}
                          alt={shot.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-1.5 py-1 bg-slate-900 text-[10px] font-semibold text-slate-300 truncate">
                        #{idx + 1} {shot.label}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={!activeShot}
                  onClick={() => void handleDownloadShot('png')}
                  className="py-2.5 px-4 rounded-xl bg-white text-slate-950 text-xs sm:text-sm font-bold hover:bg-slate-100 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <Download className="w-4 h-4" />
                  Download HD PNG
                </button>
                <button
                  type="button"
                  disabled={!activeShot}
                  onClick={() => void handleDownloadShot('jpg')}
                  className="py-2.5 px-4 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-500 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <Download className="w-4 h-4" />
                  Download LinkedIn JPG
                </button>
              </div>
            </section>

            {lastDownloadBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-headshot-generator"
                toolTitle={toolMeta?.title[uiLang] || 'AI Professional Headshot Generator'}
                detailText={lastDownloadDetail || 'Studio Headshot'}
                fileSizeBytes={lastDownloadBytes}
              />
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};

export default AiHeadshotGeneratorTool;
