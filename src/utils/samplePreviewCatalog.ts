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

    case '/ai-avatar-generator':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'avatar-stylize',
        beforeMeta: 'Original: Selfie · 720×720px',
        afterMeta: 'Output: 3D Studio · 1024px PNG/SVG',
        outputSummary: localized(uiLang, {
          en: '4 custom-framed avatar variations with HD PNG & crisp SVG export.',
          mr: '४ आकर्षक अवतार व्हेरिएंट्स HD PNG आणि SVG स्वरूपात तयार.',
          hi: '४ स्टाइलिश अवतार वेरिएंट्स HD PNG और SVG एक्सपोर्ट के साथ।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Applies a curated avatar starter prompt & studio palette',
          mr: 'तयार अवतार प्रॉम्प्ट आणि स्टुडिओ स्टाईल लोड करा',
          hi: 'रेडीमेड अवतार प्रॉम्प्ट और स्टूडियो स्टाइल लोड करें',
        }),
      };

    case '/ai-headshot-generator':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'headshot-studio',
        beforeMeta: 'Original: Indoor Selfie · Casual',
        afterMeta: 'Output: Studio Blazer · 4 Shots',
        outputSummary: localized(uiLang, {
          en: 'Corporate suit, tech startup, and LinkedIn studio portrait framing.',
          mr: 'कॉर्पोरेट सूट आणि लिंक्डइन स्टुडिओ लूकमध्ये प्रोफेशनल हेडशॉट.',
          hi: 'कॉर्पोरेट सूट और लिंक्डइन स्टूडियो लुक में प्रोफेशनल हेडशॉट।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads our indoor selfie demo into the headshot studio',
          mr: 'हेडशॉट स्टुडिओमध्ये नमुना सेल्फी लोड करा',
          hi: 'हेडशॉट स्टूडियो में सैंपल सेल्फी लोड करें',
        }),
      };

    case '/ai-virtual-tryon':
      return {
        route,
        category: 'image-compare',
        imageVariant: 'cloth-tryon',
        beforeMeta: 'Original: Flat Kurta / Tee Photo',
        afterMeta: 'Output: Studio Model Fit · 3:4',
        outputSummary: localized(uiLang, {
          en: 'Clean e-commerce lookbook preview combining garment + model pose.',
          mr: 'कपड्यांच्या फोटोला मॉडेल पोझवर बसवून ई-कॉमर्स प्रिव्ह्यू मिळवा.',
          hi: 'कपड़ों की फोटो को मॉडल पोज़ पर फिट करके स्टूडियो लुकबुक देखें।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample apparel piece with pose selector ready',
          mr: 'नमुना कपड्यांचा फोटो आणि मॉडेल पोझ लोड करा',
          hi: 'सैंपल गारमेंट और मॉडल पोज़ लोड करें',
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

    case '/ai-ats-resume-tailor':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'ats-tailor',
        outputSummary: localized(uiLang, {
          en: 'Keyword-matched bullet rewrites, ATS score breakdown & US/Letter PDF.',
          mr: 'जॉब डिस्क्रिप्शननुसार ATS बुलेट्स व कव्हर लेटर PDF तयार.',
          hi: 'जॉब के अनुसार ATS रिज्यूमे बुलेट्स और कवर लेटर PDF तैयार।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a global Product Manager sample resume & job description',
          mr: 'नमुना रेझ्युमे आणि जॉब डिस्क्रिप्शन लोड करा',
          hi: 'सैंपल रिज्यूमे और जॉब डिस्क्रिप्शन लोड करें',
        }),
      };

    case '/ai-video-summarizer':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'video-summary',
        outputSummary: localized(uiLang, {
          en: 'Structured study notes, key takeaways & hooks in Marathi, Hindi & English.',
          mr: 'मराठी, हिंदी आणि इंग्रजीमध्ये व्हिडिओचे मुद्देसूद नोट्स व सार.',
          hi: 'मराठी, हिंदी और अंग्रेजी में वीडियो के मुख्य बिंदु और नोट्स।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a curated video link & full transcript ready to summarize',
          mr: 'नमुना व्हिडिओ लिंक व ट्रान्सक्रिप्ट लोड करा',
          hi: 'सैंपल वीडियो लिंक और ट्रांसक्रिप्ट लोड करें',
        }),
      };

    case '/ai-subtitle-generator':
      return {
        route,
        category: 'document-preview',
        documentVariant: 'subtitle-srt',
        outputSummary: localized(uiLang, {
          en: 'Timecoded .SRT / .VTT subtitles plus burned-in video caption export.',
          mr: 'अचूक वेळेसह .SRT सबटायटल्स आणि व्हिडिओवर बर्न केलेले कॅप्शन्स.',
          hi: 'सटीक टाइमकोड वाली .SRT फाइल और वीडियो पर बर्न कैप्शन एक्सपोर्ट।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a timed sample video clip & Marathi/English captions',
          mr: 'नमुना व्हिडिओ आणि तयार सबटायटल ट्रॅक लोड करा',
          hi: 'सैंपल वीडियो और तैयार सबटाइटल ट्रैक लोड करें',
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

    // =========================================================================
    // 3. VIDEO & AUDIO TOOLS (14 Tools) — Interactive Storyboard / Waveform
    // =========================================================================
    case '/ai-video-editor':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'video-editor',
        outputSummary: localized(uiLang, {
          en: 'Multi-track timeline cut with kinetic captions, filter grade & 1080p export.',
          mr: 'कट, मजकूर, फिल्टर आणि ऑडिओ ट्रॅकसह 1080p MP4 एक्सपोर्ट.',
          hi: 'कट, टेक्स्ट ओवरले, फिल्टर और ऑडियो ट्रैक के साथ 1080p MP4 एक्सपोर्ट।',
        }),
        beats: [
          { timecode: '00:00', label: 'Intro Cut', caption: 'Hook Title + Fade In', accentHex: '#6366F1' },
          { timecode: '00:04', label: 'A-Roll Trim', caption: '1.2x Pace · Bright LUT', accentHex: '#0EA5E9' },
          { timecode: '00:08', label: 'Outro CTA', caption: 'Caption Pop + Lo-Fi Beat', accentHex: '#10B981' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a 10s HD demo video & music track right onto the timeline',
          mr: 'टाइमलाइनवर १० सेकंदाचा डेमो व्हिडिओ व संगीत लोड करा',
          hi: 'टाइमलाइन पर १० सेकंड का डेमो वीडियो और म्यूजिक लोड करें',
        }),
      };

    case '/ai-video-studio':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'video-studio',
        outputSummary: localized(uiLang, {
          en: '9:16 vertical short generated from prompt, photo motion, or promo script.',
          mr: 'प्रॉम्प्ट किंवा फोटोपासून 9:16 व्हर्टिकल रील व्हिडिओ तयार.',
          hi: 'प्रॉम्प्ट या फोटो से 9:16 वर्टिकल रील वीडियो तैयार।',
        }),
        beats: [
          { timecode: '00:00', label: 'Hook Scene', caption: 'Opening Visual Frame', accentHex: '#7C3AED' },
          { timecode: '00:03', label: 'Motion Beat', caption: 'Dynamic Zoom & Pan', accentHex: '#EC4899' },
          { timecode: '00:06', label: 'End Card', caption: 'Clear Call to Action', accentHex: '#F59E0B' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a curated Reels starter prompt in the studio',
          mr: 'स्टुडिओमध्ये तयार रील प्रॉम्प्ट लोड करा',
          hi: 'स्टूडियो में रेडीमेड रील प्रॉम्प्ट लोड करें',
        }),
      };

    case '/ai-faceless-video-maker':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'faceless-reel',
        outputSummary: localized(uiLang, {
          en: 'Scene-by-scene narration, animated highlight captions & vertical MP4.',
          mr: 'पार्श्वभूमी आवाज, हायलाइट कॅप्शन्स व अ‍ॅनिमेटेड सीन रील.',
          hi: 'AI वॉइसओवर, हाइलाइट कैप्शन और सीन स्टोरीबोर्ड रील।',
        }),
        beats: [
          { timecode: '00:00', label: 'Hook (5s)', caption: '5 Morning Habits for Focus', accentHex: '#4F46E5' },
          { timecode: '00:06', label: 'Tip #1', caption: 'Zero Screens · 20 Mins', accentHex: '#2563EB' },
          { timecode: '00:14', label: 'Summary', caption: 'Save & Share Today', accentHex: '#059669' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Fills a viral morning-habits topic idea ready to build',
          mr: 'तयार व्हिडिओ विषय व भाषा सेटिंग्ज लोड करा',
          hi: 'रेडीमेड वीडियो टॉपिक और भाषा सेटिंग्स लोड करें',
        }),
      };

    case '/ai-story-to-video':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'story-book',
        outputSummary: localized(uiLang, {
          en: 'Illustrated multi-chapter story video with voiceover, subtitles & .SRT.',
          mr: 'चित्रमय कथा प्रकरणे, आवाज आणि सबटायटल्ससह पूर्ण स्टोरी व्हिडिओ.',
          hi: 'इलेस्ट्रेटेड कहानी के अध्याय, नरेशन और सबटाइटल वीडियो।',
        }),
        beats: [
          { timecode: '00:00', label: 'Ch. 1 Setup', caption: 'Quiet Village Morning', accentHex: '#D97706' },
          { timecode: '00:06', label: 'Ch. 2 Twist', caption: 'Golden Coin Discovery', accentHex: '#EA580C' },
          { timecode: '00:13', label: 'Moral', caption: 'Kindness Always Returns', accentHex: '#16A34A' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a classic starter moral story prompt into the director',
          mr: 'तयार बोधकथा प्रॉम्प्ट स्टुडिओमध्ये लोड करा',
          hi: 'रेडीमेड नैतिक कहानी प्रॉम्प्ट स्टूडियो में लोड करें',
        }),
      };

    case '/ai-presentation-to-video':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'slide-deck',
        outputSummary: localized(uiLang, {
          en: 'Converts PDF slide decks into narrated HD explainer videos with transitions.',
          mr: 'PDF स्लाईड्सचे आवाज व ट्रान्झिशन्ससह एचडी व्हिडिओ सादरीकरण.',
          hi: 'PDF स्लाइड्स को वॉइसओवर और ट्रांज़िशन वाले HD वीडियो में बदलें।',
        }),
        beats: [
          { timecode: '00:00', label: 'Slide 1', caption: 'Title Deck · Welcome', accentHex: '#1D4ED8' },
          { timecode: '00:05', label: 'Slide 2', caption: '42% Workflow Speedup', accentHex: '#4338CA' },
          { timecode: '00:11', label: 'Slide 3', caption: 'Next Steps & Q&A', accentHex: '#0F766E' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Generates a real 2-page PDF deck & loads slides on the canvas',
          mr: '२ पानांचा नमुना PDF डेक तयार करून स्लाईड्स लोड करा',
          hi: '२ पेज की सैंपल PDF डेक बनाकर स्लाइड्स लोड करें',
        }),
      };

    case '/ai-social-media-ad-maker':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'social-ad',
        outputSummary: localized(uiLang, {
          en: 'Promo offer poster PNG + animated product reel with voice CTA.',
          mr: 'आकर्षक ऑफर पोस्टर PNG आणि जाहिरात रील व्हिडिओ तयार.',
          hi: 'आकर्षक ऑफर पोस्टर PNG और प्रोमो रील वीडियो तैयार।',
        }),
        beats: [
          { timecode: '00:00', label: 'Offer Hook', caption: 'Flat 30% OFF · Today', accentHex: '#E11D48' },
          { timecode: '00:04', label: 'Showcase', caption: 'Clean Studio Zoom', accentHex: '#9333EA' },
          { timecode: '00:08', label: 'Order CTA', caption: 'Shop Link in Bio', accentHex: '#16A34A' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a festive boutique product campaign preset',
          mr: 'नमुना प्रॉडक्ट ऑफर मोहीम सेटअप लोड करा',
          hi: 'सैंपल प्रोडक्ट ऑफर कैंपेन लोड करें',
        }),
      };

    case '/ai-lip-sync':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'lip-sync',
        outputSummary: localized(uiLang, {
          en: 'Natural mouth sync animated on portrait photo matching spoken audio.',
          mr: 'बोललेल्या ऑडिओनुसार पोर्ट्रेट फोटोचे नैसर्गिक लिप-सिंक अ‍ॅनिमेशन.',
          hi: 'बोले गए ऑडियो के अनुसार पोर्ट्रेट फोटो का सटीक लिप-सिंक।',
        }),
        beats: [
          { timecode: '00:00', label: 'Frame Align', caption: 'Face Mesh Anchored', accentHex: '#7C3AED' },
          { timecode: '00:03', label: 'Phoneme Sync', caption: 'Jaw & Lip Timing Lock', accentHex: '#0284C7' },
          { timecode: '00:07', label: 'Export MP4', caption: 'Smooth 24fps Talking Clip', accentHex: '#10B981' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Applies a starter talking script & studio portrait preset',
          mr: 'नमुना संवाद आणि पोर्ट्रेट प्रीसेट लोड करा',
          hi: 'सैंपल स्क्रिप्ट और पोर्ट्रेट प्रीसेट लोड करें',
        }),
      };

    case '/ai-animation-maker':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'animation-2d',
        outputSummary: localized(uiLang, {
          en: 'Anime, watercolor & Pixar-style animated motion loop from prompt or art.',
          mr: 'अ‍ॅनिमे, वॉटरकलर आणि 3D स्टाईल अ‍ॅनिमेटेड मोशन क्लिप.',
          hi: 'एनिमे, वॉटरकलर और 3D स्टाइल एनिमेटेड मोशन क्लिप।',
        }),
        beats: [
          { timecode: '00:00', label: 'Keyframe A', caption: 'Stylized Lighting Pass', accentHex: '#F97316' },
          { timecode: '00:03', label: 'Parallax', caption: 'Floating Depth Layers', accentHex: '#6366F1' },
          { timecode: '00:06', label: 'Loop End', caption: 'Seamless Motion Loop', accentHex: '#14B8A6' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads an animated starter scene & title overlay preset',
          mr: 'नमुना अ‍ॅनिमेशन सीन व टायटल प्रीसेट लोड करा',
          hi: 'सैंपल एनिमेशन सीन और टाइटल प्रीसेट लोड करें',
        }),
      };

    case '/ai-cinematic-video-maker':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'cinema-4k',
        outputSummary: localized(uiLang, {
          en: 'Widescreen film shot with camera dolly movement, LUT grade & film slate.',
          mr: 'कॅमेरा डॉली मूव्हमेंट व सिनेमॅटिक कलर ग्रेडसह वाइडस्क्रीन शॉट.',
          hi: 'कैमरा डॉली मूवमेंट और सिनेमैटिक कलर ग्रेडिंग के साथ फिल्म शॉट।',
        }),
        beats: [
          { timecode: '00:00', label: 'Wide Push', caption: 'Teal & Amber Film LUT', accentHex: '#F59E0B' },
          { timecode: '00:03', label: 'Rack Focus', caption: '2.39:1 Letterbox Bars', accentHex: '#6366F1' },
          { timecode: '00:07', label: 'Title Slate', caption: 'Director Credits Render', accentHex: '#38BDF8' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a cinematic film prompt, camera move & LUT grade',
          mr: 'सिनेमॅटिक कॅमेरा शॉट व प्रॉम्प्ट प्रीसेट लोड करा',
          hi: 'सिनेमैटिक कैमरा शॉट और प्रॉम्प्ट प्रीसेट लोड करें',
        }),
      };

    case '/ai-video-dubber':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'video-dub',
        outputSummary: localized(uiLang, {
          en: 'Translates speech across Marathi, Hindi, Spanish & English with synced voice.',
          mr: 'मूळ व्हिडिओचे मराठी, हिंदी किंवा इतर भाषेत नैसर्गिक डबिंग.',
          hi: 'मूल वीडियो की आवाज़ को मराठी, हिंदी या अंग्रेजी में डब करें।',
        }),
        beats: [
          { timecode: '00:00', label: 'Source Speech', caption: 'Detected Original Voice', accentHex: '#64748B' },
          { timecode: '00:04', label: 'Translate', caption: 'Contextual Target Script', accentHex: '#4F46E5' },
          { timecode: '00:08', label: 'Voice Sync', caption: 'Dubbed Audio Mixed', accentHex: '#10B981' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample clip & multilingual dubbing script ready',
          mr: 'नमुना व्हिडिओ आणि डबिंग स्क्रिप्ट लोड करा',
          hi: 'सैंपल वीडियो और डबिंग स्क्रिप्ट लोड करें',
        }),
      };

    case '/ai-shorts-clipper':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'shorts-clip',
        outputSummary: localized(uiLang, {
          en: 'Pinpoints viral hooks from long videos and renders cropped 9:16 Shorts.',
          mr: 'मोठ्या व्हिडिओतून व्हायरल भाग शोधून 9:16 शॉर्ट्स तयार करा.',
          hi: 'लंबे वीडियो से वायरल हुक निकालकर 9:16 शॉर्ट्स तैयार करें।',
        }),
        beats: [
          { timecode: '00:12–00:34', label: 'Hook #1 (96%)', caption: 'Opening Curiosity Line', accentHex: '#EC4899' },
          { timecode: '01:05–01:28', label: 'Hook #2 (91%)', caption: 'Actionable Rule Breakdown', accentHex: '#6366F1' },
          { timecode: '02:18–02:40', label: 'Hook #3 (88%)', caption: 'High-Retention Payoff', accentHex: '#10B981' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a 10s sample video clip & preset viral cut markers',
          mr: 'नमुना व्हिडिओ क्लिप व तयार शॉर्ट्स मार्कर्स लोड करा',
          hi: 'सैंपल वीडियो क्लिप और शॉर्ट्स मार्कर लोड करें',
        }),
      };

    case '/ai-viral-clip-extractor':
      return {
        route,
        category: 'media-storyboard',
        mediaVariant: 'viral-extractor',
        outputSummary: localized(uiLang, {
          en: 'Extracts scored 9:16 clips with bold animated captions ready for Reels.',
          mr: 'व्हायरल स्कोअर व मोठ्या ॲनिमेटेड कॅप्शन्ससह 9:16 क्लिप्स तयार.',
          hi: 'वायरल स्कोर और बोल्ड एनिमेटेड कैप्शन के साथ 9:16 क्लिप्स।',
        }),
        beats: [
          { timecode: '00:00–00:18', label: 'Viral Hook A', caption: 'BOLD WORD CAPTION', accentHex: '#F59E0B' },
          { timecode: '00:24–00:46', label: 'Peak Insight B', caption: '9:16 Smart Face Crop', accentHex: '#6366F1' },
          { timecode: '01:10–01:32', label: 'Takeaway C', caption: 'Export Clean Vertical MP4', accentHex: '#10B981' },
        ],
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample long-form clip & pre-timed viral highlight beats',
          mr: 'नमुना व्हिडिओ व व्हायरल क्लिप टाइमस्टॅम्प्स लोड करा',
          hi: 'सैंपल वीडियो और वायरल क्लिप टाइमस्टैम्प लोड करें',
        }),
      };

    case '/ai-podcast-studio':
      return {
        route,
        category: 'audio-waveform',
        audioVariant: 'podcast-duo',
        audioTitle: localized(uiLang, {
          en: 'Two-Host Studio Conversation · WAV / MP3',
          mr: 'दोन होस्ट पॉडकास्ट संवाद · स्टुडिओ आवाज',
          hi: 'दो-होस्ट पॉडकास्ट चर्चा · स्टूडियो ऑडियो',
        }),
        audioMeta: '2 Speakers · Noise-Clean · Stereo',
        outputSummary: localized(uiLang, {
          en: 'Natural turn-based dialogue between Host A & Guest B with downloadable audio.',
          mr: 'होस्ट आणि पाहुण्यांमधील नैसर्गिक संवाद व डाउनलोड करण्यायोग्य ऑडिओ.',
          hi: 'होस्ट और गेस्ट के बीच स्वाभाविक संवाद और डाउनलोड करने योग्य ऑडियो।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a sample multi-speaker startup founder script',
          mr: 'नमुना दोन-पात्री पॉडकास्ट स्क्रिप्ट लोड करा',
          hi: 'सैंपल दो-होस्ट पॉडकास्ट स्क्रिप्ट लोड करें',
        }),
      };

    case '/ai-music-studio':
      return {
        route,
        category: 'audio-waveform',
        audioVariant: 'music-score',
        audioTitle: localized(uiLang, {
          en: 'Lo-Fi Study Groove · 96 BPM Synth Preview',
          mr: 'लो-फाय बॅकग्राउंड म्युझिक · ९६ BPM',
          hi: 'लो-फाई बैकग्राउंड म्यूजिक · ९६ BPM',
        }),
        audioMeta: 'Royalty-Free · WAV + MP4 Visualizer',
        outputSummary: localized(uiLang, {
          en: 'Custom chord progression, percussion groove & loopable WAV/MP4 export.',
          mr: 'तुमच्या मूडनुसार कॉर्ड्स, बीट आणि WAV किंवा MP4 व्हिज्युअलायझर.',
          hi: 'मूड के अनुसार कॉर्ड्स, बीट और लूप करने योग्य WAV/MP4 एक्सपोर्ट।',
        }),
        trySampleHint: localized(uiLang, {
          en: 'Loads a curated Lo-Fi Sunset preset ready to audition',
          mr: 'नमुना लो-फाय म्युझिक प्रीसेट लोड करा',
          hi: 'सैंपल लो-फाई म्यूजिक प्रीसेट लोड करें',
        }),
      };
  }
}
