import {Away} from '@/components/spine/SanctuaryMap'
import {useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {Bolt,ChevronRight,Flame,MessageSquareText,FlaskConical,Lightbulb,Orbit,MessagesSquare,Wrench,Activity,RotateCw,BookOpen,LayoutGrid,Leaf,Hourglass} from 'lucide-react'
import {useOwn} from '@/components/linked/OwnList'
import {useFace,Mascot} from '@/components/linked/Companion'
import {facts} from '@/lib/fabric'
import {useTwin,useSpine,haptic,rememberThread} from '@/lib/wall/state'
import {calibration,streak} from '@/lib/wall/hindsight'
import {Issue} from '@/components/spine/Widgets'
import {Review,Battle} from '@/components/spine/Hindsight'
import {Suggestion} from '@/components/linked/BrainBasement'
import {Research} from '@/components/linked/Results'
import BisonGrowthCard from '@/components/foryou/BisonGrowthCard'
import LatestCheckinCard from '@/components/foryou/LatestCheckinCard'
import AllToolsSheet from '@/components/foryou/AllToolsSheet'
import {projectQuickAccess} from '@/lib/bison/sanctuary/forYouProjector'

/** @type {Array<[string,string,string,typeof Orbit]>} */
const spaces=[
 ['Lab','Test scenarios','/lab',FlaskConical],['Council','Multiple angles','/lab?mode=Council',MessagesSquare],
 ['Forge','Build custom tools','/forge',Wrench],['Twin','Vitals & stress','/twin',Activity]
]
export default function ForYou(){
 const {d,uid}=useSpine(),t=useTwin(),face=useFace(),{rows}=useOwn('CheckIn'),{saved}=facts()
 const [all,show]=useState(false),[spin,set]=useState(0),[busy,refresh]=useState(false),start=useRef(null)
 const [usage]=useState(()=>projectQuickAccess().top)
 const history=calibration(d.predictions),days=streak(rows.map(x=>x.date)),sim=saved[0],r=d.reports[0]
 const open=d.threads.find(x=>x.status==='open')
 const [current,review]=useState(null)
 const completed=d.predictions.find(x=>x.id===current&&x.revealedAt)
 /** @type {Array<[string,string,string,typeof Orbit,string,string]>} */
 const hero=[
 ['Talk to Bison','Unload a thought','/bison',MessageSquareText,d.threads.length+' threads','bison'],
 ['Insights','Review findings','/lab?mode=Insights',Lightbulb,d.insights.length+' passed','insights'],
 ['Simulation','Test a what-if','/lab?mode=Simulation',FlaskConical,saved.length+' runs','simulation']
 ]
 const sortKey=x=>{const n=usage.findIndex(a=>a.id===x[5]);return n<0?3:n}
 hero.sort((a,b)=>sortKey(a)-sortKey(b))
 const mirror=['What felt easier than expected?','What can wait until tomorrow?','Which choice would give you some room?','What changed your mind today?']
 const prompt=mirror[spin%mirror.length]
 const entries=[]
 const add=(id,text,to,priority,at,icon=Orbit)=>entries.push({id,text,to,icon,rank:priority+(at?2/(1+Math.max(0,Date.now()-new Date(at).getTime())/86400000):0)+((spin*13+entries.length*5)%7)/10})
 if(d.current?.step===5)add('Frozen prediction','The model is sealed. Make your own call before the first reveal.','/lab?mode=Wall',10,d.current.packet.at)
 if(open)add('Unfinished thread',open.title,'/bison?thread='+open.id,5,open.at,Hourglass)
 if(sim)add('Simulation result',sim.summary,'/bison?replay='+sim.id,3,sim.createdAt,FlaskConical)
 if(r&&['chance','wall_reached'].includes(r.verdict))add('Chance card',r.summary,'/vault?mode=Reports',4,r.createdAt)
 if(d.insights.length)add('Insight drop',d.insights[spin%d.insights.length].title,'/vault?mode=Reports',4,d.insights[0].at,Lightbulb)
 const shadow=d.shadow.find(x=>x.report||x.kind==='canary')
 if(shadow)add('Shadow check',shadow.summary||shadow.report.summary,'/vault?mode=Shadow',2,shadow.createdAt)
 if(history.rows[0])add('Prediction battle',history.rows[0].autopsy.lesson,'/vault?mode=Calibration',4,history.rows[0].revealedAt)
 add('Mirror','Bond '+t.bond+'% · '+prompt,'/mirror',t.energy<50?5:2,null,BookOpen)
 add('Council take',sim?sim.recommendedSafeMicroStep:'What would someone who disagrees with you notice first?','/lab?mode=Council',t.stress>60?5:2,null,MessagesSquare)
 add('Commons prompt','What public resource would help you learn this week? Explore without sharing.','/commons',1,null,Leaf)
 const refreshFeed=()=>{
  if(busy)return
  haptic();refresh(true);setTimeout(()=>{set(v=>v+1);refresh(false)},520)
 }
 return <div className="b-lab s-page s-home" data-surface="for_you"
 onTouchStart={e=>{start.current=window.scrollY<3?e.touches[0].clientY:null}}
 onTouchEnd={e=>{if(start.current!==null&&e.changedTouches[0].clientY-start.current>70)refreshFeed();start.current=null}}>
 <Away/><section className="s-today">
 <div className="s-row"><Link to="/twin" className="s-readout"><i className="s-dot"/>Twin {t.battery}% · Stress {t.stress}% · Local</Link>
 <Link className="s-streak" to="/checkin"><Flame size={16}/>{days?days+' day'+(days===1?'':'s'):'Check in'}</Link></div>
 <div className="s-row"><h1>{spin?prompt:'What’s one decision you’re avoiding today?'}</h1>
 <Mascot size={78} busy={busy}/></div>
 <div className="b-actions"><Link className="b-primary" to="/bison"><MessageSquareText size={16}/>Talk to Bison</Link><Link to="/bison?lab=1">What if…</Link>
 {t.water<40&&<Link to="/bison">Twin is thirsty</Link>}</div>
 </section>
 <section className="s-block"><h2>Your Top Three</h2>
 <div className="s-heroes">{hero.map(([title,info,to,Icon,badge],i)=><Link key={title} to={to} style={{animationDelay:60*i+'ms'}}>
 <Icon size={29} strokeWidth={2.35}/><strong>{title}</strong><small>{info}</small><b>{badge}<ChevronRight size={13}/></b></Link>)}</div></section>
 <Issue/>
 {history.due[0]&&<div onClickCapture={()=>review(history.due[0].id)}><Review key={history.due[0].id} item={history.due[0]}/></div>}
 {completed&&<article><Battle r={completed}/></article>}
 <Suggestion/>
 <section className="s-block"><div className="s-row"><h2>For you</h2><button className={'s-reset '+(busy?'spinning':'')} onClick={refreshFeed}><RotateCw size={15}/>Recalibrate</button></div>
 <small>Sorted here by recent activity, open threads and Twin needs.</small>
 <div className="s-feed" key={spin}>{entries.sort((a,b)=>b.rank-a.rank).map(({id,text,to,icon:Icon},i)=><Link className="s-feedcard" key={id} to={to} style={{animationDelay:60*i+'ms'}}>
 <span className="s-symbol"><Icon size={22}/></span><span><strong>{id}</strong><small>{text}</small></span><ChevronRight size={17}/></Link>)}</div></section>
 <section className="s-block"><h2>Workspace</h2><div className="s-work">
 {spaces.map(([title,sub,to,Icon])=><Link key={title} to={to}><Icon size={19}/><span>{title}<small>{sub}</small></span></Link>)}</div></section>
 <div className="s-row"><h2>Tools</h2><button onClick={()=>show(true)}><LayoutGrid size={16}/>All tools</button></div>
 <div className="b-actions"><Link to="/checkin">Check in</Link><Link to="/journal">Journal</Link><Link to="/reflect">Reflect</Link><Link to="/garden">Garden</Link>
 <Link to="/bison?sleep=1">Deep Sleep</Link><Link to="/sanctuary">Room</Link></div>
 {uid&&<button onClick={async()=>{if(await rememberThread(prompt,'reflection'))set(v=>v+1)}}><Bolt size={16}/>Keep today’s prompt</button>}
 {rows[0]&&<details><summary>Latest check-in</summary><LatestCheckinCard checkin={rows[0]}/></details>}
 <details><summary>Bison growth</summary><BisonGrowthCard initialState={face}/></details>
 <Research compact/><AllToolsSheet open={all} onClose={()=>show(false)}/>
 </div>
}
