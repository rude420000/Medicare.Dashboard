// src/Pages/LoginPage.jsx
import { useState } from "react";
import { auth } from "../firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { ensureUserProfile } from "../services/ensureUserProfile";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [role, setRole] = useState("patient"); // "patient" | "doctor"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    console.log("[LOGIN] start", { mode, email, role });

    try {
      let cred;

      if (mode === "login") {
        // LOGIN EXISTING USER
        cred = await signInWithEmailAndPassword(auth, email, password);
        console.log("[LOGIN] signIn ok", cred.user.uid);

        // for login, try to read role from existing user doc inside ensureUserProfile
        await ensureUserProfile(cred.user, role, { name });
      } else {
        // SIGNUP NEW USER
        cred = await createUserWithEmailAndPassword(auth, email, password);
        console.log("[LOGIN] signup ok", cred.user.uid);

        await ensureUserProfile(cred.user, role, { name });
      }

      // Store role so App.jsx can route correctly
      localStorage.setItem("meditracker_role", role);
      console.log("[LOGIN] saved role in localStorage", role);

      // DO NOT navigate here; App.jsx will redirect based on auth state
    } catch (err) {
      console.error("[LOGIN] Auth error:", err);

      let msg = "Something went wrong. Please try again.";
      if (err.code === "auth/email-already-in-use") {
        msg = "Email already registered. Please switch to Login.";
      } else if (err.code === "auth/invalid-credential") {
        msg = "Email or password is incorrect.";
      } else if (err.code === "auth/user-not-found") {
        msg = "No account found. Try Sign up.";
      } else if (err.code === "auth/wrong-password") {
        msg = "Incorrect password.";
      } else if (err.code === "auth/weak-password") {
        msg = "Password should be at least 6 characters.";
      }

      setError(msg);
    } finally {
      console.log("[LOGIN] done, turning off loading");
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 25% 15%, rgba(42,49,78,0.55), rgba(29,36,60,0.9)), radial-gradient(circle at 80% 10%, rgba(231,233,251,0.18), transparent 45%), radial-gradient(circle at 50% 80%, rgba(90,95,122,0.18), transparent 55%), #1d243c",
        color: "#e7e9fb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 16,
        padding: "2rem",
        fontFamily: "Raleway, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 14px",
          borderRadius: 14,
          background: "linear-gradient(135deg, rgba(231,233,251,0.35), rgba(90,95,122,0.25))",
          border: "1px solid rgba(137,141,165,0.35)",
          boxShadow: "0 12px 30px rgba(90,95,122,0.25)",
        }}
        className="fade-in"
      >
        <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          MediTracker
        </span>
        <span style={{ fontWeight: 700 }}>Secure access</span>
        <span style={{ color: "#cbd5e1", fontSize: 13 }}>Doctors · Patients · AI</span>
      </div>
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "rgba(29,36,60,0.95)",
          borderRadius: 20,
          padding: "1.75rem 1.75rem 2rem",
          border: "1px solid rgba(137,141,165,0.35)",
          boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
          animation: "fadeInUp 0.6s ease both",
        }}
      >
        <header style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "0.25rem 0.6rem",
              borderRadius: 999,
              background: "rgba(30,64,175,0.4)",
              border: "1px solid rgba(129,140,248,0.6)",
              fontSize: 12,
              letterSpacing: 0.04,
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "999px",
                background: "#22c55e",
              }}
            />
            MediTracker access
          </div>

          <h1
            style={{
              fontSize: "2.4rem",
              fontWeight: 700,
              marginTop: "0.8rem",
              marginBottom: "0.3rem",
            }}
          >
            MediTracker
          </h1>
          <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>
            Secure login for{" "}
            <span style={{ color: "#f97316", fontWeight: 600 }}>doctors</span>{" "}
            and{" "}
            <span style={{ color: "#f97316", fontWeight: 600 }}>patients</span>.
          </p>
        </header>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            padding: 3,
            borderRadius: 999,
            background: "#020617",
            border: "1px solid rgba(55,65,81,0.9)",
            marginBottom: 14,
          }}
        >
          {["login", "signup"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              style={{
                flex: 1,
                padding: "0.4rem 0.75rem",
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
                background: mode === m ? "#f97316" : "transparent",
                color: mode === m ? "#111827" : "#e5e7eb",
                transition: "all 0.15s ease",
              }}
            >
              {m === "login" ? "Login" : "Sign up"}
            </button>
          ))}
        </div>

        {/* Role selection */}
        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 16,
            fontSize: 13,
            color: "#e5e7eb",
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="radio"
              name="role"
              value="patient"
              checked={role === "patient"}
              onChange={() => setRole("patient")}
            />
            Patient
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="radio"
              name="role"
              value="doctor"
              checked={role === "doctor"}
              onChange={() => setRole("doctor")}
            />
            Doctor
          </label>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          {mode === "signup" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ fontSize: 13 }}>Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                style={{
                  padding: "0.55rem 0.75rem",
                  borderRadius: 8,
                  border: "1px solid #374151",
                  background: "#020617",
                  color: "#f9fafb",
                  fontSize: 14,
                }}
              />
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 13 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              style={{
                padding: "0.55rem 0.75rem",
                borderRadius: 8,
                border: "1px solid #374151",
                background: "#020617",
                color: "#f9fafb",
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 13 }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              style={{
                padding: "0.55rem 0.75rem",
                borderRadius: 8,
                border: "1px solid #374151",
                background: "#020617",
                color: "#f9fafb",
                fontSize: 14,
              }}
            />
          </div>

          {error && (
            <div
              style={{
                marginTop: 4,
                padding: "0.5rem 0.75rem",
                borderRadius: 8,
                background: "#7f1d1d",
                color: "#fee2e2",
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 10,
              padding: "0.65rem 1rem",
              borderRadius: 999,
              border: "none",
              cursor: loading ? "wait" : "pointer",
              fontWeight: 600,
              fontSize: 14,
              background: loading ? "#6b7280" : "#f97316",
              color: "#111827",
              boxShadow: loading
                ? "none"
                : "0 10px 25px rgba(248,113,113,0.45)",
              transition: "all 0.15s ease",
            }}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Log in"
              : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
