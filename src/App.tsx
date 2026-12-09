import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  AudioLines,
  BookOpen,
  Briefcase,
  Cake,
  Calculator,
  Captions,
  Check,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Clock,
  Contact,
  Cpu,
  Crown,
  Download,
  Eraser,
  ExternalLink,
  Eye,
  FileCheck2,
  FileDown,
  FileText,
  Files,
  Film,
  Flame,
  Globe,
  Heart,
  History,
  Home,
  IdCard,
  Languages,
  LayoutGrid,
  Loader2,
  Mail,
  Megaphone,
  Menu,
  Mic,
  Moon,
  Music,
  PartyPopper,
  PenTool,
  Podcast,
  Presentation,
  QrCode,
  ReceiptText,
  ScanLine,
  Scissors,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Stamp,
  Star,
  Sun,
  Target,
  Trash2,
  Type,
  User,
  UserCheck,
  UserCircle2,
  UserSquare2,
  Users,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import { HomePage } from './components/HomePage';
import { SeoGuideFooter } from './components/SeoGuideFooter';
import { WhatsAppShareButton } from './components/tools/WhatsAppShareBar';

const SampleResultPreview = lazy(() =>
  import('./components/tools/SampleResultPreview').then((m) => ({
    default: m.SampleResultPreview,
  }))
);
import type { SelectedCheckoutPlan } from './components/ProPricingModal';
import type { ProStatusModalMode } from './components/ProStatusModal';

const A4PreviewSheet = lazy(() =>
  import('./components/A4PreviewSheet').then((m) => ({ default: m.A4PreviewSheet }))
);
const BiodataForm = lazy(() =>
  import('./components/BiodataForm').then((m) => ({ default: m.BiodataForm }))
);
const FeedbackReviewModal = lazy(() =>
  import('./components/FeedbackReviewModal').then((m) => ({ default: m.FeedbackReviewModal }))
);
const LegalPageView = lazy(() =>
  import('./components/LegalPageView').then((m) => ({ default: m.LegalPageView }))
);
const ProPricingModal = lazy(() =>
  import('./components/ProPricingModal').then((m) => ({ default: m.ProPricingModal }))
);
const ProStatusModal = lazy(() =>
  import('./components/ProStatusModal').then((m) => ({ default: m.ProStatusModal }))
);
const PromoCodeModal = lazy(() =>
  import('./components/PromoCodeModal').then((m) => ({ default: m.PromoCodeModal }))
);
const TemplateSelector = lazy(() =>
  import('./components/TemplateSelector').then((m) => ({ default: m.TemplateSelector }))
);
const AgeCalculatorTool = lazy(() =>
  import('./components/tools/AgeCalculatorTool').then((m) => ({ default: m.AgeCalculatorTool }))
);
const BackgroundRemoverTool = lazy(() =>
  import('./components/tools/BackgroundRemoverTool').then((m) => ({
    default: m.BackgroundRemoverTool,
  }))
);
const GstEmiCalculatorTool = lazy(() =>
  import('./components/tools/GstEmiCalculatorTool').then((m) => ({
    default: m.GstEmiCalculatorTool,
  }))
);
const GstInvoiceMakerTool = lazy(() =>
  import('./components/tools/GstInvoiceMakerTool').then((m) => ({ default: m.GstInvoiceMakerTool }))
);
const IdCardPrintTool = lazy(() =>
  import('./components/tools/IdCardPrintTool').then((m) => ({ default: m.IdCardPrintTool }))
);
const ImageCompressorTool = lazy(() =>
  import('./components/tools/ImageCompressorTool').then((m) => ({ default: m.ImageCompressorTool }))
);
const ImageFormatConverterTool = lazy(() =>
  import('./components/tools/ImageFormatConverterTool').then((m) => ({
    default: m.ImageFormatConverterTool,
  }))
);
const InvitationCardMakerTool = lazy(() =>
  import('./components/tools/InvitationCardMakerTool').then((m) => ({
    default: m.InvitationCardMakerTool,
  }))
);
const PassportPhotoMakerTool = lazy(() =>
  import('./components/tools/PassportPhotoMakerTool').then((m) => ({
    default: m.PassportPhotoMakerTool,
  }))
);
const PdfCompressorTool = lazy(() =>
  import('./components/tools/PdfCompressorTool').then((m) => ({ default: m.PdfCompressorTool }))
);
const PdfToJpgScannerTool = lazy(() =>
  import('./components/tools/PdfToJpgScannerTool').then((m) => ({ default: m.PdfToJpgScannerTool }))
);
const PdfToolsTool = lazy(() =>
  import('./components/tools/PdfToolsTool').then((m) => ({ default: m.PdfToolsTool }))
);
const QrGeneratorTool = lazy(() =>
  import('./components/tools/QrGeneratorTool').then((m) => ({ default: m.QrGeneratorTool }))
);
const RentReceiptSalarySlipTool = lazy(() =>
  import('./components/tools/RentReceiptSalarySlipTool').then((m) => ({
    default: m.RentReceiptSalarySlipTool,
  }))
);
const SignatureResizeTool = lazy(() =>
  import('./components/tools/SignatureResizeTool').then((m) => ({ default: m.SignatureResizeTool }))
);
const ToolSeoSection = lazy(() =>
  import('./components/tools/ToolSeoSection').then((m) => ({ default: m.ToolSeoSection }))
);
const VisitingCardMakerTool = lazy(() =>
  import('./components/tools/VisitingCardMakerTool').then((m) => ({
    default: m.VisitingCardMakerTool,
  }))
);
const AiVideoStudioTool = lazy(() =>
  import('./components/tools/AiVideoStudioTool').then((m) => ({
    default: m.AiVideoStudioTool,
  }))
);
const AiVideoEditorTool = lazy(() =>
  import('./components/tools/AiVideoEditorTool').then((m) => ({
    default: m.AiVideoEditorTool,
  }))
);
const AiVideoSummarizerTool = lazy(() =>
  import('./components/tools/AiVideoSummarizerTool').then((m) => ({
    default: m.AiVideoSummarizerTool,
  }))
);
const AiFacelessVideoMakerTool = lazy(() =>
  import('./components/tools/AiFacelessVideoMakerTool').then((m) => ({
    default: m.AiFacelessVideoMakerTool,
  }))
);
const AiStoryToVideoTool = lazy(() =>
  import('./components/tools/AiStoryToVideoTool').then((m) => ({
    default: m.AiStoryToVideoTool,
  }))
);
const AiPresentationToVideoTool = lazy(() =>
  import('./components/tools/AiPresentationToVideoTool').then((m) => ({
    default: m.AiPresentationToVideoTool,
  }))
);
const AiSocialMediaAdMakerTool = lazy(() =>
  import('./components/tools/AiSocialMediaAdMakerTool').then((m) => ({
    default: m.AiSocialMediaAdMakerTool,
  }))
);
const AiAvatarGeneratorTool = lazy(() =>
  import('./components/tools/AiAvatarGeneratorTool').then((m) => ({
    default: m.AiAvatarGeneratorTool,
  }))
);
const AiLipSyncTool = lazy(() =>
  import('./components/tools/AiLipSyncTool').then((m) => ({
    default: m.AiLipSyncTool,
  }))
);
const AiAnimationMakerTool = lazy(() =>
  import('./components/tools/AiAnimationMakerTool').then((m) => ({
    default: m.AiAnimationMakerTool,
  }))
);
const AiCinematicVideoMakerTool = lazy(() =>
  import('./components/tools/AiCinematicVideoMakerTool').then((m) => ({
    default: m.AiCinematicVideoMakerTool,
  }))
);
const AiSubtitleGeneratorTool = lazy(() =>
  import('./components/tools/AiSubtitleGeneratorTool').then((m) => ({
    default: m.AiSubtitleGeneratorTool,
  }))
);
const AiVideoDubberTool = lazy(() =>
  import('./components/tools/AiVideoDubberTool').then((m) => ({
    default: m.AiVideoDubberTool,
  }))
);
const AiShortsClipperTool = lazy(() =>
  import('./components/tools/AiShortsClipperTool').then((m) => ({
    default: m.AiShortsClipperTool,
  }))
);
const AiPodcastStudioTool = lazy(() =>
  import('./components/tools/AiPodcastStudioTool').then((m) => ({
    default: m.AiPodcastStudioTool,
  }))
);
const AiMusicStudioTool = lazy(() =>
  import('./components/tools/AiMusicStudioTool').then((m) => ({
    default: m.AiMusicStudioTool,
  }))
);
const AiAtsResumeTailorTool = lazy(() =>
  import('./components/tools/AiAtsResumeTailorTool').then((m) => ({
    default: m.AiAtsResumeTailorTool,
  }))
);
const AiViralClipExtractorTool = lazy(() =>
  import('./components/tools/AiViralClipExtractorTool').then((m) => ({
    default: m.AiViralClipExtractorTool,
  }))
);
const AiHeadshotGeneratorTool = lazy(() =>
  import('./components/tools/AiHeadshotGeneratorTool').then((m) => ({
    default: m.AiHeadshotGeneratorTool,
  }))
);
const AiVirtualTryOnTool = lazy(() =>
  import('./components/tools/AiVirtualTryOnTool').then((m) => ({
    default: m.AiVirtualTryOnTool,
  }))
);
const WatermarkAdderTool = lazy(() =>
  import('./components/tools/WatermarkAdderTool').then((m) => ({ default: m.WatermarkAdderTool }))
);
const PostDownloadSuccessBar = lazy(() =>
  import('./components/tools/PostDownloadSuccessBar').then((m) => ({
    default: m.PostDownloadSuccessBar,
  }))
);
const WordCounterTypingTool = lazy(() =>
  import('./components/tools/WordCounterTypingTool').then((m) => ({
    default: m.WordCounterTypingTool,
  }))
);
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
} from './types/biodata';
import {
  LANGUAGE_LIST,
  VALID_LANGUAGES,
  ensureLanguageFontLoaded,
  getLanguageMeta,
} from './utils/languageFonts';
import {
  pushDataLayerEvent,
  trackFileDownloadEvent,
  trackGa4PageView,
  trackToolDownload,
} from './utils/gtm';
import {
  fetchDownloadCount,
  formatDownloadCount,
  getInitialDownloadCount,
  incrementDownloadCount,
} from './utils/downloadCounter';
import { useProStatus } from './context/ProContext';
import { IS_FREE_PROMO_ACTIVE, isTemplatePro } from './utils/proState';
import {
  getReligionConfig,
  isKnownReligionDefaultTitle,
  translateReligionSect,
} from './utils/religionConfig';
import {
  AppRoute,
  LEGAL_ROUTES,
  LegalRoute,
  TOOL_CATALOG,
  ToolRoute,
  getRedirectRoute,
  normalizeAppRoute,
} from './utils/routes';
import {
  clearRecentToolRoutes,
  getRecentToolRoutes,
  recordRecentToolRoute,
} from './utils/recentTools';
import { getRouteJsonLd, getRouteSeoMeta } from './utils/toolSeoContent';
import { SAMPLE_DATA_BY_LANGUAGE, getSampleBundle } from './utils/sampleData';
import {
  PartialUiMap,
  UI_LANGUAGE_OPTIONS,
  UiLang,
  getInitialUiLang,
  getSiteStrings,
  pickLocalized,
  saveUiLang,
} from './utils/siteI18n';
import {
  HEIGHT_OPTIONS,
  MAHARASHTRA_BIRTHPLACES,
  RASHI_OPTIONS,
  formatBirthTimeValue,
  parseBirthTime,
  translateSmartFieldValue,
} from './utils/smartFieldOptions';
import { getLocalizedTemplateCopy } from './utils/templateTranslations';
import { getCopy } from './utils/translations';
import { FEEDBACK_MODAL_EVENT, UserReview, loadSavedUserReviews } from './utils/userReviews';

