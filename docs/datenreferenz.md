# Ressourcen- und Datenreferenz

## Kanonische Ressourcen

Eine Ressource ist eine Markdown-Datei mit Frontmatter zwischen zwei `---`-Zeilen. Sie besitzt genau eine kanonische Quelle; Indexeinträge sind abgeleitete Sichten. Der Parser akzeptiert ein begrenztes YAML-Format oder ein JSON-Objekt innerhalb der Frontmatter-Grenzen.

| Feld | Pflicht / Werte | Bedeutung |
|---|---|---|
| `id` | Pflicht; Präfix `DOC`, `SPEC`, `STD`, `CODE`, `VIS`, `ACT`, Großbuchstaben/Ziffern-Segmente, dreistellige Endnummer | Dauerhafte Identität |
| `type` | Pflicht; `document`, `code`, `visual`, `action` | Ressourcentyp |
| `title` | Pflicht; nicht leer | Anzeigename |
| `summary` | Pflicht; nicht leer | Fachliche Kurzbeschreibung und Suche |
| `version` | Pflicht; z. B. `0.1.0`, optional Prerelease | Ressourcenversion |
| `status` | Pflicht; `draft`, `candidate`, `approved`, `deprecated` | Lebenszyklus, keine technische Ausführungsberechtigung |
| `schemaVersion` | Optional; Versionsstring | Generator setzt `0.2.0` |
| `capabilities` | Optional; Liste nicht leerer Strings | Fachliche Indexierung |
| `technologies` | Optional; Liste nicht leerer Strings | Technologische Indexierung |
| `profiles` | Optional; Stringliste | Profilverweise; keine automatische Profilabnahme |
| `visualLevel` | Für Visuals erforderlich; `V1`, `V2`, `V3` | Bestimmt weitere Pflichtabschnitte |
| `delivery` | Optional für Code; `package`, `module`, `template`, `example` | Lieferform |
| `permissions` | Optional für Aktionen; `P1`, `P2`, `P3` | Deklarierte Berechtigungsgruppe |
| `artifact` | Optionales Objekt mit `kind`, `path` | Existierendes kanonisches Artefakt im Workspace |
| `relationships` | Optionale Liste mit `{type,target}` | Typisierte gerichtete Beziehungen über IDs |
| `visual` | Optionales Objekt | Zusätzliche visuelle Metadaten |

Das aktuelle Schema und die ergänzenden Codeprüfungen bilden gemeinsam den implementierten Vertrag. Insbesondere wird nicht jedes unbekannte Metadatenfeld grundsätzlich abgewiesen. Das bedeutet keine Erweiterung des normativen Vokabulars.

## Vollständiges minimales Dokumentbeispiel

Dieses Beispiel beschreibt eine neue Ressource, die vor Verwendung auf ID-Kollisionen geprüft werden muss. Die Inhalte sind bewusst substantiell; leere Platzhalter würden `complete` nicht bestehen.

```markdown
---
id: DOC-LOKALER-ABLAUF-001
type: document
title: Lokaler Prüfablauf
summary: Reihenfolge der lokalen Struktur- und Inhaltsprüfung.
version: 0.1.0
status: candidate
capabilities: ["documentation.validation"]
technologies: ["nodejs"]
---

# Lokaler Prüfablauf

## Zweck und Geltungsbereich
Beschreibt die Prüfung einer lokal bearbeiteten Wiki-Ressource.

## Verwendung und Implementierung
Zuerst die Struktur prüfen, anschließend alle Pflichtabschnitte ausfüllen
und die vollständige Prüfung starten.

## Voraussetzungen und Einschränkungen
Die lokale Node-CLI und der vollständige Wiki-Bestand müssen vorliegen.
Eine erfolgreiche Prüfung ersetzt kein unabhängiges fachliches Review.

## Referenzen und Nachweise
Die maschinelle Prüfung erfolgt durch bin/devkit.mjs wiki validate.
Das Ergebnis ist als konkreter Aufruf mit Exitcode zu erfassen.

## Inhalt und Begründung
Die getrennten Stufen erlauben früh eine Formatprüfung und später eine
Kontrolle auf fehlende Inhalte, ohne fachliche Freigabe zu behaupten.
```

## Unterstütztes Frontmatter-Format

Der eingeschränkte YAML-Parser unterstützt Mappings, verschachtelte Mappings, skalare Listen, kompakte Listen-Mappings, gequotete Strings, Booleans und Zahlen. Einrückung erfolgt in geraden Zweierschritten, ohne Tabs. Flow-Werte müssen JSON-kompatibel sein: `["nodejs"]` ist geeignet, `[nodejs]` nicht. Tags, Anker, Aliasse und Blockskalare werden abgewiesen. Für komplexe Metadaten ist das vom Generator verwendete JSON-Objekt zwischen den Frontmatter-Grenzen eindeutig.

## Kanonische Abschnittsschlüssel

H2-Überschriften müssen exakt und eindeutig sein. H3-Untergliederungen sind zulässig; H2-ähnlicher Text in Codeblöcken wird nicht als Abschnitt gezählt. Der CLI-Schlüssel ist nicht die frei gewählte Überschrift.

