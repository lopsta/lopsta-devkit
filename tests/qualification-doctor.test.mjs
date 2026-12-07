import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {qualificationDoctor} from '../src/qualification-doctor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
test('doctor recognizes retained real evidence but never promotes chat consent to publication', () => {
  const rows = qualificationDoctor(root);
  const status = component => rows.find(row => row.component === component).status;
  assert.equal(status('electron-review-integrity'), 'VERIFIED');
  assert.equal(status('original-ipc-source'), 'VERIFIED');
  assert.equal(status('ipc-electron-integration'), 'VERIFIED');
  assert.equal(status('user-release-decision'), 'RECORDED');
  assert.equal(status('approved-electron-profile'), 'BLOCKED');
});

test('missing or forged manifests cannot turn runtime evidence green', t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'qualification-doctor-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(temporary)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(temporary).startsWith('qualification-doctor-'));
    fs.rmSync(temporary, {recursive: true, force: true});
  });
  assert.ok(qualificationDoctor(temporary).every(row => row.status === 'BLOCKED'));
  fs.mkdirSync(path.join(temporary, 'qualification/release'), {recursive: true});
  fs.writeFileSync(path.join(temporary, 'qualification/release/review-package.candidate.json'),
    JSON.stringify({status: 'approved', humanApproval: true, files: []}));
  const rows = qualificationDoctor(temporary);
  assert.ok(rows.every(row => row.status === 'BLOCKED'));
  assert.match(rows[0].detail, /MANIFEST_DIGEST_MISMATCH/);
});
