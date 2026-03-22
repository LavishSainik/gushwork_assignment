/**
 * script.js – Mangalam HDPE Pipes Product Page
 * Author: Web Dev Assignment Submission
 *
 * Modules:
 *  1. Sticky Scroll Header  – slides in past the first fold, hides on scroll up
 *  2. Hero Gallery          – image slider + thumbnail sync
 *  3. Industries Carousel   – arrow-driven horizontal scroll
 *  4. Carousel Zoom Preview – floating zoom panel on card hover
 *  5. Process Tabs          – tab switching for manufacturing steps
 *  6. FAQ Accordion         – single-open FAQ items
 *  7. Modals                – open/close for datasheet & quote forms
 */

/* ============================================================
   1. STICKY SCROLL HEADER
   Behaviour:
     - Reads the hero section's bottom edge as the "first fold" threshold.
     - Adds `.visible` when user scrolls PAST that threshold (scrolling down).
     - Removes `.visible` when user scrolls BACK above the threshold.
     - Uses requestAnimationFrame for smooth, debounced scroll handling.
   ============================================================ */
(function initStickyHeader() {
  const stickyHeader = document.getElementById('sticky-scroll-header');
  const hero         = document.querySelector('.hero');
  if (!stickyHeader || !hero) return;

  let lastScrollY  = window.scrollY;
  let ticking      = false;           // RAF guard flag

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }

  function updateHeader() {
    const scrollY        = window.scrollY;
    const heroBottom     = hero.getBoundingClientRect().bottom + scrollY; // fold threshold
    const scrollingDown  = scrollY > lastScrollY;

    if (scrollY > heroBottom) {
      // Past first fold – always show header
      stickyHeader.classList.add('visible');
    } else {
      // Back above fold – hide header
      stickyHeader.classList.remove('visible');
    }

    lastScrollY = scrollY;
    ticking     = false;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ============================================================
   2. HERO GALLERY
   Manages the main product image slider and thumbnail strip.
   ============================================================ */
(function initHeroGallery() {
  const SLIDES = [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80',
    'https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=900&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80'
  ];

  let currentSlide = 0;
  const mainImg    = document.getElementById('main-img');
  const thumbs     = document.querySelectorAll('.thumb');

  /** Update the main image and active thumbnail state */
  function goToSlide(index) {
    currentSlide = (index + SLIDES.length) % SLIDES.length;
    if (mainImg && SLIDES[currentSlide]) {
      mainImg.src = SLIDES[currentSlide];
    }
    thumbs.forEach((thumb, i) => {
      thumb.classList.toggle('active', i === currentSlide);
    });
  }

  // Arrow button navigation – exposed globally for inline onclick handlers
  window.changeSlide = function(direction) {
    goToSlide(currentSlide + direction);
  };

  // Thumbnail click navigation
  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      if (SLIDES[i]) goToSlide(i);
    });
  });
})();


/* ============================================================
   3. INDUSTRIES CAROUSEL
   Horizontal drag-via-arrows carousel for industry use-case cards.
   ============================================================ */
(function initIndustriesCarousel() {
  let indPos = 0;    // current pixel offset

  window.slideIndustry = function(direction) {
    const carousel = document.getElementById('ind-carousel');
    if (!carousel) return;

    const cards      = carousel.querySelectorAll('.industry-card');
    if (!cards.length) return;

    const gap        = 16;                                           // gap between cards (px)
    const cardW      = cards[0].offsetWidth + gap;                   // one card step
    const visibleW   = carousel.parentElement.offsetWidth;           // visible window width
    const totalW     = cards.length * cardW - gap;                   // total content width
    const maxPos     = Math.max(0, totalW - visibleW);               // max scroll offset

    indPos = Math.max(0, Math.min(indPos + direction * cardW, maxPos));
    carousel.style.transform = `translateX(-${indPos}px)`;
  };
})();


/* ============================================================
   4. CAROUSEL ZOOM PREVIEW
   Shows a floating zoom panel next to industry carousel cards on hover.
   The panel mirrors the hovered card's image at a larger size.
   Positioning logic keeps the panel within the viewport.
   ============================================================ */
