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
};
