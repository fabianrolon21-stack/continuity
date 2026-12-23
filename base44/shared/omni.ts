import {createClientFromRequest} from 'npm:@base44/sdk@0.8.54'
import {project,readable,ENTITY_REGISTRY} from './entityRegistry.ts'
import {compileGraph} from './graph.ts'
import {bisonDeepSleep,omniSimulate,consult} from './forecast.ts'

// Uses caller permissions exclusively. An agent cannot grant itself a commit by
// sending a nonempty string. Only the human-facing approval surface commits.
async function loadRows(client:any,user:any,input:any,read=false){
 const names:string[]=read?[input.entity]:Array.isArray(input.entities)?[...new Set<string>(input.entities)]:Object.keys(ENTITY_REGISTRY)
 const permitted=names.filter(n=>readable(n,user.role==='admin'&&read)).slice(0,64)
 const failed:string[]=[], rows:any[]=[]
 for(let i=0;i<permitted.length;i+=6){
  const batch=permitted.slice(i,i+6)
  const values=await Promise.allSettled(batch.map(async n=>{
   const filters:any={created_by_id:user.id}
   if(read&&input.id)filters.id=String(input.id).slice(0,100)
   if(read&&input.filter)for(const [k,v] of Object.entries(input.filter)){
    if(ENTITY_REGISTRY[n].searchableFields.includes(k)&&['string','number','boolean'].includes(typeof v))filters[k]=v
   }
   const list=await client.entities[n].filter(filters,'-updated_date',read?12:16)
   return list.map(r=>project(n,r,user.id,user.role==='admin'&&read)).filter(Boolean)
  }))
  values.forEach((v,j)=>{if(v.status==='fulfilled')rows.push(...v.value);else failed.push(batch[j])})
 }
 return {rows,failed,checked:permitted.length-failed.length}
}
export const route=(tool:string)=>async(req:Request)=>{
 try{
  if(req.method!=='POST')return Response.json({error:'POST only'},{status:405})
  const client=createClientFromRequest(req),user:any=await client.auth.me().catch(()=>null)
  if(!user?.id)return Response.json({error:'Sign in'},{status:401})
  const raw=await req.text()
  if(raw.length>18000)return Response.json({error:'Limit exceeded'},{status:413})
  const body=JSON.parse(raw||'{}'),scenario=String(body.scenario||body.question||'').slice(0,1600)
  if(tool==='omniWrite'){
   const spec=Object.hasOwn(ENTITY_REGISTRY,body.entity)&&ENTITY_REGISTRY[body.entity]
   if(!spec?.safeLocalWrite||body.sandbox===false||body.op==='delete'||body.commitToken)
    return Response.json({gated:true,reason:'Locked · review a draft in Bison first.'},{status:403})
   const fields=Object.fromEntries(Object.entries(body.payload||{}).filter(([k,v])=>spec.writeFields.includes(k)&&typeof v==='string').map(([k,v])=>[k,String(v).slice(0,250)]))
   return Response.json({draft:{entity:spec.name,fields,is_sandbox:true},requiresApproval:true,executed:false})
  }
  if(tool==='omniRead'){
   if(body.snapshot===true&&Array.isArray(body.entities)){
    return Response.json(await loadRows(client,user,{entities:body.entities.slice(0,12)}))
   }
   if(!readable(body.entity,user.role==='admin'))return Response.json({error:'Restricted source'},{status:403})
   return Response.json(await loadRows(client,user,body,true))
  }
  if(tool==='bisonCouncil'){
   const result=omniSimulate(scenario||'A decision',[])
   const fallback=consult(result)
   if(body.approved!==true||user.automation_disabled||user.autonomy_enabled===false||user.privacy_policy?.channels?.external_ai!==true||user.privacy_policy.master_firewall!==false||user.privacy_policy.lockdown||user.incident_mode||user.force_local)
    return Response.json({mode:'rules',...fallback})
   const roles=['Strategist','Forecaster','Critic','Archivist','Operator']
   const settled=await Promise.allSettled(roles.map(role=>client.integrations.Core.InvokeLLM({
    prompt:'Bison '+role+'. Give a short trade-off about this general category. No numbers, commands, external actions or dangerous methods. '+result.topic+' · '+result.recommendedSafeMicroStep,
    add_context_from_internet:false
   })))
   if(settled.some(r=>r.status==='rejected'&&([402,429].includes(r.reason?.status||r.reason?.response?.status)||/credits?|quota|rate limit/i.test(String(r.reason?.message||r.reason)))))
    return Response.json({error:'Provider credit or rate limit reached.'},{status:402})
   const voices=settled.map((r,i)=>({role:roles[i],text:r.status==='fulfilled'&&typeof r.value==='string'?r.value.slice(0,260):'No response'}))
   return Response.json({...fallback,voices,mode:'requested'})
  }
  const scope=await loadRows(client,user,body)
  if(tool==='bisonDeepSleep'){
   const report=bisonDeepSleep(scope.rows,body.durationMode)
   return Response.json({report,checked:scope.checked,failed:scope.failed})
  }
  const matches=compileGraph(scope.rows)(String(body.query||scenario).slice(0,1000),body.intent,Number(body.limit)||12)
  if(tool==='omniSimulate'){
   const context=[...matches,...scope.rows.filter(r=>['CheckIn','Relationship'].includes(r.entity)&&!matches.some(x=>x.entity===r.entity&&x.id===r.id))]
   return Response.json({result:omniSimulate(scenario,context),checked:scope.checked,failed:scope.failed})
  }
  return Response.json({matches,checked:scope.checked,failed:scope.failed})
 }catch{return Response.json({error:'Could not complete this request.'},{status:400})}
}
