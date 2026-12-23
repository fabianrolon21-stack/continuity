import {startBudget,debt,spend,giveBack,recoverEnergy} from '../computeBudget'
import {bindJourney,emit} from '../sanctuary'
import {resourceSteward} from '../resourceSteward'
import {useEffect,useState,useSyncExternalStore} from 'react'
import {disk,facts} from '../fabric'
import {readCached,CHANNELS} from '../bison/privacy/firewallPolicy'
import {computeBroker} from '../freeResourceBroker'
import {inBubble,requireOutside} from '../containment'
import {deviceTwin,eventBus} from '../deviceTwin'
import {chronological,SCALES,avg} from './model'
import {digest,blind} from './protocol'
import {calibration,sealPrediction,resolvePrediction,personalRows,ruleFrom} from './hindsight'
import WallWorker from './study.worker.ts?worker&inline'

const blank=():any=>({revision:0,threads:[],predictions:[],observations:[],current:null,used:{},reports:[],insights:[],shadow:[],battles:[],agents:{council:true,shadow:true,external:false,commons:false},exchanges:[],rules:[],tools:[],tone:'Mirror',energyCost:0,clarity:0,stress:0,bond:0})
let uid='',epoch=0,data=blank(),running='',issue='',ready=false,revision=0,queue:Promise<any>=Promise.resolve()
const listeners=new Set<()=>void>()
const notify=()=>{revision++;listeners.forEach(fn=>fn())}
const subscribe=(fn:()=>void)=>{listeners.add(fn);return ()=>{listeners.delete(fn)}}
const storage='spine-v1'
export const snapshot=()=>data
export function useSpine(){
 useSyncExternalStore(subscribe,()=>revision)
 return {d:data,running,issue,ready,uid}
}
export function vitals(s=deviceTwin.state,d=data){
 const cal=calibration(d.predictions)
 const clamp=(v:number)=>Math.round(Math.min(100,Math.max(0,v)))
 const [food,water,energy,bond,clarity]=s.needs.map(clamp)
 const adjusted=clamp(clarity+d.clarity-Math.min(6,cal.due.filter(r=>Date.now()-r.opensAt>86400000).length))
 return {at:Date.now(),battery:clamp(s.battery),stress:clamp(s.stress+d.stress),energy:clamp(energy-d.energyCost-debt()),food,water,bond:clamp(bond+d.bond),clarity:adjusted,rested:Date.now()-Number(d.sleptAt)<86400000,simulated:s.mode==='SIMULATED'}
}
export function useTwin(){
 const [state,render]=useState(deviceTwin.state)
 useEffect(()=>eventBus.on('twin:tick',()=>render(deviceTwin.state)),[])
 const {d}=useSpine()
 return vitals(state,d)
}
export function signal(message=''){issue=message;notify()}
export function haptic(){try{if(!inBubble()&&navigator.userActivation?.isActive)navigator.vibrate?.(15)}catch{}}
export function bindSpine(owner:string,allowAuto=false){
 uid=owner||'';data=blank();running='';ready=!uid;issue=''
 startBudget(uid,()=>ready?vitals().energy:0)
 const disconnect=bindJourney(uid),unwatch=resourceSteward.bind(uid)
 const v=++epoch
 if(uid)void disk(uid,storage).then(row=>{
  if(v!==epoch)return
  data={...blank(),...row};ready=true;notify()
  void collectOnce()
 }).catch(()=>{if(v===epoch)signal('Device storage unavailable. Nothing was overwritten.')})
 const refresh=async()=>{
  if(v!==epoch||!uid||inBubble()||!ready)return
  const next=await disk(uid,storage).catch(()=>null)
  if(v===epoch&&next?.revision>data.revision){data=next;notify()}
 }
 const recover=async()=>{
  if(v!==epoch||!ready||!uid||inBubble())return
  const due=Date.now()-Number(data.lastCanary||0)>6*3600000
  await recoverEnergy().catch(()=>{})
  if(v!==epoch)return
  emit('wake')
  const saved=await update(x=>{x.sleptAt=Date.now();x.energyCost=0;x.stress=Math.max(0,x.stress-2)})
  if(!saved||v!==epoch||running||!due||!allowAuto||!data.autoCanary||!data.agents.shadow||document.hidden)return
  try{
   const battery=await (navigator as any).getBattery?.()
   if(!battery?.charging||v!==epoch||inBubble())return
   if(resourceSteward.active||!(await resourceSteward.evaluateLocalWindow()).allowed)return
   const gate=await computeBroker.acquire('local-device','index')
   if(gate.allowed&&v===epoch&&data.autoCanary&&data.agents.shadow&&!document.hidden&&!resourceSteward.active)await resourceSteward.runSlice(signal=>run('canary',{kind:'periodic',signal}))
  }catch{/* Unsupported devices keep the manual control. */}
 }
 const collectOnce=async()=>{
  if(v!==epoch||!ready||!uid||inBubble()||!data.collectTwin||document.hidden||resourceSteward.paused||!allowAuto)return
  const t=vitals(),day=new Date().toISOString().slice(0,10)
  if(t.simulated||data.lastTwinDay===day||sourceRows('twin').length>=1024)return
  await update(d=>{
   if(!d.collectTwin||d.lastTwinDay===day)return
   d.lastTwinDay=day;d.collectTwin--
   d.observations.push({id:crypto.randomUUID(),source:'twin',order:sourceRows('twin',d).length,t:t.at,y:Number(t.energy>=40),x:{energy:t.energy,stress:t.stress,clarity:t.clarity,bond:t.bond}})
  })
  if(v===epoch)emit('collect',{total:1})
 }
 const timer=setInterval(collectOnce,60000)
 const day=()=>{
  if(v!==epoch||!ready||inBubble())return
  const due=calibration(data.predictions).due.length
  emit('predict',{total:due})
  emit('act',{total:data.reports.length})
  void refresh()
  emit('rest')
 }
 window.addEventListener('bison:day',day)
 const off=eventBus.on('mirror:change',()=>void refresh())
 window.addEventListener('focus',refresh);window.addEventListener('bison:wake',recover)
 return ()=>{epoch++;clearInterval(timer);disconnect();unwatch();startBudget('',()=>0);uid='';window.removeEventListener('bison:day',day);off();window.removeEventListener('focus',refresh);window.removeEventListener('bison:wake',recover)}
}
export function update(mutator:(x:any)=>void){
 const version=epoch,owner=uid
 const doWork=async()=>{
  if(!owner||!ready||version!==epoch)throw Error('Sign in and wait for device storage.')
  requireOutside()
  const previous=await disk(owner,storage)
  if(version!==epoch)return
  const next={...blank(),...(previous||data)}
  mutator(next)
  next.revision++
  await disk(owner,storage,next,next.revision-1)
  if(version!==epoch)return
  if(next.clarity!==data.clarity||next.bond!==data.bond)window.dispatchEvent(new Event('spine:reward'))
  data=next;issue='';notify();eventBus.emit('mirror:change','updated')
 }
 const job=()=>navigator.locks?navigator.locks.request('spine:'+owner,doWork):doWork()
 const result=queue.then(async()=>{await job();return true})
 queue=result.catch(()=>{})
 return result.catch(e=>{signal(e.message||'Could not save changes.');return false}).then(v=>v!==false)
}
export const rememberThread=(title:string,type='thought',options:any={})=>update(d=>{
 const text=title.trim().slice(0,300)
 if(!text)return
 const row={id:crypto.randomUUID(),title:text,type,at:Date.now(),status:'open',...options}
 d.threads.unshift(row)
})
export const todayPrompt='What’s one decision you’re avoiding today?'
export function shadowBars(d=data){
 const stats=calibration(d.predictions,'All',true),last=d.predictions[0]?.decision.madeAt||d.threads[0]?.at
 return [last?Math.max(0,100-Math.floor((Date.now()-last)/86400000)*5):0,
  Math.min(100,(d.threads.length+facts().count)*4),Math.max(0,100-(d.energyCost+debt())*3),
  stats.n?Math.round(100*avg(stats.rows.map(r=>1-Math.abs(r.probability-r.shadow.p)))):null,stats.percent]
}
export async function seal(form:any){
 const v=epoch
 const result=await sealPrediction(form,vitals(),data.predictions)
 if(v!==epoch)return false
 return update(d=>{
  if(d.predictions.some(q=>q.decision.title===result.decision.title&&!q.revealedAt&&q.claim===result.claim))throw Error('This call is already sealed.')
  d.predictions.unshift(result)
  d.threads.unshift({id:result.decisionId,title:result.decision.title,at:Date.now(),status:'sealed',type:'decision'})
  d.shadow.unshift({id:result.shadow.id,kind:'predict_user',createdAt:Date.now(),hash:result.shadowHash,decisionId:result.decisionId,state:shadowBars(d)})
 }).then(ok=>{if(ok)emit('seal');return ok})
}
export async function resolve(id:string,yes:number,process:string,note:string){
 const v=epoch
 const result=await resolvePrediction(data.predictions.find(p=>p.id===id),yes,process,note)
 if(v!==epoch)return false
 return update(d=>{
  const i=d.predictions.findIndex(r=>r.id===id&&!r.revealedAt)
  if(i<0)throw Error('That call was already scored.')
  d.predictions[i]=result
  d.battles.unshift(result.battle)
  const shadow=d.shadow.find(t=>t.decisionId===result.decisionId)
  if(shadow)Object.assign(shadow,{verdict:result.battle.outcome==='tie'?'agree':result.battle.outcome+'_wins',brier:result.score.shadow,actual:yes,probability:result.shadow.p})
  const thread=d.threads.find(t=>t.id===result.decisionId)
  if(thread)thread.status='reviewed'
  d.clarity=Math.min(24,d.clarity+(result.score.brier<=.09?3:1))
  d.bond=Math.min(15,d.bond+1)
 }).then(ok=>{if(ok){emit('autopsy');emit('battle',{winner:result.battle.outcome});void recoverEnergy(1).catch(()=>{})}return ok})
}
export function work(action:string,input:any,signal?:AbortSignal):Promise<any>{
 const worker=new WallWorker()
 return new Promise((resolve,reject)=>{
  const finish=()=>{signal?.removeEventListener('abort',stop);clearTimeout(timer);worker.terminate();window.removeEventListener('bison:contain',stop)}
  const stop=()=>{finish();reject(Error('Study paused. Retry when ready.'))}
  const timer=setTimeout(stop,20000)
  if(signal?.aborted)return stop()
  signal?.addEventListener('abort',stop,{once:true})
  window.addEventListener('bison:contain',stop)
  worker.onerror=stop
  worker.onmessage=({data})=>{finish();if(data.error)reject(Error(data.error));else resolve(data.result)}
  worker.postMessage({action,input})
 })
}
export function sourceRows(source:string,d=data){
 if(source==='personal')return personalRows(d.predictions)
 return d.observations.filter(r=>r.source===source).sort((a,b)=>a.t-b.t)
}
export function channelOpen(source:string){
 const channel=source.split(':')[1],p=readCached()
 return !source.startsWith('channel:')||CHANNELS.some(x=>x.id===channel)&&!p.lockdown&&!p.master_firewall&&p.channels[channel]===true
}
export function addEvents(values:number[],source='manual',meta:any={}){
 return update(d=>{
  if(meta.threadId&&d.observations.some(x=>x.x?.threadId===meta.threadId))throw Error('Already rated.')
  if(!channelOpen(source))throw Error('That source is closed in Privacy.')
  if(values.length+sourceRows(source,d).length>1024||!values.length||values.some(y=>y!==0&&y!==1))throw Error('Use 1 to 1,024 ordered zeroes or ones per source.')
  const start=sourceRows(source,d).length
  const time=Math.max(Date.now()-values.length+1,(sourceRows(source,d).at(-1)?.t||0)+1)
  values.forEach((y,i)=>d.observations.push({id:crypto.randomUUID(),source,channel:source.split(':')[1]||'local',order:start+i,t:time+i,y,x:{...meta,imported:values.length>1}}))
 })
}
const opts=()=>({seed:crypto.getRandomValues(new Uint32Array(1))[0],kind:'block_shuffle',budget:16,scales:SCALES})
export function controls(){return opts()}
export async function run(action:string,input:any={}){
 if(running||inBubble())return
 const version=epoch,owner=uid,s=data.current
 if(!uid||!ready){signal('Sign in to use a private study.');return}
 running=action;issue='';notify()
 const commit=async(fn:(d:any)=>void)=>{
  if(version!==epoch||inBubble())return false
  return update(d=>{
   if(d.current?.ds.id!==s?.ds.id||d.current?.step!==s?.step||d.current?.frozen?.hash!==s?.frozen?.hash)throw Error('This study has advanced in another tab.')
   fn(d)
  })
 }
 try{
  if(action==='retire'&&s&&!s.report){
   await commit(d=>{
    d.used[s.source]={n:s.ds.observationIds.length,at:s.ds.lastTime,revealed:Date.now()}
    d.current=null
   })
   return
  }
  if(action==='canary'&&!data.agents.shadow)throw Error('Enable Shadow studies in Privacy.')
  const stages={ghost:1,search:2,freeze:4,predict:4,reveal:5,finish:9}
  if(Object.hasOwn(stages,action)&&s?.step!==stages[action]||action==='freeze'&&s.frozen||action==='predict'&&!s.frozen)throw Error('That step has already closed.')
  const battery=await (navigator as any).getBattery?.().catch(()=>null)
  if(document.hidden||battery&&!battery.charging&&battery.level<.12)throw Error('Wait for a visible tab and enough battery.')
  if(action==='collect'){
   if(s)throw Error('Finish your current study.')
   const {source}=input,rows=sourceRows(source),last=data.used[source]||{}
   if(!channelOpen(source))throw Error('Open the source in Privacy first.')
   const {train,targets,ds}=chronological(rows,last.n||0)
   if(last.at&&targets.some(t=>t.t<=last.at||t.availableAt&&t.availableAt<=last.revealed))throw Error('The confirmation window needs fresh outcomes.')
   const commitment=await digest(targets)
   Object.assign(ds,{commitment})
   if(version!==epoch)return
   await disk(owner,'sealed:'+ds.id,targets)
   const meta=blind(targets).map(row=>source==='personal'?row:{id:row.id,t:row.t,order:row.order})
   await commit(d=>{
    if((d.used[source]?.n||0)!==(last.n||0))throw Error('A new window is required.')
    d.current={ds,train,meta,commitment,source,step:1,opts:{...opts(),source}}
   })
  }else if(action==='canary'){
   const seed=crypto.getRandomValues(new Uint32Array(1))[0]
   await spend('canary',2)
   if(version!==epoch||inBubble())return
   emit('canary')
   const result=await work('canary',{kind:input.kind,seed},input.signal)
   if(result.passed&&version===epoch)await recoverEnergy(1)
   await commit(d=>{d.lastCanary=Date.now();d.shadow.unshift({id:crypto.randomUUID(),...result,world:result.kind,kind:'canary',createdAt:Date.now()})})
  }else if(action==='ghost'){
   const o={...s.opts,kind:input.kind}
   const ghost=await work('ghost',{y:s.train.map(r=>r.y),...o})
   await commit(d=>Object.assign(d.current,{ghost,opts:o,step:2}))
  }else if(action==='search'){
   const o={...s.opts,budget:input.budget,scales:input.scales}
   await spend('wall_sweep',2,s.ds.id)
   if(version!==epoch||inBubble())return
   emit('observe')
   const models=await work('search',{train:s.train,opts:o})
   emit('search',{total:models.length,kept:models.filter(m=>m.status==='candidate').length})
   await commit(d=>Object.assign(d.current,{models,opts:o,step:3}))
  }else if(action==='freeze'){
   const frozen=await work('freeze',s)
   await commit(d=>Object.assign(d.current,{frozen,step:4}))
  }else if(action==='predict'){
   const packet=await work('predict',{frozen:s.frozen,meta:s.meta})
   await commit(d=>Object.assign(d.current,{packet,step:5}))
  }else if(action==='reveal'){
   if(s.step!==5||s.ds.holdoutTouched||data.used[s.source]?.at>=s.meta[0].t)throw Error('Already scored.')
   await spend('wall_sweep',1,s.ds.id)
   if(version!==epoch||inBubble())return
   emit('reveal')
   const targets=await disk(owner,'sealed:'+s.ds.id)
   if(await digest(targets)!==s.commitment)throw Error('The sealed outcomes changed.')
   // Claim the window before the worker sees its outcomes, even in competing tabs.
   if(!await commit(d=>{
    if(d.current.ds.holdoutTouched!==0||d.used[s.source]?.at>=s.meta[0].t)throw Error('Already scored.')
    d.current.ds.holdoutTouched=1
    d.current.scoring=true
   }))return
   const report=await work('reveal',{targets,ds:s.ds,frozen:s.frozen,packet:s.packet})
   const guess=input.guess
   if(Number.isFinite(guess)&&guess>=0&&guess<=1)report.call={guess,actual:targets[0].y,p:s.packet.values[0].point[0]}
   let shadow
   if(s.train.length>=132&&data.agents.shadow){
    let loan=''
    try{
     loan=await spend('shadow_run',1,s.ds.id,'shadow_borrow')
     if(version!==epoch||inBubble())return
     shadow=await work('shadow',{rows:s.train,last:data.used['shadow-'+s.source]?.n||0,opts:s.opts,comparisonMeta:s.meta})
     shadow.divergence=avg(shadow.forecast.map((v,i)=>Math.abs(v-s.packet.values[0].point[i])))
     report.divergence=shadow.divergence
     report.diverged=shadow.divergence>.2
    }catch{shadow=null}finally{if(loan)await giveBack(loan)}
   }
   await commit(d=>{
    if(d.used[s.source]?.at>=s.meta[0].t)throw Error('Already scored.')
    const ds={...s.ds,holdoutTouched:1}
    d.used[s.source]={n:ds.observationIds.length,at:ds.lastTime,revealed:Date.now()}
    if(shadow){
     d.used['shadow-'+s.source]={n:shadow.held}
     d.shadow.unshift({...shadow,id:crypto.randomUUID(),kind:'shadow_pipeline',createdAt:Date.now(),verdict:shadow.report.verdict,source:s.source,state:shadowBars(d)})
    }
    const entry={...report,ds,frozen:s.frozen,packet:s.packet,candidates:s.models,shadowId:shadow?.report.id}
    d.reports.unshift(entry)
    Object.assign(d.current,{ds,report,scoring:false,step:6})
    if(report.verdict==='survives')d.clarity=Math.min(24,d.clarity+1)
    d.stress=Math.min(20,d.stress+2)
   })
   if(version===epoch&&data.current?.report){
    emit(report.verdict==='survives'?'observe':report.verdict==='chance'?'chance':'wall',{total:s.models.length,kept:report.survivingModelIds.length})
    if(shadow)emit(report.diverged?'diverge':'agree')
   }
  }else if(action==='finish'){
   if(!s.report||s.step!==9)throw Error('Reveal your forecast first.')
   await commit(d=>{
    const r=d.reports.find(t=>t.id===s.report.id)
    r.saved=true;d.current=null;d.clarity=Math.min(24,d.clarity+2)
    for(const id of r.survivingModelIds){
     const model=s.frozen.artifacts.find(m=>m.id===id)
     d.insights.unshift({id:crypto.randomUUID(),reportId:r.id,at:Date.now(),title:model.label+' · '+r.summary})
     const rule=ruleFrom(model,r)
     if(rule)d.rules.unshift(rule)
    }
   })
  }else if(action==='next'&&s&&[3,6,7,8].includes(s.step))await commit(d=>{d.current.step++})
 }catch(e){if(version===epoch)signal(e.message||'Study paused.')}
 finally{if(version===epoch){running='';notify()}}
}
export function shareReview(id:string,choice:boolean){
 return update(d=>{
  const x=d.shadow.find(a=>a.id===id)
  if(!x||x.promoted!==undefined||x.report?.verdict!=='survives')throw Error('This result cannot be promoted.')
  x.promoted=choice
  if(choice){
   d.insights.unshift({id:crypto.randomUUID(),at:Date.now(),reportId:x.report.id,title:'Shadow · '+x.report.summary})
   d.clarity=Math.min(24,d.clarity+1)
   for(const id of x.report.survivingModelIds){
    const rule=ruleFrom(x.frozen.artifacts.find(m=>m.id===id),x.report)
    if(rule)d.rules.unshift(rule)
   }
  }
 })
}
