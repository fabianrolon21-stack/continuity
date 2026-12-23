import {useState,useEffect,useMemo} from 'react'
import {Link} from 'react-router-dom'
import {useSpine,useTwin,rememberThread,update} from '@/lib/wall/state'
import {inBubble} from '@/lib/containment'
import {usePolicy,score,pct} from './Widgets'
import {SealButton} from './Hindsight'
import {shortRead,quickBrief,deepen,logTwin} from '@/lib/clarityBrief'
import {useBudget} from './Compute'
import {emit} from '@/lib/sanctuary'
import './brief.css'

export function QuickRead({text}){
 const quick=shortRead(text)
 return <>{quick}{quick!==text.trim()&&<details className="j-full"><summary>Full answer</summary><p>{text}</p></details>}</>
}
export default function ClarityBrief({id,request='',read='',threadId='',active=false,simulation=null,leave=null,council=null}){
 const {d,uid,ready}=useSpine(),t=useTwin(),{open}=usePolicy(),budget=useBudget()
 const web=open.some(c=>c.id==='web')
 const brief=useMemo(()=>quickBrief(request,read,d,t,simulation,threadId),[request,read,d,simulation,threadId,t.battery,t.energy,t.stress,t.rested,web])
 const {checked,pattern,history,shadow,risks}=brief.layers
 const [deep,set]=useState(null),[gap,note]=useState(''),[pending,queue]=useState(false),[saved,mark]=useState(false)
 const [retry,again]=useState(0)
 const base=web&&!simulation?(deep?.rate||brief.layers.baseRates[0]):null
 const canRun=active&&!simulation&&uid&&ready
 useEffect(()=>{
  if(!canRun||inBubble())return
  let dead=false
  queue(true)
  const run=async()=>{
   const r=await deepen(id+':'+retry+':'+Number(web),brief.source,web)
   if(!dead){set(r);queue(false)}
  }
  const tick=setTimeout(()=>void run(),90)
  const resume=e=>{if(!dead&&!inBubble()&&e.detail){set(e.detail);queue(false)}}
  window.addEventListener('bison:prefill',resume)
  return()=>{dead=true;clearTimeout(tick);window.removeEventListener('bison:prefill',resume)}
 },[canRun,id,brief.source,web,retry])
 const record=async()=>{
  if(!await logTwin())return note('Could not add an observation.')
  note('+1 Twin observation · estimate updated')
 }
 const save=async()=>{
  if(await rememberThread(request||brief.quickRead,'brief',{status:'closed',verdict:brief.quickRead})){
   mark(true);emit('save')
  }
 }
 const showMore=()=>window.dispatchEvent(new Event('spine:privacy'))
 const percent=Math.round(brief.confidence*100)
 const basePercent=Math.round(brief.baseline*100)
 const valid=!!brief.model
 const prepare=()=>{if(leave)leave('brief')}
 const updateLater=()=>update(x=>{x.collectTwin=d.collectTwin?0:5}).then(ok=>{if(ok)note(d.collectTwin?'Collection paused':'Five daily Twin checks queued while this app is open')})
 const charged=(budget.entries||[]).filter(x=>String(x.refId).startsWith(uid+':'+id+':')&&x.units>0).reduce((v,x)=>v+x.units,0)
 return <section className={'j-brief'+(pending?' j-scanning':'')}>
 <div className="j-brow"><b>Clarity Brief</b><span>{pending?'Checking…':simulation?'Sandbox':deep?.held?'Quick only':deep?'Checked':'Quick read'}</span></div>
 <div className="j-line">Confidence {percent}% <span>·</span> {valid?'Baseline':'Neutral'} {basePercent}%</div>
 <div className="j-track"><i style={{width:percent+'%'}}/><b style={{left:basePercent+'%'}}/></div>
 <small>{valid?'Estimated Yes rate for your next '+brief.type.toLowerCase()+' call.':history.similarDecisionsN<10?'Low evidence · history too short. 50% is neutral.':'No supported personal signal. 50% is neutral.'}</small>
 <div className="j-chips">{['Twin '+t.battery+'%',simulation?'600 trials':checked.hypotheses?'Wall · '+checked.hypotheses:'Local',history.calibration!=null?'Cal '+history.calibration+'%':null,shadow.diverges?'Shadow differs':null,(Math.max(deep?.cost||0,charged))+' Energy'].filter(Boolean).map((chip,i)=><span key={chip} style={{animationDelay:i*60+'ms'}}>{chip}</span>)}</div>
 {shadow.diverges&&<p className="j-amber">Shadow {pct(shadow.confidence)} · model {pct(brief.confidence)}</p>}
 {deep?.held&&<><small>{deep.note}</small><div className="j-next"><Link to="/commons">Review limits</Link><button onClick={()=>again(i=>i+1)}>Retry</button></div></>}
 <details className="j-layers"><summary>Layers & next steps</summary><details><summary>What I checked</summary>
 <p>{checked.loaded} loaded {checked.loaded===1?"source":"sources"}{simulation?' · '+checked.matched+' matched links · 600 paired trials.':'.'} {checked.observationsN} personal events in confirmed studies · {checked.hypotheses} registered tests.</p>
 {checked.scales.length>0&&<p>{checked.scales.join(' · ')}. Multiple testing adjustment applied{checked.fdrQ!=null?' · q '+checked.fdrQ:''}.</p>}
 {deep&&<p>{deep.note} {deep.count!=null?deep.kept+' of '+deep.count+' discovery candidates retained.':''}</p>}</details>
 <details><summary>The pattern</summary>
 <p>{pattern.summary||'No confirmed personal pattern for this question.'}</p>
 {simulation&&<p>A branch score counts simulation wins. It doesn’t tell you how likely the result is in life.</p>}
 {valid&&<p>{brief.model} · held-out skill {pct(brief.skill)}</p>}
 <small>{pattern.survivedModelIds.length} passed · {pattern.chanceExplainedIds.length} did not pass.</small></details>
 <details><summary>Your history</summary>
 <p>{brief.hidden?'Personal study sealed. History is withheld.':history.similarDecisionsN?history.yes+' Yes outcomes in '+history.similarDecisionsN+' reviewed calls. Calibration '+history.calibration+'% · Brier '+score(history.brier)+'.':'No matching reviewed predictions yet.'}</p>
 {history.tendency!=null&&<p>Actual minus predicted · {Math.round(history.tendency*100)} percentage points.</p>}</details>
 <details><summary>Shadow’s take</summary>
 <p>{!d.agents.shadow?'Shadow is paused.':shadow.confidence==null?'No comparable decisions yet.':'Smoothed Yes rate for similar calls · '+pct(shadow.confidence)+'.'}</p>
 <p>Brier · Shadow {score(shadow.shadowBrier)} · You {score(shadow.userBrier)}. Lower wins.</p></details>
 <details><summary>Public base rates</summary>
 {base?<p>External reference · {base.referenceClass} · {base.value.toFixed(1)}% in {base.asOf}. Range {base.range.map(n=>n.toFixed(1)+'%').join(' to ')} from {base.from} to {base.asOf}. <a href={base.source} target="_blank" rel="noreferrer">World Bank ↗</a> Population context only.</p>:
 <p>{simulation?'Web locked in the bubble.':web?'No verified comparison available. Supported rates include US unemployment and internet use.':'Local only. Open Knowledge & search for supported comparisons.'}</p>}
 {!web&&!simulation&&<button onClick={showMore}>Review channels</button>}</details>
 <details className={risks.stakes==='high'?'j-risk':''}><summary>Risks · {risks.stakes} stakes</summary>
 <p>{risks.reversibility} to reverse · {risks.horizonDays}-day review suggestion.</p><p>Unknowns · {risks.unknown}.</p>
 <b>What would change this?</b><p>{risks.flip}</p></details>
 <details><summary>More data would help</summary>
 {simulation?<><p>Try a different urgency, compare a branch or leave to log your state.</p><button onClick={prepare}>Exit & review next steps</button></>:
 <><div className="j-next"><button disabled={!!gap||t.simulated} onClick={record}>Log Twin state</button>
 {brief.layers.dataGaps.includes('autopsy')?<Link to="/for-you">Review a due call</Link>:!web?<button onClick={showMore}>Open channel controls</button>:<Link to="/lab?mode=Wall">Review discovery</Link>}
 <button onClick={updateLater}>{d.collectTwin?d.collectTwin+' left · stop checks':'Collect 5 daily checks'}</button>
 </div>{gap&&<p aria-live="polite" className="j-pop">{gap} · {percent}%</p>}</>}</details>
 <details><summary>Next steps</summary><div className="j-next">
 {simulation?<><button onClick={prepare}>Exit & decide</button><button onClick={council}>Council</button><button onClick={()=>leave('verdict')}>Exit & save to Vault</button></>:
 <><Link to="/bison?decide=1">Decide</Link><SealButton title={request.slice(0,150)}/><Link to={'/lab?mode=Council'+(threadId?'&thread='+threadId:'')}>Council</Link>
 {saved?<Link to="/vault">Saved · Vault</Link>:<button onClick={save}>Save to Vault</button>}<Link to="/forge">Forge</Link></>}</div></details></details>
 </section>
}
