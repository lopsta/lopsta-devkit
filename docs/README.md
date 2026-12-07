# LOPSTA DevKit – Projektdokumentation

Diese Dokumentation beschreibt die implementierten Werkzeuge, Datenformate und Anwendungsmöglichkeiten des aktuellen lokalen Projekts. Sie ist eine technische Beschreibung und verleiht weder Ressourcen noch Technologieprofilen einen Freigabestatus.

## Einstieg nach Aufgabe

| Ich möchte … | Einstieg |
|---|---|
| Sofort die wichtigsten Befehle ausprobieren | [Quickstart](quickstart.md) |
| Zweck, Zielgruppen und Grenzen verstehen | [Projekt und Anwendungsfälle](projekt-und-anwendungsfaelle.md) |
| Datenfluss, Struktur und Verantwortlichkeiten verstehen | [Architektur](architektur.md) |
| Wiki-Ressourcen pflegen oder ein Projekt erzeugen | [Benutzerhandbuch](benutzerhandbuch.md) |
| Einen Befehl, Parameter oder npm-Script nachschlagen | [CLI-Referenz](cli-referenz.md) |
| Metadaten, Abschnittsschlüssel oder Nachweisdateien verstehen | [Datenreferenz](datenreferenz.md) |
| JavaScript-Exporte und deren Verträge nachschlagen | [API-Referenz](api-referenz.md) |
| Bibliotheksaufrufe und IPC integrieren | [API-Beispiele und Ergänzungen](api-ergaenzungen.md) |
| Semantische Suche einsetzen | [QMD](suche-und-qmd.md) |
| Tests ausführen oder Fehler einordnen | [Prüfung und Fehlerdiagnose](pruefung-und-fehlerdiagnose.md) |
| Den dokumentierten Stand der Prüfung nachvollziehen | [Prüfprotokoll](pruefprotokoll.md) |

## Geltungsbereich

Erfasst sind das Root-Paket, der eingebundene DevKit-Kern, die Electron-Vorlage, Referenz-Snapshot und Profile, Generator, Inventar- und Veröffentlichungsmechanismen sowie Hilfsskripte. Abgeleitete Projektkopien verwenden dieselbe Vorlage; ihre lokalen Änderungen sind keine Änderung der kanonischen Vorlage. Drittanbieterbibliotheken werden über ihre tatsächlich verwendete Integration beschrieben, nicht durch eine Kopie ihrer gesamten API.

Die Signaturen in der API-Referenz sind aus dem JavaScript-AST und den zugehörigen JSDoc-Kommentaren abgeleitet. Maßgeblich für die Ausführung bleiben die verlinkten Quelldateien. Die CLI-Referenz beschreibt ausschließlich den lokalen Einstieg `bin/devkit.mjs`; sie setzt keine globale CLI voraus.

## Lesekonventionen

Shell-Beispiele verwenden PowerShell. Ohne ausdrücklichen Verzeichniswechsel ist der Arbeitsordner die DevKit-Wurzel. Platzhalter in `<...>` müssen ersetzt werden. Schreibende Beispiele sind entsprechend erläutert. Ein `candidate` ist ein bearbeitbarer Kandidat; `VERIFIED` bezeichnet eine konkrete technische Prüfung, `RECORDED` eine aufgezeichnete Entscheidung und `BLOCKED` eine nicht erfüllte Voraussetzung.
