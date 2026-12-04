// ═══════════════════════════════════════════════
// TAB COALESCER (Package 37, System 1)
// The navigation is exactly three tabs. This is a frozen invariant, not a
// preference: a fourth tab cannot be registered from a page, only by amending
// this file. Sanctuary and Grow were both dashboard-shaped; You was a settings
// surface misclassified as a tab, so it becomes the gear.
// ═══════════════════════════════════════════════

export const TAB_INVARIANT_VIOLATION = 'TAB_INVARIANT_VIOLATION';

export const TABS = Object.freeze([
  Object.freeze({ id: 'bison', label: 'Bison', route: '/bison' }),
  Object.freeze({ id: 'for_you', label: 'For You', route: '/for-you' }),
  Object.freeze({ id: 'reflect', label: 'Reflect', route: '/reflect' }),
]);

// Legacy surfaces keep working; they simply stop owning a tab.
export const LEGACY_TAB_MAP = Object.freeze({
  '/sanctuary': 'for_you',
  '/grow': 'for_you',
  '/you': null, // the gear owns this surface — no tab highlight
});

export const LEGACY_REDIRECTS = Object.freeze({
  '/sanctuary': '/for-you',
  '/grow': '/for-you',
  '/you': '/settings',
});

// Which routes belong to which tab. Anything absent is a surface reached from
// inside a tab (settings, community, privacy, trust, developer) and lights no tab.
const TAB_ROUTES = Object.freeze({
  bison: ['/bison', '/work', '/mirror', '/simulation'],
  for_you: ['/for-you', '/', '/garden', '/continuity', '/decisions', '/voice', '/games', '/store'],
  reflect: ['/reflect', '/checkin', '/journal', '/archives', '/insights'],
});

function normalize(pathname) {
  if (typeof pathname !== 'string' || !pathname) return '/';
  const clean = pathname.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

// The single source of nav highlight state.
export function resolveActiveTab(pathname) {
  const path = normalize(pathname);
  if (path in LEGACY_TAB_MAP) return LEGACY_TAB_MAP[path];
  for (const tab of TABS) {
    if ((TAB_ROUTES[tab.id] || []).includes(path)) return tab.id;
  }
  return null;
}

export function migrateLegacyRoute(pathname) {
  const path = normalize(pathname);
  return LEGACY_REDIRECTS[path] || null;
}

// Throws if anything tries to register a tab set that is not exactly the three.
export function assertTabInvariant(tabs = TABS) {
  const ids = TABS.map(t => t.id);
  const list = Array.isArray(tabs) ? tabs : [];
  if (list.length !== TABS.length || list.some(t => !ids.includes(t?.id))) {
    throw new Error(`${TAB_INVARIANT_VIOLATION}: navigation must be exactly ${TABS.length} tabs (${TABS.map(t => t.id).join(', ')}).`);
  }
  return true;
}

// Asserted at load: a future package that wants a fourth tab must edit this file.
if (TABS.length !== 3) {
  throw new Error(`${TAB_INVARIANT_VIOLATION}: expected 3 tabs, found ${TABS.length}`);
}

export function getTab(tabId) {
  return TABS.find(t => t.id === tabId) || null;
}