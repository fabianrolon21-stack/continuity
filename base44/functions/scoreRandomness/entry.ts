import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { scoreRelation } from '../../shared/compression.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));

    let outputs = Array.isArray(body.outputs) ? body.outputs : null;
    let compressionBits = Number(body.compression_bits ?? 1e14);
    let storageBits = Number(body.storage_bits ?? 1e14);
    let combospaceSize = body.combospace_size ?? null;
    let sequenceId = body.sequence_id ?? null;
    let budgetId = body.observer_budget_id ?? null;
    let budgetLabel = body.observer_label ?? null;

    // Either ids (a saved run and a saved observer) or inline values.
    if (sequenceId) {
      const sequence = await base44.entities.Sequence.get(sequenceId)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!sequence) return Response.json({ error: 'Sequence not found' }, { status: 404 });
      outputs = Array.isArray(sequence.outputs) ? sequence.outputs : [];
    }
    if (budgetId) {
      const budget = await base44.entities.ObserverBudget.get(budgetId)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!budget) return Response.json({ error: 'Observer budget not found' }, { status: 404 });
      compressionBits = Number(budget.compression_bits ?? compressionBits);
      storageBits = Number(budget.storage_bits ?? storageBits);
      budgetLabel = budget.label ?? budgetLabel;
    }

    if (!Array.isArray(outputs)) {
      return Response.json({ error: 'outputs or sequence_id is required' }, { status: 400 });
    }
    if (!Number.isFinite(compressionBits) || !Number.isFinite(storageBits)) {
      return Response.json({ error: 'compression_bits and storage_bits must be numbers' }, { status: 400 });
    }

    const score = scoreRelation({ outputs, compressionBits, storageBits, combospaceSize });

    return Response.json({
      ...score,
      sequence_id: sequenceId,
      observer_budget_id: budgetId,
      observer_label: budgetLabel,
      compression_bits: compressionBits,
      storage_bits: storageBits,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}