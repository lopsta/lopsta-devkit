---
{
  "id": "DOC-TASKS-001",
  "type": "document",
  "title": "Vertrag der Aufgabenübersicht",
  "summary": "Beschreibt Eingaben, Zählregeln und Grenzen des Aufgabenbeispiels.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "tasks.contract"
  ],
  "technologies": [
    "javascript"
  ],
  "relationships": []
}
---

# Vertrag der Aufgabenübersicht

## Zweck und Geltungsbereich

Dieses Dokument beschreibt ausschließlich das kleine Aufgabenbeispiel. Es dient als Einstieg zum Lesen, Suchen und Prüfen aller vier Wiki-Typen.

## Verwendung und Implementierung

Beginne mit dem [generierten Index](../INDEX.md). Folge danach [Code](../code/code-tasks-001.md), [Aktion](../actions/act-tasks-001.md) und [Konzeptbild](../visual/vis-tasks-001.md). Direktzugriff: `node scripts/devkit.mjs wiki get --id DOC-TASKS-001 --section substance` aus dem Projektordner.

## Voraussetzungen und Einschränkungen

Dieses Beispiel ist ein lokaler Kandidat. Es enthält keine produktive Freigabe, keine Electron-Anbindung. QMD ist lokal installiert; Vektor- und Hybridtests benötigen noch die vollständigen Modelle.

## Referenzen und Nachweise

Zusammenhängende Belege: [Beispieldaten](../../examples/tasks.json), [Modultests](../../tests/tasks.test.mjs) und [Prüfprotokoll](../../evidence/checks.json). Das Protokoll entsteht durch `npm run check`; maschinelle Prüfung ersetzt kein unabhängiges Inhaltsreview.

## Inhalt und Begründung

Eine Aufgabe besitzt einen nichtleeren Text `title` und einen booleschen Wert `done`. Die Übersicht zählt alle Einträge, die erledigten und die offenen. Eine leere Liste ergibt jeweils null. Ungültige Einträge werden zurückgewiesen statt stillschweigend ignoriert. Mehrere gleich benannte Aufgaben werden einzeln gezählt. Es gibt keine Speicherung, Benutzerkonten oder Prioritäten. Die Implementierung bleibt unabhängig von einer späteren UI.
