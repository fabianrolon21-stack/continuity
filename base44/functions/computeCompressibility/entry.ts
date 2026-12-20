import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { computeCompressibility } from '../../shared/compression.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    if (!Array.isArray(body.outputs)) {
      return Response.json({ error: 'outputs must be an array' }, { status: 400 });
    }

    return Response.json(computeCompressibility(body.outputs));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}