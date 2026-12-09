import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type StoryLanguage = 'mr' | 'hi' | 'en';
export type StoryGenre = 'moral' | 'folklore' | 'scifi' | 'kids' | 'motivation' | 'history';
export type StoryAspectRatio = '16:9' | '9:16' | '1:1';
export type StoryVoiceName = 'Charon' | 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir';
export type ArtSceneTheme =
  | 'village-dawn'
  | 'mountain-quest'
  | 'starry-night'
  | 'forest-mystic'
  | 'royal-fort'
  | 'city-dreams'
  | 'ocean-horizon'
  | 'festival-lights';
export type CameraMotionMode = 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
export type SlideTransitionMode = 'crossfade' | 'slide-left' | 'zoom-dissolve';
export type StoryMusicMood = 'calm' | 'inspiring' | 'dramatic' | 'upbeat';
export type StorySubtitleMode = 'cinema-subtitles' | 'chapter-and-subtitles' | 'none';

export interface StorySceneItem {
  sceneNumber: number;
  chapterTitle: string;
  narration: string;
  visualDirection: string;
  characterFocus: string;
  artScene: ArtSceneTheme;
  cameraMotion: CameraMotionMode;
  transition: SlideTransitionMode;
  skyTopHex: string;
  skyBottomHex: string;
  accentHex: string;
  durationSec: number;
  audioBase64?: string;
  audioMimeType?: 'audio/wav';
  customImageUrl?: string;
}

export interface StoryStoryboardPlan {
  storyTitle: string;
  logline: string;
  moralOrTakeaway: string;
  musicMood: StoryMusicMood;
  scenes: StorySceneItem[];
}

export const STORY_GENRE_OPTIONS: { id: StoryGenre; label: string }[] = [
  { id: 'moral', label: 'Moral Tale' },
  { id: 'folklore', label: 'Indian Folklore' },
  { id: 'kids', label: 'Kids Bedtime' },
  { id: 'motivation', label: 'Inspirational' },
  { id: 'history', label: 'Historical Epic' },
  { id: 'scifi', label: 'Sci-Fi Adventure' },
];

export const STORY_ART_SCENE_OPTIONS: { id: ArtSceneTheme; label: string }[] = [
  { id: 'village-dawn', label: 'Village Sunrise' },
  { id: 'mountain-quest', label: 'Mountain Quest' },
  { id: 'starry-night', label: 'Starry Night' },
  { id: 'forest-mystic', label: 'Mystic Forest' },
  { id: 'royal-fort', label: 'Sahyadri Fort' },
  { id: 'city-dreams', label: 'City Twilight' },
  { id: 'ocean-horizon', label: 'Ocean Horizon' },
  { id: 'festival-lights', label: 'Festival Diyas' },
];

export const STORY_VOICE_OPTIONS: {
  id: StoryVoiceName;
  label: string;
  desc: string;
}[] = [
  { id: 'Charon', label: 'Charon · Storyteller', desc: 'Deep, expressive audiobook voice' },
  { id: 'Kore', label: 'Kore · Warm & Gentle', desc: 'Soothing narrator for fables & kids' },
  { id: 'Zephyr', label: 'Zephyr · Calm', desc: 'Balanced calm documentary voice' },
  { id: 'Puck', label: 'Puck · Lively', desc: 'Bright adventurous pacing' },
  { id: 'Fenrir', label: 'Fenrir · Epic', desc: 'Dramatic historical voice' },
];

export interface StoryStarterPreset {
  id: string;
  label: string;
  language: StoryLanguage;
  genre: StoryGenre;
  prompt: string;
}

export const STORY_STARTER_PROMPTS: StoryStarterPreset[] = [
  {
    id: 'mr-sahyadri',
    label: 'सह्याद्रीतील धाडसी मावळा (मराठी)',
    language: 'mr',
    genre: 'history',
    prompt:
      'पावसाळ्याच्या रात्री सह्याद्रीच्या कड्यावर मशाल घेऊन किल्ल्याचा निरोप वेळेत पोहोचवणाऱ्या एका तरुण मावळ्याच्या धाडसाची आणि प्रामाणिकपणाची गोष्ट.',
  },
  {
    id: 'hi-lantern',
    label: 'मिट्टी का दीया और तूफ़ान (हिंदी)',
    language: 'hi',
    genre: 'moral',
    prompt:
      'एक छोटे से गाँव में तेज़ आंधी के बीच जलते हुए मिट्टी के दीये और एक बच्चे के अटूट हौसले की कहानी जो सबको उम्मीद की राह दिखाती है।',
  },
  {
    id: 'en-village-sky',
    label: 'The Girl Who Mapped the Stars (English)',
    language: 'en',
    genre: 'kids',
    prompt:
      'A curious young girl in a quiet mountain village builds a homemade telescope from old brass lenses and discovers a glowing comet right before the monsoon festival.',
  },
];

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    60000
  );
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

export async function generateStoryboardApi(params: {
  storyPrompt: string;
  language: StoryLanguage;
  genre: StoryGenre;
  sceneCount: 4 | 5 | 6 | 8;
}): Promise<StoryStoryboardPlan> {
  return postJson<StoryStoryboardPlan>('/api/story-video/generate-storyboard', params);
}

export async function generateStoryNarrationApi(params: {
  scenes: Array<{ sceneNumber: number; text: string }>;
  voiceName: StoryVoiceName;
  language: StoryLanguage;
  genre: StoryGenre;
}): Promise<{
  clips: Array<{
    sceneNumber: number;
    audioBase64: string;
    mimeType: 'audio/wav';
    durationSec: number;
  }>;
}> {
  return postJson('/api/story-video/generate-narration', params);
}
