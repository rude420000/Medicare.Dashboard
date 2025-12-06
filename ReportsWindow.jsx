import React, { useState, useMemo } from "react";
import "../../App.css";
import DocumentCard from "./DocumentCard";

export default function ReportsWindow({ reports = [], onClose }) {
  const [query, setQuery] = useState("");
  const [fullscreen, setFullscreen] = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return reports
      .slice()
      .sort((a, b) => new Date(b.date || "") - new Date(a.date || ""))
      .filter((r) =>
        !q
          ? true
          : [r.type, r.lab, r.date]
              .filter(Boolean)
              .some((field) => String(field).toLowerCase().includes(q))
      );
  }, [reports, query]);

  return (
    <div className="modal-backdrop" style={{ zIndex: 60 }} onClick={onClose}>
      <div
        className="modal"
        style={{ width: "min(960px, 95vw)", maxHeight: "90vh", overflow: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Reports</h3>
          <input
            placeholder="Search by date, type, lab"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              marginLeft: 10,
              borderRadius: 10,
              padding: 8,
              border: "1px solid rgba(137,141,165,0.6)",
              background: "rgba(29,36,60,0.8)",
              color: "#e7e9fb",
            }}
          />
          <button className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="grid two-cols" style={{ marginTop: 8 }}>
          {filtered.map((r) => (
            <DocumentCard
              key={r.id}
              title={r.type || "Report"}
              subtitle={r.lab || "Lab"}
              meta={r.status || "uploaded"}
              onDoubleClick={() => setFullscreen(r)}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Date: {r.date || "-"}</span>
                <span>Patient: {r.patientId || "-"}</span>
                <span>Doctor: {r.doctorId || "-"}</span>
              </div>
            </DocumentCard>
          ))}
          {filtered.length === 0 && <p className="text-muted">No reports found.</p>}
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
            style={{ width: "min(1024px, 98vw)", height: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{fullscreen.type || "Report"}</h3>
              <button className="ghost-btn" onClick={() => setFullscreen(null)}>
                Close
              </button>
            </div>
            <div
              className="modal-body"
              style={{ overflow: "auto", height: "calc(100% - 40px)" }}
            >
              <p className="card-sub">Lab: {fullscreen.lab || "-"}</p>
              <p className="card-sub">Date: {fullscreen.date || "-"}</p>
              <div
                style={{
                  marginTop: 12,
                  background: "rgba(29,36,60,0.8)",
                  borderRadius: 12,
                  padding: 12,
                  border: "1px solid rgba(137,141,165,0.4)",
                }}
              >
                {fullscreen.fileUrl ? (
                  <a
                    href={fullscreen.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#e7e9fb" }}
                  >
                    Open file
                  </a>
                ) : (
                  <p className="text-muted">No file attached.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
