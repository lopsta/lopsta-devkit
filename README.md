# LOPSTA DevKit

LOPSTA DevKit ist ein lokaler JavaScript-Werkzeugkasten für ein strukturiertes Entwicklungs-Wiki, nachvollziehbare Qualitätsprüfungen und eigenständige Electron-Projekte. Er verbindet Ressourcenverwaltung, JSDoc-Prüfung, API-Suche, eine qualifizierte Desktop-Vorlage und Integritätsnachweise.

Das private Root-Paket `test-lopsta-devkit` hat Version `0.1.0` und verwendet ES Modules. Der Wiki-/Dokumentationskern liegt unter `vendor/devkit-0.2.0`. Die Desktop-Vorlage verwendet Electron, Forge, Vite, React, Redux Toolkit, MUI und `@lopsta/electron-ipc`.

## Einsatzmöglichkeiten und Projektstand

| Aufgabe | Ergebnis |
|---|---|
| Entwicklungswissen finden | Zugriff nach Ressourcen-ID, Abschnitt, API-Name oder Metadaten |
| Wiederverwendbare Bausteine beschreiben | Kandidaten der Typen `document`, `code`, `visual`, `action` |
| Dokumentation kontrollieren | Struktur-, Inhalts-, Beziehungs- und JSDoc-Prüfungen |
| Desktop-Anwendungen beginnen | Eigenständige Electron-Kandidaten mit IPC-Beispiel und Tests |
| Herkunft prüfen | SHA-256-Inventare und gebundene Qualifizierungsnachweise |
| Voraussetzungen diagnostizieren | Getrennte Diagnosen für lokale Entwicklung und übergreifende Anforderungen |

Der aktuelle Stand hat keine produktive Veröffentlichungs-CLI und keinen eingerichteten geschützten Publisher. Ein Kandidat, bestandene Tests und eine Produktfreigabe sind unterschiedliche Zustände. Die acht zurückgestellten Befunde der ersten Validierung bleiben offen; eine produktive Sicherheits- oder Governancefreigabe setzt externe Nachweise voraus.

## Installation und erster Start

Root-Werkzeuge benötigen Node.js `>=22.12.0` und npm. Für Electron-Projekte und `doctor development` gilt Node.js `>=22.13.0`. Die Desktop-Qualifizierung und ihre Laufzeitskripte zielen auf Windows x64. Benötigt wird das vollständige Projekt einschließlich `vendor`, `references`, `qualification`, `schemas`, `wiki` und Nachweisen.

Alle PowerShell-Beispiele beginnen im DevKit-Projektverzeichnis, sofern ein Verzeichniswechsel nicht angegeben ist. Eine globale Installation von `devkit` ist nicht erforderlich.

```powershell
node --version
npm --version
npm ci
npm run demo
node bin/devkit.mjs wiki validate --level complete
node bin/devkit.mjs doctor development
```

`npm ci` installiert nach Lockfile. Im Root-Verzeichnis setzt `.npmrc` `omit=optional`; für native optionale QMD-Abhängigkeiten ist `npm ci --include=optional` vorgesehen. Erstinstallation und Modelldownloads benötigen Netzwerkzugriff. Die Demo liest `examples/tasks.json` und liefert:

```json
{"total":3,"open":2,"done":1}
```

## Eine Electron-App erzeugen

```powershell
node bin/devkit.mjs doctor development
node bin/devkit.mjs project create --development --name beispiel-desktop --dry-run
node bin/devkit.mjs project create --development --name beispiel-desktop
```

Standardziel ist `generated/beispiel-desktop`. Der Elternordner muss existieren, das Projektziel muss frei sein. Einen anderen vorhandenen Elternordner innerhalb des Workspaces wählt `--out`:

```powershell
New-Item -ItemType Directory -Path lokale-projekte
node bin/devkit.mjs project create --development --name zweites-desktop --out lokale-projekte
```

Der Generator prüft das gebundene Inventar von 42 Dateien, übernimmt 18 ausgewählte Vorlagendateien, passt Paket- und Lockfile-Namen an und ergänzt eine Projektanleitung und `generation.json`. Er installiert oder startet nichts. Die Vorschau liefert Dateihashes ohne Schreibzugriff; auch dafür muss das Ziel frei sein.

Im erzeugten Projekt installieren und starten:

```powershell
Set-Location generated/beispiel-desktop
npm ci --include=optional --no-audit --no-fund
node node_modules/electron/install.js
npm test
npm start
```

Die Schaltfläche **IPC prüfen** sendet `probe.echo` an den Main-Prozess, erhält `IPC verbunden` zurück und aktualisiert Redux-Zustand und Antwortzähler. Der Produktname und die Beispieloberfläche bleiben `Lopsta Electron Qualification`; `--name` ändert nur den technischen Paketnamen.

Paketierung und Laufzeitprüfung, weiterhin im erzeugten Projekt:

```powershell
npm run package
npm run test:runtime
node scripts/runtime-test.mjs --packaged
npm run make
node scripts/dev-test.mjs
```

