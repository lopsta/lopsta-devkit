# Electron-Qualifizierungskandidat

Diese isolierte Anwendung prüft Electron Forge, Vite, React, Redux Toolkit,
React Router, MUI und die originale Lopsta-IPC-Integration. Sie ist keine
freigegebene Vorlage und keine fertige Fachanwendung.

## Grenzen und Herkunft

Alle Installationen, Builds und Tests erfolgen in diesem Verzeichnis.
Das Kantoor-Quellprojekt bleibt ausschließlich lesbare Referenz.
`vendor/lopsta-electron-ipc-0.1.0.tgz` stammt byteidentisch aus dem erfassten
Kantoor-Snapshot. Die Anwendung importiert dessen öffentliche APIs; sie
definiert keinen eigenen Envelope oder Transportkanal.

Die Paketversionen sind exakt gepinnt. Kantoor liefert die Ausgangsversionen
für Electron/React/MUI/Vite. Forge 8.0.1, Redux Toolkit 2.15.0, React Redux 9.3.1
und Playwright 1.65.1 wurden ergänzend aus der Registry gewählt. Diese Auswahl
ist ein Qualifizierungskandidat, keine normative Stackfreigabe. Forge verlangt
Node >=22.13.0; das ist strenger als die Mindestversion des äußeren Testwikis.

## Bedienung im Qualifizierungsverzeichnis

```powershell
npm ci --include=optional
node node_modules/electron/install.js
npm test
npm run package
npm run test:runtime
node scripts/runtime-test.mjs --packaged
npm run make
npm start
```

`package` baut eine entpackte Windows-Anwendung. `make` erzeugt ein ZIP,
keinen Installer. Beide bleiben unsignierte lokale Testartefakte.
`scripts/check-stage.mjs` protokolliert die Stufen install, unit, package,
make, built, packaged, development, source und binary mit Exitcode und vollständiger Ausgabe unter
`artifacts/commands/`. Ein fehlgeschlagener Lauf ist kein Nachweis.

## Architektur und Prüfvertrag

Main registriert ausschließlich `probe.echo` und `probe.fail`. Der Echo-Endpunkt
akzeptiert einen Text bis 100 Zeichen; der Fehler-Endpunkt erzeugt absichtlich
einen strukturierten öffentlichen Fehler. Ereignisse verwenden `probe.changed`.
Main und Preload werden als CommonJS gebündelt, die Projektquellen sind JavaScript
ES Modules. Renderer-Code und Redux werden in das Vite-Bundle aufgenommen.

Die originale Preload-Bridge exponiert nur invoke, subscribe und unsubscribeAll.
Sandbox und contextIsolation bleiben aktiv, nodeIntegration ist aus. Der
vertrauenswürdige Renderer wird anhand webContents, Main-Frame und exakter
Dokumentadresse geprüft. Nur der HashRouter-Fragmentteil darf variieren.
Fensteröffnen, Webviews und Berechtigungsanfragen sind gesperrt.

Der Entwicklungsmodus gestattet das Inline-Preamble für React Refresh; der
gepackte Renderer behält die strengere script-src-self-Regel. Ein bestandener
Pakettest bestätigt nicht automatisch den Entwicklungsmodus.

Die Node-Tests charakterisieren Fehlerfälle, Sender-/Frameprüfung und Dispose
am originalen Paket. Der Playwright-Electron-Test bedient die echte Oberfläche,
prüft Redux nach IPC, Fehlerantworten, Events/Abmeldung und einen unregistrierten
echten Renderer. Test-Benutzerdaten und Screenshots landen unter artifacts.
Die Testprozesse schließen ihre Electron-Instanzen. Historische Kantoor-Berichte
werden nicht als neue Laufzeitbelege ausgegeben.

Electron 44.3.0 liefert in seinem npm-Manifest kein postinstall-Script. Der
explizite Aufruf von install.js lädt seine Binärdatei für `npm start` und den
lokalen Laufzeittest. Forge package lädt die Paketlaufzeit separat. Ein frischer
npm-Cache unter `../npm-cache` wurde verwendet, nachdem der erste Installationslauf
ohne Fortschritt blieb. Die erfolgreiche Installation erfolgte aus dem Lockfile.

Der Entwicklungs-Smoke-Test startet Forge mit einem dynamischen lokalen
Debug-Port und beendet ausschließlich seinen eigenen Prozessbaum. Jede
Laufzeitprüfung verwendet einen neuen Benutzerdatenordner. Die Vite-Wächter
ignorieren Testartefakte und Paketausgaben, damit gesperrte Chromium-Dateien den
Entwicklungsstart nicht abbrechen. Die Prüfungen sind Windows-x64-spezifisch.

## Quellen

- [Forge-Vite-Konfiguration](https://www.electronforge.io/config/plugins/vite)
- [Redux Quick Start](https://redux.js.org/tutorials/quick-start)
- [Kantoor-Inventar](../../references/kantoor/provenance.json)
- [Arbeitsweg im Wiki](../../wiki/documents/doc-electron-start-001.md)

Eine Freigabe erfordert einen getrennten Abschlussreview und die zuständige
menschliche Instanz. Der Kandidat setzt kein approved-Feld und verändert keine
bestehenden Freigabe- oder Doctor-Gates.
