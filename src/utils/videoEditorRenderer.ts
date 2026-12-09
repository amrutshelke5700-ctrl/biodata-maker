import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export type AspectRatioMode = '9:16' | '16:9' | '1:1';
export type FitMode = 'blur-fit' | 'cover' | 'contain';
export type ColorPreset = 'original' | 'vibrant' | 'warm-gold' | 'cinematic' | 'bw';
export type TextAnimation = 'none' | 'fade' | 'pop' | 'slide-up';
export type TextPositionPreset = 'top' | 'center' | 'bottom';
export type ExportQuality = '720p' | '1080p';

export interface TextOverlayItem {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  position: TextPositionPreset;
  offsetYPercent: number; // -20 to +20 fine adjustment
  fontSize: number; // logical scale relative to 720px short edge (24..88)
  textColor: string;
  bgColor: string;
  bgOpacity: number; // 0..1
  animation: TextAnimation;
}

export interface VideoEditorState {
  trimStart: number;
  trimEnd: number;
  playbackSpeed: number;
  aspectRatio: AspectRatioMode;
  fitMode: FitMode;
  zoom: number;
  panX: number; // -100 to +100
  panY: number; // -100 to +100
  colorPreset: ColorPreset;
  brightness: number; // 70..140 (%)
  contrast: number; // 70..140 (%)
  videoVolume: number; // 0..1.5
  bgVolume: number; // 0..1.0
  bgOffset: number; // seconds
  loopBgAudio: boolean;
  overlays: TextOverlayItem[];
}

export interface ExportProgressInfo {
  percent: number;
  stage: string;
}

export interface ExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  engine: 'webcodecs-mp4' | 'mediarecorder';
  durationSec: number;
  width: number;
  height: number;
}

