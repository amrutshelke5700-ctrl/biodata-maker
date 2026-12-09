import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { AppRoute } from '../utils/routes';
import { IS_FREE_PROMO_ACTIVE } from '../utils/proState';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../utils/siteI18n';

interface SeoGuideFooterProps {
  uiLang: UiLang;
  onNavigate: (route: AppRoute) => void;
  onOpenFeedbackModal?: () => void;
}

const FOOTER_FEEDBACK_LABEL: PartialUiMap<string> = {
  en: '💬 Feedback / Review',
  mr: '💬 Feedback / Review',
  hi: '💬 Feedback / Review',
};

const FOOTER_FAQS_BY_LANG: PartialUiMap<{
  toggleLabel: string;
  guideTitle: string;
  guideDesc: string;
  faqs: { q: string; a: string }[];
}> = {
  en: {
    toggleLabel: 'How SadhanBox works · Guide & FAQs',
    guideTitle: 'SadhanBox — 40+ AI Studio & Utility Tools in One Browser Suite',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox gives you instant access to 40+ tools—AI Video Studio, Video Editor, Faceless Video Maker, ATS Resume Tailor, Marriage Biodata Maker, Resume Maker, Digital Visiting Card Maker, Passport Photo Maker, PDF Compressor, Scan Cleaner, Image Compressor, Signature Resize, QR Generator, and more—100% free until Jan 1, 2027 with zero sign-up.'
      : 'SadhanBox gives you instant access to 40+ AI Studio and Utility tools inside your browser with zero sign-up.',
    faqs: [
      {
        q: 'Is my data private while using SadhanBox tools?',
        a: 'Yes! Client-side utility tools run strictly inside your browser. Files and personal details never leave your device.',
      },
      {
        q: 'How do I download a Biodata or Resume PDF?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'Fill in your details, choose any template, and click Download HD PDF to save your watermark-free A4 PDF immediately.'
          : 'Fill in your details, choose a template, and click Download to save your A4 PDF immediately.',
      },
      {
        q: 'Are all AI Studio and Utility tools really free?',
        a: 'Yes! All 40 tools are 100% Free Until Jan 1, 2027, including 2 Free Demo Credits for heavy cloud GPU video tools and unlimited browser processing.',
      },
    ],
  },
  mr: {
    toggleLabel: 'SadhanBox कसे वापरावे? · मार्गदर्शक व प्रश्नोत्तरे',
    guideTitle: 'SadhanBox — एकाच ठिकाणी ४०+ AI व उपयुक्त साधने',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox वर तुम्हाला AI व्हिडिओ स्टुडिओ, लग्न बायोडाटा मेकर, रेझ्युमे मेकर, डिजिटल व्हिजिटिंग कार्ड, पासपोर्ट फोटो, PDF कॉम्प्रेसर, इमेज कॉम्प्रेसर आणि ४०+ साधने १ जानेवारी २०२७ पर्यंत १००% मोफत मिळतात.'
      : 'SadhanBox वर सर्व ४०+ AI व दैनंदिन साधने तुमच्या ब्राउझरमध्ये उपलब्ध आहेत.',
    faqs: [
      {
        q: 'SadhanBox वापरताना माझा डेटा सुरक्षित राहतो का?',
        a: 'होय! सर्व युटिलिटी साधने पूर्णपणे तुमच्या ब्राउझरमध्ये चालतात व कोणतीही माहिती सर्व्हरवर पाठवली जात नाही.',
      },
      {
        q: 'बायोडाटा व रेझ्युमे PDF मध्ये कसा डाउनलोड करावा?',
        a: 'माहिती भरून कोणतेही आवडते टेम्प्लेट निवडा आणि HD PDF डाउनलोड बटणावर क्लिक करा.',
      },
      {
        q: 'AI व्हिडिओ स्टुडिओ व इतर सर्व साधने मोफत आहेत का?',
        a: 'होय, १ जानेवारी २०२७ पर्यंत सर्व ४० साधने मोफत आहेत व हेवी GPU व्हिडिओ टूल्ससाठी २ मोफत डेमो क्रेडिट्स समाविष्ट आहेत.',
      },
    ],
  },
  hi: {
    toggleLabel: 'SadhanBox का उपयोग कैसे करें? · गाइड और प्रश्न',
    guideTitle: 'SadhanBox — एक ही स्थान पर ४०+ AI और उपयोगी टूल्स',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox पर आपको AI वीडियो स्टूडियो, मैरिज बायोडाटा मेकर, रिज्यूमे मेकर, डिजिटल विजिटिंग कार्ड, पासपोर्ट फोटो, PDF कंप्रेसर, इमेज कंप्रेसर और ४०+ टूल्स १ जनवरी २०२७ तक १००% मुफ्त मिलते हैं।'
      : 'SadhanBox के सभी ४०+ AI और उपयोगी टूल्स सीधे आपके ब्राउज़र में काम करते हैं।',
    faqs: [
      {
        q: 'क्या SadhanBox टूल्स इस्तेमाल करते समय मेरा डेटा सुरक्षित रहता है?',
        a: 'हां! सभी ब्राउज़र यूटिलिटी टूल्स पूरी तरह आपके ब्राउज़र में चलते हैं और कोई भी फाइल सर्वर पर सेव नहीं होती।',
      },
      {
        q: 'बायोडाटा और रिज्यूमे PDF में कैसे डाउनलोड करें?',
        a: 'जानकारी भरकर कोई भी टेम्प्लेट चुनें और HD PDF डाउनलोड बटन पर क्लिक करें।',
      },
      {
        q: 'क्या AI स्टूडियो और अन्य सभी टूल्स मुफ्त हैं?',
        a: 'हां, १ जनवरी २०२७ तक सभी ४० टूल्स १००% मुफ्त हैं और भारी GPU वीडियो टूल्स के लिए २ मुफ्त डेमो क्रेडिट शामिल हैं।',
      },
    ],
  },
};

