import { removeBackground, Config } from '@imgly/background-removal';
import {
  SAMPLE_GARMENTS,
  SampleGarmentId,
  TRYON_POSES,
  TryOnCategory,
  TryOnGeneratedShot,
  TryOnPoseId,
  TryOnPoseOption,
} from '../services/virtualTryOnService';

export async function loadTryOnHtmlImage(src: string): Promise<HTMLImageElement> {
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to load image.'));
    img.src = src;
  });
}

export async function readTryOnImageAsDataUrl(
  file: File,
  maxSide = 1200
): Promise<string> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await loadTryOnHtmlImage(rawUrl);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to read image file.');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

export function createSampleGarmentDataUrl(sampleId: SampleGarmentId): string {
  const spec = SAMPLE_GARMENTS.find((g) => g.id === sampleId) || SAMPLE_GARMENTS[0];
  const w = 720;
  const h = 840;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Studio flatlay white-marble backdrop so cutout isolates garment crisply
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;

  const grad = ctx.createLinearGradient(cx - 180, 110, cx + 180, 740);
  grad.addColorStop(0, spec.primaryColor);
  grad.addColorStop(1, spec.secondaryColor);
  ctx.fillStyle = grad;

  if (spec.id === 'silk-kurta-dress') {
    // Full-length flowing tunic / dress
    ctx.beginPath();
    ctx.moveTo(cx - 108, 125);
    ctx.lineTo(cx - 210, 175);
    ctx.lineTo(cx - 245, 425);
    ctx.lineTo(cx - 165, 438);
    ctx.lineTo(cx - 135, 275);
    ctx.lineTo(cx - 155, 745);
    ctx.lineTo(cx + 155, 745);
    ctx.lineTo(cx + 135, 275);
    ctx.lineTo(cx + 165, 438);
    ctx.lineTo(cx + 245, 425);
    ctx.lineTo(cx + 210, 175);
    ctx.lineTo(cx + 108, 125);
    ctx.quadraticCurveTo(cx, 170, cx - 108, 125);
    ctx.closePath();
    ctx.fill();

    // Zari gold neckline & hem
    ctx.restore();
    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 72, 138);
    ctx.lineTo(cx, 245);
    ctx.lineTo(cx + 72, 138);
    ctx.stroke();

    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(cx - 150, 712, 300, 18);
  } else if (spec.id === 'streetwear-hoodie') {
    // Hoodie silhouette
    ctx.beginPath();
    ctx.moveTo(cx - 125, 165);
    ctx.lineTo(cx - 255, 225);
    ctx.lineTo(cx - 285, 515);
    ctx.lineTo(cx - 205, 525);
    ctx.lineTo(cx - 160, 325);
    ctx.lineTo(cx - 155, 655);
    ctx.lineTo(cx + 155, 655);
    ctx.lineTo(cx + 160, 325);
    ctx.lineTo(cx + 205, 525);
    ctx.lineTo(cx + 285, 515);
    ctx.lineTo(cx + 255, 225);
    ctx.lineTo(cx + 125, 165);
    ctx.quadraticCurveTo(cx + 80, 75, cx, 75);
    ctx.quadraticCurveTo(cx - 80, 75, cx - 125, 165);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    // Drawstrings
    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28, 182);
    ctx.lineTo(cx - 32, 305);
    ctx.moveTo(cx + 28, 182);
    ctx.lineTo(cx + 32, 305);
    ctx.stroke();

    // Kangaroo pocket
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.beginPath();
    ctx.roundRect(cx - 102, 465, 204, 125, 16);
    ctx.fill();
  } else {
    // Blazer or Denim Jacket silhouette
    ctx.beginPath();
    ctx.moveTo(cx - 118, 130);
    ctx.lineTo(cx - 245, 185);
    ctx.lineTo(cx - 275, 525);
    ctx.lineTo(cx - 195, 535);
    ctx.lineTo(cx - 150, 315);
    ctx.lineTo(cx - 148, 665);
    ctx.lineTo(cx + 148, 665);
    ctx.lineTo(cx + 150, 315);
    ctx.lineTo(cx + 195, 535);
    ctx.lineTo(cx + 275, 525);
    ctx.lineTo(cx + 245, 185);
    ctx.lineTo(cx + 118, 130);
    ctx.quadraticCurveTo(cx, 175, cx - 118, 130);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    // Crisp white inner shirt V + Collar lapels
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(cx - 65, 140);
    ctx.lineTo(cx, 355);
    ctx.lineTo(cx + 65, 140);
    ctx.closePath();
    ctx.fill();

    // Lapels
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 95, 138);
    ctx.lineTo(cx - 10, 355);
    ctx.moveTo(cx + 95, 138);
    ctx.lineTo(cx + 10, 355);
    ctx.stroke();

    // Buttons / copper studs
    ctx.fillStyle = spec.accentColor;
    [380, 465, 550].forEach((by) => {
      ctx.beginPath();
      ctx.arc(cx, by, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    if (spec.id === 'denim-overshirt') {
      // Denim chest pockets
      ctx.strokeStyle = spec.accentColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 118, 255, 74, 82);
      ctx.strokeRect(cx + 44, 255, 74, 82);
    }
  }

  return canvas.toDataURL('image/png');
}

