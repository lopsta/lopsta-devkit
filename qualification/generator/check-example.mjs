import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnCommand} from '../../vendor/devkit-0.2.0/src/tools/process.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.join(root, 'artifacts/electron-generated-example');
const stages = {
  install: ['npm', ['ci', '--include=optional', '--no-audit', '--no-fund', '--cache', path.join(root, 'artifacts/npm-cache')]],
  binary: ['node', ['node_modules/electron/install.js']],
  unit: ['npm', ['test']],
  package: ['npm', ['run', 'package']],
  built: ['npm', ['run', 'test:runtime']],
  packaged: ['node', ['scripts/runtime-test.mjs', '--packaged']],
  make: ['npm', ['run', 'make']],
  development: ['node', ['scripts/dev-test.mjs']],
};
const stage = process.argv[2];
if (!Object.hasOwn(stages, stage) || process.argv.length !== 3) throw new Error('UNKNOWN_EXAMPLE_STAGE');
const [command, args] = stages[stage];
const startedAt = new Date().toISOString();
const npmVersion = command === 'npm' ? spawnCommand('npm', ['--version'], {timeout: 10000}).stdout?.trim() : null;
const result = spawnCommand(command, args, {cwd: project, timeout: 1200000, maxBuffer: 16000000});
const record = {stage, cwd: project, command: [command, ...args], npmVersion, startedAt, finishedAt: new Date().toISOString(),
  exitCode: result.status, stdout: result.stdout, stderr: result.stderr, error: result.error?.message ?? null};
const directory = path.join(root, 'artifacts/checks');
fs.mkdirSync(directory, {recursive: true});
const file = path.join(directory, stage+'-'+startedAt.replace(/[:.]/g, '-')+'.json');
fs.writeFileSync(file, JSON.stringify(record, null, 2)+'\n');
console.log(JSON.stringify({file, ...record}, null, 2));
process.exitCode = result.status ?? 1;
