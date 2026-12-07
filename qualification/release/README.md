# Electron: prüfbarer Freigabegegenstand (Kandidat)

Dieses isolierte Werkzeug bereitet Schritt 4 vor. Es bindet die Windows-x64-
Qualifizierung aus Schritt 3 an einen konkreten Dateistand. Es ist kein Publisher,
kein Identitätsdienst und keine Änderung der aktiven Governance oder des Doctors.

## Bedienung im Repository-Root

```powershell
node --test qualification/release/inventory.test.mjs
node qualification/release/prepare.mjs prepare
node qualification/release/prepare.mjs verify <separat-aufbewahrter-sha256>
```

`prepare` erzeugt einmalig `review-package.candidate.json` und gibt dessen SHA-256
aus. Eine vorhandene Datei wird nicht überschrieben. `verify` liest ausschließlich;
bei Fehlern ist der Exitcode ungleich null. Ein erfolgreiches Ergebnis heißt
`INTEGRITY_VERIFIED`, niemals `approved`. Das Manifest enthält relative Pfade,
Bytegrößen und SHA-256. Es verweist auf Dateien in diesem Workspace; es ist kein
portables Archiv und muss zusammen mit allen aufgelisteten Dateien erhalten bleiben.

Der Empfänger muss den Manifest-Hash über einen separat geschützten Kanal erhalten
und aufbewahren. Einen Hash aus demselben veränderbaren Ordner nachzuladen würde
keine unabhängige Bindung bieten. Auch dieser Prüfer ist ein Kandidat und benötigt
vor vertrauenswürdiger Nutzung externe Prüfung und Schutz gegen Veränderung.

## Was tatsächlich geprüft wird

Die Vorbereitung vergleicht die 21 Quellhashes, Profilhash und ZIP-Hash mit Schritt 3,
verlangt sieben erfolgreiche, zeitlich passend referenzierte Befehlsprotokolle sowie
einen PASS-Review ohne blockierende Befunde. Sie bindet Installationslog, damalige
Root-Prüfungen, Originalanforderungen, Herkunftsbeleg und ihren eigenen Code ein.
Die Integritätsprüfung erkennt Änderungen oder fehlende Dateien relativ zum
aufbewahrten Manifest-Hash. Pfadtraversal, alternative Datenströme und symbolische
Links/Junctions innerhalb des Dateipfads werden abgewiesen. Das ist keine
OS-Sicherheitsgrenze gegen gleichzeitige Dateisystemmanipulation (TOCTOU).

Die Protokolle werden gelesen, nicht erneut ausgeführt. Der Prüfer authentifiziert
weder deren Autor noch den unabhängigen Reviewer. ZIP-Inhalte werden hier nicht
erneut entpackt: die Hashbindung nutzt den bereits separat geprüften ZIP-Stand.
Große Dateien werden synchron vollständig eingelesen. Technische Testergebnisse
gelten weiterhin nur im dokumentierten Umfang: Windows x64, kein Installer oder
Signieren, keine produktive Sicherheitsfreigabe. Acht zurückgestellte Befunde bleiben offen.

## Noch erforderliche externe Entscheidungen und Umsetzung

Nach ADR-K-02 ist dies F3. Die bestehende Referenz
`../lopsta-devkit-v0.2/src/governance/trust.mjs` trennt bereits kryptografische Prüfung
und externen Identitätsnachweis. Ein selbst erzeugter Schlüssel oder eine vom Agenten
geschriebene Zustimmungsdatei erfüllt diese Voraussetzung nicht.

1. Eine verantwortliche menschliche Instanz muss benannt und außerhalb des
   Agenten-Workspaces authentifiziert werden. Ihre Zuständigkeit muss den konkreten
   Profil-/Vorlagenstand und den vorgesehenen Nutzungsumfang abdecken.
2. Diese Instanz erhält Manifest-Hash, Profilversion, technische Nachweise und
   unabhängige Reviews. Die Entscheidung bindet genau diesen Hash und Umfang;
   veränderte Dateien benötigen einen neuen geprüften Gegenstand.
3. Ein extern geschützter Vertrauensanker und ein autorisierter Publisher müssen
   die Entscheidung prüfen und eine unveränderliche veröffentlichte Version ablegen.
   Weder diese Infrastruktur noch eine echte menschliche Entscheidung liegen vor.
4. Generator und Doctor benötigen anschließend einen separat geprüften Kandidaten,
   der diese veröffentlichten Nachweise tatsächlich auswertet. Eine bloße Änderung
   von `status` oder Entfernung fest verdrahteter Sperren reicht nicht.
5. Ausführungsberechtigungen nach K-03 bleiben separat: eine normative Freigabe
   erteilt keine Netzwerk-, Dateisystem- oder Betriebssystembefugnisse.

Für die Umsetzung wird keine pauschale Zustimmung verlangt. Offen sind die konkret
benannte Freigabeinstanz und der extern geschützte Veröffentlichungsweg. Bis dahin
kann dieser Gegenstand geprüft werden; eine normative Veröffentlichung bleibt ausstehend.
