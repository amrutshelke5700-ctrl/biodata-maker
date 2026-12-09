import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import {
  CAPTION_STYLE_PRESETS,
  CaptionStylePresetId,
  SubtitleAspectRatio,
  SubtitleCue,
  SubtitlePosition,
} from '../services/subtitleService';

function formatSrtTimestamp(sec: number): string {
  const safe = Math.max(0, sec);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(
    2,
    '0'
  )},${String(Math.min(999, ms)).padStart(3, '0')}`;
}

function formatVttTimestamp(sec: number): string {
  return formatSrtTimestamp(sec).replace(',', '.');
}

export function cuesToSrt(cues: SubtitleCue[]): string {
  return cues
    .map((cue, index) => {
      const lines = [cue.text.trim()];
      if (cue.secondaryText?.trim()) lines.push(cue.secondaryText.trim());
      return `${index + 1}\n${formatSrtTimestamp(cue.startSec)} --> ${formatSrtTimestamp(
        cue.endSec
      )}\n${lines.join('\n')}`;
    })
    .join('\n\n');
}

export function cuesToVtt(cues: SubtitleCue[]): string {
  const body = cues
    .map((cue) => {
      const lines = [cue.text.trim()];
      if (cue.secondaryText?.trim()) lines.push(cue.secondaryText.trim());
      return `${formatVttTimestamp(cue.startSec)} --> ${formatVttTimestamp(
        cue.endSec
      )}\n${lines.join('\n')}`;
    })
    .join('\n\n');
  return `WEBVTT\n\n${body}`;
}

function parseTimestampToken(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  const parts = normalized.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export function parseSrtOrVtt(rawText: string): SubtitleCue[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').replace(/^WEBVTT[^\n]*\n+/i, '').trim();
  if (!cleaned) return [];
  const blocks = cleaned.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    const timingIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingIdx === -1) continue;

    const [startRaw, endRaw] = lines[timingIdx].split('-->');
    const startSec = parseTimestampToken(startRaw || '0');
    const endSec = Math.max(startSec + 0.4, parseTimestampToken((endRaw || '0').split(/\s+/)[0]));
    const textLines = lines.slice(timingIdx + 1);
    if (textLines.length === 0) continue;

    cues.push({
      id: `cue-${cues.length + 1}`,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      text: textLines[0],
      ...(textLines[1] ? { secondaryText: textLines.slice(1).join(' ') } : {}),
    });
  }

  return cues;
}

function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function extractCompactMonoWavBase64(file: File): Promise<{
  audioBase64: string | null;
  mimeType: string;
  durationSec: number;
}> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return { audioBase64: null, mimeType: 'audio/wav', durationSec: 0 };
  }

  const ctx = new AudioCtx();
  try {
    const rawBuffer = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    const maxTranscribeSec = Math.min(decoded.duration, 180);
    const targetRate = 16000;
    const totalSamples = Math.max(1, Math.floor(maxTranscribeSec * targetRate));
    const offline = new OfflineAudioContext(1, totalSamples, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const monoBuffer = await offline.startRendering();
    const wavBlob = encodeAudioBufferToWavBlob(monoBuffer);
    const wavArrayBuf = await wavBlob.arrayBuffer();
    return {
      audioBase64: arrayBufferToBase64(wavArrayBuf),
      mimeType: 'audio/wav',
      durationSec: decoded.duration,
    };
  } catch {
    return { audioBase64: null, mimeType: 'audio/wav', durationSec: 0 };
  } finally {
    ctx.close().catch(() => undefined);
  }
}

export function getSubtitleCanvasSize(
  aspectRatio: SubtitleAspectRatio,
  sourceWidth: number,
  sourceHeight: number,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const isHd = quality === '1080p';
  if (aspectRatio === '9:16') {
    return isHd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  if (aspectRatio === '16:9') {
    return isHd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  if (aspectRatio === '1:1') {
    return isHd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
  }

  // 'original'
  const sw = Math.max(320, sourceWidth || 720);
  const sh = Math.max(320, sourceHeight || 1280);
  const targetShort = isHd ? 1080 : 720;
  const scale = targetShort / Math.min(sw, sh);
  const w = Math.max(360, Math.round((sw * scale) / 2) * 2);
  const h = Math.max(360, Math.round((sh * scale) / 2) * 2);
  return { width: w, height: h };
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

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(15, 23, 42, ${alpha})`;
}

