import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import {
  PodcastAspectRatio,
  PodcastThemeId,
  PodcastTurn,
} from '../services/podcastStudioService';

export function base64WavToBlob(base64: string): Blob {
  const clean = base64.replace(/^data:[^;]+;base64,/i, '').trim();
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'audio/wav' });
}

export function getPodcastCanvasSize(
  aspectRatio: PodcastAspectRatio,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const isHd = quality === '1080p';
  if (aspectRatio === '9:16') {
    return isHd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  if (aspectRatio === '1:1') {
    return isHd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
  }
  return isHd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function estimateActiveTurn(
  turns: PodcastTurn[],
  timeSec: number,
  totalDurationSec: number
): PodcastTurn | null {
  if (turns.length === 0) return null;
  const safeTotal = Math.max(1, totalDurationSec);
  const weights = turns.map((t) => Math.max(8, t.text.length));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const targetRatio = Math.max(0, Math.min(0.9999, timeSec / safeTotal));
  let cumulative = 0;
  for (let i = 0; i < turns.length; i++) {
    cumulative += weights[i] / totalWeight;
    if (targetRatio <= cumulative) return turns[i];
  }
  return turns[turns.length - 1];
}

const THEME_PALETTES: Record<
  PodcastThemeId,
  { bgTop: string; bgMid: string; bgBottom: string; accent: string; accentSoft: string }
> = {
  'midnight-indigo': {
    bgTop: '#090D1F',
    bgMid: '#171C44',
    bgBottom: '#1E1B4B',
    accent: '#FF6B00',
    accentSoft: 'rgba(99, 102, 241, 0.35)',
  },
  'saffron-studio': {
    bgTop: '#160D08',
    bgMid: '#361A0B',
    bgBottom: '#1C1917',
    accent: '#FB923C',
    accentSoft: 'rgba(251, 146, 60, 0.3)',
  },
  'emerald-air': {
    bgTop: '#051412',
    bgMid: '#0A2E28',
    bgBottom: '#0F172A',
    accent: '#34D399',
    accentSoft: 'rgba(16, 185, 129, 0.28)',
  },
};

export function renderPodcastAudiogramFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  totalDurationSec: number;
  episodeTitle: string;
  subtitle: string;
  host1Name: string;
  host2Name: string;
  turns: PodcastTurn[];
  themeId: PodcastThemeId;
  showCaptions: boolean;
}): void {
  const {
    ctx,
    width,
    height,
    timeSec,
    totalDurationSec,
    episodeTitle,
    subtitle,
    host1Name,
    host2Name,
    turns,
    themeId,
    showCaptions,
  } = params;

  const palette = THEME_PALETTES[themeId] || THEME_PALETTES['midnight-indigo'];
  const shortEdge = Math.min(width, height);
  const s = shortEdge / 720;

  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, palette.bgTop);
  bg.addColorStop(0.55, palette.bgMid);
  bg.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    20,
    width * 0.5,
    height * 0.44,
    shortEdge * 0.65
  );
  glow.addColorStop(0, palette.accentSoft);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Header Show Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  const titleFont = Math.max(20, Math.round(32 * s));
  ctx.font = `800 ${titleFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
  const titleLines = wrapLines(ctx, episodeTitle || 'AI Podcast Studio', width * 0.84).slice(0, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, height * 0.14 + idx * (titleFont * 1.25), width * 0.88);
  });

  if (subtitle.trim()) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.font = `600 ${Math.max(13, Math.round(18 * s))}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(subtitle.trim().slice(0, 64), width / 2, height * 0.23, width * 0.84);
  }

  const activeTurn = estimateActiveTurn(turns, timeSec, totalDurationSec);
  const activeHost = activeTurn?.speakerSlot || 'host1';

  // Dual Host Disc Indicators
  const cardSpread = Math.min(width * 0.25, 220 * s);
  const hostsY = height * 0.39;
  const avatarR = Math.round(44 * s);

  const drawHostBadge = (cx: number, name: string, isSpeaking: boolean, color: string) => {
    ctx.save();
    if (isSpeaking) {
      const pulseR = avatarR + (10 + Math.sin(timeSec * 8) * 5) * s;
      ctx.beginPath();
      ctx.arc(cx, hostsY, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = Math.max(2, 4 * s);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, hostsY, avatarR, 0, Math.PI * 2);
    ctx.fillStyle = isSpeaking ? color : 'rgba(255,255,255,0.12)';
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(28 * s)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText((name[0] || 'H').toUpperCase(), cx, hostsY + 1);

    ctx.font = `700 ${Math.round(17 * s)}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isSpeaking ? '#FFFFFF' : 'rgba(203, 213, 225, 0.7)';
    ctx.fillText(name.slice(0, 16), cx, hostsY + avatarR + 24 * s);
    ctx.restore();
  };

  drawHostBadge(width / 2 - cardSpread, host1Name || 'Host 1', activeHost === 'host1', '#2563EB');
  drawHostBadge(width / 2 + cardSpread, host2Name || 'Host 2', activeHost === 'host2', '#EA580C');

  // Dynamic Center Equalizer Waveform
  const barCount = 32;
  const waveW = width * 0.74;
  const barStep = waveW / barCount;
  const waveY = height * 0.59;
  for (let b = 0; b < barCount; b++) {
    const distCenter = 1 - Math.abs(b - barCount / 2) / (barCount / 2);
    const waveAmp =
      (14 + Math.abs(Math.sin(timeSec * 7.5 + b * 0.55) * Math.cos(timeSec * 3.1 + b * 0.3)) * 84 * (0.45 + 0.55 * distCenter)) *
      s;
    ctx.fillStyle = b % 3 === 0 ? palette.accent : 'rgba(226, 232, 240, 0.52)';
    drawRoundedRectPath(
      ctx,
      (width - waveW) / 2 + b * barStep + 2,
      waveY - waveAmp / 2,
      Math.max(4, barStep - 6),
      waveAmp,
      4 * s
    );
    ctx.fill();
  }

  // Live Active Dialogue Caption
  if (showCaptions && activeTurn && activeTurn.text.trim()) {
    const capFont = Math.max(15, Math.round(23 * s));
    ctx.save();
    ctx.font = `700 ${capFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    const speakerLabel = activeHost === 'host2' ? host2Name : host1Name;
    const capLines = wrapLines(ctx, `${speakerLabel}: ${activeTurn.text}`, width * 0.8).slice(0, 3);
    const lineH = capFont * 1.35;
    const boxW = width * 0.88;
    const boxH = capLines.length * lineH + 28 * s;
    const boxY = height * 0.8;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
    drawRoundedRectPath(ctx, width / 2 - boxW / 2, boxY - boxH / 2, boxW, boxH, 16 * s);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    const startY = boxY - boxH / 2 + 14 * s + lineH / 2;
    capLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineH, width * 0.82);
    });
    ctx.restore();
  }

  // Progress bar along bottom
  const pct = Math.max(0, Math.min(1, timeSec / Math.max(1, totalDurationSec)));
  const barH = Math.max(4, Math.round(6 * s));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(0, height - barH, width, barH);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, height - barH, width * pct, barH);

  ctx.restore();
}

