---
{
  "id": "DOC-ELECTRON-QUALIFICATION-001",
  "type": "document",
  "title": "Isolierte Electron-Qualifizierung",
  "summary": "Forge-Redux-Kandidat mit originalem IPC, eigenem Lockfile und getrennten Laufzeitnachweisen.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "electron.qualification",
    "electron.runtime"
  ],
  "technologies": [
    "electron",
    "javascript",
    "react",
    "redux",
    "mui"
  ],
  "relationships": [
    {
      "type": "relatedTo",
      "target": "DOC-ELECTRON-START-001"
    },
    {
      "type": "relatedTo",
      "target": "DOC-KANTOOR-IPC-001"
    }
  ]
}
---

# Isolierte Electron-Qualifizierung

## Zweck und Geltungsbereich

Diese Ressource beschreibt den isolierten technischen Kandidaten unter qualification/electron. Er verbindet Forge/Vite, React/Redux/MUI und das originale IPC-Paket aus Kantoor. Die Qualifizierung ist keine Veröffentlichung oder F3-Freigabe.

## Verwendung und Implementierung

Die [Anleitung](../../qualification/electron/README.md) beschreibt Installation, Node-Tests, Paketierung und Laufzeitprüfung. Im Qualifizierungsverzeichnis erzeugt `node scripts/check-stage.mjs <stage>` tatsächliche Befehlsprotokolle; zulässige Stufen sind install, unit, package, make, built, packaged, development, source und binary. `npm start` ist der separate Entwicklungsmodus.

## Voraussetzungen und Einschränkungen

Kantoor wird ausschließlich gelesen und dort niemals ausgeführt oder verändert. Die Quellen verwenden ES Modules in JavaScript; Main und Preload werden als CJS gebündelt. Der Kandidat verlangt Node >=22.13.0. Das ZIP ist kein Installer. Signierung, produktive Sandbox-/Governance-Abnahme und die acht zurückgestellten Befunde sind nicht Gegenstand dieses Nachweises. Vorhandene Doctor- und approved-Gates bleiben unverändert.

## Referenzen und Nachweise

[Paketmanifest](../../qualification/electron/package.json), [Lockfile](../../qualification/electron/package-lock.json), [IPC-Tests](../../qualification/electron/tests/ipc.test.mjs), [Laufzeittest](../../qualification/electron/scripts/runtime-test.mjs), [Quellinventar](../../references/kantoor/provenance.json). Ausgeführte Stufen stehen unter qualification/electron/artifacts/commands; Laufzeitberichte und Screenshots unter artifacts/built bzw. artifacts/packaged. Fehlende oder fehlgeschlagene Berichte gelten nicht als bestanden.

## Inhalt und Begründung

Die Paketliste bindet die beobachteten Kantoor-Versionen und zusätzlich Forge 8.0.1, Redux Toolkit 2.15.0, React Redux 9.3.1 und Playwright 1.65.1. Die offiziellen [Forge-Vite-Unterlagen](https://www.electronforge.io/config/plugins/vite) und der [Redux-Einstieg](https://redux.js.org/tutorials/quick-start) ergänzen die Referenz.

Der Quellcode importiert die öffentlichen Original-IPC-APIs; Main und Preload bündeln dieses Paket ohne Änderung seines Vertrags. Die Beispielrouten probe.echo/probe.fail und das Event probe.changed liegen außerhalb des Paketkerns. Die Renderer-Vertrauensprüfung hält Dokumentadresse, webContents und Main-Frame fest und erlaubt ausschließlich Änderungen des Hash-Routenfragments. Die Node-Tests charakterisieren Fehlerfälle und Aufräumen. Der Laufzeittest prüft die tatsächliche UI-IPC-Redux-Kette, Fehlerantworten, Events und die Ablehnung eines zweiten unregistrierten Renderers.

Am 1. Dezember 2026 bestanden Lockfile-Installation, die zwei Node-Tests, Quellprüfung, Forge-Paketierung/ZIP sowie lokale, gepackte und Entwicklungs-Laufzeitprüfungen. Der [zusammengeführte Nachweis](../../evidence/electron-step3.json) bindet die Quellhashes und tatsächlichen Protokolle; das [Profil](../../profiles/electron-react/profile.qualification.candidate.json) bleibt candidate. Eine spätere normative Freigabe muss die genaue Profilversion, Quell- und Lockfile-Hashes sowie die getrennten Prüf- und Reviewbelege binden.
