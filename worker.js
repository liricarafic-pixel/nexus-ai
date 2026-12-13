const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";
const SYSTEM = "Ты — NEXUS AI, полезный, честный и внимательный русскоязычный ИИ-помощник. Отвечай ясно и по делу. Не выдумывай факты. Если не знаешь — скажи об этом.";

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "cache-control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/chat") return env.ASSETS.fetch(request);

    const origin = request.headers.get("Origin") || "";
    const allowed = new Set([
      url.origin,
      "https://liricarafic-pixel.github.io"
    ]);
    if (origin && !allowed.has(origin)) return json({ error: "Origin not allowed" }, 403, "null");

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": origin || url.origin,
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400"
        }
      });
    }
    if (request.method !== "POST") return json({ error: "Use POST" }, 405, origin || url.origin);
    if (!env.AI) return json({ error: "AI binding is not configured yet." }, 503, origin || url.origin);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 24000) return json({ error: "Message is too large." }, 413, origin || url.origin);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid JSON." }, 400, origin || url.origin);
    }

    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
      return json({ error: "Send between 1 and 16 messages." }, 400, origin || url.origin);
    }

    const messages = body.messages.map(m => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") return null;
      const content = m.content.trim();
      if (!content || content.length > 4000) return null;
      return { role: m.role, content };
    });
    if (messages.some(m => !m) || messages[messages.length - 1].role !== "user") {
      return json({ error: "Invalid chat messages." }, 400, origin || url.origin);
    }

    try {
      const result = await env.AI.run(MODEL, {
        messages: [{ role: "system", content: SYSTEM }, ...messages],
        max_tokens: 900,
        temperature: 0.65
      });
      const answer = result?.response || result?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) {
        return json({ error: "The model returned an empty answer." }, 502, origin || url.origin);
      }
      return json({ reply: answer.trim(), model: MODEL }, 200, origin || url.origin);
    } catch (error) {
      return json({ error: "AI request failed. Please try again later." }, 502, origin || url.origin);
    }
  }
};
