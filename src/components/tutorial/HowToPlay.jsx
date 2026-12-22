import {useState,useEffect} from 'react'
import {useLocation,useNavigate} from 'react-router-dom'
import {Sheet} from '@/components/linked/Lab'
import {useAuth} from '@/lib/AuthContext'
import {Mascot} from '@/components/linked/Companion'
import {starters} from '@/lib/simulationEngine'
const steps=[
 ['LOCAL badge','Tap the lock to check which channels are open. Account sync is separate. The bubble uses this device.','/privacy'],
 ['For You','Your three most used tools rise to the top. All Tools holds the rest.','/for-you'],
 ['Check in & care','Log how you feel. Feed, water, play or rest in Studio and watch your XP grow.','/checkin'],
 ['Reflect','Open a journal or relationship card. Tap Simulate with Bison to bring it into a decision.','/reflect'],
 ['Sandbox Bubble','Play out decisions, impulses, hypotheticals, and tasks safely inside the app. Try a path, then Promote to Real Plan to review a note.','/bison?try=1'],
 ['Deep Sleep & music','Open the Lab to group repeated memories and wake with a Morning Report. Tap the music note up top for sound.','/bison?sleep=1']
]
const tips={garden:'Plant seeds, check growth and try a next step.',decisions:'Compare two options, then revisit a choice from history.',lab:'Inspect your Twin, test a tool or review a resource limit.',mirror:'Compare what you expected with what actually happened.',work:'Choose a public topic to follow when web access is on.',archives:'Browse saved keepsakes and their descriptions.',store:'Review the cost before choosing an item.',voice:'Review the browser permissions before recording.',insights:'Open an observation and check the supporting evidence.',trust:'Review permissions and tool activity.','compression-box':'Compare the original length with a shorter description.',sanctuary:'Visit your room and care for Bison.',developer:'Check the active compute mode before changing controls.',simulation:'Compare a modeled outcome with a real observation.',continuity:'Explore the links between memories.',games:'Take a short break with Bison.',community:'Review exactly what you choose to share.',settings:'Choose sound, appearance, privacy and sleep settings.'}
export default function HowToPlay(){
 const {user}=useAuth(),loc=useLocation(),go=useNavigate(),key='continuity.walkthrough.3.'+(user?.id||'guest')
 const [page,set]=useState(-1),[ask,prompt]=useState(false)
 const name=loc.pathname.slice(1)
 useEffect(()=>{
  try{prompt(!localStorage.getItem(key)&&!loc.search)}catch{}
  const replay=()=>{prompt(false);set(({bison:4,reflect:3,journal:3,checkin:2,'for-you':1})[name]??0)}
  window.addEventListener('bison:how-to-play',replay)
  return ()=>window.removeEventListener('bison:how-to-play',replay)
 },[name,key])
 const close=()=>{set(-1);prompt(false);try{localStorage.setItem(key,'1')}catch{}}
 const jump=to=>{close();go(to)}
 if(page<0)return ask?<aside className="b-coach"><button onClick={()=>set(0)}>🫧 New here? Take a quick tour</button><button onClick={close} aria-label="Dismiss tour">×</button></aside>:null
 const [title,text,to]=steps[page]
 return <Sheet title={'How to use Bison · '+(page+1)+' / 6'} close={close}>
 <div className="b-row"><Mascot size={56}/><h2>{title}</h2></div>
 <progress value={page+1} max={6}/><p>{text}</p>
 {page===0&&tips[name]&&<article>On this screen · {tips[name]}</article>}
 {page===4&&<>{starters.map((s,i)=><button key={s} onClick={()=>jump('/bison?try='+(i+1))}>{s}</button>)}<button onClick={()=>jump('/bison?packages=1')}>Inspect 43 packages</button></>}
 <button className="b-primary" onClick={()=>jump(to)}>Try it ↗</button>
 <div className="b-actions"><button disabled={!page} onClick={()=>set(page-1)}>Back</button><button onClick={()=>page<5?set(page+1):close()}>{page<5?'Next':'Done'}</button></div>
 <small>Replay any time from the question mark.</small>
 </Sheet>
}
