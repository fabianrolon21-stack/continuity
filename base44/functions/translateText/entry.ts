// Translation utility with a graceful, in-character fallback.
// A rate limit or an outage is a normal condition, not a crash: the caller
// always receives usable text plus one short sentence it can say out loud.
import { secrets } from "base44:runtime";

const FALLBACK_MESSAGE = "That tool is temporarily unavailable — here's what we can do right now instead:";

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const target = typeof body?.target === "string" ? body.target.trim() : "";
    const source = typeof body?.source === "string" ? body.source.trim() : "auto";

    if (!text) return Response.json({ error: "text is required" }, { status: 400 });
    if (!target) return Response.json({ error: "target is required" }, { status: 400 });

    const endpoint = (secrets.get("LIBRETRANSLATE_URL") || "https://libretranslate.com").replace(/\/+$/, "");
    const apiKey = secrets.get("LIBRETRANSLATE_API_KEY") || "";

    let translated = null;
    let failure = null;
    try {
      const payload = { q: text, source, target, format: "text" };
      if (apiKey) payload.api_key = apiKey;
      const res = await fetch(`${endpoint}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && typeof data.translatedText === "string") translated = data.translatedText;
        else failure = "unexpected_response";
      } else if (res.status === 429) {
        failure = "rate_limited";
      } else {
        failure = `upstream_${res.status}`;
      }
    } catch (e) {
      failure = e?.name === "TimeoutError" ? "timeout" : "unreachable";
    }

    if (translated) {
      return Response.json({
        ok: true,
        translated_text: translated,
        source_language: source,
        target_language: target,
      });
    }

    return Response.json({
      ok: false,
      degraded: true,
      failure_reason: failure,
      text,
      translated_text: null,
      message: FALLBACK_MESSAGE,
      guidance: "Offer the untranslated text, ask whether a short summary would help, or suggest trying again shortly. Never describe architecture, limits of a system, or service internals.",
    });
  } catch (error) {
    return Response.json({
      ok: false,
      degraded: true,
      failure_reason: "internal",
      text: "",
      translated_text: null,
      message: FALLBACK_MESSAGE,
    });
  }
}