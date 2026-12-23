import {emit} from '@/lib/sanctuary'
import {requireCompute} from '@/lib/freeResourceBroker'
import {creditError} from '@/lib/computeBudget'
import {metered} from '@/lib/computeBudget'
import {useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {Orbit,FlaskConical,MessagesSquare,ShieldCheck,Waves,Brain} from 'lucide-react'
import {useSpine,update,signal,addEvents} from '@/lib/wall/state'
import {digest} from '@/lib/wall/protocol'
import {usePolicy,Issue,Rail,score} from './Widgets'
import {Predictor} from './Hindsight'
import {base44} from '@/api/base44Client'
import {permits} from '@/lib/bison/link/research'
import {readCached} from '@/lib/bison/privacy/firewallPolicy'
import {useAuth} from '@/lib/AuthContext'
import {requireOutside} from '@/lib/containment'
import BrainBasement from '@/components/linked/BrainBasement'
import {starters} from '@/lib/simulationEngine'
import {facts} from '@/lib/fabric'
import {ToolRegistry,runForgedToolInWorker,downloadArtifact} from '@/lib/toolForge'
import Wall,{Canary} from './Wall'
function AgentRoom(){
 const {d}=useSpine(),{open}=usePolicy(),{user}=useAuth(),[params]=useSearchParams()
 const [paused,stop]=useState(false),[question,edit]=useState(''),[voices,set]=useState([]),[waiting,busy]=useState(false)
 const byId=d.reports.find(x=>x.id===params.get('report'))
 const report=byId||(!params.get('thread')&&!params.get('review')?d.reports[0]:null)
 const review=d.predictions.find(x=>x.id===params.get('review'))
 const thread=d.threads.find(x=>x.id===params.get('thread'))||d.threads[0]
 const subject=review?.claim||byId?.summary||thread?.title||report?.summary||'What would change my mind?'
 const external=d.agents.external&&open.some(c=>c.id==='external_ai')
 async function ask(cloud=false){
  if(paused||waiting||!d.agents.council)return
  busy(true);emit('council')
  try{
   const prompt=question.trim()||subject
   let lines=[['Shadow',review?.score?'You scored '+score(review.score.brier)+'. I scored '+score(review.score.shadow)+'. Lower is better.':report?report.summary:'I’m still collecting outcomes. Which answer would surprise us?'],
   ['Strategist',review?.autopsy?review.autopsy.lesson:byId?byId.verdict==='survives'?'Try a reversible change, then check it on fresh outcomes.':'Keep your current plan. The evidence is too thin to set a new rule.':/job|work|quit/i.test(prompt)?'Compare the next paycheck and the time you would gain.':'Pick one small test you can undo.'],
   ['Critic',byId?.diverged?'Shadow disagreed on the blind forecast. Which assumption changed?':review?'Separate what you knew then from what you learned today.':report?.drift?'The outcome mix shifted across time. Try another window.':'What evidence would make you choose the other path?'],
   ['Archivist',report?'Last test · '+report.scores[0].n+' unseen outcomes. Don’t reuse that window.':'Write down the reason before you know the result.']]
   if(!d.agents.shadow)lines=lines.slice(1)
   if(cloud){
    requireOutside()
    if(!external||!permits(readCached(),'external_ai')||user?.force_local||user?.incident_mode)throw Error('External voices locked.')
    await requireCompute("platform","council",{charge:2,tokens:1800});const {data}=await base44.functions.invoke('bisonCouncil',{question:'General decision',approved:true}).catch(async e=>{await creditError(e);throw e})
    if(!data?.voices)throw Error('No external voices returned.')
    lines=data.voices.map(x=>[x.role,x.text])
   }
   const results=await Promise.all([['You',cloud?'General decision':prompt],...lines].map(async([name,text])=>({name,text,id:crypto.randomUUID(),
    payloadHash:await digest({name,text}),payloadType:name==='You'?'question':'verdict',fromAgentId:name,toAgentId:name==='You'?'Council':'You',consent:cloud?'user_approved':'local_only',threadId:thread?.id,timestamp:Date.now()})))
   set(results);edit('')
   await update(x=>{x.exchanges.unshift(...results.map(({text,name,...record})=>record))})
  }catch(e){signal(e.message)}finally{busy(false)}
 }
 return <article className={paused?'s-paused':''}><h2>Agent Room</h2>
 <small>Local personas · debate a decision or review a miss</small>
 <p>{subject}</p>
 {!d.agents.council?<button onClick={()=>window.dispatchEvent(new Event('spine:privacy'))}>Open agent settings</button>:<>
 {voices.map((x,i)=><div key={x.id} className="s-voice" style={{animationDelay:60*i+'ms'}}><b>{x.name}</b><p>{x.text}</p></div>)}
 <input placeholder="Ask a follow-up" aria-label="Council question" value={question} maxLength={300} onChange={e=>edit(e.target.value)}/>
 <div className="b-actions"><button className="b-primary" disabled={waiting||paused} onClick={()=>ask()}>Ask Council</button>
 <button onClick={()=>stop(v=>!v)}>{paused?'Resume':'Freeze debate'}</button></div>
 {external&&<button disabled={paused||waiting} onClick={()=>ask(true)}>Approve five AI calls · general topic only</button>}
 <small>{d.exchanges.length} local exchange receipts. Messages use a digest in the activity history.</small></>}
 <Link to="/bison?council=1">Compare four paths</Link></article>
}
function ActiveTools(){
 const {uid,d}=useSpine(),[input,edit]=useState('{"minutes":20}'),[result,set]=useState('')
 const [sample,record]=useState(null)
 const list=new ToolRegistry(uid).list().filter(x=>x.enabled)
 return <article><h2>Active tools</h2>
 {list.length>0&&<><textarea rows={2} aria-label="Tool input JSON" value={input} onChange={e=>edit(e.target.value)} maxLength={4000}/>
 {list.map(x=><button key={x.hash} onClick={async()=>{try{record(null);const r=await metered('forge',()=>runForgedToolInWorker(x,JSON.parse(input)));record({toolId:x.id,value:Number(r>0)});set(x.name+' · '+r)}catch(e){set(e.message)}}}>Run {x.name}</button>)}
 <p role="status">{result}</p>
 {sample&&<button onClick={async()=>{if(await addEvents([sample.value],'forge',{toolId:sample.toolId})){record(null);set('One event added to Wall.')}}}>Log result above zero · {sample.value?'Yes':'No'}</button>}</>}
 <Link to="/forge">Open Forge · {list.length+d.tools.length} active tools</Link></article>
}
export function Forge(){
 const {d,ready}=useSpine()
 return <div className="b-lab s-page">
 <div className="b-actions"><Link to="/lab">Use a tool</Link><Link to="/privacy">Custom API permissions</Link><Link to="/vault?mode=Activity">Read-only app connector</Link></div>
 {!ready&&<p role="status">Loading tools from your Vault…</p>}
 {d.reports.filter(r=>d.tools.includes(r.id)).map(r=><Predictor key={r.id} report={r}/>)}
 {d.shadow.filter(x=>x.promoted&&x.report&&d.tools.includes(x.report.id)).map(x=><Predictor key={x.id} report={{...x.report,frozen:x.frozen}}/>)}
 <BrainBasement initial="Forge"/>
 <button onClick={()=>downloadArtifact('canary-cases.json',JSON.stringify(d.shadow.filter(x=>x.kind==='canary').map(({world,seed,verdict})=>({world,seed,verdict}))))}>Download canary cases</button>
 </div>
}
export default function LabHome(){
 const [params,set]=useSearchParams(),mode=params.get('mode')||'Sandbox'
 const {d}=useSpine(),saved=facts().saved
 if(params.has('forge'))return <Forge/>
 return <div className="b-lab s-page">
 <div className="s-row"><h1>Lab</h1><Link to="/twin">Twin & devices</Link></div>
 <Rail tabs={[[ "Sandbox",FlaskConical],["Simulation",Waves],["Council",MessagesSquare],["Wall",ShieldCheck],["Canary",Orbit],["Insights",Brain]]} active={mode} change={mode=>set({mode})}/>
 <section key={mode} className="s-stack">
 {mode!=='Wall'&&<Issue/>}
 {mode==='Wall'?<Wall/>:mode==='Council'?<AgentRoom/>:mode==='Canary'?<Canary/>:mode==='Insights'?<>
 <article><h2>Confirmed findings</h2>{d.insights.length?d.insights.map(x=><p key={x.id}>{x.title}</p>):<p>Your first finding will appear after a model passes the unseen test.</p>}<Link to="/vault?mode=Reports">View reports</Link></article>
 <Link to="/insights">Explore earlier reflections</Link></>:mode==='Simulation'?<>
 <article><h2>Four branches. One safe bubble.</h2>
 {starters.map((s,i)=><Link key={i} to={'/bison?try='+(i+1)}>{s}</Link>)}
 <Link to="/bison?lab=1">Write my own scenario</Link></article>
 <article><h3>Recent previews</h3>{saved.slice(0,8).map(s=><Link key={s.id} to={'/bison?replay='+s.id}>{s.scenario}</Link>)}
 <Link to="/simulation">World simulation</Link></article></>:<>
 <article className="s-discover"><small>Sandbox · Discovery</small><h2>Try a decision on for size.</h2>
 <p>See four possible futures without sending, spending or changing a record. A preview is an idea to test.</p>
 <Link className="b-primary" to="/bison?lab=1">Run a what-if</Link>
 <div className="b-actions"><Link to="/bison?sleep=1">Deep Sleep</Link><Link to="/mirror">Mirror</Link><Link to="/bison?packages=1">43 packages</Link></div></article>
 <article className="s-confirm"><small>Wall · Confirmation</small><h2>Does it hold up on new data?</h2>
 <p>Freeze the prediction first. See how it scores on events kept out of discovery.</p><Link to="/lab?mode=Wall">Open Structure Test</Link>
 <Link to="/lab?mode=Wall&source=personal">Test my decision history</Link></article>
 <ActiveTools/></>}
 </section></div>
}
