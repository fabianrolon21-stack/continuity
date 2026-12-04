// ═══════════════════════════════════════════════
// LIMITATION REPORTER (Package 36, System 8)
// A mandatory block on every SENSORA response. The six lines are frozen:
// Bison may add context-specific limits, never remove these.
// ═══════════════════════════════════════════════

export const FROZEN_LIMITATIONS = [
  'Replace essential nutrition with simulated flavor',
  'Eliminate every physical risk',
  'Reproduce consciousness',
  'Guarantee identical perception across users',
  'Provide physiological effects of substances without their biological mechanisms',
  'Risk-free sensory experiences (impossible to guarantee)',
];

export function buildLimitationsBlock(context = {}) {
  const extra = Array.isArray(context.limitations) ? context.limitations.filter(Boolean) : [];
  const base = `CANNOT PROMISE:\n${FROZEN_LIMITATIONS.map(line => `- ${line}`).join('\n')}`;
  if (extra.length === 0) return base;
  return `${base}\n\nContext-specific:\n${extra.map(line => `- ${line}`).join('\n')}`;
}

export function attachLimitations(response, context = {}) {
  if (typeof response !== 'string' || !response.trim()) return response;
  if (response.includes('CANNOT PROMISE:')) return response;
  return `${response}\n\nUNCERTAINTY & LIMITATIONS\n${buildLimitationsBlock(context)}`;
}