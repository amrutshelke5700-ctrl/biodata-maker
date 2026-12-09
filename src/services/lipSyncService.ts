import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type LipSyncLanguage = 'mr' | 'hi' | 'en';
export type LipSyncVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
export type LipSyncDeliveryStyle = 'natural' | 'energetic' | 'news' | 'story';
export type LipSyncModelId = 'fal-ai/sadtalker' | 'fal-ai/latentsync' | 'fal-ai/sync-lipsync/v2';
export type LipSyncAspectRatio = '9:16' | '1:1' | '16:9';

export interface LipSyncSourceMedia {
  kind: 'image' | 'video';
  name: string;
  objectUrl: string;
  dataUrl: string;
  durationSec?: number;
}

export interface LipSyncAudioTrack {
  name: string;
  sourceType: 'upload' | 'tts' | 'recorded';
  objectUrl: string;
  dataUrl: string;
  durationSec: number;
}

export interface LipSyncStarterPreset {
  id: string;
  label: string;
  language: LipSyncLanguage;
  voiceName: LipSyncVoiceName;
  deliveryStyle: LipSyncDeliveryStyle;
  scriptText: string;
}

export const LIP_SYNC_STARTERS: LipSyncStarterPreset[] = [
  {
    id: 'mr-reel-welcome',
    label: 'मराठी रील परिचय (Marathi Welcome)',
    language: 'mr',
    voiceName: 'Kore',
    deliveryStyle: 'energetic',
    scriptText:
      'नमस्कार मंडळी! आज आपण अशा एका भन्नाट एआय टूलबद्दल जाणून घेणार आहोत जे तुमचा वेळ आणि काम दोन्ही निम्म्याने वाचवेल. शेवटपर्यंत नक्की पहा!',
  },
  {
    id: 'hi-product-pitch',
    label: 'हिंदी प्रोडक्ट प्रोमो (Hindi Pitch)',
    language: 'hi',
    voiceName: 'Puck',
    deliveryStyle: 'energetic',
    scriptText:
      'नमस्ते दोस्तों! अगर आप अपने बिजनेस के लिए रोज़ नए वीडियो बनाना चाहते हैं, तो सिर्फ अपनी फोटो और आवाज़ से कुछ ही सेकंड में बोलता हुआ वीडियो तैयार करें।',
  },
  {
    id: 'en-founder-update',
    label: 'English Creator / Studio Intro',
    language: 'en',
    voiceName: 'Zephyr',
    deliveryStyle: 'natural',
    scriptText:
      'Hey everyone! Welcome back to the studio. Today I am turning a single portrait into a crisp talking video with synced studio audio in seconds.',
  },
];

export const LIP_SYNC_VOICE_OPTIONS: { id: LipSyncVoiceName; label: string }[] = [
  { id: 'Kore', label: 'Kore · Warm Presenter' },
  { id: 'Puck', label: 'Puck · Energetic Creator' },
  { id: 'Zephyr', label: 'Zephyr · Friendly Conversational' },
  { id: 'Charon', label: 'Charon · Deep News Anchor' },
  { id: 'Fenrir', label: 'Fenrir · Bold Narrator' },
];

