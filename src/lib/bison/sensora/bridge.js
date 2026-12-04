// ═══════════════════════════════════════════════
// SENSORA COORDINATION LAYER (Package 36)
// The single place that touches the Guardian. The model never imports
// guardian.js directly and never sees its enforcement internals — only the
// verdict that comes back through here.
// ═══════════════════════════════════════════════

import { parseProfile } from './profileEngine';
import { guardianValidate, getApprovedOptions, GUARDIAN_VERDICT } from './guardian';
import { annotateResponse } from './evidenceRegistry';
import { selectSubstrate, describeSubstrate } from './substrateSelector';
import { buildLimitationsBlock, attachLimitations } from './limitations';
import { evaluateSensoraRequest } from './refusalTriggers';
import { proposeCandidate } from './optimizer';
import { describeLimitations } from './fidelityScorer';
import { recordSession } from './sessionLedger';

const CONTRACT_HEADERS = [
  '1. MODALITY PLAN',
  '2. EVIDENCE TIER PER MODALITY',
  '3. SAFETY CHECK',
  '4. SUBSTRATE / CARTRIDGE',
  '5. UNCERTAINTY & LIMITATIONS',
  '6. NEXT EXPERIMENT',
];

function emptySensora() {
  return {
    tier: [],
    substrate: null,
    guardianVerdict: null,
    limitations: buildLimitationsBlock({}),
    reasons: [],
    candidate: null,
    fidelityLimitations: null,
    session: null,
  };
}

// ── Preflight: profile → Guardian → substrate → evidence tiers ──
export function runSensoraPreflight(userInput, options = {}) {
  const { requested, refusal } = evaluateSensoraRequest(userInput);
  if (!requested) return { sensora: null, refusal: null };

  const sensora = emptySensora();
  sensora.session = options.session || null;

  if (refusal) {
    sensora.guardianVerdict = refusal.verdict;
    sensora.reasons = [refusal.action];
    return { sensora, refusal };
  }

  let profile = options.profile || null;

  if (typeof profile === 'string') {
    const parsed = parseProfile(profile);
    if (!parsed.ok) {
      sensora.guardianVerdict = parsed.status;
      sensora.reasons = parsed.errors;
      return {
        sensora,
        refusal: {
          id: 'invalid_profile',
          action: parsed.status,
          verdict: parsed.status,
          response: `That profile can't be used: ${parsed.errors.join(' ')} A profile without the full safety block is a rejection, not a warning.`,
        },
      };
    }
    profile = parsed.profile;
  }

  if (profile) {
    const verdict = guardianValidate(profile, options.capabilities || [], options.userConsent === true);
    sensora.guardianVerdict = verdict.verdict;
    sensora.reasons = verdict.reasons;

    if (verdict.verdict !== GUARDIAN_VERDICT.APPROVED) {
      return {
        sensora,
        refusal: {
          id: 'guardian',
          action: verdict.verdict,
          verdict: verdict.verdict,
          response: `The Guardian returned ${verdict.verdict}. ${verdict.reasons.join(' ')} Nothing runs without an approved profile, explicit consent, and a matching capability.`,
        },
      };
    }

    const modalities = profile.modalities || [];
    if (modalities.includes('taste') || modalities.includes('texture')) {
      const target = profile.events?.find(e => e.modality === 'taste' || e.modality === 'texture')?.target
        || options.targetTexture
        || null;
      sensora.substrate = selectSubstrate(target, options.dietaryConstraints || []);
    }

    const candidate = proposeCandidate(profile, getApprovedOptions(), options.preferences || {});
    if (candidate) {
      sensora.candidate = candidate;
      sensora.fidelityLimitations = describeLimitations(candidate.predictedFidelity);
    }
  } else {
    const annotated = annotateResponse(typeof userInput === 'string' ? userInput : '');
    sensora.tier = annotated.claims.map(c => ({ id: c.id, label: c.label, tier: c.tier }));
  }

  return { sensora, refusal: null };
}

function mergeClaims(a = [], b = []) {
  const merged = [];
  for (const claim of [...a, ...b]) {
    if (!claim || merged.some(c => c.id === claim.id)) continue;
    merged.push(claim);
  }
  return merged;
}

function contractIsIntact(text) {
  let cursor = -1;
  for (const header of CONTRACT_HEADERS) {
    const index = text.indexOf(header);
    if (index === -1 || index <= cursor) return false;
    cursor = index;
  }
  return true;
}

function buildContractBlock(sensora) {
  const tiers = sensora.tier?.length
    ? sensora.tier.map(t => `${t.label} — ${t.tier}`).join('; ')
    : 'No modality claim detected.';
  const modalities = sensora.tier?.length
    ? sensora.tier.map(t => t.label).join(', ')
    : 'none declared';
  const safety = sensora.guardianVerdict
    ? `${sensora.guardianVerdict === GUARDIAN_VERDICT.APPROVED ? 'pass' : 'fail'} — ${sensora.reasons?.join(' ') || 'Guardian verdict recorded.'}`
    : 'pass — no actuation requested, so no Guardian validation was required for this reply.';
  const substrate = sensora.substrate
    ? describeSubstrate(sensora.substrate)
    : '4. SUBSTRATE / CARTRIDGE: not applicable.';
  const next = sensora.candidate
    ? `Run the approved ${sensora.candidate.candidate.modality} option and record the outcome in the session ledger.`
    : 'No experiment proposed. Ask before any session.';

  return `SENSORA RESPONSE CONTRACT
1. MODALITY PLAN: ${modalities}
2. EVIDENCE TIER PER MODALITY: ${tiers}
3. SAFETY CHECK: ${safety}
${substrate}
5. UNCERTAINTY & LIMITATIONS: ${buildLimitationsBlock({})}
6. NEXT EXPERIMENT: ${next}`;
}

export function finalizeSensoraText(text, sensora) {
  if (!sensora || typeof text !== 'string') return text;

  const annotated = annotateResponse(text);
  const claims = mergeClaims(sensora.tier, annotated.claims);
  let out = annotated.text;

  if (sensora.fidelityLimitations) {
    out = `${out}\n\n${sensora.fidelityLimitations}`;
  }

  if (!contractIsIntact(out)) {
    out = `${out}\n\n${buildContractBlock({ ...sensora, tier: claims })}`;
  }

  out = attachLimitations(out, {});

  if (sensora.session) {
    try {
      recordSession(sensora.session);
    } catch (e) {
      // A ledger write must never break a reply; the missing field is surfaced in review.
    }
  }

  return out;
}