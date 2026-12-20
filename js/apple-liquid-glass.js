/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * Apple Liquid Glass & Scrollable Card Tray Controller
 * Powers interactive horizontal snap-scrolling, edge-fade states, and layout toggling.
 */
(function () {
  'use strict';

  function initScrollableShelves() {
    // 1. Projects Shelf Controller
    const projectsContainer = document.getElementById('projects-scroll-container');
    const projectsGrid = document.getElementById('projects-card-track');
    const btnPrev = document.getElementById('btn-shelf-prev');
    const btnNext = document.getElementById('btn-shelf-next');
    const btnViewScroll = document.getElementById('btn-view-scroll');
    const btnViewGrid = document.getElementById('btn-view-grid');

    if (projectsGrid) {
      function getScrollStep() {
        const firstCard = projectsGrid.querySelector('.apple-bento-card');
        if (!firstCard) return 360;
        const rect = firstCard.getBoundingClientRect();
        return rect.width + 24; // width + gap
      }

      function updateNavState() {
        if (!btnPrev || !btnNext) return;
        const sl = projectsGrid.scrollLeft;
        const maxScroll = projectsGrid.scrollWidth - projectsGrid.clientWidth - 4;
        btnPrev.disabled = sl <= 2;
        btnNext.disabled = sl >= maxScroll;
      }

      if (btnPrev) {
        btnPrev.addEventListener('click', function () {
          projectsGrid.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
        });
      }

      if (btnNext) {
        btnNext.addEventListener('click', function () {
          projectsGrid.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
        });
      }

      projectsGrid.addEventListener('scroll', updateNavState, { passive: true });
      window.addEventListener('resize', updateNavState, { passive: true });
      setTimeout(updateNavState, 100);

      // Layout Toggle: Scroll Shelf vs 3-Column Grid
      if (btnViewScroll && btnViewGrid) {
        btnViewScroll.addEventListener('click', function () {
          projectsGrid.classList.add('apple-shelf-mode');
          if (projectsContainer) projectsContainer.classList.add('is-shelf-active');
          btnViewScroll.classList.add('active');
          btnViewScroll.setAttribute('aria-selected', 'true');
          btnViewGrid.classList.remove('active');
          btnViewGrid.setAttribute('aria-selected', 'false');
          if (btnPrev) btnPrev.style.display = '';
          if (btnNext) btnNext.style.display = '';
          setTimeout(updateNavState, 50);
        });

        btnViewGrid.addEventListener('click', function () {
          projectsGrid.classList.remove('apple-shelf-mode');
          if (projectsContainer) projectsContainer.classList.remove('is-shelf-active');
          btnViewGrid.classList.add('active');
          btnViewGrid.setAttribute('aria-selected', 'true');
          btnViewScroll.classList.remove('active');
          btnViewScroll.setAttribute('aria-selected', 'false');
          if (btnPrev) btnPrev.style.display = 'none';
          if (btnNext) btnNext.style.display = 'none';
        });
      }
    }

    // 2. Testimonials Shelf Controller
    const testContainer = document.getElementById('testimonials-scroll-container');
    const testTrack = testContainer ? testContainer.querySelector('.portfolio-testimonials-scroll-tray') : null;
    const btnTestPrev = document.getElementById('btn-test-prev');
    const btnTestNext = document.getElementById('btn-test-next');

    if (testTrack) {
      function getTestStep() {
        const card = testTrack.querySelector('.apple-testimonial-card');
        return card ? card.getBoundingClientRect().width + 24 : 400;
      }

      function updateTestNav() {
        if (!btnTestPrev || !btnTestNext) return;
        const sl = testTrack.scrollLeft;
        const max = testTrack.scrollWidth - testTrack.clientWidth - 4;
        btnTestPrev.disabled = sl <= 2;
        btnTestNext.disabled = sl >= max;
      }

      if (btnTestPrev) {
        btnTestPrev.addEventListener('click', function () {
          testTrack.scrollBy({ left: -getTestStep(), behavior: 'smooth' });
        });
      }

      if (btnTestNext) {
        btnTestNext.addEventListener('click', function () {
          testTrack.scrollBy({ left: getTestStep(), behavior: 'smooth' });
        });
      }

      testTrack.addEventListener('scroll', updateTestNav, { passive: true });
      window.addEventListener('resize', updateTestNav, { passive: true });
      setTimeout(updateTestNav, 100);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollableShelves);
  } else {
    initScrollableShelves();
  }
})();
