import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);
/**
 * Load TypeScript's JavaScript AST parser from a locally installed dependency.
 * No TypeScript application source code is generated.
 * @returns {object} TypeScript compiler API.
 */
export function loadAstParser(){
  const bundled=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../vendor/typescript/typescript.cjs');
  if(fs.existsSync(bundled))return require(bundled);
  try{return require('typescript');}catch{}
  const root=spawnSync('npm',['root','-g'],{encoding:'utf8',timeout:3000,shell:false});
  if(root.status===0){const candidate=path.join(root.stdout.trim(),'typescript','lib','typescript.js');if(fs.existsSync(candidate))return require(candidate);}
  throw new Error('AST_PARSER_UNAVAILABLE: install TypeScript as developer tooling');
}
function textOf(doc){return (doc?.comment??'').toString()||'';}
/**
 * Produce an AST-grounded public API inventory for JavaScript modules.
 * @param {string} source - JavaScript source.
 * @param {string} file - Relative source filename.
 * @param {object} [ts] - Optional injected AST implementation for deterministic tests.
 * @returns {{file:string,exports:Array<object>,errors:string[]}} API inventory and D1 findings.
 */
export function inspectJavaScript(source,file,ts=loadAstParser()){
  const sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);const exports=[],errors=[];
  const hasExport=(node)=>(node.modifiers??[]).some(m=>m.kind===ts.SyntaxKind.ExportKeyword);
  const jsdocs=(node)=>node.jsDoc??[];
  function check(node,name,kind,params){
    const doc=jsdocs(node).at(-1); const tags=doc?.tags??[];
    const pTags=tags.filter(t=>t.tagName.text==='param').map(t=>t.name?.getText(sf).split(/[.\[]/)[0]);
    const returnTag=tags.some(t=>['returns','return'].includes(t.tagName.text));
    if(!doc||!textOf(doc))errors.push(`JSDOC_SUMMARY_MISSING:${file}:${name}`);
    for(const param of params){const pn=param.name.getText(sf);if(!pTags.includes(pn)&&!(pn.startsWith('{')&&pTags.length>0))errors.push(`JSDOC_PARAM_MISSING:${file}:${name}:${pn}`);}
    if(kind!=='constructor'&&kind!=='property'&&!returnTag)errors.push(`JSDOC_RETURNS_MISSING:${file}:${name}`);
    exports.push({name,kind,params:params.map(x=>x.name.getText(sf)),description:textOf(doc),line:sf.getLineAndCharacterOfPosition(node.getStart(sf)).line+1,tags:tags.map(t=>t.tagName.text)});
  }
  const declarations=new Map();
  for(const statement of sf.statements){
    if((ts.isFunctionDeclaration(statement)||ts.isClassDeclaration(statement))&&statement.name)declarations.set(statement.name.text,{node:statement,doc:statement});
    if(ts.isVariableStatement(statement))for(const decl of statement.declarationList.declarations)declarations.set(decl.name.getText(sf),{node:decl,doc:statement});
  }
  const resolving=new Set();
  function inspect(node,name,docNode=node){
    if(ts.isFunctionDeclaration(node)||ts.isFunctionExpression(node)||ts.isArrowFunction(node))check(docNode,name,'function',node.parameters);
    else if(ts.isClassDeclaration(node)||ts.isClassExpression(node)){
      if(!jsdocs(docNode).length||!textOf(jsdocs(docNode).at(-1)))errors.push('JSDOC_CLASS_MISSING:'+file+':'+name);
      exports.push({name,kind:'class',line:sf.getLineAndCharacterOfPosition(node.getStart(sf)).line+1});
      for(const member of node.members){
        if(member.name&&ts.isPrivateIdentifier(member.name)||member.modifiers?.some(x=>x.kind===ts.SyntaxKind.PrivateKeyword))continue;
        const memberName=name+'.'+(member.name?.getText(sf)??'constructor');
        if(ts.isMethodDeclaration(member)||ts.isGetAccessorDeclaration(member)||ts.isSetAccessorDeclaration(member)||ts.isConstructorDeclaration(member))check(member,memberName,ts.isConstructorDeclaration(member)?'constructor':ts.isSetAccessorDeclaration(member)?'property':'method',member.parameters);
        else if(ts.isPropertyDeclaration(member)){
          if(member.initializer&&(ts.isArrowFunction(member.initializer)||ts.isFunctionExpression(member.initializer)))check(member,memberName,'function',member.initializer.parameters);
          else check(member,memberName,'property',[]);
        }
      }
    }else if(ts.isVariableDeclaration(node)){
      let value=node.initializer;
      while(value&&ts.isParenthesizedExpression(value))value=value.expression;
      if(value&&(ts.isArrowFunction(value)||ts.isFunctionExpression(value)||ts.isClassExpression(value)))inspect(value,name,docNode);
      else if(value&&ts.isIdentifier(value)){
        const local=declarations.get(value.text);
        if(!local||resolving.has(node))errors.push('API_EXPORT_REVIEW_REQUIRED:'+file+':'+name);
        else{resolving.add(node);inspect(local.node,name,local.doc);resolving.delete(node);}
      }
      else if(value&&(ts.isCallExpression(value)||ts.isConditionalExpression(value)||ts.isPropertyAccessExpression(value)||ts.isElementAccessExpression(value)||ts.isBinaryExpression(value)))errors.push('API_EXPORT_REVIEW_REQUIRED:'+file+':'+name);
      else if(value&&ts.isObjectLiteralExpression(value)){
        check(docNode,name,'property',[]);
        for(const property of value.properties){
          const memberName=name+'.'+(property.name?.getText(sf)??'unknown');
          if(ts.isMethodDeclaration(property)||ts.isGetAccessorDeclaration(property)||ts.isSetAccessorDeclaration(property))check(property,memberName,ts.isSetAccessorDeclaration(property)?'property':'method',property.parameters);
          else if(property.initializer&&(ts.isArrowFunction(property.initializer)||ts.isFunctionExpression(property.initializer)))check(property,memberName,'function',property.initializer.parameters);
          else if(ts.isSpreadAssignment(property)||ts.isShorthandPropertyAssignment(property)||property.initializer&&(ts.isIdentifier(property.initializer)||ts.isCallExpression(property.initializer)))errors.push('API_EXPORT_REVIEW_REQUIRED:'+file+':'+memberName);
        }
      }
      else {exports.push({name,kind:'variable',line:sf.getLineAndCharacterOfPosition(node.getStart(sf)).line+1});if(!textOf(jsdocs(docNode).at(-1)))errors.push('JSDOC_VARIABLE_MISSING:'+file+':'+name);}
    }else errors.push('API_EXPORT_UNRESOLVED:'+file+':'+name);
  }
  for(const statement of sf.statements){
    if((ts.isFunctionDeclaration(statement)||ts.isClassDeclaration(statement))&&hasExport(statement))inspect(statement,statement.modifiers?.some(m=>m.kind===ts.SyntaxKind.DefaultKeyword)?'default':statement.name?.text??'default');
    else if(ts.isVariableStatement(statement)&&hasExport(statement))for(const decl of statement.declarationList.declarations)inspect(decl,decl.name.getText(sf),statement);
    else if(ts.isExportDeclaration(statement)){
      if(statement.moduleSpecifier){errors.push('API_REEXPORT_REVIEW_REQUIRED:'+file+':'+statement.moduleSpecifier.getText(sf));continue;}
      for(const item of statement.exportClause?.elements??[]){const local=declarations.get((item.propertyName??item.name).text);if(local)inspect(local.node,item.name.text,local.doc);else errors.push('API_EXPORT_UNRESOLVED:'+file+':'+item.name.text);}
    }else if(ts.isExportAssignment(statement)){
      const local=ts.isIdentifier(statement.expression)?declarations.get(statement.expression.text):null;
      if(local)inspect(local.node,'default',local.doc);else inspect(statement.expression,'default',statement);
    }
  }
  const parseDiagnostics=sf.parseDiagnostics??[];for(const d of parseDiagnostics)errors.push(`JS_PARSE_ERROR:${file}:${String(d.messageText)}`);
  return {file,exports,errors};
}
/**
 * Build deterministic API JSON and Markdown from a source tree.
 * @param {string} sourceRoot - Root of JS files.
 * @param {string} output - Destination directory.
 * @param {string[]} [additionalRoots] - Additional canonical package source trees; paths are relative to sourceRoot in the index.
 * @returns {{files:number,errors:string[]}} Build result.
 */
export function buildApiIndex(sourceRoot,output,additionalRoots=[]){
  const ts=loadAstParser(),entries=[];
  function scan(d){if(!fs.existsSync(d))return;for(const de of fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(d,de.name);if(de.isDirectory())scan(f);else if(de.isFile()&&/\.(m?js|jsx)$/.test(f))entries.push(inspectJavaScript(fs.readFileSync(f,'utf8'),path.relative(sourceRoot,f).split(path.sep).join('/'),ts));}}scan(sourceRoot);for(const extra of additionalRoots)scan(extra);
  fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'api.json'),JSON.stringify(entries,null,2)+'\n');
  const md=['# Generated JavaScript API','','This document is derived from public exports, not an independent source of signatures.',''];
  for(const r of entries){md.push(`## ${r.file}`,'');for(const e of r.exports)md.push(`- **${e.name}** (${e.kind}) — line ${e.line}; parameters: ${(e.params??[]).join(', ')||'none'}`);md.push('');}
  fs.writeFileSync(path.join(output,'api.md'),md.join('\n')+'\n');
  return {files:entries.length,errors:entries.flatMap(x=>x.errors)};
}
