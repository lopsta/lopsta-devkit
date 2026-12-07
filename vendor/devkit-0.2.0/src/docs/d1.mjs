import fs from 'node:fs';import path from 'node:path';import {buildApiIndex} from './api.mjs';import {loadWiki} from '../wiki/store.mjs';
/**
 * Run deterministic documentation checks; missing runtimes produce BLOCKED not PASS.
 * @param {{root:string,out:string}} options - Project root and derived API destination.
 * @returns {{ok:boolean,checks:Array<object>,errors:string[]}} D1 report.
 */
export function validateDocumentation({root,out}){
  const wiki=loadWiki(path.join(root,'wiki'),'complete');const checks=[{name:'wiki-content',ok:wiki.errors.length===0,details:wiki.errors}];let api;
  try{api=buildApiIndex(path.join(root,'src'),out,[path.join(root,'packages')]);checks.push({name:'jsdoc-ast',ok:api.errors.length===0,details:api.errors});}
  catch(e){checks.push({name:'jsdoc-ast',ok:false,blocked:true,details:[e.message]});}
  return {ok:checks.every(x=>x.ok),checks,errors:checks.flatMap(x=>x.ok?[]:x.details.map(String))};
}
/**
 * Create a bounded independent D2 reviewer brief; a real fresh Codex session
 * must run this brief before D2 can be marked complete.
 * @param {{changed:string[],requirements:string[],tests:string[]}} task - Verified scope.
 * @returns {string} Review prompt.
 */
export function makeReviewBrief(task){return `Unabhängige D2-Prüfung. Lies nur die folgenden Dateien: ${task.changed.join(', ')}. Prüfe gegen Anforderungen: ${task.requirements.join('; ')}. Verifiziere diese real ausgeführten Tests: ${task.tests.join('; ')}. Dokumentiere Fehler, nicht belegte Aussagen und JSDoc-Inkonsistenzen. Keine Codeänderung. Keine Freigabe. Gib JSON mit verdict und findings zurück.`;}
