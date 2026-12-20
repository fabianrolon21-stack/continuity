// Connector status for the in-app Connectors panel.
// Reports which external integrations this app can currently act on, plus the
// user's own opt-out list. Never returns tokens or account identifiers.
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

const CONNECTORS = [
  { type: "googlecalendar", label: "Google Calendar" },
  { type: "googledrive", label: "Google Drive" },
  { type: "googledocs", label: "Google Docs" },
  { type: "notion", label: "Notion" },
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const disabled = Array.isArray(user.connectors_disabled) ? user.connectors_disabled : [];

    const settled = await Promise.allSettled(
      CONNECTORS.map((c) => base44.asServiceRole.connectors.getConnection(c.type))
    );

    const connectors = CONNECTORS.map((c, i) => {
      const outcome = settled[i];
      const connected = outcome.status === "fulfilled" && !!outcome.value;
      return {
        type: c.type,
        label: c.label,
        connected,
        enabled_by_user: connected && !disabled.includes(c.type),
      };
    });

    return Response.json({
      ok: true,
      connectors,
      available: connectors.some((c) => c.connected),
      note: connectors.some((c) => c.connected)
        ? null
        : "No external integrations are enabled for this app yet. They are switched on from Integrations in the app dashboard.",
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}