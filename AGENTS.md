# AGENTS.md – Kettlebell Coach

Gemeinsame Arbeitsgrundlage für alle KI-Agenten in diesem Repository: **Claude Code** und **Codex**.
Die Abstimmung erfolgt über dieses Repository: Branches, Pull Requests und die Datei [`TASKS.md`](TASKS.md).
Der Projektinhaber ist **@bolytv**. Seine Vorgaben haben immer Vorrang.

## Projekt

Kettlebell Coach ist eine persönliche Trainings-App für Kettlebell-Training. Sie ist eine Web-App (PWA) fürs iPhone und wird über GitHub Pages ausgeliefert. Die Oberfläche ist komplett auf Deutsch.

Funktionen:
- Trainingspläne für Grundlagen, Kraft, Kondition und Mobilität
- geführter Trainer-Modus mit deutschen Sprachansagen, Countdowns und Signaltönen
- automatische Steigerung der Wiederholungen und des Gewichts
- Übungsbibliothek mit Bildern
- Trainingsverlauf

Alle Daten liegen nur im `localStorage` des Geräts. Es gibt kein Backend.

- Live: https://bolytv.github.io/kettlebell-coach/
- Lokal testen: im Repo-Root `python3 -m http.server 8000` starten, dann http://localhost:8000 öffnen.

## Technik und Struktur

- Vanilla JavaScript (ES-Module), HTML und CSS.
- **Kein Build-Schritt, keine Abhängigkeiten, kein Framework.** Alles muss direkt aus dem Repo-Root laufen.
- Nur relative Pfade (z. B. `img/…`, nicht `/img/…`), weil die App unter `/kettlebell-coach/` läuft.

```
index.html             App-Gerüst und Tab-Leiste
css/style.css          Design (dunkel, minimalistisch)
js/app.js              Router und Ansichten
js/player.js           Trainer-Modus mit Sprachansagen
js/coach.js            Sprache, Töne, Vibration, Wake Lock
js/workout.js          Plan → Schritte, Steigerungslogik
js/store.js            Speicherung (localStorage)
js/figure.js           Bilder bzw. Strichfiguren und Bildwechsel
js/icons.js            Linien-Icons
data/exercises.js      Übungen (id, poses, Texte, Aussprache)
data/programs.js       Trainingspläne
data/poses.js          Strichfiguren (Platzhalter)
data/images.js         Welche Übungen echte Bilder haben (id → Anzahl)
img/exercises/         Übungsbilder (WebP)
docs/BILD-PROMPTS.md   Bild-Prompts und Checkliste
sw.js                  Service Worker (Offline-Cache)
SECURITY.md            Sicherheit, Datenschutz, Meldeweg
```

## Zuständigkeiten

| Bereich | Zuständig |
|---|---|
| Fehlende Übungsbilder erzeugen, als WebP konvertieren, unter `img/exercises/` ablegen, in `data/images.js` und im Precache von `sw.js` eintragen, Checkliste in `docs/BILD-PROMPTS.md` abhaken | **Codex** |
| Weiterentwicklung der App (Funktionen, Design, Trainer, Pläne, Sprachansagen, Fehlerbehebung) | **Claude Code** |
| Qualitätskontrolle der Bilder (Technik, Stil, Darstellung in der App), Review und Test von Pull Requests | **Claude Code** |
| Entscheidungen, Freigabe und Merge nach `main` | **@bolytv**. Claude Code merged nur, wenn @bolytv das freigegeben hat. |

Dateien aus dem Bereich des anderen Agenten werden nur nach Absprache in `TASKS.md` geändert. Eine Ausnahme ist `sw.js`: Dort darf jeder die `VERSION` erhöhen.

## Arbeitsablauf

