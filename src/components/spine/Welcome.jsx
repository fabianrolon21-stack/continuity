import {useState,useEffect} from 'react'
import {useNavigate,useLocation} from 'react-router-dom'
import {Sheet} from '@/components/linked/Lab'
import {Mascot} from '@/components/linked/Companion'
import {Firewall} from '@/components/shell/GameHud'
import {update,useSpine} from '@/lib/wall/state'
import {Issue} from './Widgets'
export default function Welcome(){
 const {uid,ready,d}=useSpine(),go=useNavigate(),loc=useLocation()
 const [step,next]=useState(-1),[q,edit]=useState(''),[tone,set]=useState('Mirror')
 useEffect(()=>{
  const open=()=>next(0)
  window.addEventListener('spine:welcome',open)
  if(ready&&uid&&!d.onboarded&&loc.pathname==='/for-you'&&!loc.search){
   try{if(!localStorage.getItem('continuity.walkthrough.3.'+uid))open()}catch{}
  }
  return()=>window.removeEventListener('spine:welcome',open)
 },[uid,ready])
 const skip=()=>{next(-1);if(uid)void update(x=>{x.onboarded=true})}
 if(step<0)return null
 return <Sheet title={'Bison · '+(step+1)+' of 3'} close={skip}>
 <Issue/>
 {step===0?<><Mascot size={75}/><h2>What’s one decision on your mind?</h2>
 <textarea aria-label="First thread" rows={3} maxLength={250} placeholder="Should I ask for different hours?" value={q} onChange={e=>edit(e.target.value)}/>
 <small>This thread will stay on this device.</small>
 <button disabled={!q.trim()||!uid} className="b-primary" onClick={()=>next(1)}>Continue</button><button onClick={skip}>Explore first</button></>:
 step===1?<><h2>How should I help?</h2>{[['Mirror','Ask one good question'],['Council','Compare different viewpoints'],['Drill','Find one concrete step']].map(([v,n])=><button key={v} onClick={()=>{set(v);next(2)}}>{v} · {n}</button>)}</>:
 <><h2>What can Bison access?</h2><Firewall compact/>
 <button className="b-primary" onClick={async()=>{
  const saved=await update(x=>{x.onboarded=true;x.tone=tone;x.threads.unshift({title:q.trim(),tone,type:'decision',status:'open',at:Date.now(),id:crypto.randomUUID()})})
  if(saved){next(-1);go('/bison?resume=1')}
 }}>Save thread & meet Bison</button></>}
 </Sheet>
}
