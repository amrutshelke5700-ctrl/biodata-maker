import { AppLanguage, ClassicTemplateId, TemplateId } from '../types/biodata';
import {
  getEditorialTemplateTranslation,
  isEditorialTemplateId,
} from './editorialTemplates';
import {
  ModernColorKey,
  ModernStyleKey,
  getModernTemplateSpec,
} from './modernTemplates';

export interface TemplateCopy {
  name: string;
  description: string;
}

export const TEMPLATE_TRANSLATIONS: Record<ClassicTemplateId, Record<AppLanguage, TemplateCopy>> = {
  'royal-gold': {
    mr: { name: 'शाही पेशवाई सोनेरी बॉर्डर', description: 'पारंपरिक सोनेरी महिरप व शाही किनार' },
    hi: { name: 'शाही सुनहरी बॉर्डर', description: 'पारंपरिक सुनहरी मेहराब और शाही किनारा' },
    gu: { name: 'શાહી સુવર્ણ બોર્ડર', description: 'પરંપરાગત સુવર્ણ કમાન અને શાહી કિનારી' },
    bn: { name: 'শাহী সোনালী বর্ডার', description: 'ঐতিহ্যবাহী সোনালী খিলান ও রাজকীয় পাড়' },
    ta: { name: 'அரச தங்க பார்டர்', description: 'பாரம்பரிய தங்க வளைவு மற்றும் அரச ஓரம்' },
    te: { name: 'రాయల్ బంగారు బార్డర్', description: 'సంప్రదాయ బంగారు తోరణం మరియు రాజసం' },
    kn: { name: 'ರಾಜಮನೆತನದ ಚಿನ್ನದ ಅಂಚು', description: 'ಸಾಂಪ್ರದಾಯಿಕ ಚಿನ್ನದ ಕಮಾನು ಮತ್ತು ರಾಜಶಾಹಿ ಅಂಚು' },
    ml: { name: 'രാജകീയ സ്വർണ്ണ ബോർഡർ', description: 'പരമ്പരാഗത സ്വർണ്ണ കമാനവും രാജകീയ അലങ്കാരവും' },
    pa: { name: 'ਸ਼ਾਹੀ ਸੁਨਹਿਰੀ ਬਾਰਡਰ', description: 'ਰਵਾਇਤੀ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ ਅਤੇ ਸ਼ਾਹੀ ਕਿਨਾਰਾ' },
    or: { name: 'ରାଜକୀୟ ସୁନେଲି ବର୍ଡର', description: 'ପାରମ୍ପରିକ ସୁନେଲି ତୋରଣ ଏବଂ ରାଜକୀୟ ଧାର' },
    ur: { name: 'شاہی سنہری بارڈر', description: 'روایتی سنہری محراب اور شاہی حاشیہ' },
    en: { name: 'Royal Gold', description: 'Traditional ornate gold border & emblem' },
  },
  paithani: {
    mr: { name: 'पारंपरिक पैठणी नक्षी बॉर्डर', description: 'राणी-मोरपंखी पैठणी काठ व जरीच्या नक्षीसह' },
    hi: { name: 'पारंपरिक पैठणी ज़री बॉर्डर', description: 'रानी-मोरपंखी पैठणी किनारा और ज़री नक्काशी' },
    gu: { name: 'પરંપરાગત પૈઠણી જરી બોર્ડર', description: 'રાણી-મોરપીંછ પૈઠણી કિનારી અને જરી નકશી' },
    bn: { name: 'ঐতিহ্যবাহী পৈঠানি জরির পাড়', description: 'রানি-ময়ূরকণ্ঠী পৈঠানি পাড় ও জরির কাজ' },
    ta: { name: 'பாரம்பரிய பைத்தானி ஜரிகை', description: 'மயில்கழுத்து நிற பட்டு ஜரிகை வேலைப்பாடு' },
    te: { name: 'సంప్రదాయ పైఠాణీ జరీ అంచు', description: 'రాణి-నెమలి కంఠం రంగుల పైఠాణీ జరీ డిజైన్' },
    kn: { name: 'ಸಾಂಪ್ರದಾಯಿಕ ಪೈಠಾಣಿ ಜರಿ ಅಂಚು', description: 'ರಾಣಿ-ನವಿಲು ಬಣ್ಣದ ಪೈಠಾಣಿ ಜರಿ ಕಸೂತಿ' },
    ml: { name: 'പരമ്പരാഗത പൈതാനി കസവ്', description: 'മയിൽപ്പീലി വർണ്ണ പൈതാനി കസവ് അലങ്കാരം' },
    pa: { name: 'ਰਵਾਇਤੀ ਪੈਠਣੀ ਜ਼ਰੀ ਬਾਰਡਰ', description: 'ਰਾਣੀ-ਮੋਰਪੰਖੀ ਪੈਠਣੀ ਕਿਨਾਰਾ ਅਤੇ ਜ਼ਰੀ ਨਕਾਸ਼ੀ' },
    or: { name: 'ପାରମ୍ପରିକ ପୈଠାଣୀ ଜରି ଧାର', description: 'ରାଣୀ-ମୟୂରକଣ୍ଠୀ ପୈଠାଣୀ ଧାର ଏବଂ ଜରି କାରୁକାର୍ଯ୍ୟ' },
    ur: { name: 'روایتی پیٹھنی زری بارڈر', description: 'رانی مورپنکھی پیٹھنی کنارا اور زری نقش و نگار' },
    en: { name: 'Traditional Paithani', description: 'Classic Paithani silk border with zari motifs' },
  },
  'emerald-ivory': {
    mr: { name: 'पाचू हिरवी शाही किनार', description: 'गडद पाचू हिरवी व सोनेरी कोपऱ्यांची मांडणी' },
    hi: { name: 'पन्ना हरा शाही किनारा', description: 'गहरा पन्ना हरा और सुनहरे कोनों की सजावट' },
    gu: { name: 'પન્ના લીલી શાહી કિનારી', description: 'ઘેરો લીલો અને સોનેરી ખૂણાની સજાવટ' },
    bn: { name: 'পান্না সবুজ রাজকীয় পাড়', description: 'গাঢ় পান্না সবুজ ও সোনালী কোণের কারুকাজ' },
    ta: { name: 'மரகத பச்சை அரச ஓரம்', description: 'ஆழமான மரகத பச்சை மற்றும் தங்க மூலை அலங்காரம்' },
    te: { name: 'మరకత ఆకుపచ్చ రాజ అంచు', description: 'లోతైన ఆకుపచ్చ మరియు బంగారు మూలల డిజైన్' },
    kn: { name: 'ಪಚ್ಚೆ ಹಸಿರು ರಾಜಮನೆತನದ ಅಂಚು', description: 'ಗಾಢ ಪಚ್ಚೆ ಹಸಿರು ಮತ್ತು ಚಿನ್ನದ ಮೂಲೆ ವಿನ್ಯಾಸ' },
    ml: { name: 'മരതക പച്ച രാജകീയ അലങ്കാരം', description: 'കടും പച്ചയും സ്വർണ്ണ മൂലകളും ചേർന്ന രൂപകല്പന' },
    pa: { name: 'ਪੰਨਾ ਹਰਾ ਸ਼ਾਹੀ ਕਿਨਾਰਾ', description: 'ਗੂੜ੍ਹਾ ਪੰਨਾ ਹਰਾ ਅਤੇ ਸੁਨਹਿਰੀ ਕੋਨਿਆਂ ਦੀ ਸਜਾਵਟ' },
    or: { name: 'ପାନ୍ନା ସବୁଜ ରାଜକୀୟ ଧାର', description: 'ଗାଢ଼ ପାନ୍ନା ସବୁଜ ଏବଂ ସୁନେଲି କୋଣ ସଜ୍ଜା' },
    ur: { name: 'زمرد سبز شاہی حاشیہ', description: 'گہرا زمرد سبز اور سنہری کونوں کی آرائش' },
    en: { name: 'Emerald & Gold', description: 'Deep emerald green frame with antique gold corners' },
  },
  'kumkum-maroon': {
    mr: { name: 'मंगलाष्टक कुंकू बॉर्डर', description: 'मंगल कुंकू लाल व भगव्या सोनेरी सजावटीसह' },
    hi: { name: 'मंगल कुमकुम मैरून बॉर्डर', description: 'शुभ कुमकुम लाल और सुनहरी पारंपरिक सजावट' },
    gu: { name: 'માંગલિક કંકુ મરૂન બોર્ડર', description: 'શુભ કંકુ લાલ અને સુવર્ણ પરંપરાગત શણગાર' },
    bn: { name: 'মাঙ্গলিক সিঁদুর লাল বর্ডার', description: 'শুভ সিঁদুর লাল ও সোনালী ঐতিহ্যবাহী নকশা' },
    ta: { name: 'மங்கள குங்கும மெரூன் பார்டர்', description: 'மங்களகரமான குங்கும நிறம் மற்றும் தங்க அலங்காரம்' },
    te: { name: 'శుభ కుంకుమ మెరూన్ బార్డర్', description: 'మంగళకరమైన కుంకుమ రంగు మరియు బంగారు అలంకరణ' },
    kn: { name: 'ಮಂಗಳ ಕುಂಕುಮ ಮೆರೂನ್ ಅಂಚು', description: 'ಶುಭ ಕುಂಕುಮ ಕೆಂಪು ಮತ್ತು ಚಿನ್ನದ ಸಾಂಪ್ರದಾಯಿಕ ಅಂಚು' },
    ml: { name: 'മംഗള കുങ്കുമം മെറൂൺ ബോർഡർ', description: 'ശുഭകരമായ കുങ്കുമ നിറവും സ്വർണ്ണ അലങ്കാരവും' },
    pa: { name: 'ਸ਼ੁਭ ਕੁਮਕੁਮ ਮੈਰੂਨ ਬਾਰਡਰ', description: 'ਸ਼ੁਭ ਲਾਲ ਅਤੇ ਸੁਨਹਿਰੀ ਰਵਾਇਤੀ ਸਜਾਵਟ' },
    or: { name: 'ମାଙ୍ଗଳିକ ସିନ୍ଦୂର ମେରୁନ୍ ବର୍ଡର', description: 'ଶୁଭ କୁଙ୍କୁମ ଲାଲ ଏବଂ ସୁନେଲି ପାରମ୍ପରିକ ସଜ୍ଜା' },
    ur: { name: 'مبارک سرخ و سنہری بارڈر', description: 'روایتی گہرا سرخ اور سنہری آرائشی حاشیہ' },
    en: { name: 'Royal Kumkum Maroon', description: 'Auspicious maroon frame with golden temple corners' },
  },
  'lotus-rose': {
    mr: { name: 'कमळ गुलाबी नक्षी बॉर्डर', description: 'सौम्य गुलाबी हस्तिदंती व कमळ पाकळी बॉर्डर' },
    hi: { name: 'कमल गुलाबी नक्काशी बॉर्डर', description: 'सौम्य गुलाबी और कमल पंखुड़ी की सुंदर किनारी' },
    gu: { name: 'કમળ ગુલાબી નકશી બોર્ડર', description: 'સોમ્ય ગુલાબી અને કમળ પાંખડીની સુંદર કિનારી' },
    bn: { name: 'পদ্ম গোলাপি নকশা বর্ডার', description: 'কোমল গোলাপি ও পদ্ম পাপড়ির নান্দনিক পাড়' },
    ta: { name: 'தாமரை இளஞ்சிவப்பு பார்டர்', description: 'மென்மையான இளஞ்சிவப்பு மற்றும் தாமரை இதழ் வேலைப்பாடு' },
    te: { name: 'కమలం గులాబీ నగిషీ బార్డర్', description: 'సున్నితమైన గులాబీ మరియు కమల దళాల డిజైన్' },
    kn: { name: 'ಕಮಲ ಗುಲಾಬಿ ಕಸೂತಿ ಅಂಚು', description: 'ಸೌಮ್ಯ ಗುಲಾಬಿ ಮತ್ತು ಕಮಲದ ದಳಗಳ ಅಲಂಕಾರ' },
    ml: { name: 'താമര പിങ്ക് പുഷ്പ ബോർഡർ', description: 'മനോഹരമായ പിങ്ക് നിറവും താമര ഇതൾ അലങ്കാരവും' },
    pa: { name: 'ਕਮਲ ਗੁਲਾਬੀ ਨਕਾਸ਼ੀ ਬਾਰਡਰ', description: 'ਕੋਮਲ ਗੁਲਾਬੀ ਅਤੇ ਕਮਲ ਪੰਖੜੀਆਂ ਦਾ ਸੁੰਦਰ ਕਿਨਾਰਾ' },
    or: { name: 'ପଦ୍ମ ଗୋଲାପୀ କାରୁକାର୍ଯ୍ୟ ବର୍ଡର', description: 'ସୌମ୍ୟ ଗୋଲାପୀ ଏବଂ ପଦ୍ମ ପାଖୁଡ଼ା ସଜ୍ଜା' },
    ur: { name: 'کنول گلابی آرائشی بارڈر', description: 'لطیف گلابی رنگ اور پھولدار کونوں کی آرائش' },
    en: { name: 'Blush Lotus Floral', description: 'Elegant rosewood & blush ivory floral corners' },
  },
  'saffron-maratha': {
    mr: { name: 'भगवा मराठा मानचिन्ह', description: 'मराठा परंपरेची भगवी व सुवर्ण महिरप किनार' },
    hi: { name: 'भगवा केसरिया शाही बॉर्डर', description: 'केसरिया शीर्ष पट्टी और पारंपरिक स्वर्ण मेहराब' },
    gu: { name: 'કેસરી શાહી પરંપરાગત બોર્ડર', description: 'કેસરી પટ્ટી અને સુવર્ણ કમાનની સજાવટ' },
    bn: { name: 'গেরুয়া ঐতিহ্যবাহী বর্ডার', description: 'উৎসবের গেরুয়া পাড় ও সোনালী খিলান' },
    ta: { name: 'காவி பாரம்பரிய அரச பார்டர்', description: 'பாரம்பரிய காவி மற்றும் தங்க வளைவு அலங்காரம்' },
    te: { name: 'కాషాయ సంప్రదాయ రాజ అంచు', description: 'పవిత్ర కాషాయ మరియు బంగారు తోరణపు డిజైన్' },
    kn: { name: 'ಕೇಸರಿ ಸಾಂಪ್ರದಾಯಿಕ ರಾಜ ಅಂಚು', description: 'ಕೇಸರಿ ಪಟ್ಟಿ ಮತ್ತು ಚಿನ್ನದ ಕಮಾನಿನ ವಿನ್ಯಾಸ' },
    ml: { name: 'കേസരി പാരമ്പര്യ ബോർഡർ', description: 'പരമ്പരാഗത കേസരി പട്ടയും സ്വർണ്ണ കമാനവും' },
    pa: { name: 'ਕੇਸਰੀ ਰਵਾਇਤੀ ਸ਼ਾਹੀ ਬਾਰਡਰ', description: 'ਕੇਸਰੀ ਪੱਟੀ ਅਤੇ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ ਕਿਨਾਰਾ' },
    or: { name: 'ଗେରୁଆ ପାରମ୍ପରିକ ରାଜକୀୟ ବର୍ଡର', description: 'ପାରମ୍ପରିକ ଗେରୁଆ ଏବଂ ସୁନେଲି ତୋରଣ ସଜ୍ଜା' },
    ur: { name: 'زعفرانی روایتی شاہی بارڈر', description: 'زعفرانی پٹی اور سنہری محراب کی آرائش' },
    en: { name: 'Royal Saffron Maratha', description: 'Heritage saffron top-band & ornate arch corners' },
  },
  'modern-blue': {
    mr: { name: 'आधुनिक कॉर्पोरेट निळी बॉर्डर', description: 'नोकरी बायोडाटा व आधुनिक मांडणीसाठी प्रभावी' },
    hi: { name: 'आधुनिक कॉर्पोरेट नीला बॉर्डर', description: 'नौकरी बायोडाटा और आधुनिक रूप के लिए उपयुक्त' },
    gu: { name: 'આધુનિક કોર્પોરેટ વાદળી બોર્ડર', description: 'નોકરી બાયોડેટા અને વ્યવસાયિક દેખાવ માટે શ્રેષ્ઠ' },
    bn: { name: 'আধুনিক কর্পোরেট নীল বর্ডার', description: 'চাকরির বায়োডাটা ও আধুনিক বিন্যাসের জন্য উপযুক্ত' },
    ta: { name: 'நவீன பெருநிறுவன நீல பார்டர்', description: 'வேலை விவரக்குறிப்பு மற்றும் நவீன அமைப்பிற்கு சிறந்தது' },
    te: { name: 'ఆధునిక కార్పొరేట్ నీలం బార్డర్', description: 'ఉద్యోగ రెజ్యూమ్ మరియు ఆధునిక ఆకృతికి అనువైనది' },
    kn: { name: 'ಆಧುನಿಕ ಕಾರ್ಪೊರೇಟ್ ನೀಲಿ ಅಂಚು', description: 'ಉದ್ಯೋಗ ಪರಿಚಯ ಮತ್ತು ಆಧುನಿಕ ವಿನ್ಯಾಸಕ್ಕೆ ಸೂಕ್ತ' },
    ml: { name: 'ആധുനിക കോർപ്പറേറ്റ് നീല ബോർഡർ', description: 'ജോലി ബയോഡാറ്റയ്ക്കും ആധുനിക രൂപത്തിനും ഉചിതം' },
    pa: { name: 'ਆਧੁਨਿਕ ਕਾਰਪੋਰੇਟ ਨੀਲਾ ਬਾਰਡਰ', description: 'ਨੌਕਰੀ ਰੈਜ਼ਿਊਮੇ ਅਤੇ ਆਧੁਨਿਕ ਦਿੱਖ ਲਈ ਵਧੀਆ' },
    or: { name: 'ଆଧୁନିକ କର୍ପୋରେଟ୍ ନୀଳ ବର୍ଡର', description: 'ଚାକିରି ବାୟୋଡାଟା ଏବଂ ଆଧୁନିକ ଶୈଳୀ ପାଇଁ ଉପଯୁକ୍ତ' },
    ur: { name: 'جدید کارپوریٹ نیلا بارڈر', description: 'ملازمت کے ریزیومے اور جدید انداز کے لیے بہترین' },
    en: { name: 'Modern Blue', description: 'Clean corporate navy header ideal for resumes' },
  },
  'charcoal-exec': {
    mr: { name: 'कार्यकारी स्लेट गडद', description: 'प्रभावी गडद स्लेट पट्टीसह व्यावसायिक रेझ्युमे' },
    hi: { name: 'कार्यकारी गहरा स्लेट', description: 'प्रभावशाली गहरी पट्टी के साथ व्यावसायिक बायोडाटा' },
    gu: { name: 'કાર્યકારી ઘેરો સ્લેટ', description: 'પ્રભાવશાળી ઘેરી પટ્ટી સાથે વ્યવસાયિક બાયોડેટા' },
    bn: { name: 'নির্বাহী গাঢ় স্লেট', description: 'আধুনিক গাঢ় পার্শ্বরেখাসহ পেশাদার জীবনবৃত্তান্ত' },
    ta: { name: 'நிர்வாக அடர் சாம்பல்', description: 'தொழில்முறை வேலை விவரத்திற்கான நேர்த்தியான வடிவமைப்பு' },
    te: { name: 'కార్యనిర్వాహక ముదురు స్లేట్', description: 'వృత్తిపరమైన రెజ్యూమ్ కోసం ఆకర్షణీయమైన డిజైన్' },
    kn: { name: 'ಕಾರ್ಯನಿರ್ವಾಹಕ ಗಾಢ ಬೂದು', description: 'ವೃತ್ತಿಪರ ಉದ್ಯೋಗ ಪರಿಚಯಕ್ಕಾಗಿ ಆಕರ್ಷಕ ವಿನ್ಯಾಸ' },
    ml: { name: 'എക്സിക്യൂട്ടീവ് കടും ചാരനിറം', description: 'പ്രൊഫഷണൽ റെസ്യൂമെകൾക്കായി ആകർഷകമായ ഡിസൈൻ' },
    pa: { name: 'ਕਾਰਜਕਾਰੀ ਗੂੜ੍ਹਾ ਸਲੇਟੀ', description: 'ਪ੍ਰਭਾਵਸ਼ਾਲੀ ਗੂੜ੍ਹੀ ਪੱਟੀ ਵਾਲਾ ਪੇਸ਼ੇਵਰ ਰੈਜ਼ਿਊਮੇ' },
    or: { name: 'କାର୍ଯ୍ୟନିର୍ବାହୀ ଗାଢ଼ ସ୍ଲେଟ୍', description: 'ବୃତ୍ତିଗତ ବାୟୋଡାଟା ପାଇଁ ପ୍ରଭାବଶାଳୀ ଆଧୁନିକ ଶୈଳୀ' },
    ur: { name: 'ایگزیکٹو گہرا سلیٹی', description: 'پیشہ ورانہ ریزیومے کے لیے باوقار ڈیزائن' },
    en: { name: 'Executive Charcoal', description: 'Sleek executive charcoal bar for corporate profiles' },
  },
  'teal-modern': {
    mr: { name: 'आधुनिक मोरपंखी कॉर्पोरेट', description: 'ताजेतवाने मोरपंखी शीर्षक व सुस्पष्ट मांडणी' },
    hi: { name: 'आधुनिक मोरपंखी कॉर्पोरेट', description: 'ताज़गी भरे मोरपंखी शीर्षक और स्पष्ट रूपरेखा' },
    gu: { name: 'આધુનિક મોરપીંછ કોર્પોરેટ', description: 'આકર્ષક મોરપીંછ શીર્ષક અને સ્પષ્ટ ગોઠવણી' },
    bn: { name: 'আধুনিক ময়ূরকণ্ঠী কর্পোরেট', description: 'সতেজ ময়ূরকণ্ঠী শিরোনাম ও পরিচ্ছন্ন বিন্যাস' },
    ta: { name: 'நவீன மயில்நீல வடிவமைப்பு', description: 'புத்துணர்ச்சியான மயில்நீல தலைப்பு மற்றும் தெளிவான அமைப்பு' },
    te: { name: 'ఆధునిక నెమలిపింఛం కార్పొరేట్', description: 'సరికొత్త రంగు శీర్షిక మరియు స్పష్టమైన విభాగాలు' },
    kn: { name: 'ಆಧುನಿಕ ನವಿಲುನೀಲಿ ಕಾರ್ಪೊರೇಟ್', description: 'ಆಕರ್ಷಕ ನವಿಲುನೀಲಿ ಶೀರ್ಷಿಕೆ ಮತ್ತು ಸ್ಪಷ್ಟ ವಿನ್ಯಾಸ' },
    ml: { name: 'ആധുനിക മയിൽനീല കോർപ്പറേറ്റ്', description: 'മനോഹരമായ മയിൽനീല തലക്കെട്ടും വ്യക്തമായ ഘടനയും' },
    pa: { name: 'ਆਧੁਨਿਕ ਮੋਰਪੰਖੀ ਕਾਰਪੋਰੇਟ', description: 'ਤਾਜ਼ਗੀ ਭਰਿਆ ਸਿਰਲੇਖ ਅਤੇ ਸਾਫ਼-ਸੁਥਰੀ ਬਣਤਰ' },
    or: { name: 'ଆଧୁନିକ ମୟୂରକଣ୍ଠୀ କର୍ପୋରେଟ୍', description: 'ଆକର୍ଷଣୀୟ ଶୀର୍ଷକ ଏବଂ ସ୍ପଷ୍ଟ ବିନ୍ୟାସ' },
    ur: { name: 'جدید فیروزی کارپوریٹ', description: 'تازہ فیروزی عنوان اور صاف ستھرا ڈیزائن' },
    en: { name: 'Modern Teal Accent', description: 'Contemporary deep teal banner with clean grid' },
  },
  minimalist: {
    mr: { name: 'साधी स्वच्छ पांढरी बॉर्डर', description: 'सुटसुटीत, वाचण्यास सोपी व क्लासिक दुहेरी किनार' },
    hi: { name: 'सादा स्वच्छ क्लासिक बॉर्डर', description: 'सरल, पढ़ने में आसान और क्लासिक दोहरा किनारा' },
    gu: { name: 'સાદી સ્વચ્છ ક્લાસિક બોર્ડર', description: 'સરળ, વાંચવામાં સરળ અને ક્લાસિક બેવડી કિનારી' },
    bn: { name: 'সাদাসিধে পরিচ্ছন্ন বর্ডার', description: 'সহজবোধ্য, পরিচ্ছন্ন এবং চিরায়ত দ্বৈত পাড়' },
    ta: { name: 'எளிய தெளிவான பார்டர்', description: 'எளிமையான, படிக்க எளிதான இரட்டைக் கோடு பார்டர்' },
    te: { name: 'సాదాసీదా శుభ్రమైన బార్డర్', description: 'సరళమైన, చదవడానికి సులభమైన డబుల్ లైన్ డిజైన్' },
    kn: { name: 'ಸರಳ ಸ್ವಚ್ಛ ಕ್ಲಾಸಿಕ್ ಅಂಚು', description: 'ಸರಳ, ಓದಲು ಸುಲಭವಾದ ಜೋಡಿ ಗೆರೆಯ ವಿನ್ಯಾಸ' },
    ml: { name: 'ലളിതമായ ക്ലാസിക് ബോർഡർ', description: 'ലളിതവും വായിക്കാൻ എളുപ്പമുള്ളതുമായ ഇരട്ടവര ഡിസൈൻ' },
    pa: { name: 'ਸਾਦਾ ਸਾਫ਼ ਕਲਾਸਿਕ ਬਾਰਡਰ', description: 'ਸਰਲ, ਪੜ੍ਹਨ ਵਿੱਚ ਆਸਾਨ ਅਤੇ ਕਲਾਸਿਕ ਦੋਹਰਾ ਕਿਨਾਰਾ' },
    or: { name: 'ସରଳ ସ୍ୱଚ୍ଛ କ୍ଲାସିକ୍ ବର୍ଡର', description: 'ସରଳ, ପଢ଼ିବାକୁ ସହଜ ଏବଂ ଦ୍ୱୈତ ଧାର' },
    ur: { name: 'سادہ صاف کلاسک بارڈر', description: 'سادہ، پڑھنے میں آسان اور کلاسک دوہرا حاشیہ' },
    en: { name: 'Minimalist Classic', description: 'Crisp double-hairline border with timeless typography' },
  },
};

