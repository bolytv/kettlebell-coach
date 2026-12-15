// Der Trainer: führt Schritt für Schritt durch das Workout.
import { EX } from '../data/exercises.js';
import { buildSteps, suggestions, PROGRESSIVE, exAt } from './workout.js';
import { visualHtml, startVisuals } from './figure.js';
import * as coach from './coach.js';
import { ICON } from './icons.js';
import { get, update, exState, bells, programProgress } from './store.js';

const $ = (sel, root = document) => root.querySelector(sel);
const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtSec = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const kg = (w) => (w ? `${String(w).replace('.', ',')} kg` : 'ohne Gewicht');

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

let W = null; // laufendes Workout

export function startWorkout({ program, workout, onExit }) {
  const { steps, blocks } = buildSteps(workout);
  W = {
    program, workout, steps, blocks, onExit,
    i: 0,
    startedAt: Date.now(),
    endAt: 0, pausedLeft: 0, paused: false,
    done: {}, // stepIndex → geschaffte Wdh.
    weights: {}, // exId → gewählte Kettlebell (überschreibt)
    levels: {}, // exId → im Training gewählte Stufe (überschreibt)
    warmWeight: null, // im Aufwärmsatz gewählte Kettlebell (gilt nur dort)
    tick: null,
    spokenTips: new Set(),
    lastSpoken10: false,
    lastWeight: null, // zuletzt angesagtes Gewicht
    halfSaid: false, // Halbzeit des Workouts angesagt
  };
  coach.unlock();
  coach.keepAwake(true);
  document.body.classList.add('in-workout');
  const root = $('#player');
  root.hidden = false;
  root.innerHTML = '<div class="pl-inner"></div>';
  const title = workout.name.replace(/^[A-Z] – /, '');
  W.greeting = vary('hello', [`Los geht's. Heute: ${title}.`, `Schön, dass du da bist. Heute auf dem Plan: ${title}.`, `Auf geht's! Heute: ${title}.`]);
  enterStep(0);
}

function stepWeight(s) {
  if (s.warmupSet) return W.warmWeight ?? s.weight;
  return W.weights[s.ex] ?? s.weight;
}

/** Stufe eines Schritts (Stufen-Übungen); im Training gewählte Stufe gilt nicht für feste Stufen. */
function stepLevel(s) {
  if (s.level === null || s.level === undefined) return null;
  return s.fixedLevel ? s.level : (W.levels[s.ex] ?? s.level);
}

/** Übung eines Schritts in seiner Stufe (Name, Bilder, Aussprache). */
const X = (s) => exAt(s.ex, stepLevel(s));

function exitWorkout() {
  clearInterval(W?.tick);
  coach.stopSpeech();
  coach.keepAwake(false);
  document.body.classList.remove('in-workout');
  const root = $('#player');
  root.hidden = true;
  root.innerHTML = '';
  const cb = W?.onExit;
  W = null;
  cb && cb();
}

function nextWorkStep(from) {
  for (let j = from; j < W.steps.length; j++) if (W.steps[j].kind === 'work') return W.steps[j];
  return null;
}

// ---------------- Ansagen ----------------
// Kurz, locker, abwechslungsreich – wie ein Coach neben dir. Varianten werden zufällig gewählt,
// aber nie zweimal dieselbe hintereinander (coach.vary).

const { num, cap, vary, duration } = coach;
// nm/plural bekommen den Schritt: Stufen-Übungen heißen je nach Stufe anders.
const nm = (s) => coach.spokenName(X(s));
const plural = (s) => X(s).spokenPlural || nm(s);
const ORD = ['', 'erster', 'zweiter', 'dritter', 'vierter', 'fünfter', 'sechster', 'siebter', 'achter', 'neunter', 'zehnter'];
const PRAISE = ['Stark.', 'Sauber gemacht.', 'Sehr gut.', 'Richtig gut.', 'Schön sauber.', 'Gut gemacht.'];

function prevWorkStep(from) {
  for (let j = from; j >= 0; j--) if (W.steps[j].kind === 'work') return W.steps[j];
  return null;
}

/** Gewicht nur nennen, wenn es neu ist (force: bei neuer Übung immer). */
function weightTxt(s, force = false) {
  const w = stepWeight(s);
  if (EX[s.ex].load === 'none' || (!w && !EX[s.ex].bodyweightStart)) return '';
  if (!force && w === W.lastWeight) return '';
  W.lastWeight = w;
  if (!w) return 'ohne Kettlebell';
  if (s.light && bells().length > 1 && w === bells()[0]) return 'mit der leichten Kettlebell';
  return coach.weightPhrase(w);
}

function tipTxt(s) {
  if (!get().settings.cueTips || W.spokenTips.has(s.ex)) return '';
  W.spokenTips.add(s.ex);
  const t = s.note && !s.ladder ? s.note : pick(EX[s.ex].cues);
  // Stufen-Übung: einmal kurz sagen, wie die Stufe aufgebaut ist
  if (X(s).hint && !s.note) return X(s).hint;
  return vary('tip', ['Denk dran: ', 'Achte drauf: ', '', 'Kleiner Tipp: ']) + t;
}

/** Fortschritt im Hauptteil (0…1), für die Halbzeit-Ansage. */
function trainingProgress() {
  const tr = W.steps.filter((x) => x.kind === 'work' && x.section === 'Training');
  const done = W.steps.slice(0, W.i).filter((x) => x.kind === 'work' && x.section === 'Training').length;
  return tr.length ? done / tr.length : 0;
}

function halftimeTxt(s) {
  if (W.halfSaid || s.seconds < 30) return '';
  const p = trainingProgress();
  if (p < 0.45 || p > 0.7) return '';
  W.halfSaid = true;
  // gab es gerade eine Halbzeit-Ansage in der Übung, nicht nochmal „Halbzeit“ sagen
  if (W.prevHalf) return 'Die Hälfte vom Training ist geschafft. Stark.';
  return vary('half', ['Halbzeit, du machst das stark.', 'Halbzeit! Läuft richtig gut.', 'Die Hälfte ist geschafft. Stark.']);
}

