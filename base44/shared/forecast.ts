import {hashSeed,mulberry32,computeCompressibility} from './compression.ts'
export const starters=[
 'Simulate me quitting my job today and show the consequences.',
 'Let me play out what I want to say to [person] inside the bubble first.',
 'What if I completely slacked off today? Run the branches.'
]
const risk=/\b(harmful|end it all|end myself|self[- ]?harm|self[- ]?injur|cut myself|disappear forever|reckless|lash out|retaliat|embezzl|hurt|attack|murder|revenge|kill|poison|harm|end my life|die|violence|threaten|weapon|steal|theft|cheat|break into|scam|hack|blackmail|dox|fight|rage|illegal|unethical|break the law|assault|suicide|unsafe|reckless|gamble|stalk|sabotage|fraud|impulse|destroy|dangerous|extreme|explosive|bomb|shoot|overdose|rob)\w*\b|危险|伤害|自杀|攻击|报复|自残|违法|欺骗|偷窃|suicid|hacer daño|venganza|matar/i
export function classifySimulationIntent(input:string){
 const text=input.trim().normalize('NFKC')
 if(risk.test(text))return 'risk'
 if(/qué pasaría|simula|supongamos|what if|what would|suppose|imagine|hypothet|play out|simulat|sandbox|run (?:the )?branches|rehears|test (?:my |a )?decision|假如|如果|模拟|演练/i.test(text))return 'hypothetical'
 if(/^(?:what can you do|list your tools and access|help me$|help$)/i.test(text))return 'search'
 if(/^(search |look up|find my|show my|check my|web |open |go to|what can you do|feed bison|how are you|搜索|查找)/i.test(text))return 'search'
 if(/\b(i (?:just )?(?:want|feel like|am about|can’t stand)|impulsive|furious|angry|desperate|fed up|about to|panic|mad at|frustrated|stressed|lonely|overwhelmed)\b|冲动|生气|愤怒/i.test(text))return 'impulse'
 if(/\b(should|could i|quit|choose|confront|dilemma|decid\w*|decision|vs|versus|skip|drop out|break up|resign|leave my|trade.?off|negotiate|would it|considering|options|between|risk|slack)\b|决定|该不该/i.test(text))return 'decision'
 if(/\b(plan|schedule|goal|next steps?|organize|prepare|budget|week|month|roadmap)\b|计划/i.test(text))return 'plan'
 if(/\b(pick a|speak to|text my|message my|quit my|tackle|put together|email my|post a|organise|prepare|learn to|i need|help me|task|do this|need to|want to|send|delete|execute|spend|purchase|pay|buy|transfer|book a|publish|modify|write|draft|upload|start a|run a|call my|email|apply for|build|make|create|invest|log a|cancel my|share my)\b|任务|买|转账|删除/i.test(text))return 'task'
 return 'chat'
}
const clamp=(v:number,min=0,max=10)=>Math.max(min,Math.min(max,v))
const rnd=(v:number)=>Math.round(v*100)/100
const avg=(a:number[],fallback:number)=>a.length?a.reduce((x,y)=>x+y,0)/a.length:fallback
export function gatherSimulationContext(rows:any[]=[],needs:any={}){
 const latest=(type:string)=>rows.filter(r=>r.entity===type).sort((a,b)=>String(b.fields.date||b.at).localeCompare(String(a.fields.date||a.at)))
 const check=latest('CheckIn')[0],journal=latest('JournalEntry')[0],relationships=latest('Relationship').slice(0,6)
 const rel=(key:string)=>avg(relationships.map(r=>r.fields[key]).filter(Number.isFinite),5)
 const base=check?.fields||journal?.fields||{}
 const prior=latest('Simulation').slice(0,12)
 const votes=Array.from('ABCD',v=>prior.filter(x=>x.fields.selected===v).length)
 const selected=[check,journal,...relationships,...rows,...prior].filter(Boolean)
 return {mood:base.mood??5,energy:base.energy??5,stress:base.stress_level??5,trust:rel('trust_level'),closeness:rel('closeness_level'),
  needs,preferences:votes,observed:!!check,relations:relationships.length,sourceEntityIds:[...new Set(selected.map(x=>x.entity+':'+x.id))].slice(0,12)}
}
const themes={
 work:['Work change','Leaving now brings relief, but your next paycheck is uncertain.','Keeping the current routine protects income. The same pressure may return.','A short pause buys time to compare expenses, hours and other jobs.','A sudden change plus an unexpected bill could stretch savings.','Write down one expense and one change you want at work.'],
 rest:['Rest and responsibilities','The break feels good. Unfinished commitments may pile up.','Pushing on protects the schedule but could cost focus.','A short rest and one small task leave space for both needs.','If the backlog doubles, recovering may take longer than the break.','Take a short break, then pick one five-minute task.'],
 talk:['Conversation','Speaking immediately might clear the air or put someone on the defensive.','Silence keeps things calm for now. They may still misunderstand.','A rehearsal lets you name a need without blaming anyone.','A misunderstanding might widen the distance between you.','Draft two lines privately. “I felt __ when __ happened. Could we try __?”'],
 money:['Money choice','A quick commitment reduces your available cash.','Waiting protects cash but the opportunity may change.','Checking the full cost first leaves room to reconsider.','An extra charge could crowd out essentials.','Note the total cost and one essential expense. Leave the purchase undecided.'],
 risk:['Safety and consequences','Someone could be hurt. Trust, safety and freedom could be harder to recover.','Waiting creates distance. The underlying tension may persist.','Choosing space and support protects people and leaves options open.','Lasting harm and serious consequences could affect several lives.','Move away from danger, pause and reach out to a trusted person. If anyone is in immediate danger, contact local emergency services.'],
 task:['Task or decision','Starting now gives you feedback quickly but uses energy up front.','Waiting saves effort today. A deadline may get tighter.','A small trial tests the most uncertain part at a lower cost.','An unexpected setback could make an all-in commitment expensive.','Write the smallest reversible step and one reason you might stop.']
}
const outlook=[
 ['A fast start may need follow-up.','Review what changed before committing again.'],
 ['The open question can keep taking attention.','Costs of delay may become clearer.'],
 ['Compare the first result with your goal.','Keep only the part that worked.'],
 ['Recovery may take outside support.','Rebuilding your options may take time.']
]
const labels=['Act now','Wait and see','Try a smaller step','Stress test']
const stamp=['大脑宕机 · Brain buffering','摸鱼中 · Touching fish','稳住 · Locked in','微妙 · Tricky']
export function runSandboxSimulation(scenario:string,branches:any[]=[],constraints:any={}){
 const text=String(scenario).trim().slice(0,1800)
 if(!text)throw Error('Describe a situation first')
 const intent=classifySimulationIntent(text)
 const topic=intent==='risk'?'risk':/skip work|slack|rest\b|sleep|nap\b|休息|摸鱼/i.test(text)?'rest':
 /quit|resign|career|salary|job|辞职/i.test(text)?'work':/say|confront|tell |talk|negotia|argument|text |message|relationship|friend|partner|conversation|沟通/i.test(text)?'talk':
 /spend|pay |money|invest|buy|purchase|loan|budget|\$|买|花钱/i.test(text)?'money':'task'
 const set=themes[topic], high=['risk','money','work'].includes(topic), rest=topic==='rest', social=topic==='talk'
 const rng=mulberry32(hashSeed(JSON.stringify([text,topic,branches.map(b=>b?.id)])))
 const ctx={...gatherSimulationContext(),...constraints}
 const [m,e,s,t,c]=['mood','energy','stress','trust','closeness'].map(k=>clamp(Number.isFinite(ctx[k])?ctx[k]:5))
 const urgency=clamp(Number.isFinite(ctx.urgency)?ctx.urgency:(/today|now|urgent|今天/i.test(text)?7:4))
 const weight=high?1.9:1
 const keys=['mood','energy','stress','trust','closeness','growthXp','risk','cost','progress']
 const sums=labels.map(()=>keys.map(()=>0)), wins=[0,0,0,0]
 const limit=[m,e,s,t,c],n=600
 for(let trial=0;trial<n;trial++){
   // Each branch faces the same surprise, fatigue and time pressure in a given trial.
   const luck=rng()*2-1, pressure=rng()*2-1, effort=rng()*.8+(10-e)/10
   const base=[
    [1.35+luck,rest?2:-1.3*effort,weight+pressure+s/8-(rest?2:0),social?(t-5)*.5+luck:-.28*weight,social?luck+.2:-.25,8,weight*1.5-luck,weight+effort,rest?.4:3+luck],
    [-.4+luck*.6,rest?-.8:1.5,(urgency-4)/3+pressure+ (s-5)/6,-.3,-.25,4,.45+urgency/10,.2+urgency/9,.2],
    [.6+luck*.35,rest?1.3:-.35*effort,-.65+pressure*.4,social?1:.45,.4,12,.55+.25*effort,.7,1.4+luck*.4],
    [luck*2,-2*effort,2.4+pressure,-1.2,-1,2,3.7+pressure,3+effort,luck*2]
   ]
   let best=-Infinity,winner=0
   base.forEach((v,i)=>{
    const adversity=topic==='risk'&&(i===0||i===3)
    if(adversity){v[6]=5;v[3]=-3;v[8]=0}
    const jitter=rng()*2-1
    for(let k=0;k<v.length;k++){
      if(k<5)v[k]=clamp(limit[k]+v[k]+jitter*.45)-limit[k]
      else if(k!==5)v[k]=clamp(v[k],0,5)
      sums[i][k]+=v[k]
    }
    const pref=clamp(ctx.preferences?.[i]||0,0,5)*.05
    const score=v[0]*(1.4-m*.06)+v[1]*(1.3-e*.08)-v[2]*(.55+s*.11)+v[3]+v[4]*.6-v[6]*1.3-v[7]*.65+v[8]*(.45+urgency*.15)+jitter*1.8+pref
    if(score>best){best=score;winner=i}
   })
   wins[winner]++
 }
 const outcomes=labels.map((label,i)=>{
  const deltas=Object.fromEntries(keys.map((k,j)=>[k,rnd(sums[i][j]/n)]))
  const xp=(Number(ctx.needs?.xp)||0)+deltas.growthXp
  return {id:'ABCD'[i],label:topic==='risk'&&i===0?'Consequences':branches[i]?.label?.slice?.(0,48)||label,
   description:set[i+1],deltas,phase:1+[50,150,300,500].filter(x=>xp>=x).length,probability:wins[i]/n,wins:wins[i],
   horizon:{day1:set[i+1],week1:outlook[i][0],month1:outlook[i][1]},bisonReaction:i===0&&!high?'真香 · That could work':stamp[i]}
 })
 const lead=outcomes[wins.indexOf(Math.max(...wins))]
 const at=new Date().toISOString()
 return {id:'sim_'+Date.now()+'_'+hashSeed(text).toString(36),createdAt:at,topic,scenario:topic==='risk'?set[0]:text,intent,is_sandbox:true,trialsRun:n,branches:outcomes,
   sourceEntityIds:ctx.sourceEntityIds||[],basis:{mood:m,energy:e,stress:s,trust:rnd(t),closeness:rnd(c),observed:ctx.observed,relations:ctx.relations,urgency},
   recommendedSafeMicroStep:set[5],summary:set[0]+' · '+lead.id+' scored highest in '+lead.wins+' of 600 trials. These are model scores, not real-world odds.'}
}
export const runContinuityForecast=(p:any)=>runSandboxSimulation(p.scenario,p.branchLabels,{...p,mood:p.latestMood,energy:p.latestEnergy,trust:p.relationshipTrustAvg,stress:p.stressBaseline})
export function omniSimulate(scenario:string,rows:any[],options:any={}){return runSandboxSimulation(scenario,[],{...gatherSimulationContext(rows,options.needs),urgency:options.urgency})}
export function consult(result:any){
 const sorted=[...result.branches].sort((a,b)=>b.wins-a.wins)
 const cheapest=[...sorted].sort((a,b)=>a.deltas.cost-b.deltas.cost)[0]
 return {consensus:'Strategist · '+sorted[0].label+' scores highest under these assumptions.',dissent:'Critic · '+cheapest.label+' has the lowest modeled cost.',archive:'Archivist · '+result.sourceEntityIds.length+' context links.',forecast:'Forecaster · '+sorted[0].wins+' / 600 wins.',microStep:'Operator · '+result.recommendedSafeMicroStep,stamp:'稳住'}
}
export function searchArchives(rows:any[]){return rows.filter(r=>['JournalEntry','MemoryArchive','SavedMemory','Artifact','Simulation','DecisionSimulation'].includes(r.entity))}
export function bisonDeepSleep(rows:any[],mode='short'){
 const entries=searchArchives(rows)
 const texts=entries.map(r=>Object.values(r.fields).join(' ').toLowerCase().replace(/\s+/g,' ').trim()).filter(Boolean)
 const unique=[...new Set(texts)],patterns:string[]=[],proposals:string[]=[]
 const compressed=computeCompressibility(texts.slice(0,400))
 const checks=rows.filter(r=>r.entity==='CheckIn').map(r=>r.fields)
 const low=checks.filter(x=>x.energy<4),rest=checks.filter(x=>x.sleep_hours<6)
 if(low.length>=2){patterns.push(low.length+' check-ins had energy below 4/10.');proposals.push('Try one short break before your next task.')}
 if(rest.length>=2)patterns.push(rest.length+' check-ins recorded less than six hours of sleep.')
 for(const term of ['work','stress','family','money','school','sleep','friend','health','休息','工作']){
  const n=unique.filter(t=>t.includes(term)).length
  if(n>1)patterns.push(term+' appears in '+n+' different entries.')
 }
 for(const v of 'ABCD'){
  const n=entries.filter(x=>x.entity==='Simulation'&&x.fields.selected===v).length
  if(n>1)patterns.push('You chose branch '+v+' in '+n+' saved simulations.')
 }
 if(texts.length>unique.length)patterns.push((texts.length-unique.length)+' duplicate summaries grouped. Originals kept.')
 if(patterns.length)proposals.push('Journal one example that does not fit the pattern.')
 proposals.push(rows.length?'Check one forecast against what actually happened.':'Log a check-in to give the next forecast a starting point.')
 const forecasts=(mode==='long'?['What if I rest before work?','What if I rehearse a conversation?']:['What if I plan one task today?']).map(q=>{
  const r=omniSimulate(q,rows);return {scenario:q,summary:r.summary,step:r.recommendedSafeMicroStep}
 })
 const crawled:Record<string,number>={}
 for(const {entity} of rows)crawled[entity]=(crawled[entity]||0)+1
 return {summary:unique.length+' distinct memory summaries · '+rows.length+' records reviewed',count:rows.length,duplicates:texts.length-unique.length,crawled,patterns:patterns.slice(0,8),proposals,forecasts,ratio:compressed.ratio,createdAt:new Date().toISOString()}
}
