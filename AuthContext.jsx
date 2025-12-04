import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const ROLE_KEY = "meditracker_role";

const AuthContext = createContext(null);

function readStoredRole() {
  try {
    return localStorage.getItem(ROLE_KEY);
  } catch (err) {
    console.warn("[Auth] cannot read role", err);
    return null;
  }
}

function writeStoredRole(role) {
  try {
    if (role) {
      localStorage.setItem(ROLE_KEY, role);
    } else {
      localStorage.removeItem(ROLE_KEY);
    }
  } catch (err) {
    console.warn("[Auth] cannot write role", err);
  }
}

async function fetchRole(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data() || {};
  return data.role || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(() => readStoredRole());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setRole(null);
        writeStoredRole(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);

      let currentRole = readStoredRole();
      if (!currentRole) {
        try {
          currentRole = await fetchRole(firebaseUser.uid);
          if (currentRole) writeStoredRole(currentRole);
        } catch (err) {
          console.error("[Auth] failed to fetch role", err);
        }
      }

      setRole(currentRole || "patient");
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const updateRole = useCallback((newRole) => {
    setRole(newRole);
    writeStoredRole(newRole);
  }, []);

  const logout = useCallback(async () => {
    writeStoredRole(null);
    await signOut(auth);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role,
      loading,
      setRole: updateRole,
      logout,
    }),
    [loading, logout, role, updateRole, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
