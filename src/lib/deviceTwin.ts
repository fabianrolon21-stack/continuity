import {inBubble} from './containment'
export type TwinState={virtualNow:number,clockScale:1|10|60,battery:number,network:'online'|'offline'|'slow',stress:number,mode:'REAL'|'SIMULATED',needs:number[]}
type Topics={'twin:tick':TwinState,'twin:snapshot':string,'twin:rollback':string,'mirror:change':string,'outbox:change':string}
class EventBus{
 listeners=new Map<string,Set<Function>>()
 pipe?:BroadcastChannel|MessagePort
 open(scope:string){
  this.pipe?.close()
  if(!scope)return
  try{
   const key='continuity:v2:'+scope
   if(typeof BroadcastChannel!=='undefined')this.pipe=new BroadcastChannel(key)
   else if(typeof SharedWorker!=='undefined')this.pipe=new SharedWorker('/bison-tabs.js',key).port
   if(this.pipe)this.pipe.onmessage=({data})=>{if(data&&typeof data.topic==='string')this.dispatch(data.topic,data.value)}
  }catch{this.pipe=undefined}
 }
 dispatch(name:string,value:unknown){this.listeners.get(name)?.forEach(fn=>{try{fn(value)}catch{}})}
 on<K extends keyof Topics>(topic:K,fn:(v:Topics[K])=>void){
  if(!this.listeners.has(topic))this.listeners.set(topic,new Set())
  this.listeners.get(topic)!.add(fn)
  return ()=>{this.listeners.get(topic)?.delete(fn)}
 }
 emit<K extends keyof Topics>(topic:K,value:Topics[K]){
  this.dispatch(topic,value)
  if(!inBubble()&&this.pipe)try{this.pipe.postMessage({topic,value})}catch{}
 }
}
export const eventBus=new EventBus()
const bound=(n:number)=>Math.max(0,Math.min(100,n))
export const twinDefaults={battery:81,stress:13}
export class DeviceTwin{
 state:TwinState={virtualNow:Date.now(),clockScale:1,...twinDefaults,network:'online',mode:'REAL',needs:[60,60,60,60,60]}
 snapshots:{id:string,label:string,at:number,state:TwinState}[]=[]
 timer?:number
 key=''
 async readRealTelemetry(){
  const n:any=navigator,b=await n.getBattery?.().catch(()=>null),disk=await n.storage?.estimate?.().catch(()=>null)
  return {cores:n.hardwareConcurrency,memoryGB:n.deviceMemory??null,battery:b?Math.round(b.level*100):null,online:n.onLine,connection:n.connection?.effectiveType??'unknown',freeMB:disk?Math.round((disk.quota-disk.usage)/1048576):null}
 }
 patch(delta:Partial<TwinState>){this.state={...this.state,...delta};eventBus.emit('twin:tick',this.state)}
 advance(seconds:number){
  const s=this.state
  this.patch({mode:'SIMULATED',virtualNow:s.virtualNow+seconds*1000,battery:bound(s.battery-seconds/480),stress:bound(s.stress+seconds/600),needs:s.needs.map((v,i)=>bound(v-seconds/[300,260,400,3600,900][i]))})
 }
 startTick(id:string,read:()=>number[]){
  clearInterval(this.timer);this.key=id?'twin.v2.'+id:''
  this.snapshots=[]
  try{if(this.key)this.snapshots=JSON.parse(localStorage.getItem(this.key)||'[]').filter(s=>s?.state?.needs?.length===5).slice(0,12)}catch{}
  this.state={...new DeviceTwin().state,needs:read()}
  let then=Date.now()
  const tick=()=>{
   const now=Date.now(),seconds=Math.min(5,(now-then)/1000);then=now
   if(document.hidden||inBubble())return
   if(this.state.mode==='SIMULATED')this.advance(seconds*this.state.clockScale)
   else this.patch({virtualNow:now,network:navigator.onLine?'online':'offline',needs:read()})
  }
  this.timer=window.setInterval(tick,2000)
  return ()=>clearInterval(this.timer)
 }
 snapshot(label='Manual'){
  const snap={id:crypto.randomUUID(),at:Date.now(),label,state:structuredClone(this.state)}
  this.snapshots=[snap,...this.snapshots].slice(0,12)
  if(this.key&&!inBubble())try{localStorage.setItem(this.key,JSON.stringify(this.snapshots))}catch{}
  eventBus.emit('twin:snapshot',snap.id);return snap
 }
 rollback(id:string){
  const snap=this.snapshots.find(x=>x.id===id)
  if(!snap)return false
  this.patch({...structuredClone(snap.state),mode:'SIMULATED'})
  eventBus.emit('twin:rollback',id);return true
 }
}
export const deviceTwin=new DeviceTwin()
