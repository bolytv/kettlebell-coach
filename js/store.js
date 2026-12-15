// Lokale Datenspeicherung (bleibt nur auf diesem Gerät).
import { EX } from '../data/exercises.js';
import { PROGRAM } from '../data/programs.js';

const KEY = 'kettlebell-coach-v1';

const DEFAULT = {
  version: 1,
  profile: {
    onboarded: false,
    bells: [12, 16],
    days: [1, 3, 5], // 0 = So … 6 = Sa
    goals: ['technik'],
  },
  settings: {
    voice: true,
    voiceRate: 0.95,
    voiceName: '', // leer = automatisch beste deutsche Stimme
    voiceV: 2,
    beep: true,
    vibrate: true,
    cueTips: true,
    warmup: true,
  },
  activeProgram: 'grundlagen',
  progress: {}, // programId → { done: Anzahl absolvierter Einheiten, startedAt }
  ex: {}, // exerciseId → { weight, reps, emom, ladders, fails, level } (level: Stufe bei Körpergewicht-Übungen)
  history: [],
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    return normalize(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT);
  }
}

// ---------- Prüfen und Bereinigen ----------
// Gespeicherte und importierte Daten (Sicherungsdatei) werden nie ungeprüft übernommen:
// Die Ansichten setzen Werte per innerHTML ein. Eine manipulierte Datei darf deshalb
// weder HTML einschleusen noch die App durch falsche Typen lahmlegen.

const BAD_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
// Zeichen, mit denen sich HTML oder Attribute aufbrechen ließen. Kommen in echten Daten nicht vor.
const cleanStr = (v) => v.replace(/[<>"'`]/g, '').slice(0, 500);

/** Nur JSON-Grundtypen, Texte ohne HTML-Zeichen, begrenzte Tiefe, keine Prototyp-Schlüssel. */
function clean(v, depth = 0) {
  if (typeof v === 'string') return cleanStr(v);
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'boolean' || v === null) return v;
  if (!v || typeof v !== 'object' || depth >= 8) return undefined;
  if (Array.isArray(v)) return v.slice(0, 10000).map((x) => clean(x, depth + 1)).filter((x) => x !== undefined);
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    const key = cleanStr(k);
    if (BAD_KEYS.has(key)) continue;
    const c = clean(x, depth + 1);
    if (c !== undefined) out[key] = c;
  }
  return out;
}

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const numOr = (v, d, min = 0, max = Infinity) => (isNum(v) ? Math.min(max, Math.max(min, v)) : d);
const isWeight = (v) => isNum(v) && v > 0 && v <= 100;
const isLevel = (v, n = 20) => Number.isInteger(v) && v >= 0 && v < n;

