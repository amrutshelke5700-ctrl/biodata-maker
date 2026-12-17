import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Crown,
  Download,
  Eye,
  FileText,
  Heart,
  ImageDown,
  Languages,
  Loader2,
  Printer,
  QrCode,
} from 'lucide-react';
import {
  AppLanguage,
  BiodataMode,
  DEFAULT_RESUME_CUSTOMIZATION,
  EMPTY_JOB_DATA,
  EMPTY_MARRIAGE_DATA,
  JobBiodata,
  MarriageBiodata,
  ResumeCustomization,
  TEMPLATES,
  TemplateId,
} from '../../types/biodata';
import { formatDownloadCount } from '../../utils/downloadCounter';
import { pushDataLayerEvent, trackFileDownloadEvent, trackToolDownload } from '../../utils/gtm';
import {
  LANGUAGE_LIST,
  VALID_LANGUAGES,
  ensureLanguageFontLoaded,
  getLanguageMeta,
} from '../../utils/languageFonts';
import { IS_FREE_PROMO_ACTIVE } from '../../utils/proState';
import {
  getReligionConfig,
  isKnownReligionDefaultTitle,
  translateReligionSect,
} from '../../utils/religionConfig';
import { AppRoute, TOOL_CATALOG } from '../../utils/routes';
import { SAMPLE_DATA_BY_LANGUAGE, getSampleBundle } from '../../utils/sampleData';
import { UiLang, getSiteStrings, getInitialUiLang } from '../../utils/siteI18n';
import {
  HEIGHT_OPTIONS,
  MAHARASHTRA_BIRTHPLACES,
  RASHI_OPTIONS,
  formatBirthTimeValue,
  parseBirthTime,
  translateSmartFieldValue,
} from '../../utils/smartFieldOptions';
import { getLocalizedTemplateCopy } from '../../utils/templateTranslations';
import { getCopy } from '../../utils/translations';
import { A4PreviewSheet } from '../A4PreviewSheet';
import { BiodataForm } from '../BiodataForm';
import { TemplateSelector } from '../TemplateSelector';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { SampleResultPreview } from './SampleResultPreview';
import { ToolSeoSection } from './ToolSeoSection';
import { WhatsAppShareButton } from './WhatsAppShareBar';

const PromoCodeModal = lazy(() =>
  import('../PromoCodeModal').then((m) => ({ default: m.PromoCodeModal }))
);

const STORAGE_KEY_MARRIAGE = 'marathi_biodata_marriage_v4';
const STORAGE_KEY_JOB = 'marathi_biodata_job_v2';
const STORAGE_KEY_LANG = 'marathi_biodata_lang_v1';
const STORAGE_KEY_RESUME_CUSTOMIZATION = 'sadhanbox_resume_customization_v1';

const PREVIEW_DEBOUNCE_MS = 300;

function getInitialDocumentLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_LANG) as AppLanguage | null;
    if (saved && VALID_LANGUAGES.includes(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return getInitialUiLang();
}

function loadSavedState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function isSameMarriageContent(a: MarriageBiodata, b: MarriageBiodata): boolean {
  const { photoDataUrl: _p1, photoShape: _s1, showAge: _a1, ...restA } = a;
  const { photoDataUrl: _p2, photoShape: _s2, showAge: _a2, ...restB } = b;
  return JSON.stringify(restA) === JSON.stringify(restB);
}

function isSameJobContent(a: JobBiodata, b: JobBiodata): boolean {
  const normalize = (data: JobBiodata) => ({
    fullName: data.fullName,
    designation: data.designation,
    mobile: data.mobile,
    email: data.email,
    address: data.address,
    careerObjective: data.careerObjective,
    educationList: data.educationList.map(({ id: _id, ...rest }) => rest),
    experienceList: data.experienceList.map(({ id: _id, ...rest }) => rest),
    skills: data.skills,
    languages: data.languages,
  });
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

export interface PendingPhotoTransfer {
  dataUrl: string;
  target: 'biodata' | 'resume';
  nonce: number;
}

interface BiodataResumeWorkspaceProps {
  activeRoute: '/biodata-maker' | '/resume-maker';
  uiLang: UiLang;
  proActive: boolean;
  singleCredits: number;
  downloadCount: number;
  pendingPhotoTransfer: PendingPhotoTransfer | null;
  onConsumePhotoTransfer: () => void;
  onConsumeSingleCredit: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenProModal: () => void;
  onOpenFeedbackModal: (toolId: string) => void;
  onToolDownload: () => void;
}

export const BiodataResumeWorkspace: React.FC<BiodataResumeWorkspaceProps> = ({
  activeRoute,
  uiLang,
  proActive,
  singleCredits,
  downloadCount,
  pendingPhotoTransfer,
  onConsumePhotoTransfer,
  onConsumeSingleCredit,
  onNavigate,
  onOpenProModal,
  onOpenFeedbackModal,
  onToolDownload,
}) => {
  const [language, setLanguage] = useState<AppLanguage>(getInitialDocumentLanguage);
  const [mode, setMode] = useState<BiodataMode>(() =>
    activeRoute === '/resume-maker' ? 'job' : 'marriage'
  );
  const [templateId, setTemplateId] = useState<TemplateId>(() =>
    activeRoute === '/resume-maker' ? 'modern-blue' : 'lotus-rose'
  );
  const [marriageData, setMarriageData] = useState<MarriageBiodata>(() => {
    const lang = getInitialDocumentLanguage();
    return loadSavedState(STORAGE_KEY_MARRIAGE, getSampleBundle(lang).marriage);
  });
  const [jobData, setJobData] = useState<JobBiodata>(() => {
    const lang = getInitialDocumentLanguage();
    return loadSavedState(STORAGE_KEY_JOB, getSampleBundle(lang).job);
  });

  // Debounced copies (300ms) for Live A4 Preview, TemplateSelector & localStorage persistence
  const [debouncedMarriageData, setDebouncedMarriageData] =
    useState<MarriageBiodata>(marriageData);
  const [debouncedJobData, setDebouncedJobData] = useState<JobBiodata>(jobData);

  const [resumeCustomization, setResumeCustomization] = useState<ResumeCustomization>(() =>
    loadSavedState(STORAGE_KEY_RESUME_CUSTOMIZATION, DEFAULT_RESUME_CUSTOMIZATION)
  );
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const previewWrapperRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState<number>(0.68);

  const sampleCaptureRef = useRef<HTMLDivElement | null>(null);
  const hdCaptureRef = useRef<HTMLDivElement | null>(null);

  const [isExportingSample, setIsExportingSample] = useState(false);
  const [isExportingHd, setIsExportingHd] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [lastBiodataDownloadBytes, setLastBiodataDownloadBytes] = useState<number | null>(null);
  const [resumeWatermarkEnabled, setResumeWatermarkEnabled] = useState(false);
  const [midnightPrintFriendly, setMidnightPrintFriendly] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [exportError, setExportError] = useState('');

  const s = getSiteStrings(uiLang);
  const copy = getCopy(language);
  const langMeta = getLanguageMeta(language);

  // Debounce marriageData updates by 300ms before updating Live A4 Preview & localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedMarriageData(marriageData);
      try {
        localStorage.setItem(STORAGE_KEY_MARRIAGE, JSON.stringify(marriageData));
      } catch {
        // Ignore quota errors
      }
    }, PREVIEW_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [marriageData]);

  // Debounce jobData updates by 300ms before updating Live A4 Preview & localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedJobData(jobData);
      try {
        localStorage.setItem(STORAGE_KEY_JOB, JSON.stringify(jobData));
      } catch {
        // Ignore quota errors
      }
    }, PREVIEW_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [jobData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_RESUME_CUSTOMIZATION,
        JSON.stringify(resumeCustomization)
      );
    } catch {
      // Ignore storage errors
    }
  }, [resumeCustomization]);

  // Clear export error cleanly whenever template or mode changes
  useEffect(() => {
    setExportError('');
  }, [templateId, mode]);

  // Sync mode & template whenever route changes between /biodata-maker and /resume-maker
  useEffect(() => {
    if (activeRoute === '/resume-maker') {
      setMode('job');
      setTemplateId((prev) => {
        const tpl = TEMPLATES.find((t) => t.id === prev);
        return tpl?.category === 'traditional' ? 'modern-blue' : prev;
      });
    } else {
      setMode('marriage');
      setTemplateId((prev) =>
        prev === 'modern-blue' || prev === 'charcoal-exec' || prev === 'teal-modern'
          ? 'lotus-rose'
          : prev
      );
    }
  }, [activeRoute]);

  // Sync document language dir & font while mounted
  useEffect(() => {
    const meta = getLanguageMeta(language);
    document.documentElement.lang = language;
    document.documentElement.dir = meta.dir;
    void ensureLanguageFontLoaded(language);
    return () => {
      document.documentElement.lang = uiLang;
      document.documentElement.dir = 'ltr';
    };
  }, [language, uiLang]);

  // Consume photo transferred from Background Remover / Image Compressor
  useEffect(() => {
    if (!pendingPhotoTransfer) return;
    if (pendingPhotoTransfer.target === 'biodata') {
      setMarriageData((prev) => {
        const next = { ...prev, photoDataUrl: pendingPhotoTransfer.dataUrl };
        setDebouncedMarriageData(next);
        return next;
      });
    } else {
      setJobData((prev) => {
        const next = { ...prev, photoDataUrl: pendingPhotoTransfer.dataUrl };
        setDebouncedJobData(next);
        return next;
      });
    }
    onConsumePhotoTransfer();
  }, [pendingPhotoTransfer, onConsumePhotoTransfer]);

  const handleLanguageSwitch = useCallback(
    (nextLang: AppLanguage) => {
      if (nextLang === language) return;
      setLanguage(nextLang);

      const targetBundle = getSampleBundle(nextLang);
      const allBundles = Object.values(SAMPLE_DATA_BY_LANGUAGE);

      const isMarriageSample = allBundles.some((bundle) =>
        isSameMarriageContent(marriageData, bundle.marriage)
      );
      const isMarriageEmpty =
        isSameMarriageContent(marriageData, EMPTY_MARRIAGE_DATA) ||
        isSameMarriageContent(marriageData, {
          ...EMPTY_MARRIAGE_DATA,
          religion: marriageData.religion,
          headerTitle: marriageData.headerTitle,
        });

      if (isMarriageSample) {
        setMarriageData((prev) => ({
          ...targetBundle.marriage,
          showAge: prev.showAge ?? true,
          photoDataUrl: prev.photoDataUrl,
          photoShape: prev.photoShape,
        }));
      } else if (isMarriageEmpty && isKnownReligionDefaultTitle(marriageData.headerTitle)) {
        const cfg = getReligionConfig(marriageData.religion);
        setMarriageData((prev) => ({
          ...EMPTY_MARRIAGE_DATA,
          religion: prev.religion,
          headerTitle: cfg.defaultTitle[nextLang],
          showAge: prev.showAge ?? true,
          photoDataUrl: prev.photoDataUrl,
          photoShape: prev.photoShape,
        }));
      } else {
        setMarriageData((prev) => {
          const parsed = parseBirthTime(prev.birthTime, nextLang);
          const convertedTime =
            parsed.hour && parsed.minute
              ? formatBirthTimeValue(parsed.hour, parsed.minute, parsed.period, nextLang)
              : prev.birthTime;
          const cfg = getReligionConfig(prev.religion);
          const nextHeaderTitle = isKnownReligionDefaultTitle(prev.headerTitle)
            ? cfg.defaultTitle[nextLang]
            : prev.headerTitle;
          return {
            ...prev,
            headerTitle: nextHeaderTitle,
            height: translateSmartFieldValue(HEIGHT_OPTIONS, prev.height, nextLang),
            rashi: translateSmartFieldValue(RASHI_OPTIONS, prev.rashi, nextLang),
            sect: translateReligionSect(prev.religion, prev.sect, nextLang),
            birthPlace: translateSmartFieldValue(MAHARASHTRA_BIRTHPLACES, prev.birthPlace, nextLang),
            birthTime: convertedTime,
          };
        });
      }

      const isJobSample = allBundles.some((bundle) => isSameJobContent(jobData, bundle.job));
      if (isJobSample) {
        setJobData((prev) => ({
          ...targetBundle.job,
          photoDataUrl: prev.photoDataUrl,
          photoShape: prev.photoShape,
          portfolioUrl: prev.portfolioUrl || '',
        }));
      }
    },
    [language, marriageData, jobData]
  );

  // Sync document language when site UI language is explicitly switched in the navbar
  const prevUiLangRef = useRef<UiLang>(uiLang);
  useEffect(() => {
    if (prevUiLangRef.current !== uiLang) {
      prevUiLangRef.current = uiLang;
      handleLanguageSwitch(uiLang);
    }
  }, [uiLang, handleLanguageSwitch]);

  useEffect(() => {
    const el = previewWrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0) {
        setPreviewScale(Math.min(1, availableWidth / 794));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [mobilePane, activeRoute]);

  const handleModeSwitch = (nextMode: BiodataMode) => {
    setMode(nextMode);
    const nextRoute: AppRoute = nextMode === 'job' ? '/resume-maker' : '/biodata-maker';
    onNavigate(nextRoute);
  };

  const handleLoadSample = useCallback(() => {
    const bundle = getSampleBundle(language);
    if (mode === 'marriage') {
      setMarriageData((prev) => {
        const next = {
          ...bundle.marriage,
          photoDataUrl: prev.photoDataUrl,
          photoShape: prev.photoShape,
        };
        setDebouncedMarriageData(next);
        return next;
      });
    } else {
      setJobData((prev) => {
        const next = {
          ...bundle.job,
          photoDataUrl: prev.photoDataUrl,
          photoShape: prev.photoShape,
        };
        setDebouncedJobData(next);
        return next;
      });
    }
  }, [language, mode]);

  const handleClearAll = useCallback(() => {
    if (mode === 'marriage') {
      const cfg = getReligionConfig(marriageData.religion);
      const next: MarriageBiodata = {
        ...EMPTY_MARRIAGE_DATA,
        religion: cfg.id,
        headerTitle: cfg.defaultTitle[language],
      };
      setMarriageData(next);
      setDebouncedMarriageData(next);
    } else {
      setJobData(EMPTY_JOB_DATA);
      setDebouncedJobData(EMPTY_JOB_DATA);
    }
  }, [language, marriageData.religion, mode]);

  const getPdfFilename = (isSample: boolean) => {
    const rawName =
      mode === 'marriage' ? marriageData.fullName.trim() : jobData.fullName.trim();
    const fallbackPrefix = mode === 'marriage' ? copy.pdfMarriagePrefix : copy.pdfJobPrefix;
    const safePrefix = rawName
      ? rawName.replace(/\s+/g, '-').slice(0, 32)
      : fallbackPrefix;
    const suffix = isSample ? copy.pdfSampleSuffix : copy.pdfHdSuffix;
    return `${safePrefix}-${suffix}.pdf`;
  };

  const flushPreviewBeforeCapture = async () => {
    setDebouncedMarriageData(marriageData);
    setDebouncedJobData(jobData);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
  };

  const handleDownloadSample = async () => {
    if (!sampleCaptureRef.current) return;
    const filename = getPdfFilename(true);
    const documentType = mode === 'marriage' ? 'biodata' : 'resume';
    setExportError('');
    setIsExportingSample(true);
    try {
      await flushPreviewBeforeCapture();
      const { exportA4Pdf } = await import('../../utils/pdfExport');
      const pdfBytes = await exportA4Pdf({
        element: sampleCaptureRef.current,
        filename,
        language,
      });
      trackFileDownloadEvent({
        documentType,
        fileName: filename,
        downloadVariant: 'free_sample',
        templateId,
        language,
      });
      trackToolDownload(mode === 'marriage' ? 'biodata_maker' : 'resume_maker', 'pdf', false);
      onToolDownload();
      setLastBiodataDownloadBytes(pdfBytes);
    } catch {
      setExportError(copy.exportErrorMsg);
    } finally {
      setIsExportingSample(false);
    }
  };

  const handleDownloadHd = async (method: 'promo_code' | 'upi_payment' = 'upi_payment') => {
    if (!hdCaptureRef.current) return;
    const filename = getPdfFilename(false);
    const documentType = mode === 'marriage' ? 'biodata' : 'resume';
    setExportError('');
    setIsExportingHd(true);
    try {
      await flushPreviewBeforeCapture();
      pushDataLayerEvent('biodata_pdf_download', {
        download_method: method,
        biodata_mode: mode,
        document_type: documentType,
        template_id: templateId,
        language,
      });
      const { exportA4Pdf } = await import('../../utils/pdfExport');
      const pdfBytes = await exportA4Pdf({
        element: hdCaptureRef.current,
        filename,
        language,
      });
      trackFileDownloadEvent({
        documentType,
        fileName: filename,
        downloadVariant: 'hd_pdf',
        downloadMethod: method,
        templateId,
        language,
      });
      trackToolDownload(mode === 'marriage' ? 'biodata_maker' : 'resume_maker', 'pdf', true);
      onToolDownload();
      setLastBiodataDownloadBytes(pdfBytes);
    } catch {
      setExportError(copy.exportErrorMsg);
      throw new Error('HD PDF export failed');
    } finally {
      setIsExportingHd(false);
    }
  };

  const getPngFilename = () => {
    const rawName =
      mode === 'marriage' ? marriageData.fullName.trim() : jobData.fullName.trim();
    const fallbackPrefix = mode === 'marriage' ? copy.pdfMarriagePrefix : copy.pdfJobPrefix;
    const safePrefix = rawName
      ? rawName.replace(/\s+/g, '-').slice(0, 32)
      : fallbackPrefix;
    return `${safePrefix}-A4.png`;
  };

  const handleDownloadPng = async () => {
    if (!hdCaptureRef.current) return;
    const filename = getPngFilename();
    const documentType = mode === 'marriage' ? 'biodata' : 'resume';
    setExportError('');
    setIsExportingPng(true);
    try {
      await flushPreviewBeforeCapture();
      const { exportA4Png } = await import('../../utils/pdfExport');
      const pngBytes = await exportA4Png({
        element: hdCaptureRef.current,
        filename,
        language,
      });
      trackFileDownloadEvent({
        documentType,
        fileName: filename,
        downloadVariant: 'a4_png',
        templateId,
        language,
      });
      trackToolDownload(mode === 'marriage' ? 'biodata_maker' : 'resume_maker', 'png', true);
      onToolDownload();
      setLastBiodataDownloadBytes(pngBytes);
    } catch {
      setExportError(copy.exportErrorMsg);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleOpenHdModal = () => {
    setExportError('');
    if (proActive) {
      void handleDownloadHd('upi_payment');
      return;
    }
    if (singleCredits > 0) {
      onConsumeSingleCredit();
      void handleDownloadHd('upi_payment');
      return;
    }
    setIsPromoModalOpen(true);
  };

  const activeTemplate = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const activeTemplateName = getLocalizedTemplateCopy(activeTemplate.id, language).name;
  const modeLabel = mode === 'marriage' ? copy.marriageTab : copy.jobTab;
  const isExportingNow = isExportingHd || isExportingSample || isExportingPng;
  const captureMarriageData = isExportingNow ? marriageData : debouncedMarriageData;
  const captureJobData = isExportingNow ? jobData : debouncedJobData;

  return (
    <div
      dir={langMeta.dir}
      className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6 box-border"
    >
      {/* Back to Home + Document Language Selector */}
      <div lang={uiLang} dir="ltr" className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] dark:text-cyan-300 bg-white dark:bg-[#151B2E] hover:bg-indigo-50 dark:hover:bg-[#1E293B] border border-indigo-200/80 dark:border-white/10 hover:border-indigo-300 dark:hover:border-violet-500/50 rounded-full transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{s.backToHome}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <WhatsAppShareButton
            uiLang={uiLang}
            route={activeRoute === '/resume-maker' ? '/resume-maker' : '/biodata-maker'}
            toolTitle={modeLabel}
          />
          <span className="hidden sm:inline text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.languageLabel}
          </span>
          <div className="relative inline-flex items-center shrink-0">
            <Languages
              className="w-4 h-4 text-indigo-600 dark:text-cyan-300 pointer-events-none absolute left-3"
              aria-hidden="true"
            />
            <select
              id="app-language-select"
              aria-label={copy.langAriaLabel}
              value={language}
              onChange={(e) => handleLanguageSwitch(e.target.value as AppLanguage)}
              className="appearance-none bg-white dark:bg-[#151B2E] hover:bg-indigo-50 dark:hover:bg-[#1E293B] border border-indigo-200/80 dark:border-white/10 hover:border-indigo-300 text-slate-900 dark:text-white text-xs sm:text-sm font-bold rounded-full py-2 pl-9 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-colors whitespace-nowrap"
            >
              {LANGUAGE_LIST.map((langItem) => (
                <option key={langItem.code} value={langItem.code}>
                  {langItem.nativeName}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-300 pointer-events-none absolute right-3"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Top Mode Switcher Bar */}
      <section
        id="mode-switcher"
        className="w-full max-w-full box-border bg-gradient-to-r from-[#090D16] via-[#171C3A] to-[#261B4D] border border-white/10 text-white rounded-3xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-md"
      >
        <div className="min-w-0">
          <h1
            className={`text-xl sm:text-2xl font-extrabold text-white text-balance break-words ${
              language === 'en' ? 'tracking-tight' : ''
            }`}
          >
            {TOOL_CATALOG.find((item) => item.route === activeRoute)?.h1Title?.[uiLang] ||
              copy.heroTitle}
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100/90 mt-1 break-words">{copy.heroSubtitle}</p>
          <div
            data-preserve-light="true"
            className="mt-3 inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-[#FDE68A] max-w-full"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
            <span className="tabular-nums font-extrabold text-white">
              {formatDownloadCount(downloadCount, language)}
            </span>
            <span className="break-words">{copy.downloadsCountLabel}</span>
          </div>
        </div>

        <div className="self-start lg:self-auto w-full lg:w-auto min-w-0">
          <div
            role="tablist"
            aria-label={copy.navMode}
            data-preserve-light="true"
            className="inline-flex flex-wrap sm:flex-nowrap p-1.5 bg-white/10 border border-white/20 rounded-2xl w-full sm:w-auto gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'marriage'}
              onClick={() => handleModeSwitch('marriage')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer ${
                mode === 'marriage'
                  ? 'bg-white text-[#1E40AF] shadow-xs'
                  : 'text-indigo-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.marriageTab}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'job'}
              onClick={() => handleModeSwitch('job')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer ${
                mode === 'job'
                  ? 'bg-white text-[#1E40AF] shadow-xs'
                  : 'text-indigo-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4 text-indigo-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.jobTab}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={false}
              disabled={isExportingHd}
              onClick={() => {
                setMobilePane('preview');
                void handleDownloadHd('promo_code');
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isExportingHd ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                {uiLang === 'mr' || uiLang === 'hi' ? 'डाउनलोड' : 'Download'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 118 Templates Selector (loads first 12 initially; receives debounced data) */}
      <TemplateSelector
        selectedTemplate={templateId}
        mode={mode}
        language={language}
        uiLang={uiLang}
        isPro={proActive}
        onSelectTemplate={setTemplateId}
        onOpenProModal={onOpenProModal}
        resumeCustomization={resumeCustomization}
        onChangeResumeCustomization={setResumeCustomization}
        marriageData={debouncedMarriageData}
        jobData={debouncedJobData}
        midnightPrintFriendly={midnightPrintFriendly}
        onToggleMidnightPrintFriendly={() => setMidnightPrintFriendly((prev) => !prev)}
      />

      {/* Mobile / Tablet Pane Toggle */}
      <div className="lg:hidden flex items-center p-1 bg-indigo-100 dark:bg-[#151B2E] border border-indigo-200/75 dark:border-white/10 rounded-2xl gap-1">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
            mobilePane === 'editor'
              ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
              : 'text-slate-700 dark:text-slate-300 hover:text-[#1E40AF] dark:hover:text-cyan-300'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.mobileFormTab}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
            mobilePane === 'preview'
              ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
              : 'text-slate-700 dark:text-slate-300 hover:text-[#1E40AF] dark:hover:text-cyan-300'
          }`}
        >
          <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.mobilePreviewTab}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMobilePane('preview');
            window.requestAnimationFrame(() => {
              document.getElementById('preview-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {uiLang === 'mr' || uiLang === 'hi' ? 'डाउनलोड' : 'Download'}
          </span>
        </button>
      </div>

      {/* Main 2-Column Workspace */}
      <div
        id="biodata-workspace"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full max-w-full"
      >
        {/* Left Column: Form Editor */}
        <div className={`min-w-0 lg:col-span-5 ${mobilePane === 'editor' ? 'block' : 'hidden lg:block'}`}>
          <BiodataForm
            mode={mode}
            language={language}
            marriageData={marriageData}
            jobData={jobData}
            onChangeMarriage={setMarriageData}
            onChangeJob={setJobData}
            onLoadSample={handleLoadSample}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Right Column: Debounced Live A4 Preview & Download Actions */}
        <div
          id="preview-panel"
          className={`min-w-0 lg:col-span-7 lg:sticky lg:top-20 space-y-4 ${
            mobilePane === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Download Action Bar */}
          <div className="w-full max-w-full box-border bg-white dark:bg-[#151B2E] rounded-2xl border-2 border-red-200 dark:border-red-500/40 shadow-sm p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white break-words">
                  {copy.previewHeading} ({activeTemplateName})
                </h2>
                {!IS_FREE_PROMO_ACTIVE && (
                  <p className="text-xs text-slate-500 mt-0.5 break-words">
                    {copy.previewWatermarkHint}
                  </p>
                )}
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                {copy.a4SizeLabel}
              </span>
            </div>

            {IS_FREE_PROMO_ACTIVE ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  data-tool-download="true"
                  onClick={() => void handleDownloadHd('promo_code')}
                  disabled={isExportingHd || isExportingPng}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isExportingHd ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>{copy.exportingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 shrink-0" />
                      <span>{copy.headerDownloadCta}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleDownloadPng()}
                  disabled={isExportingPng || isExportingHd}
                  className="sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {isExportingPng ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>{copy.exportingBtn}</span>
                    </>
                  ) : (
                    <>
                      <ImageDown className="w-4 h-4 shrink-0" />
                      <span>
                        {uiLang === 'mr'
                          ? 'A4 PNG सेव्ह करा'
                          : uiLang === 'hi'
                          ? 'A4 PNG सेव करें'
                          : 'Save A4 PNG'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-tool-download="true"
                    onClick={handleDownloadSample}
                    disabled={isExportingSample}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingSample ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>{copy.exportingBtn}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 shrink-0" />
                        <span>{copy.freeSampleBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    data-tool-download="true"
                    onClick={handleOpenHdModal}
                    disabled={isExportingHd}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingHd ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : proActive || singleCredits > 0 ? (
                      <Crown className="w-4 h-4 shrink-0" />
                    ) : (
                      <QrCode className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {proActive || singleCredits > 0 ? copy.headerDownloadCta : copy.hdPdfBtn}
                    </span>
                  </button>
                </div>

                {(proActive || singleCredits > 0) && (
                  <button
                    type="button"
                    onClick={() => void handleDownloadPng()}
                    disabled={isExportingPng || isExportingHd}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingPng ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>{copy.exportingBtn}</span>
                      </>
                    ) : (
                      <>
                        <ImageDown className="w-4 h-4 shrink-0" />
                        <span>
                          {uiLang === 'mr'
                            ? 'A4 PNG इमेज डाउनलोड करा'
                            : uiLang === 'hi'
                            ? 'A4 PNG इमेज डाउनलोड करें'
                            : 'Save A4 PNG'}
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Inkjet Print Notice & Print-Friendly Toggle for Midnight Luxury */}
            {templateId === 'editorial-midnight-luxury' && (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-700/60 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertTriangle
                    className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                    <span className="font-bold">
                      {language === 'mr'
                        ? 'प्रिंटिंग सूचना: '
                        : language === 'hi'
                        ? 'प्रिंटिंग सूचना: '
                        : 'Inkjet Print Warning: '}
                    </span>
                    <span>
                      {language === 'mr'
                        ? 'गडद नेव्ही पार्श्वभूमीमुळे इंकजेट प्रिंटरमध्ये जास्त शाई लागू शकते. पेपर प्रिंटिंगसाठी प्रिंट-फ्रेंडली आयव्हरी मोड वापरा.'
                        : language === 'hi'
                        ? 'गहरा नेवी बैकग्राउंड इंकजेट प्रिंटर पर अधिक स्याही खर्च कर सकता है। पेपर प्रिंट के लिए प्रिंट-फ्रेंडली आइवरी मोड ऑन करें।'
                        : 'Full-bleed dark navy uses heavy ink on home inkjet printers. Toggle Print-Friendly Ivory mode before printing on paper.'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={midnightPrintFriendly}
                  onClick={() => setMidnightPrintFriendly((prev) => !prev)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
                    midnightPrintFriendly
                      ? 'bg-amber-900 text-amber-50 border-amber-900 hover:bg-amber-800'
                      : 'bg-white text-amber-900 border-amber-400 hover:bg-amber-100'
                  }`}
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {midnightPrintFriendly
                      ? language === 'mr'
                        ? 'प्रिंट-फ्रेंडली चालू (डार्क पहा)'
                        : language === 'hi'
                        ? 'प्रिंट-फ्रेंडली ऑन (डार्क देखें)'
                        : 'Print-Friendly On (Switch Dark)'
                      : language === 'mr'
                      ? 'प्रिंट-फ्रेंडली मोड चालू करा'
                      : language === 'hi'
                      ? 'प्रिंट-फ्रेंडली मोड ऑन करें'
                      : 'Print-Friendly Ivory Mode'}
                  </span>
                </button>
              </div>
            )}

            {!IS_FREE_PROMO_ACTIVE && mode === 'job' && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">
                      {copy.resumeWatermarkToggleLabel}
                    </span>
                    {!proActive && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 border border-[#F59E0B]/40 px-1.5 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                        <Crown className="w-2.5 h-2.5 text-[#D97706]" />
                        {s.tplProBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {proActive ? copy.resumeWatermarkProHint : copy.resumeWatermarkFreeHint}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  dir="ltr"
                  aria-label={copy.resumeWatermarkToggleLabel}
                  aria-checked={proActive ? resumeWatermarkEnabled : true}
                  aria-disabled={!proActive}
                  disabled={!proActive}
                  onClick={() => {
                    if (!proActive) return;
                    setResumeWatermarkEnabled((prev) => !prev);
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900/20 ${
                    !proActive
                      ? 'bg-slate-300 opacity-60 cursor-not-allowed'
                      : resumeWatermarkEnabled
                      ? 'bg-[#15803D] cursor-pointer'
                      : 'bg-slate-300 cursor-pointer'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      !proActive || resumeWatermarkEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            )}

            {exportError && <p className="text-xs font-medium text-rose-600">{exportError}</p>}

            {lastBiodataDownloadBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route={activeRoute === '/resume-maker' ? '/resume-maker' : '/biodata-maker'}
                toolTitle={modeLabel}
                fileSizeBytes={lastBiodataDownloadBytes}
                onRate={() =>
                  onOpenFeedbackModal(
                    activeRoute === '/resume-maker' ? 'resume-maker' : 'biodata-maker'
                  )
                }
              />
            )}
          </div>

          {/* Scaled Live A4 Viewport Container */}
          <div className="bg-indigo-100/70 dark:bg-[#0B0F19] rounded-2xl border border-indigo-200/80 dark:border-white/10 p-3 sm:p-5">
            <div
              ref={previewWrapperRef}
              className="w-full overflow-hidden flex justify-center"
              style={{ direction: 'ltr' }}
            >
              <div
                style={{
                  width: `${794 * previewScale}px`,
                  height: `${1122 * previewScale}px`,
                  position: 'relative',
                }}
              >
                <div
                  className="shadow-md origin-top-left"
                  style={{
                    width: '794px',
                    height: '1122px',
                    transform: `scale(${previewScale})`,
                  }}
                >
                  <A4PreviewSheet
                    mode={mode}
                    language={language}
                    templateId={templateId}
                    marriageData={debouncedMarriageData}
                    jobData={debouncedJobData}
                    showWatermark={
                      IS_FREE_PROMO_ACTIVE
                        ? false
                        : mode === 'job' && proActive
                        ? resumeWatermarkEnabled
                        : !proActive
                    }
                    watermarkText={
                      !IS_FREE_PROMO_ACTIVE && mode === 'job' && proActive
                        ? 'SadhanBox'
                        : undefined
                    }
                    resumeCustomization={resumeCustomization}
                    midnightPrintFriendly={midnightPrintFriendly}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SampleResultPreview
        route={activeRoute === '/resume-maker' ? '/resume-maker' : '/biodata-maker'}
        uiLang={uiLang}
        onTrySample={handleLoadSample}
      />

      <ToolSeoSection
        route={activeRoute}
        uiLang={uiLang}
        isPro={proActive}
        onOpenProModal={onOpenProModal}
      />

      {/* Offscreen Unscaled Capture Nodes for Crisp 1:1 A4 PDF Export */}
      {!IS_FREE_PROMO_ACTIVE && (
        <div
          ref={sampleCaptureRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-10000px',
            top: 0,
            width: '794px',
            height: '1122px',
            overflow: 'hidden',
            pointerEvents: 'none',
            opacity: 1,
          }}
        >
          <A4PreviewSheet
            mode={mode}
            language={language}
            templateId={templateId}
            marriageData={captureMarriageData}
            jobData={captureJobData}
            showWatermark={mode === 'job' && proActive ? resumeWatermarkEnabled : true}
            watermarkText={mode === 'job' && proActive ? 'SadhanBox' : undefined}
            resumeCustomization={resumeCustomization}
            midnightPrintFriendly={midnightPrintFriendly}
          />
        </div>
      )}

      <div
        ref={hdCaptureRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '794px',
          height: '1122px',
          overflow: 'hidden',
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <A4PreviewSheet
          mode={mode}
          language={language}
          templateId={templateId}
          marriageData={captureMarriageData}
          jobData={captureJobData}
          showWatermark={
            IS_FREE_PROMO_ACTIVE
              ? false
              : mode === 'job' && proActive
              ? resumeWatermarkEnabled
              : false
          }
          watermarkText={
            !IS_FREE_PROMO_ACTIVE && mode === 'job' && proActive ? 'SadhanBox' : undefined
          }
          resumeCustomization={resumeCustomization}
          midnightPrintFriendly={midnightPrintFriendly}
        />
      </div>

      {!IS_FREE_PROMO_ACTIVE && isPromoModalOpen && (
        <Suspense fallback={null}>
          <PromoCodeModal
            isOpen={isPromoModalOpen}
            isExporting={isExportingHd}
            language={language}
            uiLang={uiLang}
            templateName={activeTemplateName}
            modeLabel={modeLabel}
            onClose={() => setIsPromoModalOpen(false)}
            onVerifyAndDownload={(method) => handleDownloadHd(method ?? 'promo_code')}
            onSwitchToProUpgrade={() => {
              setIsPromoModalOpen(false);
              onOpenProModal();
            }}
          />
        </Suspense>
      )}
    </div>
  );
};
