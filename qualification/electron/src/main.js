import {app,BrowserWindow,ipcMain,session} from 'electron';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {TrustedRendererRegistry,LopstaIpcMainRuntime,EventRegistry,EventPublisher} from '@lopsta/electron-ipc';
import {createEndpoints} from './endpoints.js';
import {isRendererDocument} from './renderer-url.js';

app.setName('Lopsta Electron Qualification');
if (process.env.QUALIFICATION_USER_DATA) app.setPath('userData',process.env.QUALIFICATION_USER_DATA);
let runtime;
app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_web,_permission,callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  const window = new BrowserWindow({width:960,height:640,show:false,webPreferences:{
    preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,webviewTag:false,
  }});
  const target = MAIN_WINDOW_VITE_DEV_SERVER_URL || pathToFileURL(path.join(__dirname,'../renderer',MAIN_WINDOW_VITE_NAME,'index.html')).href;
  const trusted = new TrustedRendererRegistry();
  trusted.register(window.webContents,{urlPredicate:(url,context) =>
    isRendererDocument(url,target) && (!context.event || context.event.senderFrame === window.webContents.mainFrame)});
  window.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  window.webContents.on('will-navigate',(event,url) => { if (!isRendererDocument(url,target)) event.preventDefault(); });
  window.webContents.on('will-attach-webview',event => event.preventDefault());
  const events = new EventRegistry();
  events.register({route:'probe.changed',validatePayload:p => typeof p?.text === 'string'});
  const publisher = new EventPublisher({eventRegistry:events,trustedRenderers:trusted});
  runtime = new LopstaIpcMainRuntime({ipcMain,trustedRenderers:trusted,
    endpointRegistry:createEndpoints(text => publisher.publish(window.webContents,{route:'probe.changed',payload:{text}}))});
  runtime.register();
  window.once('ready-to-show',() => { if (!process.env.QUALIFICATION_HEADLESS) window.show(); });
  await window.loadURL(target);
}).catch(error => {console.error(error); app.exit(1);});
app.on('window-all-closed',() => app.quit());
app.on('before-quit',() => runtime?.dispose());
