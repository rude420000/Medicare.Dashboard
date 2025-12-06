import { db } from "../firebase";
import {
  doc,
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
  onSnapshot as onSnapshotCol,
} from "firebase/firestore";

// Single patient profile
export function subscribePatientProfile(patientId, callback) {
  if (!patientId) return () => {};

  const ref = doc(db, "patients", patientId);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

// Patient prescriptions
export function subscribePatientPrescriptions(patientId, callback) {
  if (!patientId) return () => {};

  const q = query(
    collection(db, "prescriptions"),
    where("patientId", "==", patientId),
    orderBy("createdAt", "desc")
  );

  return onSnapshotCol(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}

// Patient invoices
export function subscribePatientInvoices(patientId, callback) {
  if (!patientId) return () => {};

  const q = query(
    collection(db, "invoices"),
    where("patientId", "==", patientId),
    orderBy("date", "desc")
  );

  return onSnapshotCol(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}
