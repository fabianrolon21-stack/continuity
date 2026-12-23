// Schema snapshot. New tables default to closed until their fields have been reviewed.
const definitions:Record<string,string[]>={
 // Device-only research and calibration records never enter agent search.
 "ComputeGrant": ["","source"],
 "ComputeLedgerEntry": ["","source"],
 "ButterflyLedger": ["","source"],
 "CommonsResource": ["","name"],
 "MeshNode": ["","label"],
 "ComputeJob": ["","kind"],
 "ClarityBrief": ["","threadId"],
 "AgentEvent": ["","type"],
 "Tool": ["","name"],
 "Thread": ["","title"],
 "Observation": ["","order"],
 "Dataset": ["","source"],
 "BaselineSpec": ["","kind"],
 "ScaleSpec": ["","levels"],
 "CandidateModel": ["","family"],
 "FrozenModel": ["","datasetId"],
 "Prediction": ["","modelId"],
 "Score": ["","modelId"],
 "ScalePoint": ["","sweepId"],
 "WallReport": ["","datasetId"],
 "Insight": ["","title"],
 "Decision": ["","title"],
 "SealedPrediction": ["","decisionId"],
 "Autopsy": ["","decisionId"],
 "ThresholdRule": ["","condition"],
 "CalibrationPoint": ["","bucket"],
 "ShadowSnapshot": ["","at"],
 "ShadowTwin": ["","version"],
 "ShadowRun": ["","kind"],
 "AgentChannel": ["","kind"],
 "AgentExchange": ["","fromAgentId"],
 "PredictionBattle": ["","sealedPredictionId"],

 "AuditLog": [
  "action result",
  "timestamp action actor_role result"
 ],
 "AutonomousAction": [
  "type parameter_key",
  "type justification"
 ],
 "AwarenessItem": [
  "type source summary",
  "type summary"
 ],
 "BisonActivity": [
  "type title task_id goal_id",
  "type title"
 ],
 "BisonCapabilityAudit": [
  "capability_id task_id stage",
  "capability_id stage"
 ],
 "BisonGoal": [
  "title description priority status",
  "title status"
 ],
 "BisonMessage": [
  "role text intent domain",
  "role text"
 ],
 "BisonPermissionProfile": [
  "",
  "profile"
 ],
 "BisonTask": [
  "title description capability_id goal_id priority status result",
  "title capability_id status"
 ],
 "Channel": [
  "name description theme",
  "name"
 ],
 "ChannelMessage": [
  "text author_display_name",
  "channel_id text"
 ],
 "CheckIn": [
  "date mood energy sleep_hours stress_level focus_level steps",
  "date"
 ],
 "CommunicationCorpus": [
  "source_type is_analyzed",
  "text source_type"
 ],
 "CommunicationDraft": [
  "review_status",
  "context generated_text"
 ],
 "CommunicationFingerprint": [
  "sample_count",
  ""
 ],
 "CommunityProfile": [
  "display_name",
  "display_name"
 ],
 "CommunityShareConsent": [
  "revoked",
  "trusted_account data_categories"
 ],
 "CommunitySharePackage": [
  "delivered",
  "trusted_account payload"
 ],
 "CompanionPresence": [
  "current_behavior mood energy context_note",
  "current_behavior"
 ],
 "ComputeTask": [
  "task_id status",
  "task_id task_type status"
 ],
 "DataSharingConsent": [
  "",
  "category"
 ],
 "DecisionSimulation": [
  "situation recommended_action risk_score observed_outcome",
  "situation"
 ],
 "DendriticScan": [
  "situation primary_system",
  "situation"
 ],
 "DevelopmentProposal": [
  "title summary status",
  "title summary"
 ],
 "EthicalAssessment": [
  "dimension date notes",
  "dimension"
 ],
 "ExternalRequestLog": [
  "channel status",
  "destination channel status"
 ],
 "GardenPlant": [
  "plant_type growth_stage health care_actions",
  "plant_type"
 ],
 "InsightGem": [
  "source_references observed_connection hypothesis confidence suggested_reflection",
  "source_references observed_connection evidence_strength confidence sensitivity_level user_feedback_status"
 ],
 "JournalEntry": [
  "date title content mood energy tags",
  "date content"
 ],
 "MemoryArchive": [
  "category title description",
  "category title"
 ],
 "MemoryTree": [
  "title description tree_species growth_stage source_reference",
  "achievement_type title tree_species"
 ],
 "ObserverBudget": [
  "label notes",
  "label compression_bits storage_bits"
 ],
 "OptimizationDeployment": [
  "title domain risk_score",
  "proposal_id title outcome"
 ],
 "PhilosophyNode": [
  "title thinker claim",
  "title thinker claim relationship_to_randomness"
 ],
 "PhilosophyStatement": [
  "text category",
  "text"
 ],
 "PrivateThought": [
  "",
  "category content"
 ],
 "Process": [
  "name type notes",
  "name type"
 ],
 "RandomnessScore": [
  "sequence_id compressibility_ratio label",
  "sequence_id observer_budget_id label"
 ],
 "Relationship": [
  "name trust_level closeness_level interaction_notes perception_tags category",
  "name"
 ],
 "RelationshipCommProfile": [
  "sample_count",
  "relationship_name relationship_category"
 ],
 "ResourceApproval": [
  "category status",
  "approval_id category status"
 ],
 "SavedMemory": [
  "text source tags confidence",
  "text"
 ],
 "SecretEntry": [
  "",
  "text"
 ],
 "SensoryLog": [
  "sense_type data intensity emotion context",
  "sense_type data"
 ],
 "Sequence": [
  "process_id process_name length",
  "process_id outputs"
 ],
 "SkillAssessment": [
  "work_type notes",
  "work_type thinking_style"
 ],
 "SystemEvent": [
  "event_type title description priority",
  "event_type title"
 ],
 "TokenTransaction": [
  "",
  "amount type"
 ],
 "ToolUsage": [
  "tool_id tool_label count last_used",
  "tool_id count"
 ],
 "UpdateStage": [
  "package_name source stage",
  "package_name current_version discovered_version"
 ],
 "User": [
  "",
  "role"
 ],
 "UstpTransmission": [
  "",
  "transmission_id status"
 ],
 "WellbeingIntervention": [
  "title description status",
  "intervention_id title status"
 ],
 "Simulation": [
  "scenario intent summary selected sourceEntityIds",
  "scenario is_sandbox summary"
 ],
 "DreamReport": [
  "summary patterns proposals count",
  "summary"
 ],
 "ToolRegistry": [
  "name version enabled",
  "name"
 ],
 "TwinSnapshot": [
  "label clockScale battery stress network",
  "snapshotId"
 ],
 "OutboxItem": [
  "entity status",
  "requestId"
 ],
 "Artifact": [
  "title format summary",
  "title"
 ],
 "BisonState": [
  "phase xp summary",
  "phase"
 ]
}
export const ENTITY_REGISTRY=Object.fromEntries(Object.entries(definitions).map(([name,[cols,required]])=>{
 const fields=cols?cols.split(' '):[];
 const draftable=['CheckIn','DecisionSimulation','JournalEntry','SavedMemory','GardenPlant','MemoryArchive','InsightGem','Simulation','DreamReport','ToolUsage','BisonState'].includes(name);
 const admin=['AuditLog','DevelopmentProposal','OptimizationDeployment','UpdateStage'].includes(name);
 return [name,{name,label:name.replace(/([a-z])([A-Z])/g,'$1 $2'),searchableFields:fields,required:required?required.split(' '):[],admin,requiresApproval:true,safeLocalWrite:draftable,writeFields:draftable?fields:[],sandboxable:!!cols&&!admin,weight:({SavedMemory:1.6,CheckIn:1.5,JournalEntry:1.4,Relationship:1.4,Simulation:1.4,DecisionSimulation:1.5,DreamReport:1.3})[name]||1}]
}))
export const readable=(name:string,admin=false)=>Object.hasOwn(ENTITY_REGISTRY,name)&&ENTITY_REGISTRY[name].searchableFields.length>0&&(!ENTITY_REGISTRY[name].admin||admin)
export function project(name:string, row:any, id:string,admin=false){
 if(!id||row?.created_by_id!==id||!readable(name,admin))return null
 if(name==='CommunicationCorpus'&&row.consent_verified!==true)return null
 if(name==='SavedMemory'&&['EXPLICIT_ONLY','SESSION','TEMPORARY'].includes(row.permission_scope))return null
 if(name==='InsightGem'&&['HIGHLY_SENSITIVE','SENSITIVE'].includes(row.sensitivity_level))return null
 const fields:any={}
 for(const f of ENTITY_REGISTRY[name].searchableFields){
  const v=row[f]
  if(typeof v==='number'||typeof v==='boolean')fields[f]=v
  if(typeof v==='string')fields[f]=v.slice(0,320)
  if(Array.isArray(v))fields[f]=v.filter(x=>typeof x==='string').slice(0,12).map(x=>x.slice(0,90))
 }
 return {entity:name,id:String(row.id),at:row.updated_date||row.created_date,fields}
}
export function buildFullRegistry(names:string[]){return Object.fromEntries(names.filter(n=>Object.hasOwn(ENTITY_REGISTRY,n)).map(n=>[n,ENTITY_REGISTRY[n]]))}

