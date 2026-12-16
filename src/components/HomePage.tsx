import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Cake,
  Calculator,
  ChevronDown,
  ChevronRight,
  Clock,
  Contact,
  Eraser,
  FileCheck2,
  FileDown,
  Files,
  Flame,
  Heart,
  HelpCircle,
  IdCard,
  Image as ImageIcon,
  LayoutGrid,
  PartyPopper,
  PenTool,
  Plus,
  QrCode,
  ReceiptText,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trash2,
  Type,
  UserSquare2,
  Wrench,
  X,
} from 'lucide-react';
import { useProStatus } from '../context/ProContext';
import { AdSlot } from './AdSlot';
import { UserReviewsSection } from './UserReviewsSection';
import { WhatsAppShareBar } from './tools/WhatsAppShareBar';
import { AppRoute, TOOL_CATALOG, ToolCatalogItem, ToolRoute } from '../utils/routes';
import { formatDownloadCount } from '../utils/downloadCounter';
import { prefetchRoute } from '../utils/prefetchRoute';
import { clearRecentToolRoutes } from '../utils/recentTools';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../utils/siteI18n';
import { UserReview } from '../utils/userReviews';

interface HomePageProps {
  uiLang: UiLang;
  isPro?: boolean;
  downloadCount: number;
  recentToolRoutes: ToolRoute[];
  onClearRecentTools: () => void;
  userReviews: UserReview[];
  onNavigate: (route: AppRoute) => void;
  onOpenProModal: () => void;
  onOpenFeedbackModal: () => void;
}

type CategoryKey =
  | 'all'
  | 'biodata-career'
  | 'pdf-billing'
  | 'image-tools'
  | 'utility';

interface CategoryDefinition {
  key: Exclude<CategoryKey, 'all'>;
  label: string;
  subtitle: string;
  iconBgClass: string;
  accentBorderClass: string;
  iconNode: React.ReactNode;
  toolIds: string[];
}

const CATEGORY_CARDS: CategoryDefinition[] = [
  {
    key: 'biodata-career',
    label: 'Biodata & Cards',
    subtitle: 'Biodata, Resume & Invites',
    iconBgClass: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-rose-500/30',
    accentBorderClass: 'hover:border-rose-500/60 dark:hover:border-rose-400/60',
    iconNode: <Heart className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'biodata-maker',
      'resume-maker',
      'visiting-card-maker',
      'invitation-card-maker',
    ],
  },
  {
    key: 'pdf-billing',
    label: 'PDF & Billing',
    subtitle: 'PDF, Scan & GST Invoice',
    iconBgClass: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/30',
    accentBorderClass: 'hover:border-cyan-500/60 dark:hover:border-cyan-400/60',
    iconNode: <Files className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'pdf-tools',
      'pdf-compressor',
      'pdf-to-jpg-scanner',
      'id-card-print',
      'gst-invoice-maker',
      'rent-receipt-generator',
    ],
  },
  {
    key: 'image-tools',
    label: 'Image & Photo',
    subtitle: 'Cutout, Passport & KB Resize',
    iconBgClass: 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-violet-500/30',
    accentBorderClass: 'hover:border-violet-500/60 dark:hover:border-violet-400/60',
    iconNode: <ImageIcon className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'background-remover',
      'image-compressor',
      'passport-photo-maker',
      'signature-resize',
      'image-converter',
      'watermark-adder',
    ],
  },
  {
    key: 'utility',
    label: 'QR & Calculators',
    subtitle: 'UPI QR, GST/EMI, Age & Typing',
    iconBgClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/30',
    accentBorderClass: 'hover:border-emerald-500/60 dark:hover:border-emerald-400/60',
    iconNode: <Wrench className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'qr-generator',
      'gst-emi-calculator',
      'age-calculator',
      'word-counter-typing',
    ],
  },
];

