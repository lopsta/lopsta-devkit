import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectJavaScript, loadAstParser} from '../vendor/devkit-0.2.0/src/docs/api.mjs';

// Documentation-only derivation: explicit source roots, no dependency/build trees.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = ['src', 'vendor/devkit-0.2.0/src', 'qualification/release/inventory.mjs',
  'qualification/publication/publication.mjs', 'qualification/publication/reference/trust.mjs',
  'qualification/generator/generate.mjs', 'qualification/generator/test-publication.mjs',
  'qualification/electron/src', 'scripts/model-download.mjs', 'references/kantoor/src'];
const files = [];
/** Collect only explicitly scoped JavaScript source files in deterministic order.
 * @param {string} relative Workspace-relative source path.
 * @returns {void} Appends eligible paths to the local file inventory.
 */
function collect(relative) {
  const absolute = path.join(root, relative);
  const stat = fs.lstatSync(absolute);
  if (stat.isSymbolicLink()) throw new Error('SOURCE_LINK_FORBIDDEN');
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(absolute).sort()) collect(relative+'/'+name);
  } else if (/\.(?:mjs|cjs|js|jsx)$/.test(relative)) files.push(relative);
}
sources.forEach(collect);
const ts = loadAstParser();
const lines = ['# JavaScript-API-Referenz', '',
  'Aus JavaScript-AST und Quell-JSDoc abgeleitete Referenz. Neu erzeugen: `node docs__neu/generate-api.mjs`.', '',
  'Der Umfang umfasst Root-Module, eingebundenen DevKit-Kern, Inventar, Publication, Generator, Modell-Download, Electron-Integration und Referenz-Snapshot. Drittanbieterpakete und das unverändert übernommene IPC-Tarball werden nicht als eigene DevKit-API dupliziert. Die Integrationsgrenze des IPC beschreibt die Architektur.', '',
  'Parameter, Rückgaben, Fehler und Seiteneffekte stehen in den unverändert übernommenen JSDoc-Verträgen. Fehlende Angaben im Quellvertrag werden nicht erfunden. Module ohne statische ES-Exporte können Einstiegspunkte oder CommonJS-Module sein. Die Erschließungsdiagnosen sind keine Freigabe.', '', '## Module', ''];
lines.splice(lines.length - 2, 0, 'Anwendungsbeispiele und Verhaltenserläuterungen für Exporte ohne vollständiges Quell-JSDoc: [API-Ergänzungen](api-ergaenzungen.md).', '');
for (const file of files) lines.push('- ['+file+'](../'+file+')');
let exportCount = 0;
const findings = [];
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const inspected = inspectJavaScript(source, file, ts);
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const nodes = new Map();
  /** Index AST nodes by the source line used by the canonical export inspector.
   * @param {object} node Compiler AST node.
   * @returns {void} Records documentation-bearing nodes and visits descendants.
   */
  function visit(node) {
    const line = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line+1;
    if (node.jsDoc?.length) nodes.set(line, node);
    ts.forEachChild(node, visit);
  }
  ts.forEachChild(ast, visit);
  lines.push('', '## '+file, '', 'Quelle: ['+file+'](../'+file+').', '');
  if (!inspected.exports.length) lines.push('Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.', '');
  for (const entry of inspected.exports) {
    exportCount++;
    lines.push('### '+entry.name, '', 'Art: `'+entry.kind+'`; Quellzeile: '+entry.line+'.', '');
    if (entry.params) lines.push('Parameterbindung aus AST: `'+entry.name+'('+entry.params.join(', ')+')`.', '');
    const node = nodes.get(entry.line);
    const doc = node?.jsDoc?.at(-1);
    if (doc) lines.push('```javascript', source.slice(doc.pos, doc.end).trim(), '```', '');
    else if (entry.description) lines.push(entry.description, '');
    else lines.push('Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.', '');
  }
  if (inspected.errors.length) {
    lines.push('Erschließungsdiagnosen:', '', ...inspected.errors.map(value => '- `'+value+'`'), '');
    findings.push(...inspected.errors);
  }
}
lines.push('## Erfassungsumfang', '', files.length+' Quelldateien; '+exportCount+' Export-/Member-Einträge; '+findings.length+' Erschließungsdiagnosen.', '');
fs.writeFileSync(path.join(root, 'docs__neu/api-referenz.md'), lines.join('\n')+'\n');
console.log(JSON.stringify({files: files.length, exports: exportCount, diagnostics: findings}, null, 2));
