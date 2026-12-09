import { useEffect, useRef } from 'react';
import { ToolRoute } from './routes';

const SAMPLE_EVENT_NAME = 'sadhanbox:try-sample';

export interface ToolSampleEventDetail {
  route: ToolRoute;
}

export function dispatchToolSample(route: ToolRoute): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToolSampleEventDetail>(SAMPLE_EVENT_NAME, {
      detail: { route },
    })
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useToolSampleLoader(
  route: ToolRoute,
  handler: () => void | Promise<void>
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const onSampleEvent = (event: Event) => {
      const custom = event as CustomEvent<ToolSampleEventDetail>;
      if (custom.detail?.route === route) {
        void handlerRef.current();
      }
    };
    window.addEventListener(SAMPLE_EVENT_NAME, onSampleEvent);
    return () => window.removeEventListener(SAMPLE_EVENT_NAME, onSampleEvent);
  }, [route]);
}

function canvasToPngFile(
  canvas: HTMLCanvasElement,
  filename: string,
  mimeType = 'image/png',
  quality = 0.92
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate sample image file.'));
          return;
        }
        resolve(new File([blob], filename, { type: mimeType }));
      },
      mimeType,
      quality
    );
  });
}

export function toFileList(files: File[]): FileList {
  if (typeof DataTransfer !== 'undefined') {
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    return dt.files;
  }
  return files as unknown as FileList;
}

/**
 * Generates a clean studio portrait PNG (720x900) for Background Remover, Passport Photo,
 * Avatar, Lip Sync, and Photo tools. Zero personal names or external requests.
 */
