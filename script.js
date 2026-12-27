/**
 * Aditya Rathi — Official Artist Portfolio
 * Pure Vanilla JavaScript (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ==========================================================================
    // CONFIGURATION (Update when real booking email or backend endpoint is ready)
    // ==========================================================================
    const ARTIST_CONFIG = {
        bookingEmail: 'adityrathi259@gmail.com', // e.g., 'booking@adityarathi.com' — leave empty until verified
        bookingEndpoint: '' // Optional: Firebase Cloud Function / Formspree / API endpoint
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ==========================================================================
    // 1. MISSING IMAGE PLACEHOLDER HANDLER
    // Gracefully displays labeled replacement slots when local images aren't added yet
    // ==========================================================================
    const photoSlots = document.querySelectorAll('[data-photo-slot]');
    photoSlots.forEach(slot => {
        const img = slot.querySelector('img');
        if (!img) return;

        const markMissing = () => slot.classList.add('is-missing');

        if (img.complete && img.naturalWidth === 0) {
            markMissing();
        } else {
            img.addEventListener('error', markMissing, { once: true });
        }
    });

    // ==========================================================================
    // 2. MOBILE NAVIGATION & STICKY HEADER
    // ==========================================================================
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    function closeMobileMenu() {
        if (!navMenu || !hamburger) return;
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    }

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
            hamburger.setAttribute('aria-expanded', String(!isOpen));
            navMenu.classList.toggle('active');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                closeMobileMenu();
                hamburger.focus();
            }
        });
    }

    // ==========================================================================
    // 3. SCROLL HANDLER: STICKY NAVBAR, ACTIVE LINK & BACK-TO-TOP
    // ==========================================================================
    const backToTopBtn = document.getElementById('back-to-top');
    const footerTopBtn = document.getElementById('footer-top-btn');
    const sections = document.querySelectorAll('main section[id]');

    function updateActiveNavLink() {
        const scrollPosition = window.scrollY + 140;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPosition >= top && scrollPosition < top + height) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 24);
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', scrollY > 450);
        }

        updateActiveNavLink();
    }, { passive: true });

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    };

    if (backToTopBtn) backToTopBtn.addEventListener('click', scrollToTop);
    if (footerTopBtn) footerTopBtn.addEventListener('click', scrollToTop);

    // Dynamic Copyright Year
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // ==========================================================================
    // 4. SCROLL REVEAL & SUBTLE STAT COUNTER ANIMATION
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('active'));
    }

    // Subtle numeric counter only for verified numeric targets
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const statObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-target'), 10);
                const suffix = el.getAttribute('data-suffix') || '';
                if (isNaN(target)) return;

                const duration = 1100;
                const startTime = performance.now();

                const step = (now) => {
                    const progress = Math.min((now - startTime) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.round(target * eased);
                    el.textContent = `${current.toLocaleString()}${suffix}`;
                    if (progress < 1) requestAnimationFrame(step);
                };

                requestAnimationFrame(step);
                observer.unobserve(el);
            });
        }, { threshold: 0.4 });

        statNumbers.forEach(stat => statObserver.observe(stat));
    }

    // ==========================================================================
    // 5. AUDIO PLAYER (SINGLE-TRACK PLAYBACK & MISSING FILE HANDLING)
    // ==========================================================================
    const musicCards = document.querySelectorAll('.music-card');
    let activeAudio = null;
    let activeCard = null;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function resetCardUI(card) {
        if (!card) return;
        card.classList.remove('is-playing');
        const iconPlay = card.querySelector('.icon-play');
        const iconPause = card.querySelector('.icon-pause');
        if (iconPlay) iconPlay.classList.remove('hidden');
        if (iconPause) iconPause.classList.add('hidden');
    }

    musicCards.forEach(card => {
        const audioSrc = card.getAttribute('data-audio');
        const playBtn = card.querySelector('.play-btn');
        const iconPlay = card.querySelector('.icon-play');
        const iconPause = card.querySelector('.icon-pause');
        const seekBar = card.querySelector('.seek-bar');
        const currentTimeEl = card.querySelector('.current-time');
        const durationEl = card.querySelector('.duration');
        const statusMsg = card.querySelector('.audio-status-msg');

        if (!audioSrc || !playBtn) return;

        const audio = new Audio();
        audio.preload = 'metadata';
        audio.src = audioSrc;

        let audioAvailable = true;

        audio.addEventListener('loadedmetadata', () => {
            audioAvailable = true;
            if (durationEl) durationEl.textContent = formatTime(audio.duration);
            if (statusMsg) statusMsg.textContent = '';
        });

        audio.addEventListener('error', () => {
            audioAvailable = false;
            resetCardUI(card);
            if (seekBar) seekBar.disabled = true;
            if (statusMsg) {
                statusMsg.textContent = `Audio file pending upload (${audioSrc}).`;
            }
        });

        playBtn.addEventListener('click', () => {
            if (!audioAvailable) {
                if (statusMsg) {
                    statusMsg.textContent = `Track unavailable — add ${audioSrc} to enable playback.`;
                }
                return;
            }

            if (activeAudio && activeAudio !== audio) {
                activeAudio.pause();
                resetCardUI(activeCard);
            }

            if (audio.paused) {
                audio.play()
                    .then(() => {
                        card.classList.add('is-playing');
                        if (iconPlay) iconPlay.classList.add('hidden');
                        if (iconPause) iconPause.classList.remove('hidden');
                        activeAudio = audio;
                        activeCard = card;
                    })
                    .catch(() => {
                        resetCardUI(card);
                        if (statusMsg) {
                            statusMsg.textContent = `Unable to play ${audioSrc}. Verify the audio file exists.`;
                        }
                    });
            } else {
                audio.pause();
                resetCardUI(card);
            }
        });

        audio.addEventListener('timeupdate', () => {
            if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
            if (seekBar && Number.isFinite(audio.duration) && audio.duration > 0) {
                seekBar.value = String((audio.currentTime / audio.duration) * 100);
            }
        });

        if (seekBar) {
            seekBar.addEventListener('input', () => {
                if (Number.isFinite(audio.duration) && audio.duration > 0) {
                    audio.currentTime = (parseFloat(seekBar.value) / 100) * audio.duration;
                }
            });
        }

        audio.addEventListener('ended', () => {
            resetCardUI(card);
            if (seekBar) seekBar.value = '0';
            if (currentTimeEl) currentTimeEl.textContent = '0:00';
        });
    });

    // ==========================================================================
    // 6. GALLERY FILTERING & FILTER-AWARE LIGHTBOX
    // ==========================================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    let activeFilter = 'all';

    function getVisibleGalleryItems() {
        return galleryItems.filter(item => {
            return activeFilter === 'all' || item.getAttribute('data-category') === activeFilter;
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.getAttribute('data-filter') || 'all';

            galleryItems.forEach(item => {
                const matches = activeFilter === 'all' || item.getAttribute('data-category') === activeFilter;
                item.classList.toggle('hidden', !matches);
            });
        });
    });

    // Lightbox Controls
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let currentVisibleIndex = 0;
    let lastFocusedElement = null;

    function renderLightboxImage(index) {
        const visibleList = getVisibleGalleryItems();
        if (!visibleList.length || !lightboxImg) return;

        currentVisibleIndex = (index + visibleList.length) % visibleList.length;
        const targetItem = visibleList[currentVisibleIndex];
        const img = targetItem.querySelector('img');
        const caption = targetItem.querySelector('.gallery-caption');

        if (img) {
            lightboxImg.src = img.currentSrc || img.src;
            lightboxImg.alt = img.alt || 'Performance gallery photograph';
        }
        if (lightboxCaption) {
            lightboxCaption.textContent = caption ? caption.textContent : '';
        }
        if (lightboxCounter) {
            lightboxCounter.textContent = `${currentVisibleIndex + 1} of ${visibleList.length}`;
        }
    }

    function openLightbox(item) {
        if (!lightbox) return;
        const visibleList = getVisibleGalleryItems();
        const index = visibleList.indexOf(item);
        if (index === -1) return;

        lastFocusedElement = document.activeElement;
        renderLightboxImage(index);
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        if (!lightbox || lightbox.hidden) return;
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    galleryItems.forEach(item => {
        item.addEventListener('click', () => openLightbox(item));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(item);
            }
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightboxImage(currentVisibleIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightboxImage(currentVisibleIndex + 1));

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (!lightbox || lightbox.hidden) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') renderLightboxImage(currentVisibleIndex - 1);
        if (e.key === 'ArrowRight') renderLightboxImage(currentVisibleIndex + 1);
    });

    // ==========================================================================
    // 7. TESTIMONIALS SLIDER
    // ==========================================================================
    const sliderTrack = document.getElementById('testimonial-slider');
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const prevSlideBtn = document.getElementById('slider-prev');
    const nextSlideBtn = document.getElementById('slider-next');
    const dotsContainer = document.getElementById('slider-dots');

    if (sliderTrack && testimonialCards.length > 0) {
        let currentSlide = 0;

        testimonialCards.forEach((_, idx) => {
            if (!dotsContainer) return;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = idx === 0 ? 'dot active' : 'dot';
            dot.setAttribute('aria-label', `Go to testimonial ${idx + 1}`);
            dot.addEventListener('click', () => goToSlide(idx));
            dotsContainer.appendChild(dot);
        });

        const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];

        function goToSlide(index) {
            currentSlide = (index + testimonialCards.length) % testimonialCards.length;
            sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
        }

        if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
        if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    // ==========================================================================
    // 8. SHOW CARD PRESET & BOOKING FORM VALIDATION (NO FAKE CONFIRMATIONS)
    // ==========================================================================
    const eventPresetLinks = document.querySelectorAll('[data-event-preset]');
    const eventTypeSelect = document.getElementById('event-type');

    eventPresetLinks.forEach(link => {
        link.addEventListener('click', () => {
            const preset = link.getAttribute('data-event-preset');
            if (eventTypeSelect && preset) {
                eventTypeSelect.value = preset;
            }
        });
    });

    const displayBookingEmail = document.getElementById('display-booking-email');
    if (displayBookingEmail && ARTIST_CONFIG.bookingEmail) {
        displayBookingEmail.innerHTML = `<a href="mailto:${ARTIST_CONFIG.bookingEmail}" class="item-link">${ARTIST_CONFIG.bookingEmail}</a>`;
    }

    const bookingForm = document.getElementById('booking-form');
    const formStatus = document.getElementById('form-status');

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    function isValidPhone(phone) {
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
    }

    if (bookingForm && formStatus) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            let isValid = true;

            const validationRules = [
                { id: 'full-name', check: val => val.trim().length >= 2 },
                { id: 'email', check: val => isValidEmail(val.trim()) },
                { id: 'phone', check: val => isValidPhone(val.trim()) },
                { id: 'event-type', check: val => val.trim() !== '' },
                { id: 'message', check: val => val.trim().length >= 10 }
            ];

            validationRules.forEach(rule => {
                const input = document.getElementById(rule.id);
                if (!input) return;
                const group = input.closest('.form-group');
                const valid = rule.check(input.value);
                if (group) group.classList.toggle('error', !valid);
                if (!valid) isValid = false;
            });

            if (!isValid) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Please review the highlighted fields and enter valid details.';
                return;
            }

            const payload = {
                fullName: document.getElementById('full-name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                eventType: document.getElementById('event-type').value,
                eventDate: document.getElementById('event-date').value || 'Not specified',
                eventLocation: document.getElementById('event-location').value.trim() || 'Not specified',
                message: document.getElementById('message').value.trim()
            };

            // Option A: Live backend endpoint configured (e.g., Firebase Function / Formspree)
            if (ARTIST_CONFIG.bookingEndpoint) {
                try {
                    const response = await fetch(ARTIST_CONFIG.bookingEndpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (!response.ok) throw new Error('Network error');
                    formStatus.className = 'form-status info';
                    formStatus.textContent = 'Your enquiry has been sent to Aditya Rathi. Expect a response soon.';
                    bookingForm.reset();
                } catch (err) {
                    formStatus.className = 'form-status error';
                    formStatus.textContent = 'Submission failed due to a network error. Please try again or reach out via Instagram (@aadi_sings_07).';
                }
                return;
            }

            // Option B: Email client handoff if bookingEmail is configured
            if (ARTIST_CONFIG.bookingEmail) {
                const subject = encodeURIComponent(`Performance Booking Enquiry: ${payload.eventType} — ${payload.fullName}`);
                const body = encodeURIComponent(
                    `Name: ${payload.fullName}\n` +
                    `Email: ${payload.email}\n` +
                    `Phone: ${payload.phone}\n` +
                    `Event Type: ${payload.eventType}\n` +
                    `Event Date: ${payload.eventDate}\n` +
                    `Location: ${payload.eventLocation}\n\n` +
                    `Message:\n${payload.message}`
                );
                formStatus.className = 'form-status info';
                formStatus.textContent = 'Opening your email app with your pre-filled enquiry...';
                window.location.href = `mailto:${ARTIST_CONFIG.bookingEmail}?subject=${subject}&body=${body}`;
                return;
            }

            // Option C: Transparent notice when neither backend nor email is configured yet
            formStatus.className = 'form-status info';
            formStatus.textContent = 'Form validated. Direct submission is not yet connected to an email or backend endpoint—please message @aadi_sings_07 on Instagram or configure ARTIST_CONFIG.bookingEmail in script.js.';
        });
    }
});
