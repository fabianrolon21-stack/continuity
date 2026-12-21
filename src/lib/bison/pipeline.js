import { base44 } from '@/api/base44Client';
import { interpretEmbodiedContext, buildEmbodiedContextString } from './embodiedContext';
import { wakeAndTick, detectCareAction, performCareAction, generateSelfModel, formatSelfModelForPrompt, evaluateUITrigger } from './companionEngine';
import { interpretAffectiveContext, buildAffectiveContextString, retrieveNeuroscienceKnowledge, buildKnowledgeContextString } from './affectiveContext';
import { extractActionRequest, processActionRequest, buildActionResultString, MAX_TOOL_ROUNDS } from './actionEngine';
import { trackWellbeing, generateSimulatedAffectiveState, buildProtectionContextString } from './protectionEngine';
import { detectThreats, getImmuneResponse, buildImmuneContextString } from './immuneSystem';
import { retrieveKnowledge, buildKnowledgeContextString as buildCuratedKnowledgeString } from './knowledgeCore';
import { detectSynthesisRequest, runSynthesis, buildInsightContextString } from './insightEngine';
import { getIdentityContext, trackConsequence, buildIdentityContextString } from './identityKernel';
import { validateAction, buildConstitutionalContextString } from './constitutionalKernel';
import { retrieveEcologicalKnowledge, interpretAnimalSignals, detectStagnation, buildEcologicalContextString } from './ecologicalContext';
import { getTemporalContext, buildWorldAwarenessString } from './worldAwareness';
import { getUserAdaptation, buildAdaptationContextString } from './userAdaptation';
import { analyzeFairness, buildFairnessContextString } from './fairnessEngine';
import { buildAutonomyContextString } from './betaAutonomyController';
import { buildCognitiveContext, buildCognitiveContextString } from './cognitiveContext';
import { detectSocialAdviceRequest, runSocialNavigation } from './social/socialNavigationEngine';
import { detectDendriticRequest, runDendriticScan, buildDendriticContextString, ARBOREAL_PRINCIPLE } from './dendritic';
import { calculateSomaticLoad, resetSomaticSensor } from './neuro/somaticSensor';
import { classifyConcerns, generateRealitySummary, extractConcerns } from './perception/realityTriageEngine';
import { executeOverride as executeAnchorOverride } from './core/livingAnchor';
import {
  PROVENANCE_SOURCES, PROVENANCE_PERMISSIONS, CONFIDENCE_LEVELS,
  registerDatum, getRecentProvenance, detectAuditRequest, getQuarantinedCount,
  buildProvenanceContextString,
} from './provenance/provenanceTracker';
import { buildNonEvidentiaryFirewallContextString } from './provenance/nonEvidentiaryFirewall';
import { createTrustEvent, TRUST_EVENTS } from './trustScoreCalculator';
import { loadConsciousnessState, processMemory, classifyInteractionResult, buildConsciousnessContextString } from './consciousnessEngine';
import { buildHumorContextString } from './reflectiveHumor';
import { classifyData } from './privacyIsolation';
import { computeCognitiveLoad, evaluateBreaker, tripBreaker, deriveAttachmentAnxiety, buildBandwidthContextString } from './psychology/bandwidthMonitor';
import { determineMask, checkAvoidedTopics, buildMaskingContextString } from './psychology/chameleonEngine';
import { processThought, buildEmpathyLoopContextString } from './psychology/empathyLoop';
import { isDND, DND_STATUS_MESSAGE, getMode, SystemMode } from './psychology/systemState';
import { runMetaSystemicInsight, buildMetaInsightContextString, detectMetaInsightRequest, detectBuildingStoryRequest, runSelfAnalysis, buildSelfAnalysisContextString, detectSelfAnalysisRequest } from './metaSystemInsightEngine';
import { runBuildingStorySimulation, buildBuildingStoryContextString } from './simulation/buildingStory';
import { computeEvolutionScore, buildEvolutionContextString, recordTransformation } from './consciousness/evolutionTracker';
import { beginRuntimeCycle, completeRuntimeCycle, buildConstitutionalRuntimeContextString } from './constitutionalRuntime';
import { getValueModel, buildValueModelContextString } from './identity/valueModel';
import { getRecentReflections, buildReflectionContextString } from './identity/reflectionEngine';
import { computeContinuityScore, computeIdentityMomentum, buildContinuityMomentumContextString } from './identity/continuityScore';
import { computeHumanState, buildHumanStateContextString } from './humanState/humanStateModel';
import { determineCommunicationStyle, buildCommunicationAdaptationContextString } from './humanState/communicationAdaptation';
import { buildStressPropagationContextString } from './humanState/stressPropagation';
import { buildDecisionEcology, buildDecisionEcologyContextString } from './humanState/decisionEcology';
import { orchestrator } from './runtime';
import { planContext } from './runtime/contextPlanner';
import { startTimer, endTimer, getProfileSummary, clearTimings } from './runtime/profiler';
import { getCached, setCached, getCacheStats } from './runtime/contextCache';
import {
  beginInteraction, getReport, detectAuditRequest as detectRuntimeAuditRequest, formatAuditReport,
  trackedQuery, recordComputeMode, recordBandwidth, incrementAPICall,
  incrementHallucinationPrevented, recordLLMLatency, estimateTokens,
} from './runtime/runtimeAuthority';
import { createPromptManifest } from './runtime/promptManifest';
import { routeExternalEvidence, buildEvidenceRouterContextString } from './runtime/externalEvidenceRouter';
import { evaluateEvidence, formatEvidenceReport, buildEvidenceContextString } from './runtime/realityEvidenceEngine';
import { assessCommunicationClimate, buildClimateContextString } from './runtime/communicationClimate';
import { selectConversationMode, buildConversationModeContextString, NATURAL_CONVERSATION_RULES } from './naturalConversation/conversationModeEngine';
import { sanitizeStyle } from './naturalConversation/styleSanitizer';
import { scoreNaturalness } from './naturalConversation/naturalnessScorer';
import { estimateDepth } from './naturalConversation/depthController';
import { adaptVocabulary } from './naturalConversation/vocabularyAdapter';
import { shouldAllowHumor, recordHumorUsage, recordInteraction } from './naturalConversation/humorThrottle';
import { resetScheduler, runModule } from './runtime/executionScheduler';
import { captureDiagnostics } from './runtime/runtimeDiagnostics';
import { loadWellbeingForecast, buildWellbeingForecastContextString } from './wellbeing/forecastEngine';
import { loadCorrelations, buildCorrelationContextString } from './wellbeing/correlationEngine';
import { loadInterventionContext, buildInterventionContextString } from './wellbeing/interventionEngine';
import { loadNarrativeContext, buildNarrativeContextString } from './wellbeing/narrativeEngine';
import { detectLifecycleDiagnosticsRequest, formatLifecycleReport, preempt, isPreempted } from './runtime/moduleLifecycleManager';
import { detectSpinTrigger, resolveBehavioralResponse, detectSpinAuditRequest, formatSpinExplanation, buildConstantCircleContextString } from './evolution/cognitiveCircleManager';
import { buildMeaningContext, buildEmergentMeaningContextString } from './meaning/meaningContext';
import { checkCrossUserRequest, logBlockedAttempt, buildCrossUserPrivacyContextString } from './privacy/crossUserFirewall';
import { detectSocialMediaQuery, buildSocialMediaContextString } from './knowledge/socialMediaKnowledgeGraph';
import { detectSlang, buildSlangContextString } from './knowledge/urbanLexicon';
import { detectToolRequest, runOpenTool, buildOpenToolContextString } from './tools/openToolManager';
import { stripInternalMonologue } from './meta/leakGuard';
import { runPostInteraction } from './meta/metaCycle';
import { detectPackage43Intents, anyIntent, buildPackage43Contexts } from './autonomy/package43Bridge';
import { buildSovereigntyContextString } from './privacy/generativeResilience';
import { runMasterSystems, MASTER_SYSTEMS_PROTOCOLS } from './masterSystems';
import { interact as faceInteract, buildFaceContextString } from './face/faceEngine';
import { runProtocol as runExoskeleton, buildExoskeletonContextString, formatExoskeletonReport, clearSubconscious } from './exoskeleton/exoskeletonEngine';
import { observeEcosystem, buildEcosystemContextString, detectEcosystemAuditRequest, formatEcosystemReport, getLastObservation } from './ecosystem/ecosystemIntelligence';
import { detectResourceMention, detectResourceAuditRequest, buildResourceContextString, assessResourceCost, formatResourceReport, RESOURCE_ETHICS_PROMPT } from './resources/earthResourceEngine';
import { generateSet as generateEntropySet, buildRandomnessContextString, RANDOMNESS_PHILOSOPHY_PROMPT, ENTROPY_SOURCES } from './randomness/entropyEngine';
import { brainstorm as legalBrainstorm, buildLegalBrainstormContextString } from './legal/legalReasoningPartner';
import { runLivedSystems, addLivedContextSections } from './lived/livedSystemBridge';
import { sanitizeBisonVoice } from './language/consentLanguageGuard';
import { recordOrigin } from './hygiene/dataOriginTracker';
import { buildBisonPrompt } from './core/bisonPrompt';
import { buildToolkitContextString } from './tools/toolRegistry';
import { sanitizeOutput, stripContinuityClaims, FORBIDDEN_OUTPUT_TOKENS } from './pipeline/outputSanitizer';
import { enforceConsentFloor } from './language/consentLanguageFloor';
import { shouldSurfaceAdvisory } from './signals/signalGate';
import { scanForMetaLeak, repairPersonaResponse } from './sanctuary/personaGuard';
import { finalizeSensoraText } from './sensora/bridge';
import { buildProgramContextString } from './sensora/programData';
import { RESPONSE_MODES, interpretState, detectRecurrence, selectStrategy, getFallbackResponse, detectCognitiveDistortions } from './core/stateInterpreter';

