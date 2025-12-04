// src/Pages/Signup.jsx
import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import "../App.css";

export default function SignupPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [role, setRole] = useState("patient"); // default
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSignup(event) {
    event.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      // 1. Create auth user
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = res.user;

      // 2. Update displayName in Auth
      await updateProfile(user, {
        displayName: name || "User",
      });

      // 3. Create Firestore profile document
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, {
        name: name || "User",
        email: user.email,
        role: role, // "doctor" or "patient"
        createdAt: new Date().toISOString(),
      });

      // 4. Redirect based on role
      if (role === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/patient");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Could not create account: " + (err.message || ""));
    }

    setLoading(false);
  }

  return (
    <div className="login-root">
      <div className="login-card">
        <h1 className="login-title">Create account</h1>
        <p className="login-subtitle">
          Sign up for MediTracker patient or doctor account
        </p>

        <form onSubmit={handleSignup} className="login-form">
          <label>Full name</label>
          <input
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "4px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "#222",
              border: "1px solid #333",
              color: "white",
            }}
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>

          <label>Email</label>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {errorMsg && <p className="login-error">{errorMsg}</p>}

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </div>
    </div>
  );
}