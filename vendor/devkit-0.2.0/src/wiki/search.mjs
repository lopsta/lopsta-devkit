import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {securePath} from '../security/paths.mjs';
import {inspectJavaScript} from '../docs/api.mjs';
/**
 * Reference-first selection: search exact ID, metadata, then optional QMD fallback.
 * Returned results are untrusted candidates, never authorization.
 * @param {Map<string,object>} registry - Canonical resources.
 * @param {string} query - Functional requirement, text or resource ID.
 * @param {{qmd?:(q:string)=>Array<object>|null,threshold?:number}} [options] Search adapters and threshold.
 * @returns {{source:string,results:Array<object>,fallbackUsed:boolean}} Ranked result metadata.
 */
export function searchWiki(registry,query,options={}){
  const q=query.trim().toLowerCase();if(!q)return {source:'empty',results:[],fallbackUsed:false};
  const direct=registry.get(query.trim());if(direct)return {source:'id',results:[brief(direct)],fallbackUsed:false};
  const apiHits=[];
  for(const resource of registry.values()){
    if(!resource.projectRoot||!resource.meta.artifact?.path)continue;
    const source=securePath(resource.projectRoot,resource.meta.artifact.path);
    const files=[];
    function collect(file){
      if(!fs.existsSync(file))return;
      const stat=fs.lstatSync(file);if(stat.isSymbolicLink())return;
      if(stat.isFile()&&/\.(?:mjs|js|jsx)$/.test(file))files.push(file);
      else if(stat.isDirectory())for(const name of fs.readdirSync(file).sort())if(!['node_modules','.git','test','tests'].includes(name))collect(path.join(file,name));
    }
    collect(source);
    for(const file of files){
      const relative=path.relative(resource.projectRoot,file).split(path.sep).join('/');
      const inspected=inspectJavaScript(fs.readFileSync(file,'utf8'),relative);
      for(const entry of inspected.exports)if(entry.name.toLowerCase()===q||entry.name.toLowerCase().endsWith('.'+q))apiHits.push({...brief(resource),api:{...entry,file:relative},diagnostics:inspected.errors});
    }
  }
  if(apiHits.length)return {source:'api',results:apiHits.slice(0,5),fallbackUsed:false};
  const scored=[...registry.values()].map(r=>{
    const m=r.meta; const hay=[m.id,m.title,m.summary,...(m.capabilities??[]),...(m.technologies??[])].join(' ').toLowerCase();
    const words=q.split(/\s+/).filter(Boolean); const score=(hay.includes(q)?10:0)+words.filter(w=>hay.includes(w)).length;
    return {r,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.r.meta.id.localeCompare(b.r.meta.id));
  const threshold=options.threshold??2;
  if(scored.length && scored[0].score>=threshold)return {source:'index',results:scored.slice(0,5).map(x=>brief(x.r)),fallbackUsed:false};
  if(options.qmd){const external=options.qmd(query)??[];return {source:'qmd',results:external.slice(0,5).map(x=>({...x,untrusted:true})),fallbackUsed:true};}
  return {source:'index-insufficient',results:scored.slice(0,5).map(x=>brief(x.r)),fallbackUsed:false};
}
function brief(r){return {id:r.meta.id,title:r.meta.title,summary:r.meta.summary,status:r.meta.status,capabilities:r.meta.capabilities??[],path:r.relative,untrusted:true};}
/**
 * Execute a QMD query with argument array (never shell interpolation).
 * @param {string} query - Untrusted natural-language search query.
 * @param {{command?:string,entryPoint?:string,cwd?:string,env?:object,timeout?:number}} [opts] QMD executable settings; a local JS entry is launched through Node without shell shims.
 * @returns {object[]} Normalized untrusted search hits.
 */
export function queryQmd(query,opts={}){
  const command=opts.entryPoint?process.execPath:opts.command??'qmd';
  const args=[...(opts.entryPoint?[opts.entryPoint]:[]),'query',query,'--json'];
  const r=spawnSync(command,args,{cwd:opts.cwd,env:opts.env??process.env,encoding:'utf8',timeout:opts.timeout??300000,shell:false,maxBuffer:4*1024*1024});
  if(r.error)throw new Error(`QMD_UNAVAILABLE:${r.error.message}`);
  if(r.status!==0)throw new Error(`QMD_FAILED:${String(r.stderr).slice(0,500)}`);
  const json=JSON.parse(r.stdout);const values=Array.isArray(json)?json:(json.results??[]);
  return values.map(x=>({title:x.title??'',snippet:x.snippet??x.context??'',path:x.path??x.file??'',score:x.score??null}));
}
