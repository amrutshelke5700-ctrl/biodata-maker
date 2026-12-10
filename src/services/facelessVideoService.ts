import { postApiWithGatewayFallback } from '../utils/fetchWithTimeout';

export type FacelessLanguage = 'mr' | 'hi' | 'en';
export type FacelessTone = 'educational' | 'motivational' | 'story' | 'promo';
export type FacelessAspectRatio = '9:16' | '16:9' | '1:1';
export type FacelessVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
export type CaptionStyleMode = 'highlight-box' | 'bold-center' | 'clean-subtitle';
export type MusicMood = 'upbeat' | 'inspiring' | 'calm' | 'dramatic';
export type SceneMotif =
  | 'sunrise'
  | 'growth'
  | 'tech'
  | 'spark'
  | 'spotlight'
  | 'heritage'
  | 'focus'
  | 'wave';

export interface FacelessSceneItem {
  sceneNumber: number;
  visualHeadline: string;
  narration: string;
  visualCue: string;
  imagePrompt?: string;
  motif: SceneMotif;
  palettePrimary: string;
  paletteSecondary: string;
  accentColor: string;
  durationSec: number;
  audioBase64?: string;
  audioMimeType?: 'audio/wav';
  customImageUrl?: string;
  pollinationsImageUrl?: string;
  pollinationsRemoteUrl?: string;
  imageStatus?: 'loading' | 'ready' | 'fallback';
}

export interface FacelessVideoPlan {
  videoTitle: string;
  hookHeadline: string;
  captionSummary: string;
  hashtags: string[];
  musicMood: MusicMood;
  scenes: FacelessSceneItem[];
  voiceSource?: 'gemini-tts' | 'browser-speech';
}

export const FACELESS_API_TIMEOUT_MS = 60000;
export const FACELESS_AUTO_TTS_BUDGET_MS = 15000;

export interface FacelessVoiceOption {
  id: FacelessVoiceName;
  label: string;
  desc: string;
}

export const FACELESS_VOICE_OPTIONS: FacelessVoiceOption[] = [
  { id: 'Kore', label: 'Kore · Warm & Clear', desc: 'Balanced female narrator' },
  { id: 'Puck', label: 'Puck · Energetic', desc: 'Upbeat Reels & Shorts voice' },
  { id: 'Charon', label: 'Charon · Deep & Bold', desc: 'Authoritative storytelling voice' },
  { id: 'Zephyr', label: 'Zephyr · Smooth', desc: 'Calm educational tone' },
  { id: 'Fenrir', label: 'Fenrir · Dynamic', desc: 'Punchy hook & promo delivery' },
];

export interface TopicStarterPreset {
  id: string;
  label: string;
  language: FacelessLanguage;
  tone: FacelessTone;
  topic: string;
}

export const FACELESS_TOPIC_PRESETS: TopicStarterPreset[] = [
  {
    id: 'mr-morning-habits',
    label: 'सकाळच्या ५ यशस्वी सवयी (मराठी)',
    language: 'mr',
    tone: 'motivational',
    topic: 'सकाळच्या ५ सवयी ज्या तुमचे आयुष्य आणि करिअर ३० दिवसांत बदलू शकतात',
  },
  {
    id: 'mr-shop-promo',
    label: 'स्थानिक व्यवसाय Reels जाहिरात (मराठी)',
    language: 'mr',
    tone: 'promo',
    topic: 'साडी आणि कापड दुकानासाठी सणासुदीची खास २०% सूट आणि नवीन कलेक्शन जाहिरात',
  },
  {
    id: 'hi-sip-power',
    label: '₹500 SIP की ताकत (हिंदी)',
    language: 'hi',
    tone: 'educational',
    topic: 'सिर्फ ₹500 महीने की SIP से 15 साल में कंपाउंडिंग कैसे बड़ा फंड बनाती है',
  },
  {
    id: 'en-ai-focus',
    label: '3 AI Habits for Deep Focus (English)',
    language: 'en',
    tone: 'educational',
    topic: '3 simple morning productivity habits to save 2 hours every day for students and creators',
  },
];

