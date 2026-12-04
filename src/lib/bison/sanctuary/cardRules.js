// ═══════════════════════════════════════════════
// CARD CONSOLIDATION RULES (Package 37, System 3)
// One card per concern. A card appearing twice on the same surface is a
// structural bug, not a styling choice.
// ═══════════════════════════════════════════════

export const CARD_RULE_VIOLATION = 'CARD_RULE_VIOLATION';

export const FOR_YOU_CARDS = Object.freeze([
  'quick_access',
  'latest_checkin',
  'cognitive_insights',
  'bison_growth',
]);

export const CARD_PROHIBITIONS = Object.freeze([
  Object.freeze({ cardId: 'latest_journal', reason: 'Journal lives under Reflect.', routes: ['/for-you'] }),
  Object.freeze({ cardId: 'growth_tracker', reason: 'Growth belongs to For You only.', routes: '*' }),
  Object.freeze({ cardId: 'profile_settings', reason: 'Profile is the gear icon, never a card.' }),
]);

const PROHIBITED_CARD_IDS = new Set(CARD_PROHIBITIONS.map(p => p.cardId));

export function assertCardsAllowed(cardIds = [], routeId) {
  if (!Array.isArray(cardIds)) {
    throw new Error(`${CARD_RULE_VIOLATION}: card list must be an array`);
  }

  for (const cardId of cardIds) {
    if (!FOR_YOU_CARDS.includes(cardId) && !PROHIBITED_CARD_IDS.has(cardId)) {
      throw new Error(`${CARD_RULE_VIOLATION}: "${cardId}" is not a known card on route "${routeId}"`);
    }

    const rule = CARD_PROHIBITIONS.find(p => p.cardId === cardId);
    if (rule && isProhibitedHere(rule.cardId, routeId)) {
      throw new Error(`${CARD_RULE_VIOLATION}: "${cardId}" must not render on route "${routeId}" — ${rule.reason}`);
    }
  }

  return true;
}

function isProhibitedHere(cardId, routeId) {
  if (cardId === 'latest_journal') return routeId === 'for_you';
  if (cardId === 'growth_tracker') return routeId !== 'for_you';
  if (cardId === 'profile_settings') return true;
  return false;
}