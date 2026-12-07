# Zustand

Der Host hält die aktive Akte, den Benutzer, die Seite und einen Dirty-Indikator. Der Renderer erhält diese Werte über IPC. Ein React-Kontext teilt nur diesen Kontext und den Aktualisierungsstand; Formularwerte bleiben im jeweiligen Dialog. Es gibt keinen Redux-Store und keine globale Kopie der Fachdateien.

Ungespeicherte Dialogwerte verhindern Navigation/Beenden und MCP-Mutationen. Abbrechen verwirft ausschließlich den lokalen Dialoginhalt. Nach erfolgreicher Speicherung wird der Hostkontext neu gelesen. Externe Dateiänderungen werden über Revisionen beim Speichern geprüft.