const POPULAR_TOOLS_META: {
  id: string;
  badge: string;
  tileBgClass: string;
  tileIcon: React.ReactNode;
}[] = [
  {
    id: 'biodata-maker',
    badge: 'Most Popular',
    tileBgClass: 'bg-gradient-to-br from-pink-500 to-rose-600',
    tileIcon: <Heart className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'resume-maker',
    badge: 'Career Ready',
    tileBgClass: 'bg-gradient-to-br from-blue-600 to-indigo-600',
    tileIcon: <Briefcase className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'gst-invoice-maker',
    badge: 'Business Billing',
    tileBgClass: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    tileIcon: <FileCheck2 className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'pdf-tools',
    badge: 'Merge & Split',
    tileBgClass: 'bg-gradient-to-br from-amber-500 to-orange-600',
    tileIcon: <Files className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'background-remover',
    badge: 'HD Cutout',
    tileBgClass: 'bg-gradient-to-br from-violet-600 to-indigo-600',
    tileIcon: <Eraser className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'image-compressor',
    badge: 'Exam KB Ready',
    tileBgClass: 'bg-gradient-to-br from-cyan-500 to-blue-600',
    tileIcon: <FileDown className="w-5 h-5 text-white" aria-hidden="true" />,
  },
];

const TOOL_ICONS: Record<string, React.ReactNode> = {
  'biodata-maker': <Heart className="w-5 h-5 text-rose-500 dark:text-rose-400" aria-hidden="true" />,
  'resume-maker': <Briefcase className="w-5 h-5 text-blue-500 dark:text-blue-400" aria-hidden="true" />,
  'background-remover': <Eraser className="w-5 h-5 text-violet-500 dark:text-violet-400" aria-hidden="true" />,
  'pdf-tools': <Files className="w-5 h-5 text-amber-500 dark:text-amber-400" aria-hidden="true" />,
  'image-compressor': <FileDown className="w-5 h-5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />,
  'qr-generator': <QrCode className="w-5 h-5 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />,
  'age-calculator': <Cake className="w-5 h-5 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />,
  'passport-photo-maker': <UserSquare2 className="w-5 h-5 text-sky-500 dark:text-sky-400" aria-hidden="true" />,
  'signature-resize': <PenTool className="w-5 h-5 text-teal-500 dark:text-teal-400" aria-hidden="true" />,
  'rent-receipt-generator': <ReceiptText className="w-5 h-5 text-orange-500 dark:text-orange-400" aria-hidden="true" />,
  'gst-emi-calculator': <Calculator className="w-5 h-5 text-purple-500 dark:text-purple-400" aria-hidden="true" />,
  'image-converter': <ArrowLeftRight className="w-5 h-5 text-pink-500 dark:text-pink-400" aria-hidden="true" />,
  'word-counter-typing': <Type className="w-5 h-5 text-lime-600 dark:text-lime-400" aria-hidden="true" />,
  'watermark-adder': <Stamp className="w-5 h-5 text-amber-500 dark:text-amber-400" aria-hidden="true" />,
  'pdf-compressor': <FileDown className="w-5 h-5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />,
  'id-card-print': <IdCard className="w-5 h-5 text-sky-500 dark:text-sky-400" aria-hidden="true" />,
  'invitation-card-maker': <PartyPopper className="w-5 h-5 text-rose-500 dark:text-rose-400" aria-hidden="true" />,
  'gst-invoice-maker': <FileCheck2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />,
  'pdf-to-jpg-scanner': <ScanLine className="w-5 h-5 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />,
  'visiting-card-maker': <Contact className="w-5 h-5 text-sky-500 dark:text-sky-400" aria-hidden="true" />,
};

