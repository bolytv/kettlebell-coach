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
  if (EX[exId]?.load === 'none' || block.bw) return 0; // bw: Block ohne Kettlebell (Körpergewicht-Plan)
  if (block.light) return lightest();
  return exState(exId).weight;
}

// ---------- Stufen (Körpergewicht-Übungen) ----------

/** Aktuelle Stufe (Index) einer Stufen-Übung, sonst null. */
export function levelOf(exId) {
  const ex = EX[exId];
  if (!ex?.levels) return null;
  const lv = exState(exId).level;
  return clamp(Number.isInteger(lv) ? lv : ex.start ?? 0, 0, ex.levels.length - 1);
}

/**
 * Übung in einer bestimmten Stufe: Name, Aussprache, Bilder und Seitigkeit der Stufe.
 * Übungen ohne Stufen kommen unverändert zurück.
 */
export function exAt(exId, level = levelOf(exId)) {
  const ex = EX[exId];
  if (!ex?.levels || level === null || level === undefined) return ex;
  const lv = clamp(level, 0, ex.levels.length - 1);
  const L = ex.levels[lv];
  return {
    ...ex,
    name: L.name,
    spoken: L.spoken,
    spokenPlural: L.spokenPlural ?? ex.spokenPlural,
    unilateral: L.unilateral ?? ex.unilateral,
    poses: L.poses ?? ex.poses,
    img: L.img ?? ex.id,
    level: lv,
    hint: L.hint,
    baseName: ex.name,
  };
}

/** Stufe eines Blocks bzw. Block-Eintrags: fest im Plan (z. B. im Aufwärmen) oder die aktuelle. */
const blockLevel = (b, exId = b.ex) => (EX[exId]?.levels ? (b.level ?? levelOf(exId)) : null);

// Blöcke des Haupttrainings, die eine Kettlebell- oder Stufen-Hauptübung enthalten können
const MAIN = ['sets', 'ladder', 'emom', 'interval', 'circuit', 'pair'];
const blockExercises = (b) => (b.type === 'interval' ? b.exercises : b.type === 'circuit' || b.type === 'pair' ? b.items.map((i) => i.ex) : [b.ex]);
// Wiederholungen im Aufwärmsatz (Get-up: 1 je Seite), sonst etwa 5
const WARM_REPS = { getup: 1 };

/**
 * Aufwärmsatz (RAMP: „Potentiate“): ein leichter Satz der ersten Kettlebell-Hauptübung am Ende des Aufwärmens.
 * Gewicht: die nächstleichtere Kettlebell; gibt es keine, dasselbe Gewicht mit weniger Wiederholungen.
 * Übungen, die ohne Kettlebell starten (bodyweightStart), immer ohne Kettlebell.
 * Stufen-Übungen (Körpergewicht): die nächstleichtere Stufe; auf der ersten Stufe weniger Wiederholungen.
 * Gibt null zurück, wenn die Einheit kein Aufwärmen oder keine passende Hauptübung hat (z. B. Mobilität).
 */
export function warmupSet(workout) {
  if (!workout.blocks.some((b) => b.type === 'warmup')) return null;
  for (const b of workout.blocks) {
    if (!MAIN.includes(b.type)) continue;
    const exId = blockExercises(b).find((id) => EX[id] && (EX[id].levels || (EX[id].load !== 'none' && !b.bw)));
    if (!exId) continue;
    const ex = EX[exId];
    if (ex.levels) {
      const lv = blockLevel(b, exId);
      return { type: 'warmset', ex: exId, reps: lv > 0 ? 5 : 3, weight: 0, level: Math.max(0, lv - 1), section: 'Aufwärmen',
        note: lv > 0 ? 'Eine Stufe leichter, locker – zählt nicht als Arbeitssatz.' : 'Locker, Technik einschleifen – zählt nicht als Arbeitssatz.' };
    }
    const work = weightFor(b, exId);
    const lighter = ex.bodyweightStart ? 0 : nextBell(work, -1);
    const reps = WARM_REPS[exId] ?? (lighter === null ? 3 : 5);
    return { type: 'warmset', ex: exId, reps, weight: lighter ?? work, section: 'Aufwärmen',
      note: 'Locker, Technik einschleifen – zählt nicht als Arbeitssatz.' };
  }
  return null;
}

