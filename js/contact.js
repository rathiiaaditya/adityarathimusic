/* =========================================================
   CONTACT.JS — Form Validation, Firebase & WhatsApp Launcher
   ========================================================= */
import { saveBookingToFirebase } from "./firebase-config.js";

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('booking-form');
  const statusEl = document.getElementById('form-status');
  const waBtn = document.getElementById('whatsapp-inquiry-btn');
  const WHATSAPP_NUMBER = '919724603180';

  const getFieldValue = (id) => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  };

  const setError = (id, msg) => {
    const err = document.getElementById('err-' + id);
    if (err) err.textContent = msg;
  };

  const validateForm = () => {
    let valid = true;
    const fields = [
      { id: 'full-name', msg: 'Please enter your full name.' },
      { id: 'email', msg: 'Please enter a valid email address.' },
      { id: 'phone', msg: 'Please enter your phone number.' },
      { id: 'event-type', msg: 'Please select an event type.' },
      { id: 'event-date', msg: 'Please choose an event date.' },
      { id: 'event-location', msg: 'Please enter the event city or venue.' }
    ];
    fields.forEach(f => setError(f.id, ''));
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(getFieldValue('email'));
    fields.forEach(f => {
      const val = getFieldValue(f.id);
      if (!val || (f.id === 'email' && !emailOk)) {
        setError(f.id, f.msg);
        valid = false;
      }
    });
    return valid;
  };

  const getPayload = () => ({
    fullName: getFieldValue('full-name'),
    email: getFieldValue('email'),
    phone: getFieldValue('phone'),
    eventType: getFieldValue('event-type'),
    eventDate: getFieldValue('event-date'),
    eventLocation: getFieldValue('event-location'),
    audience: getFieldValue('audience'),
    service: getFieldValue('service'),
    message: getFieldValue('message')
  });

  const buildWhatsAppMessage = () => {
    const p = getPayload();
    const lines = [
      'Hello Aditya Rathi / Midzen Live Events,',
      'I would like to inquire about a live music booking:',
      `• Name: ${p.fullName || '—'}`,
      `• Phone: ${p.phone || '—'}`,
      `• Event Type: ${p.eventType || '—'}`,
      `• Service: ${p.service || '—'}`,
      `• Date: ${p.eventDate || '—'}`,
      `• Location: ${p.eventLocation || '—'}`,
      `• Expected Audience: ${p.audience || '—'}`,
      `• Message: ${p.message || '—'}`
    ];
    return encodeURIComponent(lines.join('\n'));
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      try {
        const res = await saveBookingToFirebase(getPayload());
        if (statusEl) {
          statusEl.className = 'form-status success';
          statusEl.textContent = res.ok
            ? 'Thank you! Aapki booking inquiry Firebase mein save ho gayi hai. Hum jald contact karenge.'
            : 'Inquiry validated! Firebase config abhi placeholder hai—js/firebase-config.js mein apni keys daalein, ya neeche "Send via WhatsApp" par click karein.';
        }
        if (res.ok) form.reset();
      } catch (err) {
        if (statusEl) {
          statusEl.className = 'form-status';
          statusEl.style.display = 'block';
          statusEl.style.background = '#FEF2F2';
          statusEl.style.color = '#991B1B';
          statusEl.textContent = 'Firebase save error: ' + err.message;
        }
      }
    });
  }

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsAppMessage()}`, '_blank', 'noopener');
    });
  }
});
