import React from 'react';
import { ArrowLeft, Building2, Clock, Globe, Mail, MapPin, ShieldCheck, User } from 'lucide-react';
import { LegalRoute } from '../utils/routes';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../utils/siteI18n';

interface LegalPageViewProps {
  route: LegalRoute;
  uiLang: UiLang;
  onBackHome: () => void;
}

interface LegalDocContent {
  title: string;
  updatedAt: string;
  sections: { heading: string; paragraphs: string[] }[];
}

const CONTACT_UI_LABELS: PartialUiMap<{
  businessLabel: string;
  businessValue: string;
  operatedByLabel: string;
  operatedByValue: string;
  locationLabel: string;
  locationValue: string;
  emailLabel: string;
  responseLabel: string;
  responseValue: string;
  websiteLabel: string;
}> = {
  en: {
    businessLabel: 'Business Name',
    businessValue: 'SadhanBox',
    operatedByLabel: 'Operated by',
    operatedByValue: 'SadhanBox Team',
    locationLabel: 'Location',
    locationValue: 'Kolhapur, Maharashtra, India',
    emailLabel: 'Support Email',
    responseLabel: 'Response Time',
    responseValue: 'Within 24 hours',
    websiteLabel: 'Official Website',
  },
  mr: {
    businessLabel: 'व्यवसायाचे नाव',
    businessValue: 'SadhanBox (साधनबॉक्स)',
    operatedByLabel: 'संचालक (Operated by)',
    operatedByValue: 'SadhanBox Team',
    locationLabel: 'ठिकाण (Location)',
    locationValue: 'Kolhapur, Maharashtra, India',
    emailLabel: 'सपोर्ट ईमेल',
    responseLabel: 'प्रतिसाद वेळ',
    responseValue: '२४ तासांच्या आत (Within 24 hours)',
    websiteLabel: 'अधिकृत वेबसाइट',
  },
  hi: {
    businessLabel: 'व्यवसाय का नाम',
    businessValue: 'SadhanBox (साधनबॉक्स)',
    operatedByLabel: 'संचालक (Operated by)',
    operatedByValue: 'SadhanBox Team',
    locationLabel: 'स्थान (Location)',
    locationValue: 'Kolhapur, Maharashtra, India',
    emailLabel: 'सहायता ईमेल',
    responseLabel: 'प्रतिक्रिया समय',
    responseValue: '२४ घंटे के भीतर (Within 24 hours)',
    websiteLabel: 'आधिकारिक वेबसाइट',
  },
};

