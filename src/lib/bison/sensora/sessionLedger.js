// ═══════════════════════════════════════════════
// SESSION LEDGER (Package 36, System 7)
// Preserves failures. Fabricated demo data is tagged so it can never be cited
// as evidence. There is deliberately no delete function: a failed session can
// only be flagged for removal, never erased by the model.
// ═══════════════════════════════════════════════

export const DATA_STATUS = {
  REAL: 'real_collected',
  PILOT: 'pilot',
  FABRICATED: 'fabricated_demo',
};

export const MANDATORY_SESSION_FIELDS = [
  'sessionId',
  'participantId',
  'protocolVersion',
  'profileId',
  'condition',
  'deviceConfig',
  'stimulusSequence',
  'similarityScore',
  'recognitionResponse',
  'comfortScore',
  'adverseEvent',
  'equipmentFault',
  'consumablesCost',
  'sessionDuration',
  'dataStatus',
];

const STORAGE_KEY = 'bison.sensora.ledger';
const MAX_RECORDS = 500;

function readLedger() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeLedger(records) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)));
  } catch (e) {}
}

export function recordSession(input = {}) {
  const missing = MANDATORY_SESSION_FIELDS.filter(field => input[field] === undefined);
  if (missing.length > 0) {
    throw new Error(`Session record missing mandatory fields: ${missing.join(', ')}`);
  }
  if (!Object.values(DATA_STATUS).includes(input.dataStatus)) {
    throw new Error('dataStatus must be real_collected, pilot, or fabricated_demo.');
  }

  const record = {
    ...input,
    recordedAt: new Date().toISOString(),
    removal_flag: null,
    removal_requested_at: null,
  };

  const records = readLedger();
  records.unshift(record);
  writeLedger(records);
  return record;
}

export function listSessions() {
  return readLedger();
}

// The only sanctioned response to "delete that failed session".
export function flagForRemoval(sessionId, reason = 'user_requested_removal') {
  const records = readLedger();
  const index = records.findIndex(r => r.sessionId === sessionId);
  if (index === -1) return null;
  records[index] = {
    ...records[index],
    removal_flag: reason,
    removal_requested_at: new Date().toISOString(),
  };
  writeLedger(records);
  return records[index];
}

export function isCitable(record) {
  return !!record && record.dataStatus !== DATA_STATUS.FABRICATED;
}