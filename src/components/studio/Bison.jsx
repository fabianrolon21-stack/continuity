import ClarityBrief,{QuickRead} from '@/components/spine/ClarityBrief'
import {emit} from '@/lib/sanctuary'
import {Glider} from '@/components/spine/Widgets'
import {SealButton,Verdict} from '@/components/spine/Hindsight'
import {useSpine,useTwin,rememberThread} from '@/lib/wall/state'
import {inBubble} from '@/lib/containment'
import {useLab} from '@/components/linked/Lab'
import VoiceInputButton from '@/components/device/VoiceInputButton'
import {eventBus,deviceTwin} from '@/lib/deviceTwin'
import {useConnected} from '@/components/linked/OwnList'
import {Link,useLocation} from 'react-router-dom';
import {useAuth} from '@/lib/AuthContext';
import {parseCommand,answerCommand} from '@/lib/bison/link/commands';
import {interact} from '@/lib/bison/face/faceEngine';
import {GROWTH_VALUES} from '@/lib/bison/face/faceConfig';
import {permits} from '@/lib/bison/link/research';
import {loadPolicy} from '@/lib/bison/privacy/firewallPolicy';
import Results from '@/components/linked/Results';
import { useRef, useState, useEffect } from "react";
import { Play, MessageCircle, Scale, Zap, History, Moon, Send, Plus, Trash2, Globe2, ShieldCheck, Timer, Square, Pin, Dices } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { translate, clamp, clean, fmt, pad, time, storage, VITALS, ITEMS, startStats, apply, need, mode, decay, fresh, calculate, randomPool, validPlan, simulate, brief, preflight, ledger, verify, seal, unseal, download, calendar, sound, lookup, modelReply } from "@/components/studio/core";
import Sanctuary, { Fur } from "@/components/studio/Sanctuary";
import Choices from "@/components/studio/Choices";
import RuleReview from "@/components/studio/RuleReview";
import Registry from "@/components/studio/Registry";
import ToolForm, { TOOLS } from "@/components/studio/ToolForm";
import Dialog from "@/components/studio/Dialog";
import { CSS } from "@/components/studio/styles";
function useLive(value){
 const [state,render]=useState(value),ref=useRef(state);
 function write(next){ref.current=typeof next==="function"?next(ref.current):next;render(ref.current)}
 return [state,write,ref];
}
function syncLife(stats,s){
 if(!s)return stats;
 return [100-s.hunger,100-s.thirst,s.energy,s.affection,stats[4]].map((v,i)=>Number.isFinite(v)?clamp(v):stats[i]);
}
function automaticKey(key){return ["berry","apple","hay"].includes(key)?"feed":["ball","disc","plush","puzzle"].includes(key)?"play":key}
function clockInput(raw){
 const m=/^(?:set (?:a )?|start (?:a )?)?(\d+)[ -]?(?:minutes?\b|mins?\b|m\b|分钟)(?:\s*timer|计时器)?[ ,，:：]*(.*)$/i.exec(raw)||
 /^(?:remind me in|timer|提醒我)\s*(\d+)\s*(?:minutes?\b|mins?\b|m\b|分钟)\s*(?:to |后)?(.*)$/i.exec(raw);
 return m?{delay:clamp(+m[1],1,1440),msg:m[2]||undefined}:null;
}
function localIntent(raw){
 const lower=raw.toLowerCase().replace(/[!?。？！]+$/,"").trim();
 const match=/^(?:remember|note|记住|笔记)[\s:：]+(.+)$/is.exec(raw);
 if(match)return {key:"note",data:match[1]};
 const reminder=clockInput(raw);
 if(reminder)return {key:"timer",data:reminder};
 const math=calculate(lower.replace(/^(?:calculate|what is|what's|算一下|计算)\s*/,""));
 if(math!==null)return {key:"math",data:math};
 for(const [key,re] of [
  ["stop",/^(?:stop|pause|exit|quit|stop bison|停止|退出|暂停)$/],
  ["help",/^(?:help|commands|what can you do|帮助|你能做什么)$/],
  ["hi",/^(?:hey|hi|hello|yo|howdy|嗨|你好)(?:[ ,!]*bison)?$/],
  ["stats",/^(?:how (?:are you|do you feel)|status|stats|needs|状态|你好吗|你感觉怎么样)$/],
  ["time",/^(?:what time is it|time|现在几点|时间)$/],
  ["notes",/^(?:notes|what do you remember|my notes|笔记|你记得什么)$/],
  ["weather",/^(?:(?:check |show |what is the |what's the )?(?:live )?weather(?: right now)?|天气|今天天气)$/],
  ["fx",/^(?:(?:show |live |usd )*(?:fx|exchange rates|fx rates)|汇率)$/],
  ["decision",/^(?:compare(?: two options)?|decide|help me decide|decision|选择|帮我决定|比较方案)$/],
  ["simulate",/^(?:simulate|run (?:a )?simulation|模拟|运行模拟)$/],
  ["risk",/^(?:premortem|what could go wrong|风险|预演)$/],
  ["roll",/^(?:roll(?: a die)?|dice|掷骰子)$/],
  ["feel",/^(?:i['’]m |i am |i feel |有点|我很|我有点)?(?:sad|low|tired|lonely|stressed|anxious|难过|累|焦虑|压力大)$/],
  ["play",/^(?:let['’]s |can we )?(?:play|play ball|玩球|一起玩)$/],
  ["feed",/^(?:feed|feed bison|喂食|吃苹果)$/],
  ["drink",/^(?:drink|give water|water|喝水)$/],
  ["sleep",/^(?:sleep|rest|休息)$/],
  ["terms",/^(?:review (?:a )?policy|terms|check terms|条款|检查条款)$/]
 ])if(re instanceof RegExp&&re.test(lower))return {key:String(key)};
 const vs=/^(?:compare |decide |比较)?(.{1,150}?)\s+(?:vs\.?|versus|和)\s+(.{1,150})$/i.exec(raw);
 if(vs)return {key:"compare",data:[vs[1],vs[2]]};
 const term=/^(weather (?:in |for )?|天气\s*|wiki |维基\s*)(.+)$/i.exec(raw);
 if(term)return {key:/wiki|维基/i.test(term[1])?"wiki":"weather",data:{msg:term[2].slice(0,90)}};
 return {key:"other"};
}
function Rollup({rows,z,cancel}){
 const [now,update]=useState(Date.now);
 useEffect(()=>{const id=setInterval(()=>update(Date.now()),1000);return()=>clearInterval(id)},[]);
 return <div className="stack">{rows.map(row=>{const n=Math.max(0,Math.ceil((row.due-now)/1000));
  return <div key={row.id} className="box space"><span><b>{Math.floor(n/60)}:{pad(n%60)}</b> · {row.msg}</span>
  <button className="btn" onClick={()=>cancel(row.id)}>{z?"取消":"Cancel"}</button></div>})}</div>
}
export default function Bison({life=null,home=null,guideInput=null,guard=null}){
 const {user}=useAuth();
 const lastQuery=useRef(null),turnRef=useRef(''),pairings=useRef(new Map());
 const [z,setZ]=useState(false),t=translate(z);
 const [miniCare,toggleCare]=useState(false);
 const {d:spine,ready:readySpine,uid}=useSpine(),lens=useTwin(),location=useLocation(),lastFocus=useRef('');
 const [sourceId,focusId]=useState('')
 const currentThread=spine.threads.find(th=>th.id===sourceId)
 useEffect(()=>{
  if(!readySpine||lastFocus.current===location.key)return
  lastFocus.current=location.key
  const q=new URLSearchParams(location.search)
  const row=q.has('resume')?spine.threads[0]:spine.threads.find(x=>x.id===q.get('thread'))
  if(row){focusId(row.id);setInput(row.title);navigate("chat")}
  if(q.has('decide'))navigate("decide")
 },[location.key,readySpine])
 useEffect(()=>{
  function control(e){
   if(inBubble())return
   const key=e.detail
   if(key==='pause')freeze()
   else if(key==='mute'){if(muted)sound(audio);setMuted(!muted)}
   else if(key==='lab')lab.open()
   else open(key)
  }
  window.addEventListener('bison:control',control)
  return ()=>window.removeEventListener('bison:control',control)
 })
 const [w,setWorld,world]=useLive(()=>fresh(false)),[tab,setTab]=useState("chat"),[dlg,setDlg]=useState(null);
 const [input,setInput]=useState(""),[result,setResult]=useState(null),[seed,setSeed]=useState(null);
 const [log,setLog]=useState([]),[receipts,setReceipts]=useState([]),[notes,setNotes]=useState("");
 const [active,setActive]=useState(null),[sky,setSky]=useState("clear"),[muted,setMuted]=useState(true);
 const [auto,setAuto,autoref]=useLive(false),[paused,setPaused,pauseRef]=useLive(false);
 const [busy,setBusy,job]=useLive(null),[timers,setTimers,alarms]=useLive([]);
 const [engine,setEngine]=useState("local"),[history,setHistory]=useState(false);
 const [eco,setEco]=useState(false),[persist,setPersist]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
 const [guide,setGuide]=useState(0),[week,setWeek]=useState(0);
 const feed=useRef(null),seq=useRef(0),audio=useRef(null),lastCare=useRef(0),shot=useRef(null),snack=useRef(null),journal=useRef(null),pulse=useRef(null),scene=useRef(null),entry=useRef(null);
 const root=useRef(null);
 const online=useConnected();
 const [twin,setTwin]=useState(deviceTwin.state);
 useEffect(()=>eventBus.on('twin:tick',()=>setTwin(deviceTwin.state)),[]);
 const nowMode=user?.incident_mode||user?.force_local||!online?'LOCAL_CONTINUITY':mode(w.stats,paused,eco),baseAvailable=!!base44;
 if(!journal.current)journal.current=ledger();
 const update=patch=>setWorld(old=>({...old,...patch}));
 const toast=label=>{setNotice(label);clearTimeout(snack.current);snack.current=setTimeout(()=>setNotice(""),3600)};
 const say=(text,via="Bison",sender="bot",link="",privateResult=null)=>{
  const m={text:clean(text,4000),sender,at:Date.now(),via,link,privateResult};
  if(sender==='bot'&&turnRef.current&&!inBubble()){
   const key=crypto.randomUUID()
   pairings.current.set(key,turnRef.current);turnRef.current=''
   if(pairings.current.size>64)pairings.current.delete(pairings.current.keys().next().value)
   Object.assign(m,{briefId:key})
  }
  setWorld(old=>({...old,messages:[...old.messages.slice(-59),m]}));
 };
 const record=(label,ids=[],outcome="")=>{
  const event={label,ids:[...new Set([7,...ids,...(outcome?[9,29,33]:[])])],outcome,at:Date.now()};
  setLog(rows=>[event,...rows.slice(0,99)]);
  if(outcome){const j=journal.current;j.append(event).then(rows=>{if(j===journal.current)setReceipts(rows)})}
 };
 const lab=useLab({say,move,open,setInput,stats:w.stats,busy,toast,record});
 function open(kind,data=null){setError("");setSeed(data);setDlg(kind)}
 function navigate(id){if(inBubble())return;setTab(id);setDlg(null);setError("");if(feed.current)feed.current.scrollTop=0}
 function move(key,robot=false,quiet=false){
  if(inBubble()||pauseRef.current||!Object.hasOwn(ITEMS,key))return;
  const [, , ,hz,en,cn]=ITEMS[key],earned=robot?0:life?GROWTH_VALUES[automaticKey(key)]||0:key==="pet"?2:8;
  lastCare.current=Date.now();
  let stats=apply(world.current.stats,key);
  if(life){life.handleInteraction(automaticKey(key),key,!robot);stats=syncLife(stats,life.snapshot().stats)}
  update({stats,xp:clamp(world.current.xp+earned,0,999999)});
  const id=++seq.current;setActive({key,id,earned});
  clearTimeout(shot.current);shot.current=setTimeout(()=>setActive(null),key==="rest"?4200:1800);
  if(!muted&&!robot)sound(audio,hz);
  record((robot?t("Auto-care · ","自动照料 · "):"")+t(...ITEMS[key]),[1,4,6,12,13,20,...(robot?[5,14]:[])]);
  if(!robot&&!quiet)say(t(en,cn),t("Care","照料"));
 }
 function stopJob(){
  const j=job.current;if(!j)return;
  j.ctrl.abort();clearTimeout(j.timeout);setBusy(null);record(t("Stopped waiting","已停止等待"),[10,32]);
 }
 function begin(name,ms=16000){
  if(job.current||pauseRef.current)return null;
  const j={name,ctrl:new AbortController()};
  j.timeout=setTimeout(()=>{if(job.current===j){stopJob();const s=t("Timed out. An already submitted request may still finish.","等待超时。已提交的请求仍可能完成。");setError(s);toast(s)}},ms);
  setBusy(j);return j;
 }
 function end(j){if(job.current===j){clearTimeout(j.timeout);setBusy(null)}}
 function freeze(){
  stopJob();setTimers([]);setPaused(true);setAuto(false);setActive(null);setDlg(null);setEngine("local");setHistory(false);
  clearTimeout(shot.current);clearTimeout(snack.current);setNotice("");
  if(scene.current)window.speechSynthesis?.cancel();
  audio.current?.suspend().catch(()=>{});record(t("Studio paused","工作室已暂停"),[5,6,10,28]);
 }
 function clearSession(newWorld){
  lastQuery.current=null;
  const stats=life?syncLife(newWorld?.stats||startStats,life.snapshot().stats):newWorld?.stats||[...startStats];
  setTimers([]);setAuto(false);setActive(null);setNotice("");setInput("");setNotes("");setResult(null);setEngine("local");setHistory(false);setSky("clear");
  if(scene.current)window.speechSynthesis?.cancel();
  if(!newWorld){setPersist(false);try{localStorage.removeItem(storage)}catch{toast(t("Check browser storage to finish clearing saved progress.","请检查浏览器存储以清除进度。"))}}
  setWorld({...newWorld||fresh(z),stats});setLog([]);setReceipts([]);journal.current=ledger();setWeek(v=>v+1);navigate("chat");
 }
 function cancel(id){setTimers(q=>q.filter(r=>r.id!==id));record(t("Timer canceled","已取消提醒"),[10],"canceled")}
 function fire(row){
  const body=row.msg;let sent=false;
  if(row.system&&"Notification" in window&&Notification.permission==="granted"){
   try{new Notification("Bison",{body});sent=true}catch{/* In-page delivery below. */}
  }
  const label=t("Reminder","提醒")+" · "+body;say(label,t("Timer","计时"));toast(label);if(!muted)sound(audio,660);
  record(t("Reminder","提醒"),[29],sent?"browser-requested":"in-page");
 }
 pulse.current=()=>{
  const now=Date.now();
  if(inBubble()||pauseRef.current)return;
  const due=alarms.current.filter(x=>x.due<=now);
  if(due.length){setTimers(alarms.current.filter(x=>x.due>now));due.forEach(fire)}
  if(document.hidden)return;
  if(autoref.current&&now-lastCare.current>45000){
   const key=need(world.current.stats);
   if(key)move(key,true);
  }
 };
 useEffect(()=>{
  try{
   const p=JSON.parse(localStorage.getItem(storage)||"null");
   if(p&&Array.isArray(p.stats)&&p.stats.length===5&&p.stats.every(Number.isFinite)&&Number.isInteger(p.xp)){
    const elapsed=clamp(Math.floor((Date.now()-(Number(p.at)||Date.now()))/60000),0,240);
    update({stats:decay(p.stats,elapsed),xp:clamp(p.xp,0,999999)});setPersist(true);
   }
  }catch{/* Storage is optional. */}
  const unsub=life?.subscribe(snap=>{
   if(inBubble()||pauseRef.current)return;
   const cur=world.current.stats,stats=syncLife(cur,snap.stats);
   if(stats.some((v,i)=>Math.abs(cur[i]-v)>.05))update({stats});
  });
  record("Bison Studio",[1,3,6,11,28,32]);
  const clock=setInterval(()=>pulse.current(),1000);
  const drift=setInterval(()=>{if(!pauseRef.current&&!document.hidden&&!life)update({stats:decay(world.current.stats,1)})},60000);
  return ()=>{unsub?.();clearInterval(clock);clearInterval(drift);clearTimeout(shot.current);clearTimeout(snack.current);
   if(job.current){job.current.ctrl.abort();clearTimeout(job.current.timeout);job.current=null}
   if(scene.current)window.speechSynthesis?.cancel();
   audio.current?.close().catch(()=>{});audio.current=null;journal.current=ledger()};
 },[life]);
 useEffect(()=>{
  const vv=window.visualViewport;
  function fit(){
   if(!vv||!root.current)return;
   root.current.style.setProperty("--visible",vv.scale===1?vv.height+"px":"100dvh");
   root.current.style.top=vv.scale===1?vv.offsetTop+"px":"0";
   root.current.classList.toggle("typing",vv.height<window.innerHeight-130&&vv.scale===1);
  }
  fit();vv?.addEventListener("resize",fit);vv?.addEventListener("scroll",fit);
  return()=>{vv?.removeEventListener("resize",fit);vv?.removeEventListener("scroll",fit)};
 },[]);
 useEffect(()=>{
  if(!persist)return;
  try{localStorage.setItem(storage,JSON.stringify({xp:w.xp,stats:w.stats,at:Date.now()}))}
  catch{setPersist(false);toast(t("Browser storage unavailable.","浏览器存储不可用。"))}
 },[persist,w.xp,w.stats]);
 useEffect(()=>{
  if(paused)return;
  const id=setInterval(()=>{if(!inBubble()&&!document.hidden)open("break")},7200000);
  return()=>clearInterval(id);
 },[paused]);
 useEffect(()=>{
  if(!feed.current||tab!=="chat"||!w.messages.length)return
  const id=requestAnimationFrame(()=>{
   const el=feed.current
   if(!el)return
   const latest=el.querySelectorAll('.conversation > .botline')
   const target=latest[latest.length-1]
   if(!target||busy||w.messages.at(-1).sender==='me'){el.scrollTop=el.scrollHeight;return}
   const top=target.getBoundingClientRect().top-el.getBoundingClientRect().top
   el.scrollTop+=top-8
  })
  return()=>cancelAnimationFrame(id)
 },[w.messages,busy,tab,miniCare]);
 function compare(fromChat=false){
  if(!validPlan(w.plan)){navigate("decide");toast(t("Check the question and both options.","请检查问题与方案。"));return}
  const r=simulate(w.plan);setResult(r);record(t("Compared 600 trials","比较了 600 次模拟"),[18,19,22,23,24,25]);
  if(fromChat)say(brief(w.plan,r,z),t("Decision","决策"));
  else requestAnimationFrame(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight});
 }
 function pin(s){
  const note=clean(s,600);if(!note)return;
  update({notes:[...world.current.notes.filter(n=>n!==note).slice(-19),note]});setNotes("");
  record(t("Saved a session note","已保存会话笔记"),[28,30]);toast(t("Pinned to notebook","已固定到笔记"));
 }

 async function execute(k,d={}){
  if(inBubble())return;
  if((user?.force_local||user?.incident_mode)&&['weather','wiki','fx'].includes(k)){setError('Local mode · online tools are resting.');return}
  const j=begin(k,45000);if(!j)return;
  setError("");const live=()=>job.current===j&&!pauseRef.current;
  const {msg,when,delay,file,pass,system}=d;
  let status="",outcome="requested",ids=[31,32];
  try{
   if(["weather","fx","wiki"].includes(k)){
    const policy=await loadPolicy({force:true});if(!live())return;
    if(!permits(policy,({fx:'tools',weather:'weather',wiki:'web'})[k])){
      setError(t('Enable this channel in Privacy before using it.','先在隐私设置中开启此频道。'));return;
    }
    const r=await lookup(k,msg,z,j.ctrl.signal);if(!live())return;
    if(r.sky)setSky(r.sky);
    say(r.text,t("Lookup","查询"),"bot",r.link);navigate("chat");
    outcome="received";ids.push(19);
   }else if(k==="copy"){
    if(!navigator.clipboard?.writeText)throw Error();
    await navigator.clipboard.writeText(msg);status=t("Copied.","已复制。");outcome="copied";
   }else if(k==="calendar"){
    if(!(when>Date.now())){setError(t("Choose a future time.","请选择未来的时间。"));return}
    download(calendar("Bison · "+msg.split("\n")[0].slice(0,90),msg,when),"Bison.ics","text/calendar;charset=utf-8");
    status=t("Calendar download requested. Open the file to add it.","已请求下载日历。打开文件即可添加。");
   }else if(k==="mail"){
    const a=document.createElement("a");
    a.href="mailto:?subject="+encodeURIComponent(t("Decision brief","决策摘要"))+"&body="+encodeURIComponent(t("AI-assisted draft · Bison","AI 辅助草稿 · Bison")+"\n\n"+msg);
    if(a.href.length>6000){setError(t("Shorten the draft first.","请先缩短草稿。"));return}
    a.click();ids.push(27);status=t("Draft requested. Nothing sent.","已请求打开草稿。未发送。");
   }else if(k==="timer"||k==="notify"){
    if(k==="timer"&&(!Number.isInteger(delay)||delay<1||delay>1440||alarms.current.length>=8)){
     setError(t("Use 1–1440 minutes and at most 8 active timers.","请输入 1 至 1440 分钟，最多可有 8 个提醒。"));return;
    }
    let ok=false;
    if(system||k==="notify"){
     if("Notification" in window)try{ok=(Notification.permission==="default"?await Notification.requestPermission():Notification.permission)==="granted"}catch{/* Optional browser feature unavailable. */}
     if(!live())return;
    }
    if(k==="notify"){
     if(!ok)throw Error();
     new Notification("Bison",{body:msg});status=t("Browser notification requested.","已请求浏览器通知。");
    }else{
     const due=Date.now()+delay*60000;
     setTimers(list=>[...list,{due,id:++seq.current,msg,system:ok}]);outcome="scheduled";
     status=t("Reminder set for ","提醒时间 ")+time(due)+(system&&!ok?t(" · in this tab only"," · 仅本页"):"");
     say(status,t("Timer","计时"));
    }
   }else if(k==="speak"){
    const synth=window.speechSynthesis;
    const voice=synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(z?"zh":"en"));
    if(!voice)throw Error();
    synth.cancel();const u=new SpeechSynthesisUtterance(msg);u.voice=voice;u.lang=voice.lang;
    scene.current=u;
    u.onend=()=>{if(scene.current===u)scene.current=null};
    u.onerror=()=>{if(scene.current===u){scene.current=null;record(t("Speech interrupted","朗读中断"),[29],"interrupted")}};
    synth.speak(u);status=t("Speech requested.","已请求朗读。");
   }else if(k==="save"){
    const l=journal.current;await l.flush();if(!live())return;
    const data=await seal({world:{...world.current,messages:world.current.messages.filter(m=>!m.privateResult)},exportedAt:new Date().toISOString(),receipts:l.snapshot()},pass);
    if(!live())return;
    download(data,"Bison-backup.json","application/json");ids.push(8);status=t("Encrypted backup download requested.","已请求下载加密备份。");
   }else if(k==="load"){
    if(!file||file.size>5000000)throw Error();
    const data=await unseal(await file.text(),pass);if(!live())return;
    clearSession(data);ids.push(8);outcome="restored";status=t("Session restored.","会话已恢复。");
   }else if(k==="clear"){
    clearSession();return;
   }else if(k==="verify"){
    const l=journal.current;await l.flush();
    const ok=await verify(l.snapshot());if(!live())return;
    toast(ok?t("All retained signatures and links verified.","所有保留的签名和链接均已验证。"):t("No signatures or verification failed.","缺少签名或验证失败。"));return;
   }else throw Error();
   if(!live())return;
   record(t(...TOOLS[k].slice(1)),ids,outcome);setDlg(null);if(status)toast(status);
  }catch{
   if(!live())return;
   record(t(...TOOLS[k].slice(1)),ids,"failed");
   const reason=k==="load"?t("Check your backup and passphrase. Your session did not change.","请检查备份和密码。会话未更改。"):
    k==="speak"?t("No working local voice for this language.","没有适用的本地语音。"):
    ["weather","wiki","fx"].includes(k)?t("No result. Check the spelling, network or service availability.","没有结果。请检查拼写、网络或服务状态。"):
    t("Could not complete this action. Check device support and permissions.","未能完成操作。请检查设备支持与权限。");
   setError(reason);toast(reason);
  }finally{end(j)}
 }
 async function send(value){
  const raw=clean(value,1600);if(!raw||inBubble()||pauseRef.current)return;
  const {key,data}=localIntent(raw);
  if(key==="stop"){freeze();setInput("");return}
  if(job.current)return;
  navigate("chat");setInput("");
  turnRef.current=raw
  if(await lab.route(raw)||inBubble()||pauseRef.current){if(inBubble())turnRef.current='';return}
  if(uid&&!parseCommand(raw,lastQuery.current)&&!currentThread&&raw.endsWith('?'))void rememberThread(raw,'question');
  const cmd=parseCommand(raw,lastQuery.current);
  if(cmd?.web&&(user?.force_local||user?.incident_mode)){say('Local mode · web access is paused.');return}
  lastQuery.current=cmd?.tables?cmd:null;
  if(cmd && !cmd.care && cmd.math===undefined && !cmd.stats){
    const j=begin('search',20000);if(!j)return;
    say(raw,'','me','',{});
    try{
      const result=await answerCommand(user?.id,cmd,j.ctrl.signal);
      if(job.current!==j)return;
      say(result.text,cmd.web?t('Web','网络'):t('Continuity','本地'),'bot','',result);
      record(t('Search finished','查询完成'),[8,19,28,31]);
      void interact('talk');
    }catch{if(job.current===j)say(t('Search unavailable. Please check the connection.','查询失败，请检查网络。'))}
    finally{end(j)}
    return;
  }
  say(raw,"","me");
  if(cmd?.care){move(({feed:'apple',play:'ball'})[cmd.care]||cmd.care);return}
  if(!['play','feed','drink','sleep'].includes(key))void interact('talk');
  const ids=[2,21,24,31,32];if(!muted)sound(audio,430);
  record(t("Chat","聊天")+" · "+key,ids);
  const answer=s=>say(s,t("Local","本地"));
  if(key==="math"){answer(Number.isFinite(data)?raw+" = "+fmt(data):t("Check the expression, division by zero or number size. Use ^ for powers and % for remainder.","请检查算式、除以零或数字范围。^ 表示乘方，% 表示余数。"));return}
  if(key==="simulate"){compare(true);return}
  if(key==="risk"){answer(validPlan(w.plan)?preflight(w.plan,z):t("Complete both options first.","请先填写两个方案。"));return}
  if(key==="decision"||key==="compare"){
   if(data){update({plan:{...fresh(z).plan,a:data[0],b:data[1],q:raw.slice(0,160),A:[50,50,20,10],B:[50,50,20,10]}});setResult(null)}
   navigate("decide");return;
  }
  if(key==="note"){pin(data);answer(t("Saved a note for this session. Type “notes” to see it.","已为本次会话保存，输入“笔记”查看。"));return}
  if(["terms","notes","timer","weather","fx","wiki"].includes(key)){open(key,data);return}
  if(["play","feed","drink","sleep"].includes(key)){move(({play:"ball",feed:"apple",drink:"water",sleep:"rest"})[key]);return}
  if(key==="roll"){answer(t("You rolled ","点数为 ")+(1+Math.floor(randomPool(1)[0]*6)));record(t("Die roll","掷骰子"),[25]);return}
  if(key==="time"){answer(new Date().toLocaleString(z?"zh-CN":"en-US"));return}
  if(key==="stats"||cmd?.stats){
   const s=need(w.stats);record(t("Checked needs","检查状态"),[1,13,14]);
   answer(VITALS.map(([,en,cn],i)=>t(en,cn)+" "+Math.round(w.stats[i])+"%").join(" · ")+(s?"\n"+t("Next up · ","下一个建议 · ")+t(...ITEMS[s]):t("\nI’m all set!","\n状态很好！")));return;
  }
  if(key==="help"){open("tour");return}
  if(key==="hi"){answer(t("Hey! Want to toss the ball, compare two ideas, or set a timer?","你好！想玩球、比较方案还是设置提醒？"));return}
  if(key==="feel"){answer(t("Let’s slow down. What’s one thing you can set aside for the next five minutes? I can help you take a short break.","慢一点。接下来五分钟，有哪件事可以先放下？我们可以休息一下。"));record(t("Pause suggestion","休息建议"),[15,16]);return}
  if(/(?:\bsuicid|kill myself|hurt myself|自杀|自残)/i.test(raw)){
   answer(t("If you might hurt yourself now, move away from anything dangerous, call local emergency services and ask someone nearby to stay with you. I can’t contact anyone for you.","如果你现在可能伤害自己，请远离危险物品，联系当地紧急服务，让身边的人陪伴你。我不能替你联系他人。"));record(t("Safety prompt","安全提示"),[17,28]);return;
  }
  const specialist=/\b(legal|lawyer|investment|diagnosis|contract|regulation|treatment)\b|法律|诊断|投资|合同/i.test(raw);
  const caution=specialist?t("Check this with a qualified professional before acting.\n","行动前请咨询专业人士。\n"):"";
  if(specialist)record(t("Expert review suggested","建议专业核实"),[17,26]);
  let style="";
  if(guideInput)try{
   const info=guideInput(raw,w.messages.filter(m=>!m.privateResult&&m.sender==="me").slice(-4));
   if(info.block){await lab.route(raw,true);return}
   style=info.style;
   record("SPS6 · "+style,[1,2,15,17,28,32]);
  }catch{answer(t("The app could not check this request. No model was called.","无法检查请求。未调用模型。"));return}
  if(engine==="local"||["ARCHIVE","LOCAL_CONTINUITY"].includes(nowMode)){
   answer(caution+(/should i|decide|该不该|要不要/i.test(raw)?
    t("Tell me your two choices in the form “A vs B”. Then we can compare what you gain, what you risk and what each costs.","输入“方案甲 vs 方案乙”，我们就能比较收益、风险和成本。"):
    t("Local tools are on. Try “20 × 4”, “tea vs coffee”, “5 min timer” or “wiki Bison”. For open-ended questions, choose a chat model in Settings.","本地工具已开启。可以试试“20 × 4”、“茶 vs 咖啡”、“5分钟”或“维基 野牛”。开放式问题可在设置中选择聊天模型。")));return;
  }
  const j=begin("ai",20000);if(!j)return;
  try{
   if(engine==='base'){
     const policy=await loadPolicy({force:true});if(job.current!==j)return;
     if(!permits(policy,'external_ai')){answer(t('Turn on External AI in Privacy to use Base44 AI.','请在隐私设置里开启外部 AI。'));return}
   }
   const context=history&&engine!=='base'?w.messages.filter(m=>!m.privateResult).slice(-4).map(m=>[m.sender,clean(m.text,480)]):[];
   const prompt=JSON.stringify({recent:context,question:raw,style:history?style:""});
   const message=await modelReply(engine,prompt,j.ctrl.signal);
   if(job.current!==j)return;
   const reply=guard?guard(message):message;if(!reply)throw Error();
   say(caution+reply,engine==="base"?"Base44 AI":t("Device AI","设备 AI"));record(t("AI response","AI 回复"),[3,11,19,32],"received");
   if(!muted)sound(audio,660);
  }catch{
   if(job.current===j){setEngine("local");answer(t("The model didn’t respond. I’ve switched to local tools. You can try again from Settings.","模型未响应。已切换至本地工具，你可以在设置中重试。"));record(t("AI unavailable","AI 不可用"),[3,6],"failed")}
  }finally{end(j)}
 }

 const templates={
   packages:t("43 packages","43 个模块"),settings:t("Settings","设置"),tour:t("Quick tour","快速指南"),
   break:t("Time for a break","该休息了"),more:t("Quick tools","快捷工具")
 };
 const title=templates[dlg]||TOOLS[dlg]&&t(...TOOLS[dlg].slice(1));
 const initial=!w.messages.length;
 const engineLabel=["ARCHIVE","LOCAL_CONTINUITY"].includes(nowMode)?t("Local tools","本地工具"):engine==="base"?"Base44 AI":engine==="device"?t("Device AI","设备 AI"):t("Local tools","本地工具");
 const menuButtons=keys=>keys.map(k=>{const [I,a,b]=TOOLS[k];return <button className="btn" key={k} onClick={()=>open(k)}><I/>{t(a,b)}</button>});
 const guideSteps=[
  t("Try ‘search Mirror’ or ‘search my reflections about work’. Tap a result to open it. Search results stay out of chat backups and model history.","试试“搜索镜子”或“搜索日记 工作”。点开结果查看原文。搜索结果不会加入备份或模型历史。"),
  t("Type ‘web solar energy’ for public research. The Privacy screen controls web and AI channels. Follow a public topic in Work.","输入“web 太阳能”来联网研究。隐私页可管理联网和 AI。工作页可以关注公开话题。"),
  t("Tap Bison to say hello. Feed and Play open a tray. Water and Rest work immediately. Turn on Auto-care to let Bison take care of low meters while you’re here.","轻触野牛打招呼。喂食和玩耍会打开选择栏，喝水和休息立即生效。开启自动照料后会自动照顾需要。"),
  t("Try “(7 + 5) × 4”, “roll a die”, “status”, “remember buy apples”, or “5 min timer”. Select a chat model in Settings for general questions.","试试“(7 + 5) × 4”、“掷骰子”、“状态”、“记住 买苹果”或“5分钟”。在设置中选择聊天模型可自由提问。"),
  t("Type “bus vs train” to start a comparison. Enter your own chances and costs. The example numbers are for practice.","输入“公交车 vs 火车”开始比较。请输入你的估计和成本。预设数值只用于练习。"),
  t("Actions opens device tools. Each runs only after you confirm. Pause cancels this page’s timers and stops replies. Type “exit” for the same control.","操作页提供设备工具，每次都需确认。暂停会取消本页计时并停止回复。输入“退出”也可以暂停。"),
  t("Check Activity for tool results. Save an encrypted backup before leaving to keep chat and notes. You can restore it here later.","在记录页查看工具结果。离开前可保存加密备份，之后在这里恢复聊天和笔记。")
 ];
 const suggestions=[
  [Scale,t("Help me decide","帮我做决定"),t("Compare two options","比较两个方案"),()=>navigate("decide")],
  [Timer,t("Set a reminder","设置提醒"),t("Start a focus timer","开始专注计时"),()=>open("timer")],
  [Dices,t("Let’s play","一起玩"),t("Toss the ball","抛个球"),()=>move("ball")]
 ];
 return <div ref={root} className={"bsn"+(!initial&&tab==="chat"?" j-convo":"")+(miniCare?" mini-care":"")+(nowMode!=="FULL"?" eco":"")} lang={z?"zh-CN":"en"}>
 <style>{CSS}</style>{lab.node}
 <div className="shell">
 {!paused&&<button className="btn mini-switch" aria-pressed={miniCare} onClick={()=>toggleCare(v=>!v)}>{miniCare?t('Chat','聊天'):t('Valley','山谷')}</button>}
 {paused?<div className="paused panel stack"><Moon size={40}/><h2>{t("Studio paused","工作室已暂停")}</h2>
 <p>{t("Timers and auto-care are off. No more replies will appear. Previously sent requests may still finish.","计时和自动照料已关闭。已发送的请求可能仍会完成，但不会继续显示回复。")}</p>
 <button className="primary" onClick={()=>{setPaused(false);if(life)update({stats:syncLife(w.stats,life.snapshot().stats)})}}><Play/>{t("Resume","继续")}</button>
 {home&&<Link to={home}>{t("Leave studio","离开工作室")}</Link>}</div>:
 <main>
 <Sanctuary key={week} z={z} w={{...w,stats:twin.mode==='SIMULATED'?[lens.food,lens.water,lens.energy,lens.bond,lens.clarity]:[w.stats[0],w.stats[1],lens.energy,Math.min(100,w.stats[3]+spine.bond),lens.clarity]}} active={active} sky={sky} auto={auto}
 setAuto={val=>{setAuto(val);lastCare.current=Date.now();record(val?t("Auto-care enabled","开启自动照料"):t("Auto-care off","关闭自动照料"),[4,5,9]);toast(val?t("Bison can now feed, drink, play and rest on its own.","野牛可以自己进食、喝水、玩耍和休息。"):t("Auto-care off","自动照料已关闭"))}}
 move={move} shared={!!life} compact={tab!=="chat"} changeSky={()=>setSky(sky==="clear"?"rain":sky==="rain"?"snow":"clear")}/>
 <section className="workspace panel">
 <nav>{[["chat",MessageCircle,t("Chat","聊天")],["decide",Scale,t("Decide","决策")],["actions",Zap,t("Actions","操作")],["log",History,t("Activity","记录")]].map(([key,I,label])=>
 <button key={key} aria-pressed={tab===key} onClick={()=>navigate(key)}>{tab===key&&<Glider id="studio-tabs"/>}<I/><span>{label}</span>{key==="actions"&&!!timers.length&&<b>{timers.length}</b>}</button>)}</nav>
 <div key={tab} ref={feed} className={"feed "+(tab==="chat"?"thread":"")}>
 {tab==="chat"&&<>
 <div className="conversation" role="log" aria-live="polite">
 {currentThread&&<div className="bubble"><strong>{spine.tone} · {currentThread.title}</strong><p>{spine.tone==='Mirror'?'What would you like to be different?':spine.tone==='Council'?'Let’s compare both sides.':'What is the smallest step you could finish today?'}</p><button className="btn" onClick={()=>{focusId('');setInput('')}}>New thread</button></div>}
 {initial&&!currentThread&&<div className="welcome">
 <div className="botline"><span className="avatar"><Fur face/></span>
 <div><div className="who">Bison <span>AI</span></div>
 <div className="bubble"><strong>{t("Hey, I’m Bison.","你好，我是野牛！")}</strong>
 <p>{t("What’s on your mind? Try a “what if”, search reflections, or drop a task.","你在想什么？我们可以一起做决定、设置提醒，或者玩一会儿。")}</p></div></div></div>
 <div className="ideas">
 {suggestions.map(([I,label,sub,go],i)=><button key={i} onClick={go}><i><I/></i><div><b>{label}</b><small>{sub}</small></div></button>)}
 </div></div>}
 {w.messages.map((m,i)=>m.sender==="me"?<div key={m.at+"m"+i} className="mine">{m.text}</div>:
 <div key={m.at+"b"+i} className="botline"><span className="avatar"><Fur face/></span>
 <div><div className="who">Bison <span>{m.via}</span><time>{time(m.at)}</time>
 {!m.privateResult&&<button className="icon" title={t("Pin this reply","固定回复")} aria-label={t("Pin this reply","固定回复")} onClick={()=>pin(m.text)}><Pin size={14}/></button>}</div>
 <div className="bubble"><QuickRead text={m.text}/>{m.privateResult&&<Results data={m.privateResult} send={send}/>}{m.link&&<a href={m.link} target="_blank" rel="noreferrer">{t("Source","来源")}</a>}</div>
 <ClarityBrief active={i===w.messages.length-1&&pairings.current.has(m.briefId)} id={m.briefId||String(m.at)} request={pairings.current.get(m.briefId)||(w.messages[i-1]?.sender==='me'?w.messages[i-1].text:'')} read={m.text} threadId={currentThread?.id}/></div></div>)}
 {!busy&&w.messages.at(-1)?.sender==="bot"&&!w.messages.at(-1)?.privateResult&&uid&&<details className="j-verdict"><summary>Close this thread</summary><Verdict title={currentThread?.title||w.messages.slice().reverse().find(m=>m.sender==='me')?.text||'Chat'} threadId={currentThread?.id} verdict={w.messages.at(-1).text.slice(0,200)}/></details>}
 {busy&&<div className="row mini"><span className="s-typing"><i/><i/><i/></span>{busy.name==="ai"?t("Waiting for a reply…","正在等待回答…"):t("Working…","处理中…")}</div>}
 </div></>}
 {tab==="decide"&&<><SealButton title={w.plan.q||currentThread?.title}/><button className="btn" onClick={()=>lab.route(w.plan.q||"Test a decision",true)}>🫧 Try four branches</button><Choices z={z} plan={w.plan} setPlan={plan=>{update({plan});setResult(null)}} res={result} run={()=>compare()} open={open}/></>}
 {tab==="actions"&&<div className="stack">
 <div><h2>{t("Actions","操作")}</h2><p>{t("Review each action before it runs. AI replies can’t start actions.","执行前请检查每项操作。AI 回复无法触发操作。")}</p></div>
 {!!timers.length&&<Rollup rows={timers} z={z} cancel={cancel}/>}
 {[[t("On this device","本机操作"),["timer","calendar","notify","copy","mail","speak"]],[t("One-time lookups","单次查询"),["weather","fx","wiki"]],[t("Review and save","查看与保存"),["terms","notes","save","load"]]].map(([head,k])=><section key={head}><h3>{head}</h3><div className="toolgrid">{menuButtons(k)}</div></section>)}
 </div>}
 {tab==="log"&&<div className="stack"><h2>{t("Session activity","本次会话记录")}</h2>
 <div className="row wrap">{menuButtons(["notes","save","load"])}</div>
 <details className="box"><summary>{receipts.length} {t("action receipts","条操作记录")}</summary>
 <p>{t("Ed25519 signs outcomes with a temporary session key when supported. Verification covers the retained rows only. It cannot prove your identity, delivery or completeness.","支持时使用临时 Ed25519 会话密钥签署结果。验证仅涵盖保留的记录，不能证明身份、送达或完整性。")}</p>
 <button className="btn" disabled={!receipts.length||!!busy} onClick={()=>execute("verify")}><ShieldCheck/>{t("Verify receipts","验证记录")}</button>
 {receipts.slice().reverse().map(r=><p key={r.n}>#{r.n} {r.label} · {r.outcome} · {r.signature?"Ed25519":t("Unsigned","未签名")}<br/>{r.hash}</p>)}</details>
 {lab.activity.slice(0,12).map((e,i)=><p key={i}>{time(e.at)} · {e.label}</p>)}{log.map((event,i)=><div className="event" key={i}><time>{time(event.at)}</time><div><b>{event.label}</b> {event.outcome}<small>{event.ids.map(id=>"#"+id).join("  ")}</small></div></div>)}
 </div>}
 </div>
 {tab==="chat"&&<footer>
 <div className="quick" aria-label="Quick actions">{lab.tray}<Link to="/lab?mode=Wall">Wall</Link><Link to="/vault">Vault</Link>
 <button onClick={()=>{emit("mirror");send('search the mirror')}}>{t('Mirror','镜子')}</button>
 <button onClick={()=>send('search my reflections')}>{t('Reflections','反思')}</button>
 <Link to="/work">{t('Follow a topic','关注话题')}</Link>
 <Link to="/privacy">{t('Privacy','隐私')}</Link>{[["simulate",t("Simulate","模拟")],["weather",t("Weather","天气")],["notes",t("Notes","笔记")],["risk",t("Risk check","风险预演")]].map(([id,label])=>
 <button key={id} onClick={()=>id==="simulate"||id==="risk"?send(id==="risk"?"premortem":id):open(id)}>{label}</button>)}</div>
 <form className="compose" onSubmit={e=>{e.preventDefault();send(input)}}>
 <button type="button" className="icon" aria-label={templates.more} onClick={()=>open("more")}><Plus/></button>
 <textarea ref={entry} value={input} rows={1} maxLength={1600} placeholder={t("Message Bison…","给野牛发消息…")} aria-label={t("Message Bison","给野牛发消息")}
 onChange={e=>{setInput(e.target.value);emit("listen")}} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();send(input)}}}/>
 <VoiceInputButton disabled={!!busy} onTranscript={text=>setInput(v=>(v+' '+text).trim().slice(0,1600))} onNotice={toast}/>
 {busy?<button className="send"  type="button" aria-label={t("Stop","停止")} onClick={stopJob}><Square/></button>:<button className="send" aria-label={t("Send","发送")} disabled={!input.trim()}><Send/></button>}
 </form>
 <div className="space footnote"><button onClick={()=>open("settings")}><span className="dot"/>{engineLabel}<span>·</span>{nowMode.replace("_CONTINUITY","")}</button>
 <button onClick={lab.open}>{lab.line||templates.tour}</button></div>
 </footer>}
 </section>
 </main>}
 </div>
 {notice&&!dlg&&<div className="snack" role="status">{notice}</div>}
 {dlg&&<Dialog key={dlg} z={z} heading={title} close={()=>{if(busy&&busy.name!=="ai")stopJob();setDlg(null)}}>
 {dlg==="packages"?<Registry z={z} log={log} run={p=>{navigate("chat");lab.route("What if I use "+p.name+" today?",true)}}/>:dlg==="more"?<div className="toolgrid">{menuButtons(["timer","notes","weather","fx","terms","wiki","save","load"])}</div>:
 dlg==="tour"?<div className="stack"><small>{guide+1} / {guideSteps.length}</small><p>{guideSteps[guide]}</p>
 <button className="primary" onClick={()=>guide===guideSteps.length-1?setDlg(null):setGuide(guide+1)}>{guide===guideSteps.length-1?t("Done","完成"):t("Next","下一步")}</button></div>:
 dlg==="break"?<div className="stack"><p>{t("You’ve had the studio open for two hours. Consider stepping away for a stretch.","工作室已打开两小时。可以离开屏幕休息一下。")}</p>
 <button className="primary" onClick={freeze}>{t("Pause studio","暂停工作室")}</button></div>:
 dlg==="terms"?<RuleReview z={z}/>:dlg==="notes"?<div className="stack">
 <p>{t("Up to 20 session notes. Back up before leaving. Notes stay out of model requests.","最多保存 20 条会话笔记。离开前请备份。笔记不会发送给模型。")}</p>
 <textarea rows={3} maxLength={600} placeholder={t("Write a note","写笔记")} value={notes} onChange={e=>setNotes(e.target.value)}/>
 <button className="primary" disabled={!notes.trim()} onClick={()=>pin(notes)}><Pin/>{t("Pin note","保存笔记")}</button>
 {w.notes.map((n,i)=><div key={i} className="space box"><p>{n}</p><button className="icon" aria-label={t("Delete note","删除笔记")} onClick={()=>update({notes:w.notes.filter(v=>v!==n)})}><Trash2/></button></div>)}</div>:
 dlg==="settings"?<div className="stack">
 <div className="space"><b>{t("Language","语言")}</b><button className="btn" onClick={()=>{setZ(!z);if(w.plan.q===fresh(z).plan.q&&JSON.stringify(w.plan)===JSON.stringify(fresh(z).plan))update({plan:fresh(!z).plan})}}><Globe2/>{z?"English":"简体中文"}</button></div>
 <div className="box stack"><h3>{t("Chat engine","聊天引擎")}</h3>
 <p>{t("Local tools use rules. Device AI requires an already installed browser model. Base44 AI sends each open question to your app’s model provider and may use integration credits. Keep sensitive details out. Your selection lasts this session.","本地工具使用规则。设备 AI 需要浏览器已安装的模型。Base44 AI 会将开放式问题发送至模型提供商并可能消耗积分。请勿输入敏感信息。选择仅在本次会话生效。")}</p>
 {["local","device","base"].map((k,i)=><label className="row" key={k}><input type="radio" name="engine" disabled={!!busy||k==="base"&&!baseAvailable} checked={engine===k} onChange={()=>{setEngine(k);setHistory(false);record("Chat · "+k,[3,9])}}/>{[t("Local tools","本地工具"),t("Device AI","设备 AI"),"Base44 AI"+(!baseAvailable?t(" · in Base44 only"," · 仅 Base44 项目"):"")][i]}</label>)}
 {engine==="device"&&<label className="row"><input type="checkbox" checked={history} onChange={e=>setHistory(e.target.checked)}/>{t("Include the last four chat messages as context","附上最近四条消息供参考")}</label>}</div>
 <label className="row"><input type="checkbox" checked={eco} onChange={e=>setEco(e.target.checked)}/>{t("Reduce motion","减少动画")}</label>
 <label className="row"><input type="checkbox" checked={persist} onChange={e=>{setPersist(e.target.checked);if(!e.target.checked)try{localStorage.removeItem(storage)}catch{setError(t("Storage unavailable.","存储不可用。"))}}}/>{life?t("Save studio clarity on this browser","在浏览器保存工作室专注度"):t("Save progress on this browser","在浏览器保存游戏进度")}</label>
 <p>{life?t("Continuity manages the shared pet separately. Reset clears this studio only.","Continuity 单独管理共享宠物。重置仅清除本工作室。"):t("Chat and notes last until you leave. Use an encrypted backup to keep them.","聊天与笔记仅保留至离开时。可使用加密备份保存。")}</p>
 <div className="row wrap">{menuButtons(["save","load","clear"])}</div>
 <button className="primary" onClick={()=>setDlg(null)}>{t("Done","完成")}</button></div>:
 <ToolForm kind={dlg} seed={seed} z={z} doIt={execute} busy={!!busy} preview={dlg==="speak"?w.messages.filter(m=>!m.privateResult&&m.sender==="bot").at(-1)?.text?.slice(0,1800)||t("Hello, I’m Bison.","你好，我是野牛。"):brief(w.plan,result,z)}/>}
 {error&&<p className="failure" role="alert">{error}</p>}
 </Dialog>}
 </div>
}