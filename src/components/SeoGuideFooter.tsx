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
    guideTitle: 'SadhanBox — 20 Utility Tools in One Browser Suite',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox gives you instant access to Marriage Biodata Maker, Resume Maker, Digital Visiting Card Maker, Passport Photo Maker, ID Card A4 Print Maker, PDF Compressor, PDF to JPG & Scan Cleaner, GST Invoice & Quotation Maker, Digital Invitation & Festival Cards, Signature & Thumb Resize, Rent Receipt & Salary Slip Generator, GST & EMI Calculator, Image Format Converter, Word Counter & Marathi/Hindi Typing Pad, AI Background Remover, PDF Merge & Split, KB Image Compressor, QR Code Generator, Age Calculator, and Watermark Adder — all 100% free with zero sign-up.'
      : 'SadhanBox gives you instant access to Marriage Biodata Maker, Resume Maker, Digital Visiting Card Maker, Passport Photo Maker, ID Card A4 Print Maker, PDF Compressor, PDF to JPG & Scan Cleaner, GST Invoice & Quotation Maker, Digital Invitation & Festival Cards, Signature & Thumb Resize, Rent Receipt & Salary Slip Generator, GST & EMI Calculator, Image Format Converter, Word Counter & Marathi/Hindi Typing Pad, AI Background Remover, PDF Merge & Split, KB Image Compressor, QR Code Generator, Age Calculator, and Pro Watermark Adder with zero sign-up.',
    faqs: [
      {
        q: 'Is my data private while using SadhanBox tools?',
        a: 'Yes! All 20 tools run strictly inside your browser (Client-Side). Files and personal details never leave your device.',
      },
      {
        q: 'How do I download a Biodata or Resume PDF?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'Fill in your details, choose any template, and click Download HD PDF to save your watermark-free A4 PDF immediately.'
          : 'Fill in your details, choose a template, and click Free Sample Download or Unlock Pro HD PDF to save your A4 PDF immediately.',
      },
      {
        q: 'Are Background Remover, PDF Tools, and Image Compressor free?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'Yes! All 20 tools, templates, HD downloads, and Watermark Adder are 100% free with zero sign-up or watermarks.'
          : 'Yes, daily individual processing across all 19 free tools is completely free, and Pro Pass (₹49/mo) removes all ads and unlocks Pro Watermark Adder and batch tools.',
      },
    ],
  },
  mr: {
    toggleLabel: 'SadhanBox कसे वापरावे? · मार्गदर्शक व प्रश्नोत्तरे',
    guideTitle: 'SadhanBox — एकाच ठिकाणी २० उपयुक्त साधने',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox वर तुम्हाला लग्न बायोडाटा मेकर, रेझ्युमे मेकर, डिजिटल व्हिजिटिंग कार्ड मेकर, पासपोर्ट फोटो मेकर, आधार/पॅन ID कार्ड प्रिंट मेकर, PDF कॉम्प्रेसर, PDF ते JPG व स्कॅन क्लीनर, GST बिल व कोटेशन मेकर, डिजिटल निमंत्रण व सण कार्ड्स, सही व अंगठा रिसाईझ, घरभाडे पावती व पगार स्लिप, GST व EMI कॅल्क्युलेटर, इमेज फॉरमॅट कन्व्हर्टर, वर्ड काउंटर व मराठी/हिंदी टायपिंग पॅड, बॅकग्राउंड रिमूव्हर, PDF टूल्स, इमेज कॉम्प्रेसर, QR Code जनरेटर, वय कॅल्क्युलेटर आणि वॉटरमार्क ॲडर ही सर्व साधने १००% मोफत मिळतात.'
      : 'SadhanBox वर तुम्हाला लग्न बायोडाटा मेकर, रेझ्युमे मेकर, डिजिटल व्हिजिटिंग कार्ड मेकर, पासपोर्ट फोटो मेकर, आधार/पॅन ID कार्ड प्रिंट मेकर, PDF कॉम्प्रेसर, PDF ते JPG व स्कॅन क्लीनर, GST बिल व कोटेशन मेकर, डिजिटल निमंत्रण व सण कार्ड्स, सही व अंगठा रिसाईझ, घरभाडे पावती व पगार स्लिप, GST व EMI कॅल्क्युलेटर, इमेज फॉरमॅट कन्व्हर्टर, वर्ड काउंटर व मराठी/हिंदी टायपिंग पॅड, बॅकग्राउंड रिमूव्हर, PDF टूल्स, इमेज कॉम्प्रेसर, QR Code जनरेटर, वय कॅल्क्युलेटर आणि Pro वॉटरमार्क ॲडर ही सर्व साधने विना-साइनअप मिळतात.',
    faqs: [
      {
        q: 'SadhanBox वापरताना माझा डेटा सुरक्षित राहतो का?',
        a: 'होय! सर्व २० साधने पूर्णपणे तुमच्या ब्राउझरमध्ये चालतात व कोणतीही माहिती सर्व्हरवर पाठवली जात नाही.',
      },
      {
        q: 'बायोडाटा व रेझ्युमे PDF मध्ये कसा डाउनलोड करावा?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'माहिती भरून कोणतेही आवडते टेम्प्लेट निवडा आणि HD PDF डाउनलोड बटणावर क्लिक करा.'
          : 'माहिती भरून आवडते टेम्प्लेट निवडा आणि मोफत नमुना किंवा Pro HD PDF डाउनलोड बटणावर क्लिक करा.',
      },
      {
        q: 'बॅकग्राउंड रिमूव्हर, PDF टूल्स व इमेज कॉम्प्रेसर मोफत आहेत का?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'होय, सर्व २० साधने, सर्व टेम्प्लेट्स आणि वॉटरमार्क ॲडर सध्या पूर्णपणे मोफत आहेत.'
          : 'होय, १९ मुख्य साधनांचा दैनंदिन वापर पूर्णपणे मोफत आहे व Pro पास (₹49) द्वारे जाहिरातमुक्त अनुभव आणि Pro वॉटरमार्क ॲडर मिळतो.',
      },
    ],
  },
  hi: {
    toggleLabel: 'SadhanBox का उपयोग कैसे करें? · गाइड और प्रश्न',
    guideTitle: 'SadhanBox — एक ही स्थान पर २० उपयोगी टूल्स',
    guideDesc: IS_FREE_PROMO_ACTIVE
      ? 'SadhanBox पर आपको मैरिज बायोडाटा मेकर, रिज्यूमे मेकर, डिजिटल विजिटिंग कार्ड मेकर, पासपोर्ट फोटो मेकर, आधार/पैन ID कार्ड प्रिंट मेकर, PDF कंप्रेसर, PDF से JPG व स्कैन क्लीनर, GST बिल व कोटेशन मेकर, डिजिटल निमंत्रण व त्यौहार कार्ड्स, सिग्नेचर व थंब रिसाइज़, रेंट रसीद व सैलरी स्लिप, GST व EMI कैलकुलेटर, इमेज फॉर्मेट कन्वर्टर, वर्ड काउंटर व मराठी/हिंदी टाइपिंग पैड, बैकग्राउंड रिमूवर, PDF टूल्स, इमेज कंप्रेसर, QR Code जनरेटर, आयु कैलकुलेटर और वॉटरमार्क ऐडर सभी टूल्स १००% मुफ्त मिलते हैं।'
      : 'SadhanBox पर आपको मैरिज बायोडाटा मेकर, रिज्यूमे मेकर, डिजिटल विजिटिंग कार्ड मेकर, पासपोर्ट फोटो मेकर, आधार/पैन ID कार्ड प्रिंट मेकर, PDF कंप्रेसर, PDF से JPG व स्कैन क्लीनर, GST बिल व कोटेशन मेकर, डिजिटल निमंत्रण व त्यौहार कार्ड्स, सिग्नेचर व थंब रिसाइज़, रेंट रसीद व सैलरी स्लिप, GST व EMI कैलकुलेटर, इमेज फॉर्मेट कन्वर्टर, वर्ड काउंटर व मराठी/हिंदी टाइपिंग पैड, बैकग्राउंड रिमूवर, PDF टूल्स, इमेज कंप्रेसर, QR Code जनरेटर, आयु कैलकुलेटर और Pro वॉटरमार्क ऐडर बिना साइन-अप मिलते हैं।',
    faqs: [
      {
        q: 'क्या SadhanBox टूल्स इस्तेमाल करते समय मेरा डेटा सुरक्षित रहता है?',
        a: 'हां! सभी २० टूल्स पूरी तरह आपके ब्राउज़र में चलते हैं और कोई भी फाइल सर्वर पर अपलोड नहीं होती।',
      },
      {
        q: 'बायोडाटा और रिज्यूमे PDF में कैसे डाउनलोड करें?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'जानकारी भरकर कोई भी टेम्प्लेट चुनें और HD PDF डाउनलोड बटन पर क्लिक करें।'
          : 'जानकारी भरकर टेम्प्लेट चुनें और मुफ्त सैंपल या Pro HD PDF डाउनलोड बटन पर क्लिक करें।',
      },
      {
        q: 'क्या बैकग्राउंड रिमूवर, PDF टूल्स और इमेज कंप्रेसर मुफ्त हैं?',
        a: IS_FREE_PROMO_ACTIVE
          ? 'हां, सभी २० टूल्स, सभी टेम्प्लेट्स और वॉटरमार्क ऐडर पूरी तरह मुफ्त हैं।'
          : 'हां, १९ मुख्य टूल्स का दैनिक उपयोग पूरी तरह मुफ्त है और Pro पास (₹49) से सभी विज्ञापन हटते हैं और Pro वॉटरमार्क ऐडर अनलॉक होता है।',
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
      className="border-t border-slate-100 bg-slate-50/60"
    >
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-3 box-border">
        {/* Mandatory Legal Links + Quick Guide Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <nav
            aria-label="Legal Navigation"
            className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"
          >
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="py-1 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {s.footerAbout}
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="py-1 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {s.footerPrivacy}
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="py-1 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {s.footerTerms}
            </a>
            <a
              href="/refund-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/refund-policy');
              }}
              className="py-1 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {s.footerRefund}
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="py-1 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {s.footerContact}
            </a>
            {onOpenFeedbackModal && (
              <button
                type="button"
                onClick={onOpenFeedbackModal}
                className="py-1 font-semibold text-[#1E40AF] hover:text-[#2563EB] transition-colors whitespace-nowrap cursor-pointer"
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
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer text-left max-w-full"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span className="break-words">{content.toggleLabel}</span>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 text-slate-600 shrink-0 transition-transform ${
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
          <div className="lg:col-span-5 min-w-0 box-border bg-white rounded-xl border border-slate-200/80 p-4">
            <h2 className="text-xs font-bold text-slate-800 mb-2 break-words">{content.guideTitle}</h2>
            <p className="text-xs text-slate-600 leading-relaxed break-words">{content.guideDesc}</p>
          </div>

          <div className="lg:col-span-7 min-w-0 space-y-2">
            {content.faqs.map((faq, i) => (
              <details
                key={i}
                className="group min-w-0 box-border bg-white rounded-xl border border-slate-200/80 px-4 py-2.5"
              >
                <summary className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 cursor-pointer list-none">
                  <span className="break-words min-w-0">{faq.q}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
