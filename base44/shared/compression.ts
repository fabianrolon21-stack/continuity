// ═══════════════════════════════════════════════
// COMPRESSION BOX — shared deterministic engines
// Randomness is not a property of a process. It is a relation between a
// process, an observer, and that observer's compression budget.
// Nothing in here draws from an entropy source: every function is a pure
// function of its inputs, so the same seed always yields the same output.
// ═══════════════════════════════════════════════

export const MAX_LENGTH = 2000;
export const MAX_STEPS = 400;

// FNV-1a, 32-bit. A seed string becomes a number, deterministically.
export function hashSeed(seed) {
  const text = String(seed ?? '');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// mulberry32 — the whole "Quick Pick" in eight lines.
export function mulberry32(a) {
  let t = a >>> 0;
  return function next() {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

// ── Quick Pick / PRNG ─────────────────────────────────────────────
export function generatePrng({ seed = 'default', combospaceSize = 1000000, length = 24 } = {}) {
  const size = Math.max(2, Math.floor(Number(combospaceSize) || 1000000));
  const count = Math.min(MAX_LENGTH, Math.max(1, Math.floor(Number(length) || 24)));
  const next = mulberry32(hashSeed(seed));
  const outputs = [];
  for (let i = 0; i < count; i++) {
    outputs.push(Math.floor(next() * size));
  }
  return {
    outputs,
    length: count,
    combospace_size: size,
    seed: String(seed ?? ''),
    deterministic: true,
    note: 'Every value is a fixed function of the seed. The space is closed and the mapping is fixed; "random" names the observer\'s inability to invert the seed, not a property of the output.',
  };
}

// ── Falling leaf: chaotic, therefore deterministic ───────────────
// The leaf's sway is driven by the logistic map at r = 3.9: fully deterministic,
// and genuinely sensitive to its starting value. No entropy is drawn anywhere.
export function simulateLeafRun({ x = 0, y = 0, vx = 0.9, vy = 0, wind = 0.02, steps = 160 } = {}) {
  let px = Number(x) || 0;
  let py = Number(y) || 0;
  let velX = Number(vx) || 0;
  let velY = Number(vy) || 0;
  const w = Number(wind) || 0;

  let chaos = Math.abs(px + 0.6180339887) % 1;
  if (!(chaos > 0.02 && chaos < 0.98)) chaos = 0.37;

  const trajectory = [{ step: 0, x: px, y: py }];

  for (let step = 1; step <= steps; step++) {
    chaos = 3.9 * chaos * (1 - chaos);
    const sway = (chaos - 0.5) * 0.9;
    const ax = sway + w;
    const ay = 0.06 + 0.02 * Math.sin(step * 0.3);
    velX = (velX + ax) * 0.99;
    velY = (velY + ay) * 0.99;
    px += velX;
    py += velY;
    trajectory.push({ step, x: Number(px.toFixed(4)), y: Number(py.toFixed(4)) });
  }
  return { trajectory, final: trajectory[trajectory.length - 1] };
}

export function simulateLeafFall({ initial_conditions = {}, steps = 160 } = {}) {
  const count = Math.min(MAX_STEPS, Math.max(2, Math.floor(Number(steps) || 160)));
  const ic:Record<string,any> = initial_conditions && typeof initial_conditions === 'object' ? initial_conditions : {};
  const base = simulateLeafRun({ ...ic, steps: count });

  // The same rulebook, started one part in a million to the side.
  const twin = simulateLeafRun({ ...ic, x: (Number(ic.x) || 0) + 0.000001, steps: count });

  const distances = base.trajectory.map((point, i) => {
    const other = twin.trajectory[i];
    return Math.hypot(point.x - other.x, point.y - other.y);
  });
  const divergence = distances[distances.length - 1];

  return {
    trajectory: base.trajectory,
    twin_trajectory: twin.trajectory,
    divergence,
    divergence_curve: distances.map(d => Number(d.toFixed(6))),
    steps: count,
    deterministic: true,
    note: 'Two runs of the same equation, differing by one millionth in the starting position. No coin was tossed. The gap is error sensitivity, not indeterminacy.',
  };
}

// ── Compressibility: an LZ78 approximation of Kolmogorov complexity ──
export function lz78PhraseCount(values) {
  const dict = new Set();
  let index = 0;
  let tokens = 0;
  while (index < values.length) {
    let phrase = '';
    while (index < values.length) {
      phrase = phrase ? `${phrase},${values[index]}` : String(values[index]);
      index++;
      if (!dict.has(phrase)) break;
    }
    dict.add(phrase);
    tokens++;
  }
  return tokens;
}

// Two independent estimates, both lower bounds on structure:
//   1. order-1 conditional entropy — what the next symbol still costs given the last
//   2. shortest exact period — catches cycles longer than one step
// The smaller wins. Both are computable, deterministic, and never crash.
export function conditionalEntropyBits(values) {
  const n = values.length;
  if (n < 2) return 0;
  const transitions = new Map();
  for (let i = 1; i < n; i++) {
    const from = String(values[i - 1]);
    const to = String(values[i]);
    if (!transitions.has(from)) transitions.set(from, new Map());
    const row = transitions.get(from);
    row.set(to, (row.get(to) || 0) + 1);
  }
  let entropy = 0;
  for (const row of transitions.values()) {
    let total = 0;
    for (const count of row.values()) total += count;
    if (!total) continue;
    for (const count of row.values()) {
      const p = count / total;
      entropy -= (total / (n - 1)) * p * Math.log2(p);
    }
  }
  return Math.max(0, entropy);
}

export function shortestPeriod(values) {
  const n = values.length;
  for (let p = 1; p <= Math.floor(n / 2); p++) {
    let holds = true;
    for (let i = p; i < n; i++) {
      if (values[i] !== values[i - p]) { holds = false; break; }
    }
    if (holds) return p;
  }
  return n;
}

export function computeCompressibility(outputs = []) {
  const values = Array.isArray(outputs) ? outputs.map(v => (typeof v === 'number' ? v : String(v))) : [];
  const n = values.length;
  if (n === 0) {
    return { ratio: 0, label: 'empty', description_bits: 0, tokens: 0, alphabet: 0, length: 0, raw_bits: 0, period: 0 };
  }

  const alphabet = Math.max(2, new Set(values).size);
  const bitsPerSymbol = Math.log2(alphabet);
  const rawBits = n * bitsPerSymbol;

  const markovRatio = clamp(conditionalEntropyBits(values) / bitsPerSymbol, 0, 1);
  const period = shortestPeriod(values);
  const periodRatio = period >= n || n < 2
    ? 1
    : clamp(Math.log2(period) / Math.log2(n), 0, 1);

  const ratio = clamp(Math.min(markovRatio, periodRatio), 0, 1);
  const descriptionBits = Math.max(1, Math.round(ratio * rawBits));

  let label = 'incompressible';
  if (ratio < 0.55) label = 'compressible';
  else if (ratio < 0.8) label = 'mixed';

  return {
    ratio: Number(ratio.toFixed(4)),
    label,
    description_bits: descriptionBits,
    tokens: lz78PhraseCount(values),
    alphabet,
    length: n,
    raw_bits: Math.round(rawBits),
    period: period >= n ? 0 : period,
  };
}

// ── The core computation: randomness as a relation ───────────────
export function scoreRelation({ outputs = [], compressionBits = 1e14, storageBits = 1e14, combospaceSize=undefined } = {}) {
  const compress = computeCompressibility(outputs);
  const descriptionBits = Math.max(1, compress.description_bits);
  const compression = Math.max(1, Number(compressionBits) || 1);
  const storage = Math.max(1, Number(storageBits) || 1);
  const capacity = Math.min(compression, storage);

  let predictability;
  if (capacity >= descriptionBits) predictability = 1;
  else predictability = clamp(Math.log10(capacity) / Math.log10(descriptionBits), 0, 1);

  let mechanism = 'none';
  if (compression >= descriptionBits) mechanism = 'rule';
  else if (storage >= descriptionBits) mechanism = 'storage';

  let label = 'random';
  if (predictability >= 0.85) label = 'deterministic';
  else if (predictability >= 0.55) label = 'partially_predictable';
  else if (predictability >= 0.25) label = 'weakly_predictable';

  return {
    compressibility_ratio: compress.ratio,
    compressibility_label: compress.label,
    description_bits: descriptionBits,
    raw_bits: compress.raw_bits,
    alphabet: compress.alphabet,
    length: compress.length,
    observer_capacity_bits: capacity,
    predictability_estimate: Number(predictability.toFixed(4)),
    label,
    mechanism,
    combospace_size: Number(combospaceSize) || null,
    statement: statementFor(label, mechanism),
  };
}

export function statementFor(label, mechanism) {
  if (label === 'random') {
    return 'The rulebook is longer than this observer can hold. "Random" is the name of that gap, not of the process.';
  }
  if (label === 'weakly_predictable') {
    return 'The observer holds a fraction of the rulebook. Unpredictability is thinning, not disappearing.';
  }
  if (label === 'partially_predictable') {
    return 'Most of the rulebook fits inside the budget. What looked like chance was compression the observer had not yet done.';
  }
  if (mechanism === 'storage') {
    return 'The observer can store the output without ever holding the rule. Predictable by memory, not by understanding.';
  }
  return 'The rulebook fits. Given the same seed, the next value was never in doubt.';
}

// ── Laplace: the mereological containment dilemma ────────────────
export const LAPLACE_DILEMMA = Object.freeze({
  title: "Laplace's Demon and the mereological containment dilemma",
  premise: 'A demon, given the exact position and momentum of every particle and the laws, could compute the entire future and past.',
  horns: [
    {
      id: 'inside',
      name: 'The demon is inside the universe',
      claim: 'Its own informational state is a proper subset of the total state it must represent.',
      consequence: 'It must represent itself representing, without end. The representation can never be the whole, because it is contained in what it represents.',
      verdict: 'Incomplete by construction.',
    },
    {
      id: 'outside',
      name: 'The demon stands outside the universe',
      claim: 'It achieves completeness only by leaving the causal order it is meant to illustrate.',
      consequence: 'An entity outside the laws cannot be the thing the laws describe. The thought experiment stops being about the universe it was offered to explain.',
      verdict: 'Complete only by no longer being an entity in the picture.',
    },
  ],
  self_reference: {
    claim: 'Any predictive system embedded in the world it predicts can be read by agents inside it, who then act on the prediction.',
    consequence: 'The prediction becomes an input to what it predicts. The system must predict its own prediction, which is formally the same wall Gödel and Turing reached from other directions.',
    formal_note: 'A system rich enough to describe itself cannot be both complete and consistent about itself.',
  },
  resolution: 'The demon is not a being, a god, or a place. It is a re-description of the universe\'s completeness. That is exactly why it cannot be located inside the universe it describes.',
  lineage: ['Spinoza: one substance, two attributes.', 'Leibniz: monads, each carrying the whole from a point of view.', 'Laplace: the limit concept that cannot be instantiated.'],
});

export const PHILOSOPHY_SEED = Object.freeze([
  {
    title: 'One substance, two attributes',
    thinker: 'Baruch Spinoza',
    era: '1677',
    claim: 'There is only one substance. Mind and matter are two ways of describing the same thing, not two things.',
    relationship_to_randomness: 'If there is one substance and it follows from its own nature, there is no room for a substance called chance. Apparent randomness is a partial view of one order.',
    citations: ['Ethics, Part I, Prop. XI–XIV', 'Ethics, Part II, Prop. VII (order and connection of ideas)'],
    links: ['Gottfried Wilhelm Leibniz', 'Pierre-Simon Laplace'],
  },
  {
    title: 'Monads carry the whole from a point of view',
    thinker: 'Gottfried Wilhelm Leibniz',
    era: '1714',
    claim: 'The world is made of simple substances, each perceiving the whole universe from its own position, none identical to another.',
    relationship_to_randomness: 'Every observer is a limited perspective on a complete order. What an observer cannot see is not absent from the order; it is absent from the perspective. This is the app\'s relation, stated in 1714.',
    citations: ['Monadology, §§1–7, §56', 'Discourse on Metaphysics, §9'],
    links: ['Baruch Spinoza', 'Pierre-Simon Laplace'],
  },
  {
    title: 'The Demon',
    thinker: 'Pierre-Simon Laplace',
    era: '1814',
    claim: 'An intellect knowing every force and every position could compute the whole future and past; nothing would be uncertain to it.',
    relationship_to_randomness: 'The Demon is the observer with an unlimited budget. It is also a part trying to contain the whole: the mereological containment dilemma.',
    citations: ['A Philosophical Essay on Probabilities, Introduction'],
    links: ['Gottfried Wilhelm Leibniz', 'Andrey Kolmogorov', 'Kurt Gödel'],
  },
  {
    title: 'Randomness is incompressibility',
    thinker: 'Andrey Kolmogorov',
    era: '1965',
    claim: 'The complexity of an object is the length of the shortest program that produces it. A string is random to the degree that no shorter description exists.',
    relationship_to_randomness: 'Randomness becomes a property of strings relative to a description language, not a substance in the world. This is the app\'s compressibility meter.',
    citations: ['Three approaches to the quantitative definition of information (1965)', 'On tables of random numbers (1963)'],
    links: ['Gregory Chaitin', 'Ray Solomonoff', 'Pierre-Simon Laplace'],
  },
  {
    title: 'Randomness is a measure on programs',
    thinker: 'Ray Solomonoff',
    era: '1964',
    claim: 'Induction can be grounded in a universal prior over programs: shorter programs that explain the data carry more weight.',
    relationship_to_randomness: 'Prediction is compression. An observer\'s predictive power is bounded by the programs it can represent — the budget the app lets you move.',
    citations: ['A Formal Theory of Inductive Inference (1964)'],
    links: ['Andrey Kolmogorov', 'Gregory Chaitin'],
  },
  {
    title: 'Algorithmic randomness and the halting wall',
    thinker: 'Gregory Chaitin',
    era: '1966',
    claim: 'A finite string is algorithmically random when its complexity is close to its length. The set of such strings is not effectively decidable.',
    relationship_to_randomness: 'You cannot in general prove that a given string is random. The observer can measure incompressibility without ever being able to certify it.',
    citations: ['On the length of programs for computing finite binary sequences (1966)', 'Algorithmic Information Theory (1987)'],
    links: ['Andrey Kolmogorov', 'Ray Solomonoff', 'Kurt Gödel'],
  },
  {
    title: 'A system cannot be both complete and consistent about itself',
    thinker: 'Kurt Gödel',
    era: '1931',
    claim: 'Any sufficiently expressive formal system contains true statements it cannot prove, and cannot prove its own consistency.',
    relationship_to_randomness: 'The self-reference horn of the Demon. A predictive system that contains agents who can read the prediction has to predict its own prediction.',
    citations: ['Über formal unentscheidbare Sätze (1931)'],
    links: ['Pierre-Simon Laplace', 'Gregory Chaitin', 'Alan Turing'],
  },
  {
    title: 'No universal decider',
    thinker: 'Alan Turing',
    era: '1936',
    claim: 'No single machine decides, for every program and input, whether that program halts.',
    relationship_to_randomness: 'Some rulebooks exist and are finite, yet no general procedure reads them off. Determinism does not guarantee predictability, even with unlimited patience.',
    citations: ['On Computable Numbers (1936)'],
    links: ['Kurt Gödel', 'Gregory Chaitin'],
  },
]);