async function postJson<T>(
  url: string,
  body: unknown,
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? FACELESS_API_TIMEOUT_MS;
  const res = await postApiWithGatewayFallback(url, body, 'gemini', timeoutMs, options?.signal);
  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    if (!res.ok) {
      throw new Error(
        `Server error (HTTP ${res.status}): ${text.slice(0, 160) || 'Unable to reach AI server.'}`
      );
    }
    throw new Error('Unexpected non-JSON response from server.');
  }

  if (!res.ok) {
    const errMsg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : `Request failed (HTTP ${res.status}).`;
    throw new Error(errMsg);
  }
  return parsed as unknown as T;
}

export async function generateFacelessPlanApi(
  params: {
    topic: string;
    language: FacelessLanguage;
    tone: FacelessTone;
    durationTargetSec: 20 | 30 | 45;
  },
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<FacelessVideoPlan> {
  return postJson<FacelessVideoPlan>('/api/faceless-video/generate-plan', params, options);
}

export async function generateFacelessTtsApi(
  params: {
    scenes: Array<{ sceneNumber: number; text: string }>;
    voiceName: FacelessVoiceName;
    language: FacelessLanguage;
    tone: FacelessTone;
  },
  options?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<{
  clips: Array<{
    sceneNumber: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  return postJson('/api/faceless-video/generate-tts', params, options);
}

export function estimateNarrationDurationSec(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 3.5;
  return Number(Math.max(2.6, Math.min(8.5, words / 2.5 + 0.6)).toFixed(2));
}

export function stopBrowserSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore speech synthesis cancellation errors
    }
  }
}

