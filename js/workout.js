// Wandelt einen Workout-Plan in eine lineare Abfolge von Schritten für den Trainer um
// und berechnet nach dem Training die Steigerungs-Vorschläge.
import { EX } from '../data/exercises.js';
import { WARMUP, COOLDOWN } from '../data/programs.js';
import { exState, lightest, nextBell, get } from './store.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Aktuelles Ziel (Wiederholungen / EMOM-Wdh. / Leitern) für einen Block. */
export function targetFor(block) {
  const s = exState(block.ex);
  if (block.type === 'sets') return clamp(s.reps ?? block.reps[0], block.reps[0], block.reps[1]);
  if (block.type === 'emom') return clamp(s.emom ?? block.reps[0], block.reps[0], block.reps[1]);
  if (block.type === 'ladder') return clamp(s.ladders ?? block.ladders[0], block.ladders[0], block.ladders[1]);
  return null;
}

export function weightFor(block, exId = block.ex) {
  if (EX[exId]?.load === 'none') return 0;
  if (block.light) return lightest();
  return exState(exId).weight;
}

function expandBlocks(blocks) {
  const out = [];
  const warm = get().settings.warmup;
  for (const b of blocks) {
    if (b.type === 'warmup') { if (warm) out.push(...WARMUP.map((x) => ({ ...x, section: 'Aufwärmen' }))); }
    else if (b.type === 'cooldown') out.push(...COOLDOWN.map((x) => ({ ...x, section: 'Cool-down' })));
    else out.push(b);
  }
  return out;
}

/**
 * Erzeugt die Schritte. Jeder Schritt:
 *  { kind:'work', mode:'reps'|'time', ex, reps, seconds, weight, side, setNo, setTotal, bi, label, note, section }
 *  { kind:'rest', seconds }
 */
export function buildSteps(workout) {
  const blocks = expandBlocks(workout.blocks);
  const steps = [];
  // Aufeinanderfolgende Pausen zusammenfassen (die längere zählt)
  const rest = (seconds) => {
    if (!(seconds > 0)) return;
    const last = steps[steps.length - 1];
    if (last?.kind === 'rest') last.seconds = Math.max(last.seconds, seconds);
    else steps.push({ kind: 'rest', seconds });
  };

  blocks.forEach((b, bi) => {
    const section = b.section || 'Training';
    const ex = b.ex && EX[b.ex];
    switch (b.type) {
      case 'sets': {
        const reps = targetFor(b);
        for (let i = 0; i < b.sets; i++) {
          steps.push({ kind: 'work', mode: 'reps', ex: b.ex, reps, target: reps, weight: weightFor(b), perSide: ex.unilateral,
            setNo: i + 1, setTotal: b.sets, bi, note: b.note, section });
          if (i < b.sets - 1) rest(b.rest);
        }
        rest(b.rest);
        break;
      }
      case 'ladder': {
        const n = targetFor(b);
        let setNo = 0;
        const total = n * b.rungs.length;
        for (let l = 0; l < n; l++) {
          b.rungs.forEach((r, ri) => {
            setNo++;
            steps.push({ kind: 'work', mode: 'reps', ex: b.ex, reps: r, weight: weightFor(b), perSide: ex.unilateral,
              setNo, setTotal: total, target: n, label: `Leiter ${l + 1}/${n} · Stufe ${r}`, bi, note: b.note, section,
              ladder: l + 1, ladders: n, rung: ri, rungs: b.rungs });
            if (ri < b.rungs.length - 1) rest(b.restRung);
          });
          rest(b.rest);
        }
        break;
      }
      case 'emom': {
        const reps = targetFor(b);
        for (let m = 0; m < b.minutes; m++) {
          steps.push({ kind: 'work', mode: 'time', ex: b.ex, seconds: 60, reps, target: reps, weight: weightFor(b), emom: true,
            setNo: m + 1, setTotal: b.minutes, label: `EMOM · Minute ${m + 1}/${b.minutes}`, bi, note: b.note, section });
        }
        break;
      }
      case 'interval': {
        for (let r = 0; r < b.rounds; r++) {
          const exId = b.exercises[r % b.exercises.length];
          const side = EX[exId].unilateral ? (Math.floor(r / b.exercises.length) % 2 ? 'rechts' : 'links') : null;
          steps.push({ kind: 'work', mode: 'time', ex: exId, seconds: b.work, weight: weightFor(b, exId), side,
            setNo: r + 1, setTotal: b.rounds, label: `${b.name} · Runde ${r + 1}/${b.rounds}`, bi, note: b.note, section,
            interval: b.name, work: b.work, pause: b.rest });
          if (r < b.rounds - 1) rest(b.rest);
        }
        rest(60);
        break;
      }
      case 'circuit': {
        for (let r = 0; r < b.rounds; r++) {
          b.items.forEach((it) => {
            const e = EX[it.ex];
            steps.push({ kind: 'work', mode: it.seconds ? 'time' : 'reps', ex: it.ex, reps: it.reps, seconds: it.seconds,
              weight: weightFor(b, it.ex), perSide: e.unilateral, setNo: r + 1, setTotal: b.rounds,
              label: `Zirkel · Runde ${r + 1}/${b.rounds}`, bi, note: b.note, section, flow: true });
          });
          if (r < b.rounds - 1) rest(b.rest);
        }
        rest(60);
        break;
      }
      case 'timed': {
        const rounds = b.rounds || 1;
        for (let r = 0; r < rounds; r++) {
          const sides = b.sides ? ['links', 'rechts'] : [null];
          sides.forEach((side, si) => {
            steps.push({ kind: 'work', mode: 'time', ex: b.ex, seconds: b.seconds, weight: weightFor(b), side,
              setNo: r + 1, setTotal: rounds, bi, note: b.note, section, light: b.light });
            if (b.rest && (si < sides.length - 1 || r < rounds - 1)) rest(b.rest);
          });
        }
        if (section === 'Training') rest(30);
        break;
      }
      case 'rest':
        rest(b.seconds);
        break;
    }
  });
  // keine Pause am Ende
  while (steps.length && steps[steps.length - 1].kind === 'rest') steps.pop();
  return { steps, blocks };
}

