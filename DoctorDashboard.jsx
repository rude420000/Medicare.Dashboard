import { useEffect, useMemo, useState } from "react";
import "../App.css";
import {
  subscribeDoctorProfile,
  subscribeDoctorPatients,
} from "../services/doctors";
import {
  subscribeDoctorAppointments,
  updateAppointment,
  createAppointment,
} from "../services/Appointments";
import { subscribeDoctorReports } from "../services/reports";
import {
  subscribeDoctorNurseNotes,
  createNurseNote,
  updateNurseNote,
} from "../services/nurse";
import {
  subscribeDoctorLabRequests,
  createLabRequest,
  updateLabRequest,
} from "../services/lab";
import { subscribeDoctorEmergencyPatients } from "../services/emergency";
import { useAuth } from "../context/AuthContext";
import AiChat from "../components/AiChat";

const LAB_TYPES = ["CT Scan", "MRI", "Neuro Scan", "Blood Test", "X-Ray"];
const HOSPITALS = ["City Hospital", "Global Diagnostics", "NeuroScan Center"];

function SectionCard({ title, children, actions }) {
  return (
    <section className="card">
      <div
        className="card-header"
        style={{ display: "flex", justifyContent: "space-between", gap: 12 }}
      >
        <h2>{title}</h2>
        {actions}
      </div>
      <div className="card-body">{children}</div>
    </section>
  );
}

function StatChip({ label, value }) {
  return (
    <div className="chip-ghost">
      <div className="chip-label">{label}</div>
      <div className="chip-value">{value}</div>
    </div>
  );
}

function PriorityBadge({ appt }) {
  const isHigh = appt.priority === "high" || appt.flagged === true;
  return (
    <span className={isHigh ? "pill pill-danger" : "pill"}>
      {isHigh ? "HIGH" : "normal"}
    </span>
  );
}

function AppointmentRow({ appt, onToggleEmergency, onMarkDone, onPlanNext }) {
  return (
    <li className="row-line">
      <div>
        <div className="row-title">
          {appt.date} {appt.time ? `at ${appt.time}` : ""} -{" "}
          {appt.patientName || "Patient"}
        </div>
        <div className="row-sub">
          {appt.type || "Consultation"}
          {appt.patientAge ? ` • Age ${appt.patientAge}` : ""}
          {appt.patientGender ? ` • ${appt.patientGender}` : ""}
          {` • status: ${appt.status || "scheduled"}`}
        </div>
      </div>
      <div className="row-actions">
        <PriorityBadge appt={appt} />
        <button className="ghost-btn" onClick={() => onPlanNext(appt)}>
          Plan next
        </button>
        <button className="ghost-btn" onClick={() => onToggleEmergency(appt)}>
          {appt.priority === "high" || appt.flagged ? "Unflag" : "Flag"}
        </button>
        <button className="solid-btn" onClick={() => onMarkDone(appt)}>
          Done
        </button>
      </div>
    </li>
  );
}

function TodayCarousel({ items, onToggleEmergency, onMarkDone, onPlanNext }) {
  if (!items || items.length === 0)
    return <
