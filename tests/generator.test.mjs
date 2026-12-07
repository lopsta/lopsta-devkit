import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {generateProject} from '../qualification/generator/generate.mjs';
import {createTestPublication} from '../qualification/generator/test-publication.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('generator consumes signed real template, exports standalone sources and fails closed', t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'generator-test-'));
  t.after(() => {
    assert.equal(path.dirname(temporary), path.resolve(os.tmpdir()));
    assert.ok(path.basename(temporary).startsWith('generator-test-'));
    fs.rmSync(temporary, {recursive: true, force: true});
  });
  const publicationDirectory = path.join(temporary, 'publication');
  const policy = createTestPublication(root, publicationDirectory);
  const options = {publicationDirectory, policy, destinationParent: temporary, name: 'sample-app'};
  for (const name of ['../escape', 'C:/escape', 'con', 'nul', 'com1', 'AName', ['sample-app'], null, 123]) {
    assert.throws(() => generateProject({...options, name}), /PROJECT_NAME_INVALID/);
  }
  assert.throws(() => generateProject({...options, policy: {...policy, actor: 'intruder'}}), /POLICY_BINDING/);
  assert.equal(fs.existsSync(path.join(temporary, 'sample-app')), false);
  assert.throws(() => generateProject({...options, dryRun: 'true'}), /DRY_RUN_BOOLEAN/);
  const before = fs.readdirSync(temporary);
  const preview = generateProject({...options, dryRun: true});
  assert.equal(preview.status, 'generation-preview');
  assert.deepEqual(fs.readdirSync(temporary), before);
  assert.equal(fs.existsSync(preview.directory), false);
  const result = generateProject(options);
  assert.deepEqual(preview.files, result.files);
  assert.equal(result.files.length, 19);
  const pkg = JSON.parse(fs.readFileSync(path.join(result.directory, 'package.json')));
  const lock = JSON.parse(fs.readFileSync(path.join(result.directory, 'package-lock.json')));
  assert.equal(pkg.name, 'sample-app');
  assert.equal(lock.name, pkg.name);
  assert.equal(lock.packages[''].name, pkg.name);
  assert.equal(fs.existsSync(path.join(result.directory, 'scripts/check-stage.mjs')), false);
  assert.equal(fs.existsSync(path.join(result.directory, 'scripts/source-check.mjs')), false);
  assert.equal(fs.existsSync(path.join(result.directory, 'node_modules')), false);
  assert.equal(fs.existsSync(path.join(result.directory, 'generation.json')), true);
  for (const file of result.files.filter(file => /\.(mjs|js|jsx)$/.test(file.path))) {
    assert.doesNotMatch(fs.readFileSync(path.join(result.directory, file.path), 'utf8'), /\.\.\/\.\.\/\.\.\/vendor/);
  }
  assert.throws(() => generateProject(options), /EEXIST/);
  const secondParent = path.join(temporary, 'second');
  fs.mkdirSync(secondParent);
  const repeated = generateProject({...options, destinationParent: secondParent});
  assert.deepEqual(repeated.files, result.files);
  const link = path.join(temporary, 'linked-parent');
  fs.symlinkSync(secondParent, link, process.platform === 'win32' ? 'junction' : 'dir');
  try {
    assert.throws(() => generateProject({...options, destinationParent: link, name: 'linked-app'}), /LINK_FORBIDDEN/);
  } finally { fs.unlinkSync(link); }
  fs.appendFileSync(path.join(publicationDirectory, 'payload/qualification/electron/src/main.js'), '\n// changed');
  assert.throws(() => generateProject({...options, name: 'other-app'}), /INVENTORY_MISMATCH/);
  assert.equal(fs.existsSync(path.join(temporary, 'other-app')), false);
});
