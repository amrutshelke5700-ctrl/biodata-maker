import type {
  AvatarFrameShape,
  AvatarRenderMode,
  AvatarStyleId,
  AvatarVariant,
} from '../services/avatarService';

export interface AvatarRenderOptions {
  variant: AvatarVariant;
  frameShape: AvatarFrameShape;
  renderMode: AvatarRenderMode;
  selfieImg: HTMLImageElement | null;
  nameplateText: string;
  showFrameRing: boolean;
  ringThickness: number;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + amount);
  const g = clamp(((num >> 8) & 0xff) + amount);
  const b = clamp((num & 0xff) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getAvatarCanvasDimensions(
  frameShape: AvatarFrameShape,
  resolution: 'preview' | 'hd'
): { width: number; height: number } {
  const base = resolution === 'hd' ? 1024 : 640;
  if (frameShape === 'portrait') {
    return resolution === 'hd' ? { width: 960, height: 1280 } : { width: 540, height: 720 };
  }
  if (frameShape === 'wallpaper') {
    return resolution === 'hd' ? { width: 1080, height: 1920 } : { width: 540, height: 960 };
  }
  return { width: base, height: base };
}

export function buildAvatarSvgString(
  variant: AvatarVariant,
  options?: {
    frameShape?: AvatarFrameShape;
    nameplateText?: string;
    showFrameRing?: boolean;
  }
): string {
  const frameShape = options?.frameShape || 'square';
  const nameplateText = (options?.nameplateText || '').trim();
  const showFrameRing = options?.showFrameRing ?? true;

  const isTall = frameShape === 'portrait' || frameShape === 'wallpaper';
  const vbWidth = 800;
  const vbHeight = frameShape === 'wallpaper' ? 1420 : frameShape === 'portrait' ? 1066 : 800;
  const offsetY = isTall ? Math.round((vbHeight - 800) / 2) : 0;

  const skin = variant.skinToneHex;
  const skinShadow = adjustHex(skin, -28);
  const skinHighlight = adjustHex(skin, 18);
  const hair = variant.hairColorHex;
  const hairHighlight = adjustHex(hair, 32);
  const outfit = variant.outfitColorHex;
  const outfitShade = adjustHex(outfit, -30);
  const accent = variant.accentColorHex;
  const bgStart = variant.bgStartHex;
  const bgEnd = variant.bgEndHex;
  const isInkStyle = variant.styleId === 'anime' || variant.styleId === 'pop-art' || variant.styleId === 'ink-noir';
  const strokeColor = isInkStyle ? '#0F172A' : adjustHex(skinShadow, -35);
  const strokeW = variant.styleId === 'pop-art' ? 7 : variant.styleId === 'anime' ? 5 : 2.5;

  const clipPathAttr =
    frameShape === 'circle'
      ? `clip-path="url(#avatarCircleClip)"`
      : frameShape === 'squircle'
        ? `clip-path="url(#avatarSquircleClip)"`
        : '';

  let bgDecor = '';
  if (variant.bgType === 'duotone-split') {
    bgDecor = `<polygon points="0,0 ${vbWidth},0 ${vbWidth * 0.65},${vbHeight} 0,${vbHeight}" fill="${bgStart}"/><polygon points="${vbWidth},0 ${vbWidth},${vbHeight} ${vbWidth * 0.55},${vbHeight}" fill="${bgEnd}" opacity="0.92"/>`;
  } else if (variant.bgType === 'halftone-pop') {
    const dots: string[] = [];
    for (let y = 40; y < vbHeight; y += 52) {
      for (let x = 40; x < vbWidth; x += 52) {
        dots.push(`<circle cx="${x}" cy="${y}" r="8" fill="${accent}" opacity="0.18"/>`);
      }
    }
    bgDecor = `<rect width="${vbWidth}" height="${vbHeight}" fill="url(#bgGrad)"/>${dots.join('')}`;
  } else if (variant.bgType === 'nebula-mesh') {
    bgDecor = `<rect width="${vbWidth}" height="${vbHeight}" fill="url(#bgGrad)"/><circle cx="170" cy="${190 + offsetY}" r="220" fill="${accent}" opacity="0.22" filter="url(#softBlur)"/><circle cx="660" cy="${620 + offsetY}" r="240" fill="${bgEnd}" opacity="0.38" filter="url(#softBlur)"/>`;
  } else {
    bgDecor = `<rect width="${vbWidth}" height="${vbHeight}" fill="url(#bgGrad)"/><circle cx="400" cy="${375 + offsetY}" r="290" fill="${accent}" opacity="0.18" filter="url(#softBlur)"/>`;
  }

  // Halo / studio ring behind character
  const haloRing =
    variant.styleId === 'cyberpunk'
      ? `<circle cx="400" cy="${385 + offsetY}" r="265" fill="none" stroke="${accent}" stroke-width="5" stroke-dasharray="28 14" opacity="0.85"/><circle cx="400" cy="${385 + offsetY}" r="286" fill="none" stroke="#F472B6" stroke-width="3" opacity="0.65"/>`
      : variant.styleId === 'royal-ethnic'
        ? `<circle cx="400" cy="${390 + offsetY}" r="265" fill="none" stroke="${accent}" stroke-width="4" opacity="0.72"/><circle cx="400" cy="${390 + offsetY}" r="248" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="6 10" opacity="0.85"/>`
        : `<circle cx="400" cy="${390 + offsetY}" r="255" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.32"/>`;

  // Hair back layer (behind head & shoulders)
  let hairBack = '';
  if (variant.hairStyle === 'long-waves') {
    hairBack = `<path d="M235,${310 + offsetY} C205,${430 + offsetY} 225,${620 + offsetY} 275,${700 + offsetY} L525,${700 + offsetY} C575,${620 + offsetY} 595,${430 + offsetY} 565,${310 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/>`;
  } else if (variant.hairStyle === 'bob-sleek') {
    hairBack = `<path d="M242,${290 + offsetY} C225,${420 + offsetY} 245,${510 + offsetY} 285,${530 + offsetY} L515,${530 + offsetY} C555,${510 + offsetY} 575,${420 + offsetY} 558,${290 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/>`;
  } else if (variant.hairStyle === 'bun-classic') {
    hairBack = `<circle cx="400" cy="${152 + offsetY}" r="64" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/><circle cx="400" cy="${148 + offsetY}" r="42" fill="${hairHighlight}" opacity="0.28"/>`;
  } else if (variant.hairStyle === 'curly-volume') {
    hairBack = `<g fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"><circle cx="268" cy="${290 + offsetY}" r="54"/><circle cx="532" cy="${290 + offsetY}" r="54"/><circle cx="290" cy="${220 + offsetY}" r="58"/><circle cx="510" cy="${220 + offsetY}" r="58"/><circle cx="400" cy="${182 + offsetY}" r="66"/></g>`;
  }

  // Outfit & Bust
  let outfitMarkup = `
    <path d="M168,${810 + offsetY} C178,${642 + offsetY} 252,${578 + offsetY} 348,${568 + offsetY} L452,${568 + offsetY} C548,${578 + offsetY} 622,${642 + offsetY} 632,${810 + offsetY} Z" fill="${outfit}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
  `;
  if (variant.outfitStyle === 'blazer-pro') {
    outfitMarkup += `
      <polygon points="348,${568 + offsetY} 400,${685 + offsetY} 452,${568 + offsetY}" fill="#F8FAFC"/>
      <polygon points="392,${585 + offsetY} 408,${585 + offsetY} 414,${710 + offsetY} 400,${732 + offsetY} 386,${710 + offsetY}" fill="${accent}"/>
      <path d="M342,${568 + offsetY} L306,${690 + offsetY} L364,${716 + offsetY} L400,${685 + offsetY} Z" fill="${outfitShade}"/>
      <path d="M458,${568 + offsetY} L494,${690 + offsetY} L436,${716 + offsetY} L400,${685 + offsetY} Z" fill="${outfitShade}"/>
    `;
  } else if (variant.outfitStyle === 'kurta-festive') {
    outfitMarkup += `
      <path d="M348,${568 + offsetY} Q400,${620 + offsetY} 452,${568 + offsetY} L452,${602 + offsetY} Q400,${652 + offsetY} 348,${602 + offsetY} Z" fill="${accent}"/>
      <rect x="389" y="${615 + offsetY}" width="22" height="165" rx="8" fill="${outfitShade}" stroke="${accent}" stroke-width="3"/>
      <circle cx="400" cy="${648 + offsetY}" r="5" fill="${accent}"/><circle cx="400" cy="${685 + offsetY}" r="5" fill="${accent}"/><circle cx="400" cy="${722 + offsetY}" r="5" fill="${accent}"/>
    `;
  } else if (variant.outfitStyle === 'cyber-jacket') {
    outfitMarkup += `
      <path d="M312,${574 + offsetY} L348,${540 + offsetY} L452,${540 + offsetY} L488,${574 + offsetY} L458,${655 + offsetY} L342,${655 + offsetY} Z" fill="${outfitShade}" stroke="${accent}" stroke-width="4"/>
      <line x1="400" y1="${615 + offsetY}" x2="400" y2="${810 + offsetY}" stroke="${accent}" stroke-width="4"/>
    `;
  } else if (variant.outfitStyle === 'saree-drape') {
    outfitMarkup += `
      <path d="M210,${810 + offsetY} L475,${572 + offsetY} L558,${592 + offsetY} L345,${810 + offsetY} Z" fill="${accent}" stroke="${strokeColor}" stroke-width="2"/>
      <path d="M342,${568 + offsetY} Q400,${630 + offsetY} 458,${568 + offsetY}" fill="none" stroke="${accent}" stroke-width="8"/>
    `;
  } else if (variant.outfitStyle === 'hoodie-street') {
    outfitMarkup += `
      <path d="M315,${575 + offsetY} Q400,${650 + offsetY} 485,${575 + offsetY} L498,${615 + offsetY} Q400,${675 + offsetY} 302,${615 + offsetY} Z" fill="${outfitShade}"/>
      <line x1="370" y1="${625 + offsetY}" x2="365" y2="${720 + offsetY}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
      <line x1="430" y1="${625 + offsetY}" x2="435" y2="${720 + offsetY}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    `;
  } else {
    outfitMarkup += `<path d="M344,${568 + offsetY} Q400,${626 + offsetY} 456,${568 + offsetY}" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>`;
  }

  // Collar Pin accessory
  if (variant.accessory === 'collar-pin') {
    outfitMarkup += `<circle cx="332" cy="${642 + offsetY}" r="9" fill="${accent}" stroke="#FFF" stroke-width="2"/>`;
  }

  // Neck + Ears + Head
  const neckAndHead = `
    <rect x="358" y="${480 + offsetY}" width="84" height="106" rx="34" fill="${skinShadow}"/>
    <ellipse cx="268" cy="${382 + offsetY}" rx="24" ry="34" fill="${skinShadow}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
    <ellipse cx="532" cy="${382 + offsetY}" rx="24" ry="34" fill="${skinShadow}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
    ${
      variant.accessory === 'earrings-gold'
        ? `<circle cx="264" cy="${420 + offsetY}" r="11" fill="none" stroke="${accent}" stroke-width="4.5"/><circle cx="536" cy="${420 + offsetY}" r="11" fill="none" stroke="${accent}" stroke-width="4.5"/>`
        : ''
    }
    <path d="M276,${345 + offsetY} C276,${212 + offsetY} 524,${212 + offsetY} 524,${345 + offsetY} C524,${452 + offsetY} 474,${528 + offsetY} 400,${532 + offsetY} C326,${528 + offsetY} 276,${452 + offsetY} 276,${345 + offsetY} Z" fill="url(#faceGrad)" stroke="${strokeColor}" stroke-width="${strokeW}"/>
    <ellipse cx="322" cy="${408 + offsetY}" rx="24" ry="12" fill="#FB7185" opacity="0.22"/>
    <ellipse cx="478" cy="${408 + offsetY}" rx="24" ry="12" fill="#FB7185" opacity="0.22"/>
    <path d="M398,${362 + offsetY} Q414,${400 + offsetY} 394,${414 + offsetY}" fill="none" stroke="${skinShadow}" stroke-width="5" stroke-linecap="round"/>
  `;

  // Eyes & Brows
  const leftEye =
    variant.expression === 'bold-wink'
      ? `<path d="M324,${365 + offsetY} Q346,${350 + offsetY} 368,${365 + offsetY}" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/>`
      : `<ellipse cx="346" cy="${364 + offsetY}" rx="22" ry="16" fill="#FFFFFF"/><circle cx="348" cy="${364 + offsetY}" r="11" fill="#1E293B"/><circle cx="352" cy="${359 + offsetY}" r="4" fill="#FFFFFF"/>`;
  const rightEye = `<ellipse cx="454" cy="${364 + offsetY}" rx="22" ry="16" fill="#FFFFFF"/><circle cx="452" cy="${364 + offsetY}" r="11" fill="#1E293B"/><circle cx="456" cy="${359 + offsetY}" r="4" fill="#FFFFFF"/>`;
  const brows = `
    <path d="M318,${334 + offsetY} Q346,${320 + offsetY} 374,${332 + offsetY}" fill="none" stroke="${hair}" stroke-width="8" stroke-linecap="round"/>
    <path d="M426,${332 + offsetY} Q454,${320 + offsetY} 482,${334 + offsetY}" fill="none" stroke="${hair}" stroke-width="8" stroke-linecap="round"/>
  `;

  // Mouth / Expression
  let mouthMarkup = `<path d="M362,${446 + offsetY} Q400,${476 + offsetY} 438,${446 + offsetY}" fill="none" stroke="#7C2D12" stroke-width="6" stroke-linecap="round"/>`;
  if (variant.expression === 'warm-grin') {
    mouthMarkup = `<path d="M358,${444 + offsetY} Q400,${486 + offsetY} 442,${444 + offsetY} Z" fill="#FFFFFF" stroke="#7C2D12" stroke-width="4.5" stroke-linejoin="round"/>`;
  } else if (variant.expression === 'calm-focus') {
    mouthMarkup = `<path d="M372,${452 + offsetY} Q400,${460 + offsetY} 428,${452 + offsetY}" fill="none" stroke="#7C2D12" stroke-width="5.5" stroke-linecap="round"/>`;
  }

  // Facial Hair
  let facialHairMarkup = '';
  if (variant.facialHair === 'trimmed-beard') {
    facialHairMarkup = `<path d="M279,${388 + offsetY} C284,${488 + offsetY} 342,${534 + offsetY} 400,${534 + offsetY} C458,${534 + offsetY} 516,${488 + offsetY} 521,${388 + offsetY} L502,${408 + offsetY} C488,${470 + offsetY} 448,${495 + offsetY} 400,${495 + offsetY} C352,${495 + offsetY} 312,${470 + offsetY} 298,${408 + offsetY} Z" fill="${hair}" opacity="0.92"/>`;
  } else if (variant.facialHair === 'light-stubble') {
    facialHairMarkup = `<path d="M286,${404 + offsetY} C294,${494 + offsetY} 348,${530 + offsetY} 400,${530 + offsetY} C452,${530 + offsetY} 506,${494 + offsetY} 514,${404 + offsetY} C488,${472 + offsetY} 446,${502 + offsetY} 400,${502 + offsetY} C354,${502 + offsetY} 312,${472 + offsetY} 286,${404 + offsetY} Z" fill="${hair}" opacity="0.22"/>`;
  } else if (variant.facialHair === 'mustache-classic') {
    facialHairMarkup = `<path d="M352,${434 + offsetY} Q380,${418 + offsetY} 400,${432 + offsetY} Q420,${418 + offsetY} 448,${434 + offsetY} Q424,${444 + offsetY} 400,${438 + offsetY} Q376,${444 + offsetY} 352,${434 + offsetY} Z" fill="${hair}"/>`;
  }

  // Bindi / Tilak
  const foreheadMark =
    variant.accessory === 'bindi-tilak'
      ? `<circle cx="400" cy="${322 + offsetY}" r="7.5" fill="#DC2626"/><circle cx="400" cy="${310 + offsetY}" r="3.5" fill="${accent}"/>`
      : '';

  // Eyewear
  let eyewearMarkup = '';
  if (variant.eyewear === 'round-gold') {
    eyewearMarkup = `<g fill="none" stroke="#F59E0B" stroke-width="5"><circle cx="346" cy="${364 + offsetY}" r="34"/><circle cx="454" cy="${364 + offsetY}" r="34"/><path d="M380,${362 + offsetY} Q400,${354 + offsetY} 420,${362 + offsetY}"/></g>`;
  } else if (variant.eyewear === 'classic-black') {
    eyewearMarkup = `<g fill="none" stroke="#0F172A" stroke-width="6"><rect x="308" y="${336 + offsetY}" width="76" height="54" rx="14"/><rect x="416" y="${336 + offsetY}" width="76" height="54" rx="14"/><line x1="384" y1="${358 + offsetY}" x2="416" y2="${358 + offsetY}"/></g>`;
  } else if (variant.eyewear === 'aviator') {
    eyewearMarkup = `<g stroke="#FACC15" stroke-width="4.5"><path d="M304,${342 + offsetY} L384,${344 + offsetY} C382,${394 + offsetY} 348,${404 + offsetY} 320,${394 + offsetY} C306,${384 + offsetY} 302,${358 + offsetY} 304,${342 + offsetY} Z" fill="#0F172A" fill-opacity="0.72"/><path d="M496,${342 + offsetY} L416,${344 + offsetY} C418,${394 + offsetY} 452,${404 + offsetY} 480,${394 + offsetY} C494,${384 + offsetY} 498,${358 + offsetY} 496,${342 + offsetY} Z" fill="#0F172A" fill-opacity="0.72"/><line x1="384" y1="${346 + offsetY}" x2="416" y2="${346 + offsetY}"/></g>`;
  } else if (variant.eyewear === 'neon-visor') {
    eyewearMarkup = `<rect x="292" y="${336 + offsetY}" width="216" height="52" rx="18" fill="${accent}" fill-opacity="0.32" stroke="${accent}" stroke-width="5"/><line x1="312" y1="${352 + offsetY}" x2="482" y2="${352 + offsetY}" stroke="#FFFFFF" stroke-width="3" opacity="0.7"/>`;
  }

  // Hair front layer
  let hairFront = '';
  if (variant.hairStyle === 'turban-royal') {
    hairFront = `
      <path d="M252,${308 + offsetY} C244,${205 + offsetY} 320,${150 + offsetY} 400,${150 + offsetY} C485,${150 + offsetY} 556,${205 + offsetY} 548,${308 + offsetY} Q470,${262 + offsetY} 400,${288 + offsetY} Q330,${262 + offsetY} 252,${308 + offsetY} Z" fill="${accent}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
      <path d="M262,${282 + offsetY} Q400,${226 + offsetY} 538,${282 + offsetY}" fill="none" stroke="${outfit}" stroke-width="10" opacity="0.75"/>
      <path d="M278,${242 + offsetY} Q400,${194 + offsetY} 522,${242 + offsetY}" fill="none" stroke="#FEF08A" stroke-width="5" opacity="0.85"/>
      <circle cx="445" cy="${224 + offsetY}" r="14" fill="#DC2626" stroke="#FEF08A" stroke-width="4"/>
      <path d="M448,${208 + offsetY} Q476,${144 + offsetY} 508,${148 + offsetY} Q476,${176 + offsetY} 454,${212 + offsetY} Z" fill="#FEF08A"/>
    `;
  } else if (variant.hairStyle === 'spiky-modern') {
    hairFront = `<path d="M266,${332 + offsetY} L258,${240 + offsetY} L310,${256 + offsetY} L340,${178 + offsetY} L392,${228 + offsetY} L436,${168 + offsetY} L468,${232 + offsetY} L532,${205 + offsetY} L524,${332 + offsetY} C496,${274 + offsetY} 304,${274 + offsetY} 266,${332 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/>`;
  } else if (variant.hairStyle === 'curly-volume') {
    hairFront = `<path d="M262,${326 + offsetY} C262,${234 + offsetY} 538,${234 + offsetY} 538,${326 + offsetY} Q470,${282 + offsetY} 400,${298 + offsetY} Q330,${282 + offsetY} 262,${326 + offsetY} Z" fill="${hair}"/>`;
  } else if (variant.hairStyle === 'long-waves' || variant.hairStyle === 'bob-sleek' || variant.hairStyle === 'bun-classic') {
    hairFront = `<path d="M268,${342 + offsetY} C272,${202 + offsetY} 528,${202 + offsetY} 532,${342 + offsetY} C485,${260 + offsetY} 418,${254 + offsetY} 398,${278 + offsetY} C358,${256 + offsetY} 296,${286 + offsetY} 268,${342 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/>`;
  } else if (variant.hairStyle === 'short-fade') {
    hairFront = `<path d="M270,${336 + offsetY} C268,${214 + offsetY} 532,${214 + offsetY} 530,${336 + offsetY} C508,${268 + offsetY} 292,${268 + offsetY} 270,${336 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/>`;
  } else {
    // side-part
    hairFront = `<path d="M268,${342 + offsetY} C265,${200 + offsetY} 535,${200 + offsetY} 532,${342 + offsetY} C510,${282 + offsetY} 432,${250 + offsetY} 365,${265 + offsetY} C318,${276 + offsetY} 288,${302 + offsetY} 268,${342 + offsetY} Z" fill="${hair}" stroke="${strokeColor}" stroke-width="${strokeW}"/><path d="M322,${242 + offsetY} Q400,${218 + offsetY} 472,${244 + offsetY}" fill="none" stroke="${hairHighlight}" stroke-width="5" opacity="0.45" stroke-linecap="round"/>`;
  }

  // Headphones accessory on top of hair
  const headphonesMarkup =
    variant.accessory === 'headphones'
      ? `<path d="M242,${340 + offsetY} C242,${170 + offsetY} 558,${170 + offsetY} 558,${340 + offsetY}" fill="none" stroke="#1E293B" stroke-width="20" stroke-linecap="round"/><rect x="224" y="${324 + offsetY}" width="36" height="92" rx="16" fill="${accent}" stroke="#0F172A" stroke-width="4"/><rect x="540" y="${324 + offsetY}" width="36" height="92" rx="16" fill="${accent}" stroke="#0F172A" stroke-width="4"/>`
      : '';

  // Frame Ring
  let frameRingMarkup = '';
  if (showFrameRing) {
    if (frameShape === 'circle') {
      frameRingMarkup = `<circle cx="400" cy="400" r="384" fill="none" stroke="${accent}" stroke-width="14"/>`;
    } else if (frameShape === 'squircle') {
      frameRingMarkup = `<rect x="14" y="14" width="772" height="772" rx="150" fill="none" stroke="${accent}" stroke-width="14"/>`;
    } else {
      frameRingMarkup = `<rect x="14" y="14" width="${vbWidth - 28}" height="${vbHeight - 28}" rx="28" fill="none" stroke="${accent}" stroke-width="10" opacity="0.88"/>`;
    }
  }

  // Nameplate bar
  const nameplateMarkup = nameplateText
    ? `<g><rect x="${vbWidth / 2 - 210}" y="${vbHeight - 102}" width="420" height="58" rx="29" fill="#0F172A" fill-opacity="0.86" stroke="${accent}" stroke-width="3"/><text x="${vbWidth / 2}" y="${vbHeight - 64}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="28" fill="#FFFFFF">${escapeXml(nameplateText)}</text></g>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbWidth} ${vbHeight}" width="${vbWidth}" height="${vbHeight}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
    <linearGradient id="faceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${skinHighlight}"/>
      <stop offset="65%" stop-color="${skin}"/>
      <stop offset="100%" stop-color="${skinShadow}"/>
    </linearGradient>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="32"/>
    </filter>
    <clipPath id="avatarCircleClip">
      <circle cx="400" cy="400" r="392"/>
    </clipPath>
    <clipPath id="avatarSquircleClip">
      <rect x="8" y="8" width="784" height="784" rx="156"/>
    </clipPath>
  </defs>
  <g ${clipPathAttr}>
    ${bgDecor}
    ${haloRing}
    ${hairBack}
    ${outfitMarkup}
    ${neckAndHead}
    ${facialHairMarkup}
    ${brows}
    ${leftEye}
    ${rightEye}
    ${mouthMarkup}
    ${foreheadMark}
    ${hairFront}
    ${eyewearMarkup}
    ${headphonesMarkup}
    ${nameplateMarkup}
    ${frameRingMarkup}
  </g>
</svg>`;
}

function applyStylizedSelfiePixels(
  imgData: ImageData,
  styleId: AvatarStyleId,
  variant: AvatarVariant
): void {
  const { data, width, height } = imgData;

  const parseHexRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    const n = Number.parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
    if (Number.isNaN(n)) return [99, 102, 241];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  const [accR, accG, accB] = parseHexRgb(variant.accentColorHex);
  const [bgR, bgG, bgB] = parseHexRgb(variant.bgEndHex);

  // Copy luminance for edge detection in anime / pop-art / ink-noir modes
  const needEdges = styleId === 'anime' || styleId === 'pop-art' || styleId === 'ink-noir';
  const lum = needEdges ? new Uint8Array(width * height) : null;
  if (lum) {
    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      lum[i] = (data[idx] * 77 + data[idx + 1] * 150 + data[idx + 2] * 29) >> 8;
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const idx = p * 4;
      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];

      if (styleId === 'anime') {
        // Cel-shaded quantization + vibrant boost
        r = Math.min(255, Math.round(r / 38) * 38 * 1.08);
        g = Math.min(255, Math.round(g / 38) * 38 * 1.04);
        b = Math.min(255, Math.round(b / 38) * 38 * 1.06);
      } else if (styleId === 'cyberpunk') {
        // Cyan/magenta duotone rim push
        const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
        r = Math.min(255, Math.round(r * 0.45 + luma * 225 * 0.65 + (1 - luma) * 35));
        g = Math.min(255, Math.round(g * 0.5 + luma * 195 * 0.52));
        b = Math.min(255, Math.round(b * 0.55 + (1 - luma) * 185 + luma * 245 * 0.35));
      } else if (styleId === 'pop-art') {
        const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
        if (luma > 0.72) {
          r = 252;
          g = 240;
          b = 140;
        } else if (luma > 0.44) {
          r = Math.round(accR * 0.75 + r * 0.25);
          g = Math.round(accG * 0.75 + g * 0.25);
          b = Math.round(accB * 0.75 + b * 0.25);
        } else {
          r = Math.round(bgR * 0.72 + 12);
          g = Math.round(bgG * 0.72 + 12);
          b = Math.round(bgB * 0.72 + 24);
        }
        // Subtle halftone grid modulation
        if ((x % 8 < 2 && y % 8 < 2) && luma < 0.75) {
          r = Math.max(0, r - 35);
          g = Math.max(0, g - 35);
          b = Math.max(0, b - 35);
        }
      } else if (styleId === 'ink-noir') {
        const luma = r * 0.299 + g * 0.587 + b * 0.114;
        const boosted = luma > 132 ? Math.min(255, luma * 1.18) : Math.max(8, luma * 0.72);
        r = boosted;
        g = boosted;
        b = Math.min(255, boosted + 4);
      } else if (styleId === 'royal-ethnic') {
        // Warm golden saffron glaze
        r = Math.min(255, r * 1.1 + 12);
        g = Math.min(255, g * 1.03 + 4);
        b = Math.max(0, b * 0.88);
      } else if (styleId === 'oil-paint') {
        // Soft quantized warm brush tone
        r = Math.min(255, Math.round(r / 22) * 22 * 1.06);
        g = Math.min(255, Math.round(g / 22) * 22 * 1.02);
        b = Math.min(255, Math.round(b / 22) * 22 * 0.96);
      } else if (styleId === 'minimal-vector') {
        r = Math.round(r / 48) * 48;
        g = Math.round(g / 48) * 48;
        b = Math.round(b / 48) * 48;
      } else {
        // 3d-studio crisp skin clarity & subtle contrast lift
        r = Math.min(255, (r - 128) * 1.08 + 132);
        g = Math.min(255, (g - 128) * 1.07 + 129);
        b = Math.min(255, (b - 128) * 1.06 + 128);
      }

      if (lum && x > 0 && y > 0 && x < width - 1 && y < height - 1) {
        const gx = Math.abs(lum[p + 1] - lum[p - 1]);
        const gy = Math.abs(lum[p + width] - lum[p - width]);
        const edge = gx + gy;
        const threshold = styleId === 'ink-noir' ? 42 : 52;
        if (edge > threshold) {
          r = Math.round(r * 0.25);
          g = Math.round(g * 0.25);
          b = Math.round(b * 0.3);
        }
      }

      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
    }
  }
}

