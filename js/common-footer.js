/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * GLOBAL COMMON FOOTER BAR — MANAV TYAGI PORTFOLIO
 * Identity: UI/UX Designer
 * Mounts dynamically into: #footer-placeholder
 * Architecture:
 *   - Fixed full-width Apple Liquid Glass bar at viewport bottom (matching #portfolio-topbar)
 *   - Spans seamlessly across both the left fixed sidebar and right scrollable content
 *   - Frame-1 instant mounting with MutationObserver + DOMContentLoaded fallback
 *   - Brand/copyright status + Footer page capsule + Social media links + Back to Top
 *   - Uses only global :root tokens from /css/common-css/common.css
 * ==============================================================================
 */

(function () {
  'use strict';

  function getActiveRouteKey() {
    const path = (window.location.pathname || '').toLowerCase();

    if (path.includes('certificat')) {
      return 'certificates';
    }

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
      return 'projects';
    }

    return 'home';
  }

  function getFooterHtml(activeRoute) {
    const isHome = activeRoute === 'home';
    const isProjects = activeRoute === 'projects';
    const isCertificates = activeRoute === 'certificates';

    return `
      <!-- ==================== FIXED GLOBAL FOOTER BAR ==================== -->
      <footer class="portfolio-footerbar" id="portfolio-footerbar" role="contentinfo" aria-label="Site Footer">
        <!-- Left Zone: Brand Availability & Copyright -->
        <div class="portfolio-footer-copy">
          <span class="portfolio-footer-status" title="Available for UI/UX Designer Roles &amp; Freelance">
            <span class="portfolio-footer-dot" aria-hidden="true"></span>
            <span class="portfolio-footer-meta">
              <span class="portfolio-footer-copy-year">&copy; 2026</span>
              <span class="portfolio-footer-brand">MANAV TYAGI</span>
              <span class="portfolio-footer-meta-ext"> &bull; UI/UX Designer &bull; All Rights Reserved</span>
            </span>
          </span>
        </div>

        <!-- Center Zone: Structured Liquid Glass Links Capsule (Desktop) -->
        <nav class="portfolio-footer-nav" aria-label="Footer">
          <a href="/index.html" class="portfolio-footer-link ${isHome ? 'active' : ''}" data-footer-nav="home" ${isHome ? 'aria-current="page"' : ''}>
            <span>Overview</span>
          </a>
          <a href="/projects.html" class="portfolio-footer-link ${isProjects ? 'active' : ''}" data-footer-nav="projects" ${isProjects ? 'aria-current="page"' : ''}>
            <span>Projects</span>
          </a>
          <a href="/certificates.html" class="portfolio-footer-link ${isCertificates ? 'active' : ''}" data-footer-nav="certificates" ${isCertificates ? 'aria-current="page"' : ''}>
            <span>Certifications</span>
          </a>
          <a href="mailto:contact@manavportfolio.in" class="portfolio-footer-link">
            <span>Contact</span>
          </a>
        </nav>

        <!-- Right Zone: Structured Social Media Capsule & Back to Top -->
        <div class="portfolio-footer-actions">
          <div class="portfolio-footer-socials" role="group" aria-label="Social Media Links">
            <a href="https://www.linkedin.com/in/manavtyagi0606/" target="_blank" rel="noopener noreferrer"
              class="portfolio-footer-social-btn" aria-label="LinkedIn Profile" title="LinkedIn">
              <i class="bi bi-linkedin" aria-hidden="true"></i>
            </a>
            <a href="https://github.com/Manav9495" target="_blank" rel="noopener noreferrer"
              class="portfolio-footer-social-btn" aria-label="GitHub Profile" title="GitHub">
              <i class="bi bi-github" aria-hidden="true"></i>
            </a>
            <a href="https://www.behance.net/manavtyagi06" target="_blank" rel="noopener noreferrer"
              class="portfolio-footer-social-btn" aria-label="Behance Portfolio" title="Behance">
              <i class="bi bi-behance" aria-hidden="true"></i>
            </a>
            <a href="mailto:contact@manavportfolio.in"
              class="portfolio-footer-social-btn" aria-label="Email Manav Tyagi" title="Email">
              <i class="bi bi-envelope-fill" aria-hidden="true"></i>
            </a>
          </div>

          <button type="button" class="portfolio-footer-top-btn" id="portfolio-footer-top-btn"
            aria-label="Scroll back to top" title="Back to Top">
            <i class="bi bi-arrow-up" aria-hidden="true"></i>
            <span class="portfolio-footer-top-text">Top</span>
          </button>
        </div>
      </footer>
    `;
  }

  function setupFooterInteractions() {
    const topBtn = document.getElementById('portfolio-footer-top-btn');
    if (topBtn) {
      topBtn.addEventListener('click', () => {
        const reduced = window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: 0,
          behavior: reduced ? 'auto' : 'smooth'
        });
      });
    }
  }

  function mountFooter() {
    const placeholder = document.getElementById('footer-placeholder');
    if (!placeholder) return false;

    if (placeholder.dataset.mounted === 'true') return true;
    placeholder.dataset.mounted = 'true';

    const activeRoute = getActiveRouteKey();
    const temp = document.createElement('div');
    temp.innerHTML = getFooterHtml(activeRoute).trim();

    const footerEl = temp.firstElementChild;
    if (!footerEl) return false;

    placeholder.replaceWith(footerEl);
    setupFooterInteractions();

    window.dispatchEvent(new CustomEvent('footerMounted', { detail: { active: activeRoute } }));
    return true;
  }

  window.mountCommonFooter = mountFooter;

  if (!mountFooter()) {
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        if (mountFooter()) {
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement || document, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountFooter, { once: true });
    }
  }
})();
