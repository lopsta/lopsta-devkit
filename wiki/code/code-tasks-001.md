---
{
  "id": "CODE-TASKS-001",
  "type": "code",
  "title": "Aufgabenstatistik",
  "summary": "Zählt offene und erledigte Aufgaben ohne Seiteneffekte.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "tasks.summarize"
  ],
  "technologies": [
    "javascript",
    "nodejs"
  ],
  "relationships": [
    {
      "type": "implements",
      "target": "DOC-TASKS-001"
    }
  ],
  "delivery": "module",
  "artifact": {
    "kind": "module",
    "path": "src/tasks.mjs"
  }
}
---

# Aufgabenstatistik

## Zweck und Geltungsbereich

Die Funktionseinheit berechnet ausschließlich Zähler aus einer Aufgabenliste und verändert weder Dateien noch die Eingabe.

## Verwendung und Implementierung

Importiere `summarizeTasks` aus `src/tasks.mjs` und übergib eine Liste entsprechend DOC-TASKS-001. Suche gezielt nach der Funktion: `node scripts/devkit.mjs wiki search --query summarizeTasks`.

## Voraussetzungen und Einschränkungen

Dieses Beispiel ist ein lokaler Kandidat. Es enthält keine produktive Freigabe, keine Electron-Anbindung. QMD ist lokal installiert; Vektor- und Hybridtests benötigen noch die vollständigen Modelle.

## Referenzen und Nachweise

Zusammenhängende Belege: [Beispieldaten](../../examples/tasks.json), [Modultests](../../tests/tasks.test.mjs) und [Prüfprotokoll](../../evidence/checks.json). Das Protokoll entsteht durch `npm run check`; maschinelle Prüfung ersetzt kein unabhängiges Inhaltsreview.

## Kanonische Implementierung

Einzige kanonische Implementierung: [src/tasks.mjs](../../src/tasks.mjs). Das Wiki enthält keine zweite Quellkopie.

## Öffentliche API und JSDoc

Parameter, Rückgabe und Fehler stehen als JSDoc direkt an der Funktion. Der [generierte API-Index](../../generated/api/api.md) wird mit `npm run docs:validate` abgeleitet.

## Beispiele und Fehlerverhalten

`summarizeTasks([{title:"Lesen",done:true}])` liefert `{total:1,open:0,done:1}`. Eine fehlende Liste erzeugt `TASK_LIST_REQUIRED`; ein leeres Titelwort oder ein nichtboolesches `done` erzeugt `TASK_INVALID`.

## Tests und Qualitätsnachweise

[tests/tasks.test.mjs](../../tests/tasks.test.mjs) prüft Zähler, unveränderliche Eingaben, leere Listen und ungültige Werte. Ausführung: `npm test`. Das aktuelle Ergebnis wird durch `npm run check` protokolliert.