export async function createSamplePortraitFile(
  filename = 'sample-portrait.png'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Textured warm indoor studio backdrop (clear contrast against foreground for BG removal)
  const bg = ctx.createLinearGradient(0, 0, 720, 900);
  bg.addColorStop(0, '#CBD5E1');
  bg.addColorStop(0.55, '#94A3B8');
  bg.addColorStop(1, '#64748B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 900);

  // Subtle backdrop wall arch
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.arc(360, 320, 260, 0, Math.PI * 2);
  ctx.fill();

  // Formal blazer shoulders
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(120, 900);
  ctx.quadraticCurveTo(150, 620, 360, 610);
  ctx.quadraticCurveTo(570, 620, 600, 900);
  ctx.closePath();
  ctx.fill();

  // Crisp shirt collar & tie
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(285, 615);
  ctx.lineTo(360, 790);
  ctx.lineTo(435, 615);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(344, 650);
  ctx.lineTo(376, 650);
  ctx.lineTo(370, 785);
  ctx.lineTo(360, 810);
  ctx.lineTo(350, 785);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#D99B72';
  ctx.fillRect(318, 515, 84, 115);

  // Head oval
  const skinGrad = ctx.createRadialGradient(345, 360, 20, 360, 390, 175);
  skinGrad.addColorStop(0, '#F3C19D');
  skinGrad.addColorStop(1, '#CE8C61');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(360, 390, 128, 165, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.ellipse(360, 265, 134, 88, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(245, 325, 34, 0, Math.PI * 2);
  ctx.arc(475, 325, 34, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & eyebrows
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.ellipse(312, 382, 13, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(408, 382, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(286, 354);
  ctx.quadraticCurveTo(312, 343, 338, 353);
  ctx.moveTo(382, 353);
  ctx.quadraticCurveTo(408, 343, 434, 354);
  ctx.stroke();

  // Confident smile
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(322, 466);
  ctx.quadraticCurveTo(360, 492, 398, 466);
  ctx.stroke();

  return canvasToPngFile(canvas, filename, 'image/png');
}

/**
 * Generates a realistic blue-ink handwritten-style signature scan on off-white paper.
 */
export async function createSampleSignatureFile(
  filename = 'sample-signature.png'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Paper tone
  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 0, 960, 380);

  // Subtle ruled line
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 290);
  ctx.lineTo(870, 290);
  ctx.stroke();

  // Crisp blue ink calligraphic signature curve
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(170, 235);
  ctx.bezierCurveTo(210, 110, 295, 95, 255, 240);
  ctx.bezierCurveTo(235, 270, 315, 165, 350, 215);
  ctx.bezierCurveTo(375, 245, 410, 165, 445, 225);
  ctx.bezierCurveTo(480, 255, 520, 130, 560, 220);
  ctx.bezierCurveTo(590, 250, 645, 175, 695, 215);
  ctx.bezierCurveTo(735, 240, 775, 200, 800, 208);
  ctx.stroke();

  // Flourish underline
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(195, 265);
  ctx.quadraticCurveTo(485, 242, 765, 262);
  ctx.stroke();

  return canvasToPngFile(canvas, filename, 'image/png');
}

/**
 * Generates a rich sunlit mountain landscape photo (1280x960 JPEG) for compressors/converters/watermarks.
 */
export async function createSamplePhotoFile(
  filename = 'sample-product-photo.jpg'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#0F172A');
  sky.addColorStop(0.45, '#2563EB');
  sky.addColorStop(0.85, '#F59E0B');
  sky.addColorStop(1, '#FDE68A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 960);

  // Sun glow
  const sun = ctx.createRadialGradient(890, 350, 16, 890, 350, 210);
  sun.addColorStop(0, '#FEF08A');
  sun.addColorStop(0.4, 'rgba(250,204,21,0.5)');
  sun.addColorStop(1, 'rgba(250,204,21,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(650, 110, 480, 480);

  // Distant mountain ridge
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(240, 410);
  ctx.lineTo(480, 560);
  ctx.lineTo(740, 360);
  ctx.lineTo(1010, 520);
  ctx.lineTo(1280, 390);
  ctx.lineTo(1280, 960);
  ctx.lineTo(0, 960);
  ctx.closePath();
  ctx.fill();

  // Foreground hills
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(0, 710);
  ctx.quadraticCurveTo(340, 600, 660, 720);
  ctx.quadraticCurveTo(990, 820, 1280, 670);
  ctx.lineTo(1280, 960);
  ctx.lineTo(0, 960);
  ctx.closePath();
  ctx.fill();

  // Subtle detail banner overlay to verify crisp text sharpness after compression
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('SADHANBOX STUDIO SAMPLE', 64, 880);
  ctx.fillStyle = 'rgba(226,232,240,0.85)';
  ctx.font = '600 24px sans-serif';
  ctx.fillText('1280 x 960 High-Detail Test Frame', 64, 918);

  return canvasToPngFile(canvas, filename, 'image/jpeg', 0.95);
}

/**
 * Generates synthetic Front/Back demo ID card PNGs (no real personal data).
 */
export async function createSampleIdCardFile(
  side: 'front' | 'back'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 856;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 856, 540);

  // Header band
  ctx.fillStyle = side === 'front' ? '#1E3A8A' : '#334155';
  ctx.fillRect(0, 0, 856, 112);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(
    side === 'front' ? 'SAMPLE IDENTITY PASS · FRONT' : 'SAMPLE IDENTITY PASS · BACK',
    36,
    68
  );

  if (side === 'front') {
    // Photo box placeholder
    ctx.fillStyle = '#E0E7FF';
    ctx.fillRect(42, 154, 190, 235);
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.arc(137, 232, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(137, 345, 65, 42, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Sample fields
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('AARAV K. SHARMA', 268, 200);
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('ID NO : SBX-2026-0419', 268, 255);
    ctx.fillText('DOB   : 15 AUG 1998', 268, 300);
    ctx.fillText('ZONE  : WEST DIVISION', 268, 345);
    ctx.fillStyle = '#15803D';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('VERIFIED SAMPLE LAYOUT', 268, 415);
  } else {
    // QR geometric block + address lines
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 162, 190, 190);
    ctx.fillStyle = '#0F172A';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if ((r + c) % 2 === 0 || (r === 2 && c === 2)) {
          ctx.fillRect(68 + c * 30, 182 + r * 30, 22, 22);
        }
      }
    }
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('REGISTERED OFFICE ADDRESS', 278, 205);
    ctx.fillStyle = '#475569';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('Plot 42, Tech Park Sector 5,', 278, 252);
    ctx.fillText('Pune, Maharashtra 411001', 278, 290);
    ctx.fillText('Helpline: +91 20 0000 0000', 278, 348);
  }

  return canvasToPngFile(canvas, `sample-id-${side}.png`, 'image/png');
}

/**
 * Generates a slightly warm shadowed document photo for Scan Cleaner & Scanner tools.
 */
export async function createSampleDocumentScanFile(
  filename = 'sample-document-scan.png'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const paper = ctx.createLinearGradient(0, 0, 900, 1200);
  paper.addColorStop(0, '#E7DEC8');
  paper.addColorStop(0.5, '#F2EAD7');
  paper.addColorStop(1, '#D6CBB1');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 900, 1200);

  // Subtle corner shadow vignette
  ctx.fillStyle = 'rgba(71, 56, 34, 0.14)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(260, 0);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1E293B';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('APPLICATION RECEIPT / NOTICE', 90, 150);

  ctx.fillStyle = '#334155';
  ctx.font = '24px sans-serif';
  const lines = [
    'Reference ID : SBX-DOC-8824',
    'Date Issued  : 08 Dec 2026',
    'Category     : Address & Document Verification',
    '',
    'This photographed sheet demonstrates how the',
    'Document Scan Cleaner brightens gray paper,',
    'boosts ink contrast, and prepares crisp A4 output',
    'ready for printing or official portal uploads.',
  ];
  lines.forEach((line, idx) => {
    ctx.fillText(line, 90, 235 + idx * 54);
  });

  // Stamp seal circle
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(690, 940, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1D4ED8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('VERIFIED', 640, 947);

  return canvasToPngFile(canvas, filename, 'image/png');
}

/**
 * Generates a valid multi-page vector PDF in-browser using pdf-lib.
 */
export async function createSamplePdfFile(
  pageCount = 2,
  filename = 'sadhanbox-sample-deck.pdf'
): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const slideThemes = [
    {
      heading: 'Q1 Growth & Product Launch Brief',
      sub: 'Overview of customer retention, workflow speed & goals',
      bullets: [
        '42% faster turnaround using browser-native tools',
        'Mobile-first UX tailored for regional & global users',
        'Zero-install PDF & media workflows ready out of the box',
      ],
    },
    {
      heading: 'Execution Roadmap & Next Milestones',
      sub: 'Quarterly rollout schedule and measurable outcomes',
      bullets: [
        'Phase 1: Document compression & instant verification',
        'Phase 2: Multi-language video & voice narration export',
        'Phase 3: Global ATS & creative studio acceleration',
      ],
    },
    {
      heading: 'Summary & Key Takeaways',
      sub: 'Ready for instant team sharing and A4 printing',
      bullets: [
        '100% browser-safe sample file generated locally',
        'Supports merging, splitting, compression & JPG conversion',
      ],
    },
  ];

  for (let i = 0; i < pageCount; i++) {
    const page = pdfDoc.addPage([842, 595]); // Landscape A4
    const data = slideThemes[i % slideThemes.length];

    page.drawRectangle({
      x: 0,
      y: 0,
      width: 842,
      height: 595,
      color: rgb(0.97, 0.98, 1),
    });

    page.drawRectangle({
      x: 0,
      y: 505,
      width: 842,
      height: 90,
      color: rgb(0.12, 0.25, 0.68),
    });

    page.drawText(`PAGE ${i + 1} · SADHANBOX SAMPLE PDF`, {
      x: 48,
      y: 560,
      size: 11,
      font: fontBold,
      color: rgb(0.78, 0.85, 1),
    });

    page.drawText(data.heading, {
      x: 48,
      y: 526,
      size: 22,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    page.drawText(data.sub, {
      x: 48,
      y: 458,
      size: 15,
      font: fontRegular,
      color: rgb(0.28, 0.34, 0.45),
    });

    data.bullets.forEach((b, bIdx) => {
      page.drawCircle({
        x: 56,
        y: 386 - bIdx * 54,
        size: 5,
        color: rgb(0.31, 0.27, 0.9),
      });
      page.drawText(b, {
        x: 74,
        y: 381 - bIdx * 54,
        size: 15,
        font: fontRegular,
        color: rgb(0.08, 0.12, 0.22),
      });
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new File([new Uint8Array(pdfBytes)], filename, {
    type: 'application/pdf',
  });
}
