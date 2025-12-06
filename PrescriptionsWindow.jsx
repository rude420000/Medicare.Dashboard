import React, { useState } from "react";
import "../../App.css";
import DocumentCard from "./DocumentCard";

export default function PrescriptionsWindow({ prescriptions = [], onClose }) {
  const [fullscreen, setFullscreen] = useState(null);

  return (
    <div className="modal-backdrop" style={{ zIndex: 60 }} onClick={onClose}>
      <div
        className="modal"
        style={{ width: "min(960px, 95vw)", maxHeight: "90vh", overflow: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Prescriptions</h3>
          <button className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="grid two-cols" style={{ marginTop: 8 }}>
          {prescriptions.map((p) => (
            <DocumentCard
              key={p.id}
              title={p.title || "Prescription"}
              subtitle={p.dateIssued || p.date || ""}
              meta={p.doctorId ? `Doctor: ${p.doctorId}` : ""}
              onDoubleClick={() => setFullscreen(p)}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Daily medicines: {p.dailyMedicines ? p.dailyMedicines.length : 0}</span>
                <span>Bills: {p.bills ? p.bills.length : 0}</span>
                <span>Frequent: {p.frequent ? p.frequent.length : 0}</span>
              </div>
            </DocumentCard>
          ))}
          {prescriptions.length === 0 && <p className="text-muted">No prescriptions found.</p>}
        </div>
      </div>

      {fullscreen && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 70 }}
          onClick={() => setFullscreen(null)}
        >
          <div
            className="modal"
            style={{ width: "min(1024px, 98vw)", maxHeight: "90vh", overflow: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{fullscreen.title || "Prescription"}</h3>
              <button className="ghost-btn" onClick={() => setFullscreen(null)}>
                Close
              </button>
            </div>
            <div className="modal-body" style={{ display: "grid", gap: 12 }}>
              <div className="glass-card">
                <h4 className="card-title">Daily medicines</h4>
                {fullscreen.dailyMedicines && fullscreen.dailyMedicines.length > 0 ? (
                  fullscreen.dailyMedicines.map((day, idx) => (
                    <div key={idx} style={{ marginBottom: 10 }}>
                      <div className="pill tiny">{day.day}</div>
                      <p className="card-sub">
                        Morning: {(day.timings?.morning || []).join(", ") || "-"}
                      </p>
                      <p className="card-sub">
                        Afternoon: {(day.timings?.afternoon || []).join(", ") || "-"}
                      </p>
                      <p className="card-sub">
                        Evening: {(day.timings?.evening || []).join(", ") || "-"}
                      </p>
                      <p className="card-sub">
                        Night: {(day.timings?.night || []).join(", ") || "-"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted">No daily medicines listed.</p>
                )}
              </div>

              <div className="glass-card">
                <h4 className="card-title">Prescription bills</h4>
                {fullscreen.bills && fullscreen.bills.length > 0 ? (
                  fullscreen.bills.map((bill, idx) => (
                    <div key={idx} style={{ marginBottom: 8 }}>
                      <div className="row-title">Bill amount: {bill.amount || "-"}</div>
                      <div className="card-sub">Pharmacy: {bill.pharmacy || "-"}</div>
                      <div className="card-sub">
                        Medicines: {(bill.medicines || []).join(", ")}
                      </div>
                      {bill.fileUrl && (
                        <a
                          href={bill.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#e7e9fb" }}
                        >
                          Download
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-muted">No bills available.</p>
                )}
              </div>

              <div className="glass-card">
                <h4 className="card-title">Frequently bought</h4>
                <div className="chip-row">
                  {(fullscreen.frequent || []).map((m, idx) => (
                    <span key={idx} className="pill tiny">
                      {m}
                    </span>
                  ))}
                  {(fullscreen.frequent || []).length === 0 && (
                    <p className="text-muted">No frequent medicines.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
