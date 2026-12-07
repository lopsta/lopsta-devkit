---
{
  "id": "DOC-KANTOOR-IPC-001",
  "type": "document",
  "title": "Kantoor IPC-Integration",
  "summary": "Belegte Paket-Einstiegspunkte für Main, Preload und Renderer.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "electron.ipc",
    "electron.security"
  ],
  "technologies": [
    "electron",
    "javascript",
    "nodejs"
  ],
  "relationships": [
    {
      "type": "relatedTo",
      "target": "DOC-KANTOOR-REFERENCE-001"
    }
  ]
}
---

# Kantoor IPC-Integration

## Zweck und Geltungsbereich

Quellgebundene Beschreibung der IPC-Integration von Kantoor. Sie erschließt die vorhandenen öffentlichen Paket-Einstiegspunkte für die spätere Charakterisierung und Electron-Integration.

## Verwendung und Implementierung

Main importiert EndpointRegistry, TrustedRendererRegistry, LopstaIpcMainRuntime, IPC_TYPES, EventRegistry, EventPublisher und IpcPublicError aus `@lopsta/electron-ipc`. Der Preload verwendet `createLopstaPreloadBridge` aus `@lopsta/electron-ipc/preload`. Der Renderer erzeugt Requests mit `createRendererRequest` und IPC_TYPES aus dem Hauptexport. Keine lokale Rekonstruktion des Nachrichtenmodells.

## Voraussetzungen und Einschränkungen

Dies ist statische Quellprüfung, kein neuer IPC-Vertrag und kein Laufzeitnachweis. Exporte und Fehlerverhalten müssen zusätzlich gegen das gehashte Paket charakterisiert werden. Produktbezogene Routen und Berechtigungen sind nicht automatisch generische Template-Vorgaben. Die gesamte ipcRenderer-Oberfläche darf nicht exponiert werden. Neue oder geänderte privilegierte Funktionen bleiben freigabepflichtig.

## Referenzen und Nachweise

[Main](../../references/kantoor/src/main/desktop.js), [Preload](../../references/kantoor/src/preload.cjs), [Renderer](../../references/kantoor/src/renderer/ipc/client.js), [IPC-Beschreibung](../../references/kantoor/docs/ipc.md), [Paketarchiv](../../references/kantoor/vendor/lopsta-electron-ipc-0.1.0.tgz), [Hashes](../../references/kantoor/provenance.json). Das Archiv wird in diesem Schritt nur kopiert und gehasht, nicht installiert oder ausgeführt.

## Inhalt und Begründung

Main registriert das konkrete webContents als vertrauenswürdigen Renderer. Die URL-Prüfung verlangt das eigene kantoor-Protokoll und den Host app; bei vorhandenem Event wird zusätzlich der Main-Frame geprüft. EventRegistry und EventPublisher liefern die App-Ereignisse.

Der Preload reicht contextBridge und ipcRenderer an die öffentliche Bridge-Funktion; zugelassene Ereignisrouten sind app.navigation und app.changed. Der Renderer ruft window.lopsta.ipc.invoke auf, prüft response.META.STATUS auf SUCCESS und liest andernfalls PAYLOAD.ERROR mit CODE, MESSAGE und DETAILS. Die Kanalangabe lopsta:ipc stammt aus der referenzierten IPC-Dokumentation und ist bei der Paketcharakterisierung zu bestätigen.

Die Qualifizierung muss mindestens nachweisen: gültiger Request/Response-Rundlauf, nicht registrierte Route, ungültige Payload, unzulässiger Sender/Frame, strukturierter Fehler, Event-Abonnement und Aufräumen sowie Funktion im gepackten Electron. Tests gehören in den beschreibbaren Qualifizierungsworkspace; vorhandene historische Berichte ersetzen sie nicht.