export function getCanvasDimensions(
  aspectRatio: AspectRatioMode,
  quality: ExportQuality = '720p'
): { width: number; height: number } {
  const isHd = quality === '1080p';
  if (aspectRatio === '9:16') {
    return isHd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  if (aspectRatio === '16:9') {
    return isHd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  return isHd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
}

function buildFilterString(state: VideoEditorState): string {
  const parts: string[] = [];
  if (state.brightness !== 100) parts.push(`brightness(${state.brightness}%)`);
  if (state.contrast !== 100) parts.push(`contrast(${state.contrast}%)`);

  switch (state.colorPreset) {
    case 'vibrant':
      parts.push('saturate(135%) contrast(106%)');
      break;
    case 'warm-gold':
      parts.push('sepia(18%) saturate(122%) brightness(103%)');
      break;
    case 'cinematic':
      parts.push('contrast(114%) saturate(92%) brightness(97%)');
      break;
    case 'bw':
      parts.push('grayscale(100%) contrast(112%)');
      break;
    case 'original':
    default:
      break;
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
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

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = '';
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const char of word) {
            if (ctx.measureText(chunk + char).width <= maxWidth) {
              chunk += char;
            } else {
              if (chunk) lines.push(chunk);
              chunk = char;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(15, 23, 42, ${alpha})`;
}

export function renderEditedVideoFrame(
  ctx: CanvasRenderingContext2D,
  videoEl: HTMLVideoElement,
  width: number,
  height: number,
  state: VideoEditorState,
  currentTimeSec: number
): void {
  ctx.save();
  ctx.fillStyle = '#070B16';
  ctx.fillRect(0, 0, width, height);

  const vw = videoEl.videoWidth || 0;
  const vh = videoEl.videoHeight || 0;

  if (vw > 0 && vh > 0 && videoEl.readyState >= 2) {
    const filterStr = buildFilterString(state);

    // 1. Optional blurred atmospheric backdrop for Blur-Fit mode
    if (state.fitMode === 'blur-fit') {
      ctx.save();
      try {
        ctx.filter = `blur(24px) brightness(0.55)${filterStr !== 'none' ? ` ${filterStr}` : ''}`;
      } catch {
        // Ignore if browser canvas filter unsupported
      }
      const coverScale = Math.max(width / vw, height / vh) * 1.1;
      const bw = vw * coverScale;
      const bh = vh * coverScale;
      ctx.drawImage(videoEl, (width - bw) / 2, (height - bh) / 2, bw, bh);
      ctx.restore();
    }

    // 2. Foreground subject with zoom & pan
    ctx.save();
    try {
      ctx.filter = filterStr;
    } catch {
      // Ignore if browser canvas filter unsupported
    }

    const baseScale =
      state.fitMode === 'cover'
        ? Math.max(width / vw, height / vh)
        : Math.min(width / vw, height / vh);

    const effectiveScale = baseScale * Math.max(1, state.zoom);
    const drawW = vw * effectiveScale;
    const drawH = vh * effectiveScale;

    const maxPanX = Math.max(Math.abs(drawW - width) / 2, width * 0.25);
    const maxPanY = Math.max(Math.abs(drawH - height) / 2, height * 0.25);
    const offsetX = (state.panX / 100) * maxPanX;
    const offsetY = (state.panY / 100) * maxPanY;

    const drawX = (width - drawW) / 2 + offsetX;
    const drawY = (height - drawH) / 2 + offsetY;

    ctx.drawImage(videoEl, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 3. Timed Text Overlays
  const shortEdge = Math.min(width, height);
  const scaleFactor = shortEdge / 720;

  for (const overlay of state.overlays) {
    if (!overlay.text.trim()) continue;
    if (currentTimeSec < overlay.startTime || currentTimeSec > overlay.endTime) continue;

    const elapsed = Math.max(0, currentTimeSec - overlay.startTime);
    const remaining = Math.max(0, overlay.endTime - currentTimeSec);
    const animDur = 0.28;
    const inT = Math.min(1, elapsed / animDur);
    const outT = Math.min(1, remaining / 0.2);

    let alpha = 1;
    let animScale = 1;
    let slideOffset = 0;

    if (overlay.animation === 'fade') {
      alpha = Math.min(inT, outT);
    } else if (overlay.animation === 'pop') {
      alpha = Math.min(inT, outT);
      animScale = 0.78 + 0.22 * (1 - Math.pow(1 - inT, 3));
    } else if (overlay.animation === 'slide-up') {
      alpha = Math.min(inT, outT);
      slideOffset = (1 - Math.pow(1 - inT, 3)) * 0 + (1 - inT) * 28 * scaleFactor;
    }

    const fontSizePx = Math.max(16, Math.round(overlay.fontSize * scaleFactor));
    const lineHeight = Math.round(fontSizePx * 1.28);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `800 ${fontSizePx}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxTextWidth = width * 0.84;
    const lines = wrapCanvasText(ctx, overlay.text, maxTextWidth);
    const measuredWidths = lines.map((line) => ctx.measureText(line).width);
    const boxWidth = Math.min(
      width * 0.92,
      Math.max(...measuredWidths, 40) + fontSizePx * 1.15
    );
    const boxHeight = lines.length * lineHeight + fontSizePx * 0.65;

    let baseCenterY = height * 0.5;
    if (overlay.position === 'top') baseCenterY = height * 0.16;
    if (overlay.position === 'bottom') baseCenterY = height * 0.82;
    const centerY =
      baseCenterY + (overlay.offsetYPercent / 100) * height + slideOffset;
    const centerX = width / 2;

    ctx.translate(centerX, centerY);
    if (animScale !== 1) ctx.scale(animScale, animScale);

    if (overlay.bgOpacity > 0.02) {
      ctx.fillStyle = hexToRgba(overlay.bgColor, overlay.bgOpacity);
      drawRoundedRectPath(
        ctx,
        -boxWidth / 2,
        -boxHeight / 2,
        boxWidth,
        boxHeight,
        14 * scaleFactor
      );
      ctx.fill();
    }

    ctx.fillStyle = overlay.textColor || '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.max(4, fontSizePx * 0.14);
    ctx.shadowOffsetY = Math.max(1, fontSizePx * 0.05);

    const startLineY = -((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 0, startLineY + idx * lineHeight);
    });

    ctx.restore();
  }

  ctx.restore();
}

export async function createProceduralMusicWavBlob(
  preset: 'lofi' | 'upbeat' | 'ambient',
  durationSec = 10
): Promise<Blob> {
  const sampleRate = 44100;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.42;
  master.connect(offline.destination);

  const notes =
    preset === 'lofi'
      ? [261.63, 329.63, 392.0, 493.88, 293.66, 349.23, 440.0, 523.25]
      : preset === 'upbeat'
      ? [261.63, 392.0, 440.0, 523.25, 349.23, 440.0, 523.25, 659.25]
      : [196.0, 246.94, 293.66, 392.0, 220.0, 261.63, 329.63, 440.0];

  const stepDur = preset === 'upbeat' ? 0.5 : preset === 'lofi' ? 1.0 : 1.25;
  const steps = Math.ceil(durationSec / stepDur);

  for (let i = 0; i < steps; i++) {
    const start = i * stepDur;
    const freq = notes[i % notes.length];
    const osc = offline.createOscillator();
    const env = offline.createGain();

    osc.type = preset === 'upbeat' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(0.28, start + 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, Math.min(durationSec, start + stepDur * 0.95));

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(Math.min(durationSec, start + stepDur));

    if (preset !== 'ambient') {
      // Soft rhythmic pulse bass
      const bassOsc = offline.createOscillator();
      const bassEnv = offline.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(freq / 2, start);
      bassEnv.gain.setValueAtTime(0.0001, start);
      bassEnv.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, Math.min(durationSec, start + 0.36));
      bassOsc.connect(bassEnv);
      bassEnv.connect(master);
      bassOsc.start(start);
      bassOsc.stop(Math.min(durationSec, start + 0.38));
    }
  }

  const rendered = await offline.startRendering();
  return audioBufferToWavBlob(rendered);
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function drawSampleFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  totalSec: number
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#09123B');
  grad.addColorStop(0.5, '#1E236D');
  grad.addColorStop(1, '#5B21B6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Moving orbital glow shapes
  const t = (timeSec / totalSec) * Math.PI * 2;
  ctx.save();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
  ctx.beginPath();
  ctx.arc(w * 0.5 + Math.cos(t) * 140, h * 0.38 + Math.sin(t) * 80, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.beginPath();
  ctx.arc(w * 0.5 - Math.cos(t) * 150, h * 0.62 - Math.sin(t) * 90, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Center motion bars
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 12; i++) {
    const barH = 40 + Math.abs(Math.sin(timeSec * 3.5 + i * 0.55)) * 130;
    const barW = 24;
    const bx = w / 2 - (12 * 34) / 2 + i * 34;
    const by = h * 0.5 - barH / 2;
    drawRoundedRectPath(ctx, bx, by, barW, barH, 12);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SadhanBox AI Video Editor', w / 2, h * 0.24);
  ctx.fillStyle = '#FDE047';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Demo Clip · ${timeSec.toFixed(1)}s / ${totalSec.toFixed(1)}s`, w / 2, h * 0.78);
  ctx.restore();
}

export async function createSampleVideoFile(): Promise<File> {
  const width = 720;
  const height = 1280;
  const fps = 30;
  const durationSec = 6;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('HTML5 Canvas 2D is unavailable in this browser.');
  }

  // Fast WebCodecs generation (~200ms) when supported
  const avcCodec = await findSupportedH264Codec(width, height, fps);
  if (avcCodec && typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    try {
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: 'avc', width, height, frameRate: fps },
        fastStart: 'in-memory',
      });

      let encError: Error | null = null;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => {
          encError = err instanceof Error ? err : new Error(String(err));
        },
      });

      encoder.configure({
        codec: avcCodec,
        width,
        height,
        bitrate: 2_500_000,
        framerate: fps,
      });

      const totalFrames = fps * durationSec;
      for (let i = 0; i < totalFrames; i++) {
        if (encError) throw encError;
        const timeSec = i / fps;
        drawSampleFrame(ctx, width, height, timeSec, durationSec);
        const frame = new VideoFrame(canvas, {
          timestamp: Math.round(timeSec * 1_000_000),
          duration: Math.round((1 / fps) * 1_000_000),
        });
        encoder.encode(frame, { keyFrame: i % 30 === 0 });
        frame.close();
      }

      await encoder.flush();
      encoder.close();
      muxer.finalize();

      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      return new File([blob], 'sadhanbox-sample-reel.mp4', { type: 'video/mp4' });
    } catch {
      // Fall through to MediaRecorder
    }
  }

  // Fallback: short 3-second MediaRecorder clip
  const stream = canvas.captureStream(24);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
    ? 'video/webm;codecs=vp8'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType: mime });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<File>((resolve, reject) => {
    const sampleDur = 3.5;
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime });
      resolve(new File([blob], 'sadhanbox-sample-reel.webm', { type: mime }));
    };
    recorder.onerror = () => reject(new Error('Unable to synthesize sample clip.'));

    recorder.start(100);
    const startMs = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startMs) / 1000;
      if (elapsed >= sampleDur) {
        recorder.stop();
        return;
      }
      drawSampleFrame(ctx, width, height, elapsed, sampleDur);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

async function findSupportedH264Codec(
  width: number,
  height: number,
  fps: number
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  const candidates = ['avc1.4d002a', 'avc1.42001f', 'avc1.640028', 'avc1.42E01E'];
  for (const codec of candidates) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        framerate: fps,
        bitrate: 3_500_000,
      });
      if (support.supported) return codec;
    } catch {
      // try next profile
    }
  }
  return null;
}

async function isAacAudioEncoderSupported(sampleRate: number, numberOfChannels: number): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return false;
  try {
    const res = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels,
      bitrate: 128_000,
    });
    return Boolean(res.supported);
  } catch {
    return false;
  }
}

async function mixAudioTracksToBuffer(params: {
  videoFile: File;
  bgAudioFile: File | null;
  state: VideoEditorState;
  outputDurationSec: number;
}): Promise<AudioBuffer | null> {
  const { videoFile, bgAudioFile, state, outputDurationSec } = params;
  const wantVideoAudio = state.videoVolume > 0.01;
  const wantBgAudio = Boolean(bgAudioFile) && state.bgVolume > 0.01;
  if (!wantVideoAudio && !wantBgAudio) return null;

  const sampleRate = 48000;
  const totalSamples = Math.max(1, Math.ceil(outputDurationSec * sampleRate));
  const decodeCtx = new AudioContext({ sampleRate });

  let videoDecoded: AudioBuffer | null = null;
  let bgDecoded: AudioBuffer | null = null;

  try {
    if (wantVideoAudio) {
      try {
        const videoBytes = await videoFile.arrayBuffer();
        videoDecoded = await decodeCtx.decodeAudioData(videoBytes.slice(0));
      } catch {
        videoDecoded = null;
      }
    }

    if (wantBgAudio && bgAudioFile) {
      try {
        const bgBytes = await bgAudioFile.arrayBuffer();
        bgDecoded = await decodeCtx.decodeAudioData(bgBytes.slice(0));
      } catch {
        bgDecoded = null;
      }
    }
  } finally {
    await decodeCtx.close().catch(() => undefined);
  }

  if (!videoDecoded && !bgDecoded) return null;

  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  if (videoDecoded && wantVideoAudio) {
    const src = offline.createBufferSource();
    src.buffer = videoDecoded;
    src.playbackRate.value = Math.max(0.25, Math.min(4, state.playbackSpeed));
    const gain = offline.createGain();
    gain.gain.value = state.videoVolume;
    src.connect(gain);
    gain.connect(offline.destination);
    const trimmedSrcDuration = Math.max(0.1, state.trimEnd - state.trimStart);
    src.start(0, Math.max(0, state.trimStart), trimmedSrcDuration);
  }

  if (bgDecoded && wantBgAudio) {
    const src = offline.createBufferSource();
    src.buffer = bgDecoded;
    src.loop = state.loopBgAudio;
    const gain = offline.createGain();
    gain.gain.value = state.bgVolume;
    src.connect(gain);
    gain.connect(offline.destination);
    const offset = Math.max(0, Math.min(bgDecoded.duration - 0.05, state.bgOffset));
    if (state.loopBgAudio) {
      src.start(0, offset);
    } else {
      src.start(0, offset, Math.min(outputDurationSec, Math.max(0.05, bgDecoded.duration - offset)));
    }
  }

  return offline.startRendering();
}

function seekVideoElement(video: HTMLVideoElement, targetTimeSec: number): Promise<void> {
  return new Promise((resolve) => {
    const clamped = Math.max(0, targetTimeSec);
    if (Math.abs(video.currentTime - clamped) < 0.005 && video.readyState >= 2) {
      resolve();
      return;
    }
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      video.removeEventListener('seeked', done);
      resolve();
    };
    video.addEventListener('seeked', done, { once: true });
    video.currentTime = clamped;
    window.setTimeout(done, 450);
  });
}

async function waitVideoMetadata(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= 1) return;
  await new Promise<void>((resolve, reject) => {
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('Could not decode the selected video file.'));
    };
    const cleanup = () => {
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('error', onError);
    };
    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('error', onError);
  });
}

export async function exportEditedVideo(params: {
  videoFile: File;
  videoDuration: number;
  bgAudioFile: File | null;
  state: VideoEditorState;
  quality: ExportQuality;
  onProgress: (info: ExportProgressInfo) => void;
  signal?: AbortSignal;
}): Promise<ExportResult> {
  const { videoFile, bgAudioFile, state, quality, onProgress, signal } = params;
  const trimmedSourceSec = Math.max(0.25, state.trimEnd - state.trimStart);
  const outputDurationSec = Math.max(0.25, trimmedSourceSec / Math.max(0.25, state.playbackSpeed));
  const { width, height } = getCanvasDimensions(state.aspectRatio, quality);
  const fps = 30;

  if (signal?.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }

  onProgress({ percent: 4, stage: 'Preparing video canvas & audio mix...' });

  const mixedAudioBuffer = await mixAudioTracksToBuffer({
    videoFile,
    bgAudioFile,
    state,
    outputDurationSec,
  });

  if (signal?.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }

  const avcCodec = await findSupportedH264Codec(width, height, fps);
  const needsAudioTrack = Boolean(mixedAudioBuffer);
  const aacSupported = needsAudioTrack
    ? await isAacAudioEncoderSupported(48000, 2)
    : true;

  // Primary Path: Frame-exact WebCodecs H.264 + AAC -> genuine fast-start MP4
  if (
    avcCodec &&
    aacSupported &&
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined'
  ) {
    const hiddenVideo = document.createElement('video');
    hiddenVideo.muted = true;
    hiddenVideo.playsInline = true;
    hiddenVideo.preload = 'auto';
    const videoUrl = URL.createObjectURL(videoFile);
    hiddenVideo.src = videoUrl;

    try {
      await waitVideoMetadata(hiddenVideo);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Unable to initialize 2D export canvas.');

      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: 'avc', width, height, frameRate: fps },
        ...(mixedAudioBuffer
          ? {
              audio: {
                codec: 'aac',
                numberOfChannels: 2,
                sampleRate: mixedAudioBuffer.sampleRate,
              },
            }
          : {}),
        fastStart: 'in-memory',
      });

      let encoderError: Error | null = null;
      const videoEncoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error(String(err));
        },
      });

      videoEncoder.configure({
        codec: avcCodec,
        width,
        height,
        bitrate: quality === '1080p' ? 5_200_000 : 3_200_000,
        framerate: fps,
      });

      let audioEncoder: AudioEncoder | null = null;
      if (mixedAudioBuffer && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
        audioEncoder = new AudioEncoder({
          output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
          error: (err) => {
            encoderError = err instanceof Error ? err : new Error(String(err));
          },
        });
        audioEncoder.configure({
          codec: 'mp4a.40.2',
          numberOfChannels: 2,
          sampleRate: mixedAudioBuffer.sampleRate,
          bitrate: 128_000,
        });
      }

      const totalFrames = Math.max(1, Math.round(outputDurationSec * fps));
      for (let i = 0; i < totalFrames; i++) {
        if (signal?.aborted) {
          videoEncoder.close();
          audioEncoder?.close();
          throw new DOMException('Export cancelled', 'AbortError');
        }
        if (encoderError) throw encoderError;

        const outTimeSec = i / fps;
        const sourceTimeSec = Math.min(
          state.trimEnd,
          state.trimStart + outTimeSec * state.playbackSpeed
        );

        await seekVideoElement(hiddenVideo, sourceTimeSec);
        renderEditedVideoFrame(ctx, hiddenVideo, width, height, state, sourceTimeSec);

        // Wait gently if encoder queue builds up
        while (videoEncoder.encodeQueueSize > 8) {
          await new Promise((r) => setTimeout(r, 12));
        }

        const frame = new VideoFrame(canvas, {
          timestamp: Math.round(outTimeSec * 1_000_000),
          duration: Math.round((1 / fps) * 1_000_000),
        });
        videoEncoder.encode(frame, { keyFrame: i % 30 === 0 });
        frame.close();

        if (i % 3 === 0 || i === totalFrames - 1) {
          const pct = Math.min(86, Math.round(8 + ((i + 1) / totalFrames) * 78));
          onProgress({
            percent: pct,
            stage: `Rendering frame ${i + 1} / ${totalFrames}...`,
          });
        }
      }

      if (mixedAudioBuffer && audioEncoder) {
        onProgress({ percent: 89, stage: 'Encoding mixed audio track...' });
        const ch0 = mixedAudioBuffer.getChannelData(0);
        const ch1 =
          mixedAudioBuffer.numberOfChannels > 1 ? mixedAudioBuffer.getChannelData(1) : ch0;
        const totalSamples = mixedAudioBuffer.length;
        const chunkFrames = 4096;

        for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
          if (signal?.aborted) {
            videoEncoder.close();
            audioEncoder.close();
            throw new DOMException('Export cancelled', 'AbortError');
          }
          const count = Math.min(chunkFrames, totalSamples - offset);
          const planar = new Float32Array(count * 2);
          planar.set(ch0.subarray(offset, offset + count), 0);
          planar.set(ch1.subarray(offset, offset + count), count);

          const audioData = new AudioData({
            format: 'f32-planar',
            sampleRate: mixedAudioBuffer.sampleRate,
            numberOfFrames: count,
            numberOfChannels: 2,
            timestamp: Math.round((offset / mixedAudioBuffer.sampleRate) * 1_000_000),
            data: planar,
          });
          audioEncoder.encode(audioData);
          audioData.close();
        }
        await audioEncoder.flush();
        audioEncoder.close();
      }

      onProgress({ percent: 95, stage: 'Finalizing MP4 container...' });
      await videoEncoder.flush();
      videoEncoder.close();
      muxer.finalize();

      onProgress({ percent: 100, stage: 'Complete' });
      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      return {
        blob,
        mimeType: 'video/mp4',
        extension: 'mp4',
        engine: 'webcodecs-mp4',
        durationSec: outputDurationSec,
        width,
        height,
      };
    } finally {
      URL.revokeObjectURL(videoUrl);
    }
  }

  // Fallback Path: Real-time Canvas.captureStream + AudioContext + MediaRecorder
  return exportViaMediaRecorder({
    videoFile,
    mixedAudioBuffer,
    state,
    width,
    height,
    outputDurationSec,
    onProgress,
    signal,
  });
}

async function exportViaMediaRecorder(params: {
  videoFile: File;
  mixedAudioBuffer: AudioBuffer | null;
  state: VideoEditorState;
  width: number;
  height: number;
  outputDurationSec: number;
  onProgress: (info: ExportProgressInfo) => void;
  signal?: AbortSignal;
}): Promise<ExportResult> {
  const {
    videoFile,
    mixedAudioBuffer,
    state,
    width,
    height,
    outputDurationSec,
    onProgress,
    signal,
  } = params;

  const hiddenVideo = document.createElement('video');
  hiddenVideo.muted = true;
  hiddenVideo.playsInline = true;
  const videoUrl = URL.createObjectURL(videoFile);
  hiddenVideo.src = videoUrl;

  await waitVideoMetadata(hiddenVideo);
  await seekVideoElement(hiddenVideo, state.trimStart);
  hiddenVideo.playbackRate = state.playbackSpeed;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    URL.revokeObjectURL(videoUrl);
    throw new Error('Unable to initialize 2D export canvas.');
  }

  const stream = canvas.captureStream(30);
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;

  if (mixedAudioBuffer) {
    audioCtx = new AudioContext({ sampleRate: mixedAudioBuffer.sampleRate });
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = mixedAudioBuffer;
    audioSource.connect(dest);
    dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
  }

  const mimeCandidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime =
    mimeCandidates.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ||
    'video/webm';

  const recorder = new MediaRecorder(stream, {
    mimeType: chosenMime,
    videoBitsPerSecond: 3_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<ExportResult>((resolve, reject) => {
    let rafId = 0;
    let stopped = false;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      hiddenVideo.pause();
      if (audioSource) {
        try {
          audioSource.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtx) {
        audioCtx.close().catch(() => undefined);
      }
      URL.revokeObjectURL(videoUrl);
    };

    const handleAbort = () => {
      if (stopped) return;
      stopped = true;
      try {
        recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Export cancelled', 'AbortError'));
    };

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    recorder.onstop = () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
      cleanup();
      if (stopped && signal?.aborted) return;
      const blob = new Blob(chunks, { type: chosenMime });
      const ext: 'mp4' | 'webm' = chosenMime.includes('mp4') ? 'mp4' : 'webm';
      onProgress({ percent: 100, stage: 'Complete' });
      resolve({
        blob,
        mimeType: chosenMime,
        extension: ext,
        engine: 'mediarecorder',
        durationSec: outputDurationSec,
        width,
        height,
      });
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('MediaRecorder export failed in this browser.'));
    };

    recorder.start(150);
    if (audioSource) audioSource.start(0);
    void hiddenVideo.play();

    const startWallMs = performance.now();
    const renderLoop = () => {
      if (stopped) return;
      const elapsedOut = (performance.now() - startWallMs) / 1000;
      const srcTime = Math.min(state.trimEnd, state.trimStart + elapsedOut * state.playbackSpeed);
      renderEditedVideoFrame(ctx, hiddenVideo, width, height, state, srcTime);

      const pct = Math.min(98, Math.round(10 + (elapsedOut / outputDurationSec) * 88));
      onProgress({
        percent: pct,
        stage: `Recording ${elapsedOut.toFixed(1)}s / ${outputDurationSec.toFixed(1)}s...`,
      });

      if (elapsedOut >= outputDurationSec || hiddenVideo.ended) {
        stopped = true;
        recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);
  });
}
