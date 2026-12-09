import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import type {
  MusicArrangementSpec,
  MusicAspectRatio,
  MusicLeadSynthId,
  MusicStemLevels,
  MusicVisualizerThemeId,
} from '../services/musicStudioService';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function getExtendedScaleMidi(rootMidi: number, scaleIntervals: number[], degreeIndex: number): number {
  const safeScale = scaleIntervals.length > 0 ? scaleIntervals : [0, 2, 4, 5, 7, 9];
  const octave = Math.floor(degreeIndex / safeScale.length);
  const idx = ((degreeIndex % safeScale.length) + safeScale.length) % safeScale.length;
  return rootMidi + 12 + octave * 12 + safeScale[idx];
}

function encodeStereoAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataBytes = length * numChannels * bytesPerSample;
  const arrayBuf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(arrayBuf);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  const ch0 = buffer.getChannelData(0);
  const ch1 = numChannels > 1 ? buffer.getChannelData(1) : ch0;
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const s0 = Math.max(-1, Math.min(1, ch0[i]));
    view.setInt16(offset, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true);
    offset += 2;
    if (numChannels > 1) {
      const s1 = Math.max(-1, Math.min(1, ch1[i]));
      view.setInt16(offset, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuf], { type: 'audio/wav' });
}

function createNoiseBuffer(ctx: BaseAudioContext, durationSec = 0.25): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 1337;
  for (let i = 0; i < length; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = (seed / 2147483647) * 2 - 1;
  }
  return buf;
}

function triggerLeadVoice(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  leadSynth: MusicLeadSynthId,
  freq: number,
  startSec: number,
  durationSec: number,
  gainLevel: number
) {
  if (gainLevel <= 0.01) return;

  const env = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();

  if (leadSynth === 'warm-piano') {
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startSec);
    filter.frequency.setValueAtTime(Math.min(5200, freq * 6), startSec);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), startSec + durationSec);
    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(gainLevel * 0.26, startSec + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec * 1.15);
  } else if (leadSynth === 'plucked-sitar') {
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.004, startSec);
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.2, startSec);
    filter.frequency.setValueAtTime(Math.min(6000, freq * 5), startSec);
    filter.frequency.exponentialRampToValueAtTime(Math.max(350, freq * 1.5), startSec + durationSec);
    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(gainLevel * 0.24, startSec + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec * 1.25);
  } else if (leadSynth === 'ambient-pad') {
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc2.detune.setValueAtTime(8, startSec);
    filter.frequency.setValueAtTime(Math.min(2800, freq * 3.5), startSec);
    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(gainLevel * 0.22, startSec + Math.min(0.18, durationSec * 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec * 1.45);
  } else if (leadSynth === 'retro-synth') {
    osc1.type = 'square';
    osc2.type = 'sawtooth';
    osc2.detune.setValueAtTime(-6, startSec);
    filter.frequency.setValueAtTime(Math.min(4800, freq * 6.5), startSec);
    filter.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 2), startSec + durationSec);
    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(gainLevel * 0.16, startSec + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec * 0.95);
  } else {
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc2.detune.setValueAtTime(4, startSec);
    filter.frequency.setValueAtTime(Math.min(4200, freq * 4.8), startSec);
    filter.frequency.exponentialRampToValueAtTime(Math.max(350, freq * 1.4), startSec + durationSec);
    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(gainLevel * 0.24, startSec + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec);
  }

  osc1.frequency.setValueAtTime(freq, startSec);
  if (leadSynth !== 'warm-piano' && leadSynth !== 'plucked-sitar') {
    osc2.frequency.setValueAtTime(freq, startSec);
  }

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(env);
  env.connect(dest);

  osc1.start(startSec);
  osc2.start(startSec);
  const stopAt = startSec + durationSec * 1.5 + 0.05;
  osc1.stop(stopAt);
  osc2.stop(stopAt);
}

