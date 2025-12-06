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
    return <p className="text-muted">No appointments for today.</p>;
  return (
    <div className="h-scroll">
      {items.map((a) => (
        <div key={a.id} className="glass-card">
          <div className="card-top">
            <div className="pill tiny">{a.type || "Consultation"}</div>
            <PriorityBadge appt={a} />
          </div>
          <h3 className="card-title">{a.patientName || "Patient"}</h3>
          <p className="card-sub">
            Age {a.patientAge || "-"}
            {a.patientGender ? ` • ${a.patientGender}` : ""}
            {" • "}
            {a.date} {a.time}
          </p>
          <p className="card-sub">Last visit: {a.lastVisit || "-"}</p>
          <div className="card-actions">
            <button className="ghost-btn" onClick={() => onPlanNext(a)}>
              Plan
            </button>
            <button className="ghost-btn" onClick={() => onToggleEmergency(a)}>
              {a.priority === "high" || a.flagged ? "Unflag" : "Flag"}
            </button>
            <button className="solid-btn" onClick={() => onMarkDone(a)}>
              Done
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmergencyModal({ patient, onClose }) {
  if (!patient) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Emergency detail</h3>
          <button className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal-body">
          <p>
            <strong>Name:</strong>{" "}
            {patient.name || patient.patientName || "Patient"}
          </p>
          <p>
            <strong>Reason:</strong> {patient.reason || patient.issue || "Not set"}
          </p>
          <p>
            <strong>Medicines:</strong> {patient.medicines || "Not set"}
          </p>
          <p>
            <strong>Last Visit:</strong> {patient.lastVisit || "-"}
          </p>
          <p>
            <strong>Next Visit:</strong> {patient.nextVisit || "-"}
          </p>
          <p>
            <strong>Notes:</strong> {patient.notes || patient.note || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

function LabWizard({ open, onClose, onSubmit, patients }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    patientId: patients?.[0]?.id || "",
    labType: LAB_TYPES[0],
    hospital: HOSPITALS[0],
    date: "",
  });

  useEffect(() => {
    if (patients && patients.length > 0 && !form.patientId) {
      setForm((f) => ({ ...f, patientId: patients[0].id }));
    }
  }, [patients, form.patientId]);

  if (!open) return null;

  const go = (next) => setStep(next);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Book lab request</h3>
          <button className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal-body">
          {step === 1 && (
            <div className="form-grid">
              <label className="form-label">Patient</label>
              <select
                value={form.patientId}
                onChange={(e) =>
                  setForm({ ...form, patientId: e.target.value })
                }
              >
                {patients?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || "Patient"}
                  </option>
                ))}
              </select>
              <label className="form-label">Lab Type</label>
              <select
                value={form.labType}
                onChange={(e) => setForm({ ...form, labType: e.target.value })}
              >
                {LAB_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button className="solid-btn" onClick={() => go(2)}>
                Next
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="form-grid">
              <label className="form-label">Hospital</label>
              <select
                value={form.hospital}
                onChange={(e) =>
                  setForm({ ...form, hospital: e.target.value })
                }
              >
                {HOSPITALS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
              <label className="form-label">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              <div className="row-actions" style={{ justifyContent: "flex-end" }}>
                <button className="ghost-btn" onClick={() => go(1)}>
                  Back
                </button>
                <button
                  className="solid-btn"
                  onClick={() => onSubmit(form)}
                  disabled={!form.date || !form.patientId}
                >
                  Book
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DoctorDashboard({ user }) {
  const doctorId = user?.uid ?? null;
  const { logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [reports, setReports] = useState([]);
  const [nurseNotes, setNurseNotes] = useState([]);
  const [labRequests, setLabRequests] = useState([]);
  const [emergencyPatients, setEmergencyPatients] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [planner, setPlanner] = useState({
    open: false,
    appt: null,
    date: "",
    time: "",
  });
  const [labWizardOpen, setLabWizardOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState({
    patientId: "",
    note: "",
    priority: "medium",
  });

  useEffect(() => {
    if (!doctorId) return;

    const unsubProf = subscribeDoctorProfile(doctorId, setProfile);
    const unsubAppt = subscribeDoctorAppointments(doctorId, (list) =>
      setAppointments(list || [])
    );
    const unsubPts = subscribeDoctorPatients(doctorId, (list) =>
      setPatients(list || [])
    );
    const unsubRep = subscribeDoctorReports(doctorId, (list) =>
      setReports(list || [])
    );
    const unsubNotes = subscribeDoctorNurseNotes(doctorId, (list) =>
      setNurseNotes(list || [])
    );
    const unsubLabs = subscribeDoctorLabRequests(doctorId, (list) =>
      setLabRequests(list || [])
    );
    const unsubEmerg = subscribeDoctorEmergencyPatients(doctorId, (list) =>
      setEmergencyPatients(list || [])
    );

    return () => {
      unsubProf();
      unsubAppt();
      unsubPts();
      unsubRep();
      unsubNotes();
      unsubLabs();
      unsubEmerg();
    };
  }, [doctorId]);

  useEffect(() => {
    if (patients.length > 0 && !noteDraft.patientId) {
      setNoteDraft((n) => ({ ...n, patientId: patients[0].id }));
    }
  }, [patients, noteDraft.patientId]);

  const today = new Date();
  const todayISO = today.toISOString().slice(0, 10);
  const todayString = today.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const name = profile?.name || "Doctor";
  const initial = name.charAt(0);
  const userEmail = user?.email || "";

  const patientMap = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      if (p?.id) map[p.id] = p;
    });
    return map;
  }, [patients]);

  const myAppointments = useMemo(
    () => appointments.filter((a) => (doctorId ? a.doctorID === doctorId : true)),
    [appointments, doctorId]
  );

  const appointmentsWithPatient = useMemo(
    () =>
      myAppointments.map((a) => {
        const p = patientMap[a.patientID];
        return {
          ...a,
          patientName: a.patientName || p?.name || "Patient",
          patientAge: a.patientAge || p?.age,
          patientGender: a.patientGender || p?.gender,
        };
      }),
    [myAppointments, patientMap]
  );

  const todaysAppointments = useMemo(
    () => appointmentsWithPatient.filter((a) => a.date === todayISO),
    [appointmentsWithPatient, todayISO]
  );

  const emergencyAppointments = useMemo(
    () =>
      appointmentsWithPatient.filter(
        (a) => a.priority === "high" || a.flagged === true
      ),
    [appointmentsWithPatient]
  );

  const stats = {
    today: todaysAppointments.length,
    flagged: emergencyAppointments.length,
    patients: patients.length,
    pendingLabs: labRequests.filter((l) => l.status !== "done").length,
  };

  async function handleToggleEmergency(appt) {
    const isHigh = appt.priority === "high" || appt.flagged === true;
    const data = isHigh
      ? { priority: "normal", flagged: false }
      : { priority: "high", flagged: true };
    await updateAppointment(appt.id, data);
  }

  async function handleMarkDone(appt) {
    await updateAppointment(appt.id, { status: "done", completed: true });
  }

  function handlePlanNext(appt) {
    setPlanner({ open: true, appt, date: appt.nextDate || "", time: appt.nextTime || "" });
  }

  async function confirmPlan() {
    if (!planner.appt || !planner.date) {
      setPlanner((p) => ({ ...p, open: false }));
      return;
    }
    await createAppointment({
      patientID: planner.appt.patientID,
      patientName: planner.appt.patientName,
      doctorID: doctorId,
      doctorName: name,
      date: planner.date,
      time: planner.time,
      status: "scheduled",
      type: planner.appt.type || "Consultation",
    });
    setPlanner({ open: false, appt: null, date: "", time: "" });
  }

  async function addNurseNote() {
    if (!noteDraft.patientId || !noteDraft.note) return;
    await createNurseNote({
      doctorId,
      patientId: noteDraft.patientId,
      note: noteDraft.note,
      priority: noteDraft.priority,
      status: "pending",
    });
    setNoteDraft({ patientId: patients[0]?.id || "", note: "", priority: "medium" });
  }

  async function markNoteDone(noteId) {
    await updateNurseNote(noteId, { status: "done" });
  }

  async function submitLabRequest(form) {
    const patientName = patientMap[form.patientId]?.name || "";
    await createLabRequest({
      doctorId,
      patientId: form.patientId,
      patientName,
      labType: form.labType,
      hospital: form.hospital,
      date: form.date,
      status: "scheduled",
    });
    setLabWizardOpen(false);
  }

  async function markLabDone(id) {
    await updateLabRequest(id, { status: "done" });
  }

  function renderMainContent() {
    if (activeTab === "today") {
      return (
        <>
          <header className="main-header">
            <div>
              <div className="main-kicker">Today</div>
              <h1 className="main-title">Appointments for {todayString}</h1>
            </div>
          </header>
          <SectionCard title="Today's Appointments">
            <TodayCarousel
              items={todaysAppointments}
              onToggleEmergency={handleToggleEmergency}
              onMarkDone={handleMarkDone}
              onPlanNext={handlePlanNext}
            />
          </SectionCard>
        </>
      );
    }

    if (activeTab === "emergency") {
      return (
        <>
          <header className="main-header">
            <div>
              <div className="main-kicker">Emergency</div>
              <h1 className="main-title">Flagged / high-priority cases</h1>
            </div>
          </header>
          <SectionCard title="Emergency list">
            {emergencyAppointments.length === 0 ? (
              <p className="text-muted">No appointments are flagged as emergency.</p>
            ) : (
              <ul className="simple-list">
                {emergencyAppointments.map((a) => (
                  <li
                    key={a.id}
                    className="row-line"
                    onDoubleClick={() => setSelectedEmergency(a)}
                    style={{ cursor: "zoom-in" }}
                  >
                    <div>
                      <div className="row-title">{a.patientName || "Patient"}</div>
                      <div className="row-sub">
                        {a.patientAge ? `Age ${a.patientAge}` : ""}
                        {a.patientGender ? ` • ${a.patientGender}` : ""}
                        {a.reason ? ` • ${a.reason}` : a.type || "Consultation"}
                      </div>
                    </div>
                    <PriorityBadge appt={a} />
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          <EmergencyModal patient={selectedEmergency} onClose={() => setSelectedEmergency(null)} />
        </>
      );
    }

    if (activeTab === "nurseLab") {
      return (
        <>
          <header className="main-header">
            <div>
              <div className="main-kicker">Workflow</div>
              <h1 className="main-title">Nurse notes & lab booking</h1>
            </div>
            <button className="solid-btn" onClick={() => setLabWizardOpen(true)}>
              Book Lab
            </button>
          </header>

          <div className="grid two-cols">
            <SectionCard title="Nurse notes" actions={null}>
              <div className="form-grid" style={{ marginBottom: 12 }}>
                <label className="form-label">Patient</label>
                <select
                  value={noteDraft.patientId}
                  onChange={(e) => setNoteDraft({ ...noteDraft, patientId: e.target.value })}
                >
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name || "Patient"}
                    </option>
                  ))}
                </select>
                <label className="form-label">Note</label>
                <textarea
                  rows={3}
                  value={noteDraft.note}
                  onChange={(e) => setNoteDraft({ ...noteDraft, note: e.target.value })}
                  placeholder="Instruction for nurse"
                />
                <label className="form-label">Priority</label>
                <select
                  value={noteDraft.priority}
                  onChange={(e) => setNoteDraft({ ...noteDraft, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button
                  className="solid-btn"
                  onClick={addNurseNote}
                  disabled={!noteDraft.note || !noteDraft.patientId}
                >
                  Create note
                </button>
              </div>

              {nurseNotes.length === 0 ? (
                <p className="text-muted">No nurse notes yet.</p>
              ) : (
                <ul className="simple-list">
                  {nurseNotes.map((n) => (
                    <li key={n.id} className="row-line">
                      <div>
                        <div className="row-title">{n.note}</div>
                        <div className="row-sub">
                          Patient: {patientMap[n.patientId]?.name || n.patientId || "Patient"}
                        </div>
                        <div className="row-sub">Priority: {n.priority || "medium"}</div>
                      </div>
                      <div className="row-actions">
                        <span className={n.status === "done" ? "pill" : "pill pill-info"}>
                          {n.status || "pending"}
                        </span>
                        {n.status !== "done" && (
                          <button className="solid-btn" onClick={() => markNoteDone(n.id)}>
                            Mark done
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>

            <SectionCard title="Lab requests" actions={null}>
              {labRequests.length === 0 ? (
                <p className="text-muted">No lab bookings yet.</p>
              ) : (
                <ul className="simple-list">
                  {labRequests.map((l) => (
                    <li key={l.id} className="row-line">
                      <div>
                        <div className="row-title">
                          {l.labType || "Lab"} at {l.hospital || "Hospital"}
                        </div>
                        <div className="row-sub">
                          Patient: {l.patientName || patientMap[l.patientId]?.name || l.patientId}
                        </div>
                        <div className="row-sub">Date: {l.date || "-"}</div>
                      </div>
                      <div className="row-actions">
                        <span className="pill">{l.status || "scheduled"}</span>
                        {l.status !== "done" && (
                          <button className="solid-btn" onClick={() => markLabDone(l.id)}>
                            Done
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>
          <LabWizard
            open={labWizardOpen}
            onClose={() => setLabWizardOpen(false)}
            onSubmit={submitLabRequest}
            patients={patients}
          />
        </>
      );
    }

    if (activeTab === "aiChat") {
      return (
        <>
          <header className="main-header">
            <div>
              <div className="main-kicker">Assistant</div>
              <h1 className="main-title">AI pre-diagnosis</h1>
              <p className="text-muted" style={{ marginTop: 4 }}>
                Same assistant as the patient portal, routed through the Vercel proxy.
              </p>
            </div>
          </header>
          <SectionCard title="AI Chat Assistant">
            <AiChat />
          </SectionCard>
        </>
      );
    }

    return (
      <>
        <header className="main-header">
          <div>
            <div className="main-kicker">Today</div>
            <h1 className="main-title">Clinic overview</h1>
            <p style={{ color: "#9ca3af", marginTop: 4 }}>Welcome back, {name}.</p>
          </div>
          <div className="main-date">{todayString}</div>
        </header>

        <SectionCard title="At a glance">
          <div className="stat-row">
            <StatChip label="Today's visits" value={stats.today} />
            <StatChip label="Priority patients" value={stats.flagged} />
            <StatChip label="Patients" value={stats.patients} />
            <StatChip label="Pending labs" value={stats.pendingLabs} />
          </div>
        </SectionCard>

        <div className="grid two-cols">
          <SectionCard title="Upcoming appointments">
            {appointmentsWithPatient.length === 0 ? (
              <p className="text-muted">No appointments yet.</p>
            ) : (
              <ul className="simple-list">
                {appointmentsWithPatient
                  .slice()
                  .sort((a, b) =>
                    (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))
                  )
                  .map((a) => (
                    <AppointmentRow
                      key={a.id}
                      appt={a}
                      onToggleEmergency={handleToggleEmergency}
                      onMarkDone={handleMarkDone}
                      onPlanNext={handlePlanNext}
                    />
                  ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Recent reports">
            {reports.length === 0 ? (
              <p className="text-muted">No recent reports.</p>
            ) : (
              <ul className="simple-list">
                {reports.slice(0, 8).map((r) => (
                  <li key={r.id} className="row-line">
                    <div className="row-title">{r.title || r.type || "Report"}</div>
                    <div className="row-sub">
                      {r.patientName && <span>Patient: {r.patientName}</span>}{" "}
                      {r.date && <span>Date: {r.date}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <SectionCard title="Priority patients">
          {emergencyPatients.length === 0 ? (
            <p className="text-muted">No emergency patients documented.</p>
          ) : (
            <div className="h-scroll">
              {emergencyPatients.map((p) => {
                const displayName =
                  p.name || p.patientName || patientMap[p.patientId]?.name || "Patient";
                const ageText = patientMap[p.patientId]?.age
                  ? ` • Age ${patientMap[p.patientId].age}`
                  : "";
                return (
                  <div
                    key={p.id}
                    className="glass-card"
                    onDoubleClick={() => setSelectedEmergency(p)}
                    style={{ cursor: "zoom-in" }}
                  >
                    <div className="pill pill-danger">Emergency</div>
                    <h3 className="card-title">{displayName}</h3>
                    <p className="card-sub">
                      {p.reason || "-"}
                      {ageText}
                    </p>
                    <p className="card-sub">Next visit: {p.nextVisit || "-"}</p>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </>
    );
  }

  return (
    <div className="dashboard-root">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="app-title">MediTracker</div>
          <div className="app-role">Doctor portal</div>
        </div>

        <div className="sidebar-user">
          <div className="avatar">{initial}</div>
          <div>
            <div className="user-name">{name}</div>
            <div className="user-email">{userEmail}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group-label">Overview</div>
          <button
            className={activeTab === "dashboard" ? "nav-btn active" : "nav-btn"}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={activeTab === "today" ? "nav-btn active" : "nav-btn"}
            onClick={() => setActiveTab("today")}
          >
            Today&apos;s Appointments
          </button>
          <button
            className={activeTab === "emergency" ? "nav-btn active" : "nav-btn"}
            onClick={() => setActiveTab("emergency")}
          >
            Emergency Cases
          </button>

          <div className="nav-group-label" style={{ marginTop: 24 }}>
            Workflow
          </div>
          <button
            className={activeTab === "nurseLab" ? "nav-btn active" : "nav-btn"}
            onClick={() => setActiveTab("nurseLab")}
          >
            Nurse Notes &amp; Lab
          </button>

          <div className="nav-group-label" style={{ marginTop: 24 }}>
            Tools
          </div>
          <button
            className={activeTab === "aiChat" ? "nav-btn active" : "nav-btn"}
            onClick={() => setActiveTab("aiChat")}
          >
            AI Chat Assistant
          </button>
          <button className="nav-btn" onClick={logout}>
            Logout
          </button>
        </nav>
      </aside>

      <main className="main">
        <div className="brand-bar fade-in">
          <div className="brand-pill">MediTracker</div>
          <div className="brand-title">Care Cloud for clinicians</div>
          <div className="brand-sub">
            Realtime visits • Labs • Nurse handoffs • AI prep
          </div>
        </div>
        {renderMainContent()}
      </main>

      {planner.open && (
        <div
          className="modal-backdrop"
          onClick={() => setPlanner({ open: false, appt: null, date: "", time: "" })}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Plan next appointment</h3>
              <button
                className="ghost-btn"
                onClick={() =>
                  setPlanner({ open: false, appt: null, date: "", time: "" })
                }
              >
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  value={planner.date}
                  onChange={(e) => setPlanner((p) => ({ ...p, date: e.target.value }))}
                />
                <label className="form-label">Time</label>
                <input
                  type="time"
                  value={planner.time}
                  onChange={(e) => setPlanner((p) => ({ ...p, time: e.target.value }))}
                />
                <button className="solid-btn" onClick={confirmPlan} disabled={!planner.date}>
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
