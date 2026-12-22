import {search,freeze,predictBatch,reveal,canary,blind,makeSurrogates} from './protocol.ts'
import {chronological,predict} from './model.ts'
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
  if(a.comparisonMeta.some(row=>'y' in row))throw Error('Shadow expects blind metadata.')
  const forecast=predict(frozen.artifacts[0].artifact,a.comparisonMeta)
  return {report,forecast,held:ds.observationIds.length,frozen}
 }
 throw Error('Unrecognized study step.')
}
self.onmessage=async e=>{
 try{self.postMessage({result:await task(e.data.action,e.data.input)})}
 catch(e){self.postMessage({error:e.message||'Study paused.'})}
}
