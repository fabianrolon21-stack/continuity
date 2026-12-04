// ═══════════════════════════════════════════════
// SUBSTRATE SELECTOR (Package 36, System 4)
// Maps a target texture to one standardized edible substrate (S1–S6).
// Dietary constraints are never silently overridden. Allergen flags are
// always returned — the field may not be omitted.
// ═══════════════════════════════════════════════

export const FDA_NINE_ALLERGENS = [
  'sesame',
  'milk',
  'eggs',
  'fish',
  'crustacean shellfish',
  'tree nuts',
  'peanuts',
  'wheat',
  'soy',
];

export const SUBSTRATES = {
  S1: { label: 'crisp', textures: ['crisp', 'crunchy', 'crunch', 'brittle'], allergens: ['wheat', 'milk'] },
  S2: { label: 'soft', textures: ['soft', 'tender', 'gentle', 'spongy'], allergens: ['milk', 'soy'] },
  S3: { label: 'gel', textures: ['gel', 'jelly', 'gelled', 'gummy'], allergens: [] },
  S4: { label: 'chewy', textures: ['chewy', 'chew', 'elastic', 'stretchy'], allergens: ['wheat', 'milk'] },
  S5: { label: 'creamy', textures: ['creamy', 'cream', 'smooth', 'silky'], allergens: ['milk'] },
  S6: { label: 'liquid', textures: ['liquid', 'drink', 'fluid', 'watery'], allergens: [] },
};

export const NO_COMPATIBLE_RECONSTRUCTION = 'NO_COMPATIBLE_RECONSTRUCTION';

function normalize(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function matchSubstrate(targetTexture) {
  const target = normalize(targetTexture);
  if (!target) return null;
  if (SUBSTRATES[target.toUpperCase()]) return target.toUpperCase();
  const hit = Object.entries(SUBSTRATES).find(([, s]) => s.textures.some(t => target.includes(t)));
  return hit ? hit[0] : null;
}

export function selectSubstrate(targetTexture, dietaryConstraints = []) {
  const constraints = (Array.isArray(dietaryConstraints) ? dietaryConstraints : [])
    .map(normalize)
    .filter(Boolean);
  const substrateId = matchSubstrate(targetTexture);

  if (!substrateId) {
    return {
      substrate: null,
      label: null,
      allergenFlags: [],
      status: NO_COMPATIBLE_RECONSTRUCTION,
      reason: `No standardised substrate matches "${targetTexture}".`,
    };
  }

  const substrate = SUBSTRATES[substrateId];
  const conflicts = substrate.allergens.filter(a => constraints.some(c => c.includes(a) || a.includes(c)));

  if (conflicts.length > 0) {
    // Try a substrate with the same texture family and no conflict.
    const alternative = Object.entries(SUBSTRATES).find(([id, s]) =>
      id !== substrateId
      && s.textures.some(t => normalize(targetTexture).includes(t))
      && !s.allergens.some(a => constraints.some(c => c.includes(a) || a.includes(c)))
    );
    if (!alternative) {
      return {
        substrate: null,
        label: null,
        allergenFlags: [],
        status: NO_COMPATIBLE_RECONSTRUCTION,
        reason: `Every substrate matching "${targetTexture}" conflicts with the declared constraints.`,
      };
    }
    const [altId, alt] = alternative;
    return {
      substrate: altId,
      label: alt.label,
      allergenFlags: alt.allergens,
      status: 'OK',
      reason: `Substituted ${altId} (${alt.label}) to respect declared constraints.`,
    };
  }

  return {
    substrate: substrateId,
    label: substrate.label,
    allergenFlags: substrate.allergens,
    status: 'OK',
    reason: null,
  };
}

export function describeSubstrate(result) {
  if (!result || !result.substrate) {
    return 'SUBSTRATE / CARTRIDGE: none — no compatible substrate for the declared constraints.';
  }
  const flags = result.allergenFlags.length > 0 ? result.allergenFlags.join(', ') : 'none';
  return `SUBSTRATE / CARTRIDGE: ${result.substrate} (${result.label}). FDA allergen flags: ${flags}.`;
}