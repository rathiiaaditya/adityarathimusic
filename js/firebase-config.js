/* =========================================================
   FIREBASE-CONFIG.JS — Firebase v10.14.1 / Firestore Enterprise
   Place this file at: js/firebase-config.js

   Your Firestore Database ID (from the Firebase Console) is:
   default

   IMPORTANT: For this Enterprise database, use "default" (without
   parentheses). "(default)" is a different database ID.
   ========================================================= */

import { initializeApp, getApps, getApp } from
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  initializeFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC2-r0t0R_LfJSS57VoZHCgvVCLavUWGd4",
  authDomain: "adityarathimusic.firebaseapp.com",
  projectId: "adityarathimusic",
  storageBucket: "adityarathimusic.firebasestorage.app",
  messagingSenderId: "1092712564416",
  appId: "1:1092712564416:web:c287a2292c4d13f222cf25",
  measurementId: "G-210ETJYBWK"
};

// Exact Database ID shown in your Firestore Console.
const FIRESTORE_DATABASE_ID = "default";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Connect specifically to the Enterprise database named "default".
// Do not change this to "(default)".
const db = initializeFirestore(
  app,
  {
    experimentalForceLongPolling: true
  },
  FIRESTORE_DATABASE_ID
);

export async function saveBookingToFirebase(data) {
  try {
    const booking = {
      fullName: String(data.fullName || "").trim(),
      email: String(data.email || "").trim(),
      phone: String(data.phone || "").trim(),
      eventType: String(data.eventType || "").trim(),
      eventDate: String(data.eventDate || "").trim(),
      eventLocation: String(data.eventLocation || "").trim(),
      audience: String(data.audience || "").trim(),
      service: String(data.service || "").trim(),
      message: String(data.message || "").trim(),
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, "bookings"), booking);

    console.info("[Firebase] Booking saved:", docRef.id);

    return {
      ok: true,
      id: docRef.id
    };
  } catch (error) {
    console.error("[Firebase] Booking save failed:", error);

    return {
      ok: false,
      reason: error.code || "firebase-write-failed",
      message: error.message || "Firestore could not save this booking."
    };
  }
}
