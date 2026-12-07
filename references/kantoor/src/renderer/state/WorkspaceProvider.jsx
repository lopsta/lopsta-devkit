import { useState, useEffect, useCallback } from "react";
import { Alert, Snackbar } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { invoke } from "../ipc/client.js";
import { WorkspaceContext } from "./WorkspaceContext.js";
export function WorkspaceProvider({ children }) {
  const [status, setStatus] = useState({ caseId: null, userId: null, roots: [] });
  const [version, setVersion] = useState(0);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const refresh = useCallback(async () => {
    setStatus(await invoke("app.status"));
    setVersion((v) => v + 1);
  }, []);
  const run = useCallback(async (route, input) => {
    try {
      return await invoke(route, input);
    } catch (e) {
      setError(
        `${e.code ?? "FEHLER"}: ${e.message}${e.details ? " · " + JSON.stringify(e.details) : ""}`,
      );
      throw e;
    }
  }, []);
  useEffect(() => {
    invoke("app.status")
      .then(setStatus)
      .catch((e) => setError(e.message));
    const unsubscribe = window.lopsta.ipc.subscribe("app.navigation", (message) => {
      navigate(message.PAYLOAD.page);
      refresh().catch((e) => setError(e.message));
    });
    const unsubscribeChanges = window.lopsta.ipc.subscribe("app.changed", () =>
      refresh().catch((e) => setError(e.message)),
    );
    return () => {
      unsubscribe();
      unsubscribeChanges();
    };
  }, [navigate, refresh]);
  return (
    <WorkspaceContext.Provider value={{ status, version, refresh, run }}>
      {children}
      <Snackbar open={!!error} onClose={() => setError(null)}>
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{ maxWidth: 900, overflowWrap: "anywhere" }}
        >
          {error}
        </Alert>
      </Snackbar>
    </WorkspaceContext.Provider>
  );
}
