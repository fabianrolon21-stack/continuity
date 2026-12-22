import {ownedRows} from './records';
import {mirrorRows} from '../continuity/counterfactualEngine';
import {getCachedFaceState} from '../face/faceEngine';
import {bisonSimulation as life} from '../life/bisonSimulation';
import {webAnswer, safeTopic} from './research';
import {calculate,fmt,clean} from '@/components/studio/core';

const sources={
  Mirror:['Mirror','/mirror',x=>[x.note,x.chosenAction,...(x.predictedOutcomes||[]),x.actualOutcome]],
  JournalEntry:['Journal','/reflect?tab=journal',x=>[x.title,x.content,...(x.tags||[])]],
  CheckIn:['Check-in','/checkin',x=>['Mood '+x.mood+'/10','Energy '+x.energy+'/10','Sleep '+x.sleep_hours+' h',x.exercise_type,x.social_detail]],
  Relationship:['People','/reflect?tab=relationships',x=>[x.name,x.category,x.interaction_notes,...(x.perception_tags||[])]],
  SensoryLog:['Sensory','/reflect?tab=sensory',x=>[x.sense_type,x.data,x.emotion,x.context]],
  MemoryArchive:['Archives','/archives',x=>[x.title,x.category,x.description]],
  DecisionSimulation:['Decisions','/decisions',x=>[x.situation,x.recommended_action,x.observed_outcome]]
};
/** @type {[RegExp, string][]} */
const aliases=[
  [/\b(?:mirror|open loops?)\b|镜子|镜像/i,'Mirror'],
  [/\b(?:reflections?|reflect|journals?|diary)\b|反思|日记/i,'JournalEntry'],
  [/\b(?:check[ -]?ins?|moods?)\b|打卡/i,'CheckIn'],
  [/\b(?:relationships?|people)\b|人际/i,'Relationship'],
  [/\bsensory\b|感官/i,'SensoryLog'],
  [/\barchives?\b|档案/i,'MemoryArchive'],
  [/\b(?:decisions?|simulations?)\b|决定/i,'DecisionSimulation']
];
const nav={work:'/work',room:'/sanctuary',privacy:'/privacy',garden:'/garden',insights:'/insights',settings:'/settings',studio:'/bison-studio','for you':'/for-you',bison:'/bison',mirror:'/mirror',reflect:'/reflect',journal:'/journal','check-in':'/checkin',archives:'/archives',decisions:'/decisions',voice:'/voice',compression:'/compression-box',map:'/continuity'};
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[.!?,，。？！]+$/,'').trim();
const care={feed:'feed','feed bison':'feed','have an apple':'feed','eat an apple':'feed',play:'play','play ball':'play','catch the ball':'play','throw the ball':'play',rest:'rest','take a nap':'rest',water:'water','drink water':'water','give bison water':'water',pet:'pet','pet bison':'pet','喂食':'feed','玩球':'play','喝水':'water','休息':'rest'};
const privateNames=/\b(?:journal|mirror|reflections?|check[ -]?ins?|sensory|archives?|relationships?|secret chamber)\b|反思|日记|镜子|镜像|打卡/i;
export function parseCommand(text,prev=null){
  const s=normalize(text).replace(/^(?:(?:hey|hi|hello|ok|bison|please|can you|could you|would you|i want you to)[,\s]+)+/,'').trim();
  const go=s.match(/^(?:open|go to|take me to|show me the) (?:the |my )?(.+)$/);
  if(go && Object.hasOwn(nav,go[1]))return {go:nav[go[1]],name:go[1]};
  if(Object.hasOwn(care,s))return {care:care[s]};
  if(/^(?:stats|how are you|your level|what do you need|状态)$/.test(s))return {stats:true};
  if(/^(?:help me|what can you do|tools|commands|功能)$/.test(s))return {help:true};
  if(prev){
    if(/^(?:more|next|show more|next page|更多)$/.test(s))return {...prev,offset:prev.offset+3};
    const follow=/^(?:only|filter by|what about|how about|find|just) (.+)$/.exec(s);
    if(follow&&!privateNames.test(s))return {...prev,offset:0,query:follow[1]};
  }
  if(/\bsecret chamber\b|秘密空间/i.test(s))return {secret:true};
  const web=/^(?:search (?:the )?(?:web|internet|net)(?: for)?|web(?: search)?|look up online|online search|搜索网络|上网搜索)[ :：]+(.+)$/.exec(s);
  if(web && !privateNames.test(s))return {web:web[1]};
  const seeking=/^(?:search|look (?:up|in|through|at)|show|list|read|find|check|summari[sz]e|compare|review|what (?:did|have|do|is|was)|pull up|tell me|scan|go through|read back|get|my |latest |recent |last |any |搜索|查找|看看|查看|我的)/i.test(s);
  const tables=aliases.filter(([re])=>re.test(s)).map(([,id])=>String(id));
  if(/^(?:search|find|look up)(?: in)? (?:everything|all my notes|across the app|all sources)/.test(s))tables.splice(0,tables.length,...Object.keys(sources));
  if(tables.length && (seeking||web||aliases.some(([re])=>s.replace(re,'').trim()===''))){
    let query=s;
    for(const [re] of aliases)query=query.replace(re,' ');
    query=query.replace(/\b(?:search|me|show|from|for|through|list|look|review|find|read|summari[sz]e|up|check|the|in|this|on|about|my|our|entries|entry|did|do|i|what|how|is|was|have|say|tell|write|wrote|to|get|it|put|and|or|recent|latest|last|all|a|any|notes|everything|across|app|sources|open|please|web|internet|pull|compare|scan|yesterday|today|an|of|log|logged|back|with|at|saved|there|mention|that|anything|go|three|five)\b|搜索|查找|看看|查看|我的|关于|里的|有关|记录|[^\p{L}\p{N}\s-]/gu,' ').replace(/\s+/g,' ').trim();
    return {tables,query,offset:0,day:/\byesterday\b/.test(s)?1:/\btoday\b/.test(s)?0:null,open:s.includes('open loop')};
  }
  if(privateNames.test(s)&&/^(?:search|read|find|look|check|summari|show|review)/.test(s))return {help:true};
  const n=calculate(text);
  if(n!==null)return {math:n};
  return null;
}
const pref=id=>'continuity.rank.'+id;
export function weights(id){try{return JSON.parse(localStorage.getItem(pref(id))||'{}')||{}}catch{return {}}}
export function feedback(id,table,delta){
  if(!id)return false;
  try{
    const w=weights(id);
    if(!table)localStorage.removeItem(pref(id));
    else{
      w[table]=Math.min(4,Math.max(-4,(Number(w[table])||0)+delta));
      localStorage.setItem(pref(id),JSON.stringify(w));
    }
    return true;
  }catch{return false}
}
function dateDay(t){
  const d=new Date(t);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export async function searchOwn(id,cmd){
  if(!id)return {text:'Sign in to Continuity to search your own entries.'};
  const missing=[],terms=cmd.query.split(' ').filter(Boolean), ranks=weights(id);
  const filterDay=new Date();filterDay.setDate(filterDay.getDate()-Number(cmd.day));
  const results=await Promise.all(cmd.tables.map(async table=>{
    const [name,path,fields]=sources[table];
    try{
      const items=table==='Mirror'?mirrorRows(id):await ownedRows(id,table);
      return items.flatMap(row=>{
        const when=row.timestamp||row.date||row.created_date;
        const date=row.date||dateDay(when);
        if((cmd.open&&row.actualOutcome)||(cmd.day!==null&&date!==dateDay(filterDay)))return [];
        const text=[...new Set(fields(row).filter(Boolean))].join(' · ');
        const lower=normalize(text);
        let matches=terms.filter(v=>lower.includes(v));
        if(terms.length&&!matches.length)return [];
        const index=matches.length?Math.max(0,lower.indexOf(matches[0])-40):0;
        const link=path+(table==='MemoryArchive'?'?tab='+encodeURIComponent(row.category):'');
        const to=link+(link.includes('?')?'&':'?')+'entry='+encodeURIComponent(row.decisionId||row.id);
        const score=matches.length*10+(Number(ranks[table])||0)*0.15;
        return [{label:name+' · '+date,score,table,to,at:new Date(when).getTime(),excerpt:(index?'…':'')+clean(text.slice(index),175)+(text.length>index+175?'…':'')}];
      });
    }catch{missing.push(name);return []}
  }));
  const all=results.flat().sort((a,b)=>b.score-a.score||b.at-a.at);
  const links=all.slice(cmd.offset,cmd.offset+3);
  const names=cmd.tables.map(k=>sources[k][0]).join(' + ');
  const summary=links.length?'I found '+all.length+' '+(all.length===1?'match':'matches')+' in '+names+'.':
    cmd.offset?'That’s the end of these results.':missing.length===cmd.tables.length?'I couldn’t load those entries.':'No matches in '+names+' yet.';
  const note=missing.length?' Unavailable · '+missing.join(', ')+'. Try again when connected.':'';
  const empty=cmd.tables.map(k=>({label:'Open '+sources[k][0],to:sources[k][1]}));
  if(cmd.tables.includes('JournalEntry'))empty.push({label:'Write an entry',to:'/journal?new=1'});
  return {text:summary+note,links:links.length?links:empty,more:all.length>cmd.offset+3,
    caption:(navigator.onLine?'Private search':'Offline · Session')+' · '+(cmd.tables.length===1&&cmd.tables[0]==='Mirror'?'This device':'Up to 80 recent entries per online source')};
}
export async function answerCommand(id,c,signal){
  if(c.tables)return searchOwn(id,c);
  if(c.go)return {text:'Open '+c.name+' here.',links:[{label:'Go to '+c.name,to:c.go}]};
  if(c.web){
    if(!safeTopic(c.web))return {text:'Use a short public topic without private details.'};
    return webAnswer(c.web,signal);
  }
  if(c.secret)return {text:'Secret stays separate. You can review it yourself in Reflect.',links:[{label:'Open Secret',to:'/reflect?tab=secret'}]};
  if(c.math!==undefined)return {text:Number.isFinite(c.math)?fmt(c.math):'Check the numbers, parentheses or division by zero.'};
  if(c.care)life.handleInteraction(c.care,c.care);
  if(c.care||c.stats){
    const s=life.snapshot().stats;
    const face=getCachedFaceState();
    const reply={play:'Caught it! Let’s go again.',feed:'Crunch! That hit the spot.',water:'Thanks for the drink.',pet:'Right behind the ears!',rest:'Quick nap, then I’m back.'};
    return {text:(reply[c.care]||'Here’s how I’m doing.')+'\nLevel '+(face?.phase||1)+' · '+(face?.growthPoints||0)+' XP\nFed '+Math.round(100-s.hunger)+'% · Water '+Math.round(100-s.thirst)+'% · Energy '+Math.round(s.energy)+'% · Bond '+Math.round(s.affection)+'%',links:[{label:'Visit my room',to:'/sanctuary'}]};
  }
  return {text:'Try “search Mirror”, “search reflections about work”, “search everything for travel”, “show my check-ins”, “play ball” or “web solar power”. I can also calculate expressions offline.',links:[{label:'Follow a topic',to:'/work'},{label:'Care and decisions',to:'/bison-studio'}]};
}
