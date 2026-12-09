import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type {
  AdMusicMood,
  AdProductPhoto,
  AdReelSceneItem,
  AdThemeId,
  SocialAdAspectRatio,
  SocialAdCampaignPlan,
} from '../services/socialAdService';

export interface SocialAdExportProgress {
  percent: number;
  stage: string;
}

export interface SocialAdVideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
}

export function getSocialAdCanvasSize(
  aspectRatio: SocialAdAspectRatio,
  quality: '720p' | '1080p' = '720p'
): { width: number; height: number } {
  const hd = quality === '1080p';
  if (aspectRatio === '9:16') {
    return hd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  if (aspectRatio === '4:5') {
    return hd ? { width: 1080, height: 1350 } : { width: 720, height: 900 };
  }
  if (aspectRatio === '16:9') {
    return hd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  return hd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
}

interface AdThemePalette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  glow: string;
  badgeBg: string;
  badgeText: string;
  headlineColor: string;
  subtextColor: string;
  ctaBg: string;
  ctaText: string;
  priceHighlight: string;
  cardSurface: string;
  cardBorder: string;
}

const AD_PALETTES: Record<AdThemeId, AdThemePalette> = {
  'royal-violet': {
    bgTop: '#0B1340',
    bgMid: '#23287A',
    bgBottom: '#4C1D95',
    glow: 'rgba(129, 140, 248, 0.42)',
    badgeBg: '#FACC15',
    badgeText: '#0F172A',
    headlineColor: '#FFFFFF',
    subtextColor: '#E0E7FF',
    ctaBg: '#FACC15',
    ctaText: '#0F172A',
    priceHighlight: '#FDE047',
    cardSurface: 'rgba(15, 23, 42, 0.52)',
    cardBorder: 'rgba(165, 180, 252, 0.35)',
  },
  'festive-saffron': {
    bgTop: '#450A0A',
    bgMid: '#9A3412',
    bgBottom: '#7C2D12',
    glow: 'rgba(251, 146, 60, 0.48)',
    badgeBg: '#FDE047',
    badgeText: '#450A0A',
    headlineColor: '#FFFFFF',
    subtextColor: '#FFEDD5',
    ctaBg: '#FDE047',
    ctaText: '#450A0A',
    priceHighlight: '#FDE047',
    cardSurface: 'rgba(67, 20, 7, 0.56)',
    cardBorder: 'rgba(253, 186, 116, 0.4)',
  },
  'obsidian-gold': {
    bgTop: '#09090B',
    bgMid: '#18181B',
    bgBottom: '#272013',
    glow: 'rgba(245, 158, 11, 0.36)',
    badgeBg: '#F59E0B',
    badgeText: '#09090B',
    headlineColor: '#FAFAFA',
    subtextColor: '#D4D4D8',
    ctaBg: '#F59E0B',
    ctaText: '#09090B',
    priceHighlight: '#FBBF24',
    cardSurface: 'rgba(24, 24, 27, 0.72)',
    cardBorder: 'rgba(245, 158, 11, 0.4)',
  },
  'fresh-emerald': {
    bgTop: '#022C22',
    bgMid: '#064E3B',
    bgBottom: '#047857',
    glow: 'rgba(52, 211, 153, 0.42)',
    badgeBg: '#ECFDF5',
    badgeText: '#064E3B',
    headlineColor: '#FFFFFF',
    subtextColor: '#D1FAE5',
    ctaBg: '#FACC15',
    ctaText: '#022C22',
    priceHighlight: '#6EE7B7',
    cardSurface: 'rgba(2, 44, 34, 0.56)',
    cardBorder: 'rgba(110, 231, 183, 0.35)',
  },
  'coral-pop': {
    bgTop: '#4C0519',
    bgMid: '#9F1239',
    bgBottom: '#7E22CE',
    glow: 'rgba(251, 113, 133, 0.44)',
    badgeBg: '#FFFFFF',
    badgeText: '#881337',
    headlineColor: '#FFFFFF',
    subtextColor: '#FFE4E6',
    ctaBg: '#FACC15',
    ctaText: '#4C0519',
    priceHighlight: '#FDE047',
    cardSurface: 'rgba(76, 5, 25, 0.5)',
    cardBorder: 'rgba(253, 164, 175, 0.4)',
  },
};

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

function drawProductShowcaseBox(params: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  palette: AdThemePalette;
  img?: HTMLImageElement;
  productLabel: string;
  zoomFactor?: number;
  offsetX?: number;
  offsetY?: number;
}): void {
  const {
    ctx,
    x,
    y,
    w,
    h,
    scale,
    palette,
    img,
    productLabel,
    zoomFactor = 1,
    offsetX = 0,
    offsetY = 0,
  } = params;

  // Radial studio spotlight behind product
  const cx = x + w / 2;
  const cy = y + h / 2;
  const spotlight = ctx.createRadialGradient(cx, cy, w * 0.08, cx, cy, Math.max(w, h) * 0.72);
  spotlight.addColorStop(0, palette.glow);
  spotlight.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.fillStyle = spotlight;
  ctx.fillRect(x - w * 0.2, y - h * 0.2, w * 1.4, h * 1.4);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 28 * scale;
  ctx.shadowOffsetY = 12 * scale;
  drawRoundedRect(ctx, x, y, w, h, 24 * scale);
  ctx.fillStyle = img ? '#FFFFFF' : palette.cardSurface;
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 24 * scale);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const fitScale = Math.max(w / iw, h / ih) * zoomFactor;
    const drawW = iw * fitScale;
    const drawH = ih * fitScale;
    const drawX = x + (w - drawW) / 2 + offsetX;
    const drawY = y + (h - drawH) / 2 + offsetY;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    // Styled studio product stage when user has not uploaded a photo yet
    const stageGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    stageGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
    stageGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = stageGrad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = Math.max(2, 2.5 * scale);
    drawRoundedRect(ctx, x + 12 * scale, y + 12 * scale, w - 24 * scale, h - 24 * scale, 16 * scale);
    ctx.stroke();

    ctx.font = `800 ${Math.round(28 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapLines(ctx, productLabel || 'Featured Product', w * 0.78).slice(0, 3);
    const lh = 36 * scale;
    const startY = cy - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => {
      ctx.fillText(ln, cx, startY + i * lh);
    });
  }

  ctx.restore();

  // Outer highlight hairline
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 24 * scale);
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = Math.max(1.5, 2 * scale);
  ctx.stroke();
  ctx.restore();
}

export async function preloadAdPhotos(
  photos: AdProductPhoto[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  await Promise.all(
    photos.map(
      (p) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            map.set(p.objectUrl, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = p.objectUrl;
        })
    )
  );
  return map;
}

export function renderStaticAdPosterFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  theme: AdThemeId;
  brandName: string;
  productName: string;
  headline: string;
  subheadline: string;
  offerBadge: string;
  priceOriginal: string;
  priceOffer: string;
  ctaLabel: string;
  contactInfo: string;
  photoUrl?: string;
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    theme,
    brandName,
    productName,
    headline,
    subheadline,
    offerBadge,
    priceOriginal,
    priceOffer,
    ctaLabel,
    contactInfo,
    photoUrl,
    loadedImages,
  } = params;

  const pal = AD_PALETTES[theme] || AD_PALETTES['royal-violet'];
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(0.55, pal.bgMid);
  bg.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Decorative studio arcs
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.arc(width * 0.88, height * 0.12, 160 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width * 0.1, height * 0.88, 190 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const isWide = width > height;
  const img = photoUrl ? loadedImages.get(photoUrl) : undefined;

  if (isWide) {
    // 16:9 Split Ad Layout (Photo Left, Offer Copy Right)
    const pad = 44 * scale;
    const boxW = width * 0.43;
    const boxH = height - pad * 2;
    drawProductShowcaseBox({
      ctx,
      x: pad,
      y: pad,
      w: boxW,
      h: boxH,
      scale,
      palette: pal,
      img,
      productLabel: productName,
    });

    const rightX = pad + boxW + 40 * scale;
    const rightW = width - rightX - pad;

    if (brandName.trim()) {
      ctx.font = `700 ${Math.round(19 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.subtextColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(brandName.trim().toUpperCase(), rightX, pad + 8 * scale);
    }

    // Offer Badge
    const badgeFont = Math.round(18 * scale);
    ctx.font = `900 ${badgeFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const badgeText = (offerBadge || 'LIMITED OFFER').trim();
    const badgeW = Math.min(rightW, ctx.measureText(badgeText).width + 36 * scale);
    const badgeY = pad + (brandName.trim() ? 48 * scale : 10 * scale);
    ctx.fillStyle = pal.badgeBg;
    drawRoundedRect(ctx, rightX, badgeY, badgeW, 38 * scale, 19 * scale);
    ctx.fill();
    ctx.fillStyle = pal.badgeText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, rightX + badgeW / 2, badgeY + 19 * scale);

    // Headline
    const hSize = Math.round(44 * scale);
    ctx.font = `900 ${hSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.headlineColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const hLines = wrapLines(ctx, headline || productName, rightW).slice(0, 3);
    let cursorY = badgeY + 56 * scale;
    hLines.forEach((ln) => {
      ctx.fillText(ln, rightX, cursorY);
      cursorY += hSize * 1.18;
    });

    // Subheadline
    const sSize = Math.round(22 * scale);
    ctx.font = `600 ${sSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.subtextColor;
    const sLines = wrapLines(ctx, subheadline, rightW).slice(0, 2);
    cursorY += 8 * scale;
    sLines.forEach((ln) => {
      ctx.fillText(ln, rightX, cursorY);
      cursorY += sSize * 1.32;
    });

    // Price Strip
    if (priceOffer.trim() || priceOriginal.trim()) {
      cursorY += 18 * scale;
      let priceX = rightX;
      if (priceOffer.trim()) {
        ctx.font = `900 ${Math.round(42 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = pal.priceHighlight;
        ctx.fillText(priceOffer.trim(), priceX, cursorY);
        priceX += ctx.measureText(priceOffer.trim()).width + 18 * scale;
      }
      if (priceOriginal.trim()) {
        const origSize = Math.round(26 * scale);
        ctx.font = `600 ${origSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        const origW = ctx.measureText(priceOriginal.trim()).width;
        ctx.fillText(priceOriginal.trim(), priceX, cursorY + 11 * scale);
        ctx.fillRect(priceX - 2, cursorY + 24 * scale, origW + 4, 3 * scale);
      }
    }

    // CTA Button
    const ctaFont = Math.round(22 * scale);
    ctx.font = `900 ${ctaFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const ctaTextStr = (ctaLabel || 'Order Now').trim();
    const ctaW = Math.min(rightW, Math.max(210 * scale, ctx.measureText(ctaTextStr).width + 58 * scale));
    const ctaY = height - pad - 88 * scale;
    ctx.fillStyle = pal.ctaBg;
    drawRoundedRect(ctx, rightX, ctaY, ctaW, 56 * scale, 28 * scale);
    ctx.fill();
    ctx.fillStyle = pal.ctaText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaTextStr, rightX + ctaW / 2, ctaY + 28 * scale);

    if (contactInfo.trim()) {
      ctx.font = `600 ${Math.round(16 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.subtextColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(contactInfo.trim().slice(0, 56), rightX, ctaY + 66 * scale);
    }
    return;
  }

  // Vertical / Portrait / Square Layout (9:16, 4:5, 1:1)
  const padX = 42 * scale;
  const maxW = width - padX * 2;
  let yCursor = 34 * scale;

  // Brand pill + Offer pill top row
  if (brandName.trim()) {
    ctx.font = `800 ${Math.round(18 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.subtextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(brandName.trim().toUpperCase(), width / 2, yCursor);
    yCursor += 30 * scale;
  }

  const badgeText = (offerBadge || 'SPECIAL OFFER').trim();
  ctx.font = `900 ${Math.round(18 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  const badgeW = Math.min(maxW, ctx.measureText(badgeText).width + 40 * scale);
  const badgeH = 36 * scale;
  ctx.fillStyle = pal.badgeBg;
  drawRoundedRect(ctx, (width - badgeW) / 2, yCursor, badgeW, badgeH, badgeH / 2);
  ctx.fill();
  ctx.fillStyle = pal.badgeText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, width / 2, yCursor + badgeH / 2);
  yCursor += badgeH + 18 * scale;

  // Headline centered
  const hSize = Math.round((height > width * 1.3 ? 44 : 38) * scale);
  ctx.font = `900 ${hSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = pal.headlineColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const hLines = wrapLines(ctx, headline || productName, maxW).slice(0, 2);
  hLines.forEach((ln) => {
    ctx.fillText(ln, width / 2, yCursor);
    yCursor += hSize * 1.16;
  });

  // Subheadline
  const sSize = Math.round(20 * scale);
  ctx.font = `600 ${sSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = pal.subtextColor;
  const sLines = wrapLines(ctx, subheadline, maxW * 0.94).slice(0, 2);
  yCursor += 6 * scale;
  sLines.forEach((ln) => {
    ctx.fillText(ln, width / 2, yCursor);
    yCursor += sSize * 1.28;
  });
  yCursor += 18 * scale;

  // Reserve bottom CTA + Pricing area
  const hasPrices = Boolean(priceOffer.trim() || priceOriginal.trim());
  const footerHeight = (hasPrices ? 62 : 14) * scale + 98 * scale;
  const productBoxH = Math.max(180 * scale, height - yCursor - footerHeight - 20 * scale);
  const productBoxW = Math.min(maxW, productBoxH * 1.15);

  drawProductShowcaseBox({
    ctx,
    x: (width - productBoxW) / 2,
    y: yCursor,
    w: productBoxW,
    h: productBoxH,
    scale,
    palette: pal,
    img,
    productLabel: productName,
  });

  let bottomY = yCursor + productBoxH + 18 * scale;

  if (hasPrices) {
    ctx.textBaseline = 'middle';
    const priceY = bottomY + 24 * scale;
    let totalW = 0;
    const offerStr = priceOffer.trim();
    const origStr = priceOriginal.trim();

    ctx.font = `900 ${Math.round(38 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const offerW = offerStr ? ctx.measureText(offerStr).width : 0;
    ctx.font = `600 ${Math.round(24 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const origW = origStr ? ctx.measureText(origStr).width : 0;
    totalW = offerW + origW + (offerStr && origStr ? 18 * scale : 0);

    let px = (width - totalW) / 2;
    if (offerStr) {
      ctx.font = `900 ${Math.round(38 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.priceHighlight;
      ctx.textAlign = 'left';
      ctx.fillText(offerStr, px, priceY);
      px += offerW + 18 * scale;
    }
    if (origStr) {
      ctx.font = `600 ${Math.round(24 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.textAlign = 'left';
      ctx.fillText(origStr, px, priceY + 2 * scale);
      ctx.fillRect(px - 2, priceY + 1 * scale, origW + 4, 2.5 * scale);
    }
    bottomY += 56 * scale;
  }

  // CTA Pill
  const ctaTextStr = (ctaLabel || 'Order Now').trim();
  ctx.font = `900 ${Math.round(22 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  const ctaW = Math.min(maxW, Math.max(220 * scale, ctx.measureText(ctaTextStr).width + 64 * scale));
  const ctaH = 52 * scale;
  ctx.fillStyle = pal.ctaBg;
  drawRoundedRect(ctx, (width - ctaW) / 2, bottomY, ctaW, ctaH, ctaH / 2);
  ctx.fill();
  ctx.fillStyle = pal.ctaText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ctaTextStr, width / 2, bottomY + ctaH / 2);

  if (contactInfo.trim()) {
    ctx.font = `600 ${Math.round(15 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.subtextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(contactInfo.trim().slice(0, 60), width / 2, bottomY + ctaH + 10 * scale);
  }
}

export async function exportAdCreativePng(params: {
  aspectRatio: SocialAdAspectRatio;
  theme: AdThemeId;
  brandName: string;
  productName: string;
  headline: string;
  subheadline: string;
  offerBadge: string;
  priceOriginal: string;
  priceOffer: string;
  ctaLabel: string;
  contactInfo: string;
  photoUrl?: string;
  photos: AdProductPhoto[];
}): Promise<{ blob: Blob; width: number; height: number }> {
  const { width, height } = getSocialAdCanvasSize(params.aspectRatio, '1080p');
  const loadedImages = await preloadAdPhotos(params.photos);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Unable to initialize canvas for PNG export.');

  renderStaticAdPosterFrame({
    ctx,
    width,
    height,
    theme: params.theme,
    brandName: params.brandName,
    productName: params.productName,
    headline: params.headline,
    subheadline: params.subheadline,
    offerBadge: params.offerBadge,
    priceOriginal: params.priceOriginal,
    priceOffer: params.priceOffer,
    ctaLabel: params.ctaLabel,
    contactInfo: params.contactInfo,
    photoUrl: params.photoUrl,
    loadedImages,
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (!blob) throw new Error('PNG export failed.');
  return { blob, width, height };
}

function drawPromoReelSingleScene(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  theme: AdThemeId;
  scene: AdReelSceneItem;
  sceneIndex: number;
  totalScenes: number;
  progress: number;
  brandName: string;
  productName: string;
  priceOriginal: string;
  priceOffer: string;
  ctaLabel: string;
  contactInfo: string;
  photos: AdProductPhoto[];
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    theme,
    scene,
    sceneIndex,
    progress,
    brandName,
    productName,
    priceOriginal,
    priceOffer,
    ctaLabel,
    contactInfo,
    photos,
    loadedImages,
  } = params;

  const pal = AD_PALETTES[theme] || AD_PALETTES['royal-violet'];
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(0.55, pal.bgMid);
  bg.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle animated light ring
  ctx.save();
  ctx.fillStyle = pal.glow;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(
    width * (0.2 + progress * 0.6),
    height * (0.22 + (sceneIndex % 2) * 0.15),
    190 * scale,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  const chosenPhoto = photos.length > 0 ? photos[sceneIndex % photos.length] : undefined;
  const img = chosenPhoto ? loadedImages.get(chosenPhoto.objectUrl) : undefined;

  let zoom = 1;
  let offX = 0;
  let offY = 0;
  if (scene.motionType === 'zoom-in') {
    zoom = 1 + progress * 0.1;
  } else if (scene.motionType === 'float-product') {
    zoom = 1.04;
    offY = Math.sin(progress * Math.PI * 2) * 10 * scale;
  } else if (scene.motionType === 'slide-showcase') {
    zoom = 1.08;
    offX = (0.5 - progress) * 28 * scale;
  } else {
    zoom = 1.05 - progress * 0.04;
  }

  const isWide = width > height;
  const padX = 42 * scale;
  const maxW = width - padX * 2;

  if (isWide) {
    const boxW = width * 0.42;
    const boxH = height - 110 * scale;
    drawProductShowcaseBox({
      ctx,
      x: padX,
      y: 44 * scale,
      w: boxW,
      h: boxH,
      scale,
      palette: pal,
      img,
      productLabel: productName,
      zoomFactor: zoom,
      offsetX: offX,
      offsetY: offY,
    });

    const rightX = padX + boxW + 40 * scale;
    const rightW = width - rightX - padX;
    let cy = 62 * scale;

    if (brandName.trim()) {
      ctx.font = `700 ${Math.round(18 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.subtextColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(brandName.trim().toUpperCase(), rightX, cy);
      cy += 34 * scale;
    }

    // Scene badge
    ctx.font = `900 ${Math.round(17 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const bText = scene.badgeText.toUpperCase();
    const bW = Math.min(rightW, ctx.measureText(bText).width + 34 * scale);
    ctx.fillStyle = pal.badgeBg;
    drawRoundedRect(ctx, rightX, cy, bW, 34 * scale, 17 * scale);
    ctx.fill();
    ctx.fillStyle = pal.badgeText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bText, rightX + bW / 2, cy + 17 * scale);
    cy += 54 * scale;

    // Scene Headline
    const slideLift = Math.max(0, 1 - progress * 4.5) * 20 * scale;
    const hSize = Math.round(42 * scale);
    ctx.font = `900 ${hSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.headlineColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapLines(ctx, scene.headlineText, rightW)
      .slice(0, 3)
      .forEach((ln) => {
        ctx.fillText(ln, rightX, cy + slideLift);
        cy += hSize * 1.2;
      });

    cy += 12 * scale;
    const sSize = Math.round(23 * scale);
    ctx.font = `600 ${sSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.subtextColor;
    wrapLines(ctx, scene.subtext, rightW)
      .slice(0, 2)
      .forEach((ln) => {
        ctx.fillText(ln, rightX, cy);
        cy += sSize * 1.32;
      });

    if (sceneIndex >= 2 && (priceOffer.trim() || ctaLabel.trim())) {
      const ctaBtnY = height - 140 * scale;
      if (priceOffer.trim()) {
        ctx.font = `900 ${Math.round(36 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = pal.priceHighlight;
        ctx.fillText(priceOffer.trim(), rightX, ctaBtnY - 52 * scale);
      }
      ctx.font = `900 ${Math.round(21 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      const ctaW = Math.min(rightW, Math.max(200 * scale, ctx.measureText(ctaLabel).width + 52 * scale));
      ctx.fillStyle = pal.ctaBg;
      drawRoundedRect(ctx, rightX, ctaBtnY, ctaW, 50 * scale, 25 * scale);
      ctx.fill();
      ctx.fillStyle = pal.ctaText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaLabel, rightX + ctaW / 2, ctaBtnY + 25 * scale);
    }
    return;
  }

  // Portrait / Square Reel Layout
  let cy = 38 * scale;
  if (brandName.trim()) {
    ctx.font = `800 ${Math.round(17 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = pal.subtextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(brandName.trim().toUpperCase(), width / 2, cy);
    cy += 30 * scale;
  }

  // Scene Badge
  const bText = scene.badgeText.toUpperCase();
  ctx.font = `900 ${Math.round(17 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  const bW = Math.min(maxW, ctx.measureText(bText).width + 38 * scale);
  ctx.fillStyle = pal.badgeBg;
  drawRoundedRect(ctx, (width - bW) / 2, cy, bW, 34 * scale, 17 * scale);
  ctx.fill();
  ctx.fillStyle = pal.badgeText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bText, width / 2, cy + 17 * scale);
  cy += 50 * scale;

  const boxH = Math.round(height * 0.42);
  const boxW = Math.min(maxW, boxH * 1.15);
  drawProductShowcaseBox({
    ctx,
    x: (width - boxW) / 2,
    y: cy,
    w: boxW,
    h: boxH,
    scale,
    palette: pal,
    img,
    productLabel: productName,
    zoomFactor: zoom,
    offsetX: offX,
    offsetY: offY,
  });
  cy += boxH + 26 * scale;

  const lift = Math.max(0, 1 - progress * 4) * 18 * scale;
  const hSize = Math.round(38 * scale);
  ctx.font = `900 ${hSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = pal.headlineColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  wrapLines(ctx, scene.headlineText, maxW)
    .slice(0, 2)
    .forEach((ln) => {
      ctx.fillText(ln, width / 2, cy + lift);
      cy += hSize * 1.18;
    });

  const sSize = Math.round(21 * scale);
  ctx.font = `600 ${sSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = pal.subtextColor;
  cy += 6 * scale;
  wrapLines(ctx, scene.subtext, maxW * 0.94)
    .slice(0, 2)
    .forEach((ln) => {
      ctx.fillText(ln, width / 2, cy);
      cy += sSize * 1.3;
    });

  // Offer & CTA Spotlight in scenes 3 and 4
  if (sceneIndex >= 2) {
    cy += 14 * scale;
    if (priceOffer.trim()) {
      ctx.font = `900 ${Math.round(34 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.priceHighlight;
      ctx.fillText(
        priceOriginal.trim()
          ? `${priceOriginal.trim()} -> ${priceOffer.trim()}`
          : priceOffer.trim(),
        width / 2,
        cy
      );
      cy += 46 * scale;
    }
    const pulse = 1 + Math.sin(progress * Math.PI * 4) * 0.03;
    const ctaFont = Math.round(21 * scale);
    ctx.font = `900 ${ctaFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const ctaW = Math.min(maxW, Math.max(210 * scale, ctx.measureText(ctaLabel).width + 54 * scale)) * pulse;
    const ctaH = 48 * scale * pulse;
    ctx.fillStyle = pal.ctaBg;
    drawRoundedRect(ctx, (width - ctaW) / 2, cy, ctaW, ctaH, ctaH / 2);
    ctx.fill();
    ctx.fillStyle = pal.ctaText;
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaLabel, width / 2, cy + ctaH / 2);

    if (sceneIndex === 3 && contactInfo.trim()) {
      ctx.font = `600 ${Math.round(15 * scale)}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = pal.subtextColor;
      ctx.textBaseline = 'top';
      ctx.fillText(contactInfo.trim().slice(0, 56), width / 2, cy + ctaH + 10 * scale);
    }
  }
}

export function renderPromoReelFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  theme: AdThemeId;
  plan: SocialAdCampaignPlan;
  brandName: string;
  productName: string;
  priceOriginal: string;
  priceOffer: string;
  contactInfo: string;
  sceneIndex: number;
  sceneLocalTimeSec: number;
  sceneDurationSec: number;
  showSubtitles: boolean;
  photos: AdProductPhoto[];
  loadedImages: Map<string, HTMLImageElement>;
}): void {
  const {
    ctx,
    width,
    height,
    theme,
    plan,
    brandName,
    productName,
    priceOriginal,
    priceOffer,
    contactInfo,
    sceneIndex,
    sceneLocalTimeSec,
    sceneDurationSec,
    showSubtitles,
    photos,
    loadedImages,
  } = params;

  const scene = plan.reelScenes[sceneIndex];
  if (!scene) return;
  const dur = Math.max(0.5, sceneDurationSec);
  const progress = Math.max(0, Math.min(1, sceneLocalTimeSec / dur));
  const shortEdge = Math.min(width, height);
  const scale = shortEdge / 720;

  ctx.save();
  drawPromoReelSingleScene({
    ctx,
    width,
    height,
    theme,
    scene,
    sceneIndex,
    totalScenes: plan.reelScenes.length,
    progress,
    brandName,
    productName,
    priceOriginal,
    priceOffer,
    ctaLabel: plan.ctaLabel,
    contactInfo,
    photos,
    loadedImages,
  });

  // Crossfade to next scene over final 0.38s
  const nextScene =
    sceneIndex + 1 < plan.reelScenes.length ? plan.reelScenes[sceneIndex + 1] : undefined;
  const transitionWindow = Math.min(0.38, dur * 0.22);
  const remaining = dur - sceneLocalTimeSec;
  if (nextScene && remaining < transitionWindow && remaining >= 0) {
    const alpha = 1 - remaining / transitionWindow;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPromoReelSingleScene({
      ctx,
      width,
      height,
      theme,
      scene: nextScene,
      sceneIndex: sceneIndex + 1,
      totalScenes: plan.reelScenes.length,
      progress: alpha * 0.08,
      brandName,
      productName,
      priceOriginal,
      priceOffer,
      ctaLabel: plan.ctaLabel,
      contactInfo,
      photos,
      loadedImages,
    });
    ctx.restore();
  }

  // Optional Bottom Voiceover Captions
  if (showSubtitles && scene.voiceoverLine.trim()) {
    const fSize = Math.round(23 * scale);
    ctx.font = `700 ${fSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    const lines = wrapLines(ctx, scene.voiceoverLine, width * 0.84).slice(0, 2);
    const lh = fSize * 1.32;
    const boxH = lines.length * lh + 20 * scale;
    let widest = 0;
    for (const ln of lines) widest = Math.max(widest, ctx.measureText(ln).width);
    const boxW = Math.min(width * 0.9, widest + 38 * scale);
    const boxX = (width - boxW) / 2;
    const boxY = height - boxH - 18 * scale;

    ctx.fillStyle = 'rgba(9, 13, 24, 0.84)';
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12 * scale);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, width / 2, boxY + 10 * scale + idx * lh + lh * 0.5);
    });
  }

  // Progress bar across top
  const ratio = (sceneIndex + progress) / Math.max(1, plan.reelScenes.length);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(0, 0, width, 5 * scale);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, width * ratio, 5 * scale);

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

function renderAdMusicChannel(
  sampleRate: number,
  totalSamples: number,
  mood: AdMusicMood,
  volume: number
): Float32Array {
  const out = new Float32Array(totalSamples);
  if (volume <= 0.01) return out;
  const chords: Record<AdMusicMood, number[][]> = {
    upbeat: [
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 440.0],
      [329.63, 415.3, 493.88],
      [261.63, 329.63, 392.0],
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
  const prog = chords[mood] || chords.upbeat;
  const beatDur = mood === 'upbeat' ? 0.5 : 1.0;
  const chordDur = 3.2;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const freqs = prog[Math.floor(t / chordDur) % prog.length];
    const beatPos = (t % beatDur) / beatDur;
    const pulse = mood === 'upbeat' ? 0.65 + 0.35 * Math.exp(-beatPos * 4) : 0.85;
    let s = 0;
    for (let f = 0; f < freqs.length; f++) {
      s += Math.sin(2 * Math.PI * freqs[f] * t) * 0.24;
    }
    out[i] = s * pulse * volume * 0.32;
  }
  return out;
}

async function buildPromoAudioBuffer(params: {
  scenes: AdReelSceneItem[];
  musicMood: AdMusicMood;
  includeMusic: boolean;
  musicVolume: number;
}): Promise<{ audioBuffer: AudioBuffer; totalDurationSec: number; sceneStarts: number[] }> {
  const { scenes, musicMood, includeMusic, musicVolume } = params;
  const sampleRate = 48000;
  const sceneStarts: number[] = [];
  let cursor = 0;
  for (const sc of scenes) {
    sceneStarts.push(cursor);
    cursor += Math.max(2.0, sc.durationSec || 3.8);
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
    const musicSamples = renderAdMusicChannel(sampleRate, totalSamples, musicMood, musicVolume);
    const musicBuf = offline.createBuffer(2, totalSamples, sampleRate);
    musicBuf.getChannelData(0).set(musicSamples);
    musicBuf.getChannelData(1).set(musicSamples);
    const src = offline.createBufferSource();
    src.buffer = musicBuf;
    src.connect(offline.destination);
    src.start(0);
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

export async function exportPromoReelVideo(params: {
  plan: SocialAdCampaignPlan;
  aspectRatio: SocialAdAspectRatio;
  quality: '720p' | '1080p';
  theme: AdThemeId;
  brandName: string;
  productName: string;
  priceOriginal: string;
  priceOffer: string;
  contactInfo: string;
  showSubtitles: boolean;
  includeMusic: boolean;
  musicVolume: number;
  photos: AdProductPhoto[];
  onProgress: (p: SocialAdExportProgress) => void;
  signal?: AbortSignal;
}): Promise<SocialAdVideoExportResult> {
  const {
    plan,
    aspectRatio,
    quality,
    theme,
    brandName,
    productName,
    priceOriginal,
    priceOffer,
    contactInfo,
    showSubtitles,
    includeMusic,
    musicVolume,
    photos,
    onProgress,
    signal,
  } = params;

  if (plan.reelScenes.length === 0) {
    throw new Error('Generate promo reel scenes before exporting.');
  }
  if (signal?.aborted) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  const { width, height } = getSocialAdCanvasSize(aspectRatio, quality);
  const fps = 30;
  onProgress({ percent: 8, stage: 'Preparing product visuals & ad voiceover...' });

  const [loadedImages, audioMix] = await Promise.all([
    preloadAdPhotos(photos),
    buildPromoAudioBuffer({
      scenes: plan.reelScenes,
      musicMood: plan.musicMood,
      includeMusic,
      musicVolume,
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
  if (!ctx) throw new Error('Unable to initialize canvas for video rendering.');

  const resolveAt = (t: number) => {
    let idx = plan.reelScenes.length - 1;
    for (let i = 0; i < plan.reelScenes.length; i++) {
      const start = sceneStarts[i];
      const end = i + 1 < plan.reelScenes.length ? sceneStarts[i + 1] : totalDurationSec;
      if (t >= start && t < end) {
        idx = i;
        break;
      }
    }
    const sc = plan.reelScenes[idx];
    const dur = Math.max(0.5, sc.durationSec || 3.8);
    return { idx, localTime: Math.max(0, t - sceneStarts[idx]), dur };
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
      const { idx, localTime, dur } = resolveAt(t);
      renderPromoReelFrame({
        ctx,
        width,
        height,
        theme,
        plan,
        brandName,
        productName,
        priceOriginal,
        priceOffer,
        contactInfo,
        sceneIndex: idx,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        showSubtitles,
        photos,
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
        const pct = Math.min(86, Math.round(12 + ((i + 1) / totalFrames) * 74));
        onProgress({
          percent: pct,
          stage: `Rendering promo reel (${i + 1} / ${totalFrames} frames)...`,
        });
      }
    }

    onProgress({ percent: 90, stage: 'Encoding voiceover & ad soundtrack...' });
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

    onProgress({ percent: 96, stage: 'Finalizing Promo Reel MP4...' });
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

  return new Promise<SocialAdVideoExportResult>((resolve, reject) => {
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
      const { idx, localTime, dur } = resolveAt(elapsed);
      renderPromoReelFrame({
        ctx,
        width,
        height,
        theme,
        plan,
        brandName,
        productName,
        priceOriginal,
        priceOffer,
        contactInfo,
        sceneIndex: idx,
        sceneLocalTimeSec: localTime,
        sceneDurationSec: dur,
        showSubtitles,
        photos,
        loadedImages,
      });

      const pct = Math.min(98, Math.round(14 + (elapsed / totalDurationSec) * 84));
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
