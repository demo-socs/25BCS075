/**
 * Offline synthesized sound effects using Web Audio API
 * + gentle spoken time narration using Speech Synthesis API.
 */
import { timeToWords } from './timeHelpers';

let audioCtx = null;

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
    const ctx = getCtx();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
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
  if (!enabled) return;
  playTone({ freq: 820, slideTo: 500, duration: 0.04, type: 'triangle', volume: 0.06 });
}

export function playTap(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 520, slideTo: 620, duration: 0.06, type: 'sine', volume: 0.08 });
}

export function playCorrect(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 523.25, duration: 0.14, type: 'triangle', volume: 0.14, delay: 0 });
  playTone({ freq: 659.25, duration: 0.14, type: 'triangle', volume: 0.14, delay: 0.08 });
  playTone({ freq: 783.99, duration: 0.22, type: 'triangle', volume: 0.15, delay: 0.16 });
}

export function playWrong(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 310, slideTo: 240, duration: 0.16, type: 'sine', volume: 0.12, delay: 0 });
  playTone({ freq: 240, slideTo: 190, duration: 0.18, type: 'sine', volume: 0.1, delay: 0.12 });
}

export function playFanfare(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone({ freq, duration: i === notes.length - 1 ? 0.36 : 0.14, type: 'triangle', volume: 0.14, delay: i * 0.09 });
  });
}

export function speakTime(hour, minute, period = null, enabled = true) {
  if (!enabled) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const words = timeToWords(hour, minute);
    const phrase = period ? `It is ${words} in the ${period === 'AM' ? 'morning' : 'afternoon'}` : `It is ${words}`;
    const utter = new SpeechSynthesisUtterance(
      period
        ? `It is ${words}, ${period}`
        : `It is ${words}`
    );
    utter.rate = 0.92;
    utter.pitch = 1.1;
    utter.lang = 'en-US';
    void phrase;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful fallback when TTS is unavailable
  }
}

export function speakText(text, enabled = true) {
  if (!enabled || !text) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.pitch = 1.05;
    utter.lang = 'en-US';
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful fallback
  }
}
