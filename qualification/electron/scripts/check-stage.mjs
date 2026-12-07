import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnCommand} from '../../../vendor/devkit-0.2.0/src/tools/process.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const stages={
  install:['npm',['ci','--include=optional','--no-audit','--no-fund']],
  unit:['npm',['test']],
  package:['npm',['run','package']],
  make:['npm',['run','make']],
  built:['node',['scripts/runtime-test.mjs']],
  packaged:['node',['scripts/runtime-test.mjs','--packaged']],
  development:['node',['scripts/dev-test.mjs']],
  source:['node',['scripts/source-check.mjs']],
  binary:['node',['node_modules/electron/install.js']],
};
const stage=process.argv[2];
if(!Object.hasOwn(stages,stage)) throw new Error('UNKNOWN_QUALIFICATION_STAGE');
const [command,args]=stages[stage];
const startedAt=new Date().toISOString();
const result=spawnCommand(command,args,{cwd:root,timeout:1200000,maxBuffer:16000000});
const record={stage,command:[command,...args],startedAt,finishedAt:new Date().toISOString(),
  exitCode:result.status,stdout:result.stdout,stderr:result.stderr,error:result.error?.message??null};
const directory=path.join(root,'artifacts','commands');
fs.mkdirSync(directory,{recursive:true});
const file=path.join(directory,stage+'-'+startedAt.replace(/[:.]/g,'-')+'.json');
fs.writeFileSync(file,JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({file,...record},null,2));
process.exitCode=result.status??1;
