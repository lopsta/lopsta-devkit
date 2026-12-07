# CLI- und Skriptreferenz

## Aufrufvertrag

```text
node bin/devkit.mjs <Befehl> [lange Optionen]
```

Der lokale Einstieg nutzt `node:util.parseArgs`. Unbekannte Optionen sind Fehler. Positionale Wörter werden zu einem Befehlsnamen verbunden; zusätzliche positionale Wörter ergeben deshalb meist `COMMAND_UNAVAILABLE`. Es gibt keine Kurzoptionen und keine implementierten `help`, `--help` oder `--version`-Befehle.

`--repo` ist optional und muss exakt zur lokalen Projektwurzel auflösen. Das Root-Paket besitzt keinen globalen npm-bin-Vertrag. `scripts/devkit.mjs` ist ein Wrapper, der `--repo` ergänzt und die QMD-Umgebung setzt.

## Vollständiger Optionssatz

| Option | Parsertyp | Standard | Verwendet von |
|---|---|---|---|
| `--repo` | String | lokale Wurzel | globale Grenzprüfung |
| `--id` | String | keiner | `wiki get/create` |
| `--section` | String | gesamte Ressource | `wiki get` |
| `--level` | String | `structure` | `wiki validate/index/get/search` |
| `--query` | String | keiner | `wiki search` |
| `--type` | String | keiner | `wiki create` |
| `--title` | String | keiner | `wiki create` |
| `--summary` | String | keiner | `wiki create` |
| `--check` | Boolean | nicht gesetzt | `wiki index` |
| `--dry-run` | Boolean | nicht gesetzt/false | `wiki create`, `project create` |
| `--qmd` | Boolean | nicht gesetzt | `wiki search` |
| `--development` | Boolean | nicht gesetzt | `project create`, zwingend true |
| `--name` | String | keiner | `project create` |
| `--out` | String | `generated` | `project create` |

Boolean-Optionen als Flags angeben, nicht als Text `false`. Global akzeptierte, aber für einen Befehl unpassende Optionen können wirkungslos bleiben. Insbesondere gibt es keinen globalen Dry-Run. `--out` steuert nicht den Ausgabeordner der Dokumentationsbefehle.

## Wiki-Befehle

### `wiki validate`

Lädt die Registry und meldet `{ok,count,errors}`. `--level structure` prüft Metadaten, Schemas, Artefakte, Beziehungen und eindeutige Pflichtabschnitte. `complete` prüft zusätzlich leere Inhalte und bekannte Platzhalter. Exit `0` bei fehlerfreiem Bestand, sonst `1`. Kein Dateischreibzugriff.

```powershell
node bin/devkit.mjs wiki validate --level complete
```

### `wiki index`

Lädt die Registry auf der gewählten Prüfstufe und generiert erwartete Indextexte. Ohne `--check` schreibt es abweichende Dateien; mit `--check` vergleicht es ausschließlich. Antwort `{ok,changed}`. Ein Schreibaufruf darf `changed` mit Pfaden enthalten und trotzdem erfolgreich sein. Ein Check mit Abweichungen endet mit `1`. Der Befehl schreibt Markdown-Indizes, nicht `wiki/manifest.json`, und bereinigt nicht beliebige zusätzliche Indexdateien.

```powershell
node bin/devkit.mjs wiki index --level complete
node bin/devkit.mjs wiki index --check
```

### `wiki get`

Erfordert eine vorhandene `--id`. Ohne Abschnitt: Objekt mit `meta`, `body`, `file`, `projectRoot`, `relative`. Mit `--section`: reiner Markdown-Abschnittstext. Unbekannte IDs erzeugen `RESOURCE_NOT_FOUND`; ungültige Schlüssel oder mehrdeutige Abschnitte Fehler. Ungültige andere Ressourcen können den Gesamtaufruf als `WIKI_INVALID` blockieren.

```powershell
node bin/devkit.mjs wiki get --id CODE-TASKS-001 --section api
```

### `wiki search`

