import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {verifyPublication} from '../publication/publication.mjs';
import {createInventory, verifyInventory} from '../release/inventory.mjs';

const templateDigest = '86f5e13da4000a3ad0166e583665ce1cc7b568e44a396a9a2c7abffea2208011';
const prefix = 'qualification/electron/';
const files = ['.gitignore', '.npmrc', 'index.html', 'package.json', 'package-lock.json',
  'scripts/dev-test.mjs', 'scripts/runtime-test.mjs', 'src/endpoints.js', 'src/main.js',
  'src/preload.js', 'src/renderer-url.js', 'src/renderer.jsx', 'tests/ipc.test.mjs',
  'tests/renderer-url.test.mjs', 'vendor/lopsta-electron-ipc-0.1.0.tgz',
  'vite.main.config.mjs', 'vite.preload.config.mjs', 'vite.renderer.config.mjs'];

function safeParent(directory) {
  const resolved = path.resolve(directory);
  let current = path.parse(resolved).root;
  for (const part of resolved.slice(current.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink()) throw new Error('LINK_FORBIDDEN');
  }
  if (!fs.statSync(resolved).isDirectory()) throw new Error('PARENT_DIRECTORY_REQUIRED');
  return resolved;
}

/**
 * Generate a standalone JavaScript Electron project from the one qualified template.
 * Verifies the signed publication and pinned template digest before any output write.
 * Copies only 18 explicitly selected source files, never build output or extra files.
 * Changes package/lock root names consistently; retains sample product name and UI.
 * Omits DevKit-specific check-stage/source-check helpers and writes standalone usage.
 * Creates a new child directory exclusively; never installs or executes dependencies.
 * Caller supplies externally protected policy and prevents concurrent store mutation.
 * Failure may leave incomplete output without generation.json; no automatic deletion.
 * @param {object} options Verified source and bounded project target configuration.
 * @param {string} options.publicationDirectory Completed signed publication directory.
 * @param {object} options.policy Independently protected publication verification policy.
 * @param {string} options.destinationParent Existing authorized output parent directory.
 * @param {string} options.name Lowercase npm/project name, 3-61 alphanumeric/hyphen characters.
 * @param {boolean} [options.dryRun=false] Verify and return output hashes without creating files.
 * @returns {object} Generated path and transformation evidence; not production approval.
 * @throws {Error} On invalid name, signature/digest mismatch, links, existing target or I/O.
 */
export function generateProject({publicationDirectory, policy, destinationParent, name, dryRun = false}) {
  validateInput(name, dryRun);
  const published = verifyPublication(publicationDirectory, policy);
  const inventoryBytes = fs.readFileSync(path.join(publicationDirectory, 'manifest.json'));
  return generateFromInventory({published, inventoryBytes, destinationParent, name, dryRun});
}

/**
 * Generate a local development candidate from the exact qualified workspace snapshot.
 * Requires no signer and does not fabricate a publication or normative approval.
 * Verifies all 42 inventory files and the pinned manifest before using the shared
 * generator transformation. Output provenance explicitly identifies development use.
 * No install/start, overwrite or automatic cleanup occurs; preview never writes.
 * Caller authorizes the target parent and prevents concurrent source mutation.
 * @param {object} options Local source and target configuration.
 * @param {string} options.root DevKit workspace containing the qualified inventory.
 * @param {string} options.destinationParent Existing authorized output parent.
 * @param {string} options.name Lowercase npm name accepted by the shared generator.
 * @param {boolean} [options.dryRun=false] Return verified output plan without writing.
 * @returns {object} Generated candidate or preview with local-development provenance.
 * @throws {Error} On missing/changed evidence, invalid input, links, existing target or I/O.
 */
export function generateDevelopmentProject({root, destinationParent, name, dryRun = false}) {
  validateInput(name, dryRun);
  const source = safeParent(root);
  const manifestPath = 'qualification/release/review-package.candidate.json';
  createInventory(source, [manifestPath]);
  const inventoryBytes = fs.readFileSync(path.join(source, manifestPath));
  verifyInventory(source, inventoryBytes, templateDigest);
  const published = {manifestSha256: templateDigest, payloadRoot: source,
    files: JSON.parse(inventoryBytes.toString('utf8')).files.map(file => file.path),
    resourceId: 'local-electron-qualification', version: '0.1.0', localDevelopment: true};
  return generateFromInventory({published, inventoryBytes, destinationParent, name, dryRun});
}

