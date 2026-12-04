// ═══════════════════════════════════════════════
// CONSTRAINED RECONSTRUCTION OPTIMISER (Package 36, System 5)
// X* = argmin over the Guardian-approved set S only. The optimiser cannot
// expand S, and cannot trade safety for fidelity. Candidates without an
// approval token are dropped before the model ever sees them.
// ═══════════════════════════════════════════════

import { scorePerModality, weightedScore } from './fidelityScorer';

export function proposeCandidate(profile, approvedOptions = [], userPreferences = {}) {
  const approved = (approvedOptions || []).filter(o => o && o.approvalToken);
  if (approved.length === 0) return null;

  const preferred = userPreferences?.modality
    ? approved.find(o => o.modality === userPreferences.modality)
    : null;
  const option = preferred || approved[0];

  const modalities = scorePerModality(profile?.candidate || {}, userPreferences?.reference || {});

  return {
    candidate: {
      profileId: profile?.identity?.profileId || null,
      modality: option.modality,
      optionId: option.id,
    },
    predictedFidelity: weightedScore(modalities, userPreferences?.weights),
    cost: Number(userPreferences?.cost ?? 0),
    resources: approved.map(o => o.modality),
    approvalToken: option.approvalToken,
    modalities,
  };
}

export function rankCandidates(candidates = []) {
  return (candidates || [])
    .filter(c => c && c.approvalToken)
    .sort((a, b) => (Number(b.predictedFidelity) || 0) - (Number(a.predictedFidelity) || 0));
}