// src/services/emergency.js
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

export function subscribeDoctorEmergencyPatients(doctorId, callback) {
  if (!doctorId) return () => {};
  const q = query(
    collection(db, "emergencyPatients"),
    where("doctorId", "==", doctorId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

export async function createEmergencyPatient(data) {
  const payload = {
    doctorId: data.doctorId || "",
    patientId: data.patientId || "",
    name: data.name || data.patientName || "Patient",
    reason: data.reason || "",
    medicines: data.medicines || "",
    nextVisit: data.nextVisit || "",
    lastVisit: data.lastVisit || "",
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, "emergencyPatients"), payload);
}

export async function updateEmergencyPatient(id, partial) {
  if (!id) return;
  const ref = doc(db, "emergencyPatients", id);
  await updateDoc(ref, partial);
}
