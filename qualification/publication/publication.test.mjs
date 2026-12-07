import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from './reference/trust.mjs';
import {createInventory} from '../release/inventory.mjs';
import {publishSnapshot, verifyPublication} from './publication.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'publication-test-'));
  t.after(() => {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('publication-test-'));
    fs.rmSync(root, {recursive: true, force: true});
  });
  const sourceRoot = path.join(root, 'source');
  fs.mkdirSync(sourceRoot);
  fs.writeFileSync(path.join(sourceRoot, 'sample.txt'), 'fixture evidence');
  const manifestBytes = Buffer.from(JSON.stringify(createInventory(sourceRoot, ['sample.txt'])));
  // Ephemeral test-only keys in memory; no production identity or key files.
  const {privateKey, publicKey} = crypto.generateKeyPairSync('ed25519');
  const policy = {actor: 'fixture-human', keyId: 'fixture-key', resourceId: 'fixture-resource',
    version: '0.1.0', manifestSha256: crypto.createHash('sha256').update(manifestBytes).digest('hex'),
    publicKeyPem: publicKey.export({format: 'pem', type: 'spki'})};
  const {publicKeyPem, ...subject} = policy;
  const decision = {format: 'electron-release-decision-v1', action: 'release',
    scope: 'windows-x64-qualification', ...subject};
  const receipt = {decision, signature: crypto.sign(null, Buffer.from(canonicalJson(decision)), privateKey).toString('base64')};
  return {sourceRoot, manifestBytes, receipt, policy, destination: path.join(root, 'published'), root, privateKey};
}

test('signed snapshot is independently consumable; published bytes and versions are immutable by convention', t => {
  const f = fixture(t);
  const result = publishSnapshot(f);
  assert.equal(result.status, 'PUBLICATION_VERIFIED');
  assert.deepEqual(result.files, ['sample.txt']);
  assert.equal(verifyPublication(f.destination, f.policy).resourceId, 'fixture-resource');
  assert.throws(() => publishSnapshot(f), /EEXIST/);
  fs.writeFileSync(path.join(f.destination, 'payload/sample.txt'), 'tampered');
  assert.throws(() => verifyPublication(f.destination, f.policy), /INVENTORY_MISMATCH/);
});

test('wrong signer, scope, version and unsigned consent fail before creating output', t => {
  const f = fixture(t);
  const wrongKey = crypto.generateKeyPairSync('ed25519').publicKey.export({format: 'pem', type: 'spki'});
  assert.throws(() => publishSnapshot({...f, policy: {...f.policy, publicKeyPem: wrongKey}}), /SIGNATURE_INVALID/);
  for (const field of ['actor', 'keyId', 'resourceId', 'version', 'manifestSha256']) {
    assert.throws(() => publishSnapshot({...f, policy: {...f.policy, [field]: 'other'}}), /POLICY_BINDING/);
  }
  assert.throws(() => publishSnapshot({...f, receipt: {...f.receipt, signature: ''}}), /SIGNATURE_FORMAT/);
  assert.throws(() => publishSnapshot({...f, receipt: {...f.receipt,
    decision: {...f.receipt.decision, scope: 'production'}}}), /DECISION_SCOPE/);
  assert.equal(fs.existsSync(f.destination), false);
});

test('source mutation and absent completion marker are rejected', t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.sourceRoot, 'sample.txt'), 'changed before copy');
  assert.throws(() => publishSnapshot(f), /INVENTORY_MISMATCH/);
  assert.equal(fs.existsSync(f.destination), false);
  fs.mkdirSync(f.destination);
  assert.throws(() => verifyPublication(f.destination, f.policy), /ENOENT/);
});

test('receipt or manifest mutation is detected by consumer', t => {
  const f = fixture(t);
  publishSnapshot(f);
  const receiptPath = path.join(f.destination, 'receipt.json');
  const receipt = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  receipt.decision.extra = 'not signed';
  fs.writeFileSync(receiptPath, JSON.stringify(receipt));
  assert.throws(() => verifyPublication(f.destination, f.policy), /SIGNATURE_INVALID/);
  fs.writeFileSync(receiptPath, JSON.stringify(f.receipt));
  fs.appendFileSync(path.join(f.destination, 'manifest.json'), ' ');
  assert.throws(() => verifyPublication(f.destination, f.policy), /MANIFEST_DIGEST_MISMATCH/);
});

test('canonical signing reference remains byte-identical to captured provenance', () => {
  const directory = path.dirname(fileURLToPath(import.meta.url));
  const provenance = JSON.parse(fs.readFileSync(path.join(directory, 'reference/provenance.json')));
  const digest = crypto.createHash('sha256').update(fs.readFileSync(path.join(directory, 'reference/trust.mjs'))).digest('hex');
  assert.equal(digest, provenance.sha256);
});

test('real 42-file review package can be staged and consumed with a test-only signer', t => {
  const f = fixture(t);
  f.sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  f.manifestBytes = fs.readFileSync(path.join(f.sourceRoot, 'qualification/release/review-package.candidate.json'));
  f.policy.manifestSha256 = crypto.createHash('sha256').update(f.manifestBytes).digest('hex');
  f.receipt.decision.manifestSha256 = f.policy.manifestSha256;
  f.receipt.signature = crypto.sign(null, Buffer.from(canonicalJson(f.receipt.decision)), f.privateKey).toString('base64');
  const result = publishSnapshot(f);
  assert.equal(result.files.length, 42);
  assert.equal(result.resourceId, 'fixture-resource');
  assert.equal(verifyPublication(f.destination, f.policy).status, 'PUBLICATION_VERIFIED');
});

test('junction publication parents are rejected without writing through them', t => {
  const f = fixture(t);
  const link = path.join(f.root, 'link');
  fs.symlinkSync(f.sourceRoot, link, process.platform === 'win32' ? 'junction' : 'dir');
  try {
    assert.throws(() => publishSnapshot({...f, destination: path.join(link, 'published')}), /LINK_FORBIDDEN/);
    assert.equal(fs.existsSync(path.join(f.sourceRoot, 'published')), false);
  } finally {
    fs.unlinkSync(link);
  }
});