function triggerDrumStep(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  drumStyle: string,
  stepIdx: number,
  startSec: number,
  drumLevel: number
) {
  if (drumLevel <= 0.01 || drumStyle === 'ambient-focus') return;

  const isFourOnFloor = drumStyle === 'upbeat-reels' || drumStyle === 'corporate-clean';
  const isCinematic = drumStyle === 'cinematic-epic' || (drumStyle as string) === 'cinematic-pulse';
  const isIndian = drumStyle === 'indian-fusion';

  const kickTrigger = isFourOnFloor
    ? stepIdx % 4 === 0
    : isIndian
      ? stepIdx === 0 || stepIdx === 3 || stepIdx === 8 || stepIdx === 11
      : isCinematic
        ? stepIdx === 0 || stepIdx === 6 || stepIdx === 8 || stepIdx === 14
        : stepIdx === 0 || stepIdx === 7 || stepIdx === 10;

  if (kickTrigger) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startPitch = isIndian ? 115 : isCinematic ? 95 : 132;
    const endPitch = isCinematic ? 38 : 44;
    osc.frequency.setValueAtTime(startPitch, startSec);
    osc.frequency.exponentialRampToValueAtTime(endPitch, startSec + 0.14);
    gain.gain.setValueAtTime(0.0001, startSec);
    gain.gain.linearRampToValueAtTime(drumLevel * (isCinematic ? 0.56 : 0.48), startSec + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startSec);
    osc.stop(startSec + 0.26);
  }

  const snareTrigger = isIndian
    ? stepIdx === 4 || stepIdx === 12 || stepIdx === 14
    : stepIdx === 4 || stepIdx === 12;

  if (snareTrigger) {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isIndian ? 1200 : 1850, startSec);
    filter.Q.setValueAtTime(1.1, startSec);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startSec);
    gain.gain.linearRampToValueAtTime(drumLevel * 0.24, startSec + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.14);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startSec);
    noise.stop(startSec + 0.15);
  }

  if (stepIdx % 2 === 0 || (isIndian && stepIdx % 4 === 3)) {
    const hat = ctx.createBufferSource();
    hat.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, startSec);
    const gain = ctx.createGain();
    const hatAmp = stepIdx % 4 === 2 ? 0.095 : 0.055;
    gain.gain.setValueAtTime(0.0001, startSec);
    gain.gain.linearRampToValueAtTime(drumLevel * hatAmp, startSec + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.045);
    hat.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    hat.start(startSec);
    hat.stop(startSec + 0.055);
  }
}

