import {inBubble} from '@/lib/containment';
// Tool usage telemetry: a per-user counter, one record per tool.
// Local-first: the local ledger stays the source of ordering; this mirrors it
// into the user's own account so Bison can read which surfaces matter to them.
import { base44 } from '@/api/base44Client';

const lastSync = new Map();
const THROTTLE_MS = 30000;

export async function syncToolUsage(toolId, toolLabel) {
  if(inBubble())return;
  if (!toolId) return null;
  const now = Date.now();
  if (now - (lastSync.get(toolId) || 0) < THROTTLE_MS) return null;
  lastSync.set(toolId, now);

  try {
    const existing = await base44.entities.ToolUsage.filter({ tool_id: toolId }, '-updated_date', 1);
    const record = existing?.items?.[0] || existing?.[0];
    const stamp = new Date().toISOString();

    if (record) {
      return await base44.entities.ToolUsage.update(record.id, {
        count: (record.count || 0) + 1,
        last_used: stamp,
        tool_label: toolLabel || record.tool_label,
      });
    }
    return await base44.entities.ToolUsage.create({
      tool_id: toolId,
      tool_label: toolLabel || toolId,
      count: 1,
      last_used: stamp,
    });
  } catch (e) {
    return null;
  }
}