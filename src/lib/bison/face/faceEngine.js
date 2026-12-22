import {inBubble} from '@/lib/containment';
// ═══════════════════════════════════════════════
// BISON FACE ENGINE
// Deterministic progression state. Persisted on the user record.
// Face never replaces Bison's cognition, memory, or safety layers —
// it only records interactions and tells the response generator how
// much of the existing Bison to present.
// ═══════════════════════════════════════════════

import { base44 } from '@/api/base44Client';
import { GROWTH_VALUES, PHASE_CONFIG, FACE_ANIMATIONS, phaseForGrowth } from './faceConfig';

let cache = null;

function blankState(eggColor) {
  const now = Date.now();
  return {
    eggColor,
    phase: 1,
    growthPoints: 0,
    sfxEnabled: true,
    sfxPreferenceSet: false,
    totalInteractions: 0,
    totalFeeds: 0,
    totalPlaySessions: 0,
    totalConversations: 0,
    firstInteractionTimestamp: now,
    lastInteractionTimestamp: now,
    unlockedFeatures: [...PHASE_CONFIG[1].unlockedFeatures],
  };
}

// Keep one account-bound snapshot, even before a color is chosen. Only numerical
// progress and appearance live here. Save coalesced writes in order after reconnect.
let owner = '', pending=false, writing=false, timer;
const listeners = new Set();
const key=id=>'continuity.face.v2.'+id;
function emit(){listeners.forEach(fn=>fn());}
export function subscribeFace(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
export function getCachedFaceState(){return cache}
function normalized(state) {
  const growthPoints = Math.max(0,Math.floor(Number(state?.growthPoints)||0));
  const phase = phaseForGrowth(growthPoints);
  const features = new Set();
  for(let i=1;i<=phase;i++) PHASE_CONFIG[i].unlockedFeatures.forEach(f=>features.add(f));
  return {...blankState(null),...state,phase,growthPoints,unlockedFeatures:[...features]};
}
export function bindFace(user){
  if(owner === (user?.id || ''))return;
  owner=user?.id || '';
  clearTimeout(timer);
  pending=false; cache=null;
  if(owner){
    let saved;
    try {saved=JSON.parse(localStorage.getItem(key(owner))||'null')}catch{}
    cache=normalized(user.bison_face);
    if(saved && saved.growthPoints >= cache.growthPoints){
      cache=normalized(saved);
      pending=true;
      schedule();
    }
  }
  emit();
}
function schedule(){
  clearTimeout(timer);
  if(owner && pending && navigator.onLine)timer=setTimeout(syncGrowth,1000);
}
export async function syncGrowth(){
  if(inBubble())return;
  if(!owner || !pending || writing || !navigator.onLine)return;
  const id=owner, next=cache;
  writing=true;
  try {
    const me=await base44.auth.me();
    if(me?.id!==id || id!==owner || next!==cache)return;
    if(me.bison_face?.growthPoints > next.growthPoints){
      cache=normalized(me.bison_face);
      emit();
    }else{
      await base44.auth.updateMe({bison_face:next});
      if(id!==owner || next!==cache) return;
    }
    pending=false;
    try{localStorage.removeItem(key(id))}catch{}
  }catch{ /* Retry on resume, next action or reconnect. */ }
  finally{writing=false;if(next!==cache)schedule();}
}
export async function loadFaceState(){ return cache }
function persist(state){
  cache = state;
  if(owner){
    pending=true;
    try{localStorage.setItem(key(owner),JSON.stringify(state))}catch{}
    schedule();
  }
  emit();
  return state;
}
export async function selectEgg(eggColor){
  if(cache?.eggColor)return cache;
  return persist({...cache || blankState(eggColor),eggColor});
}

export async function setSfxEnabled(enabled) {
  const state = cache;
  if (!state) return null;
  return persist({ ...state, sfxEnabled: !!enabled, sfxPreferenceSet: true });
}

// Records an interaction, awards growth, and evolves the phase idempotently.
// Returns { state, evolved, fromPhase, animation }.
export async function interact(actionType) {
  const state = cache;
  if (!state) return null;
  const gain = GROWTH_VALUES[actionType] || 0;
  const growthPoints = state.growthPoints + gain;
  const fromPhase = state.phase;
  const nextPhase = Math.max(fromPhase, phaseForGrowth(growthPoints)); // never regresses

  const unlockedFeatures = [...state.unlockedFeatures];
  for (let p = fromPhase + 1; p <= nextPhase; p++) {
    for (const f of PHASE_CONFIG[p].unlockedFeatures) {
      if (!unlockedFeatures.includes(f)) unlockedFeatures.push(f);
    }
  }

  const next = {
    ...state,
    growthPoints,
    phase: nextPhase,
    unlockedFeatures,
    totalInteractions: state.totalInteractions + 1,
    totalFeeds: state.totalFeeds + (actionType === 'feed' ? 1 : 0),
    totalPlaySessions: state.totalPlaySessions + (actionType === 'play' ? 1 : 0),
    totalConversations: state.totalConversations + (actionType === 'talk' ? 1 : 0),
    lastInteractionTimestamp: Date.now(),
  };
  persist(next);
  if (typeof window!=='undefined')window.dispatchEvent(new CustomEvent('continuity:xp',{detail:{actionType,gain,level:nextPhase,evolved:nextPhase>fromPhase}}));

  const evolved = nextPhase > fromPhase;
  return {
    state: next,
    evolved,
    fromPhase,
    animation: evolved ? FACE_ANIMATIONS[`phase${nextPhase}`] : FACE_ANIMATIONS[actionType] || null,
  };
}

// Presentation context for the existing response generator.
// Face describes HOW to present; Bison's cognition still decides WHAT to say.
export function buildFaceContextString(state) {
  if (!state) return null;
  const cfg = PHASE_CONFIG[state.phase];
  return `BISON FACE — DEVELOPMENTAL PRESENTATION:
Phase ${state.phase} of 5 (${cfg.label}) · style: ${cfg.presentationStyle} · growth ${state.growthPoints}
Unlocked: ${state.unlockedFeatures.join(', ')}
Presentation guidance: ${cfg.guidance}
This is a progression/presentation layer only. It shapes tone, length and how much structured reasoning you show — it never changes your safety limits, privacy boundaries, advisory-only financial stance, or the user's authority. Never claim you rewrote your own code, retrained yourself, or became conscious; if you changed, it is because of what you have been told, stored configuration, unlocked features, or a software update.`;
}