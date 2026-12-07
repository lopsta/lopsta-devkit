# Quickstart

## 1. Voraussetzungen prüfen

Im vollständigen DevKit-Projektverzeichnis, mit Node.js mindestens 22.13 für alle hier gezeigten Entwicklungsbefehle:

```powershell
node --version
npm --version
npm ci
```

Die Desktop-Schritte setzen Windows x64 voraus. Für die reine Root-CLI reicht laut Paketvertrag Node.js 22.12. Eine bestehende Installation muss nicht für jeden Aufruf neu installiert werden.

## 2. Ergebnis ohne Projektgenerierung sehen

```powershell
npm run demo
node bin/devkit.mjs wiki get --id DOC-TASKS-001 --section substance
node bin/devkit.mjs wiki search --query summarizeTasks
```

Die Demo liefert `{ "total": 3, "open": 2, "done": 1 }`. Die Suche liefert `source: "api"`, `fallbackUsed: false` und einen Treffer für `CODE-TASKS-001`. QMD und Modelle sind dafür nicht nötig.

## 3. Wiki und Dokumentation prüfen

```powershell
node bin/devkit.mjs wiki validate --level complete
npm run index:check
node bin/devkit.mjs docs validate
```

Erwartet werden `ok: true` und keine Diagnosen. Der letzte Befehl schreibt API-Indizes nach `generated/api`.

## 4. Desktop-Projekt vorbereiten

```powershell
node bin/devkit.mjs doctor development
node bin/devkit.mjs project create --development --name mein-desktop --dry-run
node bin/devkit.mjs project create --development --name mein-desktop
```

Die Diagnose muss ohne `BLOCKED` enden. Vorschau: `status: "generation-preview"`; tatsächliche Erzeugung: `status: "generated-candidate"`. Beide tragen `usage: "local-development"` und `publicationVerified: false`. Das Verzeichnis `generated` muss existieren und `generated/mein-desktop` darf noch nicht vorhanden sein. Für einen zweiten Versuch einen neuen Namen verwenden.

## 5. Anwendung starten

```powershell
Set-Location generated/mein-desktop
npm ci --include=optional --no-audit --no-fund
node node_modules/electron/install.js
npm test
npm start
```

Im Fenster **IPC prüfen** anklicken. Erwartet: `IPC verbunden` und ein erhöhter Antwortzähler. Das Fenster schließen, um den interaktiven Start zu beenden.

## 6. Anwendung paketieren

Weiterhin im erzeugten Projekt:

```powershell
npm run package
npm run test:runtime
node scripts/runtime-test.mjs --packaged
npm run make
```

Die gepackte Anwendung befindet sich unter `out/Lopsta Electron Qualification-win32-x64`; das ZIP unter dem von Forge erzeugten `out/make`-Baum. Das ZIP ist kein Installer. Die Tests schreiben `artifacts/built` beziehungsweise `artifacts/packaged`.

Zurück zur DevKit-Wurzel aus genau diesem Beispielpfad:

```powershell
Set-Location ../..
```

## Nächste Schritte

Für neue Wiki-Ressourcen, eigene Daten und Änderungen an einer erzeugten App das [Benutzerhandbuch](benutzerhandbuch.md) verwenden. Für den kompletten Prüflauf einschließlich Exitcodes siehe [Prüfung](pruefung-und-fehlerdiagnose.md). Ein erfolgreicher Quickstart verleiht keine Produktionsfreigabe.