1. **Aufgabe in `TASKS.md` übernehmen:** auf „In Arbeit“ setzen und den eigenen Namen eintragen. Neue Aufgaben werden dort angelegt.
2. **Eigener Branch, nie direkt auf `main` arbeiten.** Codex nutzt `codex/<thema>` (z. B. `codex/bilder-grundlagen`), Claude Code nutzt `claude/<thema>`.
3. **Kleine, thematisch abgeschlossene Pull Requests** nach `main`. Bilder werden in Gruppen eingereicht, nicht alle auf einmal.
4. **Im PR-Text angeben:** was geändert wurde, wie es getestet wurde und was der andere Agent prüfen soll.
5. **Vor dem Push** `main` holen und rebasen. Kommt es zu Konflikten in `data/images.js` oder `sw.js`, werden beide Stände übernommen, keiner wird überschrieben.
6. **Nach dem Merge** die Aufgabe in `TASKS.md` auf „Erledigt“ setzen.

## Entwicklungsrichtlinien

- **Design: clean, ruhig, minimalistisch. „Weniger ist mehr“ ist ausdrücklicher Wunsch des Inhabers.**
  - dunkler Hintergrund
  - eine Akzentfarbe (Orange), nur für Hauptaktionen und aktive Zustände
  - keine Emojis in der Oberfläche
  - keine Deko-Elemente
- **Texte:** Oberfläche, Kommentare und Commit-Nachrichten auf Deutsch. Den Nutzer duzen.
- **Sprachansagen** (`js/player.js`): natürlich und menschlich, kurz, abwechslungsreich. Keine Abkürzungen oder Sonderzeichen vorlesen lassen. Englische Übungsnamen über die Felder `spoken` und `spokenPlural` in `data/exercises.js` aussprechen lassen.
- **Service Worker:** Bei **jeder** Änderung an ausgelieferten Dateien `VERSION` in `sw.js` erhöhen. Sonst sieht das iPhone die Änderung nicht.
- **Daten:** Das Format im `localStorage` muss abwärtskompatibel bleiben, sonst gehen Verlauf und Gewichte verloren. Nötige Änderungen werden in `js/store.js` migriert.
- **Testen vor jedem PR:** App lokal starten und im Handy-Format (z. B. iPhone 13) prüfen. Die Konsole muss fehlerfrei sein, es darf keine 404-Fehler geben. Betroffene Ansichten und mindestens ein Training durchklicken.
- **Repo sauber halten:** keine Quell-PNGs, Screenshots, Testdateien oder Geheimnisse (API-Schlüssel) committen.
- **Keine kostenpflichtigen APIs** ohne ausdrückliche Freigabe durch @bolytv.

## Sicherheit & Datenschutz

Ziel: Keine Trainingsdaten verlassen das Gerät, und es kann kein fremder Code in die App gelangen. Details in [`SECURITY.md`](SECURITY.md).

- **Keine externen Ressourcen:** keine CDNs, Web-Fonts, Analyse-Tools, Tracker, eingebetteten Inhalte oder Bilder von fremden Servern. Alles liegt im Repo.
- **Keine Netzwerkzugriffe außer auf den eigenen Ursprung.** Kein `fetch`/`XMLHttpRequest`/`sendBeacon`/WebSocket zu fremden Hosts. Nutzerdaten werden nie gesendet.
- **Keine Nutzerdaten committen:** keine Sicherungsdateien (JSON-Export), `localStorage`-Auszüge, Screenshots oder Testartefakte mit echten Trainingsdaten, keine Schlüssel oder Tokens.
- **HTML nur mit sicheren Werten:** In `innerHTML`/Template-Strings nur feste App-Texte oder escapte Werte einsetzen. Daten aus `localStorage`, Sicherungsdateien, der URL oder dem Browser (z. B. Stimmennamen) nie ungeprüft. Neue Felder im gespeicherten Zustand in `normalize()` in `js/store.js` mitprüfen.
- **Kein Inline-Script, keine Inline-Event-Handler** (`onclick="…"`), kein `javascript:`-Link, kein `eval`/`new Function`. Handler per JavaScript setzen.
- **Content-Security-Policy** in `index.html` nicht aufweichen ohne Freigabe von @bolytv. Inline-`style`-Attribute sind erlaubt, Inline-`<style>`-Blöcke nicht.
- **Sprachansagen:** Online-Stimmen (die den Text an einen Cloud-Dienst senden) nie automatisch wählen.
- **Keine Abhängigkeiten, keine GitHub Actions, keine Submodule** ohne Freigabe von @bolytv.

