import {deviceTwin} from './deviceTwin'
export const deadLetters:{at:number,code:string,steps:number,tools:number}[]=[]
let failures=0,opensUntil=0
export class LoopGovernor{
 steps=0
 toolCalls=0
 startedAt=Date.now()
 checkpoint:any
 constructor(public maxSteps=8,public maxTools=12,public maxMs=20000){
  this.checkpoint=structuredClone(deviceTwin.state)
 }
 canContinue(){return this.steps<this.maxSteps&&this.toolCalls<this.maxTools&&Date.now()-this.startedAt<this.maxMs&&Date.now()>=opensUntil}
 nextStep(){if(!this.canContinue())throw this.stop('step / time cap');this.steps++}
 countTool(){if(!this.canContinue())throw this.stop('tool / time cap');this.toolCalls++}
 stop(code:string){
  deadLetters.unshift({at:Date.now(),code,steps:this.steps,tools:this.toolCalls});deadLetters.splice(30)
  if(++failures>=3){opensUntil=Date.now()+15000;failures=0}
  return Error('大脑宕机 · Brain buffering. I paused that run. Your notes are safe.')
 }
 async run<T>(fn:()=>Promise<T>):Promise<T>{
  this.countTool()
  let id
  try{
   const value=await Promise.race([fn(),new Promise<never>((_,reject)=>{id=setTimeout(()=>reject(Error('timeout')),this.maxMs-(Date.now()-this.startedAt))})])
   failures=0;return value
  }catch{throw this.stop('tool failed')}finally{clearTimeout(id)}
 }
}
