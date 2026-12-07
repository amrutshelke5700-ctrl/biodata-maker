import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Cake,
  Calculator,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Clock,
  Contact,
  Crown,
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
  Rocket,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trash2,
  Type,
  UserSquare2,
  X,
  Zap,
} from 'lucide-react';
import { useProStatus } from '../context/ProContext';
import { AdSlot } from './AdSlot';
import { UserReviewsSection } from './UserReviewsSection';
import { WhatsAppShareBar } from './tools/WhatsAppShareBar';
import { IS_FREE_PROMO_ACTIVE } from '../utils/proState';
import { AppRoute, TOOL_CATALOG, ToolCatalogItem, ToolRoute } from '../utils/routes';
import { formatDownloadCount } from '../utils/downloadCounter';
import { clearRecentToolRoutes } from '../utils/recentTools';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../utils/siteI18n';
import { UserReview } from '../utils/userReviews';

const HeroCubeVisual = lazy(() =>
  import('./HeroCubeVisual').then((m) => ({ default: m.HeroCubeVisual }))
);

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

type CategoryKey = 'all' | 'pdf' | 'image' | 'text' | 'calculator' | 'productivity' | 'marathi';

const CATEGORY_CARDS: {
  key: Exclude<CategoryKey, 'all'>;
  label: string;
  gradientClass: string;
  iconBgClass: string;
  chevronClass: string;
  iconNode: React.ReactNode;
  toolIds: string[];
}[] = [
  {
    key: 'pdf',
    label: 'PDF Tools',
    gradientClass: 'from-[#FFF1F2] via-[#FFE4E6]/80 to-[#FECDD3]/60 border-rose-200/80 hover:border-rose-400',
    iconBgClass: 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-500/25',
    chevronClass: 'text-rose-500',
    iconNode: <Files className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: ['pdf-tools', 'pdf-compressor', 'pdf-to-jpg-scanner', 'watermark-adder', 'id-card-print'],
  },
  {
    key: 'image',
    label: 'Image Tools',
    gradientClass: 'from-[#F0F9FF] via-[#E0F2FE]/80 to-[#BAE6FD]/60 border-sky-200/80 hover:border-sky-400',
    iconBgClass: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-blue-500/25',
    chevronClass: 'text-blue-600',
    iconNode: <ImageIcon className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'background-remover',
      'image-compressor',
      'passport-photo-maker',
      'signature-resize',
      'image-converter',
      'ai-video-studio',
    ],
  },
  {
    key: 'text',
    label: 'Text Tools',
    gradientClass: 'from-[#EEF2FF] via-[#E0E7FF]/80 to-[#C7D2FE]/60 border-indigo-200/80 hover:border-indigo-400',
    iconBgClass: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-indigo-500/25',
    chevronClass: 'text-indigo-600',
    iconNode: <span className="text-base font-black leading-none text-white" aria-hidden="true">T</span>,
    toolIds: ['word-counter-typing', 'biodata-maker', 'resume-maker', 'invitation-card-maker'],
  },
  {
    key: 'calculator',
    label: 'Calculator',
    gradientClass: 'from-[#ECFDF5] via-[#D1FAE5]/80 to-[#A7F3D0]/60 border-emerald-200/80 hover:border-emerald-400',
    iconBgClass: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-emerald-500/25',
    chevronClass: 'text-emerald-600',
    iconNode: <Calculator className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: ['gst-emi-calculator', 'age-calculator', 'gst-invoice-maker', 'rent-receipt-generator'],
  },
  {
    key: 'productivity',
    label: 'Productivity',
    gradientClass: 'from-[#F5F3FF] via-[#EDE9FE]/80 to-[#DDD6FE]/60 border-purple-200/80 hover:border-purple-400',
    iconBgClass: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-purple-500/25',
    chevronClass: 'text-purple-600',
    iconNode: <Briefcase className="w-5 h-5 text-white" aria-hidden="true" />,
    toolIds: [
      'visiting-card-maker',
      'qr-generator',
      'gst-invoice-maker',
      'rent-receipt-generator',
      'ai-video-studio',
      'pdf-tools',
    ],
  },
  {
    key: 'marathi',
    label: 'Marathi Tools',
    gradientClass: 'from-[#FFF7ED] via-[#FFEDD5]/80 to-[#FED7AA]/60 border-orange-200/80 hover:border-orange-400',
    iconBgClass: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-orange-500/25',
    chevronClass: 'text-orange-600',
    iconNode: (
      <span className="text-lg font-extrabold leading-none text-white" aria-hidden="true">
        अ
      </span>
    ),
    toolIds: [
      'biodata-maker',
      'word-counter-typing',
      'invitation-card-maker',
      'visiting-card-maker',
      'ai-video-studio',
      'rent-receipt-generator',
    ],
  },
];