export const MODERN_COLOR_LABELS: Record<ModernColorKey, Record<AppLanguage, string>> = {
  indigo: {
    mr: 'नील', hi: 'नील', gu: 'નીલ', bn: 'নীল', ta: 'கருநீலம்', te: 'నీలం', kn: 'ನೀಲಿ', ml: 'നീല', pa: 'ਨੀਲਾ', or: 'ନୀଳ', ur: 'نیلا', en: 'Indigo',
  },
  midnight: {
    mr: 'रात्री निळा', hi: 'गहरा स्लेट', gu: 'ઘેરો સ્લેટ', bn: 'রাত্রি স্লেট', ta: 'இருள் நீலம்', te: 'రాత్రి నీలం', kn: 'ಕಡು ನೀಲಿ', ml: 'രാത്രി നീല', pa: 'ਗੂੜ੍ਹਾ ਸਲੇਟੀ', or: 'ଗାଢ଼ ସ୍ଲେଟ୍', ur: 'گہرا سلیٹی', en: 'Midnight',
  },
  emerald: {
    mr: 'पाचू हिरवा', hi: 'पन्ना हरा', gu: 'પન્ના લીલો', bn: 'পান্না সবুজ', ta: 'மரகத பச்சை', te: 'మరకత పచ్చ', kn: 'ಪಚ್ಚೆ ಹಸಿರು', ml: 'മരതക പച്ച', pa: 'ਪੰਨਾ ਹਰਾ', or: 'ପାନ୍ନା ସବୁଜ', ur: 'زمرد سبز', en: 'Emerald',
  },
  violet: {
    mr: 'जांभळा', hi: 'बैंगनी', gu: 'જાંબલી', bn: 'বেগুনি', ta: 'ஊதா', te: 'వంగపువ్వు', kn: 'ನೇರಳೆ', ml: 'വയലറ്റ്', pa: 'ਜਾਮਨੀ', or: 'ବାଇଗଣୀ', ur: 'جامنی', en: 'Violet',
  },
  crimson: {
    mr: 'गडद गुलाबी लाल', hi: 'किरमिजी लाल', gu: 'લાલ કિરમજી', bn: 'সিঁদুর লাল', ta: 'செந்நிறம்', te: 'ఎరుపు', kn: 'ಕೆಂಪು', ml: 'ചുവപ്പ്', pa: 'ਸੂਹਾ ਲਾਲ', or: 'ଗାଢ଼ ଲାଲ', ur: 'سرخ', en: 'Crimson',
  },
  cobalt: {
    mr: 'आकाशी निळा', hi: 'आसमानी नीला', gu: 'આસમાની વાદળી', bn: 'আকাশি নীল', ta: 'வான் நீலம்', te: 'ఆకాశ నీలం', kn: 'ಆಕಾಶ ನೀಲಿ', ml: 'ആകാശ നീല', pa: 'ਅਸਮਾਨੀ ਨੀਲਾ', or: 'ଆକାଶୀ ନୀଳ', ur: 'آسمانی نیلا', en: 'Cobalt',
  },
  terracotta: {
    mr: 'तांबडा केशरी', hi: 'टेराकोटा केसरिया', gu: 'કેસરી માટી', bn: 'গেরুয়া', ta: 'செம்மண் காவி', te: 'కాషాయం', kn: 'ಕೇಸರಿ', ml: 'കേസരി', pa: 'ਕੇਸਰੀ', or: 'ଗେରୁଆ', ur: 'زعفرانی', en: 'Terracotta',
  },
  forest: {
    mr: 'रान हिरवा', hi: 'वन हरा', gu: 'વન લીલો', bn: 'বন সবুজ', ta: 'காட்டுப் பச்சை', te: 'ఆకుపచ్చ', kn: 'ಕಾಡು ಹಸಿರು', ml: 'വന പച്ച', pa: 'ਹਰਾ', or: 'ସବୁଜ', ur: 'جنگل سبز', en: 'Forest',
  },
  burgundy: {
    mr: 'गडद वाइन लाल', hi: 'बरगंडी लाल', gu: 'ઘેરો મરૂન', bn: 'গাঢ় লাল', ta: 'மெரூன்', te: 'మెరూన్', kn: 'ಮೆರೂನ್', ml: 'മെറൂൺ', pa: 'ਮੈਰੂਨ', or: 'ମେରୁନ୍', ur: 'گہرا سرخ', en: 'Burgundy',
  },
  sapphire: {
    mr: 'नीलम निळा', hi: 'नीलम नीला', gu: 'નીલમ વાદળી', bn: 'নীলম নীল', ta: 'நீலக்கல்', te: 'నీలమణి', kn: 'ನೀಲಮಣಿ', ml: 'നീലക്കല്ല്', pa: 'ਨੀਲਮ ਨੀਲਾ', or: 'ନୀଳମଣି', ur: 'نیلم نیلا', en: 'Sapphire',
  },
  plum: {
    mr: 'जाम्भुळसर गुलाबी', hi: 'आलूबुखारा बैंगनी', gu: 'જાંબુડી', bn: 'জাম রঙা', ta: 'நாவல் ஊதா', te: 'నేరేడు ఊదా', kn: 'ನೇರಳೆ ಗುಲಾಬಿ', ml: 'ഞാവൽ നിറം', pa: 'ਜਾਮਨੀ ਗੁਲਾਬੀ', or: 'ଜାମୁକୋଳି ରଙ୍ଗ', ur: 'آلوبخارا جامنی', en: 'Plum',
  },
  bronze: {
    mr: 'कांस्य सोनेरी', hi: 'कांस्य सुनहरा', gu: 'કાંસ્ય સોનેરી', bn: 'তাম্র সোনালী', ta: 'வெண்கல தங்கம்', te: 'కంచు బంగారం', kn: 'ಕಂಚಿನ ಚಿನ್ನ', ml: 'വെങ്കല സ്വർണ്ണം', pa: 'ਕਾਂਸੀ ਸੁਨਹਿਰੀ', or: 'କାଂସ୍ୟ ସୁନେଲି', ur: 'کانسی سنہری', en: 'Bronze',
  },
  nordic: {
    mr: 'सागर निळा', hi: 'सागर नीला', gu: 'સાગર વાદળી', bn: 'সাগর নীল', ta: 'கடல் நீலம்', te: 'సముద్ర నీలం', kn: 'ಸಾಗರ ನೀಲಿ', ml: 'കടൽ നീല', pa: 'ਸਾਗਰ ਨੀਲਾ', or: 'ସାଗର ନୀଳ', ur: 'سمندری نیلا', en: 'Nordic Sky',
  },
  rosequartz: {
    mr: 'गुलाब पाकळी', hi: 'गुलाब पँखुड़ी', gu: 'ગુલાબી પાંખડી', bn: 'গোলাপি', ta: 'ரோஜா இளஞ்சிவப்பு', te: 'గులాబీ', kn: 'ಗುಲಾಬಿ', ml: 'റോസ് പിങ്ക്', pa: 'ਗੁਲਾਬੀ', or: 'ଗୋଲାପୀ', ur: 'گلابی', en: 'Rose Quartz',
  },
  olive: {
    mr: 'ऑलिव्ह हिरवा', hi: 'जैतूनी हरा', gu: 'ઓલિવ લીલો', bn: 'জলপাই সবুজ', ta: 'ஆலிவ் பச்சை', te: 'ఆలివ్ పచ్చ', kn: 'ಆಲಿವ್ ಹಸಿರು', ml: 'ഒലിവ് പച്ച', pa: 'ਜ਼ੈਤੂਨੀ ਹਰਾ', or: 'ଅଲିଭ୍ ସବୁଜ', ur: 'زیتونی سبز', en: 'Olive',
  },
  graphite: {
    mr: 'राखाडी स्लेट', hi: 'ग्रेफाइट स्लेट', gu: 'રાખોડી સ્લેટ', bn: 'ধূসর স্লেট', ta: 'கிராஃபைட் சாம்பல்', te: 'గ్రాఫైట్ బూడిద', kn: 'ಗ್ರ್ಯಾಫೈಟ್ ಬೂದು', ml: 'ഗ്രാഫൈറ്റ് ചാരനിറം', pa: 'ਸਲੇਟੀ', or: 'ଧୂସର', ur: 'سلیٹی', en: 'Graphite',
  },
  peacock: {
    mr: 'मोरपंखी', hi: 'मोरपंखी', gu: 'મોરપીંછ', bn: 'ময়ূরকণ্ঠী', ta: 'மயில்நீலம்', te: 'నెమలిపింఛం', kn: 'ನವಿಲುನೀಲಿ', ml: 'മയിൽനീല', pa: 'ਮੋਰਪੰਖੀ', or: 'ମୟୂରକଣ୍ଠୀ', ur: 'فیروزی', en: 'Peacock Teal',
  },
  vermilion: {
    mr: 'सिंदुरी लाल', hi: 'सिंदूरी लाल', gu: 'સિંદૂરી લાલ', bn: 'সিঁদুর লাল', ta: 'குங்கும சிவப்பு', te: 'సిందూరం', kn: 'ಸಿಂಧೂರ ಕೆಂಪು', ml: 'സിന്ദൂര ചുവപ്പ്', pa: 'ਸੰਧੂਰੀ ਲਾਲ', or: 'ସିନ୍ଦୂର ଲାଲ', ur: 'سندوری سرخ', en: 'Vermilion',
  },
  lavender: {
    mr: 'सौम्य लॅव्हेंडर', hi: 'लैवेंडर बैंगनी', gu: 'સૌમ્ય જાંબલી', bn: 'ল্যাভেন্ডার', ta: 'லாவெண்டர் ஊதா', te: 'లావెండర్', kn: 'ಲ್ಯಾವೆಂಡರ್', ml: 'ലാവെൻഡർ', pa: 'ਲਵੈਂਡਰ', or: 'ଲାଭେଣ୍ଡର', ur: 'ہلکا جامنی', en: 'Lavender',
  },
  obsidian: {
    mr: 'काळा सुवर्ण', hi: 'काला स्वर्ण', gu: 'કાળો સુવર્ણ', bn: 'কালো সোনালী', ta: 'கருப்பு தங்கம்', te: 'నలుపు బంగారం', kn: 'ಕಪ್ಪು ಚಿನ್ನ', ml: 'കറുപ്പ് സ്വർണ്ണം', pa: 'ਕਾਲਾ ਸੁਨਹਿਰੀ', or: 'କଳା ସୁନେଲି', ur: 'سیاہ سنہری', en: 'Obsidian Gold',
  },
};

