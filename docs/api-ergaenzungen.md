# API-Verwendung und Integrationsgrenzen

Die [generierte API-Referenz](api-referenz.md) hält Signaturen und vorhandene JSDoc-Verträge am Quellcode. Dieses Kapitel ergänzt Anwendung und Verhalten an den Integrationsgrenzen sowie Erläuterungen zu Exporten, denen im unveränderten Quellbestand ausführliches JSDoc fehlt.

## Registry als Bibliothek verwenden

Aus der Projektwurzel in einem ES-Modul:

```javascript
import path from 'node:path';
import {loadWiki, getResource} from './vendor/devkit-0.2.0/src/wiki/store.mjs';
import {searchWiki} from './vendor/devkit-0.2.0/src/wiki/search.mjs';

const registry = loadWiki(path.resolve('wiki'), 'complete');
if (registry.errors.length) throw new Error(JSON.stringify(registry.errors));
console.log(getResource(registry.byId, 'CODE-TASKS-001', 'api'));
console.log(searchWiki(registry.byId, 'summarizeTasks'));
```

Bibliotheksaufrufer müssen Fehler auswerten. Anders als der CLI-Dispatch verhindern nicht alle Einzelfunktionen automatisch die Weiterverwendung einer ungültigen Registry. Ein zurückgegebenes Objekt ist keine Freigabe zur Ausführung referenzierter Aktionen.

## Originale IPC-Integration

Das Archiv `qualification/electron/vendor/lopsta-electron-ipc-0.1.0.tgz` wird als lokale Paketabhängigkeit installiert. Die Vorlage importiert den Haupteinstieg und den Unterpfad `@lopsta/electron-ipc/preload`. Der aktuelle Integrationsumfang:

| Element | Verwendung in der Vorlage |
|---|---|
| `createRendererRequest` | Erstellt eine Anfrage aus Route, Typ und Payload |
| `IPC_TYPES.QUERY` | Markiert die Beispielabfragen |
| `EndpointRegistry` | Registriert Route, Typen, Request-/Response-Validator und Handler |
| `IpcPublicError` | Definiert den beabsichtigten öffentlichen Fehler `PROBE_EXPECTED` |
| `TrustedRendererRegistry` | Bindet WebContents und zulässiges Dokument/Main-Frame |
| `LopstaIpcMainRuntime` | Verbindet `ipcMain`, Sendervertrauen und Endpunkte; `register`/`dispose` |
| `EventRegistry`, `EventPublisher` | Deklarieren und senden `probe.changed` an einen vertrauten Renderer |
| `createLopstaPreloadBridge` | Veröffentlicht die erlaubte Bridge und Ereignis-Allowlist |

Renderer-Beispiel innerhalb der erzeugten App:

```javascript
import {createRendererRequest, IPC_TYPES} from '@lopsta/electron-ipc';

const response = await window.lopsta.ipc.invoke(createRendererRequest({
  route: 'probe.echo',
  type: IPC_TYPES.QUERY,
  payload: {text: 'Hallo'}
}));
if (response.META.STATUS !== 'SUCCESS') {
  throw new Error(response.PAYLOAD.ERROR.CODE);
}
console.log(response.PAYLOAD.text);

const stop = window.lopsta.ipc.subscribe('probe.changed', message => {
  console.log(message.PAYLOAD.text);
});
// Beim Aufräumen der Komponente:
stop();
```

`probe.echo` akzeptiert ein Objekt mit String `text` bis 100 Zeichen. `probe.fail` erwartet `null` und erzeugt absichtlich einen öffentlichen Fehler. Die Runtime-Tests prüfen außerdem `IPC_REQUEST_CONTRACT_INVALID`, `IPC_ROUTE_NOT_FOUND` und `IPC_SENDER_NOT_TRUSTED`. Diese Beschreibung ist der im Projekt verwendete Integrationsumfang, keine eigenständige Neudefinition des externen Paketvertrags.

## Modell-Download-Helfer

Die Signaturen werden in der generierten Referenz aus `scripts/model-download.mjs` abgeleitet. Der Quellbestand enthält für diese Exporte keine vollständigen JSDoc-Blöcke; die dort sichtbaren Diagnosen werden nicht als bestandene Dokumentationsprüfung ausgegeben.

