import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {canonicalJson} from './reference/trust.mjs';
import {verifyInventory} from '../release/inventory.mjs';

function existingDirectory(directory) {
  const absolute = path.resolve(directory);
  let current = path.parse(absolute).root;
  for (const part of absolute.slice(current.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink()) throw new Error('LINK_FORBIDDEN');
  }
  if (!fs.statSync(absolute).isDirectory()) throw new Error('DIRECTORY_REQUIRED');
  return absolute;
}

function metadata(directory, name) {
  const file = path.join(directory, name);
  if (fs.lstatSync(file).isSymbolicLink() || !fs.statSync(file).isFile()) throw new Error('REGULAR_METADATA_REQUIRED');
  return fs.readFileSync(file);
}

function verifyDecision(receipt, policy) {
  if (!policy || !receipt || !receipt.decision) throw new Error('TRUST_POLICY_REQUIRED');
  const decision = receipt.decision;
  if (decision.format !== 'electron-release-decision-v1' || decision.action !== 'release' ||
      decision.scope !== 'windows-x64-qualification') throw new Error('DECISION_SCOPE_INVALID');
  for (const name of ['actor', 'keyId', 'resourceId', 'version', 'manifestSha256']) {
    if (typeof policy[name] !== 'string' || !policy[name] || decision[name] !== policy[name]) {
      throw new Error('POLICY_BINDING_MISMATCH:'+name);
    }
  }
  if (!/^[a-f0-9]{64}$/.test(decision.manifestSha256)) throw new Error('INVALID_MANIFEST_DIGEST');
  const key = crypto.createPublicKey(policy.publicKeyPem);
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('ED25519_REQUIRED');
  if (typeof receipt.signature !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(receipt.signature)) {
    throw new Error('SIGNATURE_FORMAT_INVALID');
  }
  if (!crypto.verify(null, Buffer.from(canonicalJson(decision)), key, Buffer.from(receipt.signature, 'base64'))) {
    throw new Error('SIGNATURE_INVALID');
  }
  return decision;
}

/**
 * Copy a signed, byte-bound inventory into a new publication directory.
 * Intended for a separately deployed trusted host, not direct agent authorization.
 * The host must authenticate the signer, protect policy/key mappings and storage,
 * and check required reviews/tests before permitting an external release signature.
 * Source commands are never executed. Candidate resource status is never changed.
 * Writes only a new child of an existing parent; never replaces a publication.
 * Writes receipt.json last as the completion marker. Failure can leave an incomplete
 * directory which consumers reject; no automatic deletion or OS durability promise.
 * @param {object} options Source, signed receipt, trusted policy and new target.
 * @param {string} options.sourceRoot Workspace containing inventoried files.
 * @param {Buffer} options.manifestBytes Exact previously reviewed inventory bytes.
 * @param {object} options.receipt Object with decision and base64 Ed25519 signature.
 * @param {object} options.policy Externally protected actor, keyId, resourceId, version,
 * manifestSha256 and publicKeyPem; never load it from the candidate itself.
 * @param {string} options.destination Nonexistent directory beneath an existing parent.
 * @returns {object} Cryptographically verified publication result from the consumer.
 * @throws {Error} On policy/signature/hash mismatch, links, existing target or I/O error.
 */
export function publishSnapshot(options) {
  const {sourceRoot, manifestBytes, receipt, policy, destination} = options;
  // Freeze plain JSON inputs before filesystem work or callbacks can alter them.
  const savedReceipt = JSON.parse(JSON.stringify(receipt));
  const savedPolicy = JSON.parse(JSON.stringify(policy));
  const bytes = Buffer.from(manifestBytes);
  const decision = verifyDecision(savedReceipt, savedPolicy);
  const source = existingDirectory(sourceRoot);
  verifyInventory(source, bytes, decision.manifestSha256);
  const target = path.resolve(destination);
  existingDirectory(path.dirname(target));
  fs.mkdirSync(target); // exclusive: existing versions and symlink targets fail
  const payload = path.join(target, 'payload');
  fs.mkdirSync(payload);
  const manifest = JSON.parse(bytes.toString('utf8'));
  for (const file of manifest.files) {
    const output = path.join(payload, file.path);
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.copyFileSync(path.join(source, file.path), output, fs.constants.COPYFILE_EXCL);
  }
  verifyInventory(payload, bytes, decision.manifestSha256);
  fs.writeFileSync(path.join(target, 'manifest.json'), bytes, {flag: 'wx'});
  fs.writeFileSync(path.join(target, 'receipt.json'), JSON.stringify(savedReceipt, null, 2)+'\n', {flag: 'wx'});
  return verifyPublication(target, savedPolicy);
}

/**
 * Verify a completed publication before a generator consumes any payload files.
 * Checks the externally selected signer/resource/version/digest, signature and every
 * inventoried byte. It does not execute, install or generate an app. Extra payload
 * files are not authorized: consumers must use only returned file paths.
 * Caller must prevent concurrent mutation; these local checks are not an OS boundary.
 * @param {string} directory Publication directory containing manifest, receipt, payload.
 * @param {object} policy Protected expected actor, keyId, resourceId, version,
 * manifestSha256 and publicKeyPem supplied by the deployment host.
 * @returns {object} PUBLICATION_VERIFIED, bound subject and explicit payload file list.
 * This is a cryptographic result, not an assertion of externally authenticated identity.
 * @throws {Error} On absent completion marker, invalid signature, links or changed files.
 */
export function verifyPublication(directory, policy) {
  const root = existingDirectory(directory);
  const receipt = JSON.parse(metadata(root, 'receipt.json').toString('utf8'));
  const decision = verifyDecision(receipt, policy);
  const bytes = metadata(root, 'manifest.json');
  const payload = existingDirectory(path.join(root, 'payload'));
  verifyInventory(payload, bytes, decision.manifestSha256);
  return {status: 'PUBLICATION_VERIFIED', resourceId: decision.resourceId,
    version: decision.version, manifestSha256: decision.manifestSha256,
    scope: decision.scope, payloadRoot: payload,
    files: JSON.parse(bytes.toString('utf8')).files.map(file => file.path)};
}
