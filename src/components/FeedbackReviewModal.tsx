import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MessageSquareHeart, Star, X } from 'lucide-react';
import { TOOL_CATALOG } from '../utils/routes';
import { PartialUiMap, UiLang, pickLocalized } from '../utils/siteI18n';
import {
  FEEDBACK_EMAIL_TO,
  UserReview,
  buildFeedbackMailtoUrl,
  saveUserReview,
} from '../utils/userReviews';

interface FeedbackReviewModalProps {
  isOpen: boolean;
  uiLang: UiLang;
  initialToolId?: string;
  onClose: () => void;
  onReviewSubmitted: (updatedReviews: UserReview[]) => void;
}

interface ModalCopy {
  title: string;
  subtitle: string;
  ratingLabel: string;
  ratingRequiredHint: string;
  toolLabel: string;
  generalWebsiteOption: string;
  nameLabel: string;
  namePlaceholder: string;
  cityLabel: string;
  cityPlaceholder: string;
  commentLabel: string;
  commentPlaceholder: string;
  commentError: string;
  submitBtn: string;
  cancelBtn: string;
  successTitle: string;
  successSubtitle: string;
  sendEmailBtn: string;
  emailHint: string;
  doneBtn: string;
  writeAnotherBtn: string;
}

const MODAL_COPY: PartialUiMap<ModalCopy> = {
  en: {
    title: 'Rate & Give Feedback',
    subtitle: 'Share your experience with SadhanBox tools. Your review helps other users across India.',
    ratingLabel: 'Your Rating',
    ratingRequiredHint: 'Tap a star (1 to 5)',
    toolLabel: 'Which tool did you use?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'Your Name (Optional)',
    namePlaceholder: 'e.g. Amit Verma',
    cityLabel: 'City (Optional)',
    cityPlaceholder: 'e.g. Pune',
    commentLabel: 'Your Review / Feedback',
    commentPlaceholder: 'Tell us what worked well or what we can improve...',
    commentError: 'Please write a short feedback or review message before submitting.',
    submitBtn: 'Submit Review',
    cancelBtn: 'Cancel',
    successTitle: 'Thank You! Your Review is Live',
    successSubtitle: 'Your review is now displayed at the top of the SadhanBox homepage reviews list.',
    sendEmailBtn: 'Send via Email',
    emailHint: `Opens your email app addressed to ${FEEDBACK_EMAIL_TO} with your rating, tool, and message pre-filled.`,
    doneBtn: 'Done',
    writeAnotherBtn: 'Write Another Review',
  },
  mr: {
    title: 'रेटिंग आणि अभिप्राय द्या',
    subtitle: 'SadhanBox टूल्सचा तुमचा अनुभव शेअर करा. तुमचा अभिप्राय इतरांसाठी उपयुक्त ठरतो.',
    ratingLabel: 'तुमची रेटिंग',
    ratingRequiredHint: 'स्टार निवडा (१ ते ५)',
    toolLabel: 'कोणते साधन वापरले?',
    generalWebsiteOption: 'संपूर्ण वेबसाइट (General Website)',
    nameLabel: 'तुमचे नाव (ऐच्छिक)',
    namePlaceholder: 'उदा. रोहन कुलकर्णी',
    cityLabel: 'शहर (ऐच्छिक)',
    cityPlaceholder: 'उदा. पुणे',
    commentLabel: 'तुमचा अभिप्राय / सूचना',
    commentPlaceholder: 'तुम्हाला कोणते फीचर आवडले किंवा काय सुधारता येईल ते लिहा...',
    commentError: 'कृपया सबमिट करण्यापूर्वी तुमचा अभिप्राय किंवा सूचना लिहा.',
    submitBtn: 'अभिप्राय सबमिट करा',
    cancelBtn: 'रद्द करा',
    successTitle: 'धन्यवाद! तुमचा अभिप्राय प्रकाशित झाला आहे',
    successSubtitle: 'तुमचा अभिप्राय आता होमपेजवरील रिव्ह्यू लिस्टमध्ये सर्वात वर दिसत आहे.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} वर रेटिंग, टूलचे नाव आणि संदेशासह ईमेल पाठवा.`,
    doneBtn: 'पूर्ण झाले',
    writeAnotherBtn: 'आणखी एक अभिप्राय लिहा',
  },
  hi: {
    title: 'रेटिंग और फीडबैक दें',
    subtitle: 'SadhanBox टूल्स के साथ अपना अनुभव साझा करें। आपकी समीक्षा अन्य उपयोगकर्ताओं की मदद करती है।',
    ratingLabel: 'आपकी रेटिंग',
    ratingRequiredHint: 'स्टार चुनें (1 से 5)',
    toolLabel: 'आपने कौन सा टूल इस्तेमाल किया?',
    generalWebsiteOption: 'सामान्य वेबसाइट (General Website)',
    nameLabel: 'आपका नाम (वैकल्पिक)',
    namePlaceholder: 'जैसे: अमित वर्मा',
    cityLabel: 'शहर (वैकल्पिक)',
    cityPlaceholder: 'जैसे: जयपुर',
    commentLabel: 'आपकी समीक्षा / फीडबैक',
    commentPlaceholder: 'बताएं कि आपको क्या अच्छा लगा या हम क्या बेहतर कर सकते हैं...',
    commentError: 'कृपया सबमिट करने से पहले अपना फीडबैक या समीक्षा लिखें।',
    submitBtn: 'समीक्षा सबमिट करें',
    cancelBtn: 'रद्द करें',
    successTitle: 'धन्यवाद! आपकी समीक्षा लाइव हो गई है',
    successSubtitle: 'आपकी समीक्षा अब होमपेज की रिव्यू लिस्ट में सबसे ऊपर दिखाई दे रही है।',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} पर रेटिंग, टूल और संदेश के साथ ईमेल भेजें।`,
    doneBtn: 'हो गया',
    writeAnotherBtn: 'एक और समीक्षा लिखें',
  },
  gu: {
    title: 'રેટિંગ અને પ્રતિસાદ આપો',
    subtitle: 'SadhanBox ટૂલ્સ સાથેનો તમારો અનુભવ શેર કરો.',
    ratingLabel: 'તમારું રેટિંગ',
    ratingRequiredHint: 'સ્ટાર પસંદ કરો (1 થી 5)',
    toolLabel: 'તમે કયું ટૂલ વાપર્યું?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'તમારું નામ (વૈકલ્પિક)',
    namePlaceholder: 'દા.ત. રાજેશ પટેલ',
    cityLabel: 'શહેર (વૈકલ્પિક)',
    cityPlaceholder: 'દા.ત. અમદાવાદ',
    commentLabel: 'તમારો પ્રતિસાદ / રિવ્યૂ',
    commentPlaceholder: 'તમને શું ગમ્યું અથવા અમે શું સુધારી શકીએ તે લખો...',
    commentError: 'કૃપા કરીને સબમિટ કરતા પહેલા તમારો પ્રતિસાદ લખો.',
    submitBtn: 'રિવ્યૂ સબમિટ કરો',
    cancelBtn: 'રદ કરો',
    successTitle: 'આભાર! તમારો રિવ્યૂ લાઈવ છે',
    successSubtitle: 'તમારો રિવ્યૂ હવે હોમપેજ રિવ્યૂ લિસ્ટમાં સૌથી ઉપર દેખાય છે.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} પર રેટિંગ અને સંદેશ સાથે ઈમેલ મોકલો.`,
    doneBtn: 'પૂર્ણ',
    writeAnotherBtn: 'બીજો રિવ્યૂ લખો',
  },
  bn: {
    title: 'রেটিং ও মতামত দিন',
    subtitle: 'SadhanBox টুলস ব্যবহারের অভিজ্ঞতা শেয়ার করুন।',
    ratingLabel: 'আপনার রেটিং',
    ratingRequiredHint: 'স্টার নির্বাচন করুন (১ থেকে ৫)',
    toolLabel: 'কোন টুলটি ব্যবহার করেছেন?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'আপনার নাম (ঐচ্ছিক)',
    namePlaceholder: 'যেমন: অনিরুদ্ধ সেন',
    cityLabel: 'শহর (ঐচ্ছিক)',
    cityPlaceholder: 'যেমন: কলকাতা',
    commentLabel: 'আপনার মতামত / রিভিউ',
    commentPlaceholder: 'কী ভালো লেগেছে বা কী উন্নতি করা যায় লিখুন...',
    commentError: 'সাবমিট করার আগে অনুগ্রহ করে আপনার মতামত লিখুন।',
    submitBtn: 'রিভিউ সাবমিট করুন',
    cancelBtn: 'বাতিল করুন',
    successTitle: 'ধন্যবাদ! আপনার রিভিউ লাইভ হয়েছে',
    successSubtitle: 'আপনার রিভিউ এখন হোমপেজের রিভিউ তালিকার শুরুতে দেখা যাচ্ছে।',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO}-এ আপনার রেটিং ও বার্তাসহ ইমেইল পাঠান।`,
    doneBtn: 'সম্পন্ন',
    writeAnotherBtn: 'আরেকটি রিভিউ লিখুন',
  },
  ta: {
    title: 'மதிப்பீடு & கருத்து தெரிவிக்கவும்',
    subtitle: 'SadhanBox கருவிகள் பற்றிய உங்கள் அனுபவத்தைப் பகிரவும்.',
    ratingLabel: 'உங்கள் மதிப்பீடு',
    ratingRequiredHint: 'நட்சத்திரத்தைத் தேர்ந்தெடுக்கவும் (1 முதல் 5)',
    toolLabel: 'எந்த கருவியைப் பயன்படுத்தினீர்கள்?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'உங்கள் பெயர் (விருப்பம்)',
    namePlaceholder: 'எ.கா. கார்த்திக்',
    cityLabel: 'நகரம் (விருப்பம்)',
    cityPlaceholder: 'எ.கா. சென்னை',
    commentLabel: 'உங்கள் கருத்து',
    commentPlaceholder: 'எது நன்றாக இருந்தது அல்லது எதை மேம்படுத்தலாம் என எழுதுங்கள்...',
    commentError: 'சமர்ப்பிப்பதற்கு முன் உங்கள் கருத்தை எழுதவும்.',
    submitBtn: 'கருத்தைச் சமர்ப்பி',
    cancelBtn: 'ரத்து செய்',
    successTitle: 'நன்றி! உங்கள் கருத்து சேர்க்கப்பட்டது',
    successSubtitle: 'உங்கள் கருத்து முகப்புப் பக்கத்தின் பட்டியலில் முதலில் காட்டப்படும்.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} முகவரிக்கு உங்கள் மதிப்பீட்டுடன் மின்னஞ்சல் அனுப்பவும்.`,
    doneBtn: 'முடிந்தது',
    writeAnotherBtn: 'மற்றொரு கருத்து எழுது',
  },
  te: {
    title: 'రేటింగ్ & అభిప్రాయం ఇవ్వండి',
    subtitle: 'SadhanBox టూల్స్‌తో మీ అనుభవాన్ని పంచుకోండి.',
    ratingLabel: 'మీ రేటింగ్',
    ratingRequiredHint: 'స్టార్ ఎంచుకోండి (1 నుండి 5)',
    toolLabel: 'మీరు ఏ టూల్ ఉపయోగించారు?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'మీ పేరు (ఐచ్ఛికం)',
    namePlaceholder: 'ఉదా. రవికుమార్',
    cityLabel: 'నగరం (ఐచ్ఛికం)',
    cityPlaceholder: 'ఉదా. హైదరాబాద్',
    commentLabel: 'మీ రివ్యూ / అభిప్రాయం',
    commentPlaceholder: 'మీకు ఏమి నచ్చిందో లేదా మేము ఏమి మెరుగుపరచవచ్చో రాయండి...',
    commentError: 'దయచేసి సమర్పించే ముందు మీ అభిప్రాయాన్ని రాయండి.',
    submitBtn: 'రివ్యూ సమర్పించండి',
    cancelBtn: 'రద్దు చేయండి',
    successTitle: 'ధన్యవాదాలు! మీ రివ్యూ లైవ్‌లో ఉంది',
    successSubtitle: 'మీ రివ్యూ ఇప్పుడు హోమ్‌పేజీ రివ్యూల జాబితాలో పైన కనిపిస్తుంది.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} కు మీ రేటింగ్ మరియు సందేశంతో ఇమెయిల్ పంపండి.`,
    doneBtn: 'పూర్తయింది',
    writeAnotherBtn: 'మరో రివ్యూ రాయండి',
  },
  kn: {
    title: 'ರೇಟಿಂಗ್ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ',
    subtitle: 'SadhanBox ಟೂಲ್‌ಗಳ ಕುರಿತ ನಿಮ್ಮ ಅನುಭವವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.',
    ratingLabel: 'ನಿಮ್ಮ ರೇಟಿಂಗ್',
    ratingRequiredHint: 'ಸ್ಟಾರ್ ಆಯ್ಕೆಮಾಡಿ (1 ರಿಂದ 5)',
    toolLabel: 'ನೀವು ಯಾವ ಟೂಲ್ ಬಳಸಿದ್ದೀರಿ?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'ನಿಮ್ಮ ಹೆಸರು (ಐಚ್ಛಿಕ)',
    namePlaceholder: 'ಉದಾ. ಸುನೀಲ್',
    cityLabel: 'ನಗರ (ಐಚ್ಛಿಕ)',
    cityPlaceholder: 'ಉದಾ. ಬೆಂಗಳೂರು',
    commentLabel: 'ನಿಮ್ಮ ವಿಮರ್ಶೆ / ಪ್ರತಿಕ್ರಿಯೆ',
    commentPlaceholder: 'ನಿಮಗೆ ಏನು ಇಷ್ಟವಾಯಿತು ಅಥವಾ ನಾವು ಏನು ಸುಧಾರಿಸಬಹುದು ಎಂದು ಬರೆಯಿರಿ...',
    commentError: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಬರೆಯಿರಿ.',
    submitBtn: 'ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ',
    cancelBtn: 'ರದ್ದುಮಾಡಿ',
    successTitle: 'ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ವಿಮರ್ಶೆ ಲೈವ್ ಆಗಿದೆ',
    successSubtitle: 'ನಿಮ್ಮ ವಿಮರ್ಶೆಯು ಈಗ ಮುಖಪುಟದ ಪಟ್ಟಿಯಲ್ಲಿ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} ಗೆ ನಿಮ್ಮ ರೇಟಿಂಗ್ ಮತ್ತು ಸಂದೇಶದೊಂದಿಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ.`,
    doneBtn: 'ಮುಗಿಯಿತು',
    writeAnotherBtn: 'ಇನ್ನೊಂದು ವಿಮರ್ಶೆ ಬರೆಯಿರಿ',
  },
  ml: {
    title: 'റേറ്റിംഗും അഭിപ്രായവും നൽകുക',
    subtitle: 'SadhanBox ടൂളുകളെക്കുറിച്ചുള്ള നിങ്ങളുടെ അനുഭവം പങ്കിടുക.',
    ratingLabel: 'നിങ്ങളുടെ റേറ്റിംഗ്',
    ratingRequiredHint: 'സ്റ്റാർ തിരഞ്ഞെടുക്കുക (1 മുതൽ 5 വരെ)',
    toolLabel: 'ഏത് ടൂൾ ആണ് ഉപയോഗിച്ചത്?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'നിങ്ങളുടെ പേര് (ഓപ്ഷണൽ)',
    namePlaceholder: 'ഉദാ. അരുൺ',
    cityLabel: 'നഗരം (ഓപ്ഷണൽ)',
    cityPlaceholder: 'ഉദാ. കൊച്ചി',
    commentLabel: 'നിങ്ങളുടെ അഭിപ്രായം',
    commentPlaceholder: 'നിങ്ങൾക്ക് ഇഷ്ടപ്പെട്ട കാര്യങ്ങളോ മെച്ചപ്പെടുത്തേണ്ടവയോ എഴുതുക...',
    commentError: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് ദയവായി നിങ്ങളുടെ അഭിപ്രായം എഴുതുക.',
    submitBtn: 'അഭിപ്രായം സമർപ്പിക്കുക',
    cancelBtn: 'റദ്ദാക്കുക',
    successTitle: 'നന്ദി! നിങ്ങളുടെ അഭിപ്രായം ലൈവ് ആണ്',
    successSubtitle: 'നിങ്ങളുടെ അഭിപ്രായം ഇപ്പോൾ ഹോംപേജിലെ ലിസ്റ്റിൽ ഏറ്റവും മുകളിൽ കാണാം.',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO}-ലേക്ക് നിങ്ങളുടെ റേറ്റിംഗും സന്ദേശവുമായി ഇമെയിൽ അയയ്ക്കുക.`,
    doneBtn: 'പൂർത്തിയായി',
    writeAnotherBtn: 'മറ്റൊരു അഭിപ്രായം എഴുതുക',
  },
  pa: {
    title: 'ਰੇਟਿੰਗ ਅਤੇ ਫੀਡਬੈਕ ਦਿਓ',
    subtitle: 'SadhanBox ਟੂਲਜ਼ ਨਾਲ ਆਪਣਾ ਤਜਰਬਾ ਸਾਂਝਾ ਕਰੋ।',
    ratingLabel: 'ਤੁਹਾਡੀ ਰੇਟਿੰਗ',
    ratingRequiredHint: 'ਸਟਾਰ ਚੁਣੋ (1 ਤੋਂ 5)',
    toolLabel: 'ਤੁਸੀਂ ਕਿਹੜਾ ਟੂਲ ਵਰਤਿਆ?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'ਤੁਹਾਡਾ ਨਾਮ (ਵਿਕਲਪਿਕ)',
    namePlaceholder: 'ਜਿਵੇਂ: ਹਰਪ੍ਰੀਤ ਸਿੰਘ',
    cityLabel: 'ਸ਼ਹਿਰ (ਵਿਕਲਪਿਕ)',
    cityPlaceholder: 'ਜਿਵੇਂ: ਚੰਡੀਗੜ੍ਹ',
    commentLabel: 'ਤੁਹਾਡਾ ਰਿਵਿਊ / ਫੀਡਬੈਕ',
    commentPlaceholder: 'ਲਿਖੋ ਕਿ ਤੁਹਾਨੂੰ ਕੀ ਵਧੀਆ ਲੱਗਿਆ ਜਾਂ ਅਸੀਂ ਕੀ ਸੁਧਾਰ ਸਕਦੇ ਹਾਂ...',
    commentError: 'ਕਿਰਪਾ ਕਰਕੇ ਸਬਮਿਟ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣਾ ਫੀਡਬੈਕ ਲਿਖੋ।',
    submitBtn: 'ਰਿਵਿਊ ਸਬਮਿਟ ਕਰੋ',
    cancelBtn: 'ਰੱਦ ਕਰੋ',
    successTitle: 'ਧੰਨਵਾਦ! ਤੁਹਾਡਾ ਰਿਵਿਊ ਲਾਈਵ ਹੈ',
    successSubtitle: 'ਤੁਹਾਡਾ ਰਿਵਿਊ ਹੁਣ ਹੋਮਪੇਜ ਦੀ ਸੂਚੀ ਵਿੱਚ ਸਭ ਤੋਂ ਉੱਪਰ ਦਿਖਾਈ ਦੇ ਰਿਹਾ ਹੈ।',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} ਤੇ ਆਪਣੀ ਰੇਟਿੰਗ ਅਤੇ ਸੁਨੇਹੇ ਨਾਲ ਈਮੇਲ ਭੇਜੋ।`,
    doneBtn: 'ਹੋ ਗਿਆ',
    writeAnotherBtn: 'ਇੱਕ ਹੋਰ ਰਿਵਿਊ ਲਿਖੋ',
  },
  or: {
    title: 'ରେଟିଂ ଏବଂ ମତାମତ ଦିଅନ୍ତୁ',
    subtitle: 'SadhanBox ଟୁଲ୍ସ ସହିତ ଆପଣଙ୍କ ଅଭିଜ୍ଞତା ସେୟାର କରନ୍ତୁ।',
    ratingLabel: 'ଆପଣଙ୍କ ରେଟିଂ',
    ratingRequiredHint: 'ଷ୍ଟାର ବାଛନ୍ତୁ (1 ରୁ 5)',
    toolLabel: 'ଆପଣ କେଉଁ ଟୁଲ୍ ବ୍ୟବହାର କରିଛନ୍ତି?',
    generalWebsiteOption: 'General Website',
    nameLabel: 'ଆପଣଙ୍କ ନାମ (ବୈକଳ୍ପିକ)',
    namePlaceholder: 'ଯଥା: ସୁବ୍ରତ ଦାସ',
    cityLabel: 'ସହର (ବୈକଳ୍ପିକ)',
    cityPlaceholder: 'ଯଥା: ଭୁବନେଶ୍ୱର',
    commentLabel: 'ଆପଣଙ୍କ ମତାମତ / ସମୀକ୍ଷା',
    commentPlaceholder: 'କଣ ଭଲ ଲାଗିଲା କିମ୍ବା କଣ ସୁଧାରି ହେବ ଲେଖନ୍ତୁ...',
    commentError: 'ଦୟାକରି ଦାଖଲ କରିବା ପୂର୍ବରୁ ଆପଣଙ୍କ ମତାମତ ଲେଖନ୍ତୁ।',
    submitBtn: 'ମତାମତ ଦାଖଲ କରନ୍ତୁ',
    cancelBtn: 'ବାତିଲ୍ କରନ୍ତୁ',
    successTitle: 'ଧନ୍ୟବାଦ! ଆପଣଙ୍କ ମତାମତ ଲାଇଭ୍ ହୋଇଛି',
    successSubtitle: 'ଆପଣଙ୍କ ମତାମତ ବର୍ତ୍ତମାନ ହୋମପେଜ୍ ତାଲିକାର ଶୀର୍ଷରେ ଦେଖାଯାଉଛି।',
    sendEmailBtn: 'Send via Email',
    emailHint: `${FEEDBACK_EMAIL_TO} କୁ ଆପଣଙ୍କ ରେଟିଂ ଏବଂ ବାର୍ତ୍ତା ସହିତ ଇମେଲ୍ ପଠାନ୍ତୁ।`,
    doneBtn: 'ସମ୍ପୂର୍ଣ୍ଣ',
    writeAnotherBtn: 'ଆଉ ଏକ ମତାମତ ଲେଖନ୍ତୁ',
  },
};