function expandBlocks(blocks) {
  const out = [];
  const warm = get().settings.warmup;
  for (const b of blocks) {
    if (b.type === 'warmup') {
      if (!warm) continue;
      out.push(...(b.list ?? WARMUP).map((x) => ({ ...x, section: 'Aufwärmen' })));
      const ws = warmupSet({ blocks });
      if (ws) out.push(ws);
    }
    else if (b.type === 'cooldown') out.push(...(b.list ?? COOLDOWN).map((x) => ({ ...x, section: 'Cool-down' })));
    else out.push(b);
  }
  return out;
}

/** Pausen in Sekunden – zentral für alle Programme. */
export const REST = {
  set: 30, // zwischen Sätzen einseitiger Übungen (die andere Seite ist schon Pause), Leitern und Runden
  setBoth: 60, // zwischen Sätzen beidseitiger Übungen (Kreuzheben, Squat, Swing …)
  change: 90, // beim Wechsel zur nächsten Übung im Haupttraining
  section: 30, // Aufwärmen → Training → Cool-down
  prep: 10, // Übergang: in Position gehen, bevor ein Countdown startet
  pair: 20, // Supersatz: Wechsel zur zweiten Übung (andere Muskeln, kurz umbauen)
  pairRound: 60, // Supersatz: Pause nach jeder Runde
  flow: 15, // Intervall-Paar: kurze Übergänge zwischen allen Sätzen
};

// Leichte Zeitübungen (Dehnen, Mobilität) – danach braucht es keine Erholungspause.
const easy = (b) => b.type === 'timed' && (b.light || EX[b.ex].load === 'none');

/** Pause zwischen zwei aufeinanderfolgenden Blöcken. */
function gapBetween(a, b, workout) {
  const sa = a.section || 'Training', sb = b.section || 'Training';
  if (sa !== sb) return REST.section;
  if (sb !== 'Training' || a.type === 'rest' || b.type === 'rest' || easy(a)) return 0;
  return workout.changeRest ?? REST.change;
}

/**
 * Vor zeitgesteuerten Übungen, vor denen keine Pause liegt, einen kurzen Übergang einfügen
 * (auch beim Seitenwechsel), damit der Countdown erst startet, wenn man in Position ist.
 */
function addTransitions(steps) {
  const out = [];
  for (const s of steps) {
    const prev = out[out.length - 1];
    const timed = s.kind === 'work' && s.mode === 'time';
    const fresh = !prev || (prev.kind === 'work' && (prev.bi !== s.bi || (s.side && !s.interval && prev.side !== s.side)));
    if (timed && fresh) out.push({ kind: 'rest', prep: true, seconds: REST.prep, section: s.section });
    out.push(s);
  }
  return out;
}

