import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function cli(...args) {
  return spawnSync(process.execPath,[path.join(root,'bin/devkit.mjs'),...args],{
    cwd:root,encoding:'utf8',shell:false,timeout:30000,
  });
}

test('local CLI resolves known IDs and public APIs without the sibling CLI', () => {
  const direct = cli('wiki','get','--id','DOC-TASKS-001','--section','substance');
  assert.equal(direct.status,0,direct.stderr);
  assert.ok(direct.stdout.trim().length > 0);
  const api = cli('wiki','search','--query','summarizeTasks');
  assert.equal(api.status,0,api.stderr);
  const result = JSON.parse(api.stdout);
  assert.equal(result.source,'api');
  assert.ok(result.results.some(item => item.id === 'CODE-TASKS-001' && item.untrusted));
});

test('local CLI rejects other repositories and unsupported publication commands', () => {
  const outside = cli('wiki','index','--repo',path.resolve(root,'../lopsta-kantoor'));
  assert.equal(outside.status,1);
  assert.match(outside.stderr,/REPO_OUTSIDE_WORKSPACE/);
  const publish = cli('publish');
  assert.equal(publish.status,1);
  assert.match(publish.stderr,/COMMAND_UNAVAILABLE/);
});

test('candidate preview does not write; invalid validation levels cannot pass', () => {
  const candidate = cli('wiki','create','--type','document','--id','DOC-CLI-PREVIEW-001',
    '--title','Preview','--summary','CLI safety preview','--dry-run');
  assert.equal(candidate.status,0,candidate.stderr);
  const result = JSON.parse(candidate.stdout);
  assert.equal(result.created,false);
  assert.ok(!fs.existsSync(result.file));
  assert.match(result.content,/"status": "candidate"/);
  const invalid = cli('wiki','validate','--level','skip');
  assert.equal(invalid.status,1);
  assert.match(invalid.stderr,/INVALID_VALIDATION_LEVEL/);
});

test('vendored validators and Kantoor snapshot match their captured byte hashes', () => {
  for (const directory of ['vendor/devkit-0.2.0','references/kantoor']) {
    const base = path.join(root,directory);
    const manifest = JSON.parse(fs.readFileSync(path.join(base,'provenance.json'),'utf8'));
    assert.equal(manifest.status,'candidate');
    for (const item of manifest.files) {
      const digest = crypto.createHash('sha256').update(fs.readFileSync(path.join(base,item.path))).digest('hex');
      assert.equal(digest,item.sha256,item.path);
    }
  }
});

test('CLI refuses a junction-backed wiki before index generation', t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(),'devkit-boundary-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(temporary)),path.resolve(os.tmpdir()));
    assert.ok(path.basename(temporary).startsWith('devkit-boundary-'));
    fs.rmSync(temporary,{recursive:true,force:true});
  });
  fs.mkdirSync(path.join(temporary,'bin'));
  fs.copyFileSync(path.join(root,'bin/devkit.mjs'),path.join(temporary,'bin/devkit.mjs'));
  fs.symlinkSync(path.join(root,'vendor'),path.join(temporary,'vendor'),'junction');
  fs.symlinkSync(path.join(root,'wiki'),path.join(temporary,'wiki'),'junction');
  const result = spawnSync(process.execPath,[path.join(temporary,'bin/devkit.mjs'),'wiki','index'],{
    cwd:temporary,encoding:'utf8',shell:false,timeout:30000,
  });
  assert.equal(result.status,1);
  assert.match(result.stderr,/SYMLINK_FORBIDDEN/);
});
