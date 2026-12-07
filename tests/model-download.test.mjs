import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import {downloadModel} from '../scripts/model-download.mjs';

async function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qmd-download-'));
  const bytes = Buffer.from('abcdefghijklmnop');
  const requests = [];
  const control = {failAt:null, wrongRange:false, failures:0};
  const server = http.createServer((req, res) => {
    const [, first, last] = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range);
    const start = Number(first), end = Number(last);
    requests.push(start);
    if (start === control.failAt || control.failures-- > 0) { res.writeHead(503).end(); return; }
    res.writeHead(206, {'Content-Range':`bytes ${control.wrongRange ? start + 1 : start}-${end}/${bytes.length}`});
    res.end(bytes.subarray(start, end + 1));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(dir, {recursive:true, force:true});
  });
  const options = {url:`http://127.0.0.1:${server.address().port}/model`, file:path.join(dir, 'model.gguf'),
    size:bytes.length, expected:crypto.createHash('sha256').update(bytes).digest('hex'),
    chunk:4, concurrency:1, attempts:1, retryDelayMs:0, log:()=>{}};
  return {options, bytes, requests, control};
}

test('interrupted downloads resume only missing ranges and publish after hash verification', async t => {
  const {options, bytes, requests, control} = await fixture(t);
  control.failAt = 8;
  await assert.rejects(downloadModel(options), /RANGE_RESPONSE_INVALID/);
  assert.equal(fs.existsSync(options.file), false);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(options.file + '.partial.json')).completed), ['0','1']);
  control.failAt = null;
  requests.length = 0;
  await downloadModel(options);
  assert.deepEqual(requests, [8,12]);
  assert.deepEqual(fs.readFileSync(options.file), bytes);
  assert.equal(fs.existsSync(options.file + '.partial.json'), false);
  requests.length = 0;
  await downloadModel(options);
  assert.deepEqual(requests, []);
});

test('corrupt checkpointed ranges are downloaded again', async t => {
  const {options, requests, control} = await fixture(t);
  control.failAt = 8;
  await assert.rejects(downloadModel(options));
  const fd = fs.openSync(options.file + '.partial', 'r+');
  fs.writeSync(fd, Buffer.from('xxxx'), 0, 4, 0);
  fs.closeSync(fd);
  control.failAt = null;
  requests.length = 0;
  await downloadModel(options);
  assert.deepEqual(requests, [0,8,12]);
});

test('preallocated legacy partial files are not mistaken for completed models', async t => {
  const {options, bytes, requests} = await fixture(t);
  fs.writeFileSync(options.file + '.partial', Buffer.alloc(bytes.length));
  await downloadModel(options);
  assert.deepEqual(requests, [0,4,8,12]);
  assert.deepEqual(fs.readFileSync(options.file), bytes);
});

test('wrong Content-Range is rejected even when response length matches', async t => {
  const {options, control} = await fixture(t);
  control.wrongRange = true;
  await assert.rejects(downloadModel(options), /RANGE_RESPONSE_INVALID/);
  assert.equal(fs.existsSync(options.file), false);
  assert.deepEqual(JSON.parse(fs.readFileSync(options.file + '.partial.json')).completed, {});
});

test('transient HTTP errors are retried', async t => {
  const {options, requests, control} = await fixture(t);
  control.failures = 1;
  await downloadModel({...options, attempts:2, concurrency:4});
  assert.equal(requests.filter(start => start === 0).length, 2);
  assert.equal(fs.existsSync(options.file), true);
});

test('incorrect final SHA-256 never publishes a model and resets checkpoints', async t => {
  const {options} = await fixture(t);
  await assert.rejects(downloadModel({...options, expected:'0'.repeat(64)}), /MODEL_HASH_MISMATCH/);
  assert.equal(fs.existsSync(options.file), false);
  assert.equal(fs.existsSync(options.file + '.partial.json'), false);
});

test('fully downloaded partial files are published without downloading again', async t => {
  const {options, bytes, requests} = await fixture(t);
  fs.writeFileSync(options.file + '.partial', bytes);
  await downloadModel(options);
  assert.deepEqual(requests, []);
  assert.deepEqual(fs.readFileSync(options.file), bytes);
});

test('corrupt published models are preserved separately and repaired', async t => {
  const {options, bytes} = await fixture(t);
  fs.writeFileSync(options.file, Buffer.alloc(bytes.length));
  await downloadModel(options);
  assert.deepEqual(fs.readFileSync(options.file), bytes);
  assert.equal(fs.readdirSync(path.dirname(options.file)).filter(name => name.includes('.invalid-')).length, 1);
});
