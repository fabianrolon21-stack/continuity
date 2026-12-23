import {COMMONS_REGISTRY,type Period,type CommonsResource} from './commonsRegistry'
import {status} from './bison/sustainability/resourceSteward'
import {readCached} from './bison/privacy/firewallPolicy'
import {inBubble} from './containment'
import {runButterflyGate} from './butterflyGate'
import {resourceSteward} from './resourceSteward'
import {spend,noCredits} from './computeBudget'
import {emit} from './sanctuary'
const session=()=>{const key='bison.session';if(!sessionStorage.getItem(key))sessionStorage.setItem(key,crypto.randomUUID());return sessionStorage.getItem(key)}
export function periodStart(period:Period,d=new Date()){
 const now=new Date(d)
 if(period==='week')now.setUTCDate(now.getUTCDate()-(now.getUTCDay()+6)%7)
 return period==='session'?session():now.toISOString().slice(0,period==='month'?7:10)
}
export const GrowthGovernor={dailyCalls:48,maxBatch:4}
type Options={refId?:string;jurisdictionAllowed?:boolean;dataVolumeMB?:number;tokens?:number;charge?:number;consent?:boolean}
export class FreeResourceBroker{
 uid=''
 disabled=false
 private pending=Promise.resolve()
 bind(user:any){this.uid=user?.id||'';this.disabled=!!(user?.force_local||user?.incident_mode||user?.automation_disabled||user?.autonomy_enabled===false)}
 get key(){return 'bison.budget.2.'+this.uid}
 get region(){return localStorage.getItem('bison.region.'+this.uid)||'global'}
 get state(){return JSON.parse(localStorage.getItem(this.key)||'{"use":{},"ledger":[]}')}
 getRemaining(r:CommonsResource){
  const rec=this.state.use[r.id],p=periodStart(r.quota.period)
  return Math.max(0,r.quota.limitPerPeriod-(rec?.period===p?rec.used:0))
 }
 discover(category?:string,tags:string[]=[]){
  return COMMONS_REGISTRY.filter(r=>(!category||r.category===category)&&r.agentAllowed&&(!tags.length||tags.some(t=>r.butterflyTags.includes(t)))&&this.getRemaining(r)>0).map(r=>({...r,remainingQuota:this.getRemaining(r)}))
 }
 private request(id:string,action:string,amount:number,opts:Options,consume:boolean){
  const uid=this.uid
  const job=async()=>{
   const r=COMMONS_REGISTRY.find(x=>x.id===id)
   const closed={allowed:false,mode:'blocked',reason:'Locked in bubble',remainingQuota:0,branchSummary:''}
   if(!uid||uid!==this.uid||inBubble())return closed
   const local=r?.access==='local_device',publicRead=r?.access==='public_open',paired=r?.access==='volunteer_opt_in'
   const g=runButterflyGate({type:local?'local_idle':publicRead?'public_open':paired?'opt_in_mesh':r?.id==='funded'?'funded':'user_token_tier',target:r?.id||'unknown',purpose:action,estimatedCost:amount,dataVolumeMB:opts.dataVolumeMB??0,
    usesUserToken:!!r?.requiresUserToken,agentAllowed:r?.agentAllowed===true,jurisdictionAllowed:opts.jurisdictionAllowed!==false&&(local||['US','global'].includes(this.region))})
   const win=local&&g.allow?await resourceSteward.evaluateLocalWindow():null
   if(uid!==this.uid||inBubble())return closed
   const data=this.state,remaining=r?this.getRemaining(r):0,p=readCached()
   // Online Council makes one provider request for each of its five roles.
   const debit=id==='platform'&&action==='council'?amount*5:amount
   const today=periodStart('day'),calls=data.today===today?data.calls:0
   let mode='blocked',reason=g.reason
   const open=(key:string)=>p.master_firewall===false&&p.channels?.[key]===true
   const supported=!!r&&['byok','platform','paired','connector'].includes(r.id)
   if(!g.allow||!r)mode=g.mode==='sandbox_only'?'sandbox_only':'blocked'
   else if(this.disabled||p.lockdown)reason='Controls paused.'
   else if(!Number.isSafeInteger(amount)||amount<1||debit>remaining||amount>GrowthGovernor.maxBatch||calls+debit>GrowthGovernor.dailyCalls)reason='Budget reached.'
   else if(!local&&!publicRead&&(!supported||!opts.consent)){
    mode='one_tap_connect';reason='Owner approval and provider setup required. Nothing connected.'
   }else if(document.hidden||['MINIMAL','PAUSE_NONESSENTIAL','REDUCED_NETWORK'].includes(status().level?.id))reason='Wait for a quieter window.'
   else if(local&&!win?.allowed)reason=win?.reason||'Lending unavailable.'
   else if(local&&['compression','embeddings','index'].includes(action)){mode='auto_local';reason='Idle local window.'}
   else if(id==='wikimedia'&&action==='topic'&&navigator.onLine&&open('web')){mode='auto_local';reason='One approved public topic.'}
   else if(['meteo','fx','reference'].includes(id)&&action==='read'&&navigator.onLine&&open(id==='meteo'?'weather':'web')){mode='auto_local';reason='One approved public reference.'}
   else if(id==='platform'&&opts.consent&&open('external_ai')&&!noCredits()&&navigator.onLine&&['model','web','council'].includes(action)&&(action!=='web'||open('web'))){mode='approved';reason='Approved AI request.'}
   else if(id==='connector'&&opts.consent&&action==='summary'&&open('custom_api')&&navigator.onLine){mode='approved';reason='Read one allowlisted app summary.'}
   else if(id==='byok'&&opts.consent&&open('custom_api')&&open('external_ai')&&['local','remote'].includes(action)){mode='approved';reason='One derived summary.'}
   else if(id==='paired'&&opts.consent&&open('tools')&&action==='synthetic'){mode='approved';reason='One signed local test.'}
   else reason='Review the channel, region and available credits.'
   let allowed=mode==='auto_local'||mode==='approved'
   if(consume&&allowed&&r){
    try{
     const source=local?'local_device':publicRead||id==='connector'?'public_open':id==='platform'?'platform_credits':id==='paired'?'paired':action==='local'?'byok_local':'byok_remote'
     await spend(publicRead?'crawl':local?'dream':'agent',opts.charge??1,opts.refId||crypto.randomUUID(),source,{approved:true,tokens:opts.tokens})
    }catch{allowed=false;mode='blocked';reason='Energy or token budget reached.'}
    if(uid!==this.uid||inBubble())return closed
    if(allowed){
     // A settings change during the reservation invalidates the dispatch.
     const policyNow=readCached()
     if(this.disabled||policyNow.lockdown||!local&&JSON.stringify(policyNow)!==JSON.stringify(p)){allowed=false;mode='blocked';reason='Permissions changed.'}
    }
    if(allowed){
     data.use[id]={period:periodStart(r.quota.period),used:r.quota.limitPerPeriod-remaining+debit,last:Date.now()}
     data.today=today;data.calls=calls+debit
    }
   }
   if(!allowed)reason+=' '+g.safeAlternative+' '+g.stamp
   const receipt={id:crypto.randomUUID(),at:Date.now(),source:r?.id||'unknown',action:action.slice(0,60),mode,reason,risk:g.riskScore,butterfly:g.butterflyScore,stamp:g.stamp,branches:g.branches,quotaUnits:allowed&&consume?debit:0,energy:allowed&&consume?opts.charge??1:0,used:allowed&&consume}
   data.ledger=[receipt,...data.ledger]
   // Write the receipt and reservation together. Full storage prevents dispatch.
   localStorage.setItem(this.key,JSON.stringify(data))
   if(mode==='one_tap_connect')emit('approval')
   if(allowed&&consume)emit(publicRead||id==='connector'?'crawl':local?'collect':paired?'paired':'lookup')
   return {allowed,mode,reason,remainingQuota:r?this.getRemaining(r):0,risk:g.riskScore,stamp:g.stamp,branchSummary:g.branchSummary}
  }
  if(navigator.locks)return navigator.locks.request(this.key,job)
  const p=this.pending.then(job)
  this.pending=p.then(()=>{},()=>{})
  return p
 }
 evaluateRequest(id:string,action:string,amount=1,opts:Options={}){return this.request(id,action,amount,opts,false)}
 reserve(id:string,action:string,opts:Options={}){return this.request(id,action,1,opts,true)}
}
export const freeResourceBroker=new FreeResourceBroker()
export const computeBroker={
 discover:(tag:string)=>freeResourceBroker.discover(undefined,[tag]),
 acquire:(source:string,task:string,opts:Options={})=>freeResourceBroker.reserve(source,task,opts)
}
export async function requireCompute(source:string,action:string,opts:Options={}){
 const gate=await computeBroker.acquire(source,action,{...opts,consent:true})
 if(!gate.allowed||inBubble())throw Error(gate.reason)
}
