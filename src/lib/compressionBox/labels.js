// Labels are the argument. Each one names the observer's situation, not a
// property of the process.
export const SCORE_LABELS = {
  random: {
    title: 'Random to this observer',
    tone: 'text-danger-2083',
    fill: 'bg-danger-2083',
    line: 'The rulebook exceeds the budget. The gap is where the word "random" lives.',
  },
  weakly_predictable: {
    title: 'Weakly predictable',
    tone: 'text-gold-2083',
    fill: 'bg-gold-2083',
    line: 'A fraction of the rulebook fits. Some of the pattern has become visible.',
  },
  partially_predictable: {
    title: 'Partially predictable',
    tone: 'text-mint',
    fill: 'bg-mint',
    line: 'Most of the rulebook fits. What looked like chance was compression not yet done.',
  },
  deterministic: {
    title: 'Deterministic to this observer',
    tone: 'text-mint',
    fill: 'bg-mint',
    line: 'The rulebook fits. Given the seed, the next value was never in doubt.',
  },
};

export const COMPRESSIBILITY_LABELS = {
  compressible: { title: 'Compressible', tone: 'text-mint' },
  mixed: { title: 'Mixed', tone: 'text-gold-2083' },
  incompressible: { title: 'Incompressible', tone: 'text-danger-2083' },
  empty: { title: 'No output yet', tone: 'text-ink-mute' },
};

export const MECHANISM_COPY = {
  rule: 'Held as a rule',
  storage: 'Held as stored output, not as a rule',
  none: 'Not held at all',
};

export function formatBits(bits) {
  const value = Number(bits);
  if (!Number.isFinite(value) || value <= 0) return '0 bits';
  const exponent = Math.round(Math.log10(value));
  if (exponent < 4) return `${Math.round(value)} bits`;
  return `10^${exponent} bits`;
}

export function scoreMeta(label) {
  return SCORE_LABELS[label] || SCORE_LABELS.random;
}