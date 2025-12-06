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
Create .env in project root
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id

If you use service account (e.g., seeds/functions), keep it local only:
serviceAccountKey.json   # not committed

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

API Proxy
api/n8nProxy.js: serverless/Vercel-style proxy for AI chat requests. Configure its target URL/token via env vars (server-side) if applicable.
Data/Seeds
Use anonymized/sample data only (e.g., seedData.json). Keep real patient/doctor data out of git.
seed.js (if present) should be run with sample data and appropriate service credentials kept locally.

Project Structure (top level)
├─ src/                # React app
├─ public/             # static assets
├─ functions/          # Firebase Cloud Functions
├─ api/                # serverless proxy (n8n)
├─ dist/               # build output (ignored)
├─ node_modules/       # deps (ignored)
├─ .env                # local only (ignored)

Security & Git Hygiene
Never commit .env, .env.local, serviceAccountKey.json, or any real PHI.
Keep node_modules/, dist/, .firebase/, .vercel/ out of git (already in .gitignore).
Use anonymized fixtures for demos/tests.
Deployment
Front-end: build and host (Firebase Hosting, Vercel, etc.).
Functions: firebase deploy --only functions.
Proxy: deploy api/ to your serverless platform (e.g., Vercel) if used.
Authentication Roles
Roles stored in Firestore user document and cached in localStorage (meditracker_role).
Ensure ensureUserProfile runs on signup/login to set role.
Support
Open issues/PRs for bugs or improvements. Keep sensitive info out of tickets and commits.

