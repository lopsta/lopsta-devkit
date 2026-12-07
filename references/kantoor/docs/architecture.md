# Architektur

`src/main/application.js` initialisiert native Pakete und registriert die fachlichen Operationen. `actions.js` enthält Akten-/Dateiaktionen, `databases.js` die begrenzten SQLite-Operationen. Es gibt keinen freien SQL-, Shell- oder Dateisystem-Endpunkt.

`src/main/desktop.js` verbindet die Dienste mit Electron, dem öffentlichen IPC-Paket und dem lokalen MCP-Host. Renderer und MCP arbeiten im selben Prozesskontext; Mutationen werden innerhalb dieser Sitzung serialisiert. Dateirevisionen und native Paketlocks verhindern stilles Überschreiben erkannter externer Änderungen.

`src/renderer` enthält die MUI-Oberfläche. Gemeinsamer Kontext umfasst die aktuelle Akte, den Benutzer und den Aktualisierungsstand. Formulare halten ihren Zustand lokal. Zentrale Seiten stehen in `src/shared/models.js`. Keine zweite Fachlogik im Renderer.

Der Renderer lädt aus `kantoor://app/`. Der sandboxed Preload wird mit esbuild als CJS gebündelt. Die tatsächliche Main-Frame-Identität wird bei jedem Invoke geprüft. Keine Entwicklungsserver-Ausnahme in der produktiven Origin-Policy.

Die drei neuen technischen Pakete sind unabhängig von Kantoor-Pfaden und fachlichen Modellen. Die Entkopplung des MCP-Kerns basiert auf dem vorhandenen Pakettransport; alte Produktprovider sind nicht enthalten.
