---
{
  "id": "DOC-ELECTRON-START-001",
  "type": "document",
  "title": "Electron-App: Arbeitsweg und Freigabepunkte",
  "summary": "Schrittweiser Kandidatenplan vom lokalen Werkzeugstand zur geprüften Electron-Vorlage.",
  "version": "0.1.0",
  "schemaVersion": "0.2.0",
  "status": "candidate",
  "capabilities": [
    "electron.bootstrap",
    "electron.qualification"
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
    },
    {
      "type": "relatedTo",
      "target": "DOC-KANTOOR-IPC-001"
    }
  ]
}
---

# Electron-App: Arbeitsweg und Freigabepunkte

## Zweck und Geltungsbereich

Arbeitsweg zur ersten qualifizierten Electron-Vorlage. Dieser Kandidat beschreibt Arbeitspakete und offene Freigaben; er erteilt keine Freigabe und ändert K-01 bis K-10 oder M-01 bis M-04 nicht.

## Verwendung und Implementierung

Bekannte ID: `node bin/devkit.mjs wiki get --id DOC-ELECTRON-START-001`. Zunächst die Referenzbestandsaufnahme und IPC-Dokumentation lesen. Kandidatenentwicklung, technische Verifikation und Veröffentlichung sind getrennte Vorgänge. Der Nutzer hat die schrittweise Umsetzung und die ausschließlich lesende Verwendung von Kantoor beauftragt.

## Voraussetzungen und Einschränkungen

`D:/engineering/2026/11__November/lopsta-kantoor` ist ausschließlich lesbar. Dort keine Installation, Tests, Builds, Formatierung oder Anwendung starten. Der aktuelle Projektordner ist der Schreibworkspace. Der Referenzsnapshot ist unvollständig und nicht installierbar. Forge/Redux bleiben der dokumentierte Zielstack; Kantoor verwendet electron-builder und React-Kontext. Eine abweichende verbindliche Stackentscheidung ist gesondert festzuhalten. Die acht zurückgestellten Befunde bleiben offen.

## Referenzen und Nachweise

[Architektur](../../docs/references/architecture-v0.14.md), [MVP](../../docs/references/mvp01-spec-v0.4.md), [Referenz](doc-kantoor-reference-001.md), [IPC](doc-kantoor-ipc-001.md), [Arbeitsprotokoll](../../docs/ELECTRON-PROGRESS.md). Die lokale CLI nutzt unveränderte, hashgebundene Prüfmodule; ihr Diagnosebericht ist keine Freigabe.

## Inhalt und Begründung

| Schritt | Liefergegenstand | Abnahmegrenze |
|---|---|---|
| 1 Werkzeugbasis | Lokaler CLI-Einstieg, unveränderte Prüfmodule, Syntaxprüfung, README, CLI-Regressionstests | Wiki/Dokumentation/Indizes ausführbar; Doctor darf echte Sperren melden |
| 2 Referenzaufnahme | Kantoor-Quellsnapshot, Hashes, Stackabgleich und IPC-Einstiegspunkte | Quellen nachvollziehbar; historische Prüfberichte ausdrücklich nicht neu bestätigt |
| 3 Qualifizierung | Isolierte Forge-/Redux-Vorlage mit konkreten Versionen, eigenem Lockfile und originalem IPC-Paket | npm ci, Fensterstart, IPC-Rundlauf, Negativtests, Paketierung und Start des Pakets |
| 4 Freigabeverfahren | Reviewpaket, benannter menschlicher Entscheider, vertrauenswürdiger Nachweis und geschützter Publish-Pfad | Verbraucher prüfen Version/Hash und Entscheidung; veränderte Bytes werden abgewiesen |
| 5 Wiederverwendung | Vollständiger Generatorpfad, verständliche Fehlerauflösung, konkrete App-Spezifikation/UI/Aufgaben | Frische Instanz baut und startet reproduzierbar |

