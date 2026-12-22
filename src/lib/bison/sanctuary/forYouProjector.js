// ═══════════════════════════════════════════════
// FOR YOU PROJECTOR (Package 37, System 2)
// A projection, not a new mechanic. It reads the invocation ledger the app
// already writes and reorders a menu. It grants no permission, unlocks no
// capability, and can only surface tools that have actually shipped.
// ═══════════════════════════════════════════════

import { FOR_YOU_CARDS, assertCardsAllowed } from './cardRules';

const STORAGE_KEY = 'bison.sanctuary.usage.v1';
const MAX_EVENTS = 400;

export const SCORING = Object.freeze({
  halfLifeDays: 14,
  limit: 3,
  formula: 'score = Σ exp(-ln(2) * ageDays / halfLifeDays)',
  coldStart: Object.freeze(['checkin', 'journal', 'bison_chat']),
});

// Frozen allowlist. Nothing outside this can be surfaced.
export const KNOWN_TOOLS = Object.freeze([
  { id: 'checkin', label: 'Check-in', route: '/checkin', icon: 'checkin' },
  { id: 'journal', label: 'Journal', route: '/reflect', icon: 'book' },
  { id: 'bison_chat', label: 'Talk to Bison', route: '/bison', icon: 'chat' },
  { id: 'insights', label: 'Insights', route: '/insights', icon: 'sparkles' },
  { id: 'archives', label: 'Archives', route: '/archives', icon: 'archive' },
  { id: 'garden', label: 'Garden', route: '/garden', icon: 'sprout' },
  { id: 'continuity', label: 'Map', route: '/continuity', icon: 'map' },
  { id: 'decisions', label: 'Decisions', route: '/decisions', icon: 'network' },
  { id: 'voice', label: 'Voice', route: '/voice', icon: 'mic' },
  { id: 'games', label: 'Play', route: '/games', icon: 'gamepad' },
  { id: 'store', label: 'Store', route: '/store', icon: 'bag' },
  { id: 'work', label: 'Work', route: '/work', icon: 'briefcase' },
  { id: 'mirror', label: 'Mirror', route: '/mirror', icon: 'scan' },
  { id: 'simulation', label: 'Simulation', route: '/simulation', icon: 'network' },
  { id: 'community', label: 'Community', route: '/community', icon: 'users' },
  { id: 'compression_box', label: 'Compression', route: '/compression-box', icon: 'box' },
]);

const TOOL_IDS = new Set(KNOWN_TOOLS.map(t => t.id));
export const COLD_START = Object.freeze(['checkin', 'journal', 'bison_chat']);

export function toolIdForRoute(pathname) {
  const tool = KNOWN_TOOLS.find(t => t.route === pathname);
  return tool ? tool.id : null;
}

export function readLedger() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeLedger(events) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)));
  } catch (e) {}
}

// Local, consent-scoped. Nothing here is synced anywhere.
export function recordInvocation({ toolId = "", at = Date.now(), adverse = false } = {}) {
  if (!TOOL_IDS.has(toolId)) return null;
  const events = readLedger();
  const event = { toolId, at: new Date(at).toISOString(), adverse: !!adverse };
  events.unshift(event);
  writeLedger(events);
  return event;
}

function toolRef(id) {
  const tool = KNOWN_TOOLS.find(t => t.id === id);
  return tool ? { ...tool } : null;
}

// Full ranking: usage count first (what the user actually reaches for),
// then recency-weighted score, then the most recent use.
export function rankAllTools(ledger = [], options = {}) {
  const {
    now = Date.now(),
    halfLifeDays = SCORING.halfLifeDays,
    includeAdverse = false,
  } = options;

  const byTool = new Map();
  for (const event of ledger) {
    if (!event || !TOOL_IDS.has(event.toolId)) continue; // allowlist only
    const at = new Date(event.at).getTime();
    if (Number.isNaN(at)) continue;
    const current = byTool.get(event.toolId) || { toolId: event.toolId, score: 0, count: 0, lastUsed: 0, lastAdverse: false };
    const ageDays = Math.max(0, (now - at) / 86400000);
    current.score += Math.exp((-Math.LN2 * ageDays) / halfLifeDays);
    current.count += 1;
    if (at >= current.lastUsed) {
      current.lastUsed = at;
      current.lastAdverse = !!event.adverse;
    }
    byTool.set(event.toolId, current);
  }

  return Array.from(byTool.values())
    // A tool whose latest invocation failed is not laundered into a shortcut.
    .filter(row => includeAdverse || !row.lastAdverse)
    .sort((a, b) => (
      b.count - a.count
      || b.score - a.score
      || b.lastUsed - a.lastUsed
      || (a.toolId < b.toolId ? -1 : a.toolId > b.toolId ? 1 : 0)
    ))
    .map(row => ({ toolId: row.toolId, count: row.count, score: Number(row.score.toFixed(6)) }));
}

export function rankTopTools(ledger = [], options = {}) {
  const limit = options.limit ?? SCORING.limit;
  return rankAllTools(ledger, options).slice(0, limit);
}

export function projectQuickAccess(ledger = readLedger(), options = {}) {
  const ranked = rankAllTools(ledger, options);
  const counts = new Map(ranked.map(row => [row.toolId, row.count]));
  const distinct = new Set(ledger.filter(e => e && TOOL_IDS.has(e.toolId)).map(e => e.toolId));

  // Cold start: three suggested surfaces until the user's own rhythm shows up.
  const useUsage = distinct.size >= 3 && ranked.length >= 3;
  const topIds = useUsage
    ? ranked.slice(0, SCORING.limit).map(row => row.toolId)
    : [...COLD_START];

  const top = topIds
    .map(toolRef)
    .filter(Boolean)
    .map(tool => ({ ...tool, count: counts.get(tool.id) || 0 }));

  const rest = KNOWN_TOOLS
    .filter(tool => !topIds.includes(tool.id))
    .map(tool => ({ ...tool, count: counts.get(tool.id) || 0 }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return { top, rest, reason: useUsage ? 'usage' : 'cold_start' };
}

// The state shape handed to Bison and to the For You surface.
export function buildForYouState() {
  const projection = projectQuickAccess();
  const violations = [];
  try {
    assertCardsAllowed(FOR_YOU_CARDS, 'for_you');
  } catch (e) {
    violations.push(e.message);
  }
  return { top: projection.top, rest: projection.rest, reason: projection.reason, violations };
}