`sha256` liest die übergebene Datei als Stream und liefert asynchron den kleingeschriebenen SHA-256-Hexdigest. Dateisystemfehler werden weitergereicht. Es wird keine Datei verändert.

`retry` ruft die asynchrone Operation wiederholt auf und liefert deren Ergebnis. Standard: acht Versuche, 1000 ms Ausgangswartezeit, Logging über `console.log`. Die Wartezeit verdoppelt sich nach Fehlern bis maximal 30 Sekunden. Nach dem letzten Versuch wird der letzte Fehler weitergeworfen. Seiteneffekte einer erneut ausgeführten Operation muss der Aufrufer berücksichtigen.

`downloadModel` benötigt URL, Zieldatei, positive sichere Ganzzahl als Größe und einen kleingeschriebenen SHA-256 mit 64 Hexzeichen. Standardwerte: ein MiB pro Bereich, vier Worker, 120000 ms Request-Timeout, acht Versuche, 1000 ms Wiederholungsbasis und Konsolenlogging. Der Ziel-Elternordner muss bereits existieren. Nicht alle optionalen Tuningwerte werden separat validiert; die vorgesehenen positiven Standardwerte verwenden.

Die Funktion liefert bei Erfolg keinen Nutzwert. Ein bereits korrektes Ziel wird belassen. Ein beschädigtes Ziel wird nach `.invalid-<Zeitstempel>` verschoben; der Download verwendet `.partial` und `.partial.json`. Bestätigte Bereiche werden nochmals gegen ihre gespeicherten Hashes geprüft. Erst der passende Gesamthash erlaubt die Umbenennung zum Ziel. Ein Gesamthashfehler entfernt den Checkpoint, damit ein erneuter Lauf die Bereiche neu bewertet. Fehlercodes und I/O-/Netzwerkfehler sind Teil des beobachtbaren Fehlerverhaltens.

## Referenz-Snapshot Kantoor

`references/kantoor` ist ein erfasster Anwendungsausschnitt mit Provenienz, keine vom DevKit-Generator erzeugte vollständige Fachanwendung. Fehlende Nachbarmodule dürfen nicht als vorhandene Funktionen des DevKit angenommen werden.

Der exportierte IPC-Client `invoke` klassifiziert die Route anhand einer festen Liste sowie `.read`-/`.search`-Suffixen als Query, sonst als Command. Er liefert asynchron die Response-Payload oder wirft einen Error mit zusätzlichen Feldern `code` und `details`. Er benötigt die originale Renderer-Bridge; ein Aufruf in reinem Node ist nicht vorgesehen.

`WorkspaceProvider` ist eine React-Komponente, die Children in einen Workspace-Kontext einbettet. Sie lädt `app.status`, reagiert auf `app.navigation` und `app.changed`, stellt Status, Versionszähler, `refresh` und `run` bereit und zeigt Fehler über MUI an. Beim Unmount meldet sie Ereignis-Abonnements ab. Sie benötigt React-Router, den originalen IPC-Vertrag und weitere Anwendungsmodule des Referenzkontexts.

## Publication-API

`publishSnapshot` und `verifyPublication` sind Bibliotheksbausteine, keine freigeschalteten Root-CLI-Kommandos. Die signierte Entscheidung wird gegen eine separat geschützte Policy und einen Ed25519-Schlüssel geprüft. Vor dem Aufruf müssen Identität, Schlüsselzuordnung und erforderliche Freigaben vom vertrauenswürdigen Host abgesichert sein. Ein lokaler Testschlüssel belegt nur das technische Verfahren.

Die genaue Optionsstruktur, Rückgaben und Fehlergrenzen sind aus dem Quell-JSDoc in der generierten Referenz nachzulesen. Ein Consumer muss die zurückgegebene explizite Dateiliste beachten und gleichzeitige Änderungen des Stores verhindern. Ein vorhandener `receipt.json`-Name allein genügt nicht: Signatur, Manifestdigest und alle inventarisierten Bytes werden geprüft.
