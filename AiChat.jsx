import { useState } from "react";
import callLLMChat from "../services/llmService";

export default function AiChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await callLLMChat(input);
      setMessages((prev) => [...prev, { role: "assistant", content: reply || "No response." }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Error reaching AI assistant." }]);
    }

    setLoading(false);
  }

  return (
    <div style={{ border: "1px solid #555", padding: 16, borderRadius: 12, marginTop: 20 }}>
      <h3>Chat with health assistant</h3>

      <div style={{ height: 200, overflowY: "auto", padding: 8, marginTop: 8, background: "#1f1f1f", borderRadius: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ textAlign: m.role === "user" ? "right" : "left", marginBottom: 10 }}>
            <span
              style={{
                display: "inline-block",
                padding: "8px 12px",
                background: m.role === "user" ? "#3b82f6" : "#374151",
                color: "white",
                borderRadius: 12
              }}
            >
              {m.content}
            </span>
          </div>
        ))}
        {loading && <p style={{ color: "#aaa" }}>Thinking...</p>}
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your symptoms..."
          style={{ flex: 1, padding: 10, borderRadius: 8, background: "#111", color: "#fff", border: "1px solid #444" }}
        />
        <button 
          onClick={sendMessage}
          style={{ padding: "10px 16px", borderRadius: 8, background: "#3b82f6", color: "#fff", border: "none" }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
