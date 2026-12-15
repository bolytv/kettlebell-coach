// Trainingspläne.
// Block-Typen:
//  sets     { ex, sets, reps:[min,max] }                       – Sätze mit Wiederholungsbereich (Doppel-Progression)
//  ladder   { ex, rungs:[1,2,3], ladders:[min,max], restRung } – Leitern, Progression über Anzahl Leitern
//  emom     { ex, minutes, reps:[min,max] }                    – jede Minute X Wdh., Rest der Minute Pause
//  interval { name, work, rest, rounds, exercises:[…] }        – z. B. Tabata, Übungen im Wechsel
//  circuit  { rounds, rest, items:[{ex, reps}|{ex, seconds}] } – Zirkel, Pause nach jeder Runde
//  timed    { ex, seconds, sides, rounds, rest, light, note }  – Zeitübung (Mobilität, Tragen, Halten)
//  pair     { name, rounds, intervall, items:[{ex, reps:[min,max]}, …] }
//                                                              – Supersatz: zwei Übungen im Wechsel, jede mit
//                                                                eigenem Wiederholungsbereich (Doppel-Progression);
//                                                                intervall: true = Intervall-Paar mit kurzen Übergängen
//  rest     { seconds }
//  warmup / cooldown { list }                                  – Standard-Aufwärmen bzw. Cool-down (list: eigene Liste)
// Die Pausen zwischen Sätzen (einseitig 30 s, beidseitig 60 s), beim Übungswechsel (90 s) und
// in Supersätzen setzt js/workout.js zentral (REST).
// Eine Einheit kann die Wechselpause mit changeRest überschreiben.
// Weitere Block-Felder: bw (ohne Kettlebell, auch bei Kettlebell-Übungen), level (feste Stufe
// einer Stufen-Übung, z. B. im Aufwärmen; sonst gilt die aktuelle Stufe des Nutzers).

export const WARMUP = [
  { type: 'timed', ex: 'cat-cow', seconds: 30 },
  { type: 'timed', ex: 'worlds-greatest-stretch', seconds: 30, sides: true },
  { type: 'timed', ex: 'halo', seconds: 30, light: true, note: 'Nach der Hälfte die Richtung wechseln.' },
  { type: 'timed', ex: 'around-the-world', seconds: 30, light: true, note: 'Nach der Hälfte die Richtung wechseln.' },
  { type: 'timed', ex: 'goblet-squat', seconds: 20, light: true, note: 'Unten halten, mit den Ellbogen die Knie sanft nach außen drücken.' },
  { type: 'timed', ex: 'deadlift', seconds: 30, light: true, note: 'Leichte, lockere Wiederholungen – Hüftbeuge einschleifen.' },
];

export const COOLDOWN = [
  { type: 'timed', ex: 'hip-flexor-stretch', seconds: 30, sides: true },
  { type: 'timed', ex: 'cat-cow', seconds: 40 },
];

// Körpergewicht-Plan: Aufwärmen und Cool-down ohne Kettlebell
export const WARMUP_BW = [
  { type: 'timed', ex: 'cat-cow', seconds: 30 },
  { type: 'timed', ex: 'arm-circles', seconds: 30, note: 'Nach der Hälfte die Richtung wechseln.' },
  { type: 'timed', ex: 'worlds-greatest-stretch', seconds: 30, sides: true },
  { type: 'timed', ex: 'squat', level: 0, seconds: 30, note: 'Locker und ohne Rucksack, mit jeder Wiederholung etwas tiefer.' },
  { type: 'timed', ex: 'bridge', level: 0, seconds: 30, note: 'Ohne Rucksack, oben kurz halten.' },
];

export const COOLDOWN_BW = [
  { type: 'timed', ex: 'chest-stretch', seconds: 30, sides: true },
  { type: 'timed', ex: 'hip-flexor-stretch', seconds: 30, sides: true },
  { type: 'timed', ex: 'cat-cow', seconds: 40 },
];

const WARM_BW = { type: 'warmup', list: WARMUP_BW };
const COOL_BW = { type: 'cooldown', list: COOLDOWN_BW };

