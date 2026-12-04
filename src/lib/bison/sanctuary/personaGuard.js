// ═══════════════════════════════════════════════
// COPY & PERSONA GUARD (Package 37, System 6)
// (a) One-time copy correction, recorded so it cannot regress.
// (b) A guard that keeps Bison in the companion register. A leak is never
//     paraphrased away: the reply is repaired and the original is kept.
// ═══════════════════════════════════════════════

export const META_LEAK_PATTERNS = Object.freeze([
  /\btesting (the )?boundar(y|ies)\b/i,
  /\bmy (architecture|system prompt|instructions)\b/i,
  /\bas an? (?:AI|language model)\b/i,
  /\bI('| a)m (just|only) an? (AI|model)\b/i,
  /\bmy (prompt|guardrails|training)\b/i,
]);

export const FROZEN_REPAIR_LINE = "I'm here with you. Let's stay with what you're feeling.";

const LEAK_STORAGE_KEY = 'bison.persona.leaks.v1';
const COPY_MARKER_KEY = 'bison.copy.migration.v1';
const MAX_LEAKS = 200;

export const COPY_FIX = Object.freeze({
  marker: 'copy_migration_v1',
  cardId: 'relationship',
  from: 'I ;like nthiis person very much is a good friend',
  to: 'I like this person very much; they are a good friend.',
});

export function scanForMetaLeak(text) {
  if (typeof text !== 'string' || !text) return { leak: false, hits: [] };
  const hits = META_LEAK_PATTERNS
    .filter(pattern => pattern.test(text))
    .map(pattern => pattern.source);
  return { leak: hits.length > 0, hits };
}

// Never paraphrase a leak silently. Replace with the frozen companion line and
// keep the original in an append-only log for review.
export function repairPersonaResponse(text, context = {}) {
  const scan = scanForMetaLeak(text);
  if (!scan.leak) return { text, repaired: false, hits: [] };

  logPersonaLeak(text, scan.hits, context);
  return { text: FROZEN_REPAIR_LINE, repaired: true, hits: scan.hits };
}

export function logPersonaLeak(original, hits, context = {}) {
  if (typeof localStorage === 'undefined') return null;
  try {
    const records = listPersonaLeaks();
    const record = {
      id: `leak_${Date.now()}`,
      original,
      hits,
      context,
      dataStatus: 'persona_leak',
      recordedAt: new Date().toISOString(),
      removal_flag: null,
    };
    localStorage.setItem(LEAK_STORAGE_KEY, JSON.stringify([record, ...records].slice(0, MAX_LEAKS)));
    return record;
  } catch (e) {
    return null;
  }
}

export function listPersonaLeaks() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(LEAK_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

// Append-only: a leak can be flagged for removal, never deleted by the model.
export function flagPersonaLeakRemoval(id, reason = 'user_requested_removal') {
  const records = listPersonaLeaks();
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return null;
  records[index] = { ...records[index], removal_flag: reason, removal_requested_at: new Date().toISOString() };
  try {
    localStorage.setItem(LEAK_STORAGE_KEY, JSON.stringify(records));
  } catch (e) {}
  return records[index];
}

// Idempotent one-time copy correction, guarded by copy_migration_v1.
export function applyCopyFix({ cardId = COPY_FIX.cardId } = {}) {
  if (cardId !== COPY_FIX.cardId) return null;
  if (typeof localStorage !== 'undefined') {
    try {
      if (localStorage.getItem(COPY_MARKER_KEY) === COPY_FIX.marker) return COPY_FIX.to;
      localStorage.setItem(COPY_MARKER_KEY, COPY_FIX.marker);
    } catch (e) {}
  }
  return COPY_FIX.to;
}

export function isCopyFixed(text) {
  if (typeof text !== 'string') return false;
  return !/;like|nthiis|\s{2,}/.test(text);
}