(function initCarouselZoom() {
  // Build the zoom panel DOM element once
  const zoomEl = document.createElement('div');
  zoomEl.className = 'zoom-preview';
  zoomEl.innerHTML = `
    <img id="zoom-img" src="" alt="Zoomed preview" />
    <span class="zoom-preview-label">Zoom preview</span>
  `;
  document.body.appendChild(zoomEl);

  const zoomImg    = zoomEl.querySelector('#zoom-img');
  const PANEL_SIZE = 300;   // matches CSS width/height
  const OFFSET     = 16;    // gap between card edge and panel

  /** Position the panel so it doesn't overflow the viewport */
  function positionPanel(cardRect) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Try right side first; fall back to left
    let left = cardRect.right + OFFSET;
    if (left + PANEL_SIZE > vw - OFFSET) {
      left = cardRect.left - PANEL_SIZE - OFFSET;
    }

    // Vertically center on the card; clamp to viewport
    let top = cardRect.top + (cardRect.height / 2) - (PANEL_SIZE / 2);
    top = Math.max(OFFSET, Math.min(top, vh - PANEL_SIZE - OFFSET));

    zoomEl.style.left = `${left}px`;
    zoomEl.style.top  = `${top}px`;
  }

  /** Attach hover listeners to all industry cards */
  function attachToCards() {
    const cards = document.querySelectorAll('.industry-card');
    cards.forEach(card => {
      const img = card.querySelector('img');

      card.addEventListener('mouseenter', () => {
        if (!img) return;
        // Use original high-res src for zoom (strip width query param, request larger size)
        const src = (img.src || '').replace(/w=\d+/, 'w=600');
        zoomImg.src = src;

        const rect = card.getBoundingClientRect();
        positionPanel(rect);
        zoomEl.classList.add('visible');
      });

      card.addEventListener('mouseleave', () => {
        zoomEl.classList.remove('visible');
      });

      // Update position if card moves (carousel scroll)
      card.addEventListener('mousemove', () => {
        const rect = card.getBoundingClientRect();
        positionPanel(rect);
      });
    });
  }

  // Run on DOMContentLoaded and again if cards are dynamically injected
  attachToCards();
})();


/* ============================================================
   5. PROCESS TABS
   Switches between manufacturing process steps.
   Activates the matching tab-content panel and button.
   ============================================================ */
(function initProcessTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const key     = btn.dataset.tab;
      const content = document.getElementById('tab-' + key);
      if (!content) return;

      // Deactivate all panels and buttons
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      tabBtns.forEach(b => b.classList.remove('active'));

      // Activate selected
      content.classList.add('active');
      btn.classList.add('active');
    });
  });
})();


/* ============================================================
   6. FAQ ACCORDION
   Only one FAQ item can be open at a time.
   Clicking an open item closes it (toggle behaviour).
   ============================================================ */
(function initFAQ() {
  window.toggleFaq = function(btn) {
    const item    = btn.parentElement;
    const wasOpen = item.classList.contains('open');

    // Close all items
    document.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-icon').innerHTML = '&#8744;'; // ∨
    });

    // If it wasn't already open, open it
    if (!wasOpen) {
      item.classList.add('open');
      item.querySelector('.faq-icon').innerHTML = '&#8743;'; // ∧
    }
  };
})();


/* ============================================================
   7. MODALS
   Generic open/close system.
   - Elements with [data-modal="<id>"] open the matching overlay.
   - Elements with [data-close] inside an overlay close it.
   - Clicking the overlay backdrop also closes the modal.
   - #closeModal targets the datasheet modal specifically.
   ============================================================ */
(function initModals() {
  // Open: any element with data-modal attribute
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.getAttribute('data-modal');
      const modal   = document.getElementById(modalId);
      if (modal) modal.classList.add('active');
    });
  });

  // Close: elements with data-close inside a modal
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.modal-overlay').classList.remove('active');
    });
  });

  // Legacy close button for datasheet modal (#closeModal)
  const legacyClose = document.getElementById('closeModal');
  if (legacyClose) {
    legacyClose.addEventListener('click', () => {
      legacyClose.closest('.modal-overlay').classList.remove('active');
    });
  }

  // Close on backdrop click
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.classList.remove('active');
    });
  });
})();