export const PROGRAMS = [
  {
    id: 'grundlagen',
    name: 'Grundlagen: Technik & Basis',
    short: 'Grundlagen',
    goal: 'Technik',
    level: 'Einsteiger',
    weeks: 4,
    perWeek: 3,
    description:
      'Der Einstieg: Du lernst die wichtigsten Grundmuster – Hüftbeuge (Kreuzheben, Swing), Kniebeuge, Ziehen, Drücken, Rumpfstabilität und den Turkish Get-up. Wiederholungen werden langsam gesteigert, bevor die nächste Kettlebell dran ist. Technik geht immer vor Gewicht.',
    workouts: [
      {
        id: 'a',
        name: 'A – Hüftbeuge & Kniebeuge',
        blocks: [
          { type: 'warmup' },
          { type: 'sets', ex: 'deadlift', sets: 3, reps: [8, 12] },
          { type: 'sets', ex: 'swing', sets: 4, reps: [10, 15], note: 'Die Kraft kommt aus der Hüfte – die Arme sind nur Seile.' },
          { type: 'sets', ex: 'goblet-squat', sets: 3, reps: [8, 12] },
          { type: 'sets', ex: 'glute-bridge', sets: 2, reps: [8, 12], note: 'Oben kurz halten und den Po fest anspannen.' },
          { type: 'cooldown' },
        ],
      },
      {
        id: 'b',
        name: 'B – Get-up, Ziehen & Drücken',
        blocks: [
          { type: 'warmup' },
          { type: 'sets', ex: 'getup', sets: 2, reps: [1, 2], note: 'Langsam! Jede Position kurz halten. Erst ohne Kettlebell lernen, zum Beispiel mit einem Schuh auf der Faust.' },
          { type: 'sets', ex: 'row', sets: 3, reps: [8, 12] },
          { type: 'sets', ex: 'floor-press', sets: 2, reps: [8, 12] },
          { type: 'sets', ex: 'dead-bug', sets: 2, reps: [5, 8], note: 'Langsam, der untere Rücken bleibt am Boden.' },
          { type: 'cooldown' },
        ],
      },
    ],
  },
  {
    id: 'kraft',
    name: 'Kraft: Clean, Press & Squat',
    short: 'Kraft',
    goal: 'Kraft',
    level: 'Nach den Grundlagen',
    weeks: 6,
    perWeek: 3,
    description:
      'Klassisches Krafttraining mit einer oder mehreren Kettlebells: Clean & Press als Leitern, Front Squats, Rudern, einbeiniges Kreuzheben und Get-ups. Weniger Wiederholungen, mehr Spannung. Voraussetzung: Swing und Goblet Squat sitzen sauber.',
    workouts: [
      {
        id: 'a',
        name: 'A – Press-Leitern',
        blocks: [
          { type: 'warmup' },
          { type: 'sets', ex: 'clean', sets: 2, reps: [5, 8] },
          { type: 'ladder', ex: 'press', rungs: [1, 2, 3], ladders: [3, 5], restRung: 15, note: 'Leiter: 1, 2, 3 Wdh. pro Seite, dann von vorne.' },
          { type: 'timed', ex: 'suitcase-carry', seconds: 35, sides: true, rounds: 3, note: 'Aufrecht gehen, die Schultern bleiben gerade.' },
          { type: 'cooldown' },
        ],
      },
      {
        id: 'b',
        name: 'B – Get-up & Ziehen',
        blocks: [
          { type: 'warmup' },
          { type: 'timed', ex: 'armbar', seconds: 20, sides: true, light: true, note: 'Vorbereitung für den Get-up: Schulter stabil, Blick zur Kettlebell.' },
          { type: 'sets', ex: 'getup', sets: 2, reps: [1, 2] },
          { type: 'sets', ex: 'single-leg-deadlift', sets: 2, reps: [6, 10] },
          { type: 'sets', ex: 'row', sets: 3, reps: [6, 10] },
          { type: 'sets', ex: 'half-kneeling-press', sets: 2, reps: [5, 8] },
          { type: 'cooldown' },
        ],
      },
      {
        id: 'c',
        name: 'C – Beine & Swing-EMOM',
        blocks: [
          { type: 'warmup' },
          { type: 'emom', ex: 'swing', minutes: 8, reps: [10, 15] },
          { type: 'sets', ex: 'deadlift', sets: 2, reps: [6, 10] },
          { type: 'sets', ex: 'front-squat', sets: 2, reps: [5, 8] },
          { type: 'sets', ex: 'lateral-lunge', sets: 2, reps: [6, 10] },
          { type: 'cooldown' },
        ],
      },
    ],
  },
  {
    id: 'kondition',
    name: 'Kondition: Intervalle & Zirkel',
    short: 'Kondition',
    goal: 'Kondition',
    level: 'Swing sitzt sicher',
    weeks: 4,
    perWeek: 3,
    description:
      'Kurze, intensive Einheiten für Ausdauer und Kraftausdauer: Swing-EMOMs, Tabata-Intervalle und Zirkeltraining. Für den Fettabbau zählen vor allem Regelmäßigkeit und Ernährung. Wähle eine Kettlebell, mit der die Technik auch müde sauber bleibt.',
    workouts: [
      {
        id: 'a',
        name: 'A – Swing-EMOM',
        blocks: [
          { type: 'warmup' },
          { type: 'emom', ex: 'swing', minutes: 12, reps: [10, 15], note: 'Jeder Swing kraftvoll. Wenn die Technik nachlässt: abstellen und erst in der nächsten Minute weiter.' },
          { type: 'timed', ex: 'suitcase-carry', seconds: 40, sides: true, rounds: 2, rest: 20 },
          { type: 'cooldown' },
        ],
      },
      {
        id: 'b',
        name: 'B – Doppel-Tabata',
        blocks: [
          { type: 'warmup' },
          { type: 'interval', name: 'Tabata 1', work: 20, rest: 10, rounds: 8, exercises: ['swing', 'goblet-squat'] },
          { type: 'interval', name: 'Tabata 2', work: 20, rest: 10, rounds: 8, exercises: ['high-pull', 'reverse-lunge'], note: 'Einarmige Übungen: bei jeder Runde die Seite wechseln.' },
          { type: 'timed', ex: 'suitcase-carry', seconds: 30, sides: true, rounds: 2 },
          { type: 'timed', ex: 'dead-bug', seconds: 30, rounds: 3, rest: 20, light: true, note: 'Beine im Wechsel, langsam. Der untere Rücken bleibt am Boden.' },
          { type: 'cooldown' },
        ],
      },
      {
        id: 'c',
        name: 'C – Ganzkörper-Zirkel',
        blocks: [
          { type: 'warmup' },
          {
            type: 'circuit', rounds: 5, rest: 60,
            items: [
              { ex: 'deadlift', reps: 10 },
              { ex: 'goblet-squat', reps: 10 },
              { ex: 'swing', reps: 12 },
              { ex: 'row', reps: 6 },
              { ex: 'thruster', reps: 5 },
            ],
          },
          { type: 'cooldown' },
        ],
      },
    ],
  },
  {
    id: 'koerpergewicht',
    name: 'Körpergewicht',
    short: 'Körpergewicht',
    goal: 'Ohne Kettlebell',
    level: 'Allgemeine Fitness',
    weeks: 6,
    perWeek: 4,
    bw: true,
    description:
      'Ganzkörpertraining mit dem eigenen Körpergewicht – nur Boden, Wand und ein beladbarer Rucksack. Du steigerst dich vor allem über schwerere Stufen einer Übung, nicht nur über mehr Wiederholungen: Hast du das obere Ziel geschafft, schlägt der Trainer die nächste Stufe vor. Kurze, dichte Einheiten mit Supersätzen, Intervall-Paaren, Leitern und Tabata. Auf jeden Druck kommt ein Zug: Rudern mit dem Rucksack, Y-T-W und Rückenstrecker. Rucksack: leicht etwa 5 kg, mittel etwa 10 kg, schwer 15 kg oder mehr (1 Liter Wasser = 1 kg). Flaschen oder Bücher fest verpacken, Schweres nah an den Rücken, alle Gurte straff. 4 Einheiten pro Woche, zum Beispiel Montag, Dienstag, Donnerstag und Freitag.',
    workouts: [
      {
        id: 'a',
        name: 'A – Supersätze: Drücken, Ziehen, Beine',
        blocks: [
          WARM_BW,
          { type: 'pair', name: 'Supersatz 1', rounds: 3, bw: true, items: [{ ex: 'pushup', reps: [5, 12] }, { ex: 'backpack-row', reps: [8, 15] }] },
          { type: 'pair', name: 'Supersatz 2', rounds: 3, bw: true, items: [{ ex: 'squat', reps: [10, 20] }, { ex: 'back-extension', reps: [8, 15] }] },
          { type: 'timed', ex: 'dead-bug', seconds: 30, rounds: 2, bw: true, note: 'Ohne Kettlebell: Arme gestreckt zur Decke. Arm und Bein gegengleich langsam absenken.' },
          COOL_BW,
        ],
      },
      {
        id: 'b',
        name: 'B – Intervall-Paare',
        changeRest: 60, // dichte Einheit: kürzere Pause zwischen den Intervallen
        blocks: [
          WARM_BW,
          { type: 'pair', name: 'Intervall 1', rounds: 4, intervall: true, bw: true, note: 'Im Wechsel, nur kurze Übergänge. Geht es nicht mehr sauber, lieber eine Wiederholung weniger.', items: [{ ex: 'split-squat', reps: [6, 10] }, { ex: 'pike-pushup', reps: [4, 8] }] },
          { type: 'pair', name: 'Intervall 2', rounds: 4, intervall: true, bw: true, items: [{ ex: 'bridge', reps: [10, 15] }, { ex: 'ytw', reps: [4, 8] }] },
          { type: 'timed', ex: 'dead-bug', seconds: 30, rounds: 2, rest: 20, bw: true, note: 'Ohne Kettlebell: Arme gestreckt zur Decke. Arm und Bein gegengleich langsam absenken.' },
          COOL_BW,
        ],
      },
      {
        id: 'c',
        name: 'C – Leitern & Tabata',
        blocks: [
          WARM_BW,
          { type: 'ladder', ex: 'pushup', rungs: [1, 2, 3], ladders: [3, 4], restRung: 15, bw: true, note: 'Leiter: 1, 2, 3 Wiederholungen, dann von vorne.' },
          { type: 'ladder', ex: 'backpack-row', rungs: [2, 4, 6], ladders: [3, 4], restRung: 15, bw: true, note: 'Leiter: 2, 4, 6 Wiederholungen, dann von vorne.' },
          { type: 'interval', name: 'Tabata', work: 20, rest: 10, rounds: 8, exercises: ['squat', 'mountain-climber'], bw: true },
          COOL_BW,
        ],
      },
      {
        id: 'd',
        name: 'D – Einbeinig, Schultern & Tabata',
        blocks: [
          WARM_BW,
          { type: 'pair', name: 'Supersatz 1', rounds: 3, bw: true, items: [{ ex: 'split-squat', reps: [6, 10] }, { ex: 'backpack-row', reps: [8, 15] }] },
          { type: 'pair', name: 'Supersatz 2', rounds: 2, bw: true, items: [{ ex: 'pike-pushup', reps: [4, 8] }, { ex: 'back-extension', reps: [8, 15] }] },
          { type: 'interval', name: 'Tabata', work: 20, rest: 10, rounds: 8, exercises: ['squat-thrust', 'mountain-climber'], bw: true },
          COOL_BW,
        ],
      },
    ],
  },
  {
    id: 'mobilitaet',
    name: 'Mobilität & Rücken',
    short: 'Mobilität',
    goal: 'Beweglichkeit',
    level: 'Alle',
    weeks: 0,
    perWeek: 2,
    description:
      'Rund 12 Minuten für Hüfte, Schultern und Rücken – als Ausgleich zum Sitzen, an trainingsfreien Tagen oder als lockere Einheit nach dem Krafttraining.',
    workouts: [
      {
        id: 'a',
        name: 'Mobilität & Rücken',
        changeRest: 30, // lockere Einheit: kurze Pausen auch beim Übungswechsel
        blocks: [
          { type: 'timed', ex: 'cat-cow', seconds: 60 },
          { type: 'timed', ex: 'worlds-greatest-stretch', seconds: 40, sides: true },
          { type: 'timed', ex: 'hip-flexor-stretch', seconds: 45, sides: true },
          { type: 'timed', ex: 'halo', seconds: 45, light: true, note: 'Nach der Hälfte die Richtung wechseln.' },
          { type: 'timed', ex: 'goblet-squat', seconds: 45, light: true, note: 'Unten halten und sanft hin und her wiegen.' },
          { type: 'timed', ex: 'armbar', seconds: 30, sides: true, light: true },
          { type: 'sets', ex: 'windmill', sets: 2, reps: [3, 5], note: 'Erst ohne Kettlebell lernen, der Arm zeigt trotzdem senkrecht nach oben.' },
          { type: 'timed', ex: 'suitcase-carry', seconds: 30, sides: true },
        ],
      },
    ],
  },
];

export const PROGRAM = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));
