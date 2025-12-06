# MediTracker Web

Modern React (Vite) front-end for MediTracker with Firebase auth/firestore/storage and Cloud Functions helpers. Includes clinician portal (doctor dashboard, nurse/lab workflow, AI chat) and patient access.

## Features
- Role-based access (doctor/patient) via Firebase Auth + user profile role.
- Doctor dashboard: appointments, priority flags, nurse notes, lab requests, reports.
- Patient-side AI chat (proxy via `/api/n8nProxy.js`).
- Reusable Firebase services and real-time subscriptions.

## Tech Stack
- React + Vite
- Firebase Auth / Firestore / Storage
- Firebase Cloud Functions (Node)
- Vercel/Node API proxy (see `api/n8nProxy.js`)
- CSS in `App.css` (glassmorphism theme)

## Prerequisites
- Node.js 18+
- Firebase project (web app created)
- Yarn or npm

## Setup
```bash
# install front-end deps
npm install
# or: yarn install


Scripts
npm run dev       # start Vite dev server
npm run build     # production build
npm run preview   # preview production build
* Firebase functions from fuctions/:
cd functions
npm install
npm run lint       # if configured
firebase emulators:start   # optional local testing
firebase deploy --only functions   # deploy (requires Firebase CLI auth)


Project Structure (top level)
├─ src/                # React app
├─ public/             # static assets
├─ functions/          # Firebase Cloud Functions
├─ api/                # serverless proxy (n8n)
├─ dist/               # build output (ignored)
├─ node_modules/       # deps (ignored)
├─ .env                # local only (ignored)


