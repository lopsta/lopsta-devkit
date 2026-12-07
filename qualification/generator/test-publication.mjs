import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {canonicalJson} from '../publication/reference/trust.mjs';
import {publishSnapshot} from '../publication/publication.mjs';

/**
 * Create an explicitly test-only publication of the real qualified inventory.
 * Ephemeral private key remains in memory; no production identity is asserted.
 * @param {string} root DevKit root containing the unchanged review inventory.
 * @param {string} destination New publication directory under an existing test parent.
 * @returns {object} Test-only public policy; caller must never install it as production trust.
 * @throws {Error} On missing/changed evidence, existing destination or copy failure.
 */
export function createTestPublication(root, destination) {
  const manifestBytes = fs.readFileSync(path.join(root, 'qualification/release/review-package.candidate.json'));
  const {privateKey, publicKey} = crypto.generateKeyPairSync('ed25519');
  const subject = {actor: 'fixture-human', keyId: 'fixture-key', resourceId: 'fixture-resource',
    version: '0.1.0', manifestSha256: crypto.createHash('sha256').update(manifestBytes).digest('hex')};
  const decision = {format: 'electron-release-decision-v1', action: 'release', scope: 'windows-x64-qualification', ...subject};
  const policy = {...subject, publicKeyPem: publicKey.export({format: 'pem', type: 'spki'})};
  const receipt = {decision, signature: crypto.sign(null, Buffer.from(canonicalJson(decision)), privateKey).toString('base64')};
  publishSnapshot({sourceRoot: root, manifestBytes, receipt, policy, destination});
  return policy;
}
