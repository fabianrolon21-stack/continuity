import {COMMONS_REGISTRY,type Period,type CommonsResource} from './commonsRegistry'
import {status} from './bison/sustainability/resourceSteward'
import {readCached} from './bison/privacy/firewallPolicy'
import {inBubble} from './containment'
import {runSandboxSimulation} from './simulationEngine'
const session=()=>{const key='bison.session';if(!sessionStorage.getItem(key))sessionStorage.setItem(key,crypto.randomUUID());return sessionStorage.getItem(key)}
export function periodStart(period:Period,d=new Date()){
 const now=new Date(d)
 if(period==='week')now.setUTCDate(now.getUTCDate()-(now.getUTCDay()+6)%7)
 return period==='session'?session():now.toISOString().slice(0,period==='month'?7:10)
}
export function ButterflyGate(r:CommonsResource,amount:number){
 const local=r.access==='local_device'
 const sim=runSandboxSimulation(local?'Simulate local indexing':'Simulate a public resource request',[],{urgency:2})
 return {source:r.id,at:Date.now(),risk:Math.min(10,Math.round(sim.branches[0].deltas.risk)+(local?0:3)),energy:Math.min(10,Math.ceil(amount*(local?1:2))),branches:sim.branches.map(b=>b.wins)}
}
export const GrowthGovernor={dailyCalls:48,maxBatch:4}
export class FreeResourceBroker{
 uid=''
 disabled=false
 bind(user:any){this.uid=user?.id||'';this.disabled=!!(user?.force_local||user?.incident_mode||user?.automation_disabled||user?.autonomy_enabled===false)}
 get key(){return 'bison.budget.2.'+this.uid}
 get region(){return localStorage.getItem('bison.region.'+this.uid)||'global'}
 get state(){return JSON.parse(localStorage.getItem(this.key)||'{"use":{},"ledger":[]}')}
 getRemaining(r:CommonsResource){
  const rec=this.state.use[r.id],p=periodStart(r.quota.period)
  return Math.max(0,r.quota.limitPerPeriod-(rec?.period===p?rec.used:0))
 }
 discover(category?:string,tags:string[]=[]){
  return COMMONS_REGISTRY.filter(r=>(!category||r.category===category)&&r.agentAllowed&&(!tags.length||tags.some(t=>r.butterflyTags.includes(t)))&&this.getRemaining(r)>0)
 }
 async evaluateRequest(id:string,action:string,amount=1,consume=false){
  const r=COMMONS_REGISTRY.find(x=>x.id===id)
  if(!r)throw Error('Unknown resource')
  if(inBubble())return {allowed:false,mode:'blocked',reason:'Locked in bubble',remainingQuota:0}
  const gate=ButterflyGate(r,amount),data=this.state,remaining=this.getRemaining(r),p=readCached()
  const today=periodStart('day'),calls=data.today===today?data.calls:0
  let mode='blocked',reason='Branch C · keep it local. 稳住'
  if(!this.uid||this.disabled||p.lockdown||inBubble())reason+=' Controls paused.'
  else if(!Number.isSafeInteger(amount)||amount<1||amount>remaining||amount>GrowthGovernor.maxBatch||calls>=GrowthGovernor.dailyCalls)reason+=' Budget reached.'
  else if(r.access==='user_account_quota'||r.access==='volunteer_opt_in'){mode='one_tap_connect';reason='Manual consent and provider setup required. No automated use.'}
  else if(!r.agentAllowed)reason+=' No reviewed adapter.'
  else if(document.hidden||['MINIMAL','PAUSE_NONESSENTIAL','REDUCED_NETWORK'].includes(status().level?.id))reason+=' Wait for a quieter window.'
  else if(r.access==='local_device'&&['compression','embeddings','index'].includes(action)){mode='auto_local';reason='Local index window'}
  else if(id==='wikimedia'&&action==='topic'&&navigator.onLine&&p.master_firewall===false&&p.channels?.web===true&&['US','global'].includes(this.region)){mode='public_read';reason='Approved public topic'}
  else reason+=' Review web permission and region.'
  const allowed=mode==='auto_local'||mode==='public_read'
  if(consume&&allowed){
   data.use[id]={period:periodStart(r.quota.period),used:r.quota.limitPerPeriod-remaining+amount,last:Date.now()}
   data.today=today;data.calls=calls+1
  }
  data.ledger=[{...gate,action,mode,reason,used:allowed&&consume},...data.ledger].slice(0,120)
  localStorage.setItem(this.key,JSON.stringify(data))
  return {allowed,mode,reason,remainingQuota:this.getRemaining(r),risk:gate.risk}
 }
 reserve(id:string,action:string){
  const uid=this.uid
  const f=()=>{if(uid!==this.uid)throw Error('Session changed');return this.evaluateRequest(id,action,1,true)}
  return navigator.locks?navigator.locks.request(this.key,f):f()
 }
}
export const freeResourceBroker=new FreeResourceBroker()
export const computeBroker={
 discover:(tag:string)=>freeResourceBroker.discover(undefined,[tag]),
 acquire:(source:string,task:string)=>freeResourceBroker.reserve(source,task)
}
