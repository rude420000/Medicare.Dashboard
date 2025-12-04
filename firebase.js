// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⬇ PASTE YOUR REAL CONFIG FROM FIREBASE CONSOLE HERE
// Firebase Console → Project settings → General → "Your apps" → SDK setup & config (Config)

const firebaseConfig = {
  apiKey: "AIzaSyAKbNNoYXtziO11QkiNZDGdoiX47BZ_1hQ",
  authDomain: "meditracker-2208.firebaseapp.com",
  projectId: "meditracker-2208",
  storageBucket: "meditracker-2208.firebasestorage.app",
  messagingSenderId: "79261082944",
  appId: "1:79261082944:web:0dd6ea18e41d6f99d006a5"
};
// --- DO NOT TOUCH BELOW THIS LINE ---

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth instance
const auth = getAuth(app);

// Firestore instance
const db = getFirestore(app);

export { app, auth, db };