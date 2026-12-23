import {inBubble} from './containment'
export const errands={
 greet:['camp','Back at camp',1900],listen:['camp','Listening',900],think:['camp','Checking the local index',1600,'lantern'],
 check:['camp','Checking needs',1100],collect:['library','Collecting local updates',1000,'lantern'],reflect:['sky','Reviewing the evidence',1450],predict:['store','Checking sealed calls',1200,'spoon'],act:['camp','Preparing the summary',1000,'quill'],
 crawl:['library','Fetching a public reference',4200,'net'],lookup:['library','Consulting the approved model',2900,'lantern'],
 tool:['forge','Running a local tool',3000,'hammer'],build:['forge','Building a tool',2400,'hammer'],
 observe:['sky','Testing a forecast',3500,'scope'],search:['sky','Checking hypotheses',2400,'scope'],seal:['store','Burying a prediction',2400,'acorn'],reveal:['store','Opening a prediction',2800,'acorn'],autopsy:['store','Scoring an outcome',1900,'quill'],
 sleep:['sleep','Consolidating memories',4000],wake:['sleep','Waking up',1800],council:['table','Asking Council',2200,'quill'],
 agree:['other','Shadow agrees',1500],diverge:['other','Shadow disagrees',2100],battle:['other','Comparing prediction scores',2400,'acorn'],canary:['other','Testing a synthetic world',3100],
 wall:['sky','No gain above the reference',1600],chance:['sky','Setting a pattern aside',1200],approval:['gate','Waiting for permission',1600,'acorn'],
 gate:['gate','Permission changed',1200],mirror:['pond','Reflecting',3000],save:['store','Saving to the Vault',1800,'quill'],
 budget_hit:['gate','Taking a breather',1800],shadow_borrow:['other','Borrowing a compute token',2200,'token'],returned:['other','Token returned',950],spend:['camp','Using Twin Energy',800],rest:['sleep','Resting',3000],paired:['gate','Verifying a signed job',1400]
} as const
type Kind=keyof typeof errands
export type AgentEvent={type:Kind;location:string;title:string;duration:number;tool?:string;at:number;id:string;result?:{total?:number;kept?:number;winner?:string;units?:number}}
let owner='',events:AgentEvent[]=[],away:AgentEvent[]=[],live:AgentEvent|null=null
const listeners=new Set<()=>void>()
export const listen=(f:()=>void)=>{listeners.add(f);return ()=>{listeners.delete(f)}}
const refresh=()=>listeners.forEach(f=>f())
export const lastEvent=()=>live
export const journeys=()=>events
export const overnight=()=>away
export function emit(type:Kind,result?:AgentEvent['result']){
 const [location,title,duration,tool]=errands[type]
 live={type,location,title,duration,tool,at:Date.now(),id:crypto.randomUUID(),result}
 // Typing, gestures and bubble work never become a persisted activity trace.
 if(owner&&!inBubble()&&type!=='listen'){
  events=[live,...events].slice(0,480)
  try{localStorage.setItem('bison.journey.'+owner,JSON.stringify(events))}catch{/* animation still works */}
 }
 refresh()
}
export function bindJourney(uid:string){
 owner=uid;events=[];away=[];live=null
 if(!uid){refresh();return ()=>{}}
 const key='bison.away.'+uid
 try{events=JSON.parse(localStorage.getItem('bison.journey.'+uid)||'[]')}catch{events=[]}
 let lastInput=Date.now()
 const resumeIdle=()=>{
  const now=Date.now(),since=lastInput
  lastInput=now
  if(document.hidden||inBubble()||now-since<120000)return
  const recent=events.filter(e=>e.at>since&&e.at<now&&e.type!=='greet')
  if(recent.length){away=recent.reverse();emit('greet')}
 }
 const inputs=['pointerdown','keydown','wheel','touchstart']
 for(const name of inputs)window.addEventListener(name,resumeIdle,{capture:true,passive:true})
 const leave=()=>{if(!inBubble())try{localStorage.setItem(key,String(Date.now()))}catch{}}
 const visibility=()=>{
  if(document.hidden){leave();return}
  lastInput=Date.now()
  if(inBubble())return
  try{
   const time=Number(localStorage.getItem(key))
   if(time&&Date.now()-time>=60000){
    const log:AgentEvent[]=JSON.parse(localStorage.getItem('bison.journey.'+uid)||'[]')
    away=log.filter(e=>e.at>time&&e.at<=Date.now()).reverse()
   }
   localStorage.removeItem(key)
  }catch{}
  emit('greet')
 }
 visibility()
 window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',visibility)
 return ()=>{for(const name of inputs)window.removeEventListener(name,resumeIdle,true);window.removeEventListener('pagehide',leave);document.removeEventListener('visibilitychange',visibility);owner='';events=[];away=[];live=null;refresh()}
}
