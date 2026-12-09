import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  RefreshCw,
  Shirt,
  Sliders,
  Sparkles,
  Upload,
  UserCheck,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  SAMPLE_GARMENTS,
  SampleGarmentId,
  TRYON_CATEGORIES,
  TRYON_POSES,
  TryOnCategory,
  TryOnGeneratedShot,
  TryOnPoseId,
  fetchVirtualTryOnStatusApi,
  generateVirtualTryOnApi,
  pollVirtualTryOnResultApi,
} from '../../services/virtualTryOnService';
import {
  createSampleGarmentDataUrl,
  createStudioModelPoseDataUrl,
  exportTryOnBlob,
  isolateGarmentCutoutUrl,
  readTryOnImageAsDataUrl,
  renderStudioTryOnLookbook,
} from '../../utils/virtualTryOnRenderer';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiVirtualTryOnToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

export const AiVirtualTryOnTool: React.FC<AiVirtualTryOnToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-virtual-tryon'),
    []
  );

  const [falConfigured, setFalConfigured] = useState<boolean | null>(null);
  const [garmentDataUrl, setGarmentDataUrl] = useState<string>('');
  const [garmentLabel, setGarmentLabel] = useState<string>('Navy Wool Blazer');
  const [garmentCutoutUrl, setGarmentCutoutUrl] = useState<string | null>(null);
  const [enableGarmentCutout, setEnableGarmentCutout] = useState(true);

  const [customModelDataUrl, setCustomModelDataUrl] = useState<string | null>(null);
  const [customModelLabel, setCustomModelLabel] = useState<string>('');
  const [poseId, setPoseId] = useState<TryOnPoseId>('studio-front');
  const [category, setCategory] = useState<TryOnCategory>('tops');
  const [garmentDescription, setGarmentDescription] = useState('');

  const [scaleAdjust, setScaleAdjust] = useState(1.0);
  const [verticalAdjust, setVerticalAdjust] = useState(0);
  const [horizontalAdjust, setHorizontalAdjust] = useState(0);

  const [shots, setShots] = useState<TryOnGeneratedShot[]>([]);
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [compareMode, setCompareMode] = useState<'result' | 'garment' | 'model'>('result');

  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastDownloadBytes, setLastDownloadBytes] = useState<number | null>(null);
  const [lastDownloadDetail, setLastDownloadDetail] = useState<string>('');

  const garmentInputRef = useRef<HTMLInputElement | null>(null);
  const modelInputRef = useRef<HTMLInputElement | null>(null);
  const trackedCutoutRef = useRef<string | null>(null);
  const pollCancelRef = useRef(false);

  useEffect(() => {
    trackedCutoutRef.current = garmentCutoutUrl;
  }, [garmentCutoutUrl]);

  const rebuildLocalLookbook = useCallback(
    async (
      sourceGarment: string,
      activeCutout: string | null,
      activeCustomModel: string | null,
      targetPose: TryOnPoseId,
      targetCategory: TryOnCategory,
      scaleVal: number,
      vertVal: number,
      horizVal: number
    ) => {
      if (!sourceGarment) return;
      const rendered = await renderStudioTryOnLookbook({
        garmentDataUrl: sourceGarment,
        garmentCutoutUrl: activeCutout,
        customModelDataUrl: activeCustomModel,
        poseId: targetPose,
        category: targetCategory,
        scaleAdjust: scaleVal,
        verticalAdjust: vertVal,
        horizontalAdjust: horizVal,
      });
      setShots(rendered);
      setSelectedShotIdx(0);
    },
    []
  );

  useEffect(() => {
    let active = true;
    fetchVirtualTryOnStatusApi()
      .then((res) => {
        if (active) setFalConfigured(res.falConfigured);
      })
      .catch(() => {
        if (active) setFalConfigured(null);
      });

    const sampleGarment = createSampleGarmentDataUrl('tailored-blazer');
    if (sampleGarment) {
      setGarmentDataUrl(sampleGarment);
      void rebuildLocalLookbook(
        sampleGarment,
        null,
        null,
        'studio-front',
        'tops',
        1.0,
        0,
        0
      );
    }

    return () => {
      active = false;
      pollCancelRef.current = true;
      if (trackedCutoutRef.current) {
        URL.revokeObjectURL(trackedCutoutRef.current);
      }
    };
  }, [rebuildLocalLookbook]);

  const handleLoadSampleGarment = async (sampleId: SampleGarmentId) => {
    const spec = SAMPLE_GARMENTS.find((g) => g.id === sampleId) || SAMPLE_GARMENTS[0];
    setErrorMessage(null);
    setStatusMessage(`Loaded sample garment: ${spec.label}`);
    if (garmentCutoutUrl) {
      URL.revokeObjectURL(garmentCutoutUrl);
      setGarmentCutoutUrl(null);
    }
    const sampleUrl = createSampleGarmentDataUrl(sampleId);
    setGarmentDataUrl(sampleUrl);
    setGarmentLabel(spec.label);
    setCategory(spec.category);
    setGarmentDescription(spec.description);
    setCompareMode('result');
    await rebuildLocalLookbook(
      sampleUrl,
      null,
      customModelDataUrl,
      poseId,
      spec.category,
      scaleAdjust,
      verticalAdjust,
      horizontalAdjust
    );
  };

  useToolSampleLoader('/ai-virtual-tryon', () => {
    void handleLoadSampleGarment(SAMPLE_GARMENTS[0].id);
  });

  const handleGarmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    try {
      const dataUrl = await readTryOnImageAsDataUrl(file, 1200);
      if (garmentCutoutUrl) {
        URL.revokeObjectURL(garmentCutoutUrl);
        setGarmentCutoutUrl(null);
      }
      setGarmentDataUrl(dataUrl);
      setGarmentLabel(file.name.replace(/\.[^.]+$/, ''));
      setCompareMode('result');
      setStatusMessage('Garment uploaded! Click Generate Virtual Try-On to isolate & fit onto model.');
      await rebuildLocalLookbook(
        dataUrl,
        null,
        customModelDataUrl,
        poseId,
        category,
        scaleAdjust,
        verticalAdjust,
        horizontalAdjust
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to read uploaded garment image.');
    }
  };

  const handleCustomModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    try {
      const dataUrl = await readTryOnImageAsDataUrl(file, 1200);
      setCustomModelDataUrl(dataUrl);
      setCustomModelLabel(file.name.replace(/\.[^.]+$/, ''));
      setCompareMode('result');
      setStatusMessage('Custom model photo applied! Generating updated lookbook fit.');
      if (garmentDataUrl) {
        await rebuildLocalLookbook(
          garmentDataUrl,
          garmentCutoutUrl,
          dataUrl,
          poseId,
          category,
          scaleAdjust,
          verticalAdjust,
          horizontalAdjust
        );
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to read model photo.');
    }
  };

  const handleClearCustomModel = async () => {
    setCustomModelDataUrl(null);
    setCustomModelLabel('');
    if (garmentDataUrl) {
      await rebuildLocalLookbook(
        garmentDataUrl,
        garmentCutoutUrl,
        null,
        poseId,
        category,
        scaleAdjust,
        verticalAdjust,
        horizontalAdjust
      );
    }
  };

  const handleSelectPose = async (nextPose: TryOnPoseId) => {
    setPoseId(nextPose);
    if (customModelDataUrl) {
      setCustomModelDataUrl(null);
      setCustomModelLabel('');
    }
    if (garmentDataUrl) {
      await rebuildLocalLookbook(
        garmentDataUrl,
        garmentCutoutUrl,
        null,
        nextPose,
        category,
        scaleAdjust,
        verticalAdjust,
        horizontalAdjust
      );
    }
  };

  const handleSelectCategory = async (nextCat: TryOnCategory) => {
    setCategory(nextCat);
    if (garmentDataUrl) {
      await rebuildLocalLookbook(
        garmentDataUrl,
        garmentCutoutUrl,
        customModelDataUrl,
        poseId,
        nextCat,
        scaleAdjust,
        verticalAdjust,
        horizontalAdjust
      );
    }
  };

  const handleGenerateTryOn = async () => {
    if (!garmentDataUrl) {
      setErrorMessage('Upload a clothing / garment photo or select a sample garment first.');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);
    pollCancelRef.current = false;

    try {
      const activeModelRef =
        customModelDataUrl || createStudioModelPoseDataUrl(poseId);

      setStatusMessage('Submitting garment & model pose to Virtual Try-On studio...');
      const apiRes = await generateVirtualTryOnApi({
        garmentDataUrl,
        modelDataUrl: activeModelRef,
        poseId,
        category,
        garmentDescription: garmentDescription || garmentLabel,
      });

      if (apiRes.mode === 'fal-queue') {
        setStatusMessage('fal.ai Virtual Try-On GPU queued. Draping cloth realistically...');
        for (let attempt = 0; attempt < 36; attempt++) {
          if (pollCancelRef.current) return;
          await new Promise((r) => setTimeout(r, 2500));
          if (pollCancelRef.current) return;

          const pollRes = await pollVirtualTryOnResultApi({
            modelId: apiRes.modelId,
            requestId: apiRes.requestId,
          });
          if (pollRes.status === 'COMPLETED' && pollRes.imageUrls?.length) {
            const falShots: TryOnGeneratedShot[] = pollRes.imageUrls.map((url, idx) => ({
              id: `fal-tryon-${idx + 1}`,
              label: `Cloud Try-On Look ${idx + 1}`,
              tag: 'fal.ai Neural Drape',
              imageUrl: url,
              source: 'fal-ai',
            }));
            setShots(falShots);
            setSelectedShotIdx(0);
            setCompareMode('result');
            setStatusMessage('Cloud neural virtual try-on complete! Ready for HD PNG/JPG download.');
            setIsGenerating(false);
            return;
          }
        }
        setStatusMessage('Cloud GPU queue is taking longer than expected. Rendering instant browser studio fit...');
      }

      // Clean browser studio preview fallback
      let activeCutout = garmentCutoutUrl;
      if (enableGarmentCutout && !activeCutout) {
        setStatusMessage('Isolating garment silhouette cleanly in your browser...');
        activeCutout = await isolateGarmentCutoutUrl(garmentDataUrl);
        if (activeCutout) {
          setGarmentCutoutUrl(activeCutout);
        }
      }

      setStatusMessage('Compositing 3 studio e-commerce lookbook variations...');
      await rebuildLocalLookbook(
        garmentDataUrl,
        activeCutout,
        customModelDataUrl,
        poseId,
        category,
        scaleAdjust,
        verticalAdjust,
        horizontalAdjust
      );
      setCompareMode('result');
      setStatusMessage(
        falConfigured
          ? 'Studio preview updated.'
          : 'Browser Studio Fitting ready! Use Fit Tuning sliders or download HD lookbook shots.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate virtual try-on preview.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const activeShot = shots[selectedShotIdx] || shots[0] || null;
  const activePosePreview = useMemo(
    () => customModelDataUrl || createStudioModelPoseDataUrl(poseId),
    [customModelDataUrl, poseId]
  );

  const handleDownloadShot = async (format: 'png' | 'jpg') => {
    if (!activeShot) return;
    setErrorMessage(null);
    try {
      const blob = await exportTryOnBlob(activeShot.imageUrl, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sadhanbox-virtual-tryon-${poseId}-${selectedShotIdx + 1}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setLastDownloadBytes(blob.size);
      setLastDownloadDetail(
        `${activeShot.label} · ${format.toUpperCase()} (${(blob.size / 1024).toFixed(0)} KB)`
      );
      onToolDownload();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export lookbook shot.');
    }
  };

  const title = toolMeta?.title[uiLang] || 'AI Virtual Model / Cloth Try-On';
  const subtitle =
    toolMeta?.shortDesc[uiLang] ||
    'Upload garment photo & pick a studio model pose -> preview instant cloth fit with fal.ai API & browser lookbook export at $0.';

  return (
    <ToolShell
      route="/ai-virtual-tryon"
      title={title}
      subtitle={subtitle}
      uiLang={uiLang}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-5">
        {/* Engine Status Banner */}
        <div
          className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold ${
            falConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-950'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 shrink-0 text-fuchsia-600" aria-hidden="true" />
            <span className="break-words">
              {falConfigured === true
                ? 'fal.ai Virtual Try-On Cloud API Active — Neural cloth warping + 3-shot browser fallback'
                : 'Browser Studio Fitting Mode Active (FAL_KEY not set — fal.ai Cloud Try-On hooks automatically once configured)'}
            </span>
          </div>
          <span className="rounded-md bg-white/80 border border-current/15 px-2 py-0.5 text-[11px] font-bold">
            $0 Free · vs $49/mo AI Fashion Shoots
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            {/* Step 1: Upload Garment */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Shirt className="w-4 h-4 text-fuchsia-600" aria-hidden="true" />
                  <span>1. Upload Garment Photo</span>
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">JPG / PNG / WebP</span>
              </div>

              <input
                ref={garmentInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleGarmentUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => garmentInputRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-fuchsia-300 bg-fuchsia-50/50 hover:bg-fuchsia-50 px-4 py-3.5 flex items-center justify-center gap-2 text-xs font-bold text-fuchsia-800 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Upload Shirt, Blazer, Kurta or Dress Photo</span>
              </button>

              {/* Sample Garment Presets */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-600">
                  Or Try a Sample Studio Garment:
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SAMPLE_GARMENTS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => void handleLoadSampleGarment(sample.id)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        garmentLabel === sample.label
                          ? 'border-fuchsia-600 bg-fuchsia-50 text-fuchsia-900'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: sample.primaryColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Garment Category */}
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="tryon-category-select"
                  className="block text-[11px] font-bold text-slate-700"
                >
                  Garment Category
                </label>
                <select
                  id="tryon-category-select"
                  value={category}
                  onChange={(e) => void handleSelectCategory(e.target.value as TryOnCategory)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30"
                >
                  {TRYON_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Step 2: Select Model Pose or Custom Person Photo */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>2. Select Model Pose</span>
                </h2>

                <input
                  ref={modelInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCustomModelUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => modelInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload Own Model</span>
                </button>
              </div>

              {customModelDataUrl && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-indigo-900 truncate">
                    Custom Model: {customModelLabel || 'Uploaded Photo'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleClearCustomModel()}
                    className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer shrink-0"
                  >
                    Use Studio Pose
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {TRYON_POSES.map((pose) => {
                  const selected = !customModelDataUrl && poseId === pose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => void handleSelectPose(pose.id)}
                      className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-fuchsia-600 bg-fuchsia-50/80 ring-2 ring-fuchsia-500/20'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900">{pose.label}</div>
                      <div className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                        {pose.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Fit Tuning & Prompt */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  <span>3. Garment Fit &amp; Backdrop Isolation</span>
                </h2>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Auto-isolate cloth from flatlay photo (@imgly AI)</span>
                <input
                  type="checkbox"
                  checked={enableGarmentCutout}
                  onChange={(e) => setEnableGarmentCutout(e.target.checked)}
                  className="h-4 w-4 accent-fuchsia-600 rounded"
                />
              </label>

              <div className="space-y-2 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Garment Scale</span>
                    <span className="tabular-nums">{Math.round(scaleAdjust * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.35}
                    step={0.02}
                    value={scaleAdjust}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setScaleAdjust(next);
                      void rebuildLocalLookbook(
                        garmentDataUrl,
                        garmentCutoutUrl,
                        customModelDataUrl,
                        poseId,
                        category,
                        next,
                        verticalAdjust,
                        horizontalAdjust
                      );
                    }}
                    className="w-full accent-fuchsia-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Vertical Fit Offset</span>
                    <span className="tabular-nums">{Math.round(verticalAdjust * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={-0.14}
                    max={0.14}
                    step={0.01}
                    value={verticalAdjust}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setVerticalAdjust(next);
                      void rebuildLocalLookbook(
                        garmentDataUrl,
                        garmentCutoutUrl,
                        customModelDataUrl,
                        poseId,
                        category,
                        scaleAdjust,
                        next,
                        horizontalAdjust
                      );
                    }}
                    className="w-full accent-fuchsia-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Horizontal Center Offset</span>
                    <span className="tabular-nums">{Math.round(horizontalAdjust * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={-0.12}
                    max={0.12}
                    step={0.01}
                    value={horizontalAdjust}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setHorizontalAdjust(next);
                      void rebuildLocalLookbook(
                        garmentDataUrl,
                        garmentCutoutUrl,
                        customModelDataUrl,
                        poseId,
                        category,
                        scaleAdjust,
                        verticalAdjust,
                        next
                      );
                    }}
                    className="w-full accent-fuchsia-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="tryon-description"
                  className="block text-[11px] font-bold text-slate-700"
                >
                  Garment Notes (Optional for fal.ai cloud drape)
                </label>
                <input
                  id="tryon-description"
                  type="text"
                  maxLength={180}
                  value={garmentDescription}
                  onChange={(e) => setGarmentDescription(e.target.value)}
                  placeholder="e.g. Tailored linen blazer, relaxed drape, studio lookbook"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30"
                />
              </div>

              <button
                type="button"
                onClick={() => void handleGenerateTryOn()}
                disabled={isGenerating || !garmentDataUrl}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#7C3AED] hover:brightness-105 text-white text-xs sm:text-sm font-extrabold py-3 px-4 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Rendering Virtual Try-On...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Generate Virtual Try-On</span>
                  </>
                )}
              </button>
            </section>
          </div>

          {/* Right Preview & Download Column */}
          <div className="lg:col-span-7 space-y-4">
            {errorMessage && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {statusMessage && !errorMessage && (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-indigo-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}

            <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Lookbook Preview Stage
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {activeShot
                      ? `${activeShot.label} · ${activeShot.tag}`
                      : 'Upload or select a garment to preview'}
                  </p>
                </div>

                {/* Before / After / Base Model Switch */}
                <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCompareMode('result')}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                      compareMode === 'result'
                        ? 'bg-white text-fuchsia-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Try-On Result
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode('garment')}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                      compareMode === 'garment'
                        ? 'bg-white text-fuchsia-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Garment Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode('model')}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                      compareMode === 'model'
                        ? 'bg-white text-fuchsia-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Base Model
                  </button>
                </div>
              </div>

              {/* Stage Image */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
                {compareMode === 'garment' && garmentDataUrl ? (
                  <img
                    src={garmentDataUrl}
                    alt="Uploaded garment"
                    className="max-h-[500px] w-auto object-contain"
                  />
                ) : compareMode === 'model' && activePosePreview ? (
                  <img
                    src={activePosePreview}
                    alt="Base fashion model pose"
                    className="max-h-[500px] w-auto object-contain"
                  />
                ) : activeShot ? (
                  <img
                    src={activeShot.imageUrl}
                    alt={activeShot.label}
                    className="max-h-[500px] w-auto object-contain"
                  />
                ) : (
                  <div className="text-xs font-semibold text-slate-500 p-8 text-center">
                    Upload any garment photo on the left to preview virtual try-on.
                  </div>
                )}

                {isGenerating && (
                  <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white p-4 text-center">
                    <RefreshCw className="w-7 h-7 animate-spin" aria-hidden="true" />
                    <span className="text-xs font-bold">{statusMessage || 'Rendering...'}</span>
                  </div>
                )}
              </div>

              {/* Lighting Lookbook Selector */}
              {shots.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {shots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => {
                        setSelectedShotIdx(idx);
                        setCompareMode('result');
                      }}
                      className={`group rounded-xl border p-1.5 text-left transition-all cursor-pointer ${
                        selectedShotIdx === idx && compareMode === 'result'
                          ? 'border-fuchsia-600 bg-fuchsia-50 ring-2 ring-fuchsia-500/20'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div className="aspect-[3/4] rounded-lg overflow-hidden bg-white border border-slate-100 mb-1.5">
                        <img
                          src={shot.imageUrl}
                          alt={shot.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[11px] font-bold text-slate-900 truncate">
                        {shot.label}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{shot.tag}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Export Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleDownloadShot('png')}
                  disabled={!activeShot || isGenerating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-bold py-3 px-4 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Download Lookbook PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadShot('jpg')}
                  disabled={!activeShot || isGenerating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E40AF] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-bold py-3 px-4 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Download E-Commerce JPG</span>
                </button>
              </div>

              {lastDownloadBytes !== null && (
                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/ai-virtual-tryon"
                  toolTitle={title}
                  fileSizeBytes={lastDownloadBytes}
                  detailText={lastDownloadDetail}
                />
              )}
            </section>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
