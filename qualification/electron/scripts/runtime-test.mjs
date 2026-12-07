import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {_electron as electron} from 'playwright';
import {createRendererRequest,IPC_TYPES} from '@lopsta/electron-ipc';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const packaged=process.argv.includes('--packaged');
const mode=packaged?'packaged':'built';
const artifacts=path.join(root,'artifacts',mode);
fs.mkdirSync(artifacts,{recursive:true});
const report={mode,startedAt:new Date().toISOString(),ok:false,checks:[],errors:[]};
let app;
try {
  const executablePath=packaged?path.join(root,'out','Lopsta Electron Qualification-win32-x64','Lopsta Electron Qualification.exe'):path.join(root,'node_modules/electron/dist/electron.exe');
  const env={...process.env,QUALIFICATION_USER_DATA:fs.mkdtempSync(path.join(artifacts,'user-data-')),QUALIFICATION_HEADLESS:'1'};
  delete env.ELECTRON_RUN_AS_NODE;
  app=await electron.launch({executablePath,args:packaged?[]:['.'],cwd:root,env,timeout:30000});
  const page=await app.firstWindow();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.getByRole('button',{name:'IPC prüfen'}).waitFor();
  const boundary=await page.evaluate(()=>({require:typeof window.require,process:typeof window.process,keys:Object.keys(window.lopsta.ipc).sort()}));
  assert.deepEqual(boundary,{require:'undefined',process:'undefined',keys:['invoke','subscribe','unsubscribeAll']});
  report.checks.push('sandboxed preload exposes only original public bridge');
  await page.getByRole('button',{name:'IPC prüfen'}).click();
  await page.getByTestId('count').filter({hasText:'Antworten: 1'}).waitFor();
  assert.equal(await page.getByTestId('status').textContent(),'IPC verbunden');
  report.checks.push('MUI button -> original IPC -> main -> Redux -> rendered response');
  await page.evaluate(()=>{window.location.hash='/probe';});
  await page.getByRole('button',{name:'IPC prüfen'}).click();
  await page.getByTestId('count').filter({hasText:'Antworten: 2'}).waitFor();
  report.checks.push('IPC remains available after hash-route navigation');
  const message=(route,payload)=>createRendererRequest({route,type:IPC_TYPES.QUERY,payload});
  for(const [route,payload,code] of [['probe.echo',{text:123},'IPC_REQUEST_CONTRACT_INVALID'],['probe.missing',null,'IPC_ROUTE_NOT_FOUND'],['probe.fail',null,'PROBE_EXPECTED']]) {
    const response=await page.evaluate(msg=>window.lopsta.ipc.invoke(msg),message(route,payload));
    assert.equal(response.PAYLOAD.ERROR.CODE,code);report.checks.push(code);
  }
  const events=await page.evaluate(async msg=>{
    let count=0;
    const stop=window.lopsta.ipc.subscribe('probe.changed',()=>{count+=1;});
    await window.lopsta.ipc.invoke(msg);
    await new Promise(resolve=>setTimeout(resolve,100));
    const first=count;stop();
    await window.lopsta.ipc.invoke(msg);
    await new Promise(resolve=>setTimeout(resolve,100));
    return {first,after:count};
  },message('probe.echo',{text:'event'}));
  assert.deepEqual(events,{first:1,after:1});report.checks.push('event delivery and unsubscribe');
  const rogue=await app.evaluate(async ({BrowserWindow,app},msg)=>{
    const original=BrowserWindow.getAllWindows()[0];
    const window=new BrowserWindow({show:false,webPreferences:{preload:app.getAppPath()+'/.vite/build/preload.cjs',sandbox:true,contextIsolation:true,nodeIntegration:false}});
    try {await window.loadURL(original.webContents.getURL());return await window.webContents.executeJavaScript('(async()=>{try{return await window.lopsta.ipc.invoke('+JSON.stringify(msg)+');}catch(error){return {testFailure:error.message,bridge:typeof window.lopsta};}})()');}
    finally {window.destroy();}
  },message('probe.echo',{text:'rogue'}));
  assert.ok(!rogue.testFailure,JSON.stringify(rogue));
  assert.equal(rogue.PAYLOAD.ERROR.CODE,'IPC_SENDER_NOT_TRUSTED');
  report.checks.push('unregistered real Electron renderer rejected');
  assert.deepEqual(errors,[]);report.checks.push('no observed renderer page errors');
  const screenshot=await app.evaluate(async ({BrowserWindow}) => {
    const image=await BrowserWindow.getAllWindows()[0].webContents.capturePage(undefined,{stayHidden:true,stayAwake:true});
    return image.toPNG().toString('base64');
  });
  assert.ok(screenshot.length>100,'Electron capture must contain PNG bytes');
  fs.writeFileSync(path.join(artifacts,'window.png'),Buffer.from(screenshot,'base64'));
  report.ok=true;
} catch(error) {report.errors.push(error.stack);process.exitCode=1;}
finally {
  if(app) await app.close().catch(error=>{report.errors.push(error.message);report.ok=false;process.exitCode=1;});
  report.finishedAt=new Date().toISOString();
  fs.writeFileSync(path.join(artifacts,'runtime.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}
