/**
 * Offline synthesized sound effects (Web Audio API) + gentle voice assistance
 * (Speech Synthesis API) with master volume and mute controls.
 * All learning features remain fully usable when audio or TTS is unavailable.
 */
import { timeToWords } from './timeHelpers';

let audioCtx = null;
let masterVolume = 0.8; // 0.0 to 1.0
let masterEnabled = true;
let voiceEnabled = true;

export function setAudioConfig({ enabled = true, volume = 0.8, voice = true } = {}) {
  masterEnabled = Boolean(enabled);
  masterVolume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.8));
  voiceEnabled = Boolean(voice);
  if (!masterEnabled || !voiceEnabled) {
    stopSpeech();
  }
}

export function stopSpeech() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Silently ignore on unsupported devices
  }
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, duration = 0.12, type = 'sine', volume = 0.12, delay = 0, slideTo = null }) {
  try {
    if (!masterEnabled || masterVolume <= 0) return;
    const ctx = getCtx();
    if (!ctx) return;
    const scaled = Math.max(0.001, volume * masterVolume);
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(scaled, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Audio silently skipped on restricted devices
  }
}

export function playTick(enabled = true) {
  if (!enabled || !masterEnabled) return;
  playTone({ freq: 820, slideTo: 500, duration: 0.04, type: 'triangle', volume: 0.07 });
}

export function playTap(enabled = true) {
  if (!enabled || !masterEnabled) return;
  playTone({ freq: 520, slideTo: 620, duration: 0.06, type: 'sine', volume: 0.09 });
}

/** Cheerful 3-note ascending chime for correct answers. */
export function playCorrect(enabled = true) {
  if (!enabled || !masterEnabled) return;
  playTone({ freq: 523.25, duration: 0.14, type: 'triangle', volume: 0.16, delay: 0 });
  playTone({ freq: 659.25, duration: 0.14, type: 'triangle', volume: 0.16, delay: 0.08 });
  playTone({ freq: 783.99, duration: 0.24, type: 'triangle', volume: 0.18, delay: 0.16 });
}

/** Gentle, encouraging two-note retry boop for incorrect answers. */
export function playWrong(enabled = true) {
  if (!enabled || !masterEnabled) return;
  playTone({ freq: 310, slideTo: 245, duration: 0.16, type: 'sine', volume: 0.14, delay: 0 });
  playTone({ freq: 245, slideTo: 195, duration: 0.18, type: 'sine', volume: 0.12, delay: 0.12 });
}

/** Celebratory fanfare for unlocked badges & finished levels. */
export function playFanfare(enabled = true) {
  if (!enabled || !masterEnabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === notes.length - 1 ? 0.38 : 0.14,
      type: 'triangle',
      volume: 0.16,
      delay: i * 0.09,
    });
  });
}

/** Speaks any clock time aloud using Speech Synthesis. */
export function speakTime(hour, minute, period = null, enabled = true) {
  if (!enabled || !masterEnabled || !voiceEnabled) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const words = timeToWords(hour, minute);
    const phrase = period ? `It is ${words}, ${period}` : `It is ${words}`;
    const utter = new SpeechSynthesisUtterance(phrase);
    utter.rate = 0.92;
    utter.pitch = 1.08;
    utter.volume = masterVolume;
    utter.lang = 'en-US';
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful offline fallback
  }
}

/** Reads lesson instructions, quiz questions, or hints aloud. */
export function speakText(text, enabled = true) {
  if (!enabled || !masterEnabled || !voiceEnabled || !text) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.rate = 0.94;
    utter.pitch = 1.05;
    utter.volume = masterVolume;
    utter.lang = 'en-US';
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful offline fallback
  }
}