Erfordert `--query`. Antwort `{source,results,fallbackUsed}`. Mögliche Quellen: `id`, `api`, `index`, `index-insufficient`, `qmd`, `empty`. Bis zu fünf Ergebnisse. Whitespace-only wird als leere Suche behandelt; fehlender oder leerer Parameter erzeugt `QUERY_REQUIRED`. API-Treffer enthalten API-Metadaten und Diagnosen. QMD läuft nur mit `--qmd` und unzureichenden vorherigen Treffern.

### `wiki create`

Erfordert `--id`, `--type`, `--title`, `--summary`. Typen: `document`, `code`, `visual`, `action`. Die ID erfüllt `^(DOC|SPEC|STD|CODE|VIS|ACT)-[A-Z0-9]+(?:-[A-Z0-9]+)*-[0-9]{3}$`. Zielordner sind `documents`, `code`, `visual`, `actions`; der Dateiname ist die kleingeschriebene ID plus `.md`.

Antwort `{file,content,created}`. Standardmetadaten: `version: 0.1.0`, `schemaVersion: 0.2.0`, `status: candidate`, leere Klassifikations- und Beziehungslisten; Visuals erhalten V1. Die CLI bietet keine Version-/Status-/Visual-Level-Optionen. Ein bestehendes Ziel wird beim Schreiben nicht überschrieben. `--dry-run` liefert nur den Plan und prüft nicht alle späteren Dateikollisionen.

## Dokumentationsbefehle

| Befehl | Scan | Antwort | Seiteneffekt |
|---|---|---|---|
| `docs api` | `src` | `{files,errors}` | `generated/api/api.json` und `api.md` schreiben |
| `docs validate` | Wiki `complete`, JSDoc aus `src` und gegebenenfalls `packages` | `{ok,checks,errors}` | Dieselben API-Dateien schreiben |

Exitcode `1` bei Fehlern. Die API-Dateien sind abgeleitete Ausgaben; nicht manuell als unabhängigen Vertrag pflegen. Die Prüfung validiert nicht sämtliche Prosa, Links oder die Qualifizierungsmodule.

## Diagnosebefehle

Alle Varianten liefern ein Array von `{component,status,detail}`. Mindestens eine `BLOCKED`-Zeile ergibt Exit `2`, sonst `0`; abgefangene Ausführungsfehler ergeben `1`.

| Befehl | Umfang |
|---|---|
| `doctor` | Node/npm/Codex/QMD/Git, Git-Wurzel, externe Betriebssystem-/V3-Nachweise plus spezifische Qualifizierung |
| `doctor qualification` | 42-Dateien-Inventar, Originalquelle, gebundene Laufzeitnachweise, Entscheidungsaufzeichnung, weiterhin blockierte produktive Profilveröffentlichung |
| `doctor development` | Node `>=22.13.0`, npm, Reviewintegrität, Originalquelle, IPC-Integration; keine globale Freigabeprüfung |

Das Vorhandensein eines QMD-Wrappers bedeutet nicht, dass die globale `qmd`-Probe des Doctors gelingt. `doctor development` ist die passende Diagnose für lokale Generierung. Kein Doctor führt die historischen Electron-Laufzeittests erneut aus.

## `project create`

```powershell
node bin/devkit.mjs project create --development --name demo-desktop --out generated --dry-run
```

`--development` ist zwingend. `--name` muss `^[a-z][a-z0-9-]{2,60}$` erfüllen; `con`, `prn`, `aux`, `nul`, `com0` bis `com9` und `lpt0` bis `lpt9` sind zusätzlich ausgeschlossen. `--out` ist ein vorhandener Elternordner innerhalb der Workspacegrenze. Das Projektziel muss auch beim Dry-Run neu sein.

Die Antwort enthält `directory`, `status`, `templateManifestSha256`, `sourceResourceId`, `sourceVersion`, `name`, `transformations`, `files`, beim lokalen Weg auch `usage` und `publicationVerified`. Vorschau: `generation-preview`, `dryRun: true`. Erzeugung: `generated-candidate`; zusätzlich wird `generation.json` geschrieben. Keine Installation oder Ausführung. Ein Abbruch kann ein unvollständiges Ziel hinterlassen.

## Root-npm-Skripte

