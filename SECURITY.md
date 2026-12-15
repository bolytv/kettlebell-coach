# Sicherheit und Datenschutz

## Sicherheitsproblem melden

Bitte melde Sicherheitsprobleme **nicht** als öffentliches Issue, sondern privat an den Repo-Inhaber:
auf GitHub im Reiter **Security** über **Report a vulnerability** (private Meldung).
Beschreibe kurz, was passiert und wie man es nachstellen kann. Du bekommst eine Antwort, sobald es geprüft ist.

## Welche Daten die App speichert

- Alles, was du in der App eingibst oder trainierst (Kettlebells, Trainingstage, Ziele, Einstellungen,
  Gewichte je Übung, Trainingsverlauf), liegt **nur im Browser deines Geräts** (`localStorage`,
  Schlüssel `kettlebell-coach-v1`). Der Service Worker legt außerdem die App-Dateien und Bilder
  im Browser-Cache ab.
- Es gibt **keinen Server, keine Konten, keine Cloud-Synchronisation, keine Analyse- oder Werbe-Tracker,
  keine Cookies** und keine Schriften oder Skripte von fremden Servern.
- Die App lädt nur ihre eigenen Dateien von GitHub Pages. GitHub kann dabei wie jeder Webserver
  technische Zugriffsdaten (z. B. IP-Adresse) protokollieren. Trainingsdaten werden nie übertragen.
- **Datensicherung:** „Exportieren“ erzeugt eine JSON-Datei direkt auf dem Gerät. Wohin du sie
  danach kopierst, entscheidest du. Beim Import wird die Datei nur lokal gelesen und geprüft.
- **Sprachansagen** nutzen die Stimmen des Betriebssystems. Auf dem iPhone arbeiten diese lokal.
  Manche Browser (z. B. Chrome oder Edge am Computer) bieten zusätzlich Online-Stimmen an, die den
  Ansagetext an den Anbieter schicken. Die App wählt solche Stimmen nie automatisch; sie sind in der
  Auswahl als „Online“ gekennzeichnet.
- „Alle Daten löschen“ in den Einstellungen entfernt die Daten aus dem Browser.

## Schutzmaßnahmen

- Strenge Content-Security-Policy in `index.html`: nur Dateien vom eigenen Ursprung, kein Inline-Script,
  keine Verbindungen zu fremden Servern.
- Gespeicherte und importierte Daten werden vor der Anzeige geprüft und bereinigt (`js/store.js`).
- Keine Abhängigkeiten, kein Build-Schritt, keine GitHub Actions.
- Änderungen kommen nur über Pull Requests nach `main`, die der Inhaber prüft und freigibt.