interface WordLine {
  words: Array<{ text: string; globalIdx: number; width: number }>;
  totalWidth: number;
}

function layoutWordLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): { lines: WordLine[]; totalWords: number } {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const spaceW = ctx.measureText(' ').width;
  const lines: WordLine[] = [];
  let current: Array<{ text: string; globalIdx: number; width: number }> = [];
  let currentWidth = 0;

  tokens.forEach((word, globalIdx) => {
    const w = ctx.measureText(word).width;
    const nextWidth = current.length === 0 ? w : currentWidth + spaceW + w;
    if (nextWidth <= maxWidth || current.length === 0) {
      current.push({ text: word, globalIdx, width: w });
      currentWidth = nextWidth;
    } else {
      lines.push({ words: current, totalWidth: currentWidth });
      current = [{ text: word, globalIdx, width: w }];
      currentWidth = w;
    }
  });

  if (current.length > 0) {
    lines.push({ words: current, totalWidth: currentWidth });
  }

  return { lines, totalWords: tokens.length };
}

export function renderSubtitledVideoFrame(params: {
  ctx: CanvasRenderingContext2D;
  videoEl: HTMLVideoElement | null;
  width: number;
  height: number;
  timeSec: number;
  cues: SubtitleCue[];
  presetId: CaptionStylePresetId;
  position: SubtitlePosition;
  fontSizeScale: number;
  karaokeHighlight: boolean;
  backdropTitle?: string;
}): void {
  const {
    ctx,
    videoEl,
    width,
    height,
    timeSec,
    cues,
    presetId,
    position,
    fontSizeScale,
    karaokeHighlight,
    backdropTitle,
  } = params;

  ctx.save();
  ctx.fillStyle = '#070B16';
  ctx.fillRect(0, 0, width, height);

  const vw = videoEl?.videoWidth || 0;
  const vh = videoEl?.videoHeight || 0;

  if (videoEl && vw > 0 && vh > 0 && videoEl.readyState >= 2) {
    // Blurred backdrop if aspect ratio doesn't match
    const srcRatio = vw / vh;
    const dstRatio = width / height;
    if (Math.abs(srcRatio - dstRatio) > 0.06) {
      ctx.save();
      try {
        ctx.filter = 'blur(26px) brightness(0.5)';
      } catch {
        // ignore unsupported filter
      }
      const coverScale = Math.max(width / vw, height / vh) * 1.1;
      const bw = vw * coverScale;
      const bh = vh * coverScale;
      ctx.drawImage(videoEl, (width - bw) / 2, (height - bh) / 2, bw, bh);
      ctx.restore();
    }

    const fitScale = Math.min(width / vw, height / vh);
    const dw = vw * fitScale;
    const dh = vh * fitScale;
    ctx.drawImage(videoEl, (width - dw) / 2, (height - dh) / 2, dw, dh);
  } else {
    // Stylized audio waveform studio backdrop when no video frames exist
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#09123B');
    bgGrad.addColorStop(0.55, '#1E1B4B');
    bgGrad.addColorStop(1, '#312E81');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const pulse = Math.sin(timeSec * 3.1) * 0.5 + 0.5;
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      20,
      width * 0.5,
      height * 0.42,
      width * 0.55
    );
    glow.addColorStop(0, `rgba(250, 204, 21, ${0.14 + pulse * 0.08})`);
    glow.addColorStop(1, 'rgba(9, 18, 59, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle equalizer bars
    const barCount = 24;
    const barAreaW = width * 0.64;
    const barStep = barAreaW / barCount;
    const barBaseY = height * 0.44;
    for (let b = 0; b < barCount; b++) {
      const barH =
        (16 + Math.abs(Math.sin(timeSec * 5.2 + b * 0.65)) * 68) * (Math.min(width, height) / 720);
      ctx.fillStyle = b % 3 === 0 ? 'rgba(250, 204, 21, 0.7)' : 'rgba(165, 180, 252, 0.45)';
      drawRoundedRectPath(
        ctx,
        (width - barAreaW) / 2 + b * barStep + 2,
        barBaseY - barH / 2,
        Math.max(4, barStep - 6),
        barH,
        4
      );
      ctx.fill();
    }

    if (backdropTitle) {
      const s = Math.min(width, height) / 720;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
      ctx.font = `700 ${Math.round(22 * s)}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(backdropTitle.slice(0, 42), width / 2, height * 0.24);
    }
  }

  // Render active subtitle cue
  const activeCue = cues.find((c) => timeSec >= c.startSec && timeSec <= c.endSec);
  if (activeCue && activeCue.text.trim()) {
    const preset =
      CAPTION_STYLE_PRESETS.find((p) => p.id === presetId) || CAPTION_STYLE_PRESETS[0];
    const shortEdge = Math.min(width, height);
    const scaleFactor = shortEdge / 720;
    const fontSizePx = Math.max(18, Math.round(fontSizeScale * scaleFactor));
    const lineHeight = Math.round(fontSizePx * 1.3);

    const cueDur = Math.max(0.25, activeCue.endSec - activeCue.startSec);
    const elapsed = Math.max(0, timeSec - activeCue.startSec);
    const remaining = Math.max(0, activeCue.endSec - timeSec);
    const popT = Math.min(1, elapsed / 0.16);
    const fadeOutT = Math.min(1, remaining / 0.14);
    const popScale = 0.88 + 0.12 * (1 - Math.pow(1 - popT, 3));

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, Math.min(popT * 1.4, fadeOutT)));
    ctx.font = `800 ${fontSizePx}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const maxTextWidth = width * 0.84;
    const { lines, totalWords } = layoutWordLines(ctx, activeCue.text, maxTextWidth);
    const spaceW = ctx.measureText(' ').width;

    const secondaryLine = activeCue.secondaryText?.trim() || '';
    const secFontSize = Math.max(14, Math.round(fontSizePx * 0.68));
    let secWidth = 0;
    if (secondaryLine) {
      ctx.save();
      ctx.font = `600 ${secFontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      secWidth = Math.min(maxTextWidth, ctx.measureText(secondaryLine).width);
      ctx.restore();
    }

    const widestLine = Math.max(...lines.map((l) => l.totalWidth), secWidth, 60);
    const padX = fontSizePx * 0.72;
    const padY = fontSizePx * 0.42;
    const secondaryBlockH = secondaryLine ? secFontSize * 1.45 : 0;
    const boxW = Math.min(width * 0.92, widestLine + padX * 2);
    const boxH = lines.length * lineHeight + secondaryBlockH + padY * 2;

    let centerY = height * 0.8;
    if (position === 'center') centerY = height * 0.52;
    if (position === 'top') centerY = height * 0.17;
    const centerX = width / 2;

    ctx.translate(centerX, centerY);
    ctx.scale(popScale, popScale);

    if (preset.bgOpacity > 0.02) {
      ctx.fillStyle = hexToRgba(preset.bgColor, preset.bgOpacity);
      drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 18 * scaleFactor);
      ctx.fill();
    }

    const activeWordIdx = karaokeHighlight
      ? Math.min(totalWords - 1, Math.floor((elapsed / cueDur) * totalWords))
      : -1;

    const primaryStartY = -boxH / 2 + padY + lineHeight / 2;
    lines.forEach((line, lineIdx) => {
      let xCursor = -line.totalWidth / 2;
      const y = primaryStartY + lineIdx * lineHeight;

      line.words.forEach((wordObj, wordIdx) => {
        const isHighlighted = karaokeHighlight && wordObj.globalIdx === activeWordIdx;
        ctx.save();
        if (preset.strokeColor !== 'transparent') {
          ctx.lineWidth = Math.max(3, fontSizePx * 0.14);
          ctx.lineJoin = 'round';
          ctx.strokeStyle = preset.strokeColor;
          ctx.strokeText(wordObj.text, xCursor, y);
        }
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = Math.max(4, fontSizePx * 0.16);
        ctx.shadowOffsetY = Math.max(1, fontSizePx * 0.06);
        ctx.fillStyle = isHighlighted ? preset.highlightColor : preset.textColor;
        ctx.fillText(wordObj.text, xCursor, y);
        ctx.restore();

        xCursor += wordObj.width + (wordIdx < line.words.length - 1 ? spaceW : 0);
      });
    });

    if (secondaryLine) {
      ctx.save();
      ctx.font = `600 ${secFontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.94)';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      const secY = primaryStartY + lines.length * lineHeight + secFontSize * 0.25;
      ctx.fillText(secondaryLine, 0, secY, width * 0.86);
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

export async function createDemoVideoFile(): Promise<File> {
  const width = 720;
  const height = 1280;
  const durationSec = 10;
  const sampleRate = 44100;

  // Build pleasant speech-cadence chime track
  const totalSamples = durationSec * sampleRate;
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.28;
  master.connect(offline.destination);

  const chords = [261.63, 329.63, 392.0, 523.25];
  for (let i = 0; i < 8; i++) {
    const start = i * 1.25;
    const osc = offline.createOscillator();
    const env = offline.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(chords[i % chords.length], start);
    env.gain.setValueAtTime(0.001, start);
    env.gain.exponentialRampToValueAtTime(0.4, start + 0.08);
    env.gain.exponentialRampToValueAtTime(0.001, start + 1.15);
    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + 1.2);
  }
  const renderedAudio = await offline.startRendering();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas unavailable.');

  const drawDemoScene = (t: number) => {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.5, '#1E1B4B');
    grad.addColorStop(1, '#3B0764');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const angle = (t / durationSec) * Math.PI * 2;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
    ctx.beginPath();
    ctx.arc(width * 0.5 + Math.cos(angle) * 120, height * 0.35 + Math.sin(angle) * 70, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.arc(width * 0.5 - Math.cos(angle) * 110, height * 0.55 - Math.sin(angle) * 60, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SadhanBox Creator Studio', width / 2, height * 0.34);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sample Reel Clip · 10 Seconds', width / 2, height * 0.4);
  };

  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    const fps = 24;
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height, frameRate: fps },
      audio: { codec: 'aac', numberOfChannels: 2, sampleRate },
      fastStart: 'in-memory',
    });

    const vEnc = new VideoEncoder({
      output: (c, m) => muxer.addVideoChunk(c, m),
      error: () => undefined,
    });
    vEnc.configure({
      codec: 'avc1.42001f',
      width,
      height,
      bitrate: 1_800_000,
      framerate: fps,
    });

    const aEnc = new AudioEncoder({
      output: (c, m) => muxer.addAudioChunk(c, m),
      error: () => undefined,
    });
    aEnc.configure({
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate,
      bitrate: 96_000,
    });

    const totalFrames = fps * durationSec;
    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      drawDemoScene(t);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(t * 1_000_000),
        duration: Math.round((1 / fps) * 1_000_000),
      });
      vEnc.encode(frame, { keyFrame: i % 24 === 0 });
      frame.close();
    }

    const ch0 = renderedAudio.getChannelData(0);
    const ch1 = renderedAudio.getChannelData(1);
    const chunkFrames = 4096;
    for (let off = 0; off < renderedAudio.length; off += chunkFrames) {
      const count = Math.min(chunkFrames, renderedAudio.length - off);
      const planar = new Float32Array(count * 2);
      planar.set(ch0.subarray(off, off + count), 0);
      planar.set(ch1.subarray(off, off + count), count);
      const ad = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: count,
        numberOfChannels: 2,
        timestamp: Math.round((off / sampleRate) * 1_000_000),
        data: planar,
      });
      aEnc.encode(ad);
      ad.close();
    }

    await vEnc.flush();
    await aEnc.flush();
    vEnc.close();
    aEnc.close();
    muxer.finalize();
    return new File([target.buffer], 'sadhanbox-sample-reel.mp4', { type: 'video/mp4' });
  }

  // Fallback simple MediaRecorder sample
  const stream = canvas.captureStream(24);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  const parts: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) parts.push(e.data);
  };
  return new Promise<File>((resolve) => {
    recorder.onstop = () => {
      resolve(new File(parts, 'sadhanbox-sample-reel.webm', { type: 'video/webm' }));
    };
    recorder.start(100);
    let step = 0;
    const timer = window.setInterval(() => {
      drawDemoScene((step / 24) % durationSec);
      step++;
      if (step >= 48) {
        window.clearInterval(timer);
        recorder.stop();
      }
    }, 42);
  });
}

