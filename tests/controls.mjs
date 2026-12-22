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
  'export * from "./src/lib/freeResourceBroker"'
 ].join('\n')},
 plugins:[{name:'test-no-network',setup(b){
  b.onResolve({filter:/firewallPolicy|resourceSteward/},e=>({path:e.path,namespace:'test'}))
  b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const status=()=>({level:{id:"NORMAL"}}),readCached=()=>({master_firewall:true,channels:{}})'}))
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
