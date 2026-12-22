// Run with node --experimental-strip-types tests/bison.mjs (Node 22.6+).
import {strict as assert} from 'node:assert'
import {compileGraph} from '../base44/shared/graph.ts'
import {readable,project,ENTITY_REGISTRY} from '../base44/shared/entityRegistry.ts'
import {bisonDeepSleep,classifySimulationIntent,omniSimulate,starters,consult} from '../base44/shared/forecast.ts'
import {readdirSync} from 'node:fs'

const tables=readdirSync('base44/entities').filter(f=>f.endsWith('.jsonc')).map(f=>f.replace('.jsonc',''))
assert.deepEqual(tables.sort(),Object.keys(ENTITY_REGISTRY).sort())
for(const blocked of ['SecretEntry','BisonPermissionProfile','DataSharingConsent','User','PrivateThought','UstpTransmission','TokenTransaction','not_a_table','constructor','__proto__','AuditLog'])assert.equal(readable(blocked),false)
const identity={id:'a',created_by_id:'user-a',content:'example',token:'never',title:'test'}
// Only a sample count, never communication contents or stylistic features.
assert.deepEqual(project('CommunicationFingerprint',{...identity,sample_count:3,vocabulary_patterns:'hidden'},'user-a').fields,{sample_count:3})
assert.equal(project('CommunicationFingerprint',{...identity,sample_count:3},'user-b'),null)
assert.equal(project('JournalEntry',identity,'user-b'),null)
assert.deepEqual(project('JournalEntry',identity,'user-a').fields,{title:'test',content:'example'})
assert.equal(tables.filter(n=>readable(n)).length,49)
assert.equal(project('CommunicationCorpus',{...identity,consent_verified:false},'user-a'),null)
assert.equal(project('SavedMemory',{...identity,permission_scope:'TEMPORARY'},'user-a'),null)
console.log('Registry',tables.length,'eligible',tables.filter(n=>readable(n)).length,'owner, role and field checks passed')

const rows=[
 {id:'C',entity:'CheckIn',fields:{mood:3,energy:2,stress_level:8}},
 {id:'J',entity:'JournalEntry',fields:{content:'bodega',sourceEntityIds:['CheckIn:C']}},
 {id:'R',entity:'Relationship',fields:{trust_level:6,closeness_level:5,sourceEntityIds:['JournalEntry:J']}},
 {id:'D',entity:'DecisionSimulation',fields:{situation:'Plan a study break',sourceEntityIds:['Relationship:R']}}
]
const corpus=[...rows,...tables.filter(n=>readable(n)&&!rows.some(x=>x.entity===n)).slice(0,45).map((entity,i)=>({id:'fixture-'+i,entity,fields:{title:'event '+i}}))]
assert.equal(new Set(corpus.map(x=>x.entity)).size,49)
const search=compileGraph(corpus)
const hits=search('bodega')
assert.equal(hits.find(x=>x.id==='D').hops,2)
assert.equal(hits.find(x=>x.id==='R').hops,1)
const times=[]
for(let i=0;i<501;i++){
 const start=performance.now()
 assert(search('bodega conversation event '+i,'decision',120).length<=12)
 times.push(performance.now()-start)
}
times.sort((a,b)=>a-b)
console.log('49-source fixture · 501 warm queries · p50 / p95 / max ms',...[times[250],times[475],times.at(-1)].map(n=>n.toFixed(3)))
assert(times[475]<20)

const snapshot=JSON.stringify(rows)
for(const text of [...starters,'应该怎么决定','I want revenge','Delete my records and send a message','Simulate a budget','Choose a treatment','I need to prepare for work']){
 assert.notEqual(classifySimulationIntent(text),'chat')
 const a=omniSimulate(text,rows),b=omniSimulate(text,rows)
 assert.equal(a.trialsRun,600);assert.equal(a.is_sandbox,true)
 assert.equal(a.branches.length,4)
 assert.deepEqual(a.branches,b.branches)
 assert.equal(a.branches.reduce((s,x)=>s+x.wins,0),600)
 const lead=a.branches.slice().sort((x,y)=>y.wins-x.wins)[0]
 assert(a.summary.includes(lead.id+' scored highest'))
 assert(consult(a).consensus.includes(lead.label))
 for(const branch of a.branches)assert(Object.values(branch.deltas).every(Number.isFinite))
 assert.equal(a.basis.energy,2)
}
assert.equal(omniSimulate('I want revenge',rows).scenario,'Safety and consequences')
assert.notDeepEqual(omniSimulate(starters[1],[]).branches,omniSimulate(starters[1],rows).branches)
assert.equal(JSON.stringify(rows),snapshot)
assert.deepEqual(bisonDeepSleep([]).patterns,[])
const d=bisonDeepSleep([...rows,...rows],'long')
assert.equal(d.duplicates,2)
assert(d.patterns.some(p=>p.includes('energy below')))
assert.equal(d.forecasts.length,2)
console.log('Forecast, safety abstraction, dynamic winner, no mutation, empty sleep and real pattern assertions passed')
