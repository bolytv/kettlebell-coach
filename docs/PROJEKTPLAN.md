# Projektplan Kettlebell Coach

Stand: 16.12.2026 · Grundlage: Vergleich mit anderen Fitness-Apps (Freeletics, Nike Training Club, Fitbod, Hevy, Strong, JEFIT, Seven, Caliber, Apple Fitness+, Kettlebell-Apps, Down Dog) und der laufende Körpergewicht-Plan.

**Leitlinien für alle Pakete**
- Schlicht bleiben: lieber wenige starke Funktionen als viele.
- Datenschutz: Keine Daten verlassen das Gerät. Kein Konto, kein Server, keine Tracker.
- Nur, was in einer iPhone-Web-App (PWA) zuverlässig funktioniert.
- Live geht nichts ohne Freigabe von @bolytv.

**Ablauf**
- Pro Paket arbeitet **ein** Claude-Subagent auf einem eigenen Zweig `claude/<paket>`.
- Die Code-Pakete laufen **nacheinander**, weil sie dieselben Dateien berühren (`js/app.js`, `js/workout.js`, `js/store.js`).
- Codex erstellt die Bilder parallel dazu.
- Nach jedem Paket gibt es einen Komplett-Test (alle Einheiten, keine Fehler, keine Anfragen nach außen), Screenshots und die Freigabe.

Aufwand: **S** = klein (< 1 Agenten-Durchlauf), **M** = mittel (1–2), **L** = groß.

---

## Phase 0 – läuft gerade

| Paket | Inhalt | Wer | Aufwand | Status |
|---|---|---|---|---|
| **P0 Körpergewicht-Plan** | Eigener Plan, 4 Tage pro Woche, Boden, Wand und beladbarer Rucksack. Steigerung über schwerere Varianten (Stufen). | Claude | L | in Arbeit (Zweig `claude/koerpergewicht`) |
| **P0b Bilder Körpergewicht** | Bilder für die neuen Übungen (T13) | Codex | M | wartet auf P0 |

---

## Phase 1 – Jetzt (großer Nutzen, wenig Aufwand)

| Paket | Inhalt | Nutzen | Aufwand | Vorbild |
|---|---|---|---|---|
| **P1 Daten absichern** | **Sicherung übers Teilen-Menü:** Sicherung in Dateien oder iCloud Drive speichern oder per AirDrop senden. Geht nicht an einen Server. **Sanfter Hinweis „Letzte Sicherung vor 30 Tagen“** auf Heute. **Persistenter Speicher:** dauerhaften Speicher beim Browser anfragen. **Installations-Hinweis:** „Zum Home-Bildschirm hinzufügen“ mit Anleitung (nur installiert sind die Daten auf dem iPhone vor dem automatischen Löschen geschützt). | sehr hoch: Ohne Konto ist Datenverlust der schlimmste Fall | S | Strong, Hevy (dort per Konto) |
| **P2 Roter Faden** | **Abschluss eines Plans:** ruhige Bilanz, z. B. „12 Einheiten · Swing 12 → 16 kg“, dazu *eine* Empfehlung für den nächsten Plan mit Knopf „Plan wechseln“. **Neuer kurzer Plan „Aufbau“** zwischen Grundlagen und Kraft/Kondition, mit den schon vorhandenen, bisher ungenutzten Übungen Einarmiger Swing, Push Press und Snatch-Vorstufe. **Klarere Texte, wenn ein Trainingstag ausfällt (A6):** Der Plan rückt einfach weiter, nichts gilt als „verpasst“. | hoch: Nach Woche 4 hören viele auf | S–M | Apple Fitness+, Mark Laurens App (Stufen) |
| **P3 Rekorde & Fortschritt** | **Bestwerte:** Auf dem Abschluss-Bildschirm eine Zeile „Neuer Bestwert: 15 Swings mit 16 kg“. **Übungsseite:** kleine Verlaufslinie (Gewicht × Wiederholungen) als schlichte Grafik, dazu Bestwert und schwerste Kettlebell. Kein 1RM-Rechner. | hoch: Fortschritt wird sichtbar | S–M | Hevy, Strong |

---

## Phase 2 – Als Nächstes

