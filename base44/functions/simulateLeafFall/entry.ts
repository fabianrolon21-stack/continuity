import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { simulateLeafFall } from '../../shared/compression.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const steps = Number(body.steps ?? 160);
    if (!Number.isFinite(steps) || steps < 2) {
      return Response.json({ error: 'steps must be a number of at least 2' }, { status: 400 });
    }

    return Response.json(simulateLeafFall({ initial_conditions: body.initial_conditions || {}, steps }));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}