import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Cake,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  Eraser,
  ExternalLink,
  FileCheck2,
  FileDown,
  Files,
  Heart,
  HelpCircle,
  IdCard,
  Lock,
  PartyPopper,
  PenTool,
  QrCode,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Stamp,
  Type,
  UserSquare2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useProStatus } from '../context/ProContext';
import { AdSlot } from './AdSlot';
import { WhatsAppShareBar, WhatsAppShareButton } from './tools/WhatsAppShareBar';
import { AppRoute, TOOL_CATALOG } from '../utils/routes';
import { formatDownloadCount } from '../utils/downloadCounter';
import { UiLang, getSiteStrings } from '../utils/siteI18n';

interface HomePageProps {
  uiLang: UiLang;
  isPro?: boolean;
  downloadCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenProModal: () => void;
}

const DONATION_UPI_ID = 'amrutshelke5700@okhdfcbank';

const TOOL_ICONS: Record<string, React.ReactNode> = {
  'biodata-maker': <Heart className="w-5 h-5 text-rose-600" />,
  'resume-maker': <Briefcase className="w-5 h-5 text-blue-600" />,
  'background-remover': <Eraser className="w-5 h-5 text-violet-600" />,
  'pdf-tools': <Files className="w-5 h-5 text-amber-600" />,
  'image-compressor': <FileDown className="w-5 h-5 text-emerald-600" />,
  'qr-generator': <QrCode className="w-5 h-5 text-cyan-600" />,
  'age-calculator': <Cake className="w-5 h-5 text-indigo-600" />,
  'passport-photo-maker': <UserSquare2 className="w-5 h-5 text-sky-600" />,
  'signature-resize': <PenTool className="w-5 h-5 text-teal-600" />,
  'rent-receipt-generator': <ReceiptText className="w-5 h-5 text-orange-600" />,
  'gst-emi-calculator': <Calculator className="w-5 h-5 text-purple-600" />,
  'image-converter': <ArrowLeftRight className="w-5 h-5 text-pink-600" />,
  'word-counter-typing': <Type className="w-5 h-5 text-lime-700" />,
  'watermark-adder': <Stamp className="w-5 h-5 text-amber-600" />,
  'pdf-compressor': <FileDown className="w-5 h-5 text-emerald-600" />,
  'id-card-print': <IdCard className="w-5 h-5 text-sky-600" />,
  'invitation-card-maker': <PartyPopper className="w-5 h-5 text-rose-600" />,
  'gst-invoice-maker': <FileCheck2 className="w-5 h-5 text-indigo-600" />,
  'pdf-to-jpg-scanner': <ScanLine className="w-5 h-5 text-cyan-600" />,
};

