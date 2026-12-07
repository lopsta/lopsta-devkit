# Prüfnachweis

## Kalenderformulare am 04.11.2026

Der Electron-Bedientest hat im neu gepackten Windows-Programm eine Testakte angelegt und alle vier Kalenderbereiche über das Dashboard bedient. Die Frist wurde ohne Endzeit gespeichert und zur Kontrolle von Datum und Ablaufuhrzeit erneut geöffnet. Bei Gerichtstermin, mehrtägigem Termin und Wiedervorlage hat der Test zusätzlich die tatsächlich gespeicherten Zeitangaben in den Akten-Dateien geprüft. Der Ablauf einschließlich anschließender Timesheet-Erfassung und PDF-Ausgabe lief ohne Rendererfehler durch.

Build, Lint und alle 61 Paket- und Integrationstests bestanden. Dieser Nachweis betrifft die Kalenderkorrektur. Die vollständige visuelle Abnahme aller Ansichten bleibt offen.

## Historischer Stand vor dem UI-Umbau am 02.11.2026

## Gesamturteil

**Auftrag nicht vollständig erfüllt. UI-Abnahme nicht bestanden.** Die technische Ausführbarkeit der neuen Anwendung ersetzt nicht die geforderte Erhaltung der Kantoor-Oberfläche. Siehe [UI-Abweichungen](UI-ABWEICHUNGEN.md).

## Abgeschlossener technischer Stand

| Prüfung                                     | Ergebnis        | Aussagegrenze                                                                               |
| ------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------- |
| Automatisierte Paket- und Integrationstests | 56 bestanden    | Prüfen die implementierten Verträge, keine vollständige fachliche oder visuelle Gleichheit  |
| Lint, Format und Build                      | Bestanden       | Technische Quellcode- und Buildprüfung                                                      |
| Electron-Laufzeittest                       | Bestanden       | Isolierter Test mit Benutzer-/Aktenkontext, Zeiteintrag und PDF-Erzeugung                   |
| Windows-Paketierung `make:win`              | Abgeschlossen   | Installer, entpackte Anwendung und SBOM erzeugt; keine manuelle Installation nachgewiesen   |
| Starttest der gepackten Anwendung           | Bestanden       | Akte angelegt, Timesheet gespeichert, PDF geprüft; keine Rendererfehler im geprüften Ablauf |
| Formatprüfung nach Pakettest                | Bestanden       | Letzter technischer Prüfschritt vor UI-Audit                                                |
| UI-Abgleich mit ursprünglichem Quellcode    | Nicht bestanden | Dashboard, Navigation, Auswahl und Fachansichten wesentlich abweichend                      |

Artefakte: `release/lopsta-kantoor-0.0.1-x64.exe`, `release/win-unpacked/lopsta-kantoor.exe`, `release/sbom.cdx.json`, `artifacts/packaged-timesheet.png`, `artifacts/test-timesheet.pdf`. Diese Artefakte dokumentieren einen Zwischenstand; sie sind kein Nachweis der Auftragserfüllung.

## Cosmos und offene Prüfungen

Die gespeicherten Cosmos-Berichte melden insgesamt **FAIL**. Quick enthält zwei fehlgeschlagene Aufrufe für Format/Lint, Full drei für Test/Build/Security (`spawnSync npm.cmd EINVAL` im Runner). Die entsprechenden direkten Prüfungen wurden separat ausgeführt; dadurch wird der Cosmos-Gesamtstatus nicht nachträglich zu PASS. Full enthält außerdem Warnungen und nicht geprüfte Regeln. Die Einzelbefunde stehen in `artifacts/cosmos-quick.json` und `artifacts/cosmos-full.json`.

Nicht abgeschlossen: vollständige Cosmos-Abnahme einschließlich Release-Prüfung, visueller Referenzvergleich aller Ansichten, vollständige Bedienabnahme, manuelle Installer-Prüfung, realer Drucker, Microsoft-Word-Prüfung und isolierte Verbrauchertests der neu erzeugten Paket-Tarballs. Die neue UI muss zuerst anhand der dokumentierten Abweichungen korrigiert werden.
