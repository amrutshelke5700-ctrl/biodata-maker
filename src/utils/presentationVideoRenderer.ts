import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type {
  PresentationAspectRatio,
  PresentationMusicMood,
  PresentationSlideItem,
  PresentationThemeId,
} from '../services/presentationVideoService';

export interface PresentationExportProgress {
  percent: number;
  stage: string;
}

export interface PresentationExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
}

export function getPresentationCanvasSize(
  aspectRatio: PresentationAspectRatio,
  quality: '720p' | '1080p' = '720p'
): { width: number; height: number } {
  const hd = quality === '1080p';
  if (aspectRatio === '16:9') {
    return hd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  if (aspectRatio === '9:16') {
    return hd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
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

interface ThemeTokens {
  bgStart: string;
  bgEnd: string;
  cardBg: string;
  cardBorder: string;
  kickerText: string;
  titleText: string;
  bodyText: string;
  accent: string;
  mutedText: string;
}

const THEME_TOKENS: Record<PresentationThemeId, ThemeTokens> = {
  'royal-indigo': {
    bgStart: '#0B1340',
    bgEnd: '#312E81',
    cardBg: 'rgba(15, 23, 42, 0.72)',
    cardBorder: 'rgba(129, 140, 248, 0.3)',
    kickerText: '#FACC15',
    titleText: '#FFFFFF',
    bodyText: '#E2E8F0',
    accent: '#FACC15',
    mutedText: 'rgba(226, 232, 240, 0.65)',
  },
  'clean-light': {
    bgStart: '#F8FAFC',
    bgEnd: '#E2E8F0',
    cardBg: '#FFFFFF',
    cardBorder: '#CBD5E1',
    kickerText: '#1D4ED8',
    titleText: '#0F172A',
    bodyText: '#334155',
    accent: '#2563EB',
    mutedText: '#64748B',
  },
  'midnight-slate': {
    bgStart: '#090D16',
    bgEnd: '#1E293B',
    cardBg: 'rgba(15, 23, 42, 0.85)',
    cardBorder: 'rgba(148, 163, 184, 0.25)',
    kickerText: '#38BDF8',
    titleText: '#F8FAFC',
    bodyText: '#CBD5E1',
    accent: '#38BDF8',
    mutedText: 'rgba(203, 213, 225, 0.6)',
  },
  'emerald-academic': {
    bgStart: '#06281E',
    bgEnd: '#0F5132',
    cardBg: 'rgba(6, 32, 24, 0.76)',
    cardBorder: 'rgba(52, 211, 153, 0.3)',
    kickerText: '#6EE7B7',
    titleText: '#FFFFFF',
    bodyText: '#ECFDF5',
    accent: '#34D399',
    mutedText: 'rgba(236, 253, 245, 0.65)',
  },
};

function drawSingleSlideContent(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  slide: PresentationSlideItem;
  slideIndex: number;
  totalSlides: number;
  deckTitle: string;
  theme: PresentationThemeId;
  progress: number;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    slide,
    slideIndex,
    totalSlides,
    deckTitle,
    theme,
    progress,
    loadedImages,
  } = params;

  const tok = THEME_TOKENS[theme] || THEME_TOKENS['royal-indigo'];
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, tok.bgStart);
  bgGrad.addColorStop(1, tok.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative geometry
  ctx.save();
  ctx.fillStyle = theme === 'clean-light' ? 'rgba(37, 99, 235, 0.05)' : 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.arc(width * 0.9, height * 0.14, 180 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const slideImg = slide.slideImageUrl ? loadedImages.get(slide.slideImageUrl) : undefined;

  if (slideImg && slideImg.complete && slideImg.naturalWidth > 0) {
    // Uploaded PDF page or slide image: fit cleanly inside presenter stage with gentle scale settle
    const padX = 34 * scale;
    const padTop = 30 * scale;
    const padBottom = 64 * scale;
    const boxW = width - padX * 2;
    const boxH = height - padTop - padBottom;

    const iw = slideImg.naturalWidth;
    const ih = slideImg.naturalHeight;
    const containScale = Math.min(boxW / iw, boxH / ih);
    const gentleZoom = 1 + Math.min(0.025, progress * 0.025);
    const drawW = iw * containScale * gentleZoom;
    const drawH = ih * containScale * gentleZoom;
    const drawX = padX + (boxW - drawW) / 2;
    const drawY = padTop + (boxH - drawH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 24 * scale;
    ctx.shadowOffsetY = 8 * scale;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, drawX - 2, drawY - 2, drawW + 4, drawH + 4, 10 * scale);
    ctx.fill();
    ctx.restore();

    ctx.drawImage(slideImg, drawX, drawY, drawW, drawH);

    // Subtle footer strip
    ctx.save();
    ctx.font = `600 ${Math.round(16 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = tok.mutedText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      (slide.slideTitle || deckTitle).slice(0, 62),
      padX,
      height - 30 * scale
    );
    ctx.textAlign = 'right';
    ctx.fillText(
      `Slide ${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
      width - padX,
      height - 30 * scale
    );
    ctx.restore();
    return;
  }

  // Designed Presentation Slide Layout (from text/outline)
  const padX = 48 * scale;
  const padY = 44 * scale;
  const cardW = width - padX * 2;
  const cardH = height - padY * 2 - 22 * scale;

  ctx.save();
  ctx.fillStyle = tok.cardBg;
  drawRoundedRect(ctx, padX, padY, cardW, cardH, 22 * scale);
  ctx.fill();
  ctx.strokeStyle = tok.cardBorder;
  ctx.lineWidth = Math.max(1.5, 2 * scale);
  ctx.stroke();

  // Top accent rule inside card
  ctx.fillStyle = tok.accent;
  drawRoundedRect(ctx, padX + 36 * scale, padY + 32 * scale, 68 * scale, 5 * scale, 3 * scale);
  ctx.fill();

  const innerX = padX + 36 * scale;
  const innerW = cardW - 72 * scale;

  // Kicker label
  const kickerSize = Math.round(17 * scale);
  ctx.font = `800 ${kickerSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = tok.kickerText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    (slide.kickerLabel || `SLIDE ${slideIndex + 1}`).toUpperCase(),
    innerX,
    padY + 50 * scale
  );

  // Slide Title
  const titleSize = Math.round((width > height ? 38 : 34) * scale);
  ctx.font = `800 ${titleSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = tok.titleText;
  const titleLines = wrapTextLines(ctx, slide.slideTitle || '', innerW).slice(0, 2);
  const titleLineH = titleSize * 1.24;
  titleLines.forEach((ln, idx) => {
    ctx.fillText(ln, innerX, padY + 84 * scale + idx * titleLineH);
  });

  // Divider hairline under title
  const bulletsTopY = padY + 96 * scale + titleLines.length * titleLineH;
  ctx.fillStyle = tok.cardBorder;
  ctx.fillRect(innerX, bulletsTopY, innerW, Math.max(1, 1.5 * scale));

  // Progressive Bullet Reveal
  const bullets = slide.bullets || [];
  const bulletFontSize = Math.round((width > height ? 24 : 23) * scale);
  ctx.font = `600 ${bulletFontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  const bulletLineH = bulletFontSize * 1.38;
  let cursorY = bulletsTopY + 26 * scale;

  bullets.slice(0, 4).forEach((bText, bIdx) => {
    const appearThreshold = bIdx * 0.14;
    const localAlpha = Math.max(0, Math.min(1, (progress - appearThreshold) / 0.18));
    const slideShift = (1 - localAlpha) * 18 * scale;

    ctx.save();
    ctx.globalAlpha = Math.max(0.18, localAlpha);

    // Bullet dot / index marker
    ctx.fillStyle = tok.accent;
    ctx.beginPath();
    ctx.arc(innerX + 10 * scale, cursorY + bulletLineH * 0.45 + slideShift, 6 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = tok.bodyText;
    const wrapped = wrapTextLines(ctx, bText, innerW - 34 * scale).slice(0, 2);
    wrapped.forEach((ln, li) => {
      ctx.fillText(ln, innerX + 30 * scale, cursorY + li * bulletLineH + slideShift);
    });
    cursorY += wrapped.length * bulletLineH + 16 * scale;
    ctx.restore();
  });

  // Card Footer
  const footerFontSize = Math.round(15 * scale);
  ctx.font = `600 ${footerFontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = tok.mutedText;
  ctx.textAlign = 'left';
  ctx.fillText(deckTitle.slice(0, 52), innerX, padY + cardH - 34 * scale);
  ctx.textAlign = 'right';
  ctx.fillText(
    `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    padX + cardW - 36 * scale,
    padY + cardH - 34 * scale
  );

  ctx.restore();
}

export function renderPresentationSlideFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  slide: PresentationSlideItem;
  nextSlide?: PresentationSlideItem;
  slideIndex: number;
  totalSlides: number;
  deckTitle: string;
  theme: PresentationThemeId;
  slideLocalTimeSec: number;
  slideDurationSec: number;
  showSubtitles: boolean;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    slide,
    nextSlide,
    slideIndex,
    totalSlides,
    deckTitle,
    theme,
    slideLocalTimeSec,
    slideDurationSec,
    showSubtitles,
    loadedImages,
  } = params;

  const dur = Math.max(0.5, slideDurationSec);
  const progress = Math.max(0, Math.min(1, slideLocalTimeSec / dur));
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  ctx.save();

  drawSingleSlideContent({
    ctx,
    width,
    height,
    slide,
    slideIndex,
    totalSlides,
    deckTitle,
    theme,
    progress,
    loadedImages,
  });

  // Smooth transition into nextSlide over final 0.45s
  const transitionWindow = Math.min(0.45, dur * 0.2);
  const remaining = dur - slideLocalTimeSec;
  if (nextSlide && remaining < transitionWindow && remaining >= 0) {
    const blend = 1 - remaining / transitionWindow;
    ctx.save();
    if (slide.transition === 'slide-left') {
      ctx.translate(width * (1 - blend), 0);
    } else if (slide.transition === 'push-up') {
      ctx.translate(0, height * (1 - blend));
    } else {
      ctx.globalAlpha = blend;
    }
    drawSingleSlideContent({
      ctx,
      width,
      height,
      slide: nextSlide,
      slideIndex: slideIndex + 1,
      totalSlides,
      deckTitle,
      theme,
      progress: blend * 0.1,
      loadedImages,
    });
    ctx.restore();
  }

  // Optional Presenter Subtitle Bar
  if (showSubtitles && slide.speakerScript.trim()) {
    const fontSize = Math.round((width > height ? 23 : 25) * scale);
    ctx.font = `600 ${fontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const lines = wrapTextLines(ctx, slide.speakerScript, width * 0.84).slice(0, 2);
    const lineH = fontSize * 1.35;
    const boxH = lines.length * lineH + 22 * scale;
    let widest = 0;
    for (const ln of lines) {
      widest = Math.max(widest, ctx.measureText(ln).width);
    }
    const boxW = Math.min(width * 0.9, widest + 42 * scale);
    const boxX = (width - boxW) / 2;
    const boxY = height - boxH - 18 * scale;

    ctx.fillStyle = 'rgba(9, 13, 24, 0.84)';
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12 * scale);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, width / 2, boxY + 11 * scale + idx * lineH + lineH * 0.5);
    });
  }

  // Bottom hairline presentation progress indicator
  const overallRatio = (slideIndex + progress) / Math.max(1, totalSlides);
  ctx.fillStyle = 'rgba(99, 102, 241, 0.25)';
  ctx.fillRect(0, height - 4 * scale, width, 4 * scale);
  ctx.fillStyle = '#6366F1';
  ctx.fillRect(0, height - 4 * scale, width * overallRatio, 4 * scale);

  ctx.restore();
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function renderPresentationMusicChannel(
  sampleRate: number,
  totalSamples: number,
  mood: PresentationMusicMood,
  volume: number
): Float32Array {
  const out = new Float32Array(totalSamples);
  if (volume <= 0.01) return out;
  const chords: Record<PresentationMusicMood, number[][]> = {
    calm: [
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    inspiring: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
    upbeat: [
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 440.0],
      [329.63, 415.3, 493.88],
      [246.94, 311.13, 392.0],
    ],
    dramatic: [
      [146.83, 174.61, 220.0],
      [130.81, 164.81, 196.0],
      [116.54, 146.83, 174.61],
      [130.81, 164.81, 220.0],
    ],
  };
  const prog = chords[mood] || chords.calm;
  const chordDur = 3.8;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const cIdx = Math.floor(t / chordDur) % prog.length;
    const freqs = prog[cIdx];
    const localT = t % chordDur;
    const env = Math.min(1, localT / 0.45) * Math.min(1, (chordDur - localT) / 0.45);
    let s = 0;
    for (let f = 0; f < freqs.length; f++) {
      s += Math.sin(2 * Math.PI * freqs[f] * t) * 0.24;
    }
    out[i] = s * env * volume * 0.3;
  }
  return out;
}

export async function preloadPresentationSlideImages(
  slides: PresentationSlideItem[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const urls = Array.from(
    new Set(slides.map((s) => s.slideImageUrl).filter((u): u is string => Boolean(u)))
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

async function buildPresentationAudioBuffer(params: {
  slides: PresentationSlideItem[];
  musicMood: PresentationMusicMood;
  includeMusic: boolean;
  musicVolume: number;
}): Promise<{ audioBuffer: AudioBuffer; totalDurationSec: number; slideStarts: number[] }> {
  const { slides, musicMood, includeMusic, musicVolume } = params;
  const sampleRate = 48000;
  const slideStarts: number[] = [];
  let cursor = 0;
  for (const sl of slides) {
    slideStarts.push(cursor);
    cursor += Math.max(2.0, sl.durationSec || 5);
  }
  const totalDurationSec = Math.max(2.5, cursor);
  const totalSamples = Math.ceil(totalDurationSec * sampleRate);

  const decodeCtx = new AudioContext({ sampleRate });
  const decodedClips: Array<AudioBuffer | null> = [];
  try {
    for (const sl of slides) {
      if (sl.audioBase64) {
        try {
          const decoded = await decodeCtx.decodeAudioData(base64ToArrayBuffer(sl.audioBase64));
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
    src.start(slideStarts[idx]);
  });

  if (includeMusic && musicVolume > 0.01) {
    const musicSamples = renderPresentationMusicChannel(
      sampleRate,
      totalSamples,
      musicMood,
      musicVolume
    );
    const musicBuf = offline.createBuffer(2, totalSamples, sampleRate);
    musicBuf.getChannelData(0).set(musicSamples);
    musicBuf.getChannelData(1).set(musicSamples);
    const musicSrc = offline.createBufferSource();
    musicSrc.buffer = musicBuf;
    musicSrc.connect(offline.destination);
    musicSrc.start(0);
  }

  const audioBuffer = await offline.startRendering();
  return { audioBuffer, totalDurationSec, slideStarts };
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
        bitrate: 3_600_000,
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

export async function exportPresentationVideo(params: {
  slides: PresentationSlideItem[];
  deckTitle: string;
  aspectRatio: PresentationAspectRatio;
  quality: '720p' | '1080p';
  theme: PresentationThemeId;
  showSubtitles: boolean;
  musicMood: PresentationMusicMood;
  includeMusic: boolean;
  musicVolume: number;
  onProgress: (p: PresentationExportProgress) => void;
  signal?: AbortSignal;
}): Promise<PresentationExportResult> {
  const {
    slides,
    deckTitle,
    aspectRatio,
    quality,
    theme,
    showSubtitles,
    musicMood,
    includeMusic,
    musicVolume,
    onProgress,
    signal,
  } = params;

  if (slides.length === 0) {
    throw new Error('Add or generate at least one slide before exporting video.');
  }
  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { width, height } = getPresentationCanvasSize(aspectRatio, quality);
  const fps = 30;
  onProgress({ percent: 6, stage: 'Loading slide visuals & mixing presenter voiceover...' });

  const [loadedImages, audioMix] = await Promise.all([
    preloadPresentationSlideImages(slides),
    buildPresentationAudioBuffer({ slides, musicMood, includeMusic, musicVolume }),
  ]);

  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { audioBuffer, totalDurationSec, slideStarts } = audioMix;
  const avcCodec = await findH264Codec(width, height, fps);
  const aacOk = await checkAacSupported(audioBuffer.sampleRate);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Unable to initialize 2D canvas.');

  const resolveAt = (t: number) => {
    let idx = slides.length - 1;
    for (let i = 0; i < slides.length; i++) {
      const start = slideStarts[i];
      const end = i + 1 < slides.length ? slideStarts[i + 1] : totalDurationSec;
      if (t >= start && t < end) {
        idx = i;
        break;
      }
    }
    const slide = slides[idx];
    const nextSlide = idx + 1 < slides.length ? slides[idx + 1] : undefined;
    const dur = Math.max(0.5, slide.durationSec || 5);
    return { idx, slide, nextSlide, localTime: Math.max(0, t - slideStarts[idx]), dur };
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
      audio: { codec: 'aac', numberOfChannels: 2, sampleRate: audioBuffer.sampleRate },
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
      const { idx, slide, nextSlide, localTime, dur } = resolveAt(t);
      renderPresentationSlideFrame({
        ctx,
        width,
        height,
        slide,
        nextSlide,
        slideIndex: idx,
        totalSlides: slides.length,
        deckTitle,
        theme,
        slideLocalTimeSec: localTime,
        slideDurationSec: dur,
        showSubtitles,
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
          stage: `Rendering presentation video (${i + 1} / ${totalFrames} frames)...`,
        });
      }
    }

    onProgress({ percent: 89, stage: 'Encoding presenter voiceover & audio track...' });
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

    onProgress({ percent: 96, stage: 'Finalizing presentation MP4...' });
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

  return new Promise<PresentationExportResult>((resolve, reject) => {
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
      const { idx, slide, nextSlide, localTime, dur } = resolveAt(elapsed);
      renderPresentationSlideFrame({
        ctx,
        width,
        height,
        slide,
        nextSlide,
        slideIndex: idx,
        totalSlides: slides.length,
        deckTitle,
        theme,
        slideLocalTimeSec: localTime,
        slideDurationSec: dur,
        showSubtitles,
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

function formatSrtTime(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function buildPresentationSrtFile(slides: PresentationSlideItem[]): string {
  let cursor = 0;
  return slides
    .map((sl, idx) => {
      const dur = Math.max(2, sl.durationSec || 5);
      const start = formatSrtTime(cursor);
      const end = formatSrtTime(cursor + dur);
      cursor += dur;
      return `${idx + 1}\n${start} --> ${end}\n${sl.speakerScript.trim()}`;
    })
    .join('\n\n');
}
