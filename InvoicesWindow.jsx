import React, { useState } from "react";
import "../../App.css";
import DocumentCard from "./DocumentCard";

export default function InvoicesWindow({ invoices = [], onClose }) {
  const [fullscreen, setFullscreen] = useState(null);

  return (
    <div className="modal-backdrop" style={{ zIndex: 60 }} onClick={onClose}>
      <div className="modal" style={{ width: "min(900px, 95vw)", maxHeight: "90vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Invoices</h3>
          <button className="ghost-btn" onClick={onClose}>Close</button>
        </div>
        <div className="grid two-cols" style={{ marginTop: 8 }}>
          {invoices.map((inv) => (
            <DocumentCard
              key={inv.id}
              title={inv.number || inv.id || "Invoice"}
              subtitle={inv.date || ""}
              meta={inv.status || "pending"}
              onDoubleClick={() => setFullscreen(inv)}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Amount: {inv.amount || "-"}</span>
                <span>Doctor: {inv.doctorId || "-"}</span>
              </div>
            </DocumentCard>
          ))}
          {invoices.length === 0 && <p className="text-muted">No invoices found.</p>}
        </div>
      </div>

      {fullscreen && (
        <div className="modal-backdrop" style={{ zIndex: 70 }} onClick={() => setFullscreen(null)}>
          <div className="modal" style={{ width: "min(960px, 95vw)", maxHeight: "90vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{fullscreen.number || fullscreen.id || "Invoice"}</h3>
              <button className="ghost-btn" onClick={() => setFullscreen(null)}>Close</button>
            </div>
            <div className="modal-body">
              <p className="card-sub">Date: {fullscreen.date || "-"}</p>
              <p className="card-sub">Status: {fullscreen.status || "pending"}</p>
              <p className="card-sub">Amount: {fullscreen.amount || "-"}</p>
              {fullscreen.fileUrl ? (
                <a href={fullscreen.fileUrl} target="_blank" rel="noreferrer" style={{ color: "#e7e9fb" }}>
                  View / download
                </a>
              ) : (
                <p className="text-muted">No file attached.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