const POPULAR_TOOLS_META: {
  id: string;
  badge: string;
  badgeClass: string;
  tileBgClass: string;
  tileIcon: React.ReactNode;
}[] = [
  {
    id: 'pdf-tools',
    badge: '🔥 Popular',
    badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
    tileBgClass: 'bg-gradient-to-br from-rose-500 to-red-600',
    tileIcon: <Files className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'image-compressor',
    badge: '⭐ Top Pick',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    tileBgClass: 'bg-gradient-to-br from-sky-500 to-blue-600',
    tileIcon: <ImageIcon className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'biodata-maker',
    badge: '🔥 Popular',
    badgeClass: 'bg-pink-100 text-pink-700 border-pink-200',
    tileBgClass: 'bg-gradient-to-br from-pink-500 to-rose-600',
    tileIcon: <Heart className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'resume-maker',
    badge: 'Free',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    tileBgClass: 'bg-gradient-to-br from-blue-600 to-indigo-600',
    tileIcon: <Briefcase className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'visiting-card-maker',
    badge: '⭐ Top Pick',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    tileBgClass: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    tileIcon: <Contact className="w-5 h-5 text-white" aria-hidden="true" />,
  },
  {
    id: 'age-calculator',
    badge: 'Free',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    tileBgClass: 'bg-gradient-to-br from-emerald-500 to-green-600',
    tileIcon: <Calculator className="w-5 h-5 text-white" aria-hidden="true" />,
  },
];

const TOOL_ICONS: Record<string, React.ReactNode> = {
  'biodata-maker': <Heart className="w-5 h-5 text-rose-600" aria-hidden="true" />,
  'resume-maker': <Briefcase className="w-5 h-5 text-blue-600" aria-hidden="true" />,
  'background-remover': <Eraser className="w-5 h-5 text-violet-600" aria-hidden="true" />,
  'pdf-tools': <Files className="w-5 h-5 text-amber-600" aria-hidden="true" />,
  'image-compressor': <FileDown className="w-5 h-5 text-emerald-600" aria-hidden="true" />,
  'qr-generator': <QrCode className="w-5 h-5 text-cyan-600" aria-hidden="true" />,
  'age-calculator': <Cake className="w-5 h-5 text-indigo-600" aria-hidden="true" />,
  'passport-photo-maker': <UserSquare2 className="w-5 h-5 text-sky-600" aria-hidden="true" />,
  'signature-resize': <PenTool className="w-5 h-5 text-teal-600" aria-hidden="true" />,
  'rent-receipt-generator': <ReceiptText className="w-5 h-5 text-orange-600" aria-hidden="true" />,
  'gst-emi-calculator': <Calculator className="w-5 h-5 text-purple-600" aria-hidden="true" />,
  'image-converter': <ArrowLeftRight className="w-5 h-5 text-pink-600" aria-hidden="true" />,
  'word-counter-typing': <Type className="w-5 h-5 text-lime-700" aria-hidden="true" />,
  'watermark-adder': <Stamp className="w-5 h-5 text-amber-600" aria-hidden="true" />,
  'pdf-compressor': <FileDown className="w-5 h-5 text-emerald-600" aria-hidden="true" />,
  'id-card-print': <IdCard className="w-5 h-5 text-sky-600" aria-hidden="true" />,
  'invitation-card-maker': <PartyPopper className="w-5 h-5 text-rose-600" aria-hidden="true" />,
  'gst-invoice-maker': <FileCheck2 className="w-5 h-5 text-indigo-600" aria-hidden="true" />,
  'pdf-to-jpg-scanner': <ScanLine className="w-5 h-5 text-cyan-600" aria-hidden="true" />,
  'visiting-card-maker': <Contact className="w-5 h-5 text-sky-600" aria-hidden="true" />,
  'ai-video-studio': <Clapperboard className="w-5 h-5 text-amber-600" aria-hidden="true" />,
};

