// Der Trainer: führt Schritt für Schritt durch das Workout.
import { EX } from '../data/exercises.js';
import { buildSteps, suggestions, PROGRESSIVE } from './workout.js';
import { visualHtml, startVisuals } from './figure.js';
import * as coach from './coach.js';
import { ICON } from './icons.js';
import { get, update, exState, bells, programProgress } from './store.js';

const $ = (sel, root = document) => root.querySelector(sel);
const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtSec = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const kg = (w) => (w ? `${String(w).replace('.', ',')} kg` : 'ohne Gewicht');

const PRAISE = ['Stark!', 'Sauber!', 'Weiter so!', 'Gut gemacht!', 'Super!'];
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
    weights: {}, // exId → gewählte Glocke (überschreibt)
    tick: null,
    spokenTips: new Set(),
    lastSpoken10: false,
  };
  coach.unlock();
  coach.keepAwake(true);
  document.body.classList.add('in-workout');
  const root = $('#player');
  root.hidden = false;
  root.innerHTML = '<div class="pl-inner"></div>';
  coach.say(`Los geht's: ${workout.name.replace(/^[A-Z] – /, '')}.`);
  enterStep(0);
}

function stepWeight(s) {
  return W.weights[s.ex] ?? s.weight;
}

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

function announce(s) {
  const ex = EX[s.ex];
  if (s.kind === 'rest') {
    const nx = nextWorkStep(W.i + 1);
    coach.say(`Pause, ${s.seconds} Sekunden.${nx ? ` Als Nächstes: ${EX[nx.ex].name}.` : ''}`);
    return;
  }
  const w = stepWeight(s);
  const parts = [];
  if (s.emom) {
    parts.push(s.setNo === 1 ? `EMOM ${ex.name}. Jede Minute ${s.reps} Wiederholungen.` : `Minute ${s.setNo}. ${s.reps} ${ex.name}.`);
  } else {
    parts.push(ex.name + '.');
    if (s.side) parts.push(s.side === 'links' ? 'Linke Seite.' : 'Rechte Seite.');
    if (s.mode === 'reps') {
      if (s.setTotal > 1 && !s.flow) parts.push(`Satz ${s.setNo} von ${s.setTotal}.`);
      parts.push(`${s.reps} ${s.reps === 1 ? 'Wiederholung' : 'Wiederholungen'}${s.perSide ? ' pro Seite' : ''}.`);
    } else {
      parts.push(`${s.seconds} Sekunden.`);
    }
    if (w && (s.setNo === 1 || s.flow)) parts.push(coach.kiloText(w) + '.');
  }
  if (get().settings.cueTips && !W.spokenTips.has(s.ex) && s.section === 'Training') {
    W.spokenTips.add(s.ex);
    parts.push(`Tipp: ${s.note || pick(ex.cues)}`);
  }
  coach.say(parts.join(' '), { interrupt: true });
}

function enterStep(i) {
  clearInterval(W.tick);
  if (i >= W.steps.length) return finish();
  W.i = i;
  const s = W.steps[i];
  W.paused = false;
  W.lastSpoken10 = false;
  W.lastWhole = null;
  if (s.kind === 'rest' || s.mode === 'time') {
    W.endAt = Date.now() + s.seconds * 1000;
    W.tick = setInterval(onTick, 200);
  }
  render();
  $('#player').scrollTop = 0;
  announce(s);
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

  if (left <= 10.2 && left > 4 && !W.lastSpoken10 && s.seconds >= 30) {
    W.lastSpoken10 = true;
    if (s.kind === 'rest') coach.say('Noch 10 Sekunden.');
  }
  const whole = Math.ceil(left);
  if (whole !== W.lastWhole) {
    W.lastWhole = whole;
    if (whole <= 3 && whole >= 1) coach.beep({ freq: 660, ms: 120 });
  }
  if (left <= 0) {
    coach.beep({ freq: 990, ms: 350 });
    coach.vibrate([150, 80, 150]);
    if (s.kind === 'work' && s.mode === 'time') W.done[W.i] = s.reps ?? 1;
    enterStep(W.i + 1);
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
      <div class="pl-title"><small>${s.kind === 'rest' ? 'Pause' : s.section}</small><span>${W.workout.name}</span></div>
      <span class="pl-elapsed">${elapsed}</span>
    </header>
    <div class="pl-progress"><div style="width:${progressPct()}%"></div></div>`;

  let body = '';
  if (s.kind === 'rest') {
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
          <div class="pl-next-row">${visualHtml(EX[nx.ex], { size: 'xs' })}
          <div><b>${EX[nx.ex].name}</b><br>${workLine(nx)}</div></div></div>` : ''}
      </div>`;
  } else {
    const ex = EX[s.ex];
    const w = stepWeight(s);
    const timed = s.mode === 'time';
    const doneVal = W.done[W.i] ?? s.reps;
    body = `
      <div class="pl-work">
        ${visualHtml(ex, { size: 'lg' })}
        <div class="pl-meta">${s.label || (s.setTotal > 1 ? (s.flow ? `Runde ${s.setNo}/${s.setTotal}` : `Satz ${s.setNo} von ${s.setTotal}`) : '')}${s.side ? ` · <b>${s.side === 'links' ? 'Linke' : 'Rechte'} Seite</b>` : ''}</div>
        <h2 class="pl-ex">${ex.name}</h2>
        <div class="pl-target">
          ${s.mode === 'reps' || s.emom ? `<span class="big">${s.reps}</span><span>Wdh.${s.perSide ? ' pro Seite' : ''}</span>` : ''}
          ${ex.load !== 'none' ? `<button class="chip weight" data-act="weight">${kg(w)} ▾</button>` : ''}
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
        <details class="pl-cues"><summary>Technik-Hinweise</summary>
          <ul>${ex.cues.map((c) => `<li>${c}</li>`).join('')}</ul></details>
        <div class="pl-row small">
          <button class="link" data-act="prev">‹ Zurück</button>
          <button class="link" data-act="skip">Überspringen ›</button>
        </div>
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
      if (Math.random() < 0.3 && s.setNo === s.setTotal) coach.say(pick(PRAISE));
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
  }
}