async function waitVideoMetadata(videoEl: HTMLVideoElement): Promise<void> {
  if (videoEl.readyState >= 1) return;
  await new Promise<void>((resolve, reject) => {
    const onOk = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error('Unable to load media metadata.'));
    };
    const cleanup = () => {
      videoEl.removeEventListener('loadedmetadata', onOk);
      videoEl.removeEventListener('error', onErr);
    };
    videoEl.addEventListener('loadedmetadata', onOk);
    videoEl.addEventListener('error', onErr);
  });
}

async function seekVideoElement(videoEl: HTMLVideoElement, targetSec: number): Promise<void> {
  const clamped = Math.max(0, Math.min(videoEl.duration || targetSec, targetSec));
  if (Math.abs(videoEl.currentTime - clamped) < 0.015 && videoEl.readyState >= 2) return;
  await new Promise<void>((resolve) => {
    const done = () => {
      videoEl.removeEventListener('seeked', done);
      window.clearTimeout(fallbackTimer);
      resolve();
    };
    const fallbackTimer = window.setTimeout(done, 400);
    videoEl.addEventListener('seeked', done, { once: true });
    videoEl.currentTime = clamped;
  });
}

async function findSupportedH264Codec(width: number, height: number, fps: number): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const codec of ['avc1.640028', 'avc1.4D4028', 'avc1.42E01F', 'avc1.42001E']) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: 3_000_000,
        framerate: fps,
      });
      if (check.supported) return codec;
    } catch {
      // continue
    }
  }
  return null;
}

