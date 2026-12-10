import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type {
  CaptionStyleMode,
  FacelessAspectRatio,
  FacelessSceneItem,
  MusicMood,
} from '../services/facelessVideoService';

export interface FacelessExportProgress {
  percent: number;
  stage: string;
}

export interface FacelessExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
}

export function getFacelessCanvasSize(
  aspectRatio: FacelessAspectRatio,
  quality: '720p' | '1080p' = '720p'
): { width: number; height: number } {
  const hd = quality === '1080p';
  if (aspectRatio === '9:16') {
    return hd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  if (aspectRatio === '16:9') {
    return hd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  return hd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(250, 204, 21, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function splitNarrationIntoChunks(narration: string): string[][] {
  const words = narration.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunkSize = words.length <= 5 ? words.length : 4;
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }
  return chunks;
}

function drawSubtleParticleFallback(
  ctx: CanvasRenderingContext2D,
  scene: FacelessSceneItem,
  width: number,
  height: number,
  progress: number,
  t: number
): void {
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;
  const accent = scene.accentColor || '#FACC15';

  // Animated diagonal cinematic gradient backdrop
  const shiftX = Math.sin(t * 0.45) * width * 0.14;
  const shiftY = Math.cos(t * 0.35) * height * 0.08;
  const grad = ctx.createLinearGradient(
    shiftX,
    shiftY,
    width * 0.85 - shiftX * 0.5,
    height - shiftY * 0.5
  );
  grad.addColorStop(0, scene.palettePrimary || '#09123B');
  grad.addColorStop(0.52, scene.paletteSecondary || '#312E81');
  grad.addColorStop(1, '#050814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft atmospheric glow washes
  for (let i = 0; i < 4; i++) {
    const gx = width * (0.2 + ((i * 0.27) % 0.65)) + Math.sin(t * 0.6 + i * 1.7) * 42 * scale;
    const gy = height * (0.22 + ((i * 0.21) % 0.58)) + Math.cos(t * 0.5 + i * 1.3) * 34 * scale;
    const gr = (150 + (i % 2) * 80) * scale;
    const aura = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    aura.addColorStop(0, hexToRgba(accent, 0.14));
    aura.addColorStop(0.55, hexToRgba(scene.paletteSecondary || '#4C1D95', 0.08));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle floating light particles drifting upward
  const particleCount = 26;
  for (let p = 0; p < particleCount; p++) {
    const seed = (p + 1) * 97.31 + scene.sceneNumber * 19.7;
    const baseX = ((Math.sin(seed) * 0.5 + 0.5) * 0.92 + 0.04) * width;
    const baseY = (Math.cos(seed * 1.3) * 0.5 + 0.5) * height;
    const speed = 18 + (p % 5) * 9;
    const px = baseX + Math.sin(t * 0.9 + p) * 14 * scale;
    const py = ((baseY - t * speed * scale - progress * 40 * scale) % height + height) % height;
    const radius = (1.6 + (p % 4) * 1.1) * scale;
    const alpha = 0.18 + (Math.sin(t * 2.2 + p * 1.1) * 0.5 + 0.5) * 0.34;

    ctx.fillStyle = p % 3 === 0 ? hexToRgba(accent, alpha) : `rgba(255, 255, 255, ${alpha * 0.85})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark bottom vignette for crisp caption legibility
  const vignette = ctx.createLinearGradient(0, height * 0.45, 0, height);
  vignette.addColorStop(0, 'rgba(4, 7, 18, 0)');
  vignette.addColorStop(0.65, 'rgba(4, 7, 18, 0.52)');
  vignette.addColorStop(1, 'rgba(4, 7, 18, 0.88)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, height * 0.45, width, height * 0.55);
}

export function renderFacelessSceneFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: FacelessSceneItem;
  sceneIndex: number;
  totalScenes: number;
  sceneLocalTimeSec: number;
  sceneDurationSec: number;
  captionStyle: CaptionStyleMode;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    scene,
    sceneIndex,
    totalScenes,
    sceneLocalTimeSec,
    sceneDurationSec,
    captionStyle,
    loadedImages,
  } = params;

  const progress = Math.max(0, Math.min(1, sceneLocalTimeSec / Math.max(0.2, sceneDurationSec)));
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  ctx.save();

  const sceneImageUrl =
    scene.customImageUrl || scene.pollinationsImageUrl || scene.pollinationsRemoteUrl;
  const customImg = sceneImageUrl ? loadedImages.get(sceneImageUrl) : undefined;
  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
    // Full-bleed cover fit + smooth slow Ken Burns zoom-in animation
    const iw = customImg.naturalWidth;
    const ih = customImg.naturalHeight;
    const smoothEase = progress * progress * (3 - 2 * progress);
    const kenBurnsScale = 1.02 + smoothEase * 0.11;
    const coverScale = Math.max(width / iw, height / ih) * kenBurnsScale;
    const drawW = iw * coverScale;
    const drawH = ih * coverScale;
    const driftX = (sceneIndex % 2 === 0 ? 1 : -1) * (smoothEase - 0.5) * width * 0.032;
    const driftY = (0.5 - smoothEase) * height * 0.02;
    ctx.drawImage(
      customImg,
      (width - drawW) / 2 + driftX,
      (height - drawH) / 2 + driftY,
      drawW,
      drawH
    );

    // Subtle top gradient for progress bars & headline + rich dark bottom vignette for 100% readable white/yellow captions
    const topVignette = ctx.createLinearGradient(0, 0, 0, height * 0.34);
    topVignette.addColorStop(0, 'rgba(4, 7, 18, 0.72)');
    topVignette.addColorStop(0.6, 'rgba(4, 7, 18, 0.28)');
    topVignette.addColorStop(1, 'rgba(4, 7, 18, 0)');
    ctx.fillStyle = topVignette;
    ctx.fillRect(0, 0, width, height * 0.34);

    const bottomVignette = ctx.createLinearGradient(0, height * 0.42, 0, height);
    bottomVignette.addColorStop(0, 'rgba(4, 7, 18, 0)');
    bottomVignette.addColorStop(0.42, 'rgba(4, 7, 18, 0.48)');
    bottomVignette.addColorStop(0.76, 'rgba(4, 7, 18, 0.84)');
    bottomVignette.addColorStop(1, 'rgba(4, 7, 18, 0.94)');
    ctx.fillStyle = bottomVignette;
    ctx.fillRect(0, height * 0.42, width, height * 0.58);
  } else {
    // Smart fallback: animated gradient + subtle particle background (only if image fails/times out)
    drawSubtleParticleFallback(ctx, scene, width, height, progress, sceneLocalTimeSec);
  }

  // Top Reel Segment Story Progress Bars
  const barGap = 8 * scale;
  const padX = 28 * scale;
  const barY = 24 * scale;
  const totalBarW = width - padX * 2 - barGap * Math.max(0, totalScenes - 1);
  const segW = totalBarW / Math.max(1, totalScenes);
  const barH = 5 * scale;

  for (let i = 0; i < totalScenes; i++) {
    const sx = padX + i * (segW + barGap);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    drawRoundedRect(ctx, sx, barY, segW, barH, barH / 2);
    ctx.fill();

    const fillPct = i < sceneIndex ? 1 : i === sceneIndex ? progress : 0;
    if (fillPct > 0) {
      ctx.fillStyle = scene.accentColor || '#FACC15';
      drawRoundedRect(ctx, sx, barY, segW * fillPct, barH, barH / 2);
      ctx.fill();
    }
  }

  // Scene Number + Headline Card at Upper Third
  const enterEase = Math.min(1, sceneLocalTimeSec / 0.35);
  const slideOffset = (1 - enterEase) * 24 * scale;
  ctx.save();
  ctx.globalAlpha = enterEase;

  const badgeFontSize = Math.round(18 * scale);
  ctx.font = `800 ${badgeFontSize}px "Noto Sans Devanagari", "Inter", system-ui, sans-serif`;
  const sceneTag = `SCENE ${sceneIndex + 1} / ${totalScenes}`;
  const tagW = ctx.measureText(sceneTag).width + 28 * scale;
  const tagH = 34 * scale;
  const tagX = (width - tagW) / 2;
  const tagY = 58 * scale + slideOffset;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  drawRoundedRect(ctx, tagX, tagY, tagW, tagH, tagH / 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(scene.accentColor || '#FACC15', 0.65);
  ctx.lineWidth = Math.max(1.5, 2 * scale);
  ctx.stroke();

  ctx.fillStyle = scene.accentColor || '#FACC15';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sceneTag, width / 2, tagY + tagH / 2);

  // Visual Headline
  const headlineSize = Math.round(36 * scale);
  ctx.font = `800 ${headlineSize}px "Noto Sans Devanagari", "Inter", system-ui, sans-serif`;
  const headlineLines = wrapTextLines(ctx, scene.visualHeadline || '', width * 0.84);
  const headlineStartY = 122 * scale + slideOffset;
  const headlineLineH = headlineSize * 1.25;

  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 12 * scale;
  ctx.fillStyle = '#FFFFFF';
  headlineLines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, width / 2, headlineStartY + idx * headlineLineH);
  });
  ctx.restore();

  // Synchronized Burned-In Captions
  const chunks = splitNarrationIntoChunks(scene.narration);
  if (chunks.length > 0) {
    const chunkIdx = Math.min(chunks.length - 1, Math.floor(progress * chunks.length));
    const activeWords = chunks[chunkIdx];
    const captionText = activeWords.join(' ');
    const chunkStart = chunkIdx / chunks.length;
    const chunkSpan = 1 / chunks.length;
    const withinChunk = Math.max(0, Math.min(1, (progress - chunkStart) / chunkSpan));
    const highlightWordIdx = Math.min(
      activeWords.length - 1,
      Math.floor(withinChunk * activeWords.length)
    );

    const capFontSize = Math.round((captionStyle === 'bold-center' ? 38 : 34) * scale);
    ctx.font = `800 ${capFontSize}px "Noto Sans Devanagari", "Inter", system-ui, sans-serif`;
    const maxCapW = width * 0.84;
    const capLines = wrapTextLines(ctx, captionText, maxCapW);
    const lineH = capFontSize * 1.32;
    const blockH = capLines.length * lineH + 28 * scale;
    const centerY =
      captionStyle === 'bold-center'
        ? height * 0.66
        : captionStyle === 'clean-subtitle'
          ? height * 0.84
          : height * 0.77;

    let widest = 0;
    for (const l of capLines) {
      widest = Math.max(widest, ctx.measureText(l).width);
    }
    const boxW = Math.min(width * 0.92, widest + 48 * scale);
    const boxX = (width - boxW) / 2;
    const boxY = centerY - blockH / 2;

    if (captionStyle !== 'bold-center') {
      ctx.fillStyle =
        captionStyle === 'clean-subtitle' ? 'rgba(9, 13, 28, 0.76)' : 'rgba(11, 15, 34, 0.88)';
      drawRoundedRect(ctx, boxX, boxY, boxW, blockH, 18 * scale);
      ctx.fill();
      if (captionStyle === 'highlight-box') {
        ctx.strokeStyle = hexToRgba(scene.accentColor || '#FACC15', 0.55);
        ctx.lineWidth = Math.max(1.5, 2 * scale);
        ctx.stroke();
      }
    }

    // Draw words with active-word golden highlight
    let globalWordCursor = 0;
    capLines.forEach((lineStr, lineIdx) => {
      const lineWords = lineStr.split(/\s+/).filter(Boolean);
      const totalLineWidth = ctx.measureText(lineStr).width;
      let cursorX = width / 2 - totalLineWidth / 2;
      const drawY = boxY + 14 * scale + lineIdx * lineH + lineH * 0.5;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = captionStyle === 'bold-center' ? 14 * scale : 4 * scale;

      lineWords.forEach((word, wIdx) => {
        const isHighlighted =
          captionStyle === 'highlight-box' && globalWordCursor === highlightWordIdx;
        ctx.fillStyle = isHighlighted ? scene.accentColor || '#FACC15' : '#FFFFFF';
        const suffix = wIdx < lineWords.length - 1 ? ' ' : '';
        ctx.fillText(word + suffix, cursorX, drawY);
        cursorX += ctx.measureText(word + suffix).width;
        globalWordCursor += 1;
      });
    });
  }

  // Subtle SadhanBox audio equalizer bar at bottom
  const eqY = height - 42 * scale;
  const barCount = 18;
  const eqGap = 8 * scale;
  const eqBarW = 4 * scale;
  const eqStartX = width / 2 - ((barCount - 1) * eqGap) / 2;
  ctx.fillStyle = hexToRgba(scene.accentColor || '#FACC15', 0.65);
  for (let b = 0; b < barCount; b++) {
    const h =
      (6 + Math.abs(Math.sin(sceneLocalTimeSec * 7 + b * 0.7)) * 16) * scale;
    drawRoundedRect(ctx, eqStartX + b * eqGap, eqY - h / 2, eqBarW, h, eqBarW / 2);
    ctx.fill();
  }

  ctx.restore();
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function renderAmbientMusicChannel(
  sampleRate: number,
  totalSamples: number,
  mood: MusicMood,
  volume: number
): Float32Array {
  const out = new Float32Array(totalSamples);
  if (volume <= 0.01) return out;

  const chordsByMood: Record<MusicMood, number[][]> = {
    upbeat: [
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 440.0],
      [329.63, 415.3, 493.88],
      [246.94, 311.13, 392.0],
    ],
    inspiring: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
    calm: [
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    dramatic: [
      [146.83, 174.61, 220.0],
      [130.81, 164.81, 196.0],
      [116.54, 146.83, 174.61],
      [130.81, 164.81, 220.0],
    ],
  };

  const progression = chordsByMood[mood] || chordsByMood.inspiring;
  const chordDur = 3.2;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.floor(t / chordDur) % progression.length;
    const freqs = progression[chordIdx];
    const localT = t % chordDur;
    const env = Math.min(1, localT / 0.35) * Math.min(1, (chordDur - localT) / 0.35);
    let sample = 0;
    for (let f = 0; f < freqs.length; f++) {
      sample += Math.sin(2 * Math.PI * freqs[f] * t) * 0.28;
    }
    const pulse = mood === 'upbeat' ? 0.78 + 0.22 * Math.sin(2 * Math.PI * 2 * t) : 1;
    out[i] = sample * env * pulse * volume * 0.35;
  }
  return out;
}

async function findH264Codec(width: number, height: number, fps: number): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  const candidates = ['avc1.4d002a', 'avc1.42001f', 'avc1.640028', 'avc1.42E01E'];
  for (const codec of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        framerate: fps,
        bitrate: 3_500_000,
      });
      if (res.supported) return codec;
    } catch {
      // next
    }
  }
  return null;
}

async function checkAacSupported(sampleRate: number): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return false;
  try {
    const res = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels: 2,
      bitrate: 128_000,
    });
    return Boolean(res.supported);
  } catch {
    return false;
  }
}

export async function preloadSceneImages(
  scenes: FacelessSceneItem[],
  timeoutMs = 8000
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const urls = Array.from(
    new Set(
      scenes
        .map((s) => s.customImageUrl || s.pollinationsImageUrl || s.pollinationsRemoteUrl)
        .filter((u): u is string => Boolean(u))
    )
  );
  await Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            resolve();
          };
          const timer = window.setTimeout(finish, timeoutMs);
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            if (!settled && img.naturalWidth > 0) {
              map.set(url, img);
            }
            finish();
          };
          img.onerror = finish;
          img.src = url;
        })
    )
  );
  return map;
}

export async function buildMixedFacelessAudioBuffer(params: {
  scenes: FacelessSceneItem[];
  musicMood: MusicMood;
  includeAmbientMusic: boolean;
  ambientMusicVolume: number;
}): Promise<{ audioBuffer: AudioBuffer; totalDurationSec: number; sceneStarts: number[] }> {
  const { scenes, musicMood, includeAmbientMusic, ambientMusicVolume } = params;
  const sampleRate = 48000;

  const sceneStarts: number[] = [];
  let cursor = 0;
  for (const s of scenes) {
    sceneStarts.push(cursor);
    cursor += Math.max(1.5, s.durationSec || 4);
  }
  const totalDurationSec = Math.max(2, cursor);
  const totalSamples = Math.ceil(totalDurationSec * sampleRate);

  const decodeCtx = new AudioContext({ sampleRate });
  const decodedClips: Array<AudioBuffer | null> = [];

  try {
    for (const s of scenes) {
      if (s.audioBase64) {
        try {
          const buf = base64ToArrayBuffer(s.audioBase64);
          const decoded = await decodeCtx.decodeAudioData(buf);
          decodedClips.push(decoded);
        } catch {
          decodedClips.push(null);
        }
      } else {
        decodedClips.push(null);
      }
    }
  } finally {
    await decodeCtx.close().catch(() => undefined);
  }

  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  decodedClips.forEach((clip, idx) => {
    if (!clip) return;
    const src = offline.createBufferSource();
    src.buffer = clip;
    const gain = offline.createGain();
    gain.gain.value = 1.0;
    src.connect(gain);
    gain.connect(offline.destination);
    src.start(sceneStarts[idx]);
  });

  const hasVoiceClip = decodedClips.some((clip) => clip !== null);
  const effectiveAmbientVolume = hasVoiceClip
    ? includeAmbientMusic
      ? ambientMusicVolume
      : 0
    : Math.max(includeAmbientMusic ? ambientMusicVolume : 0.2, 0.22);

  if (effectiveAmbientVolume > 0.01) {
    const ambientSamples = renderAmbientMusicChannel(
      sampleRate,
      totalSamples,
      musicMood,
      effectiveAmbientVolume
    );
    // Add gentle scene-transition shimmer cues when using client-side audio fallback
    if (!hasVoiceClip) {
      sceneStarts.forEach((startSec, sIdx) => {
        const baseSample = Math.floor(startSec * sampleRate);
        const chimeLen = Math.min(Math.floor(sampleRate * 0.45), totalSamples - baseSample);
        const freq = 523.25 * Math.pow(1.06, sIdx % 4);
        for (let j = 0; j < chimeLen; j++) {
          const lt = j / sampleRate;
          const env = Math.exp(-lt * 8.5) * Math.min(1, lt / 0.015);
          ambientSamples[baseSample + j] += Math.sin(2 * Math.PI * freq * lt) * env * 0.09;
        }
      });
    }
    const ambientBuf = offline.createBuffer(2, totalSamples, sampleRate);
    ambientBuf.getChannelData(0).set(ambientSamples);
    ambientBuf.getChannelData(1).set(ambientSamples);
    const ambientSrc = offline.createBufferSource();
    ambientSrc.buffer = ambientBuf;
    ambientSrc.connect(offline.destination);
    ambientSrc.start(0);
  }

  const audioBuffer = await offline.startRendering();
  return { audioBuffer, totalDurationSec, sceneStarts };
}

export async function exportFacelessVideo(params: {
  scenes: FacelessSceneItem[];
  aspectRatio: FacelessAspectRatio;
  quality: '720p' | '1080p';
  captionStyle: CaptionStyleMode;
  musicMood: MusicMood;
  includeAmbientMusic: boolean;
  ambientMusicVolume: number;
  onProgress: (p: FacelessExportProgress) => void;
  signal?: AbortSignal;
}): Promise<FacelessExportResult> {
  const {
    scenes,
    aspectRatio,
    quality,
    captionStyle,
    musicMood,
    includeAmbientMusic,
    ambientMusicVolume,
    onProgress,
    signal,
  } = params;

  if (scenes.length === 0) {
    throw new Error('Generate or add at least one scene before exporting.');
  }

  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { width, height } = getFacelessCanvasSize(aspectRatio, quality);
  const fps = 30;

  onProgress({ percent: 6, stage: 'Loading scene visuals & mixing voiceover audio...' });

  const [loadedImages, audioMix] = await Promise.all([
    preloadSceneImages(scenes),
    buildMixedFacelessAudioBuffer({
      scenes,
      musicMood,
      includeAmbientMusic,
      ambientMusicVolume,
    }),
  ]);

  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { audioBuffer, totalDurationSec, sceneStarts } = audioMix;
  const avcCodec = await findH264Codec(width, height, fps);
  const aacOk = await checkAacSupported(audioBuffer.sampleRate);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Unable to initialize 2D canvas for video assembly.');

  const resolveSceneAtTime = (t: number) => {
    let idx = scenes.length - 1;
    for (let i = 0; i < scenes.length; i++) {
      const start = sceneStarts[i];
      const end = i + 1 < scenes.length ? sceneStarts[i + 1] : totalDurationSec;
      if (t >= start && t < end) {
        idx = i;
        break;
      }
    }
    const scene = scenes[idx];
    const start = sceneStarts[idx];
    const dur = Math.max(0.2, scene.durationSec || 4);
    return { idx, scene, localTime: Math.max(0, t - start), dur };
  };

  if (
    avcCodec &&
    aacOk &&
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined'
  ) {
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height, frameRate: fps },
      audio: {
        codec: 'aac',
        numberOfChannels: 2,
        sampleRate: audioBuffer.sampleRate,
      },
      fastStart: 'in-memory',
    });

    let encoderErr: Error | null = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => {
        encoderErr = err instanceof Error ? err : new Error(String(err));
      },
    });
    videoEncoder.configure({
      codec: avcCodec,
      width,
      height,
      bitrate: quality === '1080p' ? 5_200_000 : 3_400_000,
      framerate: fps,
    });

    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderErr = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure({
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate: audioBuffer.sampleRate,
      bitrate: 128_000,
    });

    const totalFrames = Math.max(1, Math.round(totalDurationSec * fps));
    for (let i = 0; i < totalFrames; i++) {
      if (signal?.aborted) {
        videoEncoder.close();
        audioEncoder.close();
        throw new DOMException('Cancelled', 'AbortError');
      }
      if (encoderErr) throw encoderErr;

      const t = i / fps;
      const { idx, scene, localTime, dur } = resolveSceneAtTime(t);
      renderFacelessSceneFrame({
        ctx,
        width,
        height,
        scene,
        sceneIndex: idx,
        totalScenes: scenes.length,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        captionStyle,
        loadedImages,
      });

      while (videoEncoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 12));
      }

      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(t * 1_000_000),
        duration: Math.round((1 / fps) * 1_000_000),
      });
      videoEncoder.encode(frame, { keyFrame: i % 30 === 0 });
      frame.close();

      if (i % 4 === 0 || i === totalFrames - 1) {
        const pct = Math.min(86, Math.round(10 + ((i + 1) / totalFrames) * 76));
        onProgress({
          percent: pct,
          stage: `Assembling vertical video (${i + 1} / ${totalFrames} frames)...`,
        });
      }
    }

    onProgress({ percent: 89, stage: 'Encoding voiceover & music track...' });
    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
    const totalSamples = audioBuffer.length;
    const chunkFrames = 4096;

    for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
      const count = Math.min(chunkFrames, totalSamples - offset);
      const planar = new Float32Array(count * 2);
      planar.set(ch0.subarray(offset, offset + count), 0);
      planar.set(ch1.subarray(offset, offset + count), count);
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate: audioBuffer.sampleRate,
        numberOfFrames: count,
        numberOfChannels: 2,
        timestamp: Math.round((offset / audioBuffer.sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();
    }

    await audioEncoder.flush();
    audioEncoder.close();

    onProgress({ percent: 95, stage: 'Finalizing MP4...' });
    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    onProgress({ percent: 100, stage: 'Complete' });
    return {
      blob: new Blob([target.buffer], { type: 'video/mp4' }),
      mimeType: 'video/mp4',
      extension: 'mp4',
      durationSec: totalDurationSec,
      width,
      height,
    };
  }

  // Fallback: MediaRecorder
  const stream = canvas.captureStream(fps);
  const audioCtx = new AudioContext({ sampleRate: audioBuffer.sampleRate });
  const dest = audioCtx.createMediaStreamDestination();
  const audioSrc = audioCtx.createBufferSource();
  audioSrc.buffer = audioBuffer;
  audioSrc.connect(dest);
  dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));

  const mimes = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime =
    mimes.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ||
    'video/webm';

  const recorder = new MediaRecorder(stream, {
    mimeType: chosenMime,
    videoBitsPerSecond: 3_400_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<FacelessExportResult>((resolve, reject) => {
    let rafId = 0;
    let stopped = false;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      try {
        audioSrc.stop();
      } catch {
        // ignore
      }
      audioCtx.close().catch(() => undefined);
    };

    const onAbort = () => {
      if (stopped) return;
      stopped = true;
      try {
        recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Cancelled', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    recorder.onstop = () => {
      signal?.removeEventListener('abort', onAbort);
      cleanup();
      const blob = new Blob(chunks, { type: chosenMime });
      onProgress({ percent: 100, stage: 'Complete' });
      resolve({
        blob,
        mimeType: chosenMime,
        extension: chosenMime.includes('mp4') ? 'mp4' : 'webm',
        durationSec: totalDurationSec,
        width,
        height,
      });
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('MediaRecorder export failed in this browser.'));
    };

    recorder.start(150);
    audioSrc.start(0);
    const startWall = performance.now();

    const tick = () => {
      if (stopped) return;
      const elapsed = (performance.now() - startWall) / 1000;
      const { idx, scene, localTime, dur } = resolveSceneAtTime(elapsed);
      renderFacelessSceneFrame({
        ctx,
        width,
        height,
        scene,
        sceneIndex: idx,
        totalScenes: scenes.length,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        captionStyle,
        loadedImages,
      });

      const pct = Math.min(98, Math.round(12 + (elapsed / totalDurationSec) * 86));
      onProgress({
        percent: pct,
        stage: `Recording ${elapsed.toFixed(1)}s / ${totalDurationSec.toFixed(1)}s...`,
      });

      if (elapsed >= totalDurationSec) {
        stopped = true;
        recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });
}
