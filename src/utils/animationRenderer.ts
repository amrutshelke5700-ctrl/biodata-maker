import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type {
  AnimationArtStyle,
  AnimationAspectRatio,
  AnimationCameraMotion,
  AnimationMode,
  AnimationParticleEffect,
} from '../services/animationService';

export interface AnimationPreviewExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
  encoderUsed: 'webcodecs-h264' | 'mediarecorder';
}

export function getAnimationCanvasSize(
  aspectRatio: AnimationAspectRatio,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const short = quality === '1080p' ? 1080 : 720;
  const long = quality === '1080p' ? 1920 : 1280;
  if (aspectRatio === '1:1') {
    return { width: short, height: short };
  }
  if (aspectRatio === '16:9') {
    return { width: long, height: short };
  }
  return { width: short, height: long };
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function drawParticleLayer(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  effect: AnimationParticleEffect;
  accentHex: string;
}): void {
  const { ctx, width, height, timeSec, effect, accentHex } = params;

  ctx.save();
  if (effect === 'neon-rain') {
    const drops = 55;
    ctx.lineCap = 'round';
    for (let i = 0; i < drops; i++) {
      const rx = seededRand(i + 1) * width;
      const speed = 380 + seededRand(i + 20) * 440;
      const ry = ((seededRand(i + 50) * height + timeSec * speed) % (height + 90)) - 45;
      const len = 18 + seededRand(i + 90) * 28;
      ctx.strokeStyle = i % 3 === 0 ? accentHex : 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + len);
      ctx.stroke();
    }
  } else if (effect === 'sakura-drift') {
    const petals = 34;
    for (let i = 0; i < petals; i++) {
      const baseX = seededRand(i + 3) * width;
      const driftX = baseX + Math.sin(timeSec * 1.4 + i) * 45 + timeSec * 22;
      const px = ((driftX % (width + 60)) + width + 60) % (width + 60) - 30;
      const py = ((seededRand(i + 31) * height + timeSec * (55 + seededRand(i + 7) * 45)) % (height + 60)) - 30;
      const r = 5 + seededRand(i + 61) * 7;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(timeSec * 1.8 + i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 207, 232, 0.85)' : accentHex;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (effect === 'speed-lines') {
    const cx = width / 2;
    const cy = height * 0.45;
    const rays = 36;
    const maxR = Math.hypot(width, height) * 0.72;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2 + Math.sin(timeSec * 2 + i) * 0.02;
      const pulse = ((timeSec * 2.2 + seededRand(i + 15)) % 1);
      const innerR = maxR * (0.28 + pulse * 0.42);
      const outerR = innerR + maxR * 0.24;
      ctx.strokeStyle = i % 3 === 0 ? accentHex : 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = i % 2 === 0 ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.stroke();
    }
  } else if (effect === 'starfield') {
    const stars = 72;
    const cx = width / 2;
    const cy = height / 2;
    for (let i = 0; i < stars; i++) {
      const angle = seededRand(i + 11) * Math.PI * 2;
      const phase = (seededRand(i + 44) + timeSec * (0.22 + seededRand(i + 88) * 0.28)) % 1;
      const dist = phase * Math.max(width, height) * 0.65;
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + Math.sin(angle) * dist;
      const size = 1 + phase * 3.4;
      ctx.fillStyle = i % 5 === 0 ? accentHex : `rgba(255, 255, 255, ${0.35 + phase * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (effect === 'golden-bokeh') {
    const orbs = 26;
    for (let i = 0; i < orbs; i++) {
      const ox = seededRand(i + 5) * width + Math.sin(timeSec * 0.9 + i) * 26;
      const rise = (seededRand(i + 25) * height - timeSec * (28 + seededRand(i + 55) * 32));
      const oy = ((rise % (height + 80)) + height + 80) % (height + 80) - 40;
      const radius = 8 + seededRand(i + 77) * 22;
      const grad = ctx.createRadialGradient(ox, oy, 1, ox, oy, radius);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      grad.addColorStop(0.5, 'rgba(251, 191, 36, 0.35)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // fireflies
    const flies = 38;
    for (let i = 0; i < flies; i++) {
      const fx =
        seededRand(i + 2) * width + Math.sin(timeSec * (0.8 + seededRand(i + 12)) + i) * 34;
      const fy =
        seededRand(i + 18) * height + Math.cos(timeSec * (0.7 + seededRand(i + 29)) + i) * 28;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 2.5 + i));
      const rad = 3 + seededRand(i + 65) * 5;
      ctx.fillStyle = i % 3 === 0 ? accentHex : `rgba(217, 249, 157, ${twinkle})`;
      ctx.shadowColor = accentHex;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(fx, fy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function renderAnimationFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  mode: AnimationMode;
  sourceImg: HTMLImageElement | null;
  artStyle: AnimationArtStyle;
  cameraMotion: AnimationCameraMotion;
  particleEffect: AnimationParticleEffect;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  overlayTitle: string;
  showTitleCard: boolean;
  timeSec: number;
  durationSec: number;
}): void {
  const {
    ctx,
    width,
    height,
    mode,
    sourceImg,
    artStyle,
    cameraMotion,
    particleEffect,
    primaryHex,
    secondaryHex,
    accentHex,
    overlayTitle,
    showTitleCard,
    timeSec,
    durationSec,
  } = params;

  const t = Math.min(1, Math.max(0, durationSec > 0 ? timeSec / durationSec : 0));
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);

  // Camera motion transforms
  let zoom = 1.06;
  let panX = 0;
  let panY = 0;
  let rot = 0;

  if (cameraMotion === 'zoom-in') {
    zoom = 1.02 + ease * 0.16;
    panY = -ease * height * 0.015;
  } else if (cameraMotion === 'zoom-out') {
    zoom = 1.18 - ease * 0.14;
  } else if (cameraMotion === 'pan-left') {
    zoom = 1.14;
    panX = (0.5 - ease) * width * 0.09;
  } else if (cameraMotion === 'pan-right') {
    zoom = 1.14;
    panX = (ease - 0.5) * width * 0.09;
  } else {
    zoom = 1.1 + Math.sin(t * Math.PI * 2) * 0.04;
    panX = Math.sin(t * Math.PI * 2) * width * 0.025;
    panY = Math.cos(t * Math.PI * 2) * height * 0.02;
    rot = Math.sin(t * Math.PI * 2) * 0.015;
  }

  // Base atmospheric gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, primaryHex);
  bgGrad.addColorStop(0.58, secondaryHex);
  bgGrad.addColorStop(1, '#090D1F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (mode === 'image' && sourceImg && sourceImg.naturalWidth > 0) {
    ctx.save();
    ctx.translate(width / 2 + panX, height / 2 + panY);
    ctx.rotate(rot);

    // Style-aware canvas filter
    if (artStyle === 'anime') {
      ctx.filter = 'saturate(1.28) contrast(1.08)';
    } else if (artStyle === 'cyber-neon') {
      ctx.filter = 'saturate(1.35) contrast(1.14)';
    } else if (artStyle === 'watercolor') {
      ctx.filter = 'saturate(1.12) brightness(1.04)';
    } else if (artStyle === 'cinematic') {
      ctx.filter = 'contrast(1.15) saturate(1.1)';
    }

    const coverScale =
      Math.max(width / sourceImg.naturalWidth, height / sourceImg.naturalHeight) * zoom;
    const drawW = sourceImg.naturalWidth * coverScale;
    const drawH = sourceImg.naturalHeight * coverScale;
    ctx.drawImage(sourceImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Soft color wash blend
    ctx.save();
    ctx.globalAlpha = 0.16;
    const sheen = ctx.createRadialGradient(
      width * (0.25 + 0.5 * ease),
      height * 0.3,
      10,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    sheen.addColorStop(0, accentHex);
    sheen.addColorStop(1, 'transparent');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else {
    // Procedural multi-layer animated world for Text-to-Animation
    ctx.save();
    ctx.translate(width / 2 + panX * 0.6, height / 2 + panY * 0.6);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    // Glowing celestial orb / sun / moon
    const orbX = width * (0.35 + 0.3 * Math.sin(t * Math.PI));
    const orbY = height * (0.34 - 0.06 * Math.sin(t * Math.PI));
    const orbRadius = Math.min(width, height) * 0.19;
    const orbGrad = ctx.createRadialGradient(orbX, orbY, orbRadius * 0.15, orbX, orbY, orbRadius * 2.2);
    orbGrad.addColorStop(0, '#FFFFFF');
    orbGrad.addColorStop(0.28, accentHex);
    orbGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbRadius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated orbital rings (for 3D / Cyber / Synth styles)
    ctx.save();
    ctx.translate(width / 2, height * 0.42);
    ctx.rotate(timeSec * 0.35);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = Math.max(2, width * 0.004);
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.36, height * 0.12, 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.28, height * 0.09, -0.35, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();

    // Parallax undulating landscape waves (3 depth layers)
    const layers = [
      { yFrac: 0.62, amp: 24, speed: 0.7, alpha: 0.35, color: secondaryHex },
      { yFrac: 0.72, amp: 32, speed: 1.15, alpha: 0.58, color: primaryHex },
      { yFrac: 0.83, amp: 22, speed: 1.65, alpha: 0.9, color: '#090D1F' },
    ];
    layers.forEach((layer, idx) => {
      ctx.save();
      ctx.globalAlpha = layer.alpha;
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 18) {
        const y =
          height * layer.yFrac +
          Math.sin(x * 0.0065 + timeSec * layer.speed + idx * 1.4) * layer.amp +
          Math.cos(x * 0.003 - timeSec * 0.5) * (layer.amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Floating kinetic 3D lanterns / geometric accents
    for (let k = 0; k < 5; k++) {
      const lx = width * (0.14 + k * 0.18) + Math.sin(timeSec * 1.1 + k) * 18;
      const ly =
        height * (0.25 + (k % 3) * 0.14) - ((timeSec * (18 + k * 5)) % (height * 0.22));
      const boxS = Math.min(width, height) * (0.025 + (k % 2) * 0.012);
      ctx.save();
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.82;
      ctx.shadowColor = accentHex;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.roundRect(lx - boxS / 2, ly - boxS * 0.65, boxS, boxS * 1.3, 6);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Atmospheric animated particle layer
  drawParticleLayer({
    ctx,
    width,
    height,
    timeSec,
    effect: particleEffect,
    accentHex,
  });

  // Bottom vignette & kinetic title card
  if (showTitleCard && overlayTitle.trim()) {
    const scrim = ctx.createLinearGradient(0, height * 0.68, 0, height);
    scrim.addColorStop(0, 'rgba(9, 13, 31, 0)');
    scrim.addColorStop(1, 'rgba(9, 13, 31, 0.85)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, height * 0.68, width, height * 0.32);

    const fontSize = Math.round(Math.min(width, height) * 0.056);
    ctx.save();
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const slideOffset = (1 - Math.min(1, timeSec / 0.55)) * 22;
    const alpha = Math.min(1, timeSec / 0.45);
    ctx.globalAlpha = alpha;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    const textW = Math.min(width * 0.86, ctx.measureText(overlayTitle.trim()).width + 44);
    const pillH = Math.round(fontSize * 1.85);
    const py = height - pillH - Math.round(height * 0.075) + slideOffset;
    ctx.beginPath();
    ctx.roundRect((width - textW) / 2, py, textW, pillH, 16);
    ctx.fill();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(overlayTitle.trim(), width / 2, py + pillH / 2);
    ctx.restore();
  }

  // Subtle top progress bar
  if (durationSec > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, 0, width, 5);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, Math.round(width * t), 5);
  }
}

export async function exportAnimationPreviewVideo(params: {
  mode: AnimationMode;
  sourceImageUrl?: string;
  artStyle: AnimationArtStyle;
  cameraMotion: AnimationCameraMotion;
  particleEffect: AnimationParticleEffect;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  overlayTitle: string;
  showTitleCard: boolean;
  aspectRatio: AnimationAspectRatio;
  quality: '720p' | '1080p';
  durationSec: number;
  onProgress?: (percent: number, stage: string) => void;
}): Promise<AnimationPreviewExportResult> {
  const {
    mode,
    sourceImageUrl,
    artStyle,
    cameraMotion,
    particleEffect,
    primaryHex,
    secondaryHex,
    accentHex,
    overlayTitle,
    showTitleCard,
    aspectRatio,
    quality,
    durationSec,
    onProgress,
  } = params;

  const fps = 30;
  const { width, height } = getAnimationCanvasSize(aspectRatio, quality);
  onProgress?.(6, 'Preparing animation keyframes...');

  let loadedImg: HTMLImageElement | null = null;
  if (mode === 'image' && sourceImageUrl) {
    loadedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Unable to load reference image for animation.'));
      img.src = sourceImageUrl;
    });
  }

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
      bitrate: quality === '1080p' ? 6_000_000 : 3_400_000,
      framerate: fps,
    });

    const totalFrames = Math.max(1, Math.round(durationSec * fps));
    for (let f = 0; f < totalFrames; f++) {
      const timeSec = f / fps;
      renderAnimationFrame({
        ctx,
        width,
        height,
        mode,
        sourceImg: loadedImg,
        artStyle,
        cameraMotion,
        particleEffect,
        primaryHex,
        secondaryHex,
        accentHex,
        overlayTitle,
        showTitleCard,
        timeSec,
        durationSec,
      });

      const vf = new VideoFrame(canvas, {
        timestamp: Math.round((f * 1_000_000) / fps),
        duration: Math.round(1_000_000 / fps),
      });
      videoEncoder.encode(vf, { keyFrame: f % (fps * 2) === 0 });
      vf.close();

      if (f % 6 === 0) {
        onProgress?.(12 + Math.round((f / totalFrames) * 82), 'Encoding animated H.264 frames...');
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress?.(96, 'Finalizing MP4 container...');
    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    onProgress?.(100, 'Animation ready!');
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

  // Fallback to MediaRecorder if WebCodecs unavailable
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
      renderAnimationFrame({
        ctx,
        width,
        height,
        mode,
        sourceImg: loadedImg,
        artStyle,
        cameraMotion,
        particleEffect,
        primaryHex,
        secondaryHex,
        accentHex,
        overlayTitle,
        showTitleCard,
        timeSec,
        durationSec,
      });
      onProgress?.(12 + Math.round((elapsedMs / totalMs) * 84), 'Recording animated clip...');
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
  onProgress?.(100, 'Animation ready!');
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
