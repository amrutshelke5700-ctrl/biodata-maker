import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type MusicGenreId =
  | 'lofi-chill'
  | 'cinematic-epic'
  | 'indian-fusion'
  | 'upbeat-reels'
  | 'ambient-focus'
  | 'corporate-clean';

export type MusicLeadSynthId =
  | 'warm-piano'
  | 'plucked-sitar'
  | 'ambient-pad'
  | 'retro-synth'
  | 'acoustic-pluck';

export type MusicVisualizerThemeId = 'midnight-vinyl' | 'saffron-raga' | 'neon-pulse';
export type MusicAspectRatio = '16:9' | '9:16' | '1:1';

export interface MusicArrangementSpec {
  trackTitle: string;
  moodSummary: string;
  musicalKey: string;
  bpm: number;
  rootMidi: number;
  scaleIntervals: number[];
  chordRoots: number[];
  melodySteps: number[];
  bassSteps: number[];
  leadSynth: MusicLeadSynthId;
  drumStyle: MusicGenreId;
  productionNotes: string;
}

export interface MusicStemLevels {
  melody: number; // 0..1
  chords: number; // 0..1
  bass: number; // 0..1
  drums: number; // 0..1
}

export interface MusicStarterPreset {
  id: string;
  label: string;
  genre: MusicGenreId;
  prompt: string;
  spec: MusicArrangementSpec;
}

export const MUSIC_GENRE_OPTIONS: Array<{ id: MusicGenreId; label: string }> = [
  { id: 'lofi-chill', label: 'Lo-Fi Chill' },
  { id: 'cinematic-epic', label: 'Cinematic Epic' },
  { id: 'indian-fusion', label: 'Indian Raga Fusion' },
  { id: 'upbeat-reels', label: 'Upbeat Reels / Pop' },
  { id: 'ambient-focus', label: 'Calm Ambient Study' },
  { id: 'corporate-clean', label: 'Corporate & Tech Promo' },
];

export const MUSIC_LEAD_OPTIONS: Array<{ id: MusicLeadSynthId; label: string }> = [
  { id: 'warm-piano', label: 'Warm Electric Piano' },
  { id: 'plucked-sitar', label: 'Plucked Sitar / Strings' },
  { id: 'ambient-pad', label: 'Dreamy Warm Pad' },
  { id: 'retro-synth', label: 'Bright Synth Bell' },
  { id: 'acoustic-pluck', label: 'Acoustic Pluck' },
];

export const MUSIC_VISUAL_THEMES: Array<{
  id: MusicVisualizerThemeId;
  label: string;
  chipBg: string;
}> = [
  { id: 'midnight-vinyl', label: 'Midnight Vinyl', chipBg: 'from-slate-900 to-indigo-950' },
  { id: 'saffron-raga', label: 'Saffron Raga', chipBg: 'from-stone-900 to-amber-950' },
  { id: 'neon-pulse', label: 'Neon Reels Pulse', chipBg: 'from-slate-950 to-fuchsia-950' },
];

