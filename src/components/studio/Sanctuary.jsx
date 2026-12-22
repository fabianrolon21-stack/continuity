import {useFace} from '@/components/linked/Companion';
import {progressToNextPhase} from '@/lib/bison/face/faceConfig';
import { useRef, useState, useEffect, memo } from "react";
import { Maximize2, Minimize2, Moon, X, CloudRain, Snowflake } from "lucide-react";
import { translate, clamp, pad, VITALS, ITEMS } from "@/components/studio/core";
// Low-resolution landscape drawn once per resize. Animated layers use CSS.
function valley(c){
 const w=clamp(Math.round(c.clientWidth/2.5),140,330),h=clamp(Math.round(c.clientHeight/2.5),90,215);
 c.width=w;c.height=h;
 const g=c.getContext("2d");if(!g)return;
 let seed=1009;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const box=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
 function fade(y,H,list){
  const f=g.createLinearGradient(0,y,0,y+H);list.forEach((col,i)=>f.addColorStop(i/(list.length-1),col));box(0,y,w,H,f);
 }
 const horizon=Math.round(h*.56),ground=Math.round(h*.76);
 fade(0,horizon,["#191743","#39337c","#7a53a2","#ed858a","#ffc282"]);
 for(let i=0;i<w*.35;i++){
  let x=r()*w,y=r()*h*.36;box(x,y,1,1,"#fceaf3aa");
  if(i%11===0){box(x-1,y,3,1,"#fff1cf99");box(x,y-1,1,3,"#fff1cf99")}
 }
 const mx=w*.747,my=h*.215,m=Math.round(Math.min(w,h)*.076);
 const glow=g.createRadialGradient(mx,my,1,mx,my,m*2.65);
 glow.addColorStop(0,"#ffcd8c6b");glow.addColorStop(1,"#ffb66d00");box(mx-3*m,my-3*m,6*m,6*m,glow);
 for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){
  if(x*x+y*y<=m*m&&(x-m*.45)**2+(y+m*.34)**2>m*m*.75)box(mx+x,my+y,1,1,"#fff2be");
 }
 for(let i=0;i<16;i++){
  const x=r()*w,y=(.235+r()*.22)*h,l=(.045+.1*r())*w;
  for(let k=0;k<5;k++)box(x+r()*l*.7,y-r()*3,r()*l+3,1,"#ffb2c25e");
 }
 function ridge(y,amp,col,lite,phase){
  let detail=0;
  for(let x=0;x<w;x++){
   detail=detail*.85+r()-.45;
   const k=x/w,peak=Math.abs((k*3.15+phase)%1-.5)*2;
   const top=y+h*amp*(peak*.65+.23*Math.sin(k*28+phase)+.12*Math.sin(k*65))+detail*2;
   box(x,top,1,horizon+5-top,col);
   if((k*3.15+phase)%1>.5&&peak<.81)box(x,top,1,1+Math.floor((1-peak)*r()*4),lite);
  }
 }
 ridge(h*.33,.17,"#865080","#f69a93",.12);
 ridge(h*.39,.13,"#5d457e","#9d6091",.8);
 ridge(h*.45,.10,"#353665","#724c83",.35);
 fade(horizon,ground-horizon+5,["#f59490","#9661a1","#504f91","#2a3969"]);
 for(let i=0;i<330;i++){
  const x=r()*w,y=horizon+r()*(ground-horizon);
  box(x,y,r()*7+1,1,Math.abs(x-mx)<r()*w*.12?"#ffd096b0":r()<.55?"#fcc3c452":"#4d34794c");
 }
 function pine(x,base,H,col,tint){
  box(x-1,base-H,2,H,col);
  for(let j=2;j<H*.89;j++){
   const a=Math.floor((j*.255)*(1-((j/H*5)%1)*.43)+r());
   box(x-a,base-H+j,a*2+1,1,col);
   if(r()<.43)box(x+(x>w/2?-a:a),base-H+j,1+Math.round(r()),1,tint);
  }
 }
 for(let layer=0;layer<3;layer++)for(let x=0;x<w;x++){
  const edge=Math.abs(x/w-.53)*2,amount=edge**(1+layer)+Math.sin(x*.17)*.047;
  const base=horizon+amount*h*(.085+.075*layer)+layer*2-h*.025;
  const col=["#342e60","#232953","#13233d"][layer];
  if(edge<.12+layer*.17)continue;
  box(x,base,1,3,col);if(x%3===0)pine(x,base,3+r()*h*(layer+1)*.058*edge,col,"#534a80");
 }
 const green=g.createLinearGradient(0,ground-10,0,h);
 ["#618970","#33655b","#19453f","#10282f","#111925"].forEach((v,i)=>green.addColorStop(i/4,v));
 for(let x=0;x<w;x++){
  const y=ground-((x/w-.5)**2)*h*.29+Math.sin(x*.09)*1.4+r()*1.4;
  box(x,y,1,h-y,green);box(x,y,1,1,r()<.45?"#9abd78":"#72a671");
 }
 for(const [x,H] of [[.005,.61],[.09,.44],[.155,.27],[.206,.16],[.83,.16],[.91,.33],[.975,.54],[1,.35]])
  pine(w*x,ground-1,H*h,"#111d36","#26425a");
 for(let i=0;i<w*2.5;i++){
  const x=r()*w,y=ground+r()*(h-ground);
  box(x,y,1+r()*4,1,["#a1d75f66","#42966788","#153640","#78ae563b"][i%4]);
 }
 for(let i=0;i<230;i++){
  let x=r()*w,y=ground+3+r()*(h-ground),tall=Math.floor(2+r()*5);
  if(Math.abs(x-w/2)<w*.25&&y<h*.92)continue;
  box(x,y,1,tall,"#123831");box(x+1,y-1,1,tall*.6,"#50955d");box(x+2,y-2,1,1,"#7fb664");
  if(r()<.31){box(x-1,y-2,3,2,["#ffc977","#af8df1","#ec7ba0","#faffab"][i%4]);box(x,y-3,1,2,"#fff4ba")}
 }
}
const Scenery=memo(/** @param {{sky:string}} p */ function Scenery({sky}){
 const canvas=useRef(null);
 useEffect(()=>{
  const draw=()=>valley(canvas.current);
  const ro=new ResizeObserver(draw);ro.observe(canvas.current);draw();return ()=>ro.disconnect();
 },[]);
 return <div className={"woods "+sky} aria-hidden="true"><canvas ref={canvas}/>
 {Array.from({length:sky==="clear"?20:45},(_,i)=><i key={i} style={{left:(i*73+3)%100+"%",top:(i*47+1)%100+"%",animationDelay:-i*.4+"s",animationDuration:(sky==="rain"?.75:3)+i%5*.32+"s"}}/>)}</div>;
});

