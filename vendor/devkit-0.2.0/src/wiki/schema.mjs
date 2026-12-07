import fs from 'node:fs';import path from 'node:path';
/**
 * Validate a limited, declared JSON Schema subset. This is NOT a replacement
 * for Ajv's general JSON Schema support; unknown keywords fail closed.
 * @param {unknown} value Data under review.
 * @param {object} schema JSON Schema subset.
 * @param {{base?:string,path?:string}} [options] Path resolver configuration.
 * @returns {string[]} Validation diagnostics.
 */
export function validateJsonSchema(value,schema,options={}){
  const issues=[],base=options.base??'',where=options.path??'$';
  const supported=new Set(['$schema','$id','title','description','type','required','properties','pattern','enum','const','items','minLength','allOf','$ref','additionalProperties']);
  for(const key of Object.keys(schema))if(!supported.has(key))issues.push(`${where}:SCHEMA_KEYWORD_UNSUPPORTED:${key}`);
  if(schema.$ref){const target=path.resolve(base,schema.$ref);if(!fs.existsSync(target))return [`${where}:SCHEMA_REF_MISSING`];return validateJsonSchema(value,JSON.parse(fs.readFileSync(target,'utf8')),{base:path.dirname(target),path:where});}
  if(schema.allOf)for(const item of schema.allOf)issues.push(...validateJsonSchema(value,item,{base,path:where}));
  if(schema.type){const is=(type)=>type==='array'?Array.isArray(value):type==='object'?value!==null&&typeof value==='object'&&!Array.isArray(value):typeof value===type;if(!is(schema.type)){issues.push(`${where}:TYPE:${schema.type}`);return issues;}}
  if(schema.enum&&!schema.enum.some(x=>JSON.stringify(x)===JSON.stringify(value)))issues.push(`${where}:ENUM`);
  if(schema.const!==undefined&&value!==schema.const)issues.push(`${where}:CONST`);
  if(typeof value==='string'){
    if(schema.minLength!==undefined&&value.length<schema.minLength)issues.push(`${where}:MIN_LENGTH`);
    if(schema.pattern&&!new RegExp(schema.pattern).test(value))issues.push(`${where}:PATTERN`);
  }
  if(Array.isArray(value)&&schema.items)for(let i=0;i<value.length;i++)issues.push(...validateJsonSchema(value[i],schema.items,{base,path:`${where}[${i}]`}));
  if(value&&typeof value==='object'&&!Array.isArray(value)){
    for(const key of schema.required??[])if(!Object.hasOwn(value,key))issues.push(`${where}:REQUIRED:${key}`);
    for(const [key,child] of Object.entries(schema.properties??{}))if(Object.hasOwn(value,key))issues.push(...validateJsonSchema(value[key],child,{base,path:`${where}.${key}`}));
    if(schema.additionalProperties===false)for(const key of Object.keys(value))if(!Object.hasOwn(schema.properties??{},key))issues.push(`${where}:ADDITIONAL_PROPERTY:${key}`);
  }
  return issues;
}
/** Validate resource frontmatter using its actual JSON schema. @param {object} meta Resource metadata. @param {string} schemaDir Schema directory. @returns {string[]} Errors. */
export function validateResourceSchema(meta,schemaDir){const file=path.join(schemaDir,meta.type+'.schema.json');if(!fs.existsSync(file))return ['SCHEMA_TYPE_UNKNOWN'];return validateJsonSchema(meta,JSON.parse(fs.readFileSync(file,'utf8')),{base:schemaDir});}
