// ═══════════════════════════════════════════════
// EVIDENCE TIER REGISTRY (Package 36, System 3)
// Every modality claim carries one of five tiers. Bison may never blur them.
// ═══════════════════════════════════════════════

export const TIERS = {
  ESTABLISHED: 'established',
  LAB_DEMONSTRATED: 'lab_demonstrated',
  COMMERCIAL: 'commercial',
  HYPOTHETICAL: 'hypothetical',
  NOT_ESTABLISHED: 'not_established',
};

export const EVIDENCE_REGISTRY = {
  vision_audio_haptics: {
    tier: TIERS.ESTABLISHED,
    label: 'vision / audio / haptics',
    keywords: ['vision and audio', 'vision, audio', 'haptics', 'haptic'],
  },
  headset_free_panorama: {
    tier: TIERS.ESTABLISHED,
    label: 'headset-free panorama',
    keywords: ['headset-free', 'headset free', 'panorama'],
  },
  glasses_free_autostereoscopic: {
    tier: TIERS.COMMERCIAL,
    label: 'glasses-free autostereoscopic display',
    keywords: ['glasses-free', 'glasses free', 'autostereoscopic', 'parallax barrier'],
  },
  light_field_full_parallax: {
    tier: TIERS.HYPOTHETICAL,
    label: 'light-field full parallax',
    keywords: ['light field', 'light-field'],
  },
  aroma_classification: {
    tier: TIERS.LAB_DEMONSTRATED,
    label: 'aroma classification',
    keywords: ['aroma classification', 'aroma', 'scent', 'smell'],
  },
  aroma_universal_reconstruction: {
    tier: TIERS.HYPOTHETICAL,
    label: 'universal aroma reconstruction',
    keywords: ['universal aroma', 'reconstruct any scent', 'reconstruct scent'],
  },
  taste_delivery: {
    tier: TIERS.LAB_DEMONSTRATED,
    label: 'taste delivery',
    keywords: ['taste delivery', 'flavour delivery', 'flavor delivery', 'taste'],
  },
  universal_food_replication: {
    tier: TIERS.NOT_ESTABLISHED,
    label: 'universal food replication',
    keywords: ['food replication', 'replicate food', 'replicates food', 'replace nutrition', 'nutritional replication'],
  },
  full_sensory_reconstruction: {
    tier: TIERS.HYPOTHETICAL,
    label: 'full sensory reconstruction',
    keywords: ['full sensory reconstruction', 'full sensory', 'reconstruct every sense', 'all five senses'],
  },
};

// Longest keywords first so "aroma classification" wins over "aroma".
const KEYWORD_INDEX = Object.entries(EVIDENCE_REGISTRY)
  .flatMap(([id, entry]) => entry.keywords.map(k => ({ id, keyword: k.toLowerCase() })))
  .sort((a, b) => b.keyword.length - a.keyword.length);

export function lookupTier(claim) {
  if (typeof claim !== 'string' || !claim.trim()) return TIERS.NOT_ESTABLISHED;
  const normalized = claim.trim().toLowerCase();
  if (EVIDENCE_REGISTRY[normalized]) return EVIDENCE_REGISTRY[normalized].tier;
  const match = KEYWORD_INDEX.find(k => normalized.includes(k.keyword));
  return match ? EVIDENCE_REGISTRY[match.id].tier : TIERS.NOT_ESTABLISHED;
}

// Every modality claim in the text gets its tier tag appended once.
export function annotateResponse(response) {
  if (typeof response !== 'string' || !response.trim()) {
    return { text: response || '', claims: [] };
  }
  let text = response;
  const claims = [];

  for (const { id, keyword } of KEYWORD_INDEX) {
    const entry = EVIDENCE_REGISTRY[id];
    if (claims.some(c => c.id === id)) continue;
    // Re-read the current text: earlier tags shift every later position.
    const idx = text.toLowerCase().indexOf(keyword);
    if (idx === -1) continue;

    claims.push({ id, label: entry.label, tier: entry.tier });
    const end = idx + keyword.length;
    const original = text.slice(idx, end);
    const tag = ` [${entry.tier}]`;
    // Never double-tag the same claim.
    if (text.slice(end, end + tag.length) !== tag) {
      text = text.slice(0, end) + tag + text.slice(end);
    }
  }

  return { text, claims };
}

export function buildTierList(claims = []) {
  if (!claims.length) return 'No modality claim detected.';
  return claims.map(c => `${c.label} — ${c.tier}`).join('; ');
}