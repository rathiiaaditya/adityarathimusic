/* =========================================================
   GALLERY.JS — Filterable Gallery & Lightbox Modal
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('[data-gallery-filter]');
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let currentIndex = 0;

  // Filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-gallery-filter');
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      items.forEach(item => {
        const cat = item.getAttribute('data-category');
        item.classList.toggle('hidden', filter !== 'all' && cat !== filter);
      });
    });
  });

  const getVisibleItems = () => items.filter(i => !i.classList.contains('hidden'));

  const openLightbox = (item) => {
    if (!lightbox) return;
    const visible = getVisibleItems();
    currentIndex = visible.indexOf(item);
    const img = item.querySelector('img');
    const title = item.getAttribute('data-title') || img.alt;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = title;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  const showStep = (step) => {
    const visible = getVisibleItems();
    if (!visible.length) return;
    currentIndex = (currentIndex + step + visible.length) % visible.length;
    const item = visible[currentIndex];
    const img = item.querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = item.getAttribute('data-title') || img.alt;
  };

  items.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => showStep(-1));
  if (lbNext) lbNext.addEventListener('click', () => showStep(1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showStep(-1);
    if (e.key === 'ArrowRight') showStep(1);
  });
});
