import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnCommand} from './process.mjs';
/**
 * Detect execution prerequisites without equating installation with acceptance.
 * External identity, sandbox and runtime proofs remain explicitly BLOCKED.
 * @param {string} root DevKit root.
 * @returns {Array<{component:string,status:string,detail:string}>} Actual probes and outstanding evidence.
 */
export function doctor(root){
  const results=[];
  for(const bin of ['node','npm','codex','qmd','git']){
    const args=['node','npm','git'].includes(bin)?['--version']:['--help'];
    const r=spawnCommand(bin,args,{timeout:5000,maxBuffer:200000});
    results.push({component:bin,status:!r.error&&r.status===0?'AVAILABLE':'BLOCKED',detail:r.error?.message??('exit='+r.status+' '+(r.stdout||r.stderr||'').trim().split('\n')[0]).slice(0,200)});
  }
  const git=spawnCommand('git',['-C',root,'rev-parse','--show-toplevel'],{timeout:5000});
  results.push({component:'git-repository',status:!git.error&&git.status===0&&path.resolve(git.stdout.trim())===path.resolve(root)?'AVAILABLE':'BLOCKED',detail:git.status===0?git.stdout.trim():'Project is not a Git repository; task worktrees cannot run'});
  const profileDirectory=path.join(root,'profiles/electron-react');
  const profiles=fs.existsSync(profileDirectory)?fs.readdirSync(profileDirectory).filter(f=>f.endsWith('.json')).map(f=>{try{return JSON.parse(fs.readFileSync(path.join(profileDirectory,f),'utf8'));}catch{return null;}}).filter(Boolean):[];
  results.push({component:'approved-electron-profile',status:'BLOCKED',detail:profiles.some(p=>p.status==='approved')?'Profile claims approval; independent compatibility and publication proof still required':'No approved Forge/Redux profile available'});
  const original=path.join(root,'vendor/kantoor-reference/provenance.json');
  results.push({component:'original-ipc-source',status:fs.existsSync(original)?'AVAILABLE':'BLOCKED',detail:fs.existsSync(original)?'Kantoor source snapshot present; run ipc-original tests for hash/contract checks; no release implied':'No original IPC snapshot supplied'});
  results.push({component:'ipc-electron-integration',status:'BLOCKED',detail:'Original contract characterization does not establish an Electron runtime/release acceptance'});
  results.push({component:'windows-sandbox-verification',status:'BLOCKED',detail:'Detected '+process.platform+' '+os.release()+'; independent OS boundary and human-identity evidence missing'});
  results.push({component:'v3-playwright-storybook',status:'BLOCKED',detail:'No verified component interaction and screenshot-baseline evidence supplied'});
  return results;
}
