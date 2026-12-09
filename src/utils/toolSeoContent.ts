import {
  AppRoute,
  LegalRoute,
  TOOL_CATALOG,
  ToolRoute,
  getCanonicalUrl,
  getHomePageDescription,
  getHomePageTitle,
} from './routes';
import { IS_FREE_PROMO_ACTIVE } from './proState';
import { PartialUiMap, UiLang, pickLocalized } from './siteI18n';

export interface ToolSeoBlock {
  howToTitle: string;
  steps: string[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
}

type ToolSeoMap = Record<ToolRoute, PartialUiMap<ToolSeoBlock>>;

export const TOOL_SEO_CONTENT: ToolSeoMap = {
  '/biodata-maker': {
    en: {
      howToTitle: 'How to Use Marriage Biodata Maker',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'Choose your preferred biodata template from 110 clean and royal designs above.'
          : 'Choose your preferred biodata template from 110 free and Royal Pro designs above.',
        'Select your religion or community section and enter personal, education, career, and family details.',
        'Upload and crop your portrait photo cleanly inside a square or circular frame.',
        'Verify every line inside the live A4 preview sheet on the right.',
        IS_FREE_PROMO_ACTIVE
          ? 'Download your watermark-free, print-ready A4 PDF in one click without login.'
          : 'Download a free sample PDF or unlock a watermark-free A4 PDF with Pro Pass or Single Download.',
      ],
      faqTitle: 'Frequently Asked Questions (FAQ)',
      faqs: [
        {
          q: 'Can I create a marriage biodata in Hindi, Marathi, or other Indian languages?',
          a: 'Yes. You can switch languages directly or easily type in Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Bengali, Punjabi, or any regional Indian language using your mobile or computer keyboard (such as Google Input Tools or Gboard). Our tool renders every Indian script cleanly in the final PDF.',
        },
        {
          q: 'Is this online marriage biodata maker completely free?',
          a: 'Yes, creating your marriage biodata and downloading the print-ready A4 PDF is 100% free with no hidden charges or login required.',
        },
        {
          q: 'Is my personal information and photo safe?',
          a: 'Yes, your personal details and photo are completely safe. All processing happens locally inside your own web browser, ensuring 100% privacy with zero server uploads or storage.',
        },
        {
          q: 'Can I customize or remove fields like Gotra, Rashi, or Nakshatra?',
          a: 'Yes. The biodata form is flexible for all Indian communities (Hindu, Muslim, Christian, Sikh, Jain, and Buddhist), allowing you to include, customize, or skip traditional fields like Gotra, Rashi, Nakshatra, or Manglik status as needed.',
        },
      ],
    },
    mr: {
      howToTitle: 'लग्न बायोडाटा मेकर कसा वापरावा?',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'वर दिलेल्या ११० स्वच्छ व आकर्षक टेम्प्लेट्समधून आवडीचे डिझाईन निवडा.'
          : 'वर दिलेल्या ११० मोफत व रॉयल Pro टेम्प्लेट्समधून आवडीचे डिझाईन निवडा.',
        'धर्म किंवा समाज विभाग निवडून वैयक्तिक, शिक्षण, नोकरी आणि कौटुंबिक माहिती भरा.',
        'तुमचा फोटो अपलोड करून चौकोनी किंवा गोलाकार फ्रेममध्ये व्यवस्थित क्रॉप करा.',
        'उजव्या बाजूच्या लाइव्ह A4 प्रिव्ह्यूमध्ये सर्व माहिती अचूक असल्याची खात्री करा.',
        IS_FREE_PROMO_ACTIVE
          ? 'एका क्लिकवर वॉटरमार्कशिवाय प्रिंट-रेडी A4 PDF मोफत डाउनलोड करा.'
          : 'मोफत नमुना PDF किंवा Pro पास / सिंगल डाउनलोडद्वारे वॉटरमार्कशिवाय A4 PDF सेव्ह करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न (FAQ)',
      faqs: [
        {
          q: 'मराठी, हिंदी किंवा इतर भारतीय भाषांमध्ये लग्न बायोडाटा बनवता येतो का?',
          a: 'होय. तुम्ही भाषा निवडू शकता किंवा तुमच्या मोबाईल/कॉम्प्युटर कीबोर्डवरून (Google Input Tools / Gboard) मराठी, हिंदी, गुजराती, तमिळ, तेलुगू, कन्नड, बंगाली किंवा पंजाबी भाषेत सहज टाईप करू शकता; अंतिम PDF मध्ये सर्व अक्षरे स्वच्छ दिसतात.',
        },
        {
          q: 'हा ऑनलाइन लग्न बायोडाटा मेकर पूर्णपणे मोफत आहे का?',
          a: 'होय, प्रिंट-रेडी A4 बायोडाटा तयार करणे आणि डाउनलोड करणे १००% मोफत आहे; यासाठी कोणतेही छुपे शुल्क किंवा लॉगिन लागत नाही.',
        },
        {
          q: 'माझी वैयक्तिक माहिती आणि फोटो सुरक्षित आहेत का?',
          a: 'होय, तुमची सर्व माहिती व फोटो पूर्णपणे सुरक्षित राहतात. सर्व प्रक्रिया तुमच्या ब्राउझरमध्येच स्थानिक पातळीवर होते आणि कोणताही डेटा सर्व्हरवर साठवला जात नाही.',
        },
        {
          q: 'गोत्र, राशी किंवा नक्षत्र यांसारखे रकाने बदलता किंवा काढता येतात का?',
          a: 'होय. हा फॉर्म सर्व भारतीय समाजांसाठी (हिंदू, मुस्लिम, ख्रिश्चन, शीख, जैन, बौद्ध) उपयुक्त असून तुम्ही गरजेनुसार गोत्र, राशी, नक्षत्र किंवा इतर रकाने जोडू किंवा सोडून देऊ शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'मैरिज बायोडाटा मेकर का उपयोग कैसे करें?',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'ऊपर दिए गए ११० आकर्षक टेम्प्लेट्स में से अपनी पसंद का डिज़ाइन चुनें।'
          : 'ऊपर दिए गए ११० मुफ्त और रॉयल Pro टेम्प्लेट्स में से अपनी पसंद का डिज़ाइन चुनें।',
        'अपना धर्म या समुदाय अनुभाग चुनें और व्यक्तिगत, शिक्षा, नौकरी व परिवार की जानकारी भरें।',
        'अपनी फोटो अपलोड करें और चौकोर या गोल फ्रेम में सही से क्रॉप करें।',
        'दाईं ओर लाइव A4 प्रिव्यू में सभी विवरणों की जांच करें।',
        IS_FREE_PROMO_ACTIVE
          ? 'बिना वॉटरमार्क के प्रिंट-रेडी A4 PDF एक क्लिक में मुफ्त डाउनलोड करें।'
          : 'मुफ्त सैंपल PDF या Pro पास / सिंगल डाउनलोड से बिना वॉटरमार्क A4 PDF डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
      faqs: [
        {
          q: 'क्या मैं हिंदी, मराठी या अन्य भारतीय भाषाओं में शादी का बायोडाटा बना सकता हूं?',
          a: 'जी हां। आप आसानी से भाषा चुन सकते हैं या अपने मोबाइल/कंप्यूटर कीबोर्ड (Google Input Tools / Gboard) से हिंदी, मराठी, गुजराती, तमिल, तेलुगु, कन्नड़, बंगाली या पंजाबी में टाइप कर सकते हैं; अंतिम PDF में सभी लिपियां साफ दिखती हैं।',
        },
        {
          q: 'क्या यह ऑनलाइन मैरिज बायोडाटा मेकर पूरी तरह मुफ्त है?',
          a: 'हां, प्रिंट-रेडी A4 बायोडाटा PDF बनाना और डाउनलोड करना १००% मुफ्त है, जिसमें कोई छिपा शुल्क या लॉगिन आवश्यक नहीं है।',
        },
        {
          q: 'क्या मेरी व्यक्तिगत जानकारी और फोटो सुरक्षित हैं?',
          a: 'हां, आपकी सभी जानकारी और फोटो पूरी तरह सुरक्षित हैं। सारी प्रोसेसिंग सीधे आपके ब्राउज़र के भीतर होती है और कुछ भी किसी सर्वर पर सेव या अपलोड नहीं होता।',
        },
        {
          q: 'क्या मैं गोत्र, राशि या नक्षत्र जैसे फील्ड बदल या हटा सकता हूं?',
          a: 'हां। यह फॉर्म सभी भारतीय समुदायों (हिंदू, मुस्लिम, ईसाई, सिख, जैन, बौद्ध) के लिए लचीला है, जिससे आप अपनी आवश्यकता के अनुसार पारंपरिक फील्ड जोड़ सकते हैं या छोड़ सकते हैं।',
        },
      ],
    },
  },
  '/resume-maker': {
    en: {
      howToTitle: 'How to Use Resume Maker',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'Pick an executive corporate layout from the template gallery.'
          : 'Pick a corporate free or Pro executive layout from the template gallery.',
        'Fill in your full name, target job title, phone, email, and career objective.',
        'Add your educational qualifications and work experience entries in chronological order.',
        'List your key technical skills and languages known.',
        'Review the live A4 sheet and export a crisp printable PDF immediately.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does Resume Maker export a standard A4 PDF?',
          a: 'Yes, your resume is formatted strictly to standard A4 dimensions (210 × 297 mm) ready for email applications and printing.',
        },
        {
          q: 'Can freshers without work experience use this tool?',
          a: 'Yes! You can leave or remove experience rows and highlight your academic scores, skills, and career objective.',
        },
        {
          q: 'Should I include a photo on my resume?',
          a: 'Photo upload is optional. If required for your job role, upload and crop a formal passport photo cleanly.',
        },
        {
          q: 'Are my resume details stored privately?',
          a: 'Yes, everything runs 100% locally in your browser without sending your personal contact details to any server.',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'Are all executive resume templates free without watermark?'
            : 'How do I unlock premium executive templates without a watermark?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'Yes! Every resume layout and HD A4 PDF download is 100% free and watermark-free with no login required.'
            : 'Unlock all 20 tools and watermark-free templates with the ₹49 (30 Days Pro Pass) or ₹299 (1 Year Pro Pass) via Razorpay.',
        },
      ],
    },
    mr: {
      howToTitle: 'रेझ्युमे मेकर कसा वापरावा?',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'वर दिलेल्या कॉर्पोरेट टेम्प्लेट्समधून व्यावसायिक डिझाईन निवडा.'
          : 'वर दिलेल्या मोफत किंवा Pro कॉर्पोरेट टेम्प्लेट्समधून व्यावसायिक डिझाईन निवडा.',
        'तुमचे नाव, पदनाम, मोबाईल, ईमेल आणि करिअर उद्दिष्ट (Career Objective) भरा.',
        'तुमची शैक्षणिक पात्रता आणि कामाचा अनुभव क्रमवार जोडा.',
        'तुमची प्रमुख कौशल्ये (Skills) आणि अवगत असलेल्या भाषा लिहा.',
        'लाइव्ह A4 प्रिव्ह्यू तपासून त्वरित प्रिंट-रेडी PDF डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'रेझ्युमे मानक A4 आकारात डाउनलोड होतो का?',
          a: 'होय, तुमचा रेझ्युमे थेट A4 आकारात (२१० × २९७ मिमी) तयार होतो, जो नोकरी अर्ज व प्रिंटिंगसाठी योग्य असतो.',
        },
        {
          q: 'नवीन उमेदवार (Freshers) हा रेझ्युमे वापरू शकतात का?',
          a: 'होय! अनुभव नसल्यास तुम्ही अनुभव विभाग रिकामा ठेवू शकता आणि शिक्षण व कौशल्यांवर भर देऊ शकता.',
        },
        {
          q: 'रेझ्युमेवर फोटो लावणे आवश्यक आहे का?',
          a: 'फोटो लावणे ऐच्छिक आहे. आवश्यक असल्यास तुम्ही औपचारिक पासपोर्ट फोटो अपलोड व क्रॉप करू शकता.',
        },
        {
          q: 'माझी वैयक्तिक माहिती सुरक्षित राहते का?',
          a: 'होय, सर्व माहिती तुमच्याच ब्राउझरमध्ये राहते व कोणत्याही सर्व्हरवर पाठवली जात नाही.',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'सर्व रेझ्युमे टेम्प्लेट्स वॉटरमार्कशिवाय मोफत आहेत का?'
            : 'वॉटरमार्कशिवाय प्रीमियम रेझ्युमे कसा मिळवावा?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'होय! सर्व कॉर्पोरेट टेम्प्लेट्स आणि HD A4 PDF डाउनलोड १००% मोफत व वॉटरमार्कशिवाय उपलब्ध आहेत.'
            : 'Razorpay द्वारे फक्त ₹49 (३०-दिवस Pro पास) किंवा ₹299 (१-वर्ष Pro पास) घेऊन सर्व २० टूल्स व प्रीमियम टेम्प्लेट्स अनलॉक करा.',
        },
      ],
    },
    hi: {
      howToTitle: 'रिज्यूमे मेकर का उपयोग कैसे करें?',
      steps: [
        IS_FREE_PROMO_ACTIVE
          ? 'टेम्प्लेट गैलरी से अपनी पसंद का कॉर्पोरेट डिज़ाइन चुनें।'
          : 'टेम्प्लेट गैलरी से अपनी पसंद का मुफ्त या Pro कॉर्पोरेट डिज़ाइन चुनें।',
        'अपना पूरा नाम, पदनाम, मोबाइल नंबर, ईमेल और करियर उद्देश्य भरें।',
        'अपनी शैक्षणिक योग्यता और कार्य अनुभव का विवरण क्रम से जोड़ें।',
        'अपने मुख्य कौशल (Skills) और भाषाओं की जानकारी दर्ज करें।',
        'लाइव A4 प्रिव्यू जांचें और तुरंत प्रिंट-रेडी PDF डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या रिज्यूमे स्टैंडर्ड A4 साइज में डाउनलोड होता है?',
          a: 'हां, यह टूल मानक A4 आकार (२१० × २९७ मिमी) में साफ PDF तैयार करता है।',
        },
        {
          q: 'क्या फ्रेशर्स (बिना अनुभव वाले) यह रिज्यूमे बना सकते हैं?',
          a: 'जी हां! आप अनुभव अनुभाग को हटाकर अपनी शिक्षा, प्रतिशत और कौशल को प्रमुखता से दिखा सकते हैं।',
        },
        {
          q: 'क्या रिज्यूमे में फोटो लगाना जरूरी है?',
          a: 'फोटो लगाना वैकल्पिक है। यदि जरूरी हो तो आप पासपोर्ट फोटो अपलोड और क्रॉप कर सकते हैं।',
        },
        {
          q: 'क्या मेरा रिज्यूमे डेटा सुरक्षित रहता है?',
          a: 'हां, सभी विवरण १००% आपके ब्राउज़र में रहते हैं और किसी सर्वर पर अपलोड नहीं होते।',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'क्या सभी रिज्यूमे टेम्प्लेट्स बिना वॉटरमार्क मुफ्त हैं?'
            : 'बिना वॉटरमार्क प्रीमियम रिज्यूमे कैसे डाउनलोड करें?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'जी हां! सभी एग्जीक्यूटिव रिज्यूमे टेम्प्लेट्स और HD A4 PDF डाउनलोड बिना किसी शुल्क और लॉगिन के १००% मुफ्त हैं।'
            : 'आप Razorpay से ₹49 (३०-दिन Pro पास) या ₹299 (१-वर्ष Pro पास) लेकर सभी २० टूल्स और प्रीमियम टेम्प्लेट्स अनलॉक कर सकते हैं।',
        },
      ],
    },
  },
  '/background-remover': {
    en: {
      howToTitle: 'How to Use Background Remover',
      steps: [
        'Upload or drag and drop any JPG, PNG, or WEBP photo from your device.',
        'Click "Remove Background" and watch the local browser AI model process your photo.',
        'Once finished, select Transparent, White, or Blue as your output background color.',
        'Preview the clean cutout side-by-side with your original image.',
        'Click "Download PNG" or click the shortcut below to use the photo directly in your Biodata or Resume.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are my photos sent to a cloud server for background removal?',
          a: 'No. The AI segmentation model runs directly inside your web browser so your photos never leave your device.',
        },
        {
          q: 'Why does the first run take a few extra seconds?',
          a: 'On your first use, your browser downloads and caches the AI weights locally. Subsequent photos process much faster.',
        },
        {
          q: 'Can I make a White or Blue background passport photo?',
          a: 'Yes! After removing the background, simply select White or Blue and download the crisp PNG.',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'Does Background Remover support HD quality and batch photos for free?'
            : 'What does Pro unlock in Background Remover?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'Yes! High-precision HD AI background removal and multi-photo batch processing are both 100% free.'
            : 'Pro Pass unlocks high-precision HD model processing and multi-photo batch background removal at once.',
        },
        {
          q: 'Can I use the edited photo directly in my Marriage Biodata?',
          a: 'Yes! After removing the background, click the Biodata or Resume link right below the download button to apply it automatically.',
        },
      ],
    },
    mr: {
      howToTitle: 'बॅकग्राउंड रिमूव्हर कसा वापरावा?',
      steps: [
        'तुमच्या डिव्हाइसवरून कोणताही JPG, PNG किंवा WEBP फोटो अपलोड करा.',
        '"बॅकग्राउंड काढा" बटणावर क्लिक करा आणि प्रोग्रेस बार पूर्ण होईपर्यंत प्रतीक्षा करा.',
        'बॅकग्राउंड निघाल्यावर Transparent, पांढरा किंवा निळा रंग निवडा.',
        'मूळ फोटो आणि तयार फोटो यांची समोरासमोर तुलना करून तपासा.',
        '"PNG डाउनलोड करा" वर क्लिक करा किंवा खालील लिंकने थेट बायोडाटा / रेझ्युमेमध्ये वापरा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'माझा फोटो बॅकग्राउंड काढण्यासाठी सर्व्हरवर अपलोड होतो का?',
          a: 'नाही. AI मॉडेल थेट तुमच्या ब्राउझरमध्ये चालते, त्यामुळे तुमचा फोटो तुमच्या डिव्हाइसबाहेर जात नाही.',
        },
        {
          q: 'पहिल्या वेळी प्रक्रिया थोडी वेळ का घेते?',
          a: 'पहिल्या वापरावेळी ब्राउझरमध्ये AI मॉडेल एकदाच लोड होते; त्यानंतरचे सर्व फोटो खूप वेगाने तयार होतात.',
        },
        {
          q: 'पासपोर्ट फोटोसाठी पांढरे किंवा निळे बॅकग्राउंड लावता येते का?',
          a: 'होय! बॅकग्राउंड काढल्यानंतर पांढरा किंवा निळा रंग निवडून हाय-क्वालिटी PNG डाउनलोड करता येतो.',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'बॅकग्राउंड रिमूव्हरमध्ये HD क्वालिटी आणि एकाच वेळी अनेक फोटो मोफत होतात का?'
            : 'Pro पासमध्ये कोणते अतिरिक्त फायदे मिळतात?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'होय! हाय-क्वालिटी HD AI मॉडेल आणि एकाच वेळी अनेक फोटोंचे बॅकग्राउंड काढण्याची (Batch) सुविधा १००% मोफत उपलब्ध आहे.'
            : 'Pro पासमुळे HD क्वालिटी मॉडेल आणि एकाच वेळी अनेक फोटोंचे बॅकग्राउंड काढण्याची (Batch) सुविधा मिळते.',
        },
        {
          q: 'तयार फोटो थेट लग्नाच्या बायोडाटात वापरता येतो का?',
          a: 'होय! डाउनलोड बटणाखालील लिंकवर क्लिक करताच हा फोटो थेट बायोडाटा किंवा रेझ्युमे मेकरमध्ये सेट होतो.',
        },
      ],
    },
    hi: {
      howToTitle: 'बैकग्राउंड रिमूवर का उपयोग कैसे करें?',
      steps: [
        'अपने डिवाइस से कोई भी JPG, PNG या WEBP फोटो अपलोड करें।',
        '"बैकग्राउंड हटाएं" पर क्लिक करें और ब्राउज़र में AI प्रोसेसिंग पूरी होने दें।',
        'बैकग्राउंड हटने के बाद Transparent, सफेद या नीला बैकग्राउंड रंग चुनें।',
        'मूल और तैयार फोटो का लाइव प्रिव्यू जांचें।',
        '"PNG डाउनलोड करें" पर क्लिक करें या नीचे दिए लिंक से सीधे बायोडाटा/रिज्यूमे में उपयोग करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मेरा फोटो किसी सर्वर पर अपलोड होता है?',
          a: 'नहीं। AI मॉडल सीधे आपके ब्राउज़र के भीतर चलता है, इसलिए आपका फोटो आपके डिवाइस से बाहर नहीं जाता।',
        },
        {
          q: 'पहली बार में कुछ सेकंड अधिक क्यों लगते हैं?',
          a: 'पहली बार उपयोग करने पर ब्राउज़र AI मॉडल को लोकल कैश में लोड करता है; इसके बाद के फोटो काफी तेज प्रोसेस होते हैं।',
        },
        {
          q: 'क्या पासपोर्ट फोटो के लिए सफेद या नीला बैकग्राउंड मिल सकता है?',
          a: 'हां! बैकग्राउंड हटाने के बाद सफेद या नीला रंग चुनकर तुरंत PNG डाउनलोड करें।',
        },
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'क्या बैकग्राउंड रिमूवर में HD क्वालिटी और बैच प्रोसेसिंग मुफ्त हैं?'
            : 'Pro पास में क्या अतिरिक्त सुविधाएं मिलती हैं?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'हां! उच्च-गुणवत्ता वाला HD AI मॉडल और एक साथ कई फोटो प्रोसेस करने (Batch) की सुविधा पूरी तरह मुफ्त है।'
            : 'Pro पास से HD मॉडल और एक साथ कई फोटो प्रोसेस करने (Batch) की सुविधा अनलॉक होती है।',
        },
        {
          q: 'क्या मैं इस फोटो को सीधे शादी के बायोडाटा में लगा सकता हूं?',
          a: 'हां! डाउनलोड बटन के नीचे दिए लिंक पर क्लिक करके आप सीधे बायोडाटा या रिज्यूमे में फोटो लगा सकते हैं।',
        },
      ],
    },
  },
  '/pdf-tools': {
    en: {
      howToTitle: 'How to Use PDF Tools',
      steps: [
        'Select one of the three tabs: Merge PDF, Split PDF, or Images to PDF.',
        'For Merge PDF, upload 2 or more PDFs, arrange their order with arrow buttons, and click Merge.',
        'For Split PDF, upload a PDF and enter page ranges like 1-3, 5 to extract only those pages.',
        'For Images to PDF, select JPG, PNG, or WEBP photos, choose A4 or Original size, and convert.',
        'Your generated PDF downloads directly in seconds with zero server uploads.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Is there any limit on file privacy when merging or splitting PDFs?',
          a: 'All PDF processing runs locally using pdf-lib inside your browser. Confidential marksheets, IDs, and documents stay private.',
        },
        {
          q: 'Can I reorder pages or files before merging PDFs?',
          a: 'Yes, use the Up and Down arrow buttons beside each uploaded file or photo to control the exact sequence.',
        },
        {
          q: 'How do I format page ranges in Split PDF?',
          a: 'Enter comma-separated page numbers or ranges such as "1-3, 5, 8-10" based on the total page count shown.',
        },
        {
          q: 'Which image formats work in Images to PDF?',
          a: 'JPG, JPEG, PNG, and WEBP images are all supported and can be scaled automatically to A4 pages.',
        },
        {
          q: 'Does Merge PDF work with password-protected files?',
          a: 'Unprotected PDFs merge seamlessly. If a file is strictly encrypted with an owner/user password, unlock it before merging.',
        },
      ],
    },
    mr: {
      howToTitle: 'PDF टूल्स कसे वापरावे?',
      steps: [
        'वरून Merge PDF, Split PDF किंवा फोटोंची PDF यापैकी हवा असलेला पर्याय निवडा.',
        'Merge PDF साठी २ किंवा अधिक PDF जोडून बाणांनी त्यांचा क्रम ठरवा.',
        'Split PDF साठी PDF निवडा आणि हवे असलेले पान क्रमांक (उदा. 1-3, 5) टाका.',
        'फोटोंची PDF साठी JPG, PNG किंवा WEBP फोटो निवडून A4 आकार निवडा.',
        'तयार झालेली PDF थेट तुमच्या डिव्हाइसवर डाउनलोड होते.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'माझी PDF कागदपत्रे सर्व्हरवर अपलोड होतात का?',
          a: 'नाही. सर्व PDF प्रक्रिया थेट तुमच्या ब्राउझरमध्ये होते, त्यामुळे आधार, मार्कशीट व वैयक्तिक कागदपत्रे सुरक्षित राहतात.',
        },
        {
          q: 'PDF एकत्र करण्यापूर्वी त्यांचा क्रम बदलता येतो का?',
          a: 'होय, प्रत्येक फाईलजवळील वर व खाली बाणांच्या बटणाने तुम्ही योग्य क्रम लावू शकता.',
        },
        {
          q: 'Split PDF मध्ये पान क्रमांक कसे लिहावेत?',
          a: 'स्वल्पविराम आणि डॅश वापरून पान रेंज लिहा, उदाहरणार्थ "1-3, 5, 8-10".',
        },
        {
          q: 'फोटोंची PDF करताना कोणते फोटो चालतात?',
          a: 'JPG, JPEG, PNG आणि WEBP हे सर्व फोटो चालतात व ते आपोआप A4 पानावर बसतात.',
        },
        {
          q: 'पासवर्ड-लॉक्ड PDF एकत्र करता येते का?',
          a: 'साध्या PDF सहज एकत्र होतात; जर फाईलला कडक पासवर्ड असेल तर आधी पासवर्ड काढून अपलोड करा.',
        },
      ],
    },
    hi: {
      howToTitle: 'PDF टूल्स का उपयोग कैसे करें?',
      steps: [
        'ऊपर दिए गए Merge PDF, Split PDF या फोटो से PDF में से अपनी जरूरत का टैब चुनें।',
        'Merge PDF के लिए २ या अधिक PDF अपलोड करें और ऊपर-नीचे के बटन से क्रम तय करें।',
        'Split PDF के लिए PDF चुनें और मनचाहे पेज नंबर (जैसे 1-3, 5) दर्ज करें।',
        'फोटो से PDF के लिए JPG, PNG या WEBP इमेज चुनें और A4 साइज सेलेक्ट करें।',
        'तैयार PDF बिना किसी सर्वर अपलोड के तुरंत डाउनलोड हो जाती है।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मेरी PDF फाइलें किसी सर्वर पर भेजी जाती हैं?',
          a: 'नहीं। सभी PDF काम सीधे आपके ब्राउज़र के भीतर होते हैं, जिससे आपके महत्वपूर्ण दस्तावेज पूरी तरह सुरक्षित रहते हैं।',
        },
        {
          q: 'क्या मर्ज करने से पहले फाइलों का क्रम बदला जा सकता है?',
          a: 'हां, प्रत्येक फाइल के पास दिए गए ऊपर/नीचे तीर बटन से आप आसानी से क्रम बदल सकते हैं।',
        },
        {
          q: 'Split PDF में पेज रेंज कैसे लिखें?',
          a: 'आप कॉमा और डैश का उपयोग करके पेज लिख सकते हैं, जैसे "1-3, 5, 8-10"।',
        },
        {
          q: 'फोटो से PDF में कौन-से इमेज फॉर्मेट चलते हैं?',
          a: 'JPG, JPEG, PNG और WEBP सभी इमेज फॉर्मेट सपोर्ट किए जाते हैं।',
        },
        {
          q: 'क्या पासवर्ड वाली PDF मर्ज की जा सकती है?',
          a: 'सामान्य PDF आसानी से मर्ज हो जाती हैं; पासवर्ड से लॉक फाइलों को पहले अनलॉक करके अपलोड करें।',
        },
      ],
    },
  },
  '/image-compressor': {
    en: {
      howToTitle: 'How to Use Image Compressor',
      steps: [
        'Upload your photo, scanned document, or signature in JPG, PNG, or WEBP format.',
        'Pick a preset size (20 KB, 50 KB, 100 KB, 200 KB) or type any custom KB limit.',
        'Select your preferred output format (JPG is recommended for MPSC, UPSC, and government portals).',
        'Click "Compress" to optimize the image accurately below your target KB size.',
        'Download the compressed file or send it straight into Biodata / Resume Maker.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I compress photos to exact 20KB or 50KB for MPSC and UPSC forms?',
          a: 'Yes! Our precision binary-search compressor ensures the output file stays strictly under your selected KB limit while preserving clarity.',
        },
        {
          q: 'Why does a tiny KB target switch PNG to JPEG?',
          a: 'Lossless PNG cannot fit large photos under 20KB-50KB, so JPEG is used automatically when required to meet strict portal KB limits.',
        },
        {
          q: 'Can I compress multiple images together?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'Yes! You can upload and batch compress multiple images at once completely free.'
            : 'Free users can compress images 1-by-1, while All-Tools Pro Pass unlocks batch compression for multiple photos at once.',
        },
        {
          q: 'Are my documents and signatures uploaded anywhere?',
          a: 'No. Everything is compressed locally using HTML5 Canvas inside your browser.',
        },
        {
          q: 'Can I compress my photo and use it in my Biodata right away?',
          a: 'Yes, click the cross-promotion button below the Download button to apply the compressed image directly.',
        },
      ],
    },
    mr: {
      howToTitle: 'इमेज कॉम्प्रेसर कसा वापरावा?',
      steps: [
        'JPG, PNG किंवा WEBP स्वरूपातील फोटो, कागदपत्र किंवा सही (Signature) अपलोड करा.',
        '20 KB, 50 KB, 100 KB, 200 KB पैकी बटण निवडा किंवा स्वतः हवी ती KB संख्या टाका.',
        'आउटपुट फॉरमॅट निवडा (MPSC/UPSC फॉर्मसाठी JPG फॉरमॅट सर्वोत्तम ठरतो).',
        '"कॉम्प्रेस करा" वर क्लिक करून काही सेकंदांत फोटो लक्ष्यित KB मध्ये तयार करा.',
        'तयार फोटो डाउनलोड करा किंवा थेट बायोडाटा / रेझ्युमेमध्ये वापरा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'MPSC आणि UPSC फॉर्मसाठी फोटो अचूक 20KB किंवा 50KB मध्ये होतो का?',
          a: 'होय! आमचे प्रिसिजन कॉम्प्रेशन तंत्रज्ञान फोटोची स्पष्टता टिकवून साईज अचूक निवडलेल्या KB मर्यादेत आणते.',
        },
        {
          q: 'लहान KB साईज निवडल्यास PNG चे रूपांतर JPG मध्ये का होते?',
          a: '20KB-50KB सारख्या लहान मर्यादेत PNG फाईल बसत नाही, त्यामुळे सरकारी पोर्टलसाठी अचूक साईज मिळवण्याकरिता JPG वापरले जाते.',
        },
        {
          q: 'एकाच वेळी अनेक फोटो कॉम्प्रेस करता येतात का?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'होय! तुम्ही एकाच वेळी अनेक फोटो निवडून Batch कॉम्प्रेशन १००% मोफत करू शकता.'
            : 'मोफत प्लॅनमध्ये १-१ फोटो कॉम्प्रेस करता येतो, तर Pro पासमध्ये एकाच वेळी अनेक फोटो (Batch) कॉम्प्रेस करण्याची सुविधा मिळते.',
        },
        {
          q: 'माझे फोटो आणि सही सुरक्षित राहतात का?',
          a: 'होय, संपूर्ण प्रक्रिया तुमच्याच ब्राउझरमध्ये होते; कोणताही फोटो सर्व्हरवर जात नाही.',
        },
        {
          q: 'कॉम्प्रेस केलेला फोटो बायोडाटामध्ये वापरता येतो का?',
          a: 'होय, डाउनलोड बटणाखालील लिंकवरून तुम्ही हा फोटो थेट बायोडाटा किंवा रेझ्युमेमध्ये जोडू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'इमेज कंप्रेसर का उपयोग कैसे करें?',
      steps: [
        'अपना फोटो, दस्तावेज या सिग्नेचर JPG, PNG या WEBP फॉर्मेट में अपलोड करें।',
        '20 KB, 50 KB, 100 KB, 200 KB चुनें या अपनी जरूरत के अनुसार कस्टम KB साइज लिखें।',
        'आउटपुट फॉर्मेट चुनें (MPSC/UPSC और सरकारी फॉर्म के लिए JPG सबसे बेहतर है)।',
        '"कंप्रेस करें" बटन पर क्लिक करें और लक्ष्य KB के अनुसार फोटो तैयार करें।',
        'तैयार फोटो डाउनलोड करें या सीधे बायोडाटा/रिज्यूमे मेकर में उपयोग करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या MPSC/UPSC फॉर्म के लिए फोटो सटीक 20KB या 50KB में बन जाता है?',
          a: 'हां! हमारा टूल स्पष्टता बनाए रखते हुए फोटो की साइज को तय KB सीमा के भीतर रखता है।',
        },
        {
          q: 'कम KB चुनने पर PNG से JPEG में बदलाव क्यों होता है?',
          a: '20KB-50KB जैसी छोटी सीमा में PNG फिट नहीं हो पाता, इसलिए सही साइज पाने के लिए JPEG फॉर्मेट का उपयोग किया जाता है।',
        },
        {
          q: 'क्या एक साथ कई फोटो कंप्रेस कर सकते हैं?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'हां! आप एक साथ कई फोटो अपलोड करके Batch में पूरी तरह मुफ्त कंप्रेस कर सकते हैं।'
            : 'मुफ्त प्लान में एक-एक फोटो कंप्रेस होता है, जबकि Pro पास में एक साथ कई फोटो (Batch) प्रोसेस किए जा सकते हैं।',
        },
        {
          q: 'क्या मेरे फोटो व हस्ताक्षर सुरक्षित रहते हैं?',
          a: 'हां, पूरी प्रक्रिया आपके ब्राउज़र के भीतर होती है और कोई फाइल सर्वर पर नहीं जाती।',
        },
        {
          q: 'क्या मैं कंप्रेस किए फोटो को सीधे बायोडाटा में लगा सकता हूं?',
          a: 'हां, डाउनलोड बटन के नीचे दी गई लिंक पर क्लिक करके आप इसे तुरंत बायोडाटा या रिज्यूमे में जोड़ सकते हैं।',
        },
      ],
    },
  },
  '/qr-generator': {
    en: {
      howToTitle: 'How to Use QR Code Generator',
      steps: [
        'Choose your QR Code type: Website Link, Plain Text, WhatsApp Number, or UPI Payment.',
        'Fill in your URL, message, phone number, or UPI ID and payee details.',
        'Pick your preferred QR Code color and output PNG resolution (512px or 1024px).',
        'Verify your live QR Code preview instantly on the right side.',
        'Click "Download QR Code PNG" to save the crisp high-resolution image.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does this Universal UPI QR code work with Google Pay, PhonePe, Paytm & BHIM?',
          a: 'Yes! The generated QR uses the official NPCI UPI payment URI format, making it universally scannable across Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, and all Indian banking apps.',
        },
        {
          q: 'Can I add my shop name and a fixed custom payment amount to the UPI QR?',
          a: 'Yes! Select the UPI tab, enter your UPI ID (e.g., name@okaxis), add your Shop / Payee Name, and optionally specify a fixed amount or transaction note before downloading.',
        },
        {
          q: 'Do generated UPI, WhatsApp, and Website QR codes expire?',
          a: 'No. All QR codes generated on SadhanBox are permanent static QR codes with zero scan limits, zero expiry dates, and instant 512px or 1024px high-resolution PNG download.',
        },
        {
          q: 'Is my UPI ID, bank VPA, or phone number saved on any server?',
          a: 'No. Your UPI QR code, WhatsApp link QR, and URL QR are generated 100% locally inside your browser and are never uploaded or stored externally.',
        },
      ],
    },
    mr: {
      howToTitle: 'QR Code जनरेटर कसा वापरावा?',
      steps: [
        'वरच्या टॅबमधून वेबसाइट लिंक, मजकूर, WhatsApp नंबर किंवा UPI पेमेंट निवडा.',
        'संबंधित लिंक, नंबर, मेसेज किंवा UPI आयडी अचूक भरा.',
        'QR Code साठी आवडता रंग आणि 512px किंवा 1024px गुणवत्ता निवडा.',
        'उजव्या बाजूला तयार झालेला लाइव्ह QR Code तपासा.',
        '"QR Code PNG डाउनलोड करा" बटणावर क्लिक करून फाईल सेव्ह करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'हा युनिव्हर्सल UPI QR कोड Google Pay, PhonePe, Paytm आणि BHIM वर चालतो का?',
          a: 'होय! हा QR कोड अधिकृत NPCI UPI फॉरमॅट वापरतो, त्यामुळे तो Google Pay, PhonePe, Paytm, BHIM आणि सर्व भारतीय बँकिंग अ‍ॅप्सवर सहज स्कॅन होतो.',
        },
        {
          q: 'मी UPI QR कोडमध्ये दुकानाचे नाव आणि निश्चित रक्कम जोडू शकतो का?',
          a: 'होय! UPI टॅबमध्ये तुमचा UPI आयडी, दुकानाचे/पेयीचे नाव आणि ऐच्छिक निश्चित रक्कम टाकून प्रिंट-रेडी PNG त्वरित डाउनलोड करता येतो.',
        },
        {
          q: 'तयार केलेले UPI, WhatsApp आणि वेबसाइट QR कोड कधी बंद (Expire) होतात का?',
          a: 'नाही! हे स्टॅटिक QR कोड कायमस्वरूपी काम करतात, स्कॅनची कोणतीही मर्यादा नाही आणि 512px किंवा 1024px HD PNG मध्ये मोफत डाउनलोड होतात.',
        },
        {
          q: 'माझा UPI आयडी किंवा फोन नंबर कोणत्याही सर्व्हरवर सेव्ह होतो का?',
          a: 'नाही. तुमचा UPI QR कोड आणि इतर सर्व QR कोड १००% तुमच्याच ब्राउझरमध्ये तयार होतात व कुठेही सेव्ह होत नाहीत.',
        },
      ],
    },
    hi: {
      howToTitle: 'QR Code जनरेटर का उपयोग कैसे करें?',
      steps: [
        'ऊपर दिए टैब में से वेबसाइट लिंक, टेक्स्ट, WhatsApp नंबर या UPI पेमेंट चुनें।',
        'अपना लिंक, संदेश, फोन नंबर या UPI आईडी सही से भरें।',
        'QR Code का रंग और PNG क्वालिटी (512px या 1024px) चुनें।',
        'दाईं ओर तुरंत लाइव QR Code प्रिव्यू जांचें।',
        '"QR Code PNG डाउनलोड करें" बटन दबाकर इमेज सेव करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या यह यूनिवर्सल UPI QR कोड Google Pay, PhonePe, Paytm और BHIM पर काम करता है?',
          a: 'हां! यह आधिकारिक NPCI UPI पेमेंट URI फॉर्मेट का उपयोग करता है, इसलिए Google Pay, PhonePe, Paytm, BHIM और सभी बैंकिंग ऐप्स से आसानी से स्कैन होता है।',
        },
        {
          q: 'क्या मैं UPI QR कोड में दुकान का नाम और कस्टम पेमेंट राशि जोड़ सकता हूं?',
          a: 'जी हां! UPI टैब में अपनी UPI आईडी, दुकान या प्राप्तकर्ता का नाम और वैकल्पिक निश्चित राशि दर्ज करके तुरंत हाई-रेज़ोल्यूशन PNG डाउनलोड करें।',
        },
        {
          q: 'क्या यहाँ बनाए गए UPI, WhatsApp और वेबसाइट QR कोड कभी एक्सपायर होते हैं?',
          a: 'नहीं। ये स्थायी स्टैटिक QR कोड हैं जो बिना किसी स्कैन सीमा और बिना एक्सपायरी के हमेशा काम करते हैं।',
        },
        {
          q: 'क्या मेरी UPI आईडी या फोन नंबर किसी सर्वर पर स्टोर होता है?',
          a: 'नहीं। आपका UPI QR कोड पूरी तरह आपके ब्राउज़र के भीतर जनरेट होता है और कहीं अपलोड या स्टोर नहीं किया जाता।',
        },
      ],
    },
  },
  '/age-calculator': {
    en: {
      howToTitle: 'How to Use Age Calculator',
      steps: [
        'Select your Date of Birth using the calendar date picker.',
        'Keep the target date as Today, or select any past or future reference date (useful for exam eligibility).',
        'View your exact age broken down into Years, Months, and Days immediately.',
        'Check total months, weeks, days, and hours lived in the summary table.',
        'See how many days remain until your next birthday and which weekday it falls on.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does Age Calculator account for leap years and varying month lengths?',
          a: 'Yes! It computes exact calendar differences accounting for 28/29-day Februaries and 30/31-day months.',
        },
        {
          q: 'Can I calculate my age for MPSC, UPSC, or bank exam cutoff dates?',
          a: 'Yes! Change the "Calculate Age on Date" field to the exam notification cutoff date to check exact eligibility.',
        },
        {
          q: 'What if someone was born on February 29?',
          a: 'The calculator handles February 29 birthdates accurately across leap and non-leap years.',
        },
        {
          q: 'Does it show the weekday of my birth?',
          a: 'Yes, it automatically displays the exact day of the week you were born on as well as your upcoming birthday weekday.',
        },
        {
          q: 'Is my date of birth saved or tracked anywhere?',
          a: 'No. All calculations happen instantaneously in your browser memory only.',
        },
      ],
    },
    mr: {
      howToTitle: 'वय कॅल्क्युलेटर कसा वापरावा?',
      steps: [
        'कॅलेंडरमधून तुमची अचूक जन्मतारीख निवडा.',
        'संदर्भ तारीख आजची ठेवा किंवा सरकारी परीक्षेच्या निकषाप्रमाणे कोणतीही तारीख निवडा.',
        'तुमचे वय अचूक वर्षे, महिने आणि दिवसांमध्ये लगेच पहा.',
        'खालील तक्त्यामध्ये एकूण महिने, आठवडे, दिवस आणि तास तपासा.',
        'तुमच्या पुढील वाढदिवसाला किती दिवस बाकी आहेत आणि तो कोणत्या वारी येतो ते पहा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'हा कॅल्क्युलेटर लीप वर्षे आणि ३०/३१ दिवसांचे महिने अचूक मोजतो का?',
          a: 'होय! फेब्रुवारीचे २८/२९ दिवस व सर्व महिन्यांची अचूक संख्या लक्षात घेऊन अचूक वय मोजले जाते.',
        },
        {
          q: 'MPSC, UPSC किंवा भरती परीक्षेच्या ठराविक तारखेनुसार वय मोजता येते का?',
          a: 'होय! "कोणत्या तारखेपर्यंत वय मोजायचे?" या रकान्यात भरती जाहिरातीची कट-ऑफ तारीख निवडून तपासा.',
        },
        {
          q: '२९ फेब्रुवारीला जन्मलेल्या व्यक्तीचे वय अचूक मोजले जाते का?',
          a: 'होय, लीप वर्षातील २९ फेब्रुवारीच्या तारखांची गणना देखील अचूकपणे हाताळली जाते.',
        },
        {
          q: 'यामध्ये जन्मवार आणि पुढील वाढदिवसाचा वार समजतो का?',
          a: 'होय, तुम्हाला तुमचा जन्मवार व पुढील वाढदिवसाचा वार दोन्ही स्पष्ट दिसतात.',
        },
        {
          q: 'माझी जन्मतारीख कुठे सेव्ह होते का?',
          a: 'नाही. ही गणना पूर्णपणे तुमच्या ब्राउझरमध्येच होते.',
        },
      ],
    },
    hi: {
      howToTitle: 'आयु कैलकुलेटर का उपयोग कैसे करें?',
      steps: [
        'कैलेंडर से अपनी सही जन्मतिथि चुनें।',
        'संदर्भ तारीख आज की रखें या सरकारी परीक्षा की कट-ऑफ के अनुसार कोई भी तारीख चुनें।',
        'तुरंत अपनी सटीक उम्र वर्ष, महीने और दिनों में देखें।',
        'नीचे दिए गए विवरण में कुल महीने, सप्ताह, दिन और घंटे जांचें।',
        'अपने अगले जन्मदिन में बाकी दिन और उसका वार देखें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या यह कैलकुलेटर लीप वर्ष और ३०/३१ दिनों के महीनों को सही से गिनता है?',
          a: 'हां! यह २८/२९ दिन के फरवरी और ३०/३१ दिनों वाले महीनों के हिसाब से सटीक गणना करता है।',
        },
        {
          q: 'क्या मैं MPSC, UPSC या किसी परीक्षा की कट-ऑफ तारीख के अनुसार उम्र देख सकता हूं?',
          a: 'हां! "किस तारीख तक उम्र गिननी है" में परीक्षा की कट-ऑफ तारीख चुनकर अपनी पात्रता जांचें।',
        },
        {
          q: 'क्या २९ फरवरी को जन्मे लोगों की उम्र भी सही निकलती है?',
          a: 'हां, लीप वर्ष की २९ फरवरी जन्मतिथि की गणना भी सटीक होती है।',
        },
        {
          q: 'क्या इससे जन्म का दिन (वार) भी पता चलता है?',
          a: 'हां, यह आपका जन्म दिन और अगले जन्मदिन का दिन दोनों दिखाता है।',
        },
        {
          q: 'क्या मेरी जन्मतिथि कहीं सेव होती है?',
          a: 'नहीं। यह पूरी गणना केवल आपके ब्राउज़र में होती है।',
        },
      ],
    },
  },
  '/passport-photo-maker': {
    en: {
      howToTitle: 'How to Use Passport Photo Maker',
      steps: [
        'Upload a clear, front-facing portrait photo in JPG, PNG, or WEBP format.',
        'Choose Original, White, or Light Blue background — click Auto-Replace Background with AI if needed.',
        'Enter your Name and Photo Taken Date (DOP) if required for MPSC, UPSC, SSC, or exam forms.',
        'Adjust zoom and vertical position, then choose 8 Photos or 12 Photos per A4 sheet.',
        'Download the 300 DPI printable A4 PDF, A4 JPG, or a single 3.5×4.5 cm JPG right in your browser.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Is printing Name and Date on passport photos supported for MPSC and UPSC?',
          a: 'Yes! You can add your Name and Date of Photo (DOP) on a crisp white strip at the bottom of each 3.5×4.5 cm photo.',
        },
        {
          q: 'Can I change my photo background to White or Light Blue?',
          a: 'Yes! Select White or Light Blue and the built-in browser AI cutout cleanly replaces the old background without uploading your photo.',
        },
        {
          q: 'How many photos fit on the A4 printable sheet?',
          a: 'You can switch between 8 photos (4×2 layout) or 12 photos (4×3 layout) sized accurately to 3.5 × 4.5 cm on standard A4 paper.',
        },
        {
          q: 'Can I download both PDF and JPG for printing?',
          a: 'Yes, download an exact A4 PDF for photo lab or home printing, an A4 JPG sheet, or a single passport photo JPG for online form upload.',
        },
        {
          q: 'Is my portrait photo uploaded to any server?',
          a: 'No. Background replacement, caption rendering, and A4 PDF generation all happen 100% locally inside your browser.',
        },
      ],
    },
    mr: {
      howToTitle: 'पासपोर्ट फोटो मेकर कसा वापरावा?',
      steps: [
        'सरळ समोर पाहणारा स्पष्ट फोटो JPG, PNG किंवा WEBP फॉरमॅटमध्ये अपलोड करा.',
        'मूळ, पांढरा किंवा हलका निळा बॅकग्राउंड निवडा — आवश्यक असल्यास AI ने जुने बॅकग्राउंड बदला.',
        'MPSC, UPSC किंवा परीक्षा फॉर्मसाठी फोटोखाली हवे असल्यास तुमचे नाव व फोटो काढल्याची तारीख (DOP) लिहा.',
        'झूम व वर-खाली पोझिशन सेट करून A4 शीटवर ८ फोटो किंवा १२ फोटो पर्याय निवडा.',
        'तयार झालेली प्रिंट-रेडी A4 PDF, A4 JPG शीट किंवा सिंगल 3.5×4.5 सेमी JPG लगेच डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'MPSC व UPSC फॉर्मसाठी फोटोखाली नाव आणि तारीख छापता येते का?',
          a: 'होय! प्रत्येक 3.5×4.5 सेमी फोटोच्या खालच्या पांढऱ्या पट्टीवर तुमचे नाव आणि फोटोची तारीख (DOP) स्पष्ट प्रिंट होते.',
        },
        {
          q: 'फोटोचे बॅकग्राउंड पांढरे किंवा हलके निळे करता येते का?',
          a: 'होय! पांढरा किंवा हलका निळा रंग निवडल्यावर ब्राउझरमधील AI जुने बॅकग्राउंड काढून स्टुडिओसारखे स्वच्छ बॅकग्राउंड लावते.',
        },
        {
          q: 'A4 शीटवर किती पासपोर्ट फोटो बसतात?',
          a: 'तुम्ही एका क्लिकवर मानक A4 पानावर ८ फोटो (४×२) किंवा १२ फोटो (४×३) अशी मांडणी निवडू शकता.',
        },
        {
          q: 'शीट PDF आणि JPG दोन्ही स्वरूपात डाउनलोड होते का?',
          a: 'होय, तुम्ही प्रिंटिंगसाठी A4 PDF किंवा A4 JPG तसेच ऑनलाइन फॉर्मसाठी सिंगल फोटो JPG डाउनलोड करू शकता.',
        },
        {
          q: 'माझा फोटो कोणत्याही सर्व्हरवर अपलोड होतो का?',
          a: 'नाही. बॅकग्राउंड बदलणे, नाव-तारीख जोडणे आणि A4 PDF तयार करणे ही सर्व कामे १००% तुमच्या ब्राउझरमध्ये होतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'पासपोर्ट फोटो मेकर का उपयोग कैसे करें?',
      steps: [
        'सीधे सामने देखती हुई स्पष्ट पोर्ट्रेट फोटो JPG, PNG या WEBP में अपलोड करें।',
        'मूल, सफेद या हल्का नीला बैकग्राउंड चुनें — जरूरत होने पर AI से पुराना बैकग्राउंड बदलें।',
        'MPSC, UPSC या परीक्षा फॉर्म के लिए फोटो के नीचे अपना नाम और तारीख (DOP) दर्ज करें।',
        'ज़ूम व स्थिति सेट करें और A4 शीट के लिए ८ फोटो या १२ फोटो लेआउट चुनें।',
        'प्रिंट-रेडी A4 PDF, A4 JPG शीट या सिंगल 3.5×4.5 सेमी JPG सीधे ब्राउज़र से डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या MPSC व UPSC फॉर्म के लिए फोटो के नीचे नाम और तारीख प्रिंट होती है?',
          a: 'हां! प्रत्येक 3.5×4.5 सेमी पासपोर्ट फोटो की निचली सफेद पट्टी पर नाम और फोटो की तारीख (DOP) साफ प्रिंट होती है।',
        },
        {
          q: 'क्या मैं फोटो का बैकग्राउंड सफेद या हल्का नीला कर सकता हूं?',
          a: 'हां! सफेद या हल्का नीला रंग चुनने पर ब्राउज़र का AI पुराना बैकग्राउंड हटाकर नया स्टूडियो बैकग्राउंड लगा देता है।',
        },
        {
          q: 'A4 शीट पर कितने पासपोर्ट फोटो तैयार होते हैं?',
          a: 'आप स्टैंडर्ड A4 पेपर पर ८ फोटो (४×२) या १२ फोटो (४×३) का प्रिंट लेआउट चुन सकते हैं।',
        },
        {
          q: 'क्या A4 शीट PDF और JPG दोनों में डाउनलोड की जा सकती है?',
          a: 'जी हां, प्रिंटिंग के लिए A4 PDF व A4 JPG और ऑनलाइन आवेदन के लिए सिंगल फोटो JPG भी डाउनलोड कर सकते हैं।',
        },
        {
          q: 'क्या मेरी फोटो किसी सर्वर पर अपलोड होती है?',
          a: 'नहीं। बैकग्राउंड बदलाव, नाम-तारीख और A4 PDF जनरेशन सब कुछ १००% आपके ब्राउज़र में होता है।',
        },
      ],
    },
  },
  '/signature-resize': {
    en: {
      howToTitle: 'How to Use Signature & Thumb Resize Tool',
      steps: [
        'Upload a photo or scan of your handwritten signature or thumb impression.',
        'Pick a government form preset (140×60 px Signature, 240×240 px Thumb) or set Custom dimensions.',
        'Keep Auto-Crop enabled to trim extra white paper margins around your signature automatically.',
        'Optionally enable Clean White Paper to turn gray camera backgrounds pure white (#FFFFFF).',
        'Click Resize & Compress and download your exact-pixel JPG strictly between 10 KB and 20 KB.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Which pixel dimensions and KB sizes are used for MPSC, UPSC, SSC & IBPS forms?',
          a: 'Most Indian government exam portals require 140×60 px for Signatures and 240×240 px for Left Thumb Impressions in JPG format strictly within 10KB–20KB or 50KB limits.',
        },
        {
          q: 'How does Auto-Crop and Clean White Paper work on mobile signature photos?',
          a: 'Auto-Crop detects ink boundaries directly in your browser to trim blank margins without stretching, while Clean White Paper removes gray camera shadows for a crisp white (#FFFFFF) background.',
        },
        {
          q: 'What if a 140×60 px signature JPG compresses smaller than 10KB?',
          a: 'Many exam portals reject files below 10KB as well as above 20KB or 50KB. SadhanBox keeps your resized JPG strictly inside your selected Min–Max KB range (such as 10KB–20KB).',
        },
        {
          q: 'Can I set custom pixel width, height, and KB limits safely?',
          a: 'Yes! Switch to Custom Size (px) to specify any pixel dimensions and KB limits, and all cropping and JPEG compression happen 100% privately inside your browser.',
        },
      ],
    },
    mr: {
      howToTitle: 'सही आणि अंगठा रिसाईझ टूल कसे वापरावे?',
      steps: [
        'तुमच्या सहीचा किंवा अंगठ्याच्या ठशाचा फोटो किंवा स्कॅन अपलोड करा.',
        'सरकारी फॉर्मनुसार प्रीसेट निवडा (सही 140×60 px, अंगठा 240×240 px) किंवा कस्टम साईझ टाका.',
        'सहीभोवतीचा अतिरिक्त कोरा कागद कापण्यासाठी Auto-Crop पर्याय चालू ठेवा.',
        'फोटोतील करडा कागद शुद्ध पांढरा करण्यासाठी "कागद पांढरा करा" पर्याय निवडा.',
        '"रिसाईझ आणि कॉम्प्रेस करा" वर क्लिक करून अचूक 10KB ते 20KB मधील JPG डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'MPSC, UPSC, SSC व IBPS फॉर्मसाठी सही व अंगठ्याची साईझ किती लागते?',
          a: 'बहुतांश सरकारी फॉर्मसाठी सही 140×60 px आणि डाव्या अंगठ्याचा ठसा 240×240 px व 10KB ते 20KB किंवा 50KB JPG स्वरूपात लागतो.',
        },
        {
          q: 'मोबाईलने काढलेल्या फोटोवर Auto-Crop आणि Clean White Paper कसे काम करते?',
          a: 'Auto-Crop कागदावरील शाई ओळखून रिकाम्या कडा आपोआप कापते, तर Clean White Paper पर्याय फोटोतील करडापणा काढून स्वच्छ पांढरे (#FFFFFF) बॅकग्राउंड देतो.',
        },
        {
          q: '140×60 px सही JPG 10KB पेक्षा कमी झाल्यास काय होते?',
          a: 'बरेच परीक्षा पोर्टल 10KB पेक्षा कमी किंवा 20KB–50KB पेक्षा जास्त फाईल नाकारतात. SadhanBox तुमचा JPG अचूक निवडलेल्या किमान-कमाल KB मर्यादेत ठेवते.',
        },
        {
          q: 'मी स्वतःचे कस्टम पिक्सेल आणि KB मर्यादा सुरक्षितपणे सेट करू शकतो का?',
          a: 'होय! Custom Size पर्याय वापरून तुम्ही कोणतेही पिक्सेल व KB मर्यादा सेट करू शकता आणि सर्व प्रक्रिया १००% तुमच्याच ब्राउझरमध्ये होते.',
        },
      ],
    },
    hi: {
      howToTitle: 'सिग्नेचर व थंब रिसाइज़ टूल का उपयोग कैसे करें?',
      steps: [
        'अपने हस्ताक्षर (Signature) या अंगूठे के निशान की फोटो या स्कैन अपलोड करें।',
        'सरकारी फॉर्म के अनुसार प्रीसेट चुनें (सिग्नेचर 140×60 px, थंब 240×240 px) या कस्टम साइज डालें।',
        'सही के चारों ओर का अतिरिक्त खाली कागज काटने के लिए Auto-Crop चालू रखें।',
        'हल्के ग्रे कागज को शुद्ध सफेद बनाने के लिए "कागज सफेद करें" विकल्प का उपयोग करें।',
        '"रिसाइज़ और कंप्रेस करें" पर क्लिक करें और 10KB से 20KB के बीच सटीक JPG डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'MPSC, UPSC, SSC और IBPS में सिग्नेचर व अंगूठे का साइज कितना मांगा जाता है?',
          a: 'अधिकतर सरकारी परीक्षाओं में सिग्नेचर 140×60 px और बाएं अंगूठे का निशान 240×240 px व 10KB–20KB या 50KB JPG में मांगा जाता है।',
        },
        {
          q: 'मोबाइल से खींचे गए सिग्नेचर फोटो पर Auto-Crop और Clean White Paper कैसे काम करता है?',
          a: 'Auto-Crop ब्राउज़र में स्याही पहचानकर अतिरिक्त खाली किनारों को काटता है, और Clean White Paper ग्रे छाया हटाकर शुद्ध सफेद (#FFFFFF) बैकग्राउंड बनाता है।',
        },
        {
          q: 'यदि 140×60 px सिग्नेचर JPG 10KB से कम बने तो क्या होगा?',
          a: 'कई पोर्टल 10KB से कम और 20KB या 50KB से बड़ी फाइल स्वीकार नहीं करते। यह टूल आपकी JPG फाइल को ठीक तय मिनिमम-मैक्सिमम KB रेंज में रखता है।',
        },
        {
          q: 'क्या मैं सुरक्षित रूप से कस्टम पिक्सेल और KB सीमा चुन सकता हूं?',
          a: 'जी हां! Custom Size (px) चुनकर आप कोई भी पिक्सेल आकार और KB सीमा तय कर सकते हैं, और सारी प्रोसेसिंग १००% आपके ब्राउज़र में ही होती है।',
        },
      ],
    },
  },
  '/rent-receipt-generator': {
    en: {
      howToTitle: 'How to Use Rent Receipt & Salary Slip Generator',
      steps: [
        'Choose either the Rent Receipt (HRA) tab or the Salary Slip tab at the top.',
        'For HRA Rent Receipts, enter tenant name, landlord name, optional landlord PAN, monthly rent, and property address.',
        'Pick 1, 2, or 3 monthly receipts per A4 sheet and verify the live A4 printable preview.',
        'For Salary Slips, enter employer details, employee info, earnings (Basic, HRA, Allowances), and deductions (PF, PT, TDS).',
        'Click "Download A4 PDF" to save a clean printable PDF directly inside your browser.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are these Rent Receipts valid for HRA Income Tax exemption?',
          a: 'Yes! Each receipt includes receipt number, payment period, tenant & landlord names, property address, amount in words, optional landlord PAN, and a ₹1 Revenue Stamp signature box.',
        },
        {
          q: 'When is Landlord PAN mandatory on a Rent Receipt?',
          a: 'Under Indian Income Tax rules, if your total annual rent exceeds ₹1,00,000 (over ₹8,333/month), providing the landlord PAN is required when claiming HRA.',
        },
        {
          q: 'Can I print 3 monthly receipts (quarterly) on a single A4 sheet?',
          a: 'Yes! Select "3 Months (Quarterly)" to fit three sequential monthly rent receipts neatly on one A4 page.',
        },
        {
          q: 'Does the Salary Slip calculate Gross Earnings and Net Pay automatically?',
          a: 'Yes, entering Basic, HRA, Allowances, PF, PT, and TDS updates Gross Pay, Total Deductions, Net Payable Salary, and Amount in Words automatically.',
        },
        {
          q: 'Are my salary, PAN, or rent details uploaded to any server?',
          a: 'No. All form entries and A4 PDF rendering run 100% locally in your browser.',
        },
      ],
    },
    mr: {
      howToTitle: 'घरभाडे पावती व पगार स्लिप जनरेटर कसे वापरावे?',
      steps: [
        'वरच्या बाजूने "घरभाडे पावती (HRA)" किंवा "पगार स्लिप" यापैकी हवे असलेले टॅब निवडा.',
        'घरभाडे पावतीसाठी भाडेकरूचे नाव, घरमालकाचे नाव, ऐच्छिक PAN, मासिक भाडे आणि घराचा पत्ता भरा.',
        'एका A4 पानावर १, २ किंवा ३ महिन्यांच्या पावत्या निवडून लाइव्ह प्रिव्ह्यू तपासा.',
        'पगार स्लिपसाठी कंपनी, कर्मचारी माहिती, Basic/HRA उत्पन्न आणि PF/PT/TDS कपात भरा.',
        '"A4 PDF डाउनलोड करा" बटणावर क्लिक करून प्रिंट-रेडी PDF सेव्ह करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'ही घरभाडे पावती आयकर (HRA) बचतीसाठी वैध असते का?',
          a: 'होय! या पावतीवर पावती क्रमांक, महिना, भाडेकरू व घरमालकाचे नाव, पत्ता, अक्षरी रक्कम, ऐच्छिक PAN आणि ₹1 रेव्हेन्यू स्टॅम्प सही बॉक्स असतो.',
        },
        {
          q: 'घरभाडे पावतीवर घरमालकाचा PAN केव्हा आवश्यक असतो?',
          a: 'वार्षिक घरभाडे ₹1,00,000 पेक्षा जास्त (दरमहा ₹8,333 पेक्षा जास्त) असल्यास HRA सूट मिळवण्यासाठी घरमालकाचा PAN देणे आवश्यक असते.',
        },
        {
          q: 'एकाच A4 पानावर ३ महिन्यांच्या (तिमाही) पावत्या मिळतात का?',
          a: 'होय! "३ महिने (तिमाही)" पर्याय निवडून तुम्ही एकाच A4 पानावर सलग ३ महिन्यांच्या पावत्या प्रिंट करू शकता.',
        },
        {
          q: 'पगार स्लिपमध्ये एकूण पगार आणि निव्वळ पगार आपोआप मोजला जातो का?',
          a: 'होय, Basic, HRA, भत्ते आणि PF, PT, TDS टाकताच Gross Pay, एकूण कपात व Net Pay आपोआप मोजला जातो.',
        },
        {
          q: 'माझी पगार किंवा PAN माहिती सर्व्हरवर सेव्ह होते का?',
          a: 'नाही. सर्व माहिती आणि PDF निर्मिती पूर्णपणे तुमच्याच ब्राउझरमध्ये होते.',
        },
      ],
    },
    hi: {
      howToTitle: 'रेंट रसीद व सैलरी स्लिप जनरेटर का उपयोग कैसे करें?',
      steps: [
        'ऊपर दिए गए टैब में से "रेंट रसीद (HRA)" या "सैलरी स्लिप" चुनें।',
        'रेंट रसीद के लिए किरायेदार का नाम, मकान मालिक का नाम, वैकल्पिक PAN, मासिक किराया और पता भरें।',
        'एक A4 पेज पर १, २ या ३ महीने की रसीदें चुनें और लाइव प्रिव्यू जांचें।',
        'सैलरी स्लिप के लिए कंपनी, कर्मचारी विवरण, Basic/HRA आय और PF/PT/TDS कटौती दर्ज करें।',
        '"A4 PDF डाउनलोड करें" बटन दबाकर तुरंत प्रिंट-रेडी PDF सेव करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या ये रेंट रसीदें इनकम टैक्स (HRA) क्लेम के लिए मान्य हैं?',
          a: 'हां! प्रत्येक रसीद में रसीद संख्या, अवधि, किरायेदार व मकान मालिक का नाम, पता, शब्दों में राशि, वैकल्पिक PAN और ₹1 रेवेन्यू स्टैम्प बॉक्स शामिल है।',
        },
        {
          q: 'रेंट रसीद पर मकान मालिक का PAN कब जरूरी होता है?',
          a: 'यदि आपका सालाना किराया ₹1,00,000 से अधिक (मासिक ₹8,333 से ऊपर) है, तो HRA छूट के लिए मकान मालिक का PAN अनिवार्य होता है।',
        },
        {
          q: 'क्या एक ही A4 पेज पर ३ महीने (तिमाही) की रसीदें बन सकती हैं?',
          a: 'हां! "३ महीने (तिमाही)" चुनकर आप एक A4 पेज पर लगातार ३ महीनों की रसीदें तैयार कर सकते हैं।',
        },
        {
          q: 'क्या सैलरी स्लिप में कुल वेतन व नेट पे अपने आप निकलता है?',
          a: 'जी हां, Basic, HRA, भत्ते और PF/PT/TDS भरते ही Gross Salary, कुल कटौती और Net Pay अपने आप कैलकुलेट हो जाते हैं।',
        },
        {
          q: 'क्या मेरी सैलरी या PAN जानकारी किसी सर्वर पर अपलोड होती है?',
          a: 'नहीं। सभी विवरण और A4 PDF जनरेशन १००% आपके ब्राउज़र में ही होते हैं।',
        },
      ],
    },
  },
  '/gst-emi-calculator': {
    en: {
      howToTitle: 'How to Use GST & EMI Calculator',
      steps: [
        'Switch between the "GST Calculator" tab and the "Loan EMI Calculator" tab.',
        'In GST Calculator, enter the amount, pick a GST slab (3%, 5%, 12%, 18%, 28%) or custom %, and select Exclusive or Inclusive.',
        'Toggle Intra-State (CGST + SGST) or Inter-State (IGST) to inspect exact tax splits.',
        'In EMI Calculator, choose Home Loan, Vehicle Loan, or Personal Loan presets, then adjust Amount, Interest Rate, and Tenure.',
        'Check your Monthly EMI, Total Interest Payable, and Year-by-Year Repayment Schedule instantly.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'What is the difference between GST Exclusive and GST Inclusive?',
          a: 'GST Exclusive adds GST on top of your base price (Base × Rate%), while GST Inclusive extracts the embedded GST from a GST-included MRP or total bill amount.',
        },
        {
          q: 'How is CGST + SGST vs IGST calculated?',
          a: 'For intra-state transactions within the same state, GST splits equally into 50% CGST and 50% SGST across 3%, 5%, 12%, 18%, or 28% slabs. For inter-state sales, 100% applies as IGST.',
        },
        {
          q: 'How is Monthly Loan EMI and total interest calculated?',
          a: 'The calculator uses the standard reducing-balance banking formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1), giving accurate monthly installments and total interest payable for Home, Vehicle, and Personal Loans.',
        },
        {
          q: 'Can I view a year-by-year repayment schedule and is my financial data private?',
          a: 'Yes! The EMI tab automatically generates a complete year-by-year Principal and Interest repayment schedule, and all GST and EMI calculations run 100% locally inside your browser.',
        },
      ],
    },
    mr: {
      howToTitle: 'GST व EMI कॅल्क्युलेटर कसे वापरावे?',
      steps: [
        'वरच्या बाजूला "GST कॅल्क्युलेटर" किंवा "कर्ज EMI कॅल्क्युलेटर" टॅब निवडा.',
        'GST मध्ये रक्कम टाका, 3%, 5%, 12%, 18%, 28% दर निवडा आणि Exclusive किंवा Inclusive पर्याय निवडा.',
        'CGST + SGST किंवा IGST मधील अचूक कर विभागणी लगेच पहा.',
        'EMI टॅबमध्ये गृहकर्ज, वाहन कर्ज किंवा वैयक्तिक कर्ज निवडून रक्कम, व्याजदर व कालावधी सेट करा.',
        'मासिक हप्ता (EMI), एकूण व्याज आणि वार्षिक कर्ज परतफेड तक्ता त्वरित तपासा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'GST Exclusive आणि GST Inclusive मध्ये काय फरक आहे?',
          a: 'GST Exclusive मध्ये मूळ किमतीवर GST जोडला जातो, तर GST Inclusive मध्ये आधीच GST समाविष्ट असलेल्या एकूण बिलातून मूळ रक्कम व GST वेगळा काढला जातो.',
        },
        {
          q: 'CGST + SGST आणि IGST कसे मोजले जातात?',
          a: 'राज्यांतर्गत व्यवहारात 3%, 5%, 12%, 18% किंवा 28% दराचा एकूण GST समसमान ५०% CGST व ५०% SGST मध्ये विभागला जातो, तर आंतरराज्य व्यवहारात १००% IGST लागतो.',
        },
        {
          q: 'कर्जाचा मासिक हप्ता (EMI) आणि एकूण व्याज कसे मोजले जाते?',
          a: 'हा कॅल्क्युलेटर भारतीय बँकांच्या मानक Reducing-Balance EMI सूत्रानुसार गृहकर्ज, वाहन कर्ज व वैयक्तिक कर्जाचा अचूक मासिक हप्ता आणि एकूण व्याज मोजतो.',
        },
        {
          q: 'वार्षिक परतफेड तक्ता पाहता येतो का आणि माझी माहिती सुरक्षित राहते का?',
          a: 'होय! EMI टॅबमध्ये दरवर्षीचे मुद्दल व व्याज दाखवणारा संपूर्ण तक्ता तयार होतो आणि सर्व गणना तुमच्याच ब्राउझरमध्ये पूर्णपणे खाजगी राहते.',
        },
      ],
    },
    hi: {
      howToTitle: 'GST व EMI कैलकुलेटर का उपयोग कैसे करें?',
      steps: [
        'ऊपर दिए गए टैब से "GST कैलकुलेटर" या "लोन EMI कैलकुलेटर" चुनें।',
        'GST कैलकुलेटर में राशि दर्ज करें, 3%, 5%, 12%, 18%, 28% स्लैब चुनें और Exclusive या Inclusive विकल्प चुनें।',
        'CGST + SGST या IGST का सटीक टैक्स विभाजन तुरंत देखें।',
        'EMI टैब में होम लोन, वाहन लोन या पर्सनल लोन चुनकर राशि, ब्याज दर और अवधि सेट करें।',
        'मासिक किस्त (EMI), कुल ब्याज और वार्षिक लोन भुगतान तालिका तुरंत जांचें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'GST Exclusive और GST Inclusive में क्या अंतर है?',
          a: 'GST Exclusive में मूल कीमत के ऊपर GST जोड़ा जाता है, जबकि GST Inclusive में GST सहित कुल बिल राशि से मूल मूल्य और GST अलग किया जाता है।',
        },
        {
          q: 'CGST + SGST और IGST कैसे कैलकुलेट होते हैं?',
          a: 'राज्य के भीतर बिक्री पर 3%, 5%, 12%, 18% या 28% स्लैब का GST बराबर ५०% CGST और ५०% SGST में बंटता है, जबकि अंतरराज्यीय बिक्री पर १००% IGST लगता है।',
        },
        {
          q: 'लोन की मासिक EMI और कुल ब्याज किस फॉर्मूले से निकलता है?',
          a: 'यह कैलकुलेटर भारतीय बैंकों के मानक Reducing-Balance EMI फॉर्मूले से होम लोन, कार लोन और पर्सनल लोन की सटीक किस्त व कुल ब्याज गिनता है।',
        },
        {
          q: 'क्या वार्षिक रीपेमेंट शेड्यूल दिखता है और क्या मेरा डेटा सुरक्षित रहता है?',
          a: 'हां! EMI टैब में हर साल के मूलधन व ब्याज का पूरा शेड्यूल बनता है और सभी गणनाएं १००% आपके ब्राउज़र में ही सुरक्षित रहती हैं।',
        },
      ],
    },
  },
  '/image-converter': {
    en: {
      howToTitle: 'How to Use Image Format Converter',
      steps: [
        'Upload or drag any PNG, WebP, JPG, or BMP image from your mobile phone or computer.',
        'Choose your desired output format: JPG, PNG, or WebP.',
        'Adjust the quality slider (or pick a background color if converting transparent PNG/WebP to JPG).',
        'Click "Convert Format" to process the file locally inside your browser in high resolution.',
        'Preview the converted file size and download your JPG, PNG, or WebP image immediately.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Which image formats can I convert on SadhanBox?',
          a: 'You can upload PNG, WebP, JPG/JPEG, BMP, or GIF files and convert them cleanly into high-quality JPG, PNG, or WebP.',
        },
        {
          q: 'Why should I convert WebP or PNG photos to JPG?',
          a: 'Many government portals, job sites, and mobile apps only accept JPG files. Converting WebP or PNG to JPG ensures universal compatibility.',
        },
        {
          q: 'What happens to transparent backgrounds when converting PNG to JPG?',
          a: 'Since JPG does not support transparency, our tool lets you choose a clean White, Black, or Light Gray backdrop automatically.',
        },
        {
          q: 'Does converting reduce image resolution?',
          a: 'No! Your image retains its full original pixel width and height while giving you control over output compression quality.',
        },
        {
          q: 'Are my photos uploaded to any server during conversion?',
          a: 'No. Image decoding and format conversion run 100% client-side using HTML5 Canvas inside your browser.',
        },
      ],
    },
    mr: {
      howToTitle: 'इमेज फॉरमॅट कन्व्हर्टर कसे वापरावे?',
      steps: [
        'तुमच्या मोबाईल किंवा संगणकातून कोणताही PNG, WebP, JPG किंवा BMP फोटो अपलोड करा.',
        'हवा असलेला आउटपुट फॉरमॅट निवडा — JPG, PNG किंवा WebP.',
        'गुणवत्ता (Quality) स्लायडर सेट करा (पारदर्शक फोटो JPG मध्ये बदलताना पांढरा किंवा काळा बॅकग्राउंड निवडा).',
        '"फॉरमॅट बदला (Convert)" बटणावर क्लिक करा आणि काही सेकंदांत फोटो तयार करा.',
        'नवीन फाईल साईज तपासून झटपट डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'येथे कोणकोणते फोटो फॉरमॅट कन्व्हर्ट करता येतात?',
          a: 'तुम्ही PNG, WebP, JPG/JPEG, BMP किंवा GIF फोटो उच्च गुणवत्तेच्या JPG, PNG किंवा WebP मध्ये बदलू शकता.',
        },
        {
          q: 'WebP किंवा PNG फोटोचे JPG मध्ये रूपांतर का करावे लागते?',
          a: 'बऱ्याच सरकारी परीक्षा फॉर्म, नोकरी पोर्टल आणि मोबाईल अ‍ॅप्सवर फक्त JPG फॉरमॅट स्वीकारला जातो. त्यामुळे WebP/PNG ते JPG रूपांतर खूप उपयोगी ठरते.',
        },
        {
          q: 'पारदर्शक (Transparent) PNG फोटो JPG मध्ये बदलल्यास बॅकग्राउंड कसा दिसेल?',
          a: 'JPG मध्ये पारदर्शकता नसते, त्यामुळे तुम्ही पांढरा, काळा किंवा हलका करडा बॅकग्राउंड रंग निवडून स्वच्छ फोटो तयार करू शकता.',
        },
        {
          q: 'फॉरमॅट बदलताना फोटोची मूळ साईझ (Resolution) कमी होते का?',
          a: 'नाही! फोटोची मूळ रुंदी व उंची कायम राहते आणि तुम्ही ९०%–१००% उच्च गुणवत्ता निवडू शकता.',
        },
        {
          q: 'फोटो कन्व्हर्ट करण्यासाठी सर्व्हरवर पाठवले जातात का?',
          a: 'नाही. संपूर्ण प्रक्रिया १००% तुमच्याच ब्राउझरमध्ये होते; कोणताही फोटो सर्व्हरवर अपलोड होत नाही.',
        },
      ],
    },
    hi: {
      howToTitle: 'इमेज फॉर्मेट कन्वर्टर का उपयोग कैसे करें?',
      steps: [
        'अपने मोबाइल या कंप्यूटर से कोई भी PNG, WebP, JPG या BMP फोटो अपलोड करें।',
        'अपना वांछित आउटपुट फॉर्मेट चुनें: JPG, PNG या WebP।',
        'गुणवत्ता (Quality) स्लाइडर सेट करें (पारदर्शी PNG/WebP को JPG में बदलते समय बैकग्राउंड रंग चुनें)।',
        '"फॉर्मेट बदलें (Convert)" बटन पर क्लिक करें और ब्राउज़र में तुरंत रूपांतरण करें।',
        'नई फाइल साइज जांचें और तुरंत डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'यहाँ कौन-से इमेज फॉर्मेट कन्वर्ट किए जा सकते हैं?',
          a: 'आप PNG, WebP, JPG/JPEG, BMP या GIF फोटो को उच्च गुणवत्ता वाले JPG, PNG या WebP फॉर्मेट में बदल सकते हैं।',
        },
        {
          q: 'WebP या PNG को JPG में बदलने की जरूरत क्यों पड़ती है?',
          a: 'कई सरकारी परीक्षा फॉर्म और वेबसाइट केवल JPG फॉर्मेट स्वीकार करते हैं। यह टूल किसी भी WebP या स्क्रीनशॉट को तुरंत JPG में बदल देता है।',
        },
        {
          q: 'पारदर्शी PNG को JPG में बदलने पर बैकग्राउंड कैसा दिखेगा?',
          a: 'चूंकि JPG में पारदर्शिता नहीं होती, आप सफेद, काला या हल्का ग्रे बैकग्राउंड चुनकर साफ JPG बना सकते हैं।',
        },
        {
          q: 'क्या फॉर्मेट बदलने से फोटो की क्वालिटी या पिक्सेल कम होते हैं?',
          a: 'नहीं, मूल पिक्सेल आकार सुरक्षित रहता है और आप Quality स्लाइडर से १००% तक गुणवत्ता रख सकते हैं।',
        },
        {
          q: 'क्या मेरी फोटो किसी सर्वर पर अपलोड की जाती है?',
          a: 'नहीं। इमेज कन्वर्जन १००% आपके ब्राउज़र के भीतर होता है और कोई भी फाइल डिवाइस से बाहर नहीं जाती।',
        },
      ],
    },
  },
  '/word-counter-typing': {
    en: {
      howToTitle: 'How to Use Word Counter & Marathi/Hindi Typing Pad',
      steps: [
        'Select your typing mode: English (Direct), Marathi (English → मराठी), or Hindi (English → हिंदी).',
        'Type or paste text inside the editor to see live Words, Characters (with & without spaces), Sentences, and Paragraphs.',
        'In Marathi or Hindi mode, type phonetically using English letters (like "namaskar maharashtra") and press Space to convert.',
        'Click any suggestion chip above the pad or use quick Devanagari characters (ळ, क्ष, ज्ञ, ।) when needed.',
        'Click "Copy Text" to copy your text for WhatsApp, email, or documents, or download it as a .TXT file.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'How does English to Marathi and Hindi transliteration work?',
          a: 'Simply type Marathi or Hindi words using English letters (e.g., "namaskar" or "dhanyawad") and press Space or Enter. It converts phonetically into Devanagari script right inside your browser.',
        },
        {
          q: 'Does Word Counter count Marathi and Hindi words and sentences accurately?',
          a: 'Yes! It accurately counts Devanagari and English words, characters with/without spaces, paragraphs, and sentences ending with ".", "!", "?", or Devanagari "।".',
        },
        {
          q: 'How do I type special Marathi letters like ळ, क्ष, ज्ञ?',
          a: 'Type "L" for ळ, "ksh" for क्ष, "dny" or "gya" for ज्ञ, or simply tap the Quick Insert Devanagari character buttons above the pad.',
        },
        {
          q: 'Can I convert an entire pasted English-script paragraph at once?',
          a: 'Yes! Paste Roman Marathi/Hindi text and click "Convert English Text" to transliterate the full paragraph in one click.',
        },
        {
          q: 'Is my typed text saved or sent to any server?',
          a: 'No. Everything runs offline inside your browser and nothing is transmitted to any external server.',
        },
      ],
    },
    mr: {
      howToTitle: 'वर्ड काउंटर व मराठी/हिंदी टायपिंग पॅड कसे वापरावे?',
      steps: [
        'वरच्या बाजूने English, मराठी (English → मराठी) किंवा हिंदी (English → हिंदी) यापैकी मोड निवडा.',
        'मजकूर टाईप किंवा पेस्ट करताच वरच्या बॉक्समध्ये शब्द, अक्षरे (स्पेससह/विना), वाक्ये व परिच्छेद संख्या दिसेल.',
        'मराठी किंवा हिंदी मोडमध्ये इंग्रजी अक्षरांत टाईप करा (उदा. "namaskar maharashtra") आणि Space दाबा — शब्द आपोआप देवनागरीत बदलेल.',
        'गरज असल्यास ळ, क्ष, ज्ञ, । या झटपट अक्षर बटणांचा किंवा सूचना शब्दांचा वापर करा.',
        'तयार मजकूर WhatsApp किंवा कागदपत्रासाठी "मजकूर कॉपी करा" बटणाने कॉपी करा किंवा .TXT म्हणून डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'इंग्रजीतून मराठी आणि हिंदी टायपिंग (Transliteration) कशी चालते?',
          a: 'तुम्ही जसे वाचता तसे इंग्रजीत टाईप करा (उदा. "namaskar", "pune", "dhanyawad") आणि Space दाबा; लगेच त्याचे अचूक मराठी किंवा हिंदी शब्दांत रूपांतर होते.',
        },
        {
          q: 'हे टूल मराठी आणि हिंदी मजकुरातील शब्द व वाक्ये अचूक मोजते का?',
          a: 'होय! हे टूल मराठी, हिंदी व इंग्रजी शब्द, अक्षरे, परिच्छेद आणि पूर्णविराम (। किंवा .) असलेली वाक्ये अचूक मोजते.',
        },
        {
          q: 'मराठीतील ळ, क्ष, ज्ञ ही अक्षरे कशी टाईप करायची?',
          a: 'ळ साठी "L", क्ष साठी "ksh", ज्ञ साठी "dny" टाईप करा किंवा टायपिंग बॉक्सच्या वर दिलेली झटपट अक्षरांची बटणे वापरा.',
        },
        {
          q: 'संपूर्ण इंग्रजी-स्क्रिप्ट मजकूर एका क्लिकवर मराठीत बदलता येतो का?',
          a: 'होय! तुम्ही रोमन मराठीत लिहिलेला मजकूर पेस्ट करून "पूर्ण इंग्रजी मजकूर बदला" बटणावर क्लिक करून एका क्षणात देवनागरीत बदलू शकता.',
        },
        {
          q: 'मी टाईप केलेला मजकूर सर्व्हरवर सेव्ह होतो का?',
          a: 'नाही. संपूर्ण टायपिंग व शब्द मोजणी तुमच्याच ब्राउझरमध्ये होते; कोणताही मजकूर सर्व्हरवर जात नाही.',
        },
      ],
    },
    hi: {
      howToTitle: 'वर्ड काउंटर व मराठी/हिंदी टाइपिंग पैड का उपयोग कैसे करें?',
      steps: [
        'ऊपर से English, मराठी (English → मराठी) या हिंदी (English → हिंदी) मोड चुनें।',
        'बॉक्स में टेक्स्ट लिखें या पेस्ट करें और ऊपर रियल-टाइम शब्द, अक्षर, वाक्य और पैराग्राफ की संख्या देखें।',
        'मराठी या हिंदी मोड में अंग्रेजी अक्षरों से लिखें (जैसे "namaste bharat") और Space दबाएं — यह तुरंत देवनागरी में बदल जाएगा।',
        'आवश्यकतानुसार ऊपर दिए गए सुझाव या त्वरित देवनागरी अक्षर बटन (ळ, क्ष, ज्ञ, ।) का उपयोग करें।',
        'तैयार टेक्स्ट को "टेक्स्ट कॉपी करें" से कॉपी करें या .TXT फाइल के रूप में डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'अंग्रेजी से हिंदी और मराठी टाइपिंग (Transliteration) कैसे काम करती है?',
          a: 'आप बस बोलचाल की तरह अंग्रेजी अक्षरों में लिखें (जैसे "namaste", "bharat", "dhanyawad") और Space दबाएं, टूल उसे तुरंत शुद्ध देवनागरी में बदल देता है।',
        },
        {
          q: 'क्या वर्ड काउंटर हिंदी व मराठी के शब्द और वाक्य सही गिनता है?',
          a: 'हां! यह हिंदी, मराठी और अंग्रेजी शब्दों के साथ-साथ पूर्णविराम (।) और (.) से समाप्त होने वाले वाक्यों को भी सटीक गिनता है।',
        },
        {
          q: 'क्ष, ज्ञ, श्र और ळ जैसे अक्षर कैसे टाइप करें?',
          a: 'क्ष के लिए "ksh", ज्ञ के लिए "dny" या "gya", श्र के लिए "shr", और ळ के लिए "L" लिखें या ऊपर दिए गए त्वरित अक्षर बटनों पर क्लिक करें।',
        },
        {
          q: 'क्या पेस्ट किए गए पूरे पैराग्राफ को एक साथ हिंदी/मराठी में बदला जा सकता है?',
          a: 'जी हां! अंग्रेजी लिपि में लिखा पैराग्राफ पेस्ट करके "पूरा अंग्रेजी टेक्स्ट बदलें" पर क्लिक करें।',
        },
        {
          q: 'क्या मेरा लिखा हुआ टेक्स्ट किसी सर्वर पर भेजा जाता है?',
          a: 'नहीं। यह टूल १००% आपके ब्राउज़र के भीतर चलता है और आपका कोई भी डेटा कहीं अपलोड नहीं होता।',
        },
      ],
    },
  },
  '/watermark-adder': {
    en: {
      howToTitle: 'How to Add a Watermark on Image, PDF & Video',
      steps: [
        'Choose Image, PDF, or Video mode at the top of the Watermark Adder workspace.',
        'Upload your photo (JPG, PNG, WebP), multi-page PDF document, or video file (MP4, WebM, MOV).',
        'Select Custom Text or upload a transparent Logo watermark, then adjust placement, size, opacity, rotation, and color.',
        'Inspect the live watermark preview on the right to verify alignment and contrast.',
        IS_FREE_PROMO_ACTIVE
          ? 'Click Apply Watermark & Download to export your protected file instantly for free.'
          : 'Unlock SadhanBox Pro Pass and click Apply Watermark & Download to save your protected file.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'Is the Image, PDF & Video Watermark Adder free to use?'
            : 'Is Watermark Adder a paid Pro tool?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'Yes! All Watermark Adder features—including image, multi-page PDF, and video watermarking—are 100% free with no login or extra SadhanBox watermarks.'
            : 'Yes, Watermark Adder is part of SadhanBox Pro Pass (₹49 for 30 days or ₹299 for 1 year). You can preview watermarks freely and unlock Pro anytime to export watermarked images, PDFs, and videos.',
        },
        {
          q: 'Are my photos, PDFs, or videos uploaded to any server?',
          a: 'No. All image, PDF, and video watermarking happens 100% locally inside your browser so your private files never leave your device.',
        },
        {
          q: 'Can I add Marathi or Hindi text watermarks to a PDF?',
          a: 'Yes! You can type custom watermarks in English, Marathi, Hindi, or any Unicode script and apply them cleanly across every page of your PDF.',
        },
        {
          q: 'Can I use my own brand logo as a watermark?',
          a: 'Yes, switch to Logo / Image mode, upload a PNG or JPG logo, and adjust its scale, opacity, rotation, and placement.',
        },
        {
          q: 'How does video watermarking work in the browser?',
          a: 'The tool composites your custom watermark over every frame of the uploaded video using HTML5 Canvas and exports a downloadable video file directly on your device.',
        },
      ],
    },
    mr: {
      howToTitle: 'फोटो, PDF आणि व्हिडिओवर वॉटरमार्क कसा लावावा?',
      steps: [
        'वरच्या टॅबमधून Image, PDF किंवा Video पर्याय निवडा.',
        'तुमचा फोटो (JPG/PNG/WebP), PDF दस्तऐवज किंवा व्हिडिओ फाईल (MP4/WebM/MOV) अपलोड करा.',
        'कस्टम मजकूर किंवा तुमचा लोगो निवडा आणि स्थान, आकार, पारदर्शकता (Opacity), कोन आणि रंग सेट करा.',
        'उजव्या बाजूच्या लाइव्ह प्रिव्ह्यूमध्ये वॉटरमार्क कसा दिसतो ते तपासा.',
        IS_FREE_PROMO_ACTIVE
          ? '"वॉटरमार्क लावा व डाउनलोड करा" बटणावर क्लिक करून तुमची फाईल मोफत सेव्ह करा.'
          : 'SadhanBox Pro अनलॉक करून "वॉटरमार्क लावा व डाउनलोड करा" बटणावर क्लिक करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'वॉटरमार्क ॲडर टूल पूर्णपणे मोफत आहे का?'
            : 'वॉटरमार्क ॲडर हे पेड (Pro) टूल आहे का?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'होय! फोटो, PDF आणि व्हिडिओवर कस्टम वॉटरमार्क लावण्याची व डाउनलोड करण्याची संपूर्ण सुविधा १००% मोफत आहे.'
            : 'होय, हे टूल SadhanBox Pro Pass (३० दिवसांसाठी ₹49 किंवा १ वर्षासाठी ₹299) अंतर्गत उपलब्ध आहे. तुम्ही प्रिव्ह्यू तपासू शकता आणि Pro अनलॉक करून डाउनलोड करू शकता.',
        },
        {
          q: 'माझे फोटो, PDF किंवा व्हिडिओ सर्व्हरवर अपलोड होतात का?',
          a: 'नाही. संपूर्ण प्रक्रिया १००% तुमच्याच ब्राउझरमध्ये होते, त्यामुळे तुमच्या खाजगी फाईल्स सुरक्षित राहतात.',
        },
        {
          q: 'PDF वर मराठी किंवा हिंदी भाषेत वॉटरमार्क टाकता येतो का?',
          a: 'होय! तुम्ही मराठी, हिंदी किंवा इंग्रजीमध्ये हवा तो मजकूर लिहून सर्व PDF पानांवर वॉटरमार्क लावू शकता.',
        },
        {
          q: 'मी स्वतःचा लोगो वॉटरमार्क म्हणून वापरू शकतो का?',
          a: 'होय, "लोगो / फोटो" पर्याय निवडून तुमचा PNG किंवा JPG लोगो अपलोड करा आणि त्याचा आकार व पारदर्शकता सेट करा.',
        },
        {
          q: 'ब्राउझरमध्ये व्हिडिओवर वॉटरमार्क कसा लागतो?',
          a: 'ब्राउझरमधील Canvas आणि मीडिया एक्सपोर्ट तंत्रज्ञानाद्वारे प्रत्येक व्हिडिओ फ्रेमवर वॉटरमार्क लावून नवीन व्हिडिओ फाईल तयार केली जाते.',
        },
      ],
    },
    hi: {
      howToTitle: 'इमेज, PDF और वीडियो पर वॉटरमार्क कैसे लगाएं?',
      steps: [
        'ऊपर दिए गए टैब में से Image, PDF या Video विकल्प चुनें।',
        'अपनी फोटो (JPG/PNG/WebP), PDF फाइल या वीडियो फाइल (MP4/WebM/MOV) अपलोड करें।',
        'कस्टम टेक्स्ट या अपना लोगो चुनें और प्लेसमेंट, आकार, पारदर्शिता (Opacity), रोटेशन व रंग सेट करें।',
        'दाईं ओर लाइव प्रीव्यू में अपना वॉटरमार्क जांचें।',
        IS_FREE_PROMO_ACTIVE
          ? '"वॉटरमार्क लगाएं और डाउनलोड करें" पर क्लिक करके तुरंत मुफ्त फाइल सेव करें।'
          : 'SadhanBox Pro अनलॉक करके "वॉटरमार्क लगाएं और डाउनलोड करें" पर क्लिक करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: IS_FREE_PROMO_ACTIVE
            ? 'क्या इमेज, PDF और वीडियो वॉटरमार्क ऐडर मुफ्त है?'
            : 'क्या वॉटरमार्क ऐडर एक पेड (Pro) टूल है?',
          a: IS_FREE_PROMO_ACTIVE
            ? 'जी हां! इमेज, मल्टी-पेज PDF और वीडियो पर कस्टम टेक्स्ट या लोगो वॉटरमार्क जोड़ना और डाउनलोड करना १००% मुफ्त है।'
            : 'जी हां, यह SadhanBox Pro Pass (३० दिनों के लिए ₹49 या १ वर्ष के लिए ₹299) का हिस्सा है। आप लाइव प्रीव्यू देख सकते हैं और Pro अनलॉक करके फाइल डाउनलोड कर सकते हैं।',
        },
        {
          q: 'क्या मेरी फोटो, PDF या वीडियो किसी सर्वर पर अपलोड होते हैं?',
          a: 'नहीं। पूरी प्रक्रिया १००% आपके ब्राउज़र में चलती है और आपकी कोई भी फाइल आपके डिवाइस से बाहर नहीं जाती।',
        },
        {
          q: 'क्या PDF पर हिंदी या मराठी में वॉटरमार्क लगाया जा सकता है?',
          a: 'हां! आप हिंदी, मराठी या अंग्रेजी में किसी भी टेक्स्ट का वॉटरमार्क अपनी PDF के सभी पेजों पर लगा सकते हैं।',
        },
        {
          q: 'क्या मैं अपने ब्रांड का लोगो वॉटरमार्क के रूप में इस्तेमाल कर सकता हूं?',
          a: 'जी हां, "लोगो / इमेज" मोड चुनकर अपना PNG या JPG लोगो अपलोड करें और उसका आकार व पारदर्शिता सेट करें।',
        },
        {
          q: 'ब्राउज़र में वीडियो पर वॉटरमार्क कैसे जुड़ता है?',
          a: 'यह टूल ब्राउज़र के अंदर ही वीडियो के हर फ्रेम पर आपका वॉटरमार्क जोड़कर डाउनलोड करने योग्य वीडियो फाइल तैयार करता है।',
        },
      ],
    },
  },
  '/pdf-compressor': {
    en: {
      howToTitle: 'How to Compress PDF Size Online',
      steps: [
        'Upload your PDF document from your phone or computer.',
        'Pick a preset limit (100 KB, 200 KB, 500 KB, 1 MB) or enter any custom KB size.',
        'Click "Compress PDF" so your browser optimizes page resolution and compression automatically.',
        'Review the original vs compressed file size and percentage saved.',
        'Click "Download Compressed PDF" to save the smaller file immediately.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are my PDF files uploaded to any external server?',
          a: 'No. Compression runs 100% locally inside your browser so marksheets, certificates, and IDs remain private.',
        },
        {
          q: 'Can I compress a PDF strictly under 200 KB for government forms?',
          a: 'Yes! Select 200 KB (or type any KB number) and the compressor automatically tunes quality to fit cleanly under your limit.',
        },
        {
          q: 'Why can a 20-page PDF not fit under 50 KB?',
          a: 'Each page requires minimum readable pixels; if a strict KB limit cannot be reached cleanly, the tool delivers the smallest readable PDF possible.',
        },
        {
          q: 'Does PDF compression work on mobile phones?',
          a: 'Yes, it works smoothly on Android Chrome, iOS Safari, and desktop browsers with zero app installation.',
        },
        {
          q: 'Is PDF Compressor free to use?',
          a: 'Yes, compressing PDFs on SadhanBox is completely free for everyday use.',
        },
      ],
    },
    mr: {
      howToTitle: 'PDF ची साईज KB मध्ये कशी कमी करावी?',
      steps: [
        'तुमच्या मोबाईल किंवा कॉम्प्युटरवरून PDF फाईल निवडा.',
        '100 KB, 200 KB, 500 KB पैकी पर्याय निवडा किंवा हवी ती कस्टम KB संख्या टाका.',
        '"PDF कॉम्प्रेस करा" बटणावर क्लिक करा.',
        'मूळ साईज आणि कमी झालेली साईज तपासा.',
        '"कॉम्प्रेस PDF डाउनलोड करा" वर क्लिक करून फाईल सेव्ह करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'माझी PDF कागदपत्रे सर्व्हरवर अपलोड होतात का?',
          a: 'नाही. संपूर्ण PDF कॉम्प्रेशन प्रक्रिया तुमच्याच ब्राउझरमध्ये होते, त्यामुळे कोणतीही फाईल बाहेर जात नाही.',
        },
        {
          q: 'सरकारी फॉर्मसाठी PDF २०० KB पेक्षा लहान होते का?',
          a: 'होय! २०० KB किंवा हवा तो आकडा निवडल्यास टूल आपोआप योग्य गुणवत्ता सेट करून साईज कमी करते.',
        },
        {
          q: 'खूप जास्त पाने असलेली PDF खूप लहान KB मध्ये का येत नाही?',
          a: 'प्रत्येक पानातील अक्षरे वाचता येण्यासाठी किमान गुणवत्ता लागते; त्यामुळे वाचण्यायोग्य राहील अशी सर्वात लहान साईज तयार केली जाते.',
        },
        {
          q: 'हे टूल मोबाईलवर चालते का?',
          a: 'होय, अँड्रॉइड, आयफोन आणि संगणकावरील ब्राउझरवर कोणतेही अ‍ॅप न घेता हे सहज चालते.',
        },
        {
          q: 'PDF कॉम्प्रेसर वापरण्यासाठी पैसे लागतात का?',
          a: 'नाही, हे टूल रोजच्या वापरासाठी पूर्णपणे मोफत आहे.',
        },
      ],
    },
    hi: {
      howToTitle: 'PDF फाइल की साइज KB में कम कैसे करें?',
      steps: [
        'अपने फोन या कंप्यूटर से PDF फाइल चुनें।',
        '100 KB, 200 KB, 500 KB या अपनी जरूरत के अनुसार कस्टम KB लिखें।',
        '"PDF कंप्रेस करें" बटन पर क्लिक करें।',
        'मूल साइज और कम हुई नई साइज की तुलना देखें।',
        '"कंप्रेस PDF डाउनलोड करें" पर क्लिक करके फाइल सेव करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मेरी PDF फाइलें किसी सर्वर पर भेजी जाती हैं?',
          a: 'नहीं। पूरी प्रक्रिया १००% आपके ब्राउज़र के भीतर होती है, इसलिए आपके दस्तावेज सुरक्षित रहते हैं।',
        },
        {
          q: 'क्या सरकारी फॉर्म के लिए PDF 200 KB के अंदर बन जाती है?',
          a: 'हां! 200 KB चुनने पर टूल अपने आप क्वालिटी एडजस्ट करके फाइल को तय सीमा के भीतर लाता है।',
        },
        {
          q: 'बहुत अधिक पेजों वाली PDF बहुत कम KB में क्यों नहीं आती?',
          a: 'हर पेज को पढ़ने योग्य रखने के लिए न्यूनतम पिक्सेल जरूरी होते हैं, इसलिए सबसे छोटा पठनीय PDF तैयार किया जाता है।',
        },
        {
          q: 'क्या यह टूल मोबाइल पर काम करता है?',
          a: 'हां, यह मोबाइल और डेस्कटॉप दोनों ब्राउज़र पर बिना किसी ऐप के चलता है।',
        },
        {
          q: 'क्या PDF कंप्रेसर मुफ्त है?',
          a: 'जी हां, दैनिक उपयोग के लिए यह पूरी तरह मुफ्त है।',
        },
      ],
    },
  },
  '/id-card-print': {
    en: {
      howToTitle: 'How to Print Aadhaar or PAN Front & Back on One A4 Sheet',
      steps: [
        'Upload the Front side photo of your Aadhaar, PAN, or Voter ID card.',
        'Upload the Back side photo (optional).',
        'Use the Crop and Rotate buttons on each side to straighten tilted card photos cleanly.',
        'Choose Side-by-Side or Top & Bottom layout, and select 1, 2, or 4 copies per A4 page.',
        'Download the ready-to-print A4 PDF or A4 JPG.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Is my Aadhaar or PAN photo uploaded to any server?',
          a: 'Never. All cropping, contrast enhancement, and A4 PDF creation run strictly inside your browser.',
        },
        {
          q: 'Are the cards sized accurately for standard ID card printing?',
          a: 'Yes, cards are placed cleanly at standard ID proportions on an A4 (210 × 297 mm) sheet with optional cutting lines.',
        },
        {
          q: 'Can I fix tilted or upside-down card photos?',
          a: 'Yes! Click Crop or Rotate 90° directly under the Front or Back preview to straighten your card before printing.',
        },
        {
          q: 'Can I print multiple copies on one A4 page?',
          a: 'Yes, choose 1, 2, or 4 copies to save paper at home or at a print/CSC shop.',
        },
        {
          q: 'What does the text sharpness option do?',
          a: 'It boosts contrast and brightness slightly so dark mobile photos of Aadhaar or PAN cards print crisply.',
        },
      ],
    },
    mr: {
      howToTitle: 'आधार किंवा पॅन कार्ड दोन्ही बाजू एकाच A4 पानावर कशा बसवाव्यात?',
      steps: [
        'कार्डची पुढची बाजू (Front) अपलोड करा.',
        'कार्डची मागची बाजू (Back) अपलोड करा.',
        'फोटो वाकडा असल्यास क्रॉप आणि ९०° रोटेट बटणाने सरळ व स्वच्छ करून घ्या.',
        'शेजारी-शेजारी किंवा वर-खाली मांडणी निवडा आणि A4 पानावर १, २ किंवा ४ प्रती ठरवा.',
        '"A4 PDF डाउनलोड करा" किंवा "A4 JPG डाउनलोड करा" वर क्लिक करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'माझे आधार किंवा पॅन कार्ड फोटो सर्व्हरवर सेव्ह होतात का?',
          a: 'नाही. संपूर्ण काम थेट तुमच्या ब्राउझरमध्ये होते; तुमचे ओळखपत्र फोटो कुठेही अपलोड केले जात नाहीत.',
        },
        {
          q: 'यामध्ये कार्डचा आकार प्रिंटिंगसाठी अचूक येतो का?',
          a: 'होय, A4 (२१० × २९७ मिमी) पानावर मानक ID कार्ड आकारात आणि कटिंग बॉर्डरसह शीट तयार होते.',
        },
        {
          q: 'तिरपा आलेला फोटो सरळ व क्रॉप करता येतो का?',
          a: 'होय! प्रत्येक बाजूखालील क्रॉप आणि ९०° रोटेट बटणांनी तुम्ही फोटो अचूक कापून सरळ करू शकता.',
        },
        {
          q: 'एकाच पानावर एकापेक्षा जास्त प्रती काढता येतात का?',
          a: 'होय, १, २ किंवा ४ प्रती निवडून तुम्ही एकाच A4 कागदावर अनेक प्रती प्रिंट करू शकता.',
        },
        {
          q: '"मजकूर स्पष्ट करा" पर्यायाचा काय फायदा होतो?',
          a: 'मोबाईलने काढलेल्या काळपट फोटोतील अक्षरे अधिक स्पष्ट व वाचण्यायोग्य होण्यास मदत होते.',
        },
      ],
    },
    hi: {
      howToTitle: 'आधार या पैन कार्ड के दोनों तरफ एक ही A4 पेज पर कैसे प्रिंट करें?',
      steps: [
        'अपने कार्ड की आगे की फोटो (Front) अपलोड करें।',
        'कार्ड की पीछे की फोटो (Back) अपलोड करें।',
        'यदि फोटो टेढ़ी है तो क्रॉप और 90° रोटेट बटन से उसे सीधा व साफ करें।',
        'अगल-बगल या ऊपर-नीचे लेआउट और 1, 2 या 4 कॉपियां चुनें।',
        '"A4 PDF डाउनलोड करें" या "A4 JPG डाउनलोड करें" पर क्लिक करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मेरा आधार या पैन फोटो किसी सर्वर पर अपलोड होता है?',
          a: 'बिल्कुल नहीं। सारी प्रोसेसिंग सीधे आपके ब्राउज़र में होती है और कोई फोटो बाहर नहीं जाती।',
        },
        {
          q: 'क्या कार्ड का प्रिंट साइज सही आता है?',
          a: 'हां, A4 (210 × 297 मिमी) शीट पर स्टैंडर्ड ID कार्ड साइज और कटिंग बॉर्डर के साथ प्रिंट फाइल बनती है।',
        },
        {
          q: 'क्या मैं टेढ़ी फोटो को क्रॉप या रोटेट कर सकता हूं?',
          a: 'हां, आगे व पीछे दोनों फोटो के नीचे क्रॉप और 90° रोटेट बटन दिए गए हैं।',
        },
        {
          q: 'क्या एक पेज पर एक से ज्यादा कॉपियां निकल सकती हैं?',
          a: 'हां, आप 1, 2 या 4 कॉपियां एक ही A4 शीट पर सेट कर सकते हैं।',
        },
        {
          q: 'टेक्स्ट स्पष्ट करने वाला विकल्प क्या करता है?',
          a: 'यह मोबाइल से ली गई कम रोशनी वाली फोटो का कंट्रास्ट बढ़ाकर अक्षरों को साफ दिखाता है।',
        },
      ],
    },
  },
  '/invitation-card-maker': {
    en: {
      howToTitle: 'How to Create Digital Wedding, Birthday & Festival Cards',
      steps: [
        'Choose your category: Wedding Invite, Birthday Invite, or Festival / Shop Offer Card.',
        'Pick one of the 6 color themes and select WhatsApp Card (4:5), Status (9:16), or Square (1:1).',
        'Edit names, date, venue, greeting message, and host details in any language.',
        'Optionally add a couple photo, portrait, or shop logo.',
        'Download crisp PNG or JPG and share directly on WhatsApp.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I write invitation cards in Marathi or Hindi?',
          a: 'Yes! All fields support Marathi, Hindi, and English fonts cleanly.',
        },
        {
          q: 'Which card size works best for WhatsApp Status?',
          a: 'Select "WhatsApp Status (9:16)" for full-screen mobile status stories, or 4:5 for group sharing.',
        },
        {
          q: 'Can shopkeepers create festival wishes and sale offer cards?',
          a: 'Yes! Switch to the Festival / Shop Card tab to add your shop name, discount details, and contact number.',
        },
        {
          q: 'Are my photos or family details uploaded anywhere?',
          a: 'No. The card is rendered inside your browser and downloaded straight to your device.',
        },
        {
          q: 'Is PNG or JPG better for sharing?',
          a: 'PNG gives ultra-sharp text edges, while JPG creates a slightly smaller file for fast WhatsApp forwarding.',
        },
      ],
    },
    mr: {
      howToTitle: 'मराठी डिजिटल निमंत्रण व सण कार्ड कसे बनवावे?',
      steps: [
        'लग्न निमंत्रण, वाढदिवस किंवा सण / दुकान ऑफर यापैकी प्रकार निवडा.',
        '६ आकर्षक थीम्सपैकी एक निवडा व WhatsApp कार्ड (4:5), स्टेटस (9:16) किंवा चौरस (1:1) आकार निवडा.',
        'शीर्षक, नावे, तारीख-वेळ, स्थळ आणि निमंत्रण संदेश तुमच्या भाषेत लिहा.',
        'ऐच्छिक असल्यास वर-वधू, व्यक्तीचा फोटो किंवा दुकानाचा लोगो जोडा.',
        'PNG किंवा JPG डाउनलोड करून थेट WhatsApp वर शेअर करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'लग्न निमंत्रण कार्ड मराठी किंवा हिंदीत बनवता येते का?',
          a: 'होय! मराठी, हिंदी आणि इंग्रजी तिन्ही भाषांत तुम्ही सुबक कार्ड बनवू शकता.',
        },
        {
          q: 'WhatsApp स्टेटससाठी कोणता आकार निवडावा?',
          a: 'फुल-स्क्रीन स्टेटससाठी "WhatsApp स्टेटस (9:16)" आणि ग्रुपवर पाठवण्यासाठी "4:5" आकार उत्तम आहे.',
        },
        {
          q: 'दुकानदारांसाठी सणांच्या शुभेच्छा व ऑफर कार्ड बनवता येते का?',
          a: 'होय! "सण / दुकान ऑफर" टॅब निवडून तुम्ही दुकानाचे नाव, ऑफर आणि संपर्क क्रमांकासह कार्ड बनवू शकता.',
        },
        {
          q: 'माझा फोटो किंवा कौटुंबिक माहिती सर्व्हरवर जाते का?',
          a: 'नाही, कार्ड थेट तुमच्या ब्राउझरमध्ये तयार होते आणि तुमच्या फोनवर सेव्ह होते.',
        },
        {
          q: 'PNG आणि JPG मध्ये कोणता फॉरमॅट चांगला आहे?',
          a: 'अतिशय स्पष्ट अक्षरांसाठी PNG किंवा जलद WhatsApp फॉरवर्डसाठी JPG वापरू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'डिजिटल शादी, जन्मदिन और त्यौहार कार्ड कैसे बनाएं?',
      steps: [
        'शादी निमंत्रण, जन्मदिन या त्यौहार / दुकान ऑफर टैब चुनें।',
        '६ थीम में से एक चुनें और WhatsApp कार्ड (4:5), स्टेटस (9:16) या चौकोर (1:1) साइज सेट करें।',
        'नाम, तारीख-समय, पता और शुभ संदेश अपनी भाषा में लिखें।',
        'चाहें तो अपनी फोटो या दुकान का लोगो भी जोड़ें।',
        'PNG या JPG डाउनलोड करें और सीधे WhatsApp पर भेजें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मैं हिंदी या मराठी में निमंत्रण कार्ड बना सकता हूं?',
          a: 'जी हां! सभी बॉक्स हिंदी, मराठी और अंग्रेजी टेक्स्ट को पूरी तरह सपोर्ट करते हैं।',
        },
        {
          q: 'WhatsApp स्टेटस के लिए कौन-सा साइज सही है?',
          a: 'फुल-स्क्रीन स्टेटस के लिए 9:16 और ग्रुप में भेजने के लिए 4:5 साइज सबसे बढ़िया है।',
        },
        {
          q: 'क्या दुकानदार त्यौहार शुभकामना और सेल ऑफर कार्ड बना सकते हैं?',
          a: 'हां! "त्यौहार / दुकान कार्ड" चुनकर अपनी दुकान का नाम, ऑफर व नंबर जोड़ सकते हैं।',
        },
        {
          q: 'क्या मेरी फोटो किसी सर्वर पर अपलोड होती है?',
          a: 'नहीं, कार्ड पूरी तरह आपके ब्राउज़र में बनता है और सीधे आपके डिवाइस पर सेव होता है।',
        },
        {
          q: 'PNG और JPG में क्या चुनें?',
          a: 'सबसे साफ टेक्स्ट के लिए PNG और हल्की फाइल के लिए JPG डाउनलोड करें।',
        },
      ],
    },
  },
  '/gst-invoice-maker': {
    en: {
      howToTitle: 'How to Create a GST Tax Invoice or Quotation PDF',
      steps: [
        'Choose Tax Invoice (GST Bill) or Quotation / Estimate at the top.',
        'Enter your business name, optional GSTIN, address, and optional company logo.',
        'Fill in customer Bill To details, invoice number, and tax mode (CGST+SGST, IGST, or No GST).',
        'Add line items with HSN code, quantity, rate, and GST slab (0% to 28%).',
        'Check the live A4 preview and click Download A4 PDF.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are GST totals and Amount in Words calculated automatically?',
          a: 'Yes! CGST/SGST or IGST amounts, grand total, and Indian Rupee words update live as you type.',
        },
        {
          q: 'Can small businesses without GSTIN also make simple bills or estimates?',
          a: 'Yes, choose "No GST / Simple Bill" or leave GSTIN blank to generate clean bills or quotations.',
        },
        {
          q: 'Is my business or customer billing data stored on any server?',
          a: 'No. Everything runs inside your browser with zero server uploads.',
        },
        {
          q: 'Can I add my business logo to the invoice?',
          a: 'Yes, click "Add Logo" in the business details section to display your brand logo on the A4 PDF.',
        },
        {
          q: 'Does it export a standard A4 printable PDF?',
          a: 'Yes, clicking Download A4 PDF exports a clean, ready-to-print A4 invoice or quotation.',
        },
      ],
    },
    mr: {
      howToTitle: 'GST बिल (Invoice) किंवा कोटेशन PDF कसे बनवावे?',
      steps: [
        'वरून "GST टॅक्स बिल" किंवा "अंदाजपत्रक (Quotation)" पर्याय निवडा.',
        'तुमच्या दुकानाचे/कंपनीचे नाव, पत्ता, GSTIN (असल्यास) आणि लोगो जोडा.',
        'ग्राहकाचे नाव, पत्ता, बिल क्रमांक आणि कर प्रकार (CGST+SGST, IGST किंवा विना-GST) निवडा.',
        'वस्तूंची यादी, HSN कोड, नग, दर आणि GST % भरा.',
        'लाइव्ह A4 प्रिव्ह्यू पाहून त्वरित PDF डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'GST आणि अक्षरी रक्कम आपोआप मोजली जाते का?',
          a: 'होय! वस्तूंचे दर व GST टक्केवारी टाकताच एकूण रक्कम, CGST/SGST किंवा IGST आणि अक्षरी रक्कम आपोआप तयार होते.',
        },
        {
          q: 'GST नंबर नसलेले लहान दुकानदार साधे बिल किंवा कोटेशन बनवू शकतात का?',
          a: 'होय, "विना-GST साधे बिल" पर्याय निवडून आणि GSTIN रिकामा ठेवून तुम्ही साधे बिल किंवा अंदाजपत्रक बनवू शकता.',
        },
        {
          q: 'माझ्या ग्राहकांची किंवा व्यवसायाची माहिती सर्व्हरवर सेव्ह होते का?',
          a: 'नाही, सर्व माहिती केवळ तुमच्या ब्राउझरमध्ये राहते व बाहेर पाठवली जात नाही.',
        },
        {
          q: 'बिलावर दुकानाचा लोगो लावता येतो का?',
          a: 'होय, "लोगो जोडा" बटणावरून तुम्ही तुमचा लोगो बिलाच्या वरच्या बाजूला लावू शकता.',
        },
        {
          q: 'डाउनलोड केलेले बिल A4 कागदावर प्रिंट करता येते का?',
          a: 'होय, हे टूल मानक A4 आकारात प्रिंट-रेडी PDF तयार करते.',
        },
      ],
    },
    hi: {
      howToTitle: 'GST टैक्स बिल (Invoice) या कोटेशन PDF कैसे बनाएं?',
      steps: [
        'ऊपर से "GST टैक्स बिल" या "कोटेशन / एस्टीमेट" चुनें।',
        'अपनी दुकान/कंपनी का नाम, पता, GSTIN (वैकल्पिक) और लोगो जोड़ें।',
        'ग्राहक का नाम, पता, बिल नंबर और टैक्स प्रकार (CGST+SGST, IGST या बिना GST) चुनें।',
        'सामान का विवरण, HSN, मात्रा, दर और GST % दर्ज करें।',
        'लाइव A4 प्रिव्यू जांचें और तुरंत A4 PDF डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या GST और शब्दों में राशि अपने आप कैलकुलेट होती है?',
          a: 'हां! मात्रा, दर और GST % लिखते ही CGST/SGST या IGST और कुल राशि शब्दों में अपने आप अपडेट होती है।',
        },
        {
          q: 'क्या बिना GSTIN वाले छोटे दुकानदार भी बिल या कोटेशन बना सकते हैं?',
          a: 'हां, "बिना GST सरल बिल" चुनें और GSTIN खाली छोड़कर साफ बिल या कोटेशन बनाएं।',
        },
        {
          q: 'क्या मेरी बिलिंग जानकारी किसी सर्वर पर जाती है?',
          a: 'नहीं, सब कुछ सीधे आपके ब्राउज़र में चलता है और कोई डेटा बाहर नहीं जाता।',
        },
        {
          q: 'क्या बिल पर अपनी दुकान का लोगो लगा सकते हैं?',
          a: 'हां, "लोगो जोड़ें" बटन से आप अपना लोगो ऊपर हेडर में लगा सकते हैं।',
        },
        {
          q: 'क्या यह मानक A4 प्रिंट साइज में PDF देता है?',
          a: 'हां, डाउनलोड की गई PDF मानक A4 प्रिंट-रेडी होती है।',
        },
      ],
    },
  },
  '/pdf-to-jpg-scanner': {
    en: {
      howToTitle: 'How to Convert PDF to JPG or Clean Scanned Document Photos',
      steps: [
        'Switch between PDF to JPG and Document Scan Cleaner tabs at the top.',
        'In PDF to JPG, upload a PDF and pick Standard (150 DPI) or High (250 DPI) to download individual or all page JPGs.',
        'In Document Scan Cleaner, upload any shadowed document photo from your phone camera.',
        'Crop and rotate edges cleanly, choose Magic White Scan or B&W Sharp Text, and adjust contrast if needed.',
        'Save your cleaned document as a crisp JPG or A4 PDF.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I convert a multi-page PDF into separate JPG images?',
          a: 'Yes! Every page is rendered cleanly in your browser and you can download single pages or all pages.',
        },
        {
          q: 'How does Magic White Scan clean dark phone photos?',
          a: 'It brightens shadowed gray paper backgrounds toward pure white while keeping handwritten or printed ink crisp.',
        },
        {
          q: 'Can I crop and rotate a tilted photo before saving?',
          a: 'Yes, use the built-in Crop and Rotate 90° tools right above the preview.',
        },
        {
          q: 'Are my confidential PDFs and documents uploaded anywhere?',
          a: 'No. Both PDF-to-JPG conversion and document scan cleaning run 100% inside your browser.',
        },
        {
          q: 'Can I export the cleaned scan directly as an A4 PDF?',
          a: 'Yes! Click "Save as A4 PDF" to download a printable A4 PDF immediately.',
        },
      ],
    },
    mr: {
      howToTitle: 'PDF चे JPG फोटो कसे बनवावेत किंवा डॉक्युमेंट फोटो स्वच्छ कसा करावा?',
      steps: [
        'वरून "PDF ते JPG" किंवा "डॉक्युमेंट स्कॅन क्लीनर" टॅब निवडा.',
        'PDF ते JPG मध्ये PDF अपलोड करून 150/250 DPI मध्ये प्रत्येक पानाचा किंवा सर्व पानांचा JPG डाउनलोड करा.',
        'डॉक्युमेंट स्कॅन क्लीनरमध्ये मोबाईलने काढलेला सावली असलेला फोटो निवडा.',
        'क्रॉप आणि ९०° रोटेट करून मॅजिक व्हाईट स्कॅन किंवा B&W फिल्टर निवडा.',
        'स्वच्छ केलेला फोटो JPG किंवा A4 PDF मध्ये सेव्ह करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'अनेक पाने असलेल्या PDF चे वेगवेगळे JPG फोटो होतात का?',
          a: 'होय! प्रत्येक पानाचा स्वतंत्र JPG तयार होतो आणि तुम्ही हवे ते पान किंवा सर्व पाने डाउनलोड करू शकता.',
        },
        {
          q: 'मॅजिक व्हाईट स्कॅन फोटो कसा स्वच्छ करतो?',
          a: 'तो काळपट व सावली असलेल्या कागदाचा रंग पांढरा स्वच्छ करतो आणि अक्षरे अधिक गडद व स्पष्ट ठेवतो.',
        },
        {
          q: 'फोटो वाकडा असल्यास क्रॉप आणि सरळ करता येतो का?',
          a: 'होय, प्रिव्ह्यूच्या वरच क्रॉप आणि ९०° रोटेट बटणे दिलेली आहेत.',
        },
        {
          q: 'माझी कागदपत्रे सर्व्हरवर अपलोड होतात का?',
          a: 'नाही. संपूर्ण प्रक्रिया १००% तुमच्या ब्राउझरमध्ये सुरक्षितपणे पार पडते.',
        },
        {
          q: 'स्वच्छ केलेल्या स्कॅनची थेट A4 PDF बनवता येते का?',
          a: 'होय! "A4 PDF सेव्ह करा" बटणाने तुम्ही लगेच प्रिंट-रेडी PDF डाउनलोड करू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'PDF को JPG में कैसे बदलें या डॉक्यूमेंट फोटो साफ स्कैन कैसे बनाएं?',
      steps: [
        'ऊपर से "PDF से JPG" या "डॉक्यूमेंट स्कैन क्लीनर" टैब चुनें।',
        'PDF से JPG में फाइल अपलोड करें और 150 या 250 DPI चुनकर हर पेज का JPG डाउनलोड करें।',
        'स्कैन क्लीनर में फोन कैमरे से ली गई परछाई वाली डॉक्यूमेंट फोटो अपलोड करें।',
        'क्रॉप व 90° रोटेट करके मैजिक व्हाइट स्कैन या B&W फिल्टर चुनें।',
        'साफ किए गए डॉक्यूमेंट को JPG या A4 PDF के रूप में सेव करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या कई पेजों वाली PDF से अलग-अलग JPG फोटो बन जाते हैं?',
          a: 'हां! हर पेज का अलग JPG बनता है जिसे आप एक-एक करके या एक साथ डाउनलोड कर सकते हैं।',
        },
        {
          q: 'मैजिक व्हाइट स्कैन धुंधली फोटो को कैसे साफ करता है?',
          a: 'यह ग्रे या परछाई वाले कागज को शुद्ध सफेद करता है और लिखे हुए टेक्स्ट को गहरा व साफ बनाए रखता है।',
        },
        {
          q: 'क्या सेव करने से पहले फोटो क्रॉप और रोटेट कर सकते हैं?',
          a: 'हां, ऊपर दिए गए क्रॉप और 90° रोटेट बटन से आप फोटो सही कर सकते हैं।',
        },
        {
          q: 'क्या मेरी फाइलें किसी सर्वर पर भेजी जाती हैं?',
          a: 'नहीं। दोनों टूल्स पूरी तरह आपके ब्राउज़र के भीतर सुरक्षित रूप से काम करते हैं।',
        },
        {
          q: 'क्या साफ की गई फोटो को सीधे A4 PDF में सेव कर सकते हैं?',
          a: 'हां! "A4 PDF सेव करें" बटन से तुरंत प्रिंट करने लायक A4 PDF डाउनलोड करें।',
        },
      ],
    },
  },
  '/visiting-card-maker': {
    en: {
      howToTitle: 'How to Create a Free Digital Visiting Card Online?',
      steps: [
        'Enter your name, designation, company or shop name, tagline, and contact details.',
        'Upload your profile photo or business logo with circular or square cropping.',
        'Choose from 8 modern templates and customize the accent color.',
        'Download your Interactive Clickable PDF, 1004×650 PNG image, or .vcf Contact file.',
      ],
      faqTitle: 'Frequently Asked Questions (FAQ)',
      faqs: [
        {
          q: 'How does a clickable PDF visiting card work?',
          a: 'When you download the Interactive PDF and share it on WhatsApp or email, recipients can tap directly on your phone number to call, tap the WhatsApp button to start a chat, or tap your address to open Google Maps.',
        },
        {
          q: 'Can I create a digital visiting card in Marathi, Hindi, or other Indian languages?',
          a: 'Yes. You can type your name, shop name, and services in English, Marathi (मराठी), Hindi (हिंदी), Gujarati, Tamil, Telugu, or any Indian language, and it will render clearly in the downloaded PDF and PNG.',
        },
        {
          q: 'What is the vCard QR code on the visiting card?',
          a: 'The tool automatically generates a scannable vCard QR code from your details. When someone scans it with their phone camera, your name, phone number, email, and company are instantly ready to save in their contacts.',
        },
        {
          q: 'Is my business data saved on SadhanBox servers?',
          a: 'No. Everything runs 100% inside your browser. Your contact details, logo, and UPI ID are never uploaded or stored on any server.',
        },
      ],
    },
    mr: {
      howToTitle: 'मोफत डिजिटल व्हिजिटिंग कार्ड ऑनलाइन कसे बनवावे?',
      steps: [
        'तुमचे नाव, पद, कंपनी किंवा दुकानाचे नाव, सेवा आणि संपर्क माहिती भरा.',
        'प्रोफाइल फोटो किंवा बिझनेस लोगो अपलोड करून गोलाकार किंवा चौकोनी आकारात क्रॉप करा.',
        '८ आधुनिक टेम्प्लेट्समधून डिझाईन निवडा आणि मुख्य रंग बदला.',
        'क्लिकेबल PDF, 1004×650 PNG फोटो किंवा .vcf कॉन्टॅक्ट फाईल डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न (FAQ)',
      faqs: [
        {
          q: 'क्लिकेबल PDF व्हिजिटिंग कार्ड कसे काम करते?',
          a: 'तुम्ही Interactive PDF डाउनलोड करून WhatsApp किंवा ईमेलवर शेअर केल्यास, समोरची व्यक्ती थेट तुमच्या फोन नंबरवर क्लिक करून कॉल करू शकते, WhatsApp बटणाने चॅट सुरू करू शकते किंवा पत्त्यावर टॅप करून Google Maps उघडू शकते.',
        },
        {
          q: 'मराठी, हिंदी किंवा इतर भारतीय भाषांमध्ये डिजिटल व्हिजिटिंग कार्ड बनवता येते का?',
          a: 'होय. तुम्ही तुमचे नाव, दुकानाचे नाव आणि सेवा इंग्रजी, मराठी, हिंदी, गुजराती, तमिळ, तेलुगू किंवा कोणत्याही भारतीय भाषेत टाईप करू शकता; डाउनलोड केलेल्या PDF आणि PNG मध्ये ते स्वच्छ दिसते.',
        },
        {
          q: 'व्हिजिटिंग कार्डवरील vCard QR कोड काय असतो?',
          a: 'हे टूल तुमच्या माहितीवरून आपोआप स्कॅन करता येणारा vCard QR कोड तयार करते. कोणीही फोन कॅमेऱ्याने तो स्कॅन केल्यास तुमचे नाव, नंबर, ईमेल आणि कंपनी थेट कॉन्टॅक्ट्समध्ये सेव्ह करण्यासाठी तयार होते.',
        },
        {
          q: 'माझी व्यवसायाची माहिती SadhanBox सर्व्हरवर सेव्ह होते का?',
          a: 'नाही. सर्व प्रक्रिया १००% तुमच्या ब्राउझरमध्ये होते. तुमचे संपर्क तपशील, लोगो किंवा UPI आयडी कोणत्याही सर्व्हरवर अपलोड किंवा साठवला जात नाही.',
        },
      ],
    },
    hi: {
      howToTitle: 'मुफ्त डिजिटल विजिटिंग कार्ड ऑनलाइन कैसे बनाएं?',
      steps: [
        'अपना नाम, पद, कंपनी या दुकान का नाम, सेवाएं और संपर्क विवरण दर्ज करें।',
        'प्रोफाइल फोटो या बिजनेस लोगो अपलोड करके गोल या चौकोर आकार में क्रॉप करें।',
        '8 प्रोफेशनल टेम्प्लेट्स में से चुनें और मनचाहा एक्सेंट रंग सेट करें।',
        'इंटरैक्टिव क्लिकेबल PDF, 1004×650 PNG इमेज या .vcf कॉन्टैक्ट फाइल डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
      faqs: [
        {
          q: 'क्लिकेबल PDF विजिटिंग कार्ड कैसे काम करता है?',
          a: 'जब आप Interactive PDF डाउनलोड करके WhatsApp या ईमेल पर शेयर करते हैं, तो प्राप्तकर्ता सीधे आपके फोन नंबर पर टैप करके कॉल कर सकता है, WhatsApp बटन से चैट शुरू कर सकता है या पते पर टैप करके Google Maps खोल सकता है।',
        },
        {
          q: 'क्या मैं मराठी, हिंदी या अन्य भारतीय भाषाओं में डिजिटल विजिटिंग कार्ड बना सकता हूँ?',
          a: 'जी हाँ। आप अपना नाम, दुकान का नाम और सेवाएं अंग्रेजी, मराठी, हिंदी, गुजराती, तमिल, तेलुगु या किसी भी भारतीय भाषा में टाइप कर सकते हैं, और यह डाउनलोड की गई PDF व PNG में साफ दिखता है।',
        },
        {
          q: 'विजिटिंग कार्ड पर vCard QR कोड क्या है?',
          a: 'यह टूल आपके विवरण से अपने आप स्कैन करने योग्य vCard QR कोड बनाता है। जब कोई इसे फोन कैमरे से स्कैन करता है, तो आपका नाम, फोन नंबर, ईमेल और कंपनी तुरंत उनके कॉन्टैक्ट्स में सेव होने के लिए तैयार हो जाती है।',
        },
        {
          q: 'क्या मेरा बिजनेस डेटा SadhanBox सर्वर पर सेव होता है?',
          a: 'नहीं। सब कुछ 100% आपके ब्राउज़र के अंदर चलता है। आपका संपर्क विवरण, लोगो और UPI आईडी कभी भी किसी सर्वर पर अपलोड या स्टोर नहीं होता।',
        },
      ],
    },
  },
  '/ai-video-studio': {
    en: {
      howToTitle: 'How to Use AI Video & Reels Studio',
      steps: [
        'Start immediately with 15 Free Demo Credits in the top Credit & Auth bar.',
        'Pick Text-to-Reel (AI रील मेकर) to write or auto-enhance your script, or Photo-to-Promo to upload 1–5 product photos.',
        'Choose your voiceover language (Marathi, Hindi, or Indian English), aspect ratio (9:16, 16:9, 1:1), or camera motion.',
        'Click Generate to watch the step-by-step progress bar and download your HD MP4 preview.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Do I need to pay or log in to use the other 20 SadhanBox tools?',
          a: 'No! All 20 browser-based SadhanBox tools (Biodata, Resume, Visiting Card, PDF Tools, Signature Resize, etc.) remain 100% free without login or credits.',
        },
        {
          q: 'How do Free Demo Credits work in AI Video & Reels Studio?',
          a: 'You start with 15 Free Demo Credits to preview Text-to-Reel (5 Credits Standard / 15 Credits Ultra 4K) and Photo-to-Promo (10 Credits) directly inside the workspace.',
        },
        {
          q: 'Which aspect ratios and regional languages are supported?',
          a: 'You can generate previews in 9:16 (Reels/Shorts), 16:9 (YouTube), and 1:1 (Square) with Marathi Female/Male, Hindi Female/Male, and Indian English voiceover options.',
        },
        {
          q: 'Can I buy additional credits with Indian Rupee UPI packs?',
          a: 'Yes! Click + Buy Credits to view Razorpay UPI-ready INR packs starting at ₹99 (50 Credits), ₹299 Creator Pro (200 Credits), and ₹799 Business Pack (600 Credits).',
        },
      ],
    },
    mr: {
      howToTitle: 'AI Video & Reels Studio कसे वापरावे?',
      steps: [
        'वरच्या बारमधील १५ मोफत डेमो क्रेडिट्ससह लगेच सुरुवात करा.',
        'Text-to-Reel (AI रील मेकर) किंवा १ ते ५ फोटोंसाठी Photo-to-Promo (जाहिरात व्हिडिओ) टॅब निवडा.',
        'मराठी, हिंदी किंवा इंग्रजी आवाज, 9:16 / 16:9 / 1:1 साईज किंवा कॅमेरा मोशन निवडा.',
        'Generate बटणावर क्लिक करून प्रोग्रेस बारसह लाइव्ह व्हिडिओ प्रिव्ह्यू पहा आणि HD MP4 डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'इतर २० SadhanBox टूल्ससाठी लॉगिन किंवा पैसे द्यावे लागतात का?',
          a: 'नाही! सध्याची सर्व २० ब्राउझर-आधारित साधने पूर्वीप्रमाणेच १००% मोफत आणि विना-लॉगिन उपलब्ध आहेत.',
        },
        {
          q: '15 Free Demo Credits कसे वापरता येतात?',
          a: 'तुम्हाला स्टुडिओमध्ये सुरुवातीला १५ मोफत डेमो क्रेडिट्स मिळतात, ज्यातून तुम्ही Standard (5 Credits), Photo-to-Promo (10 Credits) आणि Ultra 4K (15 Credits) प्रिव्ह्यू तपासू शकता.',
        },
        {
          q: 'कोणत्या भारतीय भाषा आणि साईज उपलब्ध आहेत?',
          a: 'मराठी (स्त्री/पुरुष), हिंदी (महिला/पुरुष) आणि भारतीय इंग्रजी तसेच 9:16 Reels, 16:9 YouTube आणि 1:1 पोस्ट फॉरमॅट उपलब्ध आहेत.',
        },
        {
          q: 'UPI द्वारे अधिक क्रेडिट्स कसे खरेदी करता येतील?',
          a: '+ Buy Credits बटणावर क्लिक करून ₹99 (50 Credits), ₹299 Creator Pro (200 Credits) आणि ₹799 Business Pack (600 Credits) निवडता येतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI Video & Reels Studio का उपयोग कैसे करें?',
      steps: [
        'शीर्ष बार में उपलब्ध 15 Free Demo Credits के साथ तुरंत शुरुआत करें।',
        'Text-to-Reel (AI रील मेकर) चुनकर स्क्रिप्ट लिखें या Photo-to-Promo में 1–5 फोटो अपलोड करें।',
        'मराठी, हिंदी या अंग्रेजी आवाज, 9:16 / 16:9 / 1:1 साइज या कैमरा मोशन चुनें।',
        'Generate पर क्लिक करें, प्रोग्रेस बार देखें और HD MP4 वीडियो प्रीव्यू डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या SadhanBox के बाकी 20 टूल्स के लिए लॉगिन या पेमेंट जरूरी है?',
          a: 'नहीं! सभी 20 ब्राउज़र-आधारित टूल्स पहले की तरह बिना लॉगिन और 100% मुफ्त रहेंगे।',
        },
        {
          q: '15 Free Demo Credits कैसे काम करते हैं?',
          a: 'स्टूडियो खोलते ही आपको 15 डेमो क्रेडिट्स मिलते हैं जिनसे आप Standard (5 Credits), Photo-to-Promo (10 Credits) और Ultra 4K (15 Credits) प्रीव्यू टेस्ट कर सकते हैं।',
        },
        {
          q: 'कौन-सी भाषाएँ और वीडियो साइज उपलब्ध हैं?',
          a: 'मराठी (महिला/पुरुष), हिंदी (महिला/पुरुष) और भारतीय अंग्रेजी के साथ 9:16, 16:9 और 1:1 फॉर्मेट उपलब्ध हैं।',
        },
        {
          q: 'क्या मैं ₹ INR UPI से क्रेडिट्स खरीद सकता हूँ?',
          a: 'हाँ! + Buy Credits पर क्लिक करके ₹99, ₹299 और ₹799 के Razorpay UPI पैक्स देख सकते हैं।',
        },
      ],
    },
  },
  '/ai-video-editor': {
    en: {
      howToTitle: 'How to Use the Browser AI Video Editor',
      steps: [
        'Upload an MP4, WebM, or MOV clip from your phone or computer—or click Try Sample Clip to test immediately.',
        'Use the Timeline & Trim sliders to set exact Start and End times and pick 9:16 Reels, 16:9 YouTube, or 1:1 Square crop.',
        'Switch to the Text tab to add animated Marathi, Hindi, or English captions, and mix optional MP3/WAV or built-in music in the Audio tab.',
        'Select 720p Fast or 1080p Full HD and click Export & Preview MP4 to render and download directly in your browser.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are my videos uploaded to any external server during editing?',
          a: 'No! All trimming, canvas cropping, text rendering, audio mixing, and MP4 encoding run 100% locally inside your browser using HTML5 Canvas and WebCodecs.',
        },
        {
          q: 'Can I convert a horizontal 16:9 video into 9:16 Instagram Reels or YouTube Shorts?',
          a: 'Yes! Choose 9:16 in the Crop tab and pick Blur Fit (stylish blurred backdrop) or Crop Fill with Zoom and Pan X/Y framing.',
        },
        {
          q: 'Does the editor support Marathi and Hindi Unicode text overlays?',
          a: 'Yes! You can add multiple timed text layers in English, Marathi (मराठी), or Hindi (हिंदी) with custom colors, backgrounds, and animations.',
        },
        {
          q: 'Is AI Video Editor free without a watermark?',
          a: 'Yes, AI Video Editor is 100% free with zero watermarks and no sign-up required.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI व्हिडिओ एडिटर कसा वापरावा?',
      steps: [
        'तुमच्या मोबाईल किंवा कॉम्प्युटरवरून MP4/WebM व्हिडिओ अपलोड करा किंवा लगेच तपासण्यासाठी Try Sample Clip दाबा.',
        'Timeline वरून Start व End वेळ (Trim) निवडा आणि Crop टॅबमधून 9:16 Reels, 16:9 YouTube किंवा 1:1 साईज सेट करा.',
        'Text टॅबमध्ये मराठी, हिंदी किंवा इंग्रजी कॅप्शन्स जोडा आणि Audio टॅबमध्ये पार्श्वसंगीत मिक्स करा.',
        '720p किंवा 1080p निवडून Export & Preview MP4 दाबा आणि थेट तुमच्या डिव्हाइसवर डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'माझा व्हिडिओ एडिट करताना सर्व्हरवर अपलोड होतो का?',
          a: 'नाही! ट्रिमिंग, क्रॉपिंग, टेक्स्ट ओव्हरले, ऑडिओ मिक्सिंग आणि MP4 एक्सपोर्ट ही सर्व प्रक्रिया १००% तुमच्या ब्राउझरमध्ये होते.',
        },
        {
          q: 'आडवा (16:9) व्हिडिओ 9:16 Reels साईजमध्ये कसा बदलायचा?',
          a: 'Crop टॅबमध्ये 9:16 निवडा आणि Blur Fit किंवा Crop Fill (Zoom व Pan) वापरून फ्रेम सेट करा.',
        },
        {
          q: 'मराठी व हिंदी टेक्स्ट व्हिडिओवर लिहिता येतो का?',
          a: 'होय! तुम्ही मराठी, हिंदी किंवा इंग्रजीत एकापेक्षा जास्त वेळेनुसार बदलणारे टेक्स्ट ओव्हरलेज रंग व ॲनिमेशनसह जोडू शकता.',
        },
        {
          q: 'व्हिडिओवर कोणताही वॉटरमार्क येतो का?',
          a: 'नाही, SadhanBox AI Video Editor पूर्णपणे मोफत आणि वॉटरमार्कशिवाय आहे.',
        },
      ],
    },
    hi: {
      howToTitle: 'ऑनलाइन AI वीडियो एडिटर का उपयोग कैसे करें?',
      steps: [
        'अपने फोन या कंप्यूटर से MP4/WebM वीडियो अपलोड करें या तुरंत टेस्ट करने के लिए Try Sample Clip पर क्लिक करें।',
        'Timeline से Start व End समय ट्रिम करें और Crop टैब में 9:16 Reels, 16:9 YouTube या 1:1 फॉर्मेट चुनें।',
        'Text टैब में मराठी, हिंदी या अंग्रेजी टेक्स्ट ओवरले जोड़ें और Audio टैब में बैकग्राउंड म्यूजिक मिक्स करें।',
        '720p या 1080p चुनकर Export & Preview MP4 दबाएं और ब्राउज़र में तैयार वीडियो डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या एडिटिंग के दौरान मेरा वीडियो किसी सर्वर पर अपलोड होता है?',
          a: 'नहीं! ट्रिमिंग, क्रॉपिंग, टेक्स्ट, ऑडियो मिक्स और MP4 एन्कोडिंग पूरी तरह आपके ब्राउज़र के अंदर लोकल चलती है।',
        },
        {
          q: 'क्या मैं 16:9 वीडियो को 9:16 Instagram Reels या Shorts में बदल सकता हूँ?',
          a: 'हाँ! Crop टैब में 9:16 चुनें और Blur Fit या Crop Fill के साथ Zoom/Pan एडजस्ट करें।',
        },
        {
          q: 'क्या मराठी और हिंदी टेक्स्ट ओवरले सपोर्टेड हैं?',
          a: 'हाँ, आप अंग्रेजी, हिंदी और मराठी में कस्टम रंग, बॉक्स व एनीमेशन के साथ मल्टीपल टाइम-बेस्ड टेक्स्ट लेयर जोड़ सकते हैं।',
        },
        {
          q: 'क्या एक्सपोर्ट किए गए वीडियो पर वॉटरमार्क आता है?',
          a: 'नहीं, यह टूल बिना किसी वॉटरमार्क और बिना लॉगिन के 100% मुफ्त है।',
        },
      ],
    },
  },
  '/ai-video-summarizer': {
    en: {
      howToTitle: 'How to Use AI Video Summarizer',
      steps: [
        'Paste a YouTube video link (youtube.com/watch?v=... or youtu.be/...) or paste any video transcript directly.',
        'Optionally upload an .srt, .vtt, or .txt subtitle/transcript file or click a built-in sample transcript.',
        'Choose your output focus (All 3 Languages, Marathi, Hindi, or English) and summary format (Study Notes, Quick Bullets, or Reels Hooks).',
        'Click "Generate AI Summary & Chapters" to get structured takeaways, clickable timestamps, and exportable Markdown/TXT notes.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can AI Video Summarizer generate Marathi and Hindi summaries for English YouTube videos?',
          a: 'Yes! Gemini AI reads the source transcript or YouTube captions in any language and produces natural, idiomatic summaries, takeaways, and chapters simultaneously in Marathi (मराठी), Hindi (हिंदी), and English.',
        },
        {
          q: 'What if a YouTube video has captions disabled or private restrictions?',
          a: 'If automatic YouTube captions are unavailable for a video, you can simply paste the transcript or upload an .srt / .vtt subtitle file to generate the complete AI summary.',
        },
        {
          q: 'Can I jump directly to YouTube timestamps from the generated chapters?',
          a: 'Yes! Whenever a YouTube URL is provided, every chapter badge displays an exact MM:SS timestamp linked directly to that moment on YouTube.',
        },
        {
          q: 'Can I download the video summary as study notes?',
          a: 'Yes, you can copy formatted notes with one click or download clean .MD (Markdown) and .TXT files for Notion, WhatsApp, or exam revision.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI व्हिडिओ समरायझर कसा वापरावा?',
      steps: [
        'कोणत्याही YouTube व्हिडिओची लिंक पेस्ट करा किंवा व्हिडिओचे ट्रान्सक्रिप्ट बॉक्समध्ये टाका.',
        'आवश्यक असल्यास .srt, .vtt किंवा .txt सबटायटल फाईल अपलोड करा किंवा सॅम्पल ट्रान्सक्रिप्ट वापरा.',
        'मराठी, हिंदी, इंग्रजी किंवा All 3 Languages निवडून Study Notes, Quick Bullets किंवा Reels Hooks निवडा.',
        '"Generate AI Summary & Chapters" दाबा आणि मुख्य मुद्दे, चॅप्टर्स व डाउनलोड करण्यायोग्य नोट्स मिळवा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'इंग्रजी YouTube व्हिडिओचा सारांश मराठी आणि हिंदीमध्ये मिळतो का?',
          a: 'होय! Gemini AI व्हिडिओच्या ट्रान्सक्रिप्टवरून मराठी (मराठी), हिंदी (हिंदी) आणि इंग्रजी या तिन्ही भाषांत सोपा आणि अचूक सारांश तयार करते.',
        },
        {
          q: 'जर एखाद्या YouTube व्हिडिओचे कॅप्शन (Subtitles) बंद असतील तर काय करावे?',
          a: 'जर व्हिडिओचे ऑटो-कॅप्शन उपलब्ध नसतील, तर तुम्ही ट्रान्सक्रिप्ट पेस्ट करू शकता किंवा .srt / .vtt फाईल अपलोड करून पूर्ण सारांश मिळवू शकता.',
        },
        {
          q: 'वेळेनुसार चॅप्टर्सवर क्लिक करून थेट त्या वेळेचा व्हिडिओ पाहता येतो का?',
          a: 'होय, YouTube लिंक दिली असल्यास प्रत्येक MM:SS टाइमस्टॅम्प बटणावर क्लिक करून तुम्ही थेट YouTube वर त्या भागापासून व्हिडिओ पाहू शकता.',
        },
        {
          q: 'तयार झालेला सारांश आणि नोट्स डाउनलोड करता येतात का?',
          a: 'होय, तुम्ही एका क्लिकवर सर्व नोट्स कॉपी करू शकता किंवा .MD आणि .TXT स्वरूपात फाईल डाउनलोड करू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI वीडियो समराइज़र का उपयोग कैसे करें?',
      steps: [
        'किसी भी YouTube वीडियो का लिंक पेस्ट करें या वीडियो का ट्रांसक्रिप्ट बॉक्स में डालें।',
        'चाहें तो .srt, .vtt या .txt सबटाइटल फाइल अपलोड करें या सैंपल ट्रांसक्रिप्ट लोड करें।',
        'मराठी, हिंदी, अंग्रेजी या All 3 Languages चुनें और Study Notes, Quick Bullets या Reels Hooks चुनें।',
        '"Generate AI Summary & Chapters" पर क्लिक करें और मुख्य बिंदु, टाइमस्टैम्प चैप्टर्स व नोट्स डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या अंग्रेजी YouTube वीडियो का सारांश हिंदी और मराठी में मिल सकता है?',
          a: 'हाँ! Gemini AI किसी भी भाषा के ट्रांसक्रिप्ट से हिंदी, मराठी और अंग्रेजी तीनों भाषाओं में प्राकृतिक और स्पष्ट सारांश, मुख्य बिंदु और चैप्टर्स तैयार करता है।',
        },
        {
          q: 'अगर किसी YouTube वीडियो में कैप्शन (Captions) बंद हों तो क्या करें?',
          a: 'यदि वीडियो के ऑटोमैटिक कैप्शन उपलब्ध नहीं हैं, तो आप ट्रांसक्रिप्ट पेस्ट कर सकते हैं या .srt / .vtt फाइल अपलोड करके पूरा AI सारांश प्राप्त कर सकते हैं।',
        },
        {
          q: 'क्या टाइमस्टैम्प चैप्टर्स से सीधे YouTube के उसी हिस्से पर जा सकते हैं?',
          a: 'हाँ, YouTube URL देने पर हर MM:SS चैप्टर बैज पर क्लिक करके आप सीधे YouTube में उस सटीक समय पर वीडियो खोल सकते हैं।',
        },
        {
          q: 'क्या मैं वीडियो सारांश को नोट्स के रूप में डाउनलोड कर सकता हूँ?',
          a: 'हाँ, आप एक क्लिक में सारांश कॉपी कर सकते हैं या .MD और .TXT फॉर्मेट में फाइल डाउनलोड कर सकते हैं।',
        },
      ],
    },
  },
  '/ai-faceless-video-maker': {
    en: {
      howToTitle: 'How to Create a Faceless Video with AI',
      steps: [
        'Enter your Reel or Shorts topic (or pick a Marathi, Hindi, or English starter preset) and choose your tone and voice narrator.',
        'Click "1-Click Auto-Build Video" or generate the script & AI voiceover first so you can customize any scene narration or upload your own photos.',
        'Select your aspect ratio (9:16 Reels/Shorts, 16:9 YouTube, or 1:1 Square), caption style, and optional ambient background score.',
        'Preview the animated scenes in real time and click "Assemble & Export MP4" to download your watermark-free faceless video.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does AI Faceless Video Maker generate both the script and voiceover automatically?',
          a: 'Yes! Gemini AI writes the viral hook, scene-by-scene narration, and hashtags, then generates natural WAV voiceover audio synced to every scene.',
        },
        {
          q: 'Can I make faceless Reels in Marathi and Hindi as well as English?',
          a: 'Yes! You can generate full faceless scripts, AI voiceovers, and burned-in captions in Marathi (मराठी), Hindi (हिंदी), or English.',
        },
        {
          q: 'Can I replace any AI-animated scene backdrop with my own photo?',
          a: 'Yes! Every scene card lets you upload a custom image, which is automatically animated with smooth Ken Burns zoom and pan inside your exported MP4.',
        },
        {
          q: 'Is there any watermark on the exported MP4 video?',
          a: 'No! All exported 720p and 1080p MP4 videos are assembled directly in your browser and downloaded completely free of watermarks.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI फेसलेस व्हिडिओ कसा बनवायचा?',
      steps: [
        'तुमचा Reel किंवा Shorts विषय टाइप करा (किंवा मराठी, हिंदी, इंग्रजी सॅम्पल निवडा) आणि टोन व AI आवाज निवडा.',
        '"1-Click Auto-Build Video" दाबा किंवा आधी स्क्रिप्ट आणि AI आवाज तयार करून हवे असल्यास मजकूर किंवा सीन फोटो बदला.',
        '9:16 Reels, 16:9 YouTube किंवा 1:1 फॉरमॅट, कॅप्शन स्टाईल आणि बॅकग्राउंड म्युझिक निवडा.',
        'लाइव्ह प्रिव्ह्यू पाहून "Assemble & Export MP4" दाबा आणि वॉटरमार्कशिवाय MP4 व्हिडिओ डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'AI फेसलेस व्हिडिओ मेकर स्क्रिप्ट आणि आवाज दोन्ही आपोआप तयार करते का?',
          a: 'होय! Gemini AI प्रथम आकर्षक हुक, सीननुसार स्क्रिप्ट आणि हॅशटॅग लिहिते आणि त्यानंतर प्रत्येक सीनसाठी नैसर्गिक AI आवाज तयार करते.',
        },
        {
          q: 'मी मराठी आणि हिंदी भाषेत फेसलेस Reels बनवू शकतो का?',
          a: 'होय, तुम्ही मराठी, हिंदी आणि इंग्रजी या तिन्ही भाषांमध्ये स्क्रिप्ट, AI व्हॉइसओव्हर आणि व्हिडिओ कॅप्शन तयार करू शकता.',
        },
        {
          q: 'सीनमध्ये माझा स्वतःचा फोटो वापरता येतो का?',
          a: 'होय! प्रत्येक सीनवर तुम्ही तुमचा स्वतःचा फोटो अपलोड करू शकता, ज्याला आपोआप स्मूथ झूम/पॅन मोशन मिळते.',
        },
        {
          q: 'तयार होणाऱ्या MP4 व्हिडिओवर कोणताही वॉटरमार्क येतो का?',
          a: 'नाही! डाउनलोड होणारा 720p किंवा 1080p MP4 व्हिडिओ पूर्णपणे वॉटरमार्कशिवाय मिळतो.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI फेसलेस वीडियो कैसे बनाएं?',
      steps: [
        'अपने Reel या Shorts का टॉपिक लिखें (या मराठी, हिंदी, अंग्रेजी प्रीसेट चुनें) और टोन व AI वॉइस चुनें।',
        '"1-Click Auto-Build Video" दबाएं या पहले स्क्रिप्ट और AI वॉइस जनरेट करके किसी भी सीन का टेक्स्ट या फोटो बदलें।',
        '9:16 Reels, 16:9 YouTube या 1:1 फॉर्मेट, कैप्शन स्टाइल और बैकग्राउंड म्यूजिक चुनें।',
        'लाइव प्रीव्यू देखें और "Assemble & Export MP4" पर क्लिक करके बिना वॉटरमार्क MP4 डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या यह टूल स्क्रिप्ट और AI वॉइसओवर दोनों खुद बनाता है?',
          a: 'हाँ! Gemini AI पहले हुक, सीन-दर-सीन नरेशन और हैशटैग लिखता है और फिर हर सीन के लिए नेचुरल AI वॉइसओवर तैयार करता है।',
        },
        {
          q: 'क्या मैं हिंदी और मराठी में भी फेसलेस Reels बना सकता हूँ?',
          a: 'जी हाँ, आप हिंदी, मराठी और अंग्रेजी तीनों भाषाओं में स्क्रिप्ट, AI आवाज़ और सिंक्ड कैप्शन के साथ वीडियो बना सकते हैं।',
        },
        {
          q: 'क्या मैं किसी भी सीन में अपनी खुद की फोटो लगा सकता हूँ?',
          a: 'हाँ! हर सीन कार्ड पर आप अपनी फोटो अपलोड कर सकते हैं, जिसमें वीडियो के अंदर स्मूथ ज़ूम और पैन मोशन जुड़ जाता है।',
        },
        {
          q: 'क्या डाउनलोड होने वाले MP4 वीडियो में वॉटरमार्क होता है?',
          a: 'नहीं, आपका 720p या 1080p MP4 वीडियो सीधे ब्राउज़र में बिना किसी वॉटरमार्क के एक्सपोर्ट होता है।',
        },
      ],
    },
  },
  '/ai-story-to-video': {
    en: {
      howToTitle: 'How to Turn Any Story Prompt into a Video',
      steps: [
        'Write a story prompt or pick a Marathi, Hindi, or English starter tale, then choose your genre, scene count, and narrator voice.',
        'Click "Auto-Build Storyboard + Voice + Video" or click "Storyboard Only" to customize chapter titles, narration, camera pan/zoom, and transitions scene by scene.',
        'Keep the built-in illustrated storybook worlds or upload your own custom images for any scene.',
        'Preview the animated slideshow in 16:9, 9:16, or 1:1 and export your watermark-free MP4 video (plus optional .SRT subtitles).',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'How does AI Story to Video create the storyboard and narration?',
          a: 'Gemini AI structures your story prompt into chronological scenes with chapter titles, visual direction, and spoken narration, then synthesizes natural WAV voiceover synced to each slide.',
        },
        {
          q: 'Can I create animated story videos in Marathi and Hindi?',
          a: 'Yes! Full storyboards, natural Devanagari narration, AI voiceovers, and burned-in chapter subtitles work in Marathi (मराठी), Hindi (हिंदी), and English.',
        },
        {
          q: 'Can I choose 16:9 landscape YouTube format as well as 9:16 Reels?',
          a: 'Yes! Switch freely between 16:9 widescreen YouTube storytelling, 9:16 vertical Shorts/Reels, and 1:1 square video in 720p or 1080p.',
        },
        {
          q: 'Can I upload my own artwork or photos for specific story scenes?',
          a: 'Yes! Every scene card supports custom image uploads rendered with Ken Burns zoom/pan motion and smooth scene transitions.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI स्टोरी टू व्हिडिओ कसा वापरावा?',
      steps: [
        'तुमची गोष्ट किंवा कथेची कल्पना लिहा (किंवा मराठी, हिंदी, इंग्रजी नमुना निवडा) आणि कथा प्रकार, सीन्स संख्या व आवाज निवडा.',
        '"Auto-Build Storyboard + Voice + Video" दाबा किंवा आधी स्टोरीबोर्ड तयार करून प्रत्येक सीनचा मजकूर, कॅमेरा मोशन व ट्रान्झिशन बदला.',
        'बिल्ट-इन अ‍ॅनिमेटेड स्टोरीबुक दृश्ये वापरा किंवा हव्या त्या सीनमध्ये तुमचे स्वतःचे फोटो अपलोड करा.',
        '16:9, 9:16 किंवा 1:1 मध्ये प्रिव्ह्यू पाहून वॉटरमार्कशिवाय MP4 व्हिडिओ आणि .SRT सबटायटल डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'AI स्टोरी टू व्हिडिओ स्टोरीबोर्ड आणि आवाज कसा तयार करते?',
          a: 'Gemini AI तुमच्या कल्पनेवरून टप्प्याटप्प्याने सीन्स, दृश्य माहिती आणि कथाकथनाची स्क्रिप्ट लिहिते व प्रत्येक सीनसाठी नैसर्गिक AI आवाज तयार करते.',
        },
        {
          q: 'मराठी आणि हिंदी भाषेत गोष्टींचे व्हिडिओ बनवता येतात का?',
          a: 'होय! मराठी, हिंदी आणि इंग्रजी या तिन्ही भाषांमध्ये कथेचा स्टोरीबोर्ड, आवाज आणि सबटायटल्स तयार होतात.',
        },
        {
          q: 'YouTube साठी 16:9 आणि Reels साठी 9:16 फॉरमॅट मिळतो का?',
          a: 'होय, तुम्ही 16:9 YouTube, 9:16 Reels/Shorts किंवा 1:1 स्क्वेअर फॉरमॅटमध्ये 720p व 1080p MP4 एक्सपोर्ट करू शकता.',
        },
        {
          q: 'कथेतील सीन्समध्ये माझे स्वतःचे फोटो किंवा स्केच जोडता येतात का?',
          a: 'होय, प्रत्येक सीनवर तुम्ही तुमची स्वतःची इमेज अपलोड करू शकता आणि त्याला आपोआप झूम/पॅन मोशन मिळते.',
        },
      ],
    },
    hi: {
      howToTitle: 'कहानी से AI वीडियो कैसे बनाएं?',
      steps: [
        'अपनी कहानी का आइडिया लिखें (या मराठी, हिंदी, अंग्रेजी सैंपल चुनें) और शैली, सीन संख्या व नैरेटर वॉइस चुनें।',
        '"Auto-Build Storyboard + Voice + Video" पर क्लिक करें या पहले स्टोरीबोर्ड बनाकर हर सीन का टेक्स्ट, कैमरा मोशन और ट्रांज़िशन एडिट करें।',
        'इन-बिल्ट एनिमेटेड स्टोरीबुक सीन चुनें या किसी भी सीन में अपनी खुद की फोटो/इमेज अपलोड करें।',
        '16:9, 9:16 या 1:1 में प्रीव्यू देखें और बिना वॉटरमार्क MP4 स्लाइडशो व .SRT सबटाइटल डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'AI स्टोरी टू वीडियो स्टोरीबोर्ड और नरेशन कैसे बनाता है?',
          a: 'Gemini AI आपकी कहानी से सीन-दर-सीन स्टोरीबोर्ड, विजुअल डायरेक्शन और बोलने लायक स्क्रिप्ट तैयार करता है, फिर हर सीन के लिए नेचुरल AI वॉइस जोड़ता है।',
        },
        {
          q: 'क्या हिंदी और मराठी में कहानी के वीडियो बनाए जा सकते हैं?',
          a: 'जी हाँ, हिंदी, मराठी और अंग्रेजी तीनों भाषाओं में स्टोरीबोर्ड, AI वॉइसओवर और सबटाइटल पूरी तरह काम करते हैं।',
        },
        {
          q: 'क्या मैं YouTube के लिए 16:9 और Shorts के लिए 9:16 चुन सकता हूँ?',
          a: 'हाँ, आप 16:9 लैंडस्केप, 9:16 वर्टिकल और 1:1 स्क्वेअर फॉर्मेट में 720p या 1080p MP4 एक्सपोर्ट कर सकते हैं।',
        },
        {
          q: 'क्या मैं किसी भी सीन में अपनी इमेज अपलोड कर सकता हूँ?',
          a: 'हाँ, हर सीन कार्ड पर आप अपनी खुद की फोटो जोड़ सकते हैं, जिसमें स्मूथ केन बर्न्स ज़ूम/पैन और ट्रांज़िशन लागू होते हैं।',
        },
      ],
    },
  },
  '/ai-presentation-to-video': {
    en: {
      howToTitle: 'How to Convert Presentations, PDFs & Notes to Video',
      steps: [
        'Upload a presentation PDF deck, select PNG/JPG slide images, or paste raw bullet notes in Marathi, Hindi, or English.',
        'Click "AI Script + Voiceover + Export MP4" or write presenter scripts first to fine-tune each slide title, bullet points, transition, and narration.',
        'Choose 16:9 widescreen, 9:16 vertical Reels, or 1:1 square format, visual theme, optional captions bar, and subtle background score.',
        'Preview the narrated deck live on stage and download your watermark-free 720p or 1080p MP4 presentation video (plus .SRT captions).',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I upload a PowerPoint or Canva PDF deck directly?',
          a: 'Yes! Export your PowerPoint, Google Slides, or Canva deck as PDF and upload it—each page is rendered cleanly in your browser and paired with slide-by-slide AI presenter scripts and voiceover.',
        },
        {
          q: 'Does it work if I only have text notes or an outline?',
          a: 'Yes! Switch to the "Text / Notes" tab, paste your outline, pick 4 to 8 slides, and AI builds visually designed slides with progressive bullet reveals and synced narration.',
        },
        {
          q: 'Are Marathi and Hindi slide voiceovers and captions supported?',
          a: 'Yes! You can generate presenter scripts, studio WAV voiceover audio, slide headings, and subtitles in Marathi (मराठी), Hindi (हिंदी), or English.',
        },
        {
          q: 'Is my uploaded PDF presentation stored on external servers?',
          a: 'No. PDF page rendering and MP4 video assembly happen inside your browser; only slide text snippets are sent when you trigger AI presenter script or voiceover generation.',
        },
      ],
    },
    mr: {
      howToTitle: 'PDF, स्लाइड्स किंवा नोट्सवरून प्रेझेंटेशन व्हिडिओ कसा बनवायचा?',
      steps: [
        'तुमची PowerPoint/Canva PDF फाईल अपलोड करा, स्लाइड फोटो निवडा किंवा मराठी, हिंदी, इंग्रजी नोट्स पेस्ट करा.',
        '"AI Script + Voiceover + Export MP4" दाबा किंवा आधी प्रत्येक स्लाइडची स्क्रिप्ट, ट्रान्झिशन व आवाज तपासून घ्या.',
        '16:9 YouTube, 9:16 Reels किंवा 1:1 साईज, थीम आणि कॅप्शन्स व पार्श्वसंगीत सेट करा.',
        'स्टेजवर लाइव्ह प्रिव्ह्यू पाहून वॉटरमार्कशिवाय 720p/1080p MP4 व्हिडिओ आणि .SRT फाईल डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'PowerPoint किंवा Canva मधून काढलेली PDF थेट वापरता येते का?',
          a: 'होय! तुमची प्रेझेंटेशन PDF अपलोड करताच प्रत्येक पान स्लाइड म्हणून तयार होते आणि AI त्यानुसार स्क्रिप्ट व आवाज देते.',
        },
        {
          q: 'माझ्याकडे स्लाइड्स नसून फक्त नोट्स असतील तर व्हिडिओ बनेल का?',
          a: 'होय, "Text / Notes" टॅबमध्ये मुद्दे पेस्ट करा; AI स्वतः सुंदर स्लाइड्स, बुलेट पॉइंट्स आणि आवाज तयार करेल.',
        },
        {
          q: 'मराठी आणि हिंदी भाषेत प्रेझेंटेशन आवाज मिळतो का?',
          a: 'होय, मराठी, हिंदी आणि इंग्रजी या तिन्ही भाषांमध्ये सादरीकरणाची स्क्रिप्ट, AI आवाज आणि सबटायटल्स तयार होतात.',
        },
        {
          q: 'डाउनलोड केलेल्या प्रेझेंटेशन व्हिडिओवर वॉटरमार्क येतो का?',
          a: 'नाही, सर्व्हर अपलोडशिवाय ब्राउझरमध्ये वॉटरमार्क-रहित MP4 व्हिडिओ एक्सपोर्ट होतो.',
        },
      ],
    },
    hi: {
      howToTitle: 'PDF, स्लाइड्स या नोट्स से प्रेजेंटेशन वीडियो कैसे बनाएं?',
      steps: [
        'अपनी PowerPoint/Canva PDF अपलोड करें, स्लाइड इमेज चुनें या मराठी, हिंदी, अंग्रेजी में नोट्स पेस्ट करें।',
        '"AI Script + Voiceover + Export MP4" पर क्लिक करें या पहले हर स्लाइड की प्रेजेंटर स्क्रिप्ट, ट्रांज़िशन और वॉइस एडिट करें।',
        '16:9 वाइडस्क्रीन, 9:16 Reels या 1:1 फॉर्मेट, विजुअल थीम, कैप्शन बार और बैकग्राउंड म्यूजिक सेट करें।',
        'लाइव प्रीव्यू चलाकर बिना वॉटरमार्क 720p या 1080p MP4 वीडियो और .SRT सबटाइटल डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मैं PowerPoint, Google Slides या Canva की PDF सीधे अपलोड कर सकता हूँ?',
          a: 'हाँ! PDF अपलोड करते ही हर पेज ब्राउज़र में स्लाइड बन जाता है और AI हर स्लाइड के लिए बोलने लायक स्क्रिप्ट व वॉइसओवर तैयार करता है।',
        },
        {
          q: 'अगर मेरे पास स्लाइड नहीं सिर्फ टेक्स्ट नोट्स हों तो क्या होगा?',
          a: '"Text / Notes" टैब चुनें और अपने बिंदु लिखें — AI अपने आप 4 से 8 डिज़ाइन की गई स्लाइड्स और वॉइसओवर बना देगा।',
        },
        {
          q: 'क्या हिंदी और मराठी प्रेजेंटेशन वॉइसओवर उपलब्ध हैं?',
          a: 'जी हाँ, हिंदी, मराठी और अंग्रेजी तीनों भाषाओं में प्रेजेंटर स्क्रिप्ट, WAV वॉइसओवर और कैप्शन पूरी तरह सपोर्टेड हैं।',
        },
        {
          q: 'क्या एक्सपोर्ट किए गए MP4 वीडियो पर कोई वॉटरमार्क होता है?',
          a: 'नहीं, आपका प्रेजेंटेशन वीडियो ब्राउज़र में ही बिना किसी वॉटरमार्क के एक्सपोर्ट होता है।',
        },
      ],
    },
  },
  '/ai-social-media-ad-maker': {
    en: {
      howToTitle: 'How to Create Product Ad Posters & Animated Promo Reels',
      steps: [
        'Upload 1 to 4 product photos and enter your product name, discount offer, optional MRP/sale price, and call-to-action (or pick a ready-made starter).',
        'Click "AI Generate Ad Copy + Voice + Promo Reel MP4" to inspect your product photo, write high-converting headlines, Reels captions, hashtags, and synthesize promo voiceover.',
        'Switch between Static Ad Poster (PNG) and Animated Promo Reel (MP4), pick 9:16 Reels, 4:5 Instagram Feed, 1:1 Square, or 16:9 Banner, and choose any of 5 conversion themes.',
        'Download your 1080p Ad Creative PNG poster or export a watermark-free Animated Promo Reel MP4 with commercial beat and synced captions.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I download both a static ad image poster and an animated promo video?',
          a: 'Yes! You can switch anytime between the HD Static Ad Poster (PNG) and the 4-scene Animated Promo Reel (MP4) using the same product photos, offer badge, and visual theme.',
        },
        {
          q: 'Does AI inspect my uploaded product photo when writing ad copy?',
          a: 'Yes! Your hero product photo is analyzed alongside your offer text so the AI crafts accurate headlines, offer highlights, social captions, and a 4-scene promo script.',
        },
        {
          q: 'Are Marathi and Hindi social media ads and voiceovers supported?',
          a: 'Yes! Generate conversion-focused headlines, hashtags, WhatsApp/Instagram captions, and natural voiceover audio in Marathi (मराठी), Hindi (हिंदी), or English.',
        },
        {
          q: 'What aspect ratios are included for Instagram, Facebook, and WhatsApp?',
          a: 'You can instantly render and export 9:16 (Reels/Shorts/WhatsApp Status), 4:5 (Instagram Feed), 1:1 (Square Post), and 16:9 (YouTube/Banner) with zero watermarks.',
        },
      ],
    },
    mr: {
      howToTitle: 'प्रॉडक्ट जाहिरात पोस्टर आणि अ‍ॅनिमेटेड प्रोमो रील कशी बनवावी?',
      steps: [
        '१ ते ४ प्रॉडक्ट फोटो अपलोड करा आणि प्रॉडक्टचे नाव, डिस्काउंट ऑफर, किंमत व CTA लिहा (किंवा तयार सैंपल निवडा).',
        '"AI Generate Ad Copy + Voice + Promo Reel MP4" वर क्लिक करा — AI तुमच्या फोटोवरून मथळे, कॅप्शन, हॅशटॅग व ४-सीन रील आवाज तयार करते.',
        'Ad Poster (PNG) किंवा Promo Reel (MP4) मोड निवडा आणि 9:16 Reels, 4:5 Feed, 1:1 Square किंवा 16:9 साईज व ५ थीम्समधून आवडती डिझाइन निवडा.',
        '1080p HD जाहिरात पोस्टर PNG किंवा आवाजासह वॉटरमार्कशिवाय प्रोमो रील MP4 लगेच डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'यातून जाहिरात फोटो (PNG) आणि अ‍ॅनिमेटेड रील (MP4) दोन्ही डाउनलोड करता येतात का?',
          a: 'होय! एकाच प्रॉडक्ट फोटो आणि ऑफरवरून तुम्ही HD अ‍ॅड पोस्टर (PNG) आणि आवाजासह अ‍ॅनिमेटेड प्रोमो रील (MP4) दोन्ही डाउनलोड करू शकता.',
        },
        {
          q: 'मराठी आणि हिंदी भाषेत जाहिरात पोस्टर व व्हॉइसओव्हर मिळतो का?',
          a: 'होय, मराठी, हिंदी आणि इंग्रजी या तिन्ही भाषांमध्ये आकर्षक हेडलाईन, WhatsApp/Instagram कॅप्शन, हॅशटॅग आणि AI आवाज तयार होतो.',
        },
        {
          q: 'Instagram Reels, Feed आणि WhatsApp Status साठी योग्य साईज मिळतात का?',
          a: 'होय, 9:16 Reels/Status, 4:5 Instagram Feed, 1:1 Square आणि 16:9 YouTube/Banner हे सर्व साईज उपलब्ध आहेत.',
        },
        {
          q: 'डाउनलोड केलेल्या पोस्टर किंवा रीलवर वॉटरमार्क येतो का?',
          a: 'नाही, सर्व PNG पोस्टर आणि MP4 प्रोमो रील्स पूर्णपणे मोफत व वॉटरमार्कशिवाय एक्सपोर्ट होतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'प्रोडक्ट ऐड पोस्टर और एनिमेटेड प्रोमो रील कैसे बनाएं?',
      steps: [
        '1 से 4 प्रोडक्ट फोटो अपलोड करें और प्रोडक्ट का नाम, ऑफर, कीमत व कॉल-टू-एक्शन लिखें (या रेडी सैंपल चुनें)।',
        '"AI Generate Ad Copy + Voice + Promo Reel MP4" दबाएं — AI फोटो देखकर हेडलाइन, सोशल कैप्शन, हैशटैग और 4-सीन वॉइसओवर बनाता है।',
        'Ad Poster (PNG) या Promo Reel (MP4) मोड चुनें और 9:16 Reels, 4:5 Feed, 1:1 Square या 16:9 साइज के साथ 5 प्रीमियम थीम में से चुनें।',
        '1080p HD ऐड पोस्टर PNG या म्यूजिक व वॉइसओवर के साथ बिना वॉटरमार्क प्रोमो रील MP4 डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मैं स्टैटिक ऐड पोस्टर PNG और एनिमेटेड प्रोमो रील MP4 दोनों बना सकता हूँ?',
          a: 'हाँ! आप एक ही प्रोडक्ट फोटो व ऑफर से 1080p ऐड क्रिएटिव PNG पोस्टर और 4-सीन वॉइसओवर प्रोमो रील MP4 दोनों डाउनलोड कर सकते हैं।',
        },
        {
          q: 'क्या AI मेरी प्रोडक्ट फोटो को देखकर विज्ञापन कॉपी लिखता है?',
          a: 'जी हाँ, अपलोड की गई मुख्य प्रोडक्ट फोटो और आपके ऑफर टेक्स्ट का विश्लेषण करके AI सटीक हेडलाइन, ऑफर बैज और स्क्रिप्ट बनाता है।',
        },
        {
          q: 'क्या हिंदी और मराठी में ऐड पोस्टर और वॉइसओवर बन सकते हैं?',
          a: 'हाँ, हिंदी, मराठी और अंग्रेजी तीनों भाषाओं में हाई-कन्वर्टिंग ऐड कॉपी, हैशटैग और नेचुरल AI वॉइसओवर तैयार होते हैं।',
        },
        {
          q: 'क्या डाउनलोड होने वाले पोस्टर या वीडियो पर कोई वॉटरमार्क होता है?',
          a: 'नहीं, आपका PNG पोस्टर और MP4 प्रोमो रील सीधे ब्राउज़र में बिना किसी वॉटरमार्क के एक्सपोर्ट होता है।',
        },
      ],
    },
  },
  '/ai-avatar-generator': {
    en: {
      howToTitle: 'How to Generate & Download Stylized AI Avatars',
      steps: [
        'Describe your desired character or persona in Marathi, Hindi, or English—or upload a front selfie portrait to auto-match your facial features.',
        'Pick one of 8 visual art directions (3D Studio, Anime Cel, Cyber Neon, Royal Festive, Pop Art, Oil Portrait, Ink Noir, Minimal Flat) and click "Generate 4 AI Avatars".',
        'Switch between your 4 generated variants, toggle Stylized Selfie vs. Vector Avatar (when a selfie is uploaded), and fine-tune hair, outfit, eyewear, or accent colors live.',
        'Select Circle PFP, 1:1 Squircle, 3:4 Card, or 9:16 Story framing, optionally add a nameplate, and download crisp watermark-free HD PNG or scalable SVG files.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I generate avatars from both a text prompt and a selfie photo?',
          a: 'Yes! Upload a selfie to stylize your real portrait directly (Anime Cel, Cyber Neon, Pop Art, Oil Paint, Ink Noir) or match a custom vector character—or simply describe a persona in text.',
        },
        {
          q: 'What file formats can I download?',
          a: 'You can download 1024px high-resolution PNG files (including all 4 variants at once) as well as clean scalable SVG vectors for logos, websites, and crisp profile icons.',
        },
        {
          q: 'Are Marathi and Hindi avatar prompts and Indian outfits supported?',
          a: 'Yes! Describe looks in Marathi, Hindi, or English—including festive kurtas, traditional sarees, royal turbans (pheta), and Indian studio lighting.',
        },
        {
          q: 'Are exported avatars watermark-free?',
          a: 'Yes! Every PNG and SVG avatar downloads cleanly without watermarks or sign-up.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI अवतार कसा तयार करायचा आणि डाउनलोड कसा करावा?',
      steps: [
        'मराठी, हिंदी किंवा इंग्रजीमध्ये तुमच्या अवतारचे वर्णन लिहा किंवा तुमचा सेल्फी फोटो अपलोड करा.',
        '3D Studio, Anime, Cyber Neon, Royal Festive किंवा Pop Art पैकी स्टाईल निवडा आणि "Generate 4 AI Avatars" दाबा.',
        'तयार झालेल्या ४ अवतारमधून आवडता निवडा आणि हेअरस्टाईल, कपडे, चष्मा व रंग लाइव्ह बदला.',
        'Circle PFP, 1:1 Squircle किंवा 9:16 स्टोरी फ्रेम निवडून वॉटरमार्कशिवाय HD PNG किंवा SVG डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'मी सेल्फी फोटोवरून आणि फक्त टेक्स्ट लिहून दोन्ही प्रकारे अवतार बनवू शकतो का?',
          a: 'होय! सेल्फी अपलोड केल्यास तुमच्या खऱ्या फोटोला Anime/Cyber/Pop-Art स्टाईल लावता येते किंवा कार्टून व्हेक्टर अवतार बनवता येतो.',
        },
        {
          q: 'अवतार कोणत्या फॉरमॅटमध्ये डाउनलोड होतो?',
          a: 'तुम्ही 1024px HD PNG फाईल (किंवा चारही अवतार एकत्र) आणि स्केलेबल SVG व्हेक्टर फॉरमॅटमध्ये डाउनलोड करू शकता.',
        },
        {
          q: 'मराठी शाही फेटा, कुर्ता किंवा साडी स्टाईलमध्ये अवतार बनतो का?',
          a: 'होय! "Royal Festive" स्टाईल किंवा मराठी/हिंदी प्रॉम्प्ट वापरून पारंपारिक भारतीय लूकमधील अवतार सहज तयार होतात.',
        },
        {
          q: 'डाउनलोड केलेल्या अवतारवर वॉटरमार्क येतो का?',
          a: 'नाही, सर्व अवतार पूर्णपणे मोफत व वॉटरमार्कशिवाय डाउनलोड होतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI अवतार कैसे बनाएं और डाउनलोड करें?',
      steps: [
        'मराठी, हिंदी या अंग्रेजी में अपने अवतार का विवरण लिखें या अपनी फ्रंट सेल्फी अपलोड करें।',
        '8 आर्ट स्टाइल्स (3D Studio, Anime, Cyber Neon, Royal Festive, Pop Art आदि) में से चुनें और "Generate 4 AI Avatars" दबाएं।',
        '4 तैयार वेरिएंट्स में से चुनें और हेयरस्टाइल, आउटफिट, चश्मा व बैकग्राउंड कलर लाइव कस्टमाइज़ करें।',
        'Circle PFP, 1:1 Squircle या 9:16 फ्रेम चुनकर बिना वॉटरमार्क HD PNG या SVG डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मैं सेल्फी फोटो और टेक्स्ट प्रॉम्प्ट दोनों से अवतार बना सकता हूँ?',
          a: 'हाँ! सेल्फी अपलोड करने पर आपकी असली फोटो पर Anime, Cyber Neon या Pop Art स्टाइल लागू होता है, और आप इलस्ट्रेटेड वेक्टर अवतार भी चुन सकते हैं।',
        },
        {
          q: 'अवतार किस फॉर्मेट में डाउनलोड होते हैं?',
          a: 'आप 1024px HD PNG (एक या चारों वेरिएंट्स एक साथ) और क्रिस्प स्केलेबल SVG वेक्टर डाउनलोड कर सकते हैं।',
        },
        {
          q: 'क्या हिंदी प्रॉम्प्ट और भारतीय पारंपरिक लुक सपोर्टेड हैं?',
          a: 'जी हाँ, हिंदी, मराठी या अंग्रेजी में प्रॉम्प्ट लिखकर कुर्ता, साड़ी या रॉयल पगड़ी स्टाइल के अवतार आसानी से बनाए जा सकते हैं।',
        },
        {
          q: 'क्या डाउनलोड किए गए अवतार पर कोई वॉटरमार्क होता है?',
          a: 'नहीं, हर PNG और SVG अवतार सीधे ब्राउज़र में बिना किसी वॉटरमार्क के डाउनलोड होता है।',
        },
      ],
    },
  },
  '/ai-lip-sync': {
    en: {
      howToTitle: 'How to Create a Lip-Synced Talking Video from Photo or Clip',
      steps: [
        'Upload a clear front-facing portrait photo or short video clip (or paste an HTTPS media URL).',
        'Attach your voice track: type a dialogue in Marathi, Hindi, or English to synthesize AI speech, upload an MP3/WAV file, or record straight from your microphone.',
        'Choose your preferred fal.ai Lip Sync engine (SadTalker, Sync LipSync v2, or LatentSync) and output aspect ratio (9:16 Reel, 1:1 Square, or 16:9 Landscape).',
        'Click Generate Lip-Synced Video to render via fal.ai (when configured) or generate an instant audio-reactive MP4 preview locally, then download.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I lip-sync both still portrait photos and existing video clips?',
          a: 'Yes! Upload a still portrait JPG/PNG (ideal for SadTalker or browser talking-stage rendering) or a short MP4/WebM clip (ideal for Sync LipSync v2 and LatentSync).',
        },
        {
          q: 'What if I do not have a pre-recorded audio file?',
          a: 'Use the built-in AI Speech tab to type any script in Marathi, Hindi, or English and generate a studio-quality WAV voice track in one click, or record with your microphone.',
        },
        {
          q: 'Does it work if fal.ai cloud rendering is not enabled yet?',
          a: 'Yes! When cloud fal.ai credentials are configured on the server, jobs render on fal.ai GPUs; otherwise, the studio automatically falls back to a local WebCodecs MP4 talking-stage preview synced to your speech audio.',
        },
        {
          q: 'Are Marathi and Hindi dialogues supported with subtitles?',
          a: 'Yes! You can generate Marathi, Hindi, or English AI speech and toggle synced dialogue captions on the exported MP4.',
        },
      ],
    },
    mr: {
      howToTitle: 'फोटो किंवा व्हिडिओला AI लिप सिंक कसे करायचे?',
      steps: [
        'समोरचा स्पष्ट पोर्ट्रेट फोटो किंवा लहान व्हिडिओ क्लिप अपलोड करा (किंवा HTTPS मीडिया लिंक द्या).',
        'मराठी, हिंदी किंवा इंग्रजीमध्ये संवाद टाइप करून AI आवाज बनवा, किंवा MP3/WAV फाईल अपलोड करा / माइकने रेकॉर्ड करा.',
        'SadTalker, Sync LipSync v2 किंवा LatentSync मॉडेल आणि 9:16, 1:1 किंवा 16:9 आकार निवडा.',
        '"Generate Lip-Synced Video" दाबून fal.ai किंवा झटपट ब्राउझर MP4 व्हिडिओ तयार करा आणि डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'स्थिर फोटो आणि व्हिडिओ क्लिप दोन्हीवर लिप सिंक होते का?',
          a: 'होय! पोर्ट्रेट फोटोसाठी SadTalker आणि आधीच्या व्हिडिओ क्लिपवर आवाज बदलण्यासाठी Sync LipSync v2 किंवा LatentSync वापरता येते.',
        },
        {
          q: 'माझ्याकडे ऑडिओ फाईल नसेल तर मी काय करू?',
          a: 'तुम्ही "AI Speech" टॅबमधून मराठी, हिंदी किंवा इंग्रजी संवाद लिहून एका क्लिकमध्ये WAV आवाज तयार करू शकता किंवा माइकने रेकॉर्ड करू शकता.',
        },
        {
          q: 'fal.ai सर्व्हर की सेट नसल्यास हे टूल चालते का?',
          a: 'होय! सर्व्हरवर fal.ai उपलब्ध असल्यास क्लाउड रेंडर होते, अन्यथा तुमच्या ब्राउझरमध्ये आवाजाच्या लहरींशी जुळणारा MP4 प्रिव्ह्यू व्हिडिओ लगेच तयार होतो.',
        },
        {
          q: 'डाउनलोड केलेल्या व्हिडिओवर मराठी/हिंदी सबटायटल्स येतात का?',
          a: 'होय, तुम्ही AI स्पीच संवादासाठी ऑन-स्क्रीन सबटायटल्स चालू किंवा बंद करू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'फोटो या वीडियो क्लिप पर AI लिप सिंक कैसे करें?',
      steps: [
        'साफ फ्रंट पोर्ट्रेट फोटो या छोटी वीडियो क्लिप अपलोड करें (या पब्लिक HTTPS मीडिया URL डालें)।',
        'मराठी, हिंदी या अंग्रेजी में स्क्रिप्ट लिखकर AI वॉइस बनाएं, या MP3/WAV ऑडियो अपलोड करें / माइक से रिकॉर्ड करें।',
        'SadTalker, Sync LipSync v2 या LatentSync मॉडल और 9:16, 1:1 या 16:9 आस्पेक्ट रेशियो चुनें।',
        '"Generate Lip-Synced Video" पर क्लिक करें और fal.ai या इंस्टेंट ब्राउज़र MP4 वीडियो डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या स्टिल फोटो और वीडियो क्लिप दोनों पर लिप सिंक किया जा सकता है?',
          a: 'हाँ! स्टिल पोर्ट्रेट फोटो के लिए SadTalker और मौजूदा वीडियो क्लिप के लिए Sync LipSync v2 या LatentSync उपयुक्त है।',
        },
        {
          q: 'अगर मेरे पास ऑडियो फाइल न हो तो क्या करें?',
          a: 'आप AI Speech टैब में हिंदी, मराठी या अंग्रेजी संवाद लिखकर तुरंत WAV वॉइस बना सकते हैं या अपने माइक्रोफोन से रिकॉर्ड कर सकते हैं।',
        },
        {
          q: 'क्या fal.ai की सेट न होने पर भी टूल काम करता है?',
          a: 'हाँ! जब fal.ai सर्वर कॉन्फ़िगर हो तो क्लाउड GPU लिप-सिंक चलता है, अन्यथा ब्राउज़र में ही ऑडियो-रिएक्टिव टॉकिंग MP4 प्रिव्ह्यू एक्सपोर्ट हो जाता है।',
        },
        {
          q: 'क्या मराठी और हिंदी डायलॉग के साथ कैप्शन भी जोड़ सकते हैं?',
          a: 'जी हाँ, आप ब्राउज़र प्रिव्ह्यू रेंडर पर डायलॉग कैप्शन आसानी से दिखा सकते हैं।',
        },
      ],
    },
  },
  '/ai-animation-maker': {
    en: {
      howToTitle: 'How to Create an AI Animated Video from Text or Image',
      steps: [
        'Choose Text to Animation (or switch to Image to Animation and upload any artwork, photo, or AI avatar).',
        'Write your animation idea in Marathi, Hindi, or English, or click a quick preset—and optionally click Enhance Motion Prompt to let Gemini refine the camera motion & palette.',
        'Pick an art direction (3D Pixar Studio, Anime Cel, Cyber Neon, Watercolor, Epic Motion), camera sweep, atmospheric particle effect, and fal.ai model.',
        'Select 9:16, 16:9, or 1:1 framing, click Generate AI Animated Clip (MP4), and download your watermark-free video.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I animate both a text idea and an existing illustration or photo?',
          a: 'Yes! Text-to-Animation generates animated worlds from your prompt, while Image-to-Animation brings your uploaded artwork, portrait, or AI avatar to life with smooth camera drift and effects.',
        },
        {
          q: 'Which fal.ai animation models are supported?',
          a: 'When FAL_KEY is configured on the server, you can dispatch to Wan 2.1 Text-to-Video, Kling 1.6 Animation (Text & Image), Wan 2.1 Image-to-Video, or MiniMax Hailuo Live2D.',
        },
        {
          q: 'Does it still export MP4 videos if fal.ai cloud rendering is not configured?',
          a: 'Yes! Whenever cloud fal.ai is not configured, the studio renders a smooth multi-layer 2.5D animated MP4 (or WebM) right in your browser via WebCodecs with particles, camera motion, and title cards.',
        },
        {
          q: 'Can I add Marathi or Hindi titles onto the animated clip?',
          a: 'Yes! Type any Marathi, Hindi, or English title card text and preview it live on the canvas before downloading.',
        },
      ],
    },
    mr: {
      howToTitle: 'टेक्स्ट किंवा फोटोवरून AI अ‍ॅनिमेटेड व्हिडिओ कसा बनवायचा?',
      steps: [
        '"Text to Animation" किंवा "Image to Animation" निवडा (आवश्यक असल्यास चित्र, फोटो किंवा AI अवतार अपलोड करा).',
        'मराठी, हिंदी किंवा इंग्रजीमध्ये दृश्य लिहा किंवा तयार प्रीसेट वापरा; हवे असल्यास "Enhance Motion Prompt" दाबून Gemini ची मदत घ्या.',
        '3D कार्टून, अ‍ॅनिमे, वॉटरकलर किंवा सायबर निऑन स्टाईल, कॅमेरा मोशन आणि अ‍ॅटमॉस्फेरिक इफेक्ट निवडा.',
        '9:16, 16:9 किंवा 1:1 आकार निवडून "Generate AI Animated Clip (MP4)" दाबा आणि वॉटरमार्कशिवाय व्हिडिओ डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'केवळ टेक्स्ट आणि अपलोड केलेला फोटो दोन्हीपासून अ‍ॅनिमेशन बनते का?',
          a: 'होय! टेक्स्ट-टू-अ‍ॅनिमेशन आणि इमेज-टू-अ‍ॅनिमेशन दोन्ही मोड उपलब्ध आहेत.',
        },
        {
          q: 'fal.ai चे कोणते मॉडेल्स यात वापरता येतात?',
          a: 'सर्व्हरवर FAL_KEY सेट असल्यास Wan 2.1, Kling 1.6 आणि MiniMax Hailuo Live2D मॉडेल्स वापरता येतात.',
        },
        {
          q: 'fal.ai की नसतानाही MP4 व्हिडिओ डाउनलोड होतो का?',
          a: 'होय! ब्राउझरमधील 2.5D स्टुडिओ रेंडररद्वारे कॅमेरा मोशन, पार्टिकल्स व मराठी/हिंदी टायटलसह लगेच MP4 व्हिडिओ तयार होतो.',
        },
        {
          q: 'डाउनलोड केलेल्या अ‍ॅनिमेशनवर वॉटरमार्क असतो का?',
          a: 'नाही, SadhanBox वर तयार होणारे सर्व अ‍ॅनिमेटेड व्हिडिओ पूर्णपणे वॉटरमार्क-मुक्त डाउनलोड होतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'टेक्स्ट या इमेज से AI एनीमेटेड वीडियो क्लिप कैसे बनाएं?',
      steps: [
        'Text to Animation या Image to Animation चुनें (इमेज मोड में अपनी आर्टवर्क, फोटो या अवतार अपलोड करें)।',
        'मराठी, हिंदी या अंग्रेजी में सीन लिखें या क्विक प्रीसेट चुनें, और चाहें तो Gemini से मोशन प्रॉम्प्ट एन्हांस करें।',
        '3D Pixar, Anime Cel, Cyber Neon या Watercolor स्टाइल, कैमरा मोशन, पार्टिकल इफेक्ट और fal.ai मॉडल चुनें।',
        '9:16, 16:9 या 1:1 आस्पेक्ट रेशियो सेट करके "Generate AI Animated Clip (MP4)" दबाएं और वीडियो डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या टेक्स्ट और अपलोड की गई फोटो दोनों से एनीमेशन बन सकता है?',
          a: 'हाँ! आप टेक्स्ट प्रॉम्प्ट से नया एनीमेटेड सीन बना सकते हैं या अपनी इमेज को कैमरा मोशन और इफेक्ट्स के साथ एनीमेट कर सकते हैं।',
        },
        {
          q: 'इसमें कौन-कौन से fal.ai एनीमेशन मॉडल सपोर्टेड हैं?',
          a: 'सर्वर पर FAL_KEY कॉन्फ़िगर होने पर Wan 2.1, Kling 1.6 और MiniMax Hailuo Live2D क्लाउड पर चलते हैं।',
        },
        {
          q: 'अगर fal.ai क्लाउड की सेट न हो तो क्या वीडियो एक्सपोर्ट होगा?',
          a: 'जी हाँ, ब्राउज़र स्टूडियो फॉलแบक तुरंत WebCodecs के ज़रिए स्मूद 2.5D एनीमेटेड MP4 क्लिप तैयार कर देता है।',
        },
        {
          q: 'क्या वीडियो पर मराठी या हिंदी टाइटल कार्ड जोड़ सकते हैं?',
          a: 'हाँ, आप मराठी, हिंदी या अंग्रेजी में ऑन-स्क्रीन टाइटल कार्ड जोड़कर लाइव प्रिव्यू देख सकते हैं।',
        },
      ],
    },
  },
  '/ai-cinematic-video-maker': {
    en: {
      howToTitle: 'How to Direct & Generate a 5-Second Cinematic AI Video',
      steps: [
        'Describe your scene in Marathi, Hindi, or English—or pick one of the Director Slate presets.',
        'Optionally click AI Shot Director so Gemini enriches your prompt with focal length, volumetric lighting, camera rig motion, and film slate tags.',
        'Choose your LUT color grade (Golden Hour, Teal & Amber, Crimson Dusk, Noir Silver), camera rig move, 16:9 / 9:16 framing, and fal.ai cinema model.',
        'Click Generate 5s Cinematic Clip (MP4) to render via fal.ai (when configured) or export an instant 24fps anamorphic MP4 cinema preview in your browser.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Which fal.ai cinematic video models are supported?',
          a: 'When FAL_KEY is configured on the server, you can render 5-second clips using Kling 1.6 Pro, Luma Ray 2, MiniMax Hailuo Film-01, or Wan 2.1 Cinema Fast.',
        },
        {
          q: 'Can I still export a 5-second MP4 without cloud fal.ai credentials?',
          a: 'Yes! Whenever FAL_KEY is not configured, the browser studio exports a graded 24fps 5-second anamorphic MP4 with parallax camera motion, volumetric light flare, and film slate titles.',
        },
        {
          q: 'Are 2.39:1 widescreen letterbox bars and 9:16 Reels framing supported?',
          a: 'Yes! You can toggle 2.39:1 anamorphic letterbox bars and switch freely between 16:9 widescreen cinema, 9:16 Reels, and 1:1 Square.',
        },
        {
          q: 'Can I add Marathi or Hindi film title slates onto the video?',
          a: 'Yes! Enter any Marathi, Hindi, or English film title and uppercase camera slate tag directly in the shot controls.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI सिनेमॅटिक ५-सेकंद व्हिडिओ कसा तयार करायचा?',
      steps: [
        'मराठी, हिंदी किंवा इंग्रजीमध्ये तुमचा सीन लिहा किंवा तयार डायरेक्टर स्लेट प्रीसेट निवडा.',
        'हवे असल्यास "AI Shot Director" दाबून Gemini कडून 35mm लेन्स व लायटिंग प्रॉम्प्ट मिळवा.',
        'कलर ग्रेडिंग LUT, कॅमेरा रिग मोशन, 16:9 / 9:16 आकार आणि fal.ai मॉडेल निवडा.',
        '"Generate 5s Cinematic Clip (MP4)" दाबून fal.ai किंवा २४fps ब्राउझर अ‍ॅनामॉर्फिक MP4 डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'fal.ai चे कोणते सिनेमॅटिक मॉडेल्स यात आहेत?',
          a: 'सर्व्हरवर FAL_KEY सेट असल्यास Kling 1.6 Pro, Luma Ray 2, MiniMax Film-01 आणि Wan 2.1 द्वारे ५-सेकंद शॉट तयार होतो.',
        },
        {
          q: 'fal.ai की नसतानाही ५ सेकंदांचा व्हिडिओ डाउनलोड होतो का?',
          a: 'होय! ब्राउझर स्टुडिओमध्ये २४fps अ‍ॅनामॉर्फिक MP4 शॉट कलर ग्रेडिंग आणि फिल्म स्लेटसह लगेच एक्सपोर्ट होतो.',
        },
        {
          q: 'मराठी किंवा हिंदी फिल्म टायटल व २.३९:१ लेटरबॉक्स बार्स लावता येतात का?',
          a: 'होय, तुम्ही मराठी/हिंदी टायटल कार्ड, कॅमेरा स्लेट आणि वाइडस्क्रीन बार्स एका क्लिकने चालू/बंद करू शकता.',
        },
        {
          q: 'डाउनलोड केलेल्या व्हिडिओवर वॉटरमार्क येतो का?',
          a: 'नाही, सर्व सिनेमॅटिक MP4 क्लिप्स वॉटरमार्कशिवाय मोफत डाउनलोड होतात.',
        },
      ],
    },
    hi: {
      howToTitle: '5 सेकंड का AI सिनेमैटिक वीडियो क्लिप कैसे बनाएं?',
      steps: [
        'मराठी, हिंदी या अंग्रेजी में अपने फिल्म सीन का वर्णन लिखें या डायरेक्टर स्लेट प्रीसेट चुनें।',
        'चाहें तो "AI Shot Director" दबाकर Gemini से 35mm लेंस और लाइटिंग प्रॉम्प्ट तैयार कराएं।',
        'LUT कलर ग्रेड, कैमरा रिग मूवमेंट, 16:9 / 9:16 आस्पेक्ट रेशियो और fal.ai मॉडल चुनें।',
        '"Generate 5s Cinematic Clip (MP4)" दबाएं और fal.ai या 24fps ब्राउज़र एनामॉर्फिक MP4 डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'इसमें कौन-कौन से fal.ai सिनेमैटिक मॉडल उपलब्ध हैं?',
          a: 'FAL_KEY कॉन्फ़िगर होने पर Kling 1.6 Pro, Luma Ray 2, MiniMax Film-01 और Wan 2.1 से 5s शॉट रेंडर होते हैं।',
        },
        {
          q: 'क्या fal.ai की सेट न होने पर भी MP4 एक्सपोर्ट होता है?',
          a: 'हाँ! ब्राउज़र स्टूडियो में 24fps एनामॉर्फिक MP4 मास्टर कलर ग्रेडिंग और फिल्म स्लेट के साथ तुरंत बनता है।',
        },
        {
          q: 'क्या 2.39:1 लेटरबॉक्स बार्स और मराठी/हिंदी टाइटल जोड़े जा सकते हैं?',
          a: 'जी हाँ, आप वाइडस्क्रीन बार्स और मराठी, हिंदी या अंग्रेजी फिल्म टाइटल कार्ड आसानी से जोड़ सकते हैं।',
        },
        {
          q: 'क्या वीडियो बिना वॉटरमार्क डाउनलोड होता है?',
          a: 'हाँ, हर सिनेमैटिक MP4 क्लिप पूरी तरह वॉटरमार्क-फ्री डाउनलोड होती है।',
        },
      ],
    },
  },
  '/ai-subtitle-generator': {
    en: {
      howToTitle: 'How to Generate & Burn Subtitles into Video with AI',
      steps: [
        'Upload an MP4/WebM/MOV video or MP3/WAV audio file (or load a sample clip or paste your script).',
        'Pick target caption language (Auto, Marathi, Hindi, Hinglish, or English) and pacing, then click "Generate AI Timed Subtitles".',
        'Edit any cue text or timestamps in the timeline editor, or translate all cues with 1 click.',
        'Choose a viral caption preset, preview live, and export .SRT, .VTT, or a watermark-free MP4 with burned-in captions.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can it auto-transcribe Marathi, Hindi, and Hinglish videos?',
          a: 'Yes! Gemini Speech AI transcribes Marathi, Hindi, Hinglish, and English audio directly into timed subtitle cues that you can also translate in one click.',
        },
        {
          q: 'Can I download .SRT and .VTT subtitle files as well as MP4 video?',
          a: 'Yes! You can download standard .SRT and .VTT caption files for YouTube/Premiere or burn styled captions directly into a downloadable MP4 video.',
        },
        {
          q: 'Are large video files uploaded completely to the server?',
          a: 'No—your browser extracts only a compact mono audio track for speech transcription, while full video rendering and subtitle burn-in run locally in your browser.',
        },
        {
          q: 'Is there any watermark on the exported captioned MP4?',
          a: 'Never. All exported .SRT, .VTT, and MP4 videos are 100% watermark-free.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI ऑटो सबटायटल जनरेटर कसा वापरावा?',
      steps: [
        'MP4/WebM/MOV व्हिडिओ किंवा MP3/WAV ऑडिओ अपलोड करा (किंवा सॅम्पल क्लिप / स्क्रिप्ट वापरा).',
        'मराठी, हिंदी, हिंग्लिश किंवा इंग्रजी भाषा निवडा आणि "Generate AI Timed Subtitles" वर क्लिक करा.',
        'टाइमलाइन एडिटरमधून हवा असल्यास मजकूर किंवा वेळ बदला किंवा एका क्लिकने सर्व कॅप्शन अनुवादित करा.',
        'Reels कॅप्शन स्टाईल निवडा, प्रिव्ह्यू पहा आणि .SRT, .VTT किंवा कॅप्शन लावलेला MP4 डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'मराठी, हिंदी आणि हिंग्लिश व्हिडिओंसाठी ऑटो सबटायटल्स मिळतात का?',
          a: 'होय! Gemini AI मराठी, हिंदी, हिंग्लिश आणि इंग्रजी आवाजाचे अचूक वेळेनुसार सबटायटल्स तयार करते.',
        },
        {
          q: '.SRT फाईलसोबत थेट व्हिडिओवर कॅप्शन लावून MP4 डाउनलोड होतो का?',
          a: 'होय, तुम्ही .SRT व .VTT फाईल डाउनलोड करू शकता किंवा थेट व्हिडिओवर स्टायलिश कॅप्शन लावून MP4 एक्सपोर्ट करू शकता.',
        },
        {
          q: 'मोठे व्हिडिओ सर्व्हरवर अपलोड होतात का?',
          a: 'नाही! तुमचा ब्राउझर फक्त लहान ऑडिओ ट्रॅक ट्रान्सक्रिप्शनसाठी वापरतो आणि व्हिडिओवर कॅप्शन बसवून MP4 तयार करण्याचे संपूर्ण काम तुमच्या ब्राउझरमध्ये होते.',
        },
        {
          q: 'डाउनलोड केलेल्या व्हिडिओवर वॉटरमार्क असतो का?',
          a: 'नाही, सर्व .SRT, .VTT आणि MP4 व्हिडिओ पूर्णपणे वॉटरमार्कशिवाय मिळतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI ऑटो सबटाइटल जनरेटर का उपयोग कैसे करें?',
      steps: [
        'MP4/WebM/MOV वीडियो या MP3/WAV ऑडियो अपलोड करें (या सैंपल क्लिप / स्क्रिप्ट पेस्ट करें)।',
        'मराठी, हिंदी, हिंग्लिश या अंग्रेजी भाषा चुनें और "Generate AI Timed Subtitles" पर क्लिक करें।',
        'टाइमलाइन एडिटर में कोई भी लाइन या टाइमस्टैम्प एडिट करें या एक क्लिक में सभी कैप्शन ट्रांसलेट करें।',
        'अपना पसंदीदा Reels कैप्शन स्टाइल चुनें, लाइव प्रीव्यू देखें और .SRT, .VTT या बर्न-इन कैप्शन MP4 डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या यह मराठी, हिंदी और हिंग्लिश वीडियो के लिए ऑटो सबटाइटल बनाता है?',
          a: 'हाँ! Gemini Speech AI मराठी, हिंदी, हिंग्लिश और अंग्रेजी ऑडियो को सटीक टाइम-सिंक्ड कैप्शन में बदलता है।',
        },
        {
          q: 'क्या .SRT/.VTT फाइलों के साथ कैप्शन वाला MP4 वीडियो भी डाउनलोड कर सकते हैं?',
          a: 'हाँ, आप YouTube के लिए .SRT/.VTT फाइलें डाउनलोड कर सकते हैं या वीडियो पर स्टाइलिश कैप्शन बर्न करके MP4 एक्सपोर्ट कर सकते हैं।',
        },
        {
          q: 'क्या मेरा पूरा बड़ा वीडियो सर्वर पर अपलोड होता है?',
          a: 'नहीं, आपका ब्राउज़र ट्रांसक्रिप्शन के लिए सिर्फ हल्का ऑडियो ट्रैक निकालता है, और पूरा वीडियो रेंडरिंग व बर्न-इन आपके ब्राउज़र के अंदर लोकल चलता है।',
        },
        {
          q: 'क्या एक्सपोर्ट किए गए MP4 पर वॉटरमार्क होता है?',
          a: 'नहीं, सभी .SRT, .VTT और MP4 वीडियो पूरी तरह वॉटरमार्क-फ्री डाउनलोड होते हैं।',
        },
      ],
    },
  },
  '/ai-video-dubber': {
    en: {
      howToTitle: 'How to Dub Any Video into Another Language with AI',
      steps: [
        'Upload an MP4/WebM/MOV video or MP3/WAV audio (or load a sample clip / paste dialogue script).',
        'Select target dubbing language (Marathi, Hindi, English, or 6 other Indian languages), AI voice actor, and tone, then click "Auto-Transcribe & Translate Script".',
        'Review or edit translated dialogue lines and timestamps, then click "Synthesize AI Dubbed Voiceover" to generate studio WAV clips.',
        'Adjust original background audio ducking vs. dubbed voiceover gain, toggle translated captions, and export a watermark-free MP4 or dubbed WAV.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Which Indian and global languages can I dub videos into?',
          a: 'You can translate and synthesize natural AI voiceovers in Marathi, Hindi, Indian English, Gujarati, Bengali, Tamil, Telugu, Kannada, and Punjabi.',
        },
        {
          q: 'Can I keep subtle background music or original ambience while dubbing?',
          a: 'Yes! Use the Original Video Audio (Ducking) slider (e.g., 15–25%) alongside the AI Dubbed Voiceover Gain slider to blend both tracks smoothly.',
        },
        {
          q: 'Are large video files uploaded completely to the server?',
          a: 'No—your browser extracts only a lightweight mono audio track for speech translation, while final audio mixing and MP4 video rendering run locally in your browser.',
        },
        {
          q: 'Can I also burn translated subtitles onto the dubbed MP4?',
          a: 'Yes, simply keep "Burn Translated Captions" checked before exporting your MP4.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI ने कोणत्याही व्हिडिओचे डबिंग कसे करावे?',
      steps: [
        'MP4/WebM/MOV व्हिडिओ किंवा MP3/WAV ऑडिओ अपलोड करा (किंवा सॅम्पल क्लिप / संवाद वापरा).',
        'लक्ष्य भाषा (मराठी, हिंदी, इंग्रजी किंवा ६ अन्य भाषा), AI व्हॉइस आणि टोन निवडा आणि "Auto-Transcribe & Translate Script" दाबा.',
        'भाषांतरित संवाद व वेळ तपासून "Synthesize AI Dubbed Voiceover" वर क्लिक करा.',
        'मूळ बॅकग्राउंड आवाज व डब व्हॉल्यूम मिक्स करून वॉटरमार्कशिवाय MP4 किंवा WAV डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'व्हिडिओ कोणत्या भाषांमध्ये डब करता येतात?',
          a: 'मराठी, हिंदी, इंग्रजी, गुजराती, बंगाली, तमिळ, तेलुगू, कन्नड आणि पंजाबी अशा ९ भाषांमध्ये नैसर्गिक AI डबिंग उपलब्ध आहे.',
        },
        {
          q: 'डबिंगसोबत मूळ व्हिडिओचे बॅकग्राउंड म्युझिक ठेवता येते का?',
          a: 'होय! Original Video Audio डकिंग स्लायडर २०% वर ठेवून तुम्ही मूळ पार्श्वसंगीत सौम्य ठेवू शकता.',
        },
        {
          q: 'मोठे व्हिडिओ सर्व्हरवर अपलोड होतात का?',
          a: 'नाही, सर्व्हरवर फक्त लहान ऑडिओ ट्रॅक भाषांतरासाठी वापरला जातो आणि अंतिम MP4 रेंडरिंग तुमच्या ब्राउझरमध्ये होते.',
        },
        {
          q: 'डब केलेल्या व्हिडिओवर सबटायटल्सही दिसतात का?',
          a: 'होय, "Burn Translated Captions" पर्याय चालू ठेवून तुम्ही डब आवाज आणि कॅप्शन दोन्ही एकत्र एक्सपोर्ट करू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI से किसी भी वीडियो की डबिंग कैसे करें?',
      steps: [
        'MP4/WebM/MOV वीडियो या MP3/WAV ऑडियो अपलोड करें (या सैंपल क्लिप / स्क्रिप्ट चुनें)।',
        'डबिंग भाषा (मराठी, हिंदी, अंग्रेजी या 6 अन्य भारतीय भाषाएं), AI वॉइस और टोन चुनकर "Auto-Transcribe & Translate Script" पर क्लिक करें।',
        'अनुवादित संवाद और टाइमस्टैम्प की जांच कर "Synthesize AI Dubbed Voiceover" दबाएं।',
        'बैकग्राउंड ऑडियो डकिंग और वॉइसओवर वॉल्यूम सेट कर बिना वॉटरमार्क डब MP4 या WAV डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'मैं किन-किन भाषाओं में वीडियो डब कर सकता हूँ?',
          a: 'आप मराठी, हिंदी, भारतीय अंग्रेजी, गुजराती, बंगाली, तमिल, तेलुगु, कन्नड़ और पंजाबी सहित 9 भाषाओं में डबिंग कर सकते हैं।',
        },
        {
          q: 'क्या डबिंग के साथ वीडियो का बैकग्राउंड संगीत बनाए रखा जा सकता है?',
          a: 'हाँ! Original Video Audio स्लाइडर को 15–25% पर रखकर आप बैकग्राउंड ऑडियो को हल्का रखते हुए नया वॉइसओवर जोड़ सकते हैं।',
        },
        {
          q: 'क्या पूरा वीडियो सर्वर पर अपलोड होता है?',
          a: 'नहीं, आपका ब्राउज़र ट्रांसक्रिप्शन के लिए केवल हल्का ऑडियो ट्रैक निकालता है और फाइनल MP4 मिक्सिंग लोकल ब्राउज़र में होती है।',
        },
        {
          q: 'क्या डब किए गए MP4 में ट्रांसलेटेड कैप्शन भी बर्न किए जा सकते हैं?',
          a: 'जी हाँ, बस "Burn Translated Captions" विकल्प ऑन रखें और एक्सपोर्ट करें।',
        },
      ],
    },
  },
  '/ai-shorts-clipper': {
    en: {
      howToTitle: 'How to Turn Long Videos into Viral 9:16 Shorts with AI',
      steps: [
        'Upload an MP4/WebM/MOV video or MP3/WAV podcast (or load the 10s sample video or paste a transcript).',
        'Pick your preferred Hook & Caption language (Auto, Marathi, Hindi, Hinglish, or English) and click "Find Viral Shorts Highlights".',
        'Select any detected highlight clip, customize its trim timestamps, top hook headline, or caption lines, and preview live.',
        'Choose 9:16 Blurred Frame, 9:16 Center Fill, 1:1 Square, or 16:9, then export a watermark-free MP4 clip.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'How does it convert landscape 16:9 videos into vertical 9:16 Reels?',
          a: 'Choose "9:16 Blurred Frame" to keep the entire widescreen frame sharp over an aesthetic blurred backdrop, or "9:16 Center Fill" for an edge-to-edge vertical crop.',
        },
        {
          q: 'Can I edit the AI-detected timestamps and viral hook headline?',
          a: 'Yes! Every clip start/end time, top hook banner text, and caption line is fully editable with instant canvas preview.',
        },
        {
          q: 'Are large video files uploaded completely to the server?',
          a: 'No—your browser extracts only a compact mono audio track for speech analysis, while video slicing, reframing, and MP4 rendering happen locally in your browser.',
        },
        {
          q: 'Do exported Shorts clips contain any watermark?',
          a: 'Never. Every exported 720p or 1080p MP4 clip is 100% watermark-free.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI ने मोठ्या व्हिडिओतून व्हायरल 9:16 शॉर्ट्स कसे बनवावेत?',
      steps: [
        'MP4/WebM/MOV व्हिडिओ किंवा MP3/WAV पॉडकास्ट अपलोड करा (किंवा सॅम्पल व्हिडिओ / स्क्रिप्ट वापरा).',
        'हूक व कॅप्शन भाषा (Auto, मराठी, हिंदी, हिंग्लिश, इंग्रजी) निवडून "Find Viral Shorts Highlights" दाबा.',
        'AI ने शोधलेल्या क्लिपपैकी कोणतीही क्लिप निवडा, वेळ, हूक बॅनर आणि कॅप्शन हवे तसे एडिट करा.',
        '9:16 Blurred Frame किंवा Center Fill निवडून वॉटरमार्कशिवाय MP4 क्लिप डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: '16:9 वाइडस्क्रीन व्हिडिओतून 9:16 Reels कशी बनते?',
          a: '9:16 Blurred Frame मध्ये मूळ व्हिडिओ मध्यभागी स्पष्ट राहतो व मागे ब्लर बॅकग्राउंड दिसते, किंवा Center Fill ने पूर्ण स्क्रीन क्रॉप होतो.',
        },
        {
          q: 'AI ने सुचवलेली वेळ आणि हूक बॅनर बदलता येते का?',
          a: 'होय! प्रत्येक क्लिपची सुरुवात/शेवट वेळ, वरचा हूक मजकूर आणि कॅप्शन लाईन्स तुम्ही कधीही बदलू शकता.',
        },
        {
          q: 'संपूर्ण मोठा व्हिडिओ सर्व्हरवर अपलोड होतो का?',
          a: 'नाही, फक्त हलका ऑडिओ ट्रॅक विश्लेषणासाठी वापरला जातो आणि क्लिप कटिंग व MP4 रेंडरिंग तुमच्या ब्राउझरमध्ये होते.',
        },
        {
          q: 'डाउनलोड केलेल्या शॉर्ट्स MP4 वर वॉटरमार्क असतो का?',
          a: 'नाही, सर्व शॉर्ट्स MP4 पूर्णपणे मोफत आणि वॉटरमार्कशिवाय मिळतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI से लंबे वीडियो से वायरल 9:16 Shorts कैसे बनाएं?',
      steps: [
        'MP4/WebM/MOV वीडियो या MP3/WAV पॉडकास्ट अपलोड करें (या सैंपल वीडियो / ट्रांसक्रिप्ट चुनें)।',
        'हुक व कैप्शन भाषा (Auto, मराठी, हिंदी, हिंग्लिश, अंग्रेजी) चुनकर "Find Viral Shorts Highlights" दबाएं।',
        'AI द्वारा निकाली गई किसी भी हाइलाइट क्लिप को चुनें और ट्रिम टाइम, हुक बैनर व कैप्शन लाइन एडिट करें।',
        '9:16 Blurred Frame या Center Fill चुनें और बिना वॉटरमार्क MP4 क्लिप एक्सपोर्ट करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: '16:9 लैंडस्केप वीडियो को 9:16 वर्टिकल Reels में कैसे बदला जाता है?',
          a: '9:16 Blurred Frame से मुख्य वीडियो बीच में शार्प दिखता है और पीछे ब्लर बैकग्राउंड रहता है, या Center Fill से फुल-स्क्रीन क्रॉप होता है।',
        },
        {
          q: 'क्या मैं AI द्वारा बताए गए टाइमस्टैम्प और हुक बैनर को एडिट कर सकता हूँ?',
          a: 'हाँ, हर क्लिप का स्टार्ट/एंड टाइम, ऊपर का हुक बैनर और कैप्शन पूरी तरह एडिटेबल हैं।',
        },
        {
          q: 'क्या मेरी पूरी बड़ी वीडियो फाइल सर्वर पर अपलोड होती है?',
          a: 'नहीं, आपका ब्राउज़र एनालिसिस के लिए केवल हल्का ऑडियो ट्रैक निकालता है और MP4 क्लिप रेंडरिंग लोकल होती है।',
        },
        {
          q: 'क्या एक्सपोर्ट किए गए Shorts MP4 में वॉटरमार्क होता है?',
          a: 'नहीं, सभी 720p व 1080p Shorts MP4 पूरी तरह वॉटरमार्क-फ्री होते हैं।',
        },
      ],
    },
  },
  '/ai-podcast-studio': {
    en: {
      howToTitle: 'How to Create a 2-Host AI Podcast & Audiogram Video Online',
      steps: [
        'Enter your podcast topic, article summary, or notes—or click one of the Marathi, Hindi, or English starter presets.',
        'Customize Host 1 & Host 2 names, language, conversation tone, and click "Generate 2-Host Podcast Script".',
        'Edit any line or swap host turns, select distinct studio AI voices (Puck, Kore, Charon, Fenrir, Zephyr), and click "Synthesize Multi-Speaker Audio".',
        'Preview the live dual-speaker equalizer canvas, pick 16:9 YouTube, 9:16 Reels, or 1:1 Square, and download .WAV audio or watermark-free .MP4 audiogram.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does it really use two distinct AI voices in one conversation?',
          a: 'Yes! You pick separate voices for Host 1 and Host 2, and Gemini multi-speaker speech synthesis renders natural conversational pacing between both hosts in a single WAV episode.',
        },
        {
          q: 'Which languages are supported for podcast scripts and voiceovers?',
          a: 'You can generate natural podcasts in Marathi, Hindi, Hinglish, and Indian English—with full script editing before audio synthesis.',
        },
        {
          q: 'Can I publish the output as both audio and video?',
          a: 'Yes! Download the lossless .WAV audio file for Spotify/Apple Podcasts or export an animated audiogram .MP4 with live captions for YouTube, Instagram Reels, and LinkedIn.',
        },
        {
          q: 'Do exported WAV or MP4 audiograms have watermarks?',
          a: 'No—both WAV audio tracks and 16:9 / 9:16 / 1:1 MP4 audiogram exports are 100% watermark-free.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI द्वारे २ होस्ट पॉडकास्ट आणि ऑडिओग्राम व्हिडिओ कसा बनवायचा?',
      steps: [
        'तुमचा पॉडकास्ट विषय किंवा नोट्स लिहा (किंवा मराठी, हिंदी, इंग्रजी स्टार्टर प्रीसेट निवडा).',
        'Host 1 व Host 2 ची नावे, भाषा आणि टोन निवडून "Generate 2-Host Podcast Script" वर क्लिक करा.',
        'हव्या त्या ओळी एडिट करा, दोन्ही होस्टसाठी वेगवेगळे AI आवाज निवडा आणि "Synthesize Multi-Speaker Audio" दाबा.',
        'लाइव्ह ऑडिओग्राम प्रीव्ह्यू तपासून .WAV ऑडिओ किंवा 16:9 / 9:16 / 1:1 .MP4 व्हिडिओ वॉटरमार्कशिवाय डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'एकाच पॉडकास्टमध्ये दोन वेगवेगळे आवाज बोलतात का?',
          a: 'होय! Host 1 आणि Host 2 साठी तुम्ही वेगवेगळे AI आवाज निवडू शकता आणि Gemini दोन्ही होस्टचा नैसर्गिक संवाद तयार करते.',
        },
        {
          q: 'कोणत्या भाषांमध्ये AI पॉडकास्ट बनवता येतो?',
          a: 'मराठी, हिंदी, हिंग्लिश आणि इंग्रजीमध्ये स्क्रिप्ट आणि ड्युअल व्हॉइस पॉडकास्ट तयार करता येतो.',
        },
        {
          q: 'ऑडिओ आणि व्हिडिओ दोन्ही स्वरूपात डाउनलोड मिळते का?',
          a: 'होय, तुम्ही थेट .WAV ऑडिओ तसेच लाइव्ह कॅप्शन व वेव्हफॉर्म असलेला .MP4 ऑडिओग्राम व्हिडिओ डाउनलोड करू शकता.',
        },
        {
          q: 'WAV किंवा MP4 मध्ये कोणताही वॉटरमार्क असतो का?',
          a: 'नाही, दोन्ही फाइल्स पूर्णपणे मोफत आणि वॉटरमार्कशिवाय मिळतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI से 2-होस्ट पॉडकास्ट और ऑडियोग्राम वीडियो कैसे बनाएं?',
      steps: [
        'अपना पॉडकास्ट टॉपिक या नोट्स लिखें (या मराठी, हिंदी, अंग्रेजी स्टार्टर प्रीसेट चुनें)।',
        'Host 1 व Host 2 के नाम, भाषा और टोन चुनकर "Generate 2-Host Podcast Script" पर क्लिक करें।',
        'संवाद की किसी भी लाइन को एडिट करें, दोनों होस्ट के लिए अलग AI वॉइस चुनें और "Synthesize Multi-Speaker Audio" दबाएं।',
        'लाइव ऑडियोग्राम कैनवास प्रीव्यू देखें और बिना वॉटरमार्क .WAV ऑडियो या 16:9 / 9:16 / 1:1 .MP4 वीडियो डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या पॉडकास्ट में दो अलग-अलग AI आवाज़ें बात करती हैं?',
          a: 'जी हाँ! आप Host 1 और Host 2 के लिए अलग-अलग वॉइस चुनते हैं और Gemini मल्टी-स्पीकर सिंथेसिस दोनों की नेचुरल बातचीत तैयार करता है।',
        },
        {
          q: 'पॉडकास्ट किन-किन भाषाओं में बनाया जा सकता है?',
          a: 'आप मराठी, हिंदी, हिंग्लिश और भारतीय अंग्रेजी में स्क्रिप्ट और डुअल-स्पीकर वॉइसओवर बना सकते हैं।',
        },
        {
          q: 'क्या मैं सिर्फ ऑडियो और वीडियो दोनों एक्सपोर्ट कर सकता हूँ?',
          a: 'हाँ, आप स्टैंडअलोन .WAV ऑडियो डाउनलोड कर सकते हैं या YouTube व Reels के लिए एनिमेटेड ऑडियोग्राम .MP4 एक्सपोर्ट कर सकते हैं।',
        },
        {
          q: 'क्या WAV या MP4 डाउनलोड पर कोई वॉटरमार्क होता है?',
          a: 'नहीं, ऑडियो और ऑडियोग्राम MP4 दोनों 100% वॉटरमार्क-फ्री मिलते हैं।',
        },
      ],
    },
  },
  '/ai-music-studio': {
    en: {
      howToTitle: 'How to Compose Royalty-Free Background Music & Visualizer MP4 Online',
      steps: [
        'Describe your video mood, scene, or genre—or load one of the instant scores (Lo-Fi Monsoon Chai, Festive Sitar & Dhol, Cinematic Film Rise, Upbeat Reels).',
        'Select your track length (15s, 30s, 45s, or 60s) and click "Compose Score with Gemini AI".',
        'Customize the BPM tempo, lead instrument, and 4 stem mixer levels (Melody, Chords, Bass, Drums), then click "Apply Mix & Re-Render Audio".',
        'Preview on the live animated vinyl visualizer and download lossless .WAV audio or watermark-free 16:9, 9:16, or 1:1 .MP4 video.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I use these generated tracks in YouTube videos, Reels, and commercial ads?',
          a: 'Yes! Every track is freshly synthesized locally from an original Gemini AI musical arrangement, so you get clean, royalty-free stereo WAV and MP4 files ready for Reels, YouTube, and podcasts.',
        },
        {
          q: 'Can I control tempo and turn off drums or melody separately?',
          a: 'Yes! Adjust the BPM slider (60–155 BPM), switch the lead instrument, or rebalance Melody, Warm Chords, Sub Bass, and Drums sliders anytime and re-render in seconds.',
        },
        {
          q: 'What export formats are supported?',
          a: 'You can download 44.1kHz stereo .WAV audio for video editors or export an animated vinyl-spectrum .MP4 video in 16:9, 9:16 Reels, or 1:1 Square.',
        },
        {
          q: 'Are there any watermarks or audio tags in the exported score?',
          a: 'None at all—100% clean stereo audio and watermark-free visualizer MP4 exports.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI ने मोफत बॅकग्राउंड संगीत व व्हिज्युअलायझर MP4 कसे बनवावे?',
      steps: [
        'तुमच्या व्हिडिओचा मूड किंवा थीम लिहा (किंवा Lo-Fi, Festive Sitar, Cinematic किंवा Upbeat प्रीसेट निवडा).',
        'ट्रॅकचा कालावधी (15s, 30s, 45s, 60s) निवडून "Compose Score with Gemini AI" दाबा.',
        'हवा तसा BPM स्पीड, लीड इन्स्ट्रुमेंट आणि ४ स्टेम स्लायडर बदलून "Apply Mix & Re-Render Audio" वर क्लिक करा.',
        'लाइव्ह प्रीव्ह्यू ऐकून स्टिरिओ .WAV ऑडिओ किंवा 16:9 / 9:16 / 1:1 .MP4 व्हिडिओ मोफत डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'हे संगीत YouTube, Instagram Reels आणि जाहिरातींमध्ये वापरता येते का?',
          a: 'होय! प्रत्येक ट्रॅक मूळ AI संगीत रचनेवरून तयार होतो, त्यामुळे तो कॉपीराइट-मुक्त आणि वॉटरमार्कशिवाय वापरता येतो.',
        },
        {
          q: 'संगीताचा वेग (BPM) किंवा वाद्ये बदलता येतात का?',
          a: 'होय, तुम्ही BPM स्लायडर तसेच Melody, Chords, Bass आणि Drums लेव्हल हवे तसे बदलून लगेच नवीन ऑडिओ मिळवू शकता.',
        },
        {
          q: 'कोणत्या फॉरमॅटमध्ये फाइल डाउनलोड होते?',
          a: 'उच्च-दर्जाची 44.1kHz स्टिरिओ .WAV ऑडिओ फाइल तसेच 16:9, 9:16 किंवा 1:1 ऑडिओ व्हिज्युअलायझर .MP4 डाउनलोड करता येते.',
        },
        {
          q: 'ऑडिओ किंवा व्हिडिओमध्ये कोणताही वॉटरमार्क असतो का?',
          a: 'नाही, पूर्णपणे स्वच्छ ऑडिओ आणि वॉटरमार्क-मुक्त MP4 मिळतो.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI से रॉयल्टी-फ्री बैकग्राउंड म्यूज़िक और विज़ुअलाइज़र MP4 कैसे बनाएं?',
      steps: [
        'अपने वीडियो का मूड या सीन लिखें (या Lo-Fi, Festive Sitar, Cinematic या Upbeat प्रीसेट चुनें)।',
        'ट्रैक की लंबाई (15s, 30s, 45s, 60s) चुनें और "Compose Score with Gemini AI" पर क्लिक करें।',
        'अपनी पसंद के अनुसार BPM टेम्पो, लीड इंस्ट्रूमेंट और 4 स्टेम मिक्सर स्लाइडर एडजस्ट कर ऑडियो री-रेंडर करें।',
        'लाइव विज़ुअलाइज़र पर सुनें और बिना वॉटरमार्क स्टीरियो .WAV या 16:9 / 9:16 / 1:1 .MP4 वीडियो डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या मैं इस म्यूज़िक को YouTube, Reels और व्यावसायिक विज्ञापनों में उपयोग कर सकता हूँ?',
          a: 'जी हाँ! हर ट्रैक नई Gemini AI संगीत संरचना से बनता है, इसलिए आप इसे बिना कॉपीराइट टेंशन के इस्तेमाल कर सकते हैं।',
        },
        {
          q: 'क्या मैं बीट्स, मेलोडी या BPM टेम्पो अलग-अलग बदल सकता हूँ?',
          a: 'बिल्कुल! आप BPM (60–155) और Melody, Chords, Bass व Drums के वॉल्यूम कभी भी मिक्स करके नया मास्टर रेंडर कर सकते हैं।',
        },
        {
          q: 'डाउनलोड किस फॉर्मेट में मिलता है?',
          a: 'आप वीडियो एडिटर के लिए लॉसलेस 44.1kHz स्टीरियो .WAV या YouTube/Reels के लिए एनिमेटेड विज़ुअलाइज़र .MP4 डाउनलोड कर सकते हैं।',
        },
        {
          q: 'क्या एक्सपोर्ट में कोई ऑडियो टैग या वॉटरमार्क होता है?',
          a: 'नहीं—दोनों .WAV ऑडियो और .MP4 वीडियो पूरी तरह वॉटरमार्क-फ्री हैं।',
        },
      ],
    },
  },
  '/ai-ats-resume-tailor': {
    en: {
      howToTitle: 'How to Tailor Your Resume for ATS & Generate a Cover Letter PDF Free',
      steps: [
        'Paste your current resume text or bullet points on the left—or load one of the global USD salary presets ($120k–$175k) to test.',
        'Paste the target Job Description on the right and optionally enter Target Role, Company Name, and preferred writing tone.',
        'Click "Tailor Resume & Cover Letter with AI" to view your ATS match uplift, matched/missing keywords, rewritten impact bullets, and custom cover letter.',
        'Edit any line inline, pick US Letter or A4 page format, and download watermark-free selectable-text PDFs at $0.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are the exported Resume and Cover Letter PDFs truly ATS-readable?',
          a: 'Yes! Unlike screenshot-based builders, our exporter writes clean, single-column selectable text directly into standard US Letter and A4 PDFs so Greenhouse, Lever, Workday, and iCIMS parse every keyword accurately.',
        },
        {
          q: 'Does it invent fake jobs or credentials on my resume?',
          a: 'No. The optimizer strictly reframes your real achievements with stronger action verbs, measurable impact focus, and exact keywords from the target Job Description.',
        },
        {
          q: 'Is there any paywall or $29 subscription required to download PDFs?',
          a: 'Never—tailoring, keyword gap analysis, cover letter generation, and both US Letter & A4 PDF downloads are $0 and watermark-free.',
        },
        {
          q: 'Can I edit the rewritten bullets and cover letter before downloading?',
          a: 'Yes! Every headline, summary, core skill, bullet point, and cover letter paragraph is fully editable with one-click copy and instant PDF export.',
        },
      ],
    },
    mr: {
      howToTitle: 'ATS नुसार रेझ्युमे आणि कव्हर लेटर PDF मोफत कसा बनवावा?',
      steps: [
        'डावीकडे तुमचा सध्याचा रेझ्युमे किंवा अनुभव पेस्ट करा (किंवा ग्लोबल सॅम्पल प्रीसेट निवडा).',
        'उजवीकडे टार्गेट कंपनीचे जॉब डिस्क्रिप्शन पेस्ट करून भूमिका व कंपनीचे नाव भरा.',
        '"Tailor Resume & Cover Letter with AI" वर क्लिक करून ATS स्कोर, सुधारित बुलेट्स आणि कव्हर लेटर मिळवा.',
        'हवे तसे बदल करून US Letter किंवा A4 फॉरमॅटमध्ये स्वच्छ PDF मोफत डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'डाउनलोड होणारा PDF खरोखर ATS सॉफ्टवेअर वाचू शकते का?',
          a: 'होय! हा PDF फोटो नसून स्वच्छ सिंगल-कॉलम सिलेक्टेबल टेक्स्ट PDF आहे, जो सर्व आधुनिक ATS प्रणाली सहज वाचतात.',
        },
        {
          q: 'रेझ्युमेमध्ये चुकीची किंवा खोटी माहिती जोडली जाते का?',
          a: 'नाही, तुमचा खरा अनुभव आणि कौशल्ये अधिक प्रभावी शब्द व कीवर्ड्समध्ये मांडली जातात.',
        },
        {
          q: 'PDF डाउनलोड करण्यासाठी कोणतेही शुल्क किंवा सदस्यत्व लागते का?',
          a: 'नाही, विश्लेषण आणि US Letter / A4 PDF डाउनलोड १००% मोफत व वॉटरमार्कशिवाय आहेत.',
        },
        {
          q: 'डाउनलोड करण्यापूर्वी मजकूर बदलता येतो का?',
          a: 'होय, तुम्ही प्रत्येक ओळ, कौशल्ये आणि कव्हर लेटरमधील परिच्छेद हवे तसे एडिट करू शकता.',
        },
      ],
    },
    hi: {
      howToTitle: 'जॉब के अनुसार ATS रिज्यूमे और कवर लेटर PDF फ्री कैसे बनाएं?',
      steps: [
        'बाईं ओर अपना मौजूदा रिज्यूमे या अनुभव पेस्ट करें (या ग्लोबल सैंपल प्रीसेट चुनें)।',
        'दाईं ओर टारगेट जॉब डिस्क्रिप्शन पेस्ट करें और रोल व कंपनी का नाम भरें।',
        '"Tailor Resume & Cover Letter with AI" पर क्लिक करके ATS स्कोर बूस्ट, कीवर्ड्स और कस्टम कवर लेटर पाएं।',
        'किसी भी लाइन को एडिट करें और US Letter या A4 फॉर्मेट में बिना वॉटरमार्क PDF डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या एक्सपोर्ट की गई PDF वास्तव में ATS-फ्रेंडली होती है?',
          a: 'जी हाँ! यह इमेज स्क्रीनशॉट नहीं बल्कि सिंगल-कॉलम सेलेक्टेबल-टेक्स्ट PDF है जिसे Workday, Greenhouse और Lever जैसे ATS आसानी से पढ़ते हैं।',
        },
        {
          q: 'क्या AI रिज्यूमे में कोई नकली अनुभव जोड़ता है?',
          a: 'नहीं, यह केवल आपके वास्तविक अनुभव को मजबूत एक्शन-वर्ब और जॉब डिस्क्रिप्शन के सही कीवर्ड्स के साथ प्रस्तुत करता है।',
        },
        {
          q: 'क्या रिज्यूमे या कवर लेटर PDF डाउनलोड करने के लिए कोई शुल्क लगता है?',
          a: 'बिल्कुल नहीं—सब कुछ $0 फ्री है और PDF में कोई वॉटरमार्क नहीं होता।',
        },
        {
          q: 'क्या मैं PDF डाउनलोड से पहले हर बुलेट और कवर लेटर एडिट कर सकता हूँ?',
          a: 'हाँ, हर सेक्शन पूरी तरह एडिटेबल है और आप एक क्लिक में टेक्स्ट कॉपी भी कर सकते हैं।',
        },
      ],
    },
  },
  '/ai-viral-clip-extractor': {
    en: {
      howToTitle: 'How to Extract Viral 9:16 Clips with Bold Animated Captions Free',
      steps: [
        'Upload an MP4/WebM/audio recording or switch to Transcript mode to paste long-form text with [MM:SS] timestamps.',
        'Choose how many highlight clips to extract (2 to 5) and click "Detect Viral Hooks" so Gemini AI scores hook strength and cuts timestamps.',
        'Pick a bold animated caption preset (Bold Pop Impact, Creator Bounce, Active Word Box, or Minimal Studio) and 9:16 Smart Blur or Center Fill framing.',
        'Fine-tune start/end timestamps or highlight words inline, preview live playback, and export watermark-free 720p or 1080p MP4.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Can I paste a YouTube transcript with timestamps instead of uploading a giant video?',
          a: 'Yes! You can paste any timestamped transcript ([00:15], [01:20]) directly to detect viral hooks and caption timings instantly, or upload a local video/audio file.',
        },
        {
          q: 'Are the animated captions burned directly into the exported 9:16 MP4 video?',
          a: 'Yes! Bold pop-in karaoke captions with active word highlighting, the top hook headline, and the retention progress bar are rendered right onto every MP4 frame.',
        },
        {
          q: 'Is there a $29/month subscription or watermark on exported Shorts?',
          a: 'Never—AI hook extraction, word-highlighted caption presets, and 720p/1080p vertical MP4 exports are $0 free and completely watermark-free.',
        },
        {
          q: 'Which vertical ratios are supported for TikTok, Instagram Reels, and YouTube Shorts?',
          a: 'You can export 9:16 Smart Blur, 9:16 Center Fill, 4:5 Portrait Feed, or 1:1 Square Post in one click.',
        },
      ],
    },
    mr: {
      howToTitle: 'मोठ्या व्हिडिओतून अ‍ॅनिमेटेड कॅप्शनसह 9:16 व्हायरल शॉर्ट्स मोफत कसे बनवावेत?',
      steps: [
        'व्हिडिओ/ऑडिओ फाईल अपलोड करा किंवा [MM:SS] टाइमस्टॅम्पसह स्क्रिप्ट पेस्ट करा.',
        '"Detect Viral Hooks" वर क्लिक करून Gemini AI द्वारे सर्वोत्तम व्हायरल हुक्स निवडा.',
        'बोल्ड अ‍ॅनिमेटेड कॅप्शन स्टाईल आणि 9:16 स्मार्ट ब्लर किंवा झूम लेआउट निवडा.',
        'थेट प्रीव्ह्यू तपासा आणि वॉटरमार्कशिवाय 720p किंवा 1080p MP4 डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'व्हिडिओ अपलोड न करता फक्त टाइमस्टॅम्प स्क्रिप्टवरून क्लिप्स मिळतात का?',
          a: 'होय, तुम्ही टाइमस्टॅम्प असलेली स्क्रिप्ट पेस्ट करूनही व्हायरल हुक्स व अ‍ॅनिमेटेड कॅप्शन शॉर्ट्स तयार करू शकता.',
        },
        {
          q: 'निर्यात केलेल्या MP4 वर वॉटरमार्क असतो का?',
          a: 'नाही, सर्व 9:16 क्लिप्स आणि अ‍ॅनिमेटेड कॅप्शन्स १००% मोफत व वॉटरमार्कशिवाय मिळतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'लॉन्ग वीडियो से एनिमेटेड कैप्शन वाले 9:16 वायरल क्लिप्स फ्री कैसे बनाएं?',
      steps: [
        'अपना वीडियो/ऑडियो अपलोड करें या [MM:SS] टाइमस्टैम्प के साथ ट्रांसक्रिप्ट पेस्ट करें।',
        '"Detect Viral Hooks" पर क्लिक करके Gemini AI से हाई-स्कोर वायरल मोमेंट्स निकालें।',
        'बोल्ड एनिमेटेड कैप्शन स्टाइल और 9:16 स्मार्ट ब्लर या सेंटर ज़ूम फ्रेमिंग चुनें।',
        'लाइव प्रिव्यू देखकर बिना वॉटरमार्क 720p या 1080p MP4 डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या बड़े वीडियो के बिना टाइमस्टैम्प ट्रांसक्रिप्ट से भी वायरल क्लिप्स निकलते हैं?',
          a: 'हाँ! आप सीधे [00:15] टाइमस्टैम्प वाली स्क्रिप्ट पेस्ट करके हुक स्कोरिंग और एनिमेटेड कैप्शन शॉर्ट्स बना सकते हैं।',
        },
        {
          q: 'क्या एक्सपोर्ट किए गए 9:16 MP4 वीडियो में कोई वॉटरमार्क होता है?',
          a: 'बिल्कुल नहीं—सारे एनिमेटेड कैप्शन और 720p/1080p एक्सपोर्ट पूरी तरह $0 फ्री और वॉटरमार्क-रहित हैं।',
        },
      ],
    },
  },
  '/ai-headshot-generator': {
    en: {
      howToTitle: 'How to Generate Studio Corporate & LinkedIn Headshots Free',
      steps: [
        'Upload a front-facing casual selfie (JPG, PNG, or WebP) or load the built-in Sample Portrait to preview immediately.',
        'Pick a studio preset (Corporate Suit, Tech Startup, LinkedIn Studio, Executive Charcoal, Venture Keynote, or Minimal White) and 1:1 or 4:5 aspect ratio.',
        'Click "Generate 4 Studio Headshots" to render photorealistic shots via fal.ai cloud GPU (when configured) or instant browser AI cutout & studio relighting.',
        'Compare before/after with your original selfie, select any of the 4 studio variations, and download watermark-free HD PNG or LinkedIn JPG at $0.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'How does it work if no fal.ai GPU key is configured yet?',
          a: 'Even without a server FAL_KEY, our browser studio automatically segments your selfie foreground, swaps the cluttered room background for studio-lit corporate backdrops, applies portrait contrast/rim lighting, and exports 4 HD PNG/JPG headshots at $0.',
        },
        {
          q: 'What happens when FAL_KEY is configured on the server?',
          a: 'Your upload routes securely through our backend to fal.ai portrait models (fal-ai/flux-pulid) to synthesize 4 photorealistic studio wardrobe & lighting headshots.',
        },
        {
          q: 'Which aspect ratio should I download for LinkedIn or my resume?',
          a: 'Use 1:1 LinkedIn for circular LinkedIn/Slack/GitHub avatars, and 4:5 Portrait for executive speaker bios, company About pages, and resume headers.',
        },
      ],
    },
    mr: {
      howToTitle: 'सेल्फीतून प्रोफेशनल LinkedIn व कॉर्पोरेट हेडशॉट्स मोफत कसे बनवावेत?',
      steps: [
        'तुमचा स्पष्ट सेल्फी अपलोड करा किंवा त्वरित तपासण्यासाठी Sample Photo निवडा.',
        'Corporate Suit, Tech Startup किंवा LinkedIn Studio स्टाईल आणि 1:1 किंवा 4:5 साईज निवडा.',
        '"Generate 4 Studio Headshots" वर क्लिक करून ४ स्टुडिओ लाइटिंग पोर्ट्रेट्स तयार करा.',
        'तुमचा आवडता शॉट निवडून वॉटरमार्कशिवाय HD PNG किंवा LinkedIn JPG मोफत डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'हेडशॉट्सवर कोणताही वॉटरमार्क किंवा शुल्क असते का?',
          a: 'नाही, ४ स्टुडिओ हेडशॉट्स आणि HD PNG/JPG डाउनलोड्स $0 मोफत व वॉटरमार्कशिवाय आहेत.',
        },
        {
          q: 'क्लाउड fal.ai की नसतानाही टूल काम करते का?',
          a: 'होय, ब्राउझरमध्येच AI बॅकग्राउंड कटआउट आणि स्टुडिओ लाइटिंग प्रिव्यू त्वरित काम करते.',
        },
      ],
    },
    hi: {
      howToTitle: 'सेल्फी से फ्री LinkedIn और कॉर्पोरेट स्टूडियो हेडशॉट्स कैसे बनाएं?',
      steps: [
        'अपनी स्पष्ट सेल्फी (JPG, PNG या WebP) अपलोड करें या Sample Photo से तुरंत टेस्ट करें।',
        'Corporate Suit, Tech Startup या LinkedIn Studio स्टाइल और 1:1 या 4:5 अनुपात चुनें।',
        '"Generate 4 Studio Headshots" पर क्लिक करके 4 स्टूडियो पोर्ट्रेट शॉट्स तैयार करें।',
        'ओरिजिनल सेल्फी से तुलना करें और बिना वॉटरमार्क HD PNG या LinkedIn JPG मुफ्त डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या fal.ai की बिना भी यह हेडशॉट टूल काम करता है?',
          a: 'हाँ! ब्राउज़र-आधारित AI कटआउट और स्टूडियो रीलाइटिंग बैकअप से 4 HD स्टूडियो पोर्ट्रेट्स तुरंत बनते हैं।',
        },
        {
          q: 'क्या डाउनलोड किए गए हेडशॉट्स पर कोई वॉटरमार्क होता है?',
          a: 'बिल्कुल नहीं—1:1 और 4:5 दोनों HD PNG और LinkedIn JPG $0 फ्री व वॉटरमार्क-रहित हैं।',
        },
      ],
    },
  },
  '/ai-virtual-tryon': {
    en: {
      howToTitle: 'How to Use AI Virtual Model & Cloth Try-On Free',
      steps: [
        'Upload a clean garment photo (shirt, blazer, dress, jacket, or kurta) or pick one of the 4 built-in studio sample garments.',
        'Select the garment category (Tops, Dresses/One-Piece, Bottoms, or Auto Detect) and choose a fashion model pose—or upload your own model photo.',
        'Click "Generate Virtual Try-On" to run fal.ai Virtual Try-On neural draping (when configured) or instant browser cutout fitting.',
        'Adjust scale or fit offset sliders, compare Try-On Result vs Garment Photo, and download watermark-free Lookbook PNG or E-Commerce JPG at $0.',
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'What happens if FAL_KEY is not configured yet?',
          a: 'Our browser lookbook studio automatically isolates your garment silhouette, composites it cleanly onto your chosen model pose or uploaded photo, renders 3 studio lighting variants, and exports HD PNG/JPG at $0.',
        },
        {
          q: 'What happens when fal.ai Virtual Try-On API is active?',
          a: 'When FAL_KEY is configured on the server, uploads route securely to fal.ai Virtual Try-On models (fal-ai/fashn/tryon/v1.6) to synthesize photorealistic cloth drape and folds on the target pose.',
        },
        {
          q: 'Can Shopify and D2C sellers use the downloaded lookbook images?',
          a: 'Yes! Every Lookbook PNG and E-Commerce JPG is exported watermark-free at $0 for catalogs, product pages, and social promos.',
        },
      ],
    },
    mr: {
      howToTitle: 'AI व्हर्च्युअल मॉडेल व कपडे ट्राय-ऑन मोफत कसे वापरावे?',
      steps: [
        'शर्ट, ब्लेझर, ड्रेस किंवा कुर्त्याचा फोटो अपलोड करा किंवा सॅम्पल गारमेंट निवडा.',
        'कपड्यांचा प्रकार (Tops, Dress, Bottoms) आणि ४ मॉडेल पोजपैकी एक निवडा किंवा स्वतःचा फोटो अपलोड करा.',
        '"Generate Virtual Try-On" वर क्लिक करून fal.ai किंवा ब्राउझर लूकबुक फिटिंग पहा.',
        'आवडता लूक निवडून वॉटरमार्कशिवाय HD PNG किंवा E-Commerce JPG मोफत डाउनलोड करा.',
      ],
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'क्लाउड fal.ai की नसतानाही व्हर्च्युअल ट्राय-ऑन काम करते का?',
          a: 'होय, ब्राउझरमध्येच कपड्यांचा कटआउट तयार होऊन ४ मॉडेल पोजवर लूकबुक प्रिव्ह्यू व HD डाउनलोड त्वरित मिळते.',
        },
        {
          q: 'डाउनलोड केलेल्या फोटोंवर वॉटरमार्क असतो का?',
          a: 'नाही, सर्व PNG व JPG लूकबुक इमेजेस $0 मोफत आणि वॉटरमार्कशिवाय मिळतात.',
        },
      ],
    },
    hi: {
      howToTitle: 'AI वर्चुअल मॉडल व क्लॉथ ट्राई-ऑन फ्री कैसे इस्तेमाल करें?',
      steps: [
        'शर्ट, ब्लेज़र, ड्रेस या कुर्ते की साफ फोटो अपलोड करें या 4 सैंपल गारमेंट्स में से एक चुनें।',
        'गारमेंट कैटेगरी (Tops, Dress/One-Piece, Bottoms) और 4 मॉडल पोज़ में से चुनें या अपनी खुद की फोटो अपलोड करें।',
        '"Generate Virtual Try-On" पर क्लिक करके fal.ai क्लाउड ड्रेप या इंस्टेंट ब्राउज़र फिटिंग चलाएं।',
        'स्केल/पोज़िशन एडजस्ट करें और बिना वॉटरमार्क Lookbook PNG या E-Commerce JPG $0 में डाउनलोड करें।',
      ],
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'क्या बिना fal.ai की के भी वर्चुअल ट्राई-ऑन काम करता है?',
          a: 'हाँ! ब्राउज़र कटआउट स्टूडियो कपड़ों को मॉडल पोज़ या आपकी फोटो पर तुरंत फिट करके 3 लुकबुक वेरिएंट्स और HD PNG/JPG देता है।',
        },
        {
          q: 'क्या ई-कॉमर्स कैटलॉग के लिए डाउनलोड इमेज पर कोई वॉटरमार्क होता है?',
          a: 'बिल्कुल नहीं—हर लुकबुक PNG और JPG $0 फ्री और वॉटरमार्क-रहित डाउनलोड होता है।',
        },
      ],
    },
  },
};

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website';
}

