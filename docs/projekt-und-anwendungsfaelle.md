# Projekt, Zweck und Anwendungsfälle

## Zweck

Das DevKit unterstützt die nachvollziehbare Wiederverwendung von Entwicklungswissen und konkreten Softwarebausteinen. Eine Ressource besitzt eine dauerhafte ID, Metadaten, Pflichtabschnitte und gegebenenfalls Beziehungen und Artefaktverweise. Daraus entstehen reproduzierbare Navigation und Prüfungen. Der lokale Generator ergänzt diesen Wissensbestand um einen ausführbaren Weg zu einem Desktop-Projekt.

## Zielgruppen

- Anwendungsentwickler erzeugen Electron-Projekte und ergänzen Fachlogik.
- Autoren beschreiben Fähigkeiten und pflegen Kandidaten im Wiki.
- Reviewer prüfen dokumentierte Verträge, Tests und die Integrität der konkreten Artefakte.
- Werkzeugentwickler verwenden die ES-Module für Registry, Suche, Dokumentationsprüfung und Inventare.
- Codex-Agenten finden Referenzen, arbeiten innerhalb begrenzter Aufgaben und liefern überprüfbare Kandidaten.

## Anwendungsfall: Wissen wiederfinden

Eine Entwicklerin benötigt eine Zählfunktion für Aufgabenlisten. Sie navigiert von `wiki/INDEX.md` über `tasks.summarize` oder sucht `summarizeTasks`. Die Suche verbindet die Code-Ressource mit dem AST-Eintrag der Funktion. Über `--section api` liest sie den Integrationshinweis, über die Quelle den verbindlichen Vertrag. Der Suchtreffer muss weiterhin auf Status, Lizenz, Kompatibilität und Nachweise geprüft werden.

## Anwendungsfall: Eine neue Fähigkeit dokumentieren

Ein Autor erstellt mit `wiki create` eine fachlich abgegrenzte Ressource. Er ergänzt Zweck, Verwendung, Grenzen und Nachweise sowie die typspezifischen Inhalte. `structure` prüft die erforderlichen Abschnitte, `complete` zusätzlich Mindestinhalt und erkennbare Platzhalter. Danach erzeugt `wiki index` die Navigation. Weder ein neuer Indexeintrag noch ein fehlerfreier Validator genehmigt die Ressource.

## Anwendungsfall: Desktop-Anwendung entwickeln

Ein Entwickler prüft mit `doctor development` die lokalen Voraussetzungen und erzeugt mit `project create --development` eine Kopie der gebundenen Electron-Vorlage. Das neue Projekt enthält Quellcode, Lockfile, Tests und das IPC-Tarball. Nach Installation kann er die IPC-Demonstration starten, die Oberfläche erweitern und eigene Endpunkte hinzufügen. Änderungen finden im erzeugten Projekt statt, damit die qualifizierte Vorlage und ihre Hash-Nachweise nachvollziehbar bleiben.

## Anwendungsfall: Einen Stand zur Prüfung binden

Ein Reviewer erhält ein Inventar mit expliziter Dateiliste, Größen und SHA-256. `verifyInventory` vergleicht den Manifestdigest und sämtliche Dateien. Der Publication-Prototyp kann eine extern signierte Entscheidung prüfen und einen neuen Snapshot schreiben. Der vertrauenswürdige Betrieb muss Identität, Schlüsselzuordnung, Reviewvoraussetzungen und unveränderlichen Speicher außerhalb des Kandidaten absichern.

## Funktionsgrenzen

| Vorhanden | Grenze |
|---|---|
| Lokale CLI mit Workspacebindung | Kein generischer Zugriff auf andere Repositories über `--repo` |
| Vier Wiki-Typen und typisierte Beziehungen | Kein vollständiger Grapheditor oder allgemeines Wissenssystem |
| Eingeschränkter YAML-Parser und Schema-Prüfer | Keine allgemeine YAML- oder JSON-Schema-Implementierung |
| AST-basierte JSDoc-Prüfung | Kein Beweis semantischer Richtigkeit und keine vollständige automatische Reviewabnahme |
| Optionaler QMD-Fallback | Benötigt Installation, gültige Konfiguration und Modelle |
| Konkrete Electron-Vorlage | Kein frei konfigurierbarer Generator für beliebige Profile oder Frameworks |
| Inventar und Signaturprüfung | Keine authentifizierte menschliche Identität allein durch lokale Dateien |
| Diagnose vorhandener Nachweise | Keine Wiederholung historischer Runtime-Tests durch `doctor` |

## Verbindliche Begriffe

M-01 beschreibt eine kanonische Markdown-Ressource mit Frontmatter. M-02 gliedert nach fachlicher Funktionseinheit und erschließt API-Details über JSDoc. M-03 begrenzt die typisierten Beziehungen. M-04 verlangt gemeinsame und typspezifische Pflichtabschnitte.

K-01 bis K-10 betreffen Navigation, risikobasierte Freigabe, isolierte Ausführung, kanonischen IPC-Kern, feste Technologieprofile, Lieferformen, Dokumentationsprüfungen, Governance-Migration, deterministische Koordination und visuelle Nachweise. Diese Dokumentation beschreibt die vorhandene Umsetzung; sie ersetzt keine Entscheidung und ändert keine Governance.

Die Skalen sind unabhängig: F1/F2/F3 beschreiben Freigabestufen, P1/P2/P3 Ausführungsberechtigungen, D1/D2/D3 Dokumentationsprüfstufen und V1/V2/V3 visuelle Nachweisgrade. Codex darf `approved` nicht setzen. Öffentliche IPC-Schnittstellen und ungeprüfte Profile bleiben ohne passenden Originalkompatibilitätsnachweis gesperrt. Vorhandene Nachweise gelten für den konkret gebundenen Stand und übertragen sich nicht automatisch auf neue Anwendungen.
