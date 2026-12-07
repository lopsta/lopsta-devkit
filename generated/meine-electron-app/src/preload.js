import {contextBridge, ipcRenderer} from 'electron';
import {createLopstaPreloadBridge} from '@lopsta/electron-ipc/preload';
createLopstaPreloadBridge({contextBridge,ipcRenderer,allowedEventRoutes:['probe.changed']});