const HOME_FAQS_BY_LANG: Record<UiLang, { title: string; overviewTitle: string; items: { q: string; a: string }[] }> = {
  en: {
    title: 'Frequently Asked Questions',
    overviewTitle: 'Quick Overview of SadhanBox Tools',
    items: [
      {
        q: 'Are SadhanBox tools safe and private? Is my data uploaded to any server?',
        a: 'All 19 tools on SadhanBox run 100% locally inside your browser (Client-Side). Your photos, PDFs, ID cards, invoices, videos, marriage biodata, and resumes are never uploaded or stored on any server.',
      },
      {
        q: 'Are Background Remover, PDF Tools, and Image Compressor free?',
        a: 'Yes! Everyday use of all 18 core tools is completely free. Optional Single Downloads (₹19) or All-Tools Pro Pass (₹49/month or ₹199/year) unlock the Pro Watermark Adder, watermark-free Royal templates, HD background removal, batch processing, and an ad-free interface.',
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
        a: 'SadhanBox वरील सर्व १९ साधने १००% तुमच्या ब्राउझरमध्ये चालतात. तुमचे फोटो, PDF फाईल्स, आधार/पॅन कार्ड्स, बिले, व्हिडिओ, लग्नाचा बायोडाटा किंवा रेझ्युमे कोणत्याही सर्व्हरवर अपलोड केला जात नाही.',
      },
      {
        q: 'बॅकग्राउंड रिमूव्हर, PDF टूल्स व इमेज कॉम्प्रेसर मोफत आहेत का?',
        a: 'होय! मुख्य १८ साधनांचा दैनंदिन वापर पूर्णपणे मोफत आहे. तसेच ₹19 सिंगल डाउनलोड किंवा ₹49 All-Tools Pro Pass मध्ये Pro वॉटरमार्क ॲडर, जाहिरातमुक्त अनुभव, रॉयल टेम्प्लेट्स आणि बॅच प्रोसेसिंग मिळते.',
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
        a: 'SadhanBox के सभी १९ टूल्स १००% आपके ब्राउज़र में चलते हैं। आपकी फोटो, PDF फाइलें, आधार/पैन कार्ड, बिल, वीडियो, शादी का बायोडाटा या रिज्यूमे किसी भी सर्वर पर अपलोड नहीं होता।',
      },
      {
        q: 'क्या बैकग्राउंड रिमूवर, PDF टूल्स और इमेज कंप्रेसर मुफ्त हैं?',
        a: 'हां! मुख्य १८ टूल्स का दैनिक उपयोग पूरी तरह मुफ्त है। ₹19 सिंगल डाउनलोड या ₹49 All-Tools Pro Pass से Pro वॉटरमार्क ऐडर, विज्ञापन-मुक्त अनुभव, रॉयल टेम्प्लेट्स और बैच प्रोसेसिंग अनलॉक होती है।',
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
  onNavigate,
  onOpenProModal,
}) => {
  const { isPro } = useProStatus();
  const s = getSiteStrings(uiLang);
  const faqPack = HOME_FAQS_BY_LANG[uiLang] || HOME_FAQS_BY_LANG.en;
  const [donationAmount, setDonationAmount] = useState<string>('51');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const upiUri = (() => {
    const params = new URLSearchParams();
    params.set('pa', DONATION_UPI_ID);
    params.set('pn', 'SadhanBox');
    const numericAmt = Number(donationAmount);
    if (donationAmount && Number.isFinite(numericAmt) && numericAmt > 0) {
      params.set('am', numericAmt.toFixed(0));
    }
    params.set('cu', 'INR');
    params.set('tn', 'SadhanBox Support');
    return `upi://pay?${params.toString()}`;
  })();

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(DONATION_UPI_ID);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-8 sm:space-y-10 box-border">
      {/* Hero Section */}
      <section className="w-full max-w-full box-border bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-4 sm:p-8 lg:p-10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-[#16A34A]">
                <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span className="break-words">{s.heroTrustPrivacy}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <Lock className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="break-words">{s.heroTrustNoUpload}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span className="break-words">
                  <strong className="tabular-nums font-bold">
                    {formatDownloadCount(downloadCount, uiLang)}
                  </strong>{' '}
                  {s.heroTrustDownloadsSuffix}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E40AF] leading-tight text-balance break-words">
              {s.heroTitle}
            </h1>

            <p className="text-base sm:text-lg font-medium text-[#0F172A] max-w-2xl leading-relaxed break-words">
              {s.heroTagline}
            </p>

            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed break-words">
              {s.heroSubtitle}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/biodata-maker')}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer shadow-xs max-w-full"
              >
                <Heart className="w-4 h-4 text-rose-300 shrink-0" />
                <span className="break-words">{s.heroPrimaryCta}</span>
              </button>
              <a
                href="#all-tools-grid"
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1E40AF] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors max-w-full"
              >
                <span className="break-words">{s.heroSecondaryCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <WhatsAppShareButton uiLang={uiLang} route="/" size="md" />
            </div>
          </div>

          {/* Live Trust Summary Panel */}
          <div className="lg:col-span-4 min-w-0 w-full max-w-full box-border bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/sadhanbox-logo.svg"
                alt="SadhanBox Logo"
                width={48}
                height={48}
                className="w-12 h-12 rounded-xl shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 break-words">{s.heroSuiteTitle}</div>
                <div className="text-xs text-slate-500 break-words">{s.heroSuiteSubtitle}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="min-w-0 bg-white border border-slate-200 rounded-xl p-3 box-border">
                <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums break-words">
                  {formatDownloadCount(downloadCount, uiLang)}
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-0.5 break-words">
                  {s.heroLiveDownloadsLabel}
                </div>
              </div>
              <div className="min-w-0 bg-white border border-slate-200 rounded-xl p-3 box-border">
                <div className="text-base sm:text-lg font-extrabold text-emerald-700 tabular-nums break-words">
                  {s.heroPrivacyStatVal}
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-0.5 break-words">
                  {s.heroPrivacyStatLabel}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span className="break-words min-w-0">{s.heroNoSignupNote}</span>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppShareBar uiLang={uiLang} route="/" />

      {/* 19 Tools Responsive Grid */}
      <section id="all-tools-grid" className="w-full max-w-full space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E40AF] break-words">{s.toolsGridHeading}</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 break-words">{s.toolsGridSubheading}</p>
          </div>
          <span className="text-xs font-semibold text-[#1E40AF] tabular-nums shrink-0">
            {s.toolsGridCount}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {TOOL_CATALOG.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigate(tool.route)}
              className="group w-full max-w-full min-w-0 box-border text-left bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-sm cursor-pointer overflow-hidden"
            >
              <div className="space-y-3 min-w-0 w-full">
                <div className="flex items-start justify-between gap-2.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${tool.accentBg}`}
                  >
                    {TOOL_ICONS[tool.id]}
                  </div>
                  <div className="flex flex-col items-end gap-1 min-w-0 flex-1">
                    {tool.isProOnly && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-100 border border-[#F59E0B]/40 px-1.5 py-0.5 text-[10px] font-extrabold text-[#B45309] shrink-0">
                        <Crown className="w-2.5 h-2.5 text-[#D97706]" />
                        {s.tplProBadge}
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-slate-500 text-right leading-snug break-words max-w-full">
                      {tool.metaLabel[uiLang]}
                    </span>
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors break-words">
                    {tool.title[uiLang]}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words">
                  {tool.shortDesc[uiLang]}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-[#1E40AF] w-full">
                <span className="break-words min-w-0">{s.openToolCta}</span>
                <ArrowRight className="w-4 h-4 text-[#2563EB] group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Home AdSense Slot (Automatically hidden for Pro users) */}
      <AdSlot
        slotId="sadhanbox-home-mid"
        isPro={isPro}
        uiLang={uiLang}
        onOpenProModal={onOpenProModal}
      />

      {/* Support / Donation QR Code Section */}
      <section className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 break-words">{s.supportHeading}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl break-words">
              {s.supportDesc}
            </p>

            <div className="pt-1 space-y-2">
              <div className="text-xs font-bold text-slate-700">{s.supportAmountLabel}</div>
              <div className="flex flex-wrap items-center gap-2">
                {['29', '51', '101', ''].map((amt) => {
                  const active = donationAmount === amt;
                  return (
                    <button
                      key={amt || 'custom'}
                      type="button"
                      onClick={() => setDonationAmount(amt)}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                          : 'bg-slate-50 text-[#0F172A] border-[#E2E8F0] hover:border-[#2563EB]'
                      }`}
                    >
                      {amt ? `₹${amt}` : s.supportCustomAmt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              <div className="inline-flex flex-wrap items-center gap-2 bg-slate-50 border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs max-w-full box-border">
                <span className="text-slate-500 shrink-0">UPI ID:</span>
                <code className="font-bold text-[#0F172A] select-all break-all">{DONATION_UPI_ID}</code>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-white border border-[#E2E8F0] rounded-md hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      <span>{s.supportCopiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{s.supportCopyBtn}</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={upiUri}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{s.supportUpiAppBtn}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 min-w-0 w-full max-w-full box-border flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 text-center">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 max-w-full">
              <QRCodeSVG value={upiUri} size={156} level="M" includeMargin={false} />
            </div>
            <p className="text-xs font-bold text-slate-800 mt-3 break-words">{s.supportScanLabel}</p>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums break-words">
              {donationAmount ? `${s.supportSuggestedAmtPrefix}${donationAmount}` : s.supportAnyAmt}
            </p>
          </div>
        </div>
      </section>

      {/* Brief Tool Descriptions + FAQs for Google SEO */}
      <section className="w-full max-w-full space-y-6">
        <div className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 break-words">{faqPack.overviewTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed">
            {TOOL_CATALOG.map((tool) => (
              <div key={tool.id} className="min-w-0 box-border bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                <h3 className="font-bold text-slate-900 mb-1 break-words">{tool.title[uiLang]}</h3>
                <p className="break-words">{tool.shortDesc[uiLang]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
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
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
