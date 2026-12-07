import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const directory=path.join(root,'artifacts','development');
fs.mkdirSync(directory,{recursive:true});
const server=net.createServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const port=server.address().port;
await new Promise(resolve=>server.close(resolve));
const env={...process.env,QUALIFICATION_HEADLESS:'1',QUALIFICATION_USER_DATA:fs.mkdtempSync(path.join(directory,'user-data-'))};
delete env.ELECTRON_RUN_AS_NODE;
const child=spawn(process.execPath,[path.join(root,'node_modules/@electron-forge/cli/dist/electron-forge.js'),
  'start','--','--remote-debugging-port='+port],{cwd:root,env,shell:false,windowsHide:true,stdio:['ignore','pipe','pipe']});
const report={startedAt:new Date().toISOString(),ok:false,stdout:'',stderr:'',errors:[]};
child.stdout.on('data',data=>{report.stdout+=data;});
child.stderr.on('data',data=>{report.stderr+=data;});
child.on('error',error=>{report.errors.push(error.message);});
let browser;
try {
  const until=Date.now()+60000;
  let endpoint;
  while(Date.now()<until) {
    if(child.exitCode!==null) throw new Error('FORGE_START_EXITED:'+child.exitCode);
    try {const response=await fetch('http://127.0.0.1:'+port+'/json/version');endpoint=(await response.json()).webSocketDebuggerUrl;} catch {}
    if(endpoint) break;
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  assert.ok(endpoint,'Forge start must expose its owned Electron debugging endpoint');
  browser=await chromium.connectOverCDP(endpoint);
  const context=browser.contexts()[0];
  const page=context.pages()[0]??await context.waitForEvent('page');
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.getByRole('button',{name:'IPC prüfen'}).click();
  await page.getByTestId('count').filter({hasText:'Antworten: 1'}).waitFor();
  assert.equal(await page.getByTestId('status').textContent(),'IPC verbunden');
  assert.deepEqual(errors,[]);
  report.url=page.url();
  report.ok=true;
} catch(error) {report.errors.push(error.stack);process.exitCode=1;}
finally {
  if(browser) await browser.close().catch(()=>{});
  // Only the process tree started above is terminated; no other Electron app is touched.
  if(child.exitCode===null && child.pid) {
    const stopped=spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{encoding:'utf8',windowsHide:true,shell:false});
    report.cleanup={exitCode:stopped.status,output:stopped.stdout,error:stopped.stderr};
    if(stopped.status!==0) {report.ok=false;process.exitCode=1;}
  }
  report.finishedAt=new Date().toISOString();
  fs.writeFileSync(path.join(directory,'runtime.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}
