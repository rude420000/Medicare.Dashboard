// src/services/nurse.js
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

export function subscribeDoctorNurseNotes(doctorId, callback) {
  if (!doctorId) return () => {};

  const q = query(
    collection(db, "nurseNotes"),
    where("doctorId", "==", doctorId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

export async function createNurseNote(data) {
  const payload = {
    doctorId: data.doctorId || "",
    patientId: data.patientId || "",
    note: data.note || "",
    priority: data.priority || "medium",
    status: data.status || "pending",
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, "nurseNotes"), payload);
}

export async function updateNurseNote(id, partial) {
  if (!id) return;
  const ref = doc(db, "nurseNotes", id);
  await updateDoc(ref, partial);
}
