import {ENTITY_REGISTRY} from './entityRegistry.ts'
const tokenize=(s:string)=>s.toLowerCase().match(/[a-z0-9á-ú]{2,}|[\u3400-\u9fff]/g)?.slice(0,90)||[]
const flatten=(x:any)=>Object.values(x||{}).filter(v=>['string','number'].includes(typeof v)||Array.isArray(v)).join(' ').replace(/\s+/g,' ').trim()
export function compileGraph(rows:any[]){
 const docs=rows.map(r=>{
  const text=flatten(r.fields),words=tokenize(r.entity+' '+r.entity.replace(/([a-z])([A-Z])/g,'$1 $2')+' '+text)
  const freq=new Map<string,number>()
  for(const w of words)freq.set(w,(freq.get(w)||0)+1)
  return {...r,text,freq,length:words.length,neighbors:new Set<number>()}
 })
 const df=new Map<string,number>(),ids=new Map<string,number>(),dates=new Map<string,number[]>()
 let n=0
 docs.forEach((d,i)=>{
  ids.set(d.entity+':'+d.id,i)
  if(!ids.has(d.id))ids.set(d.id,i)
  n+=d.length
  for(const t of d.freq.keys())df.set(t,(df.get(t)||0)+1)
 })
 const avg=n/Math.max(1,docs.length)||1
 function edge(i:number,j:number|undefined){if(j!=null&&j!==i){docs[i].neighbors.add(j);docs[j].neighbors.add(i)}}
 docs.forEach((d,i)=>{
  for(const [k,value] of Object.entries(d.fields))if(/Ids$|_id$|reference|links/i.test(k))
   for(const v of [value].flat())edge(i,ids.get(String(v)))
  const day=String(d.fields.date||d.at||'').slice(0,10)
  if(!day||!['JournalEntry','CheckIn','Relationship','DecisionSimulation','Simulation','DreamReport'].includes(d.entity))return
  const linked=dates.get(day)||[]
  linked.filter(j=>docs[j].entity!==d.entity).slice(-3).forEach(j=>edge(i,j))
  dates.set(day,[...linked.slice(-7),i])
 })
 const idf=(t:string)=>1+Math.log((1+docs.length)/(1+(df.get(t)||0)))
 const lengths=docs.map(d=>Math.sqrt([...d.freq].reduce((total,[t,f])=>total+((1+Math.log(f))*idf(t))**2,0))||1)
 return (query:string,intent='general',limit=12,now=Date.now())=>{
  const terms=[...new Set(tokenize(query.replace(/^(?:search (?:all|my) |omni |全局搜索)/i,'').replace(/\b(memories|dreams|insights|packages)\b/gi,m=>({memories:'memory',dreams:'dream',insights:'insight',packages:'package'})[m.toLowerCase()]||m)))].slice(0,18),score=new Float64Array(docs.length),hops=new Uint8Array(docs.length)
  const norm=Math.sqrt(terms.reduce((t,w)=>t+idf(w)**2,0))||1
  docs.forEach((d,i)=>{
   let rank=0,similarity=0
   for(const w of terms){
    const count=d.freq.get(w)
    if(count)similarity+=(1+Math.log(count))*idf(w)**2
    if(count)rank+=Math.log(1+(docs.length-(df.get(w)||0)+.5)/((df.get(w)||0)+.5))*count*2.2/(count+1.2*(.25+.75*d.length/avg))
   }
   if(rank||!terms.length){
    const age=Math.max(0,now-(Date.parse(d.at)||0))/86400000
    score[i]=(rank+similarity/(norm*lengths[i])+0.3/(1+age/20)+.05)*(ENTITY_REGISTRY[d.entity]?.weight||1)*
      (intent==='decision'&&/CheckIn|Journal|Decision|Relationship/.test(d.entity)?1.35:1)
   }
  })
  let front=Array.from(score.keys()).filter(i=>score[i]>0).sort((a,b)=>score[b]-score[a]).slice(0,12)
  for(let depth=1;depth<=2;depth++){
   const next:number[]=[]
   for(const i of front)for(const j of docs[i].neighbors){
    if(score[j]||next.length>=80)continue
    score[j]=score[i]*.19;hops[j]=depth;next.push(j)
   }
   front=next
  }
  return Array.from(score.keys()).filter(i=>score[i]>0).sort((a,b)=>score[b]-score[a]).slice(0,Math.min(12,Math.max(1,limit))).map(i=>{
   const d=docs[i];return {id:d.id,entity:d.entity,summary:d.text.slice(0,170),score:Math.round(score[i]*100)/100,hops:hops[i],fields:d.fields,at:d.at}
  })
 }
}
