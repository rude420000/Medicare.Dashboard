// src/services/appointments.js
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

/**
 * PATIENT – listen to this patient's appointments
 */
export function subscribePatientAppointments(patientID, callback) {
  if (!patientID) return () => {};

  const q = query(
    collection(db, "appointments"),
    where("patientID", "==", patientID),
    orderBy("date", "asc"),
    orderBy("time", "asc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

/**
 * DOCTOR – listen to ALL appointments (demo mode)
 * (shows all appointments regardless of doctorID)
 */
export function subscribeDoctorAppointments(doctorID, callback) {
  const q = query(
    collection(db, "appointments"),
    orderBy("date", "asc"),
    orderBy("time", "asc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list || []);
  });
}

/**
 * CREATE appointment (used by doctor or AI flow)
 */
export async function createAppointment(data) {
  const payload = {
    patientID: data.patientID || "",
    patientName: data.patientName || "",
    doctorID: data.doctorID || "",
    doctorName: data.doctorName || "",
    type: data.type || "Consultation",
    date: data.date || "",
    time: data.time || "",
    status: data.status || "scheduled",
    notes: data.notes || "",
    priority: data.priority || "normal", // "normal" | "high"
    flagged: data.flagged || false,
    completed: data.completed || false,
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, "appointments"), payload);
}

/**
 * UPDATE appointment (status, priority, notes, etc.)
 * DoctorDashboard uses this to mark completed / emergency / normal.
 */
export async function updateAppointment(appointmentId, partialData) {
  if (!appointmentId) return;
  const ref = doc(db, "appointments", appointmentId);
  await updateDoc(ref, partialData);
}
