import {ComputeControls,Receipts} from '@/components/spine/Compute'
import {emit} from '@/lib/sanctuary'
import {metered} from '@/lib/computeBudget'
import {useSpine,update as updateSpine} from '@/lib/wall/state'
import {Rail,Snapshot} from '@/components/spine/Widgets'
import {BatteryCharging,Wrench,Archive,Smartphone,Globe,History} from 'lucide-react'
import {useEffect,useState} from 'react'
import {useAuth} from '@/lib/AuthContext'
import {Link,useNavigate,useSearchParams} from 'react-router-dom'
import {deviceTwin as twin,eventBus,twinDefaults} from '@/lib/deviceTwin'
import {ToolRegistry,example,pack,downloadArtifact,importFileAsText,runForgedToolInWorker,chooseFile} from '@/lib/toolForge'
import {ingest,exportZip} from '@/lib/artifactVault'
import {focusArtifact,lastSearchMs,activity,outbox,readLocal,forgetMirror,facts,note,bisonDeepSleep,omniSearch,refreshLocal} from '@/lib/fabric'
import {deadLetters} from '@/lib/orchestration'
import {COMMONS_REGISTRY,jurisdictions} from '@/lib/commonsRegistry'
import {requireCompute,freeResourceBroker as broker} from '@/lib/freeResourceBroker'
import {DeviceBridge,LocalPeer} from '@/lib/deviceBridge'
import {packages} from '@/lib/packageRuntime'
import {base44} from '@/api/base44Client'
import {permits} from '@/lib/bison/link/research'
import {readCached} from '@/lib/bison/privacy/firewallPolicy'
import {useConnected} from './OwnList'
import {installShell} from '@/lib/pwa'
import {inBubble} from '@/lib/containment'