// A front-facing calf with a raised shoulder, tufted tail, two horns and hoof joints.
const Fur=memo(/** @param {{face?:boolean,eyes?:string}} p */ function Fur({face=false,eyes="open"}){
 return <svg className="calf" aria-hidden="true" viewBox={face?"1 3 50 39":"0 0 64 52"} shapeRendering="crispEdges">
 {!face&&<>
 <g className="tail">
 <path fill="#241421" d="M53 29h5v-2h2v-7h2v9h-2v2h-7zM58 18h2v-3h3v2h1v6h-2v2h-3v-2h-2v-4h1z"/>
 <path fill="#b65a32" d="M59 19h2v-2h1v4h-3z"/>
 </g>
 <path fill="#22131e" d="M16 29h42v9h-2v9h-2v2h-7v-2h-1v-5h-4v6h-2v2h-8v-2h-1v-6h-7v5h-2v3h-8V36z"/>
 <path fill="#753727" d="M16 38h5v8h-5zM34 36h6v10h-6zM48 37h6v8h-6z"/>
 <path fill="#42202a" d="M20 42h2v4h-2zM38 40h2v6h-2zM51 40h3v5h-3z"/>
 <path fill="#25131e" d="M21 10h7V7h12v2h6v3h4v4h4v3h3v5h2v12h-2v4h-6v2H26v-4h-6z"/>
 <path fill="#a94c2b" d="M30 9h9v2h6v3h4v4h4v3h2v4h2v10h-3v3h-6v2H27z"/>
 <path fill="#df7738" d="M32 9h7v2h6v3h4v4h4v3h2v4h-3v-2h-5v-4h-6v-5h-9z"/>
 <path fill="#663027" d="M49 25h3v5h2v-2h3v7h-3v3h-6v2H34l5-6h8v-3h2z"/>
 <path fill="#49202a" d="M37 15h5v3h3v3h3v5h2v6h-2v4h-2v4h-4v3h-6z"/>
 </>}
 <g className="bhead">
 <g className="ears">
 <path fill="#211421" d="M2 19h10v8H5v-2H2zM40 19h10v6h-3v2h-7z"/>
 <path fill="#ed8c58" d="M4 21h5v4H6v-2H4zM43 21h5v2h-2v2h-3z"/>
 </g>
 <path fill="#291520" d="M8 16h2v-4h4V9h4V6h5V4h8v2h4v2h4v4h3v5h2v6h2v8h-2v4h-3v4h-6v2h-6v3h-7v-2h-6v-3h-5v-3H8v-4H6v-9h2z"/>
 <path fill="#693023" d="M10 16h4v-5h6V8h4V6h6v2h4v3h4v4h2v4h2v4h2v7h-3v5h-3v2h-5v2h-5v2h-5v-2h-6v-2h-4v-3h-3v-4H8v-6h2z"/>
 <path fill="#914022" d="M10 17h4v-6h6V8h5V6h5v2h4v3h4v4h2v4h2v5h-4v2h-3v-5h-4v-2h-3v3h-5v-2h-4v2h-4v2h-5z"/>
 <path fill="#482228" d="M11 23h5v-2h4v3h4v-3h5v-2h4v3h4v3h3v7h-3v4h-5v2H20v-2h-5v-3h-4zM9 31h2v-3h2v5H9zM38 34h4v-5h-2v3h-2z"/>
 <path fill="#ce622b" d="M13 14h3v-3h5V8h4V6h5v2h4v3h3v4h-4v-2h-4v2h-4v3h-4v-2h-4v3h-4z"/>
 <path fill="#f19746" d="M18 11h3V8h4V6h5v2h-3v2h-4v3h-5zM15 14h3v2h-3zM31 10h3v2h-3z"/>
 <path fill="#b8522e" d="M27 15h5v2h-2v2h-4zM36 16h3v4h-2zM10 23h2v3h-2z"/>
 {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(52 0) scale(-1 1)":undefined}>
 <path fill="#211422" d="M2 6h4v4h3v2h6v6h-2v2H7v-2H4v-3H2z"/>
 <path fill="#f7d195" d="M4 9h1v3h3v2h5v3H7v-2H4z"/>
 <path fill="#fff7cd" d="M4 9h1v3h3v2h5v1H6v-2H4z"/>
 <path fill="#d38e65" d="M7 16h6v2H7z"/>
 </g>)}
 <path fill="#db7450" d="M11 29h4v2h-4zM35 29h4v2h-4z"/>
 <g className={"eyepair "+eyes}>
 {[15,30].map(x=><g key={x} transform={"translate("+x+" 23)"}>
 <path fill="#170f1b" d="M1 0h4v1h1v5H5v1H1V6H0V1h1z"/>
 <path fill="#aa6338" d="M2 5h3v1H2z"/>
 <path className="gleam" fill="#fff9ef" d="M1 1h2v2H1zM4 4h1v1H4z"/>
 </g>)}
 </g>
 {eyes!=="open"&&<path fill="#1c101a" d="M15 26h6v2h-6zM30 26h6v2h-6z"/>}
 <g className="nose">
 <path fill="#261521" d="M19 28h12v2h3v2h2v5h-3v2h-3v1H20v-1h-3v-2h-2v-5h2v-2h2z"/>
 <path fill="#c67a51" d="M20 30h10v1h2v2h2v3h-3v2H19v-2h-2v-3h2v-2h1z"/>
 <path fill="#f2ad75" d="M20 30h10v1h2v2h2v2h-3v1H19v-1h-2v-2h2v-2h1z"/>
 <path fill="#43202a" d="M20 32h3v3h-3zM28 32h3v3h-3zM23 36h4v1h-4z"/>
 </g>
 </g></svg>
});

