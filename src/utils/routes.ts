import { UiLang } from './siteI18n';
import { IS_FREE_PROMO_ACTIVE } from './proState';
import { REGIONAL_TOOL_TRANSLATIONS } from './regionalToolCatalog';
import { RegionalLangCode } from './regionalSiteStrings';

export type ToolRoute =
  | '/biodata-maker'
  | '/resume-maker'
  | '/background-remover'
  | '/pdf-tools'
  | '/image-compressor'
  | '/qr-generator'
  | '/age-calculator'
  | '/passport-photo-maker'
  | '/signature-resize'
  | '/rent-receipt-generator'
  | '/gst-emi-calculator'
  | '/image-converter'
  | '/word-counter-typing'
  | '/watermark-adder'
  | '/pdf-compressor'
  | '/id-card-print'
  | '/invitation-card-maker'
  | '/gst-invoice-maker'
  | '/pdf-to-jpg-scanner'
  | '/visiting-card-maker'
  | '/ai-video-studio';

export type LegalRoute = '/about' | '/privacy-policy' | '/terms' | '/refund-policy' | '/contact';

export type AppRoute = '/' | ToolRoute | LegalRoute;

type CoreLangMap = Record<'en' | 'mr' | 'hi', string>;

export interface ToolCatalogItem {
  route: ToolRoute;
  id: string;
  isProOnly?: boolean;
  isCreditPro?: boolean;
  isFeatured?: boolean;
  title: Record<UiLang, string>;
  shortDesc: Record<UiLang, string>;
  metaLabel: Record<UiLang, string>;
  accentBg: string;
  accentText: string;
  seoTitle: Record<UiLang, string>;
  h1Title: Record<UiLang, string>;
  seoDescription: Record<UiLang, string>;
}

interface RawToolCatalogItem {
  route: ToolRoute;
  id: string;
  isProOnly?: boolean;
  isCreditPro?: boolean;
  isFeatured?: boolean;
  title: CoreLangMap;
  shortDesc: CoreLangMap;
  metaLabel: CoreLangMap;
  accentBg: string;
  accentText: string;
  seoTitle: CoreLangMap;
  h1Title: CoreLangMap;
  seoDescription: CoreLangMap;
}

const REGIONAL_CODES: RegionalLangCode[] = ['gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa', 'or'];

function enrichToolCatalogItem(raw: RawToolCatalogItem): ToolCatalogItem {
  const regional = REGIONAL_TOOL_TRANSLATIONS[raw.id];
  const title = { ...raw.title } as Record<UiLang, string>;
  const shortDesc = { ...raw.shortDesc } as Record<UiLang, string>;
  const baseMetaLabel: CoreLangMap =
    IS_FREE_PROMO_ACTIVE && raw.id === 'watermark-adder'
      ? {
          en: 'Image · PDF · Video',
          mr: 'इमेज · PDF · व्हिडिओ',
          hi: 'इमेज · PDF · वीडियो',
        }
      : raw.metaLabel;
  const metaLabel = { ...baseMetaLabel } as Record<UiLang, string>;
  const seoTitle = { ...raw.seoTitle } as Record<UiLang, string>;
  const h1Title = { ...raw.h1Title } as Record<UiLang, string>;
  const seoDescription = { ...raw.seoDescription } as Record<UiLang, string>;

  for (const code of REGIONAL_CODES) {
    const t = regional?.[code];
    title[code] = t?.title ?? raw.title.en;
    shortDesc[code] = t?.shortDesc ?? raw.shortDesc.en;
    metaLabel[code] = t?.metaLabel ?? baseMetaLabel.en;
    seoTitle[code] = t ? `${t.title} | SadhanBox` : raw.seoTitle.en;
    h1Title[code] = t?.title ?? raw.h1Title.en;
    seoDescription[code] = t?.shortDesc ?? raw.seoDescription.en;
  }

  return {
    ...raw,
    title,
    shortDesc,
    metaLabel,
    seoTitle,
    h1Title,
    seoDescription,
  };
}

