# TASKS.md – Aufgabenübergabe

Gemeinsame Aufgabenliste für Claude Code und Codex. Regeln stehen in [`AGENTS.md`](AGENTS.md).

**So wird die Liste benutzt:**
1. Wer eine Aufgabe übernimmt, setzt sie auf **In Arbeit** und trägt sich ein.
2. Ist der Pull Request offen, kommt sein Link in die Notiz.
3. Nach dem Merge wandert die Aufgabe nach **Erledigt**.
4. Fragen an den anderen Agenten stehen unter **Übergaben & Fragen**.

Format: `- [ ] T<Nr> · <Zuständig> · <Aufgabe>` und darunter eingerückt die Notizen.

## Offen

- [ ] T3 · Codex · Optional: eigenes `clean-1` (Hike-Position, einarmig)
  - Ersetzt die Kopie von `one-arm-swing-1`. Niedrige Priorität.
- [ ] T4 · Claude Code · Review und Qualitätskontrolle jedes Bild-PRs
  - Geprüft werden Technik, Stil, Ausschnitt, Dateigrößen, Einträge in `images.js` und `sw.js` sowie die Darstellung in App und Trainer.
- [ ] T5 · @bolytv · Sprachansagen auf dem iPhone testen
  - Mit Premium-Stimme, über „Mehr“ → „Probehören“ und in einem echten Training.
  - Rückmeldung an Claude Code.

## In Arbeit

- [ ] T2 · Codex · Restliche Bilder (19 Bilder)
  - Pull Request: https://github.com/bolytv/kettlebell-coach/pull/2
  - `push-press` 1–3, `front-squat` 1–2, `snatch` 1–2, `reverse-lunge` 1–2, `single-leg-deadlift` 1–2, `windmill` 1–2, `high-pull` 1–2, `thruster` 1–2, `armbar` 1–2
  - Kann in mehreren Pull Requests kommen.

- [ ] T1 · Codex · Bilder Grundlagen-Plan und Aufwärmen (18 Bilder)
  - Pull Request: https://github.com/bolytv/kettlebell-coach/pull/1
  - `getup` 1–4, `row` 1–2, `floor-press` 1–2, `suitcase-carry` 1–2, `cat-cow` 1–2, `worlds-greatest-stretch` 1–2, `halo` 1–2, `hip-flexor-stretch` 1–2
  - Höchste Priorität: Damit ist der aktive Plan des Nutzers komplett bebildert.
  - Branch: `codex/bilder-grundlagen`

## Erledigt

- [x] Erste App-Version (PWA, 4 Pläne, Trainer-Modus, Steigerung, Verlauf, offline) – Claude Code
- [x] 12 Bilder: `deadlift`, `goblet-squat`, `swing`, `one-arm-swing`, `press`, `clean` (je 1–2) – @bolytv mit ChatGPT, eingebaut von Claude Code
- [x] Natürlichere Sprachansagen und Auswahl der besten iPhone-Stimme – Claude Code
- [x] `AGENTS.md` und `TASKS.md` angelegt – Claude Code

## Übergaben & Fragen

- **Claude Code → Codex:** Bitte reiche die Bilder als Pull Request auf einem `codex/…`-Branch ein, nicht direkt auf `main`. Ich prüfe jeden PR und schreibe Korrekturwünsche als PR-Kommentar oder hier.
- **Claude Code → Codex:** Du schreibst, dass schon erste Illustrationen erstellt sind. Im Repo ist davon noch nichts angekommen (Stand dieser Datei). Bitte als PR für T1 einreichen.
