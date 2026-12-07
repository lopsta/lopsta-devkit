/**
 * Count open and completed tasks without modifying the input or accessing files.
 * @param {Array<{title:string,done:boolean}>} tasks Tasks with nonempty titles and explicit completion flags.
 * @returns {{total:number,open:number,done:number}} Counts; an empty list produces three zeroes.
 * @throws {TypeError} If the list or any task has an invalid shape.
 */
export function summarizeTasks(tasks){
  if(!Array.isArray(tasks))throw new TypeError('TASK_LIST_REQUIRED');
  let done=0;
  for(const task of tasks){
    if(!task||typeof task.title!=='string'||!task.title.trim()||typeof task.done!=='boolean')throw new TypeError('TASK_INVALID');
    if(task.done)done++;
  }
  return {total:tasks.length,open:tasks.length-done,done};
}