/** Grobe Dauer in Minuten. */
export function estimateMinutes(workout) {
  const { steps } = buildSteps(workout);
  const sec = steps.reduce((t, s) => {
    if (s.kind === 'rest' || s.mode === 'time') return t + s.seconds;
    const perRep = s.ex === 'getup' ? 40 : 3.5;
    return t + s.reps * perRep * (s.perSide ? 2 : 1) + 10;
  }, 0);
  return Math.max(5, Math.round(sec / 60 / 5) * 5);
}

/** Blöcke, die bewertet werden und eine Steigerung bekommen. */
export const PROGRESSIVE = ['sets', 'ladder', 'emom'];

/**
 * Steigerungs-Vorschläge nach dem Training (Doppel-Progression):
 * erst das Ziel (Wdh., EMOM-Wdh., Leitern) bis zum oberen Ende steigern,
 * dann die nächstschwerere Kettlebell und wieder unten beginnen.
 * results: [{ block, weight, done:[reps…], target, rating:'leicht'|'gut'|'schwer' }]
 */
export function suggestions(results) {
  const out = [];
  const seen = new Set();
  for (const r of results) {
    const b = r.block;
    if (!PROGRESSIVE.includes(b.type) || seen.has(b.ex)) continue;
    seen.add(b.ex);
    const ex = EX[b.ex];
    const field = b.type === 'sets' ? 'reps' : b.type === 'emom' ? 'emom' : 'ladders';
    const [lo, hi] = b.type === 'ladder' ? b.ladders : b.reps;
    const unit = field === 'ladders' ? 'Leitern' : field === 'emom' ? 'Wdh. pro Minute' : 'Wdh.';
    const allHit = b.type === 'sets' ? r.done.every((d) => d >= r.target) : true;
    const cur = { weight: r.weight, value: r.target };
    let next = { ...cur };
    let text = '';
    let fails = exState(b.ex).fails || 0;

    if (r.rating !== 'schwer' && allHit) {
      fails = 0;
      if (cur.value < hi) {
        next.value = Math.min(hi, cur.value + (r.rating === 'leicht' ? 2 : 1));
        text = `Nächstes Mal ${next.value} ${unit}.`;
      } else {
        const heavier = nextBell(cur.weight, 1);
        if (heavier && ex.load !== 'none') {
          next = { weight: heavier, value: lo };
          text = `Ziel erreicht! Weiter mit ${heavier} kg und ${lo} ${unit}.`;
        } else {
          text = ex.load === 'none'
            ? 'Ziel erreicht – bleib dran.'
            : 'Oberes Ziel erreicht. Für mehr Fortschritt brauchst du eine schwerere Kettlebell (+4 kg) – oder mach langsamer und mit Pausen am Umkehrpunkt.';
        }
      }
    } else {
      fails += 1;
      if (fails >= 2 && cur.value > lo) {
        next.value = cur.value - 1;
        text = `Zweimal zu schwer – wir gehen auf ${next.value} ${unit} zurück.`;
        fails = 0;
      } else if (fails >= 2 && cur.value <= lo) {
        const lighter = nextBell(cur.weight, -1);
        if (lighter) {
          next.weight = lighter;
          next.value = hi;
          text = `Zweimal zu schwer – mit ${lighter} kg sauber bis ${hi} ${unit} arbeiten.`;
        } else text = 'Bleib beim aktuellen Ziel und achte auf saubere Technik.';
        fails = 0;
      } else {
        text = 'Ziel bleibt gleich – Technik vor Gewicht.';
      }
    }
    out.push({
      ex: b.ex, name: ex.name, field, cur, next, fails, text: text.replace(/\.\./g, '.'),
      changed: next.weight !== cur.weight || next.value !== cur.value,
    });
  }
  return out;
}
