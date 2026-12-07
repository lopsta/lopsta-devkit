import fs from 'node:fs';import path from 'node:path';
/**
 * Refuse path traversal or symlink escapes from a workspace. This is a defense
 * for registered tools, NOT an OS sandbox against arbitrary code execution.
 * @param {string} root - Authorized absolute workspace.
 * @param {string} target - Proposed path (absolute or relative to root).
 * @returns {string} Verified resolved target path.
 */
export function securePath(root,target){
  const base=path.resolve(root), resolved=path.resolve(base,target);
  if(resolved!==base&&!resolved.startsWith(base+path.sep))throw new Error('PATH_OUTSIDE_WORKSPACE');
  if(!fs.existsSync(base))throw new Error('WORKSPACE_MISSING');
  const actualBase=fs.realpathSync(base);let current=base;
  for(const component of path.relative(base,resolved).split(path.sep).filter(Boolean)){
    current=path.join(current,component);
    if(fs.existsSync(current)){
      if(fs.lstatSync(current).isSymbolicLink())throw new Error('SYMLINK_FORBIDDEN');
      const real=fs.realpathSync(current);if(real!==actualBase&&!real.startsWith(actualBase+path.sep))throw new Error('REALPATH_ESCAPE');
    }
  }
  return resolved;
}
/** Safe exclusive file creation; refuses overwrite. @param {string} root Trusted root. @param {string} relative Target relative path. @param {string} content Contents. @returns {string} Created absolute path. */
export function writeExclusive(root,relative,content){const dest=securePath(root,relative);fs.mkdirSync(path.dirname(dest),{recursive:true});securePath(root,relative);fs.writeFileSync(dest,content,{flag:'wx',encoding:'utf8'});return dest;}