| Geltung | Schlüssel | Exakte H2-Überschrift |
|---|---|---|
| Alle | `purpose` | Zweck und Geltungsbereich |
| Alle | `usage` | Verwendung und Implementierung |
| Alle | `constraints` | Voraussetzungen und Einschränkungen |
| Alle | `evidence` | Referenzen und Nachweise |
| document | `substance` | Inhalt und Begründung |
| code | `source` | Kanonische Implementierung |
| code | `api` | Öffentliche API und JSDoc |
| code | `examples` | Beispiele und Fehlerverhalten |
| code | `tests` | Tests und Qualitätsnachweise |
| action | `invocation` | Aufruf und Parameter |
| action | `results` | Ausgaben und Fehler |
| action | `permissions` | Berechtigungen und Seiteneffekte |
| action | `repeatability` | Wiederholbarkeit und Dry-Run |
| visual V1/V2/V3 | `visual-source` | Darstellung und Herkunft |
| visual V1/V2/V3 | `visual-limits` | Aussagekraft und Grenzen |
| visual V2/V3 | `layout` | Gestaltung und Viewports |
| visual V2/V3 | `interaction` | Zustände und Interaktionen |
| visual V3 | `component` | Ausführbare Komponente |
| visual V3 | `visual-tests` | API und Testnachweise |

`complete` erkennt leere Abschnitte, `TODO`, `TBD`, `[Ausfüllen]` sowie reine Punkt-/Kommentarplatzhalter. Dies ist eine Mindestinhaltsprüfung, kein Beweis fachlicher Qualität.

## Beziehungen

| Typ | Richtung | Einschränkung |
|---|---|---|
| `dependsOn` | code/visual/action → code/visual/action | Keine Abhängigkeitszyklen |
| `implements` | code/action → document | Implementiert einen beschriebenen Vertrag |
| `illustrates` | visual → beliebiger Ressourcentyp | Veranschaulichung |
| `supersedes` | gleicher Typ → gleicher Typ | Andere ID, keine Ablösezyklen |
| `relatedTo` | beliebig → beliebig | Unverbindlicher Bezug; Zyklen erlaubt |

Für alle Beziehungen müssen Ziel-IDs existieren; Selbstbezüge und doppelte Kanten sind ungültig. Eine Beziehung auf einen Kandidaten verleiht diesem keine Freigabe. Artefaktdateien oder API-Namen werden nicht als Ressourcen-IDs erfunden.

## Weitere Datenformate

### Aufgabenliste

JSON-Array aus Objekten mit `title: string` und `done: boolean`. Leere Titel sind ungültig. Ergebnis: `{total,open,done}`. Beispiel: `examples/tasks.json`.

### Reviewinventar

`format: "electron-review-inventory-v1"`, `status: "candidate"`, `humanApproval: false`, `files` als sortierte Liste von `{path,bytes,sha256}`. Dateipfade sind relativ, verwenden `/` und enthalten keine leeren Segmente, `.`/`..`, Backslashes oder Doppelpunkte. Auch alle Vorfahren werden auf Links geprüft. Ein separat gehaltener SHA-256 bindet die exakten Manifestbytes einschließlich Formatierung und abschließendem Zeilenumbruch.

### Veröffentlichungsentscheidung

`receipt.json` enthält `decision` und eine Base64-Ed25519-Signatur. Die Entscheidung bindet `format: "electron-release-decision-v1"`, `action: "release"`, `scope: "windows-x64-qualification"`, `actor`, `keyId`, `resourceId`, `version` und `manifestSha256`. Die externe Policy muss dieselben erwarteten Identitäts-/Versions-/Digestfelder und `publicKeyPem` enthalten. Sie darf nicht aus dem zu prüfenden Kandidaten als Vertrauensquelle übernommen werden.

Eine Publication enthält `manifest.json`, `payload/` und zuletzt geschriebenes `receipt.json`. Der Consumer autorisiert nur die expliziten Inventarpfade; zusätzliche Dateien sind nicht automatisch zur Verwendung freigegeben.

### Erzeugungsnachweis

`generation.json` enthält Status, gebundenen Vorlagendigest, Ressourcen-ID und Version des Ursprungs, Projektnamen, Transformationen und Hashes der erzeugten Dateien. Lokale Entwicklung ergänzt `usage: "local-development"` und `publicationVerified: false`. Die Datei selbst ist kein Produktivfreigabebeleg und keine nachträglich fortgeschriebene Prüfsumme eigener Änderungen.

### API-Ausgaben

`generated/api/api.json` enthält Einträge je Quelldatei mit `file`, `exports`, `errors`. Exporte enthalten beispielsweise `name`, `kind`, `params`, `description`, `line`, `tags`. Das Markdown-Pendant listet die Exporte. Diese Ausgabe ist ein AST-Inventar, kein vollständiger JSDoc-HTML-Renderer. Die ausführliche [Modulreferenz](api-referenz.md) übernimmt zusätzlich die Quellkommentare.

### Prüfberichte

Stage-Nachweise enthalten Stage, Kommandoargumente, Arbeitsverzeichnis soweit erfasst, Start/Ende, Exitcode, stdout, stderr und Fehler. Runtime-Berichte enthalten Modus, Ergebnis, Einzelprüfungen und Fehler; Screenshots entstehen bei erfolgreichen Laufzeitschritten. QMD- und Sammelprüfungen schreiben eigene JSON-Berichte unter `evidence`. Berichte gelten für ihren aufgezeichneten Lauf und sind keine Aussage über beliebige spätere Änderungen.
