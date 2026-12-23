import {inBubble} from './containment'

export type ComputeWindow={allowed:boolean;reason:string;budgetMs:number;priority:'paused'|'idle'}
const stop=(reason:string):ComputeWindow=>({allowed:false,reason,budgetMs:0,priority:'paused'})
export class ResourceSteward {
 uid=''
 lastActivity=Date.now()
 active=false
 current?:AbortController
 battery:any
 get key(){return 'bison.lend.'+this.uid}
 get enabled(){try{return !!this.uid&&localStorage.getItem(this.key)==='on'}catch{return false}}
 get paused(){try{return Number(localStorage.getItem('bison.pause.'+this.uid))>Date.now()}catch{return true}}
 setEnabled(value:boolean){
  if(!this.uid||inBubble())return
  if(value&&this.battery?.level<.3)value=false
  const grant={id:this.key,source:'local_device',enabled:value,consentAt:new Date().toISOString(),conditions:{minBatteryPct:60,idleOnly:true,dailyCapUnits:48}}
  localStorage.setItem(this.key+'.grant',JSON.stringify(grant))
  localStorage.setItem(this.key,value?'on':'off')
  if(!value)this.markActivity()
  window.dispatchEvent(new Event('bison:lend'))
 }
 pauseUntilTomorrow(){
  const d=new Date();d.setHours(24,0,0,0)
  localStorage.setItem('bison.pause.'+this.uid,String(this.paused?0:d.getTime()))
  this.markActivity()
 }
 markActivity=()=>{this.lastActivity=Date.now();this.current?.abort()}
 check=()=>{
  if(this.battery?.level<.3&&this.enabled)this.setEnabled(false)
  if(document.hidden||this.battery?.level<=.6&&!this.battery?.charging)this.current?.abort()
 }
 bind(id:string){
  this.uid=id;this.lastActivity=Date.now();this.battery=null
  const actions=['pointerdown','keydown','touchstart','wheel','bison:contain']
  actions.forEach(k=>window.addEventListener(k,this.markActivity,{passive:true}))
  document.addEventListener('visibilitychange',this.check)
  let dead=false
  if(id)void (navigator as any).getBattery?.().then((b:any)=>{
   if(dead)return
   this.battery=b;this.check()
   for(const event of ['levelchange','chargingchange'])b.addEventListener(event,this.check)
  }).catch(()=>{})
  return ()=>{
   dead=true;this.markActivity();this.uid=''
   for(const event of ['levelchange','chargingchange'])this.battery?.removeEventListener?.(event,this.check)
   actions.forEach(k=>window.removeEventListener(k,this.markActivity))
   document.removeEventListener('visibilitychange',this.check)
  }
 }
 async evaluateLocalWindow():Promise<ComputeWindow>{
  const nav:any=navigator
  if(!this.enabled||this.paused)return stop('Local lending is off or paused.')
  if(document.hidden||inBubble()||Date.now()-this.lastActivity<60000)return stop('Wait for a visible, idle minute.')
  const b=this.battery
  if(!b||!Number.isFinite(b.level))return stop('Battery status unavailable. Lending stays off.')
  if(b.level<.3){this.setEnabled(false);return stop('Below 30% battery. Lending disabled.')}
  if(!b.charging&&b.level<=.6)return stop('Wait for charging or more than 60% battery.')
  if(nav.connection?.saveData||nav.devicePosture?.powerSaveMode||b.powerSaveMode||nav.powerSaveMode||['fair','serious','critical'].includes(nav.thermalState))return stop('Device is conserving power.')
  return {allowed:true,reason:'Idle local window',budgetMs:5000,priority:'idle'}
 }
 async runSlice<T>(task:(signal:AbortSignal)=>Promise<T>,budgetMs=5000){
  const win=await this.evaluateLocalWindow()
  if(!win.allowed||this.active)throw Error(win.reason)
  const c=this.current=new AbortController()
  this.active=true
  const id=setTimeout(()=>c.abort(),Math.max(1,Math.min(win.budgetMs,budgetMs)))
  window.dispatchEvent(new Event('bison:lend'))
  try{return await task(c.signal)}
  finally{clearTimeout(id);this.active=false;this.current=undefined;window.dispatchEvent(new Event('bison:lend'))}
 }
}
export const resourceSteward=new ResourceSteward()
