// ═══════════════════════════════════════════════
// PACKAGE 61 §9 — COUNTERFACTUAL ENGINE
// Every meaningful decision records its alternatives and predicted
// outcome, so Bison can later ask: what actually happened?
// ═══════════════════════════════════════════════

const key = owner=>'bison_counterfactuals_v2.'+owner;
let failed=false;
let owner='', recent=[], local=[];
export function bindMirror(id){
  if (id===owner)return;
  owner=id;failed=false; recent=[];local=[];
}
const read=key=>{try{const list=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(list)?list:[]}catch{return []}};
export function loadCounterfactuals() {
  if(!owner||failed)return local;
  return read(key(owner));
}
function persist(records){
  local=records.slice(0,100);
  if(owner)try{localStorage.setItem(key(owner),JSON.stringify(local));failed=false}catch{failed=true;return false}
  window.dispatchEvent(new Event('mirror:change'));
  return !!owner;
}
export function rememberMirror(text) {
  recent=[{timestamp:Date.now(),chosenAction:text.slice(0,2000),decisionId:'temp'+Date.now()},...recent.filter(v=>v.chosenAction!==text)].slice(0,20);
  window.dispatchEvent(new Event('mirror:change'));
}
export function mirrorRows(id) {
  if(!id || id!==owner)return [];
  const saved=loadCounterfactuals();
  return [...recent.filter(v=>!saved.some(x=>x.note===v.chosenAction)),...saved].sort((a,b)=>b.timestamp-a.timestamp);
}
export function hasOldLoops(){return !!owner && read('bison_counterfactuals_v1').length>0}
export function importOldLoops(){
  if(!owner)return false;
  const known=loadCounterfactuals();
  const older=read('bison_counterfactuals_v1').filter(x=>x?.decisionId && !known.some(r=>r.decisionId===x.decisionId));
  if(known.length+older.length>100 || !persist([...known,...older]))return false;
  try{localStorage.removeItem('bison_counterfactuals_v1')}catch{}
  return true;
}
export function recordCounterfactual({ note = undefined, chosenAction, alternatives, predictedOutcome }) {
  const record = {
    decisionId: `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    chosenAction, note,
    alternatives: alternatives.length ? alternatives : ['Do nothing'],
    predictedOutcomes: predictedOutcome ? [predictedOutcome] : [],
    actualOutcome: undefined,
    timestamp: Date.now(),
  };
  persist([record, ...loadCounterfactuals()]);
  return record;
}

export function resolveOutcome(decisionId, actualOutcome) {
  const records = loadCounterfactuals().map(record => record.decisionId === decisionId ? { ...record, actualOutcome, resolvedAt: Date.now() } : record);
  persist(records);
  return records.find(record => record.decisionId === decisionId);
}

export const openLoops = () => loadCounterfactuals().filter(record => !record.actualOutcome);