const STORAGE_KEY_MARRIAGE = 'marathi_biodata_marriage_v4';
const STORAGE_KEY_JOB = 'marathi_biodata_job_v2';
const STORAGE_KEY_LANG = 'marathi_biodata_lang_v1';
const STORAGE_KEY_RESUME_CUSTOMIZATION = 'sadhanbox_resume_customization_v1';
const THEME_STORAGE_KEY = 'sadhanbox_theme_v2';

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

const NAV_TOOL_ICONS: Record<string, React.ReactNode> = {
  'biodata-maker': <Heart className="w-4 h-4 text-rose-600 shrink-0" />,
  'resume-maker': <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />,
  'background-remover': <Eraser className="w-4 h-4 text-violet-600 shrink-0" />,
  'pdf-tools': <Files className="w-4 h-4 text-amber-600 shrink-0" />,
  'image-compressor': <FileDown className="w-4 h-4 text-emerald-600 shrink-0" />,
  'qr-generator': <QrCode className="w-4 h-4 text-cyan-600 shrink-0" />,
  'age-calculator': <Cake className="w-4 h-4 text-indigo-600 shrink-0" />,
  'passport-photo-maker': <UserSquare2 className="w-4 h-4 text-sky-600 shrink-0" />,
  'signature-resize': <PenTool className="w-4 h-4 text-teal-600 shrink-0" />,
  'rent-receipt-generator': <ReceiptText className="w-4 h-4 text-orange-600 shrink-0" />,
  'gst-emi-calculator': <Calculator className="w-4 h-4 text-purple-600 shrink-0" />,
  'image-converter': <ArrowLeftRight className="w-4 h-4 text-pink-600 shrink-0" />,
  'word-counter-typing': <Type className="w-4 h-4 text-lime-700 shrink-0" />,
  'watermark-adder': <Stamp className="w-4 h-4 text-amber-600 shrink-0" />,
  'pdf-compressor': <FileDown className="w-4 h-4 text-emerald-600 shrink-0" />,
  'id-card-print': <IdCard className="w-4 h-4 text-sky-600 shrink-0" />,
  'invitation-card-maker': <PartyPopper className="w-4 h-4 text-rose-600 shrink-0" />,
  'gst-invoice-maker': <FileCheck2 className="w-4 h-4 text-indigo-600 shrink-0" />,
  'pdf-to-jpg-scanner': <ScanLine className="w-4 h-4 text-cyan-600 shrink-0" />,
  'visiting-card-maker': <Contact className="w-4 h-4 text-sky-600 shrink-0" />,
  'ai-video-studio': <Clapperboard className="w-4 h-4 text-amber-600 shrink-0" />,
  'ai-video-editor': <Scissors className="w-4 h-4 text-indigo-600 shrink-0" />,
  'ai-video-summarizer': <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />,
  'ai-faceless-video-maker': <Wand2 className="w-4 h-4 text-fuchsia-600 shrink-0" />,
  'ai-story-to-video': <Film className="w-4 h-4 text-sky-600 shrink-0" />,
  'ai-presentation-to-video': <Presentation className="w-4 h-4 text-indigo-600 shrink-0" />,
  'ai-social-media-ad-maker': <Megaphone className="w-4 h-4 text-rose-600 shrink-0" />,
  'ai-avatar-generator': <UserCircle2 className="w-4 h-4 text-violet-600 shrink-0" />,
  'ai-lip-sync': <Mic className="w-4 h-4 text-cyan-600 shrink-0" />,
  'ai-animation-maker': <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />,
  'ai-cinematic-video-maker': <Video className="w-4 h-4 text-indigo-600 shrink-0" />,
  'ai-subtitle-generator': <Captions className="w-4 h-4 text-sky-600 shrink-0" />,
  'ai-video-dubber': <AudioLines className="w-4 h-4 text-orange-600 shrink-0" />,
  'ai-shorts-clipper': <Smartphone className="w-4 h-4 text-rose-600 shrink-0" />,
  'ai-podcast-studio': <Podcast className="w-4 h-4 text-purple-600 shrink-0" />,
  'ai-music-studio': <Music className="w-4 h-4 text-indigo-600 shrink-0" />,
  'ai-ats-resume-tailor': <Target className="w-4 h-4 text-emerald-600 shrink-0" />,
  'ai-viral-clip-extractor': <Flame className="w-4 h-4 text-rose-600 shrink-0" />,
  'ai-headshot-generator': <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />,
  'ai-virtual-tryon': <Shirt className="w-4 h-4 text-fuchsia-600 shrink-0" />,
};

