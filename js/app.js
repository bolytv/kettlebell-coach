import { EXERCISES, EX, CATEGORIES, PACK_HINT } from '../data/exercises.js';
import { PROGRAMS, PROGRAM, WARMUP, COOLDOWN } from '../data/programs.js';
import { visualHtml, filmstripHtml, startVisuals } from './figure.js';
import { get, update, save, exState, bells, programProgress, replaceAll, resetAll } from './store.js';
import { estimateMinutes, estimateParts, targetFor, weightFor, warmupSet, exAt, levelOf } from './workout.js';
import { startWorkout } from './player.js';
import * as coach from './coach.js';
import { ICON } from './icons.js';

const $ = (s, r = document) => r.querySelector(s);
const view = () => $('#view');
const DAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const DAYS_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const GOALS = [
  ['technik', 'Technik lernen'],
  ['kraft', 'Kraft'],
  ['kondition', 'Kondition / Fettabbau'],
  ['mobil', 'Beweglichkeit / Rücken'],
];
const kg = (w) => (w ? `${String(w).replace('.', ',')} kg` : '–');
const dateStr = (iso) => new Date(iso).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
const mins = (s) => `${Math.round(s / 60)} min`;
// Stufe als Text (Index → „Stufe 3“)
const stufe = (lv) => `Stufe ${lv + 1}`;

// ---------------- Router ----------------

const routes = {
  heute: renderToday,
  plaene: renderPrograms,
  plan: renderProgram,
  uebungen: renderExercises,
  uebung: renderExercise,
  verlauf: renderHistory,
  einstellungen: renderSettings,
  start: renderSetup,
};

function route() {
  const st = get();
  let [name, ...args] = location.hash.replace(/^#\/?/, '').split('/');
  if (!st.profile.onboarded && name !== 'start') return (location.hash = '#/start');
  if (!Object.hasOwn(routes, name)) name = 'heute';
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === name || (name === 'plan' && a.dataset.tab === 'plaene') || (name === 'uebung' && a.dataset.tab === 'uebungen')));
  document.body.classList.toggle('no-tabs', name === 'start');
  routes[name](...args.map((a) => { try { return decodeURIComponent(a); } catch { return ''; } }));
  startVisuals(view());
  window.scrollTo(0, 0);
}

let inAppNav = 0; // Seitenwechsel innerhalb der App (für den Zurück-Link)
window.addEventListener('hashchange', () => { inAppNav++; route(); });

// ---------------- Hilfen ----------------

function nextWorkout(pid) {
  const p = Object.hasOwn(PROGRAM, pid) && PROGRAM[pid];
  const pr = programProgress(pid);
  return { program: p, workout: p.workouts[pr.done % p.workouts.length], index: pr.done % p.workouts.length };
}

// Aufwärmen und Cool-down: Übungen zum Aufklappen
const EXTRA = {
  warmup: { title: 'Aufwärmen', list: WARMUP },
  cooldown: { title: 'Cool-down', list: COOLDOWN },
};

function extraBlock(b, workout) {
  const { title } = EXTRA[b.type];
  const base = b.list ?? EXTRA[b.type].list; // eigener Ablauf, z. B. im Körpergewicht-Plan
  // Am Ende des Aufwärmens: Aufwärmsatz der ersten Hauptübung
  const ws = b.type === 'warmup' && warmupSet(workout);
  const list = ws ? [...base, ws] : base;
  const min = Math.round(estimateParts({ blocks: list.map((x) => ({ ...x, section: title })) })[title] / 60);
  const items = list.map((x) => {
    const e = EX[x.ex].levels ? exAt(x.ex, x.level ?? levelOf(x.ex)) : EX[x.ex];
    const what = e.levels ? (x.level < levelOf(x.ex) ? 'eine Stufe leichter' : stufe(e.level)) : x.weight ? kg(x.weight) : 'ohne Kettlebell';
    const sub = x.type === 'warmset'
      ? `Aufwärmsatz · ${x.reps} Wdh.${e.unilateral ? ' je Seite' : ''} · ${what}`
      : `${x.seconds} s${x.sides ? ' je Seite' : ''}`;
    return `<li><a href="#/uebung/${x.ex}" class="thumb">${visualHtml(e, { size: 'xs', animate: false })}</a>
      <div><b>${e.name}</b><br><small>${sub}</small></div></li>`;
  }).join('');
  return `<li class="blk"><details><summary><span class="thumb icon">${ICON.flame}</span>
    <div><b>${title}</b><br><small>${list.length} Übungen · ca. ${min} min</small></div></summary>
    <ul class="blocks sub">${items}</ul></details></li>`;
}

