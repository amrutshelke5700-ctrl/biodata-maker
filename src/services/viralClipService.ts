import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type ViralCaptionStyle = 'hormozi' | 'mrbeast-pop' | 'neon-box' | 'clean-creator';
export type ViralAspectLayout = '9:16-blur' | '9:16-zoom' | '4:5' | '1:1';

export interface ViralCaptionChunk {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  emphasisWord: string;
}

export interface ViralExtractedClip {
  id: string;
  title: string;
  hookHeadline: string;
  hookType: string;
  viralScore: number;
  whyItGoesViral: string;
  suggestedPlatform: string;
  startSec: number;
  endSec: number;
  captions: ViralCaptionChunk[];
}

export interface ViralClipStarterPreset {
  id: string;
  label: string;
  nicheFocus: string;
  durationSec: number;
  transcriptText: string;
  clips: ViralExtractedClip[];
}

export const VIRAL_CAPTION_STYLE_OPTIONS: Array<{
  id: ViralCaptionStyle;
  label: string;
  desc: string;
}> = [
  { id: 'hormozi', label: 'Bold Pop Impact', desc: 'Uppercase punch + gold highlight sweep' },
  { id: 'mrbeast-pop', label: 'Creator Bounce', desc: 'Elastic zoom-in + heavy outline' },
  { id: 'neon-box', label: 'Active Word Box', desc: 'Crisp indigo pill tracking spoken words' },
  { id: 'clean-creator', label: 'Minimal Studio', desc: 'Clean high-contrast sans caption card' },
];

export const VIRAL_ASPECT_OPTIONS: Array<{
  id: ViralAspectLayout;
  label: string;
  ratioHint: string;
}> = [
  { id: '9:16-blur', label: '9:16 Smart Blur', ratioHint: 'TikTok · Reels · Shorts' },
  { id: '9:16-zoom', label: '9:16 Center Fill', ratioHint: 'Full-screen vertical crop' },
  { id: '4:5', label: '4:5 Portrait Feed', ratioHint: 'Instagram · LinkedIn' },
  { id: '1:1', label: '1:1 Square Post', ratioHint: 'X · LinkedIn · Feed' },
];

