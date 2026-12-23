import {emit} from '@/lib/sanctuary'
import {useState,useEffect} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {Archive,BookOpen,ChartNoAxesCombined,History,Layers,FlaskConical,Orbit,ShieldCheck} from 'lucide-react'
import {useSpine,update,signal,seal,resolve,haptic,shareReview,useTwin,rememberThread,addEvents} from '@/lib/wall/state'
import {calibration,dates,categories,trigger} from '@/lib/wall/hindsight'
import {downloadArtifact} from '@/lib/toolForge'
import {digest} from '@/lib/wall/protocol'
import {predict} from '@/lib/wall/model'
import {Sheet} from '@/components/linked/Lab'
import BrainBasement from '@/components/linked/BrainBasement'
import {Issue,Climate,Chart,Rail,score,pct,stamp,Snapshot,usePolicy} from './Widgets'
import {Report} from './Wall'
export function SealButton({title='',seed=null}){
 const {d,ready,uid}=useSpine(),[opened,open]=useState(false),[made,setMade]=useState(null),[busy,set]=useState(false)
 const [form,setForm]=useState({title:'',claim:'',probability:null,windowDays:30,type:'Work',stakes:'med',rationale:''})
 const t=useTwin()
 const edit=p=>setForm(f=>({...f,...p}))
 useEffect(()=>{
  if(!opened)return
  const hits=d.rules.filter(r=>trigger(r,t))
  if(hits.length)void update(x=>{for(const a of x.rules)if(hits.some(h=>a.id===h.id))a.hitCount++})
 },[opened])
 async function save(){
  if(busy)return
  set(true);haptic()
  try{
   const ok=await seal({...form,threadId:seed?.id})
   if(ok)setMade(true)
  }catch(e){signal(e.message)}
  finally{set(false)}
 }
 return <div className="s-seal"><Climate compact/>
 <button type="button" className="btn s-main" onClick={()=>{edit({title:seed?.title||title,claim:'',probability:null});open(true);setMade(false)}}>Seal a prediction</button>
 {opened&&<Sheet title="Check this decision later" close={()=>open(false)}>
 <Issue/>
 {made?<div className="s-stack s-sealed"><ShieldCheck size={44}/><h2>Sealed in Vault</h2>
 <p>{form.claim} · {pct(form.probability)}</p>
 <small>Opens {stamp(d.predictions[0]?.opensAt)} · Your forecast and Shadow’s are locked separately.</small>
 <code>{d.predictions[0]?.hash}</code><Link to="/vault?mode=Calibration">View calibration</Link>
 <button onClick={()=>open(false)}>Done</button></div>:<>
 <small>You make the call. I’ll bring it back on the due date.</small>
 <label>Decision<input maxLength={160} value={form.title} placeholder="What did you choose?" onChange={e=>edit({title:e.target.value})}/></label>
 <label>Your Yes or No prediction<input maxLength={200} value={form.claim} placeholder="I’ll be glad I did this" onChange={e=>edit({claim:e.target.value})}/></label>
 <label>Chance of Yes · {pct(form.probability)}
 <input type="range" aria-label="Probability of Yes" min="0" max="100" value={form.probability==null?50:Math.round(form.probability*100)} onChange={e=>edit({probability:e.target.valueAsNumber/100})} onClick={e=>edit({probability:e.currentTarget.valueAsNumber/100})}/></label>
 <input aria-label="Probability percent" type="number" min="0" max="100" step="1" value={form.probability==null?'':Math.round(form.probability*100)} placeholder="Your estimate in %" onChange={e=>edit({probability:e.target.value===''?null:e.target.valueAsNumber/100})}/>
 <div className="b-actions">{dates.map(n=><button key={n} aria-pressed={form.windowDays===n} onClick={()=>edit({windowDays:n})}>{n} days</button>)}</div>
 <div className="b-row"><label>Type<select value={form.type} onChange={e=>edit({type:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Stakes<select value={form.stakes} onChange={e=>edit({stakes:e.target.value})}>{['low','med','high'].map(x=><option key={x}>{x}</option>)}</select></label></div>
 <label>Reason, optional<textarea maxLength={350} value={form.rationale} onChange={e=>edit({rationale:e.target.value})}/></label>
 <small>Energy {t.energy}% · Stress {t.stress}% · {t.simulated?'Exit Twin preview before sealing.':'Saved only on this device.'}</small>
 {!uid&&<p>Sign in to keep a prediction.</p>}
 <button className="b-primary" disabled={!ready||!uid||busy||t.simulated||!form.title.trim()||!form.claim.trim()||form.probability==null||form.probability<0||form.probability>1} onClick={save}>Seal my call</button>
 </>}</Sheet>}</div>
}
export function Battle({r}){
 const won=Math.min(r.score.brier,r.score.shadow,.25)
 return <div className="s-stack">
 <strong>{r.claim} · {r.autopsy.actualOutcome?'Yes':'No'}</strong>
 <small>Brier score · lower is better</small>
 <div className="s-battle">{[['You',r.probability,r.score.brier],['Shadow',r.shadow.p,r.score.shadow],['Even odds',.5,.25]].map(([name,p,b],i)=><div className={b===won?'win':''} style={{animationDelay:(300+110*i)+'ms'}} key={name}><b>{name}</b><span>{pct(p)}</span><strong>{score(b)}</strong></div>)}</div>
 <small>Outcome minus your estimate · {pct(r.score.calibrationDelta)}</small>
 <small>Shadow minus you · {score(r.battle.brierDelta)}. Shadow used {r.shadow.n} prior reviews in this category.</small>
 <p>{r.autopsy.processQuality} process · {r.autopsy.lesson}</p>
 {r.userOutcome.note&&<p>{r.userOutcome.note}</p>}
 <Link to={'/lab?mode=Council&review='+r.id}>Ask Council about this result</Link></div>
}
export function Review({item}){
 const [process,quality]=useState(''),[note,write]=useState(''),[busy,set]=useState(false)
 const answer=async yes=>{
  if(busy)return
  set(true);haptic()
  try{await resolve(item.id,yes,process,note)}catch(e){signal(e.message)}finally{set(false)}
 }
 return <article className="s-autopsy">
 <small>{item.windowDays} days later · {item.decision.type}</small>
 <h3>{item.claim}</h3><p>Your forecast was {pct(item.probability)} Yes.</p>
 <label>Before judging the outcome, how was your process?<select value={process} onChange={e=>quality(e.target.value)}>
 <option value="">Choose one</option><option value="sound">Sound</option><option value="mixed">Mixed</option><option value="flawed">Flawed</option></select></label>
 <textarea aria-label="Review note" placeholder="What changed? Optional" value={note} maxLength={300} onChange={e=>write(e.target.value)}/>
 <p>Did it happen?</p><div className="b-actions">{[1,0].map(v=><button disabled={!process||busy} key={v} onClick={()=>answer(v)}>{v?'Yes':'No'} · reveal</button>)}</div></article>
}
export function Curve({shadow=false}){
 const {d}=useSpine(),[type,select]=useState('All')
 const c=calibration(d.predictions,type,shadow),other=calibration(d.predictions,type,!shadow)
 return <article><div className="s-row"><h2>{shadow?'Shadow':'Your'} calibration</h2>
 <select style={{maxWidth:145}} aria-label="Filter decision type" value={type} onChange={e=>select(e.target.value)}>{['All',...categories].map(v=><option key={v}>{v}</option>)}</select></div>
 <h3>{c.percent==null?'Waiting for outcomes':c.percent+'% · bucket agreement'}</h3>
 <p>{c.n} reviews · {c.due.length} due · {c.streak} day review streak</p>
 <p>Brier · You {score(shadow?other.score:c.score)} · Shadow {score(shadow?c.score:other.score)}</p>
 {c.n>0?<><Chart points={c.points}/><small>Horizontal shows the average prediction. Vertical shows the share of Yes outcomes. The dashed line marks a perfect match.</small>
 {c.points.map(b=><small key={b.bucket}>{pct(b.predicted)} predicted · {pct(b.actual)} observed · {b.n} calls</small>)}
 <small>Agreement is 100% minus the average absolute gap across 10-point buckets, weighted by reviews. Small samples fluctuate.</small>
 <button onClick={()=>downloadArtifact('calibration.json',JSON.stringify({type,shadow,points:c.points,brier:c.score}))}>Export curve</button></>:<p>Seal your first prediction in Decide. Come back when it opens to score it.</p>}</article>
}
export function Verdict({title,verdict,threadId}){
 const {d}=useSpine(),{open}=usePolicy()
 const x=d.threads.find(t=>t.id===threadId)
 const [done,saved]=useState(false)
 useEffect(()=>saved(false),[verdict,threadId])
 const save=async()=>{haptic();const ok=x?await update(v=>{Object.assign(v.threads.find(t=>t.id===threadId),{verdict,status:'closed'});v.clarity=Math.min(24,v.clarity+1)}):await rememberThread(title,'verdict',{status:'closed',verdict})
 if(ok){emit('save');saved(true)}}
 return <div className="s-verdict"><strong>Verdict</strong><p>{verdict}</p>
 <div className="b-actions">{x?.status!=='closed'&&!done?<button onClick={save}>Save to Vault</button>:<Link to="/vault">Saved · Vault</Link>}
 <Link to="/forge">Build a tool</Link>
 {d.agents.commons&&open.some(a=>a.id==='community')&&<Link to="/commons">Review Commons options</Link>}</div></div>
}
export function Predictor({report}){
 const [v,set]=useState(''),[output,show]=useState('')
 const m=report.frozen.artifacts.find(m=>m.id===report.survivingModelIds[0])||report.frozen.artifacts[0]
 const t=useTwin()
 const run=async()=>{
  const {hash,...rest}=report.frozen
  if(await digest(rest)!==hash)return show('The artifact changed.')
  const past=Array.from(v).map(Number)
  const artifact=structuredClone(m.artifact)
  const add=a=>{a.tail=a.tail.concat(past).slice(-32);a.n+=past.length;a.parts?.forEach(add)}
  add(artifact)
  const p=predict(artifact,[{t:Date.now(),id:'next',order:artifact.n,x:{...t,hour:new Date().getHours(),type:'Other'}}],0)[0]
  show('Next Yes · '+pct(p)+' · exploratory only')
 }
 return <article><h3>{m.label} · frozen</h3><small>{report.verdict} · {report.modelHash.slice(0,14)}</small>
 <label>New observations since training<input pattern="[01]*" placeholder="Optional binary series" value={v} onChange={e=>set(e.target.value.replace(/[^01]/g,'').slice(0,512))}/></label>
 <button onClick={run}>Run frozen predictor</button>{output&&<p>{output}</p>}
 <button onClick={()=>downloadArtifact('frozen-model.json',JSON.stringify({frozen:report.frozen,scores:report.scores}))}>Download model & scores</button>
 <small>Device copy includes training features. Keep it private.</small></article>
}
export default function Vault(){
 const {d}=useSpine(),[params,set]=useSearchParams()
 const tab=params.get('mode')||'Threads',cal=calibration(d.predictions)
 const [lesson,filter]=useState('All')
 return <div className="b-lab s-page">
 <div className="s-row"><h1>Vault</h1><Link to="/privacy">Privacy settings</Link></div>
 <Rail tabs={[[ "Threads",BookOpen],["Calibration",ChartNoAxesCombined],["Reports",FlaskConical],["Shadow",Orbit],["Files",Archive],["Activity",History],["Commons",Layers]]} active={tab} change={mode=>set({mode})}/>
 <Issue/>
 <section className="s-stack" key={tab}>
 {tab==='Threads'&&<>
 <div className="b-actions"><Link to="/reflect">Reflect</Link><Link to="/journal">Journal</Link><Link to="/archives">Memories</Link><Link to="/mirror">Mirror</Link></div>
 {!d.threads.length&&<article><h2>No saved threads yet</h2><p>Finish a thought in Bison and save its verdict here.</p><Link to="/bison">Talk to Bison</Link></article>}
 {d.threads.slice(0,60).map(x=><article key={x.id}>
 <small>{x.type} · {x.status} · {stamp(x.at)}</small><h3>{x.title}</h3>
 {x.verdict&&<><p>{x.verdict}</p>
 {d.observations.some(v=>v.x?.threadId===x.id)?<Link to="/lab?mode=Wall">Review in Wall</Link>:<details><summary>Was this verdict useful?</summary>
 <div className="b-actions">{[1,0].map(y=><button key={y} onClick={()=>addEvents([y],'thread',{threadId:x.id})}>Record {y?'Yes':'No'} in Wall</button>)}</div></details>}</>}
 <div className="b-actions"><Link to={'/bison?thread='+x.id}>Continue</Link><Link to={'/lab?mode=Council&thread='+x.id}>Ask Council</Link><SealButton title={x.title} seed={x}/></div>
 </article>)}</>}
 {tab==='Calibration'&&<>
 <Curve/><Link to="/bison?decide=1">Seal a prediction</Link>
 {cal.due.map(x=><Review key={x.id} item={x}/>)}
 {d.predictions.filter(r=>!r.revealedAt&&r.opensAt>Date.now()).map(x=><article key={x.id}><strong>{x.claim}</strong><p>Sealed · {pct(x.probability)} · opens {stamp(x.opensAt)}</p><small>{x.hash.slice(0,20)}</small></article>)}
 <div className="s-row"><h2>Autopsies</h2><select style={{maxWidth:165}} aria-label="Filter lessons" value={lesson} onChange={e=>filter(e.target.value)}><option>All</option><option>Regret ledger</option>{categories.map(x=><option key={x}>{x}</option>)}</select></div>
 {cal.rows.filter(x=>lesson==='All'||x.decision.type===lesson||lesson==='Regret ledger'&&!x.userOutcome.satisfaction).map(x=><article key={x.id}><Battle r={x}/></article>)}
 <Link to="/lab?mode=Wall&source=personal">Test a personal model</Link></>}
 {tab==='Reports'&&<>
 <h2>Confirmed insights · {d.insights.length}</h2>
 {d.insights.map(x=><article key={x.id}>{x.title}</article>)}
 {d.rules.map(x=><article key={x.id}><h3>Warn me when {x.condition}</h3><p>{x.basis}</p>
 <button aria-pressed={x.active} onClick={()=>update(v=>{v.rules.find(a=>a.id===x.id).active=!x.active})}>{x.active?'Turn off':'Approve reminder'}</button></article>)}
 {d.reports.map(r=><article key={r.id}><Report r={r}/></article>)}
 <Link to="/lab?mode=Wall">Open Wall</Link></>}
 {tab==='Shadow'&&<>
 <Snapshot shadow/><Curve shadow/>
 {d.shadow.map(x=><article key={x.id}><h3>{x.kind.replaceAll('_',' ')} · {x.verdict||'Sealed'}</h3>
 {x.report&&<><p>{x.report.summary}</p><small>Separate confirmation window · mean gap from your forecast {pct(x.divergence)}</small>
 {x.report.verdict==='survives'&&x.promoted===undefined?<div className="b-actions"><button onClick={()=>shareReview(x.id,true)}>Approve insight</button><button onClick={()=>shareReview(x.id,false)}>Keep private</button></div>:<small>{x.promoted?'Promoted':'In the Shadow chamber'}</small>}</>}
 {x.kind==='canary'&&<p>{x.world} · {x.summary}</p>}
 {x.kind==='predict_user'&&x.actual!=null&&<p>Shadow {pct(x.probability)} · outcome {x.actual?'Yes':'No'} · Brier {score(x.brier)}</p>}
 {x.promoted&&x.report&&(d.tools.includes(x.report.id)?<Link to="/forge">Use Shadow predictor</Link>:<button onClick={()=>update(v=>{if(!v.tools.includes(x.report.id))v.tools.unshift(x.report.id)})}>Save Shadow predictor in Forge</button>)}</article>)}</>}
 {tab==='Files'&&<BrainBasement initial="Vault"/>}
 {tab==='Activity'&&<BrainBasement initial="Activity"/>}
 {tab==='Commons'&&<><p>{d.exchanges.filter(x=>x.consent==='commons_anon').length} shared summaries. Commons sharing is off by default.</p><Link to="/commons">Browse public resources</Link></>}
 </section></div>
}
