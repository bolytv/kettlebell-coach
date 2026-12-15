// Lokale Datenspeicherung (bleibt nur auf diesem Gerät).
import { EX } from '../data/exercises.js';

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
  ex: {}, // exerciseId → { weight, reps, emom, ladders, fails }
  history: [],
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const s = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT),
      ...s,
      profile: { ...DEFAULT.profile, ...s.profile },
      settings: migrateSettings({ ...DEFAULT.settings, ...s.settings }, s.settings),
    };
  } catch {
    return structuredClone(DEFAULT);
  }
}

// Sprechtempo: altes Standardtempo 1,0 auf das natürlichere 0,95 umstellen (einmalig)
function migrateSettings(set, stored = {}) {
  if (!stored.voiceV) {
    if (stored.voiceRate === 1) set.voiceRate = 0.95;
    set.voiceV = 2;
  }
  return set;
}

export const get = () => state;

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function update(fn) {
  fn(state);
  save();
}

export function replaceAll(newState) {
  state = { ...structuredClone(DEFAULT), ...newState };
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
  if (!ex || ex.load === 'none' || !b.length) return 0;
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
  if (EX[exId]?.load !== 'none' && (!s.weight || !state.profile.bells.includes(s.weight))) {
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