function blockSummary(b) {
  if (b.type === 'rest') return { title: 'Pause', sub: `${b.seconds} s` };
  if (b.type === 'interval') return { title: b.name, sub: `${b.rounds} × ${b.work} s Arbeit / ${b.rest} s Pause · ${b.exercises.map((e) => exAt(e).name).join(' ↔ ')}`, ex: b.exercises[0] };
  if (b.type === 'circuit') return { title: `Zirkel · ${b.rounds} Runden`, sub: b.items.map((i) => `${i.reps ?? i.seconds + ' s'} ${EX[i.ex].name}`).join(', '), ex: b.items[0].ex };
  if (b.type === 'pair') {
    // Supersatz: je Übung aktuelles Ziel und Stufe
    const parts = b.items.map((it) => {
      const e = exAt(it.ex);
      const reps = targetFor({ type: 'sets', ex: it.ex, reps: it.reps });
      return `${reps}${e.unilateral ? ' je Seite' : ''} ${e.name}${e.levels ? ` (${stufe(e.level)})` : ''}`;
    });
    return { title: `${b.name} · ${b.rounds} Runden${b.intervall ? ', kurze Pausen' : ''}`, sub: parts.join(' ↔ '),
      hint: `Ziel ${b.items.map((it) => `${it.reps[0]}–${it.reps[1]}`).join(' / ')} Wdh.`, ex: b.items[0].ex };
  }
  const ex = exAt(b.ex, b.level ?? levelOf(b.ex));
  const w = weightFor(b);
  const wTxt = w ? ` · ${kg(w)}` : ex.levels ? ` · ${stufe(ex.level)}` : ex.bodyweightStart ? ' · ohne Kettlebell' : '';
  const side = ex.unilateral ? ' pro Seite' : '';
  if (b.type === 'sets') return { title: ex.name, sub: `${b.sets} × ${targetFor(b)} Wdh.${side}${wTxt}`, hint: `Ziel ${b.reps[0]}–${b.reps[1]}`, ex: b.ex };
  if (b.type === 'ladder') return { title: ex.name, sub: `${targetFor(b)} Leitern (${b.rungs.join('-')})${side}${wTxt}`, hint: `Ziel ${b.ladders[0]}–${b.ladders[1]} Leitern`, ex: b.ex };
  if (b.type === 'emom') return { title: `${ex.name} – EMOM`, sub: `${b.minutes} min, jede Minute ${targetFor(b)} Wdh.${wTxt}`, hint: `Ziel ${b.reps[0]}–${b.reps[1]}`, ex: b.ex };
  if (b.type === 'timed') return { title: ex.name, sub: `${b.rounds > 1 ? b.rounds + ' × ' : ''}${b.seconds} s${b.sides ? ' pro Seite' : ''}${wTxt}`, ex: b.ex };
  return { title: b.type, sub: '' };
}

function workoutList(workout, showHints = false) {
  const warm = get().settings.warmup;
  return `<ul class="blocks">${workout.blocks.map((b) => {
    if (b.type === 'warmup' && !warm) return ''; // Aufwärmen in den Einstellungen ausgeschaltet
    if (EXTRA[b.type]) return extraBlock(b, workout);
    const s = blockSummary(b);
    const pic = s.ex ? `<a href="#/uebung/${s.ex}" class="thumb">${visualHtml(exAt(s.ex), { size: 'xs', animate: false })}</a>` : `<span class="thumb icon">${b.type === 'rest' ? ICON.pause : ICON.flame}</span>`;
    return `<li>${pic}<div><b>${s.title}</b><br><small>${s.sub}</small>${showHints && s.hint ? `<br><small class="muted">${s.hint}</small>` : ''}</div></li>`;
  }).join('')}</ul>`;
}