const IN_APP_BANNER_COPY: PartialUiMap<{
  prefix: string;
  strongDots: string;
  middle: string;
  strongChrome: string;
  suffix: string;
  dismiss: string;
}> = {
  en: {
    prefix: 'For smooth PDF and image downloads, tap the three dots (',
    strongDots: '⋮',
    middle: ') in the top corner and choose ',
    strongChrome: "'Open in Chrome'",
    suffix: '.',
    dismiss: 'Dismiss notice',
  },
  mr: {
    prefix: 'PDF व फोटो डाउनलोड सुरळीत होण्यासाठी, कृपया वरच्या कोपऱ्यातील तीन डॉट्स (',
    strongDots: '⋮',
    middle: ') वर टॅप करा आणि ',
    strongChrome: "'Open in Chrome'",
    suffix: ' निवडा.',
    dismiss: 'सूचना बंद करा',
  },
  hi: {
    prefix: 'PDF और फोटो डाउनलोड बिना रुकावट करने के लिए ऊपर कोने में तीन डॉट्स (',
    strongDots: '⋮',
    middle: ') पर टैप करें और ',
    strongChrome: "'Open in Chrome'",
    suffix: ' चुनें।',
    dismiss: 'सूचना बंद करें',
  },
};

function getInitialDocumentLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_LANG) as AppLanguage | null;
    if (saved && VALID_LANGUAGES.includes(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return getInitialUiLang();
}

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  return normalizeAppRoute(window.location.pathname);
}

function isSocialInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram/i.test(ua);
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

function isLegalRoute(route: AppRoute): route is LegalRoute {
  return (LEGAL_ROUTES as string[]).includes(route);
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(id: string, data: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!data) {
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    return;
  }
  const scriptEl =
    existing instanceof HTMLScriptElement ? existing : document.createElement('script');
  scriptEl.id = id;
  scriptEl.type = 'application/ld+json';
  scriptEl.textContent = JSON.stringify(data);
  if (!scriptEl.parentNode) {
    document.head.appendChild(scriptEl);
  }
}

const BRAND_LOGO_SVG_1024 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="1024" height="1024" fill="none">
  <defs>
    <linearGradient id="sbBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E40AF" />
      <stop offset="100%" stop-color="#2563EB" />
    </linearGradient>
    <linearGradient id="sbGold" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#F59E0B" />
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#sbBg)" />
  <rect x="4.5" y="4.5" width="55" height="55" rx="12.5" stroke="#93C5FD" stroke-opacity="0.45" stroke-width="1.5" />
  <path d="M24 21C24 18.7909 25.7909 17 28 17H36C38.2091 17 40 18.7909 40 21V24H24V21Z" stroke="url(#sbGold)" stroke-width="2.6" stroke-linejoin="round" />
  <rect x="14" y="23.5" width="36" height="24.5" rx="5.5" fill="#FFFFFF" />
  <path d="M14 29C14 25.9624 16.4624 23.5 19.5 23.5H44.5C47.5376 23.5 50 25.9624 50 29V32.5H14V29Z" fill="#EFF6FF" />
  <line x1="14" y1="32.5" x2="50" y2="32.5" stroke="#BFDBFE" stroke-width="1.5" />
  <rect x="28.5" y="30" width="7" height="5" rx="1.5" fill="url(#sbGold)" />
  <rect x="20" y="38.5" width="7" height="4.5" rx="1.5" fill="#1E40AF" />
  <rect x="29" y="38.5" width="7" height="4.5" rx="1.5" fill="#2563EB" />
  <rect x="38" y="38.5" width="6" height="4.5" rx="1.5" fill="#16A34A" />