// Tiny inventory sprites share a palette with the landscape.
const ART={
 apple:["......d..gg.",".....dd.gg..","......dg....","..rrr.rrr...",".rhrrrrrrr..","rhhrrrrrrrs.","rhrrrrrrrrs.","rrrrrrrrrss.",".rrrrrrrrss.",".srrrrrrss..","..ssrrsss...","...ss.ss...."],
 berry:["....g..ggg..",".....gggg...","..ppp.gppp..",".phppppphpp.",".ppbpbbpppb.",".pppbpppbbb.","..bbpphppb..","...ppppppp..","...pppbppb..","....bppbb...",".....bbb...."],
 hay:["......y..y..","...y.yyy.y..","..y.yyw.yy..","...yyyyyy...","..yyyoyoyy..","...yyoyyy...",".ggggggggg..","...gggggg...", "..yoyyyyoy..",".yyyyoyyyyo.","oooooyooooo."],
 water:[".....w......",".....wa.....","....waa.....","....waaa....","...waaaab...","..wwaaaab...","..waaaaabb..",".awaaaaabb..",".awaaaabbb..",".aaaaabbbb..","..abbbbbb...","...bbbb....."],
 ball:["....yyy.....","..ywwggyy...",".yygwgggyy..",".yggwwgggg..","yggggwggggl.","ygggggwwggl.","yggggggwwwl.",".gwwgggggll.",".gwggggglll.","..wgggllll..","....llll...."],
 disc:["............","............","......aaaaa.","....aawwwwa.","..aawwbbbaa.",".awbbbaaaab.","aabaaaaabb..","aaaaabbbb...","bbbbbb......"],
 plush:[".dd....dd...","dooddddooD..","doyoooooyd..",".doDooDod...","..oooooo....","...dyyD.....",".ddooooodd..","doooyyyoooD.",".ddooooDdd..","..ooddoo....",".dooddood..."],
 puzzle:[".....gg.....","....gggg....",".....gg.....",".gggggggg...","..ggggggg...", "...gggggggg.", "..ggggggggg.",".gggggggg...",".llll..ll..."],
 rest:["....www.....","...wwy......","..wwy....y..",".wwyy...yyy.",".wyyy....y..",".yyyy.......",".yyyyy.....w","..yyyyyy..ww","..oyyyyyyyy.","...ooyyyyo..",".....ooo...."],
 pet:["............","..rr..rr....",".rhrrrrrr...","rhrrrrrrrs..","rrrrrrrrrs..",".rrrrrrss...","..rrrrss....","...rrss.....","....rs......"]
};
const PALETTE={d:"#94502e",D:"#432435",g:"#a9eb60",l:"#57954a",r:"#ff585c",s:"#ba384a",h:"#ffddbe",w:"#f6ffef",a:"#73dbff",b:"#4386ec",y:"#ffdb71",o:"#df9148",p:"#a092fa"};
const Sprite=memo(/** @param {{id:string}} p */ function Sprite({id}){
 return <svg viewBox="0 0 12 12" className="spr" aria-hidden="true" shapeRendering="crispEdges">
 {ART[id].map((row,y)=>[...row].map((k,x)=>k!=="."&&<rect key={x} x={x} y={y} width="1" height="1" fill={PALETTE[k]}/>))}
 </svg>
});

