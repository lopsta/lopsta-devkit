import path from 'node:path';import fs from 'node:fs';
import {writeFrontmatter} from './frontmatter.mjs';import {requiredSections} from './sections.mjs';import {validateMetadata} from './contract.mjs';import {writeExclusive} from '../security/paths.mjs';
const DIR={document:'documents',code:'code',visual:'visual',action:'actions'};
/**
 * Create a nonapproved wiki resource. Never invent content or overwrite a file.
 * @param {string} wikiRoot - Existing wiki root.
 * @param {object} data - Resource metadata (id, type, title, summary, etc.).
 * @param {{dryRun?:boolean}} [opts] Safety controls.
 * @returns {{file:string,content:string,created:boolean}} Creation plan/result.
 */
export function createResource(wikiRoot,data,opts={}){
  const meta={id:data.id,type:data.type,title:data.title,summary:data.summary,version:data.version??'0.1.0',schemaVersion:'0.2.0',status:'candidate',capabilities:data.capabilities??[],technologies:data.technologies??[],relationships:data.relationships??[]};
  if(meta.type==='visual')meta.visualLevel=data.visualLevel??'V1';
  if(meta.type==='code'&&data.delivery)meta.delivery=data.delivery;
  if(meta.type==='action'&&data.permissions)meta.permissions=data.permissions;
  const problems=validateMetadata(meta);if(problems.length)throw new Error(`INVALID_RESOURCE:${problems.join(',')}`);
  const name=meta.id.toLowerCase()+'.md',relative=path.join(DIR[meta.type],name);
  const sections=Object.values(requiredSections(meta.type,meta.visualLevel)).map(s=>`## ${s}\n\nTODO: Sachverhalt und Nachweis ergänzen.\n`).join('\n');
  const content=writeFrontmatter(meta,`# ${meta.title}\n\n${sections}`);
  const file=path.resolve(wikiRoot,relative);
  if(!opts.dryRun){fs.mkdirSync(wikiRoot,{recursive:true});writeExclusive(wikiRoot,relative,content);}
  return {file,content,created:!opts.dryRun};
}
