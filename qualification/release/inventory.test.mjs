import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createInventory, verifyInventory} from './inventory.mjs';

test('byte changes and forged inventories fail against the retained digest', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'electron-inventory-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.writeFileSync(path.join(root, 'proof.json'), '{"exitCode":0}');
  const manifest = createInventory(root, ['proof.json']);
  const bytes = Buffer.from(JSON.stringify(manifest));
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(verifyInventory(root, bytes, sha).status, 'INTEGRITY_VERIFIED');
  assert.equal(verifyInventory(root, bytes, sha).humanApproval, false);
  assert.throws(() => verifyInventory(root, bytes, undefined), /DIGEST/);
  const forged = Buffer.from(JSON.stringify({...manifest, humanApproval: true}));
  assert.throws(() => verifyInventory(root, forged, sha), /DIGEST/);
  assert.throws(() => verifyInventory(root, forged, crypto.createHash('sha256').update(forged).digest('hex')), /INVALID_CANDIDATE/);
  fs.writeFileSync(path.join(root, 'proof.json'), '{"exitCode":1}');
  assert.throws(() => verifyInventory(root, bytes, sha), /INVENTORY_MISMATCH/);
  fs.unlinkSync(path.join(root, 'proof.json'));
  assert.throws(() => verifyInventory(root, bytes, sha), /ENOENT/);
});

test('inventory rejects traversal, alternate streams, duplicate paths and junctions', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'electron-boundary-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'real'));
  fs.writeFileSync(path.join(root, 'real', 'file'), 'proof');
  for (const name of ['../file', '/file', 'C:/file', 'file:stream', 'real\\file', 'real//file']) {
    assert.throws(() => createInventory(root, [name]), /INVALID_RELATIVE_PATH/);
  }
  assert.throws(() => createInventory(root, []), /NONEMPTY/);
  assert.throws(() => createInventory(root, ['real/file', 'real/file']), /UNIQUE/);
  fs.symlinkSync(path.join(root, 'real'), path.join(root, 'link'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => createInventory(root, ['link/file']), /LINK_FORBIDDEN/);
  fs.unlinkSync(path.join(root, 'link'));
});