export default function Sanctuary({z,w,active,auto,setAuto,sky,changeSky,move,compact,shared}) {
 const face=useFace();
 const xp=shared&&face?face.growthPoints:w.xp;
 const level=shared&&face?face.phase:1+Math.floor(xp/100);
 const pct=shared&&face?progressToNextPhase(xp,level).percent:xp%100;
 const t=translate(z),[tray,setTray]=useState(""),[big,setBig]=useState(false);
 const s=w.stats,k=active?.key,sleep=k==="rest"||s[2]<5&&!active;
 const feel=sleep?t("Asleep","睡着了"):active?t("Happy","开心"):s[1]<35?t("Thirsty","口渴"):s[0]<40?t("Hungry","饿了"):s[2]<40?t("Sleepy","困了"):s[3]>85?t("Delighted","喜悦"):t("Content","满足");
 const choose=id=>{setTray("");move(id)};
 const Sky=sky==="rain"?CloudRain:sky==="snow"?Snowflake:Moon;
 useEffect(()=>{if(!big)return;const f=e=>{if(e.key==="Escape")setBig(false)};window.addEventListener("keydown",f);return ()=>window.removeEventListener("keydown",f)},[big]);
 return <section className={"habitat panel "+(big?"big ":"")+(compact?"compact":"")} aria-label={t("Sanctuary","栖息地")}>
 <div className={"scene "+(k||"")+(sleep?" sleep":"")} onPointerMove={e=>{
  if(e.pointerType!=="mouse")return;
  const b=e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--look",clamp((e.clientX-b.left)/b.width*2-1,-1,1)+"px");
 }}>
 <Scenery sky={sky}/>
 <div className="sceneTop">
 <button className="location" onClick={changeSky} title={t("Change scenery","切换天气")}><Sky size={16}/>{sky==="clear"?t("Twilight Valley","暮光谷"):sky==="rain"?t("Valley rain","山谷雨"):t("Valley snow","山谷雪")}</button>
 <button className="glass icon" onClick={()=>setBig(!big)} aria-label={big?t("Close expanded view","退出全屏"):t("Expand sanctuary","展开栖息地")}>{big?<Minimize2/>:<Maximize2/>}</button>
 </div>
 <div className="shadow"/>
 <button className="actor" aria-label={t("Pet Bison","摸摸野牛")} onClick={()=>choose("pet")}>
 <div className="bodyJoint" key={active?.id}><Fur eyes={sleep||active&&k!=="ball"&&k!=="disc"?"shut":"open"}/></div>
 {sleep&&<b className="zzz">Z z z</b>}
 {active&&<div key={"b"+active.id} className="gift"><Sprite id={k}/></div>}
 {active&&<div key={"s"+active.id} className="burst">{[0,1,2,3,4,5].map(i=><b key={i} style={{fontWeight:600,...{"--dx":(i%2?-1:1)*(55+i*11)+"px","--dy":-35-(i*37)%85+"px"}}}>{i%3?"✦":"♥"}</b>)}</div>}
 </button>
 <div className="sceneFoot">
 <div className="xp"><b>LV. {pad(level)}</b><span><i style={{width:pct+"%"}}/></span>{xp} XP</div>
 {active?.earned>0&&<span className="change">+{active.earned} XP</span>}</div>
 {tray&&<div className="tray">
 {(tray==="feed"?["apple","berry","hay"]:["ball","disc","plush","puzzle"]).map(id=><button key={id} onClick={()=>choose(id)}>
 <Sprite id={id}/>{t(...ITEMS[id])}<small>{shared?(tray==="feed"?t("Fullness +35","饱腹 +35"):t("Clarity +","专注 +")+ITEMS[id][2][4]):id==="apple"?t("Energy +16","精力 +16"):id==="berry"?t("Fullness +18","饱腹 +18"):id==="hay"?t("Fullness +24","饱腹 +24"):id==="puzzle"?t("Clarity +14","专注 +14"):t("Bond +","亲密 +")+ITEMS[id][2][3]}</small></button>)}
 <button className="icon" onClick={()=>setTray("")} aria-label={t("Close tray","收起")}><X/></button></div>}
 </div>
 <div className="care">
 <div className="space"><div className="row"><h2>Bison</h2><span className="mood">{feel}</span></div>
 <button className="autos" role="switch" aria-checked={auto} onClick={()=>setAuto(!auto)}>{t("Auto-care","自动照料")} <i/></button></div>
 <div className="meters">{VITALS.map(([I,en,cn,color],i)=><div className="meter" key={String(en)} style={{opacity:1,...{"--v":color}}}>
 <span><I size={16}/>{t(en,cn)}</span><div className="track"><i style={{width:s[i]+"%"}}/></div><b>{Math.round(s[i])}%</b></div>)}</div>
 <div className="items">{[["apple",t("Feed","喂食"),"feed"],["water",t("Water","喝水")],["ball",t("Play","玩耍"),"play"],["rest",t("Rest","休息")]].map(([id,label,menu])=>
 <button key={id} aria-expanded={menu?tray===menu:undefined} onClick={()=>menu?setTray(tray===menu?"":menu):choose(id)}><Sprite id={id}/>{label}</button>)}</div>
 </div>
 </section>
}

export { Fur };