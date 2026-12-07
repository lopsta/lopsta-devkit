import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {listMarkdown} from '../vendor/devkit-0.2.0/src/wiki/store.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const qmd=path.join(root,'scripts/qmd.mjs');
const cli=path.join(root,'bin/devkit.mjs');
const env={...process.env,XDG_CACHE_HOME:path.join(root,'.qmd/cache'),QMD_FORCE_CPU:'1'};
const fixture=JSON.parse(fs.readFileSync(path.join(root,'tests/qmd-fixtures.json'),'utf8'));
const checks=[];
let config;
try {
  const {parse}=createRequire(import.meta.url)('yaml');
  config=parse(fs.readFileSync(path.join(root,'.qmd/index.yml'),'utf8'));
} catch (error) {
  const report={generatedAt:new Date().toISOString(),complete:false,passed:false,
    checks:[{id:'qmd-config',ok:false,status:'blocked',reason:'QMD_PREREQUISITE_UNREADABLE',error:error.message}]};
  fs.mkdirSync(path.join(root,'evidence'),{recursive:true});
  fs.writeFileSync(path.join(root,'evidence/qmd-checks.json'),JSON.stringify(report,null,2)+'\n');
  console.log('qmd-config: BLOCKED (configuration or YAML dependency missing/unreadable)');
  process.exit(2);
}
const resourceCount=listMarkdown(path.join(root,'wiki')).length;
const missing=['embed','rerank','generate'].filter(role=>!config.models?.[role]||!fs.existsSync(config.models[role]));
/** Execute a real QMD check, or record an unmet model prerequisite without downloading implicitly.
 * @param {string} id Check identifier.
 * @param {string[]} args Literal Node arguments.
 * @param {Function} [assess] Output assertion returning an ok flag and evidence.
 * @returns {boolean} Whether execution and assertions succeeded.
 */
function run(id,args,assess){
  if(missing.length&&(id==='embeddings'||id.startsWith('semantic-')||id==='real-devkit-hybrid-fallback')){
    checks.push({id,ok:false,status:'blocked',reason:'MODEL_FILES_MISSING',missing,command:[process.execPath,...args]});console.log(id+': BLOCKED (models missing)');return false;
  }
  const started=Date.now();const r=spawnSync(process.execPath,args,{cwd:root,env,shell:false,encoding:'utf8',timeout:600000,maxBuffer:8*1024*1024});
  let details={},ok=!r.error&&r.status===0;
  if(ok&&assess){try{details=assess(r.stdout);ok=details.ok;}catch(error){ok=false;details={error:error.message};}}
  const record={id,ok,exitCode:r.status,durationMs:Date.now()-started,command:[process.execPath,...args],...details,stdout:r.stdout??'',stderr:r.stderr??'',error:r.error?.message??null};checks.push(record);
  fs.mkdirSync(path.join(root,'evidence'),{recursive:true});fs.writeFileSync(path.join(root,'evidence/qmd-checks.json'),JSON.stringify({generatedAt:new Date().toISOString(),qmdVersion:JSON.parse(fs.readFileSync(path.join(root,'node_modules/@tobilu/qmd/package.json'),'utf8')).version,complete:false,checks},null,2)+'\n');
  console.log(id+': '+(ok?'PASS':'FAIL'));return ok;
}
run('index-update',[qmd,'update']);
run('index-status',[qmd,'status'],out=>({ok:new RegExp('\\b'+resourceCount+'\\s+files indexed').test(out)}));
if(run('embeddings',[qmd,'embed']))run('embedding-status',[qmd,'status'],out=>({ok:new RegExp('\\b'+resourceCount+'\\s+embedded').test(out)&&!/Pending:\s+[1-9]/.test(out)}));
for(const item of fixture.cases)run(item.id,[qmd,item.mode,item.query,'--json','-n',String(fixture.topK),'-c',fixture.collection],out=>{
  const hits=JSON.parse(out);const rank=hits.findIndex(x=>(x.file??x.path??'').endsWith(item.expected))+1;return {ok:rank>0&&rank<=fixture.topK,rank,expected:item.expected};
});
run('retrieve-source',[qmd,'get','qmd://testwiki/code/code-tasks-001.md','--full'],out=>({ok:out.includes('CODE-TASKS-001')&&out.includes('summarizeTasks')}));
run('direct-id-no-fallback',[cli,'wiki','search','--query','CODE-TASKS-001','--qmd','--repo',root],out=>{const r=JSON.parse(out);return {ok:r.source==='id'&&!r.fallbackUsed};});
run('real-devkit-hybrid-fallback',[cli,'wiki','search','--query','Count completed entries without mutating input','--qmd','--repo',root],out=>{
  const r=JSON.parse(out);const rank=r.results.findIndex(x=>x.path.endsWith('code/code-tasks-001.md')&&x.untrusted===true)+1;return {ok:r.source==='qmd'&&r.fallbackUsed&&rank>0&&rank<=fixture.topK,source:r.source,rank,topK:fixture.topK};
});
const passed=checks.every(x=>x.ok);const report=JSON.parse(fs.readFileSync(path.join(root,'evidence/qmd-checks.json'),'utf8'));report.checks=checks;report.complete=true;report.passed=passed;fs.writeFileSync(path.join(root,'evidence/qmd-checks.json'),JSON.stringify(report,null,2)+'\n');process.exitCode=passed?0:1;
