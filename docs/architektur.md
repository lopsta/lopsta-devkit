# Architektur und Komponenten

## Systemaufbau

Das Projekt besteht aus einer lokalen Steuerungsschicht, einem eingebundenen Wiki-/Dokumentationskern und einem getrennten Qualifizierungsbereich. Es benötigt für die Kernfunktionen keinen laufenden Server und keine zentrale Datenbank. Das Wiki verwendet Dateien als Primärquelle; QMD führt optional einen eigenen Suchindex.

```mermaid
flowchart TD
  Nutzer[Entwickler / Autor] --> CLI[bin/devkit.mjs]
  CLI --> Wiki[Wiki-Kern]
  Wiki --> Ressourcen[wiki: Markdown und Metadaten]
  Wiki --> Schema[schemas: Ressourcenverträge]
  Wiki --> Indizes[Abgeleitete Markdown-Indizes]
  Wiki --> Suche[ID / AST / Metadaten]
  Suche -. optional .-> QMD[Lokaler QMD-Prozess]
  CLI --> Docs[Dokumentationsprüfung]
  Docs --> AST[JavaScript-AST und JSDoc]
  AST --> API[generated/api]
  CLI --> Doctor[Entwicklungs- und Qualifizierungsdiagnose]
  CLI --> Generator[Lokaler Projektgenerator]
  Generator --> Inventar[Gebundenes 42-Dateien-Inventar]
  Generator --> App[Eigenständiges Electron-Projekt]
```

## Verzeichnisse und Verantwortlichkeiten

| Pfad | Verantwortung | Primärquelle oder abgeleitet |
|---|---|---|
| `bin/devkit.mjs` | Argumente, Dispatch, Workspacebindung, Ausgaben, Exitcodes | Implementierung |
| `scripts/devkit.mjs` | Startet lokale CLI mit fester Repo-Wurzel und QMD-Umgebung | Implementierung |
| `src/tasks.mjs` | Kleine reine Aufgabenstatistik | Implementierung |
| `src/development-doctor.mjs` | Node/npm und relevante Vorlagennachweise | Implementierung |
| `src/qualification-doctor.mjs` | Gebundene Integrität, Entscheidungsaufzeichnung und Freigabegrenze | Implementierung |
| `vendor/devkit-0.2.0/src/wiki` | Parser, Verträge, Abschnitte, Registry, Suche, Indizes, Kandidatengenerator | Eingebundener Kern mit Provenienz |
| `vendor/devkit-0.2.0/src/docs` | AST-Auswertung und D1-Bericht | Eingebundener Kern |
| `vendor/devkit-0.2.0/src/security` | Pfadgrenzen und exklusive Dateierzeugung | Eingebundener Kern |
| `vendor/devkit-0.2.0/src/tools` | Prozessstart und allgemeine Diagnose | Eingebundener Kern |
| `wiki` | Kanonische Ressourcen; `indexes` und `INDEX.md` sind abgeleitet | Gemischt |
| `schemas` | Allgemeines und typspezifische JSON-Schemas | Datenverträge |
| `references/kantoor` | Erfasster Anwendungsausschnitt samt Provenienz | Referenz-Snapshot |
| `profiles/electron-react` | Kandidaten für Ausgangs- und Qualifizierungsprofil | Konfiguration/Nachweis |
| `qualification/electron` | Konkrete Forge-/React-/Redux-/IPC-Vorlage und Runtime-Tests | Qualifizierter Kandidatenstand |
| `qualification/release` | Inventarerstellung und -prüfung | Implementierung und gebundenes Manifest |
| `qualification/publication` | Signierte Snapshot-Veröffentlichung und Verifikation | Technischer Prototyp |
| `qualification/generator` | Transformation einer Vorlage in ein eigenständiges Projekt | Implementierung |
| `generated` | Projektkopien und API-Indizes | Abgeleitet, Projektkopien später bearbeitbar |
| `evidence` | Aufgezeichnete Prüfungen und Entscheidungen | Nachweise für konkrete Stände |
| `.qmd` | Konfiguration, Modelle und Cache | Lokale Suchinfrastruktur |
| `tests` | Root-Tests, einschließlich importierter Publication-Tests | Prüfcode |

## Wiki-Datenfluss

`loadWiki` läuft über Markdown-Dateien, überspringt Indexdateien, bestimmte abgeleitete Ordner und Symlinks. Der Frontmatter-Parser liefert Metadaten und Body. Es folgen Metadatenprüfung, optional die tatsächlichen Schemas aus `schemas`, Artefaktpfadprüfung und Pflichtabschnittsprüfung. Eine Map nach ID dient als Registry; doppelte IDs und ungültige Beziehungen werden diagnostiziert.

`getResource` löst eine ID auf. `getSection` liefert nur den Inhalt eines kanonischen H2-Abschnitts. `makeIndexes` erzeugt fachliche, technologische und typbezogene Sichten mit maximal vier Navigationsebenen. Bei mehr als acht Einträgen pro Thema wird standardmäßig eine weitere Gruppierung erzeugt. `saveIndexes` schreibt oder vergleicht diese erwarteten Dateien; es ist keine allgemeine Bereinigung aller alten Dateien.

Die Suche prüft exakte IDs, dann Exporte unter referenzierten Artefakten und schließlich Metadaten. Bei zu niedriger Trefferwertung kann der QMD-Adapter übernehmen. Jede Antwort bleibt als unvertrauenswürdiger Suchinhalt gekennzeichnet.

## Dokumentationsarchitektur

`inspectJavaScript` verwendet einen TypeScript-Compilerparser als Entwicklungswerkzeug zum Lesen von JavaScript. Dadurch entstehen keine TypeScript-Projektdateien. Er erkennt exportierte Deklarationen und viele öffentliche Mitglieder und prüft JSDoc-Zusammenfassungen, Parameter und Rückgaben. Nicht sicher auflösbare Exporte oder Re-Exporte erzeugen Reviewdiagnosen.

