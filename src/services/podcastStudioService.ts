import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type PodcastLanguage = 'mr' | 'hi' | 'hinglish' | 'en';
export type PodcastShowStyle = 'conversational' | 'morning-show' | 'educational' | 'roundtable';
export type PodcastVoiceName = 'Puck' | 'Kore' | 'Charon' | 'Fenrir' | 'Zephyr';
export type PodcastThemeId = 'midnight-indigo' | 'saffron-studio' | 'emerald-air';
export type PodcastAspectRatio = '16:9' | '9:16' | '1:1';

export interface PodcastTurn {
  id: string;
  speakerSlot: 'host1' | 'host2';
  text: string;
}

export interface PodcastStarterPreset {
  id: string;
  label: string;
  language: PodcastLanguage;
  showStyle: PodcastShowStyle;
  host1Name: string;
  host2Name: string;
  host1Voice: PodcastVoiceName;
  host2Voice: PodcastVoiceName;
  topicOrNotes: string;
  episodeTitle: string;
  subtitle: string;
  turns: PodcastTurn[];
}

export const PODCAST_LANGUAGE_OPTIONS: Array<{ id: PodcastLanguage; label: string }> = [
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'hi', label: 'हिंदी (Hindi)' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'English' },
];

export const PODCAST_STYLE_OPTIONS: Array<{ id: PodcastShowStyle; label: string }> = [
  { id: 'conversational', label: 'Conversational Banter' },
  { id: 'morning-show', label: 'Morning Radio Show' },
  { id: 'educational', label: 'Educational Deep-Dive' },
  { id: 'roundtable', label: 'Roundtable Debate' },
];

export const PODCAST_VOICE_OPTIONS: Array<{
  id: PodcastVoiceName;
  label: string;
  desc: string;
}> = [
  { id: 'Puck', label: 'Puck', desc: 'Upbeat Male · Energetic Host' },
  { id: 'Kore', label: 'Kore', desc: 'Warm Female · Expressive Co-Host' },
  { id: 'Charon', label: 'Charon', desc: 'Deep Male · Authoritative Analyst' },
  { id: 'Zephyr', label: 'Zephyr', desc: 'Bright Female · Storyteller' },
  { id: 'Fenrir', label: 'Fenrir', desc: 'Bold Male · Morning Anchor' },
];

export const PODCAST_THEME_OPTIONS: Array<{
  id: PodcastThemeId;
  label: string;
  bgPreview: string;
}> = [
  { id: 'midnight-indigo', label: 'Midnight Studio', bgPreview: 'from-slate-900 to-indigo-950' },
  { id: 'saffron-studio', label: 'Saffron Warmth', bgPreview: 'from-stone-900 to-orange-950' },
  { id: 'emerald-air', label: 'Emerald On-Air', bgPreview: 'from-slate-950 to-emerald-950' },
];

