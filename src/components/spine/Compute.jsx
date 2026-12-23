import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {useSpine,useTwin,work} from '@/lib/wall/state'
import {calibration} from '@/lib/wall/hindsight'
import {ComputeMesh} from '@/lib/computeMesh'
import {ownModel} from '@/lib/approvedSources'
import {resourceSteward as steward} from '@/lib/resourceSteward'
import {budgetState,setLimits,caps} from '@/lib/computeBudget'
import {emit,journeys} from '@/lib/sanctuary'

export function useBudget(){
 const [,tick]=useState(0)
 useEffect(()=>{
  const update=()=>tick(i=>i+1),events=['bison:lend','storage','bison:budget']
  events.forEach(a=>window.addEventListener(a,update));return ()=>events.forEach(a=>window.removeEventListener(a,update))
 },[])
 try{return budgetState()}catch{return {limit:0,credits:'unknown',units:0,entries:[],shadow:0}}
}
export function Lending({locked=false}){
 const {uid}=useSpine()
 const budget=useBudget()
 const [enabled,set]=useState(false)
 useEffect(()=>{if(uid)set(localStorage.getItem('sleep.'+uid)==='on')},[uid])
 return <details><summary>Device compute · {steward.active?'working':steward.enabled?'lent':'off'}</summary>
 <button className="s-toggle" role="switch" aria-checked={steward.enabled} disabled={!uid||locked} onClick={()=>steward.setEnabled(!steward.enabled)}>
 <span>Lend Local Compute<small>Only while open, idle and charging or above 60%. Confirm your device is cool and power saver is off. Some browsers hide those signals.</small></span><i/></button>
 <button className="s-toggle" role="switch" aria-checked={enabled} disabled={!uid||locked} onClick={()=>{localStorage.setItem('sleep.'+uid,enabled?'off':'on');set(!enabled)}}>
 <span>Idle Deep Sleep<small>With lending on, after two quiet minutes. Up to once in six hours. A tap stops idle work.</small></span><i/></button>
 <small>{steward.battery?'Battery reporting available.':'Battery unavailable. Idle lending stays paused.'} {budget.units} / {budget.limit} units today.</small>
 </details>
}
export function Receipts(){
 const b=useBudget()
 return <><details><summary>Compute Ledger · {b.entries.length}</summary>
 <p>{b.units} / {b.limit} daily units · Shadow {b.shadow} / {caps.shadow}</p>
 {b.entries.slice(0,80).map(x=><p key={x.id}>{new Date(x.at).toLocaleString()} · {x.source} · {x.purpose} · {x.units} units · {x.note}</p>)}
 {!b.entries.length&&<small>Costs will appear here.</small>}</details>
 <details><summary>Sanctuary journeys</summary>
 {journeys().slice(0,80).map(x=><p key={x.id}>{new Date(x.at).toLocaleString()} · {x.title}{x.result?.total!=null?' · '+x.result.total:''}</p>)}</details></>
}
function Pair(){
 const [mesh]=useState(()=>new ComputeMesh()),[self,set]=useState(null),[other,enter]=useState(''),[fp,confirm]=useState(''),[to,choose]=useState(''),[packet,paste]=useState(''),[message,say]=useState(''),[busy,lock]=useState(false)
 const {d}=useSpine()
 const doJob=async fn=>{lock(true);try{say(await fn())}catch(e){say(e.message)}finally{lock(false)}}
 return <details><summary>Paired devices · signed test jobs</summary>
 <p>Use two open devices you control. Exchange the public keys and check the fingerprints with the other owner. Pair in both directions. Closing this panel’s page ends the session.</p>
 <p>Enable External Tools first. Only a built-in, five-second synthetic canary can run. No files, prompts or observations are sent.</p>
 <button disabled={busy} onClick={()=>doJob(async()=>{set(await mesh.identity());choose('');paste('');return 'Session key created.'})}>{self?'Reset pairing':'Create session key'}</button>
 {self&&<>
 <label>Public key<textarea readOnly value={self.key}/></label><label>Fingerprint<textarea readOnly value={self.id}/></label>
 <label>Other public key<textarea value={other} maxLength={128} onChange={e=>enter(e.target.value.trim())}/></label>
 <label>Verified fingerprint<input maxLength={64} value={fp} onChange={e=>confirm(e.target.value)}/></label>
 <button disabled={busy||!fp||!other} onClick={()=>doJob(async()=>{if(to)mesh.disable(to);choose(await mesh.registerPairedNode(other,fp));return 'Paired for this session.'})}>Approve pairing</button>
 {to&&<><button disabled={busy} onClick={()=>doJob(async()=>{paste(await mesh.sign(to));return 'Copy this signed packet to the other device. Valid for 5 minutes.'})}>Sign periodic test</button>
 <label>Signed packet<textarea maxLength={2048} value={packet} onChange={e=>paste(e.target.value)}/></label>
 <button disabled={busy||!packet||!d.agents.shadow} onClick={()=>doJob(async()=>{const r=await mesh.dispatch(packet,(kind,signal)=>{emit('canary');return work('canary',{kind,seed:8235},signal)})
 return (r.passed?'Pass · ':'Check · ')+r.summary})}>Verify & run one job</button>
 <button disabled={busy} onClick={()=>{mesh.disable(to);choose('');paste('');say('Pair removed.')}}>Unpair</button></>}</>}
 <p role="status">{message}</p></details>
}
function Model(){
 const {d}=useSpine()
 const [url,set]=useState(''),[key,change]=useState(''),[model,name]=useState(''),[answer,say]=useState(''),[owned,check]=useState(false),[busy,wait]=useState(false)
 const summary={observations:d.observations.length,survivors:d.reports[0]?.survivingModelIds.length||0,reviews:calibration(d.predictions).n}
 const send=async()=>{
  wait(true);say('Waiting for your model…')
  try{say('Model suggestion · '+await ownModel(url,key,model,summary))}
  catch(e){say(e.message||'Request unavailable.')}
  finally{wait(false);change('');check(false)}
 }
 return <details><summary>Own model · one request</summary>
 <p>Enable Custom APIs and External AI. A short study question sends only these counts to your endpoint. Wall fitting and scores stay local.</p>
 <code>{JSON.stringify(summary)}</code>
 <label>Endpoint<input type="url" placeholder="http://localhost:11434/api/chat" value={url} maxLength={360} autoComplete="off" onChange={e=>{check(false);set(e.target.value);change('')}}/></label>
 <label>Installed model<input value={model} onChange={e=>name(e.target.value)} maxLength={100}/></label>
 <label>Optional HTTPS key · used once<input type="password" autoComplete="off" maxLength={500} value={key} onChange={e=>change(e.target.value)}/></label>
 <label><input type="checkbox" checked={owned} onChange={e=>check(e.target.checked)}/> I control this endpoint, it permits this use, and my account has free capacity.</label>
 <button className="b-primary" onClick={send} disabled={!url||!model||!owned||busy}>Approve one summary · 1 Energy</button>
 <p role="status">{answer}</p></details>
}
export function ComputeControls(){
 const b=useBudget(),t=useTwin(),{uid}=useSpine()
 const [limit,edit]=useState(b.limit),[credits,select]=useState(b.credits),[msg,say]=useState('')
 useEffect(()=>{edit(b.limit);select(b.credits)},[uid,b.credits,b.limit])
 return <><details><summary>Energy & limits · {t.energy}%</summary>
 <p>{b.units}/{b.limit} today · 4 per prompt · at most four levels · 2,048 token budget · 90 s ceiling. Energy recovers slowly. Rest never resets daily spending.</p>
 <label>Daily units · {limit}<input type="range" min="0" max={caps.daily} value={limit} onChange={e=>edit(+e.target.value)}/></label>
 <label>Base44 credits · manual status<select value={credits} onChange={e=>select(e.target.value)}>{['unknown','available','low','exhausted'].map(v=><option key={v}>{v}</option>)}</select></label>
 <button disabled={!uid} onClick={async()=>{try{await setLimits(limit,credits);say('Limits saved.')}catch{say('Could not save limits.')}}}>Save limits</button>
 <p role="status">{msg}</p>
 {uid&&localStorage.getItem('bison.pending-study.'+uid)&&<button onClick={()=>{localStorage.removeItem('bison.pending-study.'+uid);say('Pending check removed.')}}>Cancel pending local study</button>}
 <small>Low or exhausted pauses platform work. Check the Base44 billing banner before resuming. Paid markets stay locked at $0.</small></details>
 <Lending/><Model/><Pair/><Receipts/><Link to="/privacy">Review channels</Link></>
}
