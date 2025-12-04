import React from "react";
import "../../App.css";

export default function DocumentCard({ title, subtitle, meta, onClick, onDoubleClick, children }) {
  return (
    <div
      className="glass-card"
      style={{ cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <div className="card-top" style={{ marginBottom: 8 }}>
        <div className="card-title" style={{ margin: 0 }}>{title}</div>
        {meta ? <div className="pill tiny">{meta}</div> : null}
      </div>
      {subtitle && <p className="card-sub" style={{ marginBottom: 6 }}>{subtitle}</p>}
      <div style={{ fontSize: "0.9rem", color: "#cfd3e9" }}>{children}</div>
    </div>
  );
}