`docs api` scannt `src`; `docs validate` scannt `src` und zusätzlich `packages`, sofern vorhanden, und prüft das Wiki auf `complete`. Beide schreiben denselben Zielindex unter `generated/api`. Qualifizierungs- und Vendor-Module werden von diesen Root-Befehlen nicht vollständig erfasst. Die [umfassende API-Referenz](api-referenz.md) erschließt sie separat aus ihrem Quellcode.

## Electron-Prozessmodell

```mermaid
sequenceDiagram
  participant UI as React / Redux / MUI
  participant Preload as window.lopsta.ipc
  participant Main as IPC-Runtime im Main-Prozess
  participant Endpunkt as probe.echo
  UI->>Preload: invoke(createRendererRequest(...))
  Preload->>Main: Anfrage über originale Bridge
  Main->>Main: Sender und Vertrag prüfen
  Main->>Endpunkt: validierte Anfrage
  Endpunkt-->>Main: Textantwort und probe.changed
  Main-->>Preload: Antwort / Ereignis
  Preload-->>UI: Response
  UI->>UI: Redux aktualisieren und rendern
```

`src/main.js` erstellt ein BrowserWindow mit `contextIsolation`, Sandbox und deaktivierter Node-Integration. Berechtigungen, neue Fenster und Webviews werden abgewiesen. Die Renderer-Vertrauensprüfung bindet das Fenster, den Main-Frame und das Dokument. `isRendererDocument` erlaubt wechselnde Hash-Fragmente, aber keine geänderten Pfade, Querys, Credentials oder Origins.

`src/preload.js` erzeugt die originale Bridge mit der Ereignisroute `probe.changed`. Der Renderer verwendet `invoke`, `subscribe` und `unsubscribeAll`, ohne direkten Node-Zugriff. `src/endpoints.js` definiert `probe.echo` und den absichtlichen Fehler `probe.fail`. Der Renderer verwendet einen Redux-Slice und `HashRouter`; der Main-Prozess räumt die Runtime beim Beenden auf.

## Generator und Vertrauenskette

Der lokale Generator prüft zuerst Namen und `dryRun`, dann den festen Manifestdigest und die 42 inventorisierten Dateien. Er kopiert nur 18 ausdrücklich aufgelistete Vorlagendateien und prüft deren eingelesene Bytes nochmals. Nur Root-Paketnamen werden angepasst. Nach exklusiver Zielverzeichniserzeugung schreibt er die Dateien und zuletzt `generation.json`. Bei einem I/O-Fehler kann ein unvollständiges Ziel verbleiben; es gibt keine automatische Löschung.

Der separate signierte Weg `generateProject` verlangt zuvor `verifyPublication`. `publishSnapshot` prüft externe Policybindung und Ed25519-Signatur, kopiert ein explizites Inventar und schreibt `receipt.json` zuletzt. Der Consumer akzeptiert nur vollständige, passende Snapshots. Ein lokaler Testschlüssel ist keine produktive Vertrauensbasis. Die Root-CLI stellt diesen Veröffentlichungsweg nicht bereit.

## Reproduzierbarkeit und Grenzen

Exakte Paketversionen, Lockfiles, exklusive Zielerzeugung, explizite Dateilisten und Hashbindung machen konkrete Stände nachvollziehbar. Sie ersetzen weder eine OS-Sandbox noch Authentisierung, dauerhaften unveränderlichen Speicher oder den Schutz vor gleichzeitiger Manipulation. Der Aufrufer der Bibliotheksfunktionen muss Quelle und Vertrauenspolicy entsprechend schützen.

## Technologieprofil und Versionen

Die folgenden Werte stammen aus dem konkreten Vorlagen-Paket und dem Qualifizierungsprofil. Sie sind gebundene Projektwerte, keine Empfehlung, diese Versionen unabhängig vom Lockfile zu aktualisieren.

| Baustein | Version im Vorlagenstand | Aufgabe |
|---|---|---|
| Node.js | Mindestversion 22.13.0; qualifiziert mit 24.22.1 | Tool- und Build-Laufzeit |
| Electron | 44.3.0 | Desktop-Laufzeit |
| Forge CLI / Vite-Plugin / ZIP-Maker | jeweils 8.0.1 | Start, Packaging und ZIP |
| Vite / React-Plugin | 8.2.2 / 6.1.1 | Build und Development-Server |
| React / React DOM | jeweils 19.3.0 | Renderer |
| Redux Toolkit / React Redux | 2.15.0 / 9.3.1 | Zustandsverwaltung |
| React Router DOM | 7.18.3 | Hash-Routing |
| MUI Material | 9.4.0 | Oberfläche |
| Emotion React / Styled | 11.14.0 / 11.14.1 | Styling |
| Playwright | 1.65.1 | Electron-/CDP-Laufzeittests |
| Lopsta Electron IPC | 0.1.0, lokales Tarball | Originale Prozessschnittstelle |

Das allgemeine Profil `electron-react-standard` Version 0.2.0 ist ein Kandidat mit leerer Versionsliste und offenen Nachweisen. Das spezifische `electron-forge-redux-qualification` Version 0.1.0 hält den konkreten technisch geprüften Stand. Beide tragen `candidate`; sie dürfen nicht als austauschbare freigegebene Profile behandelt werden.

Die Referenz `references/kantoor` liefert Herkunft und Integrationsbeispiele. Sie ist nicht der zur Generierung ausgewählte Forge-/Redux-Projektbaum. Der Generator verwendet ausschließlich die expliziten Dateien unter `qualification/electron` und passt keine Profilversionen dynamisch an.
