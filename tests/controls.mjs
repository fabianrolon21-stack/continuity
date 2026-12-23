// Test the production classes. Replace only vendor I/O and the hardware environment.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const javascript=await build({bundle:true,format:'esm',platform:'node',write:false,
 stdin:{resolveDir:process.cwd(),contents:[
  'export * from "./src/lib/orchestration"',
  'export * from "./src/lib/toolForge"',
  'export * from "./src/lib/containment"',
  'export * from "./src/lib/deviceTwin"',
  'export * from "./src/lib/commonsRegistry"',
  'export * from "./src/lib/computeBudget"',
  'export * from "./src/lib/computeMesh"',
  'export * from "./src/lib/butterflyGate"',
  'export * from "./src/lib/resourceSteward"',
  'export * from "./src/lib/freeResourceBroker"'
 ].join('\n')},
 plugins:[{name:'test-no-network',setup(b){
  b.onResolve({filter:/firewallPolicy|sustainability\/resourceSteward/},e=>({path:e.path,namespace:'test'}))
  b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const status=()=>({level:{id:"NORMAL"}}),readCached=()=>({master_firewall:!globalThis.paired,channels:{tools:globalThis.paired,external_ai:globalThis.paired}})'}))
 }}]})
const m=await import('data:text/javascript;base64,'+Buffer.from(javascript.outputFiles[0].text).toString('base64'))
const t=new m.DeviceTwin()
const snap=t.snapshot()
t.advance(3600)
assert(t.state.battery<snap.state.battery)
assert(t.rollback(snap.id))
assert.deepEqual(t.state.needs,snap.state.needs)
assert.equal(t.state.mode,'SIMULATED')
assert.equal(t.state.battery,snap.state.battery)
let term=0
globalThis.Worker=class{postMessage(){}terminate(){term++}}
await assert.rejects(m.runForgedToolInWorker(m.example,{minutes:30},1),/timeout/)
assert.equal(term,1)
assert.deepEqual(m.validateToolManifest(m.example).errors,[])
for(const code of ['fetch','eval','importScripts','WebSocket','Function','input.name','input.minutes input.minutes','0 -'])assert(!m.validateToolManifest({...m.example,code}).ok)
const saved=new Map()
globalThis.sessionStorage=globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)}
const kit=new m.ToolRegistry('mock-local')
await kit.install(m.example)
await kit.install({...m.example,version:'2.0',code:'input.minutes 10 -'})
await kit.enable(kit.list()[0],true)
await kit.rollback(m.example.id)
assert.equal(kit.list().find(v=>v.enabled).version,'1.0')
console.log('PASS Twin rollback, worker timeout and termination, manifest checks, rollback')
globalThis.document={hidden:false}
globalThis.window=new EventTarget()
const broker=new m.FreeResourceBroker()
broker.bind({id:'fixture'})
m.startBudget('fixture',()=>80)
const steward=m.resourceSteward
steward.uid='fixture'
assert.equal((await steward.evaluateLocalWindow()).allowed,false)
steward.setEnabled(true)
steward.lastActivity=Date.now()-62000
assert.equal((await steward.evaluateLocalWindow()).allowed,false)
steward.battery={level:.9,charging:true}
assert.equal((await steward.evaluateLocalWindow()).allowed,true)
const action={type:'public_open',target:'test',purpose:'topic',agentAllowed:true,jurisdictionAllowed:true,usesUserToken:false,dataVolumeMB:0,estimatedCost:1}
assert.equal(m.runButterflyGate({...action,agentAllowed:false}).mode,'block')
assert.equal(m.runButterflyGate({...action,jurisdictionAllowed:false}).mode,'block')
assert.equal(m.runButterflyGate({...action,dataVolumeMB:40}).mode,'sandbox_only')
const g1=m.runButterflyGate(action)
assert.equal(g1.branches.reduce((a,b)=>a+b),600)
assert.equal(g1.mode,'allow')
assert.equal(m.periodStart('session'),m.periodStart('session'))
assert.equal(m.periodStart('week',new Date('2025-01-01')),'2024-12-30')
assert.equal(m.periodStart('month',new Date('2025-01-01')),'2025-01')
assert(broker.discover().every(r=>r.agentAllowed))
assert.equal((await broker.evaluateRequest('hf-inference-free','inference')).mode,'one_tap_connect')
assert.equal((await broker.evaluateRequest('boinc','work')).allowed,false)
assert.equal((await broker.evaluateRequest('arxiv','topic')).mode,'blocked')
assert.equal((await broker.evaluateRequest('wikimedia','topic')).mode,'blocked')
assert.equal((await broker.evaluateRequest('local-device','index',99)).allowed,false)
assert.equal((await broker.reserve('local-device','index')).remainingQuota,59)
assert(broker.state.ledger.every(x=>x.source&&x.branches.length===4&&Number.isFinite(x.energy)&&Number.isFinite(x.risk)))
const key=m.enterSandbox()
assert.equal((await broker.reserve('local-device','index')).allowed,false)
assert.equal(broker.state.ledger.length,6)
assert.equal(m.exitSandbox('bad-key'),false)
assert.throws(m.requireOutside)
assert.equal(m.exitSandbox(key),true)
console.log('PASS quotas, default firewall, consent, unreviewed resource, four-path receipts, bubble lease')
globalThis.paired=true
Object.defineProperty(navigator,'onLine',{value:true,configurable:true})
const approval={consent:true,charge:2,tokens:1800}
const before=broker.state.calls
assert.equal((await broker.reserve('platform','council',approval)).remainingQuota,10)
assert.equal(broker.state.calls,before+5)
assert.equal(broker.state.ledger[0].quotaUnits,5)
assert.equal((await broker.evaluateRequest('platform','council',3,approval)).allowed,false)
console.log('PASS online Council reserves all five provider calls and rejects an excessive batch')
m.freeResourceBroker.bind({id:'fixture'})
const a=new m.ComputeMesh(),b=new m.ComputeMesh()
const one=await a.identity(),two=await b.identity()
await assert.rejects(a.registerPairedNode(two.key,'broken'))
await a.registerPairedNode(two.key,two.id)
await b.registerPairedNode(one.key,one.id)
const packet=await a.sign(two.id)
await assert.rejects(b.dispatch(packet.replace('periodic','iid'),async()=>true))
assert.equal(await b.dispatch(packet,async world=>world),'periodic')
await assert.rejects(b.dispatch(packet,async()=>true),/already/)
await assert.rejects(b.dispatch('a'.repeat(2000001),async()=>true))
console.log('PASS isolated signed compute packet, wrong fingerprint, tampering, replay and size guard')
const borrowed=await m.spend('shadow_run',1,'one','shadow_borrow')
await assert.rejects(m.spend('shadow_run',1,'two','shadow_borrow'))
await m.giveBack(borrowed)
assert.equal(m.budgetState().loan,'')
await m.spend('quick_brief',3,'one')
await assert.rejects(m.spend('quick_brief',1,'one'))
await assert.rejects(m.spend('agent',1,'time','twin_energy',{started:Date.now()-91000}))
await assert.rejects(m.spend('agent',1,'tokens','twin_energy',{tokens:2049}))
const spent=m.budgetState().units
await m.setLimits(spent,'low')
assert(m.noCredits())
await m.recoverEnergy()
await assert.rejects(m.spend('canary',1))
assert.equal(m.budgetState().units,spent)
assert.equal(m.debt(),0)
steward.battery.level=.22
await steward.evaluateLocalWindow()
assert.equal(steward.enabled,false)
console.log('PASS power cutoff, 600 trials, Shadow return, daily and per-run limits, credit fallback')
const g=new m.LoopGovernor(),h=new m.LoopGovernor(),ex=new m.LoopGovernor()
for(let i=0;i<8;i++)g.nextStep()
assert.throws(()=>g.nextStep(),/paused/)
for(let i=0;i<12;i++)h.countTool()
assert.throws(()=>h.countTool(),/paused/)
ex.startedAt-=21000
assert.throws(()=>ex.countTool(),/paused/)
assert.equal(new m.LoopGovernor().canContinue(),false)
assert.equal(m.deadLetters.length,3)
console.log('PASS step, tool, deadline, dead letters, circuit breaker')