function sectionIntro(s, prev) {
  if (!prev || prev.section === s.section) return '';
  if (s.section === 'Training') return vary('toTraining', ['Aufwärmen geschafft. Jetzt geht\'s richtig los.', 'Gut aufgewärmt. Jetzt kommt das eigentliche Training.', 'Aufwärmen erledigt. Auf geht\'s.']);
  if (s.section === 'Cool-down') return vary('toCool', ['Zum Abschluss lockern wir noch etwas.', 'Fast geschafft. Jetzt ganz entspannt.', 'Letzter Teil, ganz locker.']);
  return '';
}

function restTxt(s) {
  const prev = prevWorkStep(W.i - 1);
  const next = nextWorkStep(W.i + 1);
  const dur = duration(s.seconds);
  if (!prev || !next) return `Pause, ${dur}.`;
  const sameBlock = next.bi === prev.bi;
  const sameEx = sameBlock && next.ex === prev.ex;

  // Intervalle: ganz kurz, nicht vollquatschen
  if (s.seconds <= 15) {
    return next.ex !== prev.ex
      ? vary('restTinyNext', [`Pause. Gleich ${plural(next)}${next.side ? ` ${next.side}` : ''}.`, `Und Pause. Dann ${plural(next)}${next.side ? ` ${next.side}` : ''}.`])
      : vary('restTiny', ['Pause.', 'Und Pause.', 'Kurz durchatmen.']);
  }
  if (prev.pair && sameBlock) {
    if (next.setNo === prev.setNo) return vary('pairSwitch', [`Wechsel. ${cap(dur)}, dann ${nm(next)}.`, `Und rüber zu ${nm(next)}. ${cap(dur)}.`, `Kurz umbauen, ${dur}. Dann ${nm(next)}.`]);
    const half = halftimeTxt(s);
    const done = half || vary('roundDone', [`Runde ${num(prev.setNo, { fem: true })} geschafft.`, 'Runde geschafft, stark.', `Das war Runde ${num(prev.setNo, { fem: true })}.`]);
    return `${done} ${cap(dur)} Pause.${next.setNo === next.setTotal ? ' Dann die letzte Runde.' : ''}`;
  }
  if (sameEx && prev.side === 'links' && next.side === 'rechts') {
    return vary('restSide', [`Kurz absetzen. ${cap(dur)}, dann die andere Seite.`, `Kurze Pause, ${dur}. Danach rechts.`, `Absetzen, Hand ausschütteln. ${cap(dur)}, dann rechts.`]);
  }
  if (prev.ladder && sameBlock) {
    if (next.ladder === prev.ladder) return vary('restRung', [`Kurz Pause, ${dur}.`, `${cap(dur)} Pause.`, `Durchatmen, ${dur}.`]);
    const done = vary('ladderDone', [`Leiter ${num(prev.ladder, { fem: true })} geschafft.`, 'Leiter geschafft.', `Das war Leiter ${num(prev.ladder, { fem: true })}.`]);
    return `${done} ${cap(dur)} Pause.${next.ladder === next.ladders ? ' Dann kommt die letzte Leiter.' : ''}`;
  }
  if (prev.flow && sameBlock) {
    const half = halftimeTxt(s);
    const done = half || vary('roundDone', [`Runde ${num(prev.setNo, { fem: true })} geschafft.`, 'Runde geschafft, stark.', `Das war Runde ${num(prev.setNo, { fem: true })}.`]);
    return `${done} ${cap(dur)} Pause.${next.setNo === next.setTotal ? ' Dann die letzte Runde.' : ''}`;
  }
  if (sameEx) {
    const half = halftimeTxt(s);
    if (half) return `${half} ${cap(dur)} Pause.`;
    return vary('restSet', [`Pause, ${dur}.`, `Gut. Kurz durchschnaufen, ${dur}.`, `${cap(dur)} Pause.`, `Und Pause. ${cap(dur)}.`, `Gut gemacht. ${cap(dur)} Pause.`]);
  }

  // Übung geschafft → Lob (nicht immer), Pause, was als Nächstes kommt
  const parts = [];
  const half = halftimeTxt(s);
  if (half) parts.push(half);
  else if (prev.section === 'Training' && (EX[prev.ex].load !== 'none' || EX[prev.ex].levels) && Math.random() < 0.65) parts.push(vary('praise', PRAISE));
  parts.push(vary('restEx', [`Kurz durchschnaufen, ${dur}.`, `${cap(dur)} Pause.`, `Pause, ${dur}.`, `Erst mal ${dur} Pause.`]));
  if (next.section === 'Cool-down') parts.push(vary('nextCool', ['Danach noch kurz dehnen.', 'Dann geht\'s ans Dehnen.']));
  else if (next.interval) {
    const blk = W.steps.filter((x) => x.bi === next.bi);
    const exs = [...new Set(blk.map((x) => plural(x)))];
    parts.push(`Als Nächstes: ${next.interval.replace(/\s*\d+$/, '')}, ${exs.join(' und ')} im Wechsel.`);
  } else if (next.flow) parts.push('Als Nächstes: der Zirkel.');
  else if (next.pair) {
    const pair = W.steps.filter((x) => x.bi === next.bi && x.setNo === 1).map((x) => nm(x));
    parts.push(`Als Nächstes: ${next.pair.replace(/\s*\d+$/, '')}, ${pair.join(' und ')} im Wechsel.`);
  } else parts.push(vary('next', [`Als Nächstes: ${nm(next)}.`, `Danach: ${nm(next)}.`, `Gleich: ${nm(next)}.`]));
  return parts.join(' ');
}