const RAW_TOOL_CATALOG: RawToolCatalogItem[] = [
  {
    route: '/biodata-maker',
    id: 'biodata-maker',
    title: {
      en: 'Marriage Biodata Maker',
      mr: 'लग्न बायोडाटा मेकर',
      hi: 'मैरिज बायोडाटा मेकर',
    },
    shortDesc: {
      en: 'Create a printable A4 marriage biodata in 2 minutes with 110 traditional and modern templates, photo cropper, and instant PDF download.',
      mr: 'पारंपरिक पैठणी, शाही पेशवाई व ११० आधुनिक टेम्प्लेट्ससह २ मिनिटांत लग्नाचा A4 बायोडाटा आणि PDF बनवा.',
      hi: '११० पारंपरिक और आधुनिक टेम्प्लेट्स, फोटो क्रॉपर और लाइव प्रिव्यू के साथ २ मिनट में शादी का A4 बायोडाटा PDF बनाएं।',
    },
    metaLabel: {
      en: '110 Templates · 12 Languages',
      mr: '११० डिझाईन्स · १२ भाषा',
      hi: '११० डिज़ाइन · १२ भाषाएँ',
    },
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
    seoTitle: {
      en: 'Free Indian Marriage Biodata Maker Online (All Languages) | SadhanBox',
      mr: 'मोफत भारतीय लग्न बायोडाटा मेकर ऑनलाइन (सर्व भाषा PDF) | SadhanBox',
      hi: 'फ्री इंडियन मैरिज बायोडाटा मेकर ऑनलाइन (सभी भाषाएँ PDF) | SadhanBox',
    },
    h1Title: {
      en: 'Free Marriage Biodata Maker Online — All Indian Languages',
      mr: 'मोफत लग्न बायोडाटा मेकर ऑनलाइन — सर्व भारतीय भाषा',
      hi: 'फ्री मैरिज बायोडाटा मेकर ऑनलाइन — सभी भारतीय भाषाएँ',
    },
    seoDescription: {
      en: 'Create a marriage biodata online for free in any Indian language (Hindi, Marathi, English, Gujarati, Tamil, Telugu & more). Download instant PDF without login.',
      mr: 'कोणत्याही भारतीय भाषेत (मराठी, हिंदी, इंग्रजी, गुजराती, तमिळ, तेलुगू व इतर) मोफत लग्न बायोडाटा ऑनलाइन बनवा आणि लॉगिनशिवाय झटपट PDF डाउनलोड करा.',
      hi: 'किसी भी भारतीय भाषा (हिंदी, मराठी, अंग्रेजी, गुजराती, तमिल, तेलुगु आदि) में मुफ्त मैरिज बायोडाटा ऑनलाइन बनाएं और बिना लॉगिन तुरंत PDF डाउनलोड करें।',
    },
  },
  {
    route: '/resume-maker',
    id: 'resume-maker',
    title: {
      en: 'Resume Maker',
      mr: 'नोकरी रेझ्युमे मेकर',
      hi: 'जॉब रिज्यूमे मेकर',
    },
    shortDesc: {
      en: 'Build a clean, recruiter-ready A4 job resume with education, work experience, skills, photo upload, and instant PDF export.',
      mr: 'नोकरीसाठी स्वच्छ, व्यावसायिक आणि प्रिंट-रेडी A4 रेझ्युमे तयार करून झटपट PDF डाउनलोड करा.',
      hi: 'नौकरी के लिए प्रोफेशनल और प्रिंट-रेडी A4 रिज्यूमे बनाएं और तुरंत PDF डाउनलोड करें।',
    },
    metaLabel: {
      en: 'Corporate Layouts · A4 PDF',
      mr: 'कॉर्पोरेट टेम्प्लेट्स · A4 PDF',
      hi: 'कॉर्पोरेट टेम्प्लेट्स · A4 PDF',
    },
    accentBg: 'bg-blue-50 border-blue-200',
    accentText: 'text-blue-700',
    seoTitle: {
      en: 'Free Resume Maker Online — A4 Job Resume PDF | SadhanBox',
      mr: 'फ्री रेझ्युमे मेकर ऑनलाइन — नोकरीसाठी A4 जॉब रेझ्युमे PDF | SadhanBox',
      hi: 'फ्री रिज्यूमे मेकर ऑनलाइन — नौकरी के लिए A4 जॉब रिज्यूमे PDF | SadhanBox',
    },
    h1Title: {
      en: 'Free Resume Maker Online — A4 Job Resume PDF',
      mr: 'मोफत रेझ्युमे मेकर ऑनलाइन — A4 जॉब रेझ्युमे PDF',
      hi: 'फ्री रिज्यूमे मेकर ऑनलाइन — A4 जॉब रिज्यूमे PDF',
    },
    seoDescription: {
      en: 'Create a recruiter-ready A4 job resume online free with corporate CV layouts, education, experience, skills, and instant PDF download with zero sign-up.',
      mr: 'नोकरीसाठी आधुनिक कॉर्पोरेट लेआउट, शिक्षण, अनुभव आणि कौशल्यांसह स्वच्छ A4 जॉब रेझ्युमे PDF मोफत ऑनलाइन बनवा.',
      hi: 'कॉर्पोरेट लेआउट, शिक्षा, कार्य अनुभव और स्किल्स के साथ नौकरी के लिए प्रोफेशनल A4 जॉब रिज्यूमे PDF मुफ्त ऑनलाइन बनाएं।',
    },
  },
  {
    route: '/visiting-card-maker',
    id: 'visiting-card-maker',
    title: {
      en: 'Digital Visiting Card Maker',
      mr: 'डिजिटल व्हिजिटिंग कार्ड मेकर',
      hi: 'डिजिटल विजिटिंग कार्ड मेकर',
    },
    shortDesc: {
      en: 'Design an interactive digital visiting card with 8 modern templates, auto vCard QR, optional UPI QR, clickable PDF links, 1004×650 PNG & .vcf download.',
      mr: '८ आधुनिक टेम्प्लेट्स, ऑटो vCard QR, ऐच्छिक UPI QR, क्लिकेबल PDF लिंक्स, 1004×650 PNG व .vcf सह डिजिटल व्हिजिटिंग कार्ड बनवा.',
      hi: '८ प्रोफेशनल टेम्प्लेट्स, ऑटो vCard QR, वैकल्पिक UPI QR, क्लिकेबल PDF लिंक्स, 1004×650 PNG व .vcf के साथ डिजिटल विजिटिंग कार्ड बनाएं।',
    },
    metaLabel: {
      en: 'Clickable PDF · vCard QR · 1004×650 PNG',
      mr: 'क्लिकेबल PDF · vCard QR · PNG',
      hi: 'क्लिकेबल PDF · vCard QR · PNG',
    },
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
    seoTitle: {
      en: 'Free Digital Visiting Card Maker Online (Clickable PDF & QR) | SadhanBox',
      mr: 'मोफत डिजिटल व्हिजिटिंग कार्ड मेकर ऑनलाइन (क्लिकेबल PDF व QR) | SadhanBox',
      hi: 'फ्री डिजिटल विजिटिंग कार्ड मेकर ऑनलाइन (क्लिकेबल PDF व QR) | SadhanBox',
    },
    h1Title: {
      en: 'Free Digital Visiting Card Maker Online',
      mr: 'मोफत डिजिटल व्हिजिटिंग कार्ड मेकर ऑनलाइन',
      hi: 'फ्री डिजिटल विजिटिंग कार्ड मेकर ऑनलाइन',
    },
    seoDescription: {
      en: 'Create a professional digital visiting card online for free in Marathi, Hindi & English. Download interactive clickable PDF with WhatsApp, call links & vCard QR.',
      mr: 'मराठी, हिंदी आणि इंग्रजीत मोफत व्यावसायिक डिजिटल व्हिजिटिंग कार्ड बनवा. WhatsApp, कॉल लिंक्स व vCard QR सह इंटरअ‍ॅक्टिव्ह क्लिकेबल PDF डाउनलोड करा.',
      hi: 'मराठी, हिंदी और अंग्रेजी में मुफ्त डिजिटल विजिटिंग कार्ड बनाएं। WhatsApp, कॉल लिंक और vCard QR के साथ इंटरैक्टिव क्लिकेबल PDF डाउनलोड करें।',
    },
  },
  {
    route: '/background-remover',
    id: 'background-remover',
    title: {
      en: 'Background Remover',
      mr: 'फोटो बॅकग्राउंड रिमूव्हर',
      hi: 'बैकग्राउंड रिमूवर',
    },
    shortDesc: {
      en: 'Remove image backgrounds automatically inside your browser, pick Transparent, White, or Blue backdrop, and download crisp PNG files.',
      mr: 'फोटोचे बॅकग्राउंड आपोआप काढून Transparent, पांढरा किंवा निळा रंग निवडा आणि PNG डाउनलोड करा.',
      hi: 'फोटो का बैकग्राउंड अपने ब्राउज़र में ऑटोमैटिक हटाएं, Transparent, सफेद या नीला रंग चुनें और PNG डाउनलोड करें।',
    },
    metaLabel: {
      en: 'Browser AI · Transparent PNG',
      mr: 'ब्राउझर AI · PNG डाउनलोड',
      hi: 'ब्राउज़र AI · PNG डाउनलोड',
    },
    accentBg: 'bg-violet-50 border-violet-200',
    accentText: 'text-violet-700',
    seoTitle: {
      en: 'Remove Image Background Online — Make Photo White Background Free | SadhanBox',
      mr: 'फोटो बॅकग्राउंड रिमूव्हर — फोटोला पांढरे बॅकग्राउंड मोफत द्या | SadhanBox',
      hi: 'फोटो बैकग्राउंड रिमूवर — फोटो को सफेद बैकग्राउंड फ्री बनाएं | SadhanBox',
    },
    h1Title: {
      en: 'Remove Image Background Online — Make Photo White Background Free',
      mr: 'फोटो बॅकग्राउंड काढा ऑनलाइन — फोटोला पांढरे (White) बॅकग्राउंड मोफत द्या',
      hi: 'रिमूव इमेज बैकग्राउंड ऑनलाइन — फोटो को सफेद बैकग्राउंड फ्री बनाएं',
    },
    seoDescription: {
      en: 'Remove image background online free in your browser. Turn any portrait, product, or ID photo into a clean white background or transparent PNG instantly.',
      mr: 'ब्राउझरमध्ये AI ने फोटोचे बॅकग्राउंड मोफत काढा आणि पासपोर्ट किंवा फॉर्मसाठी स्वच्छ पांढरे (White Background) किंवा Transparent PNG बनवा.',
      hi: 'ब्राउज़र में फोटो का बैकग्राउंड मुफ्त हटाएं। किसी भी फोटो को पासपोर्ट या फॉर्म के लिए सफेद बैकग्राउंड (White Background) या PNG में बदलें।',
    },
  },
  {
    route: '/pdf-tools',
    id: 'pdf-tools',
    title: {
      en: 'PDF Tools (Merge & Split)',
      mr: 'PDF टूल्स (Merge व Split)',
      hi: 'PDF टूल्स (Merge व Split)',
    },
    shortDesc: {
      en: 'Merge multiple PDF documents, split selected pages into a new PDF, or convert JPG/PNG/WEBP images into a single PDF securely.',
      mr: 'एकापेक्षा जास्त PDF एकत्र करा (Merge), हवी ती पाने वेगळी करा (Split) आणि फोटोंची PDF बनवा.',
      hi: 'कई PDF फाइलों को जोड़ें (Merge), मनचाहे पेज अलग करें (Split) और फोटो से PDF बनाएं।',
    },
    metaLabel: {
      en: 'Merge · Split · Images to PDF',
      mr: 'Merge · Split · फोटोंची PDF',
      hi: 'Merge · Split · Images to PDF',
    },
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
    seoTitle: {
      en: 'Free PDF Creator, PDF Merge & Split Online | SadhanBox',
      mr: 'मोफत PDF क्रिएटर, PDF Merge आणि Split ऑनलाइन | SadhanBox',
      hi: 'फ्री PDF क्रिएटर, PDF Merge और Split ऑनलाइन | SadhanBox',
    },
    h1Title: {
      en: 'Free PDF Creator, PDF Merge & Split Online',
      mr: 'मोफत PDF क्रिएटर, PDF Merge आणि Split ऑनलाइन टूल',
      hi: 'फ्री PDF क्रिएटर, PDF Merge और Split ऑनलाइन',
    },
    seoDescription: {
      en: 'Free online PDF creator, PDF merge, and PDF split tool. Combine PDF files, extract specific pages, or convert JPG/PNG images into PDF inside your browser.',
      mr: 'एकाधिक PDF फाईल्स एकत्र जोडा (PDF Merge), हवी ती पाने वेगळी करा (Split) आणि JPG/PNG फोटोंपासून मोफत PDF क्रिएट करा.',
      hi: 'कई PDF फाइलें जोड़ें (Merge), चुनिंदा पेज अलग करें (Split) और JPG/PNG फोटो से फ्री PDF क्रिएटर द्वारा तुरंत PDF बनाएं।',
    },
  },
  {
    route: '/image-compressor',
    id: 'image-compressor',
    title: {
      en: 'Image Compressor (KB)',
      mr: 'इमेज कॉम्प्रेसर (KB मध्ये)',
      hi: 'इमेज कंप्रेसर (KB में)',
    },
    shortDesc: {
      en: 'Compress photos and signatures accurately to 20KB, 50KB, 100KB, or any custom KB size for MPSC, UPSC, and government forms.',
      mr: 'MPSC, UPSC व सरकारी फॉर्मसाठी फोटो आणि सही 20KB, 50KB, 100KB किंवा हव्या त्या KB साईजमध्ये कॉम्प्रेस करा.',
      hi: 'MPSC, UPSC और सरकारी फॉर्म के लिए फोटो व सिग्नेचर 20KB, 50KB, 100KB या मनचाहे KB साइज में कंप्रेस करें।',
    },
    metaLabel: {
      en: '20KB / 50KB / Custom KB',
      mr: '20KB / 50KB / कस्टम KB',
      hi: '20KB / 50KB / कस्टम KB',
    },
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
    seoTitle: {
      en: 'Image Compressor Online — Reduce Photo Size to 20KB, 50KB, 100KB | SadhanBox',
      mr: 'इमेज कॉम्प्रेसर ऑनलाइन — फोटो साईज 20KB, 50KB, 100KB करा | SadhanBox',
      hi: 'इमेज कंप्रेसर ऑनलाइन — फोटो साइज 20KB, 50KB, 100KB करें | SadhanBox',
    },
    h1Title: {
      en: 'Image Compressor Online — Reduce Photo Size to 20KB, 50KB, 100KB',
      mr: 'इमेज कॉम्प्रेसर ऑनलाइन — फोटो साईज 20KB, 50KB, 100KB मध्ये कमी करा',
      hi: 'इमेज कंप्रेसर ऑनलाइन — फोटो साइज 20KB, 50KB, 100KB में कम करें',
    },
    seoDescription: {
      en: 'Compress image and reduce photo size online to 20KB, 50KB, 100KB, or custom KB without blur for MPSC, UPSC, SSC, and online exam applications.',
      mr: 'MPSC, UPSC, SSC व सरकारी फॉर्मसाठी फोटोची साईज 20KB, 50KB, 100KB किंवा हव्या त्या KB मध्ये गुणवत्ता न घालवता ऑनलाइन कमी करा.',
      hi: 'MPSC, UPSC, SSC और सरकारी फॉर्म के लिए फोटो का साइज 20KB, 50KB, 100KB या मनचाहे KB में बिना क्वालिटी खोए ऑनलाइन कम करें।',
    },
  },
  {
    route: '/qr-generator',
    id: 'qr-generator',
    title: {
      en: 'QR Code Generator',
      mr: 'QR Code जनरेटर',
      hi: 'QR Code जनरेटर',
    },
    shortDesc: {
      en: 'Generate high-resolution QR Codes instantly for website links, plain text, WhatsApp numbers, or UPI payment IDs in PNG format.',
      mr: 'वेबसाइट लिंक, मजकूर, WhatsApp नंबर किंवा UPI आयडीचा झटपट QR Code तयार करून PNG डाउनलोड करा.',
      hi: 'वेबसाइट लिंक, टेक्स्ट, WhatsApp नंबर या UPI आईडी के लिए तुरंत QR Code बनाएं और PNG डाउनलोड करें।',
    },
    metaLabel: {
      en: 'URL · WhatsApp · UPI QR Code',
      mr: 'लिंक · WhatsApp · UPI QR Code',
      hi: 'लिंक · WhatsApp · UPI QR Code',
    },
    accentBg: 'bg-cyan-50 border-cyan-200',
    accentText: 'text-cyan-700',
    seoTitle: {
      en: 'Universal UPI QR Code Generator Online Free - SadhanBox',
      mr: 'मोफत युनिव्हर्सल UPI QR कोड जनरेटर ऑनलाइन | SadhanBox',
      hi: 'फ्री यूनिवर्सल UPI QR कोड जनरेटर ऑनलाइन | SadhanBox',
    },
    h1Title: {
      en: 'Free Universal UPI QR Code Generator',
      mr: 'मोफत युनिव्हर्सल UPI QR कोड जनरेटर',
      hi: 'फ्री यूनिवर्सल UPI QR कोड जनरेटर',
    },
    seoDescription: {
      en: 'Create a free universal UPI QR code online for Google Pay, PhonePe, Paytm & BHIM. Add custom amount, shop name & download high-res QR PNG instantly.',
      mr: 'Google Pay, PhonePe, Paytm आणि BHIM साठी मोफत युनिव्हर्सल UPI QR कोड तयार करा. रक्कम, दुकानाचे नाव जोडा आणि त्वरित HD QR PNG डाउनलोड करा.',
      hi: 'Google Pay, PhonePe, Paytm और BHIM के लिए मुफ्त यूनिवर्सल UPI QR कोड बनाएं। कस्टम राशि, दुकान का नाम जोड़ें और तुरंत हाई-रेज़ोल्यूशन QR PNG डाउनलोड करें।',
    },
  },
  {
    route: '/age-calculator',
    id: 'age-calculator',
    title: {
      en: 'Age Calculator',
      mr: 'वय कॅल्क्युलेटर',
      hi: 'आयु कैलकुलेटर',
    },
    shortDesc: {
      en: 'Calculate exact chronological age in years, months, and days, total days and hours lived, and your next birthday countdown.',
      mr: 'जन्मतारखेनुसार अचूक वय (वर्षे, महिने, दिवस), एकूण दिवस व तास आणि पुढील वाढदिवसाचे काउंटडाऊन तपासा.',
      hi: 'जन्मतिथि के आधार पर सटीक उम्र (वर्ष, महीने, दिन), कुल दिन/घंटे और अगले जन्मदिन का काउंटडाउन देखें।',
    },
    metaLabel: {
      en: 'Exact Years, Months & Days',
      mr: 'अचूक वर्षे, महिने व दिवस',
      hi: 'सटीक वर्ष, महीने व दिन',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Exact Age Calculator Online by Date of Birth | SadhanBox',
      mr: 'जन्मतारखेनुसार अचूक वय कॅल्क्युलेटर (Age Calculator) | SadhanBox',
      hi: 'जन्मतिथि से सटीक आयु कैलकुलेटर (Age Calculator Online) | SadhanBox',
    },
    h1Title: {
      en: 'Exact Age Calculator Online by Date of Birth',
      mr: 'जन्मतारखेनुसार अचूक वय कॅल्क्युलेटर (Age Calculator)',
      hi: 'जन्मतिथि से सटीक आयु कैलकुलेटर (Exact Age Calculator)',
    },
    seoDescription: {
      en: 'Calculate your exact age online by date of birth in years, months, and days, check age on any cutoff date for govt exams, and view next birthday countdown.',
      mr: 'जन्मतारखेवरून वर्षे, महिने आणि दिवसांत अचूक वय मोजा, सरकारी परीक्षेच्या कटऑफ तारखेनुसार वय तपासा आणि पुढील वाढदिवस काउंटडाऊन पहा.',
      hi: 'जन्मतिथि के अनुसार वर्ष, महीने और दिनों में सटीक उम्र जानें, सरकारी परीक्षा की कटऑफ तारीख पर आयु जांचें और अगले जन्मदिन का काउंटडाउन देखें।',
    },
  },
  {
    route: '/passport-photo-maker',
    id: 'passport-photo-maker',
    title: {
      en: 'Passport Photo Maker',
      mr: 'पासपोर्ट फोटो मेकर',
      hi: 'पासपोर्ट फोटो मेकर',
    },
    shortDesc: {
      en: 'Add Name and Photo Date on passport photos, pick White or Light Blue background, and download 8 or 12 photo A4 sheets for MPSC/UPSC in PDF or JPG.',
      mr: 'फोटोखाली नाव व फोटो काढल्याची तारीख लिहा, पांढरे किंवा हलके निळे बॅकग्राउंड निवडा आणि MPSC/UPSC साठी ८ किंवा १२ फोटोंची A4 शीट PDF/JPG मध्ये डाउनलोड करा.',
      hi: 'फोटो के नीचे नाम व तारीख जोड़ें, सफेद या हल्का नीला बैकग्राउंड चुनें और MPSC/UPSC के लिए ८ या १२ फोटो की A4 शीट PDF/JPG में डाउनलोड करें।',
    },
    metaLabel: {
      en: 'Name & Date · A4 8/12 PDF & JPG',
      mr: 'नाव व तारीख · A4 ८/१२ PDF/JPG',
      hi: 'नाम व तारीख · A4 ८/१२ PDF/JPG',
    },
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
    seoTitle: {
      en: 'Passport Size Photo & ID Photo Maker with White Background | SadhanBox',
      mr: 'पासपोर्ट साईज फोटो व ID फोटो मेकर (पांढरे बॅकग्राउंड A4 PDF) | SadhanBox',
      hi: 'पासपोर्ट साइज फोटो व ID फोटो मेकर (सफेद बैकग्राउंड A4 PDF) | SadhanBox',
    },
    h1Title: {
      en: 'Passport Size Photo & ID Photo Maker with White Background',
      mr: 'पासपोर्ट साईज फोटो व ID फोटो मेकर (पांढऱ्या बॅकग्राउंडसह)',
      hi: 'पासपोर्ट साइज फोटो व ID फोटो मेकर (सफेद बैकग्राउंड के साथ)',
    },
    seoDescription: {
      en: 'Make passport size photos and ID photos online with white background, Name & Date strip, and printable 8 or 12 photo A4 sheets in JPG or PDF for MPSC & UPSC.',
      mr: 'पांढरे किंवा हलके निळे बॅकग्राउंड, नाव व तारीख पट्टी आणि MPSC/UPSC साठी ८ किंवा १२ पासपोर्ट फोटोंची प्रिंट-रेडी A4 शीट PDF/JPG मध्ये मोफत बनवा.',
      hi: 'सफेद या हल्का नीला बैकग्राउंड, नाम व तारीख पट्टी के साथ MPSC/UPSC के लिए ८ या १२ पासपोर्ट फोटो की प्रिंट-रेडी A4 शीट PDF/JPG में बनाएं।',
    },
  },
  {
    route: '/signature-resize',
    id: 'signature-resize',
    title: {
      en: 'Signature & Thumb Resize Tool',
      mr: 'सही आणि अंगठा रिसाईझ टूल',
      hi: 'सिग्नेचर व थंब रिसाइज़ टूल',
    },
    shortDesc: {
      en: 'Auto-crop and resize signatures and thumb impressions to exact govt form dimensions (140×60px, 240×240px) and 10KB–20KB JPG size.',
      mr: 'सरकारी फॉर्मसाठी सही व अंगठ्याचा ठसा अचूक पिक्सेल (140×60px, 240×240px) आणि 10KB ते 20KB साईझमध्ये ऑटो-क्रॉप व कॉम्प्रेस करा.',
      hi: 'सरकारी फॉर्म के लिए सिग्नेचर और अंगूठे के निशान को सटीक पिक्सेल (140×60px, 240×240px) और 10KB–20KB में ऑटो-क्रॉप व कंप्रेस करें।',
    },
    metaLabel: {
      en: '140×60px · 240×240px · 10–50KB',
      mr: '140×60px · 240×240px · 10–50KB',
      hi: '140×60px · 240×240px · 10–50KB',
    },
    accentBg: 'bg-teal-50 border-teal-200',
    accentText: 'text-teal-700',
    seoTitle: {
      en: 'Resize Photo & Signature in KB Online (20KB, 50KB) | SadhanBox',
      mr: 'सही आणि फोटो 10KB, 20KB, 50KB मध्ये ऑनलाइन रिसाईझ करा | SadhanBox',
      hi: 'सिग्नेचर व फोटो 10KB, 20KB, 50KB में ऑनलाइन रिसाइज़ करें | SadhanBox',
    },
    h1Title: {
      en: 'Signature & Photo Resize in KB Online',
      mr: 'सही आणि फोटो 10KB, 20KB, 50KB मध्ये ऑनलाइन रिसाईझ करा',
      hi: 'सिग्नेचर व फोटो KB में ऑनलाइन रिसाइज़ करें',
    },
    seoDescription: {
      en: 'Free online photo & signature resizer in KB (10KB, 20KB, 50KB) for MPSC, UPSC, SSC, IBPS & government exam forms. Instant, no watermark & 100% private.',
      mr: 'MPSC, UPSC, SSC आणि सरकारी परीक्षा फॉर्मसाठी सही व फोटो अचूक 10KB, 20KB, 50KB आणि 140x60 पिक्सेलमध्ये मोफत ऑनलाइन रिसाईझ करा.',
      hi: 'MPSC, UPSC, SSC और सरकारी परीक्षा फॉर्म के लिए सिग्नेचर व फोटो 10KB, 20KB, 50KB और 140x60 पिक्सेल में मुफ्त ऑनलाइन रिसाइज़ करें।',
    },
  },
  {
    route: '/rent-receipt-generator',
    id: 'rent-receipt-generator',
    title: {
      en: 'Rent Receipt & Salary Slip Generator',
      mr: 'घरभाडे पावती व पगार स्लिप जनरेटर',
      hi: 'रेंट रसीद व सैलरी स्लिप जनरेटर',
    },
    shortDesc: {
      en: 'Generate printable HRA Rent Receipts (with Revenue Stamp & PAN) and professional Salary Slips, and export ready-to-print A4 PDFs instantly.',
      mr: 'आयकर (HRA) बचतीसाठी घरभाडे पावती (Rent Receipt) आणि सोपी पगार स्लिप (Salary Slip) तयार करून झटपट A4 PDF डाउनलोड करा.',
      hi: 'इनकम टैक्स (HRA) बचत के लिए रेंट रसीद (Rent Receipt) और प्रोफेशनल सैलरी स्लिप (Salary Slip) बनाकर तुरंत A4 PDF डाउनलोड करें।',
    },
    metaLabel: {
      en: 'HRA Rent Slip · Salary Slip PDF',
      mr: 'HRA घरभाडे पावती · पगार स्लिप PDF',
      hi: 'HRA रेंट स्लिप · सैलरी स्लिप PDF',
    },
    accentBg: 'bg-orange-50 border-orange-200',
    accentText: 'text-orange-700',
    seoTitle: {
      en: 'Free Salary Slip & House Rent Slip (HRA Receipt) Generator PDF | SadhanBox',
      mr: 'मोफत पगार स्लिप व घरभाडे पावती (HRA Rent Slip) जनरेटर PDF | SadhanBox',
      hi: 'फ्री सैलरी स्लिप व हाउस रेंट स्लिप (HRA रसीद) जनरेटर PDF | SadhanBox',
    },
    h1Title: {
      en: 'Free Salary Slip & House Rent Slip (HRA Receipt) Generator PDF',
      mr: 'मोफत पगार स्लिप (Salary Slip) व घरभाडे पावती (HRA Rent Slip) जनरेटर PDF',
      hi: 'फ्री सैलरी स्लिप व हाउस रेंट स्लिप (HRA Receipt) जनरेटर PDF',
    },
    seoDescription: {
      en: 'Generate free House Rent Slips (HRA receipts with revenue stamp & landlord PAN) and monthly Salary Slips with earnings/deductions as instant A4 PDF.',
      mr: 'आयकर HRA साठी रेव्हेन्यू स्टॅम्प व पॅन नंबरसह घरभाडे पावती (Rent Slip) आणि कर्मचाऱ्यांची पगार स्लिप (Salary Slip) A4 PDF मोफत ऑनलाइन बनवा.',
      hi: 'इनकम टैक्स HRA के लिए रेवेन्यू स्टैम्प और पैन नंबर के साथ हाउस रेंट स्लिप व मंथली एम्प्लॉयी सैलरी स्लिप A4 PDF मुफ्त ऑनलाइन बनाएं।',
    },
  },
  {
    route: '/gst-emi-calculator',
    id: 'gst-emi-calculator',
    title: {
      en: 'GST & EMI Calculator',
      mr: 'GST व EMI कॅल्क्युलेटर',
      hi: 'GST व EMI कैलकुलेटर',
    },
    shortDesc: {
      en: 'Calculate GST Inclusive & Exclusive amounts (3%, 5%, 12%, 18%, 28%) with CGST/SGST split, and compute Home/Vehicle Loan EMI & total interest.',
      mr: 'व्यवसायासाठी GST (3%, 5%, 12%, 18%, 28%) Inclusive/Exclusive आणि गृहकर्ज/वाहन कर्जाचा मासिक EMI व व्याज अचूक मोजा.',
      hi: 'व्यापार के लिए GST (3%, 5%, 12%, 18%, 28%) Inclusive/Exclusive और होम/वाहन लोन की मासिक EMI व कुल ब्याज आसानी से निकालें।',
    },
    metaLabel: {
      en: 'GST (3–28%) · Home & Car Loan EMI',
      mr: 'GST (3–28%) · कर्ज EMI व व्याज',
      hi: 'GST (3–28%) · लोन EMI व ब्याज',
    },
    accentBg: 'bg-purple-50 border-purple-200',
    accentText: 'text-purple-700',
    seoTitle: {
      en: 'EMI & GST Calculator Online Free (CGST, SGST) - SadhanBox',
      mr: 'मोफत EMI व GST कॅल्क्युलेटर ऑनलाइन (CGST, SGST) | SadhanBox',
      hi: 'फ्री EMI व GST कैलकुलेटर ऑनलाइन (CGST, SGST) | SadhanBox',
    },
    h1Title: {
      en: 'Free EMI & GST Calculator Online',
      mr: 'मोफत EMI व GST कॅल्क्युलेटर ऑनलाइन',
      hi: 'फ्री EMI व GST कैलकुलेटर ऑनलाइन',
    },
    seoDescription: {
      en: 'Calculate loan EMI, total interest, and GST (CGST & SGST breakdown) instantly with our free online EMI & GST calculator. Fast, accurate, and easy to use.',
      mr: 'लोन EMI, एकूण व्याज आणि GST (CGST व SGST तपशील) मोफत ऑनलाइन EMI आणि GST कॅल्क्युलेटरद्वारे त्वरित व अचूक मोजा.',
      hi: 'लोन EMI, कुल ब्याज और GST (CGST व SGST विवरण) हमारे फ्री ऑनलाइन EMI और GST कैलकुलेटर से तुरंत और सटीक निकालें।',
    },
  },
  {
    route: '/image-converter',
    id: 'image-converter',
    title: {
      en: 'Image Format Converter',
      mr: 'इमेज फॉरमॅट कन्व्हर्टर',
      hi: 'इमेज फॉर्मेट कन्वर्टर',
    },
    shortDesc: {
      en: 'Convert any mobile or desktop photo (PNG, WebP, JPG, BMP) into crisp high-quality JPG, PNG, or WebP directly in your browser.',
      mr: 'मोबाईलमधील कोणत्याही फोटोचे (PNG, WebP, JPG, BMP) थेट ब्राउझरमध्ये उच्च गुणवत्तेच्या JPG, PNG किंवा WebP फॉरमॅटमध्ये रूपांतर करा.',
      hi: 'मोबाइल की किसी भी फोटो (PNG, WebP, JPG, BMP) को सीधे ब्राउज़र में उच्च गुणवत्ता वाले JPG, PNG या WebP में बदलें।',
    },
    metaLabel: {
      en: 'PNG · JPG · WEBP · BMP',
      mr: 'PNG · JPG · WEBP · BMP',
      hi: 'PNG · JPG · WEBP · BMP',
    },
    accentBg: 'bg-pink-50 border-pink-200',
    accentText: 'text-pink-700',
    seoTitle: {
      en: 'Image Format Converter Online — JPG, PNG, WEBP Converter | SadhanBox',
      mr: 'इमेज फॉरमॅट कन्व्हर्टर ऑनलाइन — JPG, PNG, WEBP कन्व्हर्टर | SadhanBox',
      hi: 'इमेज फॉर्मेट कन्वर्टर ऑनलाइन — JPG, PNG, WEBP कन्वर्टर | SadhanBox',
    },
    h1Title: {
      en: 'Image Format Converter Online — JPG, PNG, WEBP Converter',
      mr: 'इमेज फॉरमॅट कन्व्हर्टर ऑनलाइन — JPG, PNG, WEBP फोटो कन्व्हर्टर',
      hi: 'इमेज फॉर्मेट कन्वर्टर ऑनलाइन — JPG, PNG, WEBP कन्वर्टर',
    },
    seoDescription: {
      en: 'Convert photos online free between JPG, PNG, WEBP, and BMP formats with quality control inside your browser. Fast, private, and no watermarks.',
      mr: 'कोणताही फोटो थेट ब्राउझरमध्ये उच्च गुणवत्तेसह JPG, PNG, WEBP किंवा BMP फॉरमॅटमध्ये मोफत रूपांतरित (Convert) करा.',
      hi: 'किसी भी फोटो को सीधे ब्राउज़र में बिना अपलोड किए हाई-क्वालिटी JPG, PNG, WEBP या BMP फॉर्मेट में मुफ्त कन्वर्ट करें।',
    },
  },
  {
    route: '/word-counter-typing',
    id: 'word-counter-typing',
    title: {
      en: 'Word Counter & Marathi/Hindi Typing Pad',
      mr: 'वर्ड काउंटर व मराठी/हिंदी टायपिंग पॅड',
      hi: 'वर्ड काउंटर व मराठी/हिंदी टाइपिंग पैड',
    },
    shortDesc: {
      en: 'Count exact words, characters, and sentences in real time, and type Marathi or Hindi phonetically using English letters with one-click copy.',
      mr: 'मजकुरातील शब्द, अक्षरे व वाक्यांची संख्या मोजा आणि इंग्रजी अक्षरांतून (Transliteration) मराठी किंवा हिंदी टाईप करून कॉपी करा.',
      hi: 'टेक्स्ट में शब्द, अक्षर और वाक्य गिनें, साथ ही अंग्रेजी अक्षरों (Transliteration) से मराठी या हिंदी टाइप करके तुरंत कॉपी करें।',
    },
    metaLabel: {
      en: 'Words & Chars · English → मराठी / हिंदी',
      mr: 'शब्द मोजणी · English → मराठी / हिंदी',
      hi: 'शब्द गणना · English → मराठी / हिंदी',
    },
    accentBg: 'bg-lime-50 border-lime-200',
    accentText: 'text-lime-700',
    seoTitle: {
      en: 'Online Word Counter & Marathi / Hindi Typing Pad | SadhanBox',
      mr: 'ऑनलाइन वर्ड काउंटर व इंग्रजीतून मराठी/हिंदी टायपिंग पॅड | SadhanBox',
      hi: 'ऑनलाइन वर्ड काउंटर व इंग्लिश से मराठी/हिंदी टाइपिंग पैड | SadhanBox',
    },
    h1Title: {
      en: 'Online Word Counter & English to Marathi / Hindi Typing Pad',
      mr: 'ऑनलाइन वर्ड काउंटर व इंग्रजीतून मराठी / हिंदी टायपिंग पॅड',
      hi: 'ऑनलाइन वर्ड काउंटर व इंग्लिश से मराठी / हिंदी टाइपिंग पैड',
    },
    seoDescription: {
      en: 'Count words, characters, lines, and sentences online in real time and type Marathi or Hindi phonetically using your English keyboard with one-click copy.',
      mr: 'शब्द, अक्षरे व वाक्ये अचूक मोजा आणि इंग्रजी कीबोर्डवरून सहज मराठी किंवा हिंदी युनिकोड मजकूर टाईप करून कॉपी करा.',
      hi: 'रियल-टाइम में शब्द, अक्षर और वाक्य गिनें तथा इंग्लिश कीबोर्ड से आसानी से मराठी या हिंदी यूनिकोड टेक्स्ट टाइप करके कॉपी करें।',
    },
  },
  {
    route: '/watermark-adder',
    id: 'watermark-adder',
    isProOnly: true,
    title: {
      en: 'Watermark Adder (Image, PDF & Video)',
      mr: 'वॉटरमार्क ॲडर (इमेज, PDF व व्हिडिओ)',
      hi: 'वॉटरमार्क ऐडर (इमेज, PDF व वीडियो)',
    },
    shortDesc: {
      en: 'Add custom text or logo watermarks on Photos, PDF documents, and Videos with diagonal tiling, opacity, rotation, and color controls.',
      mr: 'फोटो, PDF कागदपत्रे आणि व्हिडिओवर हवा तो मजकूर किंवा लोगो वॉटरमार्क (तिरका, मध्यभागी किंवा कोपऱ्यात) जोडून डाउनलोड करा.',
      hi: 'फोटो, PDF डॉक्यूमेंट और वीडियो पर मनचाहा टेक्स्ट या लोगो वॉटरमार्क (तिरछा, बीच या कोने में) लगाकर डाउनलोड करें।',
    },
    metaLabel: {
      en: 'Image · PDF · Video · Pro Tool',
      mr: 'इमेज · PDF · व्हिडिओ · Pro टूल',
      hi: 'इमेज · PDF · वीडियो · Pro टूल',
    },
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
    seoTitle: {
      en: 'PDF & Image Watermark Adder Online — Add Logo or Text Watermark | SadhanBox',
      mr: 'PDF व इमेज वॉटरमार्क ॲडर ऑनलाइन — लोगो किंवा मजकूर वॉटरमार्क जोडा | SadhanBox',
      hi: 'PDF व इमेज वॉटरमार्क ऐडर ऑनलाइन — लोगो या टेक्स्ट वॉटरमार्क लगाएं | SadhanBox',
    },
    h1Title: {
      en: 'PDF & Image Watermark Adder Online — Add Logo or Text Watermark',
      mr: 'PDF व फोटो वॉटरमार्क ॲडर ऑनलाइन — लोगो किंवा मजकूर वॉटरमार्क लावा',
      hi: 'PDF व इमेज वॉटरमार्क ऐडर ऑनलाइन — लोगो या टेक्स्ट वॉटरमार्क लगाएं',
    },
    seoDescription: {
      en: 'Add custom text or transparent logo watermarks to PDF documents, images, and videos online with diagonal tiling, opacity, rotation, and instant export.',
      mr: 'PDF फाईल्स, फोटो आणि व्हिडिओ सुरक्षित ठेवण्यासाठी स्वतःचा लोगो किंवा नावाचा तिरका/मध्यभागी वॉटरमार्क ऑनलाइन जोडा.',
      hi: 'PDF डॉक्यूमेंट, फोटो और वीडियो को सुरक्षित रखने के लिए अपना लोगो या टेक्स्ट वॉटरमार्क तिरछा, बीच या कोने में ऑनलाइन लगाएं।',
    },
  },
  {
    route: '/pdf-compressor',
    id: 'pdf-compressor',
    title: {
      en: 'PDF Compressor (Target KB)',
      mr: 'PDF कॉम्प्रेसर (KB मध्ये)',
      hi: 'PDF कंप्रेसर (KB में)',
    },
    shortDesc: {
      en: 'Reduce PDF file size cleanly to 100 KB, 200 KB, 500 KB, or any custom KB target for government forms and portals inside your browser.',
      mr: 'सरकारी फॉर्म व पोर्टलसाठी PDF ची साईज अचूक 100 KB, 200 KB, 500 KB किंवा हव्या त्या KB मध्ये थेट ब्राउझरमध्ये कमी करा.',
      hi: 'सरकारी फॉर्म और पोर्टल के लिए PDF साइज सीधे ब्राउज़र में 100 KB, 200 KB, 500 KB या मनचाहे KB में कम करें।',
    },
    metaLabel: {
      en: '100KB / 200KB / Custom KB',
      mr: '100KB / 200KB / कस्टम KB',
      hi: '100KB / 200KB / कस्टम KB',
    },
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
    seoTitle: {
      en: 'Free PDF Compressor Online — Reduce PDF Size to 100KB, 200KB | SadhanBox',
      mr: 'मोफत PDF कॉम्प्रेसर ऑनलाइन — PDF साईज 100KB, 200KB मध्ये कमी करा | SadhanBox',
      hi: 'फ्री PDF कंप्रेसर ऑनलाइन — PDF साइज 100KB, 200KB में कम करें | SadhanBox',
    },
    h1Title: {
      en: 'Free PDF Compressor Online — Reduce PDF Size to 100KB, 200KB',
      mr: 'मोफत PDF कॉम्प्रेसर ऑनलाइन — PDF साईज 100KB, 200KB मध्ये कमी करा',
      hi: 'फ्री PDF कंप्रेसर ऑनलाइन — PDF साइज 100KB, 200KB में कम करें',
    },
    seoDescription: {
      en: 'Compress PDF online free and reduce PDF file size to 100KB, 200KB, 500KB, or custom KB inside your browser for scholarship, MPSC, UPSC & job portals.',
      mr: 'शिष्यवृत्ती, नोकरी व सरकारी पोर्टलसाठी PDF फाईलची साईज ब्राउझरमध्येच अचूक 100KB, 200KB किंवा 500KB मध्ये मोफत कमी करा.',
      hi: 'स्कॉलरशिप, सरकारी फॉर्म और जॉब पोर्टल के लिए PDF फाइल साइज सीधे ब्राउज़र में 100KB, 200KB या 500KB में मुफ्त कम करें।',
    },
  },
  {
    route: '/id-card-print',
    id: 'id-card-print',
    title: {
      en: 'ID Card A4 Print Maker',
      mr: 'आधार / पॅन ID कार्ड A4 प्रिंट मेकर',
      hi: 'आधार / पैन ID कार्ड A4 प्रिंट मेकर',
    },
    shortDesc: {
      en: 'Place Front & Back photos of Aadhaar, PAN, or Voter ID onto a crisp A4 print sheet (1, 2, or 4 copies) with crop, rotate, and text boost.',
      mr: 'आधार, पॅन किंवा मतदार कार्डची पुढची व मागची बाजू एकाच A4 पानावर क्रॉप, रोटेट व स्पष्ट अक्षरांसह प्रिंटसाठी तयार करा.',
      hi: 'आधार, पैन या वोटर ID के आगे और पीछे की फोटो एक ही A4 पेज पर क्रॉप, रोटेट व साफ टेक्स्ट के साथ प्रिंट-रेडी बनाएं।',
    },
    metaLabel: {
      en: 'Front + Back · White BG A4',
      mr: 'Front + Back · १/२/४ प्रती A4',
      hi: 'Front + Back · 1/2/4 कॉपी A4',
    },
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
    seoTitle: {
      en: 'ID Card Photo & A4 Print Maker with White Background | SadhanBox',
      mr: 'ID कार्ड फोटो व A4 प्रिंट मेकर — आधार व पॅन पांढऱ्या बॅकग्राउंडवर | SadhanBox',
      hi: 'ID कार्ड फोटो व A4 प्रिंट मेकर — आधार और पैन सफेद बैकग्राउंड पर | SadhanBox',
    },
    h1Title: {
      en: 'ID Card Photo & A4 Print Maker with White Background',
      mr: 'ID कार्ड फोटो व A4 प्रिंट मेकर (आधार व पॅन पांढऱ्या बॅकग्राउंडवर)',
      hi: 'ID कार्ड फोटो व A4 प्रिंट मेकर (आधार व पैन सफेद बैकग्राउंड पर)',
    },
    seoDescription: {
      en: 'Combine Aadhaar, PAN, Voter ID or Ration Card front and back photos cleanly on a crisp white background A4 sheet (1, 2, or 4 copies) and export PDF/JPG.',
      mr: 'आधार, पॅन व मतदार कार्डची पुढील व मागील बाजू स्वच्छ पांढऱ्या बॅकग्राउंडच्या A4 शीटवर (१, २ किंवा ४ प्रती) बसवून PDF/JPG डाउनलोड करा.',
      hi: 'आधार, पैन या वोटर ID के आगे-पीछे की फोटो साफ सफेद बैकग्राउंड वाली A4 शीट (1, 2 या 4 कॉपी) पर सेट करके PDF/JPG बनाएं।',
    },
  },
  {
    route: '/invitation-card-maker',
    id: 'invitation-card-maker',
    title: {
      en: 'Digital Invitation & Festival Card Maker',
      mr: 'डिजिटल निमंत्रण व सण शुभेच्छा कार्ड मेकर',
      hi: 'डिजिटल निमंत्रण व त्यौहार कार्ड मेकर',
    },
    shortDesc: {
      en: 'Design WhatsApp-ready Wedding Save-the-Date, Birthday Invitations, and Festival / Shop Offer cards in Marathi, Hindi & English with instant PNG/JPG.',
      mr: 'मराठी, हिंदी व इंग्रजीत लग्न निमंत्रण (Save the Date), वाढदिवस आणि सण/दुकान ऑफरची WhatsApp कार्ड्स काही सेकंदांत बनवा.',
      hi: 'मराठी, हिंदी और अंग्रेजी में शादी निमंत्रण, जन्मदिन व त्यौहार/दुकान ऑफर के WhatsApp कार्ड कुछ सेकंड में बनाएं।',
    },
    metaLabel: {
      en: 'Wedding · Birthday · Festival PNG',
      mr: 'लग्न · वाढदिवस · सण व ऑफर कार्ड',
      hi: 'शादी · जन्मदिन · त्यौहार कार्ड',
    },
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
    seoTitle: {
      en: 'Free Digital Invitation Card & Festival Greeting Card Maker | SadhanBox',
      mr: 'मोफत डिजिटल निमंत्रण व सण शुभेच्छा कार्ड मेकर (WhatsApp कार्ड) | SadhanBox',
      hi: 'फ्री डिजिटल निमंत्रण कार्ड व त्यौहार ग्रीटिंग कार्ड मेकर | SadhanBox',
    },
    h1Title: {
      en: 'Free Digital Invitation Card & Festival Greeting Card Maker',
      mr: 'मोफत डिजिटल निमंत्रण कार्ड व सण शुभेच्छा (Greeting) कार्ड मेकर',
      hi: 'फ्री डिजिटल निमंत्रण कार्ड व त्यौहार ग्रीटिंग कार्ड मेकर',
    },
    seoDescription: {
      en: 'Design free digital invitation cards and festival greeting cards online for Wedding, Birthday, Housewarming, Diwali & shop offers in Marathi, Hindi & English.',
      mr: 'लग्नपत्रिका, वाढदिवस, वास्तुशांती, दिवाळी व सण शुभेच्छा तसेच दुकान ऑफरची सुंदर डिजिटल WhatsApp कार्ड्स मराठी, हिंदी व इंग्रजीत मोफत बनवा.',
      hi: 'शादी निमंत्रण, जन्मदिन, गृहप्रवेश, दिवाली व त्यौहार ग्रीटिंग और दुकान ऑफर के लिए डिजिटल WhatsApp कार्ड मुफ्त ऑनलाइन बनाएं।',
    },
  },
  {
    route: '/gst-invoice-maker',
    id: 'gst-invoice-maker',
    title: {
      en: 'GST Invoice & Quotation Maker',
      mr: 'GST बिल (Invoice) व कोटेशन मेकर',
      hi: 'GST बिल (Invoice) व कोटेशन मेकर',
    },
    shortDesc: {
      en: 'Create professional GST Tax Invoices (CGST+SGST / IGST) and Business Quotations with HSN codes, auto Rupee words, and instant A4 PDF export.',
      mr: 'व्यवसाय व दुकानदारांसाठी CGST+SGST / IGST सह व्यावसायिक टॅक्स बिल (Invoice) आणि कोटेशन A4 PDF झटपट तयार करा.',
      hi: 'व्यापार व दुकानों के लिए CGST+SGST / IGST के साथ प्रोफेशनल GST बिल (Invoice) और कोटेशन A4 PDF तुरंत बनाएं।',
    },
    metaLabel: {
      en: 'Tax Invoice · GST Billing A4 PDF',
      mr: 'GST टॅक्स बिल · कोटेशन · A4 PDF',
      hi: 'GST बिल · कोटेशन · A4 PDF',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Free GST Invoice & GST Billing Generator Online PDF | SadhanBox',
      mr: 'मोफत GST बिल (Invoice) व GST बिलिंग जनरेटर ऑनलाइन PDF | SadhanBox',
      hi: 'फ्री GST इनवॉइस व GST बिलिंग जनरेटर ऑनलाइन PDF | SadhanBox',
    },
    h1Title: {
      en: 'Free GST Invoice & GST Billing Generator Online PDF',
      mr: 'मोफत GST इनव्हॉइस (Tax Invoice) व GST बिलिंग जनरेटर ऑनलाइन PDF',
      hi: 'फ्री GST इनवॉइस व GST बिलिंग जनरेटर ऑनलाइन PDF',
    },
    seoDescription: {
      en: 'Free online GST invoice and GST billing generator PDF for Indian businesses & shops with automatic CGST, SGST, IGST, HSN codes, and quotations.',
      mr: 'दुकाने व व्यवसायांसाठी CGST, SGST, IGST व HSN कोडसह अचूक GST टॅक्स बिल (Billing Invoice) आणि कोटेशन A4 PDF मोफत ऑनलाइन बनवा.',
      hi: 'दुकानों व व्यापार के लिए CGST, SGST, IGST और HSN कोड के साथ प्रोफेशनल GST बिलिंग इनवॉइस और कोटेशन A4 PDF मुफ्त ऑनलाइन बनाएं।',
    },
  },
  {
    route: '/pdf-to-jpg-scanner',
    id: 'pdf-to-jpg-scanner',
    title: {
      en: 'PDF to JPG & Document Scan Cleaner',
      mr: 'PDF ते JPG व डॉक्युमेंट स्कॅन क्लीनर',
      hi: 'PDF से JPG व डॉक्यूमेंट स्कैन क्लीनर',
    },
    shortDesc: {
      en: 'Convert PDF pages into crisp JPG photos or whiten dark/shadowed mobile document photos into clean scanner-quality JPG and A4 PDF files.',
      mr: 'PDF मधील पाने JPG फोटोत बदला किंवा मोबाईलने काढलेले काळपट कागदपत्रे पांढरे स्वच्छ (Scan Cleaner) करून JPG/PDF डाउनलोड करा.',
      hi: 'PDF पेजों को साफ JPG फोटो में बदलें या मोबाइल से ली गई अंधेरी डॉक्यूमेंट फोटो को सफेद साफ स्कैन (JPG/PDF) बनाएं।',
    },
    metaLabel: {
      en: 'PDF Scanner · Clean Scan to PDF',
      mr: 'PDF स्कॅनर · स्वच्छ स्कॅन PDF',
      hi: 'PDF स्कैनर · साफ स्कैन PDF',
    },
    accentBg: 'bg-cyan-50 border-cyan-200',
    accentText: 'text-cyan-700',
    seoTitle: {
      en: 'Online Document & PDF Scanner — Clean Scan to PDF | SadhanBox',
      mr: 'ऑनलाइन डॉक्युमेंट व PDF स्कॅनर — स्वच्छ स्कॅन PDF बनवा | SadhanBox',
      hi: 'ऑनलाइन डॉक्यूमेंट व PDF स्कैनर — साफ स्कैन PDF बनाएं | SadhanBox',
    },
    h1Title: {
      en: 'Online Document & PDF Scanner — Clean Scan to PDF',
      mr: 'ऑनलाइन डॉक्युमेंट व PDF स्कॅनर — स्वच्छ पांढरे स्कॅन ते PDF',
      hi: 'ऑनलाइन डॉक्यूमेंट व PDF स्कैनर — साफ स्कैन से PDF बनाएं',
    },
    seoDescription: {
      en: 'Clean dark, shadowed mobile document photos into crisp white scanner-ready PDF or JPG files, and extract PDF pages to high-resolution JPG online free.',
      mr: 'मोबाईलने काढलेले अंधुक व काळपट कागदपत्रे स्वच्छ पांढऱ्या स्कॅन (Clean Scan) मध्ये बदलून PDF किंवा JPG मध्ये रूपांतरित करा.',
      hi: 'मोबाइल से खींची गई अंधेरी या धुंधली डॉक्यूमेंट फोटो को साफ सफेद स्कैन बनाकर PDF या JPG में मुफ्त बदलें।',
    },
  },
  {
    route: '/ai-video-studio',
    id: 'ai-video-studio',
    isCreditPro: true,
    isFeatured: true,
    title: {
      en: 'AI Video & Reels Studio',
      mr: 'AI Video & Reels Studio',
      hi: 'AI Video & Reels Studio',
    },
    shortDesc: {
      en: 'Create Text-to-Reel short videos with Marathi, Hindi & English voiceovers or turn 1–5 product photos into animated Photo-to-Promo ads.',
      mr: 'मराठी, हिंदी व इंग्रजी आवाजात Text-to-Reel व्हिडिओ बनवा किंवा १ ते ५ फोटोंपासून आकर्षक जाहिरात व्हिडिओ (Photo-to-Promo) तयार करा.',
      hi: 'मराठी, हिंदी और अंग्रेजी वॉयसओवर में Text-to-Reel बनाएं या 1–5 फोटो से आकर्षक Photo-to-Promo विज्ञापन वीडियो तैयार करें।',
    },
    metaLabel: {
      en: 'Text-to-Reel · Photo-to-Promo',
      mr: 'Text-to-Reel · जाहिरात व्हिडिओ',
      hi: 'Text-to-Reel · विज्ञापन वीडियो',
    },
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
    seoTitle: {
      en: 'AI Video & Reels Studio — Text-to-Reel & Photo-to-Promo | SadhanBox',
      mr: 'AI Video & Reels Studio — Text-to-Reel व जाहिरात व्हिडिओ मेकर | SadhanBox',
      hi: 'AI Video & Reels Studio — Text-to-Reel और विज्ञापन वीडियो मेकर | SadhanBox',
    },
    h1Title: {
      en: 'AI Video & Reels Studio',
      mr: 'AI Video & Reels Studio',
      hi: 'AI Video & Reels Studio',
    },
    seoDescription: {
      en: 'Build engaging Text-to-Reel videos in Marathi, Hindi & Indian English or turn 1–5 photos into animated Photo-to-Promo ads with 15 Free Demo Credits.',
      mr: 'मराठी, हिंदी आणि इंग्रजीत Text-to-Reel व्हिडिओ तसेच १ ते ५ फोटोंमधून आकर्षक जाहिरात व्हिडिओ तयार करा. १५ मोफत डेमो क्रेडिट्ससह सुरुवात करा.',
      hi: 'मराठी, हिंदी और अंग्रेजी में Text-to-Reel और 1–5 फोटो से आकर्षक Photo-to-Promo विज्ञापन वीडियो बनाएं। 15 मुफ्त डेमो क्रेडिट्स के साथ शुरू करें।',
    },
  },
];