| Paket | Inhalt | Nutzen | Aufwand | Vorbild |
|---|---|---|---|---|
| **P4 Steigerung mit Zwischenstufen + Entlastungswoche** | Der Sprung von 12 auf 16 kg (+33 %) wird eigene Stufe: erst 1 Satz schwer, dann 2, dann alle. An der schwersten Kettlebell geht es mit Tempo, Pausen am Umkehrpunkt oder Dichte weiter. Alle 4–6 Wochen oder nach mehrmals „schwer“ bietet die App eine leichtere Woche an (etwa ⅓ weniger Sätze). | hoch: kein Stillstand, keine Überlastung | M | JEFIT, Fitbod |
| **P5 Kurzcheck & Kurzfassung** | Vor dem Start optional „fit · normal · müde“ bzw. „Wenig Zeit“. Bei „müde“ und „Kurzfassung“ gibt es einen Satz weniger, die letzte Hauptübung entfällt, Gewicht und Ziel bleiben gleich, und die Einheit zählt nicht negativ für die Steigerung. | hoch: Regelmäßigkeit („lieber 12 Minuten als gar nicht“) | M | Fitbod, Freeletics, Seven |
| **P6 Neue Kettlebell-Übungen** | Auswahl von 5 Übungen, die das vorhandene Gewicht schwerer machen oder die Technik vorbereiten: **Dead-Stop-Swing** (Vorstufe Swing), **Kickstand-Kreuzheben**, **Rack- und Überkopf-Tragen**, **Halber Get-up**, **Bulgarische Kniebeuge**. Bilder macht Codex. Einbau in die Pläne. | mittel–hoch | M (+ Bilder) | StrongFirst-Praxis |
| **P7 Kleine Verbesserungen im Trainer** | **A1 Wochenziel statt Tages-Streak:** „Wochen in Folge mit Ziel erreicht“, Ruhetage zählen nicht als Bruch. **A2 Ansagen werden mit der Zeit knapper:** Technik-Tipps nur in den ersten etwa 5 Einheiten, Schalter „ausführlich/knapp“. **A7 Größere Tippfläche für „Fertig“.** | mittel | S | Apple Fitness, Down Dog, Hevy |

---

## Phase 3 – Später / vielleicht

| ID | Inhalt | Aufwand | Anmerkung |
|---|---|---|---|
| A4 | Trainingstage als Kalender-Datei mit Erinnerung, statt Push-Nachrichten | S | auf dem iPhone testen |
| A3 | Musik läuft bei Signaltönen weiter (Audio-Session) | S | nur auf dem Gerät prüfbar; die Sprachausgabe senkt die Musik weiter ab (iOS-Grenze) |
| A5 | Technik-Check alle 4 Wochen: „Filme deinen Swing“ mit 3 Prüfpunkten. Es wird nichts gespeichert. | S | |
| A8 | Startgewicht im ersten Training sofort anpassen („passt / zu leicht / zu schwer“) | M | |
| A9 | Gemischter Plan „Kraft + Kondition“ | M | nach P2 |
| A10 | Wochen- und Monatsübersicht (Einheiten, Minuten, bewegtes Gewicht) | S | nach P3 |
| P6b | Weitere Übungen: Bottoms-up Press, Kosaken-Kniebeuge, Plank Pull-Through, Achter, Gorilla Row (braucht zwei Kettlebells) | M | nach P6 |

---

## Bewusst nicht

- Harte Tages-Streaks, „Leben“, Abzeichen-Flut: erzeugen nachweislich Druck und Scham, und Ruhetage gehören zum Plan.
- Feeds, Ranglisten, Freunde, Challenges: brauchen Server und Konto.
- Video-Streaming, Abo-Schranken.
- Kalorien, Körperfett, BMI, Fortschrittsfotos: sensible Daten, lenken ab.
- „KI-Erholungswerte“ ohne Datengrundlage, 1RM-Schätzer, Diagramm-Dashboards.
- Push-Nachrichten, Sperrbildschirm-Steuerung, Apple Health/Watch: in einer iPhone-Web-App ohne Server nicht möglich.

---

## Reihenfolge

1. **P0** Körpergewicht-Plan fertigstellen, prüfen, freigeben. Codex startet die Bilder (P0b).
2. **P1 → P2 → P3** nacheinander, jeweils mit Freigabe.
3. Parallel ab P2: Codex erstellt Bilder für **P6**, sobald die Übungsauswahl bestätigt ist.
4. **P4 → P5 → P6 → P7**.
5. Phase 3 nach Bedarf.

## Offene Entscheidungen für @bolytv

1. Phase 1 (P1–P3) so umsetzen?
2. Plan „Aufbau“ (P2) gewünscht?
3. Auswahl der 5 neuen Übungen (P6) passend?
