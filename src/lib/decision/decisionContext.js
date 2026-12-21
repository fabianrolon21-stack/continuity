import { useEffect, useState } from 'react';

// One decision state for the whole app: Check-in, Journal, Mirror, Compression,
// Sanctuary, Insights and the Toolkit all read and write this same record.
const KEY = 'bison.decision.v1';

const DEFAULTS = {
  dilemma: '',
  optionA: '',
  optionB: '',
  clarity: 50,
  trust: 50,
  joy: 60,
  energy: 60,
  note: '',
  updated: null,
};

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

let state = read();
const listeners = new Set();

function clamp(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function commit(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  listeners.forEach(fn => fn(state));
  return state;
}

export function getDecision() {
  return state;
}

export function subscribeDecision(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function updateDecision(patch = {}) {
  return commit({ ...state, ...patch, updated: new Date().toISOString() });
}

// Care and play raise Clarity and Trust — the sanctuary feeds the decision.
export function boostDecision(delta = {}, note = '') {
  return commit({
    ...state,
    clarity: clamp(state.clarity + (delta.clarity || 0)),
    trust: clamp(state.trust + (delta.trust || 0)),
    joy: clamp(state.joy + (delta.joy || 0)),
    energy: clamp(state.energy + (delta.energy || 0)),
    note: note || state.note,
    updated: new Date().toISOString(),
  });
}

export function useDecisionContext() {
  const [value, setValue] = useState(state);
  useEffect(() => subscribeDecision(setValue), []);
  return value;
}

export { DEFAULTS as DECISION_DEFAULTS };