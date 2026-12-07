import fs from 'node:fs';import crypto from 'node:crypto';
/**
 * Stable recursive JSON encoding for detached approval signatures.
 * @param {unknown} value Structured plan or approval payload.
 * @returns {string} Deterministic JSON representation.
 */
export function canonicalJson(value){
  if(Array.isArray(value))return '['+value.map(canonicalJson).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonicalJson(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
/**
 * Verify an approved plan against a detached Ed25519 signature and a separately
 * provisioned public trust key. The private key MUST remain outside all agent
 * workspaces. Key ownership / human identity requires an external trust process.
 * @param {object} plan Approved plan JSON.
 * @param {string} signaturePath Detached signature base64 file.
 * @param {string} trustedPublicKeyPath Pinned PEM trust anchor.
 * @returns {boolean} Cryptographic verification result.
 */
export function verifyPlanSignature(plan,signaturePath,trustedPublicKeyPath){
  if(!fs.existsSync(signaturePath)||!fs.existsSync(trustedPublicKeyPath))return false;
  try{return crypto.verify(null,Buffer.from(canonicalJson(plan)),fs.readFileSync(trustedPublicKeyPath,'utf8'),Buffer.from(fs.readFileSync(signaturePath,'utf8').trim(),'base64'));}
  catch{return false;}
}
