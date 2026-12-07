/**
 * Parse the restricted, non-executable YAML 1.2 frontmatter accepted by the Wiki.
 * JSON-flow objects are accepted unchanged. Conventional mappings, nested mappings,
 * scalar sequences, quoted strings, booleans and numbers are supported. Anchors,
 * tags, block scalars, implicit dates and complex keys are deliberately rejected.
 * This is an intentionally restricted dialect, NOT a full YAML implementation.
 * @param {string} markdown - Complete Markdown including frontmatter delimiters.
 * @returns {{meta:object,body:string}} Parsed metadata and Markdown body.
 * @throws {Error} On malformed or unsupported YAML or missing delimiters.
 */
export function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error('FRONTMATTER_MISSING');
  let meta;
  try { meta = JSON.parse(match[1]); }
  catch { meta = parseRestrictedYaml(match[1]); }
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw new Error('FRONTMATTER_OBJECT_REQUIRED');
  return {meta, body: markdown.slice(match[0].length)};
}

/**
 * Read an intentionally bounded YAML mapping grammar without executing arbitrary
 * constructors, aliases, tags or commands. Duplicate keys are always rejected.
 * @param {string} source - Frontmatter source without delimiters.
 * @returns {object} Parsed mapping.
 */
export function parseRestrictedYaml(source) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const entries = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    if (raw.includes('\t')) throw new Error(`YAML_TABS_NOT_ALLOWED:${i + 1}`);
    const indent = raw.length - raw.trimStart().length;
    if (indent % 2 !== 0) throw new Error(`YAML_INDENT_INVALID:${i + 1}`);
    entries.push({indent, text: raw.trim(), line: i + 1});
  }
  let cursor = 0;
  const scalar = (value, line) => {
    const v = value.trim();
    if (v === '') return null;
    if (/^(?:!!|!|&|\*|\||>)/.test(v)) throw new Error(`YAML_UNSUPPORTED_FEATURE:${line}`);
    if (v.startsWith('"')) {
      try { const result = JSON.parse(v); if (typeof result !== 'string') throw new Error(); return result; }
      catch { throw new Error(`YAML_QUOTED_STRING_INVALID:${line}`); }
    }
    if (v.startsWith("'")) {
      if (!v.endsWith("'") || v.length < 2) throw new Error(`YAML_QUOTED_STRING_INVALID:${line}`);
      return v.slice(1, -1).replace(/''/g, "'");
    }
    if (v.startsWith('[') || v.startsWith('{')) {
      try { return JSON.parse(v); } catch { throw new Error(`YAML_FLOW_INVALID:${line}`); }
    }
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v === 'null' || v === '~') return null;
    if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)) return Number(v);
    if (/^[\[\]{}]/.test(v)) throw new Error(`YAML_UNSUPPORTED_FEATURE:${line}`);
    return v.replace(/\s+#.*$/, '');
  };
  function block(level) {
    if (cursor >= entries.length) throw new Error('YAML_EMPTY_BLOCK');
    const asArray = entries[cursor].text.startsWith('- ');
    const result = asArray ? [] : {};
    while (cursor < entries.length) {
      const item = entries[cursor];
      if (item.indent < level) break;
      if (item.indent !== level) throw new Error(`YAML_INDENT_INVALID:${item.line}`);
      if (asArray) {
        if (!item.text.startsWith('- ')) throw new Error(`YAML_SEQUENCE_EXPECTED:${item.line}`);
        const v = item.text.slice(2).trim(); cursor++;
        if (v === '') {
          if (cursor >= entries.length || entries[cursor].indent <= level) throw new Error(`YAML_NESTED_BLOCK_EXPECTED:${item.line}`);
          result.push(block(entries[cursor].indent));
        } else if (/^[A-Za-z][\w-]*:\s*/.test(v)) {
          // A compact mapping entry, optionally followed by siblings indented two spaces.
          const colon = v.indexOf(':'); const key = v.slice(0, colon); const rawValue = v.slice(colon + 1).trim();
          const object = {[key]: scalar(rawValue, item.line)};
          if (cursor < entries.length && entries[cursor].indent > level) {
            const extra = block(entries[cursor].indent);
            if (!extra || Array.isArray(extra)) throw new Error(`YAML_MAPPING_EXPECTED:${item.line}`);
            for (const [k, val] of Object.entries(extra)) {
              if (Object.hasOwn(object, k)) throw new Error(`YAML_DUPLICATE_KEY:${k}`);
              object[k] = val;
            }
          }
          result.push(object);
        } else {
          result.push(scalar(v, item.line));
          if (cursor < entries.length && entries[cursor].indent > level) throw new Error(`YAML_UNEXPECTED_CHILD:${item.line}`);
        }
      } else {
        if (item.text.startsWith('- ')) throw new Error(`YAML_MAPPING_EXPECTED:${item.line}`);
        const found = item.text.match(/^([A-Za-z][A-Za-z0-9_-]*):(?:\s+(.*))?$/);
        if (!found) throw new Error(`YAML_KEY_INVALID:${item.line}`);
        const [, key, rawValue = ''] = found;
        if (Object.hasOwn(result, key)) throw new Error(`YAML_DUPLICATE_KEY:${key}`);
        cursor++;
        if (!rawValue.trim() && cursor < entries.length && entries[cursor].indent > level) result[key] = block(entries[cursor].indent);
        else result[key] = scalar(rawValue, item.line);
      }
    }
    return result;
  }
  if (!entries.length) throw new Error('YAML_EMPTY');
  if (entries[0].indent !== 0) throw new Error('YAML_ROOT_INDENT');
  const meta = block(0);
  if (cursor !== entries.length) throw new Error('YAML_UNCONSUMED_INPUT');
  return meta;
}

/**
 * Serialize frontmatter to the supported YAML-1.2 JSON-flow representation.
 * @param {object} meta - Machine-readable metadata.
 * @param {string} body - Markdown body.
 * @returns {string} Full resource file.
 */
export function writeFrontmatter(meta, body) {
  return `---\n${JSON.stringify(meta, null, 2)}\n---\n\n${body.trim()}\n`;
}