export const PODCAST_STARTERS: PodcastStarterPreset[] = [
  {
    id: 'marathi-tech-chai',
    label: 'Marathi · AI & Creator Chai',
    language: 'mr',
    showStyle: 'conversational',
    host1Name: 'Aarav',
    host2Name: 'Meera',
    host1Voice: 'Puck',
    host2Voice: 'Kore',
    topicOrNotes:
      'महाराष्ट्रातील छोटे क्रिएटर्स आणि दुकानदार AI टूल्स वापरून Reels व डिजिटल मार्केटिंगमधून वेळ आणि खर्च कसा वाचवू शकतात.',
    episodeTitle: 'चहा सोबत AI चर्चा — क्रिएटर्ससाठी झटपट वाढ',
    subtitle: 'Aarav & Meera · Tech & Creator Insights',
    turns: [
      {
        id: 'turn-1',
        speakerSlot: 'host1',
        text: 'नमस्कार मंडळी! मीरा, आजकाल प्रत्येक छोटा बिझनेस आणि क्रिएटर AI बद्दल बोलतोय — पण सुरुवात कुठून करावी?',
      },
      {
        id: 'turn-2',
        speakerSlot: 'host2',
        text: 'बरोबर आरव! सगळ्यात सोपी पायरी म्हणजे रोजच्या कॅप्शन, सबटायटल आणि व्हॉइसओवरसाठी AI वापरून तास वाचवणे.',
      },
      {
        id: 'turn-3',
        speakerSlot: 'host1',
        text: 'म्हणजे एकाच व्हिडिओपासून आपण मराठी, हिंदी आणि इंग्रजी Reels काही मिनिटांत तयार करू शकतो!',
      },
      {
        id: 'turn-4',
        speakerSlot: 'host2',
        text: 'अगदी! आणि त्यामुळे स्थानिक प्रेक्षकांपर्यंत पोहोचणं आधीपेक्षा कितीतरी सोपं झालं आहे.',
      },
    ],
  },
  {
    id: 'hindi-startup-chai',
    label: 'Hindi · Small Business Growth',
    language: 'hi',
    showStyle: 'educational',
    host1Name: 'Rohan',
    host2Name: 'Ananya',
    host1Voice: 'Charon',
    host2Voice: 'Zephyr',
    topicOrNotes:
      'छोटे शहर के ब्रांड्स डिजिटल बिलिंग, व्हाट्सएप कैटलॉग और शॉर्ट वीडियो से बिना बड़े विज्ञापन बजट के ग्राहक कैसे बढ़ाएं।',
    episodeTitle: 'भारत बिज़नेस पॉडकास्ट — कम बजट में बड़ा ब्रांड',
    subtitle: 'Rohan & Ananya · Growth Playbook',
    turns: [
      {
        id: 'turn-1',
        speakerSlot: 'host1',
        text: 'स्वागत है दोस्तों! अनन्या, छोटे शहर के दुकानदारों को अक्सर लगता है कि डिजिटल मार्केटिंग बहुत महंगी होती है।',
      },
      {
        id: 'turn-2',
        speakerSlot: 'host2',
        text: 'बिल्कुल रोहन, लेकिन आज सिर्फ अपने फोन से 30 सेकंड के शॉर्ट वीडियो बनाकर लाखों स्थानीय ग्राहकों तक पहुँचा जा सकता है।',
      },
      {
        id: 'turn-3',
        speakerSlot: 'host1',
        text: 'और अगर बिलिंग और इनवॉइस भी डिजिटल हो जाएं तो ग्राहक का भरोसा दोगुना बढ़ जाता है।',
      },
      {
        id: 'turn-4',
        speakerSlot: 'host2',
        text: 'सही कहा! आसान टूल्स और लगातार कंटेंट ही छोटे बिज़नेस की सबसे बड़ी ताकत है।',
      },
    ],
  },
  {
    id: 'english-career-pod',
    label: 'English · Career & Skills 2026',
    language: 'en',
    showStyle: 'roundtable',
    host1Name: 'Dev',
    host2Name: 'Sanya',
    host1Voice: 'Fenrir',
    host2Voice: 'Kore',
    topicOrNotes:
      'Why building real portfolio projects and clear communication beats generic resumes in modern hiring.',
    episodeTitle: 'The Career Shift — Proof Over Paper Resumes',
    subtitle: 'Dev & Sanya · Talent Roundtable',
    turns: [
      {
        id: 'turn-1',
        speakerSlot: 'host1',
        text: 'Welcome back! Sanya, hiring managers keep saying resumes all look identical this year. What actually stands out?',
      },
      {
        id: 'turn-2',
        speakerSlot: 'host2',
        text: 'Honestly Dev, two live projects with clear numbers beat five pages of buzzwords every single time.',
      },
      {
        id: 'turn-3',
        speakerSlot: 'host1',
        text: 'Plus recording a crisp sixty-second walkthrough of what you built shows real confidence instantly.',
      },
      {
        id: 'turn-4',
        speakerSlot: 'host2',
        text: 'One hundred percent—show the work, keep the story simple, and let results speak first.',
      },
    ],
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchPodcastStatusApi(): Promise<{
  geminiConfigured: boolean;
  scriptModel: string;
  podcastTtsModel: string;
}> {
  const res = await fetchWithTimeout('/api/podcast/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function generatePodcastScriptApi(payload: {
  topicOrNotes: string;
  language: PodcastLanguage;
  showStyle: PodcastShowStyle;
  host1Name: string;
  host2Name: string;
  turnCount: number;
}): Promise<{
  episodeTitle: string;
  subtitle: string;
  turns: PodcastTurn[];
}> {
  const res = await fetchWithTimeout(
    '/api/podcast/generate-script',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}

export async function synthesizePodcastEpisodeApi(payload: {
  host1Name: string;
  host2Name: string;
  host1Voice: PodcastVoiceName;
  host2Voice: PodcastVoiceName;
  showStyle: PodcastShowStyle;
  turns: Array<{ speakerSlot: 'host1' | 'host2'; text: string }>;
}): Promise<{
  audioBase64: string;
  mimeType: 'audio/wav';
  durationSec: number;
}> {
  const res = await fetchWithTimeout(
    '/api/podcast/synthesize-episode',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    90000
  );
  return parseJsonOrThrow(res);
}
