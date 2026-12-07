import fs from 'node:fs';import path from 'node:path';
/** Create one canonical, generated index entry. @param {object} r Wiki resource. @returns {string} Markdown row with reference metadata. */
export function resourceLine(r){const m=r.meta;return `- [${m.id}](${r.relative}) — ${m.summary} [${m.status}]`;}
/**
 * Compute deterministic functional/technological hierarchies. Max four index levels.
 * @param {Map<string,object>} registry - Validated resources.
 * @param {number} [splitThreshold=8] - Maximum entries before a single subindex split.
 * @returns {Map<string,string>} Generated relative Markdown paths and text.
 */
export function makeIndexes(registry,splitThreshold=8){
  const files=new Map();const resources=[...registry.values()].sort((a,b)=>a.meta.id.localeCompare(b.meta.id,'en'));
  const classifications={capabilities:new Map(),technologies:new Map(),types:new Map()};
  for(const r of resources){
    for(const c of r.meta.capabilities??[])insert(classifications.capabilities,c,r);
    for(const t of r.meta.technologies??[])insert(classifications.technologies,t,r);
    insert(classifications.types,r.meta.type,r);
  }
  function insert(map,key,r){if(!map.has(key))map.set(key,[]);map.get(key).push(r);}
  const toc=['# LOPSTA DevKit — Generated Index','','Canonical resources are stored exactly once in `wiki/`.','',...Object.keys(classifications).map(c=>`- [${c}](indexes/${c}/INDEX.md)`)];
  files.set('INDEX.md',toc.join('\n')+'\n');
  for(const [area,view] of Object.entries(classifications)){
    const areaLines=[`# ${area}`,''];
    for(const key of [...view.keys()].sort((a,b)=>a.localeCompare(b,'en'))){
      const safe=slug(key), entries=view.get(key);
      // Three navigation levels: root, area, topic. Large topics split at fourth level.
      const rel=`indexes/${area}/${safe}/INDEX.md`;areaLines.push(`- [${key}](${safe}/INDEX.md) — ${entries.length} resources`);
      const topicLines=[`# ${area}: ${key}`,''];
      if(entries.length>splitThreshold){
        const buckets=new Map();for(const r of entries){const tag=slug(r.meta.id.split('-').slice(1,3).join('-'))||'other';if(!buckets.has(tag))buckets.set(tag,[]);buckets.get(tag).push(r);}
        for(const tag of [...buckets.keys()].sort()){
          topicLines.push(`- [${tag}](${tag}.md) — ${buckets.get(tag).length} resources`);
          files.set(`indexes/${area}/${safe}/${tag}.md`,[`# ${key}: ${tag}`,'',...buckets.get(tag).map(r=>`- [${r.meta.id}](../../../${r.relative}) — ${r.meta.summary} [${r.meta.status}]`),''].join('\n'));
        }
      }else topicLines.push(...entries.map(r=>`- [${r.meta.id}](../../../${r.relative}) — ${r.meta.summary} [${r.meta.status}]`));
      files.set(rel,topicLines.join('\n')+'\n');
    }
    files.set(`indexes/${area}/INDEX.md`,areaLines.join('\n')+'\n');
  }
  return files;
}
/** Slugify a display-only index term without changing canonical IDs. @param {string} input Term. @returns {string} Filename-safe slug. */
export function slug(input){return String(input).normalize('NFKD').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'')||'other';}
/** Write or compare generated indexes. @param {string} root Wiki root. @param {Map<string,string>} indexes Generated content. @param {boolean} [check=false] Validate only. @returns {string[]} Changed paths. */
export function saveIndexes(root,indexes,check=false){const changed=[];for(const [rel,value] of indexes){const dest=path.join(root,rel);const same=fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===value;if(!same){changed.push(rel);if(!check){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,value);}}}return changed;}
