---
{
  "id": "DOC-KANTOOR-REFERENCE-001",
  "type": "document",
  "title": "Kantoor als lesende Electron-Referenz",
  "summary": "Quellgebundene Bestandsaufnahme von Stack, Build und Nachweisgrenzen.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "electron.reference",
    "electron.build"
  ],
  "technologies": [
    "electron",
    "javascript",
    "nodejs"
  ],
  "relationships": []
}
---

# Kantoor als lesende Electron-Referenz

## Zweck und Geltungsbereich

Lesende Bestandsaufnahme des vom Nutzer bestimmten November-Projekts Kantoor. Sie beschreibt beobachtete Quellen und ihre Eignung als Referenz, keine pauschale Übernahme oder Freigabe des Produkts.

## Verwendung und Implementierung

Die ausgewählten Quelldateien sind unter `references/kantoor/` als Herkunftssnapshot abgelegt. SHA-256 und Quellpfad stehen in [provenance.json](../../references/kantoor/provenance.json). Für die Referenzprüfung ausschließlich diesen Snapshot lesen. Die eigentliche Implementierung bleibt im Referenzprojekt kanonisch.

## Voraussetzungen und Einschränkungen

Das Referenzprojekt wird niemals beschrieben oder dort ausgeführt. Der Snapshot enthält nur ausgewählte Dateien und ein IPC-Archiv, keine vollständige App. Das Kantoor-Lockfile ist kein Lockfile für die spätere Forge-Vorlage. Lokale Workspace-Pakete werden nicht durch fehlende Versionswerte im Inventar als nicht vorhanden gewertet. Keine Übernahme fremder Produktnamen, Benutzerpfade oder Fachfunktionen in ein generisches Template.

## Referenzen und Nachweise

[Paketmanifest](../../references/kantoor/package.json), [Lockfile](../../references/kantoor/package-lock.json), [Build](../../references/kantoor/scripts/build.js), [Main](../../references/kantoor/src/main/desktop.js), [Zustand](../../references/kantoor/docs/state.md), [historischer Prüfnachweis](../../references/kantoor/docs/PRUEFNACHWEIS.md). Der Prüfnachweis nennt historische technische Erfolge und offene UI-/Cosmos-Abnahmen. Hier wurde kein Kantoor-Test wiederholt.

## Inhalt und Begründung

| Bestandteil | Im Manifest und Lockfile beobachtet | Verwendung |
|---|---|---|
| Electron | 44.3.0 | Ausgangspunkt für Laufzeitqualifizierung |
| React / React DOM | 19.3.0 | Renderer-Referenz |
| MUI | 9.4.0 | UI-Technologie, keine abgeschlossene visuelle Abnahme |
| Vite / React-Plugin | 8.2.2 / 6.1.1 | Renderer-Build |
| electron-builder | 26.15.3 | Kantoor-Paketierung; keine Forge-Referenz |
| esbuild | 0.28.2 | Gebündelter CJS-Preload |
| React Router DOM | 7.18.3 | Routing-Referenz; Exportpfade im Zielstack prüfen |
| @lopsta/electron-ipc | 0.1.0, lokales tgz | Originalpaket und Integration |
| Forge / Redux Toolkit | Nicht im Paketmanifest | Gesonderte Auswahl und Kompatibilitätstests erforderlich |

Main erzeugt ein BrowserWindow mit sandbox, contextIsolation und deaktivierter nodeIntegration. Das eigene kantoor-Protokoll lädt den gebauten Renderer; der Preload wird aus src/preload.cjs nach dist/preload.cjs gebündelt. Der App-Zustand liegt teilweise im Host und wird im Renderer über React-Kontext geteilt; ein Redux-Store existiert laut docs/state.md nicht.

Diese Versionen sind Bestandsdaten, keine Empfehlung für ungeprüfte Installation. Der Zielprofilkandidat bleibt bis zu einer vollständigen Qualifizierung ohne Freigabe. Die Bestandsaufnahme rechtfertigt keine stille Migration vom verbindlichen Zielstack auf electron-builder.
