import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

/**
 * Resolve npm's JavaScript entry point without executing a Windows shell shim.
 * Only the Node installation, npm's own invocation path and PATH installations
 * are considered. Missing installations fail explicitly; no download occurs.
 * @returns {string} Absolute path to npm-cli.js.
 * @throws {Error} When npm cannot be located.
 */
export function resolveNpmCli(){
  const directories=[path.dirname(process.execPath),...(process.env.PATH??'').split(path.delimiter).filter(Boolean)];
  const candidates=[process.env.npm_execpath,...directories.flatMap(dir=>[
    path.join(dir,'node_modules/npm/bin/npm-cli.js'),path.join(dir,'../lib/node_modules/npm/bin/npm-cli.js')
  ])];
  const file=candidates.find(p=>p&&path.basename(p)==='npm-cli.js'&&fs.existsSync(p)&&fs.statSync(p).isFile());
  if(!file)throw new Error('NPM_CLI_NOT_FOUND');
  return path.resolve(file);
}

/**
 * Run an executable with literal arguments and no shell expansion. npm uses
 * the current Node executable on every platform, avoiding .cmd/.ps1 handling.
 * @param {string} command Executable name or absolute path.
 * @param {string[]} args Literal command arguments.
 * @param {object} [options] spawnSync options, excluding shell overrides.
 * @returns {object} Process result including status, output and launch errors.
 */
export function spawnCommand(command,args=[],options={}){
  try{
    const actual=command==='npm'?process.execPath:command==='node'?process.execPath:command;
    const argv=command==='npm'?[resolveNpmCli(),...args]:args;
    return spawnSync(actual,argv,{encoding:'utf8',...options,shell:false});
  }catch(error){return {status:null,error,stdout:'',stderr:''};}
}
