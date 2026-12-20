import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { generatePrng } from '../../shared/compression.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const seed = body.seed ?? 'default';
    const combospaceSize = Number(body.combospace_size ?? 1000000);
    const length = Number(body.length ?? 24);

    if (!Number.isFinite(combospaceSize) || combospaceSize < 2) {
      return Response.json({ error: 'combospace_size must be a number of at least 2' }, { status: 400 });
    }
    if (!Number.isFinite(length) || length < 1) {
      return Response.json({ error: 'length must be a positive number' }, { status: 400 });
    }

    return Response.json(generatePrng({ seed, combospaceSize, length }));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}