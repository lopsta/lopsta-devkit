import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
function collect(directory) {
  for (const entry of fs.readdirSync(directory,{withFileTypes:true})) {
    if (entry.isSymbolicLink()) throw new Error('SYMLINK_NOT_CHECKED:'+entry.name);
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) collect(file);
    else if (/\.(?:mjs|cjs|js)$/.test(file)) files.push(file);
  }
}
for (const directory of ['bin','scripts','src','tests','vendor/devkit-0.2.0/src']) collect(path.join(root,directory));
const failures = [];
for (const file of files) {
  const result = spawnSync(process.execPath,['--check',file],{encoding:'utf8',shell:false});
  if (result.error || result.status !== 0) failures.push({file,error:result.error?.message ?? result.stderr});
}
console.log(JSON.stringify({ok:failures.length === 0,checked:files.length,failures},null,2));
process.exitCode = failures.length ? 1 : 0;
