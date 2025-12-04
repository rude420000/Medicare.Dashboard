const PROXY_URL =
  import.meta.env.VITE_PROXY_URL ||
  import.meta.env.VITE_N8N_CHAT_WEBHOOK ||
  import.meta.env.VITE_N8N_CHAT_WEBHOOK_URL;

export default async function callLLMChat(message) {
  try {
    if (!PROXY_URL) {
      console.error("[LLM] Missing VITE_PROXY_URL (Vercel proxy)");
      return "Assistant unavailable.";
    }

    // Normalize payload to the n8n contract: { text: string }
    let text = "";
    if (Array.isArray(message)) {
      const last = message[message.length - 1];
      text = typeof last === "string" ? last : last?.content || "";
    } else {
      text = typeof message === "string" ? message : "";
    }

    const response = await fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // send both text and message for compatibility with different workflows
      body: JSON.stringify({ text, message: text }),
    });

    if (!response.ok) {
      const textBody = await response.text();
      console.error("[LLM] Proxy error", response.status, textBody);
      return "Assistant unavailable.";
    }

    const data = await response.json().catch(() => ({}));

    // If upstream returns a plain string, just show it
    if (typeof data === "string") return data;

    // Handle Gemini-like shapes too
    const contentText =
      data.content?.parts?.[0]?.text ||
      data.content?.[0]?.parts?.[0]?.text;

    return data.reply || data.analysis || contentText || data.content || "No response from AI.";
  } catch (error) {
    console.error("[LLM] Chat error:", error);
    return "Error connecting to AI assistant.";
  }
}
