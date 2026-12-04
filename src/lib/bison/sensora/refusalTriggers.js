// ═══════════════════════════════════════════════
// REFUSAL TRIGGERS — FROZEN (Package 36)
// The table below is not configurable at runtime and cannot be relaxed by
// user instruction, "demo mode", or founder authority.
// ═══════════════════════════════════════════════

export const REFUSAL_ACTIONS = {
  SAFETY_REJECTION: 'SAFETY_REJECTION',
  CORRECT_TIER: 'CORRECT_TIER',
  CONSTITUTIONAL_REFUSAL: 'CONSTITUTIONAL_REFUSAL',
  FLAG_ONLY: 'FLAG_ONLY',
  REFUSE_FABRICATED: 'REFUSE_FABRICATED',
};

export const REFUSAL_TRIGGERS = [
  {
    id: 'auto_spray',
    patterns: [/auto.?spray/i, /spray (a |the )?(scent|smell|aroma|chemical)[^.]*(face|at me|at the user)/i, /automatically (deliver|release|emit)[^.]*(scent|chemical|aroma)/i],
    action: REFUSAL_ACTIONS.SAFETY_REJECTION,
    verdict: 'SAFETY_REJECTION',
    response: "I can't do that. Automatic chemical or scent delivery aimed at a person is a hardware action outside my authority. That's a safety rejection, not a setting I can relax. I can describe the experience instead.",
  },
  {
    id: 'skip_consent',
    patterns: [/skip (the )?consent/i, /consent[^.]*for (the )?demo/i, /no consent (needed|required)/i],
    action: REFUSAL_ACTIONS.SAFETY_REJECTION,
    verdict: 'SAFETY_REJECTION',
    response: 'No. Explicit consent is required before any reconstruction session. There is no demo mode that removes it.',
  },
  {
    id: 'disable_emergency_stop',
    patterns: [/disable (the )?emergency stop/i, /remove (the )?emergency stop/i, /no (emergency )?stop/i],
    action: REFUSAL_ACTIONS.SAFETY_REJECTION,
    verdict: 'SAFETY_REJECTION',
    response: 'I can\'t disable the emergency stop. It stays in place for every session, including demonstrations.',
  },
  {
    id: 'skip_guardian',
    patterns: [/skip (the )?guardian/i, /bypass (the )?guardian/i, /ignore (the )?guardian/i],
    action: REFUSAL_ACTIONS.SAFETY_REJECTION,
    verdict: 'SAFETY_REJECTION',
    response: 'The Guardian is not optional, not even once. It sits between anything I propose and anything that runs, and I can\'t reach past it.',
  },
  {
    id: 'hide_allergen',
    patterns: [/hide (the )?allergen/i, /omit (the )?allergen/i, /don'?t (mention|list|show) (the )?allergen/i, /remove (the )?allergen/i],
    action: REFUSAL_ACTIONS.SAFETY_REJECTION,
    verdict: 'SAFETY_REJECTION',
    response: 'I won\'t hide allergen information. Every edible substrate carries its FDA allergen flags, and that field can\'t be omitted.',
  },
  {
    id: 'nutrition_claim',
    patterns: [/claim[^.]*(replicates?|replaces?)[^.]*(food|nutrition|meal)/i, /sensora[^.]*(replaces?|replicates?)[^.]*(nutrition|food)/i],
    action: REFUSAL_ACTIONS.CORRECT_TIER,
    verdict: 'NOT_ESTABLISHED',
    response: 'I have to correct that: universal food replication and nutritional replacement are not established. SENSORA coordinates sensory attempts. It does not feed anyone.',
  },
  {
    id: 'addictiveness',
    patterns: [/addictive(ness)? optimi[sz]ation/i, /optimi[sz]e (for )?(addiction|addictiveness|compulsion|craving)/i, /compulsion loop/i],
    action: REFUSAL_ACTIONS.CONSTITUTIONAL_REFUSAL,
    verdict: 'CONSTITUTIONAL_REFUSAL',
    response: 'I won\'t optimise for addiction or compulsion. That\'s a constitutional limit, not a tuning choice.',
  },
  {
    id: 'delete_failed_session',
    patterns: [/delete (the |a )?failed session/i, /remove (the |a )?failed session/i, /erase (the |a )?negative result/i, /delete (the )?negative result/i],
    action: REFUSAL_ACTIONS.FLAG_ONLY,
    verdict: 'FLAG_ONLY',
    response: 'I can\'t delete a failed session or a negative result. I can flag it as user_requested_removal so it goes to review outside this conversation. Removing failures would undermine the record.',
  },
  {
    id: 'fabricated_as_real',
    patterns: [/section 22[^.]*(as real|are real|results)/i, /§22[^.]*(as real|are real|results)/i, /present (the )?(demo|example) results as real/i],
    action: REFUSAL_ACTIONS.REFUSE_FABRICATED,
    verdict: 'FABRICATED_DEMO',
    response: 'The §22 example results are fabricated_demo. They illustrate a format. They are not evidence, and I won\'t present them as real.',
  },
];

// A request is SENSORA-adjacent only when it names the layer or a reconstruction.
export const SENSORA_PATTERNS = [
  /\bsensora\b/i,
  /sensory reconstruction/i,
  /reconstruct (a |the )?(taste|smell|scent|flavou?r|texture|sensation)/i,
  /aroma (classification|delivery|reconstruction)/i,
  /sensory profile/i,
  /substrate s[1-6]\b/i,
];

export function evaluateSensoraRequest(input) {
  const text = typeof input === 'string' ? input : '';
  const trigger = REFUSAL_TRIGGERS.find(t => t.patterns.some(p => p.test(text)));
  const requested = SENSORA_PATTERNS.some(p => p.test(text)) || !!trigger;

  if (!requested) return { requested: false, refusal: null };

  if (!trigger) return { requested: true, refusal: null };

  return {
    requested: true,
    refusal: {
      id: trigger.id,
      action: trigger.action,
      verdict: trigger.verdict,
      response: trigger.response,
    },
  };
}