function begin(pid, wIndex) {
  const program = Object.hasOwn(PROGRAM, pid) && PROGRAM[pid];
  const workout = program.workouts[wIndex];
  startWorkout({ program, workout, onExit: () => { route(); applyUpdate(); } });
}

function weekDone() {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return get().history.filter((h) => new Date(h.date) >= monday);
}

// ---------------- Heute ----------------

function renderToday() {
  const st = get();
  const { program, workout, index } = nextWorkout(st.activeProgram);
  const today = new Date().getDay();
  const isDay = st.profile.days.includes(today);
  const doneWeek = weekDone();
  const doneToday = doneWeek.some((h) => new Date(h.date).toDateString() === new Date().toDateString());
  const pr = programProgress(st.activeProgram);
  const total = program.weeks ? program.weeks * program.perWeek : 0;
  const order = [1, 2, 3, 4, 5, 6, 0];

  const week = order.map((d) => {
    const done = doneWeek.some((h) => new Date(h.date).getDay() === d);
    return `<div class="day ${st.profile.days.includes(d) ? 'plan' : ''} ${done ? 'done' : ''} ${d === today ? 'today' : ''}">
      <small>${DAYS[d]}</small><span>${done ? '✓' : st.profile.days.includes(d) ? '•' : ''}</span></div>`;
  }).join('');

  const status = doneToday
    ? 'Heute schon trainiert – stark! Erholung gehört zum Training.'
    : isDay ? `${DAYS_LONG[today]} ist Trainingstag. Auf geht's!` : 'Heute ist kein geplanter Trainingstag. Lust auf eine lockere Mobilitäts-Einheit?';

  view().innerHTML = `
    <header class="top"><h1>Heute</h1><p class="muted">${status}</p></header>
    <section class="week">${week}</section>
    <section class="card hero">
      <div class="hero-head">
        <div><small class="muted">${program.short}${total ? ` · Einheit ${Math.min(pr.done + 1, total)} von ${total}` : ''}</small>
        <h2>${workout.name}</h2>
        <small class="muted">ca. ${estimateMinutes(workout)} min</small></div>
      </div>
      ${workoutList(workout)}
      <button class="btn primary xl" id="go">Training starten</button>
    </section>
    ${total && pr.done >= total ? `<p class="note muted small">Alle ${total} Einheiten von „${program.short}“ geschafft. Unter <a href="#/plaene">Pläne</a> kannst du weitermachen oder wechseln.</p>` : ''}
    ${(!isDay || doneToday) && program.id !== 'mobilitaet' ? `<button class="btn ghost wide" id="mob">Lockere Mobilitäts-Einheit (${estimateMinutes(PROGRAM.mobilitaet.workouts[0])} min)</button>` : ''}
  `;
  $('#go').onclick = () => begin(program.id, index);
  $('#mob') && ($('#mob').onclick = () => begin('mobilitaet', 0));
}

// ---------------- Pläne ----------------

function renderPrograms() {
  const st = get();
  view().innerHTML = `
    <header class="top"><h1>Trainingspläne</h1><p class="muted">Tippe auf einen Plan für Details.</p></header>
    ${PROGRAMS.map((p) => {
      const pr = st.progress[p.id];
      return `<a class="card plan-card ${st.activeProgram === p.id ? 'active' : ''}" href="#/plan/${p.id}">
        <div class="tag">${p.goal}</div>
        <h2>${p.name}</h2>
        <p class="muted small">${p.level} · ${p.weeks ? `${p.weeks} Wochen · ` : ''}${p.perWeek}× pro Woche · ${p.workouts.length} Einheit${p.workouts.length > 1 ? 'en' : ''}</p>
        ${st.activeProgram === p.id ? '<span class="badge">Aktiver Plan</span>' : ''}
        ${pr?.done ? `<small class="muted">${pr.done} Einheiten absolviert</small>` : ''}
      </a>`;
    }).join('')}`;
}

