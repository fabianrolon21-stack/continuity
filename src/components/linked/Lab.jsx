import ClarityBrief from '@/components/spine/ClarityBrief'
import {emit} from '@/lib/sanctuary'
import {requireCompute} from '@/lib/freeResourceBroker'
import {creditError} from '@/lib/computeBudget'
import {calibration} from '@/lib/wall/hindsight'
import {useTwin,rememberThread,snapshot} from '@/lib/wall/state'
import {Meters} from '@/components/spine/Widgets'
import {useState,useEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {useNavigate,Link,useLocation} from 'react-router-dom'
import {Boxes,CloudMoon,RotateCcw,X,ShieldCheck} from 'lucide-react'
import {useAuth} from '@/lib/AuthContext'
import {getCachedFaceState} from '@/lib/bison/face/faceEngine'
import {starters,classifySimulationIntent} from '@/lib/simulationEngine'
import {LoopGovernor} from '@/lib/orchestration'
import {PackageRuntime} from '@/lib/packageRuntime'
import {enterSandbox,inBubble,exitSandbox} from '@/lib/containment'
import {bisonSimulate,omniSearch,focusOn,takeFocus,facts,refreshLocal,bisonDeepSleep,eligibleCount,entityCount,saveSimulation,outbox,activity,note,countUse,bisonExecutePlan} from '@/lib/fabric'
import {ownedRows} from '@/lib/bison/link/records'
import {Mascot} from './Companion'
import ToolkitSheet from '@/components/bison/ToolkitSheet'
import {base44} from '@/api/base44Client'
import {readCached} from '@/lib/bison/privacy/firewallPolicy'
import {permits} from '@/lib/bison/link/research'

export function SimLink({entity,row}){
 const navigate=useNavigate()
 return <button type="button" className="sim-link" onClick={e=>{e.stopPropagation();focusOn(entity,row);navigate('/bison?focus=1')}}>🫧 Simulate with Bison</button>
}
export function Sheet({title,close,children}){
 const ref=useRef(null)
 useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
 useEffect(()=>{ref.current.scrollTop=0},[title])
 return createPortal(<dialog ref={ref} className="b-lab b-dialog" aria-label={title} onCancel={e=>{e.preventDefault();close()}}>
 <header><b>{title}</b><button aria-label="Close" onClick={close}><X size={18}/></button></header>
 <section>{children}</section></dialog>,document.body)
}
const mapping={
 CheckIn:['New check-in','checkin'],JournalEntry:['Reflect in Journal','journal'],SavedMemory:['Save to Memories','archives'],DecisionSimulation:['Log Decision','decisions'],MemoryArchive:['Archive','archives'],GardenPlant:['Plant a seed','garden'],Simulation:['Save simulation to account','simulation'],DreamReport:['Save report to account','insights']
}
function prepare(entity,result,branch){
 const step=result.recommendedSafeMicroStep||result.proposals[0]
 const text=(branch?'Sandbox · Branch '+branch.id+' · '+branch.label:'Morning Report')+'\n'+step
 const rest=Object.fromEntries(Object.entries(result).filter(([k])=>!['id','basis','topic','persisted','weights','comparison'].includes(k)))
 const id=result.id
 const payload=({
  CheckIn:{date:new Date().toLocaleDateString('sv-SE')},
  JournalEntry:{title:'A small next step',date:new Date().toLocaleDateString('sv-SE'),content:'☐ '+text},
  SavedMemory:{text,source:'Bison · '+id,epistemic_status:'PREDICTED',tags:['sandbox']},
  DecisionSimulation:{situation:text,recommended_action:step},
  MemoryArchive:{category:'intake',title:'Bison reflection',description:text},
  GardenPlant:{plant_type:'fern',growth_stage:'seed'},
  Simulation:{...rest,is_sandbox:true},
  DreamReport:rest
 })[entity]
 return {...bisonExecutePlan([{entity,payload}])[0],requestId:id+'_'+entity+'_'+(branch?.id||'report')}
}
function Delta({name,value}){
 const abs=['risk','cost'].includes(name),high=name==='growthXp'
 const f=Math.min(100,Math.abs(value)*(high?3:20))
 return <div className="b-delta"><span>{name==='growthXp'?'XP':name}</span><b>{value>0&&!abs?'+':''}{Number(value.toFixed(1))}</b>
 <i><i style={{width:f+'%',background:abs?'#ff995d':value<0?'#ffa8ba':'#94f17a'}}/></i></div>
}
function Bubble({result,choice,select,replay,council,setCouncil,leave,status,urgency,setUrgency,pick,picked}){
 const t=useTwin()
 const {user}=useAuth()
 const b=result.branches[choice],cs=council&&snapshot().agents.council?PackageRuntime.run(39,{result}):null
 const [narrative,setNarrative]=useState('')
 useEffect(()=>{
  let dead=false,session
  setNarrative('')
  const lm=window.LanguageModel
  if(!lm||result.topic==='risk')return
  void (async()=>{
   if(await lm.availability()!=='available'||dead)return
   session=await lm.create()
   try{
    const line=await session.prompt('One short warm, deadpan Bison observation about this hypothetical tradeoff. No numbers or advice. '+b.description)
    if(!dead&&typeof line==='string'&&!/\p{N}|https?:/u.test(line))setNarrative(line.slice(0,150))
   }finally{session.destroy()}
  })().catch(()=>{})
  return ()=>{dead=true;session?.destroy()}
 },[b,result.topic])
 return <>
 <div className="b-stamp">🫧 SANDBOXED — NOT REAL</div>
 <div className="b-row"><Mascot size={50}/><p>Alright — let’s run that inside the sandbox bubble instead of real life.</p></div>
 <h2>{result.scenario}</h2>
 <p>{result.summary}</p>{result.comparison&&<article>{result.comparison}</article>}
 <nav className="b-branches">{result.branches.map((v,i)=><button key={v.id} aria-label={'Branch '+v.id} aria-pressed={choice===i} onClick={()=>select(i)}>{v.id}<small>{(v.probability*100).toFixed(1)}%</small></button>)}</nav>
 <article key={result.id+b.id} className="b-paper">
 <small className="b-pill">{b.bisonReaction}</small><h2>{b.id} · {b.label}</h2>
 <p>{narrative||b.horizon.day1}</p>
 <div className="b-metrics">{Object.entries(b.deltas).map(([k,v])=><Delta key={k} name={k} value={v}/>)}</div>
 <details><summary>Future Twin · projected needs</summary>
 <Meters values={[t.food-b.deltas.cost,t.water-b.deltas.cost,t.energy+b.deltas.energy*4,t.bond+b.deltas.trust*3,t.clarity-b.deltas.stress*3]}/>
 <small>Illustration from the selected branch. Current needs stay unchanged.</small></details>
 <small>Modeled changes · risk and cost on a 0–5 scale · simulated phase {b.phase}</small>
 {narrative&&<p><b>Day 1</b> {b.horizon.day1}</p>}<p><b>Week 1</b> {b.horizon.week1}</p><p><b>Month 1</b> {b.horizon.month1}</p>
 </article>
 <div className="b-actions"><button onClick={()=>select((choice+1)%4)}>Try another branch</button><button onClick={replay}><RotateCcw size={15}/>Replay</button></div>
 <button aria-pressed={picked===b.id} onClick={()=>pick(picked===b.id?'':b.id)}>{picked===b.id?'✓ Preferred path · '+picked:'Mark '+b.id+' as my preference'}</button>
 <details><summary>Assumptions · {result.sourceEntityIds.length} context links</summary>
 <p>{result.basis.observed?'Latest check-in':'Journal or neutral defaults'} · mood {result.basis.mood} · energy {result.basis.energy} · stress {result.basis.stress} · trust {result.basis.trust} · closeness {result.basis.closeness} · {result.basis.relations} relationships</p>
 <p>Decision Board · time weight {result.weights?.time} · resources {result.weights?.resources} · emotional impact {result.weights?.emotional_impact}</p>
 <small>{result.sourceEntityIds.join(' • ')||'No matched records. Neutral values apply.'}</small>
 <label>Urgency · {urgency}/10<input type="range" min="0" max="10" value={urgency} onChange={e=>setUrgency(+e.target.value)}/></label><button onClick={replay}>Rerun with these settings</button></details>
 <button disabled={!snapshot().agents.council} onClick={()=>{if(!council)emit('council');setCouncil(!council)}} aria-pressed={council&&snapshot().agents.council}>Council Mode · {!snapshot().agents.council?'Locked':council?'On':'Off'}</button>
 {cs&&<article><h3>Five local perspectives</h3>{['consensus','forecast','dissent','archive','microStep'].map(k=><p key={k}>{cs[k]}</p>)}</article>}
 <article className="b-safe"><h3>Reality vs Sandbox</h3><p>Only the preview changed. Money, messages, files, code and web tools stay locked.</p><p>{result.recommendedSafeMicroStep}</p><small>{status}</small></article>
 <ClarityBrief id={result.id} request={result.scenario} read={result.summary} simulation={result} leave={leave} council={()=>setCouncil(true)}/>
 <button disabled={!user?.id} onClick={()=>leave('verdict')}>Exit & save verdict to Vault</button>
 <button className="b-primary" onClick={()=>leave('JournalEntry')}>Promote to Real Plan</button>
 <div className="b-actions">{Object.entries(mapping).filter(([k])=>k!=='DreamReport').map(([k,v])=><button key={k} onClick={()=>leave(k)}>{v[0]}</button>)}
 <button onClick={()=>leave('feed')}>Exit & feed Bison</button><button onClick={()=>leave('play')}>Exit & play</button></div>
 <small>Saving to your account opens a review outside the bubble.</small>
 <button className="b-exit" onClick={()=>leave()}>Exit bubble safely</button>
 </>
}
function Morning({report,apply,feed,pin}){
 return <><div className="b-row"><Mascot size={50}/><h2>真香 · I slept on it.</h2></div>
 <p>{report.summary}</p><div className="b-branches">{[['Grouped',report.duplicates],['Patterns',report.patterns.length],['Forecasts',report.forecasts.length],['Proposals',report.proposals.length]].map(([k,v])=><article key={k}><strong>{v}</strong><small>{k}</small></article>)}</div>
 {report.patterns.length>0&&<article className="b-paper">{report.patterns.map(p=><p key={p}>{p}</p>)}</article>}
 {report.forecasts.map(f=><details key={f.scenario}><summary>{f.scenario}</summary><p>{f.summary}</p><p>{f.step}</p></details>)}
 <b>Try next</b>{report.proposals.map(p=><p key={p}>{p}</p>)}
 <small>{report.persisted?'Kept on this device':'Session only'} · Originals preserved</small>
 <button className="b-primary" onClick={pin}>Apply to For You</button>
 <div className="b-actions"><button onClick={()=>apply('DecisionSimulation')}>Log Decision</button><button onClick={()=>apply('DreamReport')}>Save report to account</button><button onClick={()=>apply('SavedMemory')}>Save Memory</button><button onClick={feed}>Feed Bison</button></div></>
}
export function useLab({say,move,open,setInput,stats,busy,toast,record}){
 const {user}=useAuth(),loc=useLocation(),go=useNavigate()
 const [panel,show]=useState(''),[result,setResult]=useState(null),[report,wake]=useState(null),[draft,setDraft]=useState(null)
 const [choice,select]=useState(0),[picked,pick]=useState(''),[council,setCouncil]=useState(false),[status,setStatus]=useState(''),[line,setLine]=useState(''),[urgency,setUrgency]=useState(5)
 const [toolkit,showKit]=useState(false),[history,setHistory]=useState([]),[cloud,setCloud]=useState(null)
 const lease=useRef(''),turn=useRef(0),last=useRef(null),lock=useRef(false),visited=useRef('')
 const alive=useRef(true)
 const close=()=>{
  if(lock.current)return
  turn.current++
  if(lease.current){exitSandbox(lease.current);lease.current=''}
  show('');setDraft(null);setStatus('');setLine('')
 }
 function leave(entity){
  if(lock.current)return
  const branch=result?.branches[choice]
  if(result&&picked)void saveSimulation({...result,selected:picked})
  close()
  countUse('simulation')
  record('Bubble closed · '+(branch?.id||''),[18,21,32,38,...council?[39]:[]])
  if(entity==='brief'){say(result.recommendedSafeMicroStep,'Bubble','bot','',{});go('/bison?decide=1');return}
  if(entity==='verdict'){
   if(user?.id)void rememberThread(result.scenario,'simulation',{simulationId:result.id,status:'closed',verdict:result.summary+' '+result.recommendedSafeMicroStep}).then(ok=>{if(ok)go('/vault')})
   return
  }
  if(entity==='feed'||entity==='play'){move(entity==='feed'?'apple':'ball');return}
  if(entity&&mapping[entity]){setDraft(prepare(entity,{...result,selected:picked},branch));show('Review save');return}
  say('稳住 · Back in the valley. Nothing was sent.','Bison','bot','',{})
 }
 async function approve(e){
  if(lock.current)return
  lock.current=true;setStatus('Saving…')
  try{
   const msg=await outbox.approve(e.nativeEvent,draft.entity,draft.payload,draft.requestId)
   countUse(mapping[draft.entity][1]);note(msg+' · '+draft.entity)
   lock.current=false;close();say(msg+' · '+mapping[draft.entity][0],'Action','bot','',{})
  }catch{setStatus('Save unavailable. Check account and device storage.')}finally{lock.current=false}
 }
 async function sleep(){
  if(busy||inBubble())return
  show('Deep Sleep');setStatus('摸鱼中 · Grouping memories…')
  try{const r=await bisonDeepSleep();wake(r);show('Morning Report');countUse('insights')}
  catch{setStatus('That nap was interrupted. Try again.')}
 }
 async function route(raw,force=false,focus=null,replay=false){
  if(!raw||busy||lock.current||(!replay&&inBubble()))return true
  const gov=new LoopGovernor(),id=++turn.current
  const intent=classifySimulationIntent(raw)
  const sandbox=force||!['chat','search'].includes(intent)&&!/^((?:find|discover|show) (?:free resources|commons|open data|compute|embeddings|compression|open libraries))\??$/i.test(raw)
  const current=()=>alive.current&&id===turn.current
  if(sandbox){
   if(!lease.current)lease.current=enterSandbox()
   setStatus('Searching the local index…');setResult(null);show('🫧 SANDBOX BUBBLE ACTIVE')
   last.current={raw,focus}
   if(!replay){select(0);pick('');setCloud(null);setUrgency(5)}
  }
  try{
   gov.nextStep()
   setLine('Searching the local index · '+eligibleCount+' eligible sources…')
   emit('think');const matches=await gov.run(()=>omniSearch(raw,intent))
   if(!current())return true
   gov.nextStep()
   const count=facts().loaded
   const line=count+' loaded '+(count===1?'source':'sources')+' · '+matches.length+(matches.length===1?' hit':' hits')
   setLine(line)
   if(sandbox){
    setStatus(line+' · 4 branches · 600 paired trials')
    gov.nextStep()
    const sim=PackageRuntime.run(18,{continuityForecasting:()=>bisonSimulate(raw,matches,{needs:{xp:getCachedFaceState()?.growthPoints||0,clarity:stats[4]},urgency:replay?urgency:5},focus)})
    if(!replay&&['work','money','risk'].includes(sim.topic))setCouncil(true)
    setResult(sim)
    gov.nextStep()
    const kept=await saveSimulation(sim)
    if(current())setStatus(line+(kept?' · Device draft saved':' · Session only'))
    return true
   }
   note(intent+' · '+line)
   if(/^(?:discover|find|show|use|grow|crawl).{0,50}(?:open data|free resources|compute|commons|embeddings|compression|open libraries)/i.test(raw)){
    const {freeResourceBroker:broker}=await import('@/lib/freeResourceBroker')
    const local=/compression|embed|compute/i.test(raw),available=broker.discover(undefined,local?['compression']:['knowledge'])
    const g=await broker.evaluateRequest(local?'local-device':'wikimedia',local?'index':'topic')
    say((available.map(a=>a.name).join(' · ')||'No resources available')+'. '+g.reason,'Commons','bot','',{links:[{label:'Review in Commons',to:'/commons'}]})
    return true
   }
   if(/^deep sleep( now)?$/i.test(raw)){void sleep();return true}
   if(/^(what can you do|help|tools|commands|功能)\??$/i.test(raw)){
    say('稳住 · I can search your loaded reflections, Mirror, people, memories and decisions. Say “what if” for four paths in a private bubble. Try “show my calibration” or “search my threads”. Lab has Wall tests, Council and Deep Sleep.','Toolkit','bot','',{})
    return true
   }
   if(/^(?:search|show|find|check|how is|what(?:’s| is))\s+(?:my |the )?(?:threads?|verdicts?|wall reports?|confirmed insights?|calibration|shadow score|predictions?)(?:\b|$)/i.test(raw)){
    const local=snapshot(),summary=calibration(local.predictions),shadow=calibration(local.predictions,'All',true)
    const q=raw.replace(/^.*?\b(threads?|verdicts?|wall reports?|confirmed insights?|calibration|shadow score|predictions?)\b/i,'').replace(/\?$/,'').trim().toLowerCase()
    const score=n=>n==null?'—':n.toFixed(3)
    const scores=summary.n+' reviews · '+summary.due.length+' due. Brier scores, lower wins. You '+score(summary.score)+' · Shadow '+score(shadow.score)+'.'
    const messages=/confirmed insight/i.test(raw)?local.insights.map(x=>x.title):/wall report/i.test(raw)?local.reports.map(x=>x.summary):/prediction/i.test(raw)?local.predictions.map(x=>x.claim+' · '+Math.round(x.probability*100)+'% · '+(x.revealedAt?'reviewed':x.opensAt<=Date.now()?'due':'sealed')):local.threads.map(x=>[x.title,x.verdict].filter(Boolean).join(' · '))
    const answer=/calibration|shadow score/i.test(raw)?scores:messages.filter(x=>x.toLowerCase().includes(q)).slice(0,6).join('\n\n')
    say(answer||'Nothing matched in Vault. Try a shorter phrase.','Vault','bot','',{})
    return true
   }
   if(/^(?:search all|omni|search (?:my )?(?:garden|work|saved memories|insights|packages|dreams)|全局搜索)/i.test(raw)){
    say(matches.length?matches.map(x=>x.entity+' · '+x.summary).join('\n\n'):'No match on this device. Try Lab → Crawl my memories.','Index','bot','',{})
    return true
   }
   return false
  }catch{
   if(current()){if(lease.current)exitSandbox(lease.current);lease.current='';setStatus('大脑宕机 · That run paused. No actions taken.');last.current={raw,focus};show('Paused')}
   return true
  }
 }
 useEffect(()=>{
  alive.current=true
  const awaken=e=>{if(!inBubble()){wake(e.detail);setLine('Morning Report ready')}}
  window.addEventListener('bison:wake',awaken)
  return ()=>{alive.current=false;turn.current++;window.removeEventListener('bison:wake',awaken);if(lease.current){exitSandbox(lease.current);lease.current=''}}
 },[])
 useEffect(()=>{
  if(visited.current===loc.key||inBubble())return
  const q=new URLSearchParams(loc.search),focus=q.has('focus')?takeFocus():null
  if(!loc.search)return
  visited.current=loc.key
  const prior=facts().saved.find(x=>x.id===q.get('replay'))
  const sample=prior?(prior.intent==='risk'?'Simulate a risky impulse':prior.scenario):starters[Number(q.get('try'))-1]
  if(q.has('council')||snapshot().tone==='Council')setCouncil(true)
  if(sample||focus||q.has('simulate')){
   const label=focus?.fields?.title||focus?.fields?.situation||focus?.fields?.plant_type||focus?.entity
   void route(sample||focus?.scenario||(focus?'What if I take one small step on '+label+'?':'Simulate today'),true,focus)
  }else if(q.has('sleep'))void sleep()
  else if(q.has('packages'))open('packages')
  else if(q.has('lab')||q.has('council'))show('Simulation & Action Lab')
 },[loc.key])
 async function crawl(){
  if(lock.current||inBubble())return
  lock.current=true;setStatus('Reading approved account fields…')
  try{setStatus(await refreshLocal(true))}catch{setStatus('Couldn’t refresh. The local index still works.')}finally{lock.current=false}
 }
 const start=(s)=>{if(!lock.current){setStatus('');void route(s,true)}}
 const active=panel==='🫧 SANDBOX BUBBLE ACTIVE'
 const summary=facts()
 const tray=<><button disabled={!!busy} onClick={()=>{setStatus('');show('Simulation & Action Lab')}}><Boxes size={14}/> Lab</button>
 <button disabled={!!busy} onClick={()=>start(starters[0])}>🫧 What if…</button>
 <button disabled={!!busy} onClick={()=>report?show('Morning Report'):sleep()}><CloudMoon size={15}/>{report?'Morning Report':'Deep Sleep'}</button></>
 const node=<><ToolkitSheet open={toolkit} onClose={()=>showKit(false)}/>
 {panel&&<Sheet title={panel} close={()=>active&&result?leave():close()}>
 {active&&result?<Bubble {...{result,choice,select,council,setCouncil,leave,status,urgency,setUrgency,pick,picked}} replay={()=>route(last.current.raw,true,last.current.focus,true)}/>:
 panel==='Simulation & Action Lab'?<>
 <div className="b-row"><Mascot size={50}/><p><b>{summary.count} records on hand</b><br/>{summary.loaded} populated sources · {eligibleCount} eligible · {entityCount} schema entries</p></div>
 <div className="b-actions">
 <button className="b-primary" onClick={()=>start('Simulate today')}>Simulate today</button><button onClick={()=>{close();setInput('What if I ')}}>What if I…?</button>
 <button onClick={()=>{close();setInput('Should I ')}}>Test a decision</button><button onClick={()=>{close();setInput('Imagine ')}}>Run hypothetical</button>
 <button disabled={!snapshot().agents.council} onClick={()=>{if(!council)emit('council');setCouncil(!council)}} aria-pressed={council&&snapshot().agents.council}>Council Mode · {!snapshot().agents.council?'Locked':council?'On':'Off'}</button>
 <button onClick={()=>{close();open('packages')}}>43 packages</button>
 <button onClick={()=>{close();showKit(true)}}>Open Toolkit</button><Link to="/lab">Brain Basement</Link>
 <button onClick={sleep}>Deep Sleep now</button><button onClick={async()=>{try{setHistory(await ownedRows(user?.id,'BisonMessage'));show('Chat history')}catch{setStatus('No chat history available.')}}}>Chat history</button>
 </div>
 <details><summary>Try a bubble</summary>{starters.map(s=><button key={s} onClick={()=>start(s)}>{s}</button>)}</details>
 <article className="b-paper"><h3>Crawl my memories</h3><p>Read up to 16 recent records per eligible source from your account. Keep a limited offline copy in this browser. Private vaults stay closed.</p><button onClick={crawl}>Refresh & keep on device</button></article>
 {status&&<p role="status">{status}</p>}
 {result&&<details><summary>Last bubble · optional online Council</summary><p>Send just the topic to Base44 for five short viewpoints. Uses external AI credits.</p>
 <button onClick={async()=>{
  if(!snapshot().agents.external||!snapshot().agents.council||!permits(readCached(),'external_ai')||user?.force_local||user?.incident_mode){setStatus('Open External AI and External agents in Privacy first.');return}
  try{await requireCompute("platform","council",{charge:2,tokens:1800});const {data}=await base44.functions.invoke('bisonCouncil',{question:result.topic,approved:true}).catch(async e=>{await creditError(e);throw e});if(!inBubble())setCloud(data)}catch{setStatus('Online council unavailable.')}
 }}>Approve once</button>{cloud?.voices?.map(v=><p key={v.role}>{v.role} · {v.text}</p>)}{cloud?.mode==='rules'&&<p>{cloud.consensus}</p>}</details>}
 <details><summary>Search tips</summary><p>Try “search my reflections”, “search the mirror”, or “search all” followed by a phrase. For a toy world try “simulate my town”. For a policy comparison try “simulate public health policy”.</p></details>
 {summary.saved.length>0&&<details><summary>Sandbox history · {summary.saved.length}</summary>{summary.saved.slice(0,10).map(r=><button key={r.id} onClick={()=>start(r.intent==='risk'?'Simulate a risky impulse':r.scenario)}>{r.selected||'–'} · {r.summary}</button>)}</details>}
 {summary.reports.map(r=><button key={r.id} onClick={()=>{wake(r);show('Morning Report')}}>{r.summary}</button>)}
 </>:panel==='Morning Report'&&report?<Morning report={report} feed={()=>{close();move('apple')}} pin={()=>{try{localStorage.setItem('bison.pin.'+user.id,JSON.stringify({title:report.proposals[0],to:'/bison?lab=1'}));close();go('/for-you')}catch{toast('Could not pin')}}} apply={entity=>{setDraft(prepare(entity,report));show('Review save')}}/>:
 panel==='Review save'&&draft?<><h2>{mapping[draft.entity][0]}</h2><p>One new {draft.entity} record in your Base44 account. If offline, it will wait on this device for reconnect.</p>{draft.entity==='CheckIn'&&['mood','energy','stress_level'].map(key=><label key={key}>{key.replace('_',' ')} · enter your actual rating (1–10)<input type="number" min="1" max="10" value={draft.payload[key]??''} onChange={e=>{const n=Number(e.target.value);setDraft({...draft,payload:{...draft.payload,[key]:Number.isInteger(n)&&n>0&&n<=10?n:undefined}})}}/></label>)}
 {draft.entity==='JournalEntry'&&<label>Review your note<textarea rows={4} maxLength={1200} value={draft.payload.content} onChange={e=>setDraft({...draft,payload:{...draft.payload,content:e.target.value}})}/></label>}
 <pre>{JSON.stringify(draft.payload,null,2)}</pre>
 <button className="b-primary" disabled={(draft.entity==='CheckIn'&&!['mood','energy','stress_level'].every(k=>draft.payload[k]))||(draft.entity==='JournalEntry'&&!draft.payload.content.trim())} onClick={approve}><ShieldCheck size={18}/>Approve & save</button><button onClick={close}>Cancel</button><p>{status}</p></>:
 panel==='Chat history'?<>{history.length?history.map(h=><article key={h.id}><b>{h.role}</b><p>{h.text}</p></article>):<p>No saved conversations.</p>}</>:
 <><Mascot busy/><p role="status">{status}</p>{panel==='Paused'&&<button onClick={()=>route(last.current.raw,false,last.current.focus)}>Retry</button>}</>}
 </Sheet>}</>
 return {node,tray,line,route,open:()=>show('Simulation & Action Lab'),activity}
}
