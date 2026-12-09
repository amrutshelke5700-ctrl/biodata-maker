import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type { LipSyncAspectRatio, LipSyncAudioTrack } from '../services/lipSyncService';

export interface LipSyncPreviewExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
  width: number;
  height: number;
  encoderUsed: 'webcodecs-h264' | 'mediarecorder';
}

export function getLipSyncCanvasSize(
  aspectRatio: LipSyncAspectRatio,
  quality: '720p' | '1080p'
): { width: number; height: number } {
  const short = quality === '1080p' ? 1080 : 720;
  const long = quality === '1080p' ? 1920 : 1280;
  if (aspectRatio === '1:1') {
    const side = quality === '1080p' ? 1080 : 720;
    return { width: side, height: side };
  }
  if (aspectRatio === '16:9') {
    return { width: long, height: short };
  }
  return { width: short, height: long };
}

export async function analyzeAudioSpeechEnvelope(
  audioObjectUrl: string,
  fps = 30
): Promise<{
  audioBuffer: AudioBuffer;
  amplitudes: number[];
  durationSec: number;
}> {
  const resp = await fetch(audioObjectUrl);
  const arrayBuf = await resp.arrayBuffer();
  const decodeCtx = new AudioContext();
  try {
    const audioBuffer = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
    const durationSec = Math.max(1.5, audioBuffer.duration || 3);
    const channelData = audioBuffer.getChannelData(0);
    const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
    const samplesPerFrame = Math.max(1, Math.floor(channelData.length / totalFrames));

    const rawRms: number[] = [];
    let peak = 0.001;
    for (let f = 0; f < totalFrames; f++) {
      const start = f * samplesPerFrame;
      const end = Math.min(channelData.length, start + samplesPerFrame);
      let sum = 0;
      for (let i = start; i < end; i++) {
        const v = channelData[i];
        sum += v * v;
      }
      const rms = Math.sqrt(sum / Math.max(1, end - start));
      if (rms > peak) peak = rms;
      rawRms.push(rms);
    }

    // Normalize & smooth envelope for natural speech lip motion
    const amplitudes = rawRms.map((val, idx) => {
      const prev = idx > 0 ? rawRms[idx - 1] : val;
      const next = idx < rawRms.length - 1 ? rawRms[idx + 1] : val;
      const smoothed = (prev * 0.25 + val * 0.5 + next * 0.25) / peak;
      return Math.min(1, Math.max(0, Math.pow(smoothed, 0.72)));
    });

    return { audioBuffer, amplitudes, durationSec };
  } finally {
    await decodeCtx.close().catch(() => undefined);
  }
}

function wrapCaptionLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, 3);
}