export const TOOL_CATALOG: ToolCatalogItem[] = RAW_TOOL_CATALOG.map(enrichToolCatalogItem);

export const LEGAL_ROUTES: LegalRoute[] = ['/about', '/privacy-policy', '/terms', '/refund-policy', '/contact'];

const VALID_ROUTES = new Set<string>([
  '/',
  ...TOOL_CATALOG.map((t) => t.route),
  ...LEGAL_ROUTES,
]);

const LEGACY_ROUTE_REDIRECTS: Record<string, AppRoute> = {
  '/digital visiting card': '/visiting-card-maker',
};

export function getRedirectRoute(pathname: string): AppRoute | null {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    decoded = pathname;
  }
  const cleaned = decoded.replace(/\/+$/, '').toLowerCase() || '/';
  return LEGACY_ROUTE_REDIRECTS[cleaned] ?? null;
}

export function normalizeAppRoute(pathname: string): AppRoute {
  const redirectRoute = getRedirectRoute(pathname);
  if (redirectRoute) return redirectRoute;
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(cleaned) ? (cleaned as AppRoute) : '/';
}

export const SITE_BASE_URL = 'https://sadhanbox.in';

export function getCanonicalUrl(route: AppRoute): string {
  return route === '/' ? `${SITE_BASE_URL}/` : `${SITE_BASE_URL}${route}`;
}