function drawStudioSweep(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pose: TryOnPoseOption,
  backdropOverride?: { top: string; bottom: string; glow: string }
) {
  const top = backdropOverride?.top || pose.backdropTop;
  const bottom = backdropOverride?.bottom || pose.backdropBottom;
  const glow = backdropOverride?.glow || pose.accentGlow;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top);
  grad.addColorStop(0.75, bottom);
  grad.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor horizon
  ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
  ctx.fillRect(0, h * 0.84, w, h * 0.16);

  // Studio softbox glow behind fashion model
  const radial = ctx.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.42, w * 0.62);
  radial.addColorStop(0, glow);
  radial.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);
}

export function createStudioModelPoseDataUrl(
  poseId: TryOnPoseId,
  backdropOverride?: { top: string; bottom: string; glow: string }
): string {
  const pose = TRYON_POSES.find((p) => p.id === poseId) || TRYON_POSES[0];
  const w = 768;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawStudioSweep(ctx, w, h, pose, backdropOverride);

  const cx = w * 0.5;
  const tilt = (pose.shoulderTiltDeg * Math.PI) / 180;

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.9, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, h * 0.35);
  ctx.rotate(tilt);
  ctx.translate(-cx, -h * 0.35);

  // Legs / tailored studio trousers
  ctx.fillStyle = '#1E293B';
  if (pose.id === 'editorial-walk') {
    // Stride legs
    ctx.beginPath();
    ctx.moveTo(cx - 72, h * 0.55);
    ctx.lineTo(cx - 108, h * 0.89);
    ctx.lineTo(cx - 48, h * 0.89);
    ctx.lineTo(cx - 8, h * 0.62);
    ctx.lineTo(cx + 38, h * 0.89);
    ctx.lineTo(cx + 96, h * 0.89);
    ctx.lineTo(cx + 72, h * 0.55);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(cx - 74, h * 0.55, 62, h * 0.34, 14);
    ctx.roundRect(cx + 12, h * 0.55, 62, h * 0.34, 14);
    ctx.fill();
  }

  // Shoes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(pose.id === 'editorial-walk' ? cx - 78 : cx - 44, h * 0.9, 32, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(pose.id === 'editorial-walk' ? cx + 68 : cx + 44, h * 0.9, 32, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms (natural studio silhouette)
  const skinGrad = ctx.createLinearGradient(cx - 120, h * 0.25, cx + 120, h * 0.56);
  skinGrad.addColorStop(0, '#E3B08D');
  skinGrad.addColorStop(1, '#CA8E69');
  ctx.fillStyle = skinGrad;

  // Left arm
  ctx.beginPath();
  ctx.roundRect(cx - 146, h * 0.265, 36, h * 0.27, 18);
  // Right arm
  ctx.roundRect(cx + 110, h * 0.265, 36, h * 0.27, 18);
  ctx.fill();

  // Neutral white studio base tee torso (replaced/covered during virtual try-on)
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(cx - 118, h * 0.255);
  ctx.lineTo(cx + 118, h * 0.255);
  ctx.lineTo(cx + 88, h * 0.565);
  ctx.lineTo(cx - 88, h * 0.565);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#D69D78';
  ctx.fillRect(cx - 24, h * 0.195, 48, 68);

  // Face / Head
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.145, 58, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair silhouette
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.095, 62, 40, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 46, h * 0.118, 20, 0, Math.PI * 2);
  ctx.arc(cx + 46, h * 0.118, 20, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & natural fashion expression
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(cx - 21, h * 0.138, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 21, h * 0.138, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, h * 0.172, 16, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.restore();
  return canvas.toDataURL('image/png');
}

export async function isolateGarmentCutoutUrl(garmentDataUrl: string): Promise<string | null> {
  try {
    const resp = await fetch(garmentDataUrl);
    const blob = await resp.blob();
    const config: Config = {
      model: 'isnet_quint8',
      output: { format: 'image/png', quality: 0.95 },
    };
    const cutoutBlob = await Promise.race([
      removeBackground(blob, config),
      new Promise<Blob>((_, reject) =>
        setTimeout(() => reject(new Error('Garment cutout timed out')), 15000)
      ),
    ]);
    return URL.createObjectURL(cutoutBlob);
  } catch {
    return null;
  }
}

interface LookbookVariation {
  id: string;
  label: string;
  tag: string;
  filter: string;
  backdrop?: { top: string; bottom: string; glow: string };
}

const LOOKBOOK_VARIATIONS: LookbookVariation[] = [
  {
    id: 'look-editorial',
    label: 'Studio Fit Look',
    tag: 'Balanced Lighting',
    filter: 'contrast(1.05) saturate(1.04) brightness(1.02)',
  },
  {
    id: 'look-daylight',
    label: 'Warm Daylight Shoot',
    tag: 'Boutique Editorial',
    filter: 'contrast(1.06) saturate(1.1) brightness(1.05)',
    backdrop: {
      top: '#FFF7ED',
      bottom: '#FED7AA',
      glow: 'rgba(251, 146, 60, 0.2)',
    },
  },
  {
    id: 'look-shopify',
    label: 'Clean E-Commerce',
    tag: 'Pure White Catalog',
    filter: 'contrast(1.08) saturate(1.02) brightness(1.04)',
    backdrop: {
      top: '#FFFFFF',
      bottom: '#F1F5F9',
      glow: 'rgba(203, 213, 225, 0.22)',
    },
  },
];

export async function renderStudioTryOnLookbook(params: {
  garmentDataUrl: string;
  garmentCutoutUrl: string | null;
  customModelDataUrl: string | null;
  poseId: TryOnPoseId;
  category: TryOnCategory;
  scaleAdjust: number;
  verticalAdjust: number;
  horizontalAdjust: number;
}): Promise<TryOnGeneratedShot[]> {
  const {
    garmentDataUrl,
    garmentCutoutUrl,
    customModelDataUrl,
    poseId,
    category,
    scaleAdjust,
    verticalAdjust,
    horizontalAdjust,
  } = params;

  const pose = TRYON_POSES.find((p) => p.id === poseId) || TRYON_POSES[0];
  const garmentImg = await loadTryOnHtmlImage(garmentCutoutUrl || garmentDataUrl);
  const usingCutout = Boolean(garmentCutoutUrl);
  const width = 768;
  const height = 1024;

  const shots: TryOnGeneratedShot[] = [];

  for (const variant of LOOKBOOK_VARIATIONS) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    if (customModelDataUrl) {
      const modelImg = await loadTryOnHtmlImage(customModelDataUrl);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, width, height);
      const scale = Math.max(width / modelImg.width, height / modelImg.height);
      const dw = modelImg.width * scale;
      const dh = modelImg.height * scale;
      ctx.save();
      ctx.filter = variant.filter;
      ctx.drawImage(modelImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
      ctx.restore();
    } else {
      const poseUrl = createStudioModelPoseDataUrl(poseId, variant.backdrop);
      const poseImg = await loadTryOnHtmlImage(poseUrl);
      ctx.save();
      ctx.filter = variant.filter;
      ctx.drawImage(poseImg, 0, 0, width, height);
      ctx.restore();
    }

    // Compute garment anchor box based on category
    const baseCategoryScale =
      category === 'one-pieces' ? 1.18 : category === 'bottoms' ? 0.92 : 1.0;
    const targetBoxW = width * pose.shoulderWidthRatio * scaleAdjust * baseCategoryScale;
    const targetBoxH =
      category === 'one-pieces'
        ? height * 0.52 * scaleAdjust
        : height * 0.36 * scaleAdjust;

    const gScale = Math.min(targetBoxW / garmentImg.width, targetBoxH / garmentImg.height);
    const drawW = garmentImg.width * gScale;
    const drawH = garmentImg.height * gScale;

    const categoryYOffset =
      category === 'bottoms' ? 0.24 : category === 'one-pieces' ? 0.09 : 0;

    const centerX = width * (0.5 + horizontalAdjust);
    const centerY = height * (pose.garmentCenterY + categoryYOffset + verticalAdjust);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((pose.shoulderTiltDeg * Math.PI) / 180);
    ctx.filter = variant.filter;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;

    if (usingCutout) {
      ctx.drawImage(garmentImg, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      // Rounded feathered garment drape if cutout wasn't applied
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(16, Math.round(drawW));
      tmp.height = Math.max(16, Math.round(drawH));
      const tCtx = tmp.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(garmentImg, 0, 0, tmp.width, tmp.height);
        tCtx.globalCompositeOperation = 'destination-in';
        tCtx.beginPath();
        tCtx.roundRect(4, 4, tmp.width - 8, tmp.height - 8, 28);
        tCtx.fill();
        ctx.drawImage(tmp, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.drawImage(garmentImg, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    }
    ctx.restore();

    shots.push({
      id: `${poseId}-${variant.id}`,
      label: variant.label,
      tag: variant.tag,
      imageUrl: canvas.toDataURL('image/png'),
      source: 'studio-preview',
    });
  }

  return shots;
}

export async function exportTryOnBlob(
  imageUrl: string,
  format: 'png' | 'jpg'
): Promise<Blob> {
  const img = await loadTryOnHtmlImage(imageUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width || 768;
  canvas.height = img.height || 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to prepare lookbook image export.');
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