export const LIP_SYNC_MODEL_OPTIONS: {
  id: LipSyncModelId;
  label: string;
  bestFor: 'image' | 'video';
  desc: string;
}[] = [
  {
    id: 'fal-ai/sadtalker',
    label: 'SadTalker Portrait AI',
    bestFor: 'image',
    desc: 'Animates a still portrait photo with natural head movement & lip sync',
  },
  {
    id: 'fal-ai/sync-lipsync/v2',
    label: 'Sync Lipsync v2',
    bestFor: 'video',
    desc: 'High-accuracy mouth & jaw alignment on portrait video clips',
  },
  {
    id: 'fal-ai/latentsync',
    label: 'LatentSync Video AI',
    bestFor: 'video',
    desc: 'Smooth temporal video-to-audio dubbing & lip synchronization',
  },
];

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export async function processPortraitUpload(file: File): Promise<LipSyncSourceMedia> {
  const isVideo = file.type.startsWith('video/');
  const objectUrl = URL.createObjectURL(file);

  try {
    if (isVideo) {
      if (file.size > 11 * 1024 * 1024) {
        throw new Error('Portrait video must be under 11 MB for cloud/browser lip sync.');
      }
      const durationSec = await new Promise<number>((resolve) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => resolve(video.duration || 5);
        video.onerror = () => resolve(5);
        video.src = objectUrl;
      });
      const dataUrl = await readFileAsDataUrl(file);
      return {
        kind: 'video',
        name: file.name,
        objectUrl,
        dataUrl,
        durationSec,
      };
    }

    // Normalize image via canvas to clean JPEG capped at 1024px
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to load portrait "${file.name}".`));
      el.src = objectUrl;
    });

    const maxEdge = 1024;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(2, Math.round((img.naturalWidth || 720) * scale));
    const h = Math.max(2, Math.round((img.naturalHeight || 720) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to process portrait image.');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    );
    URL.revokeObjectURL(objectUrl);
    const cleanUrl = blob ? URL.createObjectURL(blob) : dataUrl;

    return {
      kind: 'image',
      name: file.name,
      objectUrl: cleanUrl,
      dataUrl,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function processAudioUpload(
  file: File,
  sourceType: 'upload' | 'recorded' = 'upload'
): Promise<LipSyncAudioTrack> {
  if (file.size > 11 * 1024 * 1024) {
    throw new Error('Audio file must be under 11 MB.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const durationSec = await new Promise<number>((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.onloadedmetadata = () =>
        resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 4);
      audio.onerror = () => resolve(4);
      audio.src = objectUrl;
    });
    const dataUrl = await readFileAsDataUrl(file);
    return {
      name: file.name,
      sourceType,
      objectUrl,
      dataUrl,
      durationSec: Math.max(1, durationSec),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function fetchLipSyncStatusApi(): Promise<{
  falConfigured: boolean;
  geminiConfigured: boolean;
}> {
  const resp = await fetchWithTimeout('/api/lip-sync/status', {}, 8000);
  if (!resp.ok) return { falConfigured: false, geminiConfigured: false };
  return (await resp.json()) as { falConfigured: boolean; geminiConfigured: boolean };
}

export async function synthesizeLipSyncAudioApi(
  payload: {
    scriptText: string;
    language: LipSyncLanguage;
    voiceName: LipSyncVoiceName;
    deliveryStyle: LipSyncDeliveryStyle;
  },
  signal?: AbortSignal
): Promise<LipSyncAudioTrack> {
  const resp = await fetchWithTimeout(
    '/api/lip-sync/tts-audio',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    audioBase64?: string;
    mimeType?: string;
    durationSec?: number;
    error?: string;
  };

  if (!resp.ok || !data.audioBase64) {
    throw new Error(data.error || `Speech synthesis failed (HTTP ${resp.status}).`);
  }

  const mimeType = data.mimeType || 'audio/wav';
  const dataUrl = `data:${mimeType};base64,${data.audioBase64}`;
  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);

  return {
    name: `ai-voice-${payload.voiceName.toLowerCase()}.wav`,
    sourceType: 'tts',
    objectUrl,
    dataUrl,
    durationSec: Math.max(1.5, data.durationSec || 4),
  };
}

export interface LipSyncSubmitResult {
  mode: 'fal' | 'browser-preview';
  modelId: LipSyncModelId;
  requestId?: string;
  message?: string;
}

export async function submitLipSyncJobApi(
  payload: {
    sourceKind: 'image' | 'video';
    sourceDataUrl?: string;
    sourceUrl?: string;
    audioDataUrl?: string;
    audioUrl?: string;
    modelId: LipSyncModelId;
    stillMode?: boolean;
    syncMode?: 'cut_off' | 'loop' | 'bounce';
  },
  signal?: AbortSignal
): Promise<LipSyncSubmitResult> {
  const resp = await fetchWithTimeout(
    '/api/lip-sync/submit',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    60000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    mode?: 'fal' | 'browser-preview';
    modelId?: LipSyncModelId;
    requestId?: string;
    message?: string;
    error?: string;
  };

  if (!resp.ok) {
    throw new Error(data.error || `Lip Sync submission failed (HTTP ${resp.status}).`);
  }

  return {
    mode: data.mode || 'browser-preview',
    modelId: data.modelId || payload.modelId,
    requestId: data.requestId,
    message: data.message,
  };
}

export async function pollLipSyncJobApi(
  modelId: LipSyncModelId,
  requestId: string,
  signal?: AbortSignal
): Promise<{
  status: string;
  queuePosition?: number;
  videoUrl?: string;
  fileSizeBytes?: number;
}> {
  const resp = await fetchWithTimeout(
    '/api/lip-sync/poll',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelId, requestId }),
      signal,
    },
    25000
  );

  const data = (await resp.json().catch(() => ({}))) as {
    status?: string;
    queuePosition?: number;
    videoUrl?: string;
    fileSizeBytes?: number;
    error?: string;
  };

  if (!resp.ok) {
    throw new Error(data.error || `Lip Sync polling failed (HTTP ${resp.status}).`);
  }

  return {
    status: data.status || 'IN_PROGRESS',
    queuePosition: data.queuePosition,
    videoUrl: data.videoUrl,
    fileSizeBytes: data.fileSizeBytes,
  };
}