Die Qualifizierung muss Kandidaten ausführen können, bevor ihre Wiederverwendung freigegeben ist (K-05 Regel 5). Das ist ein gesonderter begrenzter Entwicklungsauftrag, keine Umgehung des approved-Gates des produktiven Generators.

Für jede Freigabe sind Gegenstand/Version/Hash, Prüfbelege, unabhängiger Reviewer, Entscheider und Geltungsbereich zu erfassen. Der Agent bereitet dieses Paket vor; er setzt weder approved noch simuliert er menschliche Signaturen. Implementierungsauftrag und Ausführungsberechtigungen sind nicht mit einer Veröffentlichung gleichzusetzen.

Schritt 4 ist mit einem [konkreten Reviewpaket](../../qualification/release/README.md) vorbereitet. Das Manifest bindet 42 Dateien einschließlich Profil, Quellstand, Lockfile, Build-/Laufzeitprotokollen, getrenntem Review und App-ZIP. Der isolierte Prüfer vergleicht die Dateien mit einem separat aufbewahrten Manifest-Hash. `INTEGRITY_VERIFIED` belegt ausschließlich Byteintegrität; Identität, Zuständigkeit und normative Entscheidung bleiben extern nachzuweisen. Menschliche Instanz und geschützter Publisher sind noch nicht eingerichtet. Die bestehende Governance bleibt unverändert.

Die Nutzerfreigabe zum vorgelegten Reviewpaket wurde inzwischen erteilt und getrennt dokumentiert. [Entscheidung und Diagnose](../../docs/ELECTRON-RELEASE-DECISION.md) beschreiben den aktuellen Stand. Der lokale Doctor prüft die Integrität der 42 gebundenen Dateien und erkennt vorhandene IPC-/Laufzeitnachweise an; die Chatentscheidung erscheint als RECORDED. Das historische Manifest bleibt unverändert. Eine technische Veröffentlichung ist damit noch nicht erfolgt.

Der [isolierte Publisher-/Consumer-Kandidat](../../qualification/publication/README.md) implementiert inzwischen signaturgebundene Veröffentlichung in ein neues Verzeichnis und die Prüfung vor dem Verbrauch. Tests verwenden ausschließlich temporäre Testsignierer, auch für die echte 42-Dateien-Kopie. Das ist keine produktive Veröffentlichung oder Änderung der aktiven Governance.

Ein [Generator-Kandidat](../../qualification/generator/README.md) prüft nun den Veröffentlichungsbeleg und exportiert die exakt qualifizierte Vorlage in ein eigenständiges Projekt. Paket-/Lockfile-Namen werden angepasst; App-Code und ursprüngliches IPC-Paket bleiben erhalten. Das Entwicklungsbeispiel nutzt ausschließlich einen fiktiven Testsignierer, keinen produktiven Vertrauensanker.

Das erzeugte Projekt wurde am 2. Dezember 2026 aus seinem Lockfile installiert, paketiert und in echten Electron-Läufen geprüft. Auch Entwicklungsstart und Windows-x64-ZIP sind belegt. Die [Nachweismatrix](../../evidence/electron-step5.json) enthält die tatsächlichen Befehlsprotokolle und den Bezug zum unabhängigen Review. Die schreibfreie Generatorvorschau liefert dieselben Ausgabe-Hashes wie die anschließende Erzeugung.

Aktueller Nutzungsweg auf ausdrücklichen Nutzerwunsch: [lokale Entwicklung](../../docs/LOCAL-DEVELOPMENT.md). `project create --development` erzeugt ein Projekt direkt aus dem geprüften Inventar, ohne Schlüssel oder Signaturen. `doctor development` diagnostiziert die lokalen Voraussetzungen. Die allgemeine produktive Diagnose bleibt separat.

Zurückgestellt: Publisher und Generator an extern authentifizierte Instanz und geschützte Policy/Speicher anbinden. Git-/Worktree-Basis und geschützter Freigabebetrieb bleiben offen. Die erteilte Nutzerentscheidung wird nicht erneut angefordert.
