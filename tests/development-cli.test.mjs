import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {generateDevelopmentProject} from '../qualification/generator/generate.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function cli(args) {
  return spawnSync(process.execPath, [path.join(root, 'bin/devkit.mjs'), 'project', 'create', ...args],
    {cwd: root, encoding: 'utf8', shell: false, timeout: 30000});
}

test('development CLI is explicit, bounded and creates a preview-identical local project without keys', t => {
  const temporary = fs.mkdtempSync(path.join(root, 'generated/dev-cli-test-'));
  t.after(() => {
    assert.equal(path.dirname(temporary), path.join(root, 'generated'));
    assert.ok(path.basename(temporary).startsWith('dev-cli-test-'));
    fs.rmSync(temporary, {recursive: true, force: true});
  });
  const args = ['--name', 'local-app', '--out', temporary];
  assert.match(cli(args).stderr, /DEVELOPMENT_MODE_REQUIRED/);
  assert.match(cli([...args, '--development', '--out', path.dirname(root)]).stderr, /PATH_OUTSIDE_WORKSPACE/);
  const previewResult = cli([...args, '--development', '--dry-run']);
  assert.equal(previewResult.status, 0, previewResult.stderr);
  const preview = JSON.parse(previewResult.stdout);
  assert.equal(preview.usage, 'local-development');
  assert.equal(preview.publicationVerified, false);
  assert.deepEqual(fs.readdirSync(temporary), []);
  const actual = cli([...args, '--development']);
  assert.equal(actual.status, 0, actual.stderr);
  const result = JSON.parse(actual.stdout);
  assert.deepEqual(result.files, preview.files);
  const origin = JSON.parse(fs.readFileSync(path.join(result.directory, 'generation.json')));
  assert.equal(origin.usage, 'local-development');
  assert.equal(origin.sourceResourceId, 'local-electron-qualification');
  assert.equal(origin.publicationVerified, false);
  assert.equal(fs.readdirSync(temporary).length, 1);
  assert.match(cli([...args, '--development']).stderr, /EEXIST/);
  const linkedParent = path.join(temporary, 'link');
  fs.symlinkSync(result.directory, linkedParent, process.platform === 'win32' ? 'junction' : 'dir');
  try {
    assert.match(cli(['--development', '--name', 'linked-app', '--out', linkedParent]).stderr, /SYMLINK_FORBIDDEN/);
  } finally { fs.unlinkSync(linkedParent); }
  const forged = path.join(temporary, 'forged-source');
  fs.mkdirSync(path.join(forged, 'qualification/release'), {recursive: true});
  fs.writeFileSync(path.join(forged, 'qualification/release/review-package.candidate.json'), '{"humanApproval":true}');
  assert.throws(() => generateDevelopmentProject({root:forged, destinationParent:temporary, name:'forged-app'}), /MANIFEST_DIGEST_MISMATCH/);
  assert.equal(fs.existsSync(path.join(temporary, 'forged-app')), false);
});

test('local doctor separates development prerequisites from publication requirements', () => {
  const result = spawnSync(process.execPath, [path.join(root, 'bin/devkit.mjs'), 'doctor', 'development'],
    {cwd: root, encoding: 'utf8', shell: false, timeout: 30000});
  assert.equal(result.status, 0, result.stderr);
  const rows = JSON.parse(result.stdout);
  assert.ok(rows.some(row => row.component === 'electron-review-integrity' && row.status === 'VERIFIED'));
  assert.ok(rows.some(row => row.component === 'scope' && /Local development/.test(row.detail)));
  assert.ok(rows.every(row => row.component !== 'approved-electron-profile'));
});
