import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Briefcase,
  Cake,
  Calculator,
  Check,
  Clock,
  Contact,
  Cpu,
  Crown,
  Download,
  Eraser,
  ExternalLink,
  FileCheck2,
  FileDown,
  Files,
  Globe,
  Heart,
  History,
  Home,
  IdCard,
  LayoutGrid,
  Mail,
  Menu,
  Moon,
  PartyPopper,
  PenTool,
  QrCode,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Stamp,
  Star,
  Sun,
  Trash2,
  Type,
  User,
  UserSquare2,
  Users,
  X,
} from 'lucide-react';
import { SeoGuideFooter } from './components/SeoGuideFooter';
import type { SelectedCheckoutPlan } from './components/ProPricingModal';
import type { ProStatusModalMode } from './components/ProStatusModal';
import type { PendingPhotoTransfer } from './components/tools/BiodataResumeWorkspace';

const HomePage = lazy(() =>
  import('./components/HomePage').then((m) => ({ default: m.HomePage }))
);
const BiodataResumeWorkspace = lazy(() =>
  import('./components/tools/BiodataResumeWorkspace').then((m) => ({
    default: m.BiodataResumeWorkspace,
  }))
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
const VisitingCardMakerTool = lazy(() =>
  import('./components/tools/VisitingCardMakerTool').then((m) => ({
    default: m.VisitingCardMakerTool,
  }))
);
const WatermarkAdderTool = lazy(() =>
  import('./components/tools/WatermarkAdderTool').then((m) => ({ default: m.WatermarkAdderTool }))
);
const WordCounterTypingTool = lazy(() =>
  import('./components/tools/WordCounterTypingTool').then((m) => ({
    default: m.WordCounterTypingTool,
  }))
);
import { ensureLanguageFontLoaded, getLanguageMeta } from './utils/languageFonts';
import { trackGa4PageView } from './utils/gtm';
import {
  fetchDownloadCount,
  getInitialDownloadCount,
  incrementDownloadCount,
} from './utils/downloadCounter';
import { useProStatus } from './context/ProContext';
import { IS_FREE_PROMO_ACTIVE } from './utils/proState';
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
import {
  PartialUiMap,
  UI_LANGUAGE_OPTIONS,
  UiLang,
  getInitialUiLang,
  getSiteStrings,
  pickLocalized,
  saveUiLang,
} from './utils/siteI18n';
import { FEEDBACK_MODAL_EVENT, UserReview, loadSavedUserReviews } from './utils/userReviews';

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

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  return normalizeAppRoute(window.location.pathname);
}

function isSocialInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram/i.test(ua);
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
  const [pendingPhotoTransfer, setPendingPhotoTransfer] = useState<PendingPhotoTransfer | null>(
    null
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
  const uiLangMeta = getLanguageMeta(uiLang);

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
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    setIsToolsMenuOpen(false);
    setIsQuickMenuOpen(false);
    setIsHistorySheetOpen(false);
    setIsProfileSheetOpen(false);
    setActiveRoute(nextRoute);
    if (TOOL_CATALOG.some((t) => t.route === nextRoute)) {
      setRecentToolRoutes(recordRecentToolRoute(nextRoute as ToolRoute));
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openProModal = useCallback((initialPlan: SelectedCheckoutPlan = 'monthly') => {
    setProModalInitialPlan(initialPlan);
    setIsProModalOpen(true);
  }, []);

  // Update HTML lang, font stack, and dynamically load route SEO metadata without bloating initial JS
  useEffect(() => {
    if (!isBiodataOrResumeRoute) {
      document.documentElement.lang = uiLang;
      document.documentElement.dir = 'ltr';
    }
    document.body.style.fontFamily = uiLangMeta.fontStack;
    void ensureLanguageFontLoaded(uiLang);

    let cancelled = false;
    void import('./utils/toolSeoContent').then(({ getRouteJsonLd, getRouteSeoMeta }) => {
      if (cancelled) return;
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
    });

    return () => {
      cancelled = true;
    };
  }, [activeRoute, isBiodataOrResumeRoute, uiLang, uiLangMeta.fontStack]);

  // Send GA4 page_view event whenever the user visits or navigates to any route
  useEffect(() => {
    trackGa4PageView(activeRoute, document.title);
  }, [activeRoute]);

  const handleToolDownload = useCallback(() => {
    void incrementDownloadCount().then(setDownloadCount);
  }, []);

  const handleUiLangChange = (nextUiLang: UiLang) => {
    setUiLang(nextUiLang);
    saveUiLang(nextUiLang);
  };

  const handleUsePhotoInMaker = useCallback(
    (dataUrl: string, target: 'biodata' | 'resume') => {
      setPendingPhotoTransfer({ dataUrl, target, nonce: Date.now() });
      navigateTo(target === 'biodata' ? '/biodata-maker' : '/resume-maker');
    },
    [navigateTo]
  );

  const handleConsumePhotoTransfer = useCallback(() => {
    setPendingPhotoTransfer(null);
  }, []);

  const bannerStrings = pickLocalized(IN_APP_BANNER_COPY, uiLang);
  const activeLangOption =
    UI_LANGUAGE_OPTIONS.find((item) => item.code === uiLang) || UI_LANGUAGE_OPTIONS[0];

  return (
    <div
      dir="ltr"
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
              100% Free · All {TOOL_CATALOG.length} Browser-Private Utility Tools · Zero Uploads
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
        className="sadhan-header-surface w-full max-w-full box-border bg-white dark:bg-[#0B0F19] border-b border-slate-200 dark:border-white/10 sticky top-0 z-30"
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
                                {(!IS_FREE_PROMO_ACTIVE && tool.isProOnly) && (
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
                  20 Free Browser Utility Tools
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

          {/* Right: Light/Dark Theme Toggle + 100% Free CTA + Quick Settings */}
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
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white border border-white/20 px-2.5 sm:px-3.5 py-1.5 text-[10px] sm:text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200 shrink-0" aria-hidden="true" />
              <span>100% Free</span>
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
            <div className="p-8 text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
              Loading...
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

        {isLegalRoute(activeRoute) && (
          <LegalPageView
            route={activeRoute}
            uiLang={uiLang}
            onBackHome={() => navigateTo('/')}
          />
        )}

        {/* Marriage Biodata Maker & Resume Maker Workspace (Route-Level Lazy Loaded) */}
        {(activeRoute === '/biodata-maker' || activeRoute === '/resume-maker') && (
          <BiodataResumeWorkspace
            activeRoute={activeRoute}
            uiLang={uiLang}
            proActive={proActive}
            singleCredits={singleCredits}
            downloadCount={downloadCount}
            pendingPhotoTransfer={pendingPhotoTransfer}
            onConsumePhotoTransfer={handleConsumePhotoTransfer}
            onConsumeSingleCredit={consumeSingleCredit}
            onNavigate={navigateTo}
            onOpenProModal={() => openProModal('monthly')}
            onOpenFeedbackModal={(toolId) => {
              setFeedbackInitialToolId(toolId);
              setIsFeedbackModalOpen(true);
            }}
            onToolDownload={handleToolDownload}
          />
        )}
        </Suspense>
      </main>

      {/* SadhanBox Footer Trust Bar, Legal Navigation & Quick FAQs */}
      <footer
        lang={uiLang}
        dir="ltr"
        className="w-full max-w-full box-border border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19] mt-12"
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
          className="fixed inset-0 z-50 md:hidden flex items-end bg-slate-950/75"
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
          className="fixed inset-0 z-50 md:hidden flex items-end bg-slate-950/75"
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
                    SadhanBox Utility Toolkit
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-cyan-300">
                    100% Free · All {TOOL_CATALOG.length} Client-Side Tools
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
        className="fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#0B0F19] border-t border-slate-200 dark:border-white/10 md:hidden pb-[env(safe-area-inset-bottom)]"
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

      <Suspense fallback={null}>
        {!IS_FREE_PROMO_ACTIVE && (
          <>
            {/* Pro Pricing & Checkout Modal */}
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
