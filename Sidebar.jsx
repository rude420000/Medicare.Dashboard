// src/components/Sidebar.jsx
import "../App.css";

export default function Sidebar({ user, role, active, onChange, onLogout }) {
  const name = user?.name || user?.email || "User";
  const initial = name.charAt(0).toUpperCase();
  const email = user?.email || "";

  const items = [
    { key: "dashboard", label: "Dashboard" },
    { key: "today", label: "Today's Appointments" },
    { key: "emergency", label: "Emergency Cases" },
    { key: "nurseLab", label: "Nurse Notes & Lab" },
    { key: "aiChat", label: "AI Chat Assistant" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="app-title">MediTracker</div>
        <div className="app-role">{role === "doctor" ? "Doctor portal" : "Patient portal"}</div>
      </div>

      <div className="sidebar-user">
        <div className="avatar">{initial}</div>
        <div>
          <div className="user-name">{name}</div>
          <div className="user-email">{email}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group-label">Overview</div>
        {items.map((item) => (
          <button
            key={item.key}
            className={active === item.key ? "nav-btn active" : "nav-btn"}
            onClick={() => onChange?.(item.key)}
          >
            {item.label}
          </button>
        ))}
        {onLogout && (
          <>
            <div className="nav-group-label" style={{ marginTop: 24 }}>
              Session
            </div>
            <button className="nav-btn" onClick={onLogout}>
              Logout
            </button>
          </>
        )}
      </nav>
    </aside>
  );
}
