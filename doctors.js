// src/services/doctors.js
import { db } from "../firebase";
import { doc, onSnapshot, collection, query, where, onSnapshot as onSnapCol } from "firebase/firestore";

// Doctor profile
export function subscribeDoctorProfile(doctorId, callback) {
  if (!doctorId) return () => {};

  const ref = doc(db, "doctors", doctorId);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

// All patients linked to this doctor (optional)
export function subscribeDoctorPatients(doctorId, callback) {
  if (!doctorId) return () => {};

  const q = query(
    collection(db, "patients"),
    where("primaryDoctorId", "==", doctorId)
  );

  return onSnapCol(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}