const LEGAL_DOCS: Record<LegalRoute, PartialUiMap<LegalDocContent>> = {
  '/about': {
    en: {
      title: 'About Us — SadhanBox',
      updatedAt: 'Updated: November 2026',
      sections: [
        {
          heading: 'Who We Are',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) is a privacy-first online utility platform built to simplify everyday digital paperwork for students, job seekers, families, professionals, and small businesses across India.',
            'All 20 tools on SadhanBox — including Marriage Biodata Maker, Resume Maker, Digital Visiting Card Maker, Passport Photo Maker, ID Card A4 Print, PDF Tools (Merge, Split & Compressor), Document Scan Cleaner, Image Compressor & Converter, Signature Resizer, Background Remover, GST Invoice & Quotation Maker, Rent Receipt & Salary Slip Generator, GST & EMI Calculator, Age Calculator, QR Code Generator, Digital Invitation Cards, Word Counter & Marathi/Hindi Typing Pad, and Watermark Adder — run locally inside your web browser.',
          ],
        },
        {
          heading: 'Our Mission',
          paragraphs: [
            'Many everyday web tools force users to sign up, pay steep monthly fees, or upload sensitive Aadhaar/PAN documents and family biodata to unknown cloud servers. SadhanBox eliminates server uploads by processing files directly on your own device using modern client-side browser technology.',
          ],
        },
      ],
    },
    mr: {
      title: 'आमच्याबद्दल — SadhanBox (साधनबॉक्स)',
      updatedAt: 'अद्ययावत: नोव्हेंबर २०२६',
      sections: [
        {
          heading: 'SadhanBox म्हणजे काय?',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) हे विद्यार्थी, नोकरी शोधणारे तरुण, कुटुंबे आणि लहान व्यावसायिकांच्या दैनंदिन डिजिटल कामांसाठी तयार केलेले गोपनीयता-प्रथम ऑनलाइन व्यासपीठ आहे.',
            'लग्न बायोडाटा मेकर, रेझ्युमे मेकर, डिजिटल व्हिजिटिंग कार्ड मेकर, पासपोर्ट फोटो, आधार/पॅन ID प्रिंट, PDF टूल्स व कॉम्प्रेसर, डॉक्युमेंट स्कॅन क्लीनर, इमेज कॉम्प्रेसर व कन्व्हर्टर, सही रिसाईझ, बॅकग्राउंड रिमूव्हर, GST बिल व कोटेशन, घरभाडे पावती व पगार स्लिप, GST व EMI कॅल्क्युलेटर, वय कॅल्क्युलेटर, QR Code जनरेटर, डिजिटल निमंत्रण कार्ड, मराठी/हिंदी टायपिंग व वॉटरमार्क ॲडर ही सर्व २० साधने थेट तुमच्या ब्राउझरमध्ये चालतात.',
          ],
        },
        {
          heading: 'आमचा उद्देश',
          paragraphs: [
            'कोणत्याही लॉगिनशिवाय किंवा सर्व्हरवर वैयक्तिक कागदपत्रे अपलोड न करता प्रत्येकास मोफत, वेगवान आणि सुरक्षित ऑनलाइन साधने उपलब्ध करून देणे हे आमचे ध्येय आहे.',
          ],
        },
      ],
    },
    hi: {
      title: 'हमारे बारे में — SadhanBox (साधनबॉक्स)',
      updatedAt: 'अपडेटेड: नवंबर २०२६',
      sections: [
        {
          heading: 'SadhanBox क्या है?',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) छात्रों, नौकरी तलाशने वालों, परिवारों और छोटे व्यवसायों के दैनिक डिजिटल कामों को आसान बनाने वाला एक सुरक्षित ऑनलाइन प्लेटफॉर्म है।',
            'मैरिज बायोडाटा मेकर, रिज्यूमे मेकर, डिजिटल विजिटिंग कार्ड मेकर, पासपोर्ट फोटो, आधार/पैन ID प्रिंट, PDF टूल्स व कंप्रेसर, डॉक्यूमेंट स्कैन क्लीनर, इमेज कंप्रेसर व कन्वर्टर, सिग्नेचर रिसाइज़, बैकग्राउंड रिमूवर, GST बिल व कोटेशन, रेंट रसीद व सैलरी स्लिप, GST व EMI कैलकुलेटर, आयु कैलकुलेटर, QR कोड, डिजिटल निमंत्रण कार्ड, मराठी/हिंदी टाइपिंग और वॉटरमार्क ऐडर — ये सभी २० टूल्स सीधे आपके ब्राउज़र में काम करते हैं।',
          ],
        },
        {
          heading: 'हमारा उद्देश्य',
          paragraphs: [
            'हमारा लक्ष्य बिना किसी लॉगिन या सर्वर अपलोड के सभी उपयोगकर्ताओं को तेज, मुफ्त और गोपनीयता-केंद्रित ऑनलाइन टूल्स उपलब्ध कराना है।',
          ],
        },
      ],
    },
  },
  '/privacy-policy': {
    en: {
      title: 'Privacy Policy — SadhanBox',
      updatedAt: 'Effective Date: November 28, 2026',
      sections: [
        {
          heading: '1. Zero Server Uploads (100% Client-Side Processing Across All 20 Tools)',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) is built with a strict privacy-first architecture. Across all 20 tools on our platform—including Biodata Maker, Resume Maker, Digital Visiting Card Maker, Passport Photo, ID Card Print, PDF Merge/Split/Compressor, Image Compressor/Converter, Signature Resizer, Background Remover, GST Invoice, Rent Receipt, Salary Slip, Scan Cleaner, and Watermark Adder—all files, images, PDFs, and personal text inputs are processed locally inside your web browser.',
            'Your uploaded photos, documents, signatures, or personal details are never transmitted to, stored on, or accessed by SadhanBox servers.',
          ],
        },
        {
          heading: '2. Browser Local Storage & Preferences',
          paragraphs: [
            'We use your browser’s localStorage strictly on your device to save your interface language preference (English, Marathi, or Hindi), temporary form drafts (such as Biodata or Resume entries), and your Pro Pass expiry status (sadhanbox_pro_pass_expiry). You can clear this data anytime by clearing your browser storage.',
          ],
        },
        {
          heading: '3. Basic Analytics & Advertising',
          paragraphs: [
            'SadhanBox uses Google Analytics 4 (Measurement ID: G-W0V2N4L3X9) and anonymous aggregate download counters solely to understand page traffic, tool popularity, and website performance. No personal files or form contents are ever sent to analytics.',
            'For free-tier visitors, third-party advertising networks such as Google AdSense may use cookies to serve relevant ads. Advertisement slots are automatically hidden for active Pro Pass users.',
          ],
        },
        {
          heading: '4. Payment Gateway & Transaction Data Handling',
          paragraphs: [
            'When you purchase an optional digital Pro Pass (such as the ₹49 30-Day Pro Pass or ₹299 1-Year Pro Pass), payments are processed securely through automated Razorpay Live Checkout (RBI-compliant Indian payment gateway).',
            'SadhanBox never collects, processes, or stores your credit/debit card numbers, CVV, net-banking credentials, or UPI PIN. We only receive standard payment confirmation metadata (such as Razorpay Payment ID, amount, and payment status) needed to activate your pass and provide customer support.',
          ],
        },
        {
          heading: '5. Policy Updates & Contact',
          paragraphs: [
            'SadhanBox is operated by SadhanBox Team in Kolhapur, Maharashtra, India. If you have any privacy-related questions or wish to request support regarding a transaction, please write to us at sadhanboxtool@gmail.com. We respond to all queries within 24 hours.',
          ],
        },
      ],
    },
    mr: {
      title: 'गोपनीयता धोरण (Privacy Policy) — SadhanBox',
      updatedAt: 'लागू तारीख: २८ नोव्हेंबर २०२६',
      sections: [
        {
          heading: '१. कोणताही सर्व्हर अपलोड नाही (सर्व २० टूल्समध्ये १००% ब्राउझर प्रक्रिया)',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) वरील सर्व २० साधने—बायोडाटा, रेझ्युमे, डिजिटल व्हिजिटिंग कार्ड, पासपोर्ट फोटो, आधार/पॅन ID प्रिंट, PDF टूल्स व कॉम्प्रेसर, इमेज कॉम्प्रेसर, सही रिसाईझ, बॅकग्राउंड रिमूव्हर, GST बिल, घरभाडे पावती व पगार स्लिप—तुमच्याच ब्राउझरमध्ये चालतात.',
            'तुमचे फोटो, PDF फाईल्स, स्वाक्षऱ्या किंवा वैयक्तिक माहिती कधीही SadhanBox च्या सर्व्हरवर पाठवली किंवा साठवली जात नाही.',
          ],
        },
        {
          heading: '२. लोकल स्टोरेज (Local Storage)',
          paragraphs: [
            'तुम्ही निवडलेली भाषा, फॉर्ममधील ड्राफ्ट माहिती आणि Pro पास स्थिती तुमच्या डिव्हाइसवर लक्षात ठेवण्यासाठी केवळ ब्राउझरच्या localStorage चा वापर केला जातो.',
          ],
        },
        {
          heading: '३. विश्लेषण (Analytics) आणि Google AdSense जाहिराती',
          paragraphs: [
            'वेबसाईटवरील रहदारी आणि साधनांचा वापर समजून घेण्यासाठी आम्ही Google Analytics 4 व निनावी काऊंटर वापरतो; यात कोणतीही वैयक्तिक फाईल पाठवली जात नाही. मोफत युझर्ससाठी Google AdSense जाहिराती कुकीज वापरू शकतात; Pro पास युझर्ससाठी सर्व जाहिराती बंद असतात.',
          ],
        },
        {
          heading: '४. पेमेंट गेटवे व व्यवहार डेटा सुरक्षा',
          paragraphs: [
            '₹49 (३०-दिवस Pro पास) किंवा ₹299 (१-वर्ष Pro पास) खरेदी करताना सर्व पेमेंट व्यवहार स्वयंचलित Razorpay Live Checkout पेमेंट गेटवेद्वारे सुरक्षितपणे पार पडतात.',
            'SadhanBox तुमचा कार्ड क्रमांक, CVV, बँक पासवर्ड किंवा UPI PIN कधीही साठवत नाही. केवळ पास सक्रिय करण्यासाठी व मदतीसाठी Razorpay Payment ID आणि पेमेंट स्थिती वापरली जाते. SadhanBox Team (Kolhapur, Maharashtra, India) कडून अधिक मदतीसाठी sadhanboxtool@gmail.com वर ईमेल करा.',
          ],
        },
      ],
    },
    hi: {
      title: 'गोपनीयता नीति (Privacy Policy) — SadhanBox',
      updatedAt: 'प्रभावी तिथि: २८ नवंबर २०२६',
      sections: [
        {
          heading: '१. कोई सर्वर अपलोड नहीं (सभी २० टूल्स में १००% ब्राउज़र प्रोसेसिंग)',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) के सभी २० टूल्स—बायोडाटा, रिज्यूमे, डिजिटल विजिटिंग कार्ड, पासपोर्ट फोटो, आधार/पैन ID प्रिंट, PDF टूल्स व कंप्रेसर, इमेज कंप्रेसर, सिग्नेचर रिसाइज़, बैकग्राउंड रिमूवर, GST बिल, रेंट रसीद व सैलरी स्लिप—पूरी तरह आपके ब्राउज़र में काम करते हैं।',
            'आपकी फोटो, PDF दस्तावेज, हस्ताक्षर या व्यक्तिगत विवरण कभी भी SadhanBox के सर्वर पर अपलोड या स्टोर नहीं किए जाते।',
          ],
        },
        {
          heading: '२. लोकल स्टोरेज उपयोग',
          paragraphs: [
            'आपकी पसंदीदा भाषा, फॉर्म ड्राफ्ट और Pro पास स्थिति को आपके डिवाइस पर याद रखने के लिए केवल ब्राउज़र के localStorage का उपयोग किया जाता है।',
          ],
        },
        {
          heading: '३. एनालिटिक्स और Google AdSense विज्ञापन',
          paragraphs: [
            'वेबसाइट ट्रैफिक और टूल उपयोग को समझने के लिए हम Google Analytics 4 और अनाम डाउनलोड काउंटर का उपयोग करते हैं। इसमें कोई निजी फाइल साझा नहीं की जाती। मुफ्त यूजर्स के लिए Google AdSense कुकीज़ का उपयोग कर सकता है; Pro पास यूजर्स के लिए सभी विज्ञापन स्वतः हट जाते हैं।',
          ],
        },
        {
          heading: '४. पेमेंट गेटवे और लेन-देन डेटा सुरक्षा',
          paragraphs: [
            'जब आप ₹49 (३०-दिन Pro पास) या ₹299 (१-वर्ष Pro पास) खरीदते हैं, तो भुगतान स्वचालित Razorpay Live Checkout गेटवे के माध्यम से सुरक्षित रूप से प्रोसेस होता है।',
            'SadhanBox कभी भी आपका कार्ड नंबर, CVV, नेटबैंकिंग पासवर्ड या UPI PIN स्टोर नहीं करता। केवल पास अनलॉक करने और सहायता देने के लिए Razorpay Payment ID और भुगतान स्थिति का उपयोग किया जाता है। SadhanBox Team (Kolhapur, Maharashtra, India) से सहायता के लिए sadhanboxtool@gmail.com पर लिखें।',
          ],
        },
      ],
    },
  },
  '/terms': {
    en: {
      title: 'Terms & Conditions — SadhanBox',
      updatedAt: 'Effective Date: November 28, 2026',
      sections: [
        {
          heading: '1. Acceptance of Terms & Operator Details',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) is operated by SadhanBox Team (Kolhapur, Maharashtra, India).',
            'By accessing and using SadhanBox, you agree to abide by these Terms & Conditions and use all utilities lawfully for personal, educational, or legitimate commercial purposes.',
          ],
        },
        {
          heading: '2. Free Plan (₹0) & Paid Pro Pass Plans (₹49 / ₹299)',
          paragraphs: [
            'SadhanBox provides a Free Plan (₹0) covering daily access to 19 free browser utilities and standard free templates in Marriage Biodata Maker and Resume Maker.',
            'Users may optionally upgrade via automated Razorpay Live Checkout to our All-Tools Pro Pass plans: 30 Days Pro Pass (₹49 for 30 days validity) or 1 Year Pro Pass (₹299 for 365 days validity). All-Tools Pro Pass unlocks all 20 tools simultaneously across your browser, including watermark-free HD PDF exports, Royal & Golden templates, HD background removal, multi-file batch processing, the Pro Watermark Adder, and an ad-free interface.',
            'All prices are one-time payments displayed in Indian Rupees (INR) with no auto-renewal, and passes are activated automatically upon successful Razorpay payment confirmation.',
          ],
        },
        {
          heading: '3. Acceptable Use & Intellectual Property',
          paragraphs: [
            'You must not use SadhanBox tools to forge official government identity documents, create fraudulent financial records, or violate applicable Indian laws. All website branding, templates, and software logic belong to SadhanBox (SadhanBox Team), while you retain 100% ownership of the content and files you generate.',
          ],
        },
        {
          heading: '4. User Responsibility, Governing Law & Contact',
          paragraphs: [
            'Because all processing occurs locally in your browser and files are not backed up on SadhanBox servers, you are solely responsible for saving and verifying your exported PDFs and images. Services are provided on an "as-is" basis and governed by the laws of India, subject to the jurisdiction of Kolhapur, Maharashtra, India. For any legal or support inquiries, contact us at sadhanboxtool@gmail.com.',
          ],
        },
      ],
    },
    mr: {
      title: 'अटी व शर्ती (Terms & Conditions) — SadhanBox',
      updatedAt: 'लागू तारीख: २८ नोव्हेंबर २०२६',
      sections: [
        {
          heading: '१. सेवेच्या अटींची स्वीकृती व संचालक माहिती',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) चे संचालन SadhanBox Team (Kolhapur, Maharashtra, India) मार्फत केले जाते.',
            'SadhanBox वापरताना तुम्ही वैयक्तिक, शैक्षणिक किंवा कायदेशीर व्यावसायिक कामांसाठीच या साधनांचा वापर करण्यास सहमत आहात.',
          ],
        },
        {
          heading: '२. मोफत प्लॅन (₹0) आणि ₹49 (३०-दिवस Pro पास) / ₹299 (१-वर्ष Pro पास)',
          paragraphs: [
            'SadhanBox वरील मोफत प्लॅन (₹0) अंतर्गत १९ मुख्य साधने व प्राथमिक बायोडाटा/रेझ्युमे टेम्प्लेट्स दैनंदिन वापरासाठी मोफत आहेत.',
            'अधिक सुविधांसाठी युझर्स ऐच्छिकरित्या स्वयंचलित Razorpay Live Checkout द्वारे ३० दिवस Pro पास (₹49 — ३० दिवसांची वैधता) किंवा १ वर्ष Pro पास (₹299 — ३६५ दिवसांची वैधता) घेऊ शकतात. कोणतेही ऑटो-रिन्यूअल नाही व पेमेंट पूर्ण होताच सर्व २० साधने, वॉटरमार्क-रहित HD PDF, रॉयल टेम्प्लेट्स, बॅच प्रोसेसिंग, वॉटरमार्क ॲडर आणि जाहिरातमुक्त अनुभव त्वरित अनलॉक होतो.',
          ],
        },
        {
          heading: '३. युझरची जबाबदारी, कायदा व संपर्क',
          paragraphs: [
            'कोणत्याही सरकारी ओळखपत्राची किंवा बिलाची बनावट प्रत तयार करण्यासाठी या साधनांचा वापर करू नये. तयार केलेल्या सर्व फाईल्सची मालकी व सुरक्षित जतन करण्याची जबाबदारी युझरची राहील. ही सेवा भारतीय कायद्याच्या व Kolhapur, Maharashtra, India कार्यक्षेत्राच्या अधीन असेल. मदतीसाठी sadhanboxtool@gmail.com वर संपर्क साधा.',
          ],
        },
      ],
    },
    hi: {
      title: 'नियम व शर्तें (Terms & Conditions) — SadhanBox',
      updatedAt: 'प्रभावी तिथि: २८ नवंबर २०२६',
      sections: [
        {
          heading: '१. नियमों की स्वीकृति व संचालक विवरण',
          paragraphs: [
            'SadhanBox (https://sadhanbox.in) का संचालन SadhanBox Team (Kolhapur, Maharashtra, India) द्वारा किया जाता है।',
            'SadhanBox का उपयोग करके आप इन नियम व शर्तों से सहमत होते हैं और सभी टूल्स का उपयोग केवल वैध व्यक्तिगत, शैक्षणिक या व्यावसायिक कार्यों के लिए करने की पुष्टि करते हैं।',
          ],
        },
        {
          heading: '२. मुफ्त प्लान (₹0) और ₹49 (३०-दिन Pro पास) / ₹299 (१-वर्ष Pro पास)',
          paragraphs: [
            'SadhanBox के मुफ्त प्लान (₹0) के तहत १९ मुख्य टूल्स और बेसिक बायोडाटा/रिज्यूमे टेम्प्लेट्स दैनिक व्यक्तिगत उपयोग के लिए मुफ्त हैं।',
            'अतिरिक्त सुविधाओं के लिए आप स्वचालित Razorpay Live Checkout से ३० दिन Pro पास (₹49 — ३० दिनों की वैधता) या १ वर्ष Pro पास (₹299 — ३६५ दिनों की वैधता) ले सकते हैं। कोई ऑटो-रिन्यूअल नहीं है और भुगतान सफल होते ही आपके ब्राउज़र में सभी २० टूल्स, बिना वॉटरमार्क HD PDF, रॉयल टेम्प्लेट्स, बैच प्रोसेसिंग, वॉटरमार्क ऐडर और विज्ञापन-मुक्त अनुभव तुरंत सक्रिय हो जाता है।',
          ],
        },
        {
          heading: '३. उपयोगकर्ता की जिम्मेदारी, कानून व संपर्क',
          paragraphs: [
            'किसी भी फर्जी सरकारी पहचान पत्र या जाली दस्तावेज बनाने के लिए टूल्स का उपयोग वर्जित है। चूंकि सभी फाइलें आपके ब्राउज़र में बनती हैं, उन्हें सेव रखने की जिम्मेदारी आपकी होगी। यह सेवा भारत के कानूनों और Kolhapur, Maharashtra, India के न्यायक्षेत्र के अधीन है। किसी भी सहायता के लिए sadhanboxtool@gmail.com पर ईमेल करें।',
          ],
        },
      ],
    },
  },
  '/refund-policy': {
    en: {
      title: 'Refund & Cancellation Policy — SadhanBox',
      updatedAt: 'Effective Date: November 28, 2026',
      sections: [
        {
          heading: '1. Digital Product Nature & Instant Access',
          paragraphs: [
            'All paid offerings on SadhanBox—namely the ₹49 (30 Days Pro Pass) and ₹299 (1 Year Pro Pass)—are instant digital services unlocked automatically inside your browser immediately after Razorpay payment confirmation.',
            'Because full digital access to Pro templates, watermark-free exports, and all 20 Pro tools is delivered instantaneously upon purchase, completed digital passes are generally non-cancellable and non-refundable once activated and used.',
          ],
        },
        {
          heading: '2. Eligible Cases for Refund or Manual Activation',
          paragraphs: [
            'We are committed to fair billing. You are eligible for priority resolution, instant manual unlock, or a full refund under the following circumstances:',
            '• Payment Debited, Pass Not Activated: If funds were deducted via Razorpay due to a network timeout or browser refresh and your Pro Pass did not activate.',
            '• Duplicate / Double Payment: If you were accidentally charged more than once for the same Pro Pass order.',
            '• Persistent Technical Failure: If a verified technical issue prevents a paid Pro feature from functioning as described and our support team cannot resolve it within 48 hours.',
          ],
        },
        {
          heading: '3. How to Request Support or a Refund',
          paragraphs: [
            'To report a payment or technical issue, please email sadhanboxtool@gmail.com within 7 days of the transaction with your Razorpay Payment ID, payment date, amount (₹49 / ₹299), and a brief description or screenshot.',
            'Our support team responds within 24 hours. Once verified, refunds for eligible technical failures or duplicate charges are initiated back to your original payment method (UPI, Debit/Credit Card, or NetBanking) and typically reflect within 5–7 business days depending on your bank.',
          ],
        },
        {
          heading: '4. No Unwanted Auto-Renewal Charges',
          paragraphs: [
            'SadhanBox Pro Passes are one-time time-bound unlocks (30 days for ₹49 or 1 year for ₹299) and do not automatically debit your bank account or card when the pass expires.',
          ],
        },
      ],
    },
    mr: {
      title: 'परतावा व रद्द करण्याचे धोरण (Refund & Cancellation Policy) — SadhanBox',
      updatedAt: 'लागू तारीख: २८ नोव्हेंबर २०२६',
      sections: [
        {
          heading: '१. डिजिटल सेवा व त्वरित अनलॉक',
          paragraphs: [
            'SadhanBox वरील ₹49 (३०-दिवस Pro पास) व ₹299 (१-वर्ष Pro पास) ही त्वरित मिळणारी डिजिटल सेवा आहे. Razorpay पेमेंट पूर्ण होताच तुमच्या ब्राउझरमध्ये सर्व २० टूल्स व Pro सुविधा लगेच सक्रिय होतात.',
            'डिजिटल पास एकदा सक्रिय करून वापरल्यानंतर ऑर्डर रद्द (Cancel) किंवा रिफंड करता येत नाही.',
          ],
        },
        {
          heading: '२. तांत्रिक अडचण किंवा दुहेरी पेमेंट झाल्यास परतावा',
          paragraphs: [
            'खालील परिस्थितींमध्ये तुम्हाला पूर्ण मदत किंवा परतावा दिला जातो:',
            '• पैसे कट होऊनही तांत्रिक कारणामुळे Pro पास अनलॉक झाला नाही तर.',
            '• एकाच प्लॅनसाठी चुकून दोनदा पेमेंट (Duplicate Payment) कट झाले असल्यास.',
            '• पेमेंट करूनही तांत्रिक बिघाडामुळे टूल काम करत नसल्यास व आमची टीम ४८ तासांत ती अडचण सोडवू न शकल्यास.',
          ],
        },
        {
          heading: '३. तक्रार नोंदवण्याची पद्धत व परताव्याचा कालावधी',
          paragraphs: [
            'अशा कोणत्याही तांत्रिक अडचणीसाठी व्यवहारापासून ७ दिवसांच्या आत sadhanboxtool@gmail.com वर तुमचा Razorpay Payment ID, रक्कम व स्क्रीनशॉटसह ईमेल करा.',
            'आम्ही २४ तासांच्या आत उत्तर देऊ. पात्र प्रकरणांमध्ये मूळ पेमेंट माध्यमावर (UPI / कार्ड / नेटबँकिंग) ५ ते ७ कामकाजाच्या दिवसांत रिफंड जमा केला जातो.',
          ],
        },
      ],
    },
    hi: {
      title: 'रिफंड और रद्दीकरण नीति (Refund & Cancellation Policy) — SadhanBox',
      updatedAt: 'प्रभावी तिथि: २८ नवंबर २०२६',
      sections: [
        {
          heading: '१. डिजिटल सेवा और तुरंत एक्सेस',
          paragraphs: [
            'SadhanBox पर ₹49 (३०-दिन Pro पास) और ₹299 (१-वर्ष Pro पास) तुरंत सक्रिय होने वाली डिजिटल सेवाएं हैं। Razorpay भुगतान सफल होते ही आपके ब्राउज़र में सभी २० टूल्स के Pro फीचर्स तुरंत अनलॉक हो जाते हैं।',
            'डिजिटल सेवा तुरंत प्रदान किए जाने के कारण, एक बार पास सक्रिय और उपयोग हो जाने के बाद ऑर्डर रद्द या रिफंड नहीं किया जा सकता।',
          ],
        },
        {
          heading: '२. तकनीकी समस्या या दोहरे भुगतान पर सहायता व रिफंड',
          paragraphs: [
            'निम्नलिखित स्थितियों में आप पूर्ण रिफंड या तुरंत मैन्युअल अनलॉक के पात्र हैं:',
            '• यदि Razorpay से पैसे कटने के बाद भी नेटवर्क/ब्राउज़र समस्या के कारण पास अनलॉक न हुआ हो।',
            '• यदि गलती से एक ही ऑर्डर के लिए दो बार भुगतान (Duplicate Charge) हो गया हो।',
            '• यदि कोई सत्यापित तकनीकी समस्या Pro टूल के उपयोग को रोकती है और हमारी टीम ४८ घंटे में उसे ठीक न कर पाए।',
          ],
        },
        {
          heading: '३. रिफंड अनुरोध और समय-सीमा',
          paragraphs: [
            'किसी भी भुगतान या तकनीकी समस्या के लिए लेन-देन के ७ दिनों के भीतर sadhanboxtool@gmail.com पर अपना Razorpay Payment ID, राशि और समस्या का विवरण ईमेल करें।',
            'हमारी सहायता टीम २४ घंटे के भीतर जवाब देती है। स्वीकृत रिफंड ५–७ कार्यदिवसों के भीतर आपके मूल भुगतान माध्यम (UPI / कार्ड / बैंक खाता) में वापस भेज दिया जाता है।',
          ],
        },
      ],
    },
  },
  '/contact': {
    en: {
      title: 'Contact Us — SadhanBox',
      updatedAt: 'Response Time: Within 24 hours · Support Hours: Mon–Sat, 10:00 AM – 6:00 PM IST',
      sections: [
        {
          heading: 'Business & Operator Information',
          paragraphs: [
            'SadhanBox is operated by SadhanBox Team (Kolhapur, Maharashtra, India).',
            'Have questions about our free tools, ₹49 (30 Days Pro Pass) or ₹299 (1 Year Pro Pass) activation, payment verification, refunds, or feature requests? Reach out to our official support team directly.',
          ],
        },
        {
          heading: 'Payment, Refund & Pro Pass Assistance',
          paragraphs: [
            'If you completed a Razorpay payment and need help unlocking your Pro Pass or requesting a duplicate-charge refund, please email sadhanboxtool@gmail.com with your Razorpay Payment ID. We review and respond to all messages within 24 hours.',
          ],
        },
      ],
    },
    mr: {
      title: 'संपर्क साधा (Contact Us) — SadhanBox',
      updatedAt: 'प्रतिसाद वेळ: २४ तासांच्या आत · सोमवार ते शनिवार, सकाळी १० ते सायंकाळी ६',
      sections: [
        {
          heading: 'व्यवसाय व संचालक माहिती',
          paragraphs: [
            'Operated by: SadhanBox Team (Kolhapur, Maharashtra, India).',
            'SadhanBox मोफत टूल्स, ₹49 (३०-दिवस Pro पास) / ₹299 (१-वर्ष Pro पास) सक्रियता, पेमेंट तपासणी, परतावा (Refund) किंवा नवीन सुविधांबाबत काही प्रश्न असल्यास आमच्याशी थेट संपर्क साधा.',
          ],
        },
        {
          heading: 'पेमेंट व Pro पास मदत',
          paragraphs: [
            'Razorpay पेमेंटनंतर काही अडचण आल्यास कृपया sadhanboxtool@gmail.com वर ईमेल करताना तुमचा Razorpay Payment ID नमूद करा. सर्व ईमेलला २४ तासांच्या आत उत्तर दिले जाते.',
          ],
        },
      ],
    },
    hi: {
      title: 'संपर्क करें (Contact Us) — SadhanBox',
      updatedAt: 'प्रतिक्रिया समय: २४ घंटे के भीतर · सोमवार से शनिवार, सुबह १० से शाम ६ बजे',
      sections: [
        {
          heading: 'व्यवसाय व संचालक विवरण',
          paragraphs: [
            'Operated by: SadhanBox Team (Kolhapur, Maharashtra, India).',
            'यदि आपको SadhanBox मुफ्त टूल्स, ₹49 (३०-दिन Pro पास) / ₹299 (१-वर्ष Pro पास) एक्टिवेशन, पेमेंट सत्यापन, रिफंड या किसी सुझाव के बारे में पूछना है, तो सीधे हमारी सहायता टीम से संपर्क करें।',
          ],
        },
        {
          heading: 'पेमेंट और Pro पास सहायता',
          paragraphs: [
            'यदि Razorpay भुगतान के बाद अनलॉक करने में कोई समस्या आती है, तो कृपया sadhanboxtool@gmail.com पर ईमेल करते समय अपना Razorpay Payment ID अवश्य लिखें। सभी ईमेल का उत्तर २४ घंटे के भीतर दिया जाता है।',
          ],
        },
      ],
    },
  },
};