export function getHomePageTitle(lang: UiLang = 'en'): string {
  if (lang === 'mr') {
    return 'SadhanBox (Sadhan Box · साधनबॉक्स) — मोफत मराठी बायोडाटा मेकर, रेझ्युमे व PDF टूल्स';
  }
  if (lang === 'hi') {
    return 'SadhanBox (Sadhan Box · साधनबॉक्स) — मुफ्त बायोडाटा मेकर, रिज्यूमे और ऑनलाइन PDF टूल्स';
  }
  return 'SadhanBox (Sadhan Box) - Free Marathi Biodata Maker, Resume & Online PDF/Image Tools';
}

export function getHomePageDescription(lang: UiLang = 'en'): string {
  if (lang === 'mr') {
    return 'SadhanBox (Sadhan Box) हे मराठी लग्न बायोडाटा मेकर, रेझ्युमे मेकर, पासपोर्ट फोटो, इमेज कॉम्प्रेसर, बॅकग्राउंड रिमूव्हर व PDF टूल्ससाठी वेगवान व मोफत ऑनलाइन साधन संच आहे.';
  }
  if (lang === 'hi') {
    return 'SadhanBox (Sadhan Box) मराठी बायोडाटा मेकर, रिज्यूमे मेकर, पासपोर्ट फोटो मेकर, इमेज कंप्रेसर, बैकग्राउंड रिमूवर और PDF टूल्स के लिए तेज़, मुफ्त ऑनलाइन टूलकिट है।';
  }
  return 'SadhanBox (Sadhan Box) is a fast, free online toolkit for Marathi Biodata Maker, Resume Maker, Passport Photo Maker, Image Compressor, Background Remover, and PDF tools. No login required.';
}