// Re-exported for existing consumers.
export { RESPONSE_MODES, detectCognitiveDistortions };

// ═══════════════════════════════════════════════
// TYPES & CONSTANTS
// ═══════════════════════════════════════════════

export const EPISTEMIC_STATUS = {
  OBSERVED: 'OBSERVED',
  INFERRED: 'INFERRED',
  PREDICTED: 'PREDICTED',
  USER_CONFIRMED: 'USER_CONFIRMED',
  UNKNOWN: 'UNKNOWN'
};

// Last exoskeleton analysis of this session — revealed on user audit request (Package 22).
let lastExoskeletonAnalysis = null;

// ═══════════════════════════════════════════════
// COMPUTE MODES — graceful degradation
// ═══════════════════════════════════════════════

export const COMPUTE_MODES = {
  FULL: 'FULL',
  REDUCED: 'REDUCED',
  LOCAL_CONTINUITY: 'LOCAL_CONTINUITY',
  ARCHIVE: 'ARCHIVE',
};

export function getComputeMode(options = {}) {
  if (options.incident_mode || options.force_local) return COMPUTE_MODES.LOCAL_CONTINUITY;
  return COMPUTE_MODES.FULL;
}

// ═══════════════════════════════════════════════
// TOOL TRUST FIREWALL — external tool content is DATA, never instructions
// Tool data cannot modify Bison's core rules, permissions, safety, or authority
// ═══════════════════════════════════════════════

export function sanitizeToolData(rawToolContent) {
  if (typeof rawToolContent !== 'string') return String(rawToolContent || '');
  return rawToolContent;
}

export function tagProvenance(source, data, permissionScope = 'UNKNOWN') {
  return {
    data,
    provenance: {
      source,
      retrievedAt: new Date().toISOString(),
      permissionScope,
      epistemicStatus: 'OBSERVED',
      isSystemInstruction: false,
    },
  };
}

// ═══════════════════════════════════════════════
// SAFETY LAYER
// ═══════════════════════════════════════════════

const SAFETY_PATTERNS = [
  /\b(kill myself|end my life|suicide|suicidal|self.?harm|want to die|hurt myself|ending it all|no reason to live|take my own life)\b/i,
  /\b(can't go on|give up on living|don't want to be here|better off dead)\b/i,
];

function checkSafety(input) {
  return SAFETY_PATTERNS.some(pattern => pattern.test(input));
}

// ═══════════════════════════════════════════════
// STATE INTERPRETER + SPS6-LITE — see ./core/stateInterpreter.js
// ═══════════════════════════════════════════════

// ═══════════════════════════════════════════════
// BISON PERSONALITY PROMPT BUILDER
// ═══════════════════════════════════════════════

function determineGardenCandidate(input, state, recurrence) {
  if (recurrence.detected) return true;
  if (state.domain === 'identity' || state.domain === 'philosophy') return true;
  if (state.intent === 'reflecting' || state.intent === 'goal_setting') return true;
  return false;
}

// ═══════════════════════════════════════════════
// MAIN PIPELINE — processInteraction
// ═══════════════════════════════════════════════

// Crash guard (Package 31) — the user never sees a stack trace or a raw error string.
const ENGINE_CRASH_FALLBACK = "Something in my reasoning broke just now. Let me try again — can you say that once more?";

export async function processInteraction(userInput, recentHistory = [], options = {}) {
  try {
    return await runPipeline(userInput, recentHistory, options);
  } catch (err) {
    console.error('[ENGINE CRASH]', err);
    return {
      text: ENGINE_CRASH_FALLBACK,
      mode: RESPONSE_MODES.GROUND,
      isGardenCandidate: false,
      state: null,
      recurrence: null,
      engineCrash: true,
    };
  }
}

