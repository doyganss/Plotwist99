/**
 * Efek Suara Sintetis Ringan berbasis Web Audio API (Tanpa file aset eksternal, bebas error 404).
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, durationSec, type = 'sine', volume = 0.08, delaySec = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startAt = ctx.currentTime + delaySec;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);

    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startAt);
    osc.stop(startAt + durationSec);
  } catch {
    // Abaikan dengan aman bila browser membatasi autoplay audio
  }
}

export function playSfx(name, enabled = true) {
  if (!enabled) return;

  switch (name) {
    case 'dice':
      playTone(260, 0.06, 'triangle', 0.06, 0);
      playTone(340, 0.06, 'triangle', 0.06, 0.08);
      playTone(420, 0.07, 'triangle', 0.07, 0.16);
      break;
    case 'step':
      playTone(520, 0.06, 'sine', 0.07, 0);
      break;
    case 'blocked':
      playTone(220, 0.12, 'sawtooth', 0.05, 0);
      playTone(180, 0.16, 'sawtooth', 0.05, 0.12);
      break;
    case 'checkpoint':
      playTone(587.33, 0.1, 'triangle', 0.08, 0);
      playTone(880, 0.2, 'triangle', 0.09, 0.1);
      break;
    case 'ladder':
      playTone(440, 0.09, 'sine', 0.08, 0);
      playTone(554.37, 0.09, 'sine', 0.08, 0.09);
      playTone(659.25, 0.11, 'sine', 0.09, 0.18);
      playTone(880, 0.22, 'sine', 0.1, 0.28);
      break;
    case 'rope':
      playTone(660, 0.1, 'triangle', 0.08, 0);
      playTone(520, 0.1, 'triangle', 0.08, 0.1);
      playTone(390, 0.12, 'triangle', 0.08, 0.2);
      playTone(280, 0.2, 'triangle', 0.08, 0.32);
      break;
    case 'kick':
      playTone(160, 0.14, 'square', 0.07, 0);
      playTone(115, 0.2, 'sawtooth', 0.07, 0.1);
      break;
    case 'card':
      playTone(640, 0.08, 'sine', 0.07, 0);
      playTone(780, 0.14, 'sine', 0.08, 0.08);
      break;
    case 'win':
      playTone(523.25, 0.12, 'triangle', 0.1, 0);
      playTone(659.25, 0.12, 'triangle', 0.1, 0.13);
      playTone(783.99, 0.12, 'triangle', 0.1, 0.26);
      playTone(1046.5, 0.38, 'triangle', 0.12, 0.4);
      break;
    default:
      break;
  }
}