export async function renderMusicArrangementToWav(
  spec: MusicArrangementSpec,
  durationSec: number,
  levels: MusicStemLevels
): Promise<{ wavBlob: Blob; audioBuffer: AudioBuffer; peakTimeline: number[] }> {
  const sampleRate = 44100;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const ctx = new OfflineAudioContext(2, totalSamples, sampleRate);

  const masterGain = ctx.createGain();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, 0);
  compressor.knee.setValueAtTime(14, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.attack.setValueAtTime(0.005, 0);
  compressor.release.setValueAtTime(0.18, 0);

  masterGain.connect(compressor);
  compressor.connect(ctx.destination);

  masterGain.gain.setValueAtTime(0.001, 0);
  masterGain.gain.linearRampToValueAtTime(0.9, 0.35);
  masterGain.gain.setValueAtTime(0.9, Math.max(0.4, durationSec - 1.2));
  masterGain.gain.linearRampToValueAtTime(0.0001, durationSec);

  const stereoPannerLead = ctx.createStereoPanner();
  stereoPannerLead.pan.setValueAtTime(-0.14, 0);
  stereoPannerLead.connect(masterGain);

  const stereoPannerPad = ctx.createStereoPanner();
  stereoPannerPad.pan.setValueAtTime(0.14, 0);
  stereoPannerPad.connect(masterGain);

  const noiseBuf = createNoiseBuffer(ctx, 0.25);

  const bpm = Math.max(60, Math.min(155, spec.bpm || 90));
  const stepDur = 60 / bpm / 4; // 16th-note duration
  const barDur = stepDur * 16;
  const totalBars = Math.max(1, Math.ceil(durationSec / barDur));

  for (let bar = 0; bar < totalBars; bar++) {
    const barStart = bar * barDur;
    if (barStart >= durationSec - 0.1) break;

    const chordOffset = spec.chordRoots[bar % spec.chordRoots.length] ?? 0;
    const chordRootMidi = spec.rootMidi + chordOffset;

    // 1. Warm Stereo Pad Chord across the full bar
    if (levels.chords > 0.01) {
      const thirdInterval = spec.scaleIntervals.includes(3) ? 3 : 4;
      const seventhInterval = spec.scaleIntervals.includes(11) ? 11 : 10;
      const chordIntervals = [0, thirdInterval, 7, seventhInterval];
      chordIntervals.forEach((semi, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(midiToFreq(chordRootMidi + 12 + semi), barStart);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, barStart);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1450, barStart);

        const dur = Math.min(barDur, durationSec - barStart);
        env.gain.setValueAtTime(0.0001, barStart);
        env.gain.linearRampToValueAtTime(levels.chords * 0.075, barStart + Math.min(0.35, dur * 0.25));
        env.gain.setValueAtTime(levels.chords * 0.068, Math.max(barStart + 0.36, barStart + dur - 0.25));
        env.gain.linearRampToValueAtTime(0.0001, barStart + dur);

        osc.connect(filter);
        filter.connect(env);
        env.connect(stereoPannerPad);
        osc.start(barStart);
        osc.stop(barStart + dur + 0.03);
      });
    }

    // 2. 16-Step Melody, Bass, and Drum Groove
    for (let step = 0; step < 16; step++) {
      const stepTime = barStart + step * stepDur;
      if (stepTime >= durationSec - 0.08) break;

      const melDeg = spec.melodySteps[step % spec.melodySteps.length] ?? -1;
      if (melDeg >= 0) {
        const melMidi = getExtendedScaleMidi(
          spec.rootMidi + Math.round(chordOffset * 0.25),
          spec.scaleIntervals,
          melDeg
        );
        triggerLeadVoice(
          ctx,
          stereoPannerLead,
          spec.leadSynth,
          midiToFreq(melMidi),
          stepTime,
          stepDur * 1.9,
          levels.melody
        );
      }

      const bassDeg = spec.bassSteps[step % spec.bassSteps.length] ?? -1;
      if (bassDeg >= 0 && levels.bass > 0.01) {
        const bassMidi =
          chordRootMidi - 12 + (bassDeg === 1 ? 7 : bassDeg === 2 ? 12 : 0);
        const bassOsc = ctx.createOscillator();
        const bassFilter = ctx.createBiquadFilter();
        const bassEnv = ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(midiToFreq(bassMidi), stepTime);
        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(360, stepTime);
        const bassDur = Math.min(stepDur * 1.8, durationSec - stepTime);
        bassEnv.gain.setValueAtTime(0.0001, stepTime);
        bassEnv.gain.linearRampToValueAtTime(levels.bass * 0.34, stepTime + 0.012);
        bassEnv.gain.exponentialRampToValueAtTime(0.0001, stepTime + bassDur);
        bassOsc.connect(bassFilter);
        bassFilter.connect(bassEnv);
        bassEnv.connect(masterGain);
        bassOsc.start(stepTime);
        bassOsc.stop(stepTime + bassDur + 0.03);
      }

      triggerDrumStep(ctx, masterGain, noiseBuf, spec.drumStyle, step, stepTime, levels.drums);
    }
  }

  const audioBuffer = await ctx.startRendering();
  const wavBlob = encodeStereoAudioBufferToWav(audioBuffer);

  // Build 12-fps normalized energy timeline for animated visualizer sync
  const left = audioBuffer.getChannelData(0);
  const fps = 12;
  const bucketSize = Math.max(1, Math.floor(sampleRate / fps));
  const peakTimeline: number[] = [];
  for (let i = 0; i < left.length; i += bucketSize) {
    let maxAmp = 0;
    const end = Math.min(left.length, i + bucketSize);
    for (let j = i; j < end; j += 16) {
      const a = Math.abs(left[j]);
      if (a > maxAmp) maxAmp = a;
    }
    peakTimeline.push(Math.min(1, maxAmp * 1.6));
  }

  return { wavBlob, audioBuffer, peakTimeline };
}

export function getMusicCanvasSize(aspect: MusicAspectRatio): { width: number; height: number } {
  if (aspect === '9:16') return { width: 720, height: 1280 };
  if (aspect === '1:1') return { width: 1080, height: 1080 };
  return { width: 1280, height: 720 };
}

