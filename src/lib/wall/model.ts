// Bounded binary-event forecasts. Training rows can supply a lag. Evaluation
// rows carry only covariates known at decision time, never an outcome.
export type EventRow={id:string,t:number,order:number,y?:number,availableAt?:number,x?:Record<string,any>}
export const SCALES=['event','pair','triple','run','transition','interval','distribution','correlation','higher_order']
export const nulls=['block_shuffle','iid_shuffle','circular_shift','phase_randomize','parametric_marginal']
export const maxN=1024
export const avg=(a:number[])=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)
export const prob=(p:number)=>Math.max(.025,Math.min(.975,p))
export const loss=(p:number,y:number)=>-Math.log(y?prob(p):1-prob(p))
export const brier=(p:number,y:number)=>(p-y)**2
export function seeded(seed=27){
 let s=seed>>>0
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
export function collect(rows:EventRow[]){
 if(rows.length>maxN)throw Error('Use up to 1,024 observations in this local study.')
 const data=rows.slice().sort((a,b)=>a.t-b.t||a.order-b.order)
 const ids=new Set()
 return data.map((row,i)=>{
  if(!Number.isFinite(row.t)||!row.id||ids.has(row.id)||![0,1].includes(row.y)||i&&row.t<=data[i-1].t)throw Error('Give each binary event a unique time and ID.')
  ids.add(row.id)
  return {...row,order:i}
 })
}
export function chronological(input:EventRow[],last=0){
 const rows=collect(input),end=Math.floor(.75*rows.length),embargo=1
 if(rows.length<132||rows.length-end-embargo<32||end<64)throw Error('Inconclusive · collect at least 132 observations for 32 unseen targets.')
 if(end+embargo<last)throw Error('That window has already been used. Add enough new observations to replace the final quarter.')
 const targets=rows.slice(end+embargo)
 const train=rows.slice(0,end).filter(r=>(r.availableAt??r.t)<targets[0].t)
 if(train.length<64)throw Error('Too few outcomes were known before the holdout started.')
 return {train,targets,ds:{id:crypto.randomUUID(),observationIds:rows.map(x=>x.id),trainEndIndex:end,embargo,holdoutIds:targets.map(x=>x.id),locked:true,lockedAt:new Date().toISOString(),holdoutTouched:0,lastTime:targets.at(-1)!.t}}
}
export function features(past:number[]){
 const a=past.at(-1)||0,b=past.at(-2)||0,c=past.at(-3)||0
 const tail=past.slice(-32)
 let run=0
 for(let i=tail.length-1;i>=0&&tail[i]===a;i--)run++
 const gap=tail.slice().reverse().indexOf(1)
 const counts=[0,0,0,0,0,0,0,0], pairs=[0,0,0,0],total=tail.length-2
 let yes=0
 for(let i=2;i<tail.length;i++){const pair=tail[i-2]*2+tail[i-1];counts[2*pair+tail[i]]++;pairs[pair]++;yes+=tail[i]}
 let info=0
 if(total>0)counts.forEach((k,i)=>{if(k)info+=k/total*Math.log2(k*total/(pairs[i>>1]*(i%2?yes:total-yes)))})
 return [a,b*2+a,c*4+b*2+a,Math.min(5,run)*2+a,(a===b?0:2)+a,Math.min(6,gap<0?6:gap),avg(tail),avg(tail.slice(2).map((v,i)=>Number(v===tail[i]))),info]
}
export const catalogue=[
 ['frequency','Marginal rate','event',1],['periodic','Periodic rule','pair',4],['markov1','Markov · 1','transition',2],['markov2','Markov · 2','pair',4],['markov3','Markov · 3','triple',8],
 ['energy','Energy below 40','event',2],['stress','Stress above 60','event',2],['hour','Time of day','event',4],['type','Decision type','event',6],['rested','After Deep Sleep','event',2],
 ['trend','Recent trend','distribution',1],['run','Run length','run',8],['interval','Recurrence','interval',7],
 ['ar','AR · lag one','correlation',2],['difference','Differenced AR','correlation',2],
 ['spectral','Dominant harmonic','correlation',3],['context','Context tree','higher_order',10],['logistic','Logistic','distribution',5],['gbm','Boosted stumps','transition',5],
 ['hmm','Two-state HMM','higher_order',5],['mlp','Small neural net','higher_order',9],['ensemble','Ensemble','higher_order',5],['human','Repeat or flip','pair',1],['chaotic','Logistic-map fit','distribution',1]
].map(([id,label,scale,k])=>({id:String(id),label:String(label),scale:String(scale),k:Number(k)}))
export const personal=['energy','stress','hour','type','rested']
const keyFor=(id:string,f:number[],x:any={})=>String(({markov1:f[0],markov2:f[1],markov3:f[2],run:f[3],interval:f[5],energy:x.energy<40,stress:x.stress>60,hour:Math.floor(x.hour/6),type:x.type,rested:!!x.rested})[id])
const sigmoid=(x:number)=>1/(1+Math.exp(-x))
const encode=(f:number[])=>[1,2*f[0]-1,2*f[6]-1,2*f[7]-1,f[8]]
const dot=(a:number[],b:number[])=>a.reduce((s,z,i)=>s+z*b[i],0)
const vector=(n:number,v=0)=>Array(n).fill(v)
export function train(id:string,rows:EventRow[],tune=1):any{
 const y=rows.map(r=>r.y!),n=y.length,mu=(avg(y)*n+1)/(n+2)
 const m:any={id,n,mu,tune,tail:y.slice(-32)}
 if(id==='frequency')return m
 if(id==='trend'){m.mu=avg(y.slice(-8*tune));return m}
 if(id==='periodic'||id==='spectral'){
  let best=-Infinity
  for(let d=2;d<=Math.min(18*tune,Math.floor(n/3));d++){
   const count=vector(d),sum=vector(d)
   let u=0,v=0
   y.forEach((z,i)=>{count[i%d]++;sum[i%d]+=z;u+=(z-mu)*Math.cos(i*2*Math.PI/d);v+=(z-mu)*Math.sin(i*2*Math.PI/d)})
   const cycle=count.map((a,j)=>(sum[j]+1)/(a+2))
   const score=id==='spectral'?Math.hypot(u,v): -y.reduce((s,z,i)=>s+loss(cycle[i%d],z),0)-.5*d*Math.log(n)
   if(score>best){
    best=score;m.period=d
    m.cycle=id==='periodic'?cycle:cycle.map((_,j)=>mu+(d===2?1:2)*(u*Math.cos(j*2*Math.PI/d)+v*Math.sin(j*2*Math.PI/d))/n)
   }
  }
  return m
 }
 if(id==='ar'||id==='difference'){
  const series=id==='difference'?y.slice(1).map((a,i)=>a-y[i]):y
  const mean=avg(series);m.center=mean
  m.phi=series.slice(1).reduce((s,a,i)=>s+(a-mean)*(series[i]-mean),0)/(series.slice(0,-1).reduce((s,a)=>s+(a-mean)**2,0)+tune)
  return m
 }
 if(id==='human'){m.repeat=(y.slice(1).filter((v,i)=>v===y[i]).length+1)/(n+1);return m}
 if(id==='hmm'){
  // Two latent regimes, Bernoulli emissions, scaled forward/backward EM.
  let e=[.2,.8],a=[.25,.75],p=.5
  for(let step=0;step<6*tune;step++){
   const f=[],back=vector(n,1),emit=(i:number,j:number)=>y[i]?e[j]:1-e[j]
   for(let i=0;i<n;i++){
    const pred=i?a[0]*(1-f[i-1])+a[1]*f[i-1]:.5
    f[i]=pred*emit(i,1)/(pred*emit(i,1)+(1-pred)*emit(i,0))
   }
   for(let i=n-2;i>=0;i--){
    const q=emit(i+1,1)*back[i+1],r=emit(i+1,0)
    back[i]=(a[1]*q+(1-a[1])*r)/(a[0]*q+(1-a[0])*r)
   }
   const den=[2,2],num=[1,1],tr=[1,1],td=[2,2]
   for(let i=0;i<n;i++){
    const g=f[i]*back[i]/(f[i]*back[i]+1-f[i])
    for(const j of [0,1]){
     const w=j?g:1-g
     den[j]+=w;num[j]+=w*y[i]
     if(i<n-1){
      const z=a[j]*emit(i+1,1)*back[i+1]
      tr[j]+=w*z/(z+(1-a[j])*emit(i+1,0));td[j]+=w
     }
    }
   }
   e=num.map((x,j)=>x/den[j]);a=tr.map((x,j)=>x/td[j]);p=f[n-1]
  }
  return {...m,e,a,p}
 }
 if(id==='ensemble'){m.parts=['markov1','periodic','trend'].map(t=>train(t,rows,tune));return m}
 const fs=y.map((_,i)=>features(y.slice(Math.max(0,i-32),i)))
 if(id==='chaotic'){
  const z=fs.map(f=>f[6]*(1-f[6]))
  m.r=Math.min(4,dot(z,y)/(dot(z,z)+.2));return m
 }
 if(id==='logistic'||id==='mlp'){
  const xs=fs.map(encode),w=vector(5),h=[.04,-.09,.05,.02,.03]
  let head=.3
  for(let epoch=0;epoch<8*tune;epoch++)xs.forEach((x,i)=>{
   const latent=id==='mlp'?Math.tanh(dot(h,x)):0
   const d=(y[i]-sigmoid(dot(w,x)+head*latent))*.06/(1+epoch/5)
   x.forEach((v,j)=>{w[j]+=v*d;h[j]+=d*head*(1-latent*latent)*v})
   head+=latent*d
  })
  return {...m,w,h,head}
 }
 if(id==='gbm'){
  const pred=vector(n,mu);m.stumps=[]
  for(let step=0;step<4*tune;step++){
   let best=Infinity,pick:any
   for(const [j,threshold] of [[0,.5],[1,1.5],[3,4],[6,.5],[7,.6],[8,.1]]){
    const groups=[[],[]] as number[][]
    fs.forEach((f,i)=>groups[Number(f[j]>threshold)].push(y[i]-pred[i]))
    const add=groups.map(x=>.5*avg(x))
    const cost=fs.reduce((s,f,i)=>s+(y[i]-pred[i]-add[Number(f[j]>threshold)])**2,0)
    if(cost<best){best=cost;pick={j,threshold,add}}
   }
   m.stumps.push(pick);fs.forEach((f,i)=>pred[i]+=pick.add[Number(f[pick.j]>pick.threshold)])
  }
  return m
 }
 m.counts={}
 fs.forEach((f,i)=>{
  const keys=id==='context'?[0,1,2].map(j=>j+':'+f[j]):[keyFor(id,f,rows[i].x)]
  for(const k of keys){
   const tag='k'+k
   const vals=m.counts[tag]??=[0,0]
   vals[0]++;vals[1]+=y[i]
  }
 })
 return m
}
export function predict(model:any,targets:EventRow[],gap=1){
 const m=model
 if(m.id==='ensemble'){
  const parts=m.parts.map((v:any)=>predict(v,targets,gap))
  return targets.map((_,i)=>avg(parts.map((p:number[])=>p[i])))
 }
 const tail=m.tail.slice(),preds:number[]=[]
 let state=m.p
 for(let i=0;i<gap+targets.length;i++){
  let p=m.mu
  const f=features(tail),a=tail.at(-1),b=tail.at(-2)
  if(m.cycle)p=m.cycle[(m.n+i)%m.period]
  else if(m.id==='hmm'){state=m.a[0]*(1-state)+m.a[1]*state;p=m.e[0]*(1-state)+m.e[1]*state}
  else if(m.id==='ar')p=m.center+m.phi*(a-m.center)
  else if(m.id==='difference')p=a+m.center+m.phi*(a-b-m.center)
  else if(m.id==='human')p=a?m.repeat:1-m.repeat
  else if(m.id==='chaotic')p=m.r*f[6]*(1-f[6])
  else if(m.stumps)for(const s of m.stumps)p+=s.add[Number(f[s.j]>s.threshold)]
  else if(m.w){const x=encode(f);p=sigmoid(dot(m.w,x)+(m.id==='mlp'?m.head*Math.tanh(dot(m.h,x)):0))}
  else if(m.counts){
   const keys=m.id==='context'?[2,1,0].map(j=>j+':'+f[j]):[keyFor(m.id,f,targets[i-gap]?.x)]
   for(const k of keys){
    const [n,sum]=m.counts['k'+k]||[0,0]
    if(n>=(m.id==='context'?3:1)){p=(sum+m.tune)/(n+2*m.tune);break}
   }
  }
  p=prob(p);preds.push(p);tail.push(Number(p>=.5));tail.shift()
 }
 return preds.slice(gap)
}
