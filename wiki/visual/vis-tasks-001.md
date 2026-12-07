---
{
  "id": "VIS-TASKS-001",
  "type": "visual",
  "title": "Konzeptbild der Aufgabenübersicht",
  "summary": "Zeigt die drei Zähler als statische, nicht verbindliche V1-Skizze.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "tasks.overview"
  ],
  "technologies": [
    "svg"
  ],
  "relationships": [
    {
      "type": "illustrates",
      "target": "DOC-TASKS-001"
    },
    {
      "type": "illustrates",
      "target": "CODE-TASKS-001"
    }
  ],
  "visualLevel": "V1",
  "artifact": {
    "kind": "svg",
    "path": "assets/task-summary.svg"
  },
  "visual": {
    "asset": "assets/task-summary.svg",
    "provenance": "Im Testprojekt erstellte SVG-Konzeptskizze",
    "license": "Private Testreferenz; keine Veröffentlichungsfreigabe"
  }
}
---

# Konzeptbild der Aufgabenübersicht

## Zweck und Geltungsbereich

Die Skizze verdeutlicht, wie die drei berechneten Zähler sichtbar angeordnet werden könnten.

## Verwendung und Implementierung

Öffne das [SVG-Bild](../../assets/task-summary.svg) im Browser oder in der Markdown-Vorschau. Es zeigt den Zustand der mitgelieferten Beispieldaten.

## Voraussetzungen und Einschränkungen

Dieses Beispiel ist ein lokaler Kandidat. Es enthält keine produktive Freigabe, keine Electron-Anbindung. QMD ist lokal installiert; Vektor- und Hybridtests benötigen noch die vollständigen Modelle.

## Referenzen und Nachweise

Zusammenhängende Belege: [Beispieldaten](../../examples/tasks.json), [Modultests](../../tests/tasks.test.mjs) und [Prüfprotokoll](../../evidence/checks.json). Das Protokoll entsteht durch `npm run check`; maschinelle Prüfung ersetzt kein unabhängiges Inhaltsreview.

## Darstellung und Herkunft

![Aufgabenübersicht als V1-Konzept](../../assets/task-summary.svg)

Kanonisches Asset: `assets/task-summary.svg`, 800 × 420 Pixel. Die Skizze wurde für dieses Testwiki erstellt; es handelt sich nicht um einen Screenshot einer existierenden Anwendung.

## Aussagekraft und Grenzen

V1 bedeutet Konzept, nicht verbindliches Design und nicht ausführbare Komponente. Die Darstellung besitzt keine Buttons oder Interaktionen. Responsivität, Barrierefreiheit einer Anwendung, React/MUI-Kompatibilität und visuelle Regression sind nicht nachgewiesen.
