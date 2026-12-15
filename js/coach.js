// Trainer-Ausgabe: Sprachansagen, Signaltöne, Vibration, Bildschirm wach halten.
import { get } from './store.js';

let audioCtx = null;
let wakeLock = null;
const hasSpeech = () => 'speechSynthesis' in window;

// ---------------- Stimmen ----------------

// Spaß- und Effektstimmen (macOS/iOS), die für Ansagen nicht taugen
const NOVELTY = /\b(grandma|grandpa|oma|opa|eddy|flo|reed|rocko|sandy|shelley|albert|bad news|good news|bells|bubbles|jester|organ|superstar|trinoids|whisper|wobble|zarvox|boing|cellos|hysterical|junior|ralph|fred|kathy)\b|eloquence/i;
const GOOD_NAMES = /\b(anna|helena|martin)\b/i;

/** Qualitätsstufe einer Stimme: 4 Premium · 3 Erweitert · 2 Neural/Online · 1 Google · 0 Standard. */
export function voiceTier(v) {
  const id = `${v.name} ${v.voiceURI || ''}`.toLowerCase();
  if (id.includes('premium')) return 4;
  if (/enhanced|erweitert|verbessert/.test(id)) return 3;
  if (/neural|natural|online/.test(id)) return 2;
  if (id.includes('google')) return 1;
  return 0;
}

// Online-Stimmen (localService === false, z. B. „Google Deutsch“ in Chrome oder „… Online (Natural)“ in Edge)
// schicken den Ansagetext an den Cloud-Dienst des Anbieters. Deshalb stehen lokale Stimmen immer vorne
// und nur sie werden automatisch gewählt. Online-Stimmen gibt es nur, wenn man sie ausdrücklich auswählt.
export const isOnline = (v) => v.localService === false;

const voiceScore = (v) =>
  (isOnline(v) ? -1000 : 0)
  + voiceTier(v) * 100 + (GOOD_NAMES.test(v.name) ? 20 : 0) + (/^de[-_]de/i.test(v.lang) ? 5 : 0)
  + (/compact/i.test(v.voiceURI || '') ? 0 : 2); // „compact“ ist die einfachste Fassung

const REGION = { at: 'Österreich', ch: 'Schweiz', be: 'Belgien', lu: 'Luxemburg', li: 'Liechtenstein' };
const region = (v) => REGION[v.lang?.slice(3, 5).toLowerCase()] || '';
/** Angezeigter Name ohne Qualitätszusatz, z. B. „Anna“. */
const baseName = (v) =>
  v.name.replace(/\s*\(.*\)\s*/g, ' ').replace(/\b(premium|enhanced|erweitert|verbessert)\b/gi, '').replace(/\s+/g, ' ').trim() || v.name;

let voices = []; // deutsche Stimmen, beste zuerst
const listeners = new Set();

