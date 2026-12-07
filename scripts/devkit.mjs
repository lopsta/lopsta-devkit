import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cli=path.join(root,'bin/devkit.mjs');
const result=spawnSync(process.execPath,[cli,...process.argv.slice(2),'--repo',root],{cwd:root,stdio:'inherit',shell:false,env:{...process.env,XDG_CACHE_HOME:path.join(root,'.qmd/cache'),QMD_FORCE_CPU:'1'}});
if(result.error)console.error(result.error.message);
process.exitCode=result.status??1;
