import fs from 'node:fs';
import crypto from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';

export async function sha256(file) {
  const hash = crypto.createHash('sha256');
  for await (const part of fs.createReadStream(file)) hash.update(part);
  return hash.digest('hex');
}

export async function retry(operation, {attempts = 8, retryDelayMs = 1000, log = console.log} = {}) {
  for (let attempt = 1; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      if (attempt >= attempts) throw error;
      const wait = Math.min(retryDelayMs * 2 ** (attempt - 1), 30000);
      log(`Download retry ${attempt}/${attempts - 1}: ${error.cause?.code ?? error.message}; waiting ${wait} ms`);
      await delay(wait);
    }
  }
}

// Only verified ranges are checkpoints; file length alone never proves completion.
export async function downloadModel({url, file, size, expected, chunk = 1024 * 1024,
  concurrency = 4, timeoutMs = 120000, attempts = 8, retryDelayMs = 1000, log = console.log}) {
  if (!Number.isSafeInteger(size) || size <= 0 || !/^[a-f0-9]{64}$/.test(expected)) throw new Error('MODEL_METADATA_INVALID');
  if (fs.existsSync(file)) {
    if (fs.statSync(file).size === size && await sha256(file) === expected) return;
    fs.renameSync(file, file + '.invalid-' + Date.now());
  }
  const partial = file + '.partial', checkpoint = partial + '.json';
  if (fs.existsSync(partial) && fs.statSync(partial).size === size && await sha256(partial) === expected) {
    fs.renameSync(partial, file);
    fs.rmSync(checkpoint, {force:true});
    return;
  }
  let state;
  try { state = JSON.parse(fs.readFileSync(checkpoint, 'utf8')); } catch {}
  if (state?.url !== url || state?.size !== size || state?.expected !== expected || state?.chunk !== chunk ||
      !state?.completed || typeof state.completed !== 'object' || Array.isArray(state.completed) ||
      !fs.existsSync(partial) || fs.statSync(partial).size !== size) {
    state = {url, size, expected, chunk, completed:{}};
  }
  const handle = await fs.promises.open(partial, fs.existsSync(partial) ? 'r+' : 'w+');
  try {
    await handle.truncate(size);
    const pending = [];
    let finished = 0;
    for (let index = 0; index < Math.ceil(size / chunk); index++) {
      const length = Math.min(chunk, size - index * chunk);
      if (state.completed[index]) {
        const buffer = Buffer.alloc(length);
        const {bytesRead} = await handle.read(buffer, 0, length, index * chunk);
        if (bytesRead === length && crypto.createHash('sha256').update(buffer).digest('hex') === state.completed[index]) {
          finished += length;
          continue;
        }
      }
      delete state.completed[index];
      pending.push(index);
    }
    function save() {
      fs.writeFileSync(checkpoint + '.tmp', JSON.stringify(state));
      fs.renameSync(checkpoint + '.tmp', checkpoint);
    }
    save();
    log(`Resuming ${Math.round(100 * finished / size)}% (${finished}/${size} verified bytes)`);
    let next = 0, stopped = false, lastLog = Date.now();
    async function worker() {
      try {
        while (!stopped && next < pending.length) {
          const index = pending[next++];
          const start = index * chunk, end = Math.min(start + chunk, size) - 1;
          const bytes = await retry(async () => {
            const response = await fetch(url, {headers:{Range:`bytes=${start}-${end}`, 'Accept-Encoding':'identity'}, signal:AbortSignal.timeout(timeoutMs)});
            if (response.status !== 206 || response.headers.get('content-range') !== `bytes ${start}-${end}/${size}`) {
              await response.body?.cancel();
              throw new Error(`RANGE_RESPONSE_INVALID:${response.status}:${start}-${end}`);
            }
            const buffer = Buffer.from(await response.arrayBuffer());
            if (buffer.length !== end - start + 1) throw new Error('RANGE_SIZE');
            return buffer;
          }, {attempts, retryDelayMs, log});
          let offset = 0;
          while (offset < bytes.length) {
            const {bytesWritten} = await handle.write(bytes, offset, bytes.length - offset, start + offset);
            if (!bytesWritten) throw new Error('MODEL_WRITE_FAILED');
            offset += bytesWritten;
          }
          await handle.sync();
          state.completed[index] = crypto.createHash('sha256').update(bytes).digest('hex');
          save();
          finished += bytes.length;
          if (Date.now() - lastLog >= 10000 || finished === size) {
            log(`${Math.round(100 * finished / size)}% (${finished}/${size} bytes)`);
            lastLog = Date.now();
          }
        }
      } catch (error) { stopped = true; throw error; }
    }
    const results = await Promise.allSettled(Array.from({length:concurrency}, () => worker()));
    const failed = results.find(result => result.status === 'rejected');
    if (failed) throw failed.reason;
  } finally { await handle.close(); }
  if (await sha256(partial) !== expected) {
    fs.rmSync(checkpoint, {force:true});
    throw new Error('MODEL_HASH_MISMATCH: checkpoint reset; run qmd:models again');
  }
  fs.renameSync(partial, file);
  fs.rmSync(checkpoint, {force:true});
}
