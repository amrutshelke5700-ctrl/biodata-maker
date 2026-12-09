import React from 'react';
import { BookOpen, CheckCircle2, ChevronDown, HelpCircle } from 'lucide-react';
import { useProStatus } from '../../context/ProContext';
import { ToolRoute } from '../../utils/routes';
import { PartialUiMap, UiLang, pickLocalized } from '../../utils/siteI18n';
import { TOOL_SEO_CONTENT } from '../../utils/toolSeoContent';
import { TOOL_SEO_OVERVIEW } from '../../utils/toolSeoOverview';
import { AdSlot } from '../AdSlot';

interface ToolSeoSectionProps {
  route: ToolRoute;
  uiLang: UiLang;
  isPro?: boolean;
  onOpenProModal: () => void;
}

interface BiodataSeoGuidePack {
  introHeading: string;
  introParagraph: string;
  featuresHeading: string;
  features: { title: string; detail: string }[];
  faqHeading: string;
}

const BIODATA_SEO_GUIDE: PartialUiMap<BiodataSeoGuidePack> = {
  en: {
    introHeading: 'Create Your Indian Marriage Biodata Online in Any Language',
    introParagraph:
      'SadhanBox offers a fast, free marriage biodata maker online crafted for Indian families across every state and community. Designed as a versatile multilingual biodata creator, it lets you prepare a clean Indian marriage biodata format PDF in minutes—whether you need a traditional Marathi lagna biodata, a Hindi marriage biodata maker, or a regional profile with family and career details. Type effortlessly in your native script, preview live on an A4 sheet, and download your print-ready PDF with zero sign-up.',
    featuresHeading: 'Key Features of SadhanBox Marriage Biodata Maker',
    features: [
      {
        title: 'Supports All Indian Languages',
        detail:
          'Type and generate your biodata effortlessly in English, Hindi (हिंदी), Marathi (मराठी), Gujarati (ગુજરાતી), Tamil (தமிழ்), Telugu (తెలుగు), Kannada (ಕನ್ನಡ), Bengali (বাংলা), Punjabi (ਪੰਜਾਬੀ), and any other regional language.',
      },
      {
        title: 'Culturally Inclusive Fields',
        detail:
          "Customize personal, educational, career, family, and traditional details (Rashi, Nakshatra, Gotra, Manglik status, or community-specific sections) as per your family's preferences.",
      },
      {
        title: 'Instant High-Quality PDF Download',
        detail:
          'Get a clean, print-ready A4 PDF ideal for sharing on WhatsApp or printing—with zero watermarks and no sign-up required.',
      },
      {
        title: '100% Privacy Guaranteed',
        detail:
          'All your personal details and photos stay strictly on your own device/browser; nothing is uploaded or stored on any server.',
      },
      {
        title: 'Mobile & Desktop Friendly',
        detail:
          'Works smoothly on any smartphone or computer browser without installing any app.',
      },
    ],
    faqHeading: 'Frequently Asked Questions (FAQ)',
  },
  mr: {
    introHeading: 'कोणत्याही भारतीय भाषेत ऑनलाइन लग्न बायोडाटा तयार करा',
    introParagraph:
      'SadhanBox चा हा मोफत ऑनलाइन लग्न बायोडाटा मेकर संपूर्ण भारतातील सर्व समाज व कुटुंबांसाठी तयार करण्यात आला आहे. या बहुभाषिक बायोडाटा क्रिएटरच्या मदतीने तुम्ही पारंपरिक मराठी लग्न बायोडाटा, हिंदी मॅरेज बायोडाटा किंवा तुमच्या प्रादेशिक भाषेतील भारतीय मॅरेज बायोडाटा फॉरमॅट PDF काही मिनिटांत बनवू शकता. तुमच्या आवडत्या भाषेत माहिती भरा, फोटो जोडा आणि कोणतीही नोंदणी न करता थेट A4 PDF डाउनलोड करा.',
    featuresHeading: 'SadhanBox लग्न बायोडाटा मेकरची प्रमुख वैशिष्ट्ये',
    features: [
      {
        title: 'सर्व भारतीय भाषांना सपोर्ट',
        detail:
          'इंग्रजी, हिंदी (हिंदी), मराठी (मराठी), गुजराती (ગુજરાતી), तमिळ (தமிழ்), तेलुगू (తెలుగు), कन्नड (ಕನ್ನಡ), बंगाली (বাংলা), पंजाबी (ਪੰਜਾਬੀ) आणि इतर कोणत्याही प्रादेशिक भाषेत सहज बायोडाटा तयार करा.',
      },
      {
        title: 'सांस्कृतिक व समाजनुरूप रकाने',
        detail:
          'तुमच्या कुटुंबाच्या पद्धतीनुसार वैयक्तिक, शैक्षणिक, नोकरी, कौटुंबिक व पारंपरिक माहिती (राशी, नक्षत्र, गोत्र, मांगलिक स्थिती किंवा धर्मनिरपेक्ष/समुदाय विशेष विभाग) सानुकूलित करा.',
      },
      {
        title: 'झटपट उच्च-गुणवत्तेची PDF डाउनलोड',
        detail:
          'WhatsApp वर शेअर करण्यासाठी किंवा प्रिंट करण्यासाठी स्वच्छ A4 PDF मिळवा—कोणत्याही लॉगिनशिवाय.',
      },
      {
        title: '१००% गोपनीयतेची हमी',
        detail:
          'तुमची सर्व वैयक्तिक माहिती आणि फोटो केवळ तुमच्या डिव्हाइस/ब्राउझरवर राहतात; काहीही सर्व्हरवर अपलोड किंवा सेव्ह केले जात नाही.',
      },
      {
        title: 'मोबाईल व कॉम्प्युटरवर सहज वापर',
        detail:
          'कोणतेही अ‍ॅप इन्स्टॉल न करता कोणत्याही स्मार्टफोन किंवा संगणक ब्राउझरवर सुरळीत चालते.',
      },
    ],
    faqHeading: 'नेहमी विचारले जाणारे प्रश्न (FAQ)',
  },
  hi: {
    introHeading: 'किसी भी भारतीय भाषा में ऑनलाइन मैरिज बायोडाटा बनाएं',
    introParagraph:
      'SadhanBox का यह फ्री मैरिज बायोडाटा मेकर ऑनलाइन भारत के हर परिवार और समुदाय के लिए तैयार किया गया है। इस बहुभाषी बायोडाटा क्रिएटर से आप कुछ ही मिनटों में अपना हिंदी मैरिज बायोडाटा, मराठी लग्न बायोडाटा या किसी भी क्षेत्रीय भाषा का इंडियन मैरिज बायोडाटा फॉर्मेट PDF बना सकते हैं। अपनी मातृभाषा में विवरण भरें, फोटो क्रॉप करें और बिना लॉगिन तुरंत प्रिंट-रेडी A4 PDF डाउनलोड करें।',
    featuresHeading: 'SadhanBox मैरिज बायोडाटा मेकर की मुख्य विशेषताएँ',
    features: [
      {
        title: 'सभी भारतीय भाषाओं का सपोर्ट',
        detail:
          'अंग्रेजी, हिंदी (हिंदी), मराठी (मराठी), गुजराती (ગુજરાતી), तमिल (தமிழ்), तेलुगु (తెలుగు), कन्नड़ (ಕನ್ನಡ), बंगाली (বাংলা), पंजाबी (ਪੰਜਾਬੀ) और किसी भी अन्य क्षेत्रीय भाषा में आसानी से बायोडाटा बनाएं।',
      },
      {
        title: 'सांस्कृतिक व पारंपरिक फील्ड्स',
        detail:
          'अपने परिवार की परंपरा के अनुसार व्यक्तिगत, शिक्षा, करियर, परिवार और पारंपरिक विवरण (राशि, नक्षत्र, गोत्र, मांगलिक स्थिति या समुदाय-विशिष्ट अनुभाग) कस्टमाइज़ करें।',
      },
      {
        title: 'तुरंत उच्च-गुणवत्ता PDF डाउनलोड',
        detail:
          'WhatsApp पर शेयर करने या प्रिंट निकालने के लिए साफ, प्रिंट-रेडी A4 PDF पाएं—बिना किसी साइन-अप के।',
      },
      {
        title: '१००% गोपनीयता की गारंटी',
        detail:
          'आपकी सभी व्यक्तिगत जानकारी और फोटो केवल आपके अपने डिवाइस/ब्राउज़र में रहते हैं; कुछ भी किसी सर्वर पर अपलोड या स्टोर नहीं होता।',
      },
      {
        title: 'मोबाइल और डेस्कटॉप फ्रेंडली',
        detail:
          'बिना कोई ऐप इंस्टॉल किए किसी भी स्मार्टफोन या कंप्यूटर ब्राउज़र पर आसानी से काम करता है।',
      },
    ],
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
  },
};

