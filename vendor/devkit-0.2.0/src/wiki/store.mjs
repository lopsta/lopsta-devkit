import fs from 'node:fs';import path from 'node:path';
import {parseFrontmatter} from './frontmatter.mjs';import {validateMetadata,validateRelationships} from './contract.mjs';import {validateResourceSchema} from './schema.mjs';import {validateSections,getSection} from './sections.mjs';
import {securePath} from '../security/paths.mjs';
/** Traverse only actual directories: symlinks never enter the wiki registry. @param {string} dir Root directory. @returns {string[]} Sorted Markdown file paths. */
export function listMarkdown(dir){const out=[];function walk(p){if(!fs.existsSync(p))return;for(const d of fs.readdirSync(p,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){const full=path.join(p,d.name);if(d.isSymbolicLink() || ['indexes','generated','.git'].includes(d.name))continue;if(d.isDirectory())walk(full);else if(d.isFile()&&d.name.endsWith('.md')&&!d.name.endsWith('INDEX.md'))out.push(full);}}walk(dir);return out;}
/**
 * Load resources, their structured errors, and ID registry.
 * @param {string} root - Absolute or relative canonical wiki directory.
 * @param {'structure'|'complete'} [level] - Validation level.
 * @returns {{byId:Map<string,object>,errors:Array<{id:string,code:string,path?:string}>}} Validated registry.
 */
export function loadWiki(root,level='structure'){
  const byId=new Map(),errors=[]; const wikiRoot=path.resolve(root);
  for(const file of listMarkdown(wikiRoot)){
    let parsed;try{parsed=parseFrontmatter(fs.readFileSync(file,'utf8'));}catch(e){errors.push({id:'?',path:file,code:e.message});continue;}
    const {meta,body}=parsed; const id=meta.id??'?';
    if(byId.has(id)){errors.push({id,path:file,code:'ID_DUPLICATE'});continue;}
    const res={meta,body,file,projectRoot:path.dirname(wikiRoot),relative:path.relative(wikiRoot,file).split(path.sep).join('/')};byId.set(id,res);
    for(const code of validateMetadata(meta)) errors.push({id,path:file,code});
    if(meta.artifact!==undefined){
      try{
        if(typeof meta.artifact?.path!=='string'||!meta.artifact.path.trim())throw new Error('ARTIFACT_PATH_REQUIRED');
        const target=securePath(path.dirname(wikiRoot),meta.artifact.path);
        if(!fs.existsSync(target))throw new Error('ARTIFACT_NOT_FOUND');
        if(!fs.statSync(target).isFile()&&!fs.statSync(target).isDirectory())throw new Error('ARTIFACT_TYPE_INVALID');
      }catch(e){errors.push({id,path:file,code:`ARTIFACT_INVALID:${e.message}`});}
    }
    const schemaDir=path.resolve(wikiRoot,'../schemas');if(fs.existsSync(schemaDir))for(const code of validateResourceSchema(meta,schemaDir))errors.push({id,path:file,code});
    try{for(const code of validateSections(body,meta,level))errors.push({id,path:file,code});}catch(e){errors.push({id,path:file,code:`SECTION_ERROR:${e.message}`});}
  }
  errors.push(...validateRelationships(byId));
  return {byId,errors};
}
/** Resolve a resource by ID, optionally one section. @param {Map<string,object>} registry Resources. @param {string} id Stable ID. @param {string} [section] Section key. @returns {object|string} Resource or section. */
export function getResource(registry,id,section){const x=registry.get(id);if(!x)throw new Error('RESOURCE_NOT_FOUND');return section?getSection(x.body,x.meta,section):x;}
