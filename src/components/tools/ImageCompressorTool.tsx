import React, { useEffect, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Crown,
  Download,
  FileDown,
  Heart,
  ImagePlus,
  Link2,
  Loader2,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Unlink2,
  X,
} from 'lucide-react';
import { ToolShell } from './ToolShell';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { useProStatus } from '../../context/ProContext';
import { pushDataLayerEvent, trackToolDownload } from '../../utils/gtm';
import { IS_FREE_PROMO_ACTIVE } from '../../utils/proState';
import { TOOL_CATALOG } from '../../utils/routes';
import { createSamplePhotoFile, toFileList, useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { UiLang, getSiteStrings } from '../../utils/siteI18n';

interface ImageCompressorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
  onUsePhotoInMaker: (dataUrl: string, target: 'biodata' | 'resume') => void;
}

type OutputMimeType = 'image/jpeg' | 'image/webp' | 'image/png';
type ActiveToolTab = 'compress' | 'resize';
type ResizeFitMode = 'cover' | 'stretch' | 'contain';

interface ResizeOptions {
  enabled: boolean;
  width: number;
  height: number;
  fitMode: ResizeFitMode;
  applyKbLimit: boolean;
}

interface CompItem {
  id: string;
  file: File;
  sourceUrl: string;
  originalDimensions: { w: number; h: number } | null;
  resultBlob: Blob | null;
  resultUrl: string;
  resultMime: OutputMimeType;
  dimensions: { w: number; h: number } | null;
}

const KB_PRESETS = [20, 50, 100, 200];

const RESIZE_PRESETS: { label: string; w: number; h: number }[] = [
  { label: 'Passport (413×531)', w: 413, h: 531 },
  { label: 'Exam Photo (200×230)', w: 200, h: 230 },
  { label: 'Signature (140×60)', w: 140, h: 60 },
  { label: 'Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'HD (1280×720)', w: 1280, h: 720 },
];

const RESIZE_COPY: Record<
  string,
  {
    compressTab: string;
    resizeTab: string;
    enableResize: string;
    widthLabel: string;
    heightLabel: string;
    lockRatio: string;
    unlockRatio: string;
    fitModeLabel: string;
    fitCover: string;
    fitStretch: string;
    fitContain: string;
    presetsLabel: string;
    halfSizePreset: string;
    resetOriginal: string;
    alsoCompressLabel: string;
    resizeActiveBadge: string;
    clearResize: string;
    resizeActionBtn: string;
    resizeCompressActionBtn: string;
    dimensionError: string;
  }
> = {
  en: {
    compressTab: 'Compress (KB)',
    resizeTab: 'Resize (Width × Height)',
    enableResize: 'Resize image to custom width & height',
    widthLabel: 'Width (px)',
    heightLabel: 'Height (px)',
    lockRatio: 'Aspect ratio locked',
    unlockRatio: 'Free width & height',
    fitModeLabel: 'Fit Mode',
    fitCover: 'Crop to Fit (No Stretch)',
    fitStretch: 'Exact Stretch',
    fitContain: 'Fit with White Border',
    presetsLabel: 'Quick Dimension Presets',
    halfSizePreset: '50% Size',
    resetOriginal: 'Original',
    alsoCompressLabel: 'Also compress under Target KB',
    resizeActiveBadge: 'Resize active',
    clearResize: 'Clear',
    resizeActionBtn: 'Resize Image',
    resizeCompressActionBtn: 'Resize & Compress',
    dimensionError: 'Please enter a valid positive width and height in px (minimum 1 px).',
  },
  mr: {
    compressTab: 'कॉम्प्रेस (KB)',
    resizeTab: 'रिसाईज (रुंदी × उंची)',
    enableResize: 'कस्टम रुंदी आणि उंचीनुसार फोटो रिसाईज करा',
    widthLabel: 'रुंदी / Width (px)',
    heightLabel: 'उंची / Height (px)',
    lockRatio: 'प्रमाण लॉक',
    unlockRatio: 'मुक्त px साईज',
    fitModeLabel: 'फिट मोड',
    fitCover: 'क्रॉप करून फिट करा',
    fitStretch: 'अचूक स्ट्रेच करा',
    fitContain: 'पांढऱ्या बॉर्डरसह फिट',
    presetsLabel: 'त्वरित साईज प्रीसेट्स',
    halfSizePreset: '50% साईज',
    resetOriginal: 'मूळ साईज',
    alsoCompressLabel: 'लक्ष्य KB मध्ये कॉम्प्रेस देखील करा',
    resizeActiveBadge: 'रिसाईज चालू',
    clearResize: 'बंद करा',
    resizeActionBtn: 'फोटो रिसाईज करा',
    resizeCompressActionBtn: 'रिसाईज आणि कॉम्प्रेस करा',
    dimensionError: 'कृपया 1 px किंवा त्यापेक्षा जास्त योग्य रुंदी आणि उंची टाका.',
  },
  hi: {
    compressTab: 'कम्प्रेस (KB)',
    resizeTab: 'रिसाइज (चौड़ाई × ऊंचाई)',
    enableResize: 'कस्टम चौड़ाई और ऊंचाई में इमेज रिसाइज करें',
    widthLabel: 'चौड़ाई / Width (px)',
    heightLabel: 'ऊंचाई / Height (px)',
    lockRatio: 'अनुपात लॉक',
    unlockRatio: 'फ्री px साइज़',
    fitModeLabel: 'फिट मोड',
    fitCover: 'क्रॉप करके फिट करें',
    fitStretch: 'सटीक स्ट्रेच',
    fitContain: 'सफेद बॉर्डर के साथ फिट',
    presetsLabel: 'त्वरित साइज़ प्रीसेट्स',
    halfSizePreset: '50% साइज़',
    resetOriginal: 'मूल साइज़',
    alsoCompressLabel: 'लक्ष्य KB के अंदर कम्प्रेस भी करें',
    resizeActiveBadge: 'रिसाइज सक्रिय',
    clearResize: 'हटाएँ',
    resizeActionBtn: 'इमेज रिसाइज करें',
    resizeCompressActionBtn: 'रिसाइज और कम्प्रेस करें',
    dimensionError: 'कृपया 1 px या उससे अधिक सही चौड़ाई और ऊंचाई दर्ज करें।',
  },
};

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.readAsDataURL(blob);
  });
}

