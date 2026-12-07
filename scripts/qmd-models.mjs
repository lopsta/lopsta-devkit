import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {downloadModel, retry} from './model-download.mjs';
const root=path.resolve(import.meta.dirname,'..');
const models={embed:['ggml-org/embeddinggemma-300M-GGUF','embeddinggemma-300M-Q8_0.gguf'],rerank:['ggml-org/Qwen3-Reranker-0.6B-Q8_0-GGUF','qwen3-reranker-0.6b-q8_0.gguf'],generate:['tobil/qmd-query-expansion-1.7B-gguf','qmd-query-expansion-1.7B-q4_k_m.gguf']};
const {parse}=createRequire(path.join(root,'package.json'))('yaml');
const config=parse(fs.readFileSync(path.join(root,'.qmd/index.yml'),'utf8'));config.models??={};
const records=[];
fs.mkdirSync(path.join(root,'.qmd/models'),{recursive:true});
fs.mkdirSync(path.join(root,'evidence'),{recursive:true});
try {
  for(const [role,[repository,name]] of Object.entries(models)){
    const url=`https://huggingface.co/${repository}/resolve/main/${name}`;
    const {expected,size}=await retry(async()=>{
      const header=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(30000)});
      const expected=(header.headers.get('x-linked-etag')??header.headers.get('etag')??'').replaceAll('"','');
      const size=Number(header.headers.get('x-linked-size'));
      if(header.status>=400||!/^[a-f0-9]{64}$/.test(expected)||!Number.isSafeInteger(size)||size<=0)throw new Error('MODEL_METADATA_UNAVAILABLE:'+role+':HTTP_'+header.status);
      return {expected,size};
    });
    const file=path.join(root,'.qmd/models',name);
    console.log('Checking/downloading '+role+': '+name);
    await downloadModel({url,file,size,expected});
    config.models[role]=file.replaceAll('\\','/');records.push({role,url,sha256:expected,bytes:fs.statSync(file).size});
    fs.writeFileSync(path.join(root,'.qmd/index.yml'),JSON.stringify(config,null,2)+'\n');
    fs.writeFileSync(path.join(root,'evidence/qmd-models.json'),JSON.stringify(records,null,2)+'\n');
    console.log('Verified '+role+': '+fs.statSync(file).size+' bytes');
  }
} catch(error) {
  console.error(`Model download failed: ${error.cause?.code??error.message}. Verified ranges are retained; rerun npm run qmd:models to resume.`);
  process.exitCode=1;
}
