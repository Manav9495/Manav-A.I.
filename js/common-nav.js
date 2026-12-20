/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * GLOBAL COMMON NAVIGATION MODULE — MANAV TYAGI PORTFOLIO
 * Identity: UI/UX Designer
 * Mounts into: #navbar-placeholder
 * Primary Navigation:
 *   - Home (/index.html)
 *   - Projects (/projects.html)
 *   - Certifications (/certificates.html)
 *   - Download CV Action Button (/manav-cv/manav-cv.pdf)
 * Features:
 *   - Dynamic active route detection
 *   - Context-aware brand tagline
 *   - Frame-1 instant mounting with MutationObserver + fallback for DOMContentLoaded
 *   - Desktop glass dock (centered) + Mobile slide-in drawer from right
 *   - Accessible dialog modal, focus management, touch swipe dismissal
 *   - Smooth glide to top when clicking active Home link
 * ==============================================================================
 */

(function () {
  'use strict';

  function getActiveRouteInfo() {
    const path = (window.location.pathname || '').toLowerCase();

    // Check Certifications
    if (path.includes('certificat')) {
      return {
        active: 'certificates',
        brandTag: 'CERTIFICATIONS'
      };
    }

    // Check Projects & Case Studies
    if (
      path.includes('projects') ||
      path.includes('case-study') ||
      path.includes('ayushi') ||
      path.includes('canopy') ||
      path.includes('dsk') ||
      path.includes('manav-ai') ||
      path.includes('ui-foundations') ||
      path.includes('taskflow')
    ) {
      const isCaseStudy = path.includes('case-study') ||
        path.includes('ayushi') ||
        path.includes('canopy') ||
        path.includes('dsk') ||
        path.includes('manav-ai') ||
        path.includes('ui-foundations') ||
        path.includes('taskflow');

      return {
        active: 'projects',
        brandTag: isCaseStudy ? 'CASE STUDY' : 'SELECTED PROJECTS'
      };
    }

    // Default to Home
    return {
      active: 'home',
      brandTag: 'UI/UX DESIGNER'
    };
  }

  function getNavbarHtml(routeInfo) {
    const { active, brandTag } = routeInfo;

    const isHome = active === 'home';
    const isProjects = active === 'projects';
    const isCertificates = active === 'certificates';

    return `
      <!-- ==================== TOP NAVIGATION BAR ==================== -->
      <header class="portfolio-topbar" id="portfolio-topbar" role="banner" aria-label="Global Top Navigation">
        <!-- Brand / Home Link -->
        <a href="/index.html" class="portfolio-brand" aria-label="Manav Tyagi UI/UX Designer Portfolio">
          <img src="/Images/logo/logo.svg" alt="Manav Tyagi Logo" decoding="async" />
          <span class="portfolio-brand-tag" id="nav-brand-tag">${brandTag}</span>
        </a>

        <!-- Central Global Navigation Links (Desktop Centered Dock) -->
        <nav class="portfolio-main-nav" aria-label="Primary Navigation">
          <a href="/index.html" class="portfolio-nav-item ${isHome ? 'active' : ''}" data-nav="home" ${isHome ? 'aria-current="page"' : ''}>
            <i class="bi bi-house-door-fill" aria-hidden="true"></i>
            <span>Home</span>
          </a>
          <a href="/projects.html" class="portfolio-nav-item ${isProjects ? 'active' : ''}" data-nav="projects" ${isProjects ? 'aria-current="page"' : ''}>
            <i class="bi bi-grid-3x3-gap-fill" aria-hidden="true"></i>
            <span>Projects</span>
          </a>
          <a href="/certificates.html" class="portfolio-nav-item ${isCertificates ? 'active' : ''}" data-nav="certificates" ${isCertificates ? 'aria-current="page"' : ''}>
            <i class="bi bi-patch-check-fill" aria-hidden="true"></i>
            <span>Certifications</span>
          </a>
        </nav>

        <!-- Right Action Buttons: Download CV + Mobile Hamburger Toggle -->
        <div class="portfolio-top-actions">
          <a href="/manav-cv/manav-cv.pdf" download="Manav_Tyagi_CV.pdf" class="portfolio-btn portfolio-btn--primary" aria-label="Download CV as PDF">
            <i class="bi bi-file-earmark-arrow-down-fill" aria-hidden="true"></i>
            <span class="btn-text-cv">Download CV</span>
          </a>
          <button class="portfolio-mobile-toggle" id="portfolio-mobile-toggle" type="button" aria-label="Open Navigation Menu" aria-expanded="false" aria-controls="portfolio-mobile-drawer">
            <i class="bi bi-list" aria-hidden="true"></i>
          </button>
        </div>
      </header>

      <!-- ==================== MOBILE NAVIGATION DRAWER (SLIDES FROM RIGHT) ==================== -->
      <div class="portfolio-drawer-overlay" id="portfolio-drawer-overlay" aria-hidden="true"></div>
      <aside class="portfolio-mobile-drawer" id="portfolio-mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation Menu" inert>
        <!-- Drawer Header -->
        <div class="drawer-header">
          <div class="drawer-brand">
            <img src="/Images/logo/logo.svg" alt="Manav Tyagi Logo" class="drawer-logo" decoding="async" />
            <div class="drawer-identity">
              <span class="drawer-name">MANAV TYAGI</span>
              <span class="drawer-role">UI/UX DESIGNER</span>
            </div>
          </div>
          <button class="drawer-close-btn" id="drawer-close-btn" type="button" aria-label="Close navigation menu">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Drawer Body -->
        <div class="drawer-body">
          <!-- Availability Beacon -->
          <div class="drawer-status-box">
            <span class="sidebar-status-beacon">
              <span class="sidebar-status-ping"></span>
              <span class="sidebar-status-dot"></span>
            </span>
            <span class="drawer-status-text">AVAILABLE FOR ROLES &amp; FREELANCE</span>
          </div>

          <!-- Navigation Links -->
          <div class="drawer-nav-section-title">NAVIGATION MENU</div>
          <nav class="drawer-nav-list" aria-label="Mobile Drawer Navigation">
            <a href="/index.html" class="drawer-nav-link ${isHome ? 'active' : ''}" data-nav="home" ${isHome ? 'aria-current="page"' : ''}>
              <div class="drawer-link-icon"><i class="bi bi-house-door-fill" aria-hidden="true"></i></div>
              <div class="drawer-link-content">
                <span class="drawer-link-title">Home</span>
                <span class="drawer-link-desc">Overview, Experience &amp; Skills</span>
              </div>
              <span class="drawer-link-tag">BIO</span>
            </a>

            <a href="/projects.html" class="drawer-nav-link ${isProjects ? 'active' : ''}" data-nav="projects" ${isProjects ? 'aria-current="page"' : ''}>
              <div class="drawer-link-icon"><i class="bi bi-grid-3x3-gap-fill" aria-hidden="true"></i></div>
              <div class="drawer-link-content">
                <span class="drawer-link-title">Projects</span>
                <span class="drawer-link-desc">6 Production UX Case Studies</span>
              </div>
              <span class="drawer-link-tag">WORK</span>
            </a>

            <a href="/certificates.html" class="drawer-nav-link ${isCertificates ? 'active' : ''}" data-nav="certificates" ${isCertificates ? 'aria-current="page"' : ''}>
              <div class="drawer-link-icon"><i class="bi bi-patch-check-fill" aria-hidden="true"></i></div>
              <div class="drawer-link-content">
                <span class="drawer-link-title">Certifications</span>
                <span class="drawer-link-desc">Google &amp; IBM Credentials</span>
              </div>
              <span class="drawer-link-tag">CREDS</span>
            </a>
          </nav>

          <!-- Action CTA -->
          <div class="drawer-cta-wrap">
            <a href="/manav-cv/manav-cv.pdf" download="Manav_Tyagi_CV.pdf" class="drawer-btn-download">
              <i class="bi bi-file-earmark-arrow-down-fill" aria-hidden="true"></i>
              <span>Download Full CV (PDF)</span>
            </a>
          </div>

          <!-- Direct Connect & Social Links -->
          <div class="drawer-footer">
            <div class="drawer-footer-title">DIRECT CHANNELS</div>
            <a href="mailto:contact@manavportfolio.in" class="drawer-contact-line">
              <i class="bi bi-envelope-fill" aria-hidden="true"></i>
              <span>contact@manavportfolio.in</span>
            </a>
            <div class="drawer-social-row">
              <a href="https://www.linkedin.com/in/manavtyagi0606/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Profile" class="drawer-social-btn">
                <i class="bi bi-linkedin" aria-hidden="true"></i>
              </a>
              <a href="https://github.com/Manav9495" target="_blank" rel="noopener noreferrer" aria-label="GitHub Profile" class="drawer-social-btn">
                <i class="bi bi-github" aria-hidden="true"></i>
              </a>
              <a href="https://www.behance.net/manavtyagi06" target="_blank" rel="noopener noreferrer" aria-label="Behance Portfolio" class="drawer-social-btn">
                <i class="bi bi-behance" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </div>
      </aside>
    `;
  }

  function setupDrawerListeners() {
    const toggleBtn = document.getElementById('portfolio-mobile-toggle');
    const drawer = document.getElementById('portfolio-mobile-drawer');
    const overlay = document.getElementById('portfolio-drawer-overlay');
    const closeBtn = document.getElementById('drawer-close-btn');

    if (!toggleBtn || !drawer || !overlay) return;

    function openDrawer() {
      drawer.removeAttribute('inert');
      drawer.classList.add('is-open');
      overlay.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('drawer-scroll-locked');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      overlay.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('inert', '');
      document.body.classList.remove('drawer-scroll-locked');
      toggleBtn.focus({ preventScroll: true });
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = drawer.classList.contains('is-open');
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeDrawer();
      });
    }

    overlay.addEventListener('click', () => {
      closeDrawer();
    });

    // Close on navigation link click
    const drawerLinks = drawer.querySelectorAll('.drawer-nav-link, .drawer-btn-download');
    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // Escape key handling
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    // Swipe right to dismiss gesture
    let startX = 0;
    let startY = 0;
    drawer.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });

    drawer.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = endX - startX;
      const diffY = Math.abs(endY - startY);
      // If dragged right by > 60px and horizontal movement is dominant
      if (diffX > 60 && diffX > diffY) {
        closeDrawer();
      }
    }, { passive: true });
  }

  function mountNavbar() {
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return false;

    // Check if already mounted
    if (placeholder.dataset.mounted === 'true') return true;
    placeholder.dataset.mounted = 'true';

    const routeInfo = getActiveRouteInfo();
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = getNavbarHtml(routeInfo).trim();

    const fragment = document.createDocumentFragment();
    while (tempContainer.firstChild) {
      fragment.appendChild(tempContainer.firstChild);
    }

    placeholder.replaceWith(fragment);
    setupDrawerListeners();

    window.dispatchEvent(new CustomEvent('navbarMounted', { detail: routeInfo }));
    return true;
  }

  window.mountCommonNavbar = mountNavbar;

  // Try immediate mount
  if (!mountNavbar()) {
    // If not mounted yet, observe DOM for #navbar-placeholder as parser streams HTML
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        if (mountNavbar()) {
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement || document, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountNavbar, { once: true });
    }
  }

  // UX Polish: Smooth glide to top when clicking active Home link from scrolled position
  document.addEventListener('click', (e) => {
    const homeLink = e.target.closest('a[data-nav="home"]');
    if (homeLink) {
      const p = (window.location.pathname || '').toLowerCase();
      if (p === '/' || p.endsWith('/index.html') || p.endsWith('/')) {
        if (window.scrollY > 10) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '/index.html');
          }
        }
      }
    }
  });
})();