const VISITING_CARD_SEO_GUIDE: PartialUiMap<{
  guideHeading: string;
  guideParagraph: string;
  faqHeading: string;
}> = {
  en: {
    guideHeading: 'How to Create a Free Digital Visiting Card Online?',
    guideParagraph:
      'Create a modern, interactive digital business card in minutes using SadhanBox. Enter your business details, upload your logo or photo, choose from 8 professional templates, and download a clickable PDF with direct Call, WhatsApp, Email, and Google Maps links—100% free with zero watermarks.',
    faqHeading: 'Frequently Asked Questions (FAQ)',
  },
  mr: {
    guideHeading: 'मोफत डिजिटल व्हिजिटिंग कार्ड ऑनलाइन कसे बनवावे?',
    guideParagraph:
      'SadhanBox वापरून काही मिनिटांत आधुनिक, इंटरअ‍ॅक्टिव्ह डिजिटल बिझनेस कार्ड तयार करा. तुमचा व्यवसाय व संपर्क तपशील भरा, लोगो किंवा फोटो अपलोड करा, ८ व्यावसायिक टेम्प्लेट्समधून निवडा आणि थेट कॉल, WhatsApp, ईमेल आणि Google Maps लिंक्ससह क्लिकेबल PDF डाउनलोड करा—१००% मोफत व वॉटरमार्कशिवाय.',
    faqHeading: 'नेहमी विचारले जाणारे प्रश्न (FAQ)',
  },
  hi: {
    guideHeading: 'मुफ्त डिजिटल विजिटिंग कार्ड ऑनलाइन कैसे बनाएं?',
    guideParagraph:
      'SadhanBox की मदद से कुछ ही मिनटों में आधुनिक, इंटरैक्टिव डिजिटल बिजनेस कार्ड बनाएं। अपना व्यवसाय विवरण भरें, लोगो या फोटो अपलोड करें, 8 प्रोफेशनल टेम्प्लेट्स में से चुनें और सीधे कॉल, WhatsApp, ईमेल और Google Maps लिंक के साथ क्लिकेबल PDF डाउनलोड करें—100% मुफ्त और बिना किसी वॉटरमार्क के।',
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
  },
};