async function decodeMediaAudioTrack(file: File): Promise<AudioBuffer | null> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData((await file.arrayBuffer()).slice(0));
    const offline = new OfflineAudioContext(
      2,
      Math.max(1, Math.ceil(decoded.duration * 48000)),
      48000
    );
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    return await offline.startRendering();
  } catch {
    return null;
  } finally {
    ctx.close().catch(() => undefined);
  }
}

export async function exportBurnedCaptionVideo(params: {
  mediaFile: File | null;
  isVideoSource: boolean;
  durationSec: number;
  cues: SubtitleCue[];
  aspectRatio: SubtitleAspectRatio;
  quality: '720p' | '1080p';
  presetId: CaptionStylePresetId;
  position: SubtitlePosition;
  fontSizeScale: number;
  karaokeHighlight: boolean;
  backdropTitle?: string;
  onProgress: (percent: number, stage: string) => void;
  signal?: AbortSignal;
}): Promise<{
  blob: Blob;
  extension: 'mp4' | 'webm';
  width: number;
  height: number;
}> {
  const {
    mediaFile,
    isVideoSource,
    durationSec,
    cues,
    aspectRatio,
    quality,
    presetId,
    position,
    fontSizeScale,
    karaokeHighlight,
    backdropTitle,
    onProgress,
    signal,
  } = params;

  const safeDuration = Math.max(2, Math.min(300, durationSec));
  const fps = 24;
  onProgress(5, 'Analyzing video & audio track...');

  let hiddenVideo: HTMLVideoElement | null = null;
  let videoUrl = '';
  let sourceW = 720;
  let sourceH = 1280;

  if (mediaFile && isVideoSource) {
    hiddenVideo = document.createElement('video');
    hiddenVideo.muted = true;
    hiddenVideo.playsInline = true;
    hiddenVideo.preload = 'auto';
    videoUrl = URL.createObjectURL(mediaFile);
    hiddenVideo.src = videoUrl;
    await waitVideoMetadata(hiddenVideo);
    sourceW = hiddenVideo.videoWidth || 720;
    sourceH = hiddenVideo.videoHeight || 1280;
  }

  try {
    const { width, height } = getSubtitleCanvasSize(aspectRatio, sourceW, sourceH, quality);
    const audioBuffer = mediaFile ? await decodeMediaAudioTrack(mediaFile) : null;

    const avcCodec = await findSupportedH264Codec(width, height, fps);
    if (
      avcCodec &&
      typeof VideoEncoder !== 'undefined' &&
      typeof VideoFrame !== 'undefined'
    ) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Unable to initialize export canvas.');

      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: 'avc', width, height, frameRate: fps },
        ...(audioBuffer
          ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: audioBuffer.sampleRate } }
          : {}),
        fastStart: 'in-memory',
      });

      const vEnc = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: () => undefined,
      });
      vEnc.configure({
        codec: avcCodec,
        width,
        height,
        bitrate: quality === '1080p' ? 4_600_000 : 2_800_000,
        framerate: fps,
      });

      let aEnc: AudioEncoder | null = null;
      if (audioBuffer && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
        try {
          aEnc = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: () => undefined,
          });
          aEnc.configure({
            codec: 'mp4a.40.2',
            numberOfChannels: 2,
            sampleRate: audioBuffer.sampleRate,
            bitrate: 128_000,
          });
        } catch {
          aEnc = null;
        }
      }

      const totalFrames = Math.max(1, Math.round(safeDuration * fps));
      for (let i = 0; i < totalFrames; i++) {
        if (signal?.aborted) {
          vEnc.close();
          aEnc?.close();
          throw new DOMException('Export cancelled', 'AbortError');
        }
        const t = i / fps;
        if (hiddenVideo) {
          await seekVideoElement(hiddenVideo, t);
        }
        renderSubtitledVideoFrame({
          ctx,
          videoEl: hiddenVideo,
          width,
          height,
          timeSec: t,
          cues,
          presetId,
          position,
          fontSizeScale,
          karaokeHighlight,
          backdropTitle,
        });

        while (vEnc.encodeQueueSize > 8) {
          await new Promise((r) => setTimeout(r, 12));
        }

        const frame = new VideoFrame(canvas, {
          timestamp: Math.round(t * 1_000_000),
          duration: Math.round((1 / fps) * 1_000_000),
        });
        vEnc.encode(frame, { keyFrame: i % fps === 0 });
        frame.close();

        if (i % 3 === 0 || i === totalFrames - 1) {
          const pct = Math.min(88, Math.round(10 + ((i + 1) / totalFrames) * 78));
          onProgress(pct, `Burning subtitles (${i + 1}/${totalFrames} frames)...`);
        }
      }

      if (audioBuffer && aEnc) {
        onProgress(91, 'Muxing original audio track...');
        const ch0 = audioBuffer.getChannelData(0);
        const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
        const maxAudioSamples = Math.min(
          audioBuffer.length,
          Math.floor(safeDuration * audioBuffer.sampleRate)
        );
        const chunkFrames = 4096;
        for (let off = 0; off < maxAudioSamples; off += chunkFrames) {
          const count = Math.min(chunkFrames, maxAudioSamples - off);
          const planar = new Float32Array(count * 2);
          planar.set(ch0.subarray(off, off + count), 0);
          planar.set(ch1.subarray(off, off + count), count);
          const ad = new AudioData({
            format: 'f32-planar',
            sampleRate: audioBuffer.sampleRate,
            numberOfFrames: count,
            numberOfChannels: 2,
            timestamp: Math.round((off / audioBuffer.sampleRate) * 1_000_000),
            data: planar,
          });
          aEnc.encode(ad);
          ad.close();
        }
        await aEnc.flush();
        aEnc.close();
      }

      onProgress(96, 'Finalizing captioned MP4...');
      await vEnc.flush();
      vEnc.close();
      muxer.finalize();
      onProgress(100, 'Captioned MP4 ready!');
      return {
        blob: new Blob([target.buffer], { type: 'video/mp4' }),
        extension: 'mp4',
        width,
        height,
      };
    }

    // Fallback MediaRecorder
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to initialize export canvas.');

    const stream = canvas.captureStream(24);
    const mime =
      ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
        (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
      ) || 'video/webm';

    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_800_000 });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    return await new Promise((resolve, reject) => {
      let stopped = false;
      const startMs = performance.now();
      let raf = 0;

      recorder.onstop = () => {
        if (raf) cancelAnimationFrame(raf);
        if (hiddenVideo) hiddenVideo.pause();
        const blob = new Blob(chunks, { type: mime });
        onProgress(100, 'Captioned video ready!');
        resolve({
          blob,
          extension: mime.includes('mp4') ? 'mp4' : 'webm',
          width,
          height,
        });
      };

      recorder.onerror = () => reject(new Error('Browser video recording failed.'));
      recorder.start(150);
      if (hiddenVideo) {
        hiddenVideo.currentTime = 0;
        void hiddenVideo.play();
      }

      const step = () => {
        if (stopped) return;
        const elapsed = (performance.now() - startMs) / 1000;
        renderSubtitledVideoFrame({
          ctx,
          videoEl: hiddenVideo,
          width,
          height,
          timeSec: Math.min(safeDuration, elapsed),
          cues,
          presetId,
          position,
          fontSizeScale,
          karaokeHighlight,
          backdropTitle,
        });
        onProgress(
          Math.min(97, Math.round(12 + (elapsed / safeDuration) * 85)),
          `Recording ${elapsed.toFixed(1)}s / ${safeDuration.toFixed(1)}s...`
        );
        if (elapsed >= safeDuration) {
          stopped = true;
          recorder.stop();
          return;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
  } finally {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }
}
