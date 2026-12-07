#!/usr/bin/env node
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {loadWiki, getResource} from '../vendor/devkit-0.2.0/src/wiki/store.mjs';
import {makeIndexes, saveIndexes} from '../vendor/devkit-0.2.0/src/wiki/index.mjs';
import {createResource} from '../vendor/devkit-0.2.0/src/wiki/create.mjs';
import {searchWiki, queryQmd} from '../vendor/devkit-0.2.0/src/wiki/search.mjs';
import {validateDocumentation} from '../vendor/devkit-0.2.0/src/docs/d1.mjs';
import {buildApiIndex} from '../vendor/devkit-0.2.0/src/docs/api.mjs';
import {doctor} from '../vendor/devkit-0.2.0/src/tools/doctor.mjs';
import {securePath} from '../vendor/devkit-0.2.0/src/security/paths.mjs';

// Workspace-bound candidate entry point. The imported validators are unchanged.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try {
  const {values, positionals} = parseArgs({allowPositionals:true, options:{
    repo:{type:'string'}, id:{type:'string'}, section:{type:'string'},
    level:{type:'string',default:'structure'}, query:{type:'string'},
    type:{type:'string'}, title:{type:'string'}, summary:{type:'string'},
    check:{type:'boolean'}, 'dry-run':{type:'boolean'}, qmd:{type:'boolean'},
    development:{type:'boolean'}, name:{type:'string'}, out:{type:'string'},
  }});
  if (values.repo && path.resolve(values.repo) !== root) throw new Error('REPO_OUTSIDE_WORKSPACE');
  const command = positionals.join(' ');
  const wikiRoot = securePath(root,'wiki');
  let result;
  if (command === 'doctor development') {
    const {developmentDoctor} = await import('../src/development-doctor.mjs');
    result = developmentDoctor(root);
    process.exitCode = result.some(item => item.status === 'BLOCKED') ? 2 : 0;
  } else if (command === 'doctor' || command === 'doctor qualification') {
    const {qualificationDoctor} = await import('../src/qualification-doctor.mjs');
    const qualification = qualificationDoctor(root);
    const replaced = new Set(qualification.map(item => item.component));
    result = command === 'doctor qualification' ? qualification :
      [...doctor(root).filter(item => !replaced.has(item.component)), ...qualification];
    process.exitCode = result.some(item => item.status === 'BLOCKED') ? 2 : 0;
  } else if (command === 'project create') {
    if (values.development !== true) throw new Error('DEVELOPMENT_MODE_REQUIRED: use --development; productive publication is not configured');
    const destinationParent = securePath(root, values.out ?? 'generated');
    const {generateDevelopmentProject} = await import('../qualification/generator/generate.mjs');
    result = generateDevelopmentProject({root, destinationParent, name: values.name, dryRun: values['dry-run'] ?? false});
  } else if (command === 'docs validate') {
    const out = securePath(root,'generated/api');
    for (const name of ['api.json','api.md']) securePath(root,path.join(out,name));
    result = validateDocumentation({root,out});
    process.exitCode = result.ok ? 0 : 1;
  } else if (command === 'docs api') {
    const out = securePath(root,'generated/api');
    for (const name of ['api.json','api.md']) securePath(root,path.join(out,name));
    result = buildApiIndex(path.join(root,'src'),out);
    process.exitCode = result.errors.length ? 1 : 0;
  } else if (command === 'wiki create') {
    result = createResource(wikiRoot,values,{dryRun:values['dry-run']});
  } else if (['wiki validate','wiki index','wiki get','wiki search'].includes(command)) {
    if (!['structure','complete'].includes(values.level)) throw new Error('INVALID_VALIDATION_LEVEL');
    const registry = loadWiki(wikiRoot,values.level);
    if (command === 'wiki validate') {
      result = {ok:registry.errors.length === 0,count:registry.byId.size,errors:registry.errors};
      process.exitCode = result.ok ? 0 : 1;
    } else {
      if (registry.errors.length) throw new Error('WIKI_INVALID:'+JSON.stringify(registry.errors));
      if (command === 'wiki index') {
        const indexes = makeIndexes(registry.byId);
        for (const relative of indexes.keys()) securePath(root,path.join(wikiRoot,relative));
        const changed = saveIndexes(wikiRoot,indexes,values.check);
        result = {ok:!values.check || changed.length === 0,changed};
        process.exitCode = result.ok ? 0 : 1;
      } else if (command === 'wiki get') {
        result = getResource(registry.byId,values.id,values.section);
      } else {
        if (!values.query) throw new Error('QUERY_REQUIRED');
        result = searchWiki(registry.byId,values.query,values.qmd ? {
          qmd:query => queryQmd(query,{entryPoint:path.join(root,'scripts/qmd.mjs'),cwd:root}),
        } : {});
      }
    }
  } else {
    throw new Error('COMMAND_UNAVAILABLE: local candidate CLI supports wiki validate/index/get/search/create, docs validate/api, doctor, project create --development; no productive publication');
  }
  console.log(typeof result === 'string' ? result : JSON.stringify(result,null,2));
} catch (error) {
  console.error(JSON.stringify({ok:false,error:error.message}));
  process.exitCode = 1;
}
