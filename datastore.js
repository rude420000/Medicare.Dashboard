// src/services/dataStore.js

// ---- Keys for localStorage ----
const PATIENTS_KEY = "meditracker.patients";
const TASKS_KEY = "meditracker.tasks";

// ---- Initial demo patients ----
const INITIAL_PATIENTS = [
  {
    id: 1,
    code: "P-001",
    name: "Rohan",
    surname: "Patel",
    visitDate: "2025-03-25",
    time: "09:00",
    reason: "Chest discomfort & shortness of breath",
    quickNote: "Possible cardiac issue, came with mild chest pain.",
    lastVisits: [
      { date: "2025-03-10", summary: "Routine checkup, mild BP elevation." },
      { date: "2025-01-25", summary: "Follow-up on cholesterol medication." },
    ],
    lastObservation:
      "BP slightly high, advised to avoid heavy exertion, ECG ordered if pain persists.",
    dailyMeds: [
      "Atorvastatin 10mg – once daily",
      "Aspirin 75mg – once daily",
    ],
    occasionalMeds: ["Nitroglycerin 0.4mg – as needed for chest pain"],
    priority: true,
    completed: false,
    nextVisit: "",
  },
  {
    id: 2,
    code: "P-002",
    name: "Ayesha",
    surname: "Khan",
    visitDate: "2025-03-25",
    time: "09:30",
    reason: "High fever & sore throat",
    quickNote: "Fever for 3 days, no travel history.",
    lastVisits: [
      { date: "2025-02-02", summary: "Seasonal flu, recovered fully." },
      { date: "2024-10-20", summary: "Tonsillitis, antibiotics course." },
    ],
    lastObservation:
      "Temp 38.5°C, throat redness, advised CBC if fever persists.",
    dailyMeds: ["Vitamin C 500mg – once daily"],
    occasionalMeds: ["Paracetamol 650mg – when temp > 38°C"],
    priority: false,
    completed: false,
    nextVisit: "",
  },
];

// ---- Generic helpers ----
function safeParse(json, fallback) {
  try {
    return json ? JSON.parse(json) : fallback;
  } catch {
    return fallback;
  }
}

// ---- Patients API ----
export function loadPatients() {
  const stored = safeParse(localStorage.getItem(PATIENTS_KEY), null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    localStorage.setItem(PATIENTS_KEY, JSON.stringify(INITIAL_PATIENTS));
    return INITIAL_PATIENTS;
  }
  return stored;
}

export function savePatients(patients) {
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(patients));
}

// ---- Tasks API ----
// Each task:
// {
//   id: string,
//   type: "revisit" | "lab" | "pharmacy" | "note",
//   forRole: "doctor" | "nurse" | "patient" | "pharmacy",
//   patientId: number,
//   dueDate?: string,
//   description: string,
//   meta?: object,
//   status: "pending" | "done"
// }

export function loadTasks() {
  return safeParse(localStorage.getItem(TASKS_KEY), []);
}

export function saveTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function createTask(task) {
  const existing = loadTasks();
  const newTask = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    status: "pending",
    ...task,
  };
  const updated = [...existing, newTask];
  saveTasks(updated);
  return updated;
}

export function updateTaskStatus(taskId, status) {
  const tasks = loadTasks();
  const updated = tasks.map((t) =>
    t.id === taskId ? { ...t, status } : t
  );
  saveTasks(updated);
  return updated;
}

