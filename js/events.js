/* =========================================================
   EVENTS.JS — Category Filtering for Events & Shows
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('[data-event-filter]');
  const eventCards = document.querySelectorAll('[data-event-category]');

  if (!filterBtns.length || !eventCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-event-filter');
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      eventCards.forEach(card => {
        const cat = card.getAttribute('data-event-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
});
