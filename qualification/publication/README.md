# Signierte Veröffentlichung und Verbraucherprüfung – Kandidat

Diese Etappe implementiert den zuvor fehlenden Kopier- und Prüfpfad. Die
Nutzerfreigaben im Chat liegen vor und müssen nicht wiederholt werden. Dieser
Kandidat ändert keine aktive Governance und setzt keine Ressource auf `approved`.
Die produktive Anbindung an einen extern geschützten Host bleibt separat.

## Vertrag und Ablauf

`publication.mjs` exportiert `publishSnapshot(options)` und
`verifyPublication(directory, policy)`. Der Vertrag einschließlich Parametern,
Fehlern und Nebenwirkungen steht im JSDoc. JavaScript ES Modules, keine neuen
Abhängigkeiten. `reference/trust.mjs` ist die byteidentische DevKit-Referenz für
`canonicalJson`; Herkunft und SHA-256 stehen in `reference/provenance.json`.

1. Der externe Host authentifiziert die entscheidende Person, prüft Zuständigkeit,
   Tests und unabhängige Reviews und bindet ihre bereits erteilte Entscheidung an
   den exakten Manifest-Hash. Die Bibliothek führt diesen Identitätsprozess nicht aus.
2. Der Host stellt eine geschützte Policy bereit: `actor`, `keyId`, `resourceId`,
   `version`, `manifestSha256`, `publicKeyPem`. Sie darf nicht aus dem zu prüfenden
   Paket übernommen werden. Der private Schlüssel verbleibt beim externen Signierer.
3. Der Signierer signiert die UTF-8-Bytes von `canonicalJson(decision)` mit Ed25519.
   Der Receipt enthält `decision` und `signature` (Base64). Das Decision-Objekt hat
   `format: "electron-release-decision-v1"`, `action: "release"`,
   `scope: "windows-x64-qualification"` und die fünf Policy-Felder ohne Public Key.
4. `publishSnapshot` prüft Signatur und Policybindung, das Manifest und alle Quellen,
   erstellt ein neues Ziel und kopiert nur die inventarisierten Dateien nach
   `payload/`. Danach prüft es die Kopien erneut, schreibt `manifest.json` und
   zuletzt `receipt.json` als Abschlussmarkierung. Vorhandene Ziele werden abgewiesen.
5. Ein Verbraucher ruft `verifyPublication` mit seiner unabhängig geschützten Policy
   auf. Nur ein vollständiger, passend signierter und unveränderter Bestand liefert
   `PUBLICATION_VERIFIED`. Der Verbraucher darf ausschließlich die zurückgegebenen
   Pfade aus `files` verwenden; weitere Dateien im Verzeichnis sind nicht autorisiert.

## Beispiel für die Einbindung in einen externen Host

```javascript
import {publishSnapshot, verifyPublication} from './publication.mjs';

// Alle Werte kommen aus dem bereits authentifizierten Hostprozess.
// protectedPolicy stammt NICHT aus receipt oder dem Kandidatenverzeichnis.
const published = publishSnapshot({
  sourceRoot, manifestBytes, receipt,
  policy: protectedPolicy,
  destination: newVersionDirectory,
});
const consumable = verifyPublication(newVersionDirectory, protectedPolicy);
// Erst danach darf ein Generator consumable.files aus consumable.payloadRoot lesen.
```

Die API erzeugt keine Signaturen, liest keine Chatdatei als Vertrauensanker und
erlaubt keine Freigabe über ein einfaches Boolean. Ressource, Version, Person,
Schlüsselkennung und Manifest-Hash müssen zur geschützten Policy passen. Ein
falscher Schlüssel, ein anderer Umfang, veränderte Dateien oder ein fehlender
Abschlussbeleg führen zu einem Fehler.

## Prüfungen und tatsächlicher Einsatzstand

```powershell
node --test qualification/publication/publication.test.mjs
npm test
```

Die Root-Suite bindet diese Tests ein. Die Tests erzeugen kurzlebige Ed25519-
Testschlüssel ausschließlich im Speicher und temporäre Veröffentlichungsverzeichnisse.
Sie prüfen auch das echte 42-Dateien-Reviewpaket einschließlich App-ZIP, jedoch mit
der ausdrücklich fiktiven Identität `fixture-human` und Ressource `fixture-resource`.
Diese Probe ist kein produktiver Freigabenachweis. Temporäre Ausgaben werden entfernt.
Der Junction-Test benötigt auf diesem System Ausführung außerhalb der Sandbox.

Noch nicht eingerichtet sind ein produktiver Signierer, die geschützte Policy und
ein gegen Agentenschreibzugriff geschützter Veröffentlichungsspeicher. Es wurden
keine produktiven Schlüssel erstellt und keine echte Veröffentlichung behauptet.
Doctor verwendet weiterhin die bisherige Diagnose; ein Generator ist noch nicht
implementiert. Die neue Consumer-Funktion ist der getestete Anknüpfungspunkt.

## Grenzen und Wiederanlauf

Die Signatur bestätigt den Schlüssel, nicht selbstständig eine menschliche Identität.
Tests/Reviews sind im signierten Inventar gebunden; ihre inhaltliche Bewertung ist
Aufgabe des externen Freigabehosts. Der Host muss die Policy unabhängig schützen
und darf nicht schlicht die Werte des Receipts als erwartete Werte übernehmen.
Das Protokoll ist ein Kandidat, kein bereits verbindlicher Governancevertrag.

Ein Schreibfehler kann ein unvollständiges neues Ziel hinterlassen. Ohne gültigen
Receipt akzeptiert der Consumer es nicht; ein erneuter Schreibversuch auf dasselbe
Ziel scheitert. Ein Operator muss einen neuen Zielpfad wählen oder den unvollständigen
Stand außerhalb dieses Werkzeugs behandeln. Die Bibliothek löscht nichts.

Lokale Link-/Pfadprüfungen verhindern bekannte Umleitungen, sind aber kein Schutz
gegen gleichzeitige Dateisystemmanipulation. Host und Speicher müssen während
Prüfung und Nutzung gegen fremde Schreibzugriffe geschützt sein. Es gibt keine
Zusicherung von Crash-Durabilität, OS-Isolation, Widerruf, Schlüsselrotation,
Installer-Signierung oder produktiver Sicherheitsabnahme. Die acht zurückgestellten
Befunde bleiben offen. Historische Kandidatendateien behalten ihren Status.