/** Supersatz bzw. Intervall-Paar: zwei Übungen im Wechsel. */
function pairTxt(s, prev) {
  const ex = X(s);
  const reps = coach.repsPhrase(ex, s.reps, s.perSide);
  const name = nm(s);
  if (s.setNo === 1 && s.pairIdx === 0) {
    const kind = s.pair.replace(/\s*\d+$/, '');
    const names = W.steps.filter((x) => x.bi === s.bi && x.setNo === 1).map((x) => nm(x));
    const first = !prev || prev.section !== 'Training';
    return [first ? `Wir starten mit dem ${kind}.` : `${kind}.`, `${names.join(' und ')} im Wechsel, ${num(s.setTotal, { fem: true })} Runden.`,
      `Zuerst ${name}: ${reps}.`, tipTxt(s)].join(' ');
  }
  if (s.setNo === 1) return [`Jetzt ${name}: ${reps}.`, tipTxt(s)].join(' ');
  if (s.pairIdx === 0) {
    const r = s.setNo === s.setTotal
      ? vary('pairLast', ['Letzte Runde!', 'Und die letzte Runde.', 'Letzte Runde, du schaffst das.'])
      : vary('pairRound', [`Runde ${num(s.setNo, { fem: true })}.`, `Auf in Runde ${num(s.setNo, { fem: true })}.`]);
    return `${r} ${name}, ${reps}.`;
  }
  return vary('pairNext', [`${name}, ${reps}.`, `Jetzt ${name}. ${cap(reps)}.`, `Und ${name}, ${reps}.`]);
}

function setsTxt(s, prev) {
  const ex = X(s);
  const name = nm(s);
  const reps = coach.repsPhrase(ex, s.reps, s.perSide);
  const short = `${num(s.reps, { fem: true })}${s.perSide ? ' pro Seite' : ''}`;
  if (s.setNo === 1) {
    const first = !prev || prev.section !== 'Training';
    const intro = first
      ? vary('firstEx', [`Wir starten mit ${name}.`, `Als Erstes: ${name}.`])
      : vary('newEx', [`${name}.`, `Jetzt: ${name}.`, `Weiter geht's: ${name}.`]);
    const n = num(s.setTotal);
    let plan = cap(reps);
    if (s.setTotal > 1) {
      const opts = [`${cap(n)} Sätze, je ${reps}`, `${cap(reps)}, ${n} Sätze`];
      if (s.reps > 1) opts.push(`${cap(n)} mal ${reps}`);
      plan = vary('plan', opts);
    }
    const w = weightTxt(s, true);
    return [intro, `${plan}${w ? `, ${w}` : ''}.`, tipTxt(s)].join(' ');
  }
  if (s.setNo === s.setTotal) {
    const opts = [
      `Letzter Satz! Noch mal ${short}.`,
      `Und der letzte Satz. ${cap(short)}, schön sauber.`,
      'Letzter Satz, du schaffst das.',
      `Noch ein Satz, dann hast du's. ${cap(short)}.`,
      `Letzter Satz, hol alles raus! ${cap(short)}.`,
      `Endspurt. Der letzte Satz, ${short}.`,
      `Ein Satz noch, ${short}. Dann ist ${name} geschafft.`,
    ];
    if (ex.load === 'heavy' || ex.load === 'medium') opts.push('Letzter Satz. Gib alles, aber sauber.');
    return vary('lastSet', opts);
  }
  const k = num(s.setNo);
  return vary('midSet', [`Satz ${k}. Wieder ${short}.`, `${cap(ORD[s.setNo] || `Satz ${k}`)} Satz, ${short}.`, `Weiter geht's, Satz ${k}.`, `Satz ${k}, los geht's.`])
    .replace('Satz Satz', 'Satz');
}

/** Aufwärmsatz am Ende des Aufwärmens: locker, ohne Tipp (der kommt bei der Übung im Training). */
function warmSetTxt(s) {
  const pl = plural(s);
  const intro = vary('warmSet', [
    `Zum Abschluss vom Aufwärmen ein lockerer Satz ${pl}.`,
    `Bevor's richtig losgeht: ein leichter Satz ${pl} zum Aufwärmen.`,
    `Jetzt noch ein lockerer Satz ${pl}, damit die Technik sitzt.`,
  ]);
  const reps = `${s.reps === 1 ? 'eine Wiederholung' : `${num(s.reps, { fem: true })} Wiederholungen`}${s.perSide ? ' pro Seite' : ''}`;
  const w = weightTxt(s, true);
  const end = vary('warmSetEnd', ['ganz entspannt.', 'ganz locker.', 'locker und sauber.']);
  return `${intro} ${cap(reps)}${w ? ` ${w}` : ''}, ${end}`;
}

function ladderTxt(s) {
  const ps = s.perSide ? ' pro Seite' : '';
  const k = s.reps;
  const short = `${num(k, { fem: true })}${ps}`;
  if (s.ladder === 1 && s.rung === 0) {
    const w = weightTxt(s, true);
    return [`${nm(s)} als Leiter.`, `${cap(s.rungs.map((r) => num(r)).join(', '))}${ps}, dann wieder von vorne.`,
      `${cap(num(s.ladders, { fem: true }))} Leitern${w ? `, ${w}` : ''}.`, k === 1 ? 'Los geht\'s mit einer Wiederholung.' : `Los geht's mit ${num(k)}.`, tipTxt(s)].join(' ');
  }
  if (s.rung === 0) {
    return s.ladder === s.ladders
      ? vary('lastLadder', [`Letzte Leiter! Wieder ${short}.`, `Die letzte Leiter. Noch mal von vorne, ${short}.`, `Letzte Leiter, die holst du dir. ${cap(short)}.`])
      : vary('ladderStart', [`Leiter ${num(s.ladder, { fem: true })}. Wieder ${short}.`, `Nächste Leiter, wir starten mit ${short}.`, `Leiter ${num(s.ladder, { fem: true })}, wieder von vorne.`]);
  }
  if (s.ladder === s.ladders && s.rung === s.rungs.length - 1) return vary('lastRung', [`Und die letzten ${num(k)}.`, `Die letzten ${num(k)}, dann hast du's.`]);
  return vary('rung', [`Jetzt ${short}.`, `${cap(short)}.`, `Und ${short}.`]);
}

