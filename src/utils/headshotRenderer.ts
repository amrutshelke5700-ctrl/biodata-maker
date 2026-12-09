import { removeBackground, Config } from '@imgly/background-removal';
import {
  HEADSHOT_STYLES,
  HeadshotAspectRatio,
  HeadshotGeneratedShot,
  HeadshotStyleId,
  HeadshotStyleOption,
} from '../services/headshotService';

export async function readFileAsResizedDataUrl(
  file: File,
  maxSide = 1200
): Promise<string> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(rawUrl);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to read selfie image.');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.92);
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

export async function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to load image.'));
    img.src = src;
  });
}

export function createSampleSelfieDataUrl(): string {
  const w = 720;
  const h = 720;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Casual indoor background (window + warm wall) so before/after studio transformation looks clear
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#D6D3D1');
  bg.addColorStop(1, '#A8A29E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Casual indoor window glare rectangle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(46, 54, 190, 290);
  ctx.fillStyle = 'rgba(120, 113, 108, 0.25)';
  ctx.fillRect(480, 90, 180, 420);

  // Shoulders & collared shirt
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.96, 225, 195, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Shirt collar V
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 46, h * 0.68);
  ctx.lineTo(w / 2, h * 0.85);
  ctx.lineTo(w / 2 + 46, h * 0.68);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#D99B72';
  ctx.fillRect(w / 2 - 38, h * 0.54, 76, 120);

  // Head
  const skinGrad = ctx.createRadialGradient(w * 0.46, h * 0.38, 20, w * 0.5, h * 0.42, 145);
  skinGrad.addColorStop(0, '#F0BA92');
  skinGrad.addColorStop(1, '#CE8C63');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.41, 102, 130, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.3, 108, 72, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w / 2 - 78, h * 0.34, 34, 0, Math.PI * 2);
  ctx.arc(w / 2 + 78, h * 0.34, 34, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & eyebrows
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(w / 2 - 38, h * 0.39, 8.5, 0, Math.PI * 2);
  ctx.arc(w / 2 + 38, h * 0.39, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 58, h * 0.355);
  ctx.quadraticCurveTo(w / 2 - 38, h * 0.344, w / 2 - 20, h * 0.355);
  ctx.moveTo(w / 2 + 20, h * 0.355);
  ctx.quadraticCurveTo(w / 2 + 38, h * 0.344, w / 2 + 58, h * 0.355);
  ctx.stroke();

  // Friendly smile
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.455, 32, 0.2, Math.PI - 0.2);
  ctx.stroke();

  return canvas.toDataURL('image/jpeg', 0.92);
}

export async function isolateSelfieForegroundUrl(selfieDataUrl: string): Promise<string | null> {
  try {
    const resp = await fetch(selfieDataUrl);
    const blob = await resp.blob();
    const config: Config = {
      model: 'isnet_quint8',
      output: { format: 'image/png', quality: 0.95 },
    };
    const cutoutBlob = await Promise.race([
      removeBackground(blob, config),
      new Promise<Blob>((_, reject) =>
        setTimeout(() => reject(new Error('Background cutout timed out')), 14000)
      ),
    ]);
    return URL.createObjectURL(cutoutBlob);
  } catch {
    return null;
  }
}

interface StudioShotPreset {
  id: string;
  label: string;
  lightingTag: string;
  filter: string;
  zoom: number;
  shiftX: number;
  shiftY: number;
  bokehAlpha: number;
  vignetteAlpha: number;
  warmOverlay?: string;
}

const STUDIO_VARIATIONS: StudioShotPreset[] = [
  {
    id: 'shot-key-studio',
    label: 'Key Studio Portrait',
    lightingTag: '85mm f/1.8 · Balanced Key',
    filter: 'contrast(1.07) saturate(1.04) brightness(1.04)',
    zoom: 1.06,
    shiftX: 0,
    shiftY: 0,
    bokehAlpha: 0.32,
    vignetteAlpha: 0.24,
  },
  {
    id: 'shot-executive-rim',
    label: 'Executive Rim Light',
    lightingTag: 'Editorial Contrast · Sharp',
    filter: 'contrast(1.13) saturate(0.98) brightness(1.01)',
    zoom: 1.12,
    shiftX: 0,
    shiftY: -0.02,
    bokehAlpha: 0.22,
    vignetteAlpha: 0.36,
    warmOverlay: 'rgba(15, 23, 42, 0.06)',
  },
  {
    id: 'shot-daylight-warm',
    label: 'Warm Softbox Glow',
    lightingTag: 'Golden Rim · Friendly',
    filter: 'contrast(1.05) saturate(1.09) brightness(1.06)',
    zoom: 1.04,
    shiftX: -0.01,
    shiftY: 0,
    bokehAlpha: 0.42,
    vignetteAlpha: 0.18,
    warmOverlay: 'rgba(251, 191, 36, 0.08)',
  },
  {
    id: 'shot-clean-closeup',
    label: 'LinkedIn Close Framing',
    lightingTag: 'Tight Avatar Crop · Crisp',
    filter: 'contrast(1.09) saturate(1.05) brightness(1.03)',
    zoom: 1.18,
    shiftX: 0,
    shiftY: -0.03,
    bokehAlpha: 0.28,
    vignetteAlpha: 0.28,
  },
];

function drawStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: HeadshotStyleOption,
  preset: StudioShotPreset
) {
  const grad = ctx.createLinearGradient(0, 0, w * 0.4, h);
  grad.addColorStop(0, style.backdropTop);
  grad.addColorStop(1, style.backdropBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft studio key-light spotlight behind subject head/shoulders
  const spotlight = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.44, w * 0.65);
  spotlight.addColorStop(0, style.glowColor);
  spotlight.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spotlight;
  ctx.fillRect(0, 0, w, h);

  // Architectural soft bokeh circles for depth
  ctx.save();
  ctx.globalAlpha = preset.bokehAlpha;
  const circles = [
    { x: w * 0.16, y: h * 0.22, r: w * 0.16 },
    { x: w * 0.84, y: h * 0.28, r: w * 0.2 },
    { x: w * 0.78, y: h * 0.72, r: w * 0.15 },
  ];
  circles.forEach((c) => {
    const cg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
    cg.addColorStop(0, style.rimTint);
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export async function renderStudioHeadshotPack(params: {
  selfieDataUrl: string;
  cutoutObjectUrl: string | null;
  styleId: HeadshotStyleId;
  aspectRatio: HeadshotAspectRatio;
  zoomAdjust: number;
  verticalAdjust: number;
}): Promise<HeadshotGeneratedShot[]> {
  const { selfieDataUrl, cutoutObjectUrl, styleId, aspectRatio, zoomAdjust, verticalAdjust } = params;
  const style = HEADSHOT_STYLES.find((s) => s.id === styleId) || HEADSHOT_STYLES[2];
  const width = aspectRatio === '4:5' ? 864 : 960;
  const height = aspectRatio === '4:5' ? 1080 : 960;

  const subjectImg = await loadHtmlImage(cutoutObjectUrl || selfieDataUrl);
  const usingCutout = Boolean(cutoutObjectUrl);

  const results: HeadshotGeneratedShot[] = [];

  for (const preset of STUDIO_VARIATIONS) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    drawStudioBackdrop(ctx, width, height, style, preset);

    // Compute portrait framing
    const effectiveZoom = preset.zoom * zoomAdjust;
    const baseCover = Math.max(width / subjectImg.width, height / subjectImg.height);
    const drawW = subjectImg.width * baseCover * effectiveZoom;
    const drawH = subjectImg.height * baseCover * effectiveZoom;
    const dx = (width - drawW) / 2 + preset.shiftX * width;
    const dy = (height - drawH) / 2 + (preset.shiftY + verticalAdjust) * height;

    ctx.save();
    ctx.filter = preset.filter;

    if (usingCutout) {
      ctx.shadowColor = 'rgba(2, 6, 23, 0.35)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      ctx.drawImage(subjectImg, dx, dy, drawW, drawH);
    } else {
      // Soft feathered portrait vignette when background cutout wasn't applied
      const maskCenterX = width * 0.5;
      const maskCenterY = height * 0.48;
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      const tCtx = tempCanvas.getContext('2d');
      if (tCtx) {
        tCtx.filter = preset.filter;
        tCtx.drawImage(subjectImg, dx, dy, drawW, drawH);
        tCtx.globalCompositeOperation = 'destination-in';
        const radialMask = tCtx.createRadialGradient(
          maskCenterX,
          maskCenterY,
          width * 0.24,
          maskCenterX,
          maskCenterY,
          width * 0.56
        );
        radialMask.addColorStop(0, 'rgba(0,0,0,1)');
        radialMask.addColorStop(0.7, 'rgba(0,0,0,0.92)');
        radialMask.addColorStop(1, 'rgba(0,0,0,0)');
        tCtx.fillStyle = radialMask;
        tCtx.fillRect(0, 0, width, height);
        ctx.drawImage(tempCanvas, 0, 0);
      } else {
        ctx.drawImage(subjectImg, dx, dy, drawW, drawH);
      }
    }
    ctx.restore();

    if (preset.warmOverlay) {
      ctx.fillStyle = preset.warmOverlay;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle studio vignette
    if (style.id !== 'minimal-white') {
      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.36,
        width / 2,
        height / 2,
        width * 0.78
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(2,6,23,${preset.vignetteAlpha})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }

    const imageUrl = canvas.toDataURL('image/png');
    results.push({
      id: `${style.id}-${preset.id}`,
      label: preset.label,
      lightingTag: preset.lightingTag,
      imageUrl,
      source: 'studio-preview',
    });
  }

  return results;
}

export async function exportHeadshotBlob(
  imageUrl: string,
  format: 'png' | 'jpg'
): Promise<Blob> {
  const img = await loadHtmlImage(imageUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width || 960;
  canvas.height = img.height || 960;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to prepare headshot download.');
  if (format === 'jpg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Unable to encode image file.'));
      },
      format === 'jpg' ? 'image/jpeg' : 'image/png',
      0.95
    );
  });
}
