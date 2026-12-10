import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import {
  CINEMATIC_GRADE_OPTIONS,
  CinematicAspectRatio,
  CinematicCameraMove,
  CinematicColorGrade,
} from '../services/cinematicService';
import { encodeFramesToGifBlob } from './gifEncoder';

export interface CinematicPreviewExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm' | 'gif';
  durationSec: number;
  width: number;
  height: number;
  encoderUsed: 'webcodecs-h264' | 'mediarecorder' | 'gif89a';
}

export function getCinematicCanvasSize(
  aspectRatio: CinematicAspectRatio,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const short = quality === '1080p' ? 1080 : 720;
  const long = quality === '1080p' ? 1920 : 1280;
  if (aspectRatio === '1:1') {
    return { width: short, height: short };
  }
  if (aspectRatio === '9:16') {
    return { width: short, height: long };
  }
  return { width: long, height: short };
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 91.345 + 17.13) * 47453.5453;
  return x - Math.floor(x);
}

export function renderCinematicFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cameraMove: CinematicCameraMove;
  colorGrade: CinematicColorGrade;
  filmTitle: string;
  slateTag: string;
  anamorphicBars: boolean;
  showSlate: boolean;
  timeSec: number;
  durationSec: number;
  backdropImg?: HTMLImageElement | null;
}): void {
  const {
    ctx,
    width,
    height,
    cameraMove,
    colorGrade,
    filmTitle,
    slateTag,
    anamorphicBars,
    showSlate,
    timeSec,
    durationSec,
    backdropImg,
  } = params;

  const palette =
    CINEMATIC_GRADE_OPTIONS.find((g) => g.id === colorGrade) || CINEMATIC_GRADE_OPTIONS[0];
  const t = Math.min(1, Math.max(0, durationSec > 0 ? timeSec / durationSec : 0));
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);

  // Camera rig motion
  let zoom = 1.04;
  let camX = 0;
  let camY = 0;
  if (cameraMove === 'dolly-push') {
    zoom = 1.02 + ease * 0.16;
  } else if (cameraMove === 'drone-pullback') {
    zoom = 1.18 - ease * 0.15;
    camY = -ease * height * 0.03;
  } else if (cameraMove === 'crane-rise') {
    zoom = 1.08;
    camY = (0.5 - ease) * height * 0.1;
  } else if (cameraMove === 'tracking-pan') {
    zoom = 1.12;
    camX = (ease - 0.5) * width * 0.12;
  } else {
    zoom = 1.07 + Math.sin(t * Math.PI) * 0.04;
    camX = Math.sin(t * Math.PI * 1.5) * width * 0.04;
    camY = Math.cos(t * Math.PI * 1.2) * height * 0.02;
  }

  // Deep cinema sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(1, palette.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2 + camX * 0.35, height / 2 + camY * 0.35);
  ctx.scale(zoom, zoom);
  ctx.translate(-width / 2, -height / 2);

  const hasBackdrop = Boolean(backdropImg && backdropImg.naturalWidth > 0);
  if (hasBackdrop && backdropImg) {
    const coverScale = Math.max(width / backdropImg.naturalWidth, height / backdropImg.naturalHeight);
    const drawW = backdropImg.naturalWidth * coverScale;
    const drawH = backdropImg.naturalHeight * coverScale;
    ctx.drawImage(backdropImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

    // Subtle LUT atmospheric grade overlay
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = palette.skyMid;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Volumetric sun/light source + anamorphic horizontal lens flare streak
  const lightX = width * (0.5 + 0.14 * Math.sin(t * Math.PI));
  const lightY = height * (0.44 - 0.05 * ease);
  const sunGlow = ctx.createRadialGradient(
    lightX,
    lightY,
    8,
    lightX,
    lightY,
    Math.max(width, height) * 0.55
  );
  sunGlow.addColorStop(0, hasBackdrop ? 'rgba(255,255,255,0.45)' : '#FFFFFF');
  sunGlow.addColorStop(0.18, palette.accent);
  sunGlow.addColorStop(0.55, 'rgba(255,255,255,0.06)');
  sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  if (hasBackdrop) ctx.globalAlpha = 0.32;
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Anamorphic horizontal streak flare
  ctx.save();
  const streakGrad = ctx.createLinearGradient(0, lightY, width, lightY);
  streakGrad.addColorStop(0, 'rgba(255,255,255,0)');
  streakGrad.addColorStop(0.5, palette.accent);
  streakGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = (hasBackdrop ? 0.18 : 0.28) + 0.12 * Math.sin(timeSec * 2.3);
  ctx.fillStyle = streakGrad;
  ctx.fillRect(0, lightY - 2, width, 4);
  ctx.restore();

  // Parallax mountain / architectural ridges when using procedural scene
  if (!hasBackdrop) {
    const ridges = [
      { baseH: 0.58, amp: 0.07, parallax: 0.3, color: palette.skyMid, alpha: 0.72 },
      { baseH: 0.68, amp: 0.09, parallax: 0.65, color: palette.skyTop, alpha: 0.88 },
      { baseH: 0.79, amp: 0.05, parallax: 1.0, color: '#05070E', alpha: 0.98 },
    ];

    ridges.forEach((ridge, rIdx) => {
      ctx.save();
      ctx.globalAlpha = ridge.alpha;
      ctx.fillStyle = ridge.color;
      ctx.beginPath();
      ctx.moveTo(-width * 0.2, height * 1.2);
      for (let x = -width * 0.2; x <= width * 1.2; x += 24) {
        const shiftedX = x + camX * ridge.parallax;
        const n1 = Math.sin(shiftedX * 0.0045 + rIdx * 2.1) * height * ridge.amp;
        const n2 = Math.cos(shiftedX * 0.011 - rIdx) * height * (ridge.amp * 0.45);
        const y = height * ridge.baseH + n1 + n2;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width * 1.2, height * 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  // Ground reflection / mist haze band
  const mist = ctx.createLinearGradient(0, height * 0.56, 0, height * 0.82);
  mist.addColorStop(0, 'rgba(255,255,255,0)');
  mist.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  mist.addColorStop(1, 'rgba(5,7,14,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, height * 0.56, width, height * 0.26);

  // Shallow depth-of-field floating dust & bokeh motes
  for (let i = 0; i < 28; i++) {
    const bx = seededNoise(i + 3) * width + Math.sin(timeSec * 0.7 + i) * 18;
    const by = seededNoise(i + 37) * height - timeSec * (10 + seededNoise(i + 71) * 14);
    const wrappedY = ((by % height) + height) % height;
    const radius = 2 + seededNoise(i + 99) * 11;
    ctx.save();
    ctx.globalAlpha = 0.14 + seededNoise(i + 15) * 0.28;
    ctx.fillStyle = i % 3 === 0 ? palette.accent : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(bx, wrappedY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Letterbox cinema aspect bars (2.39:1 feel)
  const barH = anamorphicBars ? Math.round(height * 0.105) : 0;
  if (barH > 0) {
    ctx.fillStyle = '#030408';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);
  }

  // Film slate title & camera metadata
  if (showSlate && filmTitle.trim()) {
    const titleSize = Math.round(Math.min(width, height) * 0.062);
    const tagSize = Math.max(11, Math.round(titleSize * 0.34));
    const fadeIn = Math.min(1, timeSec / 0.65);
    const fadeOut = timeSec > durationSec - 0.5 ? Math.max(0, (durationSec - timeSec) / 0.5) : 1;
    ctx.save();
    ctx.globalAlpha = fadeIn * fadeOut;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const centerY = anamorphicBars ? height * 0.5 : height * 0.76;
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${titleSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(filmTitle.trim(), width / 2, centerY);

    if (slateTag.trim()) {
      ctx.fillStyle = palette.accent;
      ctx.font = `700 ${tagSize}px ui-monospace, SFMono-Regular, monospace`;
      ctx.fillText(slateTag.trim().toUpperCase(), width / 2, centerY + titleSize * 0.85);
    }
    ctx.restore();
  }

  // Subtle REC/24FPS viewfinder corner ticks when slate enabled
  if (showSlate) {
    const pad = Math.round(Math.min(width, height) * 0.035);
    const topY = barH + pad;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = `700 ${Math.max(10, Math.round(width * 0.015))}px ui-monospace, monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`24FPS · ${timeSec.toFixed(2)}s / ${durationSec.toFixed(1)}s`, pad, topY + 6);
    ctx.restore();
  }
}

async function loadBackdropImage(url?: string): Promise<HTMLImageElement | null> {
  if (!url) return null;
  return await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function exportCinematicPreviewVideo(params: {
  cameraMove: CinematicCameraMove;
  colorGrade: CinematicColorGrade;
  filmTitle: string;
  slateTag: string;
  anamorphicBars: boolean;
  showSlate: boolean;
  aspectRatio: CinematicAspectRatio;
  quality: '720p' | '1080p';
  durationSec?: number;
  backdropImageUrl?: string;
  onProgress?: (percent: number, stage: string) => void;
}): Promise<CinematicPreviewExportResult> {
  const {
    cameraMove,
    colorGrade,
    filmTitle,
    slateTag,
    anamorphicBars,
    showSlate,
    aspectRatio,
    quality,
    durationSec = 5,
    backdropImageUrl,
    onProgress,
  } = params;

  const fps = 24;
  const { width, height } = getCinematicCanvasSize(aspectRatio, quality);
  onProgress?.(8, 'Setting up 24fps anamorphic render...');
  const backdropImg = await loadBackdropImage(backdropImageUrl);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const hasWebCodecs = typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';

  if (hasWebCodecs) {
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height },
      fastStart: 'in-memory',
    });

    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => {
        throw e;
      },
    });

    videoEncoder.configure({
      codec: 'avc1.420028',
      width,
      height,
      bitrate: quality === '1080p' ? 6_500_000 : 3_800_000,
      framerate: fps,
    });

    const totalFrames = Math.max(1, Math.round(durationSec * fps));
    for (let f = 0; f < totalFrames; f++) {
      const timeSec = f / fps;
      renderCinematicFrame({
        ctx,
        width,
        height,
        cameraMove,
        colorGrade,
        filmTitle,
        slateTag,
        anamorphicBars,
        showSlate,
        timeSec,
        durationSec,
        backdropImg,
      });

      const vf = new VideoFrame(canvas, {
        timestamp: Math.round((f * 1_000_000) / fps),
        duration: Math.round(1_000_000 / fps),
      });
      videoEncoder.encode(vf, { keyFrame: f % (fps * 2) === 0 });
      vf.close();

      if (f % 5 === 0) {
        onProgress?.(12 + Math.round((f / totalFrames) * 82), 'Encoding 5s cinema frames...');
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress?.(96, 'Finalizing MP4 master...');
    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    onProgress?.(100, 'Cinema clip ready!');
    return {
      blob,
      mimeType: 'video/mp4',
      extension: 'mp4',
      durationSec,
      width,
      height,
      encoderUsed: 'webcodecs-h264',
    };
  }

  // Fallback to MediaRecorder
  const stream = canvas.captureStream(fps);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(250);
  const startPerf = performance.now();
  const totalMs = durationSec * 1000;

  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsedMs = performance.now() - startPerf;
      const timeSec = Math.min(durationSec, elapsedMs / 1000);
      renderCinematicFrame({
        ctx,
        width,
        height,
        cameraMove,
        colorGrade,
        filmTitle,
        slateTag,
        anamorphicBars,
        showSlate,
        timeSec,
        durationSec,
        backdropImg,
      });
      onProgress?.(12 + Math.round((elapsedMs / totalMs) * 84), 'Recording 5s cinema clip...');
      if (elapsedMs < totalMs) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  await stopped;
  const blob = new Blob(chunks, { type: mimeType });
  onProgress?.(100, 'Cinema clip ready!');
  return {
    blob,
    mimeType,
    extension: 'webm',
    durationSec,
    width,
    height,
    encoderUsed: 'mediarecorder',
  };
}

export async function exportCinematicGif(params: {
  cameraMove: CinematicCameraMove;
  colorGrade: CinematicColorGrade;
  filmTitle: string;
  slateTag: string;
  anamorphicBars: boolean;
  showSlate: boolean;
  aspectRatio: CinematicAspectRatio;
  durationSec?: number;
  backdropImageUrl?: string;
  onProgress?: (percent: number, stage: string) => void;
}): Promise<CinematicPreviewExportResult> {
  const {
    cameraMove,
    colorGrade,
    filmTitle,
    slateTag,
    anamorphicBars,
    showSlate,
    aspectRatio,
    durationSec = 4,
    backdropImageUrl,
    onProgress,
  } = params;

  const width = aspectRatio === '16:9' ? 640 : aspectRatio === '9:16' ? 405 : 480;
  const height = aspectRatio === '16:9' ? 360 : aspectRatio === '9:16' ? 720 : 480;
  const fps = 12;
  const totalFrames = Math.max(12, Math.round(durationSec * fps));

  onProgress?.(10, 'Loading HD GIF studio frames...');
  const backdropImg = await loadBackdropImage(backdropImageUrl);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true, alpha: false });
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const frames: ImageData[] = [];
  for (let f = 0; f < totalFrames; f++) {
    const timeSec = (f / totalFrames) * durationSec;
    renderCinematicFrame({
      ctx,
      width,
      height,
      cameraMove,
      colorGrade,
      filmTitle,
      slateTag,
      anamorphicBars,
      showSlate,
      timeSec,
      durationSec,
      backdropImg,
    });
    frames.push(ctx.getImageData(0, 0, width, height));
    if (f % 4 === 0) {
      onProgress?.(15 + Math.round((f / totalFrames) * 65), `Rendering HD GIF frame ${f + 1}/${totalFrames}...`);
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  onProgress?.(85, 'Encoding HD GIF89a loop...');
  await new Promise((r) => setTimeout(r, 0));
  const blob = encodeFramesToGifBlob(frames, width, height, fps);
  onProgress?.(100, 'HD GIF ready!');

  return {
    blob,
    mimeType: 'image/gif',
    extension: 'gif',
    durationSec,
    width,
    height,
    encoderUsed: 'gif89a',
  };
}