export const LegalPageView: React.FC<LegalPageViewProps> = ({
  route,
  uiLang,
  onBackHome,
}) => {
  const s = getSiteStrings(uiLang);
  const doc = pickLocalized(LEGAL_DOCS[route], uiLang);
  const contactLabels = pickLocalized(CONTACT_UI_LABELS, uiLang);

  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 box-border">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] bg-white hover:bg-indigo-50 border border-indigo-200/80 hover:border-indigo-300 rounded-full transition-colors cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{s.backToHome}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span className="break-words">{s.privacyBadge}</span>
        </div>
      </div>

      <article className="w-full max-w-full box-border bg-white border border-indigo-200/80 rounded-3xl overflow-hidden shadow-[0_12px_32px_rgba(30,64,175,0.08)]">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#09123B] via-[#1E236D] to-[#5B21B6] text-white px-5 py-5 sm:px-8 sm:py-6">
          <div
            aria-hidden="true"
            className="pointer-events-none -top-12 -right-8 absolute w-48 h-48 rounded-full bg-fuchsia-500/25 blur-2xl"
          />
          <div className="relative z-10">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white break-words">{doc.title}</h1>
            <p className="text-xs text-indigo-200 mt-1 break-words">{doc.updatedAt}</p>
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {route === '/contact' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-indigo-50/60 border border-indigo-200/80 rounded-2xl p-4 box-border">
              <div className="flex items-start gap-2.5 min-w-0">
                <Building2 className="w-4 h-4 text-[#1E40AF] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.businessLabel}
                  </div>
                  <div className="text-sm font-bold text-slate-900 break-words">
                    {contactLabels.businessValue}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <User className="w-4 h-4 text-[#1E40AF] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.operatedByLabel}
                  </div>
                  <div className="text-sm font-bold text-slate-900 break-words">
                    {contactLabels.operatedByValue}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#1E40AF] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.locationLabel}
                  </div>
                  <div className="text-sm font-bold text-slate-900 break-words">
                    {contactLabels.locationValue}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#1E40AF] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.emailLabel}
                  </div>
                  <a
                    href="mailto:sadhanboxtool@gmail.com"
                    className="text-sm font-bold text-[#1E40AF] hover:underline break-all"
                  >
                    sadhanboxtool@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <Clock className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.responseLabel}
                  </div>
                  <div className="text-sm font-bold text-slate-900 break-words">
                    {contactLabels.responseValue}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <Globe className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {contactLabels.websiteLabel}
                  </div>
                  <div className="text-sm font-semibold text-slate-800 break-all">
                    https://sadhanbox.in
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-5">
            {doc.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 break-words">{sec.heading}</h2>
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm text-slate-600 leading-relaxed break-words">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {route === '/contact' && (
            <div className="pt-2">
              <a
                href="mailto:sadhanboxtool@gmail.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] hover:brightness-105 rounded-full transition-all shadow-sm max-w-full break-all"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>sadhanboxtool@gmail.com</span>
              </a>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