/**
 * Erzeugt die Schritte. Jeder Schritt:
 *  { kind:'work', mode:'reps'|'time', ex, reps, seconds, weight, side, setNo, setTotal, bi, label, note, section }
 *  { kind:'rest', seconds, prep? }   prep = Übergang („Gleich: …“) statt Pause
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
    const level = b.ex ? blockLevel(b) : null;
    const ex = b.ex && exAt(b.ex, level); // Stufen-Übungen: Seitigkeit der Stufe
    if (bi > 0) rest(gapBetween(blocks[bi - 1], b, workout));
    const first = steps.length;
    switch (b.type) {
      case 'sets': {
        const reps = targetFor(b);
        for (let i = 0; i < b.sets; i++) {
          if (i) rest(ex.unilateral ? REST.set : REST.setBoth);
          steps.push({ kind: 'work', mode: 'reps', ex: b.ex, reps, target: reps, weight: weightFor(b), perSide: ex.unilateral,
            setNo: i + 1, setTotal: b.sets, bi, note: b.note, section, level });
        }
        break;
      }
      case 'warmset': {
        // zählt nicht für Verlauf, Volumen und Steigerung (siehe player.js)
        steps.push({ kind: 'work', mode: 'reps', ex: b.ex, reps: b.reps, target: b.reps, weight: b.weight, perSide: ex.unilateral,
          setNo: 1, setTotal: 1, bi, label: 'Aufwärmsatz', note: b.note, section, warmupSet: true, level, fixedLevel: level !== null });
        break;
      }
      case 'ladder': {
        const n = targetFor(b);
        let setNo = 0;
        const total = n * b.rungs.length;
        for (let l = 0; l < n; l++) {
          if (l) rest(REST.set);
          b.rungs.forEach((r, ri) => {
            if (ri) rest(Math.min(b.restRung ?? REST.set, REST.set));
            setNo++;
            steps.push({ kind: 'work', mode: 'reps', ex: b.ex, reps: r, weight: weightFor(b), perSide: ex.unilateral,
              setNo, setTotal: total, target: n, label: `Leiter ${l + 1}/${n} · ${level === null ? 'Stufe' : 'Sprosse'} ${r}`, bi, note: b.note, section,
              ladder: l + 1, ladders: n, rung: ri, rungs: b.rungs, level });
          });
        }
        break;
      }
      case 'emom': {
        const reps = targetFor(b);
        for (let m = 0; m < b.minutes; m++) {
          steps.push({ kind: 'work', mode: 'time', ex: b.ex, seconds: 60, reps, target: reps, weight: weightFor(b), emom: true,
            setNo: m + 1, setTotal: b.minutes, label: `EMOM · Minute ${m + 1}/${b.minutes}`, bi, note: b.note, section, level });
        }
        break;
      }
      case 'interval': {
        for (let r = 0; r < b.rounds; r++) {
          const exId = b.exercises[r % b.exercises.length];
          const lv = blockLevel({}, exId);
          const side = exAt(exId, lv).unilateral ? (Math.floor(r / b.exercises.length) % 2 ? 'rechts' : 'links') : null;
          steps.push({ kind: 'work', mode: 'time', ex: exId, seconds: b.work, weight: weightFor(b, exId), side,
            setNo: r + 1, setTotal: b.rounds, label: `${b.name} · Runde ${r + 1}/${b.rounds}`, bi, note: b.note, section,
            interval: b.name, work: b.work, pause: b.rest, level: lv });
          if (r < b.rounds - 1) rest(b.rest);
        }
        break;
      }
      case 'circuit': {
        for (let r = 0; r < b.rounds; r++) {
          b.items.forEach((it) => {
            const lv = blockLevel(it);
            const e = exAt(it.ex, lv);
            steps.push({ kind: 'work', mode: it.seconds ? 'time' : 'reps', ex: it.ex, reps: it.reps, seconds: it.seconds,
              weight: weightFor(b, it.ex), perSide: e.unilateral, setNo: r + 1, setTotal: b.rounds,
              label: `Zirkel · Runde ${r + 1}/${b.rounds}`, bi, note: b.note, section, flow: true, level: lv });
          });
          if (r < b.rounds - 1) rest(b.rest);
        }
        break;
      }
      case 'timed': {
        // Runden wie Sätze: Pause erst nach beiden Seiten, Seitenwechsel über den Übergang
        const rounds = b.rounds || 1;
        for (let r = 0; r < rounds; r++) {
          if (r) rest(Math.min(b.rest ?? REST.set, REST.set));
          for (const side of b.sides ? ['links', 'rechts'] : [null]) {
            steps.push({ kind: 'work', mode: 'time', ex: b.ex, seconds: b.seconds, weight: weightFor(b), side,
              setNo: r + 1, setTotal: rounds, bi, note: b.note, section, light: b.light, level, fixedLevel: b.level !== undefined });
          }
        }
        break;
      }
      case 'pair': {
        // Supersatz bzw. Intervall-Paar: zwei Übungen im Wechsel, jede mit eigenem Ziel (Doppel-Progression).
        // Pausen: Supersatz 20 s zum Wechsel, 60 s nach jeder Runde; Intervall-Paar durchgehend 15 s.
        const between = b.intervall ? REST.flow : REST.pair;
        const after = b.intervall ? REST.flow : REST.pairRound;
        const items = b.items.map((it) => {
          const lv = blockLevel(it);
          // eigener Block je Übung: für Ziel, Bewertung und Steigerung wie bei normalen Sätzen
          const blk = { type: 'sets', ex: it.ex, sets: b.rounds, reps: it.reps, bw: b.bw };
          return { it, lv, e: exAt(it.ex, lv), blk, reps: targetFor(blk) };
        });
        for (let r = 0; r < b.rounds; r++) {
          if (r) rest(after);
          items.forEach((x, k) => {
            if (k) rest(between);
            steps.push({ kind: 'work', mode: 'reps', ex: x.it.ex, reps: x.reps, target: x.reps, weight: weightFor(b, x.it.ex),
              perSide: x.e.unilateral, setNo: r + 1, setTotal: b.rounds, label: `${b.name} · Runde ${r + 1}/${b.rounds}`,
              bi, note: x.it.note ?? b.note, section, pair: b.name, pairIdx: k, pairSize: items.length, level: x.lv, blk: x.blk });
          });
        }
        break;
      }
      case 'rest':
        rest(b.seconds);
        break;
    }
    // Block ohne Kettlebell: im Trainer keine Gewichtsauswahl
    if (b.bw) for (let j = first; j < steps.length; j++) if (steps[j].kind === 'work') steps[j].bw = true;
  });
  // keine Pause am Ende
  while (steps.length && steps[steps.length - 1].kind === 'rest') steps.pop();
  return { steps: addTransitions(steps), blocks };
}

// Sekunden pro Wiederholung (gemessen an ruhigem, sauberem Tempo); sonst 2,5 s
const TEMPO = { swing: 1.8, 'one-arm-swing': 1.8, 'high-pull': 2, snatch: 2.2, getup: 35, windmill: 5, 'glute-bridge': 3, 'dead-bug': 3,
  bridge: 3, 'back-extension': 3, 'pike-pushup': 3, ytw: 6, 'split-squat': 3 };

/** Geschätzte Dauer eines Schritts in Sekunden (bei Wdh.: Ansage, Griff, ggf. Seitenwechsel). */
export function stepSeconds(s) {
  if (s.kind === 'rest' || s.mode === 'time') return s.seconds;
  return s.reps * (TEMPO[s.ex] ?? 2.5) * (s.perSide ? 2 : 1) + (s.perSide ? 5 : 0) + 6;
}

