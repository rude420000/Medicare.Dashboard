// src/services/reports.js
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";

export function subscribePatientReports(patientId, callback) {
  if (!patientId) return () => {};

  const q = query(
    collection(db, "reports"),
    where("patientId", "==", patientId),
    orderBy("date", "desc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}

// Optional, for doctor dashboard (recent reports for doctor's patients)
export function subscribeDoctorReports(doctorId, callback) {
  if (!doctorId) return () => {};

  const q = query(
    collection(db, "reports"),
    where("doctorId", "==", doctorId),
    orderBy("date", "desc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}
