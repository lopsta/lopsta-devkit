import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function digest(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function localFile(root, name) {
  if (typeof name !== 'string' || !name || name.includes('\\') || name.includes(':') ||
      name.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error('INVALID_RELATIVE_PATH');
  }
  let current = fs.realpathSync(root);
  for (const part of name.split('/')) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink()) throw new Error('LINK_FORBIDDEN');
  }
  if (!fs.statSync(current).isFile()) throw new Error('REGULAR_FILE_REQUIRED');
  return current;
}

/**
 * Inventory exact bytes of an explicit, sorted set of workspace files.
 * This is integrity evidence only; it neither authenticates a person nor grants release.
 * Rejects traversal, Windows alternate streams, symlinks/junctions and missing files.
 * Reads files synchronously and never changes them. Large artifacts consume memory.
 * @param {string} root Existing workspace directory, resolved to its real path.
 * @param {string[]} names Nonempty relative paths using forward slashes; duplicates rejected.
 * @returns {object} Candidate inventory with SHA-256 and byte size for every file.
 * @throws {Error} On invalid paths, duplicates or unreadable files.
 */
export function createInventory(root, names) {
  if (!Array.isArray(names) || !names.length || new Set(names).size !== names.length) {
    throw new Error('UNIQUE_NONEMPTY_FILES_REQUIRED');
  }
  const files = [...names].sort().map(name => {
    const bytes = fs.readFileSync(localFile(root, name));
    return {path: name, bytes: bytes.length, sha256: digest(bytes)};
  });
  return {format: 'electron-review-inventory-v1', status: 'candidate', humanApproval: false, files};
}

/**
 * Check inventory bytes against an independently retained digest and current files.
 * A matching hash proves byte integrity relative to that digest, never human identity,
 * test correctness, approval or permission. No commands from evidence are executed.
 * @param {string} root Workspace containing the inventoried files.
 * @param {Buffer} bytes Exact UTF-8 manifest bytes, including final newline if present.
 * @param {string} expectedDigest Lowercase SHA-256 retained separately by the reviewer.
 * @returns {object} INTEGRITY_VERIFIED result with file count and no normative approval.
 * @throws {Error} On digest mismatch, malformed inventory, changed or inaccessible files.
 */
export function verifyInventory(root, bytes, expectedDigest) {
  if (!/^[a-f0-9]{64}$/.test(expectedDigest ?? '') || digest(bytes) !== expectedDigest) {
    throw new Error('MANIFEST_DIGEST_MISMATCH');
  }
  const manifest = JSON.parse(bytes.toString('utf8'));
  if (manifest.format !== 'electron-review-inventory-v1' || manifest.status !== 'candidate' ||
      manifest.humanApproval !== false || !Array.isArray(manifest.files)) {
    throw new Error('INVALID_CANDIDATE_INVENTORY');
  }
  const current = createInventory(root, manifest.files.map(file => file.path));
  if (JSON.stringify(current) !== JSON.stringify(manifest)) throw new Error('FILE_INVENTORY_MISMATCH');
  return {status: 'INTEGRITY_VERIFIED', files: current.files.length, humanApproval: false};
}
