import {digest} from './protocol.ts'
import {avg,brier} from './model.ts'
const DAY=86400000
export const dates=[7,30,90]
export const categories=['Work','Relationships','Money','Health','Creative','Other']
export const dateKey=(ms=Date.now())=>{
 const d=new Date(ms)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function streak(days:string[],now=Date.now()){
 const present=new Set(days)
 const d=new Date(now)
 if(!present.has(dateKey(now)))d.setDate(d.getDate()-1)
 let total=0
 while(total<=present.size&&present.has(dateKey(d.getTime()))){total++;d.setDate(d.getDate()-1)}
 return total
}
const toDay=(p:any)=>p.userOutcome?.resolved
export async function sealPrediction(form:any,twin:any,archive:any[],now=Date.now()){
 const {title,probability:p,windowDays,claim,type,stakes}=form
 if(!title?.trim()||!claim?.trim()||!Number.isFinite(p)||p<0||p>1||!dates.includes(windowDays)||!categories.includes(type))throw Error('Enter a decision, a prediction and your own probability.')
 const decisionId=crypto.randomUUID(),id=crypto.randomUUID()
 const history=archive.filter(toDay).filter(row=>row.decision.type===type&&row.revealedAt<=now).slice(0,40)
 const shadowP=(1+history.reduce((s,r)=>s+r.userOutcome.satisfaction,0))/(history.length+2)
 const shadow={id:crypto.randomUUID(),predictionId:id,p:shadowP,n:history.length,at:now}
 const decision={id:decisionId,threadId:form.threadId||null,title:title.trim().slice(0,160),type,stakes,madeAt:now,twinSnapshot:twin,rationale:String(form.rationale||'').slice(0,350),sealedPredictionId:id}
 const core={id,decisionId,decision,probability:p,windowDays,claim:claim.trim().slice(0,200),opensAt:now+DAY*windowDays,shadow,shadowHash:await digest(shadow)}
 return {...core,hash:await digest(core)}
}
export async function resolvePrediction(item:any,yes:number,process:string,note='',now=Date.now()){
 if(!item||item.revealedAt||item.opensAt>now||![0,1].includes(yes)||!['sound','mixed','flawed'].includes(process))throw Error('Window closed or review incomplete.')
 const {hash,...sealed}=item
 if(await digest(sealed)!==hash||await digest(item.shadow)!==item.shadowHash)throw Error('Seal mismatch.')
 const value=brier(item.probability,yes),other=brier(item.shadow.p,yes)
 const quadrant=process+'_'+(yes?'good':'bad')
 const lesson=({sound_good:'Keep the steps that worked.',sound_bad:'A miss alone is no reason to change a sound process.',flawed_good:'A lucky win. Repair the weak step before repeating it.',flawed_bad:'What check could catch this next time?',mixed_good:'Keep the useful part. Examine one assumption.',mixed_bad:'Separate the weak step from the surprise.'})[quadrant]
 const battle={id:crypto.randomUUID(),sealedPredictionId:item.id,shadowPredictionId:item.shadow.id,revealedAt:now,brierDelta:other-value,outcome:Math.abs(other-value)<1e-9?'tie':value<other?'you':'shadow'}
 return {...item,revealedAt:now,userOutcome:{resolved:true,satisfaction:yes,note:note.trim().slice(0,300)},
  score:{brier:value,shadow:other,chance:.25,calibrationDelta:yes-item.probability},battle,
  autopsy:{id:crypto.randomUUID(),decisionId:item.decisionId,openedAt:now,predictedOutcome:item.probability>=.5,actualOutcome:!!yes,processQuality:process,quadrant,lesson,savedToVault:true,createdBy:'user'}}
}
export function calibration(history:any[],type='All',shadow=false,now=Date.now()){
 const list=history.filter(r=>type==='All'||r.decision.type===type)
 const rows=list.filter(toDay),bins=new Map<number,any[]>()
 for(const r of rows){
  const p=shadow?r.shadow.p:r.probability,key=Math.round(p*10)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key)!.push([p,r.userOutcome.satisfaction])
 }
 const points=Array.from(bins,([k,items])=>({bucket:k/10,n:items.length,predicted:avg(items.map(t=>t[0])),actual:avg(items.map(t=>t[1]))})).sort((a,b)=>a.bucket-b.bucket)
 const n=rows.length
 const error=n?points.reduce((s,b)=>s+b.n*Math.abs(b.predicted-b.actual),0)/n:null
 let wins=0
 for(const row of rows.slice().sort((a,b)=>b.revealedAt-a.revealedAt)){
  if((shadow?row.shadow.p:row.probability)>=.5!==!!row.userOutcome.satisfaction)break
  wins++
 }
 return {points,n,score:n?avg(rows.map(r=>shadow?r.score.shadow:r.score.brier)):null,percent:n?Math.round(100*(1-error)):null,
  streak:streak(rows.map(r=>dateKey(r.revealedAt)),now),wins,rows,due:list.filter(r=>!r.revealedAt&&r.opensAt<=now)}
}
export function personalRows(items:any[]){
 return items.filter(toDay).sort((a,b)=>a.decision.madeAt-b.decision.madeAt).map((r,i)=>{
  const d=r.decision,s=d.twinSnapshot
  return {id:r.decisionId,t:d.madeAt,order:i,y:r.userOutcome.satisfaction,availableAt:r.revealedAt,
   x:{energy:s.energy,stress:s.stress,hour:new Date(d.madeAt).getHours(),type:d.type,rested:!!s.rested,bond:s.bond,clarity:s.clarity}}
 })
}
export function ruleFrom(m:any,report:any){
 if(!report.survivingModelIds.includes(m.id)||!['energy','stress'].includes(m.id)||report.source!=='personal')return null
 const {ktrue:a,kfalse:b}=m.artifact.counts
 if(!a||!b||Math.min(a[0],b[0])<8||a[1]/a[0]>=b[1]/b[0])return null
 return {id:crypto.randomUUID(),condition:m.id==='energy'?'energy < 40':'stress > 60',effect:'warn',active:false,evidenceModelId:report.modelHash,hitCount:0,
  basis:Math.round(100*a[1]/a[0])+'% Yes in '+a[0]+' training decisions vs '+Math.round(100*b[1]/b[0])+'% in '+b[0]+' others.'}
}
export function trigger(r:any,t:any){return r.active&&(r.condition==='energy < 40'?t.energy<40:r.condition==='stress > 60'&&t.stress>60)}