const LEGAL_SEO_META: Record<
  LegalRoute,
  PartialUiMap<{ title: string; description: string }>
> = {
  '/about': {
    en: {
      title: 'About Us | SadhanBox',
      description:
        'Learn about SadhanBox — 100% browser-based, privacy-first online tools for Marriage Biodata, Resume, PDF, Images, GST Invoices, and everyday utilities.',
    },
    mr: {
      title: 'आमच्याबद्दल | SadhanBox',
      description:
        'SadhanBox बद्दल जाणून घ्या — बायोडाटा, रेझ्युमे, PDF, फोटो, GST बिल व दैनंदिन कामांसाठी १००% सुरक्षित आणि मोफत ब्राउझर-आधारित साधने.',
    },
    hi: {
      title: 'हमारे बारे में | SadhanBox',
      description:
        'SadhanBox के बारे में जानें — बायोडाटा, रिज्यूमे, PDF, इमेज, GST बिल और दैनिक कार्यों के लिए १००% सुरक्षित और मुफ्त ब्राउज़र-आधारित टूल्स।',
    },
  },
  '/privacy-policy': {
    en: {
      title: 'Privacy Policy | SadhanBox',
      description:
        'SadhanBox Privacy Policy — all files, PDFs, photos, and personal details are processed locally inside your browser with zero server uploads.',
    },
    mr: {
      title: 'गोपनीयता धोरण | SadhanBox',
      description:
        'SadhanBox गोपनीयता धोरण — तुमच्या सर्व फाईल्स, फोटो आणि वैयक्तिक माहितीवर केवळ तुमच्या ब्राउझरमध्ये प्रक्रिया होते.',
    },
    hi: {
      title: 'गोपनीयता नीति | SadhanBox',
      description:
        'SadhanBox गोपनीयता नीति — आपकी सभी फाइलें, फोटो और निजी जानकारी सीधे आपके ब्राउज़र में प्रोसेस होती हैं।',
    },
  },
  '/terms': {
    en: {
      title: 'Terms & Conditions | SadhanBox',
      description:
        'Terms and conditions for using SadhanBox free browser utilities and the ₹49 (30-Day Pro Pass) and ₹299 plans.',
    },
    mr: {
      title: 'अटी व शर्ती | SadhanBox',
      description:
        'SadhanBox वरील मोफत ऑनलाइन साधने व ₹49 (३०-दिवस Pro पास) / ₹299 प्लॅन वापरण्यासाठीच्या अटी व शर्ती.',
    },
    hi: {
      title: 'नियम व शर्तें | SadhanBox',
      description:
        'SadhanBox के मुफ्त ऑनलाइन टूल्स और ₹49 (30-दिन Pro पास) / ₹299 प्लान के उपयोग की नियम व शर्तें।',
    },
  },
  '/refund-policy': {
    en: {
      title: 'Refund & Cancellation Policy | SadhanBox',
      description:
        'SadhanBox Refund and Cancellation Policy for digital Pro Pass plans (₹49 / ₹299) including support for technical issues or duplicate charges.',
    },
    mr: {
      title: 'परतावा व रद्द करण्याचे धोरण (Refund Policy) | SadhanBox',
      description:
        'SadhanBox डिजिटल Pro पास (₹49 / ₹299) साठी परतावा व रद्द करण्याचे धोरण आणि तांत्रिक अडचणींसाठी मदत.',
    },
    hi: {
      title: 'रिफंड व रद्दीकरण नीति (Refund Policy) | SadhanBox',
      description:
        'SadhanBox डिजिटल Pro पास प्लान (₹49 / ₹299) के लिए रिफंड व रद्दीकरण नीति और तकनीकी सहायता जानकारी।',
    },
  },
  '/contact': {
    en: {
      title: 'Contact Us | SadhanBox',
      description:
        'Contact SadhanBox support (sadhanboxtool@gmail.com) for help with all 20 tools, Pro Pass activation, refunds, or feedback. Response within 24 hours.',
    },
    mr: {
      title: 'संपर्क साधा | SadhanBox',
      description:
        'SadhanBox टूल्स, Pro पास सक्रियता, पेमेंट मदत किंवा परताव्यासाठी आमच्याशी संपर्क साधा — २४ तासांत प्रतिसाद.',
    },
    hi: {
      title: 'संपर्क करें | SadhanBox',
      description:
        'SadhanBox टूल्स, Pro पास एक्टिवेशन, पेमेंट या रिफंड सहायता के लिए हमसे संपर्क करें — २४ घंटे के भीतर उत्तर।',
    },
  },
};