async function decodeAndResampleWavToStereo48k(audioBase64: string): Promise<AudioBuffer> {
  const blob = base64WavToBlob(audioBase64);
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) throw new Error('Web Audio API is unavailable in this browser.');
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
    const offline = new OfflineAudioContext(
      2,
      Math.max(48000, Math.ceil(decoded.duration * 48000)),
      48000
    );
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    return await offline.startRendering();
  } finally {
    ctx.close().catch(() => undefined);
  }
}

async function findSupportedH264Codec(
  width: number,
  height: number,
  fps: number
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const codec of ['avc1.640028', 'avc1.4D4028', 'avc1.42E01F', 'avc1.42001E']) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: 2_800_000,
        framerate: fps,
      });
      if (check.supported) return codec;
    } catch {
      // continue
    }
  }
  return null;
}

export async function exportPodcastAudiogramMp4(params: {
  audioBase64: string;
  aspectRatio: PodcastAspectRatio;
  quality: '720p' | '1080p';
  episodeTitle: string;
  subtitle: string;
  host1Name: string;
  host2Name: string;
  turns: PodcastTurn[];
  themeId: PodcastThemeId;
  showCaptions: boolean;
  onProgress: (percent: number, stage: string) => void;
  signal?: AbortSignal;
}): Promise<{
  blob: Blob;
  extension: 'mp4' | 'webm';
  width: number;
  height: number;
}> {
  const {
    audioBase64,
    aspectRatio,
    quality,
    episodeTitle,
    subtitle,
    host1Name,
    host2Name,
    turns,
    themeId,
    showCaptions,
    onProgress,
    signal,
  } = params;

  onProgress(8, 'Preparing stereo podcast audio...');
  const audioBuffer = await decodeAndResampleWavToStereo48k(audioBase64);
  const safeDuration = Math.max(2, Math.min(300, audioBuffer.duration));
  const fps = 24;
  const { width, height } = getPodcastCanvasSize(aspectRatio, quality);
  const avcCodec = await findSupportedH264Codec(width, height, fps);

  if (avcCodec && typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to initialize export canvas.');

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height, frameRate: fps },
      audio: { codec: 'aac', numberOfChannels: 2, sampleRate: audioBuffer.sampleRate },
      fastStart: 'in-memory',
    });

    const vEnc = new VideoEncoder({
      output: (c, m) => muxer.addVideoChunk(c, m),
      error: () => undefined,
    });
    vEnc.configure({
      codec: avcCodec,
      width,
      height,
      bitrate: quality === '1080p' ? 4_200_000 : 2_500_000,
      framerate: fps,
    });

    let aEnc: AudioEncoder | null = null;
    if (typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
      try {
        aEnc = new AudioEncoder({
          output: (c, m) => muxer.addAudioChunk(c, m),
          error: () => undefined,
        });
        aEnc.configure({
          codec: 'mp4a.40.2',
          numberOfChannels: 2,
          sampleRate: audioBuffer.sampleRate,
          bitrate: 128_000,
        });
      } catch {
        aEnc = null;
      }
    }

    const totalFrames = Math.max(1, Math.round(safeDuration * fps));
    for (let i = 0; i < totalFrames; i++) {
      if (signal?.aborted) {
        vEnc.close();
        aEnc?.close();
        throw new DOMException('Export cancelled', 'AbortError');
      }
      const t = i / fps;
      renderPodcastAudiogramFrame({
        ctx,
        width,
        height,
        timeSec: t,
        totalDurationSec: safeDuration,
        episodeTitle,
        subtitle,
        host1Name,
        host2Name,
        turns,
        themeId,
        showCaptions,
      });

      while (vEnc.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 12));
      }

      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(t * 1_000_000),
        duration: Math.round((1 / fps) * 1_000_000),
      });
      vEnc.encode(frame, { keyFrame: i % fps === 0 });
      frame.close();

      if (i % 4 === 0 || i === totalFrames - 1) {
        const pct = Math.min(88, Math.round(14 + ((i + 1) / totalFrames) * 74));
        onProgress(pct, `Rendering audiogram (${i + 1}/${totalFrames} frames)...`);
      }
    }

    if (aEnc) {
      onProgress(92, 'Muxing podcast stereo audio...');
      const ch0 = audioBuffer.getChannelData(0);
      const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
      const maxSamples = Math.min(
        audioBuffer.length,
        Math.floor(safeDuration * audioBuffer.sampleRate)
      );
      const chunkFrames = 4096;
      for (let off = 0; off < maxSamples; off += chunkFrames) {
        const count = Math.min(chunkFrames, maxSamples - off);
        const planar = new Float32Array(count * 2);
        planar.set(ch0.subarray(off, off + count), 0);
        planar.set(ch1.subarray(off, off + count), count);
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: audioBuffer.sampleRate,
          numberOfFrames: count,
          numberOfChannels: 2,
          timestamp: Math.round((off / audioBuffer.sampleRate) * 1_000_000),
          data: planar,
        });
        aEnc.encode(ad);
        ad.close();
      }
      await aEnc.flush();
      aEnc.close();
    }

    onProgress(97, 'Finalizing audiogram MP4...');
    await vEnc.flush();
    vEnc.close();
    muxer.finalize();
    onProgress(100, 'Audiogram MP4 ready!');
    return {
      blob: new Blob([target.buffer], { type: 'video/mp4' }),
      extension: 'mp4',
      width,
      height,
    };
  }

  // Fallback MediaRecorder
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Unable to initialize export canvas.');

  const videoStream = canvas.captureStream(24);
  const liveAudioCtx = new AudioContext();
  const dest = liveAudioCtx.createMediaStreamDestination();
  const src = liveAudioCtx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(dest);

  const combined = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const mime =
    ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
      (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
    ) || 'video/webm';

  const recorder = new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 2_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise((resolve, reject) => {
    let stopped = false;
    const startMs = performance.now();
    let raf = 0;

    recorder.onstop = () => {
      if (raf) cancelAnimationFrame(raf);
      try {
        src.stop();
      } catch {
        // ignore
      }
      liveAudioCtx.close().catch(() => undefined);
      onProgress(100, 'Audiogram video ready!');
      resolve({
        blob: new Blob(chunks, { type: mime }),
        extension: mime.includes('mp4') ? 'mp4' : 'webm',
        width,
        height,
      });
    };

    recorder.onerror = () => {
      liveAudioCtx.close().catch(() => undefined);
      reject(new Error('Browser video recording failed.'));
    };

    recorder.start(150);
    src.start(0);

    const step = () => {
      if (stopped) return;
      const elapsed = (performance.now() - startMs) / 1000;
      renderPodcastAudiogramFrame({
        ctx,
        width,
        height,
        timeSec: Math.min(safeDuration, elapsed),
        totalDurationSec: safeDuration,
        episodeTitle,
        subtitle,
        host1Name,
        host2Name,
        turns,
        themeId,
        showCaptions,
      });
      onProgress(
        Math.min(97, Math.round(14 + (elapsed / safeDuration) * 83)),
        `Recording ${elapsed.toFixed(1)}s / ${safeDuration.toFixed(1)}s...`
      );
      if (elapsed >= safeDuration) {
        stopped = true;
        recorder.stop();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  });
}
