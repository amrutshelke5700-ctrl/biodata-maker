import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { ShortCropLayout, ShortHighlightClip } from '../services/shortsClipperService';
import { createDemoVideoFile, extractCompactMonoWavBase64 } from './subtitleRenderer';

export { createDemoVideoFile, extractCompactMonoWavBase64 };

export function getShortExportSize(
  layout: ShortCropLayout,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const isHd = quality === '1080p';
  if (layout === '1:1') {
    return isHd ? { width: 1080, height: 1080 } : { width: 720, height: 720 };
  }
  if (layout === '16:9') {
    return isHd ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
  }
  return isHd ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function renderShortClipFrame(params: {
  ctx: CanvasRenderingContext2D;
  videoEl: HTMLVideoElement | null;
  width: number;
  height: number;
  localTimeSec: number;
  clip: ShortHighlightClip;
  layout: ShortCropLayout;
  showHookBanner: boolean;
  showCaptions: boolean;
  backdropTitle?: string;
}): void {
  const {
    ctx,
    videoEl,
    width,
    height,
    localTimeSec,
    clip,
    layout,
    showHookBanner,
    showCaptions,
    backdropTitle,
  } = params;

  const clipDuration = Math.max(1, clip.endSec - clip.startSec);
  const shortEdge = Math.min(width, height);
  const scaleFactor = shortEdge / 720;

  ctx.save();
  ctx.fillStyle = '#090D18';
  ctx.fillRect(0, 0, width, height);

  const vw = videoEl?.videoWidth || 0;
  const vh = videoEl?.videoHeight || 0;

  if (videoEl && vw > 0 && vh > 0 && videoEl.readyState >= 2) {
    if (layout === '9:16-zoom') {
      // Full cover center crop
      const coverScale = Math.max(width / vw, height / vh);
      const dw = vw * coverScale;
      const dh = vh * coverScale;
      ctx.drawImage(videoEl, (width - dw) / 2, (height - dh) / 2, dw, dh);
    } else {
      // Blurred backdrop + crisp centered frame
      const srcRatio = vw / vh;
      const dstRatio = width / height;
      if (Math.abs(srcRatio - dstRatio) > 0.05) {
        ctx.save();
        try {
          ctx.filter = 'blur(26px) brightness(0.45)';
        } catch {
          // ignore
        }
        const bgScale = Math.max(width / vw, height / vh) * 1.1;
        const bw = vw * bgScale;
        const bh = vh * bgScale;
        ctx.drawImage(videoEl, (width - bw) / 2, (height - bh) / 2, bw, bh);
        ctx.restore();
      }

      const fitScale = Math.min(width / vw, height / vh);
      const dw = vw * fitScale;
      const dh = vh * fitScale;
      ctx.drawImage(videoEl, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }
  } else {
    // Stylized podcast/audio short backdrop
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0B132B');
    grad.addColorStop(0.5, '#1C2541');
    grad.addColorStop(1, '#312E81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const pulse = Math.sin(localTimeSec * 3.5) * 0.5 + 0.5;
    const radial = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      20,
      width * 0.5,
      height * 0.45,
      width * 0.6
    );
    radial.addColorStop(0, `rgba(249, 115, 22, ${0.16 + pulse * 0.1})`);
    radial.addColorStop(1, 'rgba(11, 19, 43, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // Animated waveform bars
    const bars = 26;
    const areaW = width * 0.72;
    const step = areaW / bars;
    const baseY = height * 0.49;
    for (let i = 0; i < bars; i++) {
      const h = (18 + Math.abs(Math.sin(localTimeSec * 6 + i * 0.55)) * 78) * scaleFactor;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(251, 146, 60, 0.85)' : 'rgba(148, 163, 184, 0.5)';
      drawRoundedRectPath(
        ctx,
        (width - areaW) / 2 + i * step + 2,
        baseY - h / 2,
        Math.max(4, step - 5),
        h,
        4 * scaleFactor
      );
      ctx.fill();
    }

    if (backdropTitle) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
      ctx.font = `700 ${Math.round(20 * scaleFactor)}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(backdropTitle.slice(0, 38), width / 2, height * 0.34);
    }
  }

  // Top Viral Hook Banner
  if (showHookBanner && clip.hookHeadline.trim()) {
    const hookFontSize = Math.max(18, Math.round(32 * scaleFactor));
    ctx.save();
    ctx.font = `800 ${hookFontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxW = width * 0.82;
    const lines = wrapTextLines(ctx, clip.hookHeadline, maxW).slice(0, 2);
    const lineH = hookFontSize * 1.28;
    const padX = hookFontSize * 0.8;
    const padY = hookFontSize * 0.44;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 120);
    const boxW = Math.min(width * 0.9, widest + padX * 2);
    const boxH = lines.length * lineH + padY * 2;
    const centerY = height * 0.13;

    ctx.fillStyle = 'rgba(255, 107, 0, 0.94)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 16 * scaleFactor;
    drawRoundedRectPath(ctx, width / 2 - boxW / 2, centerY - boxH / 2, boxW, boxH, 16 * scaleFactor);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    const startY = centerY - boxH / 2 + padY + lineH / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineH, width * 0.86);
    });
    ctx.restore();
  }

  // Bottom Dynamic Captions
  if (showCaptions) {
    const activeCap = clip.captions.find(
      (c) => localTimeSec >= c.startSec && localTimeSec <= c.endSec
    );
    if (activeCap && activeCap.text.trim()) {
      const capFont = Math.max(18, Math.round(36 * scaleFactor));
      ctx.save();
      ctx.font = `800 ${capFont}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const maxW = width * 0.84;
      const lines = wrapTextLines(ctx, activeCap.text, maxW).slice(0, 3);
      const lineH = capFont * 1.28;
      const padX = capFont * 0.72;
      const padY = capFont * 0.38;
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 90);
      const boxW = Math.min(width * 0.92, widest + padX * 2);
      const boxH = lines.length * lineH + padY * 2;
      const centerY = height * 0.8;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      drawRoundedRectPath(ctx, width / 2 - boxW / 2, centerY - boxH / 2, boxW, boxH, 14 * scaleFactor);
      ctx.fill();

      const startY = centerY - boxH / 2 + padY + lineH / 2;
      lines.forEach((line, idx) => {
        const y = startY + idx * lineH;
        ctx.lineWidth = Math.max(3, capFont * 0.12);
        ctx.strokeStyle = '#000000';
        ctx.strokeText(line, width / 2, y, width * 0.88);
        ctx.fillStyle = idx === 0 ? '#FACC15' : '#FFFFFF';
        ctx.fillText(line, width / 2, y, width * 0.88);
      });
      ctx.restore();
    }
  }

  // Subtle retention progress bar at very bottom
  const progress = Math.max(0, Math.min(1, localTimeSec / clipDuration));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(0, height - Math.max(4, Math.round(5 * scaleFactor)), width, Math.max(4, Math.round(5 * scaleFactor)));
  ctx.fillStyle = '#FF6B00';
  ctx.fillRect(
    0,
    height - Math.max(4, Math.round(5 * scaleFactor)),
    width * progress,
    Math.max(4, Math.round(5 * scaleFactor))
  );

  ctx.restore();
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

async function findSupportedH264Codec(
  width: number,
  height: number,
  fps: number
): Promise<string | null> {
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

async function sliceAndFadeAudioTrack(
  file: File,
  startSec: number,
  clipDurationSec: number
): Promise<AudioBuffer | null> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData((await file.arrayBuffer()).slice(0));
    const sampleRate = 48000;
    const safeDur = Math.max(0.5, clipDurationSec);
    const offline = new OfflineAudioContext(2, Math.ceil(safeDur * sampleRate), sampleRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;

    const gain = offline.createGain();
    const fadeSec = Math.min(0.15, safeDur / 6);
    gain.gain.setValueAtTime(0.01, 0);
    gain.gain.linearRampToValueAtTime(1, fadeSec);
    gain.gain.setValueAtTime(1, Math.max(fadeSec, safeDur - fadeSec));
    gain.gain.linearRampToValueAtTime(0.01, safeDur);

    src.connect(gain);
    gain.connect(offline.destination);
    const clampedStart = Math.max(0, Math.min(Math.max(0, decoded.duration - 0.5), startSec));
    src.start(0, clampedStart, safeDur);
    return await offline.startRendering();
  } catch {
    return null;
  } finally {
    ctx.close().catch(() => undefined);
  }
}

export async function exportShortHighlightMp4(params: {
  mediaFile: File | null;
  isVideoSource: boolean;
  clip: ShortHighlightClip;
  layout: ShortCropLayout;
  showHookBanner: boolean;
  showCaptions: boolean;
  quality: '720p' | '1080p';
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
    clip,
    layout,
    showHookBanner,
    showCaptions,
    quality,
    backdropTitle,
    onProgress,
    signal,
  } = params;

  const clipDuration = Math.max(1.5, Math.min(120, clip.endSec - clip.startSec));
  const fps = 24;
  onProgress(5, 'Slicing highlight clip audio...');

  const slicedAudio = mediaFile
    ? await sliceAndFadeAudioTrack(mediaFile, clip.startSec, clipDuration)
    : null;

  let hiddenVideo: HTMLVideoElement | null = null;
  let videoUrl = '';

  if (mediaFile && isVideoSource) {
    hiddenVideo = document.createElement('video');
    hiddenVideo.muted = true;
    hiddenVideo.playsInline = true;
    hiddenVideo.preload = 'auto';
    videoUrl = URL.createObjectURL(mediaFile);
    hiddenVideo.src = videoUrl;
    await waitVideoMetadata(hiddenVideo);
  }

  try {
    const { width, height } = getShortExportSize(layout, quality);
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
        ...(slicedAudio
          ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: slicedAudio.sampleRate } }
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
      if (slicedAudio && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
        try {
          aEnc = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: () => undefined,
          });
          aEnc.configure({
            codec: 'mp4a.40.2',
            numberOfChannels: 2,
            sampleRate: slicedAudio.sampleRate,
            bitrate: 128_000,
          });
        } catch {
          aEnc = null;
        }
      }

      const totalFrames = Math.max(1, Math.round(clipDuration * fps));
      for (let i = 0; i < totalFrames; i++) {
        if (signal?.aborted) {
          vEnc.close();
          aEnc?.close();
          throw new DOMException('Export cancelled', 'AbortError');
        }

        const localT = i / fps;
        if (hiddenVideo) {
          await seekVideoElement(hiddenVideo, clip.startSec + localT);
        }

        renderShortClipFrame({
          ctx,
          videoEl: hiddenVideo,
          width,
          height,
          localTimeSec: localT,
          clip,
          layout,
          showHookBanner,
          showCaptions,
          backdropTitle,
        });

        while (vEnc.encodeQueueSize > 8) {
          await new Promise((r) => setTimeout(r, 12));
        }

        const frame = new VideoFrame(canvas, {
          timestamp: Math.round(localT * 1_000_000),
          duration: Math.round((1 / fps) * 1_000_000),
        });
        vEnc.encode(frame, { keyFrame: i % fps === 0 });
        frame.close();

        if (i % 3 === 0 || i === totalFrames - 1) {
          const pct = Math.min(88, Math.round(12 + ((i + 1) / totalFrames) * 76));
          onProgress(pct, `Rendering Short (${i + 1}/${totalFrames} frames)...`);
        }
      }

      if (slicedAudio && aEnc) {
        onProgress(91, 'Muxing highlight audio...');
        const ch0 = slicedAudio.getChannelData(0);
        const ch1 = slicedAudio.numberOfChannels > 1 ? slicedAudio.getChannelData(1) : ch0;
        const maxSamples = Math.min(
          slicedAudio.length,
          Math.floor(clipDuration * slicedAudio.sampleRate)
        );
        const chunkFrames = 4096;
        for (let off = 0; off < maxSamples; off += chunkFrames) {
          const count = Math.min(chunkFrames, maxSamples - off);
          const planar = new Float32Array(count * 2);
          planar.set(ch0.subarray(off, off + count), 0);
          planar.set(ch1.subarray(off, off + count), count);
          const ad = new AudioData({
            format: 'f32-planar',
            sampleRate: slicedAudio.sampleRate,
            numberOfFrames: count,
            numberOfChannels: 2,
            timestamp: Math.round((off / slicedAudio.sampleRate) * 1_000_000),
            data: planar,
          });
          aEnc.encode(ad);
          ad.close();
        }
        await aEnc.flush();
        aEnc.close();
      }

      onProgress(96, 'Finalizing Short MP4...');
      await vEnc.flush();
      vEnc.close();
      muxer.finalize();
      onProgress(100, 'Short clip MP4 ready!');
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
        onProgress(100, 'Short video ready!');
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
        hiddenVideo.currentTime = clip.startSec;
        void hiddenVideo.play();
      }

      const step = () => {
        if (stopped) return;
        const elapsed = (performance.now() - startMs) / 1000;
        renderShortClipFrame({
          ctx,
          videoEl: hiddenVideo,
          width,
          height,
          localTimeSec: Math.min(clipDuration, elapsed),
          clip,
          layout,
          showHookBanner,
          showCaptions,
          backdropTitle,
        });
        onProgress(
          Math.min(97, Math.round(14 + (elapsed / clipDuration) * 83)),
          `Recording ${elapsed.toFixed(1)}s / ${clipDuration.toFixed(1)}s...`
        );
        if (elapsed >= clipDuration) {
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
