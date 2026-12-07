# Sicherheitsgrenzen

Renderer: sandbox=true, contextIsolation=true, nodeIntegration=false, webSecurity=true, keine Webviews. Eigener sicherer Origin und CSP ohne Renderer-Netzwerkzugriff. Externe Navigation und Popupfenster werden abgewiesen.

Dateien: hostseitige Aktenwurzelfreigaben, kanonische Pfadprüfung, keine Traversals oder Symlinks innerhalb freigegebener Ressourcen, kein freier Datei-/Shell-/SQL-Endpunkt. Kritische Änderungen prüfen Revisionen; destruktive Aktionen verlangen eine ausdrückliche Bestätigung. Dateitypen für Betriebssystemöffnung sind begrenzt.

MCP: sitzungsgebundenes Token und Loopbackbindung; kein Client kann durch behauptete Pfade eine Freigabe erzeugen. Browser-Origin-Requests werden zurückgewiesen. Kein zweiter schreibender Hintergrundprozess.

DOCX: XML ohne DTD/Entities, beschränkte Archive, ausschließlich vollständige Tokens im einzelnen Textknoten, blockierende Pflichtwert- und Fragmentierungsfehler. Print: JavaScript abgeschaltet, privates temporäres HTML, CSP, Ressourcenbereinigung.

Lokale Profil- und Aktenordner setzen die Zugriffsrechte des angemeldeten Betriebssystembenutzers voraus. Es gibt keine Verschlüsselungs- oder Mehrbenutzerrollenbehauptung. Keine produktive Freigabe allein aufgrund automatischer Tests.
