// Trainer-Ausgabe: Sprachansagen, Signaltöne, Vibration, Bildschirm wach halten.
import { get } from './store.js';

let audioCtx = null;
let voices = [];
let wakeLock = null;

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('de'));
}
if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export const germanVoices = () => voices;

/** Muss aus einem Tipp/Klick heraus aufgerufen werden (iOS/Android-Vorgabe). */
export function unlock() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { /* kein Audio */ }
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance('');
    u.volume = 0;
    speechSynthesis.speak(u);
  }
}

export function say(text, { interrupt = false } = {}) {
  const s = get().settings;
  if (!s.voice || !('speechSynthesis' in window) || !text) return;
  if (interrupt) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  u.rate = s.voiceRate || 1;
  const v = voices.find((x) => x.name === s.voiceName) || voices.find((x) => x.localService) || voices[0];
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export function stopSpeech() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

export function beep({ freq = 880, ms = 150, times = 1, gap = 120 } = {}) {
  if (!get().settings.beep || !audioCtx) return;
  for (let i = 0; i < times; i++) {
    const t = audioCtx.currentTime + (i * (ms + gap)) / 1000;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    o.type = 'sine';
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + ms / 1000 + 0.05);
  }
}

export function vibrate(pattern = 200) {
  if (get().settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
}

export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { /* nicht unterstützt */ }
}

// Wake-Lock geht beim App-Wechsel verloren → beim Zurückkommen erneuern
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (wakeLock === null || wakeLock.released) && document.body.classList.contains('in-workout')) {
    keepAwake(true);
  }
});

/** Zahl als gesprochenes Gewicht, z. B. 16 → „16 Kilo“. */
export const kiloText = (w) => (w ? `${String(w).replace('.', ',')} Kilo` : '');
