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
  | '/ai-video-studio'
  | '/ai-video-editor'
  | '/ai-video-summarizer'
  | '/ai-faceless-video-maker'
  | '/ai-story-to-video'
  | '/ai-presentation-to-video'
  | '/ai-social-media-ad-maker'
  | '/ai-avatar-generator'
  | '/ai-lip-sync'
  | '/ai-animation-maker'
  | '/ai-cinematic-video-maker'
  | '/ai-subtitle-generator'
  | '/ai-video-dubber'
  | '/ai-shorts-clipper'
  | '/ai-podcast-studio'
  | '/ai-music-studio'
  | '/ai-ats-resume-tailor'
  | '/ai-viral-clip-extractor'
  | '/ai-headshot-generator'
  | '/ai-virtual-tryon';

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
  {
    route: '/ai-video-editor',
    id: 'ai-video-editor',
    isFeatured: true,
    title: {
      en: 'AI Video Editor',
      mr: 'AI व्हिडिओ एडिटर (Trim, Crop & MP4)',
      hi: 'AI वीडियो एडिटर (Trim, Crop & MP4)',
    },
    shortDesc: {
      en: 'Browser-based timeline video editor: trim clips, smart crop 9:16 Reels / 16:9 / 1:1, add Marathi/Hindi/English text overlays, mix background audio & export MP4.',
      mr: 'ब्राउझरमध्ये व्हिडिओ ट्रिम करा, 9:16 Reels / 16:9 / 1:1 क्रॉप करा, मराठी/हिंदी मजकूर (Text Overlays) आणि पार्श्वसंगीत जोडून थेट MP4 डाउनलोड करा.',
      hi: 'ब्राउज़र में वीडियो ट्रिम करें, 9:16 Reels / 16:9 / 1:1 क्रॉप करें, मराठी/हिंदी/अंग्रेजी टेक्स्ट ओवरले और बैकग्राउंड म्यूजिक मिक्स करके सीधे MP4 एक्सपोर्ट करें।',
    },
    metaLabel: {
      en: 'Trim · 9:16 Crop · Text · MP4 Export',
      mr: 'ट्रिम · 9:16 क्रॉप · टेक्स्ट · MP4',
      hi: 'ट्रिम · 9:16 क्रॉप · टेक्स्ट · MP4',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Free Online AI Video Editor — Trim, Crop 9:16 Reels, Text & MP4 | SadhanBox',
      mr: 'मोफत ऑनलाइन AI व्हिडिओ एडिटर — ट्रिम, 9:16 Reels क्रॉप, टेक्स्ट व MP4 | SadhanBox',
      hi: 'फ्री ऑनलाइन AI वीडियो एडिटर — ट्रिम, 9:16 Reels क्रॉप, टेक्स्ट व MP4 | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Video Editor Online — Browser Timeline, Crop & MP4 Export',
      mr: 'मोफत AI व्हिडिओ एडिटर ऑनलाइन — ट्रिम, 9:16 क्रॉप, टेक्स्ट व MP4 एक्सपोर्ट',
      hi: 'फ्री AI वीडियो एडिटर ऑनलाइन — टाइमलाइन, क्रॉप, टेक्स्ट व MP4 एक्सपोर्ट',
    },
    seoDescription: {
      en: 'Edit videos 100% inside your browser without upload or watermark. Trim video timelines, crop 9:16 / 16:9 / 1:1, add animated text overlays, mix music & export MP4 free.',
      mr: 'कोणत्याही सर्व्हर अपलोड किंवा वॉटरमार्कशिवाय ब्राउझरमध्ये व्हिडिओ एडिट करा. ट्रिम, 9:16 / 16:9 / 1:1 क्रॉप, टेक्स्ट आणि म्युझिक मिक्ससह मोफत MP4 डाउनलोड करा.',
      hi: 'बिना अपलोड और बिना वॉटरमार्क के ब्राउज़र में वीडियो एडिट करें। ट्रिम, 9:16 / 16:9 / 1:1 क्रॉप, टेक्स्ट ओवरले और म्यूजिक मिक्स के साथ मुफ्त MP4 एक्सपोर्ट करें।',
    },
  },
  {
    route: '/ai-video-summarizer',
    id: 'ai-video-summarizer',
    isFeatured: true,
    title: {
      en: 'AI Video Summarizer',
      mr: 'AI व्हिडिओ समरायझर (मराठी · हिंदी · EN)',
      hi: 'AI वीडियो समराइज़र (हिंदी · मराठी · EN)',
    },
    shortDesc: {
      en: 'Paste a YouTube link, transcript, or .SRT/.VTT file to generate key takeaways, timestamped chapters, and summaries in Marathi, Hindi & English using Gemini AI.',
      mr: 'YouTube लिंक, ट्रान्सक्रिप्ट किंवा .SRT/.VTT फाईलवरून Gemini AI द्वारे मुख्य मुद्दे, वेळेनुसार चॅप्टर्स आणि मराठी, हिंदी व इंग्रजी सारांश त्वरित मिळवा.',
      hi: 'YouTube लिंक, ट्रांसक्रिप्ट या .SRT/.VTT फाइल से Gemini AI द्वारा मुख्य बिंदु, टाइमस्टैम्प चैप्टर्स और हिंदी, मराठी व अंग्रेजी सारांश तुरंत पाएं।',
    },
    metaLabel: {
      en: 'YouTube · Key Takeaways · MR/HI/EN',
      mr: 'YouTube · मुख्य मुद्दे · मराठी/हिंदी/EN',
      hi: 'YouTube · मुख्य बिंदु · हिंदी/मराठी/EN',
    },
    accentBg: 'bg-purple-50 border-purple-200',
    accentText: 'text-purple-700',
    seoTitle: {
      en: 'Free AI Video Summarizer Online (YouTube, Marathi, Hindi & English) | SadhanBox',
      mr: 'मोफत AI व्हिडिओ समरायझर ऑनलाइन (YouTube सारांश मराठी व हिंदीमध्ये) | SadhanBox',
      hi: 'फ्री AI वीडियो समराइज़र ऑनलाइन (YouTube सारांश हिंदी, मराठी व अंग्रेजी) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Video Summarizer — YouTube Takeaways & Chapters (Marathi · Hindi · English)',
      mr: 'मोफत AI व्हिडिओ समरायझर — YouTube सारांश, मुद्दे व चॅप्टर्स (मराठी · हिंदी · इंग्रजी)',
      hi: 'फ्री AI वीडियो समराइज़र — YouTube सारांश, मुख्य बिंदु और चैप्टर्स (हिंदी · मराठी · अंग्रेजी)',
    },
    seoDescription: {
      en: 'Summarize YouTube videos, lectures, and SRT transcripts instantly with Gemini AI. Get key takeaways, clickable timestamp chapters, and study notes in Marathi, Hindi, and English.',
      mr: 'YouTube व्हिडिओ, लेक्चर्स आणि ट्रान्सक्रिप्टचा Gemini AI ने झटपट सारांश बनवा. मराठी, हिंदी व इंग्रजीमध्ये मुख्य मुद्दे व वेळेनुसार चॅप्टर्स मिळवा.',
      hi: 'YouTube वीडियो, लेक्चर और ट्रांसक्रिप्ट का Gemini AI से तुरंत सारांश बनाएं। हिंदी, मराठी और अंग्रेजी में मुख्य बिंदु व टाइमस्टैम्प चैप्टर्स पाएं।',
    },
  },
  {
    route: '/ai-faceless-video-maker',
    id: 'ai-faceless-video-maker',
    isFeatured: true,
    title: {
      en: 'AI Faceless Video Maker',
      mr: 'AI फेसलेस व्हिडिओ मेकर (Reels & Shorts)',
      hi: 'AI फेसलेस वीडियो मेकर (Reels & Shorts)',
    },
    shortDesc: {
      en: 'Turn any topic into a ready-to-post 9:16 Reel or YouTube Short: Gemini AI writes the script, generates Marathi/Hindi/English AI voiceover, animates scenes & burns synchronized captions into MP4.',
      mr: 'कोणत्याही विषयावरून थेट पोस्ट करण्यायोग्य 9:16 Reel किंवा Shorts बनवा: Gemini AI स्क्रिप्ट, मराठी/हिंदी/इंग्रजी AI आवाज, अ‍ॅनिमेटेड सीन्स आणि कॅप्शनसह MP4 तयार करते.',
      hi: 'किसी भी विषय से तुरंत पोस्ट करने योग्य 9:16 Reel या Shorts बनाएं: Gemini AI स्क्रिप्ट, हिंदी/मराठी/अंग्रेजी AI वॉइसओवर, एनिमेटेड सीन और कैप्शन के साथ MP4 तैयार करता है।',
    },
    metaLabel: {
      en: 'Script + AI Voice + Captions MP4',
      mr: 'स्क्रिप्ट + AI आवाज + कॅप्शन MP4',
      hi: 'स्क्रिप्ट + AI वॉइस + कैप्शन MP4',
    },
    accentBg: 'bg-fuchsia-50 border-fuchsia-200',
    accentText: 'text-fuchsia-700',
    seoTitle: {
      en: 'Free AI Faceless Video Maker Online (Script, AI Voice & Captions MP4) | SadhanBox',
      mr: 'मोफत AI फेसलेस व्हिडिओ मेकर (स्क्रिप्ट, AI आवाज आणि Reels MP4) | SadhanBox',
      hi: 'फ्री AI फेसलेस वीडियो मेकर (स्क्रिप्ट, AI वॉइस और Reels MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Faceless Video Maker — Topic to Voiceover Reels & Shorts MP4',
      mr: 'मोफत AI फेसलेस व्हिडिओ मेकर — विषयावरून AI आवाज व कॅप्शनसह Reels MP4 बनवा',
      hi: 'फ्री AI फेसलेस वीडियो मेकर — टॉपिक से AI वॉइस और कैप्शन के साथ Reels MP4 बनाएं',
    },
    seoDescription: {
      en: 'Create faceless Instagram Reels, YouTube Shorts, and motivational videos from a single topic. Gemini AI generates the script & natural Marathi/Hindi/English TTS voiceover with synchronized captions.',
      mr: 'फक्त विषयाचे नाव देऊन फेसलेस Instagram Reels व YouTube Shorts तयार करा. Gemini AI स्क्रिप्ट, मराठी/हिंदी/इंग्रजी AI आवाज आणि कॅप्शनसह थेट MP4 बनवा.',
      hi: 'सिर्फ टॉपिक लिखकर फेसलेस Instagram Reels और YouTube Shorts बनाएं। Gemini AI स्क्रिप्ट, हिंदी/मराठी/अंग्रेजी AI वॉइसओवर और सिंक्ड कैप्शन के साथ MP4 एक्सपोर्ट करें।',
    },
  },
  {
    route: '/ai-story-to-video',
    id: 'ai-story-to-video',
    isFeatured: true,
    title: {
      en: 'AI Story to Video',
      mr: 'AI स्टोरी टू व्हिडिओ (गोष्टीचा व्हिडिओ)',
      hi: 'AI स्टोरी टू वीडियो (कहानी से वीडियो)',
    },
    shortDesc: {
      en: 'Turn any story prompt into a scene-by-scene visual storyboard with Gemini AI narration, animated illustrated scenes, transitions & watermark-free MP4 slideshow export.',
      mr: 'तुमच्या कथेच्या कल्पनेवरून Gemini AI द्वारे सीन-बाय-सीन व्हिज्युअल स्टोरीबोर्ड, AI आवाज, अ‍ॅनिमेटेड चित्रे आणि ट्रान्झिशनसह पूर्ण MP4 व्हिडिओ बनवा.',
      hi: 'अपनी कहानी के आइडिया से Gemini AI द्वारा सीन-दर-सीन विजुअल स्टोरीबोर्ड, AI वॉइस नरेशन, एनिमेटेड दृश्य और स्मूथ ट्रांज़िशन वाला MP4 वीडियो बनाएं।',
    },
    metaLabel: {
      en: 'Storyboard + Narration + MP4 Slideshow',
      mr: 'स्टोरीबोर्ड + AI कथाकथन + MP4',
      hi: 'स्टोरीबोर्ड + AI नरेशन + MP4',
    },
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
    seoTitle: {
      en: 'Free AI Story to Video Maker Online (Storyboard, Narration & MP4 Slideshow) | SadhanBox',
      mr: 'मोफत AI स्टोरी टू व्हिडिओ मेकर (कथा स्टोरीबोर्ड, AI आवाज व MP4) | SadhanBox',
      hi: 'फ्री AI स्टोरी टू वीडियो मेकर (कहानी स्टोरीबोर्ड, वॉइस नरेशन व MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Story to Video Maker — Storyboard, Narration & Animated Slideshow MP4',
      mr: 'मोफत AI स्टोरी टू व्हिडिओ मेकर — कथेचा स्टोरीबोर्ड, AI आवाज व अ‍ॅनिमेटेड MP4',
      hi: 'फ्री AI स्टोरी टू वीडियो मेकर — कहानी से स्टोरीबोर्ड, नरेशन और MP4 स्लाइडशो',
    },
    seoDescription: {
      en: 'Convert any story prompt in Marathi, Hindi, or English into an illustrated scene-by-scene storyboard with AI storytelling narration, smooth scene transitions, and free MP4 video export.',
      mr: 'मराठी, हिंदी किंवा इंग्रजी कथेवरून अ‍ॅनिमेटेड स्टोरीबोर्ड, नैसर्गिक AI कथाकथन आणि ट्रान्झिशनसह मोफत MP4 व्हिडिओ तयार करा.',
      hi: 'मराठी, हिंदी या अंग्रेजी कहानी से एनिमेटेड विजुअल स्टोरीबोर्ड, नेचुरल AI वॉइस नरेशन और स्मूथ ट्रांज़िशन के साथ मुफ्त MP4 वीडियो एक्सपोर्ट करें।',
    },
  },
  {
    route: '/ai-presentation-to-video',
    id: 'ai-presentation-to-video',
    isFeatured: true,
    title: {
      en: 'AI Presentation to Video',
      mr: 'AI प्रेझेंटेशन टू व्हिडिओ (PDF / Slides ते Video)',
      hi: 'AI प्रेजेंटेशन टू वीडियो (PDF / Slides से Video)',
    },
    shortDesc: {
      en: 'Upload a PDF deck, slide images, or text outline -> AI writes slide-by-slide presenter voiceover and exports a smooth-transition MP4 presentation video.',
      mr: 'PDF डेक, स्लाइड फोटो किंवा नोट्स अपलोड करा — AI प्रत्येक स्लाइडसाठी मराठी/हिंदी/इंग्रजी आवाज व ट्रान्झिशनसह थेट MP4 प्रेझेंटेशन व्हिडिओ बनवते.',
      hi: 'PDF डेक, स्लाइड इमेज या नोट्स डालें — AI हर स्लाइड के लिए हिंदी/मराठी/अंग्रेजी वॉइसओवर और स्मूथ ट्रांज़िशन के साथ सीधे MP4 वीडियो बनाता है।',
    },
    metaLabel: {
      en: 'PDF Slides + AI Presenter + MP4',
      mr: 'PDF स्लाइड्स + AI आवाज + MP4',
      hi: 'PDF स्लाइड्स + AI वॉइस + MP4',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Free AI Presentation to Video Maker Online (PDF & Slides to MP4) | SadhanBox',
      mr: 'मोफत AI प्रेझेंटेशन टू व्हिडिओ मेकर (PDF / Slides मधून MP4 व्हिडिओ) | SadhanBox',
      hi: 'फ्री AI प्रेजेंटेशन टू वीडियो मेकर (PDF / Slides से MP4 वीडियो) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Presentation to Video Maker — Convert PDF, Slides & Notes to Narrated MP4',
      mr: 'मोफत AI प्रेझेंटेशन टू व्हिडिओ मेकर — PDF, स्लाइड्स व नोट्सवरून आवाजांसह MP4 बनवा',
      hi: 'फ्री AI प्रेजेंटेशन टू वीडियो मेकर — PDF, स्लाइड्स व नोट्स से वॉइसओवर MP4 बनाएं',
    },
    seoDescription: {
      en: 'Convert PowerPoint PDF exports, slide images, or bullet notes into a narrated video presentation in Marathi, Hindi, or English with AI voiceover and smooth transitions.',
      mr: 'PowerPoint PDF, स्लाइड इमेजेस किंवा नोट्सचे मराठी, हिंदी किंवा इंग्रजी AI आवाजासह आकर्षक MP4 व्हिडिओ प्रेझेंटेशनमध्ये मोफत रूपांतर करा.',
      hi: 'PowerPoint PDF, स्लाइड इमेज या बुलेट नोट्स को हिंदी, मराठी या अंग्रेजी AI वॉइसओवर और स्मूथ ट्रांज़िशन के साथ प्रेजेंटेशन MP4 वीडियो में बदलें।',
    },
  },
  {
    route: '/ai-social-media-ad-maker',
    id: 'ai-social-media-ad-maker',
    isFeatured: true,
    title: {
      en: 'AI Social Media Ad Maker',
      mr: 'AI सोशल मीडिया अ‍ॅड मेकर (जाहिरात व रील)',
      hi: 'AI सोशल मीडिया ऐड मेकर (विज्ञापन और रील)',
    },
    shortDesc: {
      en: 'Upload product photo + offer text -> AI creates high-converting ad headlines, Reels captions, HD ad poster PNGs & animated promo reel MP4 videos with voiceover.',
      mr: 'प्रॉडक्ट फोटो आणि ऑफर लिहा — AI आकर्षक जाहिरात पोस्टर (PNG), मराठी/हिंदी/इंग्रजी कॅप्शन आणि आवाजासह अ‍ॅनिमेटेड प्रोमो रील MP4 बनवते.',
      hi: 'प्रोडक्ट फोटो और ऑफर टेक्स्ट डालें — AI हाई-कन्वर्टिंग ऐड पोस्टर (PNG), सोशल कैप्शन और वॉइसओवर के साथ एनिमेटेड प्रोमो रील MP4 बनाता है।',
    },
    metaLabel: {
      en: 'Ad Poster PNG + Promo Reel MP4 + AI Copy',
      mr: 'जाहिरात पोस्टर PNG + प्रोमो रील MP4',
      hi: 'ऐड पोस्टर PNG + प्रोमो रील MP4',
    },
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
    seoTitle: {
      en: 'Free AI Social Media Ad Maker Online (Product Ad Poster & Promo Reel MP4) | SadhanBox',
      mr: 'मोफत AI सोशल मीडिया अ‍ॅड मेकर (जाहिरात पोस्टर व प्रोमो रील MP4) | SadhanBox',
      hi: 'फ्री AI सोशल मीडिया ऐड मेकर (प्रोडक्ट ऐड पोस्टर व प्रोमो रील MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Social Media Ad Maker — Create Product Ad Posters & Animated Promo Reels',
      mr: 'मोफत AI सोशल मीडिया अ‍ॅड मेकर — प्रॉडक्ट फोटोवरून जाहिरात पोस्टर आणि रील बनवा',
      hi: 'फ्री AI सोशल मीडिया ऐड मेकर — प्रोडक्ट फोटो से विज्ञापन पोस्टर व प्रोमो रील बनाएं',
    },
    seoDescription: {
      en: 'Turn any product photo and discount offer into scroll-stopping Instagram, Facebook, and WhatsApp ad creative posters (PNG) and animated voiceover promo reels (MP4) in Marathi, Hindi, or English.',
      mr: 'कोणत्याही प्रॉडक्ट फोटो आणि डिस्काउंट ऑफरवरून Instagram, Facebook व WhatsApp साठी मराठी, हिंदी, इंग्रजी जाहिरात पोस्टर (PNG) व प्रोमो रील (MP4) मोफत बनवा.',
      hi: 'किसी भी प्रोडक्ट फोटो और ऑफर से Instagram, Facebook व WhatsApp के लिए मराठी, हिंदी या अंग्रेजी में आकर्षक ऐड पोस्टर (PNG) और वॉइसओवर प्रोमो रील (MP4) बनाएं।',
    },
  },
  {
    route: '/ai-avatar-generator',
    id: 'ai-avatar-generator',
    isFeatured: true,
    title: {
      en: 'AI Avatar Generator',
      mr: 'AI अवतार जनरेटर (प्रोफाईल फोटो व कार्टून)',
      hi: 'AI अवतार जनरेटर (प्रोफाइल फोटो और स्टाइल)',
    },
    shortDesc: {
      en: 'Enter a text prompt or upload a selfie -> AI designs 4 stylized profile avatars (3D Studio, Anime, Cyber Neon, Royal Festive) with instant PNG & SVG download.',
      mr: 'फक्त प्रॉम्प्ट लिहा किंवा सेल्फी अपलोड करा — AI ४ वेगवेगळ्या स्टाईलमधील (3D, Anime, Royal फेटा, Cyber) आकर्षक अवतार HD PNG व SVG मध्ये डाउनलोड देते.',
      hi: 'टेक्स्ट प्रॉम्प्ट लिखें या सेल्फी अपलोड करें — AI 4 स्टाइलिश अवतार (3D स्टूडियो, एनीमे, रॉयल पगड़ी, साइबर नियॉन) तुरंत HD PNG व SVG डाउनलोड के साथ बनाता है।',
    },
    metaLabel: {
      en: 'Text or Selfie -> 4 Stylized Avatars (PNG & SVG)',
      mr: 'प्रॉम्प्ट किंवा सेल्फी -> ४ स्टाईल अवतार',
      hi: 'प्रॉम्प्ट या सेल्फी -> 4 स्टाइल अवतार',
    },
    accentBg: 'bg-violet-50 border-violet-200',
    accentText: 'text-violet-700',
    seoTitle: {
      en: 'Free AI Avatar Generator Online (Text Prompt or Selfie to Stylized PFP PNG & SVG) | SadhanBox',
      mr: 'मोफत AI अवतार जनरेटर (सेल्फी किंवा प्रॉम्प्टवरून स्टायलिश अवतार PNG/SVG) | SadhanBox',
      hi: 'फ्री AI अवतार जनरेटर (सेल्फी या प्रॉम्प्ट से स्टाइलिश प्रोफाइल अवतार PNG/SVG) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Avatar Generator — Turn Text Prompts or Selfies into Stylized Avatars',
      mr: 'मोफत AI अवतार जनरेटर — सेल्फी किंवा कल्पनेवरून बनवा आकर्षक प्रोफाईल अवतार',
      hi: 'फ्री AI अवतार जनरेटर — टेक्स्ट प्रॉम्प्ट या सेल्फी से बनाएं स्टाइलिश AI अवतार',
    },
    seoDescription: {
      en: 'Create 4 unique stylized AI avatars from a selfie photo or text prompt in Marathi, Hindi, or English across 8 styles (3D Studio, Anime, Cyber Neon, Royal Festive, Pop Art) with instant watermark-free PNG and SVG downloads.',
      mr: 'सेल्फी फोटो किंवा मराठी/हिंदी/इंग्रजी प्रॉम्प्टवरून 3D Studio, Anime, Cyber Neon आणि शाही फेटा स्टाईलमध्ये ४ आकर्षक AI अवतार बनवा आणि मोफत PNG/SVG डाउनलोड करा.',
      hi: 'सेल्फी या हिंदी/मराठी/अंग्रेजी प्रॉम्प्ट से 3D स्टूडियो, एनीमे, साइबर नियॉन, रॉयल और पॉप आर्ट स्टाइल में 4 कस्टम AI अवतार बनाएं और बिना वॉटरमार्क PNG व SVG डाउनलोड करें।',
    },
  },
  {
    route: '/ai-lip-sync',
    id: 'ai-lip-sync',
    isFeatured: true,
    title: {
      en: 'AI Lip Sync',
      mr: 'AI लिप सिंक (फोटो व व्हिडिओला बोलका करा)',
      hi: 'AI लिप सिंक (फोटो व वीडियो टॉकिंग स्टूडियो)',
    },
    shortDesc: {
      en: 'Upload a portrait photo or clip + audio (or AI Marathi/Hindi/English speech) -> generate a synced talking MP4 via fal.ai Lip Sync or instant browser studio preview.',
      mr: 'पोर्ट्रेट फोटो किंवा व्हिडिओ + ऑडिओ (किंवा AI मराठी/हिंदी/इंग्रजी आवाज) जोडा — fal.ai किंवा ब्राउझर स्टुडिओद्वारे बोलका लिप-सिंक MP4 व्हिडिओ बनवा.',
      hi: 'पोर्ट्रेट फोटो या वीडियो क्लिप + ऑडियो (या AI मराठी/हिंदी/अंग्रेजी आवाज़) जोड़ें — fal.ai Lip Sync या ब्राउज़र स्टूडियो से बोलता हुआ MP4 वीडियो बनाएं।',
    },
    metaLabel: {
      en: 'Portrait/Video + Audio -> Talking MP4 (fal.ai)',
      mr: 'फोटो/व्हिडिओ + आवाज -> लिप-सिंक MP4',
      hi: 'फोटो/वीडियो + ऑडियो -> लिप-सिंक MP4',
    },
    accentBg: 'bg-cyan-50 border-cyan-200',
    accentText: 'text-cyan-700',
    seoTitle: {
      en: 'Free AI Lip Sync Online (Portrait Photo or Video + Audio to Talking MP4 via fal.ai) | SadhanBox',
      mr: 'मोफत AI लिप सिंक ऑनलाइन (फोटो किंवा व्हिडिओला बोलका करा MP4) | SadhanBox',
      hi: 'फ्री AI लिप सिंक ऑनलाइन (फोटो या वीडियो + ऑडियो से टॉकिंग MP4 via fal.ai) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Lip Sync — Sync Any Portrait Photo or Video Clip with Voice Audio',
      mr: 'मोफत AI लिप सिंक — कोणत्याही फोटो किंवा व्हिडिओला आवाजाशी जुळवून बोलका करा',
      hi: 'फ्री AI लिप सिंक — किसी भी पोर्ट्रेट फोटो या वीडियो को ऑडियो के साथ सिंक करें',
    },
    seoDescription: {
      en: 'Turn any portrait photo or video clip and audio track (uploaded MP3/WAV, mic recording, or AI Marathi/Hindi/English voice) into a lip-synced talking MP4 using fal.ai Lip Sync models or instant browser preview.',
      mr: 'कोणताही पोर्ट्रेट फोटो किंवा व्हिडिओ आणि ऑडिओ (MP3/WAV, माइक रेकॉर्डिंग किंवा AI मराठी/हिंदी/इंग्रजी आवाज) एकत्र करून fal.ai द्वारे लिप-सिंक बोलका MP4 व्हिडिओ तयार करा.',
      hi: 'किसी भी पोर्ट्रेट फोटो या वीडियो क्लिप और ऑडियो (MP3/WAV, माइक रिकॉर्डिंग या AI मराठी/हिंदी/अंग्रेजी आवाज़) को fal.ai Lip Sync या ब्राउज़र स्टूडियो से टॉकिंग MP4 वीडियो में बदलें।',
    },
  },
  {
    route: '/ai-animation-maker',
    id: 'ai-animation-maker',
    isFeatured: true,
    title: {
      en: 'AI Animation Maker',
      mr: 'AI अ‍ॅनिमेशन मेकर (टेक्स्ट व फोटोवरून अ‍ॅनिमेटेड व्हिडिओ)',
      hi: 'AI एनीमेशन मेकर (टेक्स्ट व इमेज से एनीमेटेड वीडियो)',
    },
    shortDesc: {
      en: 'Turn a text idea or artwork image into a smooth animated MP4 clip (3D, Anime, Watercolor, Cyber) via fal.ai motion models or instant browser studio export.',
      mr: 'तुमची कल्पना किंवा फोटो/चित्र अपलोड करा — 3D, अ‍ॅनिमे, वॉटरकलर स्टाईलमध्ये fal.ai किंवा ब्राउझर स्टुडिओद्वारे सुंदर अ‍ॅनिमेटेड MP4 व्हिडिओ बनवा.',
      hi: 'अपने आइडिया या इमेज को 3D, एनीमे, वॉटरकलर या साइबर स्टाइल में fal.ai मोशन मॉडल या ब्राउज़र स्टूडियो से स्मूद एनीमेटेड MP4 क्लिप में बदलें।',
    },
    metaLabel: {
      en: 'Text or Image -> Animated MP4 (fal.ai)',
      mr: 'टेक्स्ट किंवा फोटो -> अ‍ॅनिमेटेड MP4',
      hi: 'टेक्स्ट या इमेज -> एनीमेटेड MP4',
    },
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
    seoTitle: {
      en: 'Free AI Animation Maker Online (Text or Image to Animated MP4 Clip via fal.ai) | SadhanBox',
      mr: 'मोफत AI अ‍ॅनिमेशन मेकर ऑनलाइन (टेक्स्ट व फोटोवरून अ‍ॅनिमेटेड MP4) | SadhanBox',
      hi: 'फ्री AI एनीमेशन मेकर ऑनलाइन (टेक्स्ट या इमेज से एनीमेटेड MP4 via fal.ai) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Animation Maker — Turn Text Prompts or Images into Animated Clips',
      mr: 'मोफत AI अ‍ॅनिमेशन मेकर — टेक्स्ट किंवा फोटोवरून बनवा आकर्षक अ‍ॅनिमेटेड व्हिडिओ',
      hi: 'फ्री AI एनीमेशन मेकर — टेक्स्ट या इमेज से बनाएं स्मूद एनीमेटेड क्लिप MP4',
    },
    seoDescription: {
      en: 'Create 3D cartoon, anime, watercolor, and cyber-neon animated videos from a text prompt or starting illustration using fal.ai Wan/Kling/MiniMax models or instant browser WebCodecs MP4 export.',
      mr: 'टेक्स्ट प्रॉम्प्ट किंवा फोटोवरून 3D कार्टून, अ‍ॅनिमे व वॉटरकलर स्टाईलमध्ये fal.ai किंवा झटपट ब्राउझर स्टुडिओद्वारे वॉटरमार्कशिवाय अ‍ॅनिमेटेड MP4 क्लिप बनवा.',
      hi: 'टेक्स्ट प्रॉम्प्ट या स्टार्टिंग इमेज से 3D कार्टून, एनीमे, वॉटरकलर और साइबर स्टाइल में fal.ai या ब्राउज़र स्टूडियो द्वारा बिना वॉटरमार्क एनीमेटेड MP4 क्लिप बनाएं।',
    },
  },
  {
    route: '/ai-cinematic-video-maker',
    id: 'ai-cinematic-video-maker',
    isFeatured: true,
    title: {
      en: 'AI Cinematic Video Maker',
      mr: 'AI सिनेमॅटिक व्हिडिओ मेकर (5 सेकंद फिल्म शॉट MP4)',
      hi: 'AI सिनेमैटिक वीडियो मेकर (5 सेकंड फिल्म शॉट MP4)',
    },
    shortDesc: {
      en: 'Turn any scene idea into a photorealistic 5-second widescreen or Reels cinema clip via fal.ai Kling Pro / Luma Ray 2 / MiniMax or instant 24fps anamorphic browser render.',
      mr: 'तुमची कल्पना लिहा — 35mm अ‍ॅनामॉर्फिक लेन्स, कलर ग्रेडिंग आणि कॅमेरा मोशनसह fal.ai किंवा २४fps ब्राउझर स्टुडिओद्वारे ५ सेकंदांचा सिनेमॅटिक MP4 शॉट बनवा.',
      hi: 'अपने आइडिया से 35mm एनामॉर्फिक लेंस, कलर ग्रेडिंग और कैमरा मूवमेंट के साथ fal.ai या 24fps ब्राउज़र स्टूडियो द्वारा 5 सेकंड का सिनेमैटिक MP4 शॉट बनाएं।',
    },
    metaLabel: {
      en: 'Prompt -> Cinematic 5s Clip MP4 (fal.ai)',
      mr: 'प्रॉम्प्ट -> ५ सेकंद सिनेमॅटिक MP4',
      hi: 'प्रॉम्प्ट -> 5 सेकंड सिनेमैटिक MP4',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Free AI Cinematic Video Maker (Prompt to 5s Cinema Clip MP4 via fal.ai) | SadhanBox',
      mr: 'मोफत AI सिनेमॅटिक व्हिडिओ मेकर (प्रॉम्प्टवरून ५ सेकंद फिल्म शॉट MP4) | SadhanBox',
      hi: 'फ्री AI सिनेमैटिक वीडियो मेकर (प्रॉम्प्ट से 5 सेकंड फिल्म क्लिप via fal.ai) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Cinematic Video Maker — Direct & Render 5-Second Film Clips',
      mr: 'मोफत AI सिनेमॅटिक व्हिडिओ मेकर — प्रॉम्प्टवरून बनवा ५ सेकंदांचा अ‍ॅनामॉर्फिक शॉट',
      hi: 'फ्री AI सिनेमैटिक वीडियो मेकर — टेक्स्ट प्रॉम्प्ट से बनाएं 5 सेकंड फिल्म क्लिप MP4',
    },
    seoDescription: {
      en: 'Generate photorealistic 5-second cinematic video shots in 16:9 widescreen, 9:16 Reels, or 1:1 with AI lens choreography, LUT color grades, fal.ai Kling/Luma/MiniMax engines, and instant 24fps MP4 export.',
      mr: 'AI कॅमेरा डिरेक्टर, 35mm लेन्स, गोल्डन-अवर कलर ग्रेडिंग आणि fal.ai Kling/Luma/MiniMax द्वारे 16:9, 9:16 किंवा 1:1 सिनेमॅटिक ५-सेकंद MP4 व्हिडिओ मोफत बनवा.',
      hi: 'AI शॉट डायरेक्टर, 35mm लेंस, कलर ग्रेडिंग और fal.ai Kling/Luma/MiniMax मॉडल से 16:9, 9:16 या 1:1 फॉर्मेट में बिना वॉटरमार्क 5 सेकंड सिनेमैटिक MP4 बनाएं।',
    },
  },
  {
    route: '/ai-subtitle-generator',
    id: 'ai-subtitle-generator',
    isFeatured: true,
    title: {
      en: 'AI Auto Subtitle & Caption Generator',
      mr: 'AI ऑटो सबटायटल व कॅप्शन जनरेटर (SRT व Burn-In MP4)',
      hi: 'AI ऑटो सबटाइटल व कैप्शन जनरेटर (SRT और MP4)',
    },
    shortDesc: {
      en: 'Upload any video or audio -> Gemini speech AI transcribes & times captions in Marathi, Hindi, Hinglish, or English, translates cues, exports .SRT/.VTT, and burns captions into MP4.',
      mr: 'व्हिडिओ किंवा ऑडिओ अपलोड करा — Gemini AI मराठी, हिंदी, हिंग्लिश किंवा इंग्रजीमध्ये अचूक वेळेनुसार सबटायटल्स तयार करते, .SRT/.VTT डाउनलोड आणि व्हिडिओवर कॅप्शन लावून MP4 बनवते.',
      hi: 'वीडियो या ऑडियो अपलोड करें — Gemini AI मराठी, हिंदी, हिंग्लिश या अंग्रेजी में सटीक टाइमस्टैम्प वाले सबटाइटल बनाता है, .SRT/.VTT देता है और वीडियो पर कैप्शन बर्न करके MP4 एक्सपोर्ट करता है।',
    },
    metaLabel: {
      en: 'Auto Transcribe · SRT/VTT · Burn-In MP4',
      mr: 'ऑटो सबटायटल · SRT/VTT · कॅप्शन MP4',
      hi: 'ऑटो ट्रांसक्राइब · SRT/VTT · कैप्शन MP4',
    },
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
    seoTitle: {
      en: 'Free AI Auto Subtitle & Caption Generator Online (Marathi, Hindi, SRT & MP4) | SadhanBox',
      mr: 'मोफत AI ऑटो सबटायटल जनरेटर ऑनलाइन (मराठी, हिंदी कॅप्शन, SRT व MP4) | SadhanBox',
      hi: 'फ्री AI ऑटो सबटाइटल और कैप्शन जनरेटर ऑनलाइन (हिंदी, मराठी, SRT व MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Auto Subtitle & Caption Generator — Transcribe, Style & Burn Captions to MP4',
      mr: 'मोफत AI ऑटो सबटायटल जनरेटर — व्हिडिओवरून मराठी, हिंदी कॅप्शन, SRT व MP4 बनवा',
      hi: 'फ्री AI ऑटो सबटाइटल जनरेटर — वीडियो से हिंदी, मराठी कैप्शन, SRT और MP4 बनाएं',
    },
    seoDescription: {
      en: 'Automatically transcribe video and audio into timed Marathi, Hindi, Hinglish, or English subtitles with Gemini AI. Customize viral Reels caption styles, export .SRT/.VTT, or burn captions directly into MP4.',
      mr: 'Gemini AI ने कोणत्याही व्हिडिओ किंवा ऑडिओवरून मराठी, हिंदी, हिंग्लिश किंवा इंग्रजी सबटायटल्स तयार करा, Reels स्टाईल निवडा आणि .SRT/.VTT किंवा कॅप्शन MP4 मोफत डाउनलोड करा.',
      hi: 'Gemini AI से वीडियो या ऑडियो से मराठी, हिंदी, हिंग्लिश और अंग्रेजी में टाइम-सिंक्ड सबटाइटल बनाएं, Reels स्टाइल चुनें और .SRT/.VTT या बर्न-इन कैप्शन MP4 मुफ्त डाउनलोड करें।',
    },
  },
  {
    route: '/ai-video-dubber',
    id: 'ai-video-dubber',
    isFeatured: true,
    title: {
      en: 'AI Video Dubbing & Voice Translator',
      mr: 'AI व्हिडिओ डबिंग व व्हॉइस ट्रान्सलेटर (मराठी / हिंदी / 9 भाषा)',
      hi: 'AI वीडियो डबिंग और वॉइस ट्रांसलेटर (हिंदी / मराठी / 9 भाषाएं)',
    },
    shortDesc: {
      en: 'Translate and dub any video or audio into natural Marathi, Hindi, English, Gujarati, Bengali, Tamil, Telugu, Kannada, or Punjabi AI speech with audio ducking and MP4 export.',
      mr: 'कोणत्याही व्हिडिओ किंवा ऑडिओचे मराठी, हिंदी, इंग्रजीसह ९ भारतीय भाषांमध्ये नैसर्गिक AI आवाजात डबिंग करा — मूळ बॅकग्राउंड ऑडिओ मिक्सिंग आणि सबटायटलसह MP4 मिळवा.',
      hi: 'किसी भी वीडियो या ऑडियो को मराठी, हिंदी, अंग्रेजी सहित 9 भारतीय भाषाओं में नेचुरल AI आवाज़ में डब करें — बैकग्राउंड ऑडियो मिक्सिंग और कैप्शन के साथ MP4 पाएं।',
    },
    metaLabel: {
      en: '9 Languages · AI Dubbing · Mix & Export MP4',
      mr: '९ भाषा · AI डबिंग · ऑडिओ मिक्स MP4',
      hi: '9 भाषाएं · AI डबिंग · मिक्स व MP4',
    },
    accentBg: 'bg-orange-50 border-orange-200',
    accentText: 'text-orange-700',
    seoTitle: {
      en: 'Free AI Video Dubbing & Voice Translator Online (Marathi, Hindi, English MP4) | SadhanBox',
      mr: 'मोफत AI व्हिडिओ डबिंग व व्हॉइस ट्रान्सलेटर ऑनलाइन (मराठी, हिंदी डब MP4) | SadhanBox',
      hi: 'फ्री AI वीडियो डबिंग और वॉइस ट्रांसलेटर ऑनलाइन (हिंदी, मराठी डब MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Video Dubbing & Voice Translator — Dub Videos into Marathi, Hindi & 7 Languages',
      mr: 'मोफत AI व्हिडिओ डबिंग स्टुडिओ — व्हिडिओचे मराठी, हिंदी व ९ भाषांत AI व्हॉइसओवर डबिंग करा',
      hi: 'फ्री AI वीडियो डबिंग स्टूडियो — वीडियो को हिंदी, मराठी और 9 भाषाओं में डब करें',
    },
    seoDescription: {
      en: 'Dub Reels, explainers, and voice notes into Marathi, Hindi, English, Gujarati, Bengali, Tamil, Telugu, Kannada, or Punjabi with Gemini Speech AI, voice ducking mixer, and watermark-free MP4/WAV export.',
      mr: 'Gemini Speech AI द्वारे कोणताही व्हिडिओ मराठी, हिंदी, इंग्रजी व ९ भाषांत डब करा, बॅकग्राउंड आवाज व AI डबिंग व्हॉल्यूम मिक्स करा आणि वॉटरमार्कशिवाय MP4/WAV डाउनलोड करा.',
      hi: 'Gemini Speech AI से किसी भी वीडियो को हिंदी, मराठी, अंग्रेजी व 9 भारतीय भाषाओं में डब करें, बैकग्राउंड ऑडियो डकिंग मिक्स करें और बिना वॉटरमार्क MP4/WAV डाउनलोड करें।',
    },
  },
  {
    route: '/ai-shorts-clipper',
    id: 'ai-shorts-clipper',
    isFeatured: true,
    title: {
      en: 'AI Viral Shorts & Highlight Clipper',
      mr: 'AI व्हायरल शॉर्ट्स व हायलाइट क्लिपर (9:16 Reels MP4)',
      hi: 'AI वायरल शॉर्ट्स व हाइलाइट क्लिपर (9:16 Reels MP4)',
    },
    shortDesc: {
      en: 'Upload a long video, podcast, or transcript -> Gemini AI finds viral moments, reframes into 9:16 Reels/Shorts with top hook banners & captions, and exports MP4.',
      mr: 'मोठा व्हिडिओ, पॉडकास्ट किंवा स्क्रिप्ट अपलोड करा — Gemini AI सर्वात आकर्षक क्षण शोधून 9:16 Reels, हूक बॅनर आणि कॅप्शनसह MP4 बनवते.',
      hi: 'लंबा वीडियो, पॉडकास्ट या ट्रांसक्रिप्ट अपलोड करें — Gemini AI सबसे आकर्षक हाइलाइट क्लिप ढूंढकर 9:16 Reels, हुक बैनर और कैप्शन के साथ MP4 बनाता है।',
    },
    metaLabel: {
      en: 'Highlight AI · 9:16 Reframe · Hook & Captions MP4',
      mr: 'हायलाइट AI · 9:16 रीफ्रेम · Reels MP4',
      hi: 'हाइलाइट AI · 9:16 रीफ्रेम · Shorts MP4',
    },
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
    seoTitle: {
      en: 'Free AI Viral Shorts & Highlight Clipper Online (Long Video to 9:16 Reels MP4) | SadhanBox',
      mr: 'मोफत AI व्हायरल शॉर्ट्स व हायलाइट क्लिपर (मोठ्या व्हिडिओतून 9:16 Reels MP4) | SadhanBox',
      hi: 'फ्री AI वायरल शॉर्ट्स और हाइलाइट क्लिपर ऑनलाइन (9:16 Reels MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Viral Shorts & Highlight Clipper — Turn Long Videos into 9:16 Reels MP4',
      mr: 'मोफत AI व्हायरल शॉर्ट्स क्लिपर — पॉडकास्ट व व्हिडिओतून बनवा 9:16 Reels क्लिप्स',
      hi: 'फ्री AI वायरल शॉर्ट्स क्लिपर — लंबे वीडियो से बनाएं 9:16 Reels और Shorts MP4',
    },
    seoDescription: {
      en: 'Automatically extract viral moments from long videos or podcasts with Gemini AI, reframe to 9:16 vertical Reels or 1:1 square, add hook headlines and dynamic captions, and export watermark-free MP4.',
      mr: 'Gemini AI ने मोठ्या व्हिडिओ किंवा पॉडकास्टमधून व्हायरल क्लिप्स शोधा, 9:16 Reels फॉरमॅटमध्ये बदला, हूक बॅनर व कॅप्शन जोडा आणि वॉटरमार्कशिवाय MP4 डाउनलोड करा.',
      hi: 'Gemini AI से लंबे वीडियो या पॉडकास्ट से वायरल हाइलाइट क्लिप निकालें, 9:16 वर्टिकल Reels में रीफ्रेम करें, हुक बैनर व कैप्शन जोड़ें और बिना वॉटरमार्क MP4 पाएं।',
    },
  },
  {
    route: '/ai-podcast-studio',
    id: 'ai-podcast-studio',
    isFeatured: true,
    title: {
      en: 'AI Podcast & Multi-Speaker Voiceover Studio',
      mr: 'AI पॉडकास्ट व मल्टी-स्पीकर स्टुडिओ (२ होस्ट WAV / ऑडिओग्राम MP4)',
      hi: 'AI पॉडकास्ट व मल्टी-स्पीकर स्टूडियो (2 होस्ट WAV / ऑडियोग्राम MP4)',
    },
    shortDesc: {
      en: 'Turn any topic or notes into a lively 2-host AI podcast dialogue in Marathi, Hindi, Hinglish, or English -> synthesize dual Gemini voices into WAV & export animated audiogram MP4.',
      mr: 'कोणत्याही विषयावरून किंवा नोट्सवरून मराठी, हिंदी, हिंग्लिश किंवा इंग्रजीमध्ये २ होस्टचा AI पॉडकास्ट संवाद तयार करा — स्टुडिओ आवाज WAV आणि अ‍ॅनिमेटेड ऑडिओग्राम MP4 मोफत डाउनलोड करा.',
      hi: 'किसी भी विषय या नोट्स से मराठी, हिंदी, हिंग्लिश या अंग्रेजी में 2-होस्ट AI पॉडकास्ट संवाद बनाएं — डुअल Gemini आवाज़ों के साथ WAV और एनिमेटेड ऑडियोग्राम MP4 डाउनलोड करें।',
    },
    metaLabel: {
      en: '2-Host Script · Dual AI Voices · WAV & Audiogram MP4',
      mr: '२ होस्ट स्क्रिप्ट · ड्युअल AI व्हॉइस · WAV व ऑडिओग्राम MP4',
      hi: '2-होस्ट स्क्रिप्ट · डुअल AI वॉइस · WAV व ऑडियोग्राम MP4',
    },
    accentBg: 'bg-purple-50 border-purple-200',
    accentText: 'text-purple-700',
    seoTitle: {
      en: 'Free AI Podcast & Multi-Speaker Voiceover Studio Online (2-Host WAV & Audiogram MP4) | SadhanBox',
      mr: 'मोफत AI पॉडकास्ट व मल्टी-स्पीकर स्टुडिओ ऑनलाइन (२ होस्ट WAV आणि MP4) | SadhanBox',
      hi: 'फ्री AI पॉडकास्ट व मल्टी-स्पीकर वॉइसओवर स्टूडियो ऑनलाइन (2-होस्ट WAV और MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Podcast & Multi-Speaker Voiceover Studio — 2-Host AI Dialogue, WAV & Audiogram MP4',
      mr: 'मोफत AI पॉडकास्ट स्टुडिओ — २ होस्ट संवाद, ड्युअल AI व्हॉइसओवर WAV आणि ऑडिओग्राम MP4 बनवा',
      hi: 'फ्री AI पॉडकास्ट स्टूडियो — 2-होस्ट संवाद, डुअल AI वॉइस WAV और ऑडियोग्राम MP4 बनाएं',
    },
    seoDescription: {
      en: 'Generate natural 2-host podcast conversations in Marathi, Hindi, Hinglish, or English with Gemini AI, pick studio voices for each speaker, download stereo WAV audio, and export animated 16:9, 9:16, or 1:1 audiogram MP4 videos free.',
      mr: 'Gemini AI ने मराठी, हिंदी, हिंग्लिश किंवा इंग्रजीमध्ये २ होस्ट पॉडकास्ट तयार करा, प्रत्येक होस्टसाठी वेगळा आवाज निवडा, WAV ऑडिओ आणि 16:9 / 9:16 / 1:1 ऑडिओग्राम MP4 मोफत डाउनलोड करा.',
      hi: 'Gemini AI से मराठी, हिंदी, हिंग्लिश या अंग्रेजी में 2-होस्ट पॉडकास्ट स्क्रिप्ट व डुअल वॉइसओवर बनाएं, स्टूडियो WAV डाउनलोड करें और 16:9, 9:16 या 1:1 ऑडियोग्राम MP4 एक्सपोर्ट करें।',
    },
  },
  {
    route: '/ai-music-studio',
    id: 'ai-music-studio',
    isFeatured: true,
    title: {
      en: 'AI Music & Background Score Studio',
      mr: 'AI म्युझिक व बॅकग्राउंड स्कोर स्टुडिओ (WAV / MP4 व्हिज्युअलायझर)',
      hi: 'AI म्यूज़िक व बैकग्राउंड स्कोर स्टूडियो (WAV / MP4 विज़ुअलाइज़र)',
    },
    shortDesc: {
      en: 'Describe any scene mood or Reels vibe -> Gemini AI composes scale, chords & melody -> mix 4 studio stems & export watermark-free stereo WAV or animated visualizer MP4.',
      mr: 'कोणत्याही व्हिडिओचा मूड किंवा थीम लिहा — Gemini AI संगीत रचना, कॉर्ड्स व ताल तयार करते, ४ स्टेम्स मिक्स करून स्टिरिओ WAV आणि ऑडिओ व्हिज्युअलायझर MP4 मोफत डाउनलोड करा.',
      hi: 'किसी भी वीडियो का मूड या थीम लिखें — Gemini AI मेलोडी, कॉर्ड्स व बीट बनाता है, 4 स्टेम्स मिक्स करके स्टीरियो WAV और एनिमेटेड विज़ुअलाइज़र MP4 मुफ्त पाएं।',
    },
    metaLabel: {
      en: 'AI Composer · 4-Stem Mixer · WAV & Visualizer MP4',
      mr: 'AI म्युझिक · ४-स्टेम मिक्सर · WAV व MP4',
      hi: 'AI म्यूज़िक · 4-स्टेम मिक्सर · WAV व MP4',
    },
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    seoTitle: {
      en: 'Free AI Music & Background Score Studio Online (Royalty-Free WAV & MP4) | SadhanBox',
      mr: 'मोफत AI म्युझिक व बॅकग्राउंड स्कोर स्टुडिओ ऑनलाइन (WAV व MP4) | SadhanBox',
      hi: 'फ्री AI म्यूज़िक व बैकग्राउंड स्कोर स्टूडियो ऑनलाइन (WAV व MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Music & Background Score Studio — Generate Royalty-Free BGM WAV & Visualizer MP4',
      mr: 'मोफत AI म्युझिक स्टुडिओ — Reels, YouTube व पॉडकास्टसाठी कॉपीराइट-मुक्त बॅकग्राउंड संगीत WAV / MP4 बनवा',
      hi: 'फ्री AI म्यूज़िक स्टूडियो — Reels, YouTube और पॉडकास्ट के लिए रॉयल्टी-फ्री BGM WAV / MP4 बनाएं',
    },
    seoDescription: {
      en: 'Compose custom background music scores for YouTube, Instagram Reels, ads, and podcasts using Gemini AI arrangement + browser stereo synthesizer. Mix melody, chords, bass, and drums and export watermark-free WAV or MP4.',
      mr: 'YouTube, Reels आणि पॉडकास्टसाठी Gemini AI द्वारे खास बॅकग्राउंड संगीत तयार करा, BPM व स्टेम्स मिक्स करा आणि वॉटरमार्कशिवाय WAV किंवा व्हिज्युअलायझर MP4 डाउनलोड करा.',
      hi: 'YouTube, Reels और पॉडकास्ट के लिए Gemini AI से कस्टम बैकग्राउंड म्यूज़िक कंपोज़ करें, BPM व स्टेम्स मिक्स करें और बिना वॉटरमार्क WAV या विज़ुअलाइज़र MP4 डाउनलोड करें।',
    },
  },
  {
    route: '/ai-ats-resume-tailor',
    id: 'ai-ats-resume-tailor',
    isFeatured: true,
    title: {
      en: 'AI ATS Resume Tailor & Cover Letter',
      mr: 'AI ATS रेझ्युमे टेलर व कव्हर लेटर मेकर (PDF)',
      hi: 'AI ATS रिज्यूमे टेलर व कवर लेटर मेकर (PDF)',
    },
    shortDesc: {
      en: 'Paste your resume + target Job Description -> Gemini AI rewrites bullets for 90%+ ATS match score, writes a tailored cover letter, and exports US Letter & A4 PDFs.',
      mr: 'तुमचा रेझ्युमे आणि जॉब डिस्क्रिप्शन पेस्ट करा — Gemini AI उच्च ATS स्कोरसाठी बुलेट्स सुधारते, कव्हर लेटर लिहिते आणि स्वच्छ PDF बनवते.',
      hi: 'अपना रिज्यूमे और टारगेट जॉब डिस्क्रिप्शन पेस्ट करें — Gemini AI हाई ATS स्कोर के लिए बुलेट्स सुधारता है, कवर लेटर लिखता है और साफ PDF बनाता है।',
    },
    metaLabel: {
      en: 'ATS Score Booster · Cover Letter · US Letter & A4 PDF',
      mr: 'ATS स्कोर बूस्टर · कव्हर लेटर · PDF',
      hi: 'ATS स्कोर बूस्टर · कवर लेटर · PDF',
    },
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
    seoTitle: {
      en: 'Free AI ATS Resume Tailor & Cover Letter Generator ($0 Free vs $29 Paid Builders) | SadhanBox',
      mr: 'मोफत AI ATS रेझ्युमे टेलर व कव्हर लेटर जनरेटर (PDF) | SadhanBox',
      hi: 'फ्री AI ATS रिज्यूमे टेलर और कवर लेटर जनरेटर (PDF) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI ATS Resume Tailor & Cover Letter Maker — Beat ATS Screening & Download Clean PDFs',
      mr: 'मोफत AI ATS रेझ्युमे टेलर व कव्हर लेटर स्टुडिओ — जॉब डिस्क्रिप्शननुसार ATS स्कोर वाढवा',
      hi: 'फ्री AI ATS रिज्यूमे टेलर व कवर लेटर मेकर — जॉब डिस्क्रिप्शन के अनुसार ATS स्कोर बढ़ाएं',
    },
    seoDescription: {
      en: 'Free online AI resume tailor and ATS keyword optimizer for global $80k-$200k USD tech, product, and corporate roles. Rewrite resume bullets to match any Job Description, generate a tailored cover letter, and download clean US Letter or A4 PDFs at $0.',
      mr: 'कोणत्याही जॉब डिस्क्रिप्शननुसार तुमचा रेझ्युमे आणि कव्हर लेटर Gemini AI ने मोफत ऑप्टिमाइझ करा, ATS कीवर्ड स्कोर तपासा आणि US Letter किंवा A4 PDF डाउनलोड करा.',
      hi: 'किसी भी जॉब डिस्क्रिप्शन के अनुसार Gemini AI से अपना रिज्यूमे और कवर लेटर फ्री में टेलर करें, ATS कीवर्ड मैच देखें और US Letter या A4 PDF डाउनलोड करें।',
    },
  },
  {
    route: '/ai-viral-clip-extractor',
    id: 'ai-viral-clip-extractor',
    isFeatured: true,
    title: {
      en: 'AI Long-to-Short Viral Clip Extractor',
      mr: 'AI लाँग-टू-शॉर्ट व्हायरल क्लिप एक्सट्रॅक्टर (9:16)',
      hi: 'AI लॉन्ग-टू-शॉर्ट वायरल क्लिप एक्सट्रैक्टर (9:16)',
    },
    shortDesc: {
      en: 'Upload long video or paste transcript/timestamps -> AI detects top viral hook moments & generates vertical 9:16 TikTok, Shorts & Reels clips with bold animated captions at $0.',
      mr: 'मोठा व्हिडिओ किंवा टाइमस्टॅम्प स्क्रिप्ट अपलोड करा — AI सर्वोत्तम व्हायरल हुक्स शोधून बोल्ड अ‍ॅनिमेटेड कॅप्शनसह 9:16 MP4 क्लिप्स तयार करते.',
      hi: 'लॉन्ग वीडियो या टाइमस्टैम्प ट्रांसक्रिप्ट डालें — AI सबसे ज़्यादा वायरल हुक मोमेंट्स चुनकर बोल्ड एनिमेटेड कैप्शन के साथ 9:16 MP4 क्लिप्स बनाता है।',
    },
    metaLabel: {
      en: 'Viral Hook Finder · 9:16 Vertical · Animated Captions',
      mr: 'व्हायरल हुक · 9:16 व्हर्टिकल · अ‍ॅनिमेटेड कॅप्शन',
      hi: 'वायरल हुक · 9:16 वर्टिकल · एनिमेटेड कैप्शन',
    },
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
    seoTitle: {
      en: 'Free AI Long-to-Short Viral Clip Extractor ($0 vs $29/mo Video Clippers) | SadhanBox',
      mr: 'मोफत AI लाँग-टू-शॉर्ट व्हायरल क्लिप एक्सट्रॅक्टर (9:16 MP4) | SadhanBox',
      hi: 'फ्री AI लॉन्ग-टू-शॉर्ट वायरल क्लिप एक्सट्रैक्टर (9:16 MP4) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Long-to-Short Viral Clip Extractor — Vertical 9:16 TikTok, Reels & Shorts with Animated Captions',
      mr: 'मोफत AI व्हायरल क्लिप एक्सट्रॅक्टर — लांब व्हिडिओतून अ‍ॅनिमेटेड कॅप्शनसह 9:16 शॉर्ट्स बनवा',
      hi: 'फ्री AI वायरल क्लिप एक्सट्रैक्टर — लॉन्ग वीडियो से एनिमेटेड कैप्शन वाले 9:16 शॉर्ट्स बनाएं',
    },
    seoDescription: {
      en: 'Turn long podcasts, interviews, YouTube videos, or timestamped transcripts into viral 9:16 TikTok, Instagram Reels, and YouTube Shorts with Gemini AI hook scoring and bold karaoke animated captions at $0 free.',
      mr: 'पॉडकास्ट, मुलाखती किंवा YouTube व्हिडिओमधून Gemini AI द्वारे व्हायरल 9:16 रील्स आणि शॉर्ट्स क्लिप्स अ‍ॅनिमेटेड कॅप्शनसह मोफत तयार करा.',
      hi: 'पॉडकास्ट, इंटरव्यू या YouTube वीडियो से Gemini AI द्वारा हाई-रिटेंशन 9:16 TikTok, Reels और YouTube Shorts क्लिप्स एनिमेटेड कैप्शन के साथ मुफ्त बनाएं।',
    },
  },
  {
    route: '/ai-headshot-generator',
    id: 'ai-headshot-generator',
    isFeatured: true,
    title: {
      en: 'AI Professional Headshot Generator',
      mr: 'AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn स्टुडिओ)',
      hi: 'AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn स्टूडियो)',
    },
    shortDesc: {
      en: 'Upload a casual selfie -> pick Corporate Suit, Tech Startup, or LinkedIn Studio -> generate 4 studio-lit executive headshots & download HD PNG/JPG at $0.',
      mr: 'साधा सेल्फी अपलोड करा — कॉर्पोरेट सूट, टेक स्टार्टअप किंवा LinkedIn स्टुडिओ स्टाईल निवडून ४ स्टुडिओ हेडशॉट्स मोफत डाउनलोड करा.',
      hi: 'अपनी सेल्फी अपलोड करें — कॉर्पोरेट सूट, टेक स्टार्टअप या LinkedIn स्टूडियो स्टाइल चुनकर 4 स्टूडियो हेडशॉट्स मुफ्त डाउनलोड करें।',
    },
    metaLabel: {
      en: 'Corporate Suit · Tech Startup · LinkedIn Studio',
      mr: 'कॉर्पोरेट सूट · टेक स्टार्टअप · LinkedIn स्टुडिओ',
      hi: 'कॉर्पोरेट सूट · टेक स्टार्टअप · LinkedIn स्टूडियो',
    },
    accentBg: 'bg-blue-50 border-blue-200',
    accentText: 'text-blue-700',
    seoTitle: {
      en: 'Free AI Professional Headshot Generator ($0 vs $39 Headshot Studios) | SadhanBox',
      mr: 'मोफत AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn व कॉर्पोरेट फोटो) | SadhanBox',
      hi: 'फ्री AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn और कॉर्पोरेट फोटो) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Professional Headshot Generator — Corporate Suit, Tech Startup & LinkedIn Studio Portraits',
      mr: 'मोफत AI प्रोफेशनल हेडशॉट जनरेटर — सेल्फीतून LinkedIn व कॉर्पोरेट स्टुडिओ पोर्ट्रेट बनवा',
      hi: 'फ्री AI प्रोफेशनल हेडशॉट जनरेटर — सेल्फी से LinkedIn और कॉर्पोरेट स्टूडियो पोर्ट्रेट बनाएं',
    },
    seoDescription: {
      en: 'Turn any selfie into executive corporate, tech founder, and LinkedIn studio headshots with fal.ai portrait rendering & instant browser studio lighting at $0 free. Download 1:1 or 4:5 HD PNG/JPG without watermarks.',
      mr: 'कोणत्याही सेल्फीमधून कॉर्पोरेट, स्टार्टअप फाउंडर आणि LinkedIn साठी स्टुडिओ दर्जाचे हेडशॉट्स मोफत बनवा आणि HD PNG/JPG डाउनलोड करा.',
      hi: 'किसी भी सेल्फी से कॉर्पोरेट सूट, स्टार्टअप फाउंडर और LinkedIn के लिए 4 स्टूडियो-क्वालिटी हेडशॉट्स मुफ्त बनाएं और HD PNG/JPG डाउनलोड करें।',
    },
  },
  {
    route: '/ai-virtual-tryon',
    id: 'ai-virtual-tryon',
    isFeatured: true,
    title: {
      en: 'AI Virtual Model / Cloth Try-On',
      mr: 'AI व्हर्च्युअल मॉडेल व कपडे ट्राय-ऑन स्टुडिओ',
      hi: 'AI वर्चुअल मॉडल व क्लॉथ ट्राय-ऑन स्टूडियो',
    },
    shortDesc: {
      en: 'Upload any garment photo + select a fashion model pose -> preview instant virtual outfit try-on via fal.ai API or browser studio lookbook export at $0.',
      mr: 'कपड्यांचा फोटो अपलोड करा आणि मॉडेल पोज निवडा — fal.ai किंवा ब्राउझर लूकबुक स्टुडिओद्वारे कपडे मॉडेलवर त्वरित तपासा.',
      hi: 'कपड़ों की फोटो अपलोड करें और मॉडल पोज़ चुनें — fal.ai या ब्राउज़र लुकबुक स्टूडियो में तुरंत वर्चुअल ट्राई-ऑन देखें।',
    },
    metaLabel: {
      en: 'Cloth Upload · 4 Model Poses · E-Commerce Lookbook PNG/JPG',
      mr: 'कपडे अपलोड · ४ मॉडेल पोज · लूकबुक PNG/JPG',
      hi: 'क्लॉथ अपलोड · 4 मॉडल पोज़ · लुकबुक PNG/JPG',
    },
    accentBg: 'bg-fuchsia-50 border-fuchsia-200',
    accentText: 'text-fuchsia-700',
    seoTitle: {
      en: 'Free AI Virtual Model & Cloth Try-On Generator ($0 vs $49 AI Fashion Shoots) | SadhanBox',
      mr: 'मोफत AI व्हर्च्युअल मॉडेल व कपडे ट्राय-ऑन (E-Commerce लूकबुक) | SadhanBox',
      hi: 'फ्री AI वर्चुअल मॉडल व क्लॉथ ट्राई-ऑन जनरेटर (E-Commerce लुकबुक) | SadhanBox',
    },
    h1Title: {
      en: 'Free AI Virtual Model & Cloth Try-On Generator — Upload Garment & Preview Fashion Lookbooks',
      mr: 'मोफत AI व्हर्च्युअल मॉडेल व कपडे ट्राय-ऑन स्टुडिओ — कपड्यांच्या फोटोवरून मॉडेल लूकबुक बनवा',
      hi: 'फ्री AI वर्चुअल मॉडल व क्लॉथ ट्राई-ऑन स्टूडियो — गारमेंट फोटो से फैशन लुकबुक बनाएं',
    },
    seoDescription: {
      en: 'Try outfits on AI fashion model poses or your own photo for free at $0. Upload shirts, blazers, dresses, or kurtas, preview studio fit via fal.ai Virtual Try-On & browser cutout, and export clean Shopify/Amazon lookbook PNGs.',
      mr: 'कोणत्याही शर्ट, ब्लेझर, ड्रेस किंवा कुर्त्याचा फोटो अपलोड करून ४ मॉडेल पोजवर किंवा स्वतःच्या फोटोवर व्हर्च्युअल ट्राय-ऑन मोफत पहा व PNG डाउनलोड करा.',
      hi: 'शर्ट, ब्लेज़र, ड्रेस या कुर्ते की फोटो अपलोड करके 4 स्टूडियो मॉडल पोज़ या अपनी फोटो पर वर्चुअल ट्राई-ऑन मुफ्त देखें और ई-कॉमर्स PNG डाउनलोड करें।',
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
