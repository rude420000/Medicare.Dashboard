// src/Components/AppointmentCard.jsx
import React from "react";
import "./AppointmentCard.css";

export default function AppointmentCard({ appt }) {
  if (!appt) return null;

  const dateString = appt.date || "N/A";
  const timeString = appt.time || "N/A";
  const doctor = appt.doctorName || "Unknown Doctor";
  const type = appt.type || "General";
  const status = appt.status || "pending";

  return (
    <div className="appt-card">
      <div className="appt-row">
        <h3 className="appt-title">{doctor}</h3>
        <span className={`appt-status ${status}`}>{status}</span>
      </div>

      <p className="appt-detail">
        <strong>Date:</strong> {dateString}
      </p>
      <p className="appt-detail">
        <strong>Time:</strong> {timeString}
      </p>
      <p className="appt-detail">
        <strong>Type:</strong> {type}
      </p>
    </div>
  );
}