function validateInput(name, dryRun) {
  if (typeof dryRun !== 'boolean') throw new Error('DRY_RUN_BOOLEAN_REQUIRED');
  if (typeof name !== 'string' || !/^[a-z][a-z0-9-]{2,60}$/.test(name) || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(name)) {
    throw new Error('PROJECT_NAME_INVALID');
  }
}

function generateFromInventory({published, inventoryBytes, destinationParent, name, dryRun}) {
  if (published.manifestSha256 !== templateDigest) throw new Error('TEMPLATE_NOT_QUALIFIED');
  const authorized = new Set(published.files);
  const outputs = new Map();
  for (const file of files) {
    const sourcePath = prefix+file;
    if (!authorized.has(sourcePath)) throw new Error('TEMPLATE_FILE_NOT_AUTHORIZED:'+file);
    outputs.set(file, fs.readFileSync(path.join(published.payloadRoot, sourcePath)));
  }
  // Compare captured buffers to signed inventory, preventing unnoticed source drift.
  if (crypto.createHash('sha256').update(inventoryBytes).digest('hex') !== templateDigest) throw new Error('MANIFEST_CHANGED');
  const inventory = JSON.parse(inventoryBytes.toString('utf8'));
  for (const [file, bytes] of outputs) {
    const entry = inventory.files.find(item => item.path === prefix+file);
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== entry.sha256) throw new Error('SOURCE_CHANGED');
  }
  const pkg = JSON.parse(outputs.get('package.json').toString('utf8'));
  const lock = JSON.parse(outputs.get('package-lock.json').toString('utf8'));
  pkg.name = name;
  lock.name = name;
  lock.packages[''].name = name;
  outputs.set('package.json', Buffer.from(JSON.stringify(pkg, null, 2)+'\n'));
  outputs.set('package-lock.json', Buffer.from(JSON.stringify(lock, null, 2)+'\n'));
  outputs.set('README.md', Buffer.from(`# ${name}\n\n`+
    'Eigenständiger Electron/Forge/React/Redux/MUI-Kandidat mit originalem IPC-Paket.\n'+
    'Node >=22.13.0; qualifizierter Zielstand Windows x64.\n\n'+
    'Aus diesem Projektverzeichnis ausführen:\n\n```powershell\n'+
    'npm ci --include=optional --no-audit --no-fund\n'+
    'node node_modules/electron/install.js\nnpm test\nnpm run package\n'+
    'npm run test:runtime\nnode scripts/runtime-test.mjs --packaged\n'+
    'npm run make\nnode scripts/dev-test.mjs\nnpm start\n```\n\n'+
    'Das Beispiel behält ProductName und UI der Vorlage. Das ZIP ist kein Installer.\n'+
    'Kein DevKit-Nachbarverzeichnis erforderlich. Installation/Downloads benötigen\n'+
    'die Berechtigungen der jeweiligen Ausführungsumgebung.\n'+
    'generation.json bindet den Ursprung und die erzeugten Dateien; es ist keine\n'+
    (published.localDevelopment ? 'Freigabe einer eigenen Fachanwendung. Lokale Entwicklung ohne Signierer.\n' :
      'Freigabe einer eigenen Fachanwendung. Testsignaturen begründen keine Produktion.\n')+
    'Nach dem Entwicklungstest vor einem Built-Laufzeittest erneut package ausführen.\n'));
  const target = path.join(safeParent(destinationParent), name);
  try { fs.lstatSync(target); throw new Error('EEXIST: project target already exists'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const generated = [...outputs].map(([file, bytes]) =>
    ({path: file, sha256: crypto.createHash('sha256').update(bytes).digest('hex')}));
  const record = {status: 'generated-candidate', templateManifestSha256: templateDigest,
    ...(published.localDevelopment ? {usage: 'local-development', publicationVerified: false} : {}),
    sourceResourceId: published.resourceId, sourceVersion: published.version, name,
    transformations: ['package and lock root names', 'standalone README', 'omit DevKit-only helpers'],
    files: generated};
  if (dryRun) return {directory: target, ...record, status: 'generation-preview', dryRun: true};
  fs.mkdirSync(target);
  for (const [file, bytes] of outputs) {
    const output = path.join(target, file);
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, bytes, {flag: 'wx'});
  }
  fs.writeFileSync(path.join(target, 'generation.json'), JSON.stringify(record, null, 2)+'\n', {flag: 'wx'});
  return {directory: target, ...record};
}
