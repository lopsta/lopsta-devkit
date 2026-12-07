import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  shell,
  clipboard,
  protocol,
  net,
  session,
} from "electron";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  EndpointRegistry,
  TrustedRendererRegistry,
  LopstaIpcMainRuntime,
  IPC_TYPES,
  EventRegistry,
  EventPublisher,
  IpcPublicError,
} from "@lopsta/electron-ipc";
import { createApplication } from "./application.js";
import { startMcpHost } from "../mcp/host.js";
import { printHtml } from "@lopsta/print";
const productRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
protocol.registerSchemesAsPrivileged([
  { scheme: "kantoor", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);
app.setName("lopsta-kantoor");
app.setPath(
  "userData",
  process.env.KANTOOR_USER_DATA ||
    path.join(app.getPath("appData"), "Lopsta", "kantoor-greenfield"),
);
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else
  app
    .whenReady()
    .then(async () => {
      protocol.handle("kantoor", (request) => {
        const url = new URL(request.url);
        const relative = decodeURIComponent(url.pathname).replace(/^\//, "") || "index.html";
        const base = path.join(productRoot, "dist", "renderer");
        const target = path.resolve(base, relative);
        if (url.hostname !== "app" || !target.startsWith(base + path.sep))
          return new Response("", { status: 403 });
        return net.fetch(pathToFileURL(target).href);
      });
      session.defaultSession.setPermissionRequestHandler((_web, _permission, callback) =>
        callback(false),
      );
      session.defaultSession.setPermissionCheckHandler(() => false);
      const window = new BrowserWindow({
        width: 1360,
        height: 900,
        minWidth: 900,
        minHeight: 650,
        show: false,
        webPreferences: {
          preload: path.join(productRoot, "dist", "preload.cjs"),
          sandbox: true,
          contextIsolation: true,
          nodeIntegration: false,
          webSecurity: true,
          webviewTag: false,
          devTools: !app.isPackaged,
        },
      });
      window.removeMenu();
      window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
      window.webContents.on("will-navigate", (event, url) => {
        if (!url.startsWith("kantoor://app/")) event.preventDefault();
      });
      window.webContents.on("will-attach-webview", (event) => event.preventDefault());
      const trustedRenderers = new TrustedRendererRegistry();
      trustedRenderers.register(window.webContents, {
        urlPredicate: (url, context) =>
          url.protocol === "kantoor:" &&
          url.host === "app" &&
          (!context.event || context.event.senderFrame === window.webContents.mainFrame),
      });
      const events = new EventRegistry();
      events.register({
        route: "app.navigation",
        validatePayload: (p) => typeof p?.page === "string",
      });
      const publisher = new EventPublisher({ eventRegistry: events, trustedRenderers });
      events.register({ route: "app.changed", validatePayload: (p) => p?.changed === true });
      const application = await createApplication({
        userData: app.getPath("userData"),
        justiceDatabase: path.join(
          app.isPackaged ? process.resourcesPath : productRoot,
          "resources",
          "justizadressen.sqlite",
        ),
        roots: process.env.KANTOOR_ROOT ? [process.env.KANTOOR_ROOT] : [],
        system: {
          desktop: true,
          changed: () =>
            publisher.publish(window.webContents, {
              route: "app.changed",
              payload: { changed: true },
            }),
          quit: () => app.quit(),
          openPath: (target) => shell.openPath(target),
          copyText: (text) => clipboard.writeText(text),
          navigate: (page) =>
            publisher.publish(window.webContents, { route: "app.navigation", payload: { page } }),
          chooseDirectory: async () => {
            const r = await dialog.showOpenDialog(window, {
              properties: ["openDirectory", "createDirectory"],
            });
            return r.canceled ? null : r.filePaths[0];
          },
          chooseTemplate: async () => {
            const r = await dialog.showOpenDialog(window, {
              properties: ["openFile"],
              filters: [{ name: "Word-Vorlage", extensions: ["docx"] }],
            });
            return r.canceled ? null : r.filePaths[0];
          },
          chooseDocument: async () => {
            const r = await dialog.showOpenDialog(window, { properties: ["openFile"] });
            return r.canceled ? null : r.filePaths[0];
          },
          chooseExport: async (filename) => {
            const r = await dialog.showSaveDialog(window, {
              defaultPath: filename,
              filters: [
                {
                  name: path.extname(filename).slice(1).toUpperCase(),
                  extensions: [path.extname(filename).slice(1)],
                },
              ],
            });
            return r.canceled ? null : r.filePath;
          },
          printPdf: (html) => printHtml({ BrowserWindow, html }),
          printHtml: (html) => printHtml({ BrowserWindow, html, mode: "print" }),
        },
      });
      const endpoints = new EndpointRegistry();
      for (const operation of application.routes.values())
        endpoints.register({
          route: operation.route,
          types: [operation.write ? IPC_TYPES.COMMAND : IPC_TYPES.QUERY],
          validateRequest: operation.check,
          validateResponse: (value) => value !== undefined,
          handler: async (context) => {
            try {
              return await application.execute(operation.route, context.message.PAYLOAD);
            } catch (error) {
              throw new IpcPublicError(
                error.code ?? "OPERATION_FAILED",
                error.code ? error.message : "Der Vorgang ist fehlgeschlagen.",
                error.details ?? null,
              );
            }
          },
        });
      const ipc = new LopstaIpcMainRuntime({
        ipcMain,
        endpointRegistry: endpoints,
        trustedRenderers,
      });
      ipc.register();
      const host = await startMcpHost(application, app.getPath("userData"));
      window.on("close", (event) => {
        if (application.state.dirty) {
          event.preventDefault();
          dialog.showMessageBox(window, {
            type: "warning",
            message: "Ungespeicherte Änderungen",
            detail: "Bitte den geöffneten Dialog speichern oder abbrechen.",
            buttons: ["Zurück"],
          });
        }
      });
      window.once("ready-to-show", () => window.show());
      app.on("second-instance", () => {
        if (window.isMinimized()) window.restore();
        window.focus();
      });
      app.on("window-all-closed", () => app.quit());
      app.on("before-quit", () => {
        if (!application.state.dirty) {
          host.close();
          ipc.dispose();
        }
      });
      await window.loadURL("kantoor://app/index.html");
    })
    .catch((error) => {
      console.error(error);
      app.exit(1);
    });
