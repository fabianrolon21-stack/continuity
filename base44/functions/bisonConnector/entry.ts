import {createClientFromRequest} from 'npm:@base44/sdk@0.8.54'
// An owner can compile reviewed, public, read-only Base44 summaries into this
// list. Never pass through a caller URL, a private prompt or account credentials.
const approvedHosts:Record<string,string>={}
export default async function(req:Request):Promise<Response>{
 const fail=(status:number)=>Response.json({error:'Source unavailable'},{status})
 try{
  if(req.method!=='POST')return fail(405)
  const client=createClientFromRequest(req),user:any=await client.auth.me().catch(()=>null)
  if(!user)return fail(401)
  const p=user.privacy_policy,body=await req.json()
  if(user.incident_mode||user.force_local||p?.lockdown||p?.master_firewall!==false||p.channels?.custom_api!==true||body.approved!==true)return fail(403)
  const name=String(body.source||'')
  if(!Object.hasOwn(approvedHosts,name))return fail(403)
  const host=approvedHosts[name]
  if(!/^[a-z0-9-]{1,60}\.base44\.app$/.test(host))return fail(403)
  const r=await fetch('https://'+host+'/api/functions/bisonPublicSummary',{method:'GET',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(4500)})
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return fail(502)
  const reader=r.body?.getReader()
  if(!reader)return fail(502)
  const decoder=new TextDecoder()
  let bytes=0,text=''
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   if((bytes+=value.byteLength)>16000){await reader.cancel();return fail(413)}
   text+=decoder.decode(value,{stream:true})
  }
  const summary=JSON.parse(text+decoder.decode()).summary
  if(typeof summary!=='string')return fail(502)
  return Response.json({source:name,summary:summary.slice(0,500)})
 }catch{return fail(400)}
}
