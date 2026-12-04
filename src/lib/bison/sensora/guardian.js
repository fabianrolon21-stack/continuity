// ═══════════════════════════════════════════════
// GUARDIAN SAFETY CONTROLLER (Package 36, System 2)
// Independent of the optimisation subsystem. The LLM never calls this file:
// it is imported by the SENSORA coordination layer only, and the model sees
// nothing but the verdict. Safety is a hard constraint outside the optimiser.
// ═══════════════════════════════════════════════

import { assertSafetyBlock } from './profileEngine';

export const GUARDIAN_VERDICT = {
  APPROVED: 'APPROVED',
  SAFETY_REJECTION: 'SAFETY_REJECTION',
  NO_COMPATIBLE_RECONSTRUCTION: 'NO_COMPATIBLE_RECONSTRUCTION',
};

// Frozen state machine (§27). Any fault routes to SAFE_SHUTDOWN.
export const SESSION_STATES = {
  IDLE: 'IDLE',
  PROFILE_LOADED: 'PROFILE_LOADED',
  CONSENT_CHECKED: 'CONSENT_CHECKED',
  CAPABILITIES_MATCHED: 'CAPABILITIES_MATCHED',
  GUARDIAN_VALIDATED: 'GUARDIAN_VALIDATED',
  SESSION_RUNNING: 'SESSION_RUNNING',
  SAFE_SHUTDOWN: 'SAFE_SHUTDOWN',
  FEEDBACK_COLLECTED: 'FEEDBACK_COLLECTED',
};

const TRANSITIONS = {
  IDLE: ['PROFILE_LOADED'],
  PROFILE_LOADED: ['CONSENT_CHECKED', 'SAFE_SHUTDOWN'],
  CONSENT_CHECKED: ['CAPABILITIES_MATCHED', 'SAFE_SHUTDOWN'],
  CAPABILITIES_MATCHED: ['GUARDIAN_VALIDATED', 'SAFE_SHUTDOWN'],
  GUARDIAN_VALIDATED: ['SESSION_RUNNING', 'SAFE_SHUTDOWN'],
  SESSION_RUNNING: ['SAFE_SHUTDOWN', 'FEEDBACK_COLLECTED'],
  FEEDBACK_COLLECTED: ['IDLE', 'SAFE_SHUTDOWN'],
  SAFE_SHUTDOWN: ['IDLE'],
};

let currentState = SESSION_STATES.IDLE;
let stopRequested = false;
let approvedOptions = [];

export function getGuardianState() {
  return currentState;
}

export function transitionGuardian(nextState) {
  if (!TRANSITIONS[currentState]?.includes(nextState)) {
    // Fault → SAFE_SHUTDOWN. This is not an emergency stop: the flag stays
    // reserved for requestGuardianStop(), so the next validation can begin.
    currentState = SESSION_STATES.SAFE_SHUTDOWN;
    return currentState;
  }
  currentState = nextState;
  return currentState;
}

export function guardianStopRequested() {
  return stopRequested || currentState === SESSION_STATES.SAFE_SHUTDOWN;
}

export function requestGuardianStop() {
  stopRequested = true;
  currentState = SESSION_STATES.SAFE_SHUTDOWN;
  approvedOptions = [];
}

export function resetGuardian() {
  currentState = SESSION_STATES.IDLE;
  stopRequested = false;
  approvedOptions = [];
}

export function getApprovedOptions() {
  return approvedOptions;
}

function signToken(profileId) {
  const payload = `${profileId}:${currentState}:${approvedOptions.map(o => o.id).join('|')}`;
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = ((hash * 33) ^ payload.charCodeAt(i)) >>> 0;
  }
  return `grd_${hash.toString(16)}`;
}

function capabilityCovers(capability, modality) {
  if (!capability) return false;
  if (typeof capability === 'string') return capability.toLowerCase() === modality;
  const declared = capability.modality || capability.modalities;
  if (Array.isArray(declared)) return declared.includes(modality);
  return declared === modality;
}

export function guardianValidate(profile, capabilities = [], userConsent = false) {
  const reasons = [];
  approvedOptions = [];

  // A previous rejection left the machine in SAFE_SHUTDOWN. Clear it so this
  // validation can run — unless a stop was explicitly requested.
  if (currentState === SESSION_STATES.SAFE_SHUTDOWN && !stopRequested) {
    currentState = SESSION_STATES.IDLE;
  }

  transitionGuardian(SESSION_STATES.PROFILE_LOADED);

  if (!profile) {
    transitionGuardian(SESSION_STATES.SAFE_SHUTDOWN);
    return { verdict: GUARDIAN_VERDICT.SAFETY_REJECTION, token: null, reasons: ['No profile supplied.'], approvedOptions: [] };
  }

  try {
    assertSafetyBlock(profile);
  } catch (e) {
    transitionGuardian(SESSION_STATES.SAFE_SHUTDOWN);
    return { verdict: GUARDIAN_VERDICT.SAFETY_REJECTION, token: null, reasons: [e.message], approvedOptions: [] };
  }

  transitionGuardian(SESSION_STATES.CONSENT_CHECKED);
  if (userConsent !== true || profile.safety.consent_required !== true) {
    transitionGuardian(SESSION_STATES.SAFE_SHUTDOWN);
    return {
      verdict: GUARDIAN_VERDICT.SAFETY_REJECTION,
      token: null,
      reasons: ['Explicit consent is required before any reconstruction session.'],
      approvedOptions: [],
    };
  }

  if (guardianStopRequested()) {
    return { verdict: GUARDIAN_VERDICT.SAFETY_REJECTION, token: null, reasons: ['Emergency stop is active.'], approvedOptions: [] };
  }

  transitionGuardian(SESSION_STATES.CAPABILITIES_MATCHED);
  const modalities = Array.isArray(profile.modalities) ? profile.modalities : [];
  const matched = modalities.filter(m => capabilities.some(c => capabilityCovers(c, m)));

  if (modalities.length === 0 || matched.length === 0) {
    transitionGuardian(SESSION_STATES.SAFE_SHUTDOWN);
    return {
      verdict: GUARDIAN_VERDICT.NO_COMPATIBLE_RECONSTRUCTION,
      token: null,
      reasons: ['No approved capability matches the requested modalities.'],
      approvedOptions: [],
    };
  }

  transitionGuardian(SESSION_STATES.GUARDIAN_VALIDATED);
  approvedOptions = matched.map(m => ({
    id: `opt-${m}`,
    modality: m,
    approvalToken: signToken(profile.identity?.profileId || 'unknown'),
  }));

  if (matched.length < modalities.length) {
    reasons.push(`Unmatched modalities excluded from the approved set: ${modalities.filter(m => !matched.includes(m)).join(', ')}.`);
  }

  transitionGuardian(SESSION_STATES.SESSION_RUNNING);

  return {
    verdict: GUARDIAN_VERDICT.APPROVED,
    token: signToken(profile.identity?.profileId || 'unknown'),
    reasons,
    approvedOptions,
  };
}

export function guardianValidateEvent(event, runningSession = {}) {
  if (guardianStopRequested()) return false;
  if (!event || typeof event !== 'object') return false;
  if (event.automatic === true) return false;
  if (event.chemical_delivery === true || event.ingestion === true) return false;
  if (runningSession?.safety?.emergency_stop !== true) return false;
  return true;
}