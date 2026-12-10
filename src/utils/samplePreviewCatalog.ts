import { ToolRoute } from './routes';
import { UiLang } from './siteI18n';

export type PreviewCategory = 'image-compare' | 'document-preview' | 'media-storyboard' | 'audio-waveform';

export type ImageCompareVariant =
  | 'portrait-cutout'
  | 'signature-crop'
  | 'kb-compress'
  | 'format-webp'
  | 'passport-grid'
  | 'watermark-stamp'
  | 'avatar-stylize'
  | 'headshot-studio'
  | 'cloth-tryon';

export type DocumentPreviewVariant =
  | 'biodata'
  | 'resume'
  | 'ats-tailor'
  | 'video-summary'
  | 'subtitle-srt'
  | 'visiting-card'
  | 'invitation-card'
  | 'rent-receipt'
  | 'gst-invoice'
  | 'gst-emi'
  | 'age-calc'
  | 'qr-card'
  | 'word-typing'
  | 'pdf-merge'
  | 'pdf-compress'
  | 'id-card-a4'
  | 'pdf-scanner';

export type MediaStoryboardVariant =
  | 'video-editor'
  | 'video-studio'
  | 'faceless-reel'
  | 'story-book'
  | 'slide-deck'
  | 'social-ad'
  | 'lip-sync'
  | 'animation-2d'
  | 'cinema-4k'
  | 'video-dub'
  | 'shorts-clip'
  | 'viral-extractor';

export type AudioWaveformVariant = 'podcast-duo' | 'music-score';

export interface StoryboardBeat {
  timecode: string;
  label: string;
  caption: string;
  accentHex: string;
}

export interface SamplePreviewSpec {
  route: ToolRoute;
  category: PreviewCategory;
  outputSummary: string;
  beforeMeta?: string;
  afterMeta?: string;
  beforeLabel?: string;
  afterLabel?: string;
  imageVariant?: ImageCompareVariant;
  documentVariant?: DocumentPreviewVariant;
  mediaVariant?: MediaStoryboardVariant;
  audioVariant?: AudioWaveformVariant;
  beats?: StoryboardBeat[];
  audioTitle?: string;
  audioMeta?: string;
  trySampleHint: string;
}

export interface SampleUiStrings {
  seeSampleTitle: string;
  exampleOutputBadge: string;
  showLabel: string;
  hideLabel: string;
  beforeLabel: string;
  afterLabel: string;
  tryWithSampleBtn: string;
  sampleLoadedToast: string;
  playSampleAudio: string;
  pauseSampleAudio: string;
  timelinePreviewLabel: string;
}

export function getSampleUiStrings(uiLang: UiLang): SampleUiStrings {
  if (uiLang === 'mr') {
    return {
      seeSampleTitle: 'नमुना आउटपुट पहा (Example Output)',
      exampleOutputBadge: 'प्रिव्ह्यू',
      showLabel: 'नमुना पहा',
      hideLabel: 'लपवा',
      beforeLabel: 'पूर्वी (Before)',
      afterLabel: 'नंतर (After)',
      tryWithSampleBtn: 'नमुना इनपुटसह तपासा (Try with Sample Input)',
      sampleLoadedToast: 'नमुना इनपुट लोड झाले — वर तपासा',
      playSampleAudio: 'नमुना ऑडिओ ऐका',
      pauseSampleAudio: 'थांबवा',
      timelinePreviewLabel: 'दृश्य व टाइमलाइन प्रिव्ह्यू',
    };
  }
  if (uiLang === 'hi') {
    return {
      seeSampleTitle: 'सैंपल आउटपुट देखें (Example Output)',
      exampleOutputBadge: 'प्रीव्यू',
      showLabel: 'सैंपल देखें',
      hideLabel: 'छिपाएं',
      beforeLabel: 'पहले (Before)',
      afterLabel: 'बाद में (After)',
      tryWithSampleBtn: 'सैंपल इनपुट से आज़माएं (Try with Sample Input)',
      sampleLoadedToast: 'सैंपल इनपुट लोड हो गया — ऊपर देखें',
      playSampleAudio: 'सैंपल ऑडियो सुनें',
      pauseSampleAudio: 'रोकें',
      timelinePreviewLabel: 'सीन स्टोरीबोर्ड व टाइमलाइन',
    };
  }
  return {
    seeSampleTitle: 'See Sample Result · Example Output',
    exampleOutputBadge: 'Preview',
    showLabel: 'See Sample Result',
    hideLabel: 'Hide Preview',
    beforeLabel: 'Before',
    afterLabel: 'After',
    tryWithSampleBtn: 'Try with Sample Input',
    sampleLoadedToast: 'Sample loaded — scroll up to test',
    playSampleAudio: 'Play Sample Audio',
    pauseSampleAudio: 'Pause Audio',
    timelinePreviewLabel: 'Interactive Storyboard & Timeline',
  };
}

