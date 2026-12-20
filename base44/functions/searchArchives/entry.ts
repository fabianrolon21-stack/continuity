// Archives tool: search the user's saved memories and journal entries.
// User-scoped reads only — RLS applies, nothing cross-user is reachable here.
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

const MAX_RESULTS = 20;

function score(text, terms) {
  if (!text) return 0;
  const haystack = String(text).toLowerCase();
  let hits = 0;
  for (const term of terms) if (haystack.includes(term)) hits += 1;
  return hits;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const query = typeof body?.query === "string" ? body.query.trim() : "";
    const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 1).slice(0, 6);

    const [memories, entries] = await Promise.all([
      base44.entities.SavedMemory.list("-created_date", 100).catch(() => []),
      base44.entities.JournalEntry.list("-created_date", 100).catch(() => []),
    ]);

    const matches = [
      ...(memories || []).map((m) => ({
        source: "memory",
        id: m.id,
        text: m.text || "",
        date: m.created_date,
        epistemic_status: m.epistemic_status || null,
      })),
      ...(entries || []).map((e) => ({
        source: "journal",
        id: e.id,
        text: e.content || e.text || "",
        date: e.created_date,
        epistemic_status: null,
      })),
    ];

    const filtered = terms.length === 0
      ? matches
      : matches
        .map((m) => ({ ...m, relevance: score(m.text, terms) }))
        .filter((m) => m.relevance > 0)
        .sort((a, b) => b.relevance - a.relevance);

    const results = filtered.slice(0, MAX_RESULTS).map(({ relevance, ...rest }) => rest);

    return Response.json({
      ok: true,
      query,
      count: results.length,
      results,
      searched: { memories: (memories || []).length, journal_entries: (entries || []).length },
      empty: results.length === 0,
      guidance: results.length === 0
        ? "Say plainly that nothing in their archive matches, and offer to look at recent entries instead."
        : "Quote at most one short line per result. Never summarize the whole archive unprompted.",
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}