export const SeoGuideFooter: React.FC<SeoGuideFooterProps> = ({
  uiLang,
  onNavigate,
  onOpenFeedbackModal,
}) => {
  const s = getSiteStrings(uiLang);
  const content = pickLocalized(FOOTER_FAQS_BY_LANG, uiLang);
  const feedbackLabel = pickLocalized(FOOTER_FEEDBACK_LABEL, uiLang);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  return (
    <section
      lang={uiLang}
      dir="ltr"
      aria-label={content.toggleLabel}
      className="bg-transparent"
    >
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-3 box-border">
        {/* Mandatory Legal Links + Quick Guide Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <nav
            aria-label="Legal Navigation"
            className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="py-1 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {s.footerAbout}
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="py-1 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {s.footerPrivacy}
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="py-1 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {s.footerTerms}
            </a>
            <a
              href="/refund-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/refund-policy');
              }}
              className="py-1 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {s.footerRefund}
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="py-1 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {s.footerContact}
            </a>
            {onOpenFeedbackModal && (
              <button
                type="button"
                onClick={onOpenFeedbackModal}
                className="py-1 font-semibold text-[#1E40AF] dark:text-cyan-300 hover:text-[#2563EB] dark:hover:text-cyan-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                {feedbackLabel}
              </button>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setIsGuideOpen((prev) => !prev)}
            aria-expanded={isGuideOpen}
            aria-controls="seo-marathi-guide-panel"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer text-left max-w-full"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
            <span className="break-words">{content.toggleLabel}</span>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 text-slate-600 dark:text-cyan-300 shrink-0 transition-transform ${
                isGuideOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        <div
          id="seo-marathi-guide-panel"
          hidden={!isGuideOpen}
          className={isGuideOpen ? 'pt-2 grid grid-cols-1 lg:grid-cols-12 gap-5 w-full max-w-full' : 'hidden'}
        >
          <div className="lg:col-span-5 min-w-0 box-border bg-white dark:bg-[#151B2E]/90 rounded-xl border border-slate-200/80 dark:border-white/10 p-4">
            <h2 className="text-xs font-bold text-slate-800 dark:text-white mb-2 break-words">{content.guideTitle}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">{content.guideDesc}</p>
          </div>

          <div className="lg:col-span-7 min-w-0 space-y-2">
            {content.faqs.map((faq, i) => (
              <details
                key={i}
                className="group min-w-0 box-border bg-white dark:bg-[#151B2E]/90 rounded-xl border border-slate-200/80 dark:border-white/10 px-4 py-2.5"
              >
                <summary className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer list-none">
                  <span className="break-words min-w-0">{faq.q}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-cyan-300 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
