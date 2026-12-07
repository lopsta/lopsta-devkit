import {requiredSections} from './sections.mjs';
/** Allowed canonical categories of wiki resources. */
export const RESOURCE_TYPES=['document','code','visual','action'];
/** Allowed lifecycle states; publish authority is enforced separately. */
export const STATES=['draft','candidate','approved','deprecated'];
/** Whitelisted directed relation categories. */
export const REL_TYPES=['dependsOn','implements','illustrates','supersedes','relatedTo'];
/** Stable canonical ID shape. */
export const ID_PATTERN=/^(DOC|SPEC|STD|CODE|VIS|ACT)-[A-Z0-9]+(?:-[A-Z0-9]+)*-[0-9]{3}$/;
const SEMVER=/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;
/** Validate resource metadata including profile and artifact declarations. @param {object} m Resource metadata. @returns {string[]} Diagnostic strings. */
export function validateMetadata(m){
  const e=[];
  if(!ID_PATTERN.test(m.id??'')) e.push('ID_INVALID');
  if(!RESOURCE_TYPES.includes(m.type)) e.push('TYPE_INVALID');
  if(!String(m.title??'').trim()) e.push('TITLE_MISSING');
  if(!String(m.summary??'').trim()) e.push('SUMMARY_MISSING');
  if(!SEMVER.test(m.version??'')) e.push('VERSION_INVALID');
  if(m.schemaVersion!==undefined&&!SEMVER.test(m.schemaVersion)) e.push('SCHEMA_VERSION_INVALID');
  if(!STATES.includes(m.status)) e.push('STATUS_INVALID');
  if(!Array.isArray(m.capabilities??[]) || (m.capabilities??[]).some(x=>typeof x!=='string'||!x.trim())) e.push('CAPABILITIES_INVALID');
  if(!Array.isArray(m.technologies??[]) || (m.technologies??[]).some(x=>typeof x!=='string'||!x.trim())) e.push('TECHNOLOGIES_INVALID');
  if(m.relationships!==undefined && !Array.isArray(m.relationships)) e.push('RELATIONSHIPS_INVALID');
  if(m.type==='visual'&&!['V1','V2','V3'].includes(m.visualLevel)) e.push('VISUAL_LEVEL_INVALID');
  if(m.type==='code' && m.delivery!==undefined && !['package','module','template','example'].includes(m.delivery)) e.push('DELIVERY_INVALID');
  if(m.type==='action' && m.permissions!==undefined && !['P1','P2','P3'].includes(m.permissions)) e.push('PERMISSION_INVALID');
  try{requiredSections(m.type,m.visualLevel);}catch{e.push('SECTION_TYPE_INVALID');}
  return e;
}
const ALLOWED={dependsOn:{from:['code','visual','action'],to:['code','visual','action']},implements:{from:['code','action'],to:['document']},illustrates:{from:['visual'],to:RESOURCE_TYPES},supersedes:{from:RESOURCE_TYPES,to:RESOURCE_TYPES},relatedTo:{from:RESOURCE_TYPES,to:RESOURCE_TYPES}};
/**
 * Validate relations and prohibit directed dependency/replacement cycles.
 * @param {Map<string,{meta:object}>} byId - Registry.
 * @returns {Array<{id:string,code:string}>} Diagnostics.
 */
export function validateRelationships(byId){
  const errors=[]; const graphs={dependsOn:new Map(),supersedes:new Map()};
  for(const [id,res] of byId){
    const seen=new Set(); const rels=res.meta.relationships??[];
    for(const rel of rels){
      if(!rel||!REL_TYPES.includes(rel.type)){errors.push({id,code:'REL_TYPE_INVALID'});continue;}
      if(typeof rel.target!=='string'||!byId.has(rel.target)){errors.push({id,code:'REL_TARGET_MISSING'});continue;}
      const key=rel.type+'|'+rel.target;
      if(seen.has(key)) errors.push({id,code:'REL_DUPLICATE'});seen.add(key);
      if(rel.target===id) errors.push({id,code:'REL_SELF'});
      const dest=byId.get(rel.target).meta,policy=ALLOWED[rel.type];
      if(!policy.from.includes(res.meta.type)||!policy.to.includes(dest.type)||rel.type==='supersedes'&&res.meta.type!==dest.type) errors.push({id,code:'REL_TYPE_MISMATCH'});
      if(graphs[rel.type]) {if(!graphs[rel.type].has(id)) graphs[rel.type].set(id,[]); graphs[rel.type].get(id).push(rel.target);}
    }
  }
  for(const [kind,graph] of Object.entries(graphs)){
    const visiting=new Set(),done=new Set();
    function walk(id){if(visiting.has(id)){errors.push({id,code:`REL_CYCLE_${kind}`});return;} if(done.has(id))return;visiting.add(id);for(const target of graph.get(id)??[])walk(target);visiting.delete(id);done.add(id);}
    for(const id of graph.keys())walk(id);
  }
  return errors;
}
