
/* =========================================================
   CONTACT.JS
   Firebase Firestore + EmailJS + WhatsApp
   ========================================================= */

import { saveBookingToFirebase } from "./firebase-config.js";
import emailjs from "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm";

/* =========================================================
   EMAILJS CONFIGURATION
   ========================================================= */

const EMAILJS_PUBLIC_KEY = "MtvAZ4jX3ZPfiagwI";
const EMAILJS_SERVICE_ID = "service_4i7nepr";

// IMPORTANT: Add your actual EmailJS Template ID here.
const EMAILJS_TEMPLATE_ID = "template_b04nhoc";

emailjs.init({
  publicKey: EMAILJS_PUBLIC_KEY
});

/* =========================================================
   CONTACT FORM INITIALIZATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("booking-form");
  const statusEl = document.getElementById("form-status");
  const waBtn = document.getElementById("whatsapp-inquiry-btn");

  const WHATSAPP_NUMBER = "919724603180";

  if (!form) {
    console.error('[Contact] Form "#booking-form" was not found.');
    return;
  }

  /* =======================================================
     GET FIELD VALUE
     ======================================================= */

  const getFieldValue = (id) => {
    const field = document.getElementById(id);

    return field
      ? String(field.value || "").trim()
      : "";
  };

  /* =======================================================
     VALIDATION ERROR
     ======================================================= */

  const setError = (id, message) => {
    const errorEl = document.getElementById(`err-${id}`);

    if (errorEl) {
      errorEl.textContent = message;
    }
  };

  /* =======================================================
     FORM STATUS
     ======================================================= */

  const showStatus = (message, type = "info") => {

    if (!statusEl) return;

    statusEl.style.display = "block";

    statusEl.className =
      type === "success"
        ? "form-status success"
        : "form-status";

    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    statusEl.textContent = message;
  };

  /* =======================================================
     FORM VALIDATION
     ======================================================= */

  const validateForm = () => {

    let valid = true;

    const requiredFields = [
      ["full-name", "Please enter your full name."],
      ["email", "Please enter a valid email address."],
      ["phone", "Please enter your phone number."],
      ["event-type", "Please select an event type."],
      ["event-date", "Please choose your event date."],
      ["event-location", "Please enter the event city or venue."]
    ];

    requiredFields.forEach(([id]) => {
      setError(id, "");
    });

    for (const [id, message] of requiredFields) {

      const value = getFieldValue(id);

      let fieldValid = Boolean(value);

      if (id === "email") {
        fieldValid =
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }

      if (id === "phone") {

        const digits = value.replace(/\D/g, "");

        fieldValid =
          digits.length >= 7 &&
          digits.length <= 15;
      }

      if (!fieldValid) {

        setError(id, message);

        valid = false;
      }
    }

    if (!valid) {

      showStatus(
        "Please correct the highlighted fields and try again."
      );

      const firstError = form.querySelector(
        ".form-error:not(:empty)"
      );

      if (firstError) {

        const group = firstError.closest(".form-group");

        const input = group?.querySelector(
          "input, select, textarea"
        );

        input?.focus();
      }
    }

    return valid;
  };

  /* =======================================================
     COLLECT FORM DATA
     ======================================================= */

  const getPayload = () => ({

    fullName: getFieldValue("full-name"),

    email: getFieldValue("email"),

    phone: getFieldValue("phone"),

    eventType: getFieldValue("event-type"),

    eventDate: getFieldValue("event-date"),

    eventLocation: getFieldValue("event-location"),

    audience: getFieldValue("audience"),

    service: getFieldValue("service"),

    message: getFieldValue("message")

  });

  /* =======================================================
     EMAILJS INTEGRATION
     ======================================================= */

  const sendBookingEmail = async (payload, bookingId) => {

    if (
      !EMAILJS_TEMPLATE_ID ||
      EMAILJS_TEMPLATE_ID === "YOUR_TEMPLATE_ID"
    ) {

      throw new Error(
        "EmailJS Template ID is missing. Please configure it in contact.js."
      );
    }

    const templateParams = {

      // Booking Information
      booking_id: bookingId || "Not generated",

      // Customer Information
      full_name: payload.fullName,

      email: payload.email,

      customer_email: payload.email,

      from_name: payload.fullName,

      from_email: payload.email,

      reply_to: payload.email,

      phone: payload.phone,

      // Event Information
      event_type: payload.eventType,

      event_date: payload.eventDate,

      event_location: payload.eventLocation,

      audience: payload.audience || "Not specified",

      service: payload.service || "Not specified",

      message: payload.message || "No additional message",

      // Receiver
      to_email: "adityarathi259@gmail.com"

    };

    console.info(
      "[EmailJS] Sending booking notification...",
      {
        bookingId,
        customerEmail: payload.email
      }
    );

    return await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );
  };

  /* =======================================================
     WHATSAPP MESSAGE
     ======================================================= */

  const buildWhatsAppMessage = () => {

    const p = getPayload();

    return encodeURIComponent([

      "Hello Aditya Rathi,",

      "I would like to inquire about a live music booking:",

      `Name: ${p.fullName || "—"}`,

      `Email: ${p.email || "—"}`,

      `Phone: ${p.phone || "—"}`,

      `Event Type: ${p.eventType || "—"}`,

      `Service: ${p.service || "—"}`,

      `Date: ${p.eventDate || "—"}`,

      `Location: ${p.eventLocation || "—"}`,

      `Expected Audience: ${p.audience || "—"}`,

      `Message: ${p.message || "—"}`

    ].join("\n"));
  };

  /* =======================================================
     FORM SUBMISSION
     FIREBASE + EMAILJS
     ======================================================= */

  let isSubmitting = false;

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (isSubmitting || !validateForm()) {
      return;
    }

    isSubmitting = true;

    const submitBtn = form.querySelector(
      'button[type="submit"]'
    );

    const originalButtonText =
      submitBtn?.textContent || "Validate & Submit";

    const payload = getPayload();

    // Booking ID must remain accessible to EmailJS.
    let bookingId = "";

    let firebaseSaved = false;

    let emailSent = false;

    let firebaseError = null;

    let emailError = null;

    if (submitBtn) {

      submitBtn.disabled = true;

      submitBtn.textContent = "Submitting...";

    }

    showStatus("Saving your booking inquiry...");

    try {

      /* ===============================================
         STEP 1: SAVE BOOKING TO FIREBASE
         =============================================== */

      try {

        const result = await saveBookingToFirebase(payload);

        if (!result.ok) {

          const error = new Error(
            result.message || "Firebase save failed."
          );

          error.code = result.reason || "firebase-error";

          throw error;
        }

        firebaseSaved = true;

        // Capture actual Firestore document ID.
        bookingId = String(result.id || "");

        console.info(
          "[Contact] Booking saved successfully.",
          bookingId
        );

      } catch (error) {

        firebaseError = error;

        console.error(
          "[Contact] Firebase save failed:",
          error
        );

      }

      /* ===============================================
         STEP 2: SEND EMAIL USING EMAILJS
         =============================================== */

      try {

        showStatus("Sending booking confirmation email...");

        await sendBookingEmail(payload, bookingId);

        emailSent = true;

        console.info(
          "[Contact] EmailJS notification sent successfully."
        );

      } catch (error) {

        emailError = error;

        console.error(
          "[Contact] EmailJS delivery failed:",
          error
        );

      }

      /* ===============================================
         STEP 3: FINAL SUBMISSION STATUS
         =============================================== */

      if (firebaseSaved && emailSent) {

        showStatus(
          `Thank you! Your booking has been submitted successfully. Booking ID: ${bookingId}`,
          "success"
        );

        form.reset();

      } else if (firebaseSaved && !emailSent) {

        showStatus(
          `Your booking was saved successfully in Firebase. Booking ID: ${bookingId}. However, the email notification failed: ${emailError?.message || "Unknown EmailJS error."}`
        );

        // Preserve the saved booking confirmation.
        form.reset();

      } else if (!firebaseSaved && emailSent) {

        showStatus(
          "Your inquiry email was sent, but Firebase could not save the booking. Please contact the administrator."
        );

      } else {

        let message =
          firebaseError?.message || "Please try again.";

        if (firebaseError?.code === "permission-denied") {

          message =
            "Firestore permission denied. Please check Firestore Security Rules.";

        } else if (
          firebaseError?.code === "unavailable" ||
          firebaseError?.code === "deadline-exceeded"
        ) {

          message =
            "Firebase is not responding right now. Please check your connection.";

        } else if (
          firebaseError?.code === "failed-precondition"
        ) {

          message =
            "Firestore database is not ready. Please check your database configuration.";

        } else if (
          firebaseError?.code === "PERMISSION_DENIED"
        ) {

          message =
            "Firestore rejected this booking. Check create permissions for /bookings.";
        }

        showStatus(
          `Booking could not be confirmed: ${message}`
        );
      }

    } finally {

      /* ===============================================
         STEP 4: RESTORE SUBMIT BUTTON
         =============================================== */

      isSubmitting = false;

      if (submitBtn) {

        submitBtn.disabled = false;

        submitBtn.textContent = originalButtonText;

      }
    }

  });

  /* =======================================================
     WHATSAPP BUTTON
     ======================================================= */

  if (waBtn) {

    waBtn.addEventListener("click", () => {

      const url =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsAppMessage()}`;

      window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );

    });

  }

  console.info(
    "[Contact] Firebase + EmailJS + WhatsApp initialized."
  );

});
