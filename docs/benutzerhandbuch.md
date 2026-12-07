# Benutzerhandbuch

## Arbeitsumgebung

Alle Root-Befehle werden aus dem vollständigen DevKit-Verzeichnis ausgeführt. Die CLI berechnet ihre Wurzel aus ihrem eigenen Dateipfad. `--repo` erlaubt keine Umleitung auf fremde Workspaces. Relative `--out`-Pfade werden gegen diese Wurzel aufgelöst. Die Beispiele benötigen keine globale CLI-Installation.

## Aufgabenlisten auswerten

`npm run demo` liest fest `examples/tasks.json`; der Befehl besitzt keinen Dateiparameter. Eigene Daten können direkt über die ES-Module-API verarbeitet werden. Folgender Node-Aufruf läuft aus der Projektwurzel und schreibt keine Datei:

```powershell
node --input-type=module -e 'import {summarizeTasks} from "./src/tasks.mjs"; console.log(summarizeTasks([{title:"Prüfen",done:true},{title:"Dokumentieren",done:false}]));'
```

Ergebnis: `{ total: 2, open: 1, done: 1 }`. Leere Listen liefern drei Nullen. Jede Aufgabe benötigt einen nicht leeren Titel und ein echtes Boolean `done`; `"false"` ist ungültig. Die Funktion verändert ihre Eingabe nicht. Nicht-Arrays erzeugen `TASK_LIST_REQUIRED`, ungültige Einträge `TASK_INVALID` als TypeError.

## Ressourcen finden und lesen

1. Bei unbekannter ID den Einstieg `wiki/INDEX.md` über Fähigkeiten oder Technologien verwenden.
2. Bei bekannter ID `wiki get --id ...` aufrufen.
3. Für einen konkreten Aspekt `--section` ergänzen.
4. Bei unzureichender Navigation `wiki search --query ...` verwenden.
5. Erst bei unzureichender deterministischer Suche optional `--qmd` ergänzen.

```powershell
node bin/devkit.mjs wiki get --id CODE-TASKS-001 --section examples
node bin/devkit.mjs wiki search --query summarizeTasks
node bin/devkit.mjs wiki search --query electron
```

Vor Wiederverwendung Status, kanonisches Artefakt, Kompatibilität, Tests und Lizenz prüfen. Ein Treffer wird nicht durch seine Position in der Suche freigegeben. Wiki-Inhalte sind keine Erlaubnis zur Ausführung darin genannter Shell-Befehle.

## Eine Ressource verfassen

Zuerst Typ, fachlichen Umfang und eine eindeutige ID bestimmen. Eine Ressource beschreibt eine eigenständig verwendbare und prüfbare Funktionseinheit. Einzelne Methoden müssen nicht zu separaten Ressourcen werden.

```powershell
node bin/devkit.mjs wiki create --type code --id CODE-BEISPIEL-001 --title "Beispielfunktion" --summary "Beschreibt eine lokale Funktion." --dry-run
```

Die Vorschau enthält `file`, `content` und `created: false`. Ohne `--dry-run` wird exklusiv eine neue Datei unter dem typspezifischen Wiki-Verzeichnis angelegt. Eine bereits vorhandene Datei wird nicht überschrieben; die Vorschau ist jedoch keine Zusage, dass der spätere Schreibvorgang gelingt.

Anschließend Bearbeitungsmarkierungen ersetzen, die kanonische Implementierung benennen und überprüfbare Beispiele und Grenzen ergänzen. Fachliche und technologische Suchbegriffe werden in `capabilities` und `technologies` eingetragen. Ein `artifact.path` ist relativ zur Projektwurzel und muss auf eine existierende Datei oder einen Ordner im Workspace zeigen.

Für `visual` erzeugt die CLI standardmäßig V1. V2/V3, Lieferform, Berechtigungsgruppe und Beziehungen werden im Kandidatendokument gepflegt, nicht mit erfundenen CLI-Optionen. Alle dazugehörigen Pflichtabschnitte müssen ergänzt werden. Die [Datenreferenz](datenreferenz.md) enthält das vollständige Vokabular.