async function loadImageFromFile(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load error'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

const MAX_DIMENSION = 1600;
const MAX_CUSTOM_DIMENSION = 16000;

function createBoundedCanvas(
  img: HTMLImageElement,
  maxDimLimit = MAX_DIMENSION
): {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
} {
  // मोठ्या इमेजसाठी (3MB+) कॉम्प्रेशन फेल होऊ नये म्हणून आधी रिझोल्यूशन मर्यादित करा
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;
  if (width > maxDimLimit || height > maxDimLimit) {
    const ratio = Math.min(maxDimLimit / width, maxDimLimit / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, width: canvas.width, height: canvas.height };
}

function createResizedCanvas(
  source: HTMLCanvasElement,
  targetW: number,
  targetH: number,
  fitMode: ResizeFitMode,
  fillWhite: boolean
): HTMLCanvasElement {
  const outW = Math.min(MAX_CUSTOM_DIMENSION, Math.max(1, Math.round(targetW)));
  const outH = Math.min(MAX_CUSTOM_DIMENSION, Math.max(1, Math.round(targetH)));
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  if (fillWhite || fitMode === 'contain') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const srcW = source.width;
  const srcH = source.height;

  if (fitMode === 'stretch' || srcW <= 0 || srcH <= 0) {
    ctx.drawImage(source, 0, 0, outW, outH);
  } else if (fitMode === 'cover') {
    const srcRatio = srcW / srcH;
    const dstRatio = outW / outH;
    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;
    if (srcRatio > dstRatio) {
      sw = srcH * dstRatio;
      sx = (srcW - sw) / 2;
    } else if (srcRatio < dstRatio) {
      sh = srcW / dstRatio;
      sy = (srcH - sh) / 2;
    }
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);
  } else {
    // contain
    const scale = Math.min(outW / srcW, outH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (outW - drawW) / 2;
    const dy = (outH - drawH) / 2;
    ctx.drawImage(source, dx, dy, drawW, drawH);
  }

  return canvas;
}

async function encodeCanvas(
  source: CanvasImageSource,
  width: number,
  height: number,
  mimeType: OutputMimeType,
  quality: number,
  maxDimLimit = MAX_DIMENSION
): Promise<Blob> {
  let outW = Math.max(1, Math.round(width));
  let outH = Math.max(1, Math.round(height));
  if (outW > maxDimLimit || outH > maxDimLimit) {
    const ratio = Math.min(maxDimLimit / outW, maxDimLimit / outH);
    outW = Math.max(1, Math.round(outW * ratio));
    outH = Math.max(1, Math.round(outH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  try {
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Compression failed'));
        },
        mimeType,
        quality
      );
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function compressToTargetBytes(
  file: File,
  targetKB: number,
  mimeType: OutputMimeType,
  pngNoteText: string,
  resizeOpts?: ResizeOptions
): Promise<{ blob: Blob; effectiveMime: OutputMimeType; note: string }> {
  const targetBytes = Math.max(5, targetKB) * 1024;
  const maxMB = Math.max(0.005, targetBytes / (1024 * 1024));
  const useCustomResize = Boolean(
    resizeOpts && resizeOpts.enabled && resizeOpts.width >= 1 && resizeOpts.height >= 1
  );

  let seedBlob: Blob = file;
  let effectiveMime: OutputMimeType = mimeType;
  let note = '';

  // For smaller files (< 3MB) without custom resize, try fast browser-image-compression first
  if (!useCustomResize && file.size < 3 * 1024 * 1024) {
    try {
      seedBlob = await imageCompression(file, {
        maxSizeMB: maxMB,
        maxWidthOrHeight: targetKB <= 30 ? 800 : targetKB <= 80 ? 1200 : MAX_DIMENSION,
        useWebWorker: true,
        fileType: effectiveMime,
        initialQuality: 0.85,
      });
    } catch {
      seedBlob = file;
    }

    if (seedBlob.size <= targetBytes && seedBlob.type === effectiveMime) {
      return { blob: seedBlob, effectiveMime, note };
    }
  }

  const img = await loadImageFromFile(file);
  const boundLimit = useCustomResize
    ? Math.min(
        MAX_CUSTOM_DIMENSION,
        Math.max(MAX_DIMENSION, resizeOpts!.width, resizeOpts!.height)
      )
    : MAX_DIMENSION;
  const { canvas: boundedCanvas, width: boundedW, height: boundedH } = createBoundedCanvas(
    img,
    boundLimit
  );

  let workCanvas: HTMLCanvasElement = boundedCanvas;
  let workW = boundedW;
  let workH = boundedH;

  try {
    if (useCustomResize && resizeOpts) {
      workCanvas = createResizedCanvas(
        boundedCanvas,
        resizeOpts.width,
        resizeOpts.height,
        resizeOpts.fitMode,
        effectiveMime === 'image/jpeg'
      );
      workW = workCanvas.width;
      workH = workCanvas.height;

      // Pure resize mode (user disabled Target KB limit)
      if (!resizeOpts.applyKbLimit) {
        const quality = effectiveMime === 'image/png' ? 1 : 0.92;
        const resizedBlob = await encodeCanvas(
          workCanvas,
          workW,
          workH,
          effectiveMime,
          quality,
          MAX_CUSTOM_DIMENSION
        );
        return { blob: resizedBlob, effectiveMime, note };
      }

      // Custom px size + KB compression: ALWAYS preserve the exact user-requested workW × workH px!
      if (effectiveMime === 'image/png') {
        const exactPng = await encodeCanvas(
          workCanvas,
          workW,
          workH,
          'image/png',
          1,
          MAX_CUSTOM_DIMENSION
        );
        if (exactPng.size <= targetBytes) {
          return { blob: exactPng, effectiveMime, note };
        }
        effectiveMime = 'image/jpeg';
        note = pngNoteText;
      }

      let low = 0.01;
      let high = 0.95;
      let exactBest: Blob | null = null;

      for (let i = 0; i < 10; i++) {
        const mid = (low + high) / 2;
        const candidate = await encodeCanvas(
          workCanvas,
          workW,
          workH,
          effectiveMime,
          mid,
          MAX_CUSTOM_DIMENSION
        );
        if (candidate.size <= targetBytes) {
          exactBest = candidate;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (exactBest) {
        return { blob: exactBest, effectiveMime, note };
      }

      const minQualityExact = await encodeCanvas(
        workCanvas,
        workW,
        workH,
        effectiveMime,
        0.01,
        MAX_CUSTOM_DIMENSION
      );
      return { blob: minQualityExact, effectiveMime, note };
    }

    if (effectiveMime === 'image/png') {
      const testPng = await encodeCanvas(
        workCanvas,
        Math.min(workW, 600),
        Math.min(workH, 600),
        'image/png',
        1,
        MAX_DIMENSION
      );
      if (testPng.size > targetBytes) {
        effectiveMime = 'image/jpeg';
        note = pngNoteText;
      }
    }

    let scale = 1;
    let bestBlob: Blob = seedBlob;

    for (let pass = 0; pass < 7; pass++) {
      const w = Math.max(64, Math.round(workW * scale));
      const h = Math.max(64, Math.round(workH * scale));

      if (effectiveMime === 'image/png') {
        const candidate = await encodeCanvas(workCanvas, w, h, 'image/png', 1, MAX_DIMENSION);
        bestBlob = candidate;
        if (candidate.size <= targetBytes) {
          return { blob: candidate, effectiveMime, note };
        }
        scale *= 0.72;
        continue;
      }

      let low = 0.12;
      let high = 0.94;
      let passBest: Blob | null = null;

      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const candidate = await encodeCanvas(workCanvas, w, h, effectiveMime, mid, MAX_DIMENSION);
        if (candidate.size <= targetBytes) {
          passBest = candidate;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (passBest) {
        return { blob: passBest, effectiveMime, note };
      }

      bestBlob = await encodeCanvas(workCanvas, w, h, effectiveMime, 0.12, MAX_DIMENSION);
      scale *= 0.72;
    }

    return { blob: bestBlob, effectiveMime, note };
  } finally {
    if (workCanvas !== boundedCanvas) {
      workCanvas.width = 0;
      workCanvas.height = 0;
    }
    boundedCanvas.width = 0;
    boundedCanvas.height = 0;
  }
}

export const ImageCompressorTool: React.FC<ImageCompressorToolProps> = ({
  uiLang,
  onBackHome,
  onOpenProModal,
  onToolDownload,
  onUsePhotoInMaker,
}) => {
  const { isPro } = useProStatus();
  const s = getSiteStrings(uiLang);
  const rc = RESIZE_COPY[uiLang] || RESIZE_COPY.en;
  const toolMeta = TOOL_CATALOG.find((t) => t.route === '/image-compressor')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveToolTab>('compress');
  const [items, setItems] = useState<CompItem[]>([]);
  const [targetKB, setTargetKB] = useState<number>(50);
  const [customInput, setCustomInput] = useState<string>('50');
  const [outputMime, setOutputMime] = useState<OutputMimeType>('image/jpeg');
  const [isCompressing, setIsCompressing] = useState(false);
  const [infoNote, setInfoNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadedBytes, setDownloadedBytes] = useState<number | null>(null);

  // Image Width & Height Resize state (works seamlessly with KB compression)
  const [resizeEnabled, setResizeEnabled] = useState<boolean>(false);
  const [resizeWidthInput, setResizeWidthInput] = useState<string>('800');
  const [resizeHeightInput, setResizeHeightInput] = useState<string>('600');
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(false);
  const [resizeFitMode, setResizeFitMode] = useState<ResizeFitMode>('cover');
  const [applyKbWithResize, setApplyKbWithResize] = useState<boolean>(true);

  const itemsRef = useRef<CompItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      for (const it of itemsRef.current) {
        URL.revokeObjectURL(it.sourceUrl);
        if (it.resultUrl) URL.revokeObjectURL(it.resultUrl);
      }
    };
  }, []);

  const handleSelectFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const valid = Array.from(fileList).filter(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(f.name)
    );
    if (valid.length === 0) {
      setErrorMsg(s.compFileTypeError);
      return;
    }

    setErrorMsg('');
    setInfoNote('');

    const chosen = isPro ? valid : [valid[0]];
    for (const old of items) {
      URL.revokeObjectURL(old.sourceUrl);
      if (old.resultUrl) URL.revokeObjectURL(old.resultUrl);
    }

    const newItems: CompItem[] = chosen.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      sourceUrl: URL.createObjectURL(file),
      originalDimensions: null,
      resultBlob: null,
      resultUrl: '',
      resultMime: outputMime,
      dimensions: null,
    }));

    setItems(newItems);

    // Load natural dimensions of uploaded files and seed resize inputs from primary image
    void Promise.all(
      newItems.map(async (entry) => {
        try {
          const img = await loadImageFromFile(entry.file);
          return {
            id: entry.id,
            w: img.naturalWidth || img.width,
            h: img.naturalHeight || img.height,
          };
        } catch {
          return null;
        }
      })
    ).then((dimsList) => {
      const dimMap = new Map<string, { w: number; h: number }>();
      dimsList.forEach((d) => {
        if (d) dimMap.set(d.id, { w: d.w, h: d.h });
      });

      setItems((prev) =>
        prev.map((it) => {
          const d = dimMap.get(it.id);
          return d ? { ...it, originalDimensions: d } : it;
        })
      );

      const firstDim = dimsList[0];
      if (firstDim && !resizeEnabled) {
        const cappedW = Math.min(MAX_CUSTOM_DIMENSION, firstDim.w);
        const cappedH = Math.min(MAX_CUSTOM_DIMENSION, firstDim.h);
        setResizeWidthInput(String(cappedW));
        setResizeHeightInput(String(cappedH));
      }
    });
  };

  useToolSampleLoader('/image-compressor', async () => {
    const file = await createSamplePhotoFile('sample-photo.jpg');
    handleSelectFiles(toFileList([file]));
  });

  const handlePresetClick = (kb: number) => {
    setTargetKB(kb);
    setCustomInput(String(kb));
    setErrorMsg('');
  };

  const handleCustomKbChange = (val: string) => {
    setCustomInput(val);
    const parsed = Number(val);
    if (Number.isFinite(parsed) && parsed >= 5 && parsed <= 10240) {
      setTargetKB(Math.round(parsed));
    }
  };

  const primaryOrigDims = items[0]?.originalDimensions || null;

  const handleResizeWidthChange = (val: string) => {
    setResizeWidthInput(val);
    setResizeEnabled(true);
    setErrorMsg('');
    const numW = Number(val);
    if (lockAspectRatio && primaryOrigDims && primaryOrigDims.w > 0 && Number.isFinite(numW) && numW > 0) {
      const nextH = Math.max(1, Math.round((numW * primaryOrigDims.h) / primaryOrigDims.w));
      setResizeHeightInput(String(Math.min(MAX_CUSTOM_DIMENSION, nextH)));
    }
  };

  const handleResizeHeightChange = (val: string) => {
    setResizeHeightInput(val);
    setResizeEnabled(true);
    setErrorMsg('');
    const numH = Number(val);
    if (lockAspectRatio && primaryOrigDims && primaryOrigDims.h > 0 && Number.isFinite(numH) && numH > 0) {
      const nextW = Math.max(1, Math.round((numH * primaryOrigDims.w) / primaryOrigDims.h));
      setResizeWidthInput(String(Math.min(MAX_CUSTOM_DIMENSION, nextW)));
    }
  };

  const handleApplyResizePreset = (w: number, h: number) => {
    setResizeEnabled(true);
    setLockAspectRatio(false);
    setResizeWidthInput(String(w));
    setResizeHeightInput(String(h));
    setErrorMsg('');
  };

  const handleHalfSizePreset = () => {
    if (!primaryOrigDims) return;
    setResizeEnabled(true);
    setLockAspectRatio(true);
    setResizeWidthInput(String(Math.max(1, Math.round(primaryOrigDims.w / 2))));
    setResizeHeightInput(String(Math.max(1, Math.round(primaryOrigDims.h / 2))));
    setErrorMsg('');
  };

  const handleResetResizeToOriginal = () => {
    setResizeEnabled(false);
    if (primaryOrigDims) {
      setResizeWidthInput(String(primaryOrigDims.w));
      setResizeHeightInput(String(primaryOrigDims.h));
    }
    setErrorMsg('');
  };

  const handleCompress = async (forceResize = false) => {
    if (items.length === 0 || isCompressing) return;

    const effectiveResizeEnabled = forceResize || resizeEnabled;
    const shouldApplyKb = !effectiveResizeEnabled || applyKbWithResize;
    const parsedKb = Number(customInput);
    if (shouldApplyKb && (!Number.isFinite(parsedKb) || parsedKb < 5 || parsedKb > 10240)) {
      setErrorMsg(s.compRangeError);
      return;
    }

    const parsedW = Math.round(Number(resizeWidthInput));
    const parsedH = Math.round(Number(resizeHeightInput));
    if (
      effectiveResizeEnabled &&
      (!Number.isFinite(parsedW) ||
        !Number.isFinite(parsedH) ||
        parsedW < 1 ||
        parsedW > MAX_CUSTOM_DIMENSION ||
        parsedH < 1 ||
        parsedH > MAX_CUSTOM_DIMENSION)
    ) {
      setErrorMsg(rc.dimensionError);
      return;
    }

    setErrorMsg('');
    setInfoNote('');
    setIsCompressing(true);

    try {
      const updated = [...items];
      let latestNote = '';
      const resizeOpts: ResizeOptions | undefined = effectiveResizeEnabled
        ? {
            enabled: true,
            width: parsedW,
            height: parsedH,
            fitMode: resizeFitMode,
            applyKbLimit: applyKbWithResize,
          }
        : undefined;

      for (let i = 0; i < updated.length; i++) {
        const entry = updated[i];
        const { blob, effectiveMime, note } = await compressToTargetBytes(
          entry.file,
          Math.round(parsedKb || targetKB),
          outputMime,
          s.compPngNote,
          resizeOpts
        );
        if (note) latestNote = note;
        const img = await loadImageFromFile(blob);
        if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
        updated[i] = {
          ...entry,
          resultBlob: blob,
          resultUrl: URL.createObjectURL(blob),
          resultMime: effectiveMime,
          dimensions: { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height },
        };
      }
      setItems(updated);
      setInfoNote(latestNote);
    } catch {
      setErrorMsg(s.compErrorGeneric);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownloadItem = (item: CompItem) => {
    if (!item.resultBlob) return;
    const ext =
      item.resultMime === 'image/webp'
        ? 'webp'
        : item.resultMime === 'image/png'
          ? 'png'
          : 'jpg';
    const base = item.file.name.replace(/\.[^.]+$/, '') || 'sadhanbox-image';
    const dimSuffix =
      resizeEnabled && item.dimensions ? `-${item.dimensions.w}x${item.dimensions.h}` : '';
    const kbSuffix = !resizeEnabled || applyKbWithResize ? `-${targetKB}kb` : '';
    const filename = `${base}${dimSuffix}${kbSuffix}.${ext}`;
    triggerBlobDownload(item.resultBlob, filename);
    setDownloadedBytes(item.resultBlob.size);

    pushDataLayerEvent('file_download', {
      document_type: 'compressed_image',
      target_kb: targetKB,
      output_bytes: item.resultBlob.size,
      file_extension: ext,
    });
    trackToolDownload('image_compressor', ext, isPro);
    onToolDownload();
  };

  const handleUseInBiodataOrResume = async (
    item: CompItem,
    target: 'biodata' | 'resume'
  ) => {
    if (!item.resultBlob) return;
    const dataUrl = await blobToDataUrl(item.resultBlob);
    onUsePhotoInMaker(dataUrl, target);
  };

  const primaryItem = items[0] || null;
  const hasAnyResult = items.some((it) => Boolean(it.resultBlob));
  const reductionPct =
    primaryItem && primaryItem.resultBlob
      ? Math.max(
          0,
          Math.round(
            ((primaryItem.file.size - primaryItem.resultBlob.size) / primaryItem.file.size) * 100
          )
        )
      : 0;

  const actionLabel =
    items.length > 1
      ? `${s.compBatchCompressAll} (${items.length})`
      : resizeEnabled
        ? applyKbWithResize
          ? rc.resizeCompressActionBtn
          : rc.resizeActionBtn
        : s.compActionBtn;

  return (
    <ToolShell
      route="/image-compressor"
      title={toolMeta.title[uiLang]}
      subtitle={toolMeta.shortDesc[uiLang]}
      uiLang={uiLang}
      isPro={isPro}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={isPro}
        onChange={(e) => {
          handleSelectFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />

      {items.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleSelectFiles(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-8 sm:p-12 text-center bg-slate-50/70 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
            <ImagePlus className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">{s.compUploadTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{s.compUploadHint}</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            <span>{s.compUploadBtn}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Controls Card with Compress (KB) & Resize (Width × Height) Tabs */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            {/* Mode Tabs: Compress (KB) | Resize (Width × Height) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div
                role="tablist"
                aria-label="Image compressor and resize tabs"
                className="inline-flex p-1 bg-slate-200/80 rounded-xl gap-1 w-full sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'compress'}
                  onClick={() => setActiveTab('compress')}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'compress'
                      ? 'bg-[#1E40AF] text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{rc.compressTab}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'resize'}
                  onClick={() => setActiveTab('resize')}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'resize'
                      ? 'bg-[#1E40AF] text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{rc.resizeTab}</span>
                  {resizeEnabled && (
                    <span
                      className={`ml-1 px-1.5 py-0.5 text-[10px] font-extrabold rounded-md tabular-nums ${
                        activeTab === 'resize'
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {resizeWidthInput}×{resizeHeightInput}
                    </span>
                  )}
                </button>
              </div>

              {resizeEnabled && activeTab === 'compress' && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800 tabular-nums">
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>
                    {rc.resizeActiveBadge}: {resizeWidthInput}×{resizeHeightInput}px
                  </span>
                  <button
                    type="button"
                    onClick={handleResetResizeToOriginal}
                    title={rc.clearResize}
                    aria-label={rc.clearResize}
                    className="ml-1 p-0.5 rounded hover:bg-indigo-200/70 text-indigo-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'compress' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end w-full max-w-full">
                {/* Target KB Presets + Custom KB */}
                <div className="md:col-span-6 min-w-0 space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {s.compTargetLabel}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {KB_PRESETS.map((kb) => (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => handlePresetClick(kb)}
                        className={`px-3 py-2 text-xs font-bold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                          targetKB === kb
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {kb} KB
                      </button>
                    ))}
                    <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600/20">
                      <input
                        type="number"
                        min={5}
                        max={10240}
                        value={customInput}
                        onChange={(e) => handleCustomKbChange(e.target.value)}
                        aria-label="Custom KB"
                        className="w-20 px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none tabular-nums"
                      />
                      <span className="px-2 text-xs font-semibold text-slate-500 bg-slate-50 border-l border-slate-200 py-2">
                        KB
                      </span>
                    </div>
                  </div>
                </div>

                {/* Output Format */}
                <div className="md:col-span-3 min-w-0 space-y-2">
                  <label htmlFor="compressor-format" className="block text-xs font-bold text-slate-700">
                    {s.compFormatLabel}
                  </label>
                  <select
                    id="compressor-format"
                    value={outputMime}
                    onChange={(e) => setOutputMime(e.target.value as OutputMimeType)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  >
                    <option value="image/jpeg">{s.compFormatJpg}</option>
                    <option value="image/webp">{s.compFormatWebp}</option>
                    <option value="image/png">{s.compFormatPng}</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="md:col-span-3 min-w-0 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCompress(false)}
                    disabled={isCompressing}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isCompressing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>{s.compWorkingBtn}</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-4 h-4 shrink-0" />
                        <span className="break-words">{actionLabel}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title={s.bgChooseAnotherBtn}
                    aria-label={s.bgChooseAnotherBtn}
                    className="px-3 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Quick Custom Width × Height (px) bar right inside Compress tab */}
                <div className="md:col-span-12 pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={resizeEnabled}
                      onChange={(e) => setResizeEnabled(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-[#1E40AF] cursor-pointer"
                    />
                    <span>{rc.resizeTab}:</span>
                  </label>

                  <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-600/20">
                    <span className="px-2 py-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 border-r border-slate-200">
                      W
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={resizeWidthInput}
                      onChange={(e) => handleResizeWidthChange(e.target.value)}
                      aria-label={rc.widthLabel}
                      className="w-20 px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none tabular-nums"
                    />
                    <span className="px-1.5 py-1.5 text-[11px] font-semibold text-slate-400">px</span>
                  </div>

                  <span className="text-xs font-bold text-slate-400">×</span>

                  <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-600/20">
                    <span className="px-2 py-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 border-r border-slate-200">
                      H
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={resizeHeightInput}
                      onChange={(e) => handleResizeHeightChange(e.target.value)}
                      aria-label={rc.heightLabel}
                      className="w-20 px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none tabular-nums"
                    />
                    <span className="px-1.5 py-1.5 text-[11px] font-semibold text-slate-400">px</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLockAspectRatio((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition-colors cursor-pointer ${
                      lockAspectRatio
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {lockAspectRatio ? (
                      <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Unlink2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{lockAspectRatio ? rc.lockRatio : rc.unlockRatio}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Resize (Width × Height) Tab Panel */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resizeEnabled}
                      onChange={(e) => setResizeEnabled(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#1E40AF] cursor-pointer"
                    />
                    <span>{rc.enableResize}</span>
                  </label>

                  {primaryOrigDims && (
                    <button
                      type="button"
                      onClick={handleResetResizeToOriginal}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer tabular-nums"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {rc.resetOriginal} ({primaryOrigDims.w}×{primaryOrigDims.h})
                      </span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  {/* Width Input */}
                  <div className="sm:col-span-3 space-y-1.5">
                    <label htmlFor="resize-width-input" className="block text-xs font-bold text-slate-700">
                      {rc.widthLabel}
                    </label>
                    <input
                      id="resize-width-input"
                      type="number"
                      min={1}
                      value={resizeWidthInput}
                      onChange={(e) => handleResizeWidthChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 tabular-nums"
                    />
                  </div>

                  {/* Aspect Ratio Lock Toggle */}
                  <div className="sm:col-span-2 flex justify-start sm:justify-center">
                    <button
                      type="button"
                      onClick={() => setLockAspectRatio((prev) => !prev)}
                      title={lockAspectRatio ? rc.lockRatio : rc.unlockRatio}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        lockAspectRatio
                          ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {lockAspectRatio ? (
                        <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Unlink2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">
                        {lockAspectRatio ? rc.lockRatio : rc.unlockRatio}
                      </span>
                    </button>
                  </div>

                  {/* Height Input */}
                  <div className="sm:col-span-3 space-y-1.5">
                    <label htmlFor="resize-height-input" className="block text-xs font-bold text-slate-700">
                      {rc.heightLabel}
                    </label>
                    <input
                      id="resize-height-input"
                      type="number"
                      min={1}
                      value={resizeHeightInput}
                      onChange={(e) => handleResizeHeightChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 tabular-nums"
                    />
                  </div>

                  {/* Fit Mode */}
                  <div className="sm:col-span-4 space-y-1.5">
                    <label htmlFor="resize-fit-mode" className="block text-xs font-bold text-slate-700">
                      {rc.fitModeLabel}
                    </label>
                    <select
                      id="resize-fit-mode"
                      value={resizeFitMode}
                      onChange={(e) => {
                        setResizeFitMode(e.target.value as ResizeFitMode);
                        setResizeEnabled(true);
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      <option value="cover">{rc.fitCover}</option>
                      <option value="stretch">{rc.fitStretch}</option>
                      <option value="contain">{rc.fitContain}</option>
                    </select>
                  </div>
                </div>

                {/* Quick Dimension Presets */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-600">{rc.presetsLabel}</div>
                  <div className="flex flex-wrap gap-2">
                    {RESIZE_PRESETS.map((preset) => {
                      const selected =
                        resizeEnabled &&
                        Number(resizeWidthInput) === preset.w &&
                        Number(resizeHeightInput) === preset.h;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleApplyResizePreset(preset.w, preset.h)}
                          className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                            selected
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                    {primaryOrigDims && (
                      <button
                        type="button"
                        onClick={handleHalfSizePreset}
                        className="px-2.5 py-1.5 text-xs font-bold rounded-lg border bg-white text-slate-700 border-slate-300 hover:border-slate-400 transition-colors cursor-pointer"
                      >
                        {rc.halfSizePreset}
                      </button>
                    )}
                  </div>
                </div>

                {/* Combine with KB Compression + Action Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyKbWithResize}
                        onChange={(e) => setApplyKbWithResize(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#1E40AF] cursor-pointer"
                      />
                      <span>{rc.alsoCompressLabel}</span>
                    </label>
                    {applyKbWithResize && (
                      <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg overflow-hidden">
                        <input
                          type="number"
                          min={5}
                          max={10240}
                          value={customInput}
                          onChange={(e) => handleCustomKbChange(e.target.value)}
                          aria-label="Target KB with resize"
                          className="w-16 px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none tabular-nums"
                        />
                        <span className="px-2 py-1 text-[11px] font-semibold text-slate-500 bg-slate-50 border-l border-slate-200">
                          KB
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!resizeEnabled) setResizeEnabled(true);
                        void handleCompress(true);
                      }}
                      disabled={isCompressing}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isCompressing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>{s.compWorkingBtn}</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-4 h-4 shrink-0" />
                          <span>{applyKbWithResize ? rc.resizeCompressActionBtn : rc.resizeActionBtn}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title={s.bgChooseAnotherBtn}
                      aria-label={s.bgChooseAnotherBtn}
                      className="px-3 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!IS_FREE_PROMO_ACTIVE && !isPro && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
                <span className="break-words min-w-0 flex-1">{s.compBatchProHint}</span>
                <button
                  type="button"
                  onClick={onOpenProModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg cursor-pointer shrink-0"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-700" />
                  <span>{s.goProHeaderBtn}</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoNote && (
              <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
                {infoNote}
              </p>
            )}
          </div>

          {/* Single vs Batch Display */}
          {items.length === 1 && primaryItem ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Original Card */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{s.compOriginalLabel}</span>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatKb(primaryItem.file.size)}
                    {primaryItem.originalDimensions
                      ? ` · ${primaryItem.originalDimensions.w}×${primaryItem.originalDimensions.h}px`
                      : ''}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-center min-h-[260px]">
                  <img
                    src={primaryItem.sourceUrl}
                    alt={s.compOriginalLabel}
                    width={primaryItem.originalDimensions?.w || 400}
                    height={primaryItem.originalDimensions?.h || 300}
                    className="max-h-[300px] w-auto object-contain rounded-lg"
                  />
                </div>
              </div>

              {/* Compressed / Resized Result Card */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{s.compResultLabel}</span>
                  {primaryItem.resultBlob ? (
                    <div className="flex items-center gap-2 text-xs tabular-nums">
                      <span className="font-bold text-emerald-700">
                        {formatKb(primaryItem.resultBlob.size)}
                      </span>
                      {reductionPct > 0 && (
                        <span className="text-slate-600 font-semibold">(-{reductionPct}%)</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-600">{s.compWaitingLabel}</span>
                  )}
                </div>

                <div className="p-4 flex flex-col items-center justify-center min-h-[260px] gap-3">
                  {primaryItem.resultUrl && primaryItem.resultBlob ? (
                    <>
                      <img
                        src={primaryItem.resultUrl}
                        alt={s.compResultLabel}
                        width={primaryItem.dimensions?.w || 400}
                        height={primaryItem.dimensions?.h || 260}
                        className="max-h-[260px] w-auto object-contain rounded-lg"
                      />
                      <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="tabular-nums">
                            {formatKb(primaryItem.resultBlob.size)}
                            {primaryItem.dimensions
                              ? ` · ${primaryItem.dimensions.w}×${primaryItem.dimensions.h}px`
                              : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-tool-download="true"
                          onClick={() => handleDownloadItem(primaryItem)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-sm transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>{s.compDownloadBtn}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 text-center max-w-xs">
                      {s.compEmptyHint}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col"
                >
                  <div className="px-3.5 py-2 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {item.file.name}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600 tabular-nums shrink-0">
                      {item.resultBlob ? formatKb(item.resultBlob.size) : formatKb(item.file.size)}
                      {item.dimensions ? ` · ${item.dimensions.w}×${item.dimensions.h}` : ''}
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-center h-44">
                    <img
                      src={item.resultUrl || item.sourceUrl}
                      alt={item.file.name}
                      width={item.dimensions?.w || 220}
                      height={item.dimensions?.h || 144}
                      className="max-h-36 w-auto object-contain rounded"
                    />
                  </div>
                  {item.resultBlob && (
                    <div className="p-3 bg-white border-t border-slate-200">
                      <button
                        type="button"
                        data-tool-download="true"
                        onClick={() => handleDownloadItem(item)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{s.compDownloadBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Post-Download Success Strip & Cross-Promotion below Download */}
          {hasAnyResult && primaryItem?.resultBlob && (
            <div className="space-y-3">
              {downloadedBytes !== null && (
                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/image-compressor"
                  toolTitle={toolMeta.title[uiLang]}
                  fileSizeBytes={downloadedBytes}
                />
              )}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-slate-800">{s.crossPromoTitle}</p>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleUseInBiodataOrResume(primaryItem, 'biodata')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-rose-600" />
                    <span>{s.crossPromoUseBiodata}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleUseInBiodataOrResume(primaryItem, 'resume')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors cursor-pointer"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                    <span>{s.crossPromoUseResume}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </ToolShell>
  );
};