const HOME_FAQS_BY_LANG: PartialUiMap<{
  title: string;
  overviewTitle: string;
  items: { q: string; a: string }[];
}> = {
  en: {
    title: 'Frequently Asked Questions',
    overviewTitle: 'Complete Directory of All 20 SadhanBox Utility Tools',
    items: [
      {
        q: 'Are SadhanBox tools safe and private? Is my data uploaded to any server?',
        a: 'All 20 utility tools on SadhanBox run 100% locally inside your browser (Client-Side). Your photos, PDFs, ID cards, GST invoices, marriage biodata, and resumes never leave your device.',
      },
      {
        q: 'Are all 20 tools on SadhanBox free to use?',
        a: 'Yes! All 20 tools on SadhanBox—including Marathi & English Biodata Maker, Resume Maker, GST Invoice Maker, PDF Merge/Split/Compress, Background Remover, Image Compressor, QR Generator, and Calculators—are 100% Free with zero sign-up.',
      },
      {
        q: 'How can I compress a photo to 20KB or 50KB for MPSC or UPSC forms?',
        a: 'Open Image Compressor or Signature Resize, upload your photo or signature, pick 20 KB or 50 KB (or type any custom KB target), and download an image strictly under your chosen size.',
      },
      {
        q: 'How do I merge, compress, or split PDF files without installing software?',
        a: 'Open PDF Tools, PDF Compressor, or PDF to JPG & Scan Cleaner, upload your PDFs or photos, reorder pages or choose a KB target, and download the generated PDF directly in your browser.',
      },
    ],
  },
  mr: {
    title: 'वारंवार विचारले जाणारे प्रश्न',
    overviewTitle: 'SadhanBox वरील सर्व २० साधनांची माहिती',
    items: [
      {
        q: 'SadhanBox वरील टूल्स सुरक्षित आहेत का? माझा डेटा सर्व्हरवर सेव्ह होतो का?',
        a: 'SadhanBox वरील सर्व २० साधने १००% तुमच्या ब्राउझरमध्ये चालतात. तुमचे फोटो, PDF फाईल्स, आधार/पॅन कार्ड्स, GST बिले, लग्नाचा बायोडाटा किंवा रेझ्युमे कोणत्याही सर्व्हरवर अपलोड होत नाहीत.',
      },
      {
        q: 'सर्व २० युटिलिटी साधने मोफत आहेत का?',
        a: 'होय! सर्व २० साधने १००% मोफत आहेत—लॉगिन किंवा साइन-अपची कोणतीही गरज नाही.',
      },
      {
        q: 'MPSC / UPSC फॉर्मसाठी फोटो 20KB किंवा 50KB मध्ये कसा कॉम्प्रेस करायचा?',
        a: 'Image Compressor किंवा Signature Resize टूल उघडून फोटो अपलोड करा, 20 KB किंवा 50 KB निवडा आणि लगेच डाउनलोड करा.',
      },
      {
        q: 'PDF एकत्र (Merge) किंवा कॉम्प्रेस कशी करावी?',
        a: 'PDF टूल्स किंवा PDF कॉम्प्रेसर उघडून फाईल्स निवडा आणि काही सेकंदांत नवीन PDF डाउनलोड करा.',
      },
    ],
  },
  hi: {
    title: 'अक्सर पूछे जाने वाले प्रश्न',
    overviewTitle: 'SadhanBox के सभी २० टूल्स की जानकारी',
    items: [
      {
        q: 'क्या SadhanBox के टूल्स सुरक्षित हैं? क्या मेरा डेटा सर्वर पर सेव होता है?',
        a: 'SadhanBox के सभी २० टूल्स १००% आपके ब्राउज़र में चलते हैं। आपकी फोटो, PDF फाइलें, आधार/पैन कार्ड, GST बिल, शादी का बायोडाटा या रिज्यूमे किसी भी सर्वर पर अपलोड नहीं होता।',
      },
      {
        q: 'क्या सभी २० ऑनलाइन यूटिलिटी टूल्स मुफ्त हैं?',
        a: 'हां! सभी २० टूल्स बिना साइन-अप के १००% मुफ्त हैं।',
      },
      {
        q: 'MPSC / UPSC फॉर्म के लिए फोटो 20KB या 50KB में कैसे कंप्रेस करें?',
        a: 'Image Compressor या Signature Resize खोलें, फोटो अपलोड करें, 20 KB या 50 KB चुनें और तुरंत डाउनलोड करें।',
      },
      {
        q: 'बिना सॉफ्टवेयर के PDF मर्ज या कंप्रेस कैसे करें?',
        a: 'PDF Tools या PDF Compressor खोलें, फाइलें चुनें और कुछ सेकंड में नई PDF डाउनलोड करें।',
      },
    ],
  },
};

