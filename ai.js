// src/services/ai.js
export async function callAi({ text, doctorId, patientId }) {
  const payload = {
    doctorId: doctorId || "",
    patientId: patientId || "",
    text: text || "",
  };

  try {
    const url = import.meta.env.VITE_N8N_CHAT_WEBHOOK || "/api/llm";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("[AI] call failed", err);
    return { analysis: "Assistant unavailable", riskLevel: "unknown", recommendations: [] };
  }
}
