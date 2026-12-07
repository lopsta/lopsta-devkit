# Prüfung und Fehlerdiagnose

## Verpflichtender Root-Prüflauf

```powershell
npm test
npm run lint:syntax
npm run index:check
node bin/devkit.mjs docs validate
node bin/devkit.mjs doctor
```

Exitcodes unmittelbar nach jedem Aufruf kontrollieren. In PowerShell kann eine später erfolgreiche Anweisung den zuletzt sichtbaren Exitcode verändern; ein Sammellauf darf deshalb nicht nur seinen letzten Code berichten.

| Prüfung | Tatsächlicher Umfang | Nicht enthalten |
|---|---|---|
| `npm test` | Root-Verträge, CLI, Pfadgrenzen, Generator, Inventar-/Publication-Konsumenten, Modell-Downloadlogik, Aufgabenstatistik | Vollständiger Electron-GUI-Build und QMD-Modelllauf |
| `lint:syntax` | `.mjs`, `.cjs`, `.js` unter `bin`, `scripts`, `src`, `tests`, `vendor/devkit-0.2.0/src` | JSX und vollständiger Qualifizierungs-/Generated-Baum |
| `index:check` | Erwartete Wiki-Indextexte vergleichen | Semantische Qualität, Bereinigung beliebiger Zusatzdateien |
| `docs validate` | Wiki `complete`, AST/JSDoc in `src` und gegebenenfalls `packages` | Sämtliche Handbuchprosa und alle Qualifizierungsmodule |
| `doctor` | Werkzeuge, Nachweise und noch unerfüllte Voraussetzungen | Produktfreigabe oder Wiederholung historischer Runtime-Tests |

`node bin/devkit.mjs docs api` erzeugt zusätzlich den auf `src` begrenzten API-Index. Die ausführliche API-Referenz dieser Dokumentation wird mit `node docs__neu/generate-api.mjs` aus den zugehörigen Quellmodulen neu erzeugt.

## Zusätzliche Prüfungen

`npm run check` kombiniert Tests und Integrationsschritte einschließlich QMD und überschreibt `evidence/checks.json`. `npm run qmd:test` aktualisiert Index und Embeddings und prüft Retrieval mit echten lokalen Modellen. Die Electron-Unit- und Runtime-Tests werden innerhalb des jeweiligen Projekts ausgeführt; die vollständige Reihenfolge steht im [Benutzerhandbuch](benutzerhandbuch.md).

Eine D1-Prüfung prüft deterministisch Struktur und ausgewählte Verträge. Ein unabhängiges D2-Review kontrolliert fachliche Aussagen und Konsistenz gegen Anforderungen, Quellcode und Testbelege. Technische Testergebnisse ersetzen keine zuständige Freigabe. Die acht zurückgestellten Befunde bleiben bis zu gesonderten Nachweisen offen.

## Fehler nach Ursache