export function getRouteSeoMeta(route: AppRoute, lang: UiLang = 'en'): RouteSeoMeta {
  if (route === '/') {
    return {
      title: getHomePageTitle(lang),
      description: getHomePageDescription(lang),
      canonicalUrl: getCanonicalUrl('/'),
      ogType: 'website',
    };
  }

  const matchedTool = TOOL_CATALOG.find((item) => item.route === route);
  if (matchedTool) {
    const seoBlock = pickLocalized(TOOL_SEO_CONTENT[matchedTool.route], lang);
    const fallbackFaqAnswer = seoBlock?.faqs?.[0]?.a || '';
    const baseDesc =
      matchedTool.seoDescription[lang] ||
      matchedTool.shortDesc[lang] ||
      fallbackFaqAnswer ||
      getHomePageDescription(lang);
    return {
      title: matchedTool.seoTitle[lang] || matchedTool.title[lang],
      description: baseDesc,
      canonicalUrl: getCanonicalUrl(matchedTool.route),
      ogType: 'website',
    };
  }

  const legalEntry = pickLocalized(LEGAL_SEO_META[route as LegalRoute], lang);
  if (legalEntry) {
    return {
      title: legalEntry.title,
      description: legalEntry.description,
      canonicalUrl: getCanonicalUrl(route),
      ogType: 'website',
    };
  }

  return {
    title: getHomePageTitle(lang),
    description: getHomePageDescription(lang),
    canonicalUrl: getCanonicalUrl('/'),
    ogType: 'website',
  };
}