</svg>`;

async function downloadBrandLogoPng(): Promise<void> {
  const svgBlob = new Blob([BRAND_LOGO_SVG_1024], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const svgUrl = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Logo SVG load failed'));
      image.src = svgUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 1024, 1024);
    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1)
    );
    if (!pngBlob) return;
    const pngUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = 'sadhanbox-logo-1024x1024.png';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(pngUrl), 5000);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(getInitialRoute);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [uiLang, setUiLang] = useState<UiLang>(getInitialUiLang);
  const [language, setLanguage] = useState<AppLanguage>(getInitialDocumentLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);
  const {
    isPro: proActive,
    singleCredits,
    consumeSingleCredit,
    refreshProStatus,
  } = useProStatus();
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [proStatusModalMode, setProStatusModalMode] = useState<ProStatusModalMode | null>(null);
  const [proModalInitialPlan, setProModalInitialPlan] =
    useState<SelectedCheckoutPlan>('monthly');
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackInitialToolId, setFeedbackInitialToolId] = useState<string>('general');
  const [userReviews, setUserReviews] = useState<UserReview[]>(() => loadSavedUserReviews());

  const [mode, setMode] = useState<BiodataMode>(() =>
    getInitialRoute() === '/resume-maker' ? 'job' : 'marriage'
  );
  const [templateId, setTemplateId] = useState<TemplateId>(() =>
    getInitialRoute() === '/resume-maker' ? 'modern-blue' : 'lotus-rose'
  );
  const [marriageData, setMarriageData] = useState<MarriageBiodata>(() => {
    const lang = getInitialDocumentLanguage();
    return loadSavedState(STORAGE_KEY_MARRIAGE, getSampleBundle(lang).marriage);
  });
  const [jobData, setJobData] = useState<JobBiodata>(() => {
    const lang = getInitialDocumentLanguage();
    return loadSavedState(STORAGE_KEY_JOB, getSampleBundle(lang).job);
  });
  const [resumeCustomization, setResumeCustomization] = useState<ResumeCustomization>(() =>
    loadSavedState(STORAGE_KEY_RESUME_CUSTOMIZATION, DEFAULT_RESUME_CUSTOMIZATION)
  );

  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement | null>(null);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const quickMenuRef = useRef<HTMLDivElement | null>(null);
  const [isHistorySheetOpen, setIsHistorySheetOpen] = useState(false);
  const [isProfileSheetOpen, setIsProfileSheetOpen] = useState(false);
  const [recentToolRoutes, setRecentToolRoutes] = useState<ToolRoute[]>(() => {
    const initial = getInitialRoute();
    const isInitialTool = TOOL_CATALOG.some((t) => t.route === initial);
    return isInitialTool ? recordRecentToolRoute(initial as ToolRoute) : getRecentToolRoutes();
  });

  const isBiodataOrResumeRoute =
    activeRoute === '/biodata-maker' || activeRoute === '/resume-maker';

  const s = getSiteStrings(uiLang);
  const copy = getCopy(language);
  const langMeta = getLanguageMeta(language);
  const uiLangMeta = getLanguageMeta(uiLang);

  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const previewWrapperRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState<number>(0.68);

  const sampleCaptureRef = useRef<HTMLDivElement | null>(null);
  const hdCaptureRef = useRef<HTMLDivElement | null>(null);

  const [isExportingSample, setIsExportingSample] = useState(false);
  const [isExportingHd, setIsExportingHd] = useState(false);
  const [lastBiodataDownloadBytes, setLastBiodataDownloadBytes] = useState<number | null>(null);
  const [resumeWatermarkEnabled, setResumeWatermarkEnabled] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [exportError, setExportError] = useState('');
  const [showFreePromoBanner, setShowFreePromoBanner] = useState<boolean>(IS_FREE_PROMO_ACTIVE);
  const [showInAppBanner, setShowInAppBanner] = useState<boolean>(isSocialInAppBrowser);
  const [downloadCount, setDownloadCount] = useState<number>(getInitialDownloadCount);

  useEffect(() => {
    const handleOpenFeedbackEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ toolId?: string }>).detail;
      setFeedbackInitialToolId(detail?.toolId || 'general');
      setIsFeedbackModalOpen(true);
    };
    window.addEventListener(FEEDBACK_MODAL_EVENT, handleOpenFeedbackEvent);
    return () => window.removeEventListener(FEEDBACK_MODAL_EVENT, handleOpenFeedbackEvent);
  }, []);

  useEffect(() => {
    refreshProStatus();
  }, [activeRoute, refreshProStatus]);

  useEffect(() => {
    let active = true;
    void fetchDownloadCount().then((count) => {
      if (active) setDownloadCount(count);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(event.target as Node)) {
        setIsToolsMenuOpen(false);
      }
      if (quickMenuRef.current && !quickMenuRef.current.contains(event.target as Node)) {
        setIsQuickMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsToolsMenuOpen(false);
        setIsQuickMenuOpen(false);
        setIsHistorySheetOpen(false);
        setIsProfileSheetOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const redirectTarget = getRedirectRoute(window.location.pathname);
    if (redirectTarget && window.location.pathname !== redirectTarget) {
      window.history.replaceState({}, '', redirectTarget);
    }

    const handlePopState = () => {
      const popRedirectTarget = getRedirectRoute(window.location.pathname);
      if (popRedirectTarget && window.location.pathname !== popRedirectTarget) {
        window.history.replaceState({}, '', popRedirectTarget);
      }
      const nextRoute = normalizeAppRoute(window.location.pathname);
      setActiveRoute(nextRoute);
      if (TOOL_CATALOG.some((t) => t.route === nextRoute)) {
        setRecentToolRoutes(recordRecentToolRoute(nextRoute as ToolRoute));
      }
      if (nextRoute === '/resume-maker') {
        setMode('job');
        setTemplateId((prev) => {
          const tpl = TEMPLATES.find((t) => t.id === prev);
          return tpl?.category === 'traditional' ? 'modern-blue' : prev;
        });
      } else if (nextRoute === '/biodata-maker') {
        setMode('marriage');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncModeForRoute = (nextRoute: AppRoute) => {
    if (nextRoute === '/resume-maker') {
      setMode('job');
      const activeTpl = TEMPLATES.find((t) => t.id === templateId);
      if (activeTpl?.category === 'traditional') {
        setTemplateId('modern-blue');
      }
    } else if (nextRoute === '/biodata-maker') {
      setMode('marriage');
      if (
        templateId === 'modern-blue' ||
        templateId === 'charcoal-exec' ||
        templateId === 'teal-modern'
      ) {
        setTemplateId('lotus-rose');
      }
    }
  };

  const navigateTo = (nextRoute: AppRoute) => {
    setIsToolsMenuOpen(false);
    setIsQuickMenuOpen(false);
    setIsHistorySheetOpen(false);
    setIsProfileSheetOpen(false);
    syncModeForRoute(nextRoute);
    setActiveRoute(nextRoute);
    if (TOOL_CATALOG.some((t) => t.route === nextRoute)) {
      setRecentToolRoutes(recordRecentToolRoute(nextRoute as ToolRoute));
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHomeSection = (sectionId: string) => {
    setIsToolsMenuOpen(false);
    setIsQuickMenuOpen(false);
    setIsHistorySheetOpen(false);
    setIsProfileSheetOpen(false);
    if (activeRoute !== '/') {
      setActiveRoute('/');
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openProModal = (initialPlan: SelectedCheckoutPlan = 'monthly') => {
    setProModalInitialPlan(initialPlan);
    setIsProModalOpen(true);
  };

  // Update HTML lang, direction, font stack, and dynamic SEO metadata per route & selected uiLang
  useEffect(() => {
    if (isBiodataOrResumeRoute) {
      const meta = getLanguageMeta(language);
      document.documentElement.lang = language;
      document.documentElement.dir = meta.dir;
      document.body.style.fontFamily = uiLangMeta.fontStack;
      void ensureLanguageFontLoaded(language);
      void ensureLanguageFontLoaded(uiLang);
    } else {
      document.documentElement.lang = uiLang;
      document.documentElement.dir = 'ltr';
      document.body.style.fontFamily = uiLangMeta.fontStack;
      void ensureLanguageFontLoaded(uiLang);
    }

    const seoMeta = getRouteSeoMeta(activeRoute, uiLang);
    document.title = seoMeta.title;
    upsertMetaTag('name', 'description', seoMeta.description);
    upsertCanonicalLink(seoMeta.canonicalUrl);
    upsertMetaTag('property', 'og:type', seoMeta.ogType);
    upsertMetaTag('property', 'og:title', seoMeta.title);
    upsertMetaTag('property', 'og:description', seoMeta.description);
    upsertMetaTag('property', 'og:url', seoMeta.canonicalUrl);
    upsertMetaTag('name', 'twitter:title', seoMeta.title);
    upsertMetaTag('name', 'twitter:description', seoMeta.description);
    upsertJsonLdScript('tool-jsonld', getRouteJsonLd(activeRoute, uiLang));
  }, [activeRoute, isBiodataOrResumeRoute, language, uiLang, uiLangMeta.fontStack]);

  // Send GA4 page_view event whenever the user visits or navigates to any route
  useEffect(() => {
    trackGa4PageView(activeRoute, document.title);
  }, [activeRoute]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MARRIAGE, JSON.stringify(marriageData));
    } catch {
      // Ignore quota errors
    }
  }, [marriageData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_JOB, JSON.stringify(jobData));
    } catch {
      // Ignore quota errors
    }
  }, [jobData]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_RESUME_CUSTOMIZATION,
        JSON.stringify(resumeCustomization)
      );
    } catch {
      // Ignore quota errors
    }
  }, [resumeCustomization]);

  useEffect(() => {
    if (!isBiodataOrResumeRoute) return;
    const el = previewWrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0) {
        const nextScale = Math.min(1, availableWidth / 794);
        setPreviewScale(nextScale);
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
  }, [mobilePane, isBiodataOrResumeRoute, activeRoute]);

  const handleToolDownload = () => {
    void incrementDownloadCount().then(setDownloadCount);
  };

  const handleLanguageSwitch = (nextLang: AppLanguage) => {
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
  };

  const handleUiLangChange = (nextUiLang: UiLang) => {
    setUiLang(nextUiLang);
    saveUiLang(nextUiLang);
    handleLanguageSwitch(nextUiLang);
  };

  const handleUsePhotoInMaker = (dataUrl: string, target: 'biodata' | 'resume') => {
    if (target === 'biodata') {
      setMarriageData((prev) => ({ ...prev, photoDataUrl: dataUrl }));
      navigateTo('/biodata-maker');
    } else {
      setJobData((prev) => ({ ...prev, photoDataUrl: dataUrl }));
      navigateTo('/resume-maker');
    }
  };

  const handleModeSwitch = (nextMode: BiodataMode) => {
    setMode(nextMode);
    const nextRoute: AppRoute = nextMode === 'job' ? '/resume-maker' : '/biodata-maker';
    setActiveRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }

    const activeTpl = TEMPLATES.find((t) => t.id === templateId);
    if (nextMode === 'job' && activeTpl?.category === 'traditional') {
      setTemplateId('modern-blue');
    } else if (
      nextMode === 'marriage' &&
      (templateId === 'modern-blue' ||
        templateId === 'charcoal-exec' ||
        templateId === 'teal-modern')
    ) {
      setTemplateId('lotus-rose');
    }
  };

  const handleLoadSample = () => {
    const bundle = getSampleBundle(language);
    if (mode === 'marriage') {
      setMarriageData((prev) => ({
        ...bundle.marriage,
        photoDataUrl: prev.photoDataUrl,
        photoShape: prev.photoShape,
      }));
    } else {
      setJobData((prev) => ({
        ...bundle.job,
        photoDataUrl: prev.photoDataUrl,
        photoShape: prev.photoShape,
      }));
    }
  };

  const handleClearAll = () => {
    if (mode === 'marriage') {
      const cfg = getReligionConfig(marriageData.religion);
      setMarriageData({
        ...EMPTY_MARRIAGE_DATA,
        religion: cfg.id,
        headerTitle: cfg.defaultTitle[language],
      });
    } else {
      setJobData(EMPTY_JOB_DATA);
    }
  };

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

  const handleDownloadSample = async () => {
    if (!sampleCaptureRef.current) return;
    const filename = getPdfFilename(true);
    const documentType = mode === 'marriage' ? 'biodata' : 'resume';
    setExportError('');
    setIsExportingSample(true);
    try {
      const { exportA4Pdf } = await import('./utils/pdfExport');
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
      handleToolDownload();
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
      pushDataLayerEvent('biodata_pdf_download', {
        download_method: method,
        biodata_mode: mode,
        document_type: documentType,
        template_id: templateId,
        language,
      });
      const { exportA4Pdf } = await import('./utils/pdfExport');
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
      handleToolDownload();
      setLastBiodataDownloadBytes(pdfBytes);
    } catch {
      setExportError(copy.exportErrorMsg);
      throw new Error('HD PDF export failed');
    } finally {
      setIsExportingHd(false);
    }
  };

  const handleOpenHdModal = () => {
    setExportError('');
    if (proActive) {
      void handleDownloadHd('upi_payment');
      return;
    }
    if (singleCredits > 0) {
      consumeSingleCredit();
      void handleDownloadHd('upi_payment');
      return;
    }
    setIsPromoModalOpen(true);
  };

  const activeTemplate = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const activeTemplateName = getLocalizedTemplateCopy(activeTemplate.id, language).name;
  const modeLabel = mode === 'marriage' ? copy.marriageTab : copy.jobTab;
  const bannerStrings = pickLocalized(IN_APP_BANNER_COPY, uiLang);
  const activeLangOption =
    UI_LANGUAGE_OPTIONS.find((item) => item.code === uiLang) || UI_LANGUAGE_OPTIONS[0];

  return (
    <div
      dir={isBiodataOrResumeRoute ? langMeta.dir : 'ltr'}
      style={{
        fontFamily: uiLangMeta.fontStack,
      }}
      className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] dark:bg-transparent text-[#0F172A] dark:text-slate-100 box-border pb-16 md:pb-0"
    >
      {/* Sleek Dismissible Free Access Announcement Bar on Tool Subpages */}
      {activeRoute !== '/' && IS_FREE_PROMO_ACTIVE && showFreePromoBanner && (
        <div
          role="region"
          aria-label="Free tools announcement"
          lang={uiLang}
          dir="ltr"
          className="w-full max-w-full box-border bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#0E7490] text-white border-b border-white/10 px-3 sm:px-6 py-2"
        >
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-2">
            <div className="w-6 shrink-0 hidden sm:block" aria-hidden="true" />
            <p className="flex-1 text-center text-[11px] sm:text-xs font-bold tracking-tight leading-snug break-words min-w-0">
              100% Free Until Jan 1, 2027 · Includes 2 Free Demo Credits for Heavy GPU Video Tools
            </p>
            <button
              type="button"
              onClick={() => setShowFreePromoBanner(false)}
              aria-label="Dismiss announcement"
              className="p-1 rounded-md text-cyan-100 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Instagram / Facebook In-App Browser Guidance Banner */}
      {showInAppBanner && (
        <div
          role="region"
          aria-label="Browser recommendation"
          lang={uiLang}
          dir="ltr"
          className="w-full max-w-full box-border bg-amber-100 border-b border-amber-300 text-amber-950 px-3 sm:px-6 py-2.5"
        >
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-2 text-xs sm:text-sm font-medium leading-snug min-w-0">
              <ExternalLink
                className="w-4 h-4 text-amber-800 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="break-words min-w-0">
                {bannerStrings.prefix}
                <strong className="font-bold">{bannerStrings.strongDots}</strong>
                {bannerStrings.middle}
                <strong className="font-bold">{bannerStrings.strongChrome}</strong>
                {bannerStrings.suffix}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInAppBanner(false)}
              aria-label={bannerStrings.dismiss}
              className="p-1 rounded-md text-amber-800 hover:text-amber-950 hover:bg-amber-200/70 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* 1. Top Sticky Header */}
      <header
        lang={uiLang}
        dir="ltr"
        className="sadhan-header-surface w-full max-w-full box-border bg-white/90 dark:bg-[#0B0F19]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 sticky top-0 z-30 shadow-2xs"
      >
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 box-border">
          {/* Left: Clean Hamburger Menu Button + SadhanBox Logo & Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <div ref={toolsMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  setIsToolsMenuOpen((prev) => !prev);
                }}
                aria-expanded={isToolsMenuOpen}
                aria-haspopup="menu"
                aria-label="Open navigation and all tools menu"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
              </button>

              {isToolsMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40 md:hidden bg-slate-950/35"
                    aria-hidden="true"
                    onClick={() => setIsToolsMenuOpen(false)}
                  />
                  <div
                    role="menu"
                    aria-label="SadhanBox Navigation & Tools Menu"
                    className="fixed inset-x-3 top-[4.25rem] mx-auto max-w-md md:absolute md:inset-x-auto md:top-auto md:left-0 md:mt-2 md:w-80 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-2 z-50 max-h-[80vh] overflow-y-auto"
                  >
                    <div className="grid grid-cols-2 gap-1.5 p-1 mb-1.5 border-b border-slate-100 pb-2">
                      <a
                        href="/"
                        role="menuitem"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo('/');
                        }}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{s.navHome}</span>
                      </a>
                      <a
                        href="/contact"
                        role="menuitem"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo('/contact');
                        }}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{s.footerContact}</span>
                      </a>
                    </div>

                    <div role="presentation" className="px-3 py-1 text-[11px] font-bold text-slate-500">
                      {s.navAllToolsSubheading}
                    </div>
                    <div role="group" aria-label={s.navAllToolsSubheading} className="space-y-0.5 mt-1">
                      {TOOL_CATALOG.map((tool) => {
                        const isCurrent = activeRoute === tool.route;
                        return (
                          <a
                            key={tool.id}
                            href={tool.route}
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(tool.route);
                            }}
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                              isCurrent
                                ? 'bg-indigo-50 text-indigo-900'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${tool.accentBg}`}
                            >
                              {NAV_TOOL_ICONS[tool.id]}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {tool.title[uiLang]}
                                </span>
                                {(tool.isCreditPro || (!IS_FREE_PROMO_ACTIVE && tool.isProOnly)) && (
                                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 border border-[#F59E0B]/40 px-1 py-0.2 text-[9px] font-extrabold text-[#B45309] shrink-0">
                                    <Crown className="w-2.5 h-2.5 text-[#D97706]" aria-hidden="true" />
                                    {s.tplProBadge}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {tool.metaLabel[uiLang]}
                              </div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0"
            >
              {/* Official SadhanBox Brand Logo */}
              <img
                src="/sadhanbox-logo.svg"
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 drop-shadow-xs"
              />

              <div className="leading-tight min-w-0">
                <div className="text-[17px] sm:text-lg font-extrabold tracking-tight truncate">
                  <span className="text-slate-900 dark:text-white">Sadhan</span>
                  <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    Box
                  </span>
                </div>
                <div className="text-[9.5px] sm:text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">
                  AI Studio · Smart Utility Tools
                </div>
              </div>
            </a>
          </div>

          {/* Center Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-700 dark:text-slate-300" aria-label="Primary Navigation">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              className={`hover:text-violet-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap ${
                activeRoute === '/' ? 'text-violet-600 dark:text-cyan-300 font-bold' : ''
              }`}
            >
              {s.navHome}
            </a>
            <button
              type="button"
              onClick={() => navigateToHomeSection('all-tools-grid')}
              className="hover:text-violet-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              {s.navAllTools}
            </button>
            <button
              type="button"
              onClick={() => navigateToHomeSection('browse-categories')}
              className="hover:text-violet-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              Categories
            </button>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/contact');
              }}
              className={`hover:text-violet-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap ${
                activeRoute === '/contact' ? 'text-violet-600 dark:text-cyan-300 font-bold' : ''
              }`}
            >
              {s.footerContact}
            </a>
          </nav>

          {/* Right: Light/Dark Theme Toggle + Free Until Jan 1 2027 CTA + Quick Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#151B2E]/90 hover:border-violet-500/50 text-slate-700 dark:text-cyan-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateToHomeSection('all-tools-grid')}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white border border-white/20 px-2.5 sm:px-3.5 py-1.5 text-[10px] sm:text-xs font-bold shadow-[0_4px_16px_rgba(124,58,237,0.35)] whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">100% Free Until Jan 1, 2027</span>
              <span className="md:hidden">100% Free</span>
            </button>

            <div ref={quickMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsToolsMenuOpen(false);
                  setIsQuickMenuOpen((prev) => !prev);
                }}
                aria-expanded={isQuickMenuOpen}
                aria-haspopup="menu"
                aria-label="Open quick settings, language, and theme menu"
                className="w-9 h-9 rounded-full border border-slate-300 dark:border-white/20 bg-[#151B2E] hover:border-violet-400 text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <User className="w-4 h-4 text-cyan-300" aria-hidden="true" />
              </button>

              {isQuickMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40 sm:hidden bg-slate-950/35"
                    aria-hidden="true"
                    onClick={() => setIsQuickMenuOpen(false)}
                  />
                  <div
                    role="menu"
                    aria-label="Quick Menu"
                    className="fixed inset-x-3 top-[4.25rem] mx-auto max-w-xs sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-64 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-2 z-50 space-y-2 max-h-[80vh] overflow-y-auto"
                  >
                    <div className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">Appearance</span>
                      <button
                        type="button"
                        onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                        aria-pressed={theme === 'dark'}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {theme === 'dark' ? (
                          <>
                            <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                            <span>Light</span>
                          </>
                        ) : (
                          <>
                            <Moon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                            <span>Dark</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                        <span>Language ({activeLangOption.nativeName})</span>
                      </div>
                      <div className="space-y-0.5 max-h-52 overflow-y-auto">
                        {UI_LANGUAGE_OPTIONS.map((item) => {
                          const active = uiLang === item.code;
                          return (
                            <button
                              key={item.code}
                              type="button"
                              role="menuitemradio"
                              aria-checked={active}
                              onClick={() => {
                                handleUiLangChange(item.code);
                                setIsQuickMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-blue-50 text-[#1E40AF]'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="truncate">{item.dropdownLabel}</span>
                              {active && (
                                <Check className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-1 border-t border-slate-100 flex items-center justify-between px-1">
                      <a
                        href="/about"
                        role="menuitem"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo('/about');
                        }}
                        className="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E40AF]"
                      >
                        {s.footerAbout}
                      </a>
                      <a
                        href="/contact"
                        role="menuitem"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo('/contact');
                        }}
                        className="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E40AF]"
                      >
                        {s.footerContact}
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area by Route */}
      <main id="top" className="flex-1 w-full max-w-full overflow-x-hidden box-border">
        <Suspense
          fallback={
            <div className="w-full max-w-7xl mx-auto px-4 py-16 flex items-center justify-center">
              <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-600">
                <Loader2 className="w-5 h-5 animate-spin text-[#1E40AF]" aria-hidden="true" />
                <span>Loading tool...</span>
              </div>
            </div>
          }
        >
        {activeRoute === '/' && (
          <HomePage
            uiLang={uiLang}
            isPro={proActive}
            downloadCount={downloadCount}
            recentToolRoutes={recentToolRoutes}
            onClearRecentTools={() => setRecentToolRoutes([])}
            userReviews={userReviews}
            onNavigate={navigateTo}
            onOpenProModal={() => openProModal('monthly')}
            onOpenFeedbackModal={() => {
              setFeedbackInitialToolId('general');
              setIsFeedbackModalOpen(true);
            }}
          />
        )}

        {activeRoute === '/background-remover' && (
          <BackgroundRemoverTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
            onUsePhotoInMaker={handleUsePhotoInMaker}
          />
        )}

        {activeRoute === '/pdf-tools' && (
          <PdfToolsTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/image-compressor' && (
          <ImageCompressorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
            onUsePhotoInMaker={handleUsePhotoInMaker}
          />
        )}

        {activeRoute === '/qr-generator' && (
          <QrGeneratorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/age-calculator' && (
          <AgeCalculatorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
          />
        )}

        {activeRoute === '/passport-photo-maker' && (
          <PassportPhotoMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/signature-resize' && (
          <SignatureResizeTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/rent-receipt-generator' && (
          <RentReceiptSalarySlipTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/gst-emi-calculator' && (
          <GstEmiCalculatorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
          />
        )}

        {activeRoute === '/image-converter' && (
          <ImageFormatConverterTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/word-counter-typing' && (
          <WordCounterTypingTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/watermark-adder' && (
          <WatermarkAdderTool
            uiLang={uiLang}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/pdf-compressor' && (
          <PdfCompressorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/id-card-print' && (
          <IdCardPrintTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/invitation-card-maker' && (
          <InvitationCardMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/gst-invoice-maker' && (
          <GstInvoiceMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/pdf-to-jpg-scanner' && (
          <PdfToJpgScannerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/visiting-card-maker' && (
          <VisitingCardMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-video-studio' && (
          <AiVideoStudioTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-video-editor' && (
          <AiVideoEditorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-video-summarizer' && (
          <AiVideoSummarizerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-faceless-video-maker' && (
          <AiFacelessVideoMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-story-to-video' && (
          <AiStoryToVideoTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-presentation-to-video' && (
          <AiPresentationToVideoTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-social-media-ad-maker' && (
          <AiSocialMediaAdMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-avatar-generator' && (
          <AiAvatarGeneratorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-lip-sync' && (
          <AiLipSyncTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-animation-maker' && (
          <AiAnimationMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-cinematic-video-maker' && (
          <AiCinematicVideoMakerTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-subtitle-generator' && (
          <AiSubtitleGeneratorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-video-dubber' && (
          <AiVideoDubberTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-shorts-clipper' && (
          <AiShortsClipperTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-podcast-studio' && (
          <AiPodcastStudioTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-music-studio' && (
          <AiMusicStudioTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-ats-resume-tailor' && (
          <AiAtsResumeTailorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-viral-clip-extractor' && (
          <AiViralClipExtractorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-headshot-generator' && (
          <AiHeadshotGeneratorTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {activeRoute === '/ai-virtual-tryon' && (
          <AiVirtualTryOnTool
            uiLang={uiLang}
            isPro={proActive}
            onBackHome={() => navigateTo('/')}
            onOpenProModal={() => openProModal('monthly')}
            onToolDownload={handleToolDownload}
          />
        )}

        {isLegalRoute(activeRoute) && (
          <LegalPageView
            route={activeRoute}
            uiLang={uiLang}
            onBackHome={() => navigateTo('/')}
          />
        )}

        {/* Marriage Biodata Maker & Resume Maker Workspace */}
        {isBiodataOrResumeRoute && (
          <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6 box-border">
            {/* Back to Home + Document Language Selector */}
            <div lang={uiLang} dir="ltr" className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] dark:text-cyan-300 bg-white dark:bg-[#151B2E]/90 hover:bg-indigo-50 dark:hover:bg-[#1E293B] border border-indigo-200/80 dark:border-white/10 hover:border-indigo-300 dark:hover:border-violet-500/50 rounded-full transition-colors cursor-pointer shadow-2xs"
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
                    className="appearance-none bg-white dark:bg-[#151B2E]/90 hover:bg-indigo-50 dark:hover:bg-[#1E293B] border border-indigo-200/80 dark:border-white/10 hover:border-indigo-300 text-slate-900 dark:text-white text-xs sm:text-sm font-bold rounded-full py-2 pl-9 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-colors whitespace-nowrap shadow-2xs"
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

            {/* Top Mode Switcher Bar (Dark AI Studio Brand Card) */}
            <section
              id="mode-switcher"
              className="relative overflow-hidden w-full max-w-full box-border bg-gradient-to-r from-[#090D16] via-[#171C3A] to-[#261B4D] border border-white/10 text-white rounded-3xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-[0_18px_45px_rgba(9,13,22,0.5)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none -top-14 -right-10 absolute w-56 h-56 rounded-full bg-violet-500/25 blur-2xl"
              />
              <div className="relative z-10 min-w-0">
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
                  className="mt-3 inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold text-[#FDE68A] max-w-full"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums font-extrabold text-white">
                    {formatDownloadCount(downloadCount, language)}
                  </span>
                  <span className="break-words">{copy.downloadsCountLabel}</span>
                </div>
              </div>

              <div className="relative z-10 self-start lg:self-auto w-full lg:w-auto min-w-0">
                {/* Mode Switcher Tab: Marriage Biodata | Job Resume */}
                <div
                  role="tablist"
                  aria-label={copy.navMode}
                  data-preserve-light="true"
                  className="inline-flex flex-wrap sm:flex-nowrap p-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl w-full sm:w-auto gap-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'marriage'}
                    onClick={() => handleModeSwitch('marriage')}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                      mode === 'marriage'
                        ? 'bg-white text-[#1E40AF] shadow-sm'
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
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                      mode === 'job'
                        ? 'bg-white text-[#1E40AF] shadow-sm'
                        : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 text-indigo-500 shrink-0" aria-hidden="true" />
                    <span className="truncate">{copy.jobTab}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 110 Templates Selector */}
            <TemplateSelector
              selectedTemplate={templateId}
              mode={mode}
              language={language}
              uiLang={uiLang}
              isPro={proActive}
              onSelectTemplate={setTemplateId}
              onOpenProModal={() => openProModal('monthly')}
              resumeCustomization={resumeCustomization}
              onChangeResumeCustomization={setResumeCustomization}
              marriageData={marriageData}
              jobData={jobData}
            />

            {/* Mobile / Tablet Pane Toggle */}
            <div className="lg:hidden flex items-center p-1 bg-indigo-100/80 dark:bg-[#151B2E]/90 border border-indigo-200/75 dark:border-white/10 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => setMobilePane('editor')}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  mobilePane === 'editor'
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-[#1E40AF] dark:hover:text-cyan-300'
                }`}
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                {copy.mobileFormTab}
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  mobilePane === 'preview'
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-[#1E40AF] dark:hover:text-cyan-300'
                }`}
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                {copy.mobilePreviewTab}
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

              {/* Right Column: Live A4 Preview & Download Actions */}
              <div
                id="preview-panel"
                className={`min-w-0 lg:col-span-7 lg:sticky lg:top-20 space-y-4 ${
                  mobilePane === 'preview' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Download Action Bar */}
                <div className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 rounded-2xl border border-indigo-200/80 dark:border-white/10 shadow-[0_8px_24px_rgba(30,64,175,0.06)] p-4 sm:p-5 space-y-3">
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
                    <button
                      type="button"
                      onClick={() => void handleDownloadHd('promo_code')}
                      disabled={isExportingHd}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer shadow-xs disabled:opacity-60"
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
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadSample}
                        disabled={isExportingSample}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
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
                        onClick={handleOpenHdModal}
                        disabled={isExportingHd}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer shadow-xs disabled:opacity-60"
                      >
                        {isExportingHd ? (
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        ) : proActive || singleCredits > 0 ? (
                          <Crown className="w-4 h-4 shrink-0" />
                        ) : (
                          <QrCode className="w-4 h-4 shrink-0" />
                        )}
                        <span>
                          {proActive || singleCredits > 0
                            ? copy.headerDownloadCta
                            : copy.hdPdfBtn}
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
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            !proActive || resumeWatermarkEnabled
                              ? 'translate-x-6'
                              : 'translate-x-1'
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
                      onRate={() => {
                        setFeedbackInitialToolId(
                          activeRoute === '/resume-maker' ? 'resume-maker' : 'biodata-maker'
                        );
                        setIsFeedbackModalOpen(true);
                      }}
                    />
                  )}
                </div>

                {/* Scaled Live A4 Viewport Container */}
                <div className="bg-indigo-100/70 dark:bg-[#0B0F19]/85 rounded-2xl border border-indigo-200/80 dark:border-white/10 p-3 sm:p-5">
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
                        className="shadow-xl origin-top-left"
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
                          marriageData={marriageData}
                          jobData={jobData}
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

            {/* AdSense Slot + How to Use + 5 FAQs for Biodata / Resume Maker */}
            <ToolSeoSection
              route={activeRoute}
              uiLang={uiLang}
              isPro={proActive}
              onOpenProModal={() => openProModal('monthly')}
            />
          </div>
        )}
        </Suspense>
      </main>

      {/* SadhanBox Footer Trust Bar, Legal Navigation & Quick FAQs */}
      <footer
        lang={uiLang}
        dir="ltr"
        className="w-full max-w-full box-border border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19]/90 backdrop-blur-xl mt-12"
      >
        {/* 4-Column Trust Strip */}
        <div className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111827]/70">
          <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 box-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 text-violet-500 dark:text-violet-400" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  Trusted by Creators
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Students, Designers &amp; Pros
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 text-amber-500 dark:text-amber-400 fill-amber-400/30" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate tabular-nums">
                  4.8/5 Rating
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Verified Community Score
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  Your Data is Safe &amp; Secure
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Zero Server Storage
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  Fast Browser Processing
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Instant Local Exports
                </div>
              </div>
            </div>
          </div>
        </div>

        <SeoGuideFooter
          uiLang={uiLang}
          onNavigate={navigateTo}
          onOpenFeedbackModal={() => {
            setFeedbackInitialToolId('general');
            setIsFeedbackModalOpen(true);
          }}
        />
        <div className="border-t border-slate-200 dark:border-white/10 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs font-medium text-slate-600 dark:text-slate-400 box-border">
          <span>© 2026 SadhanBox. All rights reserved.</span>
          <button
            type="button"
            onClick={() => void downloadBrandLogoPng()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-[#1E40AF] dark:text-cyan-300 bg-indigo-50/70 dark:bg-[#151B2E] hover:bg-indigo-100/80 dark:hover:bg-white/10 border border-indigo-200/80 dark:border-white/10 rounded-full transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#1E40AF] dark:text-cyan-300" aria-hidden="true" />
            <span>Download Logo (PNG)</span>
          </button>
        </div>
      </footer>

      {/* Mobile History Sheet (triggered from Mobile Bottom Nav History tab) */}
      {isHistorySheetOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Recent Tool History"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsHistorySheetOpen(false);
          }}
        >
          <div className="w-full rounded-t-3xl bg-white dark:bg-[#151B2E] border-t border-slate-200 dark:border-white/10 p-4 pb-20 space-y-3 shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-500 dark:text-cyan-300" aria-hidden="true" />
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Recently Used Tools
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {recentToolRoutes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearRecentToolRoutes();
                      setRecentToolRoutes([]);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsHistorySheetOpen(false)}
                  aria-label="Close history"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {recentToolRoutes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                No recent tools yet. Open any tool to pin it here for quick mobile access.
              </div>
            ) : (
              <div className="space-y-2">
                {recentToolRoutes.map((route) => {
                  const tool = TOOL_CATALOG.find((t) => t.route === route);
                  if (!tool) return null;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => navigateTo(tool.route)}
                      className="w-full min-h-[48px] flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#0B0F19]/80 border border-slate-200 dark:border-white/10 hover:border-violet-500/50 text-left cursor-pointer"
                    >
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg}`}>
                        {NAV_TOOL_ICONS[tool.id]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {tool.title[uiLang]}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {tool.metaLabel[uiLang]}
                        </div>
                      </div>
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Profile & Studio Settings Sheet */}
      {isProfileSheetOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Profile and Studio Settings"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsProfileSheetOpen(false);
          }}
        >
          <div className="w-full rounded-t-3xl bg-white dark:bg-[#151B2E] border-t border-slate-200 dark:border-white/10 p-4 pb-20 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white shrink-0">
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    SadhanBox AI Studio
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-cyan-300">
                    100% Free Until Jan 1, 2027 · 2 Free Demo Credits (GPU Tools)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileSheetOpen(false)}
                aria-label="Close profile menu"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19]/80 border border-slate-200 dark:border-white/10 p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Appearance</span>
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                aria-pressed={theme === 'dark'}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#151B2E] text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Switch to Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    <span>Switch to Dark</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 px-1">
                <Globe className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-300" aria-hidden="true" />
                <span>Language ({activeLangOption.nativeName})</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {UI_LANGUAGE_OPTIONS.map((item) => {
                  const active = uiLang === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        handleUiLangChange(item.code);
                        setIsProfileSheetOpen(false);
                      }}
                      className={`min-h-[40px] flex items-center justify-between gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-600/20 border-violet-500/60 text-violet-700 dark:text-cyan-300'
                          : 'bg-slate-50 dark:bg-[#0B0F19]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate">{item.nativeName}</span>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsProfileSheetOpen(false);
                  setFeedbackInitialToolId('general');
                  setIsFeedbackModalOpen(true);
                }}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold cursor-pointer"
              >
                Rate &amp; Give Feedback
              </button>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <button type="button" onClick={() => navigateTo('/about')} className="hover:underline cursor-pointer">
                  {s.footerAbout}
                </button>
                <button type="button" onClick={() => navigateTo('/contact')} className="hover:underline cursor-pointer">
                  {s.footerContact}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Mobile Bottom Navigation Bar (Visible on mobile screens <768px only) */}
      <nav
        lang={uiLang}
        dir="ltr"
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B0F19]/92 backdrop-blur-xl border-t border-slate-200/90 dark:border-white/10 md:hidden pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(9,13,22,0.35)]"
      >
        <div className="grid grid-cols-4 items-center h-16">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-bold transition-colors ${
              activeRoute === '/' && !isHistorySheetOpen && !isProfileSheetOpen
                ? 'text-violet-600 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Home
              className={`w-5 h-5 shrink-0 ${activeRoute === '/' ? 'fill-current/15' : ''}`}
              aria-hidden="true"
            />
            <span>Home</span>
          </a>

          <button
            type="button"
            onClick={() => navigateToHomeSection('all-tools-grid')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-bold transition-colors cursor-pointer ${
              activeRoute !== '/' && !isHistorySheetOpen && !isProfileSheetOpen
                ? 'text-violet-600 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-violet-500 dark:hover:text-cyan-300'
            }`}
          >
            <LayoutGrid className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tools</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsProfileSheetOpen(false);
              setIsHistorySheetOpen((prev) => !prev);
            }}
            aria-expanded={isHistorySheetOpen}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-bold transition-colors cursor-pointer ${
              isHistorySheetOpen
                ? 'text-violet-600 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-violet-500 dark:hover:text-cyan-300'
            }`}
          >
            <History className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsHistorySheetOpen(false);
              setIsProfileSheetOpen((prev) => !prev);
            }}
            aria-expanded={isProfileSheetOpen}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-bold transition-colors cursor-pointer ${
              isProfileSheetOpen
                ? 'text-violet-600 dark:text-cyan-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-violet-500 dark:hover:text-cyan-300'
            }`}
          >
            <User className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Profile</span>
          </button>
        </div>
      </nav>

      {/* Offscreen Unscaled Capture Nodes for Crisp 1:1 A4 PDF Export */}
      <Suspense fallback={null}>
        {isBiodataOrResumeRoute && (
          <>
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
                marriageData={marriageData}
                jobData={jobData}
                showWatermark={mode === 'job' && proActive ? resumeWatermarkEnabled : true}
                watermarkText={mode === 'job' && proActive ? 'SadhanBox' : undefined}
                resumeCustomization={resumeCustomization}
              />
            </div>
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
                marriageData={marriageData}
                jobData={jobData}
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
              />
            </div>
          </>
        )}
      </Suspense>

      <Suspense fallback={null}>
        {!IS_FREE_PROMO_ACTIVE && (
          <>
            {/* Promo Code Popup for HD PDF Download */}
            {isPromoModalOpen && (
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
                  openProModal('monthly');
                }}
              />
            )}

            {/* Pro Pricing & Checkout Modal (₹0 Free, ₹49 30-Day Pro Pass, ₹299 1-Year Pro Pass via Razorpay) */}
            {isProModalOpen && (
              <ProPricingModal
                isOpen={isProModalOpen}
                uiLang={uiLang}
                initialPlan={proModalInitialPlan}
                onClose={() => setIsProModalOpen(false)}
                onPaymentActivated={() => {
                  setIsProModalOpen(false);
                  setProStatusModalMode('activated');
                }}
              />
            )}

            {/* Pro Pass Activated / Active Status Modal (Plan Expiry Date & Copyable Recovery Key) */}
            {proStatusModalMode !== null && (
              <ProStatusModal
                isOpen={proStatusModalMode !== null}
                mode={proStatusModalMode ?? 'status'}
                uiLang={uiLang}
                onClose={() => setProStatusModalMode(null)}
              />
            )}
          </>
        )}

        {/* User Reviews & Feedback Modal */}
        {isFeedbackModalOpen && (
          <FeedbackReviewModal
            isOpen={isFeedbackModalOpen}
            uiLang={uiLang}
            initialToolId={feedbackInitialToolId}
            onClose={() => setIsFeedbackModalOpen(false)}
            onReviewSubmitted={(updatedReviews) => setUserReviews(updatedReviews)}
          />
        )}
      </Suspense>
    </div>
  );
}