| Meldung / Symptom | Bedeutung | Vorgehen |
|---|---|---|
| `COMMAND_UNAVAILABLE` | Unbekannter Befehl, zusätzliche positionale Wörter oder nicht angebotene Veröffentlichung | [Befehlsreferenz](cli-referenz.md) verwenden |
| Unbekannte Option | Parser kennt die Option nicht | Keine `--help`, `--version` oder erfundenen Metadatenoptionen verwenden |
| `REPO_OUTSIDE_WORKSPACE` | Abweichende Repo-Wurzel | Lokalen Einstieg ohne fremdes `--repo` aufrufen |
| `PATH_OUTSIDE_WORKSPACE` | Ziel außerhalb der Grenze | Vorhandenen Elternordner innerhalb des Projekts wählen |
| `SYMLINK_FORBIDDEN`, `LINK_FORBIDDEN` | Link/Junction im geprüften Pfad | Regulären autorisierten Pfad verwenden |
| `INVALID_VALIDATION_LEVEL` | Andere Stufe als `structure`/`complete` | Schreibweise korrigieren |
| `RESOURCE_NOT_FOUND` | ID fehlt in der geladenen Registry | Index oder Suche verwenden |
| `WIKI_INVALID` | Mindestens eine Ressource ungültig | `wiki validate --level complete` für Einzelbefunde aufrufen |
| `ID_DUPLICATE` | Mehr als eine kanonische Ressource derselben ID | Konflikt fachlich auflösen; keine zweite Primärquelle |
| `SECTION_MISSING`, `SECTION_DUPLICATE` | Pflicht-H2 fehlt oder ist mehrfach vorhanden | Exakte Überschriften der Datenreferenz verwenden |
| `SECTION_INCOMPLETE` | Inhalt leer oder als Platzhalter erkannt | Fachlichen Inhalt und Nachweise ergänzen |
| `ARTIFACT_INVALID` | Artefaktpfad fehlt, existiert nicht oder verletzt Grenzen | Relativen existierenden kanonischen Pfad prüfen |
| `REL_TARGET_MISSING`, `REL_TYPE_MISMATCH`, `REL_CYCLE_*` | Beziehung verletzt den Vertrag | Ziel-ID, Typkombination und Graph prüfen |
| `DEVELOPMENT_MODE_REQUIRED` | Projektgenerierung ohne expliziten Modus | `--development` ergänzen |
| `PROJECT_NAME_INVALID` | Name außerhalb des Vertrags | Kleinen npm-Namen mit 3–61 zulässigen Zeichen wählen |
| `EEXIST` | Ziel bereits vorhanden | Neuen Namen wählen; bestehende Arbeit nicht automatisch löschen |
| `MANIFEST_DIGEST_MISMATCH`, `FILE_INVENTORY_MISMATCH`, `SOURCE_CHANGED` | Quelle oder Manifest weicht vom gebundenen Stand ab | Ursache ermitteln; Digest nicht zum Umgehen der Prüfung ändern |
| `AST_PARSER_UNAVAILABLE` | Eingebundener/lokal auflösbarer Parser fehlt | Vollständigkeit des Vendor-Bestands prüfen |
| `JSDOC_*`, `API_*_REVIEW_REQUIRED` | Dokumentationslücke oder nicht sicher auflösbarer Export | JSDoc beziehungsweise Exportform fachlich prüfen |
| `QMD_UNAVAILABLE`, `QMD_FAILED` | Prozessstart oder QMD-Ausführung fehlgeschlagen | Lokalen Wrapper, Konfiguration, Modelle und stderr prüfen |
| `QMD_PREREQUISITE_UNREADABLE` | Konfiguration oder YAML-Abhängigkeit nicht lesbar | Gültige Konfiguration und Installation wiederherstellen |
| `MODEL_FILES_MISSING` | Modellpfade fehlen oder Dateien nicht vorhanden | Konfiguration prüfen und expliziten Modelldownload ausführen |
| `RANGE_RESPONSE_INVALID`, `MODEL_HASH_MISMATCH` | Downloadbereich beziehungsweise finaler Hash falsch | Downloadursache prüfen; kontrolliert erneut starten |
| `TASK_LIST_REQUIRED`, `TASK_INVALID` | Aufgabenlistenformat ungültig | Array, Titel und Boolean-Felder korrigieren |

## Umgebungsbedingte Testfehler

`EPERM` beim Anlegen einer Junction kann auftreten, bevor die eigentliche Grenzprüfung erreicht wird. `EACCES` auf `127.0.0.1` kann die lokalen HTTP-Fixtures der Downloadtests blockieren. Solche Ergebnisse nicht als bestanden markieren und nicht durch Entfernen der Tests verdecken; in einer für diese lokalen Testfunktionen autorisierten Umgebung erneut ausführen.

`doctor` prüft auch globale Werkzeuge. Ein fehlendes globales `qmd` ist daher mit einem funktionierenden projektlokalen Wrapper vereinbar. Ein fehlendes Git-Repository blockiert Worktree-Voraussetzungen, nicht zwangsläufig Wiki-Zugriff und lokale Generierung. `doctor development` zeigt den dafür engeren Umfang.

## Betrieb und Änderungen

Abgeleitete Dateien können neu erzeugt werden; Nachweisdateien sind an konkrete Stände gebunden. Inventarisierte Vorlagendateien nicht als Teil einer beiläufigen Anleitung ändern. Neue Profile, IPC-Vertragsänderungen und Governance-Migrationen benötigen ihren eigenen Prüf- und Freigabeprozess. Private Schlüssel und geschützte Publisher-Policies gehören nicht in Agenten-Workspaces.
