import { ToolRoute } from './routes';
import { PartialUiMap, UiLang } from './siteI18n';

export interface ToolOverviewEntry {
  heading: string;
  body: string;
}

export const TOOL_SEO_OVERVIEW: Record<ToolRoute, PartialUiMap<ToolOverviewEntry>> = {
  '/biodata-maker': {
    en: {
      heading: 'About Free Marriage Biodata Maker (Marathi, Hindi & English PDF)',
      body: 'Create a well-formatted Marriage Biodata PDF online free in Marathi, Hindi, English, and 9 more Indian languages without installing software. Choose from 110+ traditional Paithani, Royal Peshwai, floral, and modern A4 biodata templates, upload your photo with a circular or rounded cropper, and customize personal, family, mama/maternal, and contact details live. Everything runs privately inside your browser—ideal for quick WhatsApp sharing or printing.',
    },
    mr: {
      heading: 'मोफत लग्न बायोडाटा मेकर (मराठी, हिंदी व इंग्रजी PDF) माहिती',
      body: 'कोणतेही अ‍ॅप डाउनलोड न करता मराठी, हिंदी आणि इंग्रजीसह १२ भारतीय भाषांमध्ये लग्नाचा आकर्षक A4 बायोडाटा PDF मोफत तयार करा. ११०+ पारंपरिक पैठणी, शाही पेशवाई, फ्लोरल व आधुनिक डिझाईन्समधून निवडा, गोल किंवा चौकोनी फोटो क्रॉप करा आणि कुटुंब, शिक्षण, नोकरी, मामा व संपर्काची माहिती भरा. तुमचा सर्व डेटा फक्त तुमच्या ब्राउझरमध्ये सुरक्षित राहतो आणि लगेच PDF डाउनलोड करता येतो.',
    },
    hi: {
      heading: 'फ्री मैरिज बायोडाटा मेकर (मराठी, हिंदी व इंग्लिश PDF) के बारे में',
      body: 'बिना किसी ऐप के मराठी, हिंदी, अंग्रेजी और अन्य भारतीय भाषाओं में शादी का सुंदर A4 बायोडाटा PDF मुफ्त ऑनलाइन बनाएं। ११०+ पारंपरिक पैठणी, शाही व आधुनिक टेम्प्लेट्स में से चुनें, फोटो क्रॉप करें और व्यक्तिगत, पारिवारिक, शिक्षा व करियर की जानकारी भरें। सारा डेटा केवल आपके ब्राउज़र में सुरक्षित रहता है और आप तुरंत प्रिंट या WhatsApp के लिए PDF डाउनलोड कर सकते हैं।',
    },
  },
  '/resume-maker': {
    en: {
      heading: 'About Free Resume Maker Online — A4 Job Resume PDF',
      body: 'Build an ATS-friendly, recruiter-ready A4 job resume PDF online free in minutes. Switch effortlessly between clean corporate, fresher, and experienced layouts, add your summary, work history, education, skills, certifications, and optional profile photo, and preview every edit side-by-side in real time. Since everything renders locally in your browser on crisp A4 sheets, your personal CV data stays completely private with instant PDF download.',
    },
    mr: {
      heading: 'मोफत जॉब रेझ्युमे मेकर (A4 Job Resume PDF) विषयी माहिती',
      body: 'फ्रेशर असो वा अनुभवी, काही मिनिटांत नोकरीसाठी स्वच्छ व व्यावसायिक A4 जॉब रेझ्युमे PDF मोफत ऑनलाइन तयार करा. कॉर्पोरेट टेम्प्लेट निवडा, करिअर उद्दिष्ट, शिक्षण, कामाचा अनुभव, कौशल्ये व फोटो जोडा आणि लाईव्ह प्रिव्ह्यूमध्ये तपासा. सर्व प्रोसेसिंग थेट तुमच्या ब्राउझरमध्ये होत असल्यामुळे तुमचा वैयक्तिक बायोडाटा किंवा CV पूर्णपणे सुरक्षित राहतो आणि लगेच PDF डाउनलोड मिळते.',
    },
    hi: {
      heading: 'फ्री जॉब रिज्यूमे मेकर (A4 Resume PDF) के बारे में',
      body: 'फ्रेशर और अनुभवी उम्मीदवारों के लिए कुछ ही मिनटों में प्रोफेशनल A4 जॉब रिज्यूमे PDF मुफ्त ऑनलाइन बनाएं। साफ कॉर्पोरेट लेआउट चुनें, शिक्षा, कार्य अनुभव, प्रोजेक्ट, स्किल्स और फोटो जोड़ें और लाइव प्रिव्यू देखें। पूरा डेटा केवल आपके ब्राउज़र में प्रोसेस होता है, जिससे आपकी निजी जानकारी सुरक्षित रहती है और आप तुरंत प्रिंट-रेडी PDF डाउनलोड कर सकते हैं।',
    },
  },
  '/image-compressor': {
    en: {
      heading: 'How to Reduce Photo Size Online to 20KB, 50KB, 100KB',
      body: 'Use this free Image Compressor Online to reduce JPG, PNG, and WEBP photo file size accurately to 20KB, 50KB, 100KB, or any custom KB target required by MPSC, UPSC, SSC, Railway, and college admission portals. Simply upload your photo, select a preset such as 20KB, 50KB, or 100KB, or drag the target KB slider—our smart browser compression balances clarity and dimensions automatically without server uploads.',
    },
    mr: {
      heading: 'फोटो साईज ऑनलाइन 20KB, 50KB, 100KB मध्ये कशी कमी करावी?',
      body: 'MPSC, UPSC, SSC, पोलीस भरती आणि महाविद्यालयीन प्रवेश फॉर्मसाठी या मोफत इमेज कॉम्प्रेसरने फोटो व कागदपत्रांची साईज अचूक 20KB, 50KB, 100KB किंवा हव्या त्या KB मध्ये कमी करा. फक्त फोटो अपलोड करा, 20KB, 50KB किंवा 100KB पिनसेट निवडा किंवा स्लायडर वापरा. फोटोची स्पष्टता टिकवून फाईल साईज तात्काळ तुमच्या मोबाईलमध्येच कमी केली जाते.',
    },
    hi: {
      heading: 'ऑनलाइन फोटो साइज 20KB, 50KB, 100KB में कैसे कम करें?',
      body: 'MPSC, UPSC, SSC, रेलवे और स्कॉलरशिप फॉर्म के लिए इस फ्री इमेज कंप्रेसर से JPG, PNG या WEBP फोटो का साइज सटीक 20KB, 50KB, 100KB या मनचाहे KB में कम करें। बस फोटो अपलोड करें, 20KB, 50KB या 100KB चुनें और डाउनलोड करें। यह टूल सीधे ब्राउज़र में काम करता है जिससे फोटो की स्पष्टता बनी रहती है और डेटा सुरक्षित रहता है।',
    },
  },
  '/signature-resize': {
    en: {
      heading: 'Signature Resizer Guide — 10KB, 20KB, 50KB & Pixel Presets',
      body: 'Resize your handwritten signature and left thumb impression cleanly to 10KB, 20KB, or 50KB for SSC, UPSC, MPSC, IBPS, and passport applications. Upload a photo of your sign on plain white paper, auto-crop extra margins, choose exact pixel presets like 140×60px or 240×240px, and brighten paper contrast to get a clean white background JPG meeting strict portal limits in seconds.',
    },
    mr: {
      heading: 'सरकारी फॉर्मसाठी सही 10KB, 20KB, 50KB मध्ये रिसाईझ कशी करावी?',
      body: 'SSC, UPSC, MPSC, IBPS आणि पासपोर्ट फॉर्मसाठी कोऱ्या कागदावरील सही किंवा अंगठ्याचा ठसा अपलोड करा. हे सिग्नेचर रिसाईझर टूल आपोआप कडा क्रॉप करून 140×60px किंवा 240×240px पिक्सेलमध्ये व अचूक 10KB, 20KB किंवा 50KB साईझमध्ये स्वच्छ पांढऱ्या बॅकग्राउंडसह JPG तयार करते. सर्व प्रक्रिया थेट ब्राउझरमध्ये होते.',
    },
    hi: {
      heading: 'सरकारी फॉर्म के लिए सिग्नेचर 10KB, 20KB, 50KB में कैसे रिसाइज़ करें?',
      body: 'SSC, UPSC, MPSC, बैंकिंग और पासपोर्ट फॉर्म के लिए सफेद कागज पर किए गए सिग्नेचर या अंगूठे के निशान की फोटो अपलोड करें। यह सिग्नेचर रिसाइज़र अतिरिक्त बॉर्डर को ऑटो-क्रॉप करके 140×60px या 240×240px पिक्सेल और 10KB, 20KB या 50KB के भीतर साफ सफेद बैकग्राउंड वाली JPG फाइल तैयार कर देता है।',
    },
  },
  '/passport-photo-maker': {
    en: {
      heading: 'About Passport Size Photo & ID Photo Maker (White Background)',
      body: 'Create compliant passport size photos and ID photos online free with a clean White Background or Light Blue studio backdrop. Upload any clear front-facing portrait, crop to standard 3.5×4.5 cm proportions, optionally print Candidate Name & Date Taken at the bottom for MPSC, UPSC, or SSC rules, and download an instant printable 8-photo or 12-photo A4 sheet in JPG or PDF format.',
    },
    mr: {
      heading: 'पासपोर्ट साईज फोटो व ID फोटो मेकर (पांढरे बॅकग्राउंड) माहिती',
      body: 'स्टुडिओत न जाता घरीच मोबाईलवरून पांढऱ्या (White Background) किंवा हलक्या निळ्या बॅकग्राउंडसह पासपोर्ट साईज फोटो व ID फोटो तयार करा. फोटोखाली उमेदवाराचे नाव व फोटो काढल्याची तारीख (Name & Date) टाका आणि MPSC, UPSC किंवा पासपोर्टसाठी ८ किंवा १२ फोटोंची प्रिंट-रेडी A4 शीट PDF किंवा JPG मध्ये तात्काळ डाउनलोड करा.',
    },
    hi: {
      heading: 'पासपोर्ट साइज फोटो व ID फोटो मेकर (सफेद बैकग्राउंड) के बारे में',
      body: 'अब घर बैठे अपने मोबाइल से सफेद बैकग्राउंड (White Background) या हल्के नीले बैकग्राउंड वाला पासपोर्ट साइज व ID फोटो ऑनलाइन बनाएं। MPSC, UPSC और SSC नियमों के अनुसार फोटो के नीचे नाम व तारीख जोड़ें और तुरंत ८ या १२ फोटो वाली प्रिंट-रेडी A4 शीट JPG या PDF में डाउनलोड करें।',
    },
  },
  '/id-card-print': {
    en: {
      heading: 'About ID Card A4 Print Maker with Clean White Background',
      body: 'Arrange both Front and Back sides of Aadhaar Card, PAN Card, Voter ID, Driving License, or Ayushman Bharat cards neatly onto one crisp white background A4 print sheet. Crop tilted edges, rotate images, boost black-and-white text legibility, and select 1, 2, or 4 copies per sheet before saving as a ready-to-print A4 PDF or JPG with complete privacy.',
    },
    mr: {
      heading: 'ID कार्ड फोटो व A4 प्रिंट मेकर (आधार व पॅन पांढरे बॅकग्राउंड)',
      body: 'आधार कार्ड, पॅन कार्ड, मतदार ओळखपत्र किंवा ड्रायव्हिंग लायसन्सची पुढची व मागची बाजू एकाच स्वच्छ पांढऱ्या बॅकग्राउंडच्या A4 पानावर प्रिंटसाठी तयार करा. वाकडा फोटो सरळ करा, कडा क्रॉप करा, अक्षरांचा कॉन्ट्रास्ट वाढवा आणि १, २ किंवा ४ प्रती निवडून झटपट PDF किंवा JPG डाउनलोड करा.',
    },
    hi: {
      heading: 'ID कार्ड फोटो व A4 प्रिंट मेकर (सफेद बैकग्राउंड) के बारे में',
      body: 'आधार कार्ड, पैन कार्ड, वोटर ID या ड्राइविंग लाइसेंस के आगे और पीछे दोनों हिस्सों को एक ही साफ सफेद बैकग्राउंड वाली A4 शीट पर सेट करें। फोटो को क्रॉप व रोटेट करें, टेक्स्ट को स्पष्ट बनाएं और प्रति पेज 1, 2 या 4 कॉपी चुनकर प्रिंट-रेडी A4 PDF या JPG तुरंत डाउनलोड करें।',
    },
  },
  '/background-remover': {
    en: {
      heading: 'Remove Image Background Online — White Background Free',
      body: 'Remove image backgrounds automatically in your browser without uploading private portraits or product photos to remote servers. Upload any JPG, PNG, or WEBP photo, wait a few seconds for clean subject cutout detection, and choose either a Transparent PNG, pure White Background for e-commerce and passport forms, or Light Blue studio color with instant high-resolution download.',
    },
    mr: {
      heading: 'ऑनलाइन फोटो बॅकग्राउंड रिमूव्हर — पांढरे बॅकग्राउंड मोफत द्या',
      body: 'तुमचा फोटो कोणत्याही सर्व्हरवर अपलोड न करता थेट ब्राउझरमध्ये AI द्वारे फोटोचे बॅकग्राउंड मोफत काढा. त्यानंतर फॉर्म, पासपोर्ट किंवा ई-कॉमर्स लिस्टिंगसाठी शुद्ध पांढरे (White Background), हलके निळे किंवा Transparent PNG बॅकग्राउंड निवडून उच्च गुणवत्तेत फोटो डाउनलोड करा.',
    },
    hi: {
      heading: 'फोटो का बैकग्राउंड ऑनलाइन कैसे हटाएं (सफेद बैकग्राउंड फ्री)',
      body: 'बिना किसी सर्वर पर फोटो अपलोड किए सीधे ब्राउज़र में AI की मदद से इमेज का बैकग्राउंड मुफ्त हटाएं। कटआउट तैयार होने के बाद पासपोर्ट फोटो, फॉर्म या प्रोडक्ट लिस्टिंग के लिए शुद्ध सफेद बैकग्राउंड (White Background), हल्का नीला या Transparent PNG चुनकर तुरंत डाउनलोड करें।',
    },
  },
  '/image-converter': {
    en: {
      heading: 'About Image Format Converter (JPG, PNG & WEBP)',
      body: 'Convert photos cleanly between JPG, PNG, WEBP, and BMP formats online without losing sharpness. Modern smartphones often save pictures as WEBP or HEIC-exported images that government and job portals reject—upload your image, pick JPG, PNG, or WEBP as your output format, adjust export quality, and save the converted file directly to your device.',
    },
    mr: {
      heading: 'ऑनलाइन इमेज फॉरमॅट कन्व्हर्टर (JPG, PNG, WEBP) माहिती',
      body: 'मोबाईल किंवा इंटरनेटवरून घेतलेले WEBP, PNG किंवा BMP फोटो अनेक सरकारी व नोकरीच्या पोर्टलवर चालत नाहीत. या इमेज फॉरमॅट कन्व्हर्टरद्वारे कोणताही फोटो थेट ब्राउझरमध्ये गुणवत्ता न गमावता उच्च-गुणवत्तेच्या JPG, PNG किंवा WEBP फॉरमॅटमध्ये काही सेकंदांत मोफत बदला.',
    },
    hi: {
      heading: 'इमेज फॉर्मेट कन्वर्टर (JPG, PNG, WEBP) के बारे में',
      body: 'वेबसाइट और मोबाइल से डाउनलोड की गई WEBP या PNG फोटो अक्सर सरकारी फॉर्म और पोर्टल पर अपलोड नहीं होतीं। इस इमेज फॉर्मेट कन्वर्टर से अपनी फोटो को सीधे ब्राउज़र में बिना क्वालिटी खोए मनचाहे JPG, PNG या WEBP फॉर्मेट में सेकंडों में मुफ्त बदलें।',
    },
  },
  '/pdf-tools': {
    en: {
      heading: 'About Free PDF Creator, PDF Merge & Split Tool',
      body: 'Create PDFs from multiple JPG, PNG, or WEBP photos, merge separate PDF certificates into one ordered file, or split specific page ranges into a standalone PDF—all inside your browser. Zero upload delays, zero page watermarks, and instant private download make it ideal for educational applications, KYC submissions, and office paperwork.',
    },
    mr: {
      heading: 'मोफत PDF क्रिएटर, PDF Merge आणि Split टूल माहिती',
      body: 'अनेक JPG/PNG फोटोंपासून एक PDF बनवा (PDF Creator), वेगवेगळी प्रमाणपत्रे व कागदपत्रे एकत्र जोडा (PDF Merge) किंवा मोठ्या PDF मधून फक्त हवी ती पाने वेगळी काढा (PDF Split). सर्व काम तुमच्या ब्राउझरमध्ये सुरक्षितपणे होते व कोणताही वॉटरमार्क न येता तात्काळ PDF डाउनलोड मिळते.',
    },
    hi: {
      heading: 'फ्री PDF क्रिएटर, PDF Merge और Split टूल के बारे में',
      body: 'कई JPG/PNG फोटो को जोड़कर नई PDF बनाएं (PDF Creator), अलग-अलग PDF फाइलों को एक साथ मिलाएं (Merge PDF) या किसी बड़ी PDF से जरूरी पेज अलग करें (Split PDF)। यह सब सीधे आपके ब्राउज़र में बिना वॉटरमार्क और पूरी गोपनीयता के साथ तुरंत होता है।',
    },
  },
  '/pdf-compressor': {
    en: {
      heading: 'Reduce PDF Size Online to 100KB, 200KB or Custom KB',
      body: 'Government scholarship portals, bank KYC forms, and recruitment sites frequently cap PDF uploads at 100KB or 200KB. This free PDF Compressor analyzes your PDF pages locally and re-optimizes resolution smoothly to hit 100KB, 200KB, 500KB, or any custom KB limit while keeping scanned certificates and marksheets clear and readable.',
    },
    mr: {
      heading: 'PDF फाईलची साईज 100KB, 200KB मध्ये ऑनलाइन कशी कमी करावी?',
      body: 'महाडीबीटी शिष्यवृत्ती, बँक KYC आणि सरकारी भरती पोर्टलवर 100KB किंवा 200KB मर्यादेतील PDF फाईल मागितली जाते. हे मोफत PDF कॉम्प्रेसर टूल तुमची गुणपत्रिका किंवा कागदपत्रे वाचण्यायोग्य ठेवून फाईल साईज अचूक 100KB, 200KB किंवा हव्या त्या KB मध्ये थेट ब्राउझरमध्ये कमी करते.',
    },
    hi: {
      heading: 'ऑनलाइन PDF साइज 100KB, 200KB में कैसे कम करें?',
      body: 'स्कॉलरशिप, बैंक KYC और सरकारी भर्ती पोर्टल अक्सर PDF अपलोड की सीमा 100KB या 200KB रखते हैं। यह फ्री PDF कंप्रेसर आपकी मार्कशीट और सर्टिफिकेट को साफ व पढ़ने योग्य रखते हुए फाइल साइज को ब्राउज़र में ही सटीक 100KB, 200KB या 500KB में कम कर देता है।',
    },
  },
  '/pdf-to-jpg-scanner': {
    en: {
      heading: 'Online Document & PDF Scanner — Clean Scan to PDF',
      body: 'Turn shadowed, dim, or yellowish mobile camera photos of documents into crisp black-and-white or bright white scanner-quality pages and save directly as A4 PDF or JPG. You can also extract every page of an existing PDF file into high-resolution JPG images inside your browser—ideal for notes, receipts, marksheets, and KYC forms.',
    },
    mr: {
      heading: 'ऑनलाइन डॉक्युमेंट व PDF स्कॅनर — स्वच्छ स्कॅन PDF माहिती',
      body: 'मोबाईल कॅमेऱ्याने काढलेल्या सावलीच्या किंवा अंधुक कागदपत्रांना स्वच्छ पांढऱ्या स्कॅनरसारख्या (Clean Scan) प्रतीमध्ये रूपांतरित करून थेट A4 PDF किंवा JPG बनवा. तसेच PDF मधील सर्व पाने उच्च-गुणवत्तेच्या JPG फोटोमध्ये काही सेकंदांत काढून डाउनलोड करा.',
    },
    hi: {
      heading: 'ऑनलाइन डॉक्यूमेंट व PDF स्कैनर — साफ स्कैन से PDF के बारे में',
      body: 'मोबाइल कैमरे से खींचे गए धुंधले, पीले या छाया वाले डॉक्यूमेंट फोटो को साफ सफेद स्कैनर क्वालिटी में बदलकर तुरंत A4 PDF या JPG में सेव करें। साथ ही आप किसी भी PDF के हर पेज को हाई-क्वालिटी JPG फोटो में बदल सकते हैं।',
    },
  },
  '/gst-invoice-maker': {
    en: {
      heading: 'About Free GST Invoice & GST Billing Generator Online PDF',
      body: 'Generate compliant GST Tax Invoices, GST billing sheets, and professional business quotations in A4 PDF without accounting subscriptions. Enter seller and buyer GSTIN, HSN/SAC codes, quantities, and tax slabs—the generator automatically computes CGST+SGST or IGST totals, converts net amount into Indian Rupee words, and renders a print-ready business invoice instantly.',
    },
    mr: {
      heading: 'मोफत GST इनव्हॉइस व GST बिलिंग जनरेटर ऑनलाइन PDF माहिती',
      body: 'कोणत्याही महागड्या सॉफ्टवेअरशिवाय दुकान व व्यवसायासाठी व्यावसायिक GST टॅक्स बिल (GST Billing Invoice) आणि कोटेशन A4 PDF मोफत तयार करा. विक्रेता व ग्राहकाचा GSTIN, HSN कोड, दर व GST स्लॅब भरा—टूल आपोआप CGST+SGST किंवा IGST मोजून शब्दांत रक्कम व प्रिंट-रेडी PDF बिल बनवते.',
    },
    hi: {
      heading: 'फ्री GST इनवॉइस व GST बिलिंग जनरेटर ऑनलाइन PDF के बारे में',
      body: 'बिना किसी महंगे बिलिंग सॉफ्टवेयर के अपनी दुकान या बिजनेस के लिए प्रोफेशनल GST टैक्स इनवॉइस और कोटेशन A4 PDF मुफ्त बनाएं। बस GSTIN, HSN कोड, आइटम दर और टैक्स स्लैब भरें—टूल अपने आप CGST+SGST या IGST और शब्दों में कुल राशि जोड़कर प्रिंट-रेडी PDF बिल तैयार कर देता है।',
    },
  },
  '/rent-receipt-generator': {
    en: {
      heading: 'Free Salary Slip & House Rent Slip (HRA Receipt) Generator',
      body: 'Create authentic monthly or quarterly House Rent Slips (HRA Rent Receipts with landlord PAN and revenue stamp placeholder) for income tax exemption claims, or switch tabs to generate an official Employee Salary Slip PDF showing Basic Pay, HRA, Allowances, PF, PT, and Net Salary. Fast, free, and strictly browser-based A4 PDF export.',
    },
    mr: {
      heading: 'मोफत पगार स्लिप व घरभाडे पावती (HRA Rent Slip) जनरेटर माहिती',
      body: 'आयकर (HRA) बचतीसाठी घरमालकाचे नाव, पॅन नंबर व रेव्हेन्यू स्टॅम्प जागेसह घरभाडे पावती (House Rent Slip) तसेच Basic, HRA, भत्ते व PF कपातीसह कर्मचाऱ्याची पगार स्लिप (Salary Slip) ऑनलाइन तयार करा. सर्व तपशील भरून त्वरित A4 PDF डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री सैलरी स्लिप व हाउस रेंट स्लिप (HRA Receipt) जनरेटर के बारे में',
      body: 'इनकम टैक्स HRA छूट क्लेम करने के लिए मकान मालिक के पैन नंबर और रेवेन्यू स्टैम्प बॉक्स के साथ हाउस रेंट स्लिप (Rent Receipt) या बेसिक, HRA, भत्ते और PF कटौती के साथ कर्मचारी की सैलरी स्लिप (Salary Slip) ऑनलाइन बनाएं और तुरंत A4 PDF डाउनलोड करें।',
    },
  },
  '/gst-emi-calculator': {
    en: {
      heading: 'About GST Calculator & Loan EMI Calculator Online India',
      body: 'Compute Indian GST Inclusive and Exclusive billing values across 3%, 5%, 12%, 18%, and 28% rates with clear CGST and SGST breakdowns in one click. Switch to the Loan EMI Calculator to check monthly installments, total interest payable, and principal-vs-interest ratio for Home Loans, Car Loans, Education Loans, and Personal Loans accurately.',
    },
    mr: {
      heading: 'ऑनलाइन GST कॅल्क्युलेटर व लोन EMI कॅल्क्युलेटर माहिती',
      body: 'भारतातील 3%, 5%, 12%, 18% आणि 28% GST दरांनुसार मूळ रक्कम किंवा GST सह एकूण रक्कम (CGST व SGST विभाजनासह) एका क्लिकवर काढा. तसेच होम लोन, कार लोन किंवा पर्सनल लोनचा मासिक EMI हप्ता आणि एकूण व्याज अचूक तपासा.',
    },
    hi: {
      heading: 'ऑनलाइन GST कैलकुलेटर व लोन EMI कैलकुलेटर के बारे में',
      body: 'भारत के 3%, 5%, 12%, 18% और 28% GST स्लैब के लिए Exclusive और Inclusive GST (CGST व SGST विवरण सहित) एक क्लिक में कैलकुलेट करें। साथ ही होम लोन, कार लोन या पर्सनल लोन की मासिक EMI और कुल ब्याज भी आसानी से जांचें।',
    },
  },
  '/age-calculator': {
    en: {
      heading: 'About Exact Age Calculator Online by Date of Birth',
      body: 'Find your exact chronological age from Date of Birth in years, months, and days instantly. Change the "Age at the Date of" cutoff field to verify eligibility for UPSC, MPSC, SSC, school admission, or senior citizen forms, and view total months, weeks, days, hours lived, and a live countdown to your upcoming birthday.',
    },
    mr: {
      heading: 'जन्मतारखेनुसार अचूक वय कॅल्क्युलेटर (Age Calculator) माहिती',
      body: 'जन्मतारीख टाकून वर्षे, महिने आणि दिवसांत तुमचे अचूक वय पहा. UPSC, MPSC, पोलीस भरती किंवा शाळा प्रवेशाच्या विशिष्ट कटऑफ तारखेला तुमचे वय किती होते हे तपासण्यासाठी तारीख बदला, तसेच एकूण दिवस, आठवडे व पुढील वाढदिवसाचे काउंटडाऊन पहा.',
    },
    hi: {
      heading: 'जन्मतिथि से सटीक आयु कैलकुलेटर (Age Calculator) के बारे में',
      body: 'अपनी जन्मतिथि दर्ज करके वर्ष, महीने और दिनों में अपनी सटीक उम्र तुरंत जानें। UPSC, MPSC, SSC या स्कूल एडमिशन की किसी भी कटऑफ तारीख के अनुसार आयु पात्रता जांचें और कुल दिन, सप्ताह व अगले जन्मदिन का काउंटडाउन देखें।',
    },
  },
  '/qr-generator': {
    en: {
      heading: 'About Free QR Code Generator Online (Link, WhatsApp & UPI)',
      body: 'Create clean, scannable QR codes online free with no expiry date. Generate QR codes for any website URL, plain text message, direct WhatsApp chat number, or shop UPI payment ID (GPay, PhonePe, Paytm), preview instantaneously, and download crisp high-resolution PNG files ready for posters, visiting cards, and payment counters.',
    },
    mr: {
      heading: 'मोफत QR Code जनरेटर ऑनलाइन (लिंक, WhatsApp व UPI) माहिती',
      body: 'कोणत्याही वेबसाईट लिंक, मजकूर, थेट WhatsApp चॅट किंवा दुकानाच्या UPI पेमेंट आयडीसाठी एक्सपायरी नसलेला स्पष्ट QR Code मोफत ऑनलाइन तयार करा. लगेच उच्च-गुणवत्तेची PNG फाईल डाउनलोड करून व्हिजिटिंग कार्ड, पोस्टर किंवा काऊंटरवर प्रिंट करा.',
    },
    hi: {
      heading: 'फ्री QR Code जनरेटर ऑनलाइन (लिंक, WhatsApp व UPI) के बारे में',
      body: 'बिना किसी एक्सपायरी के किसी भी वेबसाइट URL, टेक्स्ट, WhatsApp नंबर या दुकान के UPI पेमेंट आईडी के लिए साफ और तुरंत स्कैन होने वाला QR Code मुफ्त ऑनलाइन बनाएं। हाई-रेज़ोल्यूशन PNG फाइल डाउनलोड कर पोस्टर या विजिटिंग कार्ड पर उपयोग करें।',
    },
  },
  '/watermark-adder': {
    en: {
      heading: 'About PDF & Image Watermark Adder (Logo & Text)',
      body: 'Protect original documents, certificates, property photos, product catalogs, and short videos before sharing on WhatsApp or portals by adding custom text or PNG logo watermarks. Control opacity, diagonal tiled watermark grids, rotation, font color, and placement across images, multi-page PDF files, and videos inside your browser.',
    },
    mr: {
      heading: 'PDF व इमेज वॉटरमार्क ॲडर (लोगो व मजकूर) माहिती',
      body: 'तुमची कागदपत्रे, कोटेशन, फोटो किंवा व्हिडिओ WhatsApp वर पाठवण्यापूर्वी सुरक्षित ठेवण्यासाठी स्वतःचा लोगो किंवा नावाचा वॉटरमार्क जोडा. पारदर्शकता (Opacity), तिरका पॅटर्न (Tiled), रंग व स्थान निवडून इमेज, PDF व व्हिडिओ त्वरित डाउनलोड करा.',
    },
    hi: {
      heading: 'PDF व इमेज वॉटरमार्क ऐडर (लोगो व टेक्स्ट) के बारे में',
      body: 'अपने जरूरी डॉक्यूमेंट, कैटलॉग फोटो या वीडियो को WhatsApp पर भेजने से पहले सुरक्षित रखने के लिए मनचाहा टेक्स्ट या PNG लोगो वॉटरमार्क लगाएं। तिरछा टाइल्ड पैटर्न, रंग, रोटेशन और ट्रांसपेरेंसी नियंत्रित करके तुरंत डाउनलोड करें।',
    },
  },
  '/invitation-card-maker': {
    en: {
      heading: 'About Free Digital Invitation & Festival Greeting Card Maker',
      body: 'Design shareable WhatsApp digital invitation cards and festival greeting posters online in Marathi, Hindi, and English. Pick occasion themes for Wedding Save-the-Date, Engagement, Birthday, Housewarming, Diwali, Ganeshotsav, or Shop Discount Offers, edit venue/time details live, add a personal photo or logo, and download high-resolution PNG or JPG cards.',
    },
    mr: {
      heading: 'मोफत डिजिटल निमंत्रण व सण शुभेच्छा कार्ड मेकर माहिती',
      body: 'लग्न निमंत्रण (Save the Date), साखरपुडा, वाढदिवस, वास्तुशांती, दिवाळी, गणेशोत्सव आणि दुकानाच्या ऑफरसाठी आकर्षक डिजिटल WhatsApp कार्ड्स मराठी, हिंदी व इंग्रजीत मोफत बनवा. फोटो, वेळ व पत्ता भरून तात्काळ HD PNG/JPG डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री डिजिटल निमंत्रण व त्यौहार ग्रीटिंग कार्ड मेकर के बारे में',
      body: 'शादी निमंत्रण, सगाई, जन्मदिन, गृहप्रवेश, दिवाली, गणेशोत्सव और दुकान के ऑफर के लिए मराठी, हिंदी व अंग्रेजी में सुंदर डिजिटल WhatsApp कार्ड मुफ्त ऑनलाइन बनाएं। फोटो व विवरण भरें और तुरंत हाई-क्वालिटी PNG या JPG कार्ड डाउनलोड करें।',
    },
  },
  '/word-counter-typing': {
    en: {
      heading: 'About Online Word Counter & Marathi / Hindi Typing Pad',
      body: 'Track exact word count, character count (with and without spaces), lines, sentences, and estimated reading time in real time for essays, blogs, and job portals. Need Devanagari text? Switch on phonetic English-to-Marathi or English-to-Hindi transliteration—type naturally in Roman letters like "namaskar" to generate Unicode Devanagari with one-click copy.',
    },
    mr: {
      heading: 'ऑनलाइन वर्ड काउंटर व मराठी / हिंदी टायपिंग पॅड माहिती',
      body: 'निबंध, लेख, अर्ज किंवा सोशल मीडियासाठी शब्दांची व अक्षरांची संख्या रिअल-टाइममध्ये मोजा. तसेच इंग्रजी कीबोर्डवरून सहजपणे मराठी किंवा हिंदी युनिकोड टाईप करा—जसे "namaskar" टाईप करताच "नमस्कार" तयार होते आणि एका क्लिकवर कॉपी करता येते.',
    },
    hi: {
      heading: 'ऑनलाइन वर्ड काउंटर व मराठी / हिंदी टाइपिंग पैड के बारे में',
      body: 'निबंध, आर्टिकल या फॉर्म के लिए रियल-टाइम में शब्द, अक्षर और वाक्य गिनें। यदि आप हिंदी या मराठी लिखना चाहते हैं तो इंग्लिश कीबोर्ड से फोनेटिक टाइपिंग चालू करें—जैसे "namaste" लिखते ही तुरंत यूनिकोड देवनागरी में बदल जाएगा और एक क्लिक में कॉपी हो जाएगा।',
    },
  },
  '/visiting-card-maker': {
    en: {
      heading: 'About Free Digital Visiting Card Maker (Clickable PDF & vCard QR)',
      body: 'Create a modern digital visiting card online in Marathi, Hindi, English, and all Indian languages. Choose from 8 crisp templates with custom accent colors, circular or square logo crop, auto vCard QR code, optional UPI Payment QR badge, and instant zero-watermark exports as Clickable PDF, PNG, and .vcf contact file.',
    },
    mr: {
      heading: 'मोफत डिजिटल व्हिजिटिंग कार्ड मेकर (क्लिकेबल PDF व vCard QR) माहिती',
      body: 'मराठी, हिंदी, इंग्रजी व सर्व भारतीय भाषांमध्ये आकर्षक डिजिटल व्हिजिटिंग कार्ड मोफत बनवा. ८ व्यावसायिक टेम्प्लेट्स, कस्टम रंग, गोल/चौकोनी लोगो क्रॉप, ऑटो vCard QR कोड, ऐच्छिक UPI पेमेंट QR आणि वॉटरमार्कशिवाय थेट क्लिकेबल PDF, PNG व .vcf डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री डिजिटल विजिटिंग कार्ड मेकर (क्लिकेबल PDF व vCard QR) के बारे में',
      body: 'मराठी, हिंदी, अंग्रेजी और सभी भारतीय भाषाओं में प्रोफेशनल डिजिटल विजिटिंग कार्ड मुफ्त ऑनलाइन बनाएं। 8 आधुनिक टेम्प्लेट्स, कस्टम रंग, सर्कल/स्क्वायर लोगो क्रॉप, ऑटो vCard QR कोड, वैकल्पिक UPI पेमेंट QR और बिना वॉटरमार्क क्लिकेबल PDF, PNG व .vcf तुरंत डाउनलोड करें।',
    },
  },
  '/ai-video-studio': {
    en: {
      heading: 'About AI Video & Reels Studio (Text-to-Reel & Photo-to-Promo)',
      body: 'Create social-ready Instagram Reels, YouTube Shorts, and shop promo videos in minutes. Use Text-to-Reel with prompt enhancement and Marathi, Hindi, or Indian English voiceovers, or switch to Photo-to-Promo to animate 1–5 product photos with Smooth Zoom In, Drone Aerial Pan, or 3D Product Orbit motion.',
    },
    mr: {
      heading: 'AI Video & Reels Studio (Text-to-Reel व जाहिरात व्हिडिओ) माहिती',
      body: 'Instagram Reels, YouTube Shorts आणि दुकानाच्या जाहिरातीसाठी आकर्षक व्हिडिओ काही मिनिटांत तयार करा. Text-to-Reel मध्ये मराठी, हिंदी किंवा इंग्रजी आवाज निवडा किंवा Photo-to-Promo मध्ये १ ते ५ फोटो जोडून मोशन इफेक्टसह जाहिरात व्हिडिओ बनवा.',
    },
    hi: {
      heading: 'AI Video & Reels Studio (Text-to-Reel और विज्ञापन वीडियो) के बारे में',
      body: 'Instagram Reels, YouTube Shorts और व्यवसाय प्रचार के लिए आकर्षक वीडियो आसानी से बनाएं। Text-to-Reel में मराठी, हिंदी या अंग्रेजी वॉयसओवर चुनें या Photo-to-Promo में 1–5 फोटो से मोशन विज्ञापन वीडियो तैयार करें।',
    },
  },
  '/ai-video-editor': {
    en: {
      heading: 'About Free Online Browser Video Editor (Trim, 9:16 Crop, Text & Audio Mix)',
      body: 'Edit MP4, WebM, and MOV videos directly inside your browser without uploading files to a server or getting any watermark. Trim video timelines frame-accurately, smart-crop horizontal clips into 9:16 Reels/Shorts with blurred backdrops, overlay timed English, Marathi, or Hindi captions, mix MP3 background music, and export MP4 files privately.',
    },
    mr: {
      heading: 'मोफत ऑनलाइन ब्राउझर व्हिडिओ एडिटर (Trim, 9:16 Crop, Text व Audio Mix) माहिती',
      body: 'कोणत्याही सर्व्हरवर व्हिडिओ अपलोड न करता आणि वॉटरमार्कशिवाय थेट ब्राउझरमध्ये व्हिडिओ एडिट करा. टाइमलाइनवरून अचूक ट्रिम करा, 9:16 Reels साठी स्मार्ट क्रॉप आणि Blur Backdrop लावा, मराठी/हिंदी/इंग्रजी टेक्स्ट ओव्हरलेज व पार्श्वसंगीत जोडून थेट MP4 डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री ऑनलाइन ब्राउज़र वीडियो एडिटर (Trim, 9:16 Crop, Text व Audio Mix) के बारे में',
      body: 'बिना किसी सर्वर अपलोड और बिना वॉटरमार्क के सीधे अपने ब्राउज़र में वीडियो एडिट करें। टाइमलाइन ट्रिम करें, 9:16 Reels या 16:9 YouTube के लिए स्मार्ट क्रॉप करें, मराठी/हिंदी/अंग्रेजी टेक्स्ट ओवरले और बैकग्राउंड म्यूजिक मिक्स करके तुरंत MP4 डाउनलोड करें।',
    },
  },
  '/ai-video-summarizer': {
    en: {
      heading: 'About Free AI Video Summarizer (YouTube Takeaways, Chapters & Notes)',
      body: 'Save hours watching long lectures, tutorials, podcasts, and webinars. Paste any YouTube video URL, raw transcript, or .SRT / .VTT subtitle file and let Gemini AI extract a concise executive summary, numbered key takeaways, clickable MM:SS timestamped chapters, action plans, and Reels hooks in Marathi, Hindi, and English.',
    },
    mr: {
      heading: 'मोफत AI व्हिडिओ समरायझर (YouTube सारांश, मुद्दे व चॅप्टर्स) माहिती',
      body: 'लांबलचक YouTube लेक्चर्स, पॉडकास्ट किंवा ट्यूटोरियल पाहण्यात जाणारा वेळ वाचवा. YouTube लिंक, ट्रान्सक्रिप्ट किंवा .SRT/.VTT सबटायटल फाईल टाकून Gemini AI द्वारे मराठी, हिंदी आणि इंग्रजीमध्ये झटपट सारांश, मुख्य मुद्दे, वेळेनुसार चॅप्टर्स व नोट्स डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI वीडियो समराइज़र (YouTube सारांश, मुख्य बिंदु व चैप्टर्स) के बारे में',
      body: 'लंबे YouTube लेक्चर, पॉडकास्ट या ट्यूटोरियल देखने में लगने वाला समय बचाएं। कोई भी YouTube लिंक, ट्रांसक्रिप्ट या .SRT/.VTT सबटाइटल फाइल डालें और Gemini AI की मदद से हिंदी, मराठी और अंग्रेजी में मुख्य बिंदु, टाइमस्टैम्प चैप्टर्स व स्टडी नोट्स तुरंत पाएं।',
    },
  },
  '/ai-faceless-video-maker': {
    en: {
      heading: 'About Free AI Faceless Video Maker (Script + AI Voice + Captions MP4)',
      body: 'Launch faceless Instagram Reels, YouTube Shorts, and educational videos without stepping in front of a camera. Enter any topic in Marathi, Hindi, or English: Gemini AI crafts a high-retention script and visual storyboard, synthesizes natural studio voiceover audio, renders animated scenes (or your custom photos with Ken Burns motion), and exports a watermark-free MP4 with burned-in captions and background music.',
    },
    mr: {
      heading: 'मोफत AI फेसलेस व्हिडिओ मेकर (स्क्रिप्ट + AI आवाज + कॅप्शन MP4) माहिती',
      body: 'कॅमेऱ्यासमोर न येता स्वतःचे Instagram Reels, YouTube Shorts आणि माहितीपर व्हिडिओ तयार करा. फक्त मराठी, हिंदी किंवा इंग्रजी विषय द्या — Gemini AI हुक व स्क्रिप्ट लिहिते, नैसर्गिक AI आवाज तयार करते, अ‍ॅनिमेटेड सीन्स किंवा तुमचे फोटो जोडून सिंक्ड कॅप्शनसह थेट MP4 डाउनलोड देते.',
    },
    hi: {
      heading: 'फ्री AI फेसलेस वीडियो मेकर (स्क्रिप्ट + AI वॉइस + कैप्शन MP4) के बारे में',
      body: 'बिना कैमरे के सामने आए Instagram Reels, YouTube Shorts और मोटिवेशनल वीडियो बनाएं। बस मराठी, हिंदी या अंग्रेजी में विषय लिखें — Gemini AI स्क्रिप्ट व स्टोरीबोर्ड बनाता है, नेचुरल AI वॉइसओवर तैयार करता है और सिंक्ड कैप्शन व बैकग्राउंड म्यूजिक के साथ बिना वॉटरमार्क MP4 एक्सपोर्ट करता है।',
    },
  },
  '/ai-story-to-video': {
    en: {
      heading: 'About Free AI Story to Video Maker (Storyboard, Narration & Animated Slideshow)',
      body: 'Bring stories, fables, historical tales, and bedtime adventures to life in minutes. Enter a short story prompt in Marathi, Hindi, or English—Gemini AI expands it into a structured scene-by-scene storyboard, synthesizes expressive storytelling voiceover, renders multi-layer illustrated scenes (or your custom photos) with smooth camera pans and transitions, and exports a clean MP4 slideshow video with optional subtitles and .SRT file.',
    },
    mr: {
      heading: 'मोफत AI स्टोरी टू व्हिडिओ मेकर (स्टोरीबोर्ड, कथाकथन व अ‍ॅनिमेटेड MP4) माहिती',
      body: 'लहान मुलांच्या गोष्टी, ऐतिहासिक प्रसंग, बोधकथा किंवा प्रेरणादायी प्रवास आता काही मिनिटांत व्हिडिओत रूपांतरित करा. तुमची कल्पना लिहा — Gemini AI सीननुसार स्टोरीबोर्ड व संवाद लिहिते, भावपूर्ण AI आवाज तयार करते आणि स्मूथ ट्रान्झिशन व सबटायटल्ससह वॉटरमार्कशिवाय MP4 व्हिडिओ देते.',
    },
      hi: {
      heading: 'फ्री AI स्टोरी टू वीडियो मेकर (स्टोरीबोर्ड, वॉइस नरेशन व एनिमेटेड MP4) के बारे में',
      body: 'अब अपनी कहानियों, लोककथाओं, बच्चों की कहानियों और मोटिवेशनल किस्सों को मिनटों में वीडियो में बदलें। मराठी, हिंदी या अंग्रेजी में कहानी का आइडिया लिखें — Gemini AI हर सीन का विजुअल स्टोरीबोर्ड और नरेशन बनाता है, नेचुरल AI वॉइस जोड़ता है और स्मूथ ट्रांज़िशन के साथ बिना वॉटरमार्क MP4 स्लाइडशो एक्सपोर्ट करता है।',
    },
  },
  '/ai-presentation-to-video': {
    en: {
      heading: 'About Free AI Presentation to Video Maker (PDF & Slides to Narrated MP4)',
      body: 'Convert PowerPoint PDF exports, lecture slide images, or raw bullet notes into polished narrated video presentations in minutes. PDF pages render privately inside your browser, AI crafts clear slide-by-slide presenter scripts and natural voiceover in Marathi, Hindi, or English, and HTML5 Canvas + WebCodecs exports a crisp MP4 with smooth transitions and optional subtitles.',
    },
    mr: {
      heading: 'मोफत AI प्रेझेंटेशन टू व्हिडिओ मेकर (PDF व स्लाइड्स ते MP4) माहिती',
      body: 'PowerPoint / Canva ची PDF फाईल, स्लाइड फोटो किंवा नोट्स काही मिनिटांत बोलक्या MP4 व्हिडिओ प्रेझेंटेशनमध्ये रूपांतरित करा. तुमची PDF फाईल ब्राउझरमध्येच सुरक्षितपणे उघडली जाते, AI प्रत्येक स्लाइडसाठी मराठी, हिंदी किंवा इंग्रजी सादरीकरणाची स्क्रिप्ट व आवाज तयार करते आणि स्मूथ ट्रान्झिशनसह वॉटरमार्कशिवाय MP4 एक्सपोर्ट मिळतो.',
    },
    hi: {
      heading: 'फ्री AI प्रेजेंटेशन टू वीडियो मेकर (PDF व स्लाइड्स से MP4) के बारे में',
      body: 'अपनी PowerPoint / Canva PDF फाइल, स्लाइड इमेज या बुलेट नोट्स को मिनटों में नैरेटेड वीडियो प्रेजेंटेशन में बदलें। PDF पेज आपके ब्राउज़र के अंदर ही सुरक्षित रेंडर होते हैं, AI हर स्लाइड के लिए हिंदी, मराठी या अंग्रेजी में प्रेजेंटर स्क्रिप्ट और नेचुरल वॉइसओवर तैयार करता है और स्मूथ ट्रांज़िशन के साथ बिना वॉटरमार्क MP4 एक्सपोर्ट होता है।',
    },
  },
  '/ai-social-media-ad-maker': {
    en: {
      heading: 'About Free AI Social Media Ad Maker (Product Posters & Animated Promo Reels)',
      body: 'Turn any product photograph and promotional offer into scroll-stopping Instagram, Facebook, and WhatsApp ad creatives in seconds. AI analyzes your product photo to write high-converting headlines, discount badges, hashtags, and a 4-scene sales script with natural voiceover—then renders both 1080p PNG ad posters and animated MP4 promo reels locally in your browser without watermarks.',
    },
    mr: {
      heading: 'मोफत AI सोशल मीडिया अ‍ॅड मेकर (जाहिरात पोस्टर व प्रोमो रील MP4) माहिती',
      body: 'तुमच्या दुकानातील किंवा व्यवसायातील प्रॉडक्ट फोटो आणि ऑफरवरून काही सेकंदांत आकर्षक Instagram, Facebook व WhatsApp जाहिरात पोस्टर (PNG) आणि अ‍ॅनिमेटेड प्रोमो रील (MP4) तयार करा. AI तुमच्या प्रॉडक्टनुसार मराठी, हिंदी किंवा इंग्रजीमध्ये मथळे, हॅशटॅग व ४-सीन जाहिरात स्क्रिप्ट लिहिते व नैसर्गिक आवाजासह वॉटरमार्कशिवाय डाउनलोड देते.',
    },
    hi: {
      heading: 'फ्री AI सोशल मीडिया ऐड मेकर (प्रोडक्ट पोस्टर व प्रोमो रील MP4) के बारे में',
      body: 'किसी भी प्रोडक्ट फोटो और डिस्काउंट ऑफर को कुछ ही सेकंड में Instagram, Facebook और WhatsApp के लिए हाई-कन्वर्टिंग ऐड क्रिएटिव में बदलें। AI आपके प्रोडक्ट को देखकर मराठी, हिंदी या अंग्रेजी में हेडलाइन, ऑफर बैज, कैप्शन व हैशटैग लिखता है और वॉइसओवर के साथ बिना वॉटरमार्क 1080p PNG पोस्टर व MP4 प्रोमो रील ब्राउज़र में एक्सपोर्ट करता है।',
    },
  },
  '/ai-avatar-generator': {
    en: {
      heading: 'About Free AI Avatar Generator (Text Prompt & Selfie to Stylized Avatars)',
      body: 'Create eye-catching social profile pictures, gaming avatars, and WhatsApp/LinkedIn portraits in seconds. Enter a short prompt in Marathi, Hindi, or English or upload a front selfie—AI crafts 4 unique stylized variations across 8 artistic modes (3D Studio, Anime Cel, Cyber Neon, Royal Festive, Pop Art, Oil Portrait, Ink Noir, and Minimal Flat), lets you fine-tune hair, outfits, eyewear, and frame crops, and exports crisp HD PNG and scalable SVG files with zero watermarks.',
    },
    mr: {
      heading: 'मोफत AI अवतार जनरेटर (सेल्फी व प्रॉम्प्टवरून स्टायलिश अवतार) माहिती',
      body: 'WhatsApp, Instagram, LinkedIn किंवा YouTube चॅनेलसाठी काही सेकंदांत खास AI अवतार तयार करा. मराठी, हिंदी किंवा इंग्रजीमध्ये वर्णन लिहा किंवा तुमचा सेल्फी फोटो अपलोड करा — AI ३D स्टुडिओ, अ‍ॅनिमे, सायबर निऑन व शाही फेटा स्टाईलसह ४ आकर्षक अवतार बनवते. हेअरस्टाईल, कपडे, चष्मा व फ्रेम बदलून मोफत HD PNG आणि SVG फाईल डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI अवतार जनरेटर (सेल्फी व प्रॉम्प्ट से स्टाइलिश अवतार) के बारे में',
      body: 'WhatsApp, Instagram, LinkedIn या गेमिंग प्रोफाइल के लिए कुछ ही सेकंड में आकर्षक AI अवतार बनाएं। हिंदी, मराठी या अंग्रेजी में प्रॉम्प्ट लिखें या सेल्फी अपलोड करें — AI 3D स्टूडियो, एनीमे, साइबर नियॉन, रॉयल फेस्टिव और पॉप आर्ट स्टाइल में 4 कस्टम अवतार डिज़ाइन करता है, जिन्हें आप लाइव कस्टमाइज़ करके बिना वॉटरमार्क HD PNG और SVG में डाउनलोड कर सकते हैं।',
    },
  },
  '/ai-lip-sync': {
    en: {
      heading: 'About Free AI Lip Sync Studio (Portrait Photo & Video + Audio to Talking MP4)',
      body: 'Bring portraits, avatars, and presenter clips to life with synchronized speech. Upload a portrait photo or short video clip, attach an MP3/WAV voice track, record directly from your mic, or synthesize a natural Marathi, Hindi, or English voiceover—then generate lip-synced talking MP4 videos through fal.ai models (SadTalker, Sync LipSync v2, LatentSync) or render an instant audio-reactive MP4 preview locally in your browser.',
    },
    mr: {
      heading: 'मोफत AI लिप सिंक स्टुडिओ (फोटो व व्हिडिओला बोलका करा MP4) माहिती',
      body: 'तुमच्या पोर्ट्रेट फोटो, अवतार किंवा व्हिडिओ क्लिपला अचूक ओठांच्या हालचालींसह बोलके बनवा. फोटो किंवा व्हिडिओ अपलोड करा, MP3/WAV ऑडिओ जोडा, माइकने रेकॉर्ड करा किंवा मराठी, हिंदी व इंग्रजीमध्ये AI आवाज तयार करा — आणि fal.ai Lip Sync मॉडेल्स (SadTalker, Sync v2, LatentSync) किंवा झटपट ब्राउझर प्रिव्ह्यूद्वारे HD MP4 डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI लिप सिंक स्टूडियो (पोर्ट्रेट फोटो व वीडियो + ऑडियो से टॉकिंग MP4) के बारे में',
      body: 'किसी भी पोर्ट्रेट फोटो, AI अवतार या वीडियो क्लिप को सिंक्रनाइज़्ड आवाज़ के साथ बोलता हुआ वीडियो बनाएं। फोटो या क्लिप अपलोड करें, MP3/WAV ऑडियो जोड़ें, माइक से रिकॉर्ड करें या मराठी, हिंदी व अंग्रेजी में AI वॉइसओवर जनरेट करें — फिर fal.ai Lip Sync मॉडेल्स या इंस्टेंट ब्राउज़र स्टूडियो से बिना वॉटरमार्क MP4 डाउनलोड करें।',
    },
  },
  '/ai-animation-maker': {
    en: {
      heading: 'About Free AI Animation Maker (Text or Image to Animated Clip via fal.ai)',
      body: 'Bring stories, illustrations, and creative ideas into motion effortlessly. Switch between Text-to-Animation and Image-to-Animation modes, optionally enhance your Marathi, Hindi, or English prompt with Gemini motion choreography, customize 3D Pixar, Anime, Watercolor, or Cyber Neon art styles with particles and camera sweeps, and render animated MP4 clips via fal.ai (Wan 2.1, Kling 1.6, MiniMax Hailuo Live2D) or instant browser studio export.',
    },
    mr: {
      heading: 'मोफत AI अ‍ॅनिमेशन मेकर (टेक्स्ट व फोटोवरून अ‍ॅनिमेटेड क्लिप) माहिती',
      body: 'तुमची कल्पना किंवा चित्र काही सेकंदांत जिवंत अ‍ॅनिमेटेड व्हिडिओमध्ये रूपांतरित करा. Text-to-Animation किंवा Image-to-Animation निवडा, मराठी, हिंदी किंवा इंग्रजी प्रॉम्प्ट Gemini ने अधिक आकर्षक बनवा, 3D कार्टून, अ‍ॅनिमे किंवा वॉटरकलर स्टाईल आणि कॅमेरा मोशन सेट करा — आणि fal.ai किंवा झटपट ब्राउझर स्टुडिओद्वारे वॉटरमार्कशिवाय MP4 क्लिप डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI एनीमेशन मेकर (टेक्स्ट व इमेज से एनीमेटेड वीडियो क्लिप via fal.ai) के बारे में',
      body: 'किसी भी विचार या चित्र को कुछ ही सेकंड में स्मूद एनीमेटेड वीडियो में बदलें। Text-to-Animation या Image-to-Animation चुनें, मराठी, हिंदी या अंग्रेजी प्रॉम्प्ट को Gemini से एन्हांस करें, 3D, एनीमे, वॉटरकलर या साइबर स्टाइल व पार्टिकल इफेक्ट्स जोड़ें — और fal.ai मॉडल्स या ब्राउज़र स्टूडियो से बिना वॉटरमार्क MP4 डाउनलोड करें।',
    },
  },
  '/ai-cinematic-video-maker': {
    en: {
      heading: 'About Free AI Cinematic Video Maker (Prompt to 5-Second Film Clip via fal.ai)',
      body: 'Direct photorealistic 5-second film opening shots straight from a text prompt. Use Gemini Shot Director to enrich Marathi, Hindi, or English concepts with 35mm anamorphic lens direction and lighting, pick film color grades (Golden Hour, Teal & Amber, Noir Silver, Crimson Dusk) and camera rigs, and render 5s MP4 clips through fal.ai Kling 1.6 Pro, Luma Ray 2, or MiniMax—or export an instant 24fps anamorphic cinema preview right in your browser.',
    },
    mr: {
      heading: 'मोफत AI सिनेमॅटिक व्हिडिओ मेकर (प्रॉम्प्टवरून ५ सेकंद फिल्म शॉट) माहिती',
      body: 'तुमच्या मराठी, हिंदी किंवा इंग्रजी कल्पनेवरून थेट ५ सेकंदांचा सिनेमॅटिक व्हिडिओ शॉट तयार करा. Gemini Shot Director द्वारे 35mm अ‍ॅनामॉर्फिक लेन्स व लायटिंग जोडा, फिल्म कलर ग्रेडिंग (Golden Hour, Teal & Amber, Noir) व कॅमेरा मोशन निवडा आणि fal.ai Kling/Luma/MiniMax किंवा २४fps ब्राउझर स्टुडिओतून वॉटरमार्कशिवाय MP4 डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI सिनेमैटिक वीडियो मेकर (प्रॉम्प्ट से 5 सेकंड फिल्म क्लिप via fal.ai) के बारे में',
      body: 'टेक्स्ट प्रॉम्प्ट से 5 सेकंड का रियलिस्टिक सिनेमैटिक फिल्म शॉट तैयार करें। Gemini Shot Director से अपने विचार में 35mm एनामॉर्फिक लेंस और लाइटिंग जोड़ें, कलर ग्रेड (Golden Hour, Teal & Amber, Noir) और कैमरा मूवमेंट चुनें, और fal.ai Kling Pro, Luma Ray 2 या 24fps ब्राउज़र स्टूडियो से बिना वॉटरमार्क MP4 एक्सपोर्ट करें।',
    },
  },
  '/ai-subtitle-generator': {
    en: {
      heading: 'About Free AI Auto Subtitle & Caption Generator (SRT, VTT & Burn-In MP4)',
      body: 'Turn any video, voice recording, or script into synchronized captions in seconds. Our browser audio extractor prepares speech cleanly for Gemini Speech Transcription, generates timed Reels, YouTube, or bilingual subtitles in Marathi, Hindi, Hinglish, and English, lets you fine-tune every timestamp and viral caption preset, and exports .SRT, .VTT, or watermark-free MP4 videos with burned-in captions.',
    },
    mr: {
      heading: 'मोफत AI ऑटो सबटायटल व कॅप्शन जनरेटर (SRT, VTT व कॅप्शन MP4) माहिती',
      body: 'कोणत्याही व्हिडिओ, ऑडिओ किंवा स्क्रिप्टवरून काही सेकंदांत अचूक वेळेनुसार सबटायटल्स तयार करा. Gemini Speech AI द्वारे मराठी, हिंदी, हिंग्लिश किंवा इंग्रजी कॅप्शन मिळवा, प्रत्येक ओळ आणि वेळ एडिट करा, Reels साठी आकर्षक कॅप्शन स्टाईल निवडा आणि .SRT/.VTT किंवा थेट कॅप्शन लावलेला MP4 व्हिडिओ मोफत डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI ऑटो सबटाइटल व कैप्शन जनरेटर (SRT, VTT और बर्न-इन MP4) के बारे में',
      body: 'किसी भी वीडियो, ऑडियो या स्क्रिप्ट से कुछ ही सेकंड में टाइम-सिंक्ड सबटाइटल तैयार करें। Gemini Speech AI द्वारा मराठी, हिंदी, हिंग्लिश या अंग्रेजी में सटीक कैप्शन बनाएं, टाइमलाइन एडिटर से हर लाइन एडिट करें, वायरल Reels स्टाइल चुनें और .SRT/.VTT या बर्न-इन कैप्शन MP4 बिना वॉटरमार्क डाउनलोड करें।',
    },
  },
  '/ai-video-dubber': {
    en: {
      heading: 'About Free AI Video Dubbing & Voice Translator (9 Languages + MP4 Audio Mixer)',
      body: 'Localize any Reel, tutorial, podcast clip, or voice recording across Marathi, Hindi, English, Gujarati, Bengali, Tamil, Telugu, Kannada, and Punjabi in minutes. Browser audio extraction pairs with Gemini Speech AI to transcribe and translate timing-matched segments, synthesize studio voice actors (Kore, Puck, Charon, Fenrir, Zephyr), blend original background audio ducking, and export watermark-free dubbed MP4 videos or WAV audio.',
    },
    mr: {
      heading: 'मोफत AI व्हिडिओ डबिंग व व्हॉइस ट्रान्सलेटर (९ भाषा + ऑडिओ मिक्स MP4) माहिती',
      body: 'कोणताही रील्स व्हिडिओ, ट्युटोरियल किंवा ऑडिओ क्लिप मराठी, हिंदी, इंग्रजी, गुजराती, बंगाली, तमिळ, तेलुगू, कन्नड आणि पंजाबीमध्ये सहज डब करा. Gemini Speech AI द्वारे अचूक भाषांतरित संवाद व स्टुडिओ दर्जाचा आवाज तयार करा, मूळ बॅकग्राउंड व्हॉल्यूम सेट करा आणि वॉटरमार्कशिवाय डब केलेला MP4 किंवा WAV डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI वीडियो डबिंग व वॉइस ट्रांसलेटर (9 भाषाएं + ऑडियो मिक्स MP4) के बारे में',
      body: 'किसी भी रील, ट्यूटोरियल या ऑडियो क्लिप को मराठी, हिंदी, अंग्रेजी, गुजराती, बंगाली, तमिल, तेलुगु, कन्नड़ और पंजाबी में आसानी से डब करें। Gemini Speech AI से टाइम-सिंक्ड ट्रांसलेटेड स्क्रिप्ट और नेचुरल वॉइसओवर तैयार करें, मूल बैकग्राउंड वॉल्यूम बैलेंस करें और बिना वॉटरमार्क डब MP4 या WAV एक्सपोर्ट करें।',
    },
  },
  '/ai-shorts-clipper': {
    en: {
      heading: 'About Free AI Viral Shorts & Highlight Clipper (Long Video to 9:16 Reels MP4)',
      body: 'Turn interviews, webinars, podcasts, or YouTube videos into scroll-stopping Reels and Shorts automatically. Your browser extracts a lightweight audio track for Gemini Speech & Highlight AI to pinpoint top hooks and timestamps, reframes widescreen video into 9:16 vertical split-blur or center-crop layouts, overlays viral hook headlines and dynamic captions, and exports watermark-free MP4 clips locally.',
    },
    mr: {
      heading: 'मोफत AI व्हायरल शॉर्ट्स व हायलाइट क्लिपर (9:16 Reels MP4) माहिती',
      body: 'मुलाखती, पॉडकास्ट, व्याख्याने किंवा मोठ्या YouTube व्हिडिओमधून काही सेकंदांत आकर्षक Reels व Shorts क्लिप्स तयार करा. Gemini AI सर्वात प्रभावी क्षण आणि वेळेचे मार्कर शोधते, 16:9 व्हिडिओला 9:16 व्हर्टिकल फ्रेममध्ये बदलते, वरती आकर्षक हूक हेडलाइन व खाली कॅप्शन लावून वॉटरमार्कशिवाय MP4 एक्सपोर्ट करते.',
    },
    hi: {
      heading: 'फ्री AI वायरल शॉर्ट्स व हाइलाइट क्लिपर (9:16 Reels MP4) के बारे में',
      body: 'लंबे वीडियो, पॉडकास्ट, इंटरव्यू या लेक्चर को ऑटोमैटिक 9:16 Reels और YouTube Shorts में बदलें। Gemini Speech & Highlight AI सबसे दमदार हुक और टाइमस्टैम्प ढूंढता है, लैंडस्केप वीडियो को वर्टिकल ब्लर या सेंटर-क्रॉप में रीफ्रेम करता है, ऊपर हुक बैनर व नीचे कैप्शन जोड़ता है और बिना वॉटरमार्क MP4 एक्सपोर्ट करता है।',
    },
  },
  '/ai-podcast-studio': {
    en: {
      heading: 'About Free AI Podcast & Multi-Speaker Voiceover Studio (2-Host WAV & Audiogram MP4)',
      body: 'Turn any article, topic, or rough bullet notes into a natural two-host podcast episode in minutes. Gemini AI writes engaging back-and-forth turns in Marathi, Hindi, Hinglish, or English, synthesizes distinct studio voices for Host 1 and Host 2 in a cohesive multi-speaker WAV track, and lets you export standalone WAV audio or animated 16:9, 9:16, and 1:1 audiogram MP4 videos with live speaker captions.',
    },
    mr: {
      heading: 'मोफत AI पॉडकास्ट व मल्टी-स्पीकर स्टुडिओ (२ होस्ट WAV व ऑडिओग्राम MP4) माहिती',
      body: 'कोणत्याही विषयावरून, लेखावरून किंवा नोट्सवरून काही मिनिटांत नैसर्गिक दोन होस्टचा पॉडकास्ट एपिसोड तयार करा. Gemini AI मराठी, हिंदी, हिंग्लिश किंवा इंग्रजीमध्ये संवाद लिहिते, दोन्ही होस्टसाठी वेगवेगळे स्टुडिओ आवाज देऊन WAV ऑडिओ तयार करते आणि तुम्ही थेट WAV किंवा 16:9, 9:16 व 1:1 ऑडिओग्राम MP4 व्हिडिओ मोफत डाउनलोड करू शकता.',
    },
    hi: {
      heading: 'फ्री AI पॉडकास्ट व मल्टी-स्पीकर वॉइसओवर स्टूडियो (2-होस्ट WAV और ऑडियोग्राम MP4) के बारे में',
      body: 'किसी भी विषय, लेख या बुलेट नोट्स से कुछ ही मिनटों में 2-होस्ट पॉडकास्ट एपिसोड तैयार करें। Gemini AI मराठी, हिंदी, हिंग्लिश या अंग्रेजी में स्वाभाविक संवाद लिखता है, दोनों होस्ट के लिए अलग-अलग स्टूडियो वॉइस में मल्टी-स्पीकर WAV ऑडियो बनाता है, और आप WAV या एनिमेटेड 16:9, 9:16 व 1:1 ऑडियोग्राम MP4 बिना वॉटरमार्क डाउनलोड कर सकते हैं।',
    },
  },
  '/ai-music-studio': {
    en: {
      heading: 'About Free AI Music & Background Score Studio (Royalty-Free Stereo WAV & MP4)',
      body: 'Create custom royalty-free background scores for YouTube vlogs, Instagram Reels, product promos, and podcasts right in your browser. Describe any scene or mood so Gemini AI composes the musical key, chords, melody, and groove, adjust tempo (BPM), lead instrument, and 4 stem sliders, and download lossless 44.1kHz stereo WAV audio or an animated 16:9, 9:16, or 1:1 music visualizer MP4.',
    },
    mr: {
      heading: 'मोफत AI म्युझिक व बॅकग्राउंड स्कोर स्टुडिओ (WAV व ऑडिओ व्हिज्युअलायझर MP4) माहिती',
      body: 'YouTube व्लॉग्स, Instagram Reels, जाहिराती आणि पॉडकास्टसाठी काही सेकंदांत कॉपीराइट-मुक्त बॅकग्राउंड संगीत तयार करा. Gemini AI तुमच्या दृश्यानुसार संगीत रचना, कॉर्ड्स आणि ताल ठरवते, तुम्ही BPM व ४ स्टेम्स मिक्स करू शकता आणि स्टिरिओ .WAV ऑडिओ किंवा अ‍ॅनिमेटेड .MP4 व्हिज्युअलायझर मोफत डाउनलोड करू शकता.',
    },
    hi: {
      heading: 'फ्री AI म्यूज़िक व बैकग्राउंड स्कोर स्टूडियो (रॉयल्टी-फ्री WAV और MP4) के बारे में',
      body: 'YouTube व्लॉग, Instagram Reels, प्रमोशनल वीडियो और पॉडकास्ट के लिए कुछ ही सेकंड में रॉयल्टी-फ्री बैकग्राउंड म्यूज़िक बनाएं। Gemini AI आपके मूड के अनुसार स्केल, कॉर्ड्स, मेलोडी और बीट तैयार करता है—आप BPM व 4 स्टेम स्लाइडर एडजस्ट कर सकते हैं और बिना वॉटरमार्क स्टीरियो .WAV या एनिमेटेड .MP4 डाउनलोड कर सकते हैं।',
    },
  },
  '/ai-ats-resume-tailor': {
    en: {
      heading: 'About Free AI ATS Resume Tailor & Cover Letter Optimizer ($0 Global Edition)',
      body: 'Stop paying $29/month subscriptions just to tailor your job applications. Paste your existing resume and any target Job Description (US, UK, EU, Canada, or global remote roles) to get an instant ATS keyword score uplift, action-verb bullet rewrites, a customized multi-paragraph cover letter, and clean selectable-text US Letter or A4 PDF downloads.',
    },
    mr: {
      heading: 'मोफत AI ATS रेझ्युमे टेलर व कव्हर लेटर मेकर (US Letter / A4 PDF) माहिती',
      body: 'तुमचा सध्याचा रेझ्युमे आणि टार्गेट कंपनीचे जॉब डिस्क्रिप्शन पेस्ट करून काही सेकंदांत उच्च ATS कीवर्ड स्कोर मिळवा. Gemini AI तुमच्या अनुभवातील महत्त्वाचे मुद्दे प्रभावी भाषेत लिहिते, जॉबनुसार खास कव्हर लेटर तयार करते आणि निवडता येण्याजोग्या मजकुरासह स्वच्छ US Letter किंवा A4 PDF मोफत देते.',
    },
    hi: {
      heading: 'फ्री AI ATS रिज्यूमे टेलर और कवर लेटर मेकर (US Letter / A4 PDF) के बारे में',
      body: 'अपना मौजूदा रिज्यूमे और टारगेट जॉब डिस्क्रिप्शन पेस्ट करें और कुछ ही सेकंड में ATS कीवर्ड स्कोर बढ़ाएं। Gemini AI आपके अनुभव के बुलेट्स को प्रभावशाली एक्शन-वर्ब और मेट्रिक्स में बदलता है, कंपनी के लिए कस्टम कवर लेटर लिखता है और क्लीन US Letter या A4 PDF मुफ्त डाउनलोड करने देता है।',
    },
  },
  '/ai-viral-clip-extractor': {
    en: {
      heading: 'About Free AI Long-to-Short Viral Clip Extractor ($0 Creator Studio)',
      body: 'Repurpose long podcasts, webinars, YouTube tutorials, and interviews into high-retention vertical 9:16 TikTok, Instagram Reels, and YouTube Shorts without paying $29/month clipping subscriptions. Upload video/audio or paste a timestamped transcript: Gemini AI identifies the strongest viral hooks, assigns retention scores, chunks animated word-highlighted captions, and exports watermark-free MP4 clips.',
    },
    mr: {
      heading: 'मोफत AI लाँग-टू-शॉर्ट व्हायरल क्लिप एक्सट्रॅक्टर (9:16 MP4) माहिती',
      body: 'मोठ्या पॉडकास्ट, मुलाखती किंवा YouTube व्हिडिओमधून काही मिनिटांत व्हायरल होणारे 9:16 रील्स आणि शॉर्ट्स तयार करा. व्हिडिओ अपलोड करा किंवा टाइमस्टॅम्प स्क्रिप्ट पेस्ट करा — Gemini AI सर्वात प्रभावी हुक्स शोधते आणि बोल्ड अ‍ॅनिमेटेड कॅप्शनसह वॉटरमार्कशिवाय MP4 एक्सपोर्ट करते.',
    },
    hi: {
      heading: 'फ्री AI लॉन्ग-टू-शॉर्ट वायरल क्लिप एक्सट्रैक्टर (9:16 MP4) के बारे में',
      body: 'लॉन्ग पॉडकास्ट, इंटरव्यू या YouTube वीडियो को बिना $29/माह सब्सक्रिप्शन के हाई-रिटेंशन 9:16 TikTok, Reels और YouTube Shorts में बदलें। वीडियो अपलोड करें या टाइमस्टैम्प ट्रांसक्रिप्ट डालें — Gemini AI बेस्ट वायरल हुक चुनता है और बोल्ड एनिमेटेड कैप्शन के साथ क्लीन MP4 एक्सपोर्ट करता है।',
    },
  },
  '/ai-headshot-generator': {
    en: {
      heading: 'About Free AI Professional Headshot Generator ($0 Studio Pack)',
      body: 'Skip $39–$79 paid headshot subscriptions and expensive studio shoots. Upload a clear selfie, select a style preset such as Corporate Suit, Tech Startup, LinkedIn Studio, Executive Charcoal, Venture Keynote, or Minimal White, and generate 4 studio-lit portraits via fal.ai neural rendering or instant browser studio cutout & relighting—ready for 1:1 and 4:5 HD PNG/JPG download.',
    },
    mr: {
      heading: 'मोफत AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn स्टुडिओ) माहिती',
      body: 'महागड्या स्टुडिओ फोटोशूटशिवाय तुमच्या साध्या सेल्फीमधून कॉर्पोरेट सूट, टेक स्टार्टअप किंवा LinkedIn स्टुडिओ दर्जाचे ४ प्रोफेशनल हेडशॉट्स तयार करा. fal.ai क्लाउड रेंडरिंग किंवा झटपट ब्राउझर स्टुडिओ बॅकड्रॉप व लाइटिंग वापरून 1:1 व 4:5 HD PNG/JPG मोफत डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI प्रोफेशनल हेडशॉट जनरेटर (LinkedIn स्टूडियो) के बारे में',
      body: 'महंगे फोटोशूट या पेड ऐप्स के बिना अपनी सामान्य सेल्फी को कॉर्पोरेट सूट, टेक स्टार्टअप और LinkedIn स्टूडियो पोर्ट्रेट में बदलें। fal.ai न्यूरल स्टूडियो और ब्राउज़र कटआउट व रीलाइटिंग के साथ 4 शॉट्स तैयार करें और बिना वॉटरमार्क HD PNG/JPG मुफ्त डाउनलोड करें।',
    },
  },
  '/ai-virtual-tryon': {
    en: {
      heading: 'About Free AI Virtual Model & Cloth Try-On Studio ($0 E-Commerce Lookbook)',
      body: 'Preview clothing on studio fashion model poses or custom portraits without booking expensive $49/month catalog shoots. Upload a shirt, blazer, dress, or kurta photo, pick from 4 studio poses (Studio Front, Editorial Walk, Casual 3/4, or Clean Shopify White), run fal.ai Virtual Try-On cloud neural draping or instant browser cutout fitting, and export HD PNG/JPG lookbook shots at $0.',
    },
    mr: {
      heading: 'मोफत AI व्हर्च्युअल मॉडेल व कपडे ट्राय-ऑन स्टुडिओ माहिती',
      body: 'महागड्या मॉडेल फोटोशूटशिवाय तुमच्या कपड्यांच्या फोटोवरून ४ स्टुडिओ मॉडेल पोजवर किंवा स्वतःच्या फोटोवर व्हर्च्युअल ट्राय-ऑन मोफत पहा. fal.ai क्लाउड रेंडरिंग किंवा झटपट ब्राउझर लूकबुक फिटिंग वापरून ई-कॉमर्ससाठी स्वच्छ HD PNG आणि JPG डाउनलोड करा.',
    },
    hi: {
      heading: 'फ्री AI वर्चुअल मॉडल व क्लॉथ ट्राई-ऑन स्टूडियो के बारे में',
      body: 'महंगे ई-कॉमर्स फोटोशूट के बिना शर्ट, ब्लेज़र, ड्रेस या कुर्ते की फोटो अपलोड करके 4 स्टूडियो मॉडल पोज़ या अपनी खुद की फोटो पर वर्चुअल ट्राई-ऑन देखें। fal.ai न्यूरल ट्राई-ऑन और इंस्टेंट ब्राउज़र कटआउट फिटिंग के साथ बिना वॉटरमार्क HD PNG/JPG लुकबुक मुफ्त डाउनलोड करें।',
    },
  },
};
