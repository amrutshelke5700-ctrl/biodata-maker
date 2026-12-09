import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  Download,
  FileCode2,
  Image as ImageIcon,
  Loader2,
  Palette,
  RefreshCw,
  Sliders,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  AVATAR_FRAME_OPTIONS,
  AVATAR_STARTER_PRESETS,
  AVATAR_STYLE_OPTIONS,
  AvatarAccessory,
  AvatarExpression,
  AvatarEyewear,
  AvatarFacialHair,
  AvatarFrameShape,
  AvatarHairStyle,
  AvatarLanguage,
  AvatarOutfitStyle,
  AvatarRenderMode,
  AvatarSelfiePhoto,
  AvatarStyleId,
  AvatarVariant,
  DEFAULT_AVATAR_VARIANTS,
  generateAvatarPackApi,
  processSelfiePhotoFile,
} from '../../services/avatarService';
import {
  buildAvatarSvgString,
  exportAvatarPngBlob,
  renderAvatarToCanvas,
} from '../../utils/avatarRenderer';
import { fetchGeminiHealthStatus } from '../../utils/fetchWithTimeout';
import { createSamplePortraitFile, useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiAvatarGeneratorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const LANG_OPTIONS: { id: AvatarLanguage; label: string }[] = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'en', label: 'English' },
];

const HAIR_OPTIONS: { id: AvatarHairStyle; label: string }[] = [
  { id: 'side-part', label: 'Classic Side Part' },
  { id: 'short-fade', label: 'Clean Short Fade' },
  { id: 'spiky-modern', label: 'Modern Spiky' },
  { id: 'curly-volume', label: 'Curly Volume' },
  { id: 'long-waves', label: 'Long Waves' },
  { id: 'bob-sleek', label: 'Sleek Bob' },
  { id: 'bun-classic', label: 'Classic Bun' },
  { id: 'turban-royal', label: 'Royal Pheta / Turban' },
];

const OUTFIT_OPTIONS: { id: AvatarOutfitStyle; label: string }[] = [
  { id: 'blazer-pro', label: 'Executive Blazer' },
  { id: 'kurta-festive', label: 'Festive Kurta' },
  { id: 'saree-drape', label: 'Traditional Saree' },
  { id: 'hoodie-street', label: 'Creator Hoodie' },
  { id: 'cyber-jacket', label: 'Cyber Neon Jacket' },
  { id: 'tshirt-clean', label: 'Casual Crew Tee' },
];

const EYEWEAR_OPTIONS: { id: AvatarEyewear; label: string }[] = [
  { id: 'none', label: 'No Glasses' },
  { id: 'round-gold', label: 'Round Gold Frames' },
  { id: 'classic-black', label: 'Classic Black Specs' },
  { id: 'aviator', label: 'Dark Aviators' },
  { id: 'neon-visor', label: 'Cyber Neon Visor' },
];

const EXPRESSION_OPTIONS: { id: AvatarExpression; label: string }[] = [
  { id: 'confident-smile', label: 'Confident Smile' },
  { id: 'warm-grin', label: 'Warm Big Grin' },
  { id: 'calm-focus', label: 'Calm Focus' },
  { id: 'bold-wink', label: 'Playful Wink' },
];

const ACCESSORY_OPTIONS: { id: AvatarAccessory; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'headphones', label: 'Studio Headphones' },
  { id: 'bindi-tilak', label: 'Festive Tilak / Bindi' },
  { id: 'earrings-gold', label: 'Gold Earrings' },
  { id: 'collar-pin', label: 'Executive Lapel Pin' },
];

const FACIAL_HAIR_OPTIONS: { id: AvatarFacialHair; label: string }[] = [
  { id: 'none', label: 'Clean Shaven' },
  { id: 'light-stubble', label: 'Light Stubble' },
  { id: 'trimmed-beard', label: 'Trimmed Beard' },
  { id: 'mustache-classic', label: 'Classic Mustache' },
];

const VariantThumbCanvas: React.FC<{
  variant: AvatarVariant;
  renderMode: AvatarRenderMode;
  selfieImg: HTMLImageElement | null;
}> = ({ variant, renderMode, selfieImg }) => {
  const thumbRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = thumbRef.current;
    if (!canvas) return;
    let active = true;
    void renderAvatarToCanvas(
      canvas,
      {
        variant,
        frameShape: 'squircle',
        renderMode,
        selfieImg,
        nameplateText: '',
        showFrameRing: true,
        ringThickness: 55,
      },
      'preview'
    ).catch(() => {
      if (!active) return;
    });
    return () => {
      active = false;
    };
  }, [variant, renderMode, selfieImg]);

  return (
    <canvas
      ref={thumbRef}
      width={240}
      height={240}
      className="w-full aspect-square rounded-xl bg-slate-900 object-cover"
    />
  );
};

