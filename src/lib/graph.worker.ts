import {compileGraph} from '../../base44/shared/graph.ts'
import {bisonDeepSleep} from './simulationEngine'
let rows:any[]=[],search=compileGraph([])
self.onmessage=({data:{id,action,input}})=>{
 try{
  if(action==='index'){rows=input;search=compileGraph(rows)}
  const value=action==='index'?rows.length:action==='sleep'?bisonDeepSleep(rows.filter(r=>r.entity!=='Package'),input):search(input.query,input.intent,input.limit)
  self.postMessage({id,value})
 }catch{self.postMessage({id,failed:true})}
}
