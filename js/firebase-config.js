
/* =========================================================
   FIREBASE-CONFIG.JS
   Firebase v10.14.1 / Firestore
   ========================================================= */

import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  initializeFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/* =========================================================
   FIREBASE CONFIGURATION
   ========================================================= */

const firebaseConfig = {
  apiKey: "AIzaSyC2-r0t0R_LfJSS57VoZHCgvVCLavUWGd4",
  authDomain: "adityarathimusic.firebaseapp.com",
  projectId: "adityarathimusic",
  storageBucket: "adityarathimusic.firebasestorage.app",
  messagingSenderId: "1092712564416",
  appId: "1:1092712564416:web:c287a2292c4d13f222cf25",
  measurementId: "G-210ETJYBWK"
};

/* =========================================================
   FIRESTORE DATABASE
   ========================================================= */

const FIRESTORE_DATABASE_ID = "default";

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const db = initializeFirestore(
  app,
  {
    experimentalForceLongPolling: true
  },
  FIRESTORE_DATABASE_ID
);

/* =========================================================
   SAVE BOOKING TO FIREBASE
   ========================================================= */

export async function saveBookingToFirebase(data) {

  try {

    const booking = {

      /* CUSTOMER INFORMATION */

      fullName: String(data.fullName || "").trim(),

      email: String(data.email || "").trim(),

      phone: String(data.phone || "").trim(),

      /* EVENT INFORMATION */

      eventType: String(data.eventType || "").trim(),

      eventDate: String(data.eventDate || "").trim(),

      eventLocation: String(data.eventLocation || "").trim(),

      /* COLLEGE INFORMATION */

      collegeName: String(data.collegeName || "").trim(),

      collegeAddress: String(data.collegeAddress || "").trim(),

      /* ADDITIONAL INFORMATION */

      audience: String(data.audience || "").trim(),

      service: String(data.service || "").trim(),

      message: String(data.message || "").trim(),

      /* FIREBASE TIMESTAMP */

      createdAt: serverTimestamp()

    };

    /* SAVE DOCUMENT */

    const docRef = await addDoc(
      collection(db, "bookings"),
      booking
    );

    console.info(
      "[Firebase] Booking saved successfully:",
      docRef.id
    );

    return {

      ok: true,

      id: docRef.id

    };

  } catch (error) {

    console.error(
      "[Firebase] Booking save failed:",
      error
    );

    return {

      ok: false,

      reason: error.code || "firebase-write-failed",

      message:
        error.message ||
        "Firestore could not save this booking."

    };

  }

}