export const ToolSeoSection: React.FC<ToolSeoSectionProps> = ({
  route,
  uiLang,
  onOpenProModal,
}) => {
  const { isPro } = useProStatus();
  const seoBlock = pickLocalized(TOOL_SEO_CONTENT[route], uiLang);
  const overviewBlock = TOOL_SEO_OVERVIEW[route]
    ? pickLocalized(TOOL_SEO_OVERVIEW[route], uiLang)
    : undefined;
  if (!seoBlock) return null;

  if (route === '/visiting-card-maker') {
    const vGuide = pickLocalized(VISITING_CARD_SEO_GUIDE, uiLang);
    return (
      <div lang={uiLang} dir="ltr" className="w-full max-w-full box-border space-y-6 mt-6">
        <AdSlot
          slotId={`sadhanbox-${route.replace('/', '')}`}
          isPro={isPro}
          uiLang={uiLang}
          onOpenProModal={onOpenProModal}
        />

        <section
          aria-label="Digital Visiting Card Guide and FAQ"
          className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-3xl p-4 sm:p-7 space-y-6 shadow-2xs"
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white break-words">
                {vGuide.guideHeading}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
              {vGuide.guideParagraph}
            </p>
          </div>

          <div className="pt-5 border-t border-indigo-100 dark:border-white/10 space-y-4">
            <div className="flex items-center gap-2 min-w-0">
              <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white break-words">
                {vGuide.faqHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {seoBlock.faqs.map((item, idx) => (
                <article
                  key={idx}
                  className="bg-indigo-50/45 dark:bg-[#0B0F19]/75 border border-indigo-200/70 dark:border-white/10 rounded-2xl p-4 space-y-1.5"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug break-words">
                    {item.q}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                    {item.a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (route === '/biodata-maker') {
    const guide = pickLocalized(BIODATA_SEO_GUIDE, uiLang);
    return (
      <div lang={uiLang} dir="ltr" className="w-full max-w-full box-border space-y-6 mt-6">
        {/* AdSense Slot (Automatically hidden for Pro users) */}
        <AdSlot
          slotId={`sadhanbox-${route.replace('/', '')}`}
          isPro={isPro}
          uiLang={uiLang}
          onOpenProModal={onOpenProModal}
        />

        {/* Multilingual Pan-India SEO Content & FAQ Section */}
        <section
          aria-label="Marriage Biodata Maker Guide and FAQ"
          className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-3xl p-4 sm:p-7 space-y-7 shadow-2xs"
        >
          {/* Intro Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white break-words">
                {guide.introHeading}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
              {guide.introParagraph}
            </p>
          </div>

          {/* Key Features (5 Bullets) */}
          <div className="pt-5 border-t border-indigo-100 dark:border-white/10 space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white break-words">
              {guide.featuresHeading}
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {guide.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5 break-words">
                  <CheckCircle2
                    className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">
                    <strong className="font-bold text-slate-900 dark:text-white">{feat.title}:</strong>{' '}
                    {feat.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Frequently Asked Questions (4 Q&As using <h3> for questions) */}
          <div className="pt-5 border-t border-indigo-100 dark:border-white/10 space-y-4">
            <div className="flex items-center gap-2 min-w-0">
              <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white break-words">
                {guide.faqHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {seoBlock.faqs.map((item, idx) => (
                <article
                  key={idx}
                  className="bg-indigo-50/45 dark:bg-[#0B0F19]/75 border border-indigo-200/70 dark:border-white/10 rounded-2xl p-4 space-y-1.5"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug break-words">
                    {item.q}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                    {item.a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-full box-border space-y-6 mt-6">
      {/* AdSense Slot (Automatically hidden for Pro users) */}
      <AdSlot
        slotId={`sadhanbox-${route.replace('/', '')}`}
        isPro={isPro}
        uiLang={uiLang}
        onOpenProModal={onOpenProModal}
      />

      {/* Compact On-Page SEO Tool Guide Overview */}
      {overviewBlock && (
        <section className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-words">
              {overviewBlock.heading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
            {overviewBlock.body}
          </p>
        </section>
      )}

      {/* How to Use + FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full max-w-full">
        <div className="lg:col-span-5 min-w-0 bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3 box-border shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-white break-words">
            {seoBlock.howToTitle}
          </h2>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside break-words">
            {seoBlock.steps.map((step, idx) => (
              <li key={idx} className="break-words">{step}</li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7 min-w-0 bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3 box-border shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white break-words">
              {seoBlock.faqTitle}
            </h2>
          </div>

          <div className="space-y-2">
            {seoBlock.faqs.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group bg-indigo-50/45 dark:bg-[#0B0F19]/75 border border-indigo-200/70 dark:border-white/10 rounded-xl px-3.5 sm:px-4 py-2.5"
              >
                <summary className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-white cursor-pointer list-none break-words">
                  <span className="min-w-0 break-words">{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-indigo-600 dark:text-cyan-300 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
