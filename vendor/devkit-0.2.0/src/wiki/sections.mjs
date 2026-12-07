/** Canonical section names. Generated indices address H2 sections by these stable keys. */
export const COMMON = {
  purpose: 'Zweck und Geltungsbereich',
  usage: 'Verwendung und Implementierung',
  constraints: 'Voraussetzungen und Einschränkungen',
  evidence: 'Referenzen und Nachweise'
};
/** Type-specific canonical headings (common headings are kept separately). */
export const EXTENSIONS = {
  document: {substance: 'Inhalt und Begründung'},
  code: {
    source: 'Kanonische Implementierung', api: 'Öffentliche API und JSDoc',
    examples: 'Beispiele und Fehlerverhalten', tests: 'Tests und Qualitätsnachweise'
  },
  action: {
    invocation: 'Aufruf und Parameter', results: 'Ausgaben und Fehler',
    permissions: 'Berechtigungen und Seiteneffekte', repeatability: 'Wiederholbarkeit und Dry-Run'
  },
  visual: {
    'visual-source': 'Darstellung und Herkunft', 'visual-limits': 'Aussagekraft und Grenzen',
    layout: 'Gestaltung und Viewports', interaction: 'Zustände und Interaktionen',
    component: 'Ausführbare Komponente', 'visual-tests': 'API und Testnachweise'
  }
};
/**
 * Return required canonical H2 section keys and titles for a resource.
 * @param {'document'|'code'|'action'|'visual'} type - Resource category.
 * @param {'V1'|'V2'|'V3'} [visualLevel] - Applicable visual quality level.
 * @returns {Record<string,string>} Stable key to German heading map.
 */
export function requiredSections(type, visualLevel='V1') {
  if (!EXTENSIONS[type]) throw new Error(`Unknown resource type: ${type}`);
  const extra = {...EXTENSIONS[type]};
  if (type === 'visual') {
    if (visualLevel === 'V1') for (const k of ['layout','interaction','component','visual-tests']) delete extra[k];
    else if (visualLevel === 'V2') for (const k of ['component','visual-tests']) delete extra[k];
    else if (visualLevel !== 'V3') throw new Error('Unknown visualLevel');
  }
  return {...COMMON, ...extra};
}
/**
 * Parse top-level H2 Markdown headings, excluding fenced code blocks.
 * @param {string} body - Markdown body without frontmatter.
 * @returns {Array<{title:string,content:string,start:number}>} Ordered sections including duplicate H2 headings.
 */
export function parseSections(body) {
  const lines = body.split(/\r?\n/); let fence=null, begin=-1, title=''; const out=[];
  const emit=(end)=>{if(begin>=0) out.push({title,content:lines.slice(begin+1,end).join('\n').trim(),start:begin+1});};
  for(let i=0;i<lines.length;i++){
    const l=lines[i]; const match=l.match(/^\s{0,3}(`{3,}|~{3,})/);
    if(match){if(!fence) fence={char:match[1][0],size:match[1].length}; else if(match[1][0]===fence.char && match[1].length>=fence.size) fence=null; continue;}
    if(fence) continue;
    const heading=l.match(/^\s{0,3}##\s+(.+?)\s*#*\s*$/);
    if(heading){emit(i);begin=i;title=heading[1].trim();}
  }
  emit(lines.length);return out;
}
/**
 * Validate canonical headings; optionally verify placeholders are gone.
 * @param {string} body - Markdown body.
 * @param {object} meta - Resource frontmatter.
 * @param {'structure'|'complete'} [level='structure'] - Validation strictness.
 * @returns {string[]} Diagnostic codes.
 */
export function validateSections(body,meta,level='structure') {
  const ss=parseSections(body), req=requiredSections(meta.type,meta.visualLevel); const errors=[];
  for(const [key,title] of Object.entries(req)) {
    const matches=ss.filter(x=>x.title===title);
    if(matches.length!==1) errors.push(matches.length===0?`SECTION_MISSING:${key}`:`SECTION_DUPLICATE:${key}`);
    else if(level==='complete' && (!matches[0].content || /\bTODO\b|\bTBD\b|\[Ausfüllen\]/i.test(matches[0].content) || /^(?:\s|\.|…|<!--.*?-->)+$/s.test(matches[0].content))) errors.push(`SECTION_INCOMPLETE:${key}`);
  }
  return errors;
}
/**
 * Return exactly the named section of a resource.
 * @param {string} body - Markdown content without frontmatter.
 * @param {object} meta - Resource metadata.
 * @param {string} key - Stable section key.
 * @returns {string} Requested section only.
 */
export function getSection(body,meta,key){
  const name=requiredSections(meta.type,meta.visualLevel)[key];
  if(!name) throw new Error(`Unknown section key: ${key}`);
  const found=parseSections(body).filter(x=>x.title===name);
  if(found.length!==1) throw new Error(`Section unavailable or ambiguous: ${key}`);
  return found[0].content;
}