export const AiAvatarGeneratorTool: React.FC<AiAvatarGeneratorToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-avatar-generator')!,
    []
  );

  const [prompt, setPrompt] = useState('');
  const [selfie, setSelfie] = useState<AvatarSelfiePhoto | null>(null);
  const [selfieImg, setSelfieImg] = useState<HTMLImageElement | null>(null);
  const [stylePreset, setStylePreset] = useState<AvatarStyleId>('3d-studio');
  const [language, setLanguage] = useState<AvatarLanguage>(() =>
    uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en'
  );
  const [genderPresentation, setGenderPresentation] = useState<
    'auto' | 'male' | 'female' | 'neutral'
  >('auto');

  const [variants, setVariants] = useState<AvatarVariant[]>(DEFAULT_AVATAR_VARIANTS);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [subjectSummary, setSubjectSummary] = useState('');
  const [renderMode, setRenderMode] = useState<AvatarRenderMode>('illustrated');
  const [frameShape, setFrameShape] = useState<AvatarFrameShape>('squircle');
  const [nameplateText, setNameplateText] = useState('');
  const [showFrameRing, setShowFrameRing] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void fetchGeminiHealthStatus().then(setGeminiConfigured);
  }, []);
  const [lastDownloadBytes, setLastDownloadBytes] = useState<number | null>(null);
  const [lastDownloadDetail, setLastDownloadDetail] = useState('');

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const selfieUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    selfieUrlRef.current = selfie?.objectUrl || null;
  }, [selfie]);

  useEffect(() => {
    return () => {
      if (selfieUrlRef.current && selfieUrlRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(selfieUrlRef.current);
      }
      abortRef.current?.abort();
    };
  }, []);

  const activeVariant = variants[selectedIdx] || variants[0] || DEFAULT_AVATAR_VARIANTS[0];

  useEffect(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas || !activeVariant) return;
    let cancelled = false;
    void renderAvatarToCanvas(
      canvas,
      {
        variant: activeVariant,
        frameShape,
        renderMode: selfie && renderMode === 'selfie-fx' ? 'selfie-fx' : 'illustrated',
        selfieImg,
        nameplateText,
        showFrameRing,
        ringThickness: 65,
      },
      'preview'
    ).catch(() => {
      if (!cancelled) {
        setErrorMessage('Preview render failed. Please retry.');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeVariant, frameShape, renderMode, selfie, selfieImg, nameplateText, showFrameRing]);

  const handleSelfieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    try {
      const processed = await processSelfiePhotoFile(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Failed to decode selfie image.'));
        el.src = processed.objectUrl;
      });
      if (selfie?.objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selfie.objectUrl);
      }
      setSelfie(processed);
      setSelfieImg(img);
      setRenderMode('selfie-fx');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load selfie image.');
    }
  };

  const handleRemoveSelfie = () => {
    if (selfie?.objectUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selfie.objectUrl);
    }
    setSelfie(null);
    setSelfieImg(null);
    setRenderMode('illustrated');
  };

  const handleApplyStarter = (presetId: string) => {
    const found = AVATAR_STARTER_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setPrompt(found.prompt);
    setLanguage(found.language);
    setStylePreset(found.styleId);
    setGenderPresentation(found.genderPresentation);
    setNameplateText(found.nameplate);
    setErrorMessage(null);
  };

  useToolSampleLoader('/ai-avatar-generator', async () => {
    const lang: AvatarLanguage = uiLang === 'mr' ? 'mr' : uiLang === 'hi' ? 'hi' : 'en';
    const found =
      AVATAR_STARTER_PRESETS.find((p) => p.language === lang) || AVATAR_STARTER_PRESETS[0];
    handleApplyStarter(found.id);
    if (!selfie) {
      try {
        const sampleFile = await createSamplePortraitFile('sample-selfie.jpg');
        const processed = await processSelfiePhotoFile(sampleFile);
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Failed to decode sample portrait.'));
          el.src = processed.objectUrl;
        });
        setSelfie(processed);
        setSelfieImg(img);
        setRenderMode('selfie-fx');
      } catch {
        // Preset text and avatar style still applied
      }
    }
  });

  const updateActiveVariant = useCallback(
    (patch: Partial<AvatarVariant>) => {
      setVariants((prev) =>
        prev.map((item, idx) => (idx === selectedIdx ? { ...item, ...patch } : item))
      );
    },
    [selectedIdx]
  );

  const handleGenerateAvatars = async () => {
    if (!selfie && prompt.trim().length < 4) {
      setErrorMessage(
        'Please describe your avatar (at least 4 characters) or upload a selfie photo first.'
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const result = await generateAvatarPackApi(
        {
          prompt: prompt.trim(),
          selfieBase64: selfie?.visionBase64,
          selfieMimeType: selfie?.visionMimeType,
          stylePreset,
          language,
          genderPresentation,
        },
        controller.signal
      );
      setVariants(result.variants);
      setSelectedIdx(0);
      setSubjectSummary(result.subjectSummary);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate AI avatars.');
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  };

  const handleDownloadPng = async () => {
    if (!activeVariant) return;
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const blob = await exportAvatarPngBlob({
        variant: activeVariant,
        frameShape,
        renderMode: selfie && renderMode === 'selfie-fx' ? 'selfie-fx' : 'illustrated',
        selfieImg,
        nameplateText,
        showFrameRing,
        ringThickness: 65,
      });
      const slug = activeVariant.variantTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar';
      triggerBlobDownload(blob, `sadhanbox-avatar-${slug}.png`);
      setLastDownloadBytes(blob.size);
      setLastDownloadDetail(`${activeVariant.variantTitle} · HD PNG (${frameShape})`);
      onToolDownload();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'PNG download failed.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!activeVariant) return;
    const svg = buildAvatarSvgString(activeVariant, {
      frameShape,
      nameplateText,
      showFrameRing,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const slug = activeVariant.variantTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar';
    triggerBlobDownload(blob, `sadhanbox-avatar-${slug}.svg`);
    setLastDownloadBytes(blob.size);
    setLastDownloadDetail(`${activeVariant.variantTitle} · Scalable Vector SVG`);
    onToolDownload();
  };

  const handleDownloadAllFourPng = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      let totalBytes = 0;
      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        const blob = await exportAvatarPngBlob({
          variant: v,
          frameShape,
          renderMode: selfie && renderMode === 'selfie-fx' ? 'selfie-fx' : 'illustrated',
          selfieImg,
          nameplateText,
          showFrameRing,
          ringThickness: 65,
        });
        totalBytes += blob.size;
        triggerBlobDownload(blob, `sadhanbox-avatar-${i + 1}-${v.styleId}.png`);
      }
      setLastDownloadBytes(totalBytes);
      setLastDownloadDetail(`${variants.length} Stylized Avatar PNGs`);
      onToolDownload();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Batch PNG export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ToolShell
      uiLang={uiLang}
      route="/ai-avatar-generator"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      {geminiConfigured === false && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Gemini API Key Required for AI Avatar Generation:</strong> Custom vector
            avatar styling, Selfie FX portrait filters, and HD PNG/SVG export still work 100%
            client-side. Configure{' '}
            <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> on
            the server for AI prompt-based avatar generation.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Workspace Controls */}
        <div className="lg:col-span-6 space-y-4">
          {/* Card 1: Selfie or Prompt Input */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-violet-600 shrink-0" aria-hidden="true" />
                <span>1. Describe Avatar or Upload Selfie</span>
              </h2>
              <span className="text-xs font-medium text-slate-500">Text + Optional Selfie</span>
            </div>

            {/* Selfie uploader */}
            <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50/40 p-3 flex flex-wrap items-center justify-between gap-3">
              {selfie ? (
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selfie.objectUrl}
                    alt="Uploaded selfie preview"
                    className="w-12 h-12 rounded-full object-cover border-2 border-violet-500 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{selfie.name}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      Selfie ready for portrait stylization &amp; vector match
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Camera className="w-4 h-4 text-violet-600 shrink-0" aria-hidden="true" />
                  <span>Optional: Upload a clear front selfie to stylize your face</span>
                </div>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-violet-50 border border-violet-300 text-xs font-bold text-violet-800 cursor-pointer whitespace-nowrap transition-colors">
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{selfie ? 'Change Selfie' : 'Upload Selfie'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSelfieUpload}
                    className="sr-only"
                  />
                </label>
                {selfie && (
                  <button
                    type="button"
                    onClick={handleRemoveSelfie}
                    aria-label="Remove selfie"
                    className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Prompt textarea */}
            <div className="space-y-1.5">
              <label htmlFor="avatar-prompt-input" className="block text-xs font-bold text-slate-700">
                Avatar Prompt (Marathi, Hindi, or English)
              </label>
              <textarea
                id="avatar-prompt-input"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Confident Marathi entrepreneur in traditional kurta with gold round glasses, warm saffron studio glow..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
              />
            </div>

            {/* Starter quick prompts */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">Quick Starter Prompts:</div>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_STARTER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyStarter(preset.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-violet-50 hover:text-violet-800 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Style picker */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700">Art Style Direction</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AVATAR_STYLE_OPTIONS.map((opt) => {
                  const selected = stylePreset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStylePreset(opt.id)}
                      className={`text-left rounded-xl border p-2 transition-all cursor-pointer ${
                        selected
                          ? 'border-violet-600 bg-violet-50/80 ring-1 ring-violet-500'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: opt.swatch }}
                        />
                        <span className="text-xs font-extrabold text-slate-900 truncate">
                          {opt.label}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">{opt.hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language + Presentation row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="avatar-lang-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Title &amp; Persona Language
                </label>
                <select
                  id="avatar-lang-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as AvatarLanguage)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  {LANG_OPTIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="avatar-presentation-select"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Character Styling
                </label>
                <select
                  id="avatar-presentation-select"
                  value={genderPresentation}
                  onChange={(e) =>
                    setGenderPresentation(
                      e.target.value as 'auto' | 'male' | 'female' | 'neutral'
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="auto">Auto-Detect from Prompt / Selfie</option>
                  <option value="male">Masculine Styling</option>
                  <option value="female">Feminine Styling</option>
                  <option value="neutral">Gender-Neutral Styling</option>
                </select>
              </div>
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

            <button
              type="button"
              onClick={handleGenerateAvatars}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-60 text-white font-extrabold text-sm py-3 px-4 shadow-sm cursor-pointer transition-all whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Designing 4 Stylized AI Avatars...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Generate 4 AI Avatars</span>
                </>
              )}
            </button>
          </section>

          {/* Card 2: 4 Generated Variations Picker */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Palette className="w-4 h-4 text-fuchsia-600 shrink-0" aria-hidden="true" />
                <span>2. Pick Your Favorite Avatar (4 Styles)</span>
              </h2>
              {subjectSummary && (
                <span className="text-[11px] font-medium text-slate-500 truncate max-w-[230px]">
                  {subjectSummary}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {variants.map((variant, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`group rounded-xl border p-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/30'
                        : 'border-slate-200 bg-white hover:border-violet-300'
                    }`}
                  >
                    <div className="relative">
                      <VariantThumbCanvas
                        variant={variant}
                        renderMode={
                          selfie && renderMode === 'selfie-fx' ? 'selfie-fx' : 'illustrated'
                        }
                        selfieImg={selfieImg}
                      />
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow-xs">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-xs font-extrabold text-slate-900 truncate">
                      {variant.variantTitle}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{variant.tagline}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Card 3: Fine-Tune Traits Live */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>3. Customize Active Avatar Traits</span>
              </h2>
              <button
                type="button"
                onClick={() => setVariants(DEFAULT_AVATAR_VARIANTS)}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Art Filter Style
                </label>
                <select
                  value={activeVariant.styleId}
                  onChange={(e) =>
                    updateActiveVariant({ styleId: e.target.value as AvatarStyleId })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {AVATAR_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Hairstyle / Turban
                </label>
                <select
                  value={activeVariant.hairStyle}
                  onChange={(e) =>
                    updateActiveVariant({ hairStyle: e.target.value as AvatarHairStyle })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {HAIR_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Outfit</label>
                <select
                  value={activeVariant.outfitStyle}
                  onChange={(e) =>
                    updateActiveVariant({ outfitStyle: e.target.value as AvatarOutfitStyle })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {OUTFIT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Eyewear</label>
                <select
                  value={activeVariant.eyewear}
                  onChange={(e) =>
                    updateActiveVariant({ eyewear: e.target.value as AvatarEyewear })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {EYEWEAR_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Expression
                </label>
                <select
                  value={activeVariant.expression}
                  onChange={(e) =>
                    updateActiveVariant({ expression: e.target.value as AvatarExpression })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {EXPRESSION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Facial Hair
                </label>
                <select
                  value={activeVariant.facialHair}
                  onChange={(e) =>
                    updateActiveVariant({ facialHair: e.target.value as AvatarFacialHair })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {FACIAL_HAIR_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Accessory
                </label>
                <select
                  value={activeVariant.accessory}
                  onChange={(e) =>
                    updateActiveVariant({ accessory: e.target.value as AvatarAccessory })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
                >
                  {ACCESSORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <label className="flex-1 text-[11px] font-bold text-slate-600">
                  Bg Start
                  <input
                    type="color"
                    value={activeVariant.bgStartHex}
                    onChange={(e) => updateActiveVariant({ bgStartHex: e.target.value })}
                    className="mt-1 block w-full h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                  />
                </label>
                <label className="flex-1 text-[11px] font-bold text-slate-600">
                  Bg End
                  <input
                    type="color"
                    value={activeVariant.bgEndHex}
                    onChange={(e) => updateActiveVariant({ bgEndHex: e.target.value })}
                    className="mt-1 block w-full h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                  />
                </label>
                <label className="flex-1 text-[11px] font-bold text-slate-600">
                  Accent
                  <input
                    type="color"
                    value={activeVariant.accentColorHex}
                    onChange={(e) => updateActiveVariant({ accentColorHex: e.target.value })}
                    className="mt-1 block w-full h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Studio Preview & Export Stage */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {activeVariant.variantTitle}
                </h2>
                <p className="text-xs text-slate-500 truncate">{activeVariant.tagline}</p>
              </div>

              {selfie && (
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                  <button
                    type="button"
                    onClick={() => setRenderMode('selfie-fx')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      renderMode === 'selfie-fx'
                        ? 'bg-white text-violet-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Stylized Selfie
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenderMode('illustrated')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      renderMode === 'illustrated'
                        ? 'bg-white text-violet-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Vector Avatar
                  </button>
                </div>
              )}
            </div>

            {/* Canvas Stage */}
            <div className="rounded-2xl bg-slate-950 p-4 flex items-center justify-center overflow-hidden">
              <canvas
                ref={mainCanvasRef}
                className={`max-w-full rounded-xl shadow-lg ${
                  frameShape === 'wallpaper'
                    ? 'max-h-[420px] w-auto'
                    : frameShape === 'portrait'
                      ? 'max-h-[400px] w-auto'
                      : 'w-full max-w-[360px] aspect-square'
                }`}
              />
            </div>

            {/* Frame Shape Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-bold text-slate-700">Frame Crop &amp; Aspect Ratio</span>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_FRAME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFrameShape(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap transition-colors ${
                      frameShape === opt.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Nameplate & Ring Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-8">
                <label
                  htmlFor="avatar-nameplate-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  Optional Handle / Nameplate Badge
                </label>
                <input
                  id="avatar-nameplate-input"
                  type="text"
                  maxLength={28}
                  value={nameplateText}
                  onChange={(e) => setNameplateText(e.target.value)}
                  placeholder="e.g. @sadhanbox or Founder"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 w-full cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showFrameRing}
                    onChange={(e) => setShowFrameRing(e.target.checked)}
                    className="rounded text-violet-600 focus:ring-violet-500"
                  />
                  <span>Accent Ring</span>
                </label>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#4F46E5] hover:from-[#1E3A8A] hover:to-[#4338CA] text-white font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer shadow-xs whitespace-nowrap"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Download HD PNG</span>
              </button>

              {renderMode === 'illustrated' || !selfie ? (
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-violet-50 border border-violet-300 text-violet-800 font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
                >
                  <FileCode2 className="w-4 h-4" aria-hidden="true" />
                  <span>Download Vector SVG</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadAllFourPng}
                  disabled={isExporting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-violet-50 border border-violet-300 text-violet-800 font-extrabold text-xs sm:text-sm py-3 px-4 cursor-pointer whitespace-nowrap"
                >
                  <ImageIcon className="w-4 h-4" aria-hidden="true" />
                  <span>Download All 4 PNGs</span>
                </button>
              )}
            </div>

            {(renderMode === 'illustrated' || !selfie) && (
              <button
                type="button"
                onClick={handleDownloadAllFourPng}
                disabled={isExporting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2.5 px-4 cursor-pointer whitespace-nowrap"
              >
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download All 4 Avatar Variants (PNG Pack)</span>
              </button>
            )}

            {lastDownloadBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-avatar-generator"
                toolTitle={toolMeta.title[uiLang]}
                fileSizeBytes={lastDownloadBytes}
                detailText={lastDownloadDetail}
              />
            )}
          </section>
        </div>
      </div>
    </ToolShell>
  );
};