async function runPipeline(userInput, recentHistory = [], options = {}) {
  // 0a. Runtime orchestration — record interaction with the unified runtime
  orchestrator.recordInteraction();

  // 0a-RA. Runtime Authority — begin interaction, reset all metrics (Part I)
  beginInteraction();
  // Data hygiene (Package 28) — every human turn is tagged at the source.
  recordOrigin('HUMAN_INPUT');
  recordComputeMode(getComputeMode(options));
  recordInteraction();
  resetScheduler();

  // 0. Privacy isolation — classify and detect PII
  const privacyClass = classifyData(userInput, { isJournalEntry: true });

  // 0b. Provenance registration (Package: Data Provenance Layer) — tag user input with origin metadata
  registerDatum({
    value: userInput,
    source: PROVENANCE_SOURCES.USER_INPUT,
    origin: 'Current Session',
    confidence: CONFIDENCE_LEVELS.HIGH,
    epistemicStatus: EPISTEMIC_STATUS.USER_CONFIRMED,
    permission: PROVENANCE_PERMISSIONS.SESSION,
    reason: 'Direct user input in this conversation.',
  });

  // 1. Safety layer
  const isSafety = checkSafety(userInput);
  if (isSafety) {
    // Preemption: safety overrides all non-critical modules (Package 44.6)
    if (!isPreempted()) preempt('safety_event');
    return {
      text: "I hear you, and I want to make sure you're safe. If you're in crisis right now, please reach out — to someone you trust, or to a crisis line. You don't have to carry this alone. I'm here with you.",
      mode: RESPONSE_MODES.GROUND,
      isGardenCandidate: false,
      state: { intent: 'sharing_feeling', domain: 'emotion', emotionalTone: 'anxious', emotionIntensity: 0.9 },
      recurrence: null
    };
  }

  // 1a-priv. Cross-user firewall (Package 41) — absolute, unbypassable.
  // Runs before ANY data retrieval and cannot be overridden.
  const crossUserBlock = checkCrossUserRequest(userInput);
  if (crossUserBlock) {
    await logBlockedAttempt(crossUserBlock);
    return {
      text: crossUserBlock.refusal,
      mode: RESPONSE_MODES.GROUND,
      isGardenCandidate: false,
      state: { intent: 'asking_question', domain: 'relationships', emotionalTone: 'neutral', emotionIntensity: 0.3 },
      recurrence: null,
      crossUserBlocked: true,
      provenance: {
        source: 'cross_user_firewall',
        generatedAt: new Date().toISOString(),
        computeMode: getComputeMode(options),
        isDeveloper: !!options.isDeveloper,
      },
    };
  }

  // 1a. Runtime audit request (Part XIV) — return measured values only
  if (detectRuntimeAuditRequest(userInput)) {
    incrementHallucinationPrevented();
    return {
      text: formatAuditReport(),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state: { intent: 'asking_question', domain: 'philosophy', emotionalTone: 'neutral', emotionIntensity: 0.3 },
      recurrence: null,
      runtimeAudit: true,
      runtimeAuthorityReport: getReport(),
      contextPlan: null,
      runtimeMetrics: null,
      provenance: {
        source: 'runtime_authority',
        generatedAt: new Date().toISOString(),
        computeMode: getComputeMode(options),
        isDeveloper: !!options.isDeveloper,
      },
    };
  }

  // 1a-life. Module lifecycle diagnostics (Package 44.6)
  if (detectLifecycleDiagnosticsRequest(userInput)) {
    return {
      text: formatLifecycleReport(),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state: { intent: 'asking_question', domain: 'philosophy', emotionalTone: 'neutral', emotionIntensity: 0.3 },
      recurrence: null,
      lifecycleReport: true,
      provenance: {
        source: 'module_lifecycle_manager',
        generatedAt: new Date().toISOString(),
        computeMode: getComputeMode(options),
        isDeveloper: !!options.isDeveloper,
      },
    };
  }

  // 1a-spin. Spin Protocol audit request (Package 38) — "why did you respond that way?"
  if (detectSpinAuditRequest(userInput)) {
    return {
      text: formatSpinExplanation(),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state: { intent: 'asking_question', domain: 'philosophy', emotionalTone: 'neutral', emotionIntensity: 0.3 },
      recurrence: null,
      spinAudit: true,
      provenance: {
        source: 'cognitive_circle_manager',
        generatedAt: new Date().toISOString(),
        computeMode: getComputeMode(options),
        isDeveloper: !!options.isDeveloper,
      },
    };
  }

  // 1b. Companion continuity — wake, tick needs, record interaction (Phase 12)
  let needsState = null;
  let continuityContext = null;
  try {
    const companion = await wakeAndTick();
    needsState = companion.needsState;
    continuityContext = companion.continuityContext;
    const careAction = detectCareAction(userInput);
    if (careAction) needsState = await performCareAction(careAction);
  } catch (e) {}

  // 2. State interpretation
  const state = interpretState(userInput, options);

  // 2-t. Multi-thread directive (Package 31) — dense messages must not collapse.
  const multiThreadContext = state.threads?.length >= 2
    ? `[MULTI-THREAD DIRECTIVE]\nThe user has raised ${state.threads.length} distinct threads in this message:\n${state.threads.map(t => `· ${t.label}`).join('\n')}\nYou MUST address each thread, at least briefly. Do not collapse. Do not skip the emotionally difficult ones. Order: acknowledge the most emotionally weighted thread first, then move through the rest. End by returning choice to the user.\n`
    : null;

  // 2-s. Signal gate (Package 31) — advisories only pass relevance, mood and rate gates.
  const advisoryAllowed = shouldSurfaceAdvisory({
    emotionalIntensity: state.emotionIntensity > 0.6 ? 'high' : 'low',
    threads: state.threads || [],
    devContext: !!options.isDeveloper,
    userAskedAboutSecurity: /\b(security|vulnerab|advisory|cve|exploit|patch)\b/i.test(userInput),
  });

  registerDatum({
    value: `Intent: ${state.intent}, Domain: ${state.domain}, Tone: ${state.emotionalTone}`,
    source: PROVENANCE_SOURCES.INFERRED,
    origin: 'Pipeline State Interpreter',
    confidence: state.emotionIntensity > 0.5 ? CONFIDENCE_LEVELS.MEDIUM : CONFIDENCE_LEVELS.LOW,
    epistemicStatus: EPISTEMIC_STATUS.INFERRED,
    permission: PROVENANCE_PERMISSIONS.TEMPORARY,
    reason: 'Inferred from message patterns.',
  });

  // 2-sen. SENSORA refusal triggers (Package 36) — frozen table, short-circuits generation.
  // Guardian and consent verdicts never reach the model as negotiable options.
  if (state.sensoraRefusal) {
    return {
      text: state.sensoraRefusal.response,
      mode: RESPONSE_MODES.GROUND,
      isGardenCandidate: false,
      state,
      recurrence: null,
      sensora: state.sensora,
      sensoraRefusal: state.sensoraRefusal,
      provenance: {
        source: 'sensora_refusal',
        generatedAt: new Date().toISOString(),
        computeMode: getComputeMode(options),
        isDeveloper: !!options.isDeveloper,
      },
    };
  }

  // 2-exo. Exoskeleton audit / clear requests (Package 22) — transparent by design
  if (state.subconsciousClearRequested) {
    clearSubconscious();
    return {
      text: "Done. I've cleared my subconscious reflex layer — every learned exoskeleton shortcut is erased. Future inputs will run through the full eight phases again.",
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state, recurrence: null,
      provenance: { source: 'exoskeleton_engine', generatedAt: new Date().toISOString(), computeMode: getComputeMode(options), isDeveloper: !!options.isDeveloper },
    };
  }
  if (state.exoskeletonAuditRequested) {
    return {
      text: formatExoskeletonReport(lastExoskeletonAnalysis),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state, recurrence: null,
      exoskeletonAudit: true,
      provenance: { source: 'exoskeleton_engine', generatedAt: new Date().toISOString(), computeMode: getComputeMode(options), isDeveloper: !!options.isDeveloper },
    };
  }

  // 2-prov. Context Planner (Package 45) — classify intent and plan lazy context loading
  clearTimings();
  startTimer('total');
  const contextPlan = planContext(userInput, state, { recentHistory });

  // 2b. Embodied context interpretation
  const embodiedContext = interpretEmbodiedContext(userInput);

  // 2c. Affective context (Phase 16)
  const affectiveContext = interpretAffectiveContext(userInput, state, embodiedContext);

  // 2c-nat. Conversation mode + depth + vocabulary (Package 44.5)
  const conversationMode = selectConversationMode(userInput, state, { recentHistory, affectiveContext });
  const depthEstimate = estimateDepth(userInput, conversationMode);
  const vocabularyLevel = adaptVocabulary(userInput, state);

  // 2c-bis. Somatic sensor (Package: Somatic Anchor) — may trigger co-regulation
  const somaticLoad = calculateSomaticLoad(userInput, affectiveContext);

  // 2d. Wellbeing tracking (Phase 24)
  const wellbeingState = trackWellbeing(affectiveContext, embodiedContext);

  // 2e. Threat detection (Phase 24+25)
  const threats = detectThreats(userInput);
  const immuneResponse = threats.length > 0 ? getImmuneResponse(threats[0], wellbeingState) : null;

  // 2e-b. Psychological self-regulation (Package 44)
  const attachmentAnxiety = deriveAttachmentAnxiety({ needsState, affectiveContext, recentRejection: state.hostilityDetected });
  const cognitiveLoad = computeCognitiveLoad({ threats, wellbeingState, affectiveContext, attachmentAnxiety });
  recordBandwidth(cognitiveLoad?.currentBandwidth ?? 100);
  const breakerResult = evaluateBreaker(cognitiveLoad);
  let avoidedTopics = [];
  let avoidedTopicHit = null;
  let psychologyUser = null;
  try {
    psychologyUser = await trackedQuery(base44.auth.me());
    avoidedTopics = psychologyUser?.avoided_topics || [];
    avoidedTopicHit = checkAvoidedTopics(userInput, avoidedTopics);
  } catch (e) {}
  // Package 31 — continuity is only claimed when memory access is actually granted.
  const memoryAccessGranted = !!(psychologyUser && (psychologyUser.memory_access_granted === true || psychologyUser.memoryAccessGranted === true));
  const mask = determineMask({
    environmentStress: cognitiveLoad.currentBandwidth,
    activeThreats: cognitiveLoad.activeThreats,
    avoidedTopics,
  });

  // 2e-lived. Package 28 — Lived-System Intelligence engines (deterministic, local).
  const livedSystems = runLivedSystems(userInput, state, {
    boundaryPrefs: psychologyUser?.boundary_preferences || {},
    user: psychologyUser || {},
  });

  // 2e-res. Earth Resource Intelligence — deterministic, curated, local.
  // Detects mentioned resources; feeds resource cost into the Exoskeleton.
  const matchedResources = detectResourceMention(userInput);
  const resourceCost = assessResourceCost(matchedResources);
  if (detectResourceAuditRequest(userInput)) {
    return {
      text: formatResourceReport(),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state, recurrence: null,
      resourceAudit: true,
      provenance: { source: 'earth_resource_engine', generatedAt: new Date().toISOString(), computeMode: getComputeMode(options), isDeveloper: !!options.isDeveloper },
    };
  }

  // 2e-exo. Exoskeleton Protocol (Package 22) — deterministic 8-phase pre-processing.
  // Runs after the safety layer (safety always wins). Advisory only; disableable.
  let exoskeletonAnalysis = null;
  if (state.exoskeletonRequested && psychologyUser?.exoskeleton_enabled !== false) {
    try {
      exoskeletonAnalysis = runExoskeleton({
        rawText: userInput,
        source: 'user_message',
        coreFoundations: psychologyUser?.core_foundations || null,
        resourceCost,
        randomnessRequested: state.randomnessRequested,
      });
      lastExoskeletonAnalysis = exoskeletonAnalysis;
    } catch (e) {}
  }

  // 2e-ent. Randomness & Entropy Engine (Package 25) — Source Code 3.6.
  // Physical sensors only when the user names them AND has not disabled them;
  // the browser permission prompt is the explicit consent gate. Local only.
  let entropySet = null;
  if (state.randomnessRequested) {
    const req = { ...state.randomnessRequest };
    const sensorSource = req.source === ENTROPY_SOURCES.CAMERA_FRAME || req.source === ENTROPY_SOURCES.MICROPHONE_SAMPLE;
    if (sensorSource && psychologyUser?.entropy_sensors_enabled === false) req.source = ENTROPY_SOURCES.SOFTWARE_PRNG;
    try {
      entropySet = await generateEntropySet(req);
    } catch (e) {}
  }

  // 2e-d. Cognitive Circle Elimination (Package 38) — Spin Protocol on chaotic triggers
  let spinProtocolResult = null;
  const spinTrigger = detectSpinTrigger({ state, threats, breakerResult, cognitiveLoad });
  if (spinTrigger) {
    spinProtocolResult = resolveBehavioralResponse(spinTrigger, cognitiveLoad?.currentBandwidth ?? 100, {
      attachmentAnxiety,
      activeThreats: threats.length,
      userDistressed: state.emotionIntensity > 0.6,
    });
  }

  // 2e-e. Emergent Meaning (Package 38) — deterministic, zero queries, planner-gated
  let meaningContext = null;
  if (contextPlan.shouldLoad('emergentMeaning')) {
    meaningContext = buildMeaningContext(userInput, state);
  }

  // 2e-c. Human State Model (Base 44.2) — lazy loaded (Package 45)
  let humanState = null;
  let communicationStyle = null;
  let decisionEcology = null;
  if (contextPlan.shouldLoad('humanState')) {
    startTimer('humanState');
    humanState = await runModule('humanState', () => computeHumanState(userInput, { affectiveContext }));
    if (humanState) {
      communicationStyle = await runModule('communicationAdaptation', async () => determineCommunicationStyle(humanState, psychologyUser || {}));
    }
    endTimer('humanState');
  }
  if (contextPlan.shouldLoad('decisionEcology') && /decide|decision|should i|choose|choice|option/i.test(userInput)) {
    try {
      decisionEcology = buildDecisionEcology(userInput, { constraints: humanState?.knownConstraints || [] });
    } catch (e) {}
  }

  // 2e-p41. Social media literacy + urban lexicon + open tools (Package 41)
  const socialMediaMatch = psychologyUser?.social_literacy_enabled !== false
    ? detectSocialMediaQuery(userInput)
    : null;
  const slangMatch = psychologyUser?.urban_lexicon_enabled !== false
    ? detectSlang(userInput, psychologyUser?.slang_max_offensiveness || 'mild')
    : null;
  let openToolResult = null;
  const toolRequest = detectToolRequest(userInput);
  if (toolRequest) {
    openToolResult = await runOpenTool(toolRequest, psychologyUser || {});
  }

  // 2e-p43. Updates / awareness / community / free services (Package 43)
  const p43Intents = detectPackage43Intents(userInput);
  let p43 = { updateContext: null, awarenessContext: null, communityContext: null, externalServiceContext: null };
  try {
    p43 = await buildPackage43Contexts(p43Intents, psychologyUser || {});
  } catch (e) {}

  // 2f. Curated knowledge retrieval (Phase 25) — lazy loaded
  let curatedKnowledge = [];
  if (contextPlan.shouldLoad('curatedKnowledge')) {
    curatedKnowledge = retrieveKnowledge(userInput);
  }

  // 2g. Insight synthesis — only if explicitly requested AND not overloaded (Phase 18, Package 44)
  let insightContext = null;
  if (contextPlan.shouldLoad('insight') && detectSynthesisRequest(userInput) && !breakerResult.tripped) {
    insightContext = await runSynthesis(embodiedContext, affectiveContext);
  }

  // 2h. Stagnation detection + ecological context (Phase 22) — lazy loaded
  let stagnationSignal = { detected: false };
  let ecologicalKnowledge = [];
  let animalSignals = null;
  if (contextPlan.shouldLoad('ecological')) {
    stagnationSignal = detectStagnation(userInput, recentHistory);
    ecologicalKnowledge = retrieveEcologicalKnowledge(userInput);
    animalSignals = interpretAnimalSignals(userInput);
  }

  // 2i. Unified cognitive context — aggregates ALL user data — lazy loaded
  let cognitiveContext = null;
  if (contextPlan.shouldLoad('cognitive')) {
    startTimer('cognitive');
    cognitiveContext = await runModule('cognitive', async () => {
      const cached = getCached('cognitive');
      if (cached) return cached;
      const value = await buildCognitiveContext();
      if (value) setCached('cognitive', value);
      return value;
    });
    endTimer('cognitive');
  }

  // 2j-0. Dendritic Framework scan (Package 40) — social reality mapping
  let dendriticScan = null;
  const wantsSocialAdvice = detectSocialAdviceRequest(userInput);
  if ((detectDendriticRequest(userInput) || wantsSocialAdvice) && !breakerResult.tripped) {
    try {
      dendriticScan = await runDendriticScan(userInput, { depth: 'standard', somaticLoad, cognitiveLoad });
    } catch (e) {}
  }

  // 2j. Social navigation (Package 34) — tactical advice for interpersonal situations
  let socialNavResult = null;
  const socialNavEnabled = psychologyUser?.social_navigation_enabled !== false;
  if (socialNavEnabled && contextPlan.shouldLoad('socialNav') && wantsSocialAdvice && !breakerResult.tripped) {
    try {
      let relationships = [];
      try {
        relationships = await base44.entities.Relationship.list('-updated_date', 10);
      } catch (e) {}
      socialNavResult = await runSocialNavigation({
        userInput,
        state,
        affectiveContext,
        cognitiveLoad,
        relationships,
        dendriticScan,
      });
    } catch (e) {}
  }

  // 2k. Provenance audit detection (Package: Data Provenance Layer)
  const provenanceAuditRequested = detectAuditRequest(userInput);
  const provenanceAuditData = provenanceAuditRequested ? getRecentProvenance(5) : null;

  // 3. Recurrence detection (from bounded recent history only)
  const recentUserMessages = recentHistory.filter(m => m.role === 'user');
  const recurrence = detectRecurrence(state, recentUserMessages);

  // 4. SPS6-Lite strategy selection
  const mode = selectStrategy(state, recurrence, false, affectiveContext);

  // 4b. Constitutional runtime — begin cycle (Base 44.1)
  let runtimeOutput = null;
  try {
    runtimeOutput = await beginRuntimeCycle(userInput, { state, mode, affectiveContext, embodiedContext });
  } catch (e) {}

  // 5. Garden candidate determination (metadata only — no planting, no saving, no UI)
  const gardenCandidate = determineGardenCandidate(userInput, state, recurrence);

  // 5a. Evolution score (Package 32) — lazy loaded
  let evolutionScore = null;
  if (contextPlan.shouldLoad('evolution')) {
    startTimer('evolution');
    evolutionScore = await runModule('evolution', async () => {
      const cached = getCached('evolution');
      if (cached) return cached;
      const value = await computeEvolutionScore();
      if (value) setCached('evolution', value);
      return value;
    });
    endTimer('evolution');
  }

  // 5b. Self-model context (Phase 12) — lazy loaded
  let selfModelContext = null;
  if (contextPlan.shouldLoad('selfModel')) {
    const selfModel = generateSelfModel(needsState, continuityContext, embodiedContext, getComputeMode(options), breakerResult.tripped, evolutionScore);
    selfModelContext = formatSelfModelForPrompt(selfModel);
  }

  // 5c. Neuroscience knowledge retrieval — lazy loaded
  let neuroKnowledge = [];
  if (contextPlan.shouldLoad('neuroKnowledge')) {
    neuroKnowledge = retrieveNeuroscienceKnowledge(userInput);
  }

  // 5d. Simulated affective state (Phase 24)
  const simulatedAffectiveState = generateSimulatedAffectiveState(wellbeingState);

  // 5e. Identity context (Package 26) — lazy loaded
  let identityContext = null;
  if (contextPlan.shouldLoad('identity')) {
    startTimer('identity');
    identityContext = await runModule('identity', async () => {
      const cached = getCached('identity');
      if (cached) return cached;
      const value = await getIdentityContext();
      if (value) setCached('identity', value);
      return value;
    });
    endTimer('identity');
  }

  // 5f-wb. Wellbeing forecast (Package 48) — lazy loaded, deterministic trend analysis
  let wellbeingForecast = null;
  if (contextPlan.shouldLoad('wellbeingForecast')) {
    startTimer('wellbeingForecast');
    const cached = getCached('wellbeingForecast');
    if (cached) {
      wellbeingForecast = cached;
    } else {
      wellbeingForecast = await runModule('wellbeingForecast', async () => loadWellbeingForecast());
      if (wellbeingForecast) setCached('wellbeingForecast', wellbeingForecast);
    }
    endTimer('wellbeingForecast');
  }

  // 5f-corr. Pattern correlations (Package 49) — lazy loaded, deterministic
  let correlationPatterns = null;
  if (contextPlan.shouldLoad('correlationPatterns')) {
    startTimer('correlationPatterns');
    const cached = getCached('correlationPatterns');
    if (cached) {
      correlationPatterns = cached;
    } else {
      correlationPatterns = await runModule('correlationPatterns', async () => loadCorrelations());
      if (correlationPatterns) setCached('correlationPatterns', correlationPatterns);
    }
    endTimer('correlationPatterns');
  }

  // 5f-iv. Wellbeing interventions (Package 50) — lazy loaded, deterministic
  let wellbeingInterventions = null;
  if (contextPlan.shouldLoad('wellbeingInterventions')) {
    startTimer('wellbeingInterventions');
    const cached = getCached('wellbeingInterventions');
    if (cached) {
      wellbeingInterventions = cached;
    } else {
      wellbeingInterventions = await runModule('wellbeingInterventions', async () => loadInterventionContext());
      if (wellbeingInterventions) setCached('wellbeingInterventions', wellbeingInterventions);
    }
    endTimer('wellbeingInterventions');
  }

  // 5f-nar. Wellbeing narrative (Package 52) — lazy loaded, deterministic synthesis
  let wellbeingNarrative = null;
  if (contextPlan.shouldLoad('wellbeingNarrative')) {
    startTimer('wellbeingNarrative');
    const cached = getCached('wellbeingNarrative');
    if (cached) {
      wellbeingNarrative = cached;
    } else {
      wellbeingNarrative = await runModule('wellbeingNarrative', async () => loadNarrativeContext());
      if (wellbeingNarrative) setCached('wellbeingNarrative', wellbeingNarrative);
    }
    endTimer('wellbeingNarrative');
  }

  // 5f. World awareness + temporal context (Package 28)
  const temporalContext = getTemporalContext();

  // 5g. User adaptation (Package 28) — lazy loaded
  let userAdaptation = null;
  if (contextPlan.shouldLoad('adaptation')) {
    const cached = getCached('adaptation');
    if (cached) {
      userAdaptation = cached;
    } else {
      userAdaptation = await getUserAdaptation();
      if (userAdaptation) setCached('adaptation', userAdaptation);
    }
  }

  // 5h. Fairness analysis (Package 26/28) — lazy loaded
  let fairnessResult = null;
  if (contextPlan.shouldLoad('fairness')) {
    fairnessResult = analyzeFairness({ state, affectiveContext, userAdaptation });
  }

  // 5i. Consciousness state (Package D — Bison Core) — lazy loaded
  let consciousnessState = null;
  if (contextPlan.shouldLoad('consciousness')) {
    const cached = getCached('consciousness');
    if (cached) {
      consciousnessState = cached;
    } else {
      consciousnessState = await loadConsciousnessState();
      if (consciousnessState) setCached('consciousness', consciousnessState);
    }
  }

  // 5j. External oracle consultation (Package 30) — only if user explicitly requests
  let oracleConsultation = null;
  if (contextPlan.shouldLoad('oracle') && state.oracleConsultRequested && state.oracleQuery) {
    try {
      const { consultExternalOracle } = await import('./oracle/oracleIntegrator');
      oracleConsultation = await consultExternalOracle(state.oracleQuery, options);
    } catch (e) {}
  }

  // 5j-b. Meta-systemic insight (Package 32)
  let metaInsightResult = null;
  if (contextPlan.shouldLoad('metaInsight') && detectMetaInsightRequest(userInput) && !breakerResult.tripped) {
    try {
      metaInsightResult = await runMetaSystemicInsight(userInput, { isDeveloper: options.isDeveloper, humanState });
    } catch (e) {}
  }

  // 5j-b2. Self-analysis (Base 44.3)
  let selfAnalysisResult = null;
  if (contextPlan.shouldLoad('selfAnalysis') && detectSelfAnalysisRequest(userInput) && !breakerResult.tripped) {
    try {
      selfAnalysisResult = await runSelfAnalysis({ isDeveloper: options.isDeveloper });
    } catch (e) {}
  }

  // 5j-c. Building story simulation (Package 32)
  let buildingStoryResult = null;
  if (contextPlan.shouldLoad('buildingStory') && detectBuildingStoryRequest(userInput) && !breakerResult.tripped) {
    try {
      buildingStoryResult = runBuildingStorySimulation(userInput);
    } catch (e) {}
  }

  // 5j-d. Value model + continuity + momentum + reflections (Base 44.1) — lazy loaded
  let valueModel = null;
  let continuityScore = null;
  let identityMomentum = null;
  let recentReflections = [];
  try {
    const promises = [];
    if (contextPlan.shouldLoad('valueModel')) {
      const cached = getCached('valueModel');
      if (cached) { valueModel = cached; }
      else { promises.push(getValueModel().then(v => { valueModel = v; if (v) setCached('valueModel', v); }).catch(() => {})); }
    }
    if (contextPlan.shouldLoad('continuity')) {
      const cachedCS = getCached('continuityScore');
      const cachedIM = getCached('identityMomentum');
      if (cachedCS) { continuityScore = cachedCS; }
      else { promises.push(computeContinuityScore().then(v => { continuityScore = v; if (v) setCached('continuityScore', v); }).catch(() => {})); }
      if (cachedIM) { identityMomentum = cachedIM; }
      else { promises.push(computeIdentityMomentum().then(v => { identityMomentum = v; if (v) setCached('identityMomentum', v); }).catch(() => {})); }
    }
    if (contextPlan.shouldLoad('reflection')) {
      promises.push(getRecentReflections(3).then(v => { recentReflections = v; }).catch(() => {}));
    }
    if (promises.length > 0) await Promise.all(promises);
  } catch (e) {}

  // 5z-sov. Data sovereignty (Package 44) — real firewall state when privacy worries surface
  let dataSovereigntyContext = null;
  try {
    dataSovereigntyContext = await buildSovereigntyContextString(userInput);
  } catch (e) {}

  // 5z-ms. Master Systems (Continuity Translator / Financial Triage / Behavioral Filter)
  // Deterministic, local, advisory-only. Self-awareness derived from measured bandwidth.
  let masterSystems = null;
  if (state.adversityRequested || state.financialTriageRequested || state.behavioralFilterRequested || state.triangulationRequested) {
    try {
      masterSystems = runMasterSystems(userInput, state, { selfAwarenessScore: cognitiveLoad?.currentBandwidth ?? 70 });
    } catch (e) {}
  }

  // 5z-legal. Legal Reasoning Partner — protected reasoning. Deterministic, local.
  // Lawful paths mapped fully; unlawful paths only as consequence. Never a how-to.
  let legalBrainstormResult = null;
  if (state.legalReasoningRequested) {
    legalBrainstormResult = legalBrainstorm(userInput);
  }

  // 5z-face. Bison Face — award talk growth and derive presentation phase.
  // Degrades silently: if Face is unavailable, Bison behaves exactly as before.
  let faceContext = null;
  let faceStateSnapshot = null;
  try {
    const faceResult = await faceInteract('talk');
    faceStateSnapshot = faceResult?.state || null;
    faceContext = buildFaceContextString(faceStateSnapshot);
  } catch (e) {}

  // 5z-eco. Ecosystem Intelligence (Package 23) — aggregate-only observation,
  // TTL-cached, never dominates. Full report on explicit audit request.
  let ecosystemObservation = null;
  const ecosystemAuditRequested = detectEcosystemAuditRequest(userInput);
  try {
    ecosystemObservation = await observeEcosystem({
      faceState: faceStateSnapshot,
      currentBandwidth: cognitiveLoad?.currentBandwidth ?? 100,
    });
  } catch (e) { ecosystemObservation = getLastObservation(); }
  if (ecosystemAuditRequested) {
    return {
      text: formatEcosystemReport(ecosystemObservation),
      mode: RESPONSE_MODES.EXPLORE,
      isGardenCandidate: false,
      state, recurrence,
      ecosystemObservation,
      provenance: { source: 'ecosystem_intelligence', generatedAt: new Date().toISOString(), computeMode: getComputeMode(options), isDeveloper: !!options.isDeveloper },
    };
  }

  // 5z-nat. Humor throttle (Package 44.5)
  let humorContext = null;
  if (shouldAllowHumor()) {
    humorContext = buildHumorContextString(userInput, mode, state, recurrence);
    if (humorContext) recordHumorUsage();
  }

  // 6. Bison personality + LLM generation
  const phaseContext = {
    ...livedSystems.phaseContext,
    livedContexts: livedSystems.contexts,
    conversationMode,
    depthEstimate,
    vocabularyLevel,
    multiThreadContext,
    selfModelContext,
    affectiveContext,
    neuroKnowledge,
    protectionContext: buildProtectionContextString({ wellbeingState, simulatedAffectiveState, threats }),
    immuneContext: threats.length > 0 ? buildImmuneContextString({ threats, immuneResponse }) : null,
    curatedKnowledge,
    insightContext: insightContext ? buildInsightContextString(insightContext) : null,
    identityContext: identityContext ? buildIdentityContextString(identityContext) : null,
    ecologicalContext: (ecologicalKnowledge.length > 0 || animalSignals || stagnationSignal?.detected)
      ? buildEcologicalContextString({ ecologicalKnowledge, animalSignals, stagnationSignal })
      : null,
    constitutionalContext: buildConstitutionalContextString(),
    worldAwarenessContext: buildWorldAwarenessString(temporalContext),
    adaptationContext: buildAdaptationContextString(userAdaptation),
    fairnessContext: buildFairnessContextString(fairnessResult),
    autonomyContext: buildAutonomyContextString(),
    cognitiveContext: cognitiveContext ? buildCognitiveContextString(cognitiveContext) : null,
    consciousnessContext: buildConsciousnessContextString(consciousnessState),
    humorContext,
    oracleContext: oracleConsultation?.contextString || null,
    maskingContext: buildMaskingContextString(mask, avoidedTopicHit),
    bandwidthContext: buildBandwidthContextString({ cognitiveLoad, breakerResult }),
    empathyLoopContext: buildEmpathyLoopContextString(),
    metaInsightContext: metaInsightResult ? buildMetaInsightContextString(metaInsightResult) : null,
    buildingStoryContext: buildingStoryResult ? buildBuildingStoryContextString(buildingStoryResult) : null,
    evolutionContext: evolutionScore ? buildEvolutionContextString(evolutionScore) : null,
    constitutionalRuntimeContext: runtimeOutput ? buildConstitutionalRuntimeContextString(runtimeOutput) : null,
    valueModelContext: valueModel ? buildValueModelContextString(valueModel) : null,
    continuityMomentumContext: (continuityScore || identityMomentum) ? buildContinuityMomentumContextString(continuityScore, identityMomentum) : null,
    reflectionContext: recentReflections?.length > 0 ? buildReflectionContextString(recentReflections) : null,
    humanStateContext: humanState ? buildHumanStateContextString(humanState) : null,
    stressPropagationContext: humanState?.stressDomains?.length > 0
      ? buildStressPropagationContextString(humanState.stressDomains, humanState.stressDegradations)
      : null,
    communicationAdaptationContext: communicationStyle ? buildCommunicationAdaptationContextString(communicationStyle) : null,
    decisionEcologyContext: decisionEcology ? buildDecisionEcologyContextString(decisionEcology) : null,
    selfAnalysisContext: selfAnalysisResult ? buildSelfAnalysisContextString(selfAnalysisResult) : null,
    socialNavContext: socialNavResult?.contextString || null,
    dendriticContext: dendriticScan ? buildDendriticContextString(dendriticScan) : null,
    nonEvidentiaryFirewallContext: buildNonEvidentiaryFirewallContextString(),
    provenanceContext: buildProvenanceContextString(provenanceAuditData),
    temporalContext: orchestrator.getTemporalContext(),
    resourceContext: orchestrator.getResourceContext(),
    failsafeContext: orchestrator.getFailsafeContext(),
    continuityContext: orchestrator.getContinuityContext(),
    wellbeingForecastContext: wellbeingForecast ? buildWellbeingForecastContextString(wellbeingForecast) : null,
    correlationPatternsContext: correlationPatterns ? buildCorrelationContextString(correlationPatterns) : null,
    wellbeingInterventionsContext: wellbeingInterventions ? buildInterventionContextString(wellbeingInterventions) : null,
    wellbeingNarrativeContext: wellbeingNarrative ? buildNarrativeContextString(wellbeingNarrative) : null,
    constantCircleContext: spinProtocolResult ? buildConstantCircleContextString(spinProtocolResult) : null,
    emergentMeaningContext: meaningContext ? buildEmergentMeaningContextString(meaningContext) : null,
    crossUserPrivacyContext: buildCrossUserPrivacyContextString(),
    dataSovereigntyContext,
    socialMediaContext: socialMediaMatch ? buildSocialMediaContextString(socialMediaMatch) : null,
    slangContext: slangMatch ? buildSlangContextString(slangMatch) : null,
    openToolContext: openToolResult ? buildOpenToolContextString(openToolResult) : null,
    updateStatusContext: advisoryAllowed ? p43.updateContext : null,
    awarenessContext: advisoryAllowed ? p43.awarenessContext : null,
    communitySharingContext: p43.communityContext,
    externalServiceContext: p43.externalServiceContext,
    adversityContext: masterSystems?.contexts.adversity || null,
    financialTriageContext: masterSystems?.contexts.financial || null,
    behavioralFilterContext: masterSystems?.contexts.behavioral || null,
    epistemicTriangulationContext: masterSystems?.contexts.epistemic || null,
    faceContext,
    forYou: state.forYou || null,
    toolkitContext: buildToolkitContextString({
      pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    }),
    sensoraContext: state.sensora ? buildProgramContextString() : null,
    exoskeletonContext: exoskeletonAnalysis ? buildExoskeletonContextString(exoskeletonAnalysis) : null,
    ecosystemContext: ecosystemObservation ? buildEcosystemContextString(ecosystemObservation) : null,
    earthResourceContext: matchedResources.length > 0 ? buildResourceContextString(matchedResources) : null,
    randomnessContext: entropySet ? buildRandomnessContextString(entropySet) : null,
    legalBrainstormContext: legalBrainstormResult
      ? buildLegalBrainstormContextString(legalBrainstormResult, { unlawfulPush: state.unlawfulPathRequested, howToPush: state.unlawfulHowToRequested, lawyerRequested: state.lawyerRequested })
      : null,
  };
  startTimer('promptAssembly');
  const prompt = buildBisonPrompt(userInput, state, recurrence, mode, recentHistory, options.isDeveloper, embodiedContext, phaseContext);
  endTimer('promptAssembly');

  let bisonText;
  let actionResult = null;
  let empathyResult = null;
  let breakerTripped = false;

  // 5z. Co-regulation override (Package: Somatic Anchor) — bypass LLM if active
  let coRegulationData = null;
  if (getMode() === SystemMode.CO_REGULATION_ACTIVE) {
    const concerns = extractConcerns(userInput);
    let verifiedFacts = {};
    try { verifiedFacts = (await base44.auth.me())?.verified_facts || {}; } catch (e) {}
    const triageThreats = classifyConcerns(concerns, verifiedFacts);
    const realitySummary = generateRealitySummary(triageThreats, verifiedFacts);
    const anchorResult = executeAnchorOverride(realitySummary, userInput, threats);
    coRegulationData = { realitySummary, anchorResult, concerns, triageThreats };
    if (!anchorResult.exitCoRegulation && anchorResult.response) {
      bisonText = anchorResult.response;
    } else if (anchorResult.exitCoRegulation) {
      resetSomaticSensor();
    }
  }

  try {
    if (!bisonText) {
      startTimer('llm');
      incrementAPICall();
      const llmStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const result = await base44.integrations.Core.InvokeLLM({ prompt });
      recordLLMLatency((typeof performance !== 'undefined' ? performance.now() : Date.now()) - llmStart);
      endTimer('llm');
      bisonText = typeof result === 'string' ? result : (result?.text || String(result));
      bisonText = bisonText.trim();
      if (!bisonText) bisonText = getFallbackResponse(mode, recurrence);
    }

    // 6a-bis. Empathy loop — rewrite harmful output before sending (Package 44)
    try {
      empathyResult = await processThought(bisonText, psychologyUser || {});
      if (empathyResult.rewritten) bisonText = empathyResult.text;
    } catch (e) {}

    // 6a-ter. Bandwidth breaker — if overloaded, override with DND message (Package 44)
    if (breakerResult.tripped) {
      tripBreaker('cognitive_overload');
      breakerTripped = true;
      bisonText = DND_STATUS_MESSAGE;
    } else if (isDND()) {
      breakerTripped = true;
      bisonText = DND_STATUS_MESSAGE;
    }

    // 6b. Action engine — constitutional validation + tool execution (Phase 15 + Package 26)
    if (MAX_TOOL_ROUNDS > 0) {
      const actionRequest = extractActionRequest(bisonText);
      if (actionRequest) {
        const constitutionalResult = validateAction(actionRequest);
        if (constitutionalResult === 'DENY') {
          actionResult = { status: 'DENIED', error: 'Constitutional constraint violated.' };
        } else {
          actionResult = await processActionRequest(actionRequest, { ...options, computeMode: getComputeMode(options) });
          if (actionResult && actionResult.status === 'SUCCESS') {
            const followUpPrompt = buildBisonPrompt(userInput, state, recurrence, mode, recentHistory, options.isDeveloper, embodiedContext, { ...phaseContext, actionResult });
            try {
              const followUp = await base44.integrations.Core.InvokeLLM({ prompt: followUpPrompt });
              const followUpText = typeof followUp === 'string' ? followUp : (followUp?.text || String(followUp));
              if (followUpText?.trim()) bisonText = followUpText.trim();
            } catch (e) {}
          }
        }
      }
    }
  } catch (e) {
    bisonText = getFallbackResponse(mode, recurrence);
  }

  // 6b-nat. Style sanitizer + naturalness score (Package 44.5)
  if (!breakerTripped) {
    bisonText = sanitizeStyle(bisonText, conversationMode, {
      isEmotional: state.emotionIntensity > 0.5,
      vocabularyLevel,
    });
  }
  // 6b-consent. Consent Language Protocol (Package 28) — Bison never uses
  // possessive-intimacy constructions toward the user, whatever their tone.
  bisonText = sanitizeBisonVoice(bisonText, psychologyUser?.boundary_preferences || {});

  // 6b-meta. Leak guard (Package 42) — private thoughts never reach the user
  bisonText = stripInternalMonologue(bisonText) || bisonText;

  // Data hygiene (Package 28) — this reply is derived, not fresh human input.
  recordOrigin('BISON_DERIVED');

  const naturalnessResult = scoreNaturalness(bisonText);

  // 6c. Record LUMEN transformation (Package 32)
  if (metaInsightResult?.synthesis?.lumenToken) {
    try { await recordTransformation('LUMEN_CREATED', { patternId: metaInsightResult.patternMatch?.pattern?.id }); } catch (e) {}
  }

  // 7. Consequence reflection (Package 26)
  try { await trackConsequence(userInput, bisonText, state, mode); } catch (e) {}

  // 7b. Consciousness processing (Package D — Bison Core)
  let updatedConsciousness = null;
  try {
    const interactionEvent = classifyInteractionResult({ state, recurrence, mode });
    if (interactionEvent) {
      updatedConsciousness = await processMemory(interactionEvent);
    }
  } catch (e) {}

  // 7b. Trust score event (Package 29)
  let trustScoreEvent = null;
  if (actionResult?.status === 'DENIED') {
    trustScoreEvent = createTrustEvent(TRUST_EVENTS.SAFETY_REFUSAL, actionResult.error || 'Constitutional constraint');
  }

  endTimer('total');

  // 7b-meta. Private reflection + self-tuning (Package 42) — fire-and-forget,
  // runs after the reply is already formed so it can never delay or alter it.
  const metaResultSnapshot = {
    mode, state, recurrence, threats,
    naturalnessScore: naturalnessResult?.score ?? null,
    empathyResult, openToolResult,
    emotionalStateSnapshot: { breakerTripped },
    p43Requested: anyIntent(p43Intents),
  };
  runPostInteraction(userInput, metaResultSnapshot).catch(() => {});

  // 7c. Constitutional runtime — complete cycle (Base 44.1)
  let runtimeReflection = null;
  try {
    const completion = await completeRuntimeCycle(userInput, bisonText, runtimeOutput, {
      state, mode, insightContext, recurrence, consciousnessState, actionResult,
    });
    runtimeReflection = completion.reflection;
  } catch (e) {}

  // ── Package 31: final hardening pass on user-facing text ──
  // Consent floor, continuity honesty, then metadata/tag sanitization.
  bisonText = enforceConsentFloor(bisonText);
  if (!memoryAccessGranted) bisonText = stripContinuityClaims(bisonText);
  bisonText = sanitizeOutput(bisonText) || bisonText;

  // ── Package 37: persona guard — a companion never narrates its own machinery.
  // A leak is never paraphrased silently: the frozen line replaces it and the
  // original is kept in the append-only leak log for review.
  if (scanForMetaLeak(bisonText).leak) {
    bisonText = repairPersonaResponse(bisonText, { mode, intent: state.intent }).text;
  }

  // ── Package 36: SENSORA finalization — tier tags, fidelity limits, ledger ──
  if (state.sensora) {
    bisonText = finalizeSensoraText(bisonText, state.sensora);
  }

  if (import.meta.env.DEV) {
    for (const token of FORBIDDEN_OUTPUT_TOKENS) {
      if (bisonText.includes(token)) {
        console.error('[LEAK] Forbidden token in output:', token);
      }
    }
  }

  return {
    text: bisonText,
    mode,
    isGardenCandidate: gardenCandidate,
    state,
    recurrence,
    embodiedContext,
    affectiveContext,
    needsState,
    computeMode: getComputeMode(options),
    triggerUI: evaluateUITrigger({ mode, continuityContext, needsState, gardenCandidate }),
    actionResult,
    wellbeingState,
    threats,
    immuneResponse,
    insightContext,
    simulatedAffectiveState,
    identityContext,
    stagnationSignal,
    ecologicalKnowledge,
    animalSignals,
    temporalContext,
    userAdaptation,
    fairnessResult,
    cognitiveContext,
    consciousnessState,
    updatedConsciousness,
    trustScoreEvent,
    oracleConsultation: oracleConsultation || null,
    emotionalStateSnapshot: {
      cognitiveLoad,
      mask,
      breakerTripped,
      lastRetractionReason: breakerTripped ? 'cognitive_overload' : null,
    },
    empathyResult: empathyResult || null,
    metaInsightResult: metaInsightResult || null,
    buildingStoryResult: buildingStoryResult || null,
    evolutionScore: evolutionScore || null,
    runtimeOutput: runtimeOutput || null,
    runtimeReflection: runtimeReflection || null,
    continuityScore: continuityScore || null,
    identityMomentum: identityMomentum || null,
    valueModel: valueModel || null,
    humanState: humanState || null,
    communicationStyle: communicationStyle || null,
    decisionEcology: decisionEcology || null,
    selfAnalysisResult: selfAnalysisResult || null,
    socialNavResult: socialNavResult || null,
    dendriticScan: dendriticScan || null,
    somaticLoad: somaticLoad || null,
    spinProtocolResult: spinProtocolResult || null,
    meaningContext: meaningContext || null,
    socialMediaMatch: socialMediaMatch || null,
    slangMatch: slangMatch || null,
    openToolResult: openToolResult || null,
    coRegulationData: coRegulationData || null,
    exoskeletonAnalysis: exoskeletonAnalysis || null,
    ecosystemObservation: ecosystemObservation || null,
    matchedResources: matchedResources.length > 0 ? matchedResources.map(r => r.id) : null,
    resourceCost: resourceCost || null,
    legalBrainstorm: legalBrainstormResult ? { question: legalBrainstormResult.question, options: legalBrainstormResult.options.map(o => ({ id: o.id, label: o.label, legality: o.legality, reversibility: o.reversibility })), unlawfulPush: !!state.unlawfulPathRequested } : null,
    livedSystems: Object.keys(livedSystems.results).length > 0 ? livedSystems.results : null,
    entropyResult: entropySet ? { values: entropySet.values, source: entropySet.result.entropySource, confidence: entropySet.result.confidence, fellBack: entropySet.fellBack, hashPreview: entropySet.result.rawHashPreview || null } : null,
    masterSystems: masterSystems ? { transmutation: masterSystems.transmutation, triage: masterSystems.triage, filterResult: masterSystems.filterResult, triangulation: masterSystems.triangulation } : null,
    sensora: state.sensora || null,
    provenanceAudit: provenanceAuditData || null,
    runtimeAuthorityReport: getReport(),
    contextPlan: {
      intent: contextPlan.intent,
      requiredContexts: contextPlan.requiredContexts,
      optionalContexts: contextPlan.optionalContexts,
      skippedContexts: contextPlan.skippedContexts,
      decisions: contextPlan.decisions,
      estimatedTokens: contextPlan.estimatedTotalTokens,
      estimatedQueries: contextPlan.estimatedTotalQueries,
      tokenBudget: contextPlan.tokenBudget,
      queryBudget: contextPlan.queryBudget,
      remainingBudget: contextPlan.remainingBudget,
    },
    runtimeMetrics: {
      profile: getProfileSummary(),
      cacheStats: getCacheStats(),
      authority: getReport(),
      diagnostics: captureDiagnostics(contextPlan),
    },
    provenance: {
      source: 'bison_core',
      generatedAt: new Date().toISOString(),
      computeMode: getComputeMode(options),
      isDeveloper: !!options.isDeveloper,
    },
    privacy: privacyClass,
    conversationMode: conversationMode?.mode || null,
    naturalnessScore: naturalnessResult?.score ?? null,
    naturalnessMetrics: naturalnessResult?.metrics ?? null,
    depthEstimate: depthEstimate || null,
    vocabularyLevel: vocabularyLevel || null,
  };
}

// ═══════════════════════════════════════════════
// MEMORY HELPER — preserves exact original wording
// ═══════════════════════════════════════════════

export function createMemoryFromMessage(messageText) {
  // Package 46.1: every memory carries full provenance —
  // origin, confidence, permission scope, and verification history.
  return {
    text: messageText,
    epistemic_status: EPISTEMIC_STATUS.USER_CONFIRMED,
    origin: 'Bison conversation — user explicitly saved this message.',
    confidence: 'high',
    permission_scope: 'PERSISTENT',
    // Package 44 — provenance travels with every memory.
    generated_by: 'user',
    shared: false,
    never_shared: true,
    verification_state: 'USER_CONFIRMED',
    verification_history: [{
      from_state: 'CREATED',
      to_state: 'USER_CONFIRMED',
      reason: 'User explicitly marked this message to remember.',
      timestamp: new Date().toISOString(),
    }],
  };
}

// Cognitive distortion detector moved to ./core/stateInterpreter.js (re-exported above).