// Node 22.6+ with --experimental-strip-types. All data below is synthetic.
import assert from 'node:assert/strict'
import {SCALES,collect,nulls,chronological,features,train,predict,catalogue} from '../src/lib/wall/model.ts'
import {search,adjust,freeze,blind,predictBatch,reveal,synthetic,canary,digest,makeSurrogates,fitWall} from '../src/lib/wall/protocol.ts'
import {calibration,sealPrediction,resolvePrediction,streak,personalRows,ruleFrom} from '../src/lib/wall/hindsight.ts'

assert.deepEqual(adjust([.01,.04,.03,.002]),[.02,.04,.04,.008])
assert.deepEqual(adjust([.05],20),[1])
const values=synthetic('periodic',256),original=structuredClone(values)
assert.equal(collect(values.slice().reverse())[0].id,values[0].id)
assert.throws(()=>chronological(values.slice(0,100)))
assert.throws(()=>chronological(values,220))
assert.throws(()=>collect([values[1],values[1]]))
const {train:rows,targets,ds}=chronological(values)
assert.equal(ds.holdoutTouched,0)
assert.equal(targets[0].order,rows.length+1)
const changed=values.map(x=>x.order>ds.trainEndIndex?{...x,y:1-x.y}:x)
assert.deepEqual(chronological(changed).train,rows)
assert.equal(features([0,1,1,0,0,1]).length,9)
for(const m of catalogue){
 const model=train(m.id,rows)
 const a=predict(model,blind(targets)),b=predict(model,changed.slice(-targets.length))
 assert.deepEqual(a,b)
 assert(a.every(x=>x>0&&x<1))
}
for(const kind of nulls){
 const sets=makeSurrogates(rows.slice(0,34).map(x=>x.y),kind)
 assert.equal(sets.length,999)
 assert(sets.every(a=>a.length===34&&a.every(y=>[0,1].includes(y))))
}
const opts={scales:SCALES,seed:820,kind:'iid_shuffle',source:'manual',budget:18}
const models=search(rows,opts)
assert.deepEqual(models,search(chronological(changed).train,opts))
const frozen=await freeze(ds,rows,opts,models)
const packet=await predictBatch(frozen,blind(targets))
assert.deepEqual(packet.values,(await predictBatch(frozen,blind(chronological(changed).targets))).values)
await assert.rejects(predictBatch(frozen,targets))
await assert.rejects(predictBatch({...frozen,alpha:1},blind(targets)))
await assert.rejects(reveal({ds,targets,packet:{...packet,values:[]},frozen}))
const output=await reveal({ds,targets,packet,frozen})
assert.equal(output.verdict,'survives')
assert(output.survivingModelIds.includes('periodic'))
assert.equal(output.curves.length,9)
assert.equal(output.walls.length,3)
assert.equal(ds.holdoutTouched,1)
await assert.rejects(reveal({ds,targets,packet,frozen}))
await assert.rejects(freeze(ds,rows,opts,models))
const drift=chronological(values.map(x=>({...x,id:'drift-'+x.id,y:x.order>ds.trainEndIndex?1:x.y})))
const df=await freeze(drift.ds,drift.train,opts,search(drift.train,opts))
const dp=await predictBatch(df,blind(drift.targets))
assert.equal((await reveal({ds:drift.ds,targets:drift.targets,packet:dp,frozen:df})).verdict,'inconclusive')
assert.deepEqual(values,original)
assert(fitWall([0,1,2].map(i=>({axis:'data',level:i,dataN:64*2**i,infoGainBits:.03,deltaCI:[-.01,.01]})),'data').found)
console.log('PASS chronology, past-only features, 24 families, five surrogates, 999 trials, BH, seal checks, score, drift and three sweeps')
const form={title:'Try another shift',claim:'I will be glad',type:'Work',probability:.7,stakes:'med',windowDays:7}
const time=1700000000000
const item=await sealPrediction(form,{energy:30,stress:20},[],time)
assert.equal(item.shadow.p,.5)
assert.equal(item.shadowHash,await digest(item.shadow))
await assert.rejects(sealPrediction({...form,probability:null},{},[]))
await assert.rejects(resolvePrediction(item,1,'sound','',item.opensAt-1))
await assert.rejects(resolvePrediction({...item,probability:.95},1,'sound','',item.opensAt))
assert.equal(calibration([item],'All',false,time).due.length,0)
assert.equal(calibration([item],'All',false,item.opensAt).due.length,1)
const f=await resolvePrediction(item,0,'sound','',item.opensAt)
assert.equal(f.battle.outcome,'shadow')
assert.equal(f.autopsy.quadrant,'sound_bad')
await assert.rejects(resolvePrediction(f,1,'sound','',item.opensAt+1))
const win=await resolvePrediction(item,1,'flawed','',item.opensAt)
assert.equal(win.battle.outcome,'you')
assert.equal(win.autopsy.quadrant,'flawed_good')
const c=calibration([f,win])
assert.equal(c.percent,80)
assert.equal(c.points[0].actual,.5)
assert.equal(+c.score.toFixed(2),.29)
assert.equal(+calibration([win],'All',true).score.toFixed(2),.25)
assert.equal(calibration([f],'Money').n,0)
assert.equal(personalRows([f])[0].availableAt,item.opensAt)
assert.equal(streak(['2026-01-01','2026-01-02'],new Date(2026,0,3).getTime()),2)
assert.equal(ruleFrom({id:'energy'},{survivingModelIds:[]}),null)
console.log('PASS probability is user supplied, timed windows, tampering, repeat review, process vs outcome, calibration, Shadow can win or lose, no unsupported rule')
let noiseWins=0
for(let i=1;i<=24;i++){
 const c=await canary('iid',i*5201)
 if(!c.passed)noiseWins++
}
assert.equal((await canary('periodic',43)).passed,true)
console.log('Independent-noise controls flagged',noiseWins,'of 24. Periodic control passed.')
assert.equal(noiseWins,0)
