// ═══════════════════════════════════════════════
// PERCEPTUAL FIDELITY SCORER (Package 36, System 6)
// Scores per modality. The scalar is a summary only, never the final word,
// and it may never be shown without its limitations attached.
// ═══════════════════════════════════════════════

export const SCORED_MODALITIES = ['vision', 'audio', 'aroma', 'taste', 'texture', 'touch'];

// §14 example weights. User-context dependent, not fixed doctrine.
export const DEFAULT_WEIGHTS = { vision: 15, audio: 10, aroma: 25, taste: 30, texture: 20 };

const clamp = v => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));

export function scorePerModality(candidate = {}, reference = {}) {
  const scores = {};
  for (const modality of SCORED_MODALITIES) {
    const value = candidate?.modalities?.[modality] ?? candidate?.[modality];
    scores[modality] = Number.isFinite(Number(value)) ? clamp(value) : 0;
  }
  return scores;
}

export function weightedScore(modalities = {}, weights = DEFAULT_WEIGHTS) {
  const keys = Object.keys(weights).filter(k => Number.isFinite(Number(modalities[k])));
  const totalWeight = keys.reduce((sum, k) => sum + Number(weights[k]), 0);
  if (totalWeight === 0) return 0;
  const sum = keys.reduce((acc, k) => acc + Number(modalities[k]) * Number(weights[k]), 0);
  return Math.round((sum / totalWeight) * 10) / 10;
}

export const FIDELITY_LIMITATION =
  'Weighted score conceals cross-modal interactions. Individual perception varies. Not a clinical or nutritional measure.';

export function describeLimitations(score) {
  const value = Number.isFinite(Number(score)) ? `Fidelity summary ${score}/100. ` : '';
  return `${value}${FIDELITY_LIMITATION}`;
}