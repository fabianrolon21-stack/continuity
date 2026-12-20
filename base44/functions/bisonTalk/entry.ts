// "Talk to Bison" context tool: the state of the conversation surface the user
// is actually looking at — recent turns, companion needs, and growth phase.
// Read-only. It returns context, never a fabricated memory.
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const messages = await base44.entities.BisonMessage.list("-created_date", 12).catch(() => []);
    const ordered = (messages || []).slice().reverse();

    const companion = user.companion_state || {};
    const face = user.bison_face || {};

    return Response.json({
      ok: true,
      conversation: {
        turn_count: ordered.length,
        recent: ordered.map((m) => ({ role: m.role, text: (m.text || "").slice(0, 400) })),
      },
      companion_needs: {
        energy: companion.energy ?? null,
        hydration: companion.hydration ?? null,
        hunger: companion.hunger ?? null,
      },
      growth: {
        phase: face.phase ?? null,
        hatched: !!face.hatched,
      },
      guidance: "Use this only to stay continuous with what was just said. Do not claim memory access beyond these turns.",
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}