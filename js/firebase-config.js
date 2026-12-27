/* =========================================================
   FIREBASE-CONFIG.JS — Modular Firebase v10 Setup (Firestore)
   Apne Firebase Console -> Project Settings -> Web App se
   credentials copy karke neeche paste karein.
   ========================================================= */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let db = null;
const isConfigured = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_");

if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export async function saveBookingToFirebase(data) {
  if (!db) {
    return { ok: false, reason: "not-configured" };
  }
  await addDoc(collection(db, "bookings"), {
    ...data,
    createdAt: serverTimestamp()
  });
  return { ok: true };
}
