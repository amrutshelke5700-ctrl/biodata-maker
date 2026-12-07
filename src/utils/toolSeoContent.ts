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
