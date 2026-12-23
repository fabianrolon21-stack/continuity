import {runContinuityForecast} from './simulationEngine'

export interface ProposedResourceAction {
 type:'local_idle'|'public_open'|'user_token_tier'|'opt_in_mesh'|'knowledge_ingest'|'funded'|'internal'
 target:string
 purpose:string
 estimatedCost:number
 dataVolumeMB:number
 usesUserToken:boolean
 agentAllowed:boolean
 jurisdictionAllowed:boolean
}
export interface ButterflyDecision {
 allow:boolean
 mode:'allow'|'sandbox_only'|'block'
 reason:string
 riskScore:number
 butterflyScore:number
 safeAlternative:string
 stamp:string
 branchSummary:string
 branches:number[]
 trialsRun:number
}
const round=(x:number)=>Math.min(10,Math.round(x*10)/10)
export function runButterflyGate(a:ProposedResourceAction):ButterflyDecision{
 // Shared shocks over the same 600 trials. Scores are conservative policy weights, not odds of harm.
 const branchLabels=['Use the resource','Leave it idle','Use a smaller local slice','Cascade of costs and lost privacy'].map((label,i)=>({id:'ABCD'[i],label}))
 const sim=runContinuityForecast({scenario:'Resource review '+a.type+' '+a.target.slice(0,80),branchLabels,latestMood:6,latestEnergy:7,relationshipTrustAvg:7,stressBaseline:3,urgency:2})
 const worst=sim.branches[3].deltas
 const invalid=![a.estimatedCost,a.dataVolumeMB].every(n=>Number.isFinite(n)&&n>=0)
 const external=!['internal','local_idle'].includes(a.type)
 const butterflyScore=round((worst.risk+Math.max(0,worst.stress))*.41+(external?1:0)+(invalid?5:Math.min(4,a.estimatedCost/5+a.dataVolumeMB*.5)))
 const riskScore=round(butterflyScore+Number(a.usesUserToken)+Number(a.type==='funded'))
 const blocked=!a.agentAllowed?'Automation is unavailable for this source.':!a.jurisdictionAllowed?'Location or privacy rules keep this on device.':invalid?'Invalid cost or payload.':''
 const mode=blocked?'block':riskScore>=7?'sandbox_only':'allow'
 const safeAlternative='Branch C · use a smaller local calculation or a cached result.'
 const branches=sim.branches.map(b=>b.wins)
 return {allow:mode==='allow',mode,reason:blocked||(mode==='allow'?'Within the risk limit.':'High second-order cost. Preview only.'),riskScore:blocked?Math.max(8,riskScore):riskScore,butterflyScore,safeAlternative,stamp:blocked?'微妙':mode==='allow'?'稳住':'大脑宕机',trialsRun:sim.trialsRun,branches,
 branchSummary:branchLabels.map(({id,label},i)=>id+' '+label+' · '+branches[i]).join(' / ')}
}