function loadVoices() {
  if (!hasSpeech()) return;
  const all = speechSynthesis.getVoices() || [];
  const de = all.filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('de') && !NOVELTY.test(`${v.name} ${v.voiceURI || ''}`));
  // gleiche Stimme nicht doppelt aufführen: pro angezeigtem Namen nur die beste Fassung
  // (iOS meldet z. B. dreimal „Anna“, die für Web-Apps gleich klingen)
  const seen = new Set();
  const next = de.sort((a, b) => voiceScore(b) - voiceScore(a))
    .filter((v) => { const k = `${baseName(v)}|${region(v)}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const changed = next.length !== voices.length || next.some((v, i) => v !== voices[i]);
  voices = next;
  if (changed) listeners.forEach((fn) => fn(voices));
}

if (hasSpeech()) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  // iOS liefert die Liste oft erst verzögert – ein paar Mal nachfragen
  [250, 800, 2000, 4000].forEach((ms) => setTimeout(() => { if (!voices.length) loadVoices(); }, ms));
}

export const germanVoices = () => voices;
/** Wird aufgerufen, sobald sich die Stimmenliste ändert (z. B. verspätet auf iOS). */
export const onVoices = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const voiceId = (v) => v.voiceURI || v.name;
export const hasGoodVoice = () => voices.some((v) => voiceTier(v) >= 3);

const TIER_LABEL = ['', 'Google', 'Neural', 'Erweitert', 'Premium'];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Lesbare Bezeichnung, z. B. „Anna (Premium) – empfohlen“. HTML-sicher, weil sie per innerHTML erscheint. */
export function voiceLabel(v, recommended = false) {
  const tier = TIER_LABEL[voiceTier(v)];
  const tags = [isOnline(v) ? 'Online' : tier, region(v)].filter(Boolean);
  return esc(`${baseName(v)}${tags.length ? ` (${tags.join(', ')})` : ''}${recommended ? ' – empfohlen' : ''}`);
}

function currentVoice() {
  const want = get().settings.voiceName;
  // Automatisch nur lokale Stimmen; ohne lokale deutsche Stimme entscheidet der Browser selbst
  return (want && voices.find((v) => voiceId(v) === want || v.name === want)) || voices.find((v) => !isOnline(v)) || null;
}

// ---------------- Sprechen ----------------

/** Macht Text vorlesbar: keine Abkürzungen, Sonderzeichen oder Klammern. */
export function speakable(text) {
  return String(text)
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\bGet-ups?\b/gi, 'Get app')
    .replace(/\bSquats\b/g, 'Skwotts')
    .replace(/\bSquat\b/g, 'Skwott')
    .replace(/\bKettlebell(s?)\b/g, 'Kettelbell$1')
    .replace(/\bWdh\./g, 'Wiederholungen')
    .replace(/(\d)\s?kg\b/g, '$1 Kilo')
    .replace(/(\d)\s?°/g, '$1 Grad')
    .replace(/(\d)\s?s\b/g, '$1 Sekunden')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s*[·•|]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ' ')
    .replace(/\s*&\s*/g, ' und ')
    .replace(/[„“”"‚‘’»«›‹]/g, '')
    .replace(/(\p{L})-(\p{L})/gu, '$1 $2')
    .replace(/\s+([,.!?:;])/g, '$1')
    .replace(/([,:;])\s*([.!?])/g, '$2')
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Teilt in kurze Sätze – jeder wird eine eigene Ansage, das ergibt natürliche Pausen. */
const chunks = (text) => speakable(text).split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);

let buffer = [];
let flushTimer = null;

function speakChunk(text) {
  const s = get().settings;
  const u = new SpeechSynthesisUtterance(text);
  const v = currentVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'de-DE';
  u.rate = s.voiceRate || 0.95;
  u.pitch = 1;
  speechSynthesis.speak(u);
}

function flush() {
  flushTimer = null;
  buffer.splice(0).forEach(speakChunk);
}

/**
 * Spricht einen Text. interrupt: laufende Ansage abbrechen.
 * ifIdle: nur sprechen, wenn gerade nichts gesagt wird (für Nebenhinweise).
 */
export function say(text, { interrupt = false, ifIdle = false } = {}) {
  const s = get().settings;
  if (!s.voice || !hasSpeech() || !text) return;
  if (!voices.length) loadVoices();
  if (ifIdle && (speechSynthesis.speaking || speechSynthesis.pending || buffer.length)) return;
  const parts = chunks(text);
  if (!parts.length) return;
  if (interrupt) {
    buffer = [];
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
      // Safari/Chrome verschlucken manchmal eine Ansage direkt nach cancel()
      clearTimeout(flushTimer);
      flushTimer = setTimeout(flush, 80);
    }
  }
  buffer.push(...parts);
  if (!flushTimer) flush();
}

export function stopSpeech() {
  buffer = [];
  clearTimeout(flushTimer);
  flushTimer = null;
  if (hasSpeech()) speechSynthesis.cancel();
}

/** Muss aus einem Tipp/Klick heraus aufgerufen werden (iOS/Android-Vorgabe). */
export function unlock() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { /* kein Audio */ }
  if (hasSpeech()) {
    if (!voices.length) loadVoices();
    if (!speechSynthesis.speaking) {
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  }
}

// ---------------- Formulierungshilfen ----------------

const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

/** Zahl als Wort (0–99), sonst Ziffern. fem: „eine“ statt „eins“. */
export function num(n, { fem = false } = {}) {
  if (!Number.isInteger(n) || n < 0 || n > 99) return String(n).replace('.', ',');
  if (n === 1) return fem ? 'eine' : 'eins';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10), o = n % 10;
  return o ? `${o === 1 ? 'ein' : ONES[o]}und${TENS[t]}` : TENS[t];
}

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** „sechzig Sekunden“ → „eine Minute“ usw. */
export function duration(sec) {
  if (sec === 60) return 'eine Minute';
  if (sec === 90) return 'anderthalb Minuten';
  if (sec >= 120 && sec % 60 === 0) return `${num(sec / 60)} Minuten`;
  return `${num(sec)} Sekunden`;
}

const lastPick = new Map();
/** Zufällige Variante, aber nie zweimal dieselbe hintereinander (je Schlüssel). */
export function vary(key, list) {
  if (list.length === 1) return list[0];
  const prev = lastPick.get(key);
  let i;
  do i = Math.floor(Math.random() * list.length); while (i === prev);
  lastPick.set(key, i);
  return list[i];
}

/** Gewicht gesprochen: meist „16 Kilo“, ab und zu „die Sechzehner“. */
export function weightPhrase(w) {
  if (!w) return '';
  if (Number.isInteger(w) && w >= 4 && w <= 48) return vary('weight', [`mit ${w} Kilo`, `mit ${w} Kilo`, `mit der ${cap(num(w))}er`]);
  return `mit ${String(w).replace('.', ',')} Kilo`;
}

/** Übungsname zum Vorlesen (Lautschrift aus `spoken`, sonst Name ohne Klammerzusatz). */
export const spokenName = (ex) => ex.spoken || speakable(ex.name);

/** Zahl + Übung, z. B. „zehn Swings“ oder „zehn Wiederholungen“. */
export function repsPhrase(ex, reps, perSide = false) {
  const what = reps === 1 ? 'eine Wiederholung' : `${num(reps)} ${ex.spokenPlural || 'Wiederholungen'}`;
  return `${what}${perSide ? ' pro Seite' : ''}`;
}

// ---------------- Töne, Vibration, Wake Lock ----------------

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
