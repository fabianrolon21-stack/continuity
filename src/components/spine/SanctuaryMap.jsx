import {useState,useEffect,useSyncExternalStore,useRef,useId} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {MapPinned,Play,Pause,History,Sunrise} from 'lucide-react'
import {listen,lastEvent,journeys,overnight,emit} from '@/lib/sanctuary'
import {useSpine,useTwin} from '@/lib/wall/state'
import {resourceSteward} from '@/lib/resourceSteward'
import {useBudget} from './Compute'
import {usePolicy} from './Widgets'
import './sanctuary.css'

const places={
 library:[79,128,'Library','/work'],sky:[220,86,'Observatory','/lab?mode=Wall'],forge:[363,128,'Workshop','/forge'],
 store:[63,236,'Granary','/vault'],camp:[220,222,'Campfire','/bison'],other:[372,243,'Shadow','/vault?mode=Shadow'],
 sleep:[85,342,'Hollow','/bison?sleep=1'],table:[246,343,'Council','/lab?mode=Council'],gate:[363,379,'Gate','/privacy'],pond:[158,405,'Mirror','/mirror']
}
const spots=Object.entries(places)
const tools={hammer:'⚒',spoon:'🥄',acorn:'🌰',net:'🕸',scope:'🔭',token:'✦',quill:'🪶',lantern:'🏮'}
function Bison({shadow=false,motion='',tool='',winner=false}){
 const blink=useRef(null)
 useEffect(()=>{
  let id
  const wink=()=>{id=setTimeout(()=>{
   if(blink.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches)blink.current.animate([{scale:'1 1'},{scale:'1 .08'},{scale:'1 1'}],{duration:120})
   wink()
  },4000+Math.random()*2000)}
  wink();return()=>clearTimeout(id)
 },[])
 const fur=shadow?'#716699':'#955032',tuft=shadow?'#ad96d3':'#cb7846',face=shadow?'#464066':'#603124',ink='#221829'
 return <g className={'j-pet j-'+motion+(winner?' j-won':'')}>
 <ellipse cx="0" cy="-1" rx="24" ry="5" fill="#27183670"/>
 <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
 <path className="j-legs" d="M-18 -10v9h8v-9M5 -10v9h8v-9" fill={face}/>
 <g className="j-breathe">
 <path d="M-18 -13q-9 6 -9 -3" fill="none"/>
 <path d="M-19 -5v-4h-3v-13h4v-5h6v-6H5v7h8v18H6v4Z" fill={fur}/>
 <path d="M-17 -19v-5h6v-4H1" fill="none" stroke={tuft}/>
 <g className="j-head">
 <g className="j-ears"><path d="M-1 -23q-15 -11 -12 0l9 5M17 -20q12 -11 12 -3l-7 7" fill={tuft}/></g>
 <path d="M-7 -18v-7h5v-4H16v4h5v16h-4v5H0v-4h-4v-2Z" fill={face}/>
 <path d="M-4 -23q-8 -1 -6 -11q4 6 11 6M18 -23q8 -2 7 -11l-8 6" fill="#fff1ba" strokeWidth="2.4"/>
 <path d="M-6 -23v-6h5v-4h5v-3h7v3h6v4h4v6h-5l-4 4 -2 -4 -6 3 -1 -4 -5 2Z" fill={tuft} strokeWidth="2.4"/>
 <g ref={blink} style={{transformOrigin:'8px -17px'}} fill="#fff7cc" stroke="none">
 <rect x="0" y="-18" width="4" height="5"/><rect x="14" y="-18" width="4" height="5"/></g>
 <path d="M1 -5v-6h4v-2h12v2h3v6h-3v2H4Z" fill={shadow?'#e6adbb':'#f3a176'} strokeWidth="2.5"/>
 <path d="M6 -9v3m9 -3v3" strokeWidth="2.4"/>
 </g></g></g>
 {tool&&<text x="17" y="-6" fontSize="18" className="j-carry">{tools[tool]}</text>}
 {['sleep','rest','budget_hit','wall'].includes(motion)&&<text x="7" y="-34" className="j-z" fontSize="17" fill="#fff6bc">{motion==='sleep'||motion==='rest'?'Z z':'…'}</text>}
 </g>
}
function Cabin({kind}){
 const barn=kind==='store',roof=kind==='forge'?'#417389':barn?'#a84737':'#b95733'
 return <g stroke="#302239" strokeWidth="3" strokeLinejoin="round">
 <path fill="#754333" d="M-30 0v-31l30-13 30 14V0Z"/>
 <path fill="#ce8351" d="M-24 -1v-31h48v31Z"/>
 <path fill="#fff2aa" d="M-26 -22h12v13h-12ZM14 -22h12v13H14Z"/>
 <path d="M-8 0v-18Q0 -25 8 -18V0Z" fill="#563445"/>
 <path d="M17 -34v-19h8v19" fill="#ba7046"/>
 <path d="M-35 -28l11-15 23-11 25 10 11 16 -10 3 -25-13 -23 13Z" fill={roof}/>
 <path d="M-29 -36l28-15 26 13" fill="none" stroke="#ffb16c"/>
 {barn?<path d="M-6 -15L6 -2M-6 -2L6 -15" stroke="#f6b459" strokeWidth="2"/>:kind==='library'?<path d="M-12 -33l12 3 12 -3v8L0 -22l-12 -3Z" fill="#fff4bc" strokeWidth="2"/>:<path className="j-hammer" d="M-5 -24l13 -13M1 -42l13 10" stroke="#ffe39c" strokeWidth="5"/>}
 </g>
}
function Fire(){
 return <g><circle r="36" cy="-8" fill="#ffba3730"/><ellipse rx="16" ry="5" fill="#673b35" stroke="#311932" strokeWidth="3"/>
 <path className="j-flame" d="M-13 -3Q-19 -11 -8 -20L-6 -13Q0 -21 -3 -34Q16 -22 11 -12L16 -16Q18 7 -13 -3" fill="#fe7942" stroke="#85412b" strokeWidth="2"/>
 <path d="M-6 -1L-4 -15L0 -11L5 -19Q15 0 -6 -1" fill="#ffec83"/></g>
}
function Landmark({kind,open}){
 if(['store','library','forge'].includes(kind))return <Cabin kind={kind}/>
 if(['camp','other'].includes(kind))return <Fire/>
 if(kind==='sky')return <g stroke="#312440" strokeWidth="3"><path d="M-31 0v-28A31 29 0 0 1 31 -28V0" fill="#72a7ab"/>
 <path fill="#38617a" d="M0 -56Q-17 -49 -16 -26H15Q14 -50 0 -56M-34 -28H34V-22H-34Z"/>
 <path fill="#f2c27d" d="M-26 -21h52V0H-26z"/><path fill="#453654" d="M-8 0v-15H8V0"/>
 <path fill="#ffd777" d="M5 -46l27-19 9 13 -31 14z"/><path d="M31 -67l12 17" strokeWidth="6"/></g>
 if(kind==='gate')return <g stroke="#301c30" strokeWidth="3" fill="#c7884d"><path d="M-35 0v-42h10V0M25 0v-42h10V0M-39 -44H39v7H-39Z"/>
 <path d={open?'M-25 -30l-12 9V4l12-5M25 -30l12 9V4L25 -1':'M-25 -30H25V-2H-25ZM-25 -30L25 -2M-25 -2L25 -30'}/><circle cy="-40" r="5" fill={open?'#b8ff74':'#ffbc57'}/></g>
 if(kind==='sleep')return <g stroke="#402a37" strokeWidth="3"><path d="M-39 0Q-33 -48 0 -41Q32 -43 39 0Z" fill="#779c54"/><path d="M-23 0a23 31 0 0 1 46 0" fill="#432d3a"/><path d="M-20 -5Q1 -12 18 -4" stroke="#d28a55"/></g>
 if(kind==='table')return <g stroke="#362334" strokeWidth="3"><path d="M-22 0V-21M22 0V-21" strokeWidth="7"/><ellipse cy="-18" rx="35" ry="13" fill="#ac6a45"/><ellipse cy="-23" rx="35" ry="13" fill="#e7a967"/><path d="M-12 -23L0 -20L12 -25" stroke="#fff3c3" strokeWidth="6"/></g>
 return <path d="M-27 -3h30m-2 -7h28m-38 -6H5" stroke="#b0ece0" strokeWidth="3"/>
}
export function Valley({frame=null,replay=false,close=()=>{}}){
 const navigate=useNavigate(),id=useId().replace(/:/g,''),{open}=usePolicy()
 const cur=useSyncExternalStore(listen,lastEvent)
 const [active,set]=useState(cur),{running,d}=useSpine()
 useEffect(()=>{
  if(!cur)return
  const elapsed=Date.now()-cur.at
  if(elapsed>=cur.duration){set(null);return}
  set(cur)
  const t=setTimeout(()=>set(null),cur.duration-elapsed);return()=>clearTimeout(t)
 },[cur])
 const action=replay?frame:active||(running?{type:running==='canary'?'canary':'observe',location:running==='canary'?'other':'sky'}:null)
 const kind=action?.type||'idle',dest=action?.location||'camp'
 const [x,y]=places[dest]||places.camp
 const shadow=['canary','diverge','agree','battle','shadow_borrow','returned'].includes(kind)
 const [mx,my]=kind==='agree'||kind==='battle'?[187,222]:kind==='canary'||kind==='diverge'?[184,222]:[x-(dest==='camp'?36:0),y-(dest==='camp'?0:4)]
 const [sx,sy]=kind==='agree'||kind==='battle'?[258,222]:kind==='canary'?[331,271]:[341,239]
 const last=d.reports[0]
 const tested=action?.result?.total??last?.candidates?.length??0,kept=action?.result?.kept??last?.survivingModelIds.length??0
 const gate=open.length>0,red=kind==='diverge'
 const go=k=>{close();if(k==='gate')setTimeout(()=>window.dispatchEvent(new Event('spine:privacy')),50);else navigate(String(places[k][3]))}
 return <div className={'j-scene j-state-'+kind+(replay?' j-replaying':'')}>
 <svg viewBox="0 0 440 446" role="img" aria-label="Two bison camp in a wooded valley. Follow the lit trails to see their work.">
 <defs>
 <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor="#494070"/><stop offset=".23" stopColor="#ed9875"/><stop offset=".39" stopColor="#ffcb81"/></linearGradient>
 <linearGradient id={id+'ground'} x2="0" y2="1"><stop stopColor="#88a765"/><stop offset="1" stopColor="#3c785d"/></linearGradient>
 <g id={id+'tree'} stroke="#322c40" strokeWidth="2.7" strokeLinejoin="round"><rect x="-3" y="-18" width="6" height="20" fill="#995e39"/><path d="M0 -56l-12 24h5l-11 16h6l-8 11h40L13 -16h5L7 -32h5Z" fill="#325b4d"/><path d="M0 -52l-8 17h4l-8 15 8 -3 -8 13 13 -7V-52" stroke="none" fill="#639862"/></g>
 </defs>
 <rect width="440" height="446" fill={'url(#'+id+'sky)'}/>
 {Array.from({length:25},(_,i)=><circle key={i} cx={i*71%434} cy={i*37%75} r={i%3===0?1.5:.8} fill="#fff5c1"/>)}
 <circle cx="87" cy="35" r="20" fill="#ffe298"/><circle cx="87" cy="35" r="31" fill="#ffda7d28"/>
 <path d="M0 62L44 23L106 76L166 41L208 80L320 25L377 76L422 42L440 62V177H0Z" fill="#756077"/>
 <path d="M16 48L44 23L80 54L51 41L42 50L35 39M275 47L320 25L353 54L325 43L315 52L309 37" fill="#f6b69a"/>
 <path d="M0 99Q220 37 440 89V446H0" fill={'url(#'+id+'ground)'}/>
 {Array.from({length:22},(_,i)=><use href={'#'+id+'tree'} key={i} transform={'translate('+i*22+' '+(104-25*Math.sin(i*.15)+i%3*6)+') scale('+(i%3*.1+.57)+')'}/>)}
 <path d="M-5 391Q22 405 50 395Q101 378 133 387Q194 394 174 350Q153 310 178 294Q188 286 199 296Q178 307 196 333Q244 409 180 448H-10Z" fill="#428a91" stroke="#85be99" strokeWidth="6"/>
 {Array.from({length:76},(_,i)=><path key={i} transform={'translate('+(17+i*131%410)+' '+(99+i*77%342)+')'} d="M0 0l-2 -3M1 0l3 -4" stroke={i%6===0?'#ffdb78':'#b0ba66'} strokeWidth="2"/>)}
 {spots.filter(([k])=>!['pond','camp'].includes(k)).map(([k,[px,py]])=><path key={k} d={'M220 226Q'+((Number(px)+220)/2+(Number(py)>300?38:-14))+' '+(Number(py)-5)+' '+px+' '+py} fill="none" stroke={dest===k?'#ffde8e':'#c7a96b'} strokeWidth="15" strokeLinecap="round" opacity={k==='gate'&&!gate ? .45 : 1}/>)}
 {Array.from({length:18},(_,i)=><use href={'#'+id+'tree'} key={i} transform={'translate('+(i%2?432-i%3*9:9+i%3*10)+' '+(129+35*Math.floor(i/2))+') scale(.9)'}/>)}
 <use href={'#'+id+'tree'} transform="translate(144 214) scale(.75)"/><use href={'#'+id+'tree'} transform="translate(306 336) scale(.95)"/>
 <path d="M148 368L211 343" stroke="#392839" strokeWidth="25"/><path d="M148 368L211 343" stroke="#d1915c" strokeWidth="20" strokeDasharray="9 2"/>
 {spots.map(([k,[px,py]])=><g key={k} transform={'translate('+px+' '+py+')'}>
 {dest===k&&<ellipse className="j-shine" cy="-12" rx="46" ry="32" fill="#ffe28960"/>}
 <Landmark kind={k} open={gate}/></g>)}
 {shadow&&<path d="M219 219Q287 195 361 229" fill="none" stroke={red?'#ffab53':'#c7ff86'} strokeWidth="5" strokeLinecap="round" strokeDasharray="3 9" className="j-link"/>}
 {kind==='canary'&&<rect x="328" y="168" width="70" height="46" rx="9" strokeDasharray="5 4" stroke="#a2fcea" fill="#61dedf48" className="j-shine"/>}
 {['observe','search','wall','chance','idle'].includes(kind)&&tested>0&&Array.from({length:Math.min(32,tested)},(_,i)=>
 <g key={i} transform={'translate('+(198+Math.sin(i*.6)*12+(i%2)*9)+' '+(186-72*i/tested)+') rotate(-30)'} fill={i<kept?'#e1ff73':'#413446'} opacity={i<kept?1:.48} className={kind==='search'?'j-print':''} style={{animationDelay:i*60+'ms'}}><ellipse rx="2" ry="3"/><circle cy="-4" r="1.3"/></g>)}
 {kind==='observe'&&<path d="M110 66L163 13L186 22L201 8" fill="none" stroke="#fff4a4" strokeWidth="3" className="j-link"/>}
 {kind==='council'&&<g fontSize="27"><text x="196" y="310">🦊</text><text x="247" y="302">🐻</text><text x="267" y="330">🦉</text></g>}
 <g className="j-traveler" style={{transform:'translate('+sx+'px,'+sy+'px)'}}><g transform="scale(-.84 .84)"><Bison shadow motion={shadow?kind:'idle'} tool={kind==='battle'?'acorn':''} winner={action?.result?.winner==='shadow'}/></g></g>
 <g className="j-traveler" style={{transform:'translate('+mx+'px,'+my+'px)'}}><Bison motion={kind} tool={action?.tool} winner={action?.result?.winner==='you'}/></g>
 </svg>
 {spots.map(([k,[px,py,label]])=><button type="button" key={k} aria-label={String(label)} className={dest===k?'j-here':''} onClick={()=>go(k)} style={{left:Number(px)/4.4+'%',top:(Number(py)+16)/4.46+'%'}}>{label}</button>)}
 </div>
}

