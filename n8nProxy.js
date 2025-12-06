// api/n8nProxy.js
// Vercel serverless function that forwards chat requests to n8n, avoiding browser CORS issues.
// Env vars (set in Vercel dashboard):
//   N8N_WEBHOOK_URL  -> the n8n production webhook URL
//   N8N_AUTH_HEADER  -> optional, e.g. "Bearer <token>"

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const dest = process.env.N8N_WEBHOOK_URL;
  const authHeader = process.env.N8N_AUTH_HEADER;

  if (!dest) {
    return res.status(500).json({ error: "N8N_WEBHOOK_URL not configured" });
  }

  try {
    const body = req.body || {};
    const response = await fetch(dest, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const ct = response.headers.get("content-type") || "";

    // If upstream failed, forward status and raw body for debugging
    if (!response.ok) {
      res.status(response.status);
      if (ct.includes("application/json")) {
        try {
          return res.json(JSON.parse(text));
        } catch {
          return res.send(text);
        }
      }
      return res.send(text);
    }

    // Upstream OK: try JSON, otherwise send text
    res.status(response.status);
    if (ct.includes("application/json")) {
      try {
        return res.json(JSON.parse(text));
      } catch {
        return res.send(text);
      }
    }
    return res.send(text);
  } catch (err) {
    console.error("[n8nProxy] forward error", err);
    return res.status(500).json({ error: "Proxy failed", detail: String(err) });
  }
}