| Script | Implementierung / Wirkung |
|---|---|
| `npm test` | `node --test tests/*.test.mjs`; Root-Tests, keine Electron-GUI-Suite |
| `npm run check` | `scripts/check.mjs`; Tests, Wiki, Indizes, D1, Abschnittszugriff, API-Suche, Demo, QMD; schreibt `evidence/checks.json` |
| `npm run demo` | `scripts/report.mjs`; feste Beispieldatei auswerten |
| `npm run wiki:validate` | Lokale CLI `wiki validate --level complete` |
| `npm run wiki:index` | Lokale CLI `wiki index` |
| `npm run index:check` | Lokale CLI `wiki index --check` |
| `npm run docs:validate` | Lokale CLI `docs validate` |
| `npm run lint:syntax` | `scripts/check-js.mjs`; `node --check` für definierte Root-/Vendor-Verzeichnisse |
| `npm run qmd -- <Argumente>` | Argumente unverändert an lokale QMD-CLI weitergeben |
| `npm run qmd:update` | QMD `update` |
| `npm run qmd:embed` | QMD `embed` |
| `npm run qmd:status` | QMD `status` |
| `npm run qmd:test` | Reale Retrieval-/Embedding-/Fallback-Checks; schreibt `evidence/qmd-checks.json` |
| `npm run qmd:models` | Modell-Download/Resume/Hashprüfung; aktualisiert Konfiguration und Modellnachweis |

## Electron-Skripte

Im erzeugten Projekt: `npm start` → Forge start; `npm run package` → Forge package; `npm run make` → Forge make; `npm test` → lokale Unit-Tests; `npm run test:runtime` → Built-Test. `node scripts/runtime-test.mjs --packaged` wählt die gepackte EXE. `node scripts/dev-test.mjs` prüft den Development-Modus. Diese Tests erzeugen Runtime-Artefakte und starten echte Prozesse.

Im DevKit-Wurzelverzeichnis sind zusätzliche Qualifizierungshelfer vorhanden:

| Aufruf | Parameter und Wirkung |
|---|---|
| `node qualification/electron/scripts/check-stage.mjs <stage>` | `install`, `binary`, `unit`, `package`, `make`, `built`, `packaged`, `development`, `source`; arbeitet im Vorlagenprojekt, schreibt zeitgestempelte Kommando-Nachweise |
| `node qualification/electron/scripts/source-check.mjs` | Prüft AST/JSDoc in Vorlagen-`src`, `scripts`, `tests` und Syntax der Vite-Konfigurationen |
| `node qualification/generator/create-example.mjs` | Keine Parameter; erzeugt Testpublication und `electron-generated-example` an festen neuen Zielen; vorhandene Ziele blockieren |
| `node qualification/generator/check-example.mjs <stage>` | Genau eine Stage: `install`, `binary`, `unit`, `package`, `built`, `packaged`, `make`, `development`; arbeitet auf dem festen Generatorbeispiel |
| `node qualification/release/prepare.mjs verify <sha256>` | Vorhandenes Reviewmanifest gegen separat behaltenen Digest und Dateien prüfen |
| `node qualification/release/prepare.mjs prepare` | Neues Kandidateninventar exklusiv am festen Pfad schreiben; kein Updatebefehl |

Die Stage-Runner verwenden bis zu 20 Minuten Prozess-Timeout und erfassen stdout, stderr, Exitcode sowie Zeitpunkte. Sie können Nachweisdateien erzeugen und durch Builds/Installationen bestehende Arbeitsartefakte ändern. Nicht als notwendigen Quickstart ausführen.

## Ausgaben und Exitcodes

stdout enthält JSON, ausgenommen `wiki get --section` und die Ausgaben weitergeleiteter Hilfsprogramme. Abgefangene CLI-Fehler gehen als `{ok:false,error}` nach stderr. Exit `0` bedeutet Befehlserfolg, nicht Freigabe; `1` bedeutet Fehler/Prüfabweichung; `2` beim Doctor unerfüllte Voraussetzungen. `qmd:test` verwendet bei unlesbarer Konfiguration ebenfalls `2`, bei anderen fehlgeschlagenen Prüfungen `1`.
