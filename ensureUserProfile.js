// src/services/ensureUserProfile.js
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

/**
 * Ensure that a user profile exists in:
 *  - users collection
 *  - patients or doctors collection (depending on role)
 *
 * user: Firebase Auth user object
 * role: "patient" | "doctor"
 * extra: { name?: string }
 */
export async function ensureUserProfile(user, role, extra) {
  if (!user || !user.uid) {
    return;
  }

  const uid = user.uid;
  const name = extra && extra.name ? extra.name : (user.displayName || "");
  const email = user.email || "";

  // 1) users collection entry
  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    await setDoc(userRef, {
      uid: uid,
      email: email,
      name: name || null,
      role: role,
      createdAt: serverTimestamp(),
    });
  } else {
    // Optionally update role/name if something changed
    const data = snapshot.data() || {};
    const updates = {};
    if (!data.role && role) {
      updates.role = role;
    }
    if (!data.name && name) {
      updates.name = name;
    }
    if (Object.keys(updates).length > 0) {
      await setDoc(userRef, updates, { merge: true });
    }
  }

  // 2) role-based profile
  if (role === "patient") {
    const patientRef = doc(db, "patients", uid);
    const patientSnap = await getDoc(patientRef);
    if (!patientSnap.exists()) {
      await setDoc(patientRef, {
        name: name || "Patient",
        email: email,
        code: uid.substring(0, 6),
        createdAt: serverTimestamp(),
        priority: false,
        completed: false,
      });
    }
  } else if (role === "doctor") {
    const doctorRef = doc(db, "doctors", uid);
    const doctorSnap = await getDoc(doctorRef);
    if (!doctorSnap.exists()) {
      await setDoc(doctorRef, {
        name: name || "Doctor",
        email: email,
        createdAt: serverTimestamp(),
      });
    }
  }
}