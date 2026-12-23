import {PACKAGES_33} from '@/components/studio/core'
import {consult} from './simulationEngine'
import {deviceTwin} from './deviceTwin'
export const extra=[
 ['EventBus & State Sync',0,[1,6,35],'Tab signals and the heartbeat.','状态同步','eventBus'],
 ['Device Twin Simulator',2,[4,18,34],'Advance a virtual device and restore snapshots.','设备模拟','deviceTwin'],
 ['Tool Forge & Runtime Sandbox',2,[9,29,31],'Build versioned local calculations in a worker.','工具工坊','toolForge'],
 ['Artifact Ingestion Vault',1,[8,19,36],'Index local files and pack a ZIP.','本地档案','artifactVault'],
 ['Local Semantic Graph',2,[13,14,19],'Rank words, dates and two levels of links.','本地关系图','semanticGraph'],
 ['Multi-Agent Council',3,[2,18,22,27],'Five viewpoints on one forecast.','五方评议','council'],
 ['Loop Governor & Cost Watchdog',4,[6,30,31],'Limit steps, calls and wait time.','循环保护','loopGovernor'],
 ['DeviceBridge & Local P2P',4,[33,35],'Pair through an explicit browser gesture.','设备连接','deviceBridge'],
 ['Offline Outbox & PWA Sync',0,[6,8,34],'Retry approved app saves by request ID.','离线同步','pwaSync'],
 ['Commons & Free-Tier Allocator',4,[6,8,23,29,34,35,40,41],'Review resource budgets and consent.','公共资源','commonsAllocator']
].map(([name,group,links,en,zh,runtimeHook],i)=>({id:i+34,name,links,en,zh,group,runtimeHook}))
const hooks='stateInterpreter strategyRank selfModel needsTick survivalGuard computeMode selfReflection continuityArchive capabilityRegistry sovereignOverride identitySeal embodiedCognition knowledgeGraph contextInjector affectClassifier neuroKB ethicsPathway continuityForecasting synthesis bondManager exoskeleton masterEngine resourceEngine mathLang entropy finLegalSim negotiationSim safetySuite actionBroker reflectiveCapture sanitizer constitutionalKernel networkCrypto'.split(' ')
export const packages:any[]=[...PACKAGES_33.map((p,i)=>({...p,group:Math.min(4,p.group),runtimeHook:hooks[i]})),...extra]
export const PackageRuntime={
 index:()=>packages.map(p=>({entity:'Package',id:String(p.id),fields:{name:p.name,description:p.en,links:p.links.map(n=>'Package:'+n)}})),
 run(id:number,context:any){
  const pkg=packages[id-1]
  if(!pkg)throw Error('Unknown package')
  if(id===35)return structuredClone(deviceTwin.state)
  if(id===39&&context.result)return consult(context.result)
  const handler=context[pkg.runtimeHook]
  return typeof handler==='function'?handler():{name:pkg.name,description:pkg.en,links:pkg.links}
 }
}