`package` erzeugt die gepackte Anwendung, `make` ein Windows-ZIP, keinen Installer. Nach dem Entwicklungstest vor einem weiteren Built-Laufzeittest erneut `npm run package` ausführen. Die Laufzeittests sind auf die Beispieloberfläche und den Beispielproduktnamen abgestimmt; eine eigene Fachanwendung benötigt angepasste Tests und Nachweise.

## Das Wiki verwenden

Die Navigation beginnt bei `wiki/INDEX.md` und erschließt Ressourcen nach Fähigkeiten, Technologien und Typen. Bei bekannter ID direkt zugreifen:

```powershell
node bin/devkit.mjs wiki get --id CODE-TASKS-001
node bin/devkit.mjs wiki get --id CODE-TASKS-001 --section api
node bin/devkit.mjs wiki get --id DOC-TASKS-001 --section substance
node bin/devkit.mjs wiki search --query summarizeTasks
node bin/devkit.mjs wiki search --query electron
```

Ohne `--section` liefert `get` ein JSON-Ressourcenobjekt mit Metadaten und Markdown-Inhalt, mit `--section` ausschließlich den Abschnittstext. Die Suche prüft zuerst die exakte ID, dann API-Namen und anschließend Metadaten. Suchtreffer begründen weder Freigabe noch Ausführungsberechtigung.

Einen Kandidaten vorbereiten und erzeugen:

```powershell
node bin/devkit.mjs wiki create --type document --id DOC-BEISPIEL-001 --title "Projektablauf" --summary "Beschreibt den lokalen Projektablauf." --dry-run
node bin/devkit.mjs wiki create --type document --id DOC-BEISPIEL-001 --title "Projektablauf" --summary "Beschreibt den lokalen Projektablauf."
node bin/devkit.mjs wiki validate --level structure
```

Es entsteht `wiki/documents/doc-beispiel-001.md` mit `status: candidate`, Version `0.1.0`, Schema-Version `0.2.0` und Pflichtabschnitten mit Bearbeitungsmarkierungen. Nach dem fachlichen Ausfüllen:

```powershell
node bin/devkit.mjs wiki validate --level complete
node bin/devkit.mjs wiki index
npm run index:check
```

Die Strukturprüfung kann vor dem Ausfüllen bestehen; die vollständige Inhaltsprüfung nicht. `wiki index` schreibt abgeleitete Markdown-Indizes, `--check` prüft auf Abweichungen. Die Registry muss gültig sein, bevor `get`, `search` oder `index` ausgeführt werden können.

## Befehls- und Parameterübersicht

Syntax: `node bin/devkit.mjs <Befehl> [Optionen]`. Zeichenketten mit Leerzeichen in Anführungszeichen setzen. Es gibt keine eigene `--help`- oder `--version`-Option.

| Befehl | Relevante Optionen | Wirkung |
|---|---|---|
| `wiki validate` | `--level` | Registry prüfen |
| `wiki index` | `--level`, `--check` | Indizes schreiben oder vergleichen |
| `wiki get` | `--id`, `--section`, `--level` | Ressource oder Pflichtabschnitt lesen |
| `wiki search` | `--query`, `--qmd`, `--level` | Bis zu fünf Treffer; QMD als Fallback |
| `wiki create` | `--type`, `--id`, `--title`, `--summary`, `--dry-run` | Kandidat oder Vorschau |
| `docs validate` | keine spezifischen | Vollständiges Wiki und JSDoc aus `src` und gegebenenfalls `packages` prüfen |
| `docs api` | keine spezifischen | API-Index nur aus `src` erzeugen |
| `doctor` | keine spezifischen | Gesamtdiagnose |
| `doctor qualification` | keine spezifischen | Electron-Nachweise und Veröffentlichungsgrenze |
| `doctor development` | keine spezifischen | Lokale Entwicklungsvoraussetzungen |
| `project create` | `--development`, `--name`, `--out`, `--dry-run` | Electron-Entwicklungskandidat |

| Option | Werte und Einschränkungen |
|---|---|
| `--repo PFAD` | Optional; muss auf genau dieses Projektwurzelverzeichnis auflösen. |
| `--level WERT` | `structure` (Standard) oder `complete`; für validate/index/get/search. |
| `--id ID` | Bestehende ID beim Lesen; neue ID beim Erzeugen, z. B. `DOC-BEISPIEL-001`. |
| `--section SCHLÜSSEL` | Gemeinsam: `purpose`, `usage`, `constraints`, `evidence`; weitere abhängig vom Typ. |
| `--query TEXT` | Erforderlich für die Suche; API-Namen werden direkt erschlossen. |
| `--type TYP` | `document`, `code`, `visual`, `action`. |
| `--title TEXT`, `--summary TEXT` | Nicht leer; beim Erzeugen erforderlich. |
| `--check` | Boolesches Flag für die reine Indexkontrolle. |
| `--qmd` | Boolesches Flag; QMD-Prozess bei unzureichenden Treffern erlauben. |
| `--dry-run` | Boolesches Flag für `wiki create` und `project create`. |
| `--development` | Für `project create` zwingend. |
| `--name NAME` | 3–61 Zeichen: erstes Zeichen `a`–`z`, danach kleine Buchstaben, Ziffern oder `-`; reservierte Windows-Gerätenamen ausgeschlossen. |
| `--out PFAD` | Bestehender Elternordner im Workspace, Standard `generated`; Symlinks/Junctions werden abgewiesen. |

