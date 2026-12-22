import {bindSpine} from '@/lib/wall/state';
import {deviceTwin} from '@/lib/deviceTwin';
import {connectFabric} from '@/lib/fabric';
import {seedPolicy} from '@/lib/bison/privacy/firewallPolicy';
import {attachWatch} from '@/lib/bison/link/research';
import {useState,useSyncExternalStore,useEffect,useLayoutEffect} from 'react';
import {useAuth} from '@/lib/AuthContext';
import {queryClientInstance as client} from '@/lib/query-client';
import {bindFace, subscribeFace, getCachedFaceState,syncGrowth} from '@/lib/bison/face/faceEngine';
import {PHASE_CONFIG,GROWTH_THRESHOLDS, progressToNextPhase} from '@/lib/bison/face/faceConfig';
import {bindMirror} from '@/lib/bison/continuity/counterfactualEngine';
import {bisonSimulation as life} from '@/lib/bison/life/bisonSimulation';
import BisonFace, {MOOD_FOR_PHASE} from '@/components/toybox/BisonFace';

export function useFace(){
  return useSyncExternalStore(subscribeFace,getCachedFaceState);
}
export function useNeeds(){
  const [stats,set]=useState(()=>life.snapshot().stats);
  useEffect(()=>life.subscribe(({stats:current})=>set(prev=>Object.keys(current).every(k=>Math.round(prev[k])===Math.round(current[k]))?prev:current)),[]);
  return {energy:stats.energy,hunger:100-stats.hunger,hydration:100-stats.thirst,bond:stats.affection};
}
export function Mascot({busy=false,size=46}){
  const face=useFace();
  const [move,setMove]=useState(null);
  useEffect(()=>{
    let timer;
    function show(e){
      setMove({...e.detail,id:performance.now()});
      clearTimeout(timer);timer=setTimeout(()=>setMove(null),1350);
    }
    window.addEventListener('continuity:xp',show);
    return ()=>{window.removeEventListener('continuity:xp',show);clearTimeout(timer)};
  },[]);
  const mood=busy?'sideeye':move?({rest:'squint',play:'speed',water:'sweat'}[move.actionType]||'smug'):MOOD_FOR_PHASE[face?.phase]||'deadpan';
  return <span key={move?.id||'idle'} className="link-mascot" data-care={move?.actionType || (busy?'seek':'idle')} aria-hidden="true">
    <BisonFace mood={mood} size={size}/>{move&&<i>+{move.gain}</i>}
  </span>
}
export function Level(){
  const face=useFace();
  const {phase=1,growthPoints:xp=0}=face||{};
  const {next,percent}=progressToNextPhase(xp,phase);
  return <div className="link-level"><span>Lv. {phase} · {PHASE_CONFIG[phase].label}</span>
    <span className="link-track"><i style={{width:percent+'%'}}/></span>
    <span>{xp}{next?'/'+GROWTH_THRESHOLDS[next]:''} XP</span></div>
}
export default function Companion({children}){
  const {user}=useAuth();
  const [ready,setReady]=useState(false);
  const [level,setLevel]=useState(0);
  useLayoutEffect(()=>{
    seedPolicy(user?.privacy_policy);
    bindFace(user);bindMirror(user?.id || '');
    const disconnect=connectFabric(user);
    const closeSpine=bindSpine(user?.id,!user?.automation_disabled&&!user?.incident_mode&&user?.autonomy_enabled!==false);
    const stopTick=deviceTwin.startTick(user?.id,()=>{const s=life.snapshot().stats;return [100-s.hunger,100-s.thirst,s.energy,s.affection,65]});
    const stop=attachWatch(user?.id);
    setReady(true);
    return ()=>{
      stopTick();closeSpine();disconnect();stop();bindFace(null);bindMirror('');
      client.removeQueries({queryKey:['continuity-owned']});
      client.removeQueries({queryKey:['continuity-summary']});
    };
  },[user?.id]);
  useEffect(()=>{
    let timer;
    const refresh=()=>{
      document.documentElement.classList.toggle('continuity-hidden',document.hidden);
      if(!document.hidden)void syncGrowth();
    };
    function xp(event){
      const {detail}=event;
      if(!detail.evolved)return;
      setLevel(detail.level);
      life.celebrate(2700);
      clearTimeout(timer);timer=setTimeout(()=>setLevel(0),3200);
    }
    refresh();
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
    window.addEventListener('continuity:xp',xp);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',refresh);
      window.removeEventListener('online',refresh);
      window.removeEventListener('continuity:xp',xp);
    };
  },[]);
  return ready?<>{children}{level>0&&<div role="status" className="link-up"><Mascot size={36}/>Level {level} · {PHASE_CONFIG[level].label}</div>}</>:null;
}