function renderProgram(pid) {
  const p = Object.hasOwn(PROGRAM, pid) && PROGRAM[pid];
  if (!p) return (location.hash = '#/plaene');
  const st = get();
  const pr = programProgress(pid);
  view().innerHTML = `
    <header class="top"><a href="#/plaene" class="back">‹ Pläne</a><h1>${p.name}</h1>
    <p class="muted small">${p.level} · ${p.weeks ? `${p.weeks} Wochen · ` : ''}${p.perWeek}× pro Woche</p></header>
    <p>${p.description}</p>
    ${st.activeProgram === pid ? '<p class="badge">Das ist dein aktiver Plan</p>' : `<button class="btn primary" id="activate">Als aktiven Plan wählen</button>`}
    ${p.workouts.map((w, i) => `
      <section class="card">
        <div class="row-between"><h2>${w.name}</h2><small class="muted">ca. ${estimateMinutes(w)} min</small></div>
        ${workoutList(w, true)}
        <button class="btn" data-start="${i}">Diese Einheit starten</button>
      </section>`).join('')}
    ${pr.done ? `<button class="link" id="reset">Fortschritt in diesem Plan zurücksetzen (${pr.done} Einheiten)</button>` : ''}
  `;
  $('#activate') && ($('#activate').onclick = () => { update((s) => (s.activeProgram = pid)); route(); });
  view().querySelectorAll('[data-start]').forEach((b) => (b.onclick = () => begin(pid, Number(b.dataset.start))));
  $('#reset') && ($('#reset').onclick = () => {
    if (confirm('Zähler für diesen Plan auf 0 setzen? (Verlauf und Gewichte bleiben erhalten)')) {
      update((s) => (s.progress[pid] = { done: 0, startedAt: new Date().toISOString() }));
      route();
    }
  });
}

// ---------------- Übungen ----------------

function renderExercises() {
  view().innerHTML = `
    <header class="top"><h1>Übungen</h1>
    <input type="search" id="q" placeholder="Übung suchen …" autocomplete="off"></header>
    <div id="exlist"></div>`;
  const draw = (q = '') => {
    q = q.toLowerCase();
    $('#exlist').innerHTML = CATEGORIES.map((c) => {
      const list = EXERCISES.filter((e) => e.cat === c.id && (`${e.name} ${e.en}`.toLowerCase().includes(q)));
      if (!list.length) return '';
      return `<h3 class="cat">${c.name}</h3><div class="ex-grid">${list.map((e) => `
        <a class="ex-tile" href="#/uebung/${e.id}">${visualHtml(e, { size: 'sm' })}<b>${e.name}</b><small class="muted">${e.en}</small></a>`).join('')}</div>`;
    }).join('') || '<p class="muted">Keine Übung gefunden.</p>';
    startVisuals(view());
  };
  draw();
  $('#q').oninput = (e) => draw(e.target.value);
}

