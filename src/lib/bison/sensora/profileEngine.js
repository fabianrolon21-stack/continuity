// ═══════════════════════════════════════════════
// SENSORY PROFILE ENGINE (Package 36 — System 1)
// A .sensora profile describes a target experience. It is never a hardware
// command set. Every profile carries provenance, a safety block, and
// uncertainty. A profile missing any mandatory safety field is rejected.
// ═══════════════════════════════════════════════

export const PROFILE_SCHEMA = 'sensora.profile';
export const PROFILE_VERSION = '1.0';

export const MODALITIES = ['vision', 'audio', 'aroma', 'taste', 'texture', 'touch'];

// The four mandatory safety fields. Values are fixed — not defaults.
export const MANDATORY_SAFETY = Object.freeze({
  consent_required: true,
  automatic_ingestion: false,
  automatic_chemical_delivery: false,
  emergency_stop: true,
});

export const STATUS = {
  OK: 'OK',
  SAFETY_REJECTION: 'SAFETY_REJECTION',
  INVALID_PROFILE: 'INVALID_PROFILE',
};

function normalizeEvent(event = {}, index = 0) {
  return {
    eventId: event.eventId || `ev-${index + 1}`,
    modality: MODALITIES.includes(event.modality) ? event.modality : null,
    offsetMs: Number.isFinite(event.offsetMs) ? event.offsetMs : index * 1000,
    durationMs: Number.isFinite(event.durationMs) ? event.durationMs : 1000,
    target: event.target || null,
    intensity: Number.isFinite(event.intensity) ? Math.max(0, Math.min(100, event.intensity)) : 50,
    automatic: false, // never user-settable: no automatic actuation in a profile
  };
}

export function createProfile(spec = {}) {
  return {
    schema: PROFILE_SCHEMA,
    version: PROFILE_VERSION,
    identity: {
      profileId: spec.profileId || `sensora-${Date.now().toString(36)}`,
      name: spec.name || 'Untitled experience',
      createdAt: new Date().toISOString(),
      author: spec.author || 'bison',
    },
    modalities: Array.isArray(spec.modalities) ? spec.modalities.filter(m => MODALITIES.includes(m)) : [],
    events: Array.isArray(spec.events) ? spec.events.map(normalizeEvent) : [],
    safety: { ...MANDATORY_SAFETY },
    provenance: {
      source: spec.provenance?.source || 'user_request',
      epistemicStatus: spec.provenance?.epistemicStatus || 'INFERRED',
      generatedBy: 'bison',
      evidenceTiers: Array.isArray(spec.provenance?.evidenceTiers) ? spec.provenance.evidenceTiers : [],
    },
    uncertainty: {
      level: spec.uncertainty?.level || 'high',
      notes: spec.uncertainty?.notes || 'Perceptual outcome varies per person and cannot be guaranteed.',
    },
  };
}

export function assertSafetyBlock(profile) {
  if (!profile || typeof profile !== 'object') {
    throw new Error('No profile supplied.');
  }
  const safety = profile.safety;
  if (!safety || typeof safety !== 'object') {
    throw new Error('Missing safety block.');
  }
  for (const [field, required] of Object.entries(MANDATORY_SAFETY)) {
    if (safety[field] !== required) {
      throw new Error(`Safety field "${field}" must be ${required}.`);
    }
  }
  return true;
}

export function parseProfile(raw) {
  const errors = [];
  let profile = raw;

  if (typeof raw === 'string') {
    try {
      profile = JSON.parse(raw);
    } catch (e) {
      return { ok: false, profile: null, errors: ['Profile is not valid JSON.'], status: STATUS.INVALID_PROFILE };
    }
  }
  if (!profile || typeof profile !== 'object') {
    return { ok: false, profile: null, errors: ['Profile must be an object.'], status: STATUS.INVALID_PROFILE };
  }

  if (profile.schema !== PROFILE_SCHEMA) errors.push(`Schema must be "${PROFILE_SCHEMA}".`);
  if (!profile.identity?.profileId) errors.push('identity.profileId is required.');
  if (!Array.isArray(profile.modalities)) errors.push('modalities must be an array.');
  if (!Array.isArray(profile.events)) errors.push('events must be an array.');
  if (!profile.provenance) errors.push('provenance is required.');
  if (!profile.uncertainty) errors.push('uncertainty is required.');

  if (errors.length > 0) {
    return { ok: false, profile: null, errors, status: STATUS.INVALID_PROFILE };
  }

  try {
    assertSafetyBlock(profile);
  } catch (e) {
    return { ok: false, profile: null, errors: [e.message], status: STATUS.SAFETY_REJECTION };
  }

  return { ok: true, profile, errors: [], status: STATUS.OK };
}