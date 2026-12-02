import { TonePreset } from '../types/pos';

let activeToneAudio: HTMLAudioElement | null = null;
let activeToneCtx: AudioContext | null = null;
let activeToneOsc: OscillatorNode | null = null;
let activeToneTimeout: ReturnType<typeof setTimeout> | null = null;

export function stopOrderTone(): void {
  if (activeToneTimeout) {
    clearTimeout(activeToneTimeout);
    activeToneTimeout = null;
  }
  if (activeToneAudio) {
    try {
      activeToneAudio.pause();
      activeToneAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeToneAudio = null;
  }
  if (activeToneOsc) {
    try {
      activeToneOsc.stop();
      activeToneOsc.disconnect();
    } catch {
      // ignore
    }
    activeToneOsc = null;
  }
  if (activeToneCtx) {
    try {
      void activeToneCtx.close();
    } catch {
      // ignore
    }
    activeToneCtx = null;
  }
}

export function playOrderTone(preset: TonePreset, customAudioData?: string): void {
  stopOrderTone();
  if (preset === 'custom' && customAudioData) {
    try {
      const audio = new Audio(customAudioData);
      activeToneAudio = audio;
      audio.onended = () => {
        if (activeToneAudio === audio) activeToneAudio = null;
      };
      audio.play().catch(() => {});
      return;
    } catch {
      // fallback to synthesized tone
    }
  }
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    activeToneCtx = ctx;
    activeToneOsc = osc;
    osc.type = preset === 'bell' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(preset === 'bell' ? 880 : 660, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
    activeToneTimeout = setTimeout(() => {
      stopOrderTone();
    }, 400);
  } catch {
    // ignore WebAudio failures
  }
}