function emomTxt(s) {
  const ex = X(s);
  const reps = coach.repsPhrase(ex, s.reps);
  const m = num(s.setNo, { fem: true });
  if (s.setNo === 1) {
    const w = weightTxt(s, true);
    return `EMOM, ${num(s.setTotal)} Minuten. Jede Minute ${reps}${w ? `, ${w}` : ''}. Den Rest der Minute erholst du dich. Los geht's!`;
  }
  if (s.setNo === s.setTotal) return vary('emomLast', [`Letzte Minute! ${cap(reps)}.`, `Letzte Minute, noch einmal ${reps}.`]);
  if (s.setTotal >= 6 && s.setNo === Math.floor(s.setTotal / 2) + 1) return `Halbzeit! Minute ${m}. ${cap(reps)}.`;
  return vary('emom', [`Minute ${m}. ${cap(reps)}.`, `Minute ${m}, los.`, `Minute ${m}. Wieder ${num(s.reps, { fem: true })}.`]);
}

function intervalTxt(s) {
  const pl = plural(s);
  const side = s.side ? ` ${s.side}` : '';
  if (s.setNo === 1) {
    const w = weightTxt(s, true);
    return `${s.interval.replace(/\s*\d+$/, '')}, ${num(s.setTotal, { fem: true })} Runden. ${cap(pl)}${side}${w ? ` ${w}` : ''}, los!`;
  }
  const announced = W.steps[W.i - 1]?.kind === 'rest' && W.steps[W.i - 1].seconds <= 15;
  if (s.setNo === s.setTotal) return announced ? vary('lastGo', ['Letzte Runde, los!', 'Die letzte, gib Gas!', 'Letzte Runde, alles raus!']) : `Letzte Runde! ${cap(pl)}${side}, los!`;
  if (announced) return vary('go', ['Los!', 'Und los!', 'Weiter, los!']);
  return vary('interval', [`${cap(pl)}${side}! Los.`, `${cap(pl)}${side}, los!`, `Und ${pl}${side}!`]);
}

function circuitTxt(s, prev) {
  const ex = X(s);
  const item = s.mode === 'time'
    ? `${nm(s)}, ${duration(s.seconds)}`
    : ex.spokenPlural ? coach.repsPhrase(ex, s.reps, s.perSide) : `${nm(s)}, ${coach.repsPhrase(ex, s.reps, s.perSide)}`;
  const w = s.setNo === 1 ? weightTxt(s) : '';
  const itemW = `${item}${w ? `, ${w}` : ''}.`;
  const roundStart = !prev || prev.bi !== s.bi || prev.setNo !== s.setNo;
  if (roundStart) {
    if (s.setNo === 1) return `Zirkel, ${num(s.setTotal, { fem: true })} Runden. Wir starten mit ${itemW}`;
    if (s.setNo === s.setTotal) return `${vary('lastRound', ['Letzte Runde!', 'Die letzte Runde, du schaffst das.', 'Letzte Runde, jetzt noch mal alles.'])} ${cap(itemW)}`;
    return `${vary('round', [`Runde ${num(s.setNo, { fem: true })}.`, `Auf in Runde ${num(s.setNo, { fem: true })}.`])} ${cap(itemW)}`;
  }
  return vary('circuit', [`Weiter: ${itemW}`, `Jetzt ${itemW}`, cap(itemW), `Und ${itemW}`]);
}

function timedTxt(s, prev) {
  const name = nm(s);
  const sameBlock = prev && prev.bi === s.bi && prev.ex === s.ex;
  if (sameBlock && prev.side === 'links' && s.side === 'rechts' && prev.setNo === s.setNo) {
    return vary('sideSwitch', ['Und jetzt die andere Seite.', 'Seitenwechsel.', 'Andere Seite.', 'Jetzt rechts.']);
  }
  if (sameBlock && s.setNo > 1) {
    const side = s.side ? ' Wieder links.' : '';
    return s.setNo === s.setTotal
      ? `${vary('lastTimed', ['Letzte Runde.', 'Und die letzte Runde.', 'Noch eine Runde, die letzte.'])}${side}`
      : `${vary('timedRound', [`Runde ${num(s.setNo, { fem: true })}.`, `Weiter mit Runde ${num(s.setNo, { fem: true })}.`])}${side}`;
  }
  const dur = duration(s.seconds);
  const ps = s.side ? ' pro Seite' : '';
  const parts = [];
  if (s.setTotal > 1) parts.push(`${name}. ${cap(num(s.setTotal, { fem: true }))} Runden, je ${dur}${ps}.`);
  else if (!prev) parts.push(s.section === 'Training' ? `Wir starten mit ${name}, ${dur}${ps}.` : `${name}, ${dur}${ps}.`);
  else parts.push(vary('timed', [`${name}, ${dur}${ps}.`, `Weiter mit ${name}. ${cap(dur)}${ps}.`, `Jetzt ${name}, ${dur}${ps}.`]));
  if (s.side) parts.push(vary('startLeft', ['Wir starten links.', 'Links zuerst.', 'Erst links.']));
  const w = weightTxt(s, s.section === 'Training' && !s.light);
  if (w) parts.push(`${cap(w)}.`);
  if (s.section === 'Training') parts.push(tipTxt(s));
  else if (s.note) parts.push(s.note);
  return parts.filter(Boolean).join(' ');
}

