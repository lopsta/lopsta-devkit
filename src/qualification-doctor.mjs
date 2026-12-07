import fs from 'node:fs';
import path from 'node:path';
import {createInventory, verifyInventory} from '../qualification/release/inventory.mjs';

const manifestPath = 'qualification/release/review-package.candidate.json';
const retainedDigest = '86f5e13da4000a3ad0166e583665ce1cc7b568e44a396a9a2c7abffea2208011';
const decisionPath = 'evidence/electron-user-decision.json';

/**
 * Diagnose the specific reviewed Electron candidate without granting publication.
 * Pins the reviewed manifest digest in code and verifies all 42 referenced files.
 * This mutable local consumer is not an external trust anchor. It reads evidence,
 * never executes its commands, and does not repeat the historical runtime tests.
 * Missing, changed or inaccessible evidence becomes BLOCKED rather than throwing.
 * The user decision is reported as a local transcription, not authenticated identity.
 * @param {string} root Existing repository directory containing the qualification.
 * @returns {Array<{component:string,status:string,detail:string}>} Technical evidence,
 * recorded decision and separately blocked publication prerequisites.
 */
export function qualificationDoctor(root) {
  let integrity;
  try {
    createInventory(root, [manifestPath]);
    integrity = verifyInventory(root, fs.readFileSync(path.join(root, manifestPath)), retainedDigest);
  } catch (error) {
    integrity = {error: error.message};
  }
  const valid = integrity.status === 'INTEGRITY_VERIFIED';
  const rows = [
    {component: 'electron-review-integrity', status: valid ? 'VERIFIED' : 'BLOCKED',
      detail: valid ? '42 files match reviewed manifest '+retainedDigest : integrity.error},
    {component: 'original-ipc-source', status: valid ? 'VERIFIED' : 'BLOCKED',
      detail: valid ? 'Original IPC archive and captured provenance bound to reviewed bytes; no publication implied' : 'Review package integrity not established'},
    {component: 'ipc-electron-integration', status: valid ? 'VERIFIED' : 'BLOCKED',
      detail: valid ? 'Recorded Windows x64 built, packaged and development tests verified by hash; not rerun by doctor' : 'Runtime evidence integrity not established'},
  ];
  try {
    createInventory(root, [decisionPath]);
    const decision = JSON.parse(fs.readFileSync(path.join(root, decisionPath), 'utf8'));
    if (decision.status !== 'user-decision-recorded' || decision.decision !== 'granted' ||
        decision.manifestSha256 !== retainedDigest || decision.manifest !== manifestPath ||
        decision.externalIdentityVerified !== false || decision.protectedPublicationCompleted !== false) {
      throw new Error('DECISION_TRANSCRIPTION_INVALID');
    }
    rows.push({component: 'user-release-decision', status: 'RECORDED',
      detail: 'User granted approval in chat; local transcription only, not an authenticated publication receipt'});
  } catch (error) {
    rows.push({component: 'user-release-decision', status: 'BLOCKED', detail: error.message});
  }
  rows.push({component: 'approved-electron-profile', status: 'BLOCKED',
    detail: 'Technical candidate and chat decision do not supply a protected publisher receipt; no approved resource is published'});
  return rows;
}
