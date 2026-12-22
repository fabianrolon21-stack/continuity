import {useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {LockKeyhole,ChevronRight} from 'lucide-react'
import {run,addEvents,useSpine,update,sourceRows,haptic,useTwin} from '@/lib/wall/state'
import {SCALES,nulls,catalogue,personal,avg} from '@/lib/wall/model'
import {Issue,score,pct,stamp,usePolicy} from './Widgets'
const steps=['Collect','Baseline','Scales','Models','Freeze','Predict & reveal','Score','Scale','Wall','Study']
const names={block_shuffle:'Shuffle blocks',iid_shuffle:'Shuffle single events',phase_randomize:'Randomize phases',circular_shift:'Circular shift',parametric_marginal:'Sample the marginal rate'}
function Profile({s}){
 const y=s.train.slice(-40)
 return <div className="s-hist" aria-label="Filled columns are training outcomes. Outlines are surrogate outcomes.">{y.map((r,i)=><i key={r.id} title={'Training event '+(r.order+1)} style={{height:r.y?'100%':'22%',animationDelay:12*i+'ms'}}>
 {s.ghost&&<b style={{height:s.ghost.slice(-40)[i]?48:12}}/>}</i>)}</div>
}
function ScaleChart({axis,r}){
 const pts=r.curves.filter(p=>p.axis===axis),fit=r.walls.find(w=>w.axis===axis)
 const low=Math.min(0,...pts.map(p=>p.ci[0])),high=Math.max(.01,...pts.map(p=>p.ci[1]))
 const y=v=>88-(v-low)/(high-low)*74,x=i=>31+i*98
 const values=pts.map(p=>axis==='data'?p.dataN:axis==='compute'?p.computeUnits:p.cap)
 const at=values.indexOf(fit.at)
 return <div><b>{({data:'Training events',compute:'Validation fits',complexity:'Complexity cap · bits'})[axis]}</b>
 <svg className="s-curve" viewBox="0 0 280 118" role="img" aria-label={axis+' sweep, information gain in bits'}>
 {fit.found&&<rect x={x(at)-3} y={5} width={274-x(at)} height={87} fill="#9dee7430"/>}
 <path d={'M4 '+y(0)+'H270'} stroke="#b6accc" strokeDasharray="3 5"/>
 {fit.fit&&<polyline pathLength="1" fill="none" stroke="#ffab70" strokeWidth="2" points={fit.fit.map((v,i)=>x(i)+','+y(v)).join(' ')}/>}
 <polyline pathLength="1" fill="none" stroke="#a5f381" strokeWidth="2.5" points={pts.map((p,i)=>x(i)+','+y(p.infoGainBits)).join(' ')}/>
 {pts.map((p,i)=><g key={i}>
 <path stroke="#a5f381" d={'M'+x(i)+' '+y(p.ci[0])+'V'+y(p.ci[1])}/>
 <circle fill="#a5f381" cx={x(i)} cy={y(p.infoGainBits)} r={4}/>
 <text textAnchor="middle" x={x(i)} y={Math.max(11,y(p.infoGainBits)-9)}>{p.infoGainBits.toFixed(3)}</text>
 <text textAnchor="middle" x={x(i)} y="108">{+values[i].toFixed(1)}</text></g>)}</svg>
 <small>{fit.found?'Plateau near '+score(fit.at):fit.reason||'No plateau confirmed at these budgets.'}</small></div>
}
export function Report({r}){
 const {d}=useSpine(),stored=d.tools.includes(r.id)
 return <div className="s-stack">
 <small>{stamp(r.createdAt)} · {r.source} · Sealed batch {r.modelHash.slice(0,10)}</small>
 <strong className={'s-status '+(r.verdict==='survives'?'ok':'neutral')}>{r.verdict.replaceAll('_',' ')}</strong>
 <p>{r.summary}</p>
 {Number.isFinite(r.divergence)&&<p role="status" className={r.diverged?'s-warn':''}>{r.diverged?'Shadow disagrees · ':'Shadow check · '}mean gap between forecasts {pct(r.divergence)}. The two chambers scored separate outcomes.</p>}
 {r.call&&<p>First target · You {pct(r.call.guess)} · Model {pct(r.call.p)} · Even odds 50% · Actual {r.call.actual?'Yes':'No'}</p>}
 {r.scores.map(a=><div key={a.modelId} className="s-score">
 <h3>{a.label} · {score(a.infoGainBits)} bits per event</h3>
 <div className="s-track"><i style={{width:Math.min(100,Math.abs(a.infoGainBits)*100)+'%',background:a.infoGainBits<0?'#ff9369':undefined}}/></div>
 <small>{a.n} unseen · skill {pct(a.value)} · Brier {score(a.brier)} · p {score(a.permutationP)} · q {score(a.fdrQ)}</small>
 <small>95% block interval {score(a.ci[0])} to {score(a.ci[1])}</small></div>)}
 <div className="b-actions"><Link to={'/lab?mode=Council&report='+r.id}>Ask Council</Link>
 <Link to="/mirror">Mirror</Link>
 {stored?<Link to="/forge">Open in Forge</Link>:<button onClick={()=>update(x=>{if(!x.tools.includes(r.id))x.tools.unshift(r.id)})}>Save tool in Forge</button>}</div>
 </div>
}
export function Canary(){
 const [world,set]=useState('periodic'),{d,running}=useSpine()
 return <article className="s-scan"><h2>Shadow self-test</h2>
 <p>Use synthetic observations, separate from your records. Check a known repeating rule and independent noise. The other worlds have no required answer.</p>
 <select aria-label="Test world" value={world} onChange={e=>set(e.target.value)}>{[['periodic','Periodic rule'],['iid','Independent coin draws'],['chaos','Chaotic map'],['hidden','Hidden Markov states']].map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
 <button className="b-primary" disabled={!!running} onClick={()=>run('canary',{kind:world})}>{running?'Testing…':'Run canary'}</button>
 {d.shadow.filter(x=>x.kind==='canary').slice(0,6).map(x=><div key={x.id} className="s-score"><b>{x.world} · {x.passed===true?'Pass':x.passed===false?'Check failed':'Diagnostic'} · {x.verdict}</b><p>{x.summary}</p>
 <small>Seed {x.seed} · q {score(x.top?.fdrQ)}</small></div>)}
 <small>A single pass checks that example. It cannot establish a long-run error rate.</small></article>
}
export default function Wall(){
 const {d,running}=useSpine(),s=d.current,i=s?.step||0
 const [params]=useSearchParams(),t=useTwin(),{open}=usePolicy()
 const [scrub,seek]=useState(100),[closeWindow,confirmClose]=useState(false)
 const [source,select]=useState(params.get('source')==='personal'?'personal':'manual'),[text,edit]=useState('')
 const [kind,setKind]=useState(s?.opts.kind||'block_shuffle'),[scales,selectScales]=useState(s?.opts.scales||SCALES)
 const [budget,cap]=useState(s?.opts.budget||16),[guess,call]=useState('')
 const events=sourceRows(source),cut=Math.floor(events.length*.75)
 const min=Math.max(132,Math.ceil(((d.used[source]?.n||0)-1)*4/3))
 const combos=Math.min(budget,catalogue.filter(m=>scales.includes(m.scale)&&(s?.source==='personal'||!personal.includes(m.id))).length)
 const go=(action,p={})=>{haptic();confirmClose(false);if(action==='finish'||action==='retire'){call('');seek(100)}void run(action,p)}
 const timeline=Math.max(0,Math.ceil(cut*scrub/100))
 const channels=open.filter(c=>['web','weather','news','external_ai','oracle'].includes(c.id))
 const next=<button className="b-primary" disabled={!!running} onClick={()=>go('next')}>Next · {steps[i+1]}<ChevronRight size={16}/></button>
 return <section className="s-stack">
 <div className="s-zones"><span data-on={i<4}>Sandbox · Discovery<small>Exploratory only</small></span><span data-on={i>=4}>Wall · Confirmation<small>One unseen window</small></span></div>
 <div className="s-steps" aria-label="Study progress">{steps.map((v,j)=><span key={v} className={i>=j?'reached':''} title={v}/>)}</div>
 <article key={i} className="s-study"><div className="s-row"><h2>{i+1} / 10 · {steps[i]}</h2>{s&&<small><LockKeyhole size={15}/> {s.ds.holdoutTouched?'Revealed once':s.meta.length+' hidden'}</small>}</div>
 {s&&i<3&&<Profile s={s}/>}
 {i===0&&<>
 <p>Test whether past observations help predict a later Yes or No. This study stays on your device.</p>
 <label>Observation source<select value={source} onChange={e=>select(e.target.value)}><option value="manual">Manual binary timeline</option><option value="personal">Personal · decision reviews</option><option value="twin">Twin · energy at least 40</option>
 <option value="thread">Threads · useful verdict</option><option value="forge">Forge · positive tool result</option>
 {channels.map(c=><option key={c.id} value={'channel:'+c.id}>{c.label} · imported outcomes</option>)}</select></label>
 {source==='manual'||source.startsWith('channel:')?<><small>{source==='manual'?'For a single question, record one event at a time or import a timeline.':'Import outcomes from the selected source yourself. No queries will be sent.'}</small>
 <label>Events in time order<textarea aria-label="Binary events" value={text} onChange={e=>edit(e.target.value)} placeholder="1 0 1 0 …   Yes is 1. No is 0." maxLength={3200}/></label>
 <small>Each batch uses import time and input order. Don’t paste a sequence you’ve already tested.</small>
 <button disabled={!text.trim()||/[^10\s,]/.test(text)} onClick={async()=>{if(await addEvents(Array.from(text.replace(/[\s,]/g,'')).map(Number),source))edit('')}}>Append events</button>
 </>:source==='thread'?<Link to="/vault">Rate a thread in Vault</Link>:source==='forge'?<Link to="/lab">Record a tool result in Lab</Link>:source==='personal'?<><p>Only reviewed decisions count. Energy, stress, category, time of day and recent sleep come from the moment you sealed your prediction.</p>
 <Link to="/vault?mode=Calibration">View decision history</Link></>:<button disabled={t.simulated} onClick={()=>addEvents([Number(t.energy>=40)],'twin',{energy:t.energy,stress:t.stress})}>Record current Twin · {t.energy}% energy</button>}
 <h3>{events.length} events · {Math.min(cut,events.length)} for discovery</h3>
 <small>First 75% for discovery, then one event skipped. At least 32 unseen outcomes required. Maximum 1,024 per source.</small>
 {events.length<min&&<p className="s-warn">Inconclusive · {min-events.length} more observations needed.</p>}
 {cut>0&&<label>Discovery timeline · through event {timeline}<input type="range" value={scrub} min={1} max={100} onChange={e=>seek(+e.target.value)}/></label>}
 <div className="s-timeline">{events.slice(0,timeline).slice(-10).map((x,j)=><span key={x.id} title={stamp(x.t)} style={{animationDelay:j*60+'ms'}}>#{x.order+1} · {x.y}<small>{new Date(x.t).toLocaleTimeString()}</small></span>)}</div>
 <button className="b-primary" disabled={events.length<min||!!running} onClick={()=>go('collect',{source})}>Seal holdout</button>
 <Link to="/lab?mode=Canary">Try a synthetic example</Link></>}
 {i===1&&<>
 <p>Compare with a training-rate forecast. Choose how to build 1,999 control series.</p>
 <select value={kind} aria-label="Baseline" onChange={e=>setKind(e.target.value)}>{nulls.map(k=><option key={k} value={k}>{names[k]}</option>)}</select>
 <small>Blocks retain short stretches of order. Phase shuffling maps a continuous surrogate back to the original count of ones.</small>
 <button className="b-primary" disabled={!!running} onClick={()=>go('ghost',{kind})}>Shuffle preview</button></>}
 {i===2&&<>
 <p>Training outcomes in lime. Orange marks the control. Choose the patterns to test.</p>
 <div className="b-actions">{SCALES.map(x=><button key={x} aria-pressed={scales.includes(x)} onClick={()=>selectScales(scales.includes(x)?scales.filter(v=>x!==v):[...scales,x])}>{x.replace('_',' ')}</button>)}</div>
 <label>Model budget · {budget}<input type="range" value={budget} min="1" max="24" onChange={e=>cap(+e.target.value)}/></label>
 <p>{combos} candidates · {combos*2} tuning choices · 3 rolling validation splits</p>
 <button className="b-primary" disabled={!combos||!!running} onClick={()=>go('search',{budget,scales})}>Run search</button></>}
 {i===3&&<>
 <p>Training only. Ranking uses predictive gain after a complexity penalty. Gray entries cannot become insights.</p>{next}
 {s.models.map(m=><div className={'s-runner '+(m.status==='candidate'?'':'lost')} key={m.id}><b>{m.label} · q {score(m.q)}</b>
 <div className="s-track"><i style={{width:Math.min(100,m.complexityBits*2)+'%'}}/></div>
 <small>{m.complexityBits.toFixed(1)} complexity bits · {m.status==='candidate'?'Candidate':'Discarded in discovery'}</small></div>)}</>}
 {i===4&&<>
 <p>Lock the model, targets, budget and test rules before predicting. Nothing can be tuned on the holdout.</p>
 <p>Log-loss skill · α 0.05 · 1,999 controls · BH adjustment · 95% block interval · {s.models.length*2+9} budgeted comparisons</p>
 {s.frozen?<><strong className="s-stamp">Frozen</strong><code>{s.frozen.hash}</code>
 <button disabled={!!running} className="b-primary" onClick={()=>go('predict')}>Predict unseen outcomes</button></>:<button disabled={!!running} className="b-primary" onClick={()=>go('freeze')}><LockKeyhole size={17}/>Freeze models</button>}</>}
 {i===5&&<>
 <p>{s.meta.length} predictions sealed · first target {pct(s.packet.values[0].point[0])} Yes</p>
 <small>All three resource sweeps are sealed too. The next tap scores them together.</small>
 <label>Your first-target probability, optional<input type="number" min="0" max="100" value={guess} placeholder="0–100%" onChange={e=>call(e.target.value)}/></label>
 {s.scoring&&!running&&<p className="s-warn">The reveal was claimed. If the other tab did not finish, retire this window to start fresh.</p>}
 <button disabled={s.scoring||!!running||+guess<0||+guess>100} className="b-primary" onClick={()=>go('reveal',{guess:guess===''?null:Number(guess)/100})}>Reveal once</button></>}
 {i===6&&<><Report r={s.report}/>{next}</>}
 {i===7&&<>
 <p>Gain in bits per observation. Lime shows measured values and intervals. Orange shows a fitted curve when there are three distinct budgets.</p>
 {['data','compute','complexity'].map(axis=><ScaleChart key={axis} axis={axis} r={s.report}/>)}{next}</>}
 {i===8&&<>
 <h3>{s.report.verdict.replaceAll('_',' ')}</h3><p>{s.report.summary}</p><ScaleChart axis="data" r={s.report}/>
 <small>These are three fixed budgets per axis. The data chart reuses the family chosen in discovery. A plateau needs less than 0.01 additional bits per doubling and a paired interval that includes zero. This is an estimate over the tested range.</small>{next}</>}
 {i===9&&<>
 <Report r={s.report}/><p>What’s missing? Name one factor the model never saw. Revisit the question with a fresh window.</p>
 <button className="b-primary" disabled={!!running} onClick={()=>go('finish')}>Save to Vault & start fresh</button></>}
 {s&&!s.report&&!running&&<details><summary>Stop this study</summary>
 <small>Retiring keeps your observations and permanently closes this holdout. A new study needs fresh observations.</small>
 {closeWindow?<div className="b-actions"><button onClick={()=>go('retire')}>Confirm retirement</button><button onClick={()=>confirmClose(false)}>Keep study</button></div>:<button onClick={()=>confirmClose(true)}>Retire window</button>}</details>}
 {running&&<p className="s-status" role="status">Working · {running}…</p>}
 <Issue/>
 </article>
 {s&&i<4&&<small>Window sealed · {s.source} · {s.train.length} training events · {pct(avg(s.train.map(r=>r.y)))} Yes.</small>}
 </section>
}