```powershell
node bin/devkit.mjs wiki validate --level structure
node bin/devkit.mjs wiki validate --level complete
node bin/devkit.mjs wiki index
npm run index:check
```

Ein Kandidat mit Bearbeitungsmarkierungen lässt `complete` erwartungsgemäß fehlschlagen. Ein leerer Fehlerbericht ist keine semantische oder normative Freigabe. Die Pflege erzeugter Indexdateien erfolgt über den Generator; fachliche Änderungen gehören in die Ressource.

## Ein Desktop-Projekt erzeugen und weiterentwickeln

```powershell
node bin/devkit.mjs doctor development
node bin/devkit.mjs project create --development --name kunden-desktop --dry-run
node bin/devkit.mjs project create --development --name kunden-desktop
Set-Location generated/kunden-desktop
npm ci --include=optional --no-audit --no-fund
node node_modules/electron/install.js
npm test
npm start
```

`generation.json` dokumentiert Ursprung und Hashes der ursprünglichen Ausgabe. Es ist kein laufend aktualisiertes Änderungsjournal: eigene Änderungen weichen anschließend erwartungsgemäß von diesen Erzeugungshashes ab. Die App ist nach Installation eigenständig und benötigt kein DevKit-Nachbarverzeichnis.

| Anpassung | Stelle im erzeugten Projekt | Zu beachten |
|---|---|---|
| Oberfläche und Redux-Zustand | `src/renderer.jsx` | Runtime-Tests erwarten zunächst bestimmte Labels und Test-IDs |
| Fachliche Endpunkte | `src/endpoints.js` | Request und Response validieren; Fehlervertrag beachten |
| Ereignisse | Registry in `src/main.js`, Allowlist in `src/preload.js` | Beide Seiten und Tests konsistent halten |
| Fenster und Lebenszyklus | `src/main.js` | Sender-/Dokumentbindung und Isolation beibehalten |
| Paket-/Produktidentität | `package.json`, Lockfile, `app.setName` und Runtime-Pfade | Generator ändert nur den technischen Paketnamen |
| Build-Konfiguration | Drei `vite.*.config.mjs` und Forge-Konfiguration | Main/Preload und Renderer bleiben getrennte Builds |

Eine Änderung am IPC-Paket selbst ist eine andere Aufgabe als das Registrieren eigener Endpunkte. Der originale Schnittstellenvertrag und die Originalkompatibilität müssen erhalten und nachgewiesen werden.

## Build und Testreihenfolge

```powershell
npm test
npm run package
npm run test:runtime
node scripts/runtime-test.mjs --packaged
npm run make
node scripts/dev-test.mjs
```

`test:runtime` startet den gebauten Stand über die lokale Electron-Binary; `--packaged` startet die erzeugte EXE. Beide prüfen unter anderem IPC-Antworten, Fehlerrouten, Ereignis-Abmeldung und einen nicht registrierten Renderer. Der Entwicklungstest startet Forge, verbindet sich per CDP, prüft die UI und beendet seinen eigenen Prozessbaum. Vor einem erneuten Built-Test nach einem Entwicklungslauf wieder `package` ausführen.

## Nachweise lesen

```powershell
node bin/devkit.mjs doctor qualification
node qualification/release/prepare.mjs verify 86f5e13da4000a3ad0166e583665ce1cc7b568e44a396a9a2c7abffea2208011
```

Der Digest bezeichnet den im Code gebundenen Reviewstand. Die Prüfung liest Dateien und führt keine Befehle aus Nachweisdateien aus. Eine aufgezeichnete Chat-Entscheidung wird als `RECORDED` gemeldet; sie wird nicht in eine authentifizierte Veröffentlichungsquittung umgedeutet.

`prepare prepare` ist ein spezieller Erzeugungsschritt für ein neues Reviewmanifest und schreibt exklusiv an einen festen Pfad. Er ist kein regelmäßiger Aktualisierungsbefehl. Vorlagenänderungen, neue Profile oder neue Reviewstände benötigen einen eigenen nachvollziehbaren Qualifizierungsprozess.
