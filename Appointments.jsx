// src/components/Appointments.jsx
import "../App.css";

export default function Appointments({ items, title }) {
  return (
    <section className="card">
      <div className="card-header">
        <h2>{title || "Appointments"}</h2>
      </div>
      <div className="card-body">
        {!items || items.length === 0 ? (
          <p className="text-muted">No appointments yet.</p>
        ) : (
          <ul className="simple-list">
            {items.map((a) => (
              <li key={a.id}>
                {(a.date || "") + " " + (a.time || "") + " - " + (a.patientName || a.doctorName || "Unknown") + " - " + (a.type || "") + " - " + (a.status || "")}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
