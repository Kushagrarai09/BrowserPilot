import { EventEmitter } from "node:events";
export const taskEvents = new EventEmitter();
export function publish(taskId:string,event:string,data:unknown) { taskEvents.emit(taskId,{event,data,at:new Date().toISOString()}); }