/** Übergang vor einer Zeitübung: was kommt, in Position gehen. */
function prepTxt() {
  const next = nextWorkStep(W.i + 1);
  const prev = prevWorkStep(W.i - 1);
  if (prev && prev.bi === next.bi && prev.ex === next.ex && next.side) {
    const side = next.side === 'rechts' ? 'rechte' : 'linke';
    return vary('prepSide', [`Seitenwechsel. Geh in Position für die ${side} Seite.`, `Jetzt die ${side} Seite. Richte dich kurz ein.`, 'Und die andere Seite. Geh in Position.']);
  }
  const name = nm(next);
  if (next.interval || next.emom || next.flow) return vary('prepBlock', [`Gleich: ${name}. Geh in Position.`, `Als Nächstes ${name}. Mach dich bereit.`]);
  const parts = [!prev
    ? `Wir starten mit ${name}. Geh in Position.`
    : vary('prep', [`Als Nächstes ${name}. Geh in Position.`, `Gleich kommt ${name}. Mach dich bereit.`, `Weiter mit ${name}. Geh schon mal in Position.`, `Jetzt ${name}. Such dir deine Position.`])];
  const ps = next.side ? ' pro Seite' : '';
  parts.push(next.setTotal > 1 ? `${cap(num(next.setTotal, { fem: true }))} Runden, je ${duration(next.seconds)}${ps}.` : `${cap(duration(next.seconds))}${ps}.`);
  if (next.side) parts.push(vary('startLeft', ['Wir starten links.', 'Links zuerst.', 'Erst links.']));
  const w = weightTxt(next, next.section === 'Training' && !next.light);
  if (w) parts.push(`${cap(w)}.`);
  if (next.section === 'Training') parts.push(tipTxt(next));
  else if (next.note) parts.push(next.note);
  return parts.filter(Boolean).join(' ');
}

/** Begrüßung bzw. Abschnittswechsel vor der Ansage. */
function leadTxt(s, prev) {
  if (!W.greeting) return sectionIntro(s, prev);
  const lead = [W.greeting];
  W.greeting = '';
  if (s.section === 'Aufwärmen') lead.push(vary('warm', ['Wir starten mit dem Aufwärmen.', 'Erst mal aufwärmen.']));
  return lead.join(' ');
}

function announce(s) {
  const prev = prevWorkStep(W.i - 1);
  if (s.prep) return coach.say([leadTxt(nextWorkStep(W.i + 1), prev), prepTxt()].filter(Boolean).join(' '), { interrupt: true });
  if (s.kind === 'rest') return coach.say(restTxt(s), { interrupt: true });
  // nach einem Übergang ist schon alles gesagt: nur noch das Startsignal
  const afterPrep = W.steps[W.i - 1]?.prep;
  let txt;
  if (afterPrep && s.mode === 'time' && !s.emom && !s.interval && !s.flow) txt = vary('goPrep', ["Los geht's.", 'Und los.', 'Los!']);
  else if (s.warmupSet) txt = warmSetTxt(s);
  else if (s.emom) txt = emomTxt(s);
  else if (s.interval) txt = intervalTxt(s);
  else if (s.flow) txt = circuitTxt(s, prev);
  else if (s.pair) txt = pairTxt(s, prev);
  else if (s.ladder) txt = ladderTxt(s);
  else if (s.mode === 'time') txt = timedTxt(s, prev);
  else txt = setsTxt(s, prev);
  coach.say([afterPrep ? '' : leadTxt(s, prev), txt].filter(Boolean).join(' '), { interrupt: true });
}

/** Zwischenrufe während Countdowns: Halbzeit und zehn Sekunden vor Schluss. */
function cueDuringCountdown(s, left) {
  const turn = /Richtung/.test(s.note || '');
  if (s.kind === 'work' && s.mode === 'time' && !s.emom && !s.interval && s.seconds >= 40 && s.section !== 'Cool-down' && (turn || !s.side) && !W.halfDone && left <= s.seconds / 2) {
    W.halfDone = true;
    if (turn) coach.say(vary('halfTurn', ['Halbzeit. Jetzt andersrum.', 'Halbzeit, Richtung wechseln.']));
    else coach.say(vary('halfTime', ['Halbzeit.', 'Halbzeit, weiter so.', 'Die Hälfte ist geschafft.']), { ifIdle: true });
  }
  if (left <= 10.2 && left > 6 && !W.lastSpoken10) {
    W.lastSpoken10 = true;
    let txt = '';
    if (s.kind === 'rest' && s.seconds >= 30) txt = vary('ten', ['Noch zehn Sekunden, mach dich bereit.', 'Zehn Sekunden. Mach dich bereit.', 'Noch zehn Sekunden.', 'Gleich geht\'s weiter.']);
    else if (s.emom && s.setNo === 1) txt = 'Zehn Sekunden, gleich kommt Minute zwei.';
    else if (s.kind === 'work' && s.mode === 'time' && !s.interval && !s.emom && s.seconds >= 60) txt = vary('tenWork', ['Noch zehn Sekunden.', 'Zehn Sekunden noch.']);
    if (txt) coach.say(txt, { ifIdle: true });
  }
}

function enterStep(i, { afterBeep = false } = {}) {
  clearInterval(W.tick);
  if (i >= W.steps.length) return finish();
  W.i = i;
  const s = W.steps[i];
  W.paused = false;
  W.lastSpoken10 = false;
  W.prevHalf = W.halfDone;
  W.halfDone = false;
  W.lastWhole = null;
  if (s.kind === 'rest' || s.mode === 'time') {
    W.endAt = Date.now() + s.seconds * 1000;
    W.tick = setInterval(onTick, 200);
  }
  render();
  $('#player').scrollTop = 0;
  // nach dem Schluss-Signal kurz warten, damit Ton und Ansage sich nicht überlagern
  if (afterBeep) setTimeout(() => W && W.i === i && announce(s), 450);
  else announce(s);
  if (s.kind === 'work') coach.vibrate(120);
}