export function speakSceneWithBrowserSpeech(
  text: string,
  language: FacelessLanguage
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    const langTag = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.lang = langTag;
    utterance.rate = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
      (language === 'mr'
        ? voices.find((v) => v.lang.toLowerCase().startsWith('hi'))
        : undefined);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export const FACELESS_IMAGE_TIMEOUT_MS = 8000;

export function buildFacelessPollinationsUrl(
  imagePrompt: string,
  aspectRatio: FacelessAspectRatio = '9:16',
  seed?: number
): string {
  const dims =
    aspectRatio === '16:9'
      ? { width: 1280, height: 720 }
      : aspectRatio === '1:1'
        ? { width: 720, height: 720 }
        : { width: 720, height: 1280 };
  const ratioTag =
    aspectRatio === '16:9'
      ? 'widescreen 16:9'
      : aspectRatio === '1:1'
        ? 'square 1:1'
        : 'vertical 9:16';
  const cleanBase = String(imagePrompt || 'cinematic atmospheric photography')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 420);
  const fullPrompt = `${cleanBase}, ${ratioTag}, cinematic lighting, ultra detailed, no text`;
  const seedQuery = typeof seed === 'number' ? `&seed=${Math.floor(seed)}` : '';
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    fullPrompt
  )}?width=${dims.width}&height=${dims.height}&nologo=true${seedQuery}`;
}

export async function fetchFacelessSceneImageUrl(
  imagePrompt: string,
  aspectRatio: FacelessAspectRatio = '9:16',
  seed?: number,
  timeoutMs = FACELESS_IMAGE_TIMEOUT_MS
): Promise<{ objectUrl: string | null; remoteUrl: string }> {
  const remoteUrl = buildFacelessPollinationsUrl(imagePrompt, aspectRatio, seed);
  if (typeof window === 'undefined' || !imagePrompt.trim()) {
    return { objectUrl: null, remoteUrl };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(remoteUrl, { mode: 'cors', signal: controller.signal });
    if (!resp.ok) return { objectUrl: null, remoteUrl };
    const blob = await resp.blob();
    if (!blob.size || (blob.type && !blob.type.startsWith('image/'))) {
      return { objectUrl: null, remoteUrl };
    }
    return { objectUrl: URL.createObjectURL(blob), remoteUrl };
  } catch {
    return { objectUrl: null, remoteUrl };
  } finally {
    window.clearTimeout(timer);
  }
}

function buildPollinationsVisualCues(
  topic: string,
  tone: FacelessTone
): [string, string, string, string] {
  const asciiTopic = topic
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const subjectHint = asciiTopic.length >= 4 ? `inspired by ${asciiTopic}, ` : '';

  if (tone === 'promo') {
    return [
      `${subjectHint}luxury modern studio product spotlight, golden bokeh lights, vibrant festive elegance, dark navy backdrop`,
      `${subjectHint}sleek boutique showcase display, glowing warm ambient highlights, premium editorial photography`,
      `${subjectHint}dynamic sparkling celebration light trails, high contrast golden amber glow, modern luxury aesthetic`,
      `${subjectHint}grand radiant golden horizon ribbon lights, inviting clean studio atmosphere, cinematic depth`,
    ];
  }
  if (tone === 'story') {
    return [
      `${subjectHint}dramatic misty sunrise over quiet silhouette valley, golden hour rays, cinematic storytelling frame`,
      `${subjectHint}glowing lantern path through twilight woods, atmospheric depth, moody indigo and warm amber light`,
      `${subjectHint}breathtaking summit view above glowing clouds at dawn, triumphant cinematic wide shot`,
      `${subjectHint}peaceful starlit night sky reflecting over calm lake, inspiring poetic finale, ultra detailed`,
    ];
  }
  if (tone === 'motivational') {
    return [
      `${subjectHint}dramatic golden sunrise breaking over mountain ridge, inspiring morning light rays, cinematic reel frame`,
      `${subjectHint}focused modern minimalist desk at dawn, warm desk lamp glow, notebook and coffee steam, atmospheric`,
      `${subjectHint}ascending light beams through modern glass architecture, powerful growth momentum, crisp photography`,
      `${subjectHint}person silhouette standing at bright horizon sunrise, triumph and clarity, epic cinematic lighting`,
    ];
  }
  return [
    `${subjectHint}modern cinematic studio scene with glowing golden light particles, dark indigo depth, clean editorial look`,
    `${subjectHint}sleek futuristic minimalist workspace with floating warm light beams, calm focus, high clarity`,
    `${subjectHint}abstract ascending geometric light waves and glowing golden sparks, growth and progress concept`,
    `${subjectHint}bright inspiring sunrise skyline with soft violet and gold atmosphere, clean modern finish`,
  ];
}

export function buildLocalFallbackFacelessPlan(params: {
  topic: string;
  language: FacelessLanguage;
  tone: FacelessTone;
}): FacelessVideoPlan {
  const cleanTopic = params.topic.trim().replace(/\s+/g, ' ');
  const shortTopic = cleanTopic.length > 52 ? `${cleanTopic.slice(0, 49).trim()}...` : cleanTopic;
  const cues = buildPollinationsVisualCues(cleanTopic, params.tone);
  const musicMood: MusicMood =
    params.tone === 'promo'
      ? 'upbeat'
      : params.tone === 'story'
        ? 'calm'
        : params.tone === 'motivational'
          ? 'dramatic'
          : 'inspiring';

  let sceneCopy: Array<{ headline: string; narration: string }>;
  let captionSummary: string;
  let hashtags: string[];

  if (params.language === 'mr') {
    if (params.tone === 'promo') {
      sceneCopy = [
        {
          headline: 'खास ऑफर चुकवू नका!',
          narration: `${shortTopic} — आज तुमच्यासाठी खास आणि विश्वासार्ह संधी घेऊन आलो आहोत.`,
        },
        {
          headline: 'उत्कृष्ट दर्जा आणि बचत',
          narration: 'उत्तम गुणवत्ता, आकर्षक निवड आणि प्रत्येक ग्राहकासाठी योग्य किंमत येथे मिळते.',
        },
        {
          headline: 'मर्यादित काळासाठी लाभ',
          narration: 'वेळ मर्यादित आहे, त्यामुळे आजच या खास ऑफरचा फायदा घ्या आणि अनुभव घ्या.',
        },
        {
          headline: 'आजच संपर्क साधा!',
          narration: 'अधिक माहितीसाठी लगेच मेसेज करा आणि हा व्हिडिओ मित्रांसोबत शेअर करा.',
        },
      ];
    } else if (params.tone === 'motivational') {
      sceneCopy = [
        {
          headline: 'बदल आजपासून सुरू करा',
          narration: `${shortTopic} — एक छोटा योग्य निर्णय तुमचे संपूर्ण भविष्य बदलू शकतो.`,
        },
        {
          headline: 'सातत्य हीच खरी ताकद',
          narration: 'मोठे यश एका दिवसात येत नाही, पण दररोजच्या छोट्या पावलांनी नक्की साध्य होते.',
        },
        {
          headline: 'लक्ष्य स्पष्ट ठेवा',
          narration: 'अडचणींकडे नाही तर उपायांकडे लक्ष द्या आणि स्वतःवर पूर्ण विश्वास ठेवा.',
        },
        {
          headline: 'आजच पहिले पाऊल उचला',
          narration: 'हा विचार आवडला असेल तर व्हिडिओ सेव्ह करा आणि पुढे नक्की शेअर करा.',
        },
      ];
    } else if (params.tone === 'story') {
      sceneCopy = [
        {
          headline: 'एक प्रेरणादायी सुरुवात',
          narration: `${shortTopic} — ही कथा आपल्याला आयुष्याकडे पाहण्याचा नवा दृष्टिकोन देते.`,
        },
        {
          headline: 'कठीण वळण आणि परीक्षा',
          narration: 'प्रत्येक प्रवासात अडथळे येतात, पण संयम आणि जिद्द नेहमी योग्य मार्ग दाखवते.',
        },
        {
          headline: 'खरा टर्निंग पॉइंट',
          narration: 'जेव्हा विचार बदलतो आणि कृती सुरू होते, तेव्हा अशक्य गोष्टही शक्य होते.',
        },
        {
          headline: 'लक्षात ठेवा हा संदेश',
          narration: 'ही गोष्ट मनाला भिडली असेल तर व्हिडिओ सेव्ह करा आणि फॉलो नक्की करा.',
        },
      ];
    } else {
      sceneCopy = [
        {
          headline: 'हे तुम्हाला माहीत आहे का?',
          narration: `${shortTopic} — अवघ्या काही सेकंदांत यामागची सोपी आणि महत्त्वाची माहिती समजून घ्या.`,
        },
        {
          headline: 'पहिला महत्त्वाचा मुद्दा',
          narration: 'योग्य नियोजन आणि मूलभूत समज असल्यास कोणतेही काम अधिक सोपे आणि प्रभावी होते.',
        },
        {
          headline: 'सोपा व्यावहारिक उपाय',
          narration: 'आजपासून ही सोपी पद्धत दररोज वापरून पहा आणि काही दिवसांतच स्पष्ट फरक अनुभवा.',
        },
        {
          headline: 'व्हिडिओ सेव्ह करा!',
          narration: 'अशाच उपयुक्त माहितीसाठी व्हिडिओ सेव्ह करा आणि मित्रांसोबत नक्की शेअर करा.',
        },
      ];
    }
    captionSummary = `${cleanTopic} — झटपट आणि प्रभावी मराठी रील सारांश.`;
    hashtags = ['#MarathiReels', '#MarathiShorts', '#InspirationMarathi', '#LearnDaily', '#SadhanBox'];
  } else if (params.language === 'hi') {
    if (params.tone === 'promo') {
      sceneCopy = [
        {
          headline: 'खास ऑफर मिस न करें!',
          narration: `${shortTopic} — आज आपके लिए सबसे शानदार और भरोसेमंद ऑफर लेकर आए हैं।`,
        },
        {
          headline: 'बेहतरीन क्वालिटी और बचत',
          narration: 'शानदार गुणवत्ता, नई वैरायटी और हर बजट के लिए सही कीमत एक ही जगह।',
        },
        {
          headline: 'सीमित समय का मौका',
          narration: 'यह खास मौका सीमित समय के लिए है, इसलिए बिना देरी किए आज ही लाभ उठाएं।',
        },
        {
          headline: 'अभी संपर्क करें!',
          narration: 'पूरी जानकारी के लिए अभी मैसेज करें और इस रील को दोस्तों के साथ शेयर करें।',
        },
      ];
    } else if (params.tone === 'motivational') {
      sceneCopy = [
        {
          headline: 'बदलाव आज से शुरू',
          narration: `${shortTopic} — एक सही आदत और छोटा कदम आपकी पूरी दिशा बदल सकता है।`,
        },
        {
          headline: 'लगातार प्रयास ही जीत',
          narration: 'बड़ी सफलता एक दिन में नहीं मिलती, लेकिन रोज की सच्ची मेहनत जरूर रंग लाती है।',
        },
        {
          headline: 'फोकस और आत्मविश्वास',
          narration: 'बहाने छोड़ें, लक्ष्य स्पष्ट रखें और हर दिन खुद को कल से बेहतर बनाएं।',
        },
        {
          headline: 'आज ही शुरुआत करें',
          narration: 'अगर यह बात दिल को लगी हो तो वीडियो सेव करें और आगे जरूर शेयर करें।',
        },
      ];
    } else if (params.tone === 'story') {
      sceneCopy = [
        {
          headline: 'एक अनोखी शुरुआत',
          narration: `${shortTopic} — यह कहानी आपको जिंदगी को नए नजरिये से देखने की प्रेरणा देगी।`,
        },
        {
          headline: 'चुनौती और सीख',
          narration: 'हर सफर में मुश्किल मोड़ आते हैं, पर धैर्य और साहस हमेशा सही रास्ता दिखाते हैं।',
        },
        {
          headline: 'असली बदलाव का पल',
          narration: 'जब सोच बदलती है और कदम आगे बढ़ते हैं, तो नामुमकिन भी मुमकिन बन जाता है।',
        },
        {
          headline: 'यह सीख याद रखें',
          narration: 'कहानी पसंद आई हो तो रील सेव करें और ऐसे ही वीडियो के लिए फॉलो करें।',
        },
      ];
    } else {
      sceneCopy = [
        {
          headline: 'क्या आप यह जानते हैं?',
          narration: `${shortTopic} — सिर्फ कुछ सेकंड में इस विषय की सबसे जरूरी और आसान बात समझें।`,
        },
        {
          headline: 'सबसे अहम नियम',
          narration: 'सही जानकारी और नियमित अभ्यास से हर लक्ष्य को आसान और तेज बनाया जा सकता है।',
        },
        {
          headline: 'आसान प्रैक्टिकल तरीका',
          narration: 'आज ही इस आसान तरीके को अपनाकर देखें और कुछ ही दिनों में साफ फर्क महसूस करें।',
        },
        {
          headline: 'अभी सेव और शेयर करें',
          narration: 'ऐसे ही काम के वीडियो रोज पाने के लिए रील सेव करें और दोस्तों को भेजें।',
        },
      ];
    }
    captionSummary = `${cleanTopic} — आसान और असरदार हिंदी शॉर्ट वीडियो।`;
    hashtags = ['#HindiReels', '#HindiShorts', '#MotivationHindi', '#LearnDaily', '#SadhanBox'];
  } else {
    if (params.tone === 'promo') {
      sceneCopy = [
        {
          headline: 'Don’t Miss This Offer',
          narration: `${shortTopic} — discover our latest highlight crafted for maximum value and style.`,
        },
        {
          headline: 'Built For Real Quality',
          narration: 'Thoughtful design, reliable quality, and standout savings tailored for everyday needs.',
        },
        {
          headline: 'Limited Time Highlight',
          narration: 'Spots and stock move fast, so lock in this special offer while it is still live.',
        },
        {
          headline: 'Reach Out Today',
          narration: 'Tap to message us right now and share this reel with someone who needs it.',
        },
      ];
    } else if (params.tone === 'motivational') {
      sceneCopy = [
        {
          headline: 'Start Your Shift Today',
          narration: `${shortTopic} — one focused decision today can reshape your next thirty days.`,
        },
        {
          headline: 'Consistency Beats Intensity',
          narration: 'Small daily actions compound quietly until everyone suddenly notices the breakthrough.',
        },
        {
          headline: 'Protect Your Focus',
          narration: 'Cut out the noise, stay committed to one clear goal, and trust your momentum.',
        },
        {
          headline: 'Take The First Step',
          narration: 'Save this reminder for tomorrow morning and share it with a friend chasing big goals.',
        },
      ];
    } else if (params.tone === 'story') {
      sceneCopy = [
        {
          headline: 'Where It All Began',
          narration: `${shortTopic} — every memorable journey starts with a single unexpected moment.`,
        },
        {
          headline: 'The Turning Challenge',
          narration: 'Obstacles tested every step, yet patience and clarity kept the spark alive.',
        },
        {
          headline: 'The Breakthrough Moment',
          narration: 'One bold shift in perspective transformed a quiet struggle into lasting success.',
        },
        {
          headline: 'Carry This Lesson',
          narration: 'Save this story to revisit later and follow for more inspiring short reels.',
        },
      ];
    } else {
      sceneCopy = [
        {
          headline: 'Quick Breakdown',
          narration: `${shortTopic} — here is the clear, practical breakdown you can apply right away.`,
        },
        {
          headline: 'The Core Principle',
          narration: 'Understanding the fundamentals removes guesswork and saves hours of wasted effort.',
        },
        {
          headline: 'Simple Action Step',
          narration: 'Put this one habit into practice today and track the difference over the next week.',
        },
        {
          headline: 'Save For Later',
          narration: 'Bookmark this short guide and share it with someone who will find it useful.',
        },
      ];
    }
    captionSummary = `${cleanTopic} — concise 4-scene vertical reel script ready for publishing.`;
    hashtags = ['#Reels', '#YouTubeShorts', '#CreatorTips', '#DailyGrowth', '#SadhanBox'];
  }

  const palettes: Array<{
    motif: SceneMotif;
    palettePrimary: string;
    paletteSecondary: string;
    accentColor: string;
  }> = [
    {
      motif: 'sunrise',
      palettePrimary: '#0B1444',
      paletteSecondary: '#312E81',
      accentColor: '#FACC15',
    },
    {
      motif: 'focus',
      palettePrimary: '#0F172A',
      paletteSecondary: '#0E7490',
      accentColor: '#38BDF8',
    },
    {
      motif: 'growth',
      palettePrimary: '#1E1B4B',
      paletteSecondary: '#6D28D9',
      accentColor: '#F59E0B',
    },
    {
      motif: 'spark',
      palettePrimary: '#062C24',
      paletteSecondary: '#065F46',
      accentColor: '#34D399',
    },
  ];

  const scenes: FacelessSceneItem[] = sceneCopy.map((item, idx) => ({
    sceneNumber: idx + 1,
    visualHeadline: item.headline,
    narration: item.narration,
    visualCue: cues[idx],
    imagePrompt: cues[idx],
    motif: palettes[idx].motif,
    palettePrimary: palettes[idx].palettePrimary,
    paletteSecondary: palettes[idx].paletteSecondary,
    accentColor: palettes[idx].accentColor,
    durationSec: estimateNarrationDurationSec(item.narration),
  }));

  return {
    videoTitle: shortTopic,
    hookHeadline: scenes[0].visualHeadline,
    captionSummary,
    hashtags,
    musicMood,
    scenes,
    voiceSource: 'browser-speech',
  };
}
