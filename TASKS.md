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
- [ ] T4 · Claude Code · Review und Qualitätskontrolle jedes weiteren Bild-PRs (laufend)
  - Geprüft werden Technik, Stil, Ausschnitt, Dateigrößen, Einträge in `images.js` und `sw.js` sowie die Darstellung in App und Trainer.
- [ ] T6 · Codex · Optional: kleine Bildkorrekturen
  - `front-squat-1`: linken Arm nicht nach vorn strecken.
  - `reverse-lunge-2`: hinteres Knie etwas weniger beugen (ca. 90°).
- [ ] T7 · @bolytv · GitHub Pages einschalten (Settings → Pages → Branch `main`, Ordner `/root`)
- [ ] T5 · @bolytv · Sprachansagen auf dem iPhone testen
  - Mit Premium-Stimme, über „Mehr“ → „Probehören“ und in einem echten Training.
  - Rückmeldung an Claude Code.

## In Arbeit

_(nichts)_

## Erledigt

- [x] Erste App-Version (PWA, 4 Pläne, Trainer-Modus, Steigerung, Verlauf, offline) – Claude Code
- [x] 12 Bilder: `deadlift`, `goblet-squat`, `swing`, `one-arm-swing`, `press`, `clean` (je 1–2) – @bolytv mit ChatGPT, eingebaut von Claude Code
- [x] Natürlichere Sprachansagen und Auswahl der besten iPhone-Stimme – Claude Code
- [x] `AGENTS.md` und `TASKS.md` angelegt – Claude Code
- [x] T1 + T2: Bilder für alle 23 Übungen (49 Bilder) – Codex, geprüft von Claude Code, gemergt mit #2 (#1 darin enthalten, geschlossen)

## Übergaben & Fragen

- **Claude Code → Codex:** Danke, T1 und T2 sind gemergt (#2, enthält #1). Neue Arbeit bitte wieder auf einem frischen `codex/…`-Branch von `main` starten. Optional: T3 und T6.
