import {qualificationDoctor} from './qualification-doctor.mjs';
import {spawnCommand} from '../vendor/devkit-0.2.0/src/tools/process.mjs';

/**
 * Diagnose prerequisites for explicitly authorized local candidate generation only.
 * Reads the exact template evidence and probes Node/npm availability. Publication,
 * identity, QMD and OS certification are outside this bounded diagnostic scope.
 * A passing result does not assert network permission or installation/build success
 * for a newly generated project. Does not write files or execute evidence commands.
 * @param {string} root DevKit workspace containing the qualified template evidence.
 * @returns {Array<{component:string,status:string,detail:string}>} Local prerequisites
 * with VERIFIED/AVAILABLE/INFO or BLOCKED; caller maps BLOCKED to exit2.
 */
export function developmentDoctor(root) {
  const [major, minor] = process.versions.node.split('.').map(Number);
  const nodeOk = major > 22 || (major === 22 && minor >= 13);
  const npm = spawnCommand('npm', ['--version'], {timeout: 10000, maxBuffer: 200000});
  const components = new Set(['electron-review-integrity', 'original-ipc-source', 'ipc-electron-integration']);
  return [
    {component: 'scope', status: 'INFO', detail: 'Local development candidate generation only; no production or new-project runtime acceptance'},
    {component: 'node', status: nodeOk ? 'AVAILABLE' : 'BLOCKED', detail: process.version+'; requires >=22.13.0'},
    {component: 'npm', status: !npm.error && npm.status === 0 ? 'AVAILABLE' : 'BLOCKED',
      detail: npm.error?.message ?? (npm.stdout || npm.stderr || 'npm probe failed').trim()},
    ...qualificationDoctor(root).filter(row => components.has(row.component)),
  ];
}
