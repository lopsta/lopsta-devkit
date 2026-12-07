# meine-electron-app

Eigenständiger Electron/Forge/React/Redux/MUI-Kandidat mit originalem IPC-Paket.
Node >=22.13.0; qualifizierter Zielstand Windows x64.

Aus diesem Projektverzeichnis ausführen:

```powershell
npm ci --include=optional --no-audit --no-fund
node node_modules/electron/install.js
npm test
npm run package
npm run test:runtime
node scripts/runtime-test.mjs --packaged
npm run make
node scripts/dev-test.mjs
npm start
```

Das Beispiel behält ProductName und UI der Vorlage. Das ZIP ist kein Installer.
Kein DevKit-Nachbarverzeichnis erforderlich. Installation/Downloads benötigen
die Berechtigungen der jeweiligen Ausführungsumgebung.
generation.json bindet den Ursprung und die erzeugten Dateien; es ist keine
Freigabe einer eigenen Fachanwendung. Lokale Entwicklung ohne Signierer.
Nach dem Entwicklungstest vor einem Built-Laufzeittest erneut package ausführen.