export const MODERN_STYLE_LABELS: Record<
  ModernStyleKey,
  Record<AppLanguage, { styleName: string; styleDesc: string }>
> = {
  'top-bar': {
    mr: { styleName: 'आधुनिक शीर्ष पट्टी', styleDesc: 'शीर्षक पट्टीसह सुटसुटीत आधुनिक मांडणी' },
    hi: { styleName: 'आधुनिक शीर्ष पट्टी', styleDesc: 'शीर्ष पट्टी के साथ स्पष्ट आधुनिक रूपरेखा' },
    gu: { styleName: 'આધુનિક ટોચની પટ્ટી', styleDesc: 'શીર્ષક પટ્ટી સાથે સ્વચ્છ આધુનિક ગોઠવણી' },
    bn: { styleName: 'আধুনিক শীর্ষ ফ্রেম', styleDesc: 'আকর্ষণীয় শীর্ষ পট্টিসহ পরিচ্ছন্ন বিন্যাস' },
    ta: { styleName: 'நவீன மேல் பட்டை', styleDesc: 'தெளிவான மேல் பட்டையுடன் நவீன அமைப்பு' },
    te: { styleName: 'ఆధునిక టాప్ బ్యానర్', styleDesc: 'ఆకర్షణీయమైన ఎగువ పట్టీతో ఆధునిక డిజైన్' },
    kn: { styleName: 'ಆಧುನಿಕ ಮೇಲ್ಭಾಗ ಪಟ್ಟಿ', styleDesc: 'ಸ್ಪಷ್ಟ ಮೇಲ್ಭಾಗ ಪಟ್ಟಿಯೊಂದಿಗೆ ಆಧುನಿಕ ವಿನ್ಯಾಸ' },
    ml: { styleName: 'ആധുനിക ടോപ്പ് ബാർ', styleDesc: 'മനോഹരമായ മുകൾപ്പട്ടയുള്ള ആധുനിക രൂപകല്പന' },
    pa: { styleName: 'ਆਧੁਨਿਕ ਸਿਖਰ ਪੱਟੀ', styleDesc: 'ਸਾਫ਼-ਸੁਥਰੀ ਸਿਖਰ ਪੱਟੀ ਵਾਲਾ ਆਧੁਨਿਕ ਡਿਜ਼ਾਈਨ' },
    or: { styleName: 'ଆଧୁନିକ ଶୀର୍ଷ ପଟି', styleDesc: 'ସୁନ୍ଦର ଶୀର୍ଷ ପଟି ସହିତ ଆଧୁନିକ ବିନ୍ୟାସ' },
    ur: { styleName: 'جدید بالائی پٹی', styleDesc: 'نمایاں بالائی پٹی کے ساتھ صاف جدید انداز' },
    en: { styleName: 'Top Header Band', styleDesc: 'Modern top accent bar with clean page frame' },
  },
  'left-sidebar': {
    mr: { styleName: 'डावी बाजू पट्टी', styleDesc: 'डाव्या बाजूला आकर्षक उभी आधुनिक पट्टी' },
    hi: { styleName: 'बायां स्तंभ पट्टी', styleDesc: 'बाईं ओर आकर्षक ऊर्ध्वाधर आधुनिक पट्टी' },
    gu: { styleName: 'ડાબી બાજુ પટ્ટી', styleDesc: 'ડાબી બાજુ આકર્ષક ઊભી આધુનિક પટ્ટી' },
    bn: { styleName: 'বাম পার্শ্বরেখা', styleDesc: 'বাম পাশে আকর্ষণীয় উল্লম্ব আধুনিক রেখা' },
    ta: { styleName: 'இடது பட்டை அமைப்பு', styleDesc: 'இடதுபுறம் செங்குத்து பட்டையுடன் நவீன தோற்றம்' },
    te: { styleName: 'ఎడమ సైడ్ బార్', styleDesc: 'ఎడమ వైపు ఆకర్షణీయమైన నిలువు పట్టీ డిజైన్' },
    kn: { styleName: 'ಎಡ ಪಾರ್ಶ್ವ ಪಟ್ಟಿ', styleDesc: 'ಎಡಭಾಗದಲ್ಲಿ ಆಕರ್ಷಕ ಲಂಬ ಪಟ್ಟಿಯ ವಿನ್ಯಾಸ' },
    ml: { styleName: 'ഇടത് സൈഡ്ബാർ', styleDesc: 'ഇടതുവശത്ത് മനോഹരമായ ലംബ പട്ടയുള്ള ഡിസൈൻ' },
    pa: { styleName: 'ਖੱਬੀ ਸਾਈਡ ਪੱਟੀ', styleDesc: 'ਖੱਬੇ ਪਾਸੇ ਆਕਰਸ਼ਕ ਖੜ੍ਹੀ ਆਧੁਨਿਕ ਪੱਟੀ' },
    or: { styleName: 'ବାମ ପାର୍ଶ୍ୱ ପଟି', styleDesc: 'ବାମ ପାର୍ଶ୍ୱରେ ଆକର୍ଷଣୀୟ ଲମ୍ବ ପଟି ବିନ୍ୟାସ' },
    ur: { styleName: 'بائیں سائیڈ بار', styleDesc: 'بائیں جانب عمودی پٹی کے ساتھ جدید ڈیزائن' },
    en: { styleName: 'Left Accent Sidebar', styleDesc: 'Architectural vertical sidebar with crisp layout' },
  },
  'split-card': {
    mr: { styleName: 'आधुनिक गोलाकार कार्ड', styleDesc: 'सौम्य गोलाकार किनार व रंगसंगत विभाग मांडणी' },
    hi: { styleName: 'आधुनिक गोल कार्ड', styleDesc: 'सौम्य गोल कोने और संतुलित आधुनिक कार्ड' },
    gu: { styleName: 'આધુનિક ગોળાકાર કાર્ડ', styleDesc: 'સુંદર ગોળાકાર ખૂણા અને આધુનિક કાર્ડ ફ્રેમ' },
    bn: { styleName: 'আধুনিক কার্ড ফ্রেম', styleDesc: 'নরম গোলাকার কোণ ও পরিচ্ছন্ন আধুনিক কার্ড' },
    ta: { styleName: 'நவீன வளைவு அட்டை', styleDesc: 'மென்மையான வளைவு ஓரத்துடன் நவீன அட்டை அமைப்பு' },
    te: { styleName: 'ఆధునిక కార్డ్ ఫ్రేమ్', styleDesc: 'మృదువైన గుండ్రని మూలలతో ఆధునిక కార్డ్ డిజైన్' },
    kn: { styleName: 'ಆಧುನಿಕ ಕಾರ್ಡ್ ವಿನ್ಯಾಸ', styleDesc: 'ಮೃದುವಾದ ದುಂಡು ಮೂಲೆಗಳ ಆಧುನಿಕ ಕಾರ್ಡ್' },
    ml: { styleName: 'ആധുനിക കാർഡ് ഫ്രെയിം', styleDesc: 'മനോഹരമായ വൃത്താകൃതിയിലുള്ള അരികുകൾ' },
    pa: { styleName: 'ਆਧੁਨਿਕ ਗੋਲ ਕਾਰਡ', styleDesc: 'ਨਰਮ ਗੋਲ ਕੋਨਿਆਂ ਵਾਲਾ ਆਧੁਨਿਕ ਕਾਰਡ ਫਰੇਮ' },
    or: { styleName: 'ଆଧୁନିକ କାର୍ଡ ଫ୍ରେମ୍', styleDesc: 'ସୁନ୍ଦର ଗୋଲାକାର କୋଣ ସହିତ ଆଧୁନିକ କାର୍ଡ' },
    ur: { styleName: 'جدید گول کارڈ', styleDesc: 'نرم گول کونوں اور متوازن حاشیہ کے ساتھ' },
    en: { styleName: 'Modern Soft Card', styleDesc: 'Rounded modern card frame with tinted headers' },
  },
  'geometric-corner': {
    mr: { styleName: 'भौमितिक कोपरा किनार', styleDesc: 'चारही कोपऱ्यांवर आकर्षक आधुनिक भौमितिक रेषा' },
    hi: { styleName: 'ज्यामितीय कोना फ्रेम', styleDesc: 'चारों कोनों पर आकर्षक आधुनिक ज्यामितीय रेखाएं' },
    gu: { styleName: 'ભૌમિતિક ખૂણા ફ્રેમ', styleDesc: 'ચારેય ખૂણે આકર્ષક આધુનિક ભૌમિતિક રેખા' },
    bn: { styleName: 'জ্যামিতিক কোণ ফ্রেম', styleDesc: 'চার কোণে আধুনিক জ্যামিতিক রেখার সাজ' },
    ta: { styleName: 'வடிவியல் மூலை ஓரம்', styleDesc: 'நான்கு மூலைகளிலும் நவீன வடிவியல் கோடுகள்' },
    te: { styleName: 'జ్యామితీయ మూల ఫ్రేమ్', styleDesc: 'నాలుగు మూలల్లో ఆధునిక జ్యామితీయ అంచులు' },
    kn: { styleName: 'ಜ್ಯಾಮಿತೀಯ ಮೂಲೆ ಅಂಚು', styleDesc: 'ನಾಲ್ಕು ಮೂಲೆಗಳಲ್ಲಿ ಆಧುನಿಕ ಜ್ಯಾಮಿತೀಯ ಗೆರೆಗಳು' },
    ml: { styleName: 'ജ്യാമിതീയ കോർണർ', styleDesc: 'നാല് മൂലകളിലും ആധുനിക ജ്യാമിതീയ അലങ്കാരം' },
    pa: { styleName: 'ਜਿਓਮੈਟ੍ਰਿਕ ਕੋਨਾ ਫਰੇਮ', styleDesc: 'ਚਾਰੇ ਕੋਨਿਆਂ ਤੇ ਆਕਰਸ਼ਕ ਆਧੁਨਿਕ ਰੇਖਾਵਾਂ' },
    or: { styleName: 'ଜ୍ୟାମିତିକ କୋଣ ଫ୍ରେମ୍', styleDesc: 'ଚାରି କୋଣରେ ଆଧୁନିକ ଜ୍ୟାମିତିକ ରେଖା ସଜ୍ଜା' },
    ur: { styleName: 'جیومیٹرک کونہ فریم', styleDesc: 'چاروں کونوں پر جدید جیومیٹرک لکیروں کی آرائش' },
    en: { styleName: 'Geometric Corner', styleDesc: 'Crisp architectural corner brackets & hairline' },
  },
  'minimal-accent': {
    mr: { styleName: 'स्वच्छ आधुनिक किमान', styleDesc: 'सुस्पष्ट विभाग रेषा व अत्याधुनिक मिनिमल शैली' },
    hi: { styleName: 'स्वच्छ आधुनिक मिनिमल', styleDesc: 'स्पष्ट अनुभाग रेखा और आधुनिक मिनिमल शैली' },
    gu: { styleName: 'સ્વચ્છ આધુનિક મિનિમલ', styleDesc: 'સ્પષ્ટ વિભાગ રેખા અને આધુનિક સરળ શૈલી' },
    bn: { styleName: 'পরিচ্ছন্ন মিনিমাল', styleDesc: 'স্পষ্ট বিভাগ রেখা ও আধুনিক পরিশীলিত শৈলী' },
    ta: { styleName: 'தூய நவீன மினிமல்', styleDesc: 'தெளிவான பிரிவு கோடு மற்றும் நவீன எளிய பாணி' },
    te: { styleName: 'శుభ్రమైన మినిమల్', styleDesc: 'స్పష్టమైన విభాగాలతో ఆధునిక సొగసైన శైలి' },
    kn: { styleName: 'ಸ್ವಚ್ಛ ಆಧುನಿಕ ಮಿನಿಮಲ್', styleDesc: 'ಸ್ಪಷ್ಟ ವಿಭಾಗ ಗೆರೆ ಮತ್ತು ಆಧುನಿಕ ಸರಳ ಶೈಲಿ' },
    ml: { styleName: 'ലളിതമായ മിനിമൽ', styleDesc: 'വ്യക്തമായ വിഭാഗങ്ങളും ആധുനിക ലളിത ശൈലിയും' },
    pa: { styleName: 'ਸਾਫ਼ ਆਧੁਨਿਕ ਮਿਨੀਮਲ', styleDesc: 'ਸਪੱਸ਼ਟ ਭਾਗ ਰੇਖਾ ਅਤੇ ਆਧੁਨਿਕ ਸਧਾਰਨ ਸ਼ੈਲੀ' },
    or: { styleName: 'ସ୍ୱଚ୍ଛ ଆଧୁନିକ ମିନିମାଲ୍', styleDesc: 'ସ୍ପଷ୍ଟ ବିଭାଗ ରେଖା ଏବଂ ଆଧୁନିକ ସରଳ ଶୈଳୀ' },
    ur: { styleName: 'صاف جدید سادہ', styleDesc: 'واضح سیکشن لائن اور جدید نفیس انداز' },
    en: { styleName: 'Minimalist Accent', styleDesc: 'Swiss-inspired minimal layout with accent bars' },
  },
};

export function getLocalizedTemplateCopy(templateId: TemplateId, language: AppLanguage): TemplateCopy {
  if (isEditorialTemplateId(templateId)) {
    return getEditorialTemplateTranslation(templateId, language);
  }

  if (templateId in TEMPLATE_TRANSLATIONS) {
    const core = TEMPLATE_TRANSLATIONS[templateId as ClassicTemplateId];
    return core[language] || core.mr;
  }

  const modernSpec = getModernTemplateSpec(templateId);
  if (modernSpec) {
    const colorName = MODERN_COLOR_LABELS[modernSpec.color.key][language] || MODERN_COLOR_LABELS[modernSpec.color.key].mr;
    const styleCopy = MODERN_STYLE_LABELS[modernSpec.style][language] || MODERN_STYLE_LABELS[modernSpec.style].mr;
    return {
      name: `${colorName} · ${styleCopy.styleName}`,
      description: styleCopy.styleDesc,
    };
  }

  return TEMPLATE_TRANSLATIONS['royal-gold'][language] || TEMPLATE_TRANSLATIONS['royal-gold'].mr;
}
