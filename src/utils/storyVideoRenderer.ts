import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type {
  ArtSceneTheme,
  CameraMotionMode,
  StoryAspectRatio,
  StoryMusicMood,
  StorySceneItem,
  StorySubtitleMode,
} from '../services/storyVideoService';

export interface StoryExportProgress {
  percent: number;
  stage: string;
}

export interface StoryExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
}

export function getStoryCanvasSize(
  aspectRatio: StoryAspectRatio,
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

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return `rgba(251, 191, 36, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawMountainBand(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  baseY: number,
  amp: number,
  seed: number,
  fill: string,
  panOffset: number
): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-40, height + 20);
  const steps = 18;
  for (let i = -1; i <= steps + 1; i++) {
    const px = (i / steps) * width + panOffset;
    const ridge =
      Math.sin(i * 1.15 + seed) * amp * 0.55 +
      Math.cos(i * 0.65 + seed * 1.7) * amp * 0.45;
    ctx.lineTo(px, baseY - Math.abs(ridge));
  }
  ctx.lineTo(width + 40, height + 20);
  ctx.closePath();
  ctx.fill();
}

function drawIllustratedBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  artScene: ArtSceneTheme,
  cameraMotion: CameraMotionMode,
  skyTopHex: string,
  skyBottomHex: string,
  accentHex: string,
  progress: number,
  timeSec: number
): void {
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  ctx.save();

  // Camera transform applied gently to the illustrated world
  let camZoom = 1.03;
  let camPanX = 0;
  if (cameraMotion === 'zoom-in') {
    camZoom = 1.0 + progress * 0.08;
  } else if (cameraMotion === 'zoom-out') {
    camZoom = 1.09 - progress * 0.08;
  } else if (cameraMotion === 'pan-left') {
    camZoom = 1.06;
    camPanX = (0.5 - progress) * width * 0.045;
  } else {
    camZoom = 1.06;
    camPanX = (progress - 0.5) * width * 0.045;
  }

  ctx.translate(width / 2 + camPanX, height / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-width / 2, -height / 2);

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyTopHex || '#0F172A');
  sky.addColorStop(0.68, skyBottomHex || '#312E81');
  sky.addColorStop(1, '#090D1A');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, width + 80, height + 80);

  // Celestial body (sun, moon, or glow)
  const isNightScene =
    artScene === 'starry-night' ||
    artScene === 'forest-mystic' ||
    artScene === 'festival-lights' ||
    artScene === 'city-dreams';

  if (isNightScene) {
    // Twinkling stars
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197 + 43) % 100) * 0.01 * width;
      const sy = ((i * 131 + 19) % 52) * 0.01 * height;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 1.8 + i * 0.9));
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (1.2 + (i % 3) * 0.9) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const orbX = artScene === 'village-dawn' ? width * 0.5 : width * 0.72;
  const orbY =
    artScene === 'village-dawn'
      ? height * (0.48 - progress * 0.06)
      : height * 0.27;
  const orbR = (artScene === 'village-dawn' ? 92 : 64) * scale;

  const orbGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.2, orbX, orbY, orbR * 3.1);
  orbGlow.addColorStop(0, hexToRgba(accentHex || '#FBBF24', 0.62));
  orbGlow.addColorStop(0.45, hexToRgba(accentHex || '#FBBF24', 0.18));
  orbGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR * 3.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isNightScene ? '#F8FAFC' : accentHex || '#FBBF24';
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds
  for (let c = 0; c < 4; c++) {
    const cx = ((width * (0.2 + c * 0.26) + timeSec * (12 + c * 4)) % (width + 180)) - 90;
    const cy = height * (0.18 + (c % 2) * 0.11);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    drawRoundedRect(ctx, cx, cy, 150 * scale, 28 * scale, 14 * scale);
    ctx.fill();
  }

  // Scene-specific foreground world
  const horizonY = height * 0.68;

  if (artScene === 'ocean-horizon') {
    drawMountainBand(ctx, width, height, horizonY - 12 * scale, 54 * scale, 1.3, 'rgba(15,23,42,0.42)', camPanX * 0.25);
    // Shimmering ocean waves
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    seaGrad.addColorStop(0, 'rgba(14, 116, 144, 0.72)');
    seaGrad.addColorStop(1, '#060A17');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(-40, horizonY, width + 80, height - horizonY + 40);

    for (let w = 0; w < 6; w++) {
      const wy = horizonY + (w + 0.6) * ((height - horizonY) / 7);
      ctx.strokeStyle = hexToRgba(accentHex || '#FBBF24', 0.28 - w * 0.03);
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const yOff = Math.sin(x * 0.02 + timeSec * 2.2 + w) * 6 * scale;
        if (x === 0) ctx.moveTo(x, wy + yOff);
        else ctx.lineTo(x, wy + yOff);
      }
      ctx.stroke();
    }
  } else if (artScene === 'royal-fort') {
    drawMountainBand(ctx, width, height, horizonY - 30 * scale, 110 * scale, 2.2, 'rgba(15, 23, 42, 0.55)', camPanX * 0.2);
    // Sahyadri plateau & stone fort battlements
    ctx.fillStyle = '#0F172A';
    const fortW = width * 0.52;
    const fortX = (width - fortW) / 2;
    const fortTop = horizonY - 95 * scale;
    ctx.fillRect(fortX, fortTop, fortW, height - fortTop + 30);
    // Bastion crenellations
    const merlons = 11;
    const mW = fortW / merlons;
    for (let m = 0; m < merlons; m += 2) {
      ctx.fillRect(fortX + m * mW, fortTop - 20 * scale, mW * 0.72, 22 * scale);
    }
    // Glowing fort torch & saffron flag
    const flagX = fortX + fortW * 0.75;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(flagX, fortTop);
    ctx.lineTo(flagX, fortTop - 88 * scale);
    ctx.stroke();

    ctx.fillStyle = '#F97316';
    const wave = Math.sin(timeSec * 4) * 5 * scale;
    ctx.beginPath();
    ctx.moveTo(flagX, fortTop - 88 * scale);
    ctx.lineTo(flagX + 58 * scale, fortTop - 70 * scale + wave);
    ctx.lineTo(flagX, fortTop - 52 * scale);
    ctx.closePath();
    ctx.fill();
  } else if (artScene === 'city-dreams') {
    drawMountainBand(ctx, width, height, horizonY + 10 * scale, 40 * scale, 0.9, 'rgba(15,23,42,0.45)', 0);
    const cols = 14;
    const bw = width / cols;
    for (let b = 0; b < cols; b++) {
      const bh = (110 + ((b * 73) % 140)) * scale;
      const bx = b * bw - 4;
      const by = height - bh;
      ctx.fillStyle = b % 2 === 0 ? '#0B1120' : '#111827';
      ctx.fillRect(bx, by, bw + 2, bh + 30);
      // Warm lit windows
      ctx.fillStyle = hexToRgba(accentHex || '#FBBF24', 0.55);
      for (let wy = by + 18 * scale; wy < height - 90 * scale; wy += 24 * scale) {
        for (let wx = bx + 10 * scale; wx < bx + bw - 12 * scale; wx += 16 * scale) {
          if ((wx + wy + b) % 3 !== 0) {
            ctx.fillRect(wx, wy, 7 * scale, 10 * scale);
          }
        }
      }
    }
  } else if (artScene === 'festival-lights') {
    drawMountainBand(ctx, width, height, horizonY, 70 * scale, 3.1, '#0B1022', camPanX * 0.2);
    // Floating sky lanterns & foreground warm diyas
    for (let l = 0; l < 9; l++) {
      const lx = width * (0.1 + ((l * 0.11) % 0.85)) + Math.sin(timeSec + l) * 14 * scale;
      const ly =
        height * (0.62 - ((l * 0.08 + progress * 0.16) % 0.5));
      const lw = (18 + (l % 3) * 5) * scale;
      const lh = lw * 1.35;

      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, lw * 2.1);
      glow.addColorStop(0, hexToRgba(accentHex || '#FB923C', 0.5));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, lw * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDBA74';
      drawRoundedRect(ctx, lx - lw / 2, ly - lh / 2, lw, lh, 5 * scale);
      ctx.fill();
    }
  } else if (artScene === 'forest-mystic') {
    drawMountainBand(ctx, width, height, horizonY - 25 * scale, 85 * scale, 1.4, 'rgba(6, 78, 59, 0.45)', camPanX * 0.25);
    const treeCount = 13;
    for (let t = 0; t < treeCount; t++) {
      const tx = (t / (treeCount - 1)) * width;
      const th = (150 + (t % 3) * 55) * scale;
      ctx.fillStyle = t % 2 === 0 ? '#061A17' : '#092420';
      ctx.beginPath();
      ctx.moveTo(tx, height - th);
      ctx.lineTo(tx - 58 * scale, height + 20);
      ctx.lineTo(tx + 58 * scale, height + 20);
      ctx.closePath();
      ctx.fill();
    }
  } else if (artScene === 'village-dawn') {
    drawMountainBand(ctx, width, height, horizonY - 20 * scale, 80 * scale, 4.1, 'rgba(30, 27, 75, 0.55)', camPanX * 0.2);
    ctx.fillStyle = '#0B1324';
    ctx.fillRect(-40, horizonY + 18 * scale, width + 80, height - horizonY + 30);

    // Cozy village huts
    const hutSpots = [0.24, 0.46, 0.72];
    hutSpots.forEach((ratio, idx) => {
      const hx = width * ratio;
      const hy = horizonY + 26 * scale;
      const hw = (76 + idx * 8) * scale;
      const hh = 52 * scale;
      ctx.fillStyle = '#111827';
      ctx.fillRect(hx - hw / 2, hy - hh, hw, hh);
      ctx.beginPath();
      ctx.moveTo(hx - hw * 0.65, hy - hh);
      ctx.lineTo(hx, hy - hh - 40 * scale);
      ctx.lineTo(hx + hw * 0.65, hy - hh);
      ctx.closePath();
      ctx.fill();

      // Warm glowing hut window
      ctx.fillStyle = accentHex || '#FBBF24';
      ctx.fillRect(hx - 10 * scale, hy - hh * 0.6, 20 * scale, 18 * scale);
    });
  } else {
    // mountain-quest & starry-night layered peaks
    drawMountainBand(ctx, width, height, horizonY - 45 * scale, 130 * scale, 1.8, 'rgba(15, 23, 42, 0.58)', camPanX * 0.22);
    drawMountainBand(ctx, width, height, horizonY + 18 * scale, 95 * scale, 3.6, '#090F20', camPanX * 0.48);
  }

  // Atmospheric floating fireflies / dust motes across all scenes
  for (let p = 0; p < 16; p++) {
    const px = ((width * (0.08 + p * 0.06)) + Math.sin(timeSec * 0.9 + p) * 26 * scale) % width;
    const py = height * (0.28 + ((p * 0.13) % 0.52)) + Math.cos(timeSec * 1.2 + p) * 18 * scale;
    const alpha = 0.25 + 0.45 * Math.abs(Math.sin(timeSec * 2 + p));
    ctx.fillStyle = hexToRgba(accentHex || '#FBBF24', alpha);
    ctx.beginPath();
    ctx.arc(px, py, (2.2 + (p % 2) * 1.4) * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSingleSceneWorld(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: StorySceneItem;
  sceneIndex: number;
  progress: number;
  timeSec: number;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const { ctx, width, height, scene, sceneIndex, progress, timeSec, loadedImages } = params;
  const customImg = scene.customImageUrl ? loadedImages.get(scene.customImageUrl) : undefined;

  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
    const iw = customImg.naturalWidth;
    const ih = customImg.naturalHeight;
    let coverScale = Math.max(width / iw, height / ih) * 1.06;
    let driftX = 0;
    if (scene.cameraMotion === 'zoom-in') {
      coverScale = Math.max(width / iw, height / ih) * (1.02 + progress * 0.09);
    } else if (scene.cameraMotion === 'zoom-out') {
      coverScale = Math.max(width / iw, height / ih) * (1.11 - progress * 0.09);
    } else if (scene.cameraMotion === 'pan-left') {
      driftX = (0.5 - progress) * width * 0.05;
    } else {
      driftX = (progress - 0.5) * width * 0.05;
    }

    const drawW = iw * coverScale;
    const drawH = ih * coverScale;
    ctx.drawImage(customImg, (width - drawW) / 2 + driftX, (height - drawH) / 2, drawW, drawH);

    const scrim = ctx.createLinearGradient(0, 0, 0, height);
    scrim.addColorStop(0, 'rgba(6, 9, 24, 0.55)');
    scrim.addColorStop(0.5, 'rgba(6, 9, 24, 0.15)');
    scrim.addColorStop(1, 'rgba(6, 9, 24, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);
  } else {
    drawIllustratedBackdrop(
      ctx,
      width,
      height,
      scene.artScene,
      scene.cameraMotion,
      scene.skyTopHex,
      scene.skyBottomHex,
      scene.accentHex,
      progress,
      timeSec
    );

    // Subtle bottom readability gradient
    const scrim = ctx.createLinearGradient(0, height * 0.52, 0, height);
    scrim.addColorStop(0, 'rgba(6, 9, 24, 0)');
    scrim.addColorStop(1, 'rgba(6, 9, 24, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, height * 0.52, width, height * 0.48);
  }

  void sceneIndex;
}

export function renderStorySceneFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: StorySceneItem;
  nextScene?: StorySceneItem;
  sceneIndex: number;
  totalScenes: number;
  sceneLocalTimeSec: number;
  sceneDurationSec: number;
  subtitleMode: StorySubtitleMode;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    scene,
    nextScene,
    sceneIndex,
    totalScenes,
    sceneLocalTimeSec,
    sceneDurationSec,
    subtitleMode,
    loadedImages,
  } = params;

  const dur = Math.max(0.4, sceneDurationSec);
  const progress = Math.max(0, Math.min(1, sceneLocalTimeSec / dur));
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  ctx.save();

  // Draw current scene world
  drawSingleSceneWorld({
    ctx,
    width,
    height,
    scene,
    sceneIndex,
    progress,
    timeSec: sceneLocalTimeSec,
    loadedImages,
  });

  // Smooth transition into nextScene over the final 0.55s
  const transitionWindow = Math.min(0.55, dur * 0.25);
  const remaining = dur - sceneLocalTimeSec;
  if (nextScene && remaining < transitionWindow && remaining >= 0) {
    const blend = 1 - remaining / transitionWindow; // 0 -> 1
    ctx.save();
    if (scene.transition === 'slide-left') {
      ctx.translate(width * (1 - blend), 0);
      drawSingleSceneWorld({
        ctx,
        width,
        height,
        scene: nextScene,
        sceneIndex: sceneIndex + 1,
        progress: blend * 0.1,
        timeSec: blend * 0.5,
        loadedImages,
      });
    } else if (scene.transition === 'zoom-dissolve') {
      ctx.globalAlpha = blend;
      ctx.translate(width / 2, height / 2);
      const s = 1.06 - blend * 0.06;
      ctx.scale(s, s);
      ctx.translate(-width / 2, -height / 2);
      drawSingleSceneWorld({
        ctx,
        width,
        height,
        scene: nextScene,
        sceneIndex: sceneIndex + 1,
        progress: blend * 0.1,
        timeSec: blend * 0.5,
        loadedImages,
      });
    } else {
      ctx.globalAlpha = blend;
      drawSingleSceneWorld({
        ctx,
        width,
        height,
        scene: nextScene,
        sceneIndex: sceneIndex + 1,
        progress: blend * 0.1,
        timeSec: blend * 0.5,
        loadedImages,
      });
    }
    ctx.restore();
  }

  // Top Story Progress Line
  const padX = 28 * scale;
  const barY = 20 * scale;
  const barGap = 8 * scale;
  const totalBarW = width - padX * 2 - barGap * Math.max(0, totalScenes - 1);
  const segW = totalBarW / Math.max(1, totalScenes);
  const barH = 4 * scale;

  for (let i = 0; i < totalScenes; i++) {
    const sx = padX + i * (segW + barGap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    drawRoundedRect(ctx, sx, barY, segW, barH, barH / 2);
    ctx.fill();

    const fill = i < sceneIndex ? 1 : i === sceneIndex ? progress : 0;
    if (fill > 0) {
      ctx.fillStyle = scene.accentHex || '#FBBF24';
      drawRoundedRect(ctx, sx, barY, segW * fill, barH, barH / 2);
      ctx.fill();
    }
  }

  // Optional Chapter Header
  if (subtitleMode === 'chapter-and-subtitles' && scene.chapterTitle) {
    const fade = Math.min(1, sceneLocalTimeSec / 0.4);
    ctx.save();
    ctx.globalAlpha = fade;

    const labelFont = Math.round(18 * scale);
    ctx.font = `700 ${labelFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const chapterBadge = `CHAPTER ${sceneIndex + 1} · ${scene.chapterTitle}`;
    const bW = Math.min(width * 0.88, ctx.measureText(chapterBadge).width + 34 * scale);
    const bH = 38 * scale;
    const bX = padX;
    const bY = 38 * scale;

    ctx.fillStyle = 'rgba(9, 13, 28, 0.72)';
    drawRoundedRect(ctx, bX, bY, bW, bH, bH / 2);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(scene.accentHex || '#FBBF24', 0.55);
    ctx.lineWidth = Math.max(1.2, 1.5 * scale);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(chapterBadge, bX + 17 * scale, bY + bH / 2);
    ctx.restore();
  }

  // Storybook Subtitle Narration Overlay
  if (subtitleMode !== 'none' && scene.narration.trim()) {
    const fontSize = Math.round((width > height ? 28 : 30) * scale);
    ctx.font = `700 ${fontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const maxW = width * 0.84;
    const lines = wrapLines(ctx, scene.narration, maxW).slice(0, 3);
    const lineH = fontSize * 1.36;
    const boxPadY = 16 * scale;
    const boxH = lines.length * lineH + boxPadY * 2;
    let widest = 0;
    for (const ln of lines) {
      widest = Math.max(widest, ctx.measureText(ln).width);
    }
    const boxW = Math.min(width * 0.92, widest + 48 * scale);
    const boxX = (width - boxW) / 2;
    const boxY = height - boxH - 28 * scale;

    ctx.fillStyle = 'rgba(8, 11, 24, 0.82)';
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, width / 2, boxY + boxPadY + idx * lineH + lineH * 0.5);
    });
  }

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

function renderStoryMusicChannel(
  sampleRate: number,
  totalSamples: number,
  mood: StoryMusicMood,
  volume: number
): Float32Array {
  const out = new Float32Array(totalSamples);
  if (volume <= 0.01) return out;

  const chords: Record<StoryMusicMood, number[][]> = {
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
    dramatic: [
      [146.83, 174.61, 220.0],
      [130.81, 164.81, 196.0],
      [116.54, 146.83, 174.61],
      [130.81, 164.81, 220.0],
    ],
    upbeat: [
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 440.0],
      [329.63, 415.3, 493.88],
      [246.94, 311.13, 392.0],
    ],
  };

  const prog = chords[mood] || chords.calm;
  const chordDur = 3.6;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const cIdx = Math.floor(t / chordDur) % prog.length;
    const freqs = prog[cIdx];
    const localT = t % chordDur;
    const env = Math.min(1, localT / 0.45) * Math.min(1, (chordDur - localT) / 0.45);
    let sample = 0;
    for (let f = 0; f < freqs.length; f++) {
      sample += Math.sin(2 * Math.PI * freqs[f] * t) * 0.27;
    }
    out[i] = sample * env * volume * 0.34;
  }
  return out;
}

export async function preloadStoryImages(
  scenes: StorySceneItem[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const urls = Array.from(
    new Set(scenes.map((s) => s.customImageUrl).filter((u): u is string => Boolean(u)))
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

async function buildStoryAudioBuffer(params: {
  scenes: StorySceneItem[];
  musicMood: StoryMusicMood;
  includeMusic: boolean;
  musicVolume: number;
}): Promise<{ audioBuffer: AudioBuffer; totalDurationSec: number; sceneStarts: number[] }> {
  const { scenes, musicMood, includeMusic, musicVolume } = params;
  const sampleRate = 48000;
  const sceneStarts: number[] = [];
  let cursor = 0;
  for (const sc of scenes) {
    sceneStarts.push(cursor);
    cursor += Math.max(2.0, sc.durationSec || 5);
  }
  const totalDurationSec = Math.max(2.5, cursor);
  const totalSamples = Math.ceil(totalDurationSec * sampleRate);

  const decodeCtx = new AudioContext({ sampleRate });
  const decodedClips: Array<AudioBuffer | null> = [];
  try {
    for (const sc of scenes) {
      if (sc.audioBase64) {
        try {
          const decoded = await decodeCtx.decodeAudioData(base64ToArrayBuffer(sc.audioBase64));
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

  if (includeMusic && musicVolume > 0.01) {
    const musicSamples = renderStoryMusicChannel(sampleRate, totalSamples, musicMood, musicVolume);
    const musicBuf = offline.createBuffer(2, totalSamples, sampleRate);
    musicBuf.getChannelData(0).set(musicSamples);
    musicBuf.getChannelData(1).set(musicSamples);
    const musicSrc = offline.createBufferSource();
    musicSrc.buffer = musicBuf;
    musicSrc.connect(offline.destination);
    musicSrc.start(0);
  }

  const audioBuffer = await offline.startRendering();
  return { audioBuffer, totalDurationSec, sceneStarts };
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
      // try next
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

export async function exportStorySlideshowVideo(params: {
  scenes: StorySceneItem[];
  aspectRatio: StoryAspectRatio;
  quality: '720p' | '1080p';
  subtitleMode: StorySubtitleMode;
  musicMood: StoryMusicMood;
  includeMusic: boolean;
  musicVolume: number;
  onProgress: (p: StoryExportProgress) => void;
  signal?: AbortSignal;
}): Promise<StoryExportResult> {
  const {
    scenes,
    aspectRatio,
    quality,
    subtitleMode,
    musicMood,
    includeMusic,
    musicVolume,
    onProgress,
    signal,
  } = params;

  if (scenes.length === 0) {
    throw new Error('Generate a story storyboard first before exporting.');
  }
  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { width, height } = getStoryCanvasSize(aspectRatio, quality);
  const fps = 30;
  onProgress({ percent: 6, stage: 'Preparing story illustrations & narration audio...' });

  const [loadedImages, audioMix] = await Promise.all([
    preloadStoryImages(scenes),
    buildStoryAudioBuffer({ scenes, musicMood, includeMusic, musicVolume }),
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
  if (!ctx) throw new Error('Unable to initialize 2D canvas.');

  const resolveAt = (t: number) => {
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
    const nextScene = idx + 1 < scenes.length ? scenes[idx + 1] : undefined;
    const dur = Math.max(0.4, scene.durationSec || 5);
    return { idx, scene, nextScene, localTime: Math.max(0, t - sceneStarts[idx]), dur };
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
      bitrate: quality === '1080p' ? 5_400_000 : 3_600_000,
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
      const { idx, scene, nextScene, localTime, dur } = resolveAt(t);
      renderStorySceneFrame({
        ctx,
        width,
        height,
        scene,
        nextScene,
        sceneIndex: idx,
        totalScenes: scenes.length,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        subtitleMode,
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
          stage: `Rendering animated slideshow (${i + 1} / ${totalFrames} frames)...`,
        });
      }
    }

    onProgress({ percent: 89, stage: 'Encoding narration & story soundtrack...' });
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

    onProgress({ percent: 96, stage: 'Finalizing MP4 slideshow...' });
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
    videoBitsPerSecond: 3_600_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<StoryExportResult>((resolve, reject) => {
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
      const { idx, scene, nextScene, localTime, dur } = resolveAt(elapsed);
      renderStorySceneFrame({
        ctx,
        width,
        height,
        scene,
        nextScene,
        sceneIndex: idx,
        totalScenes: scenes.length,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        subtitleMode,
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

export function buildStorySrtFile(scenes: StorySceneItem[]): string {
  let cursor = 0;
  const blocks: string[] = [];
  scenes.forEach((sc, idx) => {
    const dur = Math.max(2, sc.durationSec || 5);
    const start = formatSrtTime(cursor);
    const end = formatSrtTime(cursor + dur);
    cursor += dur;
    blocks.push(`${idx + 1}\n${start} --> ${end}\n${sc.narration.trim()}`);
  });
  return blocks.join('\n\n');
}