function chooseWeight(s) {
  const b = bells();
  const cur = stepWeight(s);
  const dlg = document.createElement('div');
  dlg.className = 'sheet';
  dlg.innerHTML = `<div class="sheet-card"><h3>Kettlebell für ${EX[s.ex].name}</h3>
    <div class="chips">${b.map((x) => `<button class="chip ${x === cur ? 'on' : ''}" data-w="${x}">${x} kg</button>`).join('')}</div>
    <button class="btn ghost" data-w="">Abbrechen</button></div>`;
  document.body.appendChild(dlg);
  dlg.onclick = (e) => {
    const t = e.target.closest('[data-w]');
    if (!t && e.target !== dlg) return;
    if (t && t.dataset.w) {
      W.weights[s.ex] = Number(t.dataset.w);
      render();
    }
    dlg.remove();
  };
}

// ---------------- Abschluss ----------------

function collectResults() {
  const byBlock = new Map();
  W.steps.forEach((s, idx) => {
    if (s.kind !== 'work' || W.done[idx] === undefined) return;
    const key = `${s.bi}|${s.ex}`;
    if (!byBlock.has(key)) byBlock.set(key, { block: W.blocks[s.bi], ex: s.ex, weight: stepWeight(s), done: [], target: s.target ?? s.reps, perSide: s.perSide, mode: s.mode, seconds: 0 });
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
  coach.say(early ? 'Training beendet.' : 'Stark! Training geschafft. Wie hat es sich angefühlt?', { interrupt: true });
  coach.beep({ freq: 990, ms: 200, times: 3 });

  const root = $('#player .pl-inner');
  const ratings = {};
  rateable.forEach((r) => (ratings[r.ex] = 'gut'));
  const uniq = [...new Map(rateable.map((r) => [r.ex, r])).values()];

  root.innerHTML = `
    <header class="pl-head"><span></span><div class="pl-title"><small>Geschafft</small><span>${W.workout.name}</span></div><span></span></header>
    <div class="pl-finish">
      <div class="trophy">${ICON.check}</div>
      <h2>${early ? 'Training beendet' : 'Training geschafft!'}</h2>
      <p class="muted">Dauer ${fmt(duration)} · ${results.length} Übungen</p>
      ${uniq.length ? `<h3>Wie schwer war es?</h3>
      <p class="muted small">Daraus berechnet der Trainer dein nächstes Ziel.</p>
      <div class="rate-list">${uniq.map((r) => `
        <div class="rate" data-ex="${r.ex}">
          <div><b>${EX[r.ex].name}</b><br><small>${r.block.type === 'ladder' ? `${Math.floor(r.done.length / r.block.rungs.length)} Leitern` : `${r.done.join(' · ')} Wdh.`} · ${kg(r.weight)}</small></div>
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
      rating: ratings[r.ex], type: r.block.type,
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
    // Gewichte, die im Training gewechselt wurden, übernehmen
    Object.entries(W.weights).forEach(([exId, w]) => (exState(exId).weight = w));
    // Steigerungen übernehmen
    sg.forEach((x) => {
      const s = exState(x.ex);
      s.weight = x.next.weight;
      s[x.field] = x.next.value;
      s.fails = x.fails;
    });
    if (!early || results.length) programProgress(W.program.id).done += 1;
  });
}
