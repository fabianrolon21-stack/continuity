import {calibration,personalRows} from './wall/hindsight'
import {predict,personal} from './wall/model'
import {facts,disk} from './fabric'
import {work,vitals,snapshot,addEvents} from './wall/state'
import {recoverEnergy,spend,noCredits,tired} from './computeBudget'
import {freeResourceBroker} from './freeResourceBroker'
import {emit} from './sanctuary'
import {inBubble} from './containment'
import {cachedRate,referenceFor,publicRate} from './approvedSources'
export interface ClarityBrief{
 id:string;request:string;quickRead:string;threadId?:string;createdAt:number;baseline:number;confidence:number;skill:number
 layers:{checked:any;pattern:any;history:any;shadow:any;baseRates:any[];risks:any;dataGaps:string[]}
 status:'quick'|'deep_pending'|'deep_done';energyCost:number;channelsUsed:string[];actions:string[]
}
export function shortRead(text:string){
 const p=String(text||'').trim().split(/(?<=[.!?。？！])\s+/).slice(0,2).join(' ')
 return p.length>240?p.slice(0,236).replace(/\s+\S*$/,'')+'…':p
}
export function topicFor(q:string){
 return /salary|price|money|rent|offer|freelance|loan|spend|pay|invest|\$/i.test(q)?'Money':/job|work|resign|career|office|boss/i.test(q)?'Work':/say|relationship|friend|partner|message|confess/i.test(q)?'Relationships':/health|sleep|rest\b|exercise/i.test(q)?'Health':/music|writing|art\b|creativ/i.test(q)?'Creative':'Other'
}
export function riskFor(q:string,risk=false){
 const type=topicFor(q),high=risk||/quit|resign|delete|loan|move|now or never/i.test(q)||type==='Money',loss=/delete|send|publish|leak|hurt/i.test(q)
 const [unknown,flip]=({
  Money:['Net cost, timing and income stability','If the downside would affect essentials, pause and check the actual numbers.'],
  Work:['Hours, alternatives and consequences at work','If there’s no fallback for lost pay, try a smaller change first.'],
  Relationships:['How the other person feels and what they want','If they asked for space, stop at a private draft.'],
  Health:['How you feel today and what has changed','If you feel worse, pause the experiment and seek support.'],
  Creative:['How much time a first draft needs','If it displaces a deadline, cut the scope to one sketch.'],
  Other:['What you would give up and which constraints matter','If the step can’t be undone, wait and check the downside first.']
 })[type]
 return {stakes:risk||high||loss?'high':type==='Other'?'low':'medium',reversibility:loss||risk?'one-way':high?'costly':'easy',horizonDays:high?90:type==='Other'?7:30,unknown,flip}
}
export function quickBrief(q:string,read:string,d:any,t:any,sim?:any,threadId?:string){
 const type=topicFor(q),relevant=type!=='Other'||!!sim
 // A live personal holdout must never contribute to discovery or narration.
 const active=d.current?.source==='personal'&&!d.current.report
 const history=active?[]:d.predictions
 const c=calibration(history,relevant?type:'All'),shadow=calibration(history,relevant?type:'All',true)
 const yes=c.rows.reduce((s,x)=>s+x.userOutcome.satisfaction,0)
 const report=relevant?d.reports.find(r=>r.source==='personal'):null
 const model=report?.verdict==='survives'&&c.n>=10?report.frozen.artifacts.find(m=>personal.includes(m.id)&&report.survivingModelIds.includes(m.id)):null
 const baseline=model?report.frozen.baseline:.5
 const prediction=model?predict(model.artifact,[{t:t.at,id:'next',order:model.artifact.n,x:{...t,hour:new Date(t.at).getHours(),type}}],0)[0]:baseline
 const confidence=Number.isFinite(prediction)?prediction:baseline
 const shadowP=d.agents.shadow&&c.n&&relevant?(yes+1)/(c.n+2):null
 const gap=shadowP==null?null:Math.abs(shadowP-confidence)
 const tendency=c.n?c.rows.reduce((a,r)=>a+r.score.calibrationDelta,0)/c.n:null
 const source=referenceFor(q),base=source&&!sim?cachedRate(source):null
 return {id:crypto.randomUUID(),request:q,threadId,createdAt:Date.now(),quickRead:shortRead(read),confidence,baseline,skill:report?.scores?.find(s=>s.modelId===model?.id)?.value??0,status:'quick' as const,energyCost:0,channelsUsed:['local',...base?['web']:[]],
  type,source,model:model?.label,hidden:active,
  layers:{
   checked:{observationsN:report?.ds?.observationIds.length||0,scales:report?.frozen.opts.scales||[],hypotheses:report?.frozen.hypotheses||0,fdrQ:report?.scores?.find(x=>x.modelId===model?.id)?.fdrQ,matched:sim?.sourceEntityIds.length,loaded:facts().loaded},
   pattern:{summary:report?.summary,survivedModelIds:report?.survivingModelIds||[],chanceExplainedIds:report?.chanceExplainedModelIds||[]},
   history:{calibration:c.percent,similarDecisionsN:c.n,brier:c.score,tendency,yes},
   shadow:{confidence:shadowP,shadowBrier:shadow.score,userBrier:c.score,diverges:gap!=null&&gap>.2,gap},
   baseRates:base?[base]:[],risks:riskFor(q,sim?.topic==='risk'),dataGaps:['seal_prediction','log_state',c.due.length?'autopsy':source?'open_channel':'collect']
  },actions:['decide','seal_prediction','council','save_vault','forge']} satisfies ClarityBrief&{type:string;source:string;model?:string;hidden:boolean}
}
type Deep={cost:number;note:string;held?:boolean;rate?:any;count?:number;kept?:number}
const jobs=new Map<string,Promise<Deep>>()
const done=new Map<string,Deep>()
// Never spend twice when a component remounts. Cache contains counts only.
export function deepen(id:string,source:string,web:boolean,signal?:AbortSignal):Promise<Deep>{
 const uid=freeResourceBroker.uid,ref=uid+':'+id
 if(jobs.has(ref))return jobs.get(ref)!
 if(done.has(ref))return Promise.resolve(done.get(ref)!)
 const job=(async():Promise<Deep>=>{
  const state=snapshot(),active=state.current?.source==='personal'&&!state.current?.report
  const still=()=>!signal?.aborted&&!inBubble()&&uid===freeResourceBroker.uid&&!!uid
  let cost=0,rate
  if(!still()||document.hidden)return {cost,note:'Quick read only.'}
  if(noCredits()&&!signal)return {cost,note:'Credits paused. Local quick read saved for the next recovery.',held:true}
  const sleep=!!signal
  try{
   if(!sleep)await spend('quick_brief',0,ref)
   if(!sleep&&web&&source&&still()){
    const cached=cachedRate(source)
    try{rate=cached||await publicRate(source,ref);if(!cached&&rate)cost++}catch{/* never substitute an invented reference */}
   }
   if(!still())return {cost,note:'Paused.'}
   const report=state.reports.find(r=>r.source==='personal')
   if(active||!report||!report.ds?.trainEndIndex)return {cost,rate,note:active?'Personal study sealed.':'No completed personal study to recheck.'}
   // Re-run the registered training search. A new confirmation can only happen in Lab.
   const released=new Set(report.ds.observationIds.slice(0,report.ds.trainEndIndex))
   const rows=personalRows(state.predictions),cut=rows.find(r=>r.id===report.ds.holdoutIds[0])?.t
   const train=rows.filter(r=>released.has(r.id)&&r.availableAt<cut)
   if(train.length<64)return {cost,rate,note:'Needs 64 released training events.'}
   const key='brief.'+report.modelHash
   const cached=await disk(uid,key)
   if(cached?.hash===report.modelHash)return {cost,rate,count:cached.count,kept:cached.kept,note:'Cached discovery check.'}
   if(!still())return {cost,note:'Paused.'}
   await spend('wall_sweep',2,ref);cost+=2
   if(!still())return {cost,note:'Paused.'}
   emit('observe')
   const models=await work('search',{train,opts:report.frozen.opts},signal)
   const count=models.length,kept=models.filter(x=>x.status==='candidate').length
   if(still()){
    emit('search',{total:count,kept})
    await disk(uid,key,{count,kept,hash:report.modelHash})
   }
   return {cost,rate,count,kept,note:'Discovery refreshed. Holdout stayed closed.'}
  }catch{return {cost,rate,note:tired,held:true}}
 })().then(result=>{
  if(!result.held)done.set(ref,result)
  else if(uid===freeResourceBroker.uid&&!inBubble()&&uid&&snapshot().reports.some(r=>r.source==='personal')){
   // Coalesce by user. One pending training pass services all briefs without storing requests.
   try{localStorage.setItem('bison.pending-study.'+uid,String(Date.now()))}catch{}
  }
  if(done.size>150)done.delete(done.keys().next().value)
  return result
 }).finally(()=>jobs.delete(ref))
 jobs.set(ref,job)
 return job
}
export async function logTwin(){
 const t=vitals()
 const ok=await addEvents([Number(t.energy>=40)],'twin',{energy:t.energy,stress:t.stress,clarity:t.clarity,bond:t.bond,t:t.at})
 if(ok){emit('save');await recoverEnergy(1).catch(()=>{})}
 return ok
}

export async function prefill(signal:AbortSignal){
 const uid=freeResourceBroker.uid
 if(signal.aborted||!uid||!localStorage.getItem('bison.pending-study.'+uid)||inBubble())return
 const result=await deepen('idle-'+Date.now(),'',false,signal)
 if(!signal.aborted&&uid===freeResourceBroker.uid&&!result.held&&!inBubble()){
  localStorage.removeItem('bison.pending-study.'+uid)
  window.dispatchEvent(new CustomEvent('bison:prefill',{detail:result}))
 }
}
