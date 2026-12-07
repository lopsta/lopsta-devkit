import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createInventory, verifyInventory} from './inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const output = 'qualification/release/review-package.candidate.json';
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const [mode, expected, ...extra] = process.argv.slice(2);
assert.equal(extra.length, 0, 'Unexpected arguments');
if (mode === 'verify') {
  console.log(JSON.stringify(verifyInventory(root, fs.readFileSync(path.join(root, output)), expected), null, 2));
} else if (mode === 'prepare' && expected === undefined) {
  const reportPath = 'evidence/electron-step3.json';
  const report = read(reportPath);
  assert.equal(report.status, 'candidate');
  assert.equal(report.humanApproval, false);
  assert.equal(report.technicalChecksPassed, true);
  assert.equal(report.platform, 'win32');
  assert.equal(report.arch, 'x64');
  const names = [reportPath, report.installation.evidence, report.review, report.rootChecks,
    report.artifacts, report.profile.path, 'references/kantoor/provenance.json',
    'docs/references/architecture-v0.14.md', 'docs/references/mvp01-spec-v0.4.md',
    'qualification/release/inventory.mjs', 'qualification/release/prepare.mjs',
    'qualification/release/inventory.test.mjs', 'qualification/release/README.md'];
  const required = ['unit', 'package', 'make', 'built', 'packaged', 'development', 'source'];
  assert.deepEqual(Object.keys(report.checks).sort(), required.sort());
  for (const [stage, check] of Object.entries(report.checks)) {
    // Validate paths before opening referenced JSON, including all ancestors.
    createInventory(root, [check.path]);
    const actual = read(check.path);
    assert.equal(check.exitCode, 0);
    assert.equal(actual.exitCode, 0);
    assert.equal(actual.error, null);
    assert.equal(actual.stage, stage);
    assert.equal(actual.startedAt, check.startedAt);
    assert.equal(actual.finishedAt, check.finishedAt);
    names.push(check.path);
  }
  // Validate every other referenced path before dereferencing report content.
  createInventory(root, names);
  const review = read(report.review);
  assert.equal(review.status, 'PASS');
  assert.equal(review.normativeApproval, false);
  assert.deepEqual(review.blockingFindings, []);
  assert.equal(typeof review.reviewer, 'string');
  assert.ok(review.reviewer.length > 0);
  assert.equal(report.installation.exitCode, 0);
  const artifacts = read(report.artifacts);
  const sources = createInventory(root, report.sourceFiles.map(file => file.path));
  for (const file of report.sourceFiles) {
    assert.equal(sources.files.find(item => item.path === file.path).sha256, file.sha256, file.path);
    names.push(file.path);
  }
  const pinned = createInventory(root, [report.profile.path, artifacts.zip]);
  assert.equal(pinned.files.find(file => file.path === report.profile.path).sha256, report.profile.sha256);
  assert.equal(pinned.files.find(file => file.path === artifacts.zip).sha256, artifacts.sha256);
  names.push(artifacts.zip);
  const manifest = createInventory(root, names);
  const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + '\n');
  // Exclusive creation: a later candidate must not silently replace this review target.
  fs.writeFileSync(path.join(root, output), bytes, {flag: 'wx'});
  console.log(JSON.stringify({path: output, sha256: hash(bytes), ...verifyInventory(root, bytes, hash(bytes))}, null, 2));
} else {
  throw new Error('Usage: node qualification/release/prepare.mjs prepare | verify <retained-sha256>');
}
