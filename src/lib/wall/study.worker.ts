import {search,freeze,predictBatch,reveal,canary,blind,makeSurrogates,baseline} from './protocol.ts'
import {chronological} from './model.ts'
async function task(action:string,a:any){
 if(action==='ghost')return makeSurrogates(a.y,a.kind,a.seed,1)[0]
 if(action==='search')return search(a.train,a.opts)
 if(action==='freeze')return freeze(a.ds,a.train,a.opts,a.models)
 if(action==='predict')return predictBatch(a.frozen,a.meta)
 if(action==='reveal')return reveal(a)
 if(action==='canary')return canary(a.kind,a.seed)
 if(action==='shadow'){
  // A disjoint chamber. Only previously released training data enters it.
  const {train,ds,targets}=chronological(a.rows,a.last)
  const opts={...a.opts,seed:a.opts.seed+97}
  const models=search(train,opts)
  const frozen=await freeze(ds,train,opts,models)
  const packet=await predictBatch(frozen,blind(targets))
  const report=await reveal({ds,targets,frozen,packet})
  const ref=baseline(train)
  const p=packet.values[0].point
  const divergence=p.reduce((s,v)=>s+Math.abs(v-ref),0)/p.length
  return {report,divergence,held:ds.observationIds.length,frozen}
 }
 throw Error('Unrecognized study step.')
}
self.onmessage=async e=>{
 try{self.postMessage({result:await task(e.data.action,e.data.input)})}
 catch(e){self.postMessage({error:e.message||'Study paused.'})}
}