export const HomePage: React.FC<HomePageProps> = ({
  uiLang,
  downloadCount,
  recentToolRoutes,
  onClearRecentTools,
  userReviews,
  onNavigate,
  onOpenProModal,
  onOpenFeedbackModal,
}) => {
  const { isPro } = useProStatus();
  const s = getSiteStrings(uiLang);
  const faqPack = pickLocalized(HOME_FAQS_BY_LANG, uiLang);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');

  const scrollToToolsGrid = () => {
    const el = document.getElementById('all-tools-grid');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategorySelect = (key: CategoryKey, shouldScroll = false) => {
    setSelectedCategory(key);
    if (shouldScroll) {
      window.setTimeout(scrollToToolsGrid, 60);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToToolsGrid();
  };

  const activeCategoryObj = useMemo(
    () => CATEGORY_CARDS.find((c) => c.key === selectedCategory) || null,
    [selectedCategory]
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOL_CATALOG.filter((tool: ToolCatalogItem) => {
      if (selectedCategory !== 'all' && activeCategoryObj) {
        if (!activeCategoryObj.toolIds.includes(tool.id)) {
          return false;
        }
      }
      if (!q) return true;
      const searchable = [
        tool.title[uiLang],
        tool.title.en,
        tool.title.mr,
        tool.title.hi,
        tool.shortDesc[uiLang],
        tool.shortDesc.en,
        tool.metaLabel[uiLang],
        tool.id,
        tool.route,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [activeCategoryObj, searchQuery, selectedCategory, uiLang]);

  const popularTools = useMemo(
    () =>
      POPULAR_TOOLS_META.map((meta) => {
        const item = TOOL_CATALOG.find((t) => t.id === meta.id);
        return item ? { ...meta, tool: item } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null),
    []
  );

  const recentToolsList = useMemo(
    () =>
      recentToolRoutes
        .map((route) => TOOL_CATALOG.find((t) => t.route === route))
        .filter((t): t is ToolCatalogItem => Boolean(t))
        .slice(0, 4),
    [recentToolRoutes]
  );

  const isFiltering = selectedCategory !== 'all' || searchQuery.trim().length > 0;

  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-full box-border">
      {/* 1. Dark AI Studio Hero Banner */}
      <div className="w-full sm:max-w-7xl sm:mx-auto sm:px-6 sm:pt-5">
        <section className="w-full overflow-hidden rounded-b-[28px] sm:rounded-3xl bg-gradient-to-br from-[#090D16] via-[#11182E] to-[#1E1B4B] border-b sm:border border-white/10 text-white px-4 pt-6 pb-7 sm:p-8 lg:p-10 shadow-md">
          <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600/30 to-cyan-500/25 border border-cyan-400/35 px-2.5 py-1 text-cyan-200">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
                <span>100% Free</span>
              </span>
              <span className="text-slate-300 text-[11px] sm:text-xs font-medium">
                100% Browser-Private · Zero Server Uploads · Instant Output
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white leading-[1.14] tracking-tight text-balance">
              Work Smarter with{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
                SadhanBox Free Toolkit
              </span>
            </h1>

            <p className="text-xs sm:text-base font-medium text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {TOOL_CATALOG.length} fast, 100% browser-private utility tools for Marathi &amp; English Biodata, Resume, GST Invoices, PDF Merge/Split/Compress, Background Removal, Image Compression, QR Codes &amp; Calculators.
            </p>

            {/* Primary CTA + Quick Action */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToToolsGrid}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <span>Explore All {TOOL_CATALOG.length} Tools</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onMouseEnter={() => prefetchRoute('/biodata-maker')}
                onTouchStart={() => prefetchRoute('/biodata-maker')}
                onClick={() => onNavigate('/biodata-maker')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
                <span>Create Biodata Free</span>
              </button>
            </div>

            {/* Search Input inside Hero */}
            <form onSubmit={handleSearchSubmit} className="w-full max-w-xl mx-auto">
              <div className="flex items-center gap-2 rounded-2xl bg-[#0B0F19] p-1.5 pl-3.5 border border-white/15 focus-within:border-cyan-400/70 focus-within:ring-2 focus-within:ring-cyan-400/20">
                <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <label htmlFor="home-tool-search" className="sr-only">
                  Search across all {TOOL_CATALOG.length} browser utility tools
                </label>
                <input
                  id="home-tool-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${TOOL_CATALOG.length} tools (Biodata, Resume, GST Invoice, PDF, Compressor, QR...)`}
                  className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none py-1.5"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search tools"
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                >
                  <span>Search</span>
                </button>
              </div>

              {searchQuery.trim().length > 0 && (
                <div className="mt-2 px-1 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-2">
                  <span>
                    Found {filteredTools.length} matching tool{filteredTools.length === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={scrollToToolsGrid}
                    className="underline hover:text-white cursor-pointer"
                  >
                    Jump to results ↓
                  </button>
                </div>
              )}
            </form>

            {/* Clean Single-Row Trust Bar (No pill spam) */}
            <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-300 border-t border-white/10">
              <div className="inline-flex items-center gap-1.5 font-bold text-white">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
                <span>{TOOL_CATALOG.length} Free Tools</span>
              </div>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <div className="inline-flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>100% Client-Side</span>
              </div>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <div className="inline-flex items-center gap-1.5 font-bold text-white">
                <Heart className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                <span>Made in India</span>
              </div>
              <span aria-hidden="true" className="hidden sm:inline text-white/25">
                ·
              </span>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {formatDownloadCount(downloadCount, uiLang)} {s.heroTrustDownloadsSuffix}
              </span>
            </div>
          </div>

          {/* Clickable WhatsApp AI Pack Banner */}
          <div className="w-full max-w-[680px] mx-auto mt-[28px] space-y-2.5 text-center">
            <a
              href="https://topmate.io/sadhanbox.in/2458798"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open SadhanBox 24/7 WhatsApp AI Sales & Appointment Assistant Complete Digital Pack on Topmate"
              className="block w-full rounded-[16px] overflow-hidden border border-emerald-400/40 shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out hover:scale-[1.015] hover:border-emerald-400/75 hover:shadow-[0_18px_46px_rgba(16,185,129,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80"
            >
              <img
                src="/whatsapp-ai-pack.jpg"
                alt="24/7 WhatsApp AI Sales and Appointment Assistant automating customer replies and Google Sheets lead capture"
                width={1360}
                height={829}
                loading="eager"
                decoding="async"
                className="block w-full h-auto"
              />
            </a>
            <div>
              <a
                href="/whatsapp-ai-sales-assistant"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/whatsapp-ai-sales-assistant');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-4 transition-colors"
              >
                <span>24/7 WhatsApp AI Sales &amp; Appointment Assistant — Full Details</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-9 box-border">
        {/* 2. Browse by Category — 2-col Mobile / 5-col Desktop */}
        <section id="browse-categories" className="w-full max-w-full space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shrink-0 shadow-xs">
                <LayoutGrid className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
              <h2 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white truncate">
                Explore by Tool Category
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleCategorySelect('all', true)}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-indigo-700 dark:text-cyan-300 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View All {TOOL_CATALOG.length}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {CATEGORY_CARDS.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleCategorySelect(cat.key, true)}
                  className={`group rounded-2xl bg-white dark:bg-[#151B2E] border p-3 sm:p-4 text-left flex items-center gap-3 transition-colors cursor-pointer shadow-xs ${
                    isActive
                      ? 'border-violet-500 ring-2 ring-violet-500/40 dark:border-cyan-400 dark:ring-cyan-400/30'
                      : `border-slate-200 dark:border-white/10 ${cat.accentBorderClass}`
                  }`}
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${cat.iconBgClass} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105`}
                  >
                    {cat.iconNode}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {cat.label}
                      </span>
                      <ChevronRight
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-violet-500 dark:group-hover:text-cyan-300 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {cat.toolIds.length} tools · {cat.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Complete Utility Directory with Filter Tabs */}
        <section id="all-tools-grid" className="w-full max-w-full space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                {activeCategoryObj ? (
                  <>
                    {activeCategoryObj.label}{' '}
                    <span className="text-indigo-600 dark:text-cyan-300 tabular-nums">
                      ({filteredTools.length})
                    </span>
                  </>
                ) : (
                  <>
                    All{' '}
                    <span className="bg-gradient-to-r from-violet-600 to-cyan-500 dark:from-cyan-300 dark:to-violet-400 bg-clip-text text-transparent">
                      SadhanBox Browser Utility
                    </span>{' '}
                    Tools
                  </>
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 break-words">
                {s.toolsGridSubheading}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isFiltering && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              )}
              <span className="text-xs font-bold text-indigo-700 dark:text-cyan-300 tabular-nums">
                {filteredTools.length} of {TOOL_CATALOG.length} Tools
              </span>
            </div>
          </div>

          {/* Horizontal Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter tools by category"
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => handleCategorySelect('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md'
                  : 'bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-violet-500/50'
              }`}
            >
              All Tools ({TOOL_CATALOG.length})
            </button>

            {CATEGORY_CARDS.map((cat) => {
              const selected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleCategorySelect(cat.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    selected
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md'
                      : 'bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-violet-500/50'
                  }`}
                >
                  {cat.label} ({cat.toolIds.length})
                </button>
              );
            })}
          </div>

          {/* Responsive 2-col Mobile / 4-to-5 col Desktop Tool Grid */}
          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151B2E]/90 p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                No tools matched &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold cursor-pointer"
              >
                <span>Show All {TOOL_CATALOG.length} Tools</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {filteredTools.map((tool) => (
                <article
                  key={tool.id}
                  className="group relative w-full max-w-full min-w-0 box-border text-left bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 dark:hover:border-violet-500/50 focus-within:ring-2 focus-within:ring-violet-500 rounded-2xl p-3 sm:p-4 flex flex-col justify-between gap-3 transition-colors hover:shadow-sm overflow-hidden"
                >
                  <div className="space-y-2.5 min-w-0 w-full">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg} dark:bg-white/5 dark:border-white/10`}
                      >
                        {TOOL_ICONS[tool.id]}
                      </div>

                      <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300/70 dark:border-emerald-400/30 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                        Free
                      </span>
                    </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-300 transition-colors leading-snug line-clamp-2 break-words">
                          <a
                            href={tool.route}
                            onMouseEnter={() => prefetchRoute(tool.route)}
                            onTouchStart={() => prefetchRoute(tool.route)}
                            onFocus={() => prefetchRoute(tool.route)}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(tool.route);
                            }}
                            className="after:absolute after:inset-0 focus:outline-none"
                          >
                            {tool.title[uiLang]}
                          </a>
                        </h3>

                        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 break-words">
                          {tool.shortDesc[uiLang]}
                        </p>
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      className="pt-1 flex items-center justify-between gap-1.5 rounded-xl bg-gradient-to-r from-violet-600/10 to-cyan-500/10 dark:from-violet-600/20 dark:to-cyan-500/20 group-hover:from-violet-600 group-hover:to-cyan-500 px-3 py-2 text-[11px] sm:text-xs font-extrabold text-violet-700 dark:text-cyan-300 group-hover:text-white transition-all w-full"
                    >
                      <span className="truncate">Try Now</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
              ))}
            </div>
          )}
        </section>

        {/* 4. Most Popular Spotlight */}
        <section className="w-full max-w-full space-y-3">
          <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#0E7490] border border-white/10 px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 text-white shadow-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 fill-amber-300" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-lg font-extrabold text-white truncate leading-tight">
                  Most Popular Tools
                </h2>
                <p className="text-[10px] sm:text-xs text-slate-300 truncate">
                  Most trusted everyday browser utilities — instant &amp; reliable
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCategorySelect('all', true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] sm:text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {popularTools.map(({ tool, badge, tileBgClass, tileIcon }) => (
              <article
                key={tool.id}
                className="group relative rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 hover:border-violet-500/50 p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3.5 transition-all shadow-xs hover:shadow-md"
              >
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${tileBgClass} flex items-center justify-center shrink-0 shadow-sm`}
                >
                  {tileIcon}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-violet-600 dark:text-cyan-300 uppercase tracking-wide">
                    {badge}
                  </span>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-300 transition-colors truncate">
                    <a
                      href={tool.route}
                      onMouseEnter={() => prefetchRoute(tool.route)}
                      onTouchStart={() => prefetchRoute(tool.route)}
                      onFocus={() => prefetchRoute(tool.route)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(tool.route);
                      }}
                      className="after:absolute after:inset-0 focus:outline-none"
                    >
                      {tool.title[uiLang]}
                    </a>
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                    {tool.shortDesc[uiLang]}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-cyan-500 group-hover:text-white flex items-center justify-center shrink-0 transition-all"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Free Access Promo & Recently Used Strip */}
        <section className="w-full max-w-full space-y-5">
          <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0E7490] border border-white/15 text-white px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shadow-sm">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
              <div
                aria-hidden="true"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shrink-0"
              >
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-xl font-extrabold text-white leading-tight">
                  All {TOOL_CATALOG.length} Tools — 100% Free
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5">
                  100% browser-private processing on your device — zero sign-up, zero watermarks, zero server errors.
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={scrollToToolsGrid}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shadow-md"
              >
                Start Creating Free →
              </button>
            </div>
          </div>

          {/* Recently Used Tools Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-violet-600 dark:text-cyan-300" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white truncate leading-tight">
                    Recently Used
                  </h2>
                  <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 truncate">
                    Jump back into your recent workspaces
                  </p>
                </div>
              </div>

              {recentToolsList.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearRecentToolRoutes();
                    onClearRecentTools();
                  }}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer shrink-0"
                >
                  <span>Clear All</span>
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
              {recentToolsList.length > 0 ? (
                recentToolsList.map((tool) => (
                  <a
                    key={tool.id}
                    href={tool.route}
                    onMouseEnter={() => prefetchRoute(tool.route)}
                    onTouchStart={() => prefetchRoute(tool.route)}
                    onFocus={() => prefetchRoute(tool.route)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.route);
                    }}
                    className="group rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 hover:border-violet-500/50 p-2.5 sm:p-3 flex flex-col items-center justify-center text-center gap-1.5 transition-all shadow-xs min-h-[78px]"
                  >
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg} dark:bg-white/5 dark:border-white/10`}
                    >
                      {TOOL_ICONS[tool.id]}
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-300 leading-tight line-clamp-2 w-full">
                      {tool.title[uiLang]}
                    </span>
                  </a>
                ))
              ) : (
                <div className="col-span-2 sm:col-span-4 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#151B2E]/70 px-3.5 py-3 flex items-center gap-2.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
                  <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-300 shrink-0" aria-hidden="true" />
                  <span>Open any tool to pin your last 4 tools here for instant access.</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleCategorySelect('all', true)}
                className="col-span-2 sm:col-span-1 rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 hover:border-violet-500/50 p-2.5 sm:p-3 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer shadow-xs min-h-[78px]"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">
                  Explore All {TOOL_CATALOG.length}
                </span>
              </button>
            </div>
          </div>
        </section>

        <WhatsAppShareBar uiLang={uiLang} route="/" />

        {/* Home AdSense Slot */}
        <AdSlot
          slotId="sadhanbox-home-mid"
          isPro={isPro}
          uiLang={uiLang}
          onOpenProModal={onOpenProModal}
        />

        {/* Brief Tool Descriptions + FAQs for Google SEO */}
        <section className="w-full max-w-full space-y-6">
          <div className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white break-words">
              {faqPack.overviewTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {TOOL_CATALOG.map((tool) => (
                <div
                  key={tool.id}
                  className="min-w-0 box-border bg-slate-50 dark:bg-[#0B0F19]/70 border border-slate-200/80 dark:border-white/10 rounded-xl p-3.5"
                >
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1 break-words">
                    {tool.title[uiLang]}
                  </h3>
                  <p className="break-words">{tool.shortDesc[uiLang]}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 min-w-0">
              <HelpCircle className="w-4 h-4 text-violet-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white break-words">
                {faqPack.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {faqPack.items.map((item, idx) => (
                <details
                  key={idx}
                  open
                  className="group min-w-0 box-border bg-slate-50 dark:bg-[#0B0F19]/70 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3"
                >
                  <summary className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-white cursor-pointer list-none">
                    <span className="break-words min-w-0">{item.q}</span>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-cyan-300 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* User Reviews & Feedback Section */}
        <UserReviewsSection
          uiLang={uiLang}
          userReviews={userReviews}
          onOpenFeedbackModal={onOpenFeedbackModal}
        />
      </div>
    </div>
  );
};