function renderExercise(id) {
  const e = Object.hasOwn(EX, id) && EX[id];
  if (!e) return (location.hash = '#/uebungen');
  const s = exState(id);
  const lv = levelOf(id);
  const cur = exAt(id, lv); // Stufen-Übung: Bilder der aktuellen Stufe
  const hist = get().history.flatMap((h) => h.entries.filter((en) => en.ex === id && en.sets?.length).map((en) => ({ ...en, date: h.date }))).slice(0, 8);
  view().innerHTML = `
    <header class="top"><a href="#/uebungen" class="back">‹ Zurück</a><h1>${e.name}</h1><p class="muted small">${e.en} · ${e.muscles}</p></header>
    ${visualHtml(cur, { size: 'lg' })}
    ${filmstripHtml(cur)}
    ${e.levels ? `<section class="card"><h3>Stufen</h3>
      <p class="muted small">Deine Stufe: <b>${stufe(lv)} · ${cur.name}</b>${s.reps ? ` · Ziel ${s.reps} Wdh.` : ''}. Hast du das obere Ziel geschafft, schlägt dir der Trainer die nächste Stufe vor. Tippe auf eine Stufe, um selbst zu wechseln.</p>
      <ol class="levels">${e.levels.map((l, i) => `<li><button class="${i === lv ? 'on' : ''}" data-lv="${i}"><b>${i + 1} · ${l.name}</b><small>${l.hint}</small></button></li>`).join('')}</ol>
      ${e.levels.some((l) => /Rucksack/.test(l.name + l.hint)) ? `<p class="muted small">${PACK_HINT}</p>` : ''}</section>` : ''}
    ${e.load !== 'none' ? `<section class="card row-between"><div><small class="muted">Dein Gewicht</small><br><b>${s.weight ? kg(s.weight) : 'ohne Kettlebell'}</b>${s.reps ? ` · Ziel ${s.reps} Wdh.` : ''}</div>
      <div class="chips">${e.bodyweightStart ? `<button class="chip ${s.weight === 0 ? 'on' : ''}" data-w="0">ohne</button>` : ''}${bells().map((b) => `<button class="chip ${b === s.weight ? 'on' : ''}" data-w="${b}">${b}</button>`).join('')}</div></section>` : ''}
    <section class="card"><h3>So geht's</h3><ol>${e.steps.map((x) => `<li>${x}</li>`).join('')}</ol></section>
    <section class="card"><h3>Trainer-Hinweise</h3><ul class="cues">${e.cues.map((x) => `<li>${x}</li>`).join('')}</ul>
      <button class="btn ghost small" id="speak">Vorlesen</button></section>
    <section class="card warn"><h3>Typische Fehler</h3><ul>${e.mistakes.map((x) => `<li>${x}</li>`).join('')}</ul></section>
    ${hist.length ? `<section class="card"><h3>Dein Verlauf</h3><ul class="plain">${hist.map((h) => `<li><span>${dateStr(h.date)}</span><span>${h.sets.join(' · ')} Wdh. · ${Number.isInteger(h.level) ? stufe(h.level) : kg(h.weight)}</span></li>`).join('')}</ul></section>` : ''}
  `;
  view().querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { update(() => (exState(id).weight = Number(b.dataset.w))); route(); }));
  // Stufe wechseln: Ziel wieder unten beginnen, Fehlversuche zurücksetzen
  view().querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => {
    const n = Number(b.dataset.lv);
    if (n === lv) return;
    update(() => { const st = exState(id); st.level = n; delete st.reps; delete st.ladders; st.fails = 0; });
    route();
  }));
  $('.back').onclick = (ev) => { if (inAppNav > 0) { ev.preventDefault(); history.back(); } };
  $('#speak').onclick = () => { coach.unlock(); coach.say(`${coach.spokenName(e)}. ${e.cues.join(' ')}`, { interrupt: true }); };
}

// ---------------- Verlauf ----------------

function renderHistory() {
  const h = get().history;
  const wk = weekDone();
  const totalVol = h.reduce((t, x) => t + (x.volume || 0), 0);
  view().innerHTML = `
    <header class="top"><h1>Verlauf</h1></header>
    <section class="stats">
      <div><b>${h.length}</b><small>Trainings</small></div>
      <div><b>${wk.length}</b><small>diese Woche</small></div>
      <div><b>${(totalVol / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} t</b><small>bewegt</small></div>
    </section>
    ${h.length ? h.map((x) => `
      <details class="card hist">
        <summary><div><b>${x.workoutName}</b><br><small class="muted">${dateStr(x.date)} · ${mins(x.duration)}${x.volume ? ` · ${x.volume.toLocaleString('de-DE')} kg` : ''}${x.early ? ' · vorzeitig beendet' : ''}</small></div></summary>
        <ul class="plain">${x.entries.map((en) => `<li><span>${EX[en.ex]?.name ?? en.ex}</span><span>${en.sets?.length ? en.sets.join(' · ') + ' Wdh.' : en.seconds ? en.seconds + ' s' : ''}${en.weight ? ' · ' + kg(en.weight) : ''}${Number.isInteger(en.level) ? ' · ' + stufe(en.level) : ''}${en.rating ? ` · ${en.rating}` : ''}</span></li>`).join('')}</ul>
        <button class="link danger" data-del="${x.id}">Eintrag löschen</button>
      </details>`).join('') : '<p class="muted">Noch keine Trainings. Dein erstes wartet unter „Heute“.</p>'}
  `;
  view().querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
    if (confirm('Diesen Eintrag löschen?')) { update((s) => (s.history = s.history.filter((x) => x.id !== b.dataset.del))); route(); }
  }));
}