function onTick() {
  if (W.paused) return;
  const s = W.steps[W.i];
  const left = (W.endAt - Date.now()) / 1000;
  const el = $('#pl-count');
  if (el) el.textContent = fmtSec(left);
  const ring = $('#pl-ring');
  if (ring) ring.style.setProperty('--p', String(Math.max(0, left) / s.seconds));

  const el2 = $('.pl-elapsed');
  if (el2) el2.textContent = fmt((Date.now() - W.startedAt) / 1000);

  cueDuringCountdown(s, left);
  const whole = Math.ceil(left);
  if (whole !== W.lastWhole) {
    W.lastWhole = whole;
    if (whole <= 3 && whole >= 1) coach.beep({ freq: 660, ms: 120 });
  }
  if (left <= 0) {
    coach.beep({ freq: 990, ms: 350 });
    coach.vibrate([150, 80, 150]);
    if (s.kind === 'work' && s.mode === 'time') W.done[W.i] = s.reps ?? 1;
    enterStep(W.i + 1, { afterBeep: true });
  }
}

function togglePause() {
  const s = W.steps[W.i];
  if (!(s.kind === 'rest' || s.mode === 'time')) return;
  if (W.paused) {
    W.endAt = Date.now() + W.pausedLeft;
    W.paused = false;
  } else {
    W.pausedLeft = W.endAt - Date.now();
    W.paused = true;
    coach.stopSpeech();
  }
  render();
}

function progressPct() {
  return Math.round((W.i / W.steps.length) * 100);
}

function render() {
  const s = W.steps[W.i];
  const root = $('#player .pl-inner');
  const elapsed = fmt((Date.now() - W.startedAt) / 1000);
  const header = `
    <header class="pl-head">
      <button class="icon-btn" data-act="close" aria-label="Training beenden">✕</button>
      <div class="pl-title"><small>${s.kind === 'rest' && !s.prep ? 'Pause' : s.section}</small><span>${W.workout.name}</span></div>
      <span class="pl-elapsed">${elapsed}</span>
    </header>
    <div class="pl-progress"><div style="width:${progressPct()}%"></div></div>`;

  let body = '';
  if (s.prep) {
    const nx = nextWorkStep(W.i + 1);
    const ex = X(nx);
    body = `
      <div class="pl-work pl-prep">
        <p class="pl-kicker">Gleich · Geh in Position</p>
        ${visualHtml(ex, { size: 'lg' })}
        <div class="pl-meta">${nx.side ? `<b>${nx.side === 'links' ? 'Linke' : 'Rechte'} Seite</b> · ` : ''}${nx.seconds} s</div>
        <h2 class="pl-ex">${ex.name}</h2>
        <div class="ring small" id="pl-ring" style="--p:1"><span id="pl-count">${fmtSec(s.seconds)}</span></div>
        <div class="pl-row">
          <button class="btn ghost" data-act="pause">${W.paused ? 'Fortsetzen' : 'Anhalten'}</button>
          <button class="btn" data-act="next">Überspringen ›</button>
        </div>
        ${techBox(ex)}
      </div>`;
  } else if (s.kind === 'rest') {
    const nx = nextWorkStep(W.i + 1);
    body = `
      <div class="pl-rest">
        <div class="ring" id="pl-ring" style="--p:1"><span id="pl-count">${fmtSec(s.seconds)}</span></div>
        <p class="pl-big">Pause</p>
        <div class="pl-row">
          <button class="btn ghost" data-act="plus15">+15 s</button>
          <button class="btn ghost" data-act="pause">${W.paused ? 'Fortsetzen' : 'Anhalten'}</button>
          <button class="btn" data-act="next">Überspringen ›</button>
        </div>
        ${nx ? `<div class="pl-next"><small>Als Nächstes</small>
          <div class="pl-next-row">${visualHtml(X(nx), { size: 'xs' })}
          <div><b>${X(nx).name}</b><br>${workLine(nx)}</div></div></div>` : ''}
        ${nx ? techBox(X(nx)) : ''}
      </div>`;
  } else {
    const ex = X(s);
    const w = stepWeight(s);
    const timed = s.mode === 'time';
    const lvl = ex.levels ? `<button class="chip weight" data-act="level">Stufe ${ex.level + 1}/${ex.levels.length} ▾</button>` : '';
    const doneVal = W.done[W.i] ?? s.reps;
    body = `
      <div class="pl-work">
        ${visualHtml(ex, { size: 'lg' })}
        <div class="pl-meta">${s.label || (s.setTotal > 1 ? (s.flow ? `Runde ${s.setNo}/${s.setTotal}` : `Satz ${s.setNo} von ${s.setTotal}`) : '')}${s.side ? ` · <b>${s.side === 'links' ? 'Linke' : 'Rechte'} Seite</b>` : ''}</div>
        <h2 class="pl-ex">${ex.name}</h2>
        <div class="pl-target">
          ${s.mode === 'reps' || s.emom ? `<span class="big">${s.reps}</span><span>Wdh.${s.perSide ? ' pro Seite' : ''}</span>` : ''}
          ${ex.load !== 'none' && !s.bw ? `<button class="chip weight" data-act="weight">${kg(w)} ▾</button>` : ''}
          ${s.fixedLevel ? '' : lvl}
        </div>
        ${s.note ? `<p class="pl-note">${s.note}</p>` : ''}
        ${timed ? `
          <div class="ring small" id="pl-ring" style="--p:1"><span id="pl-count">${fmtSec(s.seconds)}</span></div>
          <div class="pl-row">
            <button class="btn ghost" data-act="pause">${W.paused ? 'Fortsetzen' : 'Anhalten'}</button>
            <button class="btn" data-act="next">Weiter ›</button>
          </div>` : `
          <div class="pl-done">
            <span>Geschafft:</span>
            <button class="icon-btn" data-act="minus">−</button>
            <b id="pl-doneval">${doneVal}</b>
            <button class="icon-btn" data-act="plus">+</button>
          </div>
          <button class="btn primary xl" data-act="done">Fertig ✓</button>`}
        <div class="pl-row small">
          <button class="link" data-act="prev">‹ Zurück</button>
          <button class="link" data-act="skip">Überspringen ›</button>
        </div>
        ${techBox(ex)}
      </div>`;
  }
  root.innerHTML = header + body;
  startVisuals(root);
  if (s.kind === 'rest' || s.mode === 'time') {
    const left = W.paused ? W.pausedLeft / 1000 : (W.endAt - Date.now()) / 1000;
    $('#pl-count').textContent = fmtSec(left);
    $('#pl-ring').style.setProperty('--p', String(Math.max(0, left) / s.seconds));
  }
  root.onclick = onClick;
}