const HOME_FAQS_BY_LANG: PartialUiMap<{
  title: string;
  overviewTitle: string;
  items: { q: string; a: string }[];
}> = {
  en: {
    title: 'Frequently Asked Questions',
    overviewTitle: 'Quick Overview of SadhanBox Tools',
    items: [
      {
        q: 'Are SadhanBox tools safe and private? Is my data uploaded to any server?',
        a: 'All 20 tools on SadhanBox run 100% locally inside your browser (Client-Side). Your photos, PDFs, ID cards, invoices, videos, marriage biodata, and resumes are never uploaded or stored on any server.',
      },
      {
        q: 'Are Background Remover, PDF Tools, and Image Compressor free?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'Yes! All 20 tools on SadhanBox—including Watermark Adder, Royal Biodata & Resume templates, HD background removal, and batch compression—are 100% free with zero watermarks or sign-up.'
          : 'Yes! Everyday use of all 19 core tools is completely free. Optional All-Tools Pro Pass unlocks watermark-free templates and batch features.',
      },
      {
        q: 'How can I compress a photo to 20KB or 50KB for MPSC or UPSC forms?',
        a: 'Open Image Compressor, upload your photo or signature, click 20 KB or 50 KB (or type any custom KB limit), and click Compress to download an image strictly under your chosen size.',
      },
      {
        q: 'How do I merge or split PDF files without installing software?',
        a: 'Open PDF Tools and select Merge PDF, Split PDF, or Images to PDF. Add your files, arrange page order or page ranges, and download the generated PDF directly in your browser.',
      },
    ],
  },
  mr: {
    title: 'वारंवार विचारले जाणारे प्रश्न',
    overviewTitle: 'SadhanBox साधनांची थोडक्यात माहिती',
    items: [
      {
        q: 'SadhanBox वरील टूल्स सुरक्षित आहेत का? माझा डेटा सर्व्हरवर सेव्ह होतो का?',
        a: 'SadhanBox वरील सर्व २० साधने १००% तुमच्या ब्राउझरमध्ये चालतात. तुमचे फोटो, PDF फाईल्स, आधार/पॅन कार्ड्स, बिले, व्हिडिओ, लग्नाचा बायोडाटा किंवा रेझ्युमे कोणत्याही सर्व्हरवर अपलोड केला जात नाही.',
      },
      {
        q: 'बॅकग्राउंड रिमूव्हर, PDF टूल्स व इमेज कॉम्प्रेसर मोफत आहेत का?',
        a: 'होय! SadhanBox वरील सर्व २० साधने, सर्व रॉयल टेम्प्लेट्स, वॉटरमार्क ॲडर, HD बॅकग्राउंड रिमूव्हर व बॅच प्रोसेसिंग सध्या १००% मोफत व वॉटरमार्कशिवाय उपलब्ध आहेत.',
      },
      {
        q: 'MPSC / UPSC फॉर्मसाठी फोटो 20KB किंवा 50KB मध्ये कसा कॉम्प्रेस करायचा?',
        a: 'Image Compressor टूल उघडून फोटो अपलोड करा, 20 KB किंवा 50 KB बटण निवडा (किंवा स्वतःची KB संख्या टाका) आणि लगेच डाउनलोड करा.',
      },
      {
        q: 'PDF एकत्र (Merge) किंवा वेगळी (Split) कशी करावी?',
        a: 'PDF टूल्स पानावर जाऊन Merge PDF, Split PDF किंवा फोटोंची PDF निवडा आणि काही सेकंदांत नवीन PDF डाउनलोड करा.',
      },
    ],
  },
  hi: {
    title: 'अक्सर पूछे जाने वाले प्रश्न',
    overviewTitle: 'SadhanBox टूल्स की संक्षिप्त जानकारी',
    items: [
      {
        q: 'क्या SadhanBox के टूल्स सुरक्षित हैं? क्या मेरा डेटा सर्वर पर सेव होता है?',
        a: 'SadhanBox के सभी २० टूल्स १००% आपके ब्राउज़र में चलते हैं। आपकी फोटो, PDF फाइलें, आधार/पैन कार्ड, बिल, वीडियो, शादी का बायोडाटा या रिज्यूमे किसी भी सर्वर पर अपलोड नहीं होता।',
      },
      {
        q: 'क्या बैकग्राउंड रिमूवर, PDF टूल्स और इमेज कंप्रेसर मुफ्त हैं?',
        a: 'हां! SadhanBox के सभी २० टूल्स, सभी रॉयल टेम्प्लेट्स, वॉटरमार्क ऐडर, HD बैकग्राउंड रिमूवर और बैच प्रोसेसिंग बिना किसी वॉटरमार्क या लॉगिन के १००% मुफ्त हैं।',
      },
      {
        q: 'MPSC / UPSC फॉर्म के लिए फोटो 20KB या 50KB में कैसे कंप्रेस करें?',
        a: 'Image Compressor टूल खोलें, फोटो अपलोड करें, 20 KB या 50 KB चुनें (या कस्टम KB लिखें) और तुरंत डाउनलोड करें।',
      },
      {
        q: 'बिना सॉफ्टवेयर के PDF मर्ज या स्प्लिट कैसे करें?',
        a: 'PDF टूल्स पेज पर जाकर Merge PDF, Split PDF या फोटो से PDF चुनें और कुछ सेकंड में नई PDF डाउनलोड करें।',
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

  const handleCategorySelect = (key: CategoryKey) => {
    setSelectedCategory(key);
    setSearchQuery('');
    window.setTimeout(scrollToToolsGrid, 60);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToToolsGrid();
  };

  const activeCategoryObj = useMemo(
    () => CATEGORY_CARDS.find((c) => c.key === selectedCategory) || null,
    [selectedCategory]
  );

  const matchesFilter = (tool: ToolCatalogItem): boolean => {
    if (selectedCategory !== 'all' && activeCategoryObj) {
      if (!activeCategoryObj.toolIds.includes(tool.id)) {
        return false;
      }
    }
    const q = searchQuery.trim().toLowerCase();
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
  };

  const featuredVideoStudio = TOOL_CATALOG.find((t) => t.id === 'ai-video-studio');
  const showFeaturedVideoStudio = Boolean(featuredVideoStudio && matchesFilter(featuredVideoStudio));
  const filteredCoreTools = TOOL_CATALOG.filter(
    (t) => t.id !== 'ai-video-studio' && matchesFilter(t)
  );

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
      {/* 2. Hero Section — Full-bleed edge-to-edge on mobile, rounded container on desktop */}
      <div className="w-full sm:max-w-7xl sm:mx-auto sm:px-6 sm:pt-5">
        <section className="relative w-full overflow-hidden rounded-b-[28px] sm:rounded-3xl bg-gradient-to-br from-[#09123B] via-[#1E236D] to-[#5B21B6] text-white px-3.5 pt-4 pb-5 sm:p-8 lg:p-10 shadow-xl">
          {/* Cosmic Ambient Orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 right-0 w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-fuchsia-500/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-cyan-500/20 blur-3xl"
          />

          <div className="relative z-10 space-y-4 sm:space-y-5">
            {/* Side-by-side Split EVEN on Mobile */}
            <div className="grid grid-cols-12 gap-2 sm:gap-6 items-center">
              <div className="col-span-7 min-w-0 space-y-2.5 sm:space-y-3.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A]/45 backdrop-blur-md border border-blue-300/30 px-2.5 py-1 text-[10px] sm:text-xs font-bold text-white shadow-xs max-w-full">
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 inline-flex items-center justify-center shrink-0"
                  >
                    <Zap className="w-2.5 h-2.5 fill-slate-950" />
                  </span>
                  <span className="truncate">20 Powerful Online Tools</span>
                </div>

                <h1 className="text-[22px] sm:text-4xl lg:text-[2.75rem] font-extrabold text-white leading-[1.14] tracking-tight">
                  Everything you need,
                  <br />
                  in{' '}
                  <span className="relative inline-block text-[#FACC15] whitespace-nowrap">
                    one box!
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 14"
                      fill="none"
                      className="absolute -bottom-1.5 left-0 w-full h-2.5 sm:h-3 text-[#FACC15]"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M3 10.5C44 2.5 126 1.5 177 9.5"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="text-[11px] sm:text-base font-medium text-indigo-100/95 max-w-md leading-snug">
                  Fast, simple and useful tools for your everyday tasks.
                </p>
              </div>

              <div className="col-span-5 min-w-0">
                <Suspense
                  fallback={
                    <div
                      className="w-full h-[160px] sm:h-[235px] lg:h-[275px] rounded-2xl bg-white/5"
                      aria-hidden="true"
                    />
                  }
                >
                  <HeroCubeVisual />
                </Suspense>
              </div>
            </div>

            {/* Full-Width Search Bar Pill */}
            <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl">
              <div
                data-preserve-light="true"
                className="flex items-center gap-2 rounded-full bg-white p-1 pl-3.5 shadow-[0_10px_28px_rgba(15,23,42,0.35)] border border-white focus-within:ring-2 focus-within:ring-[#FACC15]"
              >
                <Search className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <label htmlFor="home-tool-search" className="sr-only">
                  Search for tools
                </label>
                <input
                  id="home-tool-search"
                  data-preserve-light="true"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for tools..."
                  className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none py-1.5"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search tools"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-[#6366F1] to-[#7C3AED] hover:from-[#4F46E5] hover:to-[#6D28D9] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer shadow-md"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {searchQuery.trim().length > 0 && (
                <div className="mt-2 px-2 text-xs font-semibold text-amber-200 flex items-center gap-2">
                  <span>
                    Found {filteredCoreTools.length + (showFeaturedVideoStudio ? 1 : 0)} matching tool(s)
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

            {/* 3 Glassmorphism Trust Pills in Single Horizontal Row */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 max-w-2xl">
              <div className="rounded-full bg-[#1E1B4B]/65 backdrop-blur-md border border-indigo-300/25 px-2 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-[10px] sm:text-xs font-extrabold text-white truncate">Free</div>
                  <div className="text-[9px] sm:text-[11px] font-medium text-indigo-100/85 truncate">
                    Forever
                  </div>
                </div>
              </div>

              <div className="rounded-full bg-[#1E1B4B]/65 backdrop-blur-md border border-indigo-300/25 px-2 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center shrink-0"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-[10px] sm:text-xs font-extrabold text-white truncate">No</div>
                  <div className="text-[9px] sm:text-[11px] font-medium text-indigo-100/85 truncate">
                    Signup
                  </div>
                </div>
              </div>

              <div className="rounded-full bg-[#1E1B4B]/65 backdrop-blur-md border border-indigo-300/25 px-2 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full bg-rose-400/20 border border-rose-300/40 flex items-center justify-center shrink-0"
                >
                  <Rocket className="w-3.5 h-3.5 text-rose-300" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-[10px] sm:text-xs font-extrabold text-white truncate">Works</div>
                  <div className="text-[9px] sm:text-[11px] font-medium text-indigo-100/85 truncate">
                    Anywhere
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[11px] font-medium text-indigo-200/90 tabular-nums">
              {formatDownloadCount(downloadCount, uiLang)} {s.heroTrustDownloadsSuffix}
            </div>
          </div>
        </section>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-7 space-y-5 sm:space-y-8 box-border">
        {/* 3. "Browse by Category" Section */}
        <section id="browse-categories" className="w-full max-w-full space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-xs">
                <LayoutGrid className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
              <h2 className="text-base sm:text-xl font-extrabold text-[#0F172A] truncate">
                Browse by Category
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#2563EB] hover:text-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
            {CATEGORY_CARDS.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  data-preserve-light="true"
                  aria-pressed={isActive}
                  onClick={() => handleCategorySelect(cat.key)}
                  className={`group rounded-2xl bg-gradient-to-b ${cat.gradientClass} border px-2 py-3 sm:p-4 text-center flex flex-col items-center justify-center gap-2 transition-all cursor-pointer shadow-xs hover:-translate-y-0.5 hover:shadow-md ${
                    isActive ? 'ring-2 ring-indigo-600 ring-offset-1' : ''
                  }`}
                >
                  <div
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${cat.iconBgClass} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105`}
                  >
                    {cat.iconNode}
                  </div>
                  <div className="inline-flex items-center justify-center gap-0.5 max-w-full">
                    <span className="text-[11px] sm:text-sm font-bold text-slate-900 truncate">
                      {cat.label}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${cat.chevronClass}`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. "Most Popular Tools" Section */}
        <section className="w-full max-w-full space-y-3">
          <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7E22CE] px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 text-white shadow-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 fill-amber-300" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-lg font-extrabold text-white truncate leading-tight">
                  Most Popular Tools
                </h2>
                <p className="text-[10px] sm:text-xs text-indigo-100 truncate">
                  Loved by thousands of users
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] sm:text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300" aria-hidden="true" />
              <span>View All</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {popularTools.map(({ tool, badge, badgeClass, tileBgClass, tileIcon }) => (
              <article
                key={tool.id}
                className="group relative rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-400 p-2.5 sm:p-4 flex flex-col justify-between gap-2 transition-all shadow-2xs hover:shadow-md"
              >
                <div className="flex items-center justify-end">
                  <span
                    className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold leading-none ${badgeClass}`}
                  >
                    {badge}
                  </span>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${tileBgClass} flex items-center justify-center shrink-0 shadow-xs`}
                  >
                    {tileIcon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors truncate">
                      <a
                        href={tool.route}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(tool.route);
                        }}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {tool.title[uiLang]}
                      </a>
                    </h3>
                    <p className="text-[10px] sm:text-xs text-slate-600 truncate mt-0.5">
                      {tool.shortDesc[uiLang]}
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-slate-300 text-slate-700 group-hover:bg-indigo-600 group-hover:border-indigo-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors"
                  >
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Dark-Gold Highlight Banner & "Recently Used" Section */}
        <section className="w-full max-w-full space-y-4 sm:space-y-5">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#0B1120] via-[#3A2207] to-[#B45309] text-white px-3.5 py-3.5 sm:px-6 sm:py-5 flex items-center justify-between gap-2.5 sm:gap-4 shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none -left-8 -top-8 absolute w-36 h-36 rounded-full bg-amber-400/20 blur-2xl"
            />
            <div className="relative z-10 flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
              <div
                aria-hidden="true"
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#FDE047] via-[#FACC15] to-[#D97706] flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(250,204,21,0.4)]"
              >
                <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-amber-950 fill-amber-950/20" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-xl font-extrabold text-[#FACC15] leading-tight truncate">
                  All 20 Tools Free
                </div>
                <div className="text-[10px] sm:text-xs text-amber-50/90 leading-snug mt-0.5 line-clamp-2">
                  Zero login, zero watermarks &amp; 100% browser-private.
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-1.5 shrink-0">
              <button
                type="button"
                onClick={scrollToToolsGrid}
                className="px-3 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:brightness-105 text-slate-950 text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shadow-xs"
              >
                Explore 20 Tools
              </button>
              <a
                href="/ai-video-studio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/ai-video-studio');
                }}
                className="inline-flex items-center justify-center gap-1 px-3 sm:px-4 py-1 rounded-full bg-slate-950/75 hover:bg-slate-900 border border-amber-300/45 text-white text-[10px] sm:text-xs font-bold transition-colors whitespace-nowrap"
              >
                <span>AI Video Studio</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Recently Used Tools Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-lg font-extrabold text-[#0F172A] truncate leading-tight">
                    Recently Used
                  </h2>
                  <p className="text-[10px] sm:text-xs text-slate-600 truncate">
                    Continue where you left off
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
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-700 hover:text-rose-600 cursor-pointer shrink-0"
                >
                  <span>Clear All</span>
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
              {recentToolsList.length > 0 ? (
                recentToolsList.map((tool) => (
                  <a
                    key={tool.id}
                    href={tool.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.route);
                    }}
                    className="group rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-400 p-2 sm:p-3 flex flex-col items-center justify-center text-center gap-1.5 transition-all shadow-2xs hover:shadow-sm min-h-[78px]"
                  >
                    <div
                      className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg}`}
                    >
                      {TOOL_ICONS[tool.id]}
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-900 group-hover:text-indigo-700 leading-tight line-clamp-2 w-full">
                      {tool.title[uiLang]}
                    </span>
                  </a>
                ))
              ) : (
                <div className="col-span-4 rounded-2xl border border-dashed border-slate-300 bg-white px-3 py-3 flex items-center gap-2.5 text-[11px] sm:text-xs text-slate-600">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>Open any tool to pin your last 4 tools here for quick access.</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-400 hover:bg-indigo-50/50 p-2 sm:p-3 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer shadow-2xs min-h-[78px]"
              >
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-700 leading-tight">
                  Explore More
                </span>
              </button>
            </div>
          </div>
        </section>

        <WhatsAppShareBar uiLang={uiLang} route="/" />

        {/* Complete 20+ Tools Directory (Filtered live by Hero Search & Categories) */}
        <section id="all-tools-grid" className="w-full max-w-full space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-bold text-[#1E40AF] break-words">
                {activeCategoryObj
                  ? `${activeCategoryObj.label} (${filteredCoreTools.length + (showFeaturedVideoStudio ? 1 : 0)})`
                  : s.toolsGridHeading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 break-words">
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
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              )}
              <span className="text-xs font-semibold text-[#1E40AF] tabular-nums">
                {s.toolsGridCount}
              </span>
            </div>
          </div>

          {!showFeaturedVideoStudio && filteredCoreTools.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">
                No tools matched &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
              >
                <span>Show All Tools</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {showFeaturedVideoStudio && featuredVideoStudio && (
                <article
                  data-preserve-light="true"
                  className="sm:col-span-2 lg:col-span-3 group relative w-full max-w-full min-w-0 box-border text-left bg-gradient-to-r from-amber-50/90 via-white to-blue-50/80 border border-amber-300 hover:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-sm overflow-hidden"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${featuredVideoStudio.accentBg}`}
                    >
                      {TOOL_ICONS[featuredVideoStudio.id]}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 border border-[#F59E0B]/50 px-2 py-0.5 text-[10px] font-extrabold text-[#B45309] shrink-0">
                          <Crown className="w-3 h-3 text-[#D97706]" aria-hidden="true" />
                          PRO
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                          15 Free Demo Credits
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {featuredVideoStudio.metaLabel[uiLang]}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors break-words">
                        <a
                          href={featuredVideoStudio.route}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(featuredVideoStudio.route);
                          }}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {featuredVideoStudio.title[uiLang]}
                        </a>
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words max-w-3xl">
                        {featuredVideoStudio.shortDesc[uiLang]}
                      </p>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E40AF] text-white text-xs sm:text-sm font-bold shrink-0 self-start sm:self-center shadow-xs"
                  >
                    <span>Open Studio</span>
                    <ArrowRight
                      className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              )}

              {filteredCoreTools.map((tool) => (
                <article
                  key={tool.id}
                  className="group relative w-full max-w-full min-w-0 box-border text-left bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-sm overflow-hidden"
                >
                  <div className="space-y-3 min-w-0 w-full">
                    <div className="flex items-start justify-between gap-2.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg}`}
                      >
                        {TOOL_ICONS[tool.id]}
                      </div>
                      <div className="flex flex-col items-end gap-1 min-w-0 flex-1">
                        {!IS_FREE_PROMO_ACTIVE && tool.isProOnly ? (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-100 border border-[#F59E0B]/40 px-1.5 py-0.5 text-[10px] font-extrabold text-[#B45309] shrink-0">
                            <Crown className="w-2.5 h-2.5 text-[#D97706]" aria-hidden="true" />
                            {s.tplProBadge}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 border border-[#16A34A]/35 px-1.5 py-0.5 text-[10px] font-extrabold text-[#15803D] shrink-0">
                            FREE
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-slate-500 text-right leading-snug break-words max-w-full">
                          {tool.metaLabel[uiLang]}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors break-words">
                        <a
                          href={tool.route}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(tool.route);
                          }}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {tool.title[uiLang]}
                        </a>
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words">
                      {tool.shortDesc[uiLang]}
                    </p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-[#1E40AF] w-full"
                  >
                    <span className="break-words min-w-0">{s.openToolCta}</span>
                    <ArrowRight
                      className="w-4 h-4 text-[#2563EB] group-hover:translate-x-1 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Home AdSense Slot */}
        <AdSlot
          slotId="sadhanbox-home-mid"
          isPro={isPro}
          uiLang={uiLang}
          onOpenProModal={onOpenProModal}
        />

        {/* Brief Tool Descriptions + FAQs for Google SEO */}
        <section className="w-full max-w-full space-y-6">
          <div className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 break-words">{faqPack.overviewTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed">
              {TOOL_CATALOG.map((tool) => (
                <div
                  key={tool.id}
                  className="min-w-0 box-border bg-slate-50 border border-slate-200/80 rounded-xl p-3.5"
                >
                  <h3 className="font-bold text-slate-900 mb-1 break-words">{tool.title[uiLang]}</h3>
                  <p className="break-words">{tool.shortDesc[uiLang]}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 min-w-0">
              <HelpCircle className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900 break-words">{faqPack.title}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {faqPack.items.map((item, idx) => (
                <details
                  key={idx}
                  open
                  className="group min-w-0 box-border bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                >
                  <summary className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer list-none">
                    <span className="break-words min-w-0">{item.q}</span>
                    <ChevronDown
                      className="w-4 h-4 text-slate-600 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words">{item.a}</p>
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
