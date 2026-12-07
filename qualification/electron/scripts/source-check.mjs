import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inspectJavaScript} from '../../../vendor/devkit-0.2.0/src/docs/api.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const entries=[];
function scan(directory) {
  for(const entry of fs.readdirSync(directory,{withFileTypes:true})) {
    const file=path.join(directory,entry.name);
    if(entry.isSymbolicLink()) throw new Error('SOURCE_SYMLINK_FORBIDDEN');
    if(entry.isDirectory()) scan(file);
    else if(/\.(?:js|jsx|mjs)$/.test(file)) entries.push(inspectJavaScript(fs.readFileSync(file,'utf8'),path.relative(root,file)));
  }
}
for(const directory of ['src','scripts','tests']) scan(path.join(root,directory));
const errors=entries.flatMap(entry=>entry.errors);
// Vite config factories are configuration, not a public library API. Syntax is
// checked by Node; actual configuration behavior is exercised by Forge builds.
const configs=fs.readdirSync(root).filter(file=>file.endsWith('.mjs'));
for(const file of configs) {
  const result=spawnSync(process.execPath,['--check',path.join(root,file)],{encoding:'utf8',shell:false});
  if(result.status!==0) errors.push(result.error?.message??result.stderr);
}
console.log(JSON.stringify({ok:errors.length===0,apiAndSyntaxFiles:entries.length,configSyntaxFiles:configs.length,errors},null,2));
process.exitCode=errors.length?1:0;
