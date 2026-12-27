/* =========================================================
   EVENT-DETAILS.JS — Dynamic Event Details Loader
   ========================================================= */

const EVENTS_DATA = {
  'coffee-rave': {
    tag: 'Previous Event',
    title: 'Girls Only Coffee Rave Party',
    date: 'December 20, 2026 (Sunday)',
    time: '3:00 PM – 6:00 PM',
    venue: 'Club Old Barrel, Jaipur, Rajasthan',
    price: '₹199 Early Bird | ₹249 Regular | ₹349 Bestie Combo',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=85',
    summary: 'Co-hosted with Team VibeHouse (@_vibehousee), this afternoon coffee rave blended live singing, dance, rapid-fire podcasting, interactive icebreakers, and aesthetic reels in Jaipur.',
    highlights: [
      'Live acoustic & Bollywood vocal performance by Aditya Rathi',
      'Complimentary coffee & curated cafe vibes',
      'Rapid fire, fun podcast segment & crowd games',
      'Aesthetic photography & reel-ready moments'
    ],
    organizer: 'Team VibeHouse & Aditya Rathi'
  },
  'abhyudaya': {
    tag: 'College Event',
    title: 'Abhyudaya — Echoes of Medina',
    date: 'December 4–5, 2026',
    time: 'Festival Schedule',
    venue: 'Jaipuria Institute of Management, Jaipur',
    price: 'Campus Fest Entry',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=85',
    summary: 'A standout solo vocal competition showcase as part of Jaipur’s inter-college cultural festival circuit.',
    highlights: [
      'Live solo singing competition performance',
      'High-energy student audience & judges panel',
      'Acoustic romantic & contemporary Hindi repertoire'
    ],
    organizer: 'Jaipuria Institute of Management, Jaipur'
  },
  'rooftop-acoustic': {
    tag: 'Upcoming Event',
    title: 'Unplugged Rooftop Acoustic Night',
    date: 'January 2027 (Date TBA)',
    time: '6:30 PM onwards',
    venue: 'Jaipur, Rajasthan',
    price: 'Passes Opening Soon',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85',
    summary: 'An intimate candlelit rooftop evening featuring Hindi romantic classics, original poetry, and live guitar sets under the Jaipur sky.',
    highlights: [
      '90-minute unplugged vocal & guitar set',
      'Original Hindi poetry interludes',
      'Intimate seating with warm acoustic sound'
    ],
    organizer: 'Aditya Rathi Music & Live Events'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'coffee-rave';
  const ev = EVENTS_DATA[id] || EVENTS_DATA['coffee-rave'];

  const setText = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = val;
  };

  setText('ev-tag', ev.tag);
  setText('ev-title', ev.title);
  setText('ev-date', ev.date);
  setText('ev-time', ev.time);
  setText('ev-venue', ev.venue);
  setText('ev-price', ev.price);
  setText('ev-summary', ev.summary);
  setText('ev-organizer', ev.organizer);

  const img = document.getElementById('ev-image');
  if (img) {
    img.src = ev.image;
    img.alt = ev.title;
  }

  const hlList = document.getElementById('ev-highlights');
  if (hlList) {
    hlList.innerHTML = ev.highlights.map(h => `<li>&#10003; <span>${h}</span></li>`).join('');
  }
});
