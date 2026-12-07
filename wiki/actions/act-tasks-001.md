---
{
  "id": "ACT-TASKS-001",
  "type": "action",
  "title": "Beispielbericht ausgeben",
  "summary": "Liest die mitgelieferten Aufgaben und schreibt deren Zähler auf die Konsole.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "tasks.report"
  ],
  "technologies": [
    "nodejs"
  ],
  "relationships": [
    {
      "type": "dependsOn",
      "target": "CODE-TASKS-001"
    },
    {
      "type": "implements",
      "target": "DOC-TASKS-001"
    }
  ],
  "permissions": "P1",
  "artifact": {
    "kind": "script",
    "path": "scripts/report.mjs"
  }
}
---

# Beispielbericht ausgeben

## Zweck und Geltungsbereich

Diese Aktion demonstriert eine lokale, lesende Ausführung auf festgelegten Beispieldaten.

## Verwendung und Implementierung

Führe im Projektordner `npm run demo` oder `node scripts/report.mjs` aus. Der Aufruf führt keine Befehle aus Wiki-Inhalten aus; das Skript ist im Projekt fest hinterlegt.

## Voraussetzungen und Einschränkungen

Dieses Beispiel ist ein lokaler Kandidat. Es enthält keine produktive Freigabe, keine Electron-Anbindung. QMD ist lokal installiert; Vektor- und Hybridtests benötigen noch die vollständigen Modelle.

## Referenzen und Nachweise

Zusammenhängende Belege: [Beispieldaten](../../examples/tasks.json), [Modultests](../../tests/tasks.test.mjs) und [Prüfprotokoll](../../evidence/checks.json). Das Protokoll entsteht durch `npm run check`; maschinelle Prüfung ersetzt kein unabhängiges Inhaltsreview.

## Aufruf und Parameter

Das Skript akzeptiert keine fachlichen Parameter. Es liest immer [examples/tasks.json](../../examples/tasks.json), relativ zur Skriptdatei und unabhängig vom aktuellen Arbeitsverzeichnis.

## Ausgaben und Fehler

Für die mitgelieferten drei Aufgaben erscheint `{ "total": 3, "open": 2, "done": 1 }` als JSON. Lesefehler, ungültiges JSON oder Aufgabenfehler führen zu einer Fehlermeldung auf stderr und Exitcode 1.

## Berechtigungen und Seiteneffekte

Nur Lesen der Beispieldatei und Ausgabe auf stdout/stderr; keine Netzverbindung, keine Dateiänderung. P1 beschreibt den Kandidaten und ersetzt keine Ausführungsberechtigung des aufrufenden Systems.

## Wiederholbarkeit und Dry-Run

Bei unveränderten Beispieldaten ist die Ausgabe identisch. Ein zusätzlicher Dry-run ist nicht nötig, weil die Aktion nicht schreibt. Der Check führt den Bericht tatsächlich aus und prüft die erwarteten Zähler.