/**
 * Dauer je Abschnitt in Sekunden: { Aufwärmen, Training, Cool-down, gesamt }.
 * Pausen zählen zum Abschnitt, in dem sie liegen; die Pause beim Abschnittswechsel nur zur Gesamtdauer.
 */
export function estimateParts(workout) {
  const { steps } = buildSteps(workout);
  const parts = { Aufwärmen: 0, Training: 0, 'Cool-down': 0, gesamt: 0 };
  steps.forEach((s, i) => {
    const sec = stepSeconds(s);
    parts.gesamt += sec;
    const sec0 = s.section || (steps[i - 1]?.section === steps[i + 1]?.section ? steps[i + 1].section : null);
    if (sec0) parts[sec0] += sec;
  });
  return parts;
}

/** Geschätzte Gesamtdauer in Minuten. */
export function estimateMinutes(workout) {
  return Math.max(1, Math.round(estimateParts(workout).gesamt / 60));
}

/** Blöcke, die bewertet werden und eine Steigerung bekommen. */
export const PROGRESSIVE = ['sets', 'ladder', 'emom'];

/**
 * Steigerungs-Vorschläge nach dem Training (Doppel-Progression):
 * erst das Ziel (Wdh., EMOM-Wdh., Leitern) bis zum oberen Ende steigern – um 1 (gut) bzw. 2 (leicht),
 * mindestens aber auf die Zahl, die in allen Sätzen geschafft wurde –
 * dann die nächstschwerere Kettlebell und wieder unten beginnen.
 * Stufen-Übungen (Körpergewicht): statt der nächsten Kettlebell die nächste Stufe. Wer schon in allen
 * Sätzen das obere Ende geschafft hat, steigt direkt auf. Bei wiederholten Problemen eine Stufe zurück.
 * results: [{ block, weight, level, done:[reps…], target, rating:'leicht'|'gut'|'schwer' }]
 */
