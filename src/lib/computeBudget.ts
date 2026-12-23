import {inBubble,requireOutside} from './containment'
import {runButterflyGate} from './butterflyGate'
import {emit} from './sanctuary'

export type ComputeSource='twin_energy'|'local_device'|'shadow_borrow'|'byok_local'|'byok_remote'|'platform_credits'|'public_open'|'paired'
export type Purpose='quick_brief'|'wall_sweep'|'shadow_run'|'canary'|'crawl'|'forge'|'dream'|'agent'|'recovery'
export interface ComputeGrant {id:string;source:ComputeSource;enabled:boolean;conditions?:{requireCharging?:boolean;minBatteryPct?:number;idleOnly?:boolean;dailyCapUnits?:number};consentAt?:string}
export interface ComputeLedgerEntry {id:string;at:number;source:ComputeSource;units:number;purpose:Purpose;refId:string;note?:string}
export const caps={daily:48,prompt:4,depth:4,ms:90000,tokens:2048,shadow:8}
let owner='',energy=()=>0,loan='',tail=Promise.resolve(),current:any=null
const stamp=()=>new Date().toISOString().slice(0,10)
export const startBudget=(uid:string,read:()=>number)=>{owner=uid;energy=read;loan='';current=null}
export function budgetState(){
 if(!owner)return {entries:[],units:0,debt:0,credits:'unknown',limit:caps.daily,shadow:0}
 const raw=localStorage.getItem('bison.compute.'+owner)
 if(!current||current.raw!==raw)current={raw,data:JSON.parse(raw||'{"entries":[]}')}
 const d=current.data,today=stamp(),limit=Math.min(caps.daily,Math.max(0,Number(d.limit??caps.daily)))
 return {...d,limit,units:d.day===today?d.units:0,shadow:d.day===today?d.shadow:0,credits:d.credits||'unknown',
 debt:Math.max(0,Number(d.debt||0)-Math.max(0,Math.floor((Date.now()-(d.at||Date.now()))/900000)))}
}
export function debt(){try{return budgetState().debt}catch{return 100}}
function save(d:any){
 requireOutside()
 if(!owner)throw Error('Sign in to track Energy.')
 localStorage.setItem('bison.compute.'+owner,JSON.stringify(d))
 window.dispatchEvent(new Event('bison:budget'))
}
export function serial<T>(name:string,fn:()=>T|Promise<T>):Promise<T>{
 const uid=owner
 const guard=()=>{if(owner!==uid||inBubble())throw Error('Session changed.');return fn()}
 if(navigator.locks)return navigator.locks.request(name,async()=>guard()) as Promise<T>
 const result=tail.then(guard)
 tail=result.then(()=>{},()=>{})
 return result
}
const locked=<T>(fn:()=>T)=>serial('bison.cost.'+owner,fn)
export const setLimits=(limit:number,credits:string)=>locked(()=>{
 if(!Number.isInteger(limit)||limit<0||limit>caps.daily||!['low','unknown','available','exhausted'].includes(credits))throw Error('Invalid limits.')
 save({...budgetState(),limit,credits})
})
export const noCredits=()=>['low','exhausted'].includes(budgetState().credits)
export async function creditError(e:any){
 if(!inBubble()&&owner&&(/credits?|quota|payment|rate limit/i.test(String(e?.message||e))||[402,429].includes(e?.status||e?.response?.status)))
  await locked(()=>save({...budgetState(),credits:'exhausted'}))
}
export const tired='Quick read only. Try Deep Sleep or charging for a full sweep.'
export async function spend(purpose:Purpose,units:number,refId:string=crypto.randomUUID(),source:ComputeSource='twin_energy',options:{tokens?:number;depth?:number;started?:number;approved?:boolean}={}){
 return locked(()=>{
  const d=budgetState(),day=stamp(),at=Date.now()
  const external=!['twin_energy','local_device','shadow_borrow'].includes(source)
  const gate=runButterflyGate({type:external?'knowledge_ingest':'internal',target:source,purpose,estimatedCost:units,dataVolumeMB:0,
   usesUserToken:source==='byok_remote',agentAllowed:!external||options.approved===true,jurisdictionAllowed:true})
  const id=crypto.randomUUID(),prior=d.entries.filter(e=>e.refId===refId&&e.units>0)
  const overflow=!Number.isSafeInteger(units)||units<0||!Number.isFinite(d.limit)||!Number.isFinite(d.units)||prior.reduce((n,e)=>n+e.units,0)+units>caps.prompt||d.units+units>d.limit||
    (options.tokens||0)>caps.tokens||(options.depth||0)>caps.depth||at-(options.started||at)>caps.ms||!gate.allow||
    source==='platform_credits'&&noCredits()||source==='shadow_borrow'&&(loan||d.shadow+units>caps.shadow||d.borrowedUntil>at)
  const blocked=overflow||units>0&&energy()<units+2
  const entry={id,source,at,refId,purpose,units:blocked?0:units,note:blocked?'cap':'allocated',risk:gate.riskScore,butterfly:gate.butterflyScore,branches:gate.branches}
  if(!blocked&&source==='shadow_borrow'){d.shadow+=units;d.borrowedUntil=at+caps.ms;d.loan=id}
  save({...d,day,units:d.units+entry.units,debt:d.debt+entry.units,at:entry.units?at:d.at,entries:[entry,...d.entries]})
  if(blocked){emit('budget_hit');throw Error(tired)}
  if(source==='shadow_borrow'){loan=id;emit('shadow_borrow')}
  else if(units)emit('spend',{units})
  return id
 })
}
export async function giveBack(id:string){
 if(!id||id!==loan)return
 if(inBubble()){
  window.addEventListener('bison:release',()=>void giveBack(id).catch(()=>{}),{once:true})
  return
 }
 loan=''
 await locked(()=>{
  const d=budgetState()
  if(d.loan!==id)return
  save({...d,loan:'',borrowedUntil:0,entries:[{id:crypto.randomUUID(),at:Date.now(),source:'shadow_borrow',purpose:'shadow_run',units:0,refId:id,note:'returned'},...d.entries]})
  emit('returned')
 })
}
export const recoverEnergy=(bonus=100)=>locked(()=>{
 const d=budgetState(),recovery=Math.min(bonus,d.debt)
 if(!recovery)return
 save({...d,debt:d.debt-recovery,at:Date.now(),entries:[{id:crypto.randomUUID(),at:Date.now(),source:'twin_energy',purpose:'recovery',units:-recovery,refId:'care'},...d.entries]})
})
export async function metered<T>(purpose:Purpose,fn:()=>Promise<T>,units=1){
 await spend(purpose,units)
 if(purpose==='forge')emit('tool')
 return fn()
}
