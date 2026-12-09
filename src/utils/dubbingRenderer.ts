import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { DubSegment } from '../services/dubbingService';
import { SubtitleCue } from '../services/subtitleService';
import {
  createDemoVideoFile,
  extractCompactMonoWavBase64,
  getSubtitleCanvasSize,
  renderSubtitledVideoFrame,
} from './subtitleRenderer';

export { createDemoVideoFile, extractCompactMonoWavBase64 };

export function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/^data:[^;]+;base64,/i, '').trim();
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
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

export async function decodeBase64WavToAudioBuffer(
  audioBase64: string,
  ctx: BaseAudioContext
): Promise<AudioBuffer> {
  const bytes = base64ToUint8Array(audioBase64);
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return ctx.decodeAudioData(copy);
}

async function decodeOriginalMediaAudio(
  file: File,
  ctx: BaseAudioContext
): Promise<AudioBuffer | null> {
  try {
    const raw = await file.arrayBuffer();
    return await ctx.decodeAudioData(raw.slice(0));
  } catch {
    return null;
  }
}

export async function buildMixedDubAudioBuffer(params: {
  mediaFile: File | null;
  segments: DubSegment[];
  totalDurationSec: number;
  originalVolume: number; // 0 to 1
  dubVolume: number; // 0 to 1.5
}): Promise<AudioBuffer> {
  const { mediaFile, segments, totalDurationSec, originalVolume, dubVolume } = params;
  const sampleRate = 48000;
  const safeDuration = Math.max(2, Math.min(300, totalDurationSec || 10));
  const totalSamples = Math.max(sampleRate, Math.ceil(safeDuration * sampleRate));

  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const decodeCtx = AudioCtx ? new AudioCtx() : offline;

  try {
    if (mediaFile && originalVolume > 0.005) {
      const originalAudio = await decodeOriginalMediaAudio(mediaFile, decodeCtx);
      if (originalAudio) {
        const origSource = offline.createBufferSource();
        origSource.buffer = originalAudio;
        const origGain = offline.createGain();
        origGain.gain.value = Math.max(0, Math.min(1, originalVolume));
        origSource.connect(origGain);
        origGain.connect(offline.destination);
        origSource.start(0);
      }
    }

    if (dubVolume > 0.005) {
      const normalizedDubGain = Math.max(0, Math.min(1.5, dubVolume));
      for (const seg of segments) {
        if (!seg.audioBase64) continue;
        try {
          const clipBuffer = await decodeBase64WavToAudioBuffer(seg.audioBase64, decodeCtx);
          const src = offline.createBufferSource();
          src.buffer = clipBuffer;
          const gain = offline.createGain();
          gain.gain.value = normalizedDubGain;
          src.connect(gain);
          gain.connect(offline.destination);
          const startAt = Math.max(0, Math.min(safeDuration - 0.15, seg.startSec));
          src.start(startAt);
        } catch {
          // Skip malformed segment clip cleanly
        }
      }
    }

    return await offline.startRendering();
  } finally {
    if (decodeCtx !== offline && 'close' in decodeCtx) {
      (decodeCtx as AudioContext).close().catch(() => undefined);
    }
  }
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

export function segmentsToCaptionCues(segments: DubSegment[], showCaptions: boolean): SubtitleCue[] {
  if (!showCaptions) return [];
  return segments.map((s) => ({
    id: s.id,
    startSec: s.startSec,
    endSec: s.endSec,
    text: s.dubbedText,
  }));
}

export function renderDubPreviewFrame(params: {
  ctx: CanvasRenderingContext2D;
  videoEl: HTMLVideoElement | null;
  width: number;
  height: number;
  timeSec: number;
  segments: DubSegment[];
  showCaptions: boolean;
  backdropTitle?: string;
}): void {
  renderSubtitledVideoFrame({
    ctx: params.ctx,
    videoEl: params.videoEl,
    width: params.width,
    height: params.height,
    timeSec: params.timeSec,
    cues: segmentsToCaptionCues(params.segments, params.showCaptions),
    presetId: 'saffron-bold',
    position: 'bottom',
    fontSizeScale: 38,
    karaokeHighlight: false,
    backdropTitle: params.backdropTitle,
  });
}

export async function exportDubbedVideo(params: {
  mediaFile: File | null;
  isVideoSource: boolean;
  totalDurationSec: number;
  segments: DubSegment[];
  originalVolume: number;
  dubVolume: number;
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
    totalDurationSec,
    segments,
    originalVolume,
    dubVolume,
    showCaptions,
    quality,
    backdropTitle,
    onProgress,
    signal,
  } = params;

  const safeDuration = Math.max(2, Math.min(300, totalDurationSec || 10));
  const fps = 24;
  onProgress(6, 'Mixing original & AI dubbed audio...');

  const mixedAudio = await buildMixedDubAudioBuffer({
    mediaFile,
    segments,
    totalDurationSec: safeDuration,
    originalVolume,
    dubVolume,
  });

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
    const { width, height } = getSubtitleCanvasSize('original', sourceW, sourceH, quality);
    const cues = segmentsToCaptionCues(segments, showCaptions);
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
        audio: { codec: 'aac', numberOfChannels: 2, sampleRate: mixedAudio.sampleRate },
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
      if (typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
        try {
          aEnc = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: () => undefined,
          });
          aEnc.configure({
            codec: 'mp4a.40.2',
            numberOfChannels: 2,
            sampleRate: mixedAudio.sampleRate,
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
          presetId: 'saffron-bold',
          position: 'bottom',
          fontSizeScale: 38,
          karaokeHighlight: false,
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
          const pct = Math.min(86, Math.round(14 + ((i + 1) / totalFrames) * 72));
          onProgress(pct, `Rendering dubbed video (${i + 1}/${totalFrames} frames)...`);
        }
      }

      if (aEnc) {
        onProgress(90, 'Muxing dubbed voiceover track...');
        const ch0 = mixedAudio.getChannelData(0);
        const ch1 = mixedAudio.numberOfChannels > 1 ? mixedAudio.getChannelData(1) : ch0;
        const maxAudioSamples = Math.min(
          mixedAudio.length,
          Math.floor(safeDuration * mixedAudio.sampleRate)
        );
        const chunkFrames = 4096;
        for (let off = 0; off < maxAudioSamples; off += chunkFrames) {
          const count = Math.min(chunkFrames, maxAudioSamples - off);
          const planar = new Float32Array(count * 2);
          planar.set(ch0.subarray(off, off + count), 0);
          planar.set(ch1.subarray(off, off + count), count);
          const ad = new AudioData({
            format: 'f32-planar',
            sampleRate: mixedAudio.sampleRate,
            numberOfFrames: count,
            numberOfChannels: 2,
            timestamp: Math.round((off / mixedAudio.sampleRate) * 1_000_000),
            data: planar,
          });
          aEnc.encode(ad);
          ad.close();
        }
        await aEnc.flush();
        aEnc.close();
      }

      onProgress(96, 'Finalizing dubbed MP4...');
      await vEnc.flush();
      vEnc.close();
      muxer.finalize();
      onProgress(100, 'Dubbed MP4 ready!');
      return {
        blob: new Blob([target.buffer], { type: 'video/mp4' }),
        extension: 'mp4',
        width,
        height,
      };
    }

    // Fallback MediaRecorder with mixed audio stream
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Unable to initialize export canvas.');

    const videoStream = canvas.captureStream(24);
    const liveAudioCtx = new AudioContext();
    const audioDest = liveAudioCtx.createMediaStreamDestination();
    const liveSource = liveAudioCtx.createBufferSource();
    liveSource.buffer = mixedAudio;
    liveSource.connect(audioDest);

    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const mime =
      ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
        (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
      ) || 'video/webm';

    const recorder = new MediaRecorder(combinedStream, {
      mimeType: mime,
      videoBitsPerSecond: 2_800_000,
    });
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
        try {
          liveSource.stop();
        } catch {
          // ignore
        }
        liveAudioCtx.close().catch(() => undefined);
        const blob = new Blob(chunks, { type: mime });
        onProgress(100, 'Dubbed video ready!');
        resolve({
          blob,
          extension: mime.includes('mp4') ? 'mp4' : 'webm',
          width,
          height,
        });
      };

      recorder.onerror = () => {
        liveAudioCtx.close().catch(() => undefined);
        reject(new Error('Browser video recording failed.'));
      };

      recorder.start(150);
      liveSource.start(0);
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
          presetId: 'saffron-bold',
          position: 'bottom',
          fontSizeScale: 38,
          karaokeHighlight: false,
          backdropTitle,
        });
        onProgress(
          Math.min(97, Math.round(14 + (elapsed / safeDuration) * 83)),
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