export async function renderAvatarToCanvas(
  canvas: HTMLCanvasElement,
  options: AvatarRenderOptions,
  resolution: 'preview' | 'hd' = 'preview'
): Promise<void> {
  const { width, height } = getAvatarCanvasDimensions(options.frameShape, resolution);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  if (options.renderMode === 'selfie-fx' && options.selfieImg) {
    const { variant, frameShape, nameplateText, showFrameRing, ringThickness } = options;

    ctx.save();
    // Apply outer shape clip for circle / squircle
    if (frameShape === 'circle') {
      const radius = Math.min(width, height) / 2 - 4;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      ctx.clip();
    } else if (frameShape === 'squircle') {
      const r = Math.round(Math.min(width, height) * 0.19);
      ctx.beginPath();
      ctx.roundRect(4, 4, width - 8, height - 8, r);
      ctx.clip();
    }

    // Background fill for tall crops
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, variant.bgStartHex);
    bgGrad.addColorStop(1, variant.bgEndHex);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Process selfie at crisp speed-balanced intermediate buffer
    const fxSize = resolution === 'hd' ? 768 : 480;
    const fxCanvas = document.createElement('canvas');
    fxCanvas.width = fxSize;
    fxCanvas.height = fxSize;
    const fxCtx = fxCanvas.getContext('2d');
    if (fxCtx) {
      fxCtx.drawImage(options.selfieImg, 0, 0, fxSize, fxSize);
      const imgData = fxCtx.getImageData(0, 0, fxSize, fxSize);
      applyStylizedSelfiePixels(imgData, variant.styleId, variant);
      fxCtx.putImageData(imgData, 0, 0);
    }

    const drawSide = Math.min(width, height);
    const dx = Math.round((width - drawSide) / 2);
    const dy = Math.round((height - drawSide) / 2);
    ctx.drawImage(fxCanvas, dx, dy, drawSide, drawSide);

    // Subtle atmospheric vignette + rim glow
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      drawSide * 0.25,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.68
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `${variant.bgStartHex}88`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Nameplate pill
    if (nameplateText.trim()) {
      const label = nameplateText.trim();
      const fontSize = Math.round(width * 0.036);
      ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const tw = Math.min(width * 0.78, ctx.measureText(label).width + 48);
      const bh = Math.round(fontSize * 1.9);
      const bx = (width - tw) / 2;
      const by = height - bh - Math.round(height * 0.06);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, bh, bh / 2);
      ctx.fill();
      ctx.strokeStyle = variant.accentColorHex;
      ctx.lineWidth = Math.max(2, Math.round(width * 0.004));
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, width / 2, by + bh / 2 + 1, tw - 24);
    }

    // Ring border
    if (showFrameRing) {
      const lw = Math.max(4, Math.round((ringThickness / 100) * width * 0.03));
      ctx.strokeStyle = variant.accentColorHex;
      ctx.lineWidth = lw;
      if (frameShape === 'circle') {
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, Math.min(width, height) / 2 - lw / 2 - 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (frameShape === 'squircle') {
        ctx.beginPath();
        ctx.roundRect(
          lw / 2 + 4,
          lw / 2 + 4,
          width - lw - 8,
          height - lw - 8,
          Math.round(Math.min(width, height) * 0.19)
        );
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.roundRect(lw / 2 + 6, lw / 2 + 6, width - lw - 12, height - lw - 12, 24);
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  // Illustrated vector SVG render onto Canvas
  const svgMarkup = buildAvatarSvgString(options.variant, {
    frameShape: options.frameShape,
    nameplateText: options.nameplateText,
    showFrameRing: options.showFrameRing,
  });
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to rasterize SVG avatar.'));
      el.src = svgUrl;
    });
    ctx.drawImage(img, 0, 0, width, height);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function exportAvatarPngBlob(options: AvatarRenderOptions): Promise<Blob> {
  const offscreen = document.createElement('canvas');
  await renderAvatarToCanvas(offscreen, options, 'hd');
  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) throw new Error('Failed to generate PNG image.');
  return blob;
}
