const functions = require("firebase-functions");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

const OPENAI_API_KEY = functions.config().openai?.key;

function sendError(res, code, message) {
  console.error("LLM error:", code, message);
  res.status(code).json({ error: message });
}

exports.llmAppointmentAssistant = functions
  .region("australia-southeast1")
  .https.onRequest(async (req, res) => {
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
      return res.status(204).send("");
    }

    if (req.method !== "POST") {
      return sendError(res, 405, "Only POST allowed");
    }

    if (!OPENAI_API_KEY) {
      return sendError(
        res,
        500,
        "LLM backend not configured (missing openai.key config)."
      );
    }

    try {
      const {
        patientId,
        patientName,
        isNew,
        bookingType,
        symptom,
        selectedDoctorName,
        preferredHospital,
        date,
        slot,
        chatHistory = [],
      } = req.body || {};

      if (!symptom || !bookingType) {
        return sendError(res, 400, "Missing symptom or bookingType.");
      }

      const systemPrompt = `
You are an appointment triage assistant for a medical clinic called MediTracker.
Your job:
- help patients arrange appointments in a safe and helpful way
- NEVER make a medical diagnosis
- suggest doctor speciality or department and urgency level
- be polite, short, and clear
- output JSON in a "tool" style so the frontend can parse it.

Return JSON with keys:
- "reply": a short friendly message to show in chat
- "urgency": "low" | "medium" | "high"
- "suggested_speciality": e.g. "cardiologist", "neurologist", "general physician"
- "suggested_next_step": short sentence.
`;

      const userContext = `
Patient name: ${patientName || "Unknown"}
Is new patient: ${isNew ? "yes" : "no"}
Booking type: ${bookingType}
Symptom / main complaint: ${symptom || "Not provided"}
Requested doctor: ${selectedDoctorName || "Not chosen"}
Preferred hospital: ${preferredHospital || "Not chosen"}
Preferred date: ${date || "Not chosen"}
Preferred slot: ${slot || "Not chosen"}
`;

      const messages = [
        { role: "system", content: systemPrompt },
        ...chatHistory,
        {
          role: "user",
          content:
            "Here is the latest patient booking context:\n\n" +
            userContext +
            "\n\nRespond ONLY as JSON, no other text.",
        },
      ];

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("OpenAI error response:", text);
        return sendError(res, 502, "LLM provider error");
      }

      const data = await response.json();
      const raw = data.choices?.[0]?.message?.content || "{}";

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        console.warn("Could not parse LLM JSON, sending fallback.");
        parsed = {
          reply:
            "Based on what you shared, we recommend booking a general appointment as soon as possible. The clinic will help confirm the exact slot.",
          urgency: "medium",
          suggested_speciality: "general physician",
          suggested_next_step:
            "Confirm the appointment time and reach the clinic 10 minutes early.",
        };
      }

      try {
        if (patientId) {
          const patientRef = admin.firestore().collection("patients").doc(patientId);
          await patientRef.collection("llmLogs").add({
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            request: {
              patientId,
              isNew,
              bookingType,
              symptom,
              selectedDoctorName,
              preferredHospital,
              date,
              slot,
            },
            rawResponse: raw,
            parsed,
          });
        }
      } catch (logErr) {
        console.warn("Failed to log LLM output:", logErr);
      }

      return res.json(parsed);
    } catch (err) {
      console.error("llmAppointmentAssistant error:", err);
      return sendError(res, 500, "Unexpected server error");
    }
  });