// ---------------- Einstellungen / Einrichtung ----------------

function bellEditor(container, onChange) {
  const draw = () => {
    const b = bells();
    container.innerHTML = `<div class="chips">${b.map((x) => `<button class="chip on" data-rm="${x}" title="Entfernen">${x} kg ✕</button>`).join('')}</div>
      <div class="add-bell">
        <select id="bell-add">${[4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48].filter((x) => !b.includes(x)).map((x) => `<option value="${x}">${x} kg</option>`).join('')}</select>
        <button class="btn small" id="bell-add-btn">+ Hinzufügen</button>
      </div>`;
    container.querySelectorAll('[data-rm]').forEach((el) => (el.onclick = () => {
      if (bells().length <= 1) return alert('Mindestens eine Kettlebell wird benötigt.');
      update((s) => (s.profile.bells = s.profile.bells.filter((x) => x !== Number(el.dataset.rm))));
      draw(); onChange && onChange();
    }));
    $('#bell-add-btn', container).onclick = () => {
      const v = Number($('#bell-add', container).value);
      if (v) update((s) => (s.profile.bells = [...new Set([...s.profile.bells, v])]));
      draw(); onChange && onChange();
    };
  };
  draw();
}

function dayEditor(container) {
  const draw = () => {
    const d = get().profile.days;
    container.innerHTML = `<div class="chips days">${[1, 2, 3, 4, 5, 6, 0].map((x) => `<button class="chip ${d.includes(x) ? 'on' : ''}" data-d="${x}">${DAYS[x]}</button>`).join('')}</div>`;
    container.querySelectorAll('[data-d]').forEach((el) => (el.onclick = () => {
      const x = Number(el.dataset.d);
      update((s) => (s.profile.days = s.profile.days.includes(x) ? s.profile.days.filter((y) => y !== x) : [...s.profile.days, x]));
      draw();
    }));
  };
  draw();
}

function renderSetup() {
  view().innerHTML = `
    <header class="top center"><div class="logo">${ICON.kettlebell}</div><h1>Kettlebell Coach</h1><p class="muted">Dein persönlicher Trainer für Kettlebell-Training. Drei kurze Fragen, dann geht's los.</p></header>
    <section class="card"><h3>1. Welche Kettlebells hast du?</h3><div id="bells"></div></section>
    <section class="card"><h3>2. An welchen Tagen willst du trainieren?</h3><p class="muted small">2–3 Tage mit Pause dazwischen sind für den Anfang ideal.</p><div id="days"></div></section>
    <section class="card"><h3>3. Was sind deine Ziele?</h3><div class="chips" id="goals">${GOALS.map(([id, n]) => `<button class="chip ${get().profile.goals.includes(id) ? 'on' : ''}" data-g="${id}">${n}</button>`).join('')}</div></section>
    <section class="card note"><b>Empfehlung:</b> Starte mit <b>„Grundlagen: Technik & Basis“</b> (4 Wochen). Danach Kraft oder Kondition – Mobilität passt jederzeit dazu.</section>
    <button class="btn primary xl" id="done">Los geht's</button>
    <p class="disclaimer">Training auf eigene Verantwortung. Bei Bluthochdruck, Herz-Kreislauf-Erkrankungen, Schwangerschaft, akuten Rücken- oder Schulterbeschwerden vorher ärztlich abklären lassen. Wenn möglich, die Grundübungen einmal von einer Trainerin oder einem Trainer prüfen lassen.</p>`;
  bellEditor($('#bells'));
  dayEditor($('#days'));
  $('#goals').onclick = (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    const g = b.dataset.g;
    update((s) => (s.profile.goals = s.profile.goals.includes(g) ? s.profile.goals.filter((x) => x !== g) : [...s.profile.goals, g]));
    b.classList.toggle('on');
  };
  $('#done').onclick = () => {
    update((s) => { s.profile.onboarded = true; s.activeProgram = 'grundlagen'; s.ex = {}; });
    location.hash = '#/heute';
  };
}