Optionen werden global geparst, aber nur in passenden Befehlen ausgewertet. `--dry-run` verhindert beispielsweise nicht die Schreibzugriffe von `docs validate`. `--status`, `--version`, `--visualLevel`, `--permissions` und `--delivery` sind keine CLI-Optionen. Weitere Ressourcenmetadaten werden im Kandidatendokument gepflegt.

Normale Ausgaben sind JSON auf stdout; abgefangene Fehler erscheinen als `{"ok":false,"error":"..."}` auf stderr. Exitcode `0` bedeutet Erfolg, `1` Fehler oder fehlgeschlagene Prüfung und `2` eine Doctor-Diagnose mit mindestens einer `BLOCKED`-Zeile. In PowerShell direkt danach `$LASTEXITCODE` prüfen.

## Optionale Suche mit QMD

QMD ergänzt die deterministische Suche. Der Wrapper startet die lokal installierte Version `2.8.3`, setzt `QMD_FORCE_CPU=1` und verwendet `.qmd/cache` als Cache-Basis. Eine gültige QMD-Konfiguration mit Wiki-Sammlung und Modellpfaden ist erforderlich.

```powershell
npm ci --include=optional
npm run qmd -- --help
npm run qmd:status
npm run qmd:update
npm run qmd:models
```

`qmd:models` lädt drei GGUF-Modelle, prüft Größe und SHA-256 und schreibt Konfiguration und Nachweise. Nach Prüfung der konkreten Konfiguration einschließlich Sammlungspfaden, Hooks und Modellpfaden:

```powershell
npm run qmd -- trust
npm run qmd:embed
node bin/devkit.mjs wiki search --query "Count completed entries without mutating input" --qmd
```

QMD verwendet eigene lokale Modellpfade nur bei entsprechend vertrauter Konfiguration. Direktzugriff, Metadaten- und API-Suche benötigen diese Modelle nicht. Einrichtung und Grenzen erläutert die [Suchanleitung](docs__neu/suche-und-qmd.md).

## Qualität prüfen

```powershell
npm test
npm run lint:syntax
npm run index:check
node bin/devkit.mjs docs validate
node bin/devkit.mjs doctor
```

`docs validate` und `docs api` schreiben `generated/api/api.json` und `generated/api/api.md`. Sie prüfen nicht automatisch den erklärenden Text dieser Dokumentation. `doctor` kann trotz funktionierender lokaler Entwicklung Exitcode `2` liefern. Vorhandene Laufzeitnachweise werden auf Integrität geprüft, nicht erneut ausgeführt.

Die Root-Tests benötigen lokale Loopback-Verbindungen und Symlinks/Junctions. `npm run check` führt zusätzliche Integrationsschritte einschließlich QMD aus und schreibt `evidence/checks.json`. `npm run qmd:test` aktualisiert QMD-Indizes/Embeddings und schreibt eigene Nachweise.

## Projektstruktur

```text
bin/                     Lokaler CLI-Einstieg
src/                     Aufgabenbeispiel und Doctor-Diagnosen
scripts/                 Wrapper, Integrationsprüfungen, QMD und Downloads
wiki/                    Kanonische Ressourcen und Navigationsindizes
schemas/                 Ressourcenverträge
vendor/devkit-0.2.0/      Wiki-/Dokumentationskern und AST-Werkzeug
references/kantoor/      Referenz-Snapshot mit Provenienz
profiles/electron-react/ Technologieprofil-Kandidaten
qualification/           Electron-Vorlage, Inventar, Publication, Generator
generated/               Erzeugte Projekte und API-Indizes
evidence/                Prüf- und Herkunftsnachweise
tests/                   Root-Testfälle
examples/                Beispieldaten
docs__neu/               Technische Dokumentation und Referenz
```

## Dokumentation

- [Dokumentationsübersicht](docs__neu/README.md)
- [Quickstart](docs__neu/quickstart.md)
- [Zweck und Anwendungsszenarien](docs__neu/projekt-und-anwendungsfaelle.md)
- [Architektur und Komponenten](docs__neu/architektur.md)
- [Benutzerhandbuch](docs__neu/benutzerhandbuch.md)
- [CLI- und Skriptreferenz](docs__neu/cli-referenz.md)
- [Ressourcen- und Datenreferenz](docs__neu/datenreferenz.md)
- [JavaScript-API-Referenz](docs__neu/api-referenz.md)
- [QMD und Suche](docs__neu/suche-und-qmd.md)
- [Prüfung und Fehlerdiagnose](docs__neu/pruefung-und-fehlerdiagnose.md)