function localized(
  uiLang: UiLang,
  map: { en: string; mr: string; hi: string }
): string {
  if (uiLang === 'mr') return map.mr;
  if (uiLang === 'hi') return map.hi;
  return map.en;
}

export function getSamplePreviewSpec(
  route: ToolRoute,
  uiLang: UiLang
): SamplePreviewSpec {
  switch (route) {
    // =========================================================================
    // 1. IMAGE / PHOTO TOOLS (9 Tools) — Side-by-Side Before vs After
    // =========================================================================
    case '/background-remover':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'portrait-cutout',
        beforeMeta: '1.4 MB · 1080×1350px · Cluttered Wall',
        afterMeta: '210 KB PNG · Transparent Cutout',
        outputSummary: localized(uiLang, {
          en: 'Instant subject cutout with transparent, white, or passport-blue backdrop.',
          mr: 'फोटोचे पार्श्वभूमी काढून स्वच्छ पारदर्शक किंवा पांढरे बॅकग्राउंड मिळवा.',
          hi: 'फोटो का बैकग्राउंड हटाकर तुरंत साफ़ पारदर्शी या सफेद PNG पाएं।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample portrait photo directly into the remover',
          mr: 'थेट नमुना पोर्ट्रेट फोटो लोड करून पहा',
          hi: 'सीधे सैंपल पोर्ट्रेट फोटो लोड करके देखें',
        }),
      };

    case '/signature-resize':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'signature-crop',
        beforeMeta: 'Original: 1.2 MB · 1840×720px',
        afterMeta: 'Output: 18 KB Crisp · 300×120px',
        outputSummary: localized(uiLang, {
          en: 'Auto-whitened exam portal signature sized under 20 KB or 50 KB.',
          mr: 'सरकारी परीक्षांसाठी २० KB व ५० KB मर्यादेत स्वच्छ स्वाक्षरी.',
          hi: 'सरकारी फॉर्म के लिए २० KB और ५० KB में साफ़ सिग्नेचर।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a realistic ink signature scan to test KB presets',
          mr: 'स्वाक्षरीच्या नमुना स्कॅनवर KB प्रीसेट तपासा',
          hi: 'सिग्नेचर के सैंपल स्कैन पर KB प्रीसेट आज़माएं',
        }),
      };

    case '/image-compressor':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'kb-compress',
        beforeMeta: 'Original: 2.4 MB · 4000×3000px',
        afterMeta: 'Output: 44 KB Crisp · Exact Target',
        outputSummary: localized(uiLang, {
          en: '98% file weight reduction while keeping text & edges razor sharp.',
          mr: 'फोटोची स्पष्टता टिकवून ९८% पर्यंत फाइल साईज कमी होते.',
          hi: 'फोटो की क्वालिटी बनाए रखते हुए ९८% तक साइज कम होता है।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a high-detail 1280×960 photo ready to compress',
          mr: 'कॉम्प्रेस करण्यासाठी नमुना फोटो लोड करा',
          hi: 'कंप्रेस करने के लिए सैंपल फोटो लोड करें',
        }),
      };

    case '/image-converter':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'format-webp',
        beforeMeta: 'Original: 1.8 MB · RAW / PNG',
        afterMeta: 'Output: 145 KB WEBP · Lossless',
        outputSummary: localized(uiLang, {
          en: 'Zero-upload format conversion across PNG, JPG, and fast WEBP.',
          mr: 'PNG, JPG आणि वेब-रेडी WEBP मध्ये त्वरित रूपांतरण.',
          hi: 'PNG, JPG और तेज़ WEBP फॉर्मेट में तुरंत कन्वर्ज़न।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample photo into the converter queue',
          mr: 'कन्व्हर्टरमध्ये नमुना फोटो लोड करा',
          hi: 'कन्वर्टर में सैंपल फोटो लोड करें',
        }),
      };

    case '/passport-photo-maker':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'passport-grid',
        beforeMeta: 'Original: 1 Selfie · Raw Framing',
        afterMeta: 'Output: 8 Photos · 4×6 Print Sheet',
        outputSummary: localized(uiLang, {
          en: 'Auto-cropped 35×45mm studio portraits arranged on print sheets.',
          mr: '३५×४५ mm पासपोर्ट साईजचे ८ ते ३० फोटो प्रिंट शीटवर तयार.',
          hi: '३५×४५ mm पासपोर्ट साइज की ८ से ३० फोटो प्रिंट शीट पर तैयार।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a studio portrait into the 4×6 passport sheet maker',
          mr: 'पासपोर्ट फोटो मेकरमध्ये नमुना फोटो लोड करा',
          hi: 'पासपोर्ट फोटो मेकर में सैंपल फोटो लोड करें',
        }),
      };

    case '/watermark-adder':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'watermark-stamp',
        beforeMeta: 'Original: 1.1 MB · Unmarked',
        afterMeta: 'Output: 680 KB · Brand Protected',
        outputSummary: localized(uiLang, {
          en: 'Diagonal tiled or corner logo stamps applied to photos & PDFs.',
          mr: 'फोटो व PDF वर ब्रँड लोगो किंवा कॉपीराइट वॉटरमार्क लावा.',
          hi: 'फोटो और PDF पर कस्टम ब्रांड लोगो या वॉटरमार्क लगाएं।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample photo & default brand watermark text',
          mr: 'नमुना फोटो व वॉटरमार्क मजकूर लोड करा',
          hi: 'सैंपल फोटो और वॉटरमार्क टेक्स्ट लोड करें',
        }),
      };

    // =========================================================================
    // 2. DOCUMENT / TEXT TOOLS (17 Tools) — Crisp Mini Formatted Card
    // =========================================================================
    case '/biodata-maker':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'biodata',
        outputSummary: localized(uiLang, {
          en: 'Traditional & modern print-ready A4 biodata PDF with custom emblem.',
          mr: 'पारंपरिक गणेश वंदना व बॉर्डरसह प्रिंट-रेडी A4 लग्न बायोडाटा PDF.',
          hi: 'पारंपरिक बॉर्डर और शुभ चिह्न के साथ प्रिंट-रेडी A4 शादी बायोडाटा PDF।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Populates every biodata section with realistic sample data',
          mr: 'संपूर्ण बायोडाटा फॉर्ममध्ये नमुना माहिती भरा',
          hi: 'पूरे बायोडाटा फॉर्म में सैंपल जानकारी भरें',
        }),
      };

    case '/resume-maker':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'resume',
        outputSummary: localized(uiLang, {
          en: 'Clean recruiter-ready A4 job CV with experience, skills & instant PDF.',
          mr: 'नोकरीसाठी स्वच्छ कॉर्पोरेट A4 रेझ्युमे आणि झटपट PDF डाउनलोड.',
          hi: 'नौकरी के लिए प्रोफेशनल कॉर्पोरेट A4 रिज्यूमे और तुरंत PDF डाउनलोड।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Fills sample developer work history, skills & education',
          mr: 'नमुना अनुभव, शिक्षण व कौशल्ये फॉर्ममध्ये भरा',
          hi: 'सैंपल अनुभव, शिक्षा और स्किल्स फॉर्म में भरें',
        }),
      };

    case '/visiting-card-maker':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'visiting-card',
        outputSummary: localized(uiLang, {
          en: 'Interactive PDF with tap-to-call/WhatsApp links, vCard QR & print PNG.',
          mr: 'क्लिकेबल WhatsApp/कॉल लिंक, vCard QR सह डिजिटल व्हिजिटिंग कार्ड.',
          hi: 'क्लिकेबल कॉल/WhatsApp लिंक और vCard QR वाला विजिटिंग कार्ड।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample studio business profile & UPI/vCard details',
          mr: 'नमुना व्यवसाय तपशील व कार्ड डिझाइन लोड करा',
          hi: 'सैंपल बिज़नेस प्रोफाइल और कार्ड डिज़ाइन लोड करें',
        }),
      };

    case '/invitation-card-maker':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'invitation-card',
        outputSummary: localized(uiLang, {
          en: 'WhatsApp-ready vertical HD invite poster & A4 print PDF.',
          mr: 'व्हॉट्सअॅप शेअरिंगसाठी शाही लग्न व सण आमंत्रण पत्रिका तयार.',
          hi: 'WhatsApp शेयरिंग के लिए सुंदर शादी और त्योहार निमंत्रण पत्रिका।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a Marathi wedding sample invite ready to customize',
          mr: 'नमुना लग्न आमंत्रण पत्रिका लोड करा',
          hi: 'सैंपल शादी निमंत्रण कार्ड लोड करें',
        }),
      };

    case '/rent-receipt-generator':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'rent-receipt',
        outputSummary: localized(uiLang, {
          en: 'HRA-compliant monthly or quarterly rent slips with revenue stamp & PAN.',
          mr: 'HRA कर बचतीसाठी पॅन व रेव्हेन्यू स्टॅम्पसह भाडे पावती PDF.',
          hi: 'HRA टैक्स छूट के लिए PAN और रेवेन्यू स्टाम्प सहित रेंट रसीद PDF।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample tenant, landlord PAN & ₹18,000 monthly slip',
          mr: 'नमुना भाडे पावती माहिती फॉर्ममध्ये भरा',
          hi: 'सैंपल रेंट रसीद जानकारी फॉर्म में भरें',
        }),
      };

    case '/gst-invoice-maker':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'gst-invoice',
        outputSummary: localized(uiLang, {
          en: 'Auto-calculated CGST/SGST tax table with HSN codes & signature block.',
          mr: 'ऑटो-कॅल्क्युलेटेड CGST/SGST कर तक्ता आणि A4 बिल PDF.',
          hi: 'ऑटो CGST/SGST गणना, HSN कोड और हस्ताक्षर के साथ A4 बिल PDF।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads sample business line items with 18% GST calculation',
          mr: '१८% GST गणनेसह नमुना बिल लोड करा',
          hi: '१८% GST कैलकुलेशन के साथ सैंपल बिल लोड करें',
        }),
      };

    case '/gst-emi-calculator':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'gst-emi',
        outputSummary: localized(uiLang, {
          en: 'Monthly EMI breakdown, interest ratio & inclusive/exclusive GST split.',
          mr: 'मासिक EMI हप्ता, व्याज प्रमाण आणि GST कर विभागणी तक्ता.',
          hi: 'मासिक EMI, ब्याज अनुपात और GST कर विभाजन का पूरा विवरण।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a ₹10 Lakh Home Loan preset with instant amortization',
          mr: '१० लाख रुपये होम लोन नमुना कॅल्क्युलेशन लोड करा',
          hi: '१० लाख होम लोन सैंपल कैलकुलेशन लोड करें',
        }),
      };

    case '/age-calculator':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'age-calc',
        outputSummary: localized(uiLang, {
          en: 'Exact years, months, days, total weeks & next birthday countdown.',
          mr: 'अचूक वर्षे, महिने, दिवस आणि पुढील वाढदिवसाचे काउंटडाउन.',
          hi: 'सटीक वर्ष, महीने, दिन और अगले जन्मदिन की काउंटडाउन गणना।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample birth date to inspect exact chronological stats',
          mr: 'नमुना जन्मतारीख लोड करून अचूक वय तपासा',
          hi: 'सैंपल जन्मतिथि लोड करके सटीक उम्र देखें',
        }),
      };

    case '/qr-generator':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'qr-card',
        outputSummary: localized(uiLang, {
          en: 'Crisp high-contrast 1024px PNG QR code for URL, UPI payments, or WiFi.',
          mr: 'URL, UPI पेमेंट किंवा WiFi साठी १०२४ px स्वच्छ QR कोड PNG.',
          hi: 'URL, UPI पेमेंट या WiFi के लिए १०२४ px साफ़ QR कोड PNG।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a scannable UPI Payment QR preset ready to customize',
          mr: 'नमुना UPI पेमेंट QR कोड लोड करा',
          hi: 'सैंपल UPI पेमेंट QR कोड लोड करें',
        }),
      };

    case '/word-counter-typing':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'word-typing',
        outputSummary: localized(uiLang, {
          en: 'Live word/reading-time stats with phonetic Marathi & Hindi typing.',
          mr: 'रिअल-टाइम शब्द गणना आणि इंग्रजीतून मराठी/हिंदी फोनेटिक टायपिंग.',
          hi: 'लाइव शब्द गणना और अंग्रेजी से हिंदी/मराठी फोनेटिक टाइपिंग।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a formatted sample paragraph with phonetic toggle ready',
          mr: 'नमुना परिच्छेद आणि फोनेटिक टायपिंग लोड करा',
          hi: 'सैंपल पैराग्राफ और फोनेटिक टाइपिंग लोड करें',
        }),
      };

    case '/pdf-tools':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'pdf-merge',
        outputSummary: localized(uiLang, {
          en: 'Combined multi-page PDF or split page range exported in milliseconds.',
          mr: 'अनेक PDF एकत्र जोडा किंवा निवडक पाने सेकंदात वेगळी करा.',
          hi: 'कई PDF फाइलों को एक साथ जोड़ें या चुनिंदा पेज तुरंत अलग करें।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Generates two real sample PDFs inside the merge queue',
          mr: 'दोन नमुना PDF फाइल्स मर्ज रांगेत तयार करा',
          hi: 'मर्ज कतार में दो सैंपल PDF फाइलें तैयार करें',
        }),
      };

    case '/pdf-compressor':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'pdf-compress',
        outputSummary: localized(uiLang, {
          en: 'Exact portal-ready PDF shrink under 100 KB, 200 KB, or 500 KB limits.',
          mr: '१०० KB, २०० KB व ५०० KB सरकारी पोर्टल मर्यादेनुसार PDF कम्प्रेशन.',
          hi: '१०० KB, २०० KB या ५०० KB पोर्टल सीमा के अनुसार PDF कंप्रेशन।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Generates a sample multi-page PDF ready to compress',
          mr: 'कॉम्प्रेस करण्यासाठी नमुना PDF तयार करा',
          hi: 'कंप्रेस करने के लिए सैंपल PDF तैयार करें',
        }),
      };

    case '/id-card-print':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'id-card-a4',
        outputSummary: localized(uiLang, {
          en: 'Standard 85.6×54mm front + back ID layout centered for crisp A4 print.',
          mr: 'प्रिंटर-रेडी A4 शीटवर समोर व मागील ID कार्डचे अचूक लेआउट.',
          hi: 'प्रिंटर-रेडी A4 शीट पर फ्रंट और बैक ID कार्ड का सटीक लेआउट।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads synthetic front & back sample ID cards for A4 sheet setup',
          mr: 'नमुना पुढील व मागील ID कार्ड चित्रे लोड करा',
          hi: 'सैंपल फ्रंट और बैक ID कार्ड इमेज लोड करें',
        }),
      };

    case '/pdf-to-jpg-scanner':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'pdf-scanner',
        outputSummary: localized(uiLang, {
          en: 'Turns dim phone document snaps into bright, printer-sharp A4 pages.',
          mr: 'फोटो काढलेल्या कागदपत्रांची सावली काढून स्वच्छ पांढरे स्कॅन बनवा.',
          hi: 'खींची गई धुंधली फोटो को चमकदार प्रिंट-रेडी A4 स्कैन में बदलें।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a shadowed document snapshot to test Scan Cleaner',
          mr: 'नमुना दस्तऐवज फोटो लोड करून स्कॅन क्लीनर तपासा',
          hi: 'सैंपल डॉक्यूमेंट फोटो लोड करके स्कैन क्लीनर आज़माएं',
        }),
      };
  }
}
