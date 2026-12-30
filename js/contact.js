
/* =========================================================
   CONTACT.JS
   Booking Form + Firebase + EmailJS + WhatsApp
   ========================================================= */

import { saveBookingToFirebase } from "./firebase-config.js";

import emailjs from
  "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm";

/* =========================================================
   EMAILJS CONFIGURATION
   ========================================================= */

const EMAILJS_PUBLIC_KEY = "MtvAZ4jX3ZPfiagwI";
const EMAILJS_SERVICE_ID = "service_4i7nepr";

// Replace with your actual EmailJS Template ID.
const EMAILJS_TEMPLATE_ID = "template_b04nhoc";

emailjs.init({
  publicKey: EMAILJS_PUBLIC_KEY
});

/* =========================================================
   INITIALIZATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("booking-form");
  const statusEl = document.getElementById("form-status");
  const waBtn = document.getElementById("whatsapp-inquiry-btn");

  const eventTypeField = document.getElementById("event-type");

  const collegeGroup = document.getElementById(
    "college-details-group"
  );

  const collegeNameField = document.getElementById(
    "college-name"
  );

  const collegeAddressField = document.getElementById(
    "college-address"
  );

  const WHATSAPP_NUMBER = "919724603180";

  if (!form) {
    console.error("[Contact] Booking form not found.");
    return;
  }

  /* =======================================================
     FIELD HELPERS
     ======================================================= */

  const getFieldValue = (id) => {

    const field = document.getElementById(id);

    return field
      ? String(field.value || "").trim()
      : "";

  };

  const setError = (id, message) => {

    const errorEl = document.getElementById(`err-${id}`);

    if (errorEl) {
      errorEl.textContent = message;
    }

  };

  /* =======================================================
     STATUS MESSAGE
     ======================================================= */

  const showStatus = (message, type = "info", details = {}) => {

    if (!statusEl) return;

    const statusConfig = {
      success: {
        title: "BOOKING SUBMITTED SUCCESSFULLY",
        icon: "✓",
        className: "status-success"
      },
      warning: {
        title: "BOOKING SAVED — EMAIL NOT SENT",
        icon: "!",
        className: "status-warning"
      },
      error: {
        title: "BOOKING COULD NOT BE CONFIRMED",
        icon: "×",
        className: "status-error"
      },
      info: {
        title: "BOOKING UPDATE",
        icon: "i",
        className: "status-info"
      }
    };

    const config = statusConfig[type] || statusConfig.info;

    statusEl.className = `form-status is-visible ${config.className}`;
    statusEl.setAttribute("role", type === "error" ? "alert" : "status");
    statusEl.setAttribute("aria-live", "polite");
    statusEl.replaceChildren();

    const top = document.createElement("div");
    top.className = "booking-status-top";

    const icon = document.createElement("span");
    icon.className = "booking-status-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = config.icon;

    const content = document.createElement("div");

    const title = document.createElement("strong");
    title.className = "booking-status-title";
    title.textContent = config.title;

    const messageEl = document.createElement("p");
    messageEl.className = "booking-status-message";
    messageEl.textContent = message;

    content.append(title, messageEl);
    top.append(icon, content);
    statusEl.append(top);

    if (details.firebaseSaved || details.emailSent === false) {
      const tags = document.createElement("div");
      tags.className = "booking-status-details";

      if (details.firebaseSaved) {
        const firebaseTag = document.createElement("span");
        firebaseTag.className = "booking-status-tag";
        firebaseTag.textContent = "✓ Firebase: Saved";
        tags.append(firebaseTag);
      }

      if (details.emailSent === false) {
        const emailTag = document.createElement("span");
        emailTag.className = "booking-status-tag";
        emailTag.textContent = "! Email: Not sent";
        tags.append(emailTag);
      } else if (details.emailSent === true) {
        const emailTag = document.createElement("span");
        emailTag.className = "booking-status-tag";
        emailTag.textContent = "✓ Email: Sent";
        tags.append(emailTag);
      }

      statusEl.append(tags);
    }

    if (details.bookingId) {
      const bookingIdEl = document.createElement("div");
      bookingIdEl.className = "booking-status-id";

      const bookingIdLabel = document.createElement("strong");
      bookingIdLabel.textContent = "Your Booking ID";

      const bookingIdValue = document.createElement("span");
      bookingIdValue.textContent = details.bookingId;

      bookingIdEl.append(bookingIdLabel, bookingIdValue);
      statusEl.append(bookingIdEl);
    }

    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });

  };

  /* =======================================================
     COLLEGE CONDITIONAL FIELDS
     ======================================================= */

  const updateCollegeFields = () => {

    const isCollegeEvent =
      eventTypeField?.value === "College Festival";

    if (collegeGroup) {
      collegeGroup.hidden = !isCollegeEvent;
    }

    if (collegeNameField) {
      collegeNameField.required = isCollegeEvent;
    }

    if (collegeAddressField) {
      collegeAddressField.required = isCollegeEvent;
    }

    if (!isCollegeEvent) {

      if (collegeNameField) {
        collegeNameField.value = "";
      }

      if (collegeAddressField) {
        collegeAddressField.value = "";
      }

      setError("college-name", "");
      setError("college-address", "");

    }

  };

  eventTypeField?.addEventListener(
    "change",
    updateCollegeFields
  );

  updateCollegeFields();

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

      ["event-location", "Please enter the event location."]

    ];

    requiredFields.forEach(([id]) => {
      setError(id, "");
    });

    setError("college-name", "");
    setError("college-address", "");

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

    /* College-specific validation */

    if (eventTypeField?.value === "College Festival") {

      if (!getFieldValue("college-name")) {

        setError(
          "college-name",
          "Please enter the complete college name."
        );

        valid = false;

      }

      if (!getFieldValue("college-address")) {

        setError(
          "college-address",
          "Please enter the complete college address."
        );

        valid = false;

      }

    }

    if (!valid) {

      showStatus(
        "Please complete all required fields correctly."
      );

      const firstError = form.querySelector(
        ".form-error:not(:empty)"
      );

      if (firstError) {

        const field = firstError
          .closest(".form-group")
          ?.querySelector("input, select, textarea");

        field?.focus();

      }

    }

    return valid;

  };

  /* =======================================================
     COLLECT FORM DATA
     ======================================================= */

  const getPayload = () => {

    const isCollegeEvent =
      getFieldValue("event-type") === "College Festival";

    return {

      fullName: getFieldValue("full-name"),

      email: getFieldValue("email"),

      phone: getFieldValue("phone"),

      eventType: getFieldValue("event-type"),

      eventDate: getFieldValue("event-date"),

      eventLocation: getFieldValue("event-location"),

      collegeName: isCollegeEvent
        ? getFieldValue("college-name")
        : "",

      collegeAddress: isCollegeEvent
        ? getFieldValue("college-address")
        : "",

      audience: getFieldValue("audience"),

      service: getFieldValue("service"),

      message: getFieldValue("message")

    };

  };

  /* =======================================================
     EMAILJS INTEGRATION
     ======================================================= */

  const sendBookingEmail = async (payload, bookingId) => {

    if (
      !EMAILJS_TEMPLATE_ID ||
      EMAILJS_TEMPLATE_ID === "YOUR_TEMPLATE_ID"
    ) {

      throw new Error(
        "EmailJS Template ID is not configured."
      );

    }

    const templateParams = {

      /* Booking Information */

      booking_id: bookingId || "Not generated",

      /* Customer Information */

      full_name: payload.fullName,

      email: payload.email,

      customer_email: payload.email,

      from_name: payload.fullName,

      from_email: payload.email,

      reply_to: payload.email,

      phone: payload.phone,

      /* Event Information */

      event_type: payload.eventType,

      event_date: payload.eventDate,

      event_location: payload.eventLocation,

      /* College Information */

      college_event: payload.eventType === "College Festival",
      
      college_name: payload.collegeName || "Not applicable",

      college_address:
        payload.collegeAddress || "Not applicable",

      /* Additional Information */

      audience: payload.audience || "Not specified",

      service: payload.service || "Not specified",

      message: payload.message || "No additional message",

      /* Receiver */

      to_email: "adityarathi259@gmail.com"

    };

    console.info(
      "[EmailJS] Sending booking notification.",
      {
        bookingId,
        customerEmail: payload.email
      }
    );

    return emailjs.send(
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

      "",

      `Name: ${p.fullName}`,

      `Email: ${p.email}`,

      `Phone: ${p.phone}`,

      `Event Type: ${p.eventType}`,

      `Event Date: ${p.eventDate}`,

      `Event Location: ${p.eventLocation}`,

      `College Name: ${p.collegeName || "Not applicable"}`,

      `College Address: ${p.collegeAddress || "Not applicable"}`,

      `Expected Audience: ${p.audience || "Not specified"}`,

      `Required Service: ${p.service || "Not specified"}`,

      `Additional Message: ${p.message || "No additional message"}`

    ].join("\n"));

  };

  /* =======================================================
     SUBMISSION CONTROL
     ======================================================= */

  let isSubmitting = false;

  /* =======================================================
     FORM SUBMISSION
     ======================================================= */

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (isSubmitting) return;

    if (!validateForm()) return;

    isSubmitting = true;

    const submitBtn = form.querySelector(
      'button[type="submit"]'
    );

    const originalButtonText =
      submitBtn?.textContent || "Validate & Submit";

    const payload = getPayload();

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
         STEP 1: FIREBASE FIRESTORE
         =============================================== */

      try {

        const result = await saveBookingToFirebase(payload);

        if (!result.ok) {

          const error = new Error(
            result.message || "Firebase save failed."
          );

          error.code =
            result.reason || "firebase-error";

          throw error;

        }

        firebaseSaved = true;

        bookingId = String(result.id || "");

        console.info(
          "[Contact] Firebase booking saved.",
          bookingId
        );

      } catch (error) {

        firebaseError = error;

        console.error(
          "[Contact] Firebase error:",
          error
        );

      }

      /* ===============================================
         STEP 2: EMAILJS
         =============================================== */

      try {

        showStatus("Sending booking notification email...");

        await sendBookingEmail(
          payload,
          bookingId
        );

        emailSent = true;

        console.info(
          "[Contact] EmailJS notification sent."
        );

      } catch (error) {

        emailError = error;

        console.error(
          "[Contact] EmailJS error:",
          error
        );

      }

      /* ===============================================
         STEP 3: FINAL RESULT
         =============================================== */

      if (firebaseSaved && emailSent) {

        showStatus(
          "Thank you! Your booking has been saved in Firebase and the email notification was sent successfully.",
          "success",
          {
            firebaseSaved: true,
            emailSent: true,
            bookingId
          }
        );

        form.reset();

        updateCollegeFields();

      } else if (firebaseSaved && !emailSent) {

        const emailFailureMessage =
          emailError?.text ||
          emailError?.message ||
          "Please check your EmailJS configuration.";

        showStatus(
          `Your booking is safely saved in Firebase, but the email notification could not be sent. ${emailFailureMessage}`,
          "warning",
          {
            firebaseSaved: true,
            emailSent: false,
            bookingId
          }
        );

        form.reset();

        updateCollegeFields();

      } else if (!firebaseSaved && emailSent) {

        showStatus(
          "Your inquiry email was sent, but Firebase could not save the booking. Please contact the administrator.",
          "warning",
          { emailSent: true }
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
            "Firestore rejected this booking. Check create permissions on /bookings.";

        }

        showStatus(
          `Booking could not be saved in Firebase: ${message}`,
          "error"
        );

      }

    } finally {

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
