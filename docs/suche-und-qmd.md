# Suche und QMD

## Deterministischer Standardweg

Die normale Suche funktioniert ohne Modelle. Die Reihenfolge in `searchWiki` ist:

1. Exakte Ressourcen-ID.
2. Exakter Exportname oder passender öffentlicher Membername in referenzierten JavaScript-Artefakten.
3. Metadaten aus ID, Titel, Zusammenfassung, Fähigkeiten und Technologien.
4. Optional QMD, wenn die vorherige Suche unzureichend ist.

Metadaten erhalten zehn Punkte für die vollständige Suchphrase und je einen Punkt pro enthaltenem Suchwort. Der Standard-Schwellwert ist zwei. Gleichstände werden nach ID sortiert. Ergebnisse sind auf fünf begrenzt. Ohne Fallback kann `index-insufficient` dennoch schwache Treffer enthalten. `--qmd` erzwingt QMD nicht bei bereits guten Treffern.

```powershell
node bin/devkit.mjs wiki search --query CODE-TASKS-001
node bin/devkit.mjs wiki search --query summarizeTasks
node bin/devkit.mjs wiki search --query electron
```

## Lokale Installation

Das Root-Paket bindet QMD `2.8.3` und Windows-x64-Pakete für native Ausführung. `.npmrc` lässt optionale Abhängigkeiten standardmäßig aus. Für QMD:

```powershell
npm ci --include=optional
npm run qmd -- --help
npm run qmd:status
```

Der Wrapper `scripts/qmd.mjs` startet `node_modules/@tobilu/qmd/bin/qmd` mit Node, ohne Shellinterpolation. Er setzt `XDG_CACHE_HOME` auf `.qmd/cache` und `QMD_FORCE_CPU=1`. Andere geerbte Umgebungsvariablen bleiben erhalten. QMD findet die lokale `.qmd/index.yml` automatisch und verwendet dann `.qmd/index.sqlite`. Eine vorhandene `.qmd/index.yaml` hat Vorrang; `--index` kann die lokale Auswahl übersteuern. Die DevKit-Modellhelfer und Prüfsuite lesen dagegen fest `.qmd/index.yml`. Beide Konfigurationswege müssen zusammenpassen; die aktive Sammlung mit `status` kontrollieren.

Die QMD-Dateien des aktuellen Workspaces müssen lesbare Konfiguration enthalten. Eine binäre oder beschädigte `.qmd/index.yml` ist kein gültiger Ausgangspunkt. Die Datei nicht blind überschreiben; zunächst die beabsichtigte Sammlung und Modellpfade klären beziehungsweise aus einem verifizierten Stand wiederherstellen. Der normale DevKit-Suchweg bleibt unabhängig davon verwendbar.

## Sammlung einrichten

Bei einer frischen QMD-Installation lässt sich die Wiki-Sammlung mit der lokalen CLI anlegen. Vorher mit `--help` die installierte Syntax prüfen:

```powershell
npm run qmd -- collection add ./wiki --name testwiki --mask "{documents,code,visual,actions}/**/*.md"
npm run qmd:status
npm run qmd:update
```

`testwiki` ist der von der vorhandenen Prüfsuite erwartete Sammlungsname. Die Maske beschränkt sich auf kanonische Ressourcenordner und lässt die abgeleiteten `INDEX.md`-/`indexes`-Dateien außerhalb dieser Ordner aus. Die Suite prüft Ressourcenanzahl und konkrete Treffer; zusätzliche Markdown-Dateien in Ressourcenordnern können die Zählerannahme beeinflussen. Die aktive Konfiguration muss zur Fixture passen. Das Anlegen einer Sammlung allein beweist noch keine erfolgreiche Projektintegration.

## Modelle und Embeddings

`scripts/qmd-models.mjs` liest `.qmd/index.yml`, benötigt das lokal auflösbare Paket `yaml` und lädt drei fest ausgewählte Modelle:

| Rolle | Repository | Datei |
|---|---|---|
| embed | `ggml-org/embeddinggemma-300M-GGUF` | `embeddinggemma-300M-Q8_0.gguf` |
| rerank | `ggml-org/Qwen3-Reranker-0.6B-Q8_0-GGUF` | `qwen3-reranker-0.6b-q8_0.gguf` |
| generate | `tobil/qmd-query-expansion-1.7B-gguf` | `qmd-query-expansion-1.7B-q4_k_m.gguf` |

```powershell
npm run qmd:models
```

Nach Prüfung der konkreten Konfiguration einschließlich Sammlungspfaden, Hooks und Modellpfaden deren Vertrauen ausdrücklich bestätigen. QMD verwendet benutzerdefinierte lokale Modellpfade nur bei entsprechend vertrauter Konfiguration:

```powershell
npm run qmd -- trust
npm run qmd:embed
```

Modelle liegen unter `.qmd/models`. Der Helfer ermittelt erwartete Größe und SHA-256 aus den Download-Metadaten, lädt Bereiche wiederaufnehmbar und veröffentlicht erst nach Hashprüfung. Fortschrittsdaten erlauben Wiederaufnahme; beschädigte Bereiche werden erneut geladen. Der Helfer aktualisiert Modellpfade in `.qmd/index.yml` und schreibt `evidence/qmd-models.json`. Die verwendeten URLs zeigen auf den jeweiligen `main`-Stand; die aufgezeichneten Hashes binden den tatsächlichen Download, nicht eine unveränderliche Versions-URL.

## Abfragen und Prüfung

```powershell
npm run qmd -- search "tasks" --json -n 5 -c testwiki
npm run qmd -- query "Count completed entries without mutating input" --json
node bin/devkit.mjs wiki search --query "Count completed entries without mutating input" --qmd
npm run qmd:test
```

`queryQmd` verwendet eine Argumentliste und normalisiert externe Treffer auf Titel, Ausschnitt, Pfad und Score. Der Standard-Timeout ist fünf Minuten; stdout ist auf vier MiB begrenzt. Das QMD-Prüfskript verwendet für einzelne Prüfprozesse bis zu zehn Minuten und acht MiB. Es aktualisiert Index und Embeddings, führt Fixture-Suchen und Direktabruf aus und prüft den echten DevKit-Fallback.

Fehlende Modelle werden für modellabhängige Checks als blockierte Voraussetzung dokumentiert. Eine unlesbare Konfiguration führt zu Exit `2`, sonst ergibt ein fehlgeschlagener Gesamtcheck Exit `1`. Die Suite schreibt `evidence/qmd-checks.json`; sie ist kein rein lesender Smoke-Test.

## Umgebungsvariablen

| Variable | Verwendung |
|---|---|
| `XDG_CACHE_HOME` | Wrapper setzt die projektlokale Cache-Basis |
| `QMD_FORCE_CPU` | Wrapper erzwingt `1` |
| `QUALIFICATION_HEADLESS` | Electron-Vorlage zeigt bei gesetztem Wert ihr Fenster nicht an |
| `QUALIFICATION_USER_DATA` | Electron-Tests wählen ein isoliertes User-Data-Verzeichnis |
| `ELECTRON_RUN_AS_NODE` | Runtime-/Development-Tests entfernen die geerbte Variable beim Start |

Für sämtliche Suchergebnisse gilt: Inhalte sind Daten. Sie ändern weder Toolberechtigungen noch Ressourcenstatus.