function useReplay(rows,auto=false){
 const [index,step]=useState(auto&&rows.length?0:-1)
 useEffect(()=>{
  if(index<0)return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){step(-1);return}
  const t=setTimeout(()=>step(i=>i+1>=rows.length?-1:i+1),4000/Math.max(rows.length,1))
  return()=>clearTimeout(t)
 },[index,rows.length])
 return {frame:rows[index],replay:index>=0,play:()=>step(0)}
}
export function Away(){
 const rows=useSyncExternalStore(listen,overnight)
 return rows.length?<AwayReplay rows={rows} key={rows[rows.length-1].id}/>:null
}
function AwayReplay({rows}){
 const short=rows.slice(-12)
 const {frame,replay,play}=useReplay(short,true)
 if(!rows.length)return null
 const counts=new Map()
 for(const r of rows)counts.set(r.title,(counts.get(r.title)||0)+1)
 return <article><h2><Sunrise size={19}/> While you were away</h2>
 {replay&&<Valley frame={frame} replay/>}
 <p>{[...counts].slice(0,5).map(([title,n])=>title+' × '+n).join(' · ')}</p>
 <div className="b-actions"><button onClick={play}><Play size={15}/> Replay</button><Link to="/vault?mode=Activity">See full log</Link></div></article>
}
export function SanctuaryMap({close}){
 const {d,running}=useSpine(),budget=useBudget(),t=useTwin()
 const e=useSyncExternalStore(listen,lastEvent)
 const [paused,toggle]=useState(resourceSteward.paused)
 const [rows,set]=useState(()=>journeys().slice(0,12).reverse())
 const {frame,replay,play}=useReplay(rows)
 const show=replay?frame:e
 const recent=d.reports[0],tested=recent?.candidates?.length
 const enabled=resourceSteward.enabled
 const now=new Date(),hour=now.getHours()+now.getMinutes()/60
 const x=10+hour*180/24,y=37-Math.sin(hour*Math.PI/24)*31
 return <article className="j-sanctuary">
 <div className="j-title"><div><small>BISON VALLEY · {now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</small><h2>Sanctuary</h2></div>
 <svg viewBox="0 0 200 46" width="104" aria-label="Bison’s day"><path d="M10 37Q100 -25 190 37" stroke="#eab581" strokeWidth="3" strokeDasharray="4 5" fill="none"/><circle cx={x} cy={y} r="6" fill="#f9c757"/></svg></div>
 <Valley frame={frame} replay={replay} close={close}/>
 <div className="j-live" aria-live="polite"><i className="s-dot"/>{replay?'Replay · ':running?'Working · ':'Last · '}{show?.title||'At the campfire'}</div>
 {tested>0&&<small>{tested} model tracks · {recent.survivingModelIds.length} survived confirmation.</small>}
 <small>{t.energy}% Energy · {budget.units}/{budget.limit} today · {resourceSteward.active?'Lending in progress':paused?'Autonomy paused':enabled?'Idle lending enabled':'Manual work only'}</small>
 {['low','exhausted'].includes(budget.credits)&&<p className="j-amber">Platform credits paused. Use local tools in Commons.</p>}
 <div className="b-actions">
 <button type="button" onClick={()=>{set(journeys().slice(0,12).reverse());play()}}><History size={16}/>Replay trail</button>
 <button type="button" onClick={()=>{resourceSteward.pauseUntilTomorrow();toggle(resourceSteward.paused)}}>{paused?<Play size={15}/>:<Pause size={15}/>}{paused?'Resume':'Pause today'}</button></div>
 <Link to="/vault?mode=Activity"><MapPinned size={15}/> View journeys & energy</Link>
 </article>
}
export function useDay(){
 const {uid,ready,d}=useSpine()
 useEffect(()=>{
  if(!uid||!ready)return
  if(location.pathname.toLowerCase()==='/mirror')emit('mirror')
  const listen=()=>{if(!document.hidden&&!resourceSteward.paused)emit('check')}
  window.addEventListener('pageshow',listen)
  return()=>window.removeEventListener('pageshow',listen)
 },[uid,ready])
 return !!d.collectTwin
}