export const VIRAL_CLIP_STARTERS: ViralClipStarterPreset[] = [
  {
    id: 'saas-founder-podcast',
    label: 'Podcast · $20M Growth Hook',
    nicheFocus: 'B2B SaaS Founder Podcast & LinkedIn/TikTok',
    durationSec: 12,
    transcriptText: `[00:00] Most founders think you need a massive ad budget to hit $10M ARR, but our biggest inflection point cost zero dollars.
[00:04] We took our top 10 onboarding calls, turned every objection into a 45-second TikTok clip, and embedded them directly inside our pricing page.
[00:08] Conversion jumped 38 percent in three weeks because buyers want proof from real operators, not polished agency decks.`,
    clips: [
      {
        id: 'viral-clip-1',
        title: 'Zero-Budget $10M ARR Secret',
        hookHeadline: 'Why Paid Ads Fail Early SaaS',
        hookType: 'Contrarian Hook',
        viralScore: 96,
        whyItGoesViral: 'Challenges expensive ad assumptions with a concrete $0 founder tactic in the first 3 seconds.',
        suggestedPlatform: 'TikTok · LinkedIn · Reels',
        startSec: 0,
        endSec: 4.5,
        captions: [
          {
            id: 'vcap-1-1',
            startSec: 0,
            endSec: 2.2,
            text: 'You do NOT need paid ads',
            emphasisWord: 'NOT',
          },
          {
            id: 'vcap-1-2',
            startSec: 2.2,
            endSec: 4.5,
            text: 'Our $10M ARR inflection cost $0.',
            emphasisWord: '$0.',
          },
        ],
      },
      {
        id: 'viral-clip-2',
        title: '38% Pricing Page Conversion Lift',
        hookHeadline: 'The 45-Second Pricing Page Hack',
        hookType: 'Tactical Playbook',
        viralScore: 93,
        whyItGoesViral: 'Specific 38% metric paired with an immediately reproducible growth experiment drives high saves.',
        suggestedPlatform: 'YouTube Shorts · Reels',
        startSec: 4.5,
        endSec: 11.5,
        captions: [
          {
            id: 'vcap-2-1',
            startSec: 0,
            endSec: 2.3,
            text: 'Record your top 10 sales objections',
            emphasisWord: 'objections',
          },
          {
            id: 'vcap-2-2',
            startSec: 2.3,
            endSec: 4.6,
            text: 'Put 45s clips on pricing pages',
            emphasisWord: 'pricing',
          },
          {
            id: 'vcap-2-3',
            startSec: 4.6,
            endSec: 7.0,
            text: 'Conversions jumped 38% in 3 weeks!',
            emphasisWord: '38%',
          },
        ],
      },
    ],
  },
  {
    id: 'ai-productivity-youtube',
    label: 'YouTube · 3-Second Hook Formula',
    nicheFocus: 'Creator Economy & Short-Form Editing',
    durationSec: 12,
    transcriptText: `[00:00] Ninety percent of viewers swipe away before second three if your first sentence starts with "Hey guys welcome back".
[00:05] Instead, open right in the middle of the tension: show the final outcome first, then reverse-engineer how you built it in 15 seconds.`,
    clips: [
      {
        id: 'viral-clip-1',
        title: 'Kill the Slow Intro Today',
        hookHeadline: 'Never Say "Hey Guys" on Shorts',
        hookType: 'Pattern Interrupt',
        viralScore: 95,
        whyItGoesViral: 'Calls out a universal creator mistake right at 0:00, triggering instant curiosity and retention.',
        suggestedPlatform: 'TikTok · YouTube Shorts',
        startSec: 0,
        endSec: 5.0,
        captions: [
          {
            id: 'vcap-1-1',
            startSec: 0,
            endSec: 2.5,
            text: '90% of viewers swipe away fast',
            emphasisWord: '90%',
          },
          {
            id: 'vcap-1-2',
            startSec: 2.5,
            endSec: 5.0,
            text: 'if you start with "Hey guys!"',
            emphasisWord: 'guys!"',
          },
        ],
      },
      {
        id: 'viral-clip-2',
        title: 'Start Inside the Payoff',
        hookHeadline: 'Show Result First, Process Second',
        hookType: 'Retention Framework',
        viralScore: 90,
        whyItGoesViral: 'Delivers an actionable editing rule creators can apply to their next upload immediately.',
        suggestedPlatform: 'Instagram Reels · Shorts',
        startSec: 5.0,
        endSec: 11.5,
        captions: [
          {
            id: 'vcap-2-1',
            startSec: 0,
            endSec: 3.1,
            text: 'Open inside the core tension',
            emphasisWord: 'tension',
          },
          {
            id: 'vcap-2-2',
            startSec: 3.1,
            endSec: 6.5,
            text: 'Show the final payoff in frame one.',
            emphasisWord: 'payoff',
          },
        ],
      },
    ],
  },
  {
    id: 'fitness-coach-reel',
    label: 'Coaching · High-Ticket Offer Clip',
    nicheFocus: 'Health, Career & Creator Coaching',
    durationSec: 11,
    transcriptText: `[00:00] Stop selling 12-week PDFs nobody finishes. Package one measurable 14-day transformation where clients see a win by day three.
[00:06] Fast wins create word-of-mouth referrals that outpace every cold DM script.`,
    clips: [
      {
        id: 'viral-clip-1',
        title: '14-Day Wins Beat 12-Week Courses',
        hookHeadline: 'Why Long Courses Have Low Completion',
        hookType: 'Value Bomb',
        viralScore: 92,
        whyItGoesViral: 'Strong opinion backed by a clear alternative makes coaches bookmark and share.',
        suggestedPlatform: 'Instagram Reels · TikTok',
        startSec: 0,
        endSec: 6.0,
        captions: [
          {
            id: 'vcap-1-1',
            startSec: 0,
            endSec: 2.8,
            text: 'Stop selling 12-week PDFs',
            emphasisWord: 'Stop',
          },
          {
            id: 'vcap-1-2',
            startSec: 2.8,
            endSec: 6.0,
            text: 'Give clients a win by DAY THREE.',
            emphasisWord: 'THREE.',
          },
        ],
      },
      {
        id: 'viral-clip-2',
        title: 'Referrals Beat Cold DMs',
        hookHeadline: 'Fast Wins Fuel Organic Referrals',
        hookType: 'Truth Bomb',
        viralScore: 88,
        whyItGoesViral: 'Short punchy close ideal for high-loop-rate Reels.',
        suggestedPlatform: 'TikTok · Reels',
        startSec: 6.0,
        endSec: 10.8,
        captions: [
          {
            id: 'vcap-2-1',
            startSec: 0,
            endSec: 2.4,
            text: 'Fast results create real referrals',
            emphasisWord: 'referrals',
          },
          {
            id: 'vcap-2-2',
            startSec: 2.4,
            endSec: 4.8,
            text: 'that beat every cold DM script.',
            emphasisWord: 'beat',
          },
        ],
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

export async function fetchViralClipStatusApi(): Promise<{
  geminiConfigured: boolean;
  transcribeModel: string;
  analysisModel: string;
}> {
  const res = await fetchWithTimeout('/api/viral-clips/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function extractViralClipsApi(payload: {
  audioBase64?: string;
  mimeType?: string;
  transcriptText?: string;
  durationSec: number;
  targetClipCount: number;
  nicheFocus?: string;
  captionStyle: ViralCaptionStyle;
}): Promise<{
  sourceTranscript: string;
  detectedTopic: string;
  clips: ViralExtractedClip[];
}> {
  const res = await fetchWithTimeout(
    '/api/viral-clips/extract',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}
