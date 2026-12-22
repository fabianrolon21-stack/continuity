import {avg,loss,brier,catalogue,personal,seeded,train,predict,SCALES,nulls,chronological,type EventRow} from './model.ts'
// 57 comparisons at the largest budget. The smallest adjusted p for one
// winner must be strictly below 0.05 even after the full correction.
export const B=1999, alpha=.05
const round=(n:number)=>Number(n.toFixed(5))
export function adjust(p:number[],count=p.length){
 const out=p.map(()=>1),order=p.map((_,i)=>i).sort((a,b)=>p[a]-p[b])
 for(let j=order.length-1;j>=0;j--)out[order[j]]=Math.min(1,out[order[j+1]]??1,p[order[j]]*count/(j+1))
 return out
}
function blocks(a:number[],k:number){return Array.from({length:Math.ceil(a.length/k)},(_,i)=>a.slice(i*k,(i+1)*k))}
function shuffle(a:any[],random:()=>number){
 const out=a.slice()
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[j],out[i]]=[out[i],out[j]]}
 return out
}
function phaseBasis(y:number[]){
 const n=y.length
 return Array.from({length:Math.floor(n/2)},(_,k)=>{
  const f=2*Math.PI*(k+1)/n,c=y.map((_,i)=>Math.cos(f*i)),s=y.map((_,i)=>Math.sin(f*i))
  const sum=(a:number[])=>y.reduce((t,v,i)=>t+v*a[i],0)
  return {c,s,r:Math.hypot(sum(c),sum(s))*(2*k+2===n?1:2)/n,nyquist:2*k+2===n}
 })
}
export function makeSurrogates(y:number[],kind:string,seed=25,N=B){
 if(!nulls.includes(kind))throw Error('Unknown baseline')
 const rng=seeded(seed),n=y.length,mu=avg(y)
 const pieces=blocks(y,Math.max(3,Math.round(Math.cbrt(n))|1))
 const basis=kind==='phase_randomize'?phaseBasis(y):[]
 return Array.from({length:N},()=>{
  if(kind==='iid_shuffle')return shuffle(y,rng)
  if(kind==='block_shuffle')return shuffle(pieces,rng).flat()
  if(kind==='parametric_marginal')return y.map(()=>Number(rng()<mu))
  if(kind==='circular_shift'){const cut=Math.floor(rng()*n);return y.slice(cut).concat(y.slice(0,cut))}
  // Random-phase surrogate with rank remapping back to binary marginals.
  const vals=y.map(()=>0)
  for(const {c,s,r,nyquist} of basis){
   const angle=nyquist?(rng()<.5?Math.PI:0):2*Math.PI*rng()
   const a=r*Math.cos(angle),b=r*Math.sin(angle)
   for(let j=0;j<n;j++)vals[j]+=a*c[j]+b*s[j]
  }
  const order=vals.map((_,i)=>i).sort((a,b)=>vals[b]-vals[a])
  const z=y.map(()=>0)
  for(let j=0;j<Math.round(n*mu);j++)z[order[j]]=1
  return z
 })
}
const bits=(p:number[],base:number[],y:number[])=>y.map((v,i)=>(loss(base[i],v)-loss(p[i],v))/Math.LN2)
function permutation(p:number[],base:number[],y:number[],nullSet:number[][]){
 // For binary outcomes the paired log score is affine in the label.
 const slope=p.map((v,i)=>Math.log(v/(1-v))-Math.log(base[i]/(1-base[i])))
 const sum=(a:number[])=>a.reduce((s,v,i)=>s+slope[i]*v,0)
 const real=sum(y)
 return (1+nullSet.filter(z=>sum(z)>=real-1e-9).length)/(nullSet.length+1)
}
export function interval(values:number[],seed=9){
 const n=values.length,rng=seeded(seed),block=Math.max(2,Math.round(Math.cbrt(n)))
 const res=Array.from({length:1000},()=>{
  let s=0
  for(let i=0;i<n;i+=block){
   const start=Math.floor(rng()*n)
   for(let j=0;j<block&&j+i<n;j++)s+=values[(start+j)%n]
  }
  return s/n
 }).sort((a,b)=>a-b)
 return [round(res[24]),round(res[975])]
}
export const baseline=(trainRows:EventRow[])=>Math.max(.025,Math.min(.975,(trainRows.reduce((s,r)=>s+r.y!,0)+1)/(trainRows.length+2)))
export const blind=(a:EventRow[])=>a.map(({id,t,order,x})=>({id,t,order,x}))
const priorTo=(rows:EventRow[],t:number)=>rows.filter(r=>(r.availableAt??r.t)<t)
function tuneModel(id:string,history:EventRow[]){
 const split=Math.floor(history.length*.78),v=history.slice(split+1)
 const fit=priorTo(history.slice(0,split),v[0].t)
 if(fit.length<12)return 1
 const score=(k:number)=>avg(predict(train(id,fit,k),blind(v)).map((p,i)=>loss(p,v[i].y!)))
 return score(1)<=score(2)?1:2
}
export function search(rows:EventRow[],opts:any){
 if(rows.length<64||rows.some(r=>r.y!==0&&r.y!==1))throw Error('Inconclusive · not enough training events.')
 const {seed=27,kind='block_shuffle',scales=SCALES,budget=12,source='manual'}=opts
 const candidates=catalogue.filter(m=>scales.includes(m.scale)&&(source==='personal'||!personal.includes(m.id))).slice(0,Math.max(1,Math.min(24,budget)))
 if(!candidates.length)throw Error('Pick a scale.')
 const out=candidates.map(c=>({...c,p:1,q:1,raw:0,score:0,predicted:[] as number[],complexityBits:0,tune:1,status:'candidate'}))
 const y:number[]=[],ref:number[]=[]
 for(let j=0;j<3;j++){
  const cut=Math.floor(rows.length*(.52+j*.16)),end=j===2?rows.length:Math.floor(rows.length*(.68+j*.16))
  const test=rows.slice(cut+1,end),d=priorTo(rows.slice(0,cut),test[0].t)
  if(d.length<25)throw Error('Inconclusive · too few resolved decisions in the early windows.')
  y.push(...test.map(r=>r.y!));ref.push(...test.map(()=>baseline(d)))
  for(const c of out)c.predicted.push(...predict(train(c.id,d,tuneModel(c.id,d)),blind(test)))
 }
 const nullSet=makeSurrogates(y,kind,seed)
 const hypotheses=out.length*2
 for(const c of out){
  c.tune=tuneModel(c.id,rows)
  c.raw=avg(bits(c.predicted,ref,y))
  c.complexityBits=round(c.k*Math.log2(rows.length)/2)
  c.score=round(c.raw-c.complexityBits/y.length)
  c.p=permutation(c.predicted,ref,y,nullSet)
 }
 const q=adjust(out.map(c=>c.p),hypotheses)
 return out.map(({predicted,...c},i)=>({...c,q:q[i],status:q[i]<=alpha&&c.score>0?'candidate':'discarded_chance'})).sort((a,b)=>b.score-a.score)
}
export function candidatesFor(rows:EventRow[],opts:any,models:any[]){
 // The three sweeps are prescribed before opening a single outcome.
 const eligible=models.filter(c=>c.status==='candidate')
 const lead=eligible[0]||models[0]
 const order=catalogue.map(x=>x.id)
 const rank=models.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
 const variant=(axis:string,level:number,m:any,n=rows.length,units=models.length)=>({
  id:axis+'-'+level,level,axis,family:m.id,label:m.label,dataN:n,computeUnits:units*2*3,
  complexityBits:m.complexityBits,artifact:train(m.id,rows.slice(-n),m.tune)
 })
 let grid:any[]=Array.from([.25,.5,1],(z,i)=>variant('data',i,lead,Math.max(20,Math.floor(rows.length*z))))
 for(const [i,v] of [.25,.5,1].entries()){
  const n=Math.max(1,Math.ceil(models.length*v))
  const top=rank.slice(0,n).sort((a,b)=>b.score-a.score)[0]
  grid.push(variant('compute',i,top,rows.length,n))
  const sorted=models.slice().sort((a,b)=>a.complexityBits-b.complexityBits)
  const choice=sorted.slice(0,n).sort((a,b)=>b.score-a.score)[0]
  grid.push({...variant('complexity',i,choice),cap:sorted[n-1].complexityBits})
 }
 // Only discovery survivors can generate evidence. The fixed reference
 // and grid remain descriptive if every candidate was discarded.
 return {lead:lead.id,eligible:eligible.map(c=>c.id),baseline:baseline(rows),
  artifacts:[...(eligible.length?eligible:[lead]).map((m,i)=>({...variant('test',i,m),id:m.id})),...grid],
  metric:'logloss_skill',permutations:B,alpha,minN:32,hypotheses:2*models.length+grid.length,opts}
}
export async function digest(a:any){
 const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(a)))
 return Array.from(new Uint8Array(buffer)).map(b=>b.toString(16).padStart(2,'0')).join('')
}
export async function freeze(ds:any,rows:EventRow[],opts:any,models:any[]){
 if(ds.holdoutTouched!==0||!ds.locked)throw Error('Only an untouched holdout can be frozen.')
 if(rows.some(r=>ds.holdoutIds.includes(r.id))||rows.length>ds.trainEndIndex)throw Error('The training window overlaps the holdout.')
 const data={...candidatesFor(rows,opts,models),trainingHash:await digest(rows),outcomeCommitment:ds.commitment,datasetId:ds.id,targets:ds.holdoutIds,frozenAt:new Date().toISOString(),status:'frozen'}
 return {...data,hash:await digest(data)}
}
export async function predictBatch(frozen:any,targets:EventRow[]){
 const {hash,...data}=frozen
 if(await digest(data)!==hash||JSON.stringify(data.targets)!==JSON.stringify(targets.map(x=>x.id))||targets.some(r=>'y'in r))throw Error('The frozen study changed.')
 const values=data.artifacts.map(m=>({modelId:m.id,point:predict(m.artifact,targets)}))
 const packet={modelHash:hash,values,at:new Date().toISOString()}
 return {...packet,hash:await digest(packet)}
}
export function fitWall(curve:any[],axis:string){
 const pts=curve.filter(p=>p.axis===axis).sort((a,b)=>a.level-b.level)
 const x=pts.map(p=>axis==='data'?p.dataN:axis==='compute'?p.computeUnits:p.cap)
 if(new Set(x).size!==3)return {axis,found:false,reason:'Need three distinct budgets.'}
 const y=pts.map(p=>p.infoGainBits)
 let best:any={err:Infinity}
 for(let j=1;j<=160;j++){
  const b=j/10/x[2],z=x.map(v=>1-Math.exp(-v*b)),mz=avg(z),my=avg(y)
  const a=Math.max(0,z.reduce((s,v,i)=>s+(v-mz)*(y[i]-my),0)/Math.max(1e-12,z.reduce((s,v)=>s+(v-mz)**2,0)))
  const c=my-a*mz,fit=z.map(v=>v*a+c),err=avg(fit.map((v,i)=>(v-y[i])**2))
  if(err<best.err)best={a,b,c,fit,err}
 }
 const i=[1,2].find(j=>{
  const ci=pts[j].deltaCI
  return ci&&ci[0]<=0&&ci[1]>=0&&Math.abs(y[j]-y[j-1])/Math.log2(x[j]/x[j-1])<.01&&best.a*best.b*Math.exp(-best.b*x[j])*x[j]*Math.LN2<.01
 })
 return {axis,found:!!i,at:i?x[i]:null,...best}
}
export async function reveal(input:any){
 const {ds,frozen,packet,targets}=input
 if(ds.holdoutTouched!==0||!ds.locked||ds.id!==frozen.datasetId||targets.length<32)throw Error('Locked or already revealed.')
 const {hash,...model}=frozen
 const {hash:ph,...payload}=packet
 if(await digest(model)!==hash||await digest(payload)!==ph||packet.modelHash!==hash||JSON.stringify(frozen.targets)!==JSON.stringify(targets.map(t=>t.id)))throw Error('Seal mismatch.')
 if(model.outcomeCommitment&&await digest(targets)!==model.outcomeCommitment)throw Error('Outcome commitment mismatch.')
 if(ds.holdoutTouched!==0)throw Error('Already revealed.')
 ds.holdoutTouched=1
 const y=targets.map(r=>r.y),ref=y.map(()=>frozen.baseline),nullSet=makeSurrogates(y,frozen.opts.kind,frozen.opts.seed+1,frozen.permutations)
 const baselineValue=avg(y.map((v,i)=>loss(ref[i],v)))
 const drift=Math.abs(avg(y.slice(0,y.length>>1))-avg(y.slice(y.length>>1)))>.35||Math.abs(avg(y)-frozen.baseline)>.35
 const curves:any[]=[],scores:any[]=[],previous:Record<string,number[]>={}
 for(const m of frozen.artifacts){
  const p=packet.values.find(x=>x.modelId===m.id).point
  const gain=bits(p,ref,y),ig=avg(gain),ci=interval(gain)
  if(m.axis!=='test'){
   const prev=previous[m.axis]
   const {artifact,...meta}=m
   curves.push({...meta,infoGainBits:round(ig),ci,deltaCI:prev?interval(gain.map((v,i)=>v-prev[i])):null})
   previous[m.axis]=gain;continue
  }
  const nll=avg(p.map((x,i)=>loss(x,y[i])))
  scores.push({modelId:m.id,label:m.label,slice:'holdout',metric:model.metric,value:round(1-nll/baselineValue),baselineValue,nll,
   brier:round(avg(p.map((x,i)=>brier(x,y[i])))),infoGainBits:round(ig),n:y.length,permutationP:permutation(p,ref,y,nullSet),ci})
 }
 const q=adjust(scores.map(s=>s.permutationP),model.hypotheses)
 scores.forEach((s,i)=>{s.fdrQ=q[i];s.survives=!drift&&model.eligible.includes(s.modelId)&&s.fdrQ<=alpha&&s.ci[0]>0&&s.value>0})
 const survivors=scores.filter(s=>s.survives)
 const walls=['data','compute','complexity'].map(a=>fitWall(curves,a))
 const flat=walls[0].found&&walls.slice(1).some(w=>w.found)&&y.length>=64&&new Set(y).size>1
 const verdict=drift||new Set(y).size<2?'inconclusive':survivors.length?'survives':flat?'wall_reached':'chance'
 const summary=verdict==='survives'?survivors.map(s=>s.label).join(', ')+' beat the reference on this unseen window. Check again on new data.':verdict==='inconclusive'?'Inconclusive. The outcome mix shifted or lacked variation. Collect a new window.':'No predictive information detected above baseline at this data, compute and complexity. '+(flat?'Gains flattened at the tested budgets.':'Try fresh observations.')
 return {id:crypto.randomUUID(),createdAt:new Date().toISOString(),datasetId:ds.id,source:model.opts.source,modelHash:hash,
  verdict,summary,drift,curves,walls,scores,survivingModelIds:survivors.map(s=>s.modelId),
  chanceExplainedModelIds:scores.filter(s=>!s.survives).map(s=>s.modelId),holdoutTouched:1}
}
export function synthetic(kind:string,n=256,seed=372){
 const rng=seeded(seed)
 let state=.232177
 return Array.from({length:n},(_,i)=>{
  if(kind==='hidden')state=rng()<.1?1-state:state
  if(kind==='chaos')state=3.89*state*(1-state)
  const y=kind==='periodic'?[1,0,0,1,1][i%5]:kind==='hidden'?Number(rng()<state):kind==='chaos'?Number(state>.5):Number(rng()<.5)
  return {id:kind+'-'+i,t:i+1,order:i,y}
 })
}
export async function canary(kind:string,seed:number){
 const data=synthetic(kind,256,seed)
 const {train:rows,targets,ds}=chronological(data)
 const opts={kind:'iid_shuffle',source:'canary',scales:SCALES,budget:18,seed}
 const models=search(rows,opts),frozen=await freeze(ds,rows,opts,models)
 const packet=await predictBatch(frozen,blind(targets))
 const report=await reveal({ds,frozen,targets,packet})
 const actual=report.verdict==='survives'
 return {kind,verdict:report.verdict,summary:report.summary,hash:frozen.hash,top:report.scores[0],passed:kind==='iid'?!actual:kind==='periodic'?actual:null,seed}
}