export const MUSIC_STARTERS: MusicStarterPreset[] = [
  {
    id: 'lofi-monsoon-chai',
    label: 'Lo-Fi Monsoon Chai',
    genre: 'lofi-chill',
    prompt:
      'Cozy monsoon evening in Pune with warm dusty Rhodes chords, mellow beat, and relaxing study lo-fi vibe for YouTube vlogs.',
    spec: {
      trackTitle: 'Monsoon Chai Lo-Fi',
      moodSummary: 'Warm dusty Rhodes keys & mellow evening groove',
      musicalKey: 'D Dorian',
      bpm: 80,
      rootMidi: 50,
      scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
      chordRoots: [0, -2, -5, -7],
      melodySteps: [2, -1, 4, 3, 2, -1, 0, -1, 4, -1, 6, 5, 4, -1, 2, -1],
      bassSteps: [0, -1, -1, 0, -1, -1, 1, -1, 0, -1, -1, 1, -1, -1, 0, -1],
      leadSynth: 'warm-piano',
      drumStyle: 'lofi-chill',
      productionNotes:
        'Laid-back 80 BPM pocket with Rhodes triad swells, soft sub bass, and warm dusty percussion.',
    },
  },
  {
    id: 'indian-yaman-sunrise',
    label: 'Festive Sitar & Dhol',
    genre: 'indian-fusion',
    prompt:
      'Joyful Indian wedding & festive vlog score inspired by Raga Yaman with plucked sitar melody, rich tanpura warmth, and energetic rhythm.',
    spec: {
      trackTitle: 'Yaman Sunrise Groove',
      moodSummary: 'Plucked sitar motif with uplifting Indian fusion rhythm',
      musicalKey: 'C Yaman (Lydian)',
      bpm: 104,
      rootMidi: 60,
      scaleIntervals: [0, 2, 4, 6, 7, 9, 11],
      chordRoots: [0, 2, 7, 0],
      melodySteps: [0, 2, 3, 4, 6, -1, 4, 3, 2, 4, 6, 7, 6, 4, 2, -1],
      bassSteps: [0, -1, 1, -1, 0, -1, 2, -1, 0, -1, 1, -1, 0, 1, 0, -1],
      leadSynth: 'plucked-sitar',
      drumStyle: 'indian-fusion',
      productionNotes:
        'Lydian #4 brightness paired with resonant plucked sitar and celebratory percussive drive.',
    },
  },
  {
    id: 'cinematic-sahyadri-rise',
    label: 'Cinematic Film Rise',
    genre: 'cinematic-epic',
    prompt:
      'Inspiring cinematic documentary & drone reveal over misty hills with soaring brassy pad chords and driving orchestral pulse.',
    spec: {
      trackTitle: 'Sahyadri Horizon Score',
      moodSummary: 'Wide atmospheric film chords & driving cinematic pulse',
      musicalKey: 'A Minor',
      bpm: 94,
      rootMidi: 57,
      scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
      chordRoots: [0, -4, -2, -5],
      melodySteps: [0, -1, 4, -1, 3, 2, 0, -1, 4, -1, 7, -1, 6, 4, 3, -1],
      bassSteps: [0, 0, -1, 0, 1, -1, 0, -1, 0, 0, -1, 1, 2, -1, 1, -1],
      leadSynth: 'ambient-pad',
      drumStyle: 'cinematic-pulse' as MusicGenreId,
      productionNotes:
        'Deep octave sub foundation, slow-blooming minor harmonies, and steady rhythmic tension.',
    },
  },
  {
    id: 'upbeat-reels-launch',
    label: 'Upbeat Reels & Ads',
    genre: 'upbeat-reels',
    prompt:
      'Catchy, modern upbeat synth groove for Instagram Reels product launches, tech demos, and high-energy startup promos.',
    spec: {
      trackTitle: 'Creator Spark Beat',
      moodSummary: 'Crisp upbeat synth hooks built for 15–30s Reels & ads',
      musicalKey: 'F Major',
      bpm: 120,
      rootMidi: 53,
      scaleIntervals: [0, 2, 4, 5, 7, 9],
      chordRoots: [0, 7, 9, 5],
      melodySteps: [0, 2, 4, -1, 5, 4, 2, -1, 4, 5, 7, -1, 5, 4, 2, 0],
      bassSteps: [0, -1, 2, -1, 0, -1, 1, -1, 0, -1, 2, -1, 1, 0, 2, -1],
      leadSynth: 'retro-synth',
      drumStyle: 'upbeat-reels',
      productionNotes:
        'Tight 120 BPM four-on-the-floor kick, bouncy octave bassline, and bright synth bell topline.',
    },
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchMusicStatusApi(): Promise<{
  geminiConfigured: boolean;
  composerModel: string;
}> {
  const res = await fetchWithTimeout('/api/music/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function composeMusicArrangementApi(payload: {
  prompt: string;
  genre: MusicGenreId;
  language: 'en' | 'mr' | 'hi';
  durationSec: number;
  bpmHint?: number;
}): Promise<MusicArrangementSpec> {
  const res = await fetchWithTimeout(
    '/api/music/compose',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}
