# Kettlebell Coach

Ein persönlicher Kettlebell-Trainer als Web-App (PWA) – läuft im Browser, lässt sich auf dem Handy wie eine App installieren und funktioniert danach auch offline. Alle Daten bleiben lokal auf dem Gerät.

## Was die App kann

- **Einrichtung in drei Schritten:** vorhandene Kettlebells, Trainingstage, Ziele.
- **Heute:** Wochenübersicht und das nächste Workout des aktiven Plans.
- **5 Trainingspläne:** Grundlagen (Technik & Basis), Kraft, Kondition (EMOM, Tabata, Zirkel), Mobilität & Rücken und Körpergewicht (ohne Kettlebell).
- **Körpergewicht-Plan:** 6 Wochen, 4 Einheiten pro Woche mit je 15–20 Minuten Haupttraining. Nur Boden, Wand und ein beladbarer Rucksack (leicht etwa 5 kg, mittel etwa 10 kg, schwer 15 kg oder mehr). Supersätze, Intervall-Paare, Leitern und Tabata; auf jedes Drücken kommt ein Ziehen (Rudern mit Rucksack, Y-T-W, Rückenstrecker). Eigenes Aufwärmen und Cool-down ohne Kettlebell.
- **Geführtes Training (Trainer-Modus):** Schritt für Schritt mit Bild, Ziel und Gewicht, Countdowns für Pausen und Zeitübungen, Sprachansagen auf Deutsch, Signaltöne, Vibration (Android) und Bildschirm-wach-Halten.
- **Aufwärmen nach dem RAMP-Prinzip:** Nach den Mobilitätsübungen folgt ein lockerer Aufwärmsatz der ersten Hauptübung (etwa 5 Wdh., beim Get-up 1 je Seite) mit der nächstleichteren Kettlebell. Er zählt nicht für Verlauf und Steigerung und entfällt, wenn das Aufwärmen ausgeschaltet ist.
- **Stufen statt Kettlebell:** Körpergewicht-Übungen haben Stufen von leicht nach schwer, z. B. Liegestütz an der Wand → Knie → Boden → Füße erhöht → mit Rucksack → Archer. Am oberen Ende des Wiederholungsbereichs schlägt der Trainer die nächste Stufe vor (wer schon in allen Sätzen das obere Ziel schafft, steigt direkt auf), bei wiederholten Problemen eine Stufe zurück. Die Stufe lässt sich auf der Übungsseite und im Trainer wählen; der Aufwärmsatz nutzt die nächstleichtere Stufe.
- **Automatische Steigerung (Doppel-Progression):** Nach dem Training bewertest du jede Übung mit *leicht / gut / schwer*. Der Trainer erhöht erst die Wiederholungen bis zum oberen Zielbereich – hast du mehr geschafft als geplant, übernimmt er diese Zahl – und schlägt dann die nächstschwerere Kettlebell vor – oder nimmt bei wiederholten Problemen etwas zurück.
- **Übungsbibliothek:** 41 Übungen mit Ablauf, Trainer-Hinweisen und typischen Fehlern. Solange keine echten Bilder hinterlegt sind, zeigen animierte Strichfiguren die Bewegung.
- **Verlauf:** absolvierte Trainings mit Sätzen, Gewichten und bewegtem Volumen.
- **Einstellungen:** Kettlebells, Trainingstage, Sprachausgabe, Export/Import der Daten als JSON-Sicherung.

## Ordnerstruktur

```
index.html             Einstiegsseite (Tab-Leiste, Container für Ansichten und Trainer)
manifest.webmanifest   PWA-Manifest (Name, Icons, Farben)
sw.js                  Service Worker (Offline-Cache)
css/style.css          Gestaltung
js/app.js              Router und Ansichten (Heute, Pläne, Übungen, Verlauf, Einstellungen)
js/player.js           Trainer-Modus (geführtes Training, Abschluss, Bewertung)
js/workout.js          Plan → Schrittfolge, Dauer-Schätzung, Steigerungslogik
js/coach.js            Sprachausgabe, Signaltöne, Vibration, Wake Lock
js/figure.js           Strichfiguren und Bildwechsel
js/icons.js            Linien-Icons
js/store.js            Datenspeicherung (localStorage)
data/exercises.js      Übungen
data/programs.js       Trainingspläne
data/poses.js          Posen der Strichfiguren
data/images.js         Liste der vorhandenen echten Übungsbilder
icons/                 App-Icons
img/exercises/         (optional) Übungsbilder
docs/BILD-PROMPTS.md   Prompts zum Erzeugen der Übungsbilder
```

Kein Build-Schritt, keine Abhängigkeiten – reines HTML, CSS und JavaScript (ES-Module).

## Lokal testen

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen. (Direkt per Doppelklick auf `index.html` funktioniert es nicht, weil ES-Module einen Webserver brauchen.)

## Veröffentlichen mit GitHub Pages

1. Repository auf GitHub öffnen → **Settings** → **Pages**.
2. Unter *Build and deployment* → *Source*: **Deploy from a branch**.
3. Branch **main**, Ordner **/ (root)** wählen → **Save**.
4. Nach ein bis zwei Minuten ist die App unter `https://<benutzername>.github.io/<repository>/` erreichbar.

Hinweis: Für **private** Repositories ist GitHub Pages nur mit einem bezahlten GitHub-Plan verfügbar. Mit einem kostenlosen Konto muss das Repository öffentlich sein.

## Auf das Handy bringen

- **iPhone (Safari):** Seite öffnen → **Teilen**-Symbol → **Zum Home-Bildschirm**.
- **Android (Chrome):** Seite öffnen → Menü **⋮** → **App installieren** (bzw. *Zum Startbildschirm hinzufügen*).

Danach startet die App im Vollbild und funktioniert auch ohne Internet. Tipp für iPhone: Für Sprachansagen muss eine deutsche Stimme installiert sein (Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen). Der Stummschalter kann die Signaltöne unterdrücken.

## Eigene (KI-)Bilder einbinden

Die Prompts für die Übungsbilder stehen in [`docs/BILD-PROMPTS.md`](docs/BILD-PROMPTS.md).

1. Bilder pro Übung in der Reihenfolge der Positionen erzeugen (siehe `poses` in `data/exercises.js`).
2. Als WebP speichern unter `img/exercises/<id>-<n>.webp`, z. B. `img/exercises/swing-1.webp`, `img/exercises/swing-2.webp`. Format: quadratisch 800 × 800 px, Hintergrund #F0F0F0 – Details in `AGENTS.md`.
3. In `data/images.js` die Anzahl eintragen:

   ```js
   export const IMAGES = {
     swing: 2,
   };
   ```

Übungen ohne Eintrag zeigen weiterhin die Strichfigur. Bilder werden beim ersten Anzeigen offline zwischengespeichert.

## Updates ausliefern

Nach Änderungen an App-Dateien in `sw.js` die Konstante `VERSION` erhöhen (z. B. `kb-coach-v2`), damit installierte Apps die neue Fassung laden.

## Hinweis

Training auf eigene Verantwortung. Bei stechendem oder ausstrahlendem Schmerz, Taubheit, Schwindel oder Brustenge sofort aufhören. Bei Bluthochdruck, Herz-Kreislauf-Erkrankungen, Schwangerschaft sowie akuten Rücken- oder Schulterbeschwerden vorher ärztlich abklären lassen. Die App ersetzt keine Einweisung durch Trainer:innen oder ärztlichen Rat.
