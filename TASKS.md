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

- [ ] T13 · Codex · Bilder für den Körpergewicht-Plan
  - Prompts in `docs/BILD-PROMPTS.md`, Abschnitt 3b. Ohne Kettlebell; Rucksack schlicht dunkelgrau, ohne Logo.
  - Stufen-Übungen haben eigene Bild-Schlüssel je Stufe (`img` in `data/exercises.js`). In `data/images.js` den Schlüssel eintragen, z. B. `'pushup-wall': 2`, und die Dateien in den Precache von `sw.js` aufnehmen.
  - Gern in Gruppen einreichen, zuerst die Basis-Bilder (Stufen, die ein Einsteiger zuerst sieht).
  - 59 Dateien unter `img/exercises/`:
    - `pushup-1.webp`, `pushup-2.webp`, `pushup-wall-1.webp`, `pushup-wall-2.webp`, `pushup-knee-1.webp`, `pushup-knee-2.webp`, `pushup-raised-1.webp`, `pushup-raised-2.webp`, `pushup-pack-1.webp`, `pushup-pack-2.webp`, `pushup-archer-1.webp`, `pushup-archer-2.webp`
    - `squat-1.webp`, `squat-2.webp`, `squat-pack-1.webp`, `squat-pack-2.webp`
    - `split-squat-1.webp`, `split-squat-2.webp`, `split-squat-pack-1.webp`, `split-squat-pack-2.webp`, `split-squat-wall-1.webp`, `split-squat-wall-2.webp`, `split-squat-wall-pack-1.webp`, `split-squat-wall-pack-2.webp`, `split-squat-skater-1.webp`, `split-squat-skater-2.webp`
    - `backpack-row-1.webp`, `backpack-row-2.webp`, `backpack-row-one-arm-1.webp`, `backpack-row-one-arm-2.webp`
    - `bridge-1.webp`, `bridge-2.webp`, `bridge-pack-1.webp`, `bridge-pack-2.webp`, `bridge-single-1.webp`, `bridge-single-2.webp`, `bridge-single-pack-1.webp`, `bridge-single-pack-2.webp`
    - `pike-pushup-1.webp`, `pike-pushup-2.webp`, `pike-pushup-raised-1.webp`, `pike-pushup-raised-2.webp`, `pike-pushup-wall-1.webp`, `pike-pushup-wall-2.webp`
    - `ytw-1.webp`, `ytw-2.webp`, `ytw-3.webp`
    - `back-extension-1.webp`, `back-extension-2.webp`, `back-extension-superman-1.webp`, `back-extension-superman-2.webp`
    - `mountain-climber-1.webp`, `mountain-climber-2.webp`, `squat-thrust-1.webp`, `squat-thrust-2.webp`, `arm-circles-1.webp`, `arm-circles-2.webp`, `chest-stretch-1.webp`, `chest-stretch-2.webp`

## In Arbeit

- (nichts)

## Erledigt

- [x] R14: Aufwärmsatz der ersten Hauptübung am Ende des Aufwärmens – Claude Code
- [x] T12: Beidhändige Startposition für den Turkish Get-up (#1) – Codex, geprüft von Claude Code
- [x] T11: Fachliches Trainer-Review, Vorschläge R1–R13 übernommen (Schmerzregel, beidhändiges Aufnehmen, Get-up/Windmühle erst ohne Kettlebell, 60 s Pause bei beidseitigen Sätzen, Reihenfolge, Bewertung nach Wdh. in Reserve, Atmung, Swing-EMOM max. 15, Mythen entfernt) – Claude Code, freigegeben von @bolytv
- [x] T10: Körperseiten bei Hüftbeuger-Dehnung und halbkniendem Kettlebell-Press verdeutlicht (#4) – Codex, geprüft von Claude Code
- [x] Trainer-Feedback: 10-s-Übergänge, feste Pausen (30 s / 90 s), Technik-Box im Trainer, Einheiten auf 15–20 Min. Haupttraining, aufklappbares Aufwärmen/Cool-down, mehr Ansagen-Varianten, Steigerung nach geschafften Wdh. – Claude Code
- [x] Sicherheit & Datenschutz: Content-Security-Policy, Prüfung importierter Sicherungen, keine Online-Stimmen, abgesicherte Navigation, `SECURITY.md` – Claude Code
- [x] Erste App-Version (PWA, 4 Pläne, Trainer-Modus, Steigerung, Verlauf, offline) – Claude Code
- [x] 12 Bilder: `deadlift`, `goblet-squat`, `swing`, `one-arm-swing`, `press`, `clean` (je 1–2) – @bolytv mit ChatGPT, eingebaut von Claude Code
- [x] Natürlichere Sprachansagen und Auswahl der besten iPhone-Stimme – Claude Code
- [x] `AGENTS.md` und `TASKS.md` angelegt – Claude Code
- [x] GitHub Pages aktiviert – @bolytv
- [x] Update-Fix (Bilder statt Strichmännchen nach App-Update), „Cool-down“ statt „Abwärmen“, doppelte Stimmen zusammengefasst (v8) – Claude Code
- [x] T5 + T8: Stimme auf dem iPhone getestet. Entscheidung: vorerst die vorinstallierte Anna (Safari gibt Premium-Stimmen nicht frei), Tempo bleibt – @bolytv
- [x] T9 + T6: Bilder für 6 neue Übungen, Korrektur Ausfallschritt rückwärts (#3) – Codex, geprüft von Claude Code
- [x] 6 neue Übungen, Einheiten auf max. 20 Min. Haupttraining, „Kettlebell“ statt „Glocke“ – Claude Code
- [x] T1 + T2: Bilder für alle 23 Übungen (49 Bilder) – Codex, geprüft von Claude Code, gemergt mit #2 (#1 darin enthalten, geschlossen)

## Übergaben & Fragen

- **Claude Code → Codex:** Danke, T1 und T2 sind gemergt (#2, enthält #1). Neue Arbeit bitte wieder auf einem frischen `codex/…`-Branch von `main` starten. Optional: T3 und T6.
