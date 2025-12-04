import { useEffect, useMemo, useState } from "react";
import { subscribePatientAppointments } from "../services/appointments";
import { subscribePatientProfile, subscribePatientPrescriptions, subscribePatientInvoices } from "../services/Patients";
import { subscribePatientReports } from "../services/reports";
import { subscribePatientLabRequests } from "../services/lab";
import "../App.css";
import AiChat from "../components/AiChat";
import ReportsWindow from "../components/windows/ReportsWindow";
import PrescriptionsWindow from "../components/windows/PrescriptionsWindow";
import InvoicesWindow from "../components/windows/InvoicesWindow";

function SectionCard({ title, children, actions }) {
  return (
    <section className="card">
      <div className="card-header" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <h2>{title}</h2>
        {actions}
      </div>
      <div className="card-body">{children}</div>
    </section>
  );
}

export default function PatientDashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [labs, setLabs] = useState([]);
  const [openWindow, setOpenWindow] = useState(null); // reports | prescriptions | invoices

  const patientId = user?.uid ?? null;

  useEffect(() => {
    if (!patientId) return;

    const unsubProfile = subscribePatientProfile(patientId, setProfile);
    const unsubAppts = subscribePatientAppointments(patientId, (list) => setAppointments(list || []));
    const unsubReports = subscribePatientReports(patientId, (list) => setReports(list || []));
    const unsubPres = subscribePatientPrescriptions(patientId, (list) => setPrescriptions(list || []));
    const unsubInvoices = subscribePatientInvoices(patientId, (list) => setInvoices(list || []));
    const unsubLabs = subscribePatientLabRequests(patientId, (list) => setLabs(list || []));

    return () => {
      unsubProfile();
      unsubAppts();
      unsubReports();
      unsubPres();
      unsubInvoices();
      unsubLabs();
    };
  }, [patientId]);

  const todayString = new Date().toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const sidebarInitial = (profile?.name || "P").charAt(0);
  const profileName = profile?.name || "Patient";
  const userEmail = user?.email || "";

  const nextAppointment = useMemo(() => {
    if (!appointments.length) return null;
    const sorted = appointments
      .slice()
      .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
    return sorted.find((a) => a.status !== "done") || sorted[0];
  }, [appointments]);

  const lastAppointment = useMemo(() => {
    if (!appointments.length) return null;
    return appointments
      .slice()
      .sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")))[0];
  }, [appointments]);

  const stats = {
    appts: appointments.length,
    labs: labs.length,
    prescriptions: prescriptions.length,
    reports: reports.length,
  };

  return (
    <div className="dashboard-root">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="app-title">MediTracker</div>
          <div className="app-role">Patient portal</div>
        </div>
        <div className="sidebar-user">
          <div className="avatar">{sidebarInitial}</div>
          <div>
            <div className="user-name">{profileName}</div>
            <div className="user-email">{userEmail}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group-label">Main</div>
          <button className="nav-btn active">Dashboard</button>

          <div className="nav-group-label" style={{ marginTop: 16 }}>Documents</div>
          <button className="nav-btn" onClick={() => setOpenWindow("reports")}>Reports</button>
          <button className="nav-btn" onClick={() => setOpenWindow("prescriptions")}>Prescriptions</button>
          <button className="nav-btn" onClick={() => setOpenWindow("invoices")}>Invoices</button>
        </nav>
      </aside>

      <main className="main">
        <div className="brand-bar fade-in">
          <div className="brand-title">MediTracker</div>
          <div className="brand-sub">Appointments - Labs - Reports - AI assistant</div>
        </div>

        <header className="main-header">
          <div>
            <div className="main-kicker">Welcome</div>
            <h1 className="main-title">Your health records and appointments</h1>
            <p className="text-muted" style={{ marginTop: 4 }}>Stay on top of visits, labs, and reports in one place.</p>
          </div>
          <div className="main-date">{todayString}</div>
        </header>

        <SectionCard title="At a glance">
          <div className="stat-row">
            <div className="chip-ghost">
              <div className="chip-label">Upcoming appointments</div>
              <div className="chip-value">{stats.appts}</div>
            </div>
            <div className="chip-ghost">
              <div className="chip-label">Lab tests</div>
              <div className="chip-value">{stats.labs}</div>
            </div>
            <div className="chip-ghost">
              <div className="chip-label">Prescriptions</div>
              <div className="chip-value">{stats.prescriptions}</div>
            </div>
            <div className="chip-ghost">
              <div className="chip-label">Reports</div>
              <div className="chip-value">{stats.reports}</div>
            </div>
          </div>
        </SectionCard>

        <div className="grid two-cols">
          <SectionCard title="Next appointment">
            {nextAppointment ? (
              <div className="glass-card">
                <div className="card-top">
                  <div className="pill tiny">{nextAppointment.type || "Consultation"}</div>
                  <div className="pill">{nextAppointment.status || "scheduled"}</div>
                </div>
                <h3 className="card-title">{nextAppointment.doctorName || "Doctor"}</h3>
                <p className="card-sub">{nextAppointment.date || ""} {nextAppointment.time || ""}</p>
                <p className="card-sub">Notes: {nextAppointment.notes || "-"}</p>
              </div>
            ) : (
              <p className="text-muted">No upcoming appointments booked.</p>
            )}
          </SectionCard>

          <SectionCard title="Profile">
            {profile ? (
              <div className="patient-summary">
                <div className="patient-header">
                  <div>
                    <div className="patient-name">{profile.name || "Patient"}</div>
                    <div className="patient-sub">{`Code: ${profile.code || "N/A"} - ${profile.gender || "Unknown"} - ${profile.age ? profile.age + " years" : "Age not set"}`}</div>
                  </div>
                </div>
                <div className="patient-section">
                  <h3>Contact</h3>
                  <p className="text-muted">
                    Email: {userEmail || "Not set"}
                    <br />
                    Phone: {profile.phone || "Not set"}
                    <br />
                    Address: {profile.address || "Not set"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted">Your profile is not created yet. Ask hospital staff to register you in the system.</p>
            )}
          </SectionCard>
        </div>

        <div className="grid two-cols">
          <SectionCard title="Appointments">
            {appointments.length === 0 ? (
              <p className="text-muted">No appointments yet.</p>
            ) : (
              <ul className="simple-list">
                {appointments.map((a) => (
                  <li key={a.id}>
                    {(a.date || "") + " " + (a.time || "") + " - " + (a.doctorName || "Doctor") + " - " + (a.type || "") + " - " + (a.status || "")}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Last appointment overview">
            {lastAppointment ? (
              <div className="glass-card">
                <div className="card-top">
                  <div className="pill tiny">{lastAppointment.type || "Consultation"}</div>
                  <div className="pill">{lastAppointment.status || "done"}</div>
                </div>
                <h3 className="card-title">{lastAppointment.doctorName || "Doctor"}</h3>
                <p className="card-sub">{lastAppointment.date || ""} {lastAppointment.time || ""}</p>
                <p className="card-sub">Notes: {lastAppointment.notes || "-"}</p>
              </div>
            ) : (
              <p className="text-muted">No appointment history.</p>
            )}
          </SectionCard>
        </div>

        <SectionCard title="Chat with health assistant">
          <AiChat />
        </SectionCard>
      </main>

      {openWindow === "reports" && <ReportsWindow reports={reports} onClose={() => setOpenWindow(null)} />}
      {openWindow === "prescriptions" && <PrescriptionsWindow prescriptions={prescriptions} onClose={() => setOpenWindow(null)} />}
      {openWindow === "invoices" && <InvoicesWindow invoices={invoices} onClose={() => setOpenWindow(null)} />}
    </div>
  );
}
