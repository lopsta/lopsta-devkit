# IPC

Alle Aufrufe laufen über `@lopsta/electron-ipc` und den einzigen Kanal `lopsta:ipc`. Produktoperationen werden in der EndpointRegistry mit Requestvalidator und Typbindung registriert. Senderprüfung verlangt das registrierte webContents, den echten Main-Frame und das eigene App-Protokoll. Der Preload nutzt ausschließlich die öffentliche Paketfunktion und wird für die Sandbox gebündelt.

Request- und Responsehüllen kommen aus dem Paket. Es gibt keine lokale Envelope-Nachbildung. Fachliche Fehler verwenden strukturierte Codes. Änderungen aus UI und MCP gehen an dieselbe Dienstregistrierung. Navigationsereignisse werden über die native EventRegistry und denselben Kanal publiziert.