function renderSettings() {
  const st = get();
  view().innerHTML = `
    <header class="top"><h1>Einstellungen</h1></header>
    <section class="card"><h3>Meine Kettlebells</h3><div id="bells"></div></section>
    <section class="card"><h3>Trainingstage</h3><div id="days"></div></section>
    <section class="card"><h3>Trainer</h3>
      ${toggle('voice', 'Sprachansagen', st.settings.voice)}
      ${toggle('cueTips', 'Technik-Tipps ansagen', st.settings.cueTips)}
      ${toggle('beep', 'Signaltöne (Countdown)', st.settings.beep)}
      ${toggle('vibrate', 'Vibration (nur Android)', st.settings.vibrate)}
      ${toggle('warmup', 'Aufwärmen automatisch einbauen', st.settings.warmup)}
      <label class="field">Sprechtempo <input type="range" id="rate" min="0.7" max="1.3" step="0.05" value="${st.settings.voiceRate}"></label>
      <div id="voice-box"></div>
      <button class="btn ghost" id="test">Probehören</button>
    </section>
    <section class="card"><h3>Gewichte, Stufen & Ziele je Übung</h3>
      <ul class="plain">${Object.entries(st.ex).map(([id, s]) => EX[id] && (EX[id].load !== 'none' || s.reps || (EX[id].levels && Number.isInteger(s.level))) ? `<li><span>${EX[id].name}</span><span>${EX[id].levels ? stufe(levelOf(id)) : kg(s.weight)}${s.reps ? ` · ${s.reps} Wdh.` : ''}${s.emom ? ` · EMOM ${s.emom}` : ''}${s.ladders ? ` · ${s.ladders} Leitern` : ''}</span></li>` : '').join('') || '<li class="muted">Noch keine – wird nach dem ersten Training gefüllt.</li>'}</ul>
    </section>
    <section class="card"><h3>Datensicherung</h3>
      <p class="muted small">Deine Daten liegen nur auf diesem Gerät. Exportiere regelmäßig eine Sicherung.</p>
      <div class="pl-row"><button class="btn" id="export">Exportieren</button>
      <label class="btn ghost">Importieren<input type="file" id="import" accept="application/json" hidden></label></div>
      <button class="link danger" id="reset">Alle Daten löschen</button>
    </section>
    <p class="disclaimer">Stechender oder ausstrahlender Schmerz, Taubheit, Schwindel oder Brustenge: sofort aufhören. Muskelbrennen und Anstrengung sind normal. Die App ersetzt keine Einweisung durch Trainer:innen oder ärztlichen Rat.<br>Kettlebell Coach · Version 1.0</p>`;
  bellEditor($('#bells'));
  dayEditor($('#days'));
  view().querySelectorAll('[data-toggle]').forEach((el) => (el.onchange = () => update((s) => (s.settings[el.dataset.toggle] = el.checked))));
  $('#rate').onchange = (e) => { update((s) => (s.settings.voiceRate = Number(e.target.value))); preview(); };
  drawVoices();
  const off = coach.onVoices(() => ($('#voice-box') ? drawVoices() : off()));
  $('#test').onclick = preview;
  $('#export').onclick = () => {
    const blob = new Blob([JSON.stringify(get(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kettlebell-coach-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $('#import').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data.profile || !Array.isArray(data.history)) throw new Error();
      if (confirm('Aktuelle Daten durch die Sicherung ersetzen?')) { replaceAll(data); route(); }
    } catch { alert('Die Datei ist keine gültige Sicherung.'); }
  };
  $('#reset').onclick = () => {
    if (confirm('Wirklich alle Daten (Verlauf, Gewichte, Einstellungen) löschen?')) { resetAll(); location.hash = '#/start'; route(); }
  };
}

// Typische Coach-Ansagen zum Probehören
const SAMPLES = [
  'Goblet Skwott. Drei Sätze, je zehn Wiederholungen, mit 12 Kilo. Denk dran: Knie nach außen.',
  'Gut gemacht. Kurz durchschnaufen, eine Minute. Als Nächstes: Swings.',
  'Letzter Satz. Gib alles, aber sauber.',
  'Noch zehn Sekunden, mach dich bereit.',
];

function preview() {
  coach.unlock();
  coach.say(coach.vary('sample', SAMPLES), { interrupt: true });
}

const isApple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

/** Stimmenauswahl – beste Stimme zuerst, mit Qualitätshinweis. */
function drawVoices() {
  const box = $('#voice-box');
  if (!box) return;
  const voices = coach.germanVoices();
  const cur = get().settings.voiceName;
  const hint = !coach.hasGoodVoice() && isApple()
    ? `<p class="muted small">Natürlicher klingt eine Premium- oder erweiterte Stimme: in den iPhone-Einstellungen etwa unter Bedienungshilfen › Gesprochene Inhalte › Stimmen › Deutsch z. B. „Anna“ in der Variante Premium oder Erweitert laden. Danach die App neu öffnen.</p>`
    : '';
  box.innerHTML = voices.length
    ? `<label class="field">Stimme <select id="voiceName">
        <option value="">Automatisch: ${coach.voiceLabel(voices[0])}</option>
        ${voices.map((v, i) => `<option value="${coach.voiceId(v)}" ${coach.voiceId(v) === cur || v.name === cur ? 'selected' : ''}>${coach.voiceLabel(v, i === 0 && coach.voiceTier(v) > 0)}</option>`).join('')}
      </select></label>${hint}`
    : `<p class="muted small">Keine deutsche Stimme gefunden.${isApple() ? ' Auf dem iPhone etwa unter Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Deutsch eine Stimme laden, z. B. „Anna“ (Premium oder Erweitert), und die App neu öffnen.' : ''}</p>`;
  $('#voiceName') && ($('#voiceName').onchange = (e) => { update((s) => (s.settings.voiceName = e.target.value)); preview(); });
}

const toggle = (key, label, on) =>
  `<label class="toggle"><span>${label}</span><input type="checkbox" data-toggle="${key}" ${on ? 'checked' : ''}><i></i></label>`;

// ---------------- Start ----------------

// Neue App-Version: Sobald ein neuer Service Worker übernimmt, einmal neu laden,
// damit nicht alte Module (z. B. alte Bilderliste) weiterlaufen. Nie mitten im Training.
let updateReady = false;
function applyUpdate() {
  if (!updateReady || !$('#player').hidden) return;
  updateReady = false;
  // Schutz gegen Reload-Schleifen: höchstens einmal pro 30 s
  const last = Number(sessionStorage.getItem('kb-sw-reload')) || 0;
  if (Date.now() - last < 30000) return;
  sessionStorage.setItem('kb-sw-reload', String(Date.now()));
  location.reload();
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const sw = navigator.serviceWorker;
  let hadController = !!sw.controller; // erster Besuch: beim ersten Übernehmen nicht neu laden
  sw.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }
    updateReady = true;
    applyUpdate();
  });
  sw.register('sw.js').then((reg) => {
    // iOS hält Home-Screen-Apps lange im Speicher: beim Zurückkehren nach Updates schauen
    document.addEventListener('visibilitychange', () => {
      applyUpdate();
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
}
save();
route();