const pretty=x=>JSON.stringify(x,null,2)
function useJob(){
 const [message,show]=useState(''),[busy,set]=useState(false)
 const run=async fn=>{
  if(busy||inBubble())return
  try{set(true);show('Working…');const msg=await fn();show(typeof msg==='string'?msg:'Done')}
  catch(e){show(String(e.message||'Could not finish that.').slice(0,180))}
  finally{set(false)}
 }
 return {run,busy,status:message?<p role="status">{message}</p>:null}
}
export function Suggestion(){
 const navigate=useNavigate()
 const {user}=useAuth(),[item,pin]=useState(null)
 const [report,set]=useState(null)
 useEffect(()=>{
  function refresh(){
   set(facts().reports[0])
   try{pin(JSON.parse(localStorage.getItem('bison.pin.'+user.id)||'null'))}catch{}
  }
  refresh();window.addEventListener('bison:activity',refresh)
  return ()=>window.removeEventListener('bison:activity',refresh)
 },[user?.id])
 return <section className="b-lab">
 {item&&<article><small>Pinned for you</small><b>{item.title}</b><div className="b-actions"><button onClick={()=>navigate(item.to==='/lab?forge=1'?item.to:item.artifact&&focusArtifact(item.artifact)?'/bison?focus=1':'/bison?lab=1')}>Open</button><button onClick={()=>{localStorage.removeItem('bison.pin.'+user.id);pin(null)}}>Unpin</button></div></article>}
 {!item&&report&&<Link to="/bison?lab=1">☀ Morning Report · {report.proposals[0]}</Link>}

 </section>
}
export function SleepSettings(){
 const {d}=useSpine()
 const {user}=useAuth(),key='sleep.'+user?.id
 const [enabled,set]=useState(()=>{try{return localStorage.getItem(key)==='on'}catch{return false}})
 const {run,status}=useJob()
 return <section className="b-lab"><article>
 <h3>Deep Sleep</h3>
 <label className="b-row"><input type="checkbox" disabled={!user?.id||!!user?.automation_disabled} checked={enabled} onChange={e=>{localStorage.setItem(key,e.target.checked?'on':'off');set(e.target.checked)}}/>Group memories when idle, including offline</label>
 <small>Requires Lend Local Compute in Privacy. Runs after two quiet minutes in a visible tab, at most once every six hours. Keeps a device report.</small>
 <div className="b-actions"><Link to="/bison?sleep=1">Deep Sleep now</Link><Link to="/twin">Twin & devices</Link>
 <button onClick={()=>run(()=>refreshLocal(true))}>Refresh offline copy</button>
 <button onClick={()=>run(async()=>{await forgetMirror();return 'Downloaded index cleared. App records unchanged.'})}>Forget offline index</button></div>
 <label className="b-row"><input type="checkbox" disabled={!user?.id||!!user?.automation_disabled||!d.agents.shadow} checked={!!d.autoCanary&&d.agents.shadow} onChange={e=>{const v=e.target.checked;void updateSpine(x=>{x.autoCanary=v})}}/>After Deep Sleep, test a repeating signal when charging</label>
 <small>Visible tab only. Requires a charging indicator. Runs at most once in six hours.</small>
 <button onClick={()=>run(installShell)}>Keep the app shell offline</button><small>Refresh saves recent eligible account fields in this browser. Use a private device.</small>{status}
 </article></section>
}
function Twin(){
 const [s,set]=useState(twin.state),[hardware,info]=useState(null),[stamp,mark]=useState('')
 useEffect(()=>{
  const stop=eventBus.on('twin:tick',()=>set(twin.state))
  void twin.readRealTelemetry().then(info).catch(()=>{})
  return stop
 },[])
 const sim=s.mode==='SIMULATED'
 return <><Snapshot/><article><h2>Device Twin</h2>
 <small>Physical device · {hardware?.online?'connected':'no network'} · {hardware?.battery==null?'battery unavailable':hardware.battery+'% battery'} · {hardware?.cores??'—'} cores · {hardware?.memoryGB??'—'} GB · {hardware?.connection} · {hardware?.freeMB??'—'} MB free</small>
 <h3>{sim?'Virtual clock':'Current clock'} · {new Date(s.virtualNow).toLocaleTimeString()}</h3>
 <p>Twin · {Math.round(s.battery)}% battery · {sim?'Simulated network · '+s.network:'Local'}</p>
 <small>Simulated needs preview in Studio. Real records stay unchanged.</small>
 <label>Clock speed · {s.clockScale}×<input type="range" min="0" max="2" step="1" value={[1,10,60].indexOf(s.clockScale)} onChange={e=>twin.patch({clockScale:+e.target.value===2?60:+e.target.value===1?10:1,mode:'SIMULATED'})}/></label>
 <select aria-label="Twin network" value={s.network} onChange={e=>twin.patch({network:e.target.value==="slow"?"slow":e.target.value==="offline"?"offline":"online",mode:'SIMULATED'})}>{['online','slow','offline'].map(x=><option key={x}>{x}</option>)}</select>
 <div className="b-actions"><button className="b-primary" onClick={()=>{twin.snapshot();mark('Snapshot saved')}}>Snapshot</button><button onClick={()=>twin.advance(3600)}>Run 1-hour fast sim</button>
 <button onClick={()=>{twin.patch({mode:'REAL',clockScale:1,virtualNow:Date.now(),...twinDefaults});mark('Following device time')}}>Use real time</button>
 <Link to="/bison">Inspect in Studio</Link></div>
 {stamp&&<p role="status">{stamp}</p>}
 {twin.snapshots.slice(0,6).map(sn=><button key={sn.id} onClick={()=>{twin.rollback(sn.id);mark('Restored preview')}}>Rollback · {sn.label} · {new Date(sn.at).toLocaleTimeString()}</button>)}
 </article></>
}
function Forge({id,selected}){
 const [reg]=useState(()=>new ToolRegistry(id)),[list,setList]=useState(()=>reg.list())
 const [manifest,set]=useState(()=>pretty(selected>1?{...example,id:'package-'+selected,name:packages[selected-1]?.name+' · budget',description:'Calculate remaining minutes for this package.'}:example))
 const [input,edit]=useState('{"minutes": 20}'),{run,status}=useJob()
 const load=async text=>{const item=await pack(JSON.parse(text));set(pretty(item));return 'Validated · '+item.hash.slice(0,16)}
 return <article><h2>Forge a Tool</h2>
 <p>Build a number tool. Push values in order, then the operation. Try <code>input.minutes 5 -</code> to subtract five minutes.</p>
 <small>Operations · + − * / min max round abs sqrt. For subtraction type the minus key. Only simulation permission is accepted.</small>
 <label>Manifest<textarea rows={10} aria-label="Manifest" spellCheck={false} value={manifest} onChange={e=>set(e.target.value)} maxLength={16000}/></label>
 <label>Test input<textarea rows={2} value={input} onChange={e=>edit(e.target.value)} maxLength={4096}/></label>
 <div className="b-actions">
 <button onClick={()=>run(()=>load(manifest))}>Validate</button>
 <button className="b-primary" onClick={()=>run(async()=>'Result · '+await metered('forge',()=>runForgedToolInWorker(JSON.parse(manifest),JSON.parse(input))))}>Run Sandbox Test</button>
 <button onClick={()=>run(async()=>{const x=await pack(JSON.parse(manifest));downloadArtifact(x.id+'.json',pretty(x));return 'Download requested'})}>Download Tool Pack</button>
 <button onClick={()=>run(async()=>{emit('build');setList(await reg.install(JSON.parse(manifest)));return 'Installed disabled'})}>Install version</button>
 {window.showOpenFilePicker&&<button onClick={()=>run(async()=>load(await chooseFile()))}>Choose local file</button>}
 </div>
 <label>Import Tool Pack<input type="file" accept=".json" onChange={e=>{const file=e.target.files[0];if(file)void run(async()=>load(await importFileAsText(file)));e.target.value=''}}/></label>
 {status}<h3>Version history</h3>
 {list.map(x=><details key={x.hash}><summary>{x.name} · {x.version} · {x.enabled?'Active':'Disabled'}</summary>
 <small>{x.hash}</small>
 <div className="b-actions">
 <button onClick={()=>set(pretty({...x,hash:undefined,enabled:false}))}>Edit copy</button>
 <button onClick={()=>run(async()=>{setList(await reg.enable(x,!x.enabled))})}>{x.enabled?'Disable':'Activate'}</button>
 <button disabled={!x.enabled} onClick={()=>run(async()=>{setList(await reg.rollback(x.id))})}>Rollback</button>
 <button disabled={!x.enabled} onClick={()=>run(async()=>'Result · '+await metered('forge',()=>runForgedToolInWorker(x,JSON.parse(input))))}>Run active tool</button></div></details>)}
 </article>
}
function Vault({id}){
 const [rows,update]=useState([]),{run,status,busy}=useJob()
 useEffect(()=>{void readLocal(id,'Artifact').then(update)},[id])
 return <article><h2>Artifact vault</h2><p>Device only · text, CSV, Markdown, JSON, PDF, photos and audio. Up to 8 MB per import.</p>
 <input type="file" aria-label="Import artifact" disabled={busy} accept=".txt,.json,.csv,.md,.pdf,.png,.jpg,.jpeg,.webp,.wav,.mp3,.ogg,.m4a,.webm,.zip" onChange={e=>{
 const f=e.target.files[0];e.target.value='';if(f)void run(async()=>{update(await ingest(id,f));return 'Indexed locally.'})
 }}/>
 <button disabled={!rows.length} onClick={()=>run(async()=>downloadArtifact('bison-vault.zip',await exportZip(id,rows)))}>Download vault ZIP</button>{status}
 {rows.map(x=><details key={x.id}><summary>{x.title} · {x.size} bytes</summary>
 <p>{x.summary}</p><small>Archive + compression links · {x.id.slice(0,12)}</small>
 <button onClick={()=>run(async()=>downloadArtifact('bison-'+x.id.slice(0,12)+'.'+x.format,await (await import('@/lib/fabric')).disk(id,x.localKey)))}>Download original</button>
 {x.validated&&<button onClick={()=>run(async()=>{
 const m=x.workflow
 if(m.permissions)await new ToolRegistry(id).install(m)
 else if(!m.scenario)throw Error('Unsupported workflow')
 localStorage.setItem('bison.pin.'+id,JSON.stringify({title:x.title,to:m.permissions?'/lab?forge=1':'/bison?lab=1',artifact:x.id}))
 return 'Pinned for review in For You.'
 })}>Activate into For You</button>}</details>)}
 </article>
}
function Devices(){
 const [message,show]=useState(''),[incoming,paste]=useState(''),[outgoing,copy]=useState(''),[text,edit]=useState('Hello from the valley')
 const [peer]=useState(()=>new LocalPeer(show)),{run,status}=useJob()
 useEffect(()=>{const stop=()=>peer.close();window.addEventListener('bison:contain',stop);return ()=>{stop();window.removeEventListener('bison:contain',stop)}},[peer])
 return <article><h2>Device Bridge</h2><p>Tap a supported device to request permission. Share, clipboard and voice use “Hello from Bison Valley”. Unsupported tests advance only the Twin.</p><Link to="/privacy">External Tools permission</Link>
 <div className="b-actions">{Object.entries(DeviceBridge.supported()).filter(([k])=>k!=='Peer').map(([k,ok])=>k==='Dictation'&&ok?<Link key={k} to="/bison">Dictate in Studio</Link>:<button key={k} onClick={e=>run(()=>DeviceBridge.test(k,e.nativeEvent))}>{k} · {ok?'Try':'Twin'}</button>)}</div>
 {status}
 {DeviceBridge.supported().Peer&&<details><summary>Pair manually · WebRTC</summary>
 <p>Exchange pairing text only with a trusted device. It can reveal network information. No relay is configured. Keep this panel open.</p>
 <button onClick={e=>run(async()=>copy(await peer.handshake(e.nativeEvent)))}>Create offer</button>
 <label>My pairing text<textarea readOnly value={outgoing} onFocus={e=>e.target.select()}/></label>
 <label>Paste the other device’s offer or answer<textarea value={incoming} onChange={e=>paste(e.target.value)} maxLength={36000}/></label>
 <button disabled={!incoming} onClick={e=>run(async()=>copy(await peer.handshake(e.nativeEvent,incoming)))}>Accept pairing text</button>
 <p>{message}</p>
 <label>One message<input value={text} maxLength={300} onChange={e=>edit(e.target.value)}/></label>
 <button onClick={e=>run(()=>peer.send(e.nativeEvent,text))}>Approve & send</button>
 <button onClick={()=>{peer.close();copy('');paste('')}}>Disconnect</button></details>}
 </article>
}
function Commons({id}){
 const [region,set]=useState(()=>broker.region),[selected,choose]=useState('local-device'),[amount,change]=useState(1),[approval,ask]=useState(false)
 const {run,status}=useJob(),r=COMMONS_REGISTRY.find(x=>x.id===selected),store=broker.state,rec=store.use[r.id],last=store.ledger.find(x=>x.source===r.id)
 return <article><h2>Commons & Free Tiers</h2><ComputeControls key={id}/>
 <small>These are app ceilings. The provider’s current terms and your own lower limits always apply. Your own endpoint can use a one-time key.</small>
 <label>Location policy<select value={region} onChange={e=>{localStorage.setItem('bison.region.'+id,e.target.value);set(e.target.value)}}>{Object.entries(jurisdictions).map(([k,v])=><option value={k} key={k}>{k}</option>)}</select></label>
 <p>{jurisdictions[region]}</p>
 <label>Resource<select value={selected} onChange={e=>{choose(e.target.value);ask(false)}}>{COMMONS_REGISTRY.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <p>{['wikimedia','local-device','byok','reference','meteo','fx','platform','paired'].includes(r.id)?'Adapter available':r.agentAllowed?'Setup only':'Locked'} · {r.licenseOrTerms}</p>
 <small>{r.access} · {r.jurisdictionNotes.join(' · ')} · {r.butterflyTags.join(' · ')}</small>
 <progress max={r.quota.limitPerPeriod} value={broker.getRemaining(r)}/>
 <small>{broker.getRemaining(r)} / {r.quota.limitPerPeriod} {r.quota.unit} left per {r.quota.period} · Last used {rec?.last?new Date(rec.last).toLocaleString():'never'} · risk {last?.risk??'unchecked'}</small>
 <label>Test amount<input type="number" value={amount} onChange={e=>change(Number(e.target.value))}/></label>
 <button onClick={()=>run(async()=>{const g=await broker.evaluateRequest(r.id,r.id==='local-device'?'compression':'topic',amount);ask(g.mode==='one_tap_connect');return [g.reason,g.branchSummary].join(' ')})}>Test ButterflyGate</button>
 {approval&&!['platform','byok','paired'].includes(r.id)&&<p>Account or opt-in required. No automatic connection. <a href={r.endpointOrSource} rel="noreferrer" target="_blank">Open provider setup ↗</a></p>}
 {r.id==='wikimedia'&&<Link to="/work">Choose a public topic</Link>}
 {r.id==='local-device'&&<button onClick={()=>run(async()=>(await bisonDeepSleep()).summary)}>Deep Sleep now · foreground</button>}
 {status}<details><summary>Butterfly Ledger · {store.ledger.length}</summary>{store.ledger.map((g,i)=><p key={i}>{g.source} · {g.mode} · risk {g.risk} · secondary {g.butterfly??'—'} · energy {g.energy} · trials {g.branches.join(' / ')} · {g.used?'reserved':'review'} · {g.reason}</p>)}</details>
 </article>
}
function Events({id}){
 const [q,edit]=useState('work'),[hits,found]=useState([]),[items,set]=useState([]),[,refresh]=useState(0)
 const {run,status}=useJob(),[source,choose]=useState('')
 useEffect(()=>{
  const update=()=>{void outbox.list(id).then(set);refresh(v=>v+1)}
  update();window.addEventListener('bison:activity',update);const stop=eventBus.on('outbox:change',update)
  return ()=>{stop();window.removeEventListener('bison:activity',update)}
 },[id])
 return <article><h2>Activity & local index</h2><Receipts/>
 <p>{facts().count} records · {facts().loaded} populated sources · {items.length} queued · {deadLetters.length} paused</p>
 {items.map(x=><p key={x.requestId}>{x.entity} · {x.attempts} attempts</p>)}
 <button onClick={()=>run(async()=>{await outbox.replay();set(await outbox.list());return 'Outbox checked.'})}>Retry approved saves</button>
 <label>Check the graph<input value={q} onChange={e=>edit(e.target.value)}/></label>
 <button onClick={()=>run(async()=>{
 const t=performance.now();const results=await omniSearch(q);found(results)
 return results.length+' hits · '+(performance.now()-t).toFixed(1)+' ms total · '+lastSearchMs.toFixed(2)+' ms worker search'
 })}>Search local index</button>
 {status}{hits.map(h=><small key={h.entity+h.id}>{h.entity} · {h.hops} hops · {h.summary}</small>)}
 <details><summary>Read-only app connector</summary><p>Use a source ID from the administrator’s allowlist. This fetches its public summary only.</p>
 <input aria-label="Source ID" value={source} onChange={e=>choose(e.target.value)}/>
 <button onClick={()=>run(async()=>{
 if(!permits(readCached(),'custom_api'))return 'Custom APIs are off in Privacy.'
 await requireCompute('connector','summary')
 const {data}=await base44.functions.invoke('bisonConnector',{source,approved:true})
 return data.summary||'No source enabled.'
 })}>Approve one read</button></details>
 <details open><summary>Dream Log</summary>{facts().reports.map(x=><p key={x.id}>{new Date(x.createdAt).toLocaleString()} · {x.summary}</p>)}</details>
 <details><summary>Event log</summary>{activity.map((a,i)=><small key={i}>{new Date(a.at).toLocaleTimeString()} · {a.label}</small>)}{deadLetters.map((a,i)=><small key={i}>{a.code} · {a.steps} steps · {a.tools} calls</small>)}</details>
 </article>
}
export default function BrainBasement({embedded=false,initial="Twin"}){
 const {user}=useAuth(),[params]=useSearchParams(),online=useConnected()
 const [tab,set]=useState(params.has('forge')?'Forge':initial)
 const id=user?.id
 const content=<div className="b-lab" style={{padding:embedded?'0':'18px 12px 108px'}}>
 <div className="s-row"><h2>{tab}</h2><small>{online?'Local core':'Local core · offline'}</small></div>
 <Rail tabs={[[ "Twin",BatteryCharging],["Forge",Wrench],["Vault",Archive],["Devices",Smartphone],["Commons",Globe],["Activity",History]]} active={tab} change={t=>{set(t);note('Opened '+t)}} label="Device and tools"/>
 <section className="s-stack" key={tab}>
 {tab==='Twin'?<Twin/>:tab==='Forge'?<Forge id={id} selected={Number(params.get('forge'))}/>:tab==='Vault'?<Vault id={id}/>:tab==='Devices'?<Devices/>:tab==='Commons'?<Commons id={id}/>:<Events id={id}/>}
 </section><Link to="/bison?lab=1">Back to Bison</Link></div>
 return embedded?<details><summary className="sim-link">Brain Basement · Device & tool controls</summary>{content}</details>:content
}
