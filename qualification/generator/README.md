# Eigenständiger Electron-Projektgenerator – Kandidat

Der Generator übernimmt die qualifizierte Forge-/Redux-/IPC-Vorlage aus einer
signierten Veröffentlichung. `generateProject` prüft zuerst den Publisher-Beleg,
die extern vorgegebene Policy und alle gebundenen Dateien. Zusätzlich akzeptiert
dieser erste Generator ausschließlich das bereits geprüfte Template-Manifest
`86f5e13da4000a3ad0166e583665ce1cc7b568e44a396a9a2c7abffea2208011`.
Neue Vorlagen brauchen eine separate Qualifizierung und Generatoränderung.

## Erzeugtes Projekt

18 ausgewählte Vorlagendateien werden gelesen. Nur die npm-Projektnamen in
`package.json`, der Lockfile-Wurzel und `packages[""]` werden angepasst.
Abhängigkeiten, Integritätseinträge, App-Code und originales IPC-Archiv bleiben
erhalten. Eine neue README erklärt die eigenständige Bedienung. `generation.json`
bindet Herkunft, Transformationen und die Hashes der 19 Ergebnisdateien.

Die beiden DevKit-spezifischen Skripte `check-stage.mjs` und `source-check.mjs`
werden nicht übernommen, weil sie auf Nachbarverzeichnisse verweisen. Die echten
Laufzeit- und Entwicklungstests bleiben vorhanden. Kein `node_modules`, Build,
ZIP oder zusätzliches nicht inventarisiertes Material wird kopiert.

Das erste Beispiel behält bewusst ProductName und Oberfläche der Referenz
„Lopsta Electron Qualification“. Der npm-Projektname ist frei wählbar innerhalb
des dokumentierten Namensformats. Es entsteht eine lauffähige technische Vorlage,
noch keine fachlich spezifizierte Anwendung, kein Installer und keine neue
produktive Sicherheitsfreigabe.

## Host-API

```javascript
import {generateProject} from './generate.mjs';
const result = generateProject({
  publicationDirectory,
  policy: protectedPolicy,
  destinationParent: authorizedExistingParent,
  name: 'meine-electron-app',
  dryRun: true, // Vorschau; für das tatsächliche Schreiben false setzen
});
```

Der Host muss Policy/Signierer unabhängig authentifizieren und Schreibzugriffe
während der Prüfung verhindern. Ein Boolean oder die Chat-Abschrift reicht als
technischer Publisher-Beleg nicht. Bereits erteilte Nutzerfreigaben werden nicht
erneut angefordert. Die API schreibt ausschließlich in ein neu angelegtes
Projektunterverzeichnis; vorhandene Ziele und Junction-Eltern werden abgewiesen.
Die Bibliothek installiert und startet nichts. Bei Schreibfehlern kann ein
unvollständiges Ziel ohne `generation.json` verbleiben; es wird nicht automatisch
gelöscht oder überschrieben.

`dryRun: true` führt dieselben Signatur-, Vorlagen- und Zielprüfungen durch und
liefert Pfade sowie Ergebnis-Hashes ohne Dateisystemänderungen. Die Vorschau
reserviert das Ziel nicht; der spätere Schreibaufruf prüft erneut.

## Reproduzierbares Entwicklungsbeispiel

```powershell
node qualification/generator/create-example.mjs
node qualification/generator/check-example.mjs install
node qualification/generator/check-example.mjs binary
node qualification/generator/check-example.mjs unit
node qualification/generator/check-example.mjs package
node qualification/generator/check-example.mjs built
node qualification/generator/check-example.mjs packaged
node qualification/generator/check-example.mjs make
node qualification/generator/check-example.mjs development
```

`create-example` erzeugt ausdrücklich nur eine Testveröffentlichung mit einem
kurzlebigen privaten Schlüssel im Speicher. Die fiktive Instanz heißt
`fixture-human`, die Ressource `fixture-resource`. Dies richtet keinen produktiven
Vertrauensanker ein. Der Befehl erzeugt ausschließlich feste Unterverzeichnisse
unter `qualification/generator/artifacts` und überschreibt keinen vorhandenen Lauf.

Das erzeugte Projekt liegt unter `artifacts/electron-generated-example`. Es kann
als eigener Ordner verwendet werden; seine README enthält direkte npm-/Node-
Befehle ohne DevKit-Abhängigkeit. `check-example` ist lediglich der äußere
Prüfprotokollierer dieses Repositories. Stufen und reale Exitcodes werden unter
`artifacts/checks` gespeichert. Nach einem Entwicklungstest vor Built-Runtime
erneut `package` ausführen. Die eigentlichen Laufzeitbefehle starten die App verdeckt.

`npm test` im DevKit enthält den Generator-Regressionstest: Signaturbindung,
unveränderte Vorlagenquelle, zulässige Namen, konsistentes Lockfile, gleiche
Ergebnisse bei gleichem Namen, vorhandene Ziele, Junctions und Manipulationen.
Installationen und echte Electron-Läufe sind separate Integrationstests.

Die produktive Host-/Publisher-Einrichtung ist auf Nutzerwunsch zurückgestellt.
Seit Etappe 6 bietet die CLI `project create --development` für lokale Nutzung
ohne Signierer. [Bedienung](../../docs/LOCAL-DEVELOPMENT.md). Der signierte API-Pfad
bleibt separat; die CLI enthält keinen produktiven Veröffentlichungsbefehl.

## Ausgeführte Integration am 2. Dezember 2026

Das erzeugte Beispiel bestand Lockfile-Installation (npm 12.2.3), Electron-
Binärinstallation, beide Node-Tests, Forge package/make und die echten Built-,
Packaged- und Entwicklungs-Laufzeittests. Die gepackte EXE wurde nach dem finalen
`make` erneut geprüft. EXE und app.asar im ZIP entsprechen dem getesteten Paket.
Die [Nachweismatrix](../../evidence/electron-step5.json) bindet die realen Protokolle.
Der erste abgebrochene Installationslauf ist dort ebenfalls dokumentiert.

Der äußere Prüfprotokollierer kann auf diesem Rechner npm 11.19.1 aus der Node-
Installation finden, während der PowerShell-npm-Einstieg npm 12.2.3 verwendet.
Für die erfolgreiche Installation wurde `npm_execpath` ausdrücklich auf die vorhandene
npm-12-CLI gesetzt; die Protokolle halten die tatsächlich verwendete Version fest.