## Bildanforderungen (für Codex)

**Dateien**
- Pfad: `img/exercises/<id>-<n>.webp`. `<id>` ist exakt die Übungs-ID aus `data/exercises.js`. `<n>` beginnt bei 1 und folgt der Reihenfolge von `poses` der Übung.
- Pro Übung gibt es **genau so viele Bilder wie Einträge in `poses`**, z. B. `getup`: 5, `push-press`: 3, sonst 2.
- Stufen-Übungen des Körpergewicht-Plans (`levels` in `data/exercises.js`) haben je Stufe einen eigenen Bild-Schlüssel `img`, z. B. `pushup-wall`. Dateien dann `img/exercises/<img>-<n>.webp`, Anzahl nach `poses` der Stufe, Eintrag in `data/images.js` unter dem Schlüssel.
- Format: **quadratisch 800 × 800 px**, WebP mit Qualität ca. 80, höchstens ca. 100 KB pro Bild (bisherige Bilder: ca. 10 KB).

**Hintergrund**
- Einfarbig **#F0F0F0**, nicht transparent, ohne Verlauf. Die App legt die Bilder auf eine Fläche in genau dieser Farbe.
- Kein Text, keine Logos, keine Wasserzeichen, kein Rahmen.

**Figur und Stil**
- Wie die vorhandenen Bilder in `img/exercises/` (Referenz: `deadlift-1.webp`, `swing-2.webp`): flache Vektor-Illustration.
- Dieselbe Figur: Mann, dunkelbraune Haare, graues T-Shirt, schwarze Shorts, graue Schuhe, schwarze Kettlebell.
- Weicher, flacher Schatten am Boden.

**Ansicht**
- Seitenansicht, Blick nach rechts.
- Ausnahmen laut `docs/BILD-PROMPTS.md`: Halo, Windmühle, Russian Twist, Around the World und `worlds-greatest-stretch-2` schräg von vorne, Seitlicher Ausfallschritt von vorne, Bodenpositionen leicht von oben.
- Bei einseitigen Übungen ist die Kettlebell in der rechten Hand.

**Einheitlicher Bildausschnitt innerhalb einer Übung**
- Gleicher Maßstab, gleiche Kameraposition, Füße auf derselben Bodenhöhe.
- Grund: Die App blendet die Bilder einer Übung übereinander. Sonst springt die Figur.
- Die Figur füllt ca. 70–85 % der Bildhöhe, mit Rand rundherum. Nichts darf angeschnitten sein, auch nicht die Kettlebell über Kopf.

**Saubere Technik**
- neutraler Rücken
- Kettlebell richtig gehalten:
  - Rack: Kettlebell auf dem Unterarm, Ellbogen am Rumpf, Handgelenk gerade
  - Lockout: Arm senkrecht, Bizeps am Ohr
- anatomisch korrekte Hände und Finger
- Bilder mit falscher Technik werden im Review abgelehnt.

**Nach dem Erzeugen**
1. In `data/images.js` die Anzahl eintragen.
2. Die Dateien in die Precache-Liste von `sw.js` aufnehmen und `VERSION` erhöhen.
3. In `docs/BILD-PROMPTS.md` die Checkliste aktualisieren.
4. Prüfen, dass die Übungsseite und der Trainer-Modus die Bilder ohne 404 anzeigen.

**Sonderfall `clean-1.webp`:** Das ist derzeit eine Kopie von `one-arm-swing-1.webp`. Ein eigenes Bild ist optional und hat niedrige Priorität.