export function renderMusicVisualizerFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    spec: MusicArrangementSpec;
    themeId: MusicVisualizerThemeId;
    currentSec: number;
    durationSec: number;
    energyLevel: number;
  }
) {
  const { spec, themeId, currentSec, durationSec, energyLevel } = options;
  const palettes: Record<
    MusicVisualizerThemeId,
    { bgA: string; bgB: string; accent: string; glow: string; barA: string; barB: string }
  > = {
    'midnight-vinyl': {
      bgA: '#090E2B',
      bgB: '#1E1B4B',
      accent: '#818CF8',
      glow: 'rgba(99, 102, 241, 0.35)',
      barA: '#60A5FA',
      barB: '#A78BFA',
    },
    'saffron-raga': {
      bgA: '#1C100B',
      bgB: '#451A03',
      accent: '#FBBF24',
      glow: 'rgba(245, 158, 11, 0.35)',
      barA: '#F59E0B',
      barB: '#FB7185',
    },
    'neon-pulse': {
      bgA: '#09091A',
      bgB: '#3B0764',
      accent: '#F472B6',
      glow: 'rgba(236, 72, 153, 0.35)',
      barA: '#22D3EE',
      barB: '#E879F9',
    },
  };
  const pal = palettes[themeId];
  const minDim = Math.min(width, height);

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, pal.bgA);
  grad.addColorStop(1, pal.bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const beatPhase = (currentSec * (spec.bpm / 60)) % 1;
  const pulse = 0.85 + Math.sin(beatPhase * Math.PI * 2) * 0.08 + energyLevel * 0.16;

  // Ambient center glow
  const glowGrad = ctx.createRadialGradient(
    width / 2,
    height * 0.44,
    minDim * 0.04,
    width / 2,
    height * 0.44,
    minDim * 0.48 * pulse
  );
  glowGrad.addColorStop(0, pal.glow);
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  // Rotating vinyl record emblem
  const discX = width / 2;
  const discY = height * (height > width ? 0.36 : 0.4);
  const discR = minDim * 0.17 * (0.95 + energyLevel * 0.07);

  ctx.save();
  ctx.translate(discX, discY);
  ctx.rotate(currentSec * 1.1);

  ctx.beginPath();
  ctx.arc(0, 0, discR, 0, Math.PI * 2);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = Math.max(3, minDim * 0.006);
  ctx.strokeStyle = pal.accent;
  ctx.stroke();

  // Vinyl grooves
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  for (let r = 0.45; r <= 0.85; r += 0.14) {
    ctx.beginPath();
    ctx.arc(0, 0, discR * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center label
  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = pal.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = pal.bgA;
  ctx.fill();
  ctx.restore();

  // Animated 32-bar equalizer spectrum
  const barCount = 32;
  const eqWidth = width * 0.78;
  const startX = (width - eqWidth) / 2;
  const barGap = eqWidth / barCount;
  const baseY = height * (height > width ? 0.68 : 0.74);
  const maxBarH = minDim * 0.15;

  for (let i = 0; i < barCount; i++) {
    const wave =
      0.35 +
      0.45 * Math.abs(Math.sin(currentSec * 5.2 + i * 0.45)) +
      0.2 * Math.abs(Math.cos(currentSec * 3.1 - i * 0.28));
    const h = Math.max(8, maxBarH * wave * (0.55 + energyLevel * 0.85));
    const bx = startX + i * barGap + barGap * 0.18;
    const bw = Math.max(4, barGap * 0.64);

    const barGrad = ctx.createLinearGradient(0, baseY - h, 0, baseY);
    barGrad.addColorStop(0, pal.barA);
    barGrad.addColorStop(1, pal.barB);
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(bx, baseY - h, bw, h, bw / 2);
    ctx.fill();
  }

  // Track title & metadata
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(minDim * 0.046)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(spec.trackTitle.slice(0, 44), width / 2, baseY + minDim * 0.09, width * 0.86);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
  ctx.font = `600 ${Math.round(minDim * 0.026)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(
    `${spec.musicalKey} · ${spec.bpm} BPM · ${spec.moodSummary.slice(0, 56)}`,
    width / 2,
    baseY + minDim * 0.14,
    width * 0.86
  );

  // Clean progress bar at bottom
  const progW = width * 0.72;
  const progX = (width - progW) / 2;
  const progY = height - minDim * 0.06;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(progX, progY, progW, 6, 3);
  ctx.fill();

  const ratio = durationSec > 0 ? Math.min(1, Math.max(0, currentSec / durationSec)) : 0;
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.roundRect(progX, progY, Math.max(6, progW * ratio), 6, 3);
  ctx.fill();
}

export async function exportMusicVisualizerMp4(options: {
  spec: MusicArrangementSpec;
  audioBuffer: AudioBuffer;
  peakTimeline: number[];
  aspectRatio: MusicAspectRatio;
  themeId: MusicVisualizerThemeId;
  onProgress?: (pct: number) => void;
}): Promise<{ blob: Blob; ext: 'mp4' | 'webm' }> {
  const { spec, audioBuffer, peakTimeline, aspectRatio, themeId, onProgress } = options;
  const { width, height } = getMusicCanvasSize(aspectRatio);
  const fps = 24;
  const durationSec = Math.max(1, audioBuffer.duration);
  const totalFrames = Math.ceil(durationSec * fps);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize canvas renderer.');

  const supportsWebCodecs =
    typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined';

  if (supportsWebCodecs) {
    try {
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: {
          codec: 'avc',
          width,
          height,
        },
        audio: {
          codec: 'aac',
          sampleRate: audioBuffer.sampleRate,
          numberOfChannels: 2,
        },
        fastStart: 'in-memory',
      });

      const videoEncoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => console.error(err),
      });

      videoEncoder.configure({
        codec: 'avc1.42001f',
        width,
        height,
        bitrate: 2_200_000,
        framerate: fps,
      });

      const audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => console.error(err),
      });

      audioEncoder.configure({
        codec: 'mp4a.40.2',
        sampleRate: audioBuffer.sampleRate,
        numberOfChannels: 2,
        bitrate: 128_000,
      });

      // Encode stereo audio in 1024-sample AudioData frames
      const sampleRate = audioBuffer.sampleRate;
      const ch0 = audioBuffer.getChannelData(0);
      const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
      const chunkLen = 1024;
      for (let i = 0; i < audioBuffer.length; i += chunkLen) {
        const frames = Math.min(chunkLen, audioBuffer.length - i);
        const planar = new Float32Array(frames * 2);
        planar.set(ch0.subarray(i, i + frames), 0);
        planar.set(ch1.subarray(i, i + frames), frames);
        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: frames,
          numberOfChannels: 2,
          timestamp: Math.round((i / sampleRate) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();
      }
      await audioEncoder.flush();

      // Encode video frames
      for (let f = 0; f < totalFrames; f++) {
        const t = f / fps;
        const timelineIdx = Math.min(peakTimeline.length - 1, Math.floor(t * 12));
        const energyLevel = peakTimeline[timelineIdx] ?? 0.4;
        renderMusicVisualizerFrame(ctx, width, height, {
          spec,
          themeId,
          currentSec: t,
          durationSec,
          energyLevel,
        });

        const frame = new VideoFrame(canvas, {
          timestamp: Math.round((f / fps) * 1_000_000),
          duration: Math.round((1 / fps) * 1_000_000),
        });
        videoEncoder.encode(frame, { keyFrame: f % (fps * 2) === 0 });
        frame.close();

        if (f % 8 === 0) {
          onProgress?.(Math.min(95, Math.round((f / totalFrames) * 95)));
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      await videoEncoder.flush();
      muxer.finalize();
      onProgress?.(100);
      return {
        blob: new Blob([target.buffer], { type: 'video/mp4' }),
        ext: 'mp4',
      };
    } catch {
      // Fall back cleanly to MediaRecorder if hardware codec rejects configuration
    }
  }

  // Fallback: MediaRecorder with live AudioContext destination + canvas stream
  const liveCtx = new AudioContext({ sampleRate: audioBuffer.sampleRate });
  const dest = liveCtx.createMediaStreamDestination();
  const src = liveCtx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(dest);

  const canvasStream = canvas.captureStream(fps);
  const combined = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
    ? 'video/webm;codecs=vp8,opus'
    : 'video/webm';
  const recorder = new MediaRecorder(combined, { mimeType });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise((resolve, reject) => {
    let rafId = 0;
    const startMs = performance.now();
    recorder.onerror = () => {
      cancelAnimationFrame(rafId);
      void liveCtx.close();
      reject(new Error('MediaRecorder export failed.'));
    };
    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      void liveCtx.close();
      onProgress?.(100);
      resolve({ blob: new Blob(chunks, { type: mimeType }), ext: 'webm' });
    };

    const drawLoop = () => {
      const elapsed = (performance.now() - startMs) / 1000;
      const idx = Math.min(peakTimeline.length - 1, Math.floor(elapsed * 12));
      renderMusicVisualizerFrame(ctx, width, height, {
        spec,
        themeId,
        currentSec: Math.min(durationSec, elapsed),
        durationSec,
        energyLevel: peakTimeline[idx] ?? 0.4,
      });
      onProgress?.(Math.min(95, Math.round((elapsed / durationSec) * 95)));
      if (elapsed < durationSec) {
        rafId = requestAnimationFrame(drawLoop);
      } else {
        if (recorder.state === 'recording') recorder.stop();
      }
    };

    recorder.start(200);
    src.start(0);
    drawLoop();
  });
}