export function suggestions(results) {
  const out = [];
  const seen = new Set();
  for (const r of results) {
    const b = r.block;
    if (!PROGRESSIVE.includes(b.type) || seen.has(b.ex)) continue;
    seen.add(b.ex);
    const ex = EX[b.ex];
    const levels = ex.levels;
    const field = b.type === 'sets' ? 'reps' : b.type === 'emom' ? 'emom' : 'ladders';
    const [lo, hi] = b.type === 'ladder' ? b.ladders : b.reps;
    const unit = field === 'ladders' ? 'Leitern' : field === 'emom' ? 'Wdh. pro Minute' : 'Wdh.';
    const allHit = b.type === 'sets' ? r.done.every((d) => d >= r.target) : true;
    const cur = { weight: r.weight, value: r.target };
    if (levels) cur.level = Number.isInteger(r.level) ? r.level : levelOf(b.ex);
    let next = { ...cur };
    let text = '';
    let fails = exState(b.ex).fails || 0;
    const lvName = (lv) => `Stufe ${lv + 1}: ${levels[lv].name}`;
    const levelUp = () => {
      next = { ...cur, level: cur.level + 1, value: lo };
      text = `Ziel erreicht! Weiter mit ${lvName(next.level)}, ${lo} ${unit}.`;
    };

    if (r.rating !== 'schwer' && allHit) {
      fails = 0;
      // Mehr geschafft als geplant? Dann zählt, was in allen Sätzen drin war.
      const got = b.type === 'sets' && r.done.length ? Math.min(...r.done) : 0;
      if (levels && cur.level < levels.length - 1 && (cur.value >= hi || got >= hi)) levelUp();
      else if (cur.value < hi) {
        next.value = Math.min(hi, Math.max(cur.value + (r.rating === 'leicht' ? 2 : 1), got));
        text = got > cur.value
          ? `Du hast ${r.done.length > 1 ? 'in jedem Satz ' : ''}${got} geschafft – nächstes Mal ${next.value} ${unit}.`
          : `Nächstes Mal ${next.value} ${unit}.`;
      } else if (levels) {
        text = 'Höchste Stufe und oberes Ziel erreicht. Mach es schwerer: drei Sekunden absenken und unten kurz halten.';
      } else {
        const heavier = nextBell(cur.weight, 1);
        if (heavier && ex.load !== 'none') {
          next = { weight: heavier, value: lo };
          text = `Ziel erreicht! Weiter mit ${heavier} kg und ${lo} ${unit}. Ist der Sprung zu groß, mach anfangs nur ${b.type === 'emom' ? 'die ersten Minuten' : b.type === 'ladder' ? 'die erste Leiter' : 'den ersten Satz'} mit ${heavier} kg und den Rest ${cur.weight ? `mit ${cur.weight} kg` : 'ohne Kettlebell'}.`;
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
      } else if (fails >= 2 && levels) {
        if (cur.level > 0) {
          next = { ...cur, level: cur.level - 1, value: hi };
          text = `Zweimal zu schwer – zurück zu ${lvName(next.level)}, sauber bis ${hi} ${unit}.`;
        } else text = 'Bleib beim aktuellen Ziel und achte auf saubere Technik.';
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
        text = levels ? 'Ziel bleibt gleich – sauber vor schwer.' : 'Ziel bleibt gleich – Technik vor Gewicht.';
      }
    }
    out.push({
      ex: b.ex, name: ex.name, field, cur, next, fails, text: text.replace(/\.\./g, '.'), bw: !!b.bw,
      changed: next.weight !== cur.weight || next.value !== cur.value || next.level !== cur.level,
    });
  }
  return out;
}