/** Technik der Übung – dauerhaft sichtbar unter den Bedienelementen. */
function techBox(ex) {
  const list = (items) => items.map((x) => `<li>${x}</li>`).join('');
  return `
    <section class="pl-tech">
      <h3>Technik: ${ex.name}</h3>
      ${ex.hint ? `<p>Stufe ${ex.level + 1} von ${ex.levels.length}: ${ex.hint}</p>` : ''}
      <ol>${list(ex.steps)}</ol>
      <h4>Darauf achten</h4>
      <ul>${list(ex.cues)}</ul>
      ${ex.mistakes?.length ? `<h4>Häufige Fehler</h4><ul>${list(ex.mistakes)}</ul>` : ''}
    </section>`;
}

function workLine(s) {
  const w = stepWeight(s);
  const what = s.mode === 'reps' || s.emom ? `${s.reps} Wdh.${s.perSide ? ' pro Seite' : ''}` : `${s.seconds} s${s.side ? ` · ${s.side}` : ''}`;
  return `${what}${w ? ` · ${kg(w)}` : ''}`;
}

function onClick(e) {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  const s = W.steps[W.i];
  coach.unlock();
  switch (act) {
    case 'close':
      if (confirm('Training beenden? Bisherige Sätze werden gespeichert.')) finish(true);
      break;
    case 'done':
      W.done[W.i] = W.done[W.i] ?? s.reps;
      coach.beep({ freq: 880, ms: 100 });
      enterStep(W.i + 1);
      break;
    case 'plus':
    case 'minus': {
      const v = Math.max(0, (W.done[W.i] ?? s.reps) + (act === 'plus' ? 1 : -1));
      W.done[W.i] = v;
      $('#pl-doneval').textContent = v;
      break;
    }
    case 'next':
      if (s.kind === 'work' && s.mode === 'time') W.done[W.i] = s.reps ?? 1;
      enterStep(W.i + 1);
      break;
    case 'skip':
      delete W.done[W.i];
      enterStep(W.i + 1);
      break;
    case 'prev': {
      let j = W.i - 1;
      while (j > 0 && W.steps[j].kind === 'rest') j--;
      enterStep(Math.max(0, j));
      break;
    }
    case 'pause':
      togglePause();
      break;
    case 'plus15':
      W.endAt += 15000;
      if (W.paused) W.pausedLeft += 15000;
      break;
    case 'weight':
      chooseWeight(s);
      break;
    case 'level':
      chooseLevel(s);
      break;
  }
}

function chooseWeight(s) {
  const b = bells();
  const cur = stepWeight(s);
  const dlg = document.createElement('div');
  dlg.className = 'sheet';
  dlg.innerHTML = `<div class="sheet-card"><h3>Kettlebell für ${EX[s.ex].name}</h3>
    <div class="chips">${EX[s.ex].bodyweightStart ? `<button class="chip ${cur === 0 ? 'on' : ''}" data-w="0">ohne</button>` : ''}${b.map((x) => `<button class="chip ${x === cur ? 'on' : ''}" data-w="${x}">${x} kg</button>`).join('')}</div>
    <button class="btn ghost" data-w="">Abbrechen</button></div>`;
  document.body.appendChild(dlg);
  dlg.onclick = (e) => {
    const t = e.target.closest('[data-w]');
    if (!t && e.target !== dlg) return;
    if (t && t.dataset.w) {
      if (s.warmupSet) W.warmWeight = Number(t.dataset.w);
      else W.weights[s.ex] = Number(t.dataset.w);
      render();
    }
    dlg.remove();
  };
}

/** Stufe im Training wechseln: gilt für alle weiteren Sätze dieser Übung und wird gespeichert. */
function chooseLevel(s) {
  const ex = EX[s.ex];
  const cur = stepLevel(s);
  const dlg = document.createElement('div');
  dlg.className = 'sheet';
  dlg.innerHTML = `<div class="sheet-card"><h3>Stufe für ${ex.name}</h3>
    <ol class="levels">${ex.levels.map((l, i) => `<li><button class="${i === cur ? 'on' : ''}" data-lv="${i}"><b>${i + 1} · ${l.name}</b></button></li>`).join('')}</ol>
    <button class="btn ghost" data-lv="">Abbrechen</button></div>`;
  document.body.appendChild(dlg);
  dlg.onclick = (e) => {
    const t = e.target.closest('[data-lv]');
    if (!t && e.target !== dlg) return;
    if (t && t.dataset.lv !== '') {
      const lv = Number(t.dataset.lv);
      W.levels[s.ex] = lv;
      // einseitig oder beidseitig kann sich mit der Stufe ändern (z. B. einarmiges Rudern)
      const uni = exAt(s.ex, lv).unilateral;
      W.steps.forEach((x) => { if (x.ex === s.ex && !x.fixedLevel && x.level !== null && x.level !== undefined && x.mode === 'reps') x.perSide = uni; });
      render();
    }
    dlg.remove();
  };
}

// ---------------- Abschluss ----------------

