import {useAuth} from '@/lib/AuthContext'
import {motion,useReducedMotion} from 'framer-motion'
import {useId,useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {useSpine,useTwin,shadowBars,signal} from '@/lib/wall/state'
import {calibration,trigger} from '@/lib/wall/hindsight'
import {connectivityState,readCached} from '@/lib/bison/privacy/firewallPolicy'

export const pct=n=>n==null?'—':Math.round(100*n)+'%'
export const score=n=>n==null?'—':Number(n).toFixed(3)
export const stamp=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})
export function usePolicy(){
 const {user}=useAuth()
 const [p,set]=useState(readCached)
 useEffect(()=>{const refresh=()=>set(readCached());refresh();window.addEventListener('continuity:policy',refresh);return()=>window.removeEventListener('continuity:policy',refresh)},[])
 return {p,open:user?.force_local||user?.incident_mode?[]:connectivityState(p).open}
}
export function Glider({id}){
 const reduced=useReducedMotion()
 return <motion.i className="s-glide" layoutId={id} transition={reduced?{duration:0}:{type:'spring',stiffness:420,damping:34}}/>
}
export function Rail({tabs,active,change,label='Section'}){
 const id=useId()
 return <nav aria-label={label} className="s-rail">{tabs.map(t=>{
  const [name,Icon]=Array.isArray(t)?t:[t,null]
  return <button type="button" aria-pressed={active===name} onClick={e=>{change(name);e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})}} key={name}>
   {active===name&&<Glider id={id}/>}<span>{Icon&&<Icon size={15}/>}{name}</span></button>
 })}</nav>
}
export function Meters({values,shadow=false}){
 const names=shadow?['Input','Context','Compute','Alignment','Calibration']:['Food','Water','Energy','Bond','Clarity']
 return <div className="s-bars">{names.map((name,i)=>{
 const p=values[i]==null?null:Math.max(0,Math.min(100,Math.round(values[i])))
 return <div key={name}><span>{name}</span><span>{p==null?'—':p+'%'}</span>
 <div className="s-track"><i style={{width:(p??0)+'%'}}/></div></div>})}</div>
}
export function Issue(){
 const {issue}=useSpine()
 return issue?<div role="alert" className="s-warn">{issue}<button onClick={()=>signal()}>Dismiss</button></div>:null
}
export function Climate({compact=false}){
 const {d}=useSpine(),t=useTwin()
 const hit=d.rules.find(r=>trigger(r,t))
 if(!hit)return compact?null:<small>Decision weather · {t.energy<40?'low energy. Consider a pause.':t.stress>60?'pressure rising. Take it slow.':'clear · no alerts'}</small>
 return <div className="s-warn">Your reminder · {hit.condition}. Take a pause or <Link to="/lab?mode=Council">ask Council</Link>.</div>
}
export function Snapshot({shadow=false}){
 const {d}=useSpine(),t=useTwin()
 const c=calibration(d.predictions,'All',shadow)
 return <article>
 <div className="s-row"><h3>{shadow?'Shadow Twin':'Twin Core · Local'}</h3><small>{shadow?'Read-only chamber':t.battery+'% · Stress '+t.stress+'%'}</small></div>
 <Meters shadow={shadow} values={shadow?shadowBars():[t.food,t.water,t.energy,t.bond,t.clarity]}/>
 <Link className="s-line" to="/vault?mode=Calibration">Calibration {c.percent==null?'—':c.percent+'%'} · Brier {score(c.score)} · {c.n} reviews</Link>
 {shadow?<small>Shadow streak · {c.wins} correct calls</small>:<Climate/>}
 </article>
}
export function Chart({points}){
 return <svg className="s-curve" viewBox="0 0 300 156" role="img" aria-label="Predicted probability on horizontal axis and observed Yes frequency on vertical axis">
 {[0,.5,1].map(v=><g key={v}><path stroke="#594f68" d={'M32 '+(127-110*v)+'H278'}/><text x="2" y={131-110*v}>{pct(v)}</text><text x={26+238*v} y="144">{pct(v)}</text></g>)}
 <path stroke="#c7b4e0" strokeDasharray="5 5" d="M32 127L274 17"/>
 <polyline points={points.map(p=>(32+242*p.predicted)+','+(127-110*p.actual)).join(' ')} fill="none" stroke="#9df17d" strokeWidth="3" pathLength="1"/>
 {points.map((p,i)=><circle key={p.bucket} style={{animationDelay:i*80+'ms'}} fill="#ffad6e" stroke="#1d1223" strokeWidth="2" cx={32+242*p.predicted} cy={127-110*p.actual} r="6"><title>{pct(p.predicted)} predicted · {pct(p.actual)} observed · {p.n} reviews</title></circle>)}
 </svg>
}
