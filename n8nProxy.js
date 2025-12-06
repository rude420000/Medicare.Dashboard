// api/n8nProxy.js
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return res.status(500).json({ error: "Missing N8N_WEBHOOK_URL" });

  const body = await (async () => {
    try { return req.body || JSON.parse(req.body || "{}"); }
    catch { return {}; }
  })();

  const r = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.N8N_AUTH_TOKEN
        ? { Authorization: `Bearer ${process.env.N8N_AUTH_TOKEN}` }
        : {}),
    },
    body: JSON.stringify(body),
  });

  const text = await r.text();
  let json;
  try { json = JSON.parse(text); } catch { /* plain text */ }

  if (!r.ok) return res.status(r.status).send(text);
  return res.status(200).send(json ?? text);
}
