import {SanctuaryMap,useDay} from '@/components/spine/SanctuaryMap'
import {Lending,useBudget} from '@/components/spine/Compute'
import {emit} from '@/lib/sanctuary'
import {useState,useEffect,useRef} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {LockKeyhole,Music2,Settings2,Ellipsis,FlaskConical,Zap,MapPinned,ShieldCheck,Pause,Network,BookOpen} from 'lucide-react'
import {CHANNELS,savePolicy} from '@/lib/bison/privacy/firewallPolicy'
import {Sheet} from '@/components/linked/Lab'
import {Mascot} from '@/components/linked/Companion'
import MusicSheet from './MusicSheet'
import {useSpine,useTwin,update} from '@/lib/wall/state'
import {usePolicy,Glider,Snapshot} from '@/components/spine/Widgets'
import {calibration,streak} from '@/lib/wall/hindsight'
import {useOwn} from '@/components/linked/OwnList'
import {ToolRegistry} from '@/lib/toolForge'
import {useAuth} from '@/lib/AuthContext'

/** @type {Array<[string,string[]]>} */
const groups=[
 ['Live info',['weather','news','updates']],['Knowledge & search',['web']],
 ['AI & Oracle',['external_ai','oracle']],['Sync & tools',['community','tools','custom_api','sync']]
]
const agentNames={council:'Local Council',shadow:'Shadow studies',external:'External agents',commons:'Commons benchmarks'}
function Toggle({on,set,title,note,disabled=false}){
 return <button className="s-toggle" role="switch" aria-checked={!!on} disabled={disabled} onClick={()=>set(!on)}>
 <span>{title}<small>{note}</small></span><i/></button>
}
export function Firewall({close=()=>{},compact=false}){
 const {p,open}=usePolicy(),{d,uid}=useSpine(),[busy,setBusy]=useState(false),[msg,say]=useState('')
 const {user}=useAuth()
 const locked=p.lockdown||user?.incident_mode||user?.force_local
 const set=async next=>{
  if(busy||locked||!uid)return
  setBusy(true)
  const r=await savePolicy(next)
  if(!r.saveFailed)emit('gate')
  say(!r.saveFailed&&r.master_firewall===next.master_firewall&&CHANNELS.every(x=>r.channels[x.id]===!!next.channels[x.id])?'Saved in privacy settings.':'Could not confirm. Optional access is closed locally.')
  setBusy(false)
 }
 const count=locked?0:open.length
 return <div className="s-firewall">
 <strong key={count} className="s-status"><i className="s-dot"/>Local-first · {count} channels open</strong>
 <p>Twin Core · Local. Optional connections are separate from account sign-in and saves.</p>
 {locked?<b>Controls paused by your safety settings.</b>:<Toggle title="Block external channels" note="Keep the switches below saved." disabled={!uid||busy} on={p.master_firewall} set={v=>set({...p,master_firewall:v})}/>}
 {groups.map(([title,keys])=><details key={title}><summary>{title} · {open.filter(c=>keys.includes(c.id)&&!locked).length}/{keys.length}</summary>
 {keys.map(k=>{const c=CHANNELS.find(a=>a.id===k)
 return <Toggle key={k} title={c.label} note={c.note} disabled={!uid||busy||locked||p.master_firewall} on={!!p.channels[k]&&!locked&&!p.master_firewall} set={v=>set({...p,channels:{...p.channels,[k]:v}})}/>})}
 </details>)}
 <details><summary>Agent channels · {Object.values(d.agents).filter(Boolean).length} selected</summary>
 {Object.entries(agentNames).map(([key,label])=><Toggle key={key} title={label}
  note={key==='external'?'Requires External AI and a separate approval.':key==='commons'?'Aggregate only. No recipient connected.':key==='shadow'?'Parallel checks on a separate window.':'Only on this device.'}
  disabled={!uid||(['external','commons'].includes(key)&&(locked||!open.some(v=>v.id===(key==='external'?'external_ai':'community')))&&!d.agents[key])}
  on={d.agents[key]} set={v=>update(x=>{x.agents[key]=v})}/>)}
 </details>
 {!compact&&<Lending locked={!!locked}/>}<small>Wall studies use local observations. Opening a channel never starts a collection.</small>
 {msg&&<span role="status">{msg}</span>}
 {!compact&&<Link onClick={close} className="b-primary" to="/privacy"><ShieldCheck size={17}/>Privacy settings</Link>}
 </div>
}
function SystemMap({close}){
 const {d,running,uid}=useSpine(),{open}=usePolicy()
 const cal=calibration(d.predictions)
 const {rows}=useOwn('CheckIn')
 const thread=d.threads.find(t=>t.status==='open')||d.threads[0]
 const tools=new ToolRegistry(uid).list()
 return <div className="s-map" onClick={e=>{if(e.target instanceof Element&&e.target.closest('a'))close()}}>
 <SanctuaryMap close={close}/><Snapshot/><Snapshot shadow/>
 <article><h3>Today · {streak(rows.map(x=>x.date))} day streak</h3>
 <Link to={thread?'/bison?thread='+thread.id:'/bison'}>{thread?.title||'Start a thread'}</Link>
 <p>{cal.due.length} due · {d.rules.filter(r=>r.active).length} active reminders</p>
 <Link to="/vault?mode=Calibration">Review predictions</Link><Link to="/checkin">Check in</Link></article>
 <article><h3>Lab · {running||d.reports[0]?.verdict||'Ready'}</h3>
 <p>{d.observations.length+cal.n} observations · {d.reports.length+Number(!!d.current?.frozen&&!d.current.report)} frozen batches</p>
 <p>Last Shadow check · {d.shadow[0]?.verdict||d.shadow[0]?.kind||'No runs'}</p>
 <Link to="/lab?mode=Wall">Structure test</Link></article>
 <article><h3>Vault · {d.insights.length} confirmed insights</h3>{d.insights.slice(0,3).map(i=><p key={i.id}>{i.title}</p>)}
 <Link to="/vault?mode=Reports">See reports</Link></article>
 <article><h3>Forge · {tools.length+d.tools.length} tools</h3>
 <p>{tools.slice(0,3).map(t=>t.name).join(' · ')}</p>
 <Link to="/forge">Build a tool</Link><p>External channels · {open.map(c=>c.label).join(', ')||'Closed'}</p>
 <Link to="/privacy">Privacy settings</Link></article>
 </div>
}
const spine=[['Bison','/bison'],['For You','/for-you'],['Lab','/lab'],['Forge','/forge'],['Vault','/vault'],['Commons','/commons']]
export default function GameHud({drawer}){
 const [sheet,show]=useState(''),{pathname,search}=useLocation(),t=useTwin(),{d,running}=useSpine(),{open,p}=usePolicy()
 useDay()
 const budget=useBudget()
 const start=useRef(0),go=useNavigate(),rail=useRef(null)
 const pulse=useRef(null)
 useEffect(()=>{
  const reward=()=>{
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.querySelector('.continuity[data-motion=still]'))pulse.current?.animate?.([{scale:1},{scale:1.1,filter:'brightness(1.3)'},{scale:1}],{duration:490,easing:'ease-out'})
  }
  window.addEventListener('spine:reward',reward)
  return()=>window.removeEventListener('spine:reward',reward)
 },[])
 const close=()=>show('')
 useEffect(()=>{
  close()
  const map=()=>show('System Map'),privacy=()=>show('Privacy')
  window.addEventListener('spine:map',map);window.addEventListener('spine:privacy',privacy)
  const active=rail.current?.querySelector('[aria-current=page]')
  if(active)rail.current.scrollLeft=active.offsetLeft-rail.current.clientWidth/2+active.clientWidth/2
  return ()=>{window.removeEventListener('spine:map',map);window.removeEventListener('spine:privacy',privacy)}
 },[pathname,search])
 function studio(type){close();if(pathname==='/bison')window.dispatchEvent(new CustomEvent('bison:control',{detail:type}));else go('/bison?'+type+'=1')}
 const status=running?'Working':d.current&&!d.current.report?'Step '+(d.current.step+1):({survives:'Passed',chance:'Chance',inconclusive:'Unsure',wall_reached:'Plateau'})[d.reports[0]?.verdict]||'Wall'
 return <>
 <header className="clarity-head s-top">
 <div className="s-head" onTouchStart={e=>{start.current=e.touches[0].clientY}} onTouchEnd={e=>{if(e.changedTouches[0].clientY-start.current>40)show('System Map')}}>
 <Link to="/bison" className="s-logo" aria-label="Bison"><Mascot size={35}/><b>Bison</b></Link>
 <Link ref={pulse} className={'s-twin '+(running?'s-running':'')} to="/twin" title={budget.units+' / '+budget.limit+' compute today'}><i className="s-dot"/>Twin {t.battery}%<span className="j-watts" aria-label={t.energy+" Energy"}><Zap size={12} fill="currentColor"/>{t.energy}</span></Link>
 <Link className="s-wall" aria-label={'Wall · '+status} to="/lab?mode=Wall"><FlaskConical size={15}/>{status}</Link>
 <button aria-label="Music and sound" onClick={()=>show('Music & sound')}><Music2/></button>
 <Link aria-label="Settings" to="/settings"><Settings2/></Link>
 <button aria-label="More controls" onClick={()=>show('Controls')}><Ellipsis/></button>
 </div>
 <div className="s-ribbon" onTouchStart={e=>{start.current=e.touches[0].clientY}} onTouchEnd={e=>{if(e.changedTouches[0].clientY-start.current>38)show('System Map')}}>
 <nav aria-label="System spine" ref={rail}>
 {spine.map(([n,url])=>{
  const on=url===pathname
  return <Link aria-current={on?'page':undefined} key={url} to={url}>{on&&<Glider id="spine-glide"/>}<span><i/>{n}</span></Link>
 })}
 </nav>
 <button title="System Map" aria-label="Open System Map" onClick={()=>show('System Map')}><MapPinned size={17}/></button>
 <button aria-label="Privacy" onClick={()=>show('Privacy')}><LockKeyhole size={15}/>{p.lockdown?'!':open.length}</button>
 </div></header>
 {sheet&&<Sheet title={sheet} close={close}>
 {sheet==='Privacy'?<Firewall close={close}/>:sheet==='Music & sound'?<MusicSheet/>:sheet==='System Map'?<SystemMap close={close}/>:<>
 <button onClick={()=>show('System Map')}>System Map</button>
 <button onClick={()=>{close();drawer()}}><BookOpen size={17}/>All destinations</button>
 <button onClick={()=>studio('packages')}><Network size={17}/>43 packages</button>
 <Link to="/bison?lab=1" onClick={()=>studio('lab')}>Simulation & Action Lab</Link>
 {pathname==='/bison'&&<><button onClick={()=>studio('pause')}><Pause size={16}/>Pause Studio</button><button onClick={()=>studio('mute')}>Toggle Studio sound</button><button onClick={()=>studio('settings')}>Studio settings</button></>}
 <Link to="/bison?sleep=1">Deep Sleep</Link>
 <button onClick={()=>{close();window.dispatchEvent(new Event('bison:how-to-play'))}}>How to use Bison</button>
 <button onClick={()=>{close();window.dispatchEvent(new Event('spine:welcome'))}}>Start a decision</button>
 </>}
 </Sheet>}
 </>
}
