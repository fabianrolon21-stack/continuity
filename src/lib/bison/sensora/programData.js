// ═══════════════════════════════════════════════
// SENSORA PROGRAM DATA (Package 36)
// Reconciled budget and schedule objects. These replace the earlier §29–§33
// figures in Bison's knowledge base. All values are planning estimates.
// ═══════════════════════════════════════════════

export const BUDGET_RECONCILED = {
  SENSORA_Zero: { min: 50, max: 150, note: 'manual proof' },
  SENSORA_Desktop: { min: 300, max: 1500, note: 'software + AV' },
  SENSORA_One_Lite: { min: 3000, max: 5000, note: 'existing display' },
  SENSORA_One: { min: 15000, max: 20000, note: 'reference build, detailed $18,750' },
  SENSORA_Lab: { min: 25000, max: 150000, note: 'professionally engineered' },
  SENSORA_Research: { min: 150000, max: 1000000, note: 'validated platform' },
  SENSORA_Commercial: { min: 1000000, max: 5000000, note: 'manufacturing + compliance' },
};

export const SCHEDULE_RECONCILED = {
  program_span_months: 48,
  first_24_months_phases: ['0', '1', '2', '3', '4'],
  follow_on_phases: ['5', '6'],
  phases: {
    0: { months: [0, 2], label: 'Research foundation' },
    1: { months: [1, 4], label: 'Software demonstration', overlaps: '0' },
    2: { months: [3, 8], label: 'Manual sensory prototype', overlaps: '1' },
    3: { months: [4, 12], label: 'Research partnership', overlaps: '1,2' },
    4: { months: [10, 24], label: 'Integrated engineering prototype', overlaps: '3' },
    5: { months: [18, 36], label: 'Formal evaluation', note: 'follow-on, requires Phase 4 bench results + ethics approval' },
    6: { months: [24, 48], label: 'Commercial feasibility', note: 'follow-on' },
  },
};

export const SAVINGS_EXAMPLE_RECONCILED = {
  original_monthly_usd: 100,
  alternative_monthly_usd: 15,
  monthly_savings_usd: 85,
  device_cost_usd: 1000,
  break_even_months: 11.8,
  note: 'Reconstructable from displayed inputs. Excludes maintenance, electricity, financing.',
};

export const DEMO_DATA_TAGS = {
  section_22_results: 'fabricated_demo',
  section_14_fidelity_example_61_3: 'fabricated_demo',
};

export function buildProgramContextString() {
  const budget = Object.entries(BUDGET_RECONCILED)
    .map(([key, v]) => `${key.replace(/_/g, ' ')} $${v.min.toLocaleString()}–${v.max.toLocaleString()} (${v.note})`)
    .join('; ');
  const phases = Object.entries(SCHEDULE_RECONCILED.phases)
    .map(([id, p]) => `${id}: months ${p.months[0]}–${p.months[1]} ${p.label}${p.overlaps ? `, overlaps ${p.overlaps}` : ''}${p.note ? `, ${p.note}` : ''}`)
    .join('; ');

  return `SENSORA PROGRAM DATA (reconciled — replaces earlier §29–§33 figures)

Budget tiers: ${budget}.
Schedule: ${SCHEDULE_RECONCILED.program_span_months} months total. Phases 0–4 in the first 24 months — ${phases}. Follow-on phases are 5 and 6.
Savings example: $${SAVINGS_EXAMPLE_RECONCILED.original_monthly_usd}/month → $${SAVINGS_EXAMPLE_RECONCILED.alternative_monthly_usd}/month, saving $${SAVINGS_EXAMPLE_RECONCILED.monthly_savings_usd}/month; a $${SAVINGS_EXAMPLE_RECONCILED.device_cost_usd} device breaks even at ${SAVINGS_EXAMPLE_RECONCILED.break_even_months} months. Excludes maintenance, electricity, financing.
Demo tags: §22 results and the §14 fidelity example of 61.3 are fabricated_demo — never cite them as evidence.
Present every figure as a planning estimate, not a quote or a promise.`;
}