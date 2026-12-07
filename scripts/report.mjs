import fs from 'node:fs';
import {summarizeTasks} from '../src/tasks.mjs';
try{
  const data=JSON.parse(fs.readFileSync(new URL('../examples/tasks.json',import.meta.url),'utf8'));
  console.log(JSON.stringify(summarizeTasks(data),null,2));
}catch(error){console.error(error.message);process.exitCode=1;}