/** Bringt beliebige (auch fremde) Daten in die erwartete Form. Unbekannte Felder bleiben erhalten. */
function normalize(input) {
  const s = clean(obj(input));
  const storedSettings = obj(s.settings);

  const profile = { ...DEFAULT.profile, ...obj(s.profile) };
  profile.onboarded = profile.onboarded === true;
  profile.bells = [...new Set(arr(profile.bells).filter(isWeight))];
  if (!profile.bells.length) profile.bells = [...DEFAULT.profile.bells];
  profile.days = [...new Set(arr(profile.days).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))];
  profile.goals = arr(profile.goals).filter((g) => typeof g === 'string');

  const settings = migrateSettings({ ...DEFAULT.settings, ...storedSettings }, storedSettings);
  for (const [k, d] of Object.entries(DEFAULT.settings)) if (typeof settings[k] !== typeof d) settings[k] = d;
  settings.voiceRate = numOr(settings.voiceRate, DEFAULT.settings.voiceRate, 0.5, 2);

  const progress = {};
  for (const [pid, p] of Object.entries(obj(s.progress))) {
    if (!Object.hasOwn(PROGRAM, pid)) continue;
    const o = obj(p);
    progress[pid] = { ...o, done: Math.floor(numOr(o.done, 0)), startedAt: typeof o.startedAt === 'string' ? o.startedAt : new Date().toISOString() };
  }

  const ex = {};
  for (const [id, e] of Object.entries(obj(s.ex))) {
    if (!Object.hasOwn(EX, id)) continue;
    const o = { ...obj(e) };
    for (const f of ['weight', 'reps', 'emom', 'ladders', 'fails']) if (f in o && !isNum(o[f])) delete o[f];
    // Zahlen begrenzen (echte Werte liegen weit darunter)
    if ('weight' in o) o.weight = numOr(o.weight, 0, 0, 100);
    for (const f of ['reps', 'emom', 'ladders']) if (f in o) o[f] = Math.round(numOr(o[f], 0, 0, 999));
    if ('fails' in o) o.fails = Math.round(numOr(o.fails, 0, 0, 99));
    // Stufe nur bei Stufen-Übungen und nur als gültiger Index
    if ('level' in o && !(EX[id].levels && isLevel(o.level, EX[id].levels.length))) delete o.level;
    ex[id] = o;
  }

  const history = arr(s.history).filter((h) => h && typeof h === 'object' && !Array.isArray(h)).map((h) => ({
    ...h,
    id: String(h.id ?? ''),
    date: typeof h.date === 'string' ? h.date : '',
    workoutName: typeof h.workoutName === 'string' ? h.workoutName : '',
    duration: numOr(h.duration, 0),
    volume: numOr(h.volume, 0),
    early: h.early === true,
    entries: arr(h.entries).filter((en) => en && typeof en === 'object' && !Array.isArray(en)).map((en) => {
      const o = { ...en, ex: typeof en.ex === 'string' ? en.ex : '' };
      if ('sets' in o) o.sets = arr(o.sets).filter(isNum);
      for (const f of ['weight', 'seconds']) if (f in o && !isNum(o[f])) delete o[f];
      if ('rating' in o && !['leicht', 'gut', 'schwer'].includes(o.rating)) delete o.rating;
      if ('level' in o && !isLevel(o.level, EX[o.ex]?.levels?.length ?? 0)) delete o.level;
      return o;
    }),
  }));

  return {
    ...structuredClone(DEFAULT),
    ...s,
    version: isNum(s.version) ? s.version : DEFAULT.version,
    profile,
    settings,
    activeProgram: Object.hasOwn(PROGRAM, s.activeProgram) ? s.activeProgram : DEFAULT.activeProgram,
    progress,
    ex,
    history,
  };
}

// Sprechtempo: altes Standardtempo 1,0 auf das natürlichere 0,95 umstellen (einmalig)
function migrateSettings(set, stored = {}) {
  if (!stored.voiceV) {
    if (stored.voiceRate === 1) set.voiceRate = 0.95;
    set.voiceV = 2;
  }
  return set;
}

// Erst hier laden: normalize() braucht die Hilfsfunktionen oben.
let state = load();

export const get = () => state;

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function update(fn) {
  fn(state);
  save();
}

export function replaceAll(newState) {
  state = normalize(newState);
  save();
}

export function resetAll() {
  state = structuredClone(DEFAULT);
  save();
}

// ---------- Kettlebells & Gewichte ----------

export const bells = () => [...state.profile.bells].sort((a, b) => a - b);

export function defaultWeight(exId) {
  const ex = EX[exId];
  const b = bells();
  if (!ex || ex.load === 'none' || ex.bodyweightStart || !b.length) return 0;
  if (ex.load === 'light') return b[0];
  if (ex.load === 'heavy') return b[b.length - 1];
  return b[Math.floor((b.length - 1) / 2)];
}

export const lightest = () => bells()[0] || 0;

export function nextBell(w, dir = 1) {
  const b = bells();
  if (dir > 0) return b.find((x) => x > w) ?? null;
  return [...b].reverse().find((x) => x < w) ?? null;
}

/** Zustand einer Übung (Gewicht, aktuelles Wiederholungsziel …), wird bei Bedarf angelegt. */
export function exState(exId) {
  if (!state.ex[exId]) state.ex[exId] = { weight: defaultWeight(exId), fails: 0 };
  const s = state.ex[exId];
  const bodyweight = s.weight === 0 && EX[exId]?.bodyweightStart; // bewusst ohne Kettlebell
  if (EX[exId]?.load !== 'none' && !bodyweight && (!s.weight || !state.profile.bells.includes(s.weight))) {
    // Kettlebell wurde entfernt → passende vorhandene wählen
    const b = bells();
    if (b.length) s.weight = b.reduce((best, x) => (Math.abs(x - s.weight) < Math.abs(best - s.weight) ? x : best), b[0]);
  }
  return s;
}

export function programProgress(pid) {
  if (!state.progress[pid]) state.progress[pid] = { done: 0, startedAt: new Date().toISOString() };
  return state.progress[pid];
}