function collectResults() {
  const byBlock = new Map();
  W.steps.forEach((s, idx) => {
    // Aufwärmsatz zählt nicht für Verlauf, Volumen und Steigerung
    if (s.kind !== 'work' || s.warmupSet || W.done[idx] === undefined) return;
    const key = `${s.bi}|${s.ex}`;
    if (!byBlock.has(key)) byBlock.set(key, { block: s.blk ?? W.blocks[s.bi], ex: s.ex, weight: stepWeight(s), level: stepLevel(s), done: [], target: s.target ?? s.reps, perSide: s.perSide, mode: s.mode, seconds: 0 });
    const r = byBlock.get(key);
    if (s.mode === 'reps' || s.emom) r.done.push(W.done[idx]);
    if (s.mode === 'time') r.seconds += s.seconds;
  });
  return [...byBlock.values()];
}

function finish(early = false) {
  clearInterval(W.tick);
  const results = collectResults();
  const rateable = results.filter((r) => PROGRESSIVE.includes(r.block.type) && r.block.section === undefined);
  const duration = Math.round((Date.now() - W.startedAt) / 1000);
  coach.beep({ freq: 990, ms: 200, times: 3 });
  const bye = early
    ? vary('early', ['Okay, wir hören hier auf. Gut, dass du trainiert hast.', 'Training beendet. Jede Einheit zählt.'])
    : vary('bye', ['Geschafft! Richtig gutes Training heute.', 'Das war\'s. Starke Einheit!', 'Fertig! Richtig gut gemacht heute.']);

  const root = $('#player .pl-inner');
  const ratings = {};
  rateable.forEach((r) => (ratings[r.ex] = 'gut'));
  const uniq = [...new Map(rateable.map((r) => [r.ex, r])).values()];
  // Abschluss-Ansage nach den Schluss-Tönen
  setTimeout(() => W && coach.say(uniq.length && !early ? `${bye} Sag mir noch kurz, wie schwer es war.` : bye, { interrupt: true }), 700);

  root.innerHTML = `
    <header class="pl-head"><span></span><div class="pl-title"><small>Geschafft</small><span>${W.workout.name}</span></div><span></span></header>
    <div class="pl-finish">
      <div class="trophy">${ICON.check}</div>
      <h2>${early ? 'Training beendet' : 'Training geschafft!'}</h2>
      <p class="muted">Dauer ${fmt(duration)} · ${results.length} Übungen</p>
      ${uniq.length ? `<h3>Wie schwer war es?</h3>
      <p class="muted small">Daraus berechnet der Trainer dein nächstes Ziel. Im letzten Satz wären noch sauber gegangen: <b>leicht</b> 4 oder mehr Wdh. · <b>gut</b> 2–3 Wdh. · <b>schwer</b> höchstens 1, die Technik hat gelitten oder es hat wehgetan.</p>
      <div class="rate-list">${uniq.map((r) => `
        <div class="rate" data-ex="${r.ex}">
          <div><b>${EX[r.ex].name}</b><br><small>${r.block.type === 'ladder' ? `${Math.floor(r.done.length / r.block.rungs.length)} Leitern` : `${r.done.join(' · ')} Wdh.`} · ${r.level !== null ? `Stufe ${r.level + 1}` : kg(r.weight)}</small></div>
          <div class="seg">
            <button data-r="leicht">leicht</button><button data-r="gut" class="on">gut</button><button data-r="schwer">schwer</button>
          </div>
        </div>`).join('')}</div>` : ''}
      <div id="sugg"></div>
      <button class="btn primary xl" data-act="save">Speichern</button>
      <button class="link" data-act="discard">Nicht speichern</button>
    </div>`;

  const renderSugg = () => {
    const res = uniq.map((r) => ({ ...r, rating: ratings[r.ex] }));
    const sg = suggestions(res);
    $('#sugg').innerHTML = sg.length ? `<h3>Dein Trainer schlägt vor</h3><ul class="sugg">${sg.map((x) =>
      `<li class="${x.changed ? 'up' : ''}"><b>${x.name}</b><br>${x.text}</li>`).join('')}</ul>` : '';
    return sg;
  };
  let sg = renderSugg();

  root.onclick = (e) => {
    const rb = e.target.closest('[data-r]');
    if (rb) {
      const row = rb.closest('.rate');
      row.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', b === rb));
      ratings[row.dataset.ex] = rb.dataset.r;
      sg = renderSugg();
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'discard') {
      if (confirm('Dieses Training wirklich verwerfen?')) exitWorkout();
    }
    if (act === 'save') {
      saveSession(results, ratings, sg, duration, early);
      exitWorkout();
    }
  };
}

function saveSession(results, ratings, sg, duration, early) {
  update((st) => {
    const entries = results.map((r) => ({
      ex: r.ex, weight: r.weight, sets: r.done, perSide: r.perSide, seconds: r.seconds || undefined,
      rating: ratings[r.ex], type: r.block.type, level: r.level ?? undefined,
    }));
    const volume = entries.reduce((t, en) => t + (en.weight || 0) * (en.sets || []).reduce((a, b) => a + b, 0) * (en.perSide ? 2 : 1), 0);
    st.history.unshift({
      id: Date.now().toString(36),
      date: new Date().toISOString(),
      programId: W.program.id,
      workoutId: W.workout.id,
      workoutName: W.workout.name,
      duration, volume: Math.round(volume), early,
      entries,
    });
    // Gewichte und Stufen, die im Training gewechselt wurden, übernehmen
    Object.entries(W.weights).forEach(([exId, w]) => (exState(exId).weight = w));
    Object.entries(W.levels).forEach(([exId, lv]) => (exState(exId).level = lv));
    // Steigerungen übernehmen
    sg.forEach((x) => {
      const s = exState(x.ex);
      if (!x.bw) s.weight = x.next.weight; // Block ohne Kettlebell: Kettlebell-Gewicht nicht anfassen
      s[x.field] = x.next.value;
      if (x.next.level !== undefined) s.level = x.next.level;
      s.fails = x.fails;
    });
    if (!early || results.length) programProgress(W.program.id).done += 1;
  });
}
