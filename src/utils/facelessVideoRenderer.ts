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

function drawProceduralMotif(
  ctx: CanvasRenderingContext2D,
  scene: FacelessSceneItem,
  width: number,
  height: number,
  t: number
): void {
  const cx = width / 2;
  const cy = height * 0.44;
  const unit = Math.min(width, height) * 0.24;
  const accent = scene.accentColor || '#FACC15';

  ctx.save();
  ctx.translate(cx, cy);

  // Outer aura ring
  const pulse = 1 + Math.sin(t * 2.2) * 0.05;
  const aura = ctx.createRadialGradient(0, 0, unit * 0.15, 0, 0, unit * 1.45 * pulse);
  aura.addColorStop(0, hexToRgba(accent, 0.34));
  aura.addColorStop(0.55, hexToRgba(accent, 0.1));
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, unit * 1.45 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hexToRgba(accent, 0.55);
  ctx.lineWidth = Math.max(2, unit * 0.028);

  switch (scene.motif) {
    case 'sunrise': {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 0.25;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * unit * 0.62, Math.sin(ang) * unit * 0.62);
        ctx.lineTo(Math.cos(ang) * unit * 0.96, Math.sin(ang) * unit * 0.96);
        ctx.stroke();
      }
      ctx.fillStyle = hexToRgba(accent, 0.88);
      ctx.beginPath();
      ctx.arc(0, 0, unit * 0.46, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'growth': {
      const bars = [-0.6, -0.2, 0.2, 0.6];
      bars.forEach((bx, idx) => {
        const hRatio = 0.28 + idx * 0.18 + Math.sin(t * 2 + idx) * 0.04;
        const bw = unit * 0.24;
        const bh = unit * hRatio * 1.35;
        ctx.fillStyle = hexToRgba(accent, 0.35 + idx * 0.17);
        drawRoundedRect(ctx, bx * unit - bw / 2, unit * 0.55 - bh, bw, bh, bw * 0.3);
        ctx.fill();
      });
      break;
    }
    case 'tech': {
      ctx.rotate(t * 0.2);
      for (let ring = 0; ring < 3; ring++) {
        const r = unit * (0.42 + ring * 0.26);
        ctx.beginPath();
        ctx.setLineDash([unit * 0.16, unit * 0.12]);
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, unit * 0.18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wave': {
      for (let w = -2; w <= 2; w++) {
        ctx.beginPath();
        for (let px = -unit * 1.1; px <= unit * 1.1; px += 8) {
          const py =
            w * unit * 0.16 +
            Math.sin((px / unit) * 3.5 + t * 3 + w * 0.7) * (unit * 0.14);
          if (px === -unit * 1.1) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    }
    case 'focus':
    case 'spotlight': {
      for (let i = 1; i <= 3; i++) {
        const r = unit * (0.28 * i) * (1 + Math.sin(t * 2 - i) * 0.04);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, unit * 0.13, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'heritage':
    case 'spark':
    default: {
      // Glowing diamond star + orbiting particles
      const rOuter = unit * 0.72;
      const rInner = unit * 0.24;
      ctx.fillStyle = hexToRgba(accent, 0.86);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + t * 0.15;
        const rad = i % 2 === 0 ? rOuter : rInner;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
  }

  ctx.restore();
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

  const sceneImageUrl = scene.customImageUrl || scene.pollinationsImageUrl;
  const customImg = sceneImageUrl ? loadedImages.get(sceneImageUrl) : undefined;
  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
    // Ken Burns smooth zoom & drift over uploaded or Pollinations AI photo
    const iw = customImg.naturalWidth;
    const ih = customImg.naturalHeight;
    const coverScale = Math.max(width / iw, height / ih) * (1.04 + progress * 0.08);
    const drawW = iw * coverScale;
    const drawH = ih * coverScale;
    const driftX = ((sceneIndex % 2 === 0 ? 1 : -1) * (progress - 0.5) * width) * 0.04;
    ctx.drawImage(customImg, (width - drawW) / 2 + driftX, (height - drawH) / 2, drawW, drawH);

    // Dark gradient scrim for crisp legibility
    const scrim = ctx.createLinearGradient(0, 0, 0, height);
    scrim.addColorStop(0, 'rgba(6, 9, 24, 0.72)');
    scrim.addColorStop(0.45, 'rgba(6, 9, 24, 0.35)');
    scrim.addColorStop(1, 'rgba(6, 9, 24, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Rich animated cosmic gradient + motif
    const grad = ctx.createLinearGradient(0, 0, width * 0.6, height);
    grad.addColorStop(0, scene.palettePrimary || '#09123B');
    grad.addColorStop(0.55, scene.paletteSecondary || '#4C1D95');
    grad.addColorStop(1, '#070B16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Floating atmospheric bokeh circles
    for (let i = 0; i < 6; i++) {
      const bx = width * (0.15 + ((i * 0.31) % 0.75)) + Math.sin(sceneLocalTimeSec * 0.8 + i) * 28;
      const by =
        height * (0.2 + ((i * 0.23) % 0.65)) + Math.cos(sceneLocalTimeSec * 0.6 + i * 1.4) * 24;
      const br = (60 + (i % 3) * 45) * scale;
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      g.addColorStop(0, hexToRgba(scene.accentColor || '#FACC15', 0.14));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    drawProceduralMotif(ctx, scene, width, height, sceneLocalTimeSec);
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
  scenes: FacelessSceneItem[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const urls = Array.from(
    new Set(
      scenes
        .map((s) => s.customImageUrl || s.pollinationsImageUrl)
        .filter((u): u is string => Boolean(u))
    )
  );
  await Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            map.set(url, img);
            resolve();
          };
          img.onerror = () => resolve();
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
