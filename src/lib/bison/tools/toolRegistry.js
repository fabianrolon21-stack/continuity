// ═══════════════════════════════════════════════
// BISON TOOL REGISTRY
// One list of everything Bison and the app can actually reach.
// Read/create/update are open; delete only on an explicit user confirmation.
// ═══════════════════════════════════════════════

export const TOOL_STATUS = Object.freeze({
  ready: { label: 'Ready', tone: 'var(--toy-spring)', fg: '#12200F' },
  local: { label: 'Local only', tone: 'var(--toy-cyan)', fg: '#0F1A1E' },
  permission: { label: 'Needs permission', tone: 'var(--toy-gold)', fg: '#1E1626' },
  offline: { label: 'Offline', tone: '#6B5C79', fg: '#FBF3E2' },
});

export const TOOL_GROUPS = Object.freeze([
  'Daily loop',
  'Mind & reflect',
  'Play & world',
  'Memory & data',
  'Bison & tools',
  'Privacy & device',
]);

const T = (id, label, group, route, extra = {}) => ({ id, label, group, route, ...extra });

export const TOOL_REGISTRY = Object.freeze([
  T('omniSearch', 'Search & graph', 'Bison & tools', '/lab', { icon: '🫧', kind: 'local', target: 'omniSearch', ops: ['read'], status: 'local', bison: 'Local words, dates and record links', blurb: 'Local words, dates and record links' }),
  T('omniRead', 'Review source index', 'Bison & tools', '/bison?lab=1', { icon: '🫧', kind: 'local', target: 'omniRead', ops: ['read'], status: 'permission', bison: 'Refresh approved account fields', blurb: 'Refresh approved account fields' }),
  T('omniSimulate', 'Sandbox Bubble', 'Bison & tools', '/bison?simulate=1', { icon: '🫧', kind: 'local', target: 'omniSimulate', ops: ['read'], status: 'local', bison: '600 trials · four outcomes', blurb: '600 trials · four outcomes' }),
  T('omniWrite', 'Action drafts', 'Bison & tools', '/bison?lab=1', { icon: '🫧', kind: 'local', target: 'omniWrite', ops: ['read'], status: 'permission', bison: 'Review before saving to your account', blurb: 'Review before saving to your account' }),
  T('bisonDeepSleep', 'Deep Sleep', 'Bison & tools', '/bison?sleep=1', { icon: '🫧', kind: 'local', target: 'bisonDeepSleep', ops: ['read'], status: 'local', bison: 'Group repeated summaries and review forecasts', blurb: 'Group repeated summaries and review forecasts' }),
  T('bisonCouncil', 'Council', 'Bison & tools', '/bison?council=1', { icon: '🫧', kind: 'local', target: 'bisonCouncil', ops: ['read'], status: 'local', bison: 'Five local perspectives', blurb: 'Five local perspectives' }),
  T('toolForge', 'Tool Forge', 'Bison & tools', '/lab?forge=1', { icon: '🫧', kind: 'local', target: 'toolForge', ops: ['read'], status: 'local', bison: 'Build a local computation', blurb: 'Build a local computation' }),
  T('deviceTwin', 'Device Twin', 'Bison & tools', '/lab', { icon: '🫧', kind: 'local', target: 'deviceTwin', ops: ['read'], status: 'local', bison: 'Fast forward and roll back a preview', blurb: 'Fast forward and roll back a preview' }),
  // Daily loop
  T('checkin', 'Check-in', 'Daily loop', '/checkin', { icon: '📋', kind: 'entity', target: 'CheckIn', ops: ['read', 'create'], status: 'ready', bison: 'read and create check-ins', blurb: 'Mood, energy, sleep, steps' }),
  T('journal', 'Journal', 'Daily loop', '/reflect', { icon: '📖', kind: 'entity', target: 'JournalEntry', ops: ['read', 'create', 'update'], status: 'ready', bison: 'read and write journal entries', blurb: 'Write, tag, reflect' }),
  T('relationships', 'Relationships', 'Daily loop', '/reflect', { icon: '👥', kind: 'entity', target: 'Relationship', ops: ['read', 'create', 'update'], status: 'ready', bison: 'read and update relationships', blurb: 'People and their context' }),
  T('bison_chat', 'Talk to Bison', 'Daily loop', '/bison', { icon: '💬', kind: 'function', target: 'bisonTalk', ops: ['read'], status: 'ready', bison: 'talk with continuity', blurb: 'The companion, always on' }),

  // Mind & reflect
  T('insights', 'Insights', 'Mind & reflect', '/insights', { icon: '✨', kind: 'entity', target: 'InsightGem', ops: ['read'], status: 'ready', bison: 'read saved insights', blurb: 'Patterns worth keeping' }),
  T('mirror', 'Mirror', 'Mind & reflect', '/mirror', { icon: '👁️', kind: 'local', target: 'Mirror', ops: ['read'], status: 'local', bison: 'read the mirror reflection', blurb: 'Where you are right now' }),
  T('compression', 'Compression', 'Mind & reflect', '/compression-box', { icon: '🎁', kind: 'function', target: 'computeCompressibility', ops: ['read'], status: 'ready', bison: 'score and compress sequences', blurb: 'Randomness, budgets, meaning' }),
  T('decisions', 'Decisions', 'Mind & reflect', '/decisions', { icon: '🕸️', kind: 'entity', target: 'DecisionSimulation', ops: ['read', 'create'], status: 'ready', bison: 'read decision simulations', blurb: 'Weigh a fork in the road' }),
  T('continuity', 'Map', 'Mind & reflect', '/continuity', { icon: '🗺️', kind: 'entity', target: 'MemoryTree', ops: ['read'], status: 'ready', bison: 'read the continuity map', blurb: 'The path so far' }),

  // Play & world
  T('garden', 'Garden', 'Play & world', '/garden', { icon: '🌱', kind: 'entity', target: 'GardenPlant', ops: ['read', 'create', 'update'], status: 'ready', bison: 'read and tend the garden', blurb: 'Grow what you planted' }),
  T('room', 'Room', 'Play & world', '/sanctuary', { icon: '🏠', kind: 'local', target: 'SanctuaryScene', ops: ['read'], status: 'local', bison: 'see the sanctuary room', blurb: 'The living diorama' }),
  T('games', 'Play', 'Play & world', '/games', { icon: '🎮', kind: 'local', target: 'Games', ops: ['read'], status: 'local', bison: 'know the mini games', blurb: 'Small, quick, silly' }),
  T('store', 'Store', 'Play & world', '/store', { icon: '🛍️', kind: 'entity', target: 'TokenTransaction', ops: ['read'], status: 'ready', bison: 'read token balance and purchases', blurb: 'Themes and tokens' }),
  T('community', 'Community', 'Play & world', '/community', { icon: '🫂', kind: 'entity', target: 'CommunityProfile', ops: ['read'], status: 'ready', bison: 'read community sharing choices', blurb: 'Opt in, always separate' }),
  T('voice', 'Voice', 'Play & world', '/voice', { icon: '🎙️', kind: 'entity', target: 'CommunicationCorpus', ops: ['read', 'create'], status: 'permission', bison: 'read saved voice notes', blurb: 'How you sound, privately' }),

  // Memory & data
  T('memories', 'Memories', 'Memory & data', '/archives', { icon: '🗄️', kind: 'entity', target: 'SavedMemory', ops: ['read', 'create'], status: 'ready', bison: 'read and save memories', blurb: 'Only what you saved' }),
  T('archives', 'Archives', 'Memory & data', '/archives', { icon: '📦', kind: 'entity', target: 'MemoryArchive', ops: ['read', 'create'], status: 'ready', bison: 'search the archives', blurb: 'Everything, searchable' }),
  T('search_archives', 'Archive search', 'Memory & data', '/archives', { icon: '🔎', kind: 'function', target: 'searchArchives', ops: ['read'], status: 'ready', bison: 'search memories and journals', blurb: 'One query across both' }),
  T('sensory', 'Sensory', 'Memory & data', '/reflect', { icon: '🌊', kind: 'entity', target: 'SensoryLog', ops: ['read', 'create'], status: 'local', bison: 'read sensory logs only if you ask', blurb: 'Body before words' }),
  T('secret', 'Secret', 'Memory & data', '/reflect', { icon: '🔐', kind: 'entity', target: 'SecretEntry', ops: ['read'], status: 'local', bison: 'never read secrets unless opened', blurb: 'Stays shut by default' }),
  T('tool_usage', 'Tool usage', 'Memory & data', '/for-you', { icon: '📈', kind: 'entity', target: 'ToolUsage', ops: ['read', 'create', 'update'], status: 'local', bison: 'read which tools you use', blurb: 'Ranks your For You' }),

  // Bison & tools
  T('toolkit', 'Bison Toolkit', 'Bison & tools', '/for-you', { icon: '🧰', kind: 'local', target: 'ToolRegistry', ops: ['read'], status: 'ready', bison: 'list every tool and permission', blurb: 'The capability Pokédex' }),
  T('prng', 'Sequence generator', 'Bison & tools', '/compression-box', { icon: '🎲', kind: 'function', target: 'generatePrngSequence', ops: ['read'], status: 'ready', bison: 'generate deterministic sequences', blurb: 'Seeded, reproducible' }),
  T('leaf', 'Leaf simulation', 'Bison & tools', '/compression-box', { icon: '🍂', kind: 'function', target: 'simulateLeafFall', ops: ['read'], status: 'ready', bison: 'simulate a leaf falling', blurb: 'Chaos you can replay' }),
  T('score_randomness', 'Randomness score', 'Bison & tools', '/compression-box', { icon: '🧪', kind: 'function', target: 'scoreRandomness', ops: ['read'], status: 'ready', bison: 'score a sequence for an observer', blurb: 'Process, observer, budget' }),
  T('laplace', 'Laplace dilemma', 'Bison & tools', '/compression-box', { icon: '🌀', kind: 'function', target: 'explainLaplaceDilemma', ops: ['read'], status: 'ready', bison: 'explain the Laplace dilemma', blurb: 'Determinism, honestly' }),
  T('translate', 'Translation', 'Bison & tools', '/bison', { icon: '🌐', kind: 'function', target: 'translateText', ops: ['read'], status: 'ready', bison: 'translate with a fallback', blurb: 'Falls back, never blocks' }),
  T('open_tool', 'Open tools', 'Bison & tools', '/bison', { icon: '🛠️', kind: 'function', target: 'callOpenTool', ops: ['read'], status: 'ready', bison: 'run a registered open tool', blurb: 'The small toolbox' }),

  // Privacy & device
  T('privacy', 'Privacy firewall', 'Privacy & device', '/privacy', { icon: '🔒', kind: 'local', target: 'FirewallPolicy', ops: ['read'], status: 'local', bison: 'read the privacy firewall state', blurb: 'What may leave, ever' }),
  T('trust', 'Trust', 'Privacy & device', '/trust', { icon: '🛡️', kind: 'local', target: 'TrustScore', ops: ['read'], status: 'local', bison: 'read the trust dashboard', blurb: 'Proof, not promises' }),
  T('settings', 'Settings', 'Privacy & device', '/settings', { icon: '⚙️', kind: 'local', target: 'User', ops: ['read', 'update'], status: 'ready', bison: 'read your preferences', blurb: 'Sound, motion, privacy' }),
  T('microphone', 'Microphone', 'Privacy & device', '/bison', { icon: '🎤', kind: 'device', target: 'getUserMedia', ops: ['read'], status: 'permission', bison: 'use the mic only when you tap it', blurb: 'Voice input, on gesture' }),
  T('connectors', 'Connected accounts', 'Privacy & device', '/settings', { icon: '🔌', kind: 'function', target: 'connectorStatus', ops: ['read'], status: 'offline', bison: 'check whether any account is connected', blurb: 'None connected yet' }),
]);