export function renderLipSyncStageFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  sourceImg: HTMLImageElement | HTMLVideoElement | null;
  speechAmplitude: number;
  timeSec: number;
  totalDurationSec: number;
  captionText: string;
  showWaveform: boolean;
  showCaptions: boolean;
}): void {
  const {
    ctx,
    width,
    height,
    sourceImg,
    speechAmplitude,
    timeSec,
    totalDurationSec,
    captionText,
    showWaveform,
    showCaptions,
  } = params;

  // Deep studio backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#090E24');
  bg.addColorStop(0.55, '#171C44');
  bg.addColorStop(1, '#2D1657');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Voice-reactive aura glow behind portrait
  const glowRadius = Math.max(width, height) * (0.42 + speechAmplitude * 0.14);
  const aura = ctx.createRadialGradient(
    width / 2,
    height * 0.44,
    20,
    width / 2,
    height * 0.44,
    glowRadius
  );
  aura.addColorStop(0, `rgba(139, 92, 246, ${0.22 + speechAmplitude * 0.28})`);
  aura.addColorStop(1, 'rgba(9, 14, 36, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  if (sourceImg) {
    const mediaW =
      sourceImg instanceof HTMLVideoElement ? sourceImg.videoWidth || 720 : sourceImg.naturalWidth || 720;
    const mediaH =
      sourceImg instanceof HTMLVideoElement
        ? sourceImg.videoHeight || 720
        : sourceImg.naturalHeight || 720;

    // Subtle speaking cadence micro-motion (nod + breath scale)
    const breatheScale = 1.03 + Math.sin(timeSec * 2.1) * 0.01 + speechAmplitude * 0.022;
    const headBobY = -speechAmplitude * (height * 0.006) + Math.sin(timeSec * 3.4) * 2;
    const headTilt = Math.sin(timeSec * 2.6) * 0.008 * (0.3 + speechAmplitude);

    const frameMargin = Math.round(Math.min(width, height) * 0.06);
    const cardW = width - frameMargin * 2;
    const cardH = height - frameMargin * 2;
    const cardRadius = Math.round(Math.min(width, height) * 0.04);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(frameMargin, frameMargin, cardW, cardH, cardRadius);
    ctx.clip();

    const coverScale = Math.max(cardW / mediaW, cardH / mediaH) * breatheScale;
    const drawW = mediaW * coverScale;
    const drawH = mediaH * coverScale;

    ctx.translate(width / 2, height / 2 + headBobY);
    ctx.rotate(headTilt);
    ctx.drawImage(sourceImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Subtle lower contrast scrim for waveform & captions
    const scrim = ctx.createLinearGradient(0, height * 0.58, 0, height);
    scrim.addColorStop(0, 'rgba(9, 14, 36, 0)');
    scrim.addColorStop(1, 'rgba(9, 14, 36, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(frameMargin, frameMargin, cardW, cardH);

    // Speech-reactive studio rim border
    ctx.strokeStyle =
      speechAmplitude > 0.15
        ? `rgba(192, 132, 252, ${0.45 + speechAmplitude * 0.5})`
        : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = Math.max(3, Math.round(width * 0.005));
    ctx.beginPath();
    ctx.roundRect(frameMargin, frameMargin, cardW, cardH, cardRadius);
    ctx.stroke();
  } else {
    // Clean empty state guide
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.42, Math.min(width, height) * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(width * 0.034)}px system-ui, sans-serif`;
    ctx.fillText('Upload Portrait Image or Video', width / 2, height * 0.68);
  }

  // Dynamic vocal waveform bar
  if (showWaveform) {
    const barCount = 24;
    const barAreaW = Math.min(width * 0.64, 420);
    const barW = Math.max(4, Math.floor(barAreaW / (barCount * 1.75)));
    const gap = Math.max(3, Math.floor((barAreaW - barCount * barW) / (barCount - 1)));
    const totalBarW = barCount * barW + (barCount - 1) * gap;
    const startX = (width - totalBarW) / 2;
    const baseY = showCaptions && captionText.trim() ? height * 0.77 : height * 0.87;
    const maxBarH = Math.round(height * 0.055);

    for (let i = 0; i < barCount; i++) {
      const centerWeight = 1 - Math.abs(i - (barCount - 1) / 2) / (barCount * 0.65);
      const osc = Math.abs(Math.sin(timeSec * 11 + i * 0.58));
      const h = Math.max(
        5,
        Math.round((0.12 + speechAmplitude * 0.88 * (0.45 + 0.55 * osc)) * centerWeight * maxBarH)
      );
      ctx.fillStyle = i % 2 === 0 ? '#F472B6' : '#38BDF8';
      ctx.beginPath();
      ctx.roundRect(startX + i * (barW + gap), baseY - h / 2, barW, h, barW / 2);
      ctx.fill();
    }
  }

  // Spoken Captions Bar
  if (showCaptions && captionText.trim()) {
    const fontSize = Math.round(width * 0.034);
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const lines = wrapCaptionLines(ctx, captionText, width * 0.78);
    if (lines.length > 0) {
      const lineH = Math.round(fontSize * 1.35);
      const boxH = lines.length * lineH + Math.round(fontSize * 0.85);
      const boxW = Math.round(width * 0.84);
      const bx = (width - boxW) / 2;
      const by = height - boxH - Math.round(height * 0.055);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 16);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, by + Math.round(fontSize * 0.45) + lineH * (idx + 0.5));
      });
    }
  }

  // Subtle top progress hairline
  if (totalDurationSec > 0) {
    const progress = Math.min(1, Math.max(0, timeSec / totalDurationSec));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 0, width, 5);
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(0, 0, Math.round(width * progress), 5);
  }
}

export async function exportLipSyncPreviewVideo(params: {
  sourceImageUrl: string;
  sourceKind: 'image' | 'video';
  audioTrack: LipSyncAudioTrack;
  aspectRatio: LipSyncAspectRatio;
  quality: '720p' | '1080p';
  captionText: string;
  showWaveform: boolean;
  showCaptions: boolean;
  onProgress?: (percent: number, stage: string) => void;
}): Promise<LipSyncPreviewExportResult> {
  const {
    sourceImageUrl,
    sourceKind,
    audioTrack,
    aspectRatio,
    quality,
    captionText,
    showWaveform,
    showCaptions,
    onProgress,
  } = params;

  const fps = 30;
  const { width, height } = getLipSyncCanvasSize(aspectRatio, quality);
  onProgress?.(8, 'Analyzing speech rhythm & loading portrait...');

  const { audioBuffer, amplitudes, durationSec } = await analyzeAudioSpeechEnvelope(
    audioTrack.objectUrl,
    fps
  );

  // Load visual source (either image or first video frame element)
  let sourceEl: HTMLImageElement | HTMLVideoElement | null = null;
  if (sourceKind === 'video') {
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.crossOrigin = 'anonymous';
    await new Promise<void>((resolve) => {
      vid.onloadeddata = () => resolve();
      vid.onerror = () => resolve();
      vid.src = sourceImageUrl;
    });
    sourceEl = vid;
  } else {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Unable to load portrait photo for export.'));
      img.src = sourceImageUrl;
    });
    sourceEl = img;
  }

  // Resample audio cleanly to stereo 48kHz PCM via OfflineAudioContext
  const sampleRate = 48000;
  const totalSamples = Math.max(1, Math.ceil(durationSec * sampleRate));
  const offlineCtx = new OfflineAudioContext(2, totalSamples, sampleRate);
  const srcNode = offlineCtx.createBufferSource();
  srcNode.buffer = audioBuffer;
  srcNode.connect(offlineCtx.destination);
  srcNode.start(0);
  const renderedAudio = await offlineCtx.startRendering();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const hasWebCodecs =
    typeof VideoEncoder !== 'undefined' &&
    typeof AudioEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined' &&
    typeof AudioData !== 'undefined';

  if (hasWebCodecs) {
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height },
      audio: { codec: 'aac', sampleRate, numberOfChannels: 2 },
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
      bitrate: quality === '1080p' ? 5_500_000 : 3_000_000,
      framerate: fps,
    });

    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (e) => {
        throw e;
      },
    });
    audioEncoder.configure({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels: 2,
      bitrate: 128_000,
    });

    const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
    for (let f = 0; f < totalFrames; f++) {
      const timeSec = f / fps;
      if (sourceEl instanceof HTMLVideoElement && sourceEl.duration > 0) {
        sourceEl.currentTime = timeSec % sourceEl.duration;
        await new Promise<void>((r) => {
          const onSeeked = () => {
            sourceEl instanceof HTMLVideoElement && sourceEl.removeEventListener('seeked', onSeeked);
            r();
          };
          sourceEl instanceof HTMLVideoElement && sourceEl.addEventListener('seeked', onSeeked);
          window.setTimeout(r, 80);
        });
      }

      const amp = amplitudes[Math.min(f, amplitudes.length - 1)] || 0;
      renderLipSyncStageFrame({
        ctx,
        width,
        height,
        sourceImg: sourceEl,
        speechAmplitude: amp,
        timeSec,
        totalDurationSec: durationSec,
        captionText,
        showWaveform,
        showCaptions,
      });

      const vf = new VideoFrame(canvas, {
        timestamp: Math.round((f * 1_000_000) / fps),
        duration: Math.round(1_000_000 / fps),
      });
      videoEncoder.encode(vf, { keyFrame: f % (fps * 2) === 0 });
      vf.close();

      if (f % 6 === 0) {
        onProgress?.(15 + Math.round((f / totalFrames) * 65), 'Encoding talking portrait frames...');
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress?.(85, 'Mixing synced speech audio track...');
    const left = renderedAudio.getChannelData(0);
    const right = renderedAudio.getChannelData(1);
    const chunkLen = 1024;
    for (let offset = 0; offset < renderedAudio.length; offset += chunkLen) {
      const frames = Math.min(chunkLen, renderedAudio.length - offset);
      const planar = new Float32Array(frames * 2);
      planar.set(left.subarray(offset, offset + frames), 0);
      planar.set(right.subarray(offset, offset + frames), frames);
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfChannels: 2,
        numberOfFrames: frames,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();
    }

    await videoEncoder.flush();
    await audioEncoder.flush();
    videoEncoder.close();
    audioEncoder.close();
    muxer.finalize();

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    onProgress?.(100, 'Done!');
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
  const playCtx = new AudioContext();
  const dest = playCtx.createMediaStreamDestination();
  const audioSrc = playCtx.createBufferSource();
  audioSrc.buffer = renderedAudio;
  audioSrc.connect(dest);
  const combinedStream = new MediaStream([
    ...stream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';
  const recorder = new MediaRecorder(combinedStream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(250);
  audioSrc.start(0);
  const startPerf = performance.now();
  const totalMs = durationSec * 1000;

  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsedMs = performance.now() - startPerf;
      const timeSec = Math.min(durationSec, elapsedMs / 1000);
      const fIdx = Math.min(amplitudes.length - 1, Math.floor(timeSec * fps));
      renderLipSyncStageFrame({
        ctx,
        width,
        height,
        sourceImg: sourceEl,
        speechAmplitude: amplitudes[fIdx] || 0,
        timeSec,
        totalDurationSec: durationSec,
        captionText,
        showWaveform,
        showCaptions,
      });
      onProgress?.(15 + Math.round((elapsedMs / totalMs) * 80), 'Recording preview video...');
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
  await playCtx.close().catch(() => undefined);
  const blob = new Blob(chunks, { type: mimeType });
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