export const FeedbackReviewModal: React.FC<FeedbackReviewModalProps> = ({
  isOpen,
  uiLang,
  initialToolId,
  onClose,
  onReviewSubmitted,
}) => {
  const copy = pickLocalized(MODAL_COPY, uiLang);

  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [selectedToolId, setSelectedToolId] = useState<string>(initialToolId || 'general');
  const [reviewerName, setReviewerName] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submittedReview, setSubmittedReview] = useState<UserReview | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedToolId(initialToolId || 'general');
  }, [isOpen, initialToolId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setRating(5);
    setHoveredRating(0);
    setSelectedToolId('general');
    setReviewerName('');
    setCity('');
    setComment('');
    setErrorMsg('');
    setSubmittedReview(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const resolveSelectedToolName = (toolId: string): string => {
    if (toolId === 'general') return 'General Website';
    const found = TOOL_CATALOG.find((t) => t.id === toolId);
    return found ? found.title[uiLang] : 'General Website';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg(copy.commentError);
      return;
    }
    setErrorMsg('');

    const { savedReview, allUserReviews } = saveUserReview({
      rating,
      toolId: selectedToolId,
      toolName: resolveSelectedToolName(selectedToolId),
      reviewerName,
      city,
      comment,
    });

    setSubmittedReview(savedReview);
    onReviewSubmitted(allUserReviews);
  };

  const activeStars = hoveredRating || rating;
  const mailtoUrl = submittedReview ? buildFeedbackMailtoUrl(submittedReview) : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-review-modal-title"
      onClick={handleClose}
    >
      <div
        lang={uiLang}
        dir="ltr"
        className="w-full max-w-lg bg-white rounded-3xl border border-indigo-200/80 shadow-2xl overflow-hidden my-auto box-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          data-preserve-light="true"
          className="flex items-start justify-between gap-3 px-5 py-4 bg-gradient-to-r from-[#09123B] via-[#1E236D] to-[#5B21B6] text-white"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5 text-[#FACC15]" />
            </div>
            <div className="min-w-0">
              <h2
                id="feedback-review-modal-title"
                className="text-base sm:text-lg font-extrabold text-white break-words"
              >
                {submittedReview ? copy.successTitle : copy.title}
              </h2>
              <p className="text-xs text-indigo-100/90 mt-0.5 break-words">
                {submittedReview ? copy.successSubtitle : copy.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="p-2 text-indigo-100 hover:text-white rounded-full hover:bg-white/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {submittedReview ? (
          <div className="p-5 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1" aria-label={`${submittedReview.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= submittedReview.rating
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Live</span>
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed break-words">
                “{submittedReview.comment}”
              </p>
              <div className="text-xs font-medium text-slate-600 break-words">
                <span className="font-bold text-slate-900">{submittedReview.reviewerName}</span>
                {' · '}
                <span>{submittedReview.toolName}</span>
                {submittedReview.city ? ` · ${submittedReview.city}` : ''}
              </div>
            </div>

            <div className="space-y-2">
              <a
                href={mailtoUrl}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E40AF] hover:bg-[#2563EB] text-white text-sm font-bold transition-colors shadow-xs"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{copy.sendEmailBtn}</span>
              </a>
              <p className="text-[11px] text-slate-500 text-center leading-relaxed break-words">
                {copy.emailHint}
              </p>
            </div>

            <div className="pt-1 flex items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer py-2"
              >
                {copy.writeAnotherBtn}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs"
              >
                {copy.doneBtn}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* 1-to-5 Star Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700">{copy.ratingLabel}</label>
                <span className="text-xs font-bold text-amber-700 tabular-nums">
                  {activeStars} / 5 · {copy.ratingRequiredHint}
                </span>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const isFilled = starValue <= activeStars;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      onMouseEnter={() => setHoveredRating(starValue)}
                      aria-label={`${starValue} ${starValue === 1 ? 'Star' : 'Stars'}`}
                      aria-pressed={rating === starValue}
                      className="min-w-[44px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-amber-50 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-transform ${
                          isFilled
                            ? 'fill-amber-400 text-amber-500 scale-105'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tool Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-tool-select"
                className="block text-xs font-bold text-slate-700"
              >
                {copy.toolLabel}
              </label>
              <select
                id="feedback-tool-select"
                value={selectedToolId}
                onChange={(e) => setSelectedToolId(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              >
                <option value="general">{copy.generalWebsiteOption}</option>
                {TOOL_CATALOG.map((tool) => (
                  <option key={tool.id} value={tool.id}>
                    {tool.title[uiLang]}
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Name & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-name-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  {copy.nameLabel}
                </label>
                <input
                  id="feedback-name-input"
                  type="text"
                  maxLength={60}
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-city-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  {copy.cityLabel}
                </label>
                <input
                  id="feedback-city-input"
                  type="text"
                  maxLength={50}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={copy.cityPlaceholder}
                  className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
              </div>
            </div>

            {/* Feedback Textarea */}
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-comment-input"
                className="block text-xs font-bold text-slate-700"
              >
                {copy.commentLabel}
              </label>
              <textarea
                id="feedback-comment-input"
                rows={3}
                maxLength={500}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={copy.commentPlaceholder}
                className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] resize-y"
              />
              {errorMsg && (
                <p className="text-xs font-semibold text-rose-600" role="alert">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="pt-1 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[42px] px-4 py-2 rounded-full border border-indigo-200/80 bg-white hover:bg-indigo-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {copy.cancelBtn}
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs"
              >
                {copy.submitBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