export function toolById(id) {
  return TOOL_REGISTRY.find(t => t.id === id) || null;
}

export function toolsByGroup() {
  return TOOL_GROUPS.map(group => ({
    group,
    tools: TOOL_REGISTRY.filter(t => t.group === group),
  })).filter(g => g.tools.length > 0);
}

export function toolkitCounts() {
  const counts = { ready: 0, local: 0, permission: 0, offline: 0 };
  for (const tool of TOOL_REGISTRY) counts[tool.status] = (counts[tool.status] || 0) + 1;
  return counts;
}

// Injected into Bison's prompt so it can state its access accurately.
export function buildToolkitContextString({ pathname = '/' } = {}) {
  const current = TOOL_REGISTRY.find(t => t.route === pathname);
  const lines = TOOL_REGISTRY.map(t => `· ${t.label} — ${TOOL_STATUS[t.status].label} — ${t.bison} (${t.route})`);
  return [
    '[BISON TOOLKIT — LIVE REGISTRY]',
    `Current screen: ${pathname}${current ? ` (${current.label})` : ''}.`,
    'Registered tools and status:',
    ...lines,
    'Rules: reads, creates and updates are allowed on these. A delete happens only after the user explicitly confirms it in this conversation. No external account is connected unless the registry says Ready.',
    'When asked what you can reach, list from this registry only, and say plainly what is not in it. Never imply access you do not have.',
  ].join('\n');
}