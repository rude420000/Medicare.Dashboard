// src/services/lab.js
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

export function subscribeDoctorLabRequests(doctorId, callback) {
  if (!doctorId) return () => {};
  const q = query(
    collection(db, "labRequests"),
    where("doctorId", "==", doctorId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

export function subscribePatientLabRequests(patientId, callback) {
  if (!patientId) return () => {};
  const q = query(
    collection(db, "labRequests"),
    where("patientId", "==", patientId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

export async function createLabRequest(data) {
  const payload = {
    doctorId: data.doctorId || "",
    patientId: data.patientId || "",
    patientName: data.patientName || "",
    labType: data.labType || "Lab",
    hospital: data.hospital || "Hospital",
    date: data.date || "",
    status: data.status || "scheduled",
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, "labRequests"), payload);
}

export async function updateLabRequest(id, partial) {
  if (!id) return;
  const ref = doc(db, "labRequests", id);
  await updateDoc(ref, partial);
}
