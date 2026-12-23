import {resourceSteward} from './resourceSteward'
import {emit} from './sanctuary'
import {spend,recoverEnergy} from './computeBudget'
import {calculatePriorityWeights} from './bison/decisionSimulator'
import {newSimulation,runTicks,worldSummary} from './bison/simulation/simulationEngine'
import {simulatePolicy} from './bison/policy/policySimulator'
import {defaultAssumptions} from './bison/policy/assumptions'
import {FRAMEWORKS} from './bison/policy/frameworks'
import {getCachedFaceState} from './bison/face/faceEngine'
import {freeResourceBroker,computeBroker} from './freeResourceBroker'
import {base44} from '@/api/base44Client'
import {readCached} from '@/lib/bison/privacy/firewallPolicy'
import {mirrorRows} from '@/lib/bison/continuity/counterfactualEngine'
import {queryClientInstance as client} from '@/lib/query-client'
import {recordInvocation} from '@/lib/bison/sanctuary/forYouProjector'
import {project,readable,ENTITY_REGISTRY} from './entityRegistry'
import {compileGraph} from '../../base44/shared/graph.ts'
import {bisonDeepSleep as dream,omniSimulate} from './simulationEngine'
import {eventBus} from './deviceTwin'
import {inBubble,requireOutside} from './containment'
import {PackageRuntime} from './packageRuntime'
import GraphWorker from './graph.worker.ts?worker&inline'
export const eligibleCount=Object.keys(ENTITY_REGISTRY).filter(key=>readable(key)).length
export const entityCount=Object.keys(ENTITY_REGISTRY).length
let db:Promise<IDBDatabase>|undefined
export async function disk(uid:string,store:string,data?:any,expectedRevision?:number):Promise<any>{
 if(!uid)throw Error('Sign in to keep a device copy.')
 if(inBubble()&&data!==undefined&&store!=='Simulation')throw Error('Drafts only')
 db??=new Promise((resolve,reject)=>{
  const r=indexedDB.open('bison.bubble.v1',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('local')
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
 const database=await db
 if(inBubble()&&data!==undefined&&store!=='Simulation')throw Error('Drafts only')
 return new Promise((resolve,reject)=>{
  const key=JSON.stringify([uid,store]),write=data!==undefined
  const tx=database.transaction('local',write?'readwrite':'readonly'),bucket=tx.objectStore('local')
  // Compare within the same IDB transaction, including in browsers without Web Locks.
  if(write&&expectedRevision!==undefined){
   const prior=bucket.get(key)
   prior.onsuccess=()=>{
    if(inBubble()||(prior.result?.revision??0)!==expectedRevision){tx.abort();return}
    bucket.put(data,key)
   }
   tx.oncomplete=()=>resolve(data)
  }else{
   const job=write?bucket.put(data,key):bucket.get(key)
   tx.oncomplete=()=>resolve(write?data:job.result)
  }
  tx.onabort=()=>reject(tx.error||Error('Another tab changed this study. Refresh before continuing.'))
 })
}
export const readLocal=async(uid:string,key:string)=>await disk(uid,key).catch(()=>null)||[]
export const activity:{at:number,label:string}[]=[]
export function note(label:string){
 activity.unshift({label,at:Date.now()});activity.splice(60)
 window.dispatchEvent(new Event('bison:activity'))
}
let owner='',account:any,rows:any[]=[],saved:any[]=[],reports:any[]=[],artifacts:any[]=[],scope:any[]=[],index:any
let worker:Worker|undefined,seq=0,version=0,checked=0
const pending=new Map<number,any>()
let handoff:any=null
export function focusOn(entity:string,row:any){
 handoff=project(entity,row,owner)||null
}
export function focusArtifact(id:string){
 const item=artifacts.find(x=>x.id===id&&x.validated)
 const scenario=item?.workflow?.scenario
 if(!owner||typeof scenario!=='string'||!scenario.trim()||scenario.length>1600)return false
 handoff={id:item.id,entity:'Artifact',fields:{title:item.title},scenario}
 return true
}
export function takeFocus(){const x=handoff;handoff=null;return x}
export function facts(){return {loaded:new Set(rows.map(r=>r.entity)).size,count:rows.length,checked,reports,saved}}
export function readyForSync(){return !!owner&&!inBubble()&&navigator.onLine&&!account?.incident_mode&&!account?.force_local&&!readCached()?.lockdown}
function terminate(){
 worker?.terminate();worker=undefined
 for(const callback of pending.values())callback(null)
 pending.clear()
}
function ask(action:string,input:any):Promise<any>{
 if(!worker)return Promise.resolve(null)
 return new Promise(resolve=>{
  const id=++seq
  const t=setTimeout(()=>{pending.delete(id);resolve(null);terminate()},4000)
  pending.set(id,(value:any)=>{clearTimeout(t);pending.delete(id);resolve(value)})
  worker!.postMessage({id,action,input})
 })
}
export let lastSearchMs=0
let dirty=true
function rebuild(){
 if(!dirty)return
 dirty=false
 const data=new Map<string,any>()
 const add=(r:any)=>{if(r)data.set(r.entity+':'+r.id,r)}
 scope.forEach(add)
 for(const [key,list] of client.getQueriesData({queryKey:['continuity-owned',owner]})){
  if(!Array.isArray(list))continue
  const name=String(key[2])
  for(const [k,v] of data)if(v.entity===name)data.delete(k)
  list.forEach(x=>add(project(name,x,owner)))
 }
 for(const [i,event] of activity.entries())add({id:'event'+i,entity:'LocalActivity',at:new Date(event.at).toISOString(),fields:{label:event.label}})
 for(const m of mirrorRows(owner))add({id:m.decisionId||m.timestamp,entity:'Mirror',at:new Date(m.timestamp||0).toISOString(),fields:{reflection:m.note||m.chosenAction,outcome:m.actualOutcome}})
 for(const [entity,items] of [['Simulation',saved],['DreamReport',reports],['Artifact',artifacts]] as const)
  items.forEach(item=>add(project(entity,{...item,created_by_id:owner,created_date:item.createdAt},owner)))
 rows=[...data.values()]
 const corpus=[...rows,...PackageRuntime.index()]
 let cached
 index=()=>cached??=compileGraph(corpus)
 if(worker)void ask('index',corpus)
}
export async function omniSearch(query:string,intent='general',entities:string[]=[]){
 rebuild()
 if(entities.length)return compileGraph(rows.filter(r=>entities.includes(r.entity)))(query,intent)
 const result=await ask('search',{query,intent,limit:12})
 return result||index()(query,intent)
}
export const bisonOmniSearch=omniSearch
export function omniRead(entity:string,id?:string,filter:Record<string,unknown>={}){
 rebuild();return rows.filter(r=>r.entity===entity&&(!id||r.id===id)&&Object.entries(filter).every(([k,v])=>r.fields[k]===v))
}
export function bisonSimulate(q:string,matches:any[],constraints:any={},focus?:any){
 rebuild()
 const context=[...new Map([...(focus?[focus]:[]),...matches.filter(x=>x.entity!=='Package'),...rows.filter(x=>['Relationship','JournalEntry','CheckIn','Simulation'].includes(x.entity))].map(x=>[x.entity+':'+x.id,x])).values()]
 const sim=omniSimulate(q,context,constraints)
 const weights=calculatePriorityWeights({stressLevel:sim.basis.stress,energy:sim.basis.energy})
 const policy=/drug policy|decriminali[sz]ation|regulation of substances|public health policy/i.test(q)
 const world=/simulation world|world sim|community|neighborhood|town|society|village/i.test(q)
 let comparison=null
 if(sim.topic!=='risk'&&world){
  const {world:copy}=runTicks(newSimulation('bubble:'+q.slice(0,160)),12)
  const m=worldSummary(copy)
  comparison='World model · '+m.tick+' ticks, '+m.agents+' simulated people, mean trust '+m.avgTrust+'. This copy has its own starting conditions.'
 }else if(sim.topic!=='risk'&&policy){
  const a=defaultAssumptions(),f=FRAMEWORKS.find(x=>q.toLowerCase().includes(x.label.toLowerCase()))||FRAMEWORKS[0]
  const r=simulatePolicy(f.id,a)
  comparison='Policy model · '+f.label+' · '+r.results.length+' estimates on default assumptions. '+r.results.slice(0,2).map(x=>x.label+' '+x.expected+x.unit+' ('+x.confidence+')').join(' · ')+'. Illustrative, for comparison only.'
 }
 return {...sim,comparison,weights}
}
export async function saveSimulation(sim:any){
 if(sim?.is_sandbox!==true||sim.trialsRun!==600)throw Error('Expected sandbox result')
 saved=[sim,...saved.filter(r=>r.id!==sim.id)].slice(0,80);dirty=true
 return disk(owner,'Simulation',saved).then(()=>true,()=>false)
}
export async function refreshLocal(remember:boolean){
 requireOutside()
 const id=owner
 if(!readyForSync())throw Error('Account sync paused.')
 const names=Object.keys(ENTITY_REGISTRY).filter(n=>readable(n))
 const buckets:any[]=[];let success=0
 for(let offset=0;offset<names.length;offset+=12){
  if(owner!==id||!readyForSync())throw Error('Sync paused.')
  const {data}=await base44.functions.invoke('omniRead',{snapshot:true,entities:names.slice(offset,offset+12)})
  if(!Array.isArray(data?.rows))throw Error('Refresh failed.')
  success+=data.checked;buckets.push(...data.rows)
 }
 if(owner!==id||inBubble())throw Error('Paused')
 scope=buckets;checked=success;dirty=true;rebuild()
 if(remember)await disk(owner,'mirror',{rows:scope,checked})
 note('Read '+success+' of '+names.length+' eligible sources · '+buckets.length+' records')
 return activity[0].label
}
export function forgetMirror(){scope=[];dirty=true;checked=0;return disk(owner,'mirror',null)}
export async function artifactsChanged(){const id=owner;const data=await readLocal(owner,'Artifact');if(id===owner){artifacts=data;dirty=true;rebuild()}}
let dreaming=false
export async function bisonDeepSleep(durationMode='long',signal?:AbortSignal){
 requireOutside()
 if(dreaming)throw Error('Already dreaming.')
 dreaming=true
 const v=version
 try{
  dirty=true;rebuild()
  if(!signal)await spend('dream',0)
  if(signal?.aborted||v!==version||inBubble())throw Error('Stopped.')
  emit('sleep')
  const cancel=()=>{terminate();dirty=true}
  signal?.addEventListener('abort',cancel,{once:true})
  const proposal=await ask('sleep',durationMode).finally(()=>signal?.removeEventListener('abort',cancel))
  if(signal?.aborted||signal&&!proposal)throw Error('Stopped.')
  const report=proposal||dream(rows,durationMode)
  requireOutside();if(v!==version)throw Error('Profile switched.')
  report.id=crypto.randomUUID()
  reports=[report,...reports].slice(0,20);dirty=true
  report.persisted=await disk(owner,'DreamReport',reports).then(()=>true,()=>false)
  if(v===version&&!inBubble()){
   await disk(owner,'BisonState',{summary:report.summary,reportId:report.id,createdAt:report.createdAt,phase:getCachedFaceState()?.phase||1,xp:getCachedFaceState()?.growthPoints||0}).catch(()=>{})
   if(v!==version||inBubble())return report
   await disk(owner,'DreamHypotheses',report.patterns.map((observed_connection:string)=>({observed_connection,report:report.id}))).catch(()=>{})
   note('Deep Sleep · '+report.summary)
   window.dispatchEvent(new CustomEvent('bison:wake',{detail:report}))
  }
  return report
 }finally{dreaming=false}
}
const targets=['JournalEntry','SavedMemory','CheckIn','DecisionSimulation','MemoryArchive','GardenPlant','Simulation','DreamReport']
export const omniWrite=(entity:string,payload:any)=>({entity,payload,is_sandbox:true,executed:false})
export function bisonExecutePlan(actions:any[]){
 return actions.map(a=>targets.includes(a.entity)?omniWrite(a.entity,a.payload):{locked:true,executed:false})
}
async function withQueue(id:string,fn:()=>Promise<any>){
 if(navigator.locks)return navigator.locks.request('bison-outbox:'+id,fn)
 const next=serial.then(fn,fn);serial=next.catch(()=>{});return next
}
let serial=Promise.resolve()
export class OfflineOutbox{
 list(id=owner){return readLocal(id,'OutboxItem')}
 async approve(event:Event,entity:string,payload:any,requestId:string){
  if(!event?.isTrusted||!targets.includes(entity)||!owner||inBubble()||!requestId)throw Error('Review the card first.')
  const id=owner
  return withQueue(id,async()=>{
   requireOutside()
   const items=await this.list(id)
   if(items.length>=100)throw Error('Outbox is full.')
   if(!items.some(x=>x.requestId===requestId))items.push({entity,payload,requestId,queuedAt:Date.now(),attempts:0})
   await disk(id,'OutboxItem',items)
   return this.drain(id,items,requestId)
  })
 }
 replay(){
  const id=owner
  if(!readyForSync()||account?.autonomy_enabled===false||account?.automation_disabled||document.hidden)return
  return withQueue(id,async()=>this.drain(id,await this.list(id),''))
 }
 async drain(id:string,items:any[],target:string){
  const ok=()=>id===owner&&readyForSync()
  if(items.length&&ok()){
   const live=await base44.auth.me().catch(()=>null)
   if(!live||live.id!==id||(!target&&(live.automation_disabled||live.autonomy_enabled===false))||live.incident_mode||live.force_local||live.privacy_policy?.lockdown)return 'Queued · sync paused'
  }
  for(const item of [...items].slice(0,12)){
   if(!ok())break
   if(!targets.includes(item.entity)||item.attempts>=4)continue
   const table=base44.entities[item.entity],token=item.requestId
   try{
    const prior=await table.filter({created_by_id:id,bison_request_id:token},'-created_date',1)
    if(!ok())break
    if(!prior.some(r=>r.created_by_id===id&&r.bison_request_id===token))await table.create({...item.payload,bison_request_id:token})
    items.splice(items.indexOf(item),1)
    dirty=true
    client.invalidateQueries({queryKey:['continuity-owned',id,item.entity]})
    client.invalidateQueries({queryKey:['continuity-summary',id]})
   }catch{item.attempts++}
   await disk(id,'OutboxItem',items)
  }
  eventBus.emit('outbox:change',String(items.length))
  return items.some(i=>i.requestId===target)?'Queued · '+items.length+' awaiting sync':'Saved to '+(target?'your account':'Base44')
 }
}
export const outbox=new OfflineOutbox()
export function countUse(toolId:string){if(!inBubble())recordInvocation({toolId})}
export function connectFabric(user:any){
 freeResourceBroker.bind(user);owner=user?.id||'';account=user;scope=[];rows=[];reports=[];saved=[];artifacts=[];checked=0;activity.length=0
 const v=++version
 const id=owner
 eventBus.open(id)
 try{worker=new GraphWorker();worker.onmessage=({data})=>{if(data.action==='search')lastSearchMs=data.lastMs;pending.get(data.id)?.(data.value)};worker.onerror=terminate}catch{}
 dirty=true;rebuild()
 if(id)void Promise.all(['mirror','Simulation','DreamReport','Artifact'].map(s=>readLocal(id,s))).then(([m,s,r,a])=>{
  if(v!==version)return
  scope=m.rows||[];checked=m.checked||0;saved=[...new Map([...saved,...s].map(x=>[x.id,x])).values()];reports=r;artifacts=a;dirty=true;rebuild()
  window.dispatchEvent(new Event('bison:activity'))
 })
 const mark=()=>{dirty=true}
 window.addEventListener('mirror:change',mark)
 const changed=(e:StorageEvent)=>{if(e.key==='bison_counterfactuals_v2.'+owner)mark()}
 window.addEventListener('storage',changed)
 const unsub=client.getQueryCache().subscribe(e=>{if(e.query.queryKey[0]==='continuity-owned'&&e.type==='updated')dirty=true})
 const flush=()=>{void outbox.replay()?.catch(()=>{})}
 const becameVisible=()=>{if(!document.hidden)flush()}
 document.addEventListener('visibilitychange',becameVisible)
 let last=Date.now(),next=Date.now()
 let recovered=0
 const touch=()=>{last=Date.now()}
 const charge=()=>{
  if(resourceSteward.battery?.charging&&!inBubble()&&id&&Date.now()-recovered>=600000){
   recovered=Date.now()
   void recoverEnergy(1).catch(()=>{})
  }
 }
 const idle=()=>{try{
  if(!id||inBubble()||resourceSteward.paused||document.hidden||user.autonomy_enabled===false||user.automation_disabled||Date.now()-last<120000||Date.now()<next||localStorage.getItem('sleep.'+id)!=='on')return
  if(Date.now()-Date.parse(reports[0]?.createdAt)<6*3600000)return
  next=Date.now()+120000
  void resourceSteward.evaluateLocalWindow().then(async win=>{
   if(!win.allowed||v!==version||inBubble())return
   emit('check')
   const gate=await computeBroker.acquire('local-device','compression')
   if(!gate.allowed||v!==version||inBubble())return
   await resourceSteward.runSlice(async signal=>{
    const report=await bisonDeepSleep('short',signal)
    if(signal.aborted||v!==version||inBubble())return
    emit('reflect',{total:report.patterns.length})
    if(localStorage.getItem('bison.pending-study.'+id)){
     const {prefill}=await import('./clarityBrief')
     if(!signal.aborted&&!inBubble()&&v===version)await prefill(signal)
    }
    if(signal.aborted||v!==version||inBubble())return
    window.dispatchEvent(new Event('bison:day'))
    next=Date.now()+6*3600000
   })
  }).catch(()=>{})
 }catch{}}
 const timer=window.setInterval(()=>{idle();charge()},30000)
 window.addEventListener('online',flush);window.addEventListener('pointerdown',touch);window.addEventListener('keydown',touch)
 if(navigator.onLine)flush()
 return ()=>{version++;owner='';handoff=null;terminate();unsub();window.removeEventListener('mirror:change',mark);window.removeEventListener('storage',changed);eventBus.open('');window.removeEventListener('online',flush);document.removeEventListener('visibilitychange',becameVisible);window.removeEventListener('pointerdown',touch);window.removeEventListener('keydown',touch);clearInterval(timer)}
}
