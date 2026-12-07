import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeTasks} from '../src/tasks.mjs';
test('counts tasks without changing the input',()=>{
  const tasks=Object.freeze([Object.freeze({title:'A',done:true}),Object.freeze({title:'B',done:false})]);
  assert.deepEqual(summarizeTasks(tasks),{total:2,open:1,done:1});
});
test('empty list is valid',()=>assert.deepEqual(summarizeTasks([]),{total:0,open:0,done:0}));
test('invalid inputs fail explicitly',()=>{
  assert.throws(()=>summarizeTasks(null),/TASK_LIST_REQUIRED/);
  for(const value of [[null],[{title:' ',done:false}],[{title:'A',done:'yes'}],Array(1)])assert.throws(()=>summarizeTasks(value),/TASK_INVALID/);
});