export function getRouteJsonLd(
  route: AppRoute,
  lang: UiLang = 'en'
): Record<string, unknown> | null {
  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'SadhanBox',
          alternateName: ['Sadhan Box', 'sadhanbox.in'],
          url: getCanonicalUrl('/'),
        },
        {
          '@type': 'Organization',
          name: 'SadhanBox',
          alternateName: ['Sadhan Box', 'sadhanbox.in'],
          url: getCanonicalUrl('/'),
          logo: 'https://sadhanbox.in/favicon-192.png',
          email: 'sadhanboxtool@gmail.com',
        },
      ],
    };
  }

  const matchedTool = TOOL_CATALOG.find((item) => item.route === route);
  if (matchedTool) {
    const seoMeta = getRouteSeoMeta(matchedTool.route, lang);
    const seoBlock =
      TOOL_SEO_CONTENT[matchedTool.route]?.[lang] ||
      TOOL_SEO_CONTENT[matchedTool.route]?.en;

    const webAppSchema: Record<string, unknown> = {
      '@type': 'WebApplication',
      name: matchedTool.title[lang] || matchedTool.title.en,
      description: seoMeta.description,
      url: seoMeta.canonicalUrl,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    };

    const visibleFaqs = seoBlock?.faqs ?? [];
    if (visibleFaqs.length > 0) {
      const faqSchema: Record<string, unknown> = {
        '@type': 'FAQPage',
        mainEntity: visibleFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      };

      return {
        '@context': 'https://schema.org',
        '@graph': [webAppSchema, faqSchema],
      };
    }

    return {
      '@context': 'https://schema.org',
      ...webAppSchema,
    };
  }

  return null;
}
