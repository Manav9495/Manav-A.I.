/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * GLOBAL PRELOADER MODULE — MANAV TYAGI PORTFOLIO
 * Identity: UI/UX Designer
 * Mounts into / controls: #preloader-placeholder
 * Features:
 *   - Frame-1 instant coverage (no flash of unstyled content)
 *   - Context-aware project branding & telemetry
 *   - Deliberate progressive timing (~2.6s - 3.2s)
 *   - 6 Vertical shutter columns exiting in opposite directions (odd UP, even DOWN)
 * ==============================================================================
 */

(function () {
  'use strict';

  // Immediately lock viewport to preloader
  if (typeof document !== 'undefined') {
    if (document.documentElement) document.documentElement.classList.add('preloader-active');
    if (document.body) document.body.classList.add('preloader-active');
  }

  function getPagePreloaderConfig() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.includes('ayushi')) {
      return {
        title: 'AYUSHI ELEVATORS',
        badge: 'CASE STUDY 01 • INDUSTRIAL B2B',
        loadingLabel: 'LOADING AYUSHI ELEVATORS...',
        ver: 'AYUSHI ELEVATORS // 2026'
      };
    }
    if (path.includes('canopy')) {
      return {
        title: 'CANOPY PAWS',
        badge: 'CASE STUDY 02 • MOBILE & GPS',
        loadingLabel: 'LOADING CANOPY PAWS...',
        ver: 'CANOPY PAWS // 2026'
      };
    }
    if (path.includes('dsk')) {
      return {
        title: 'DKSS LEGAL',
        badge: 'CASE STUDY 03 • LEGALTECH IA',
        loadingLabel: 'LOADING DKSS LEGAL...',
        ver: 'DKSS LEGAL // 2026'
      };
    }
    if (path.includes('manav-ai')) {
      return {
        title: 'MANAV A.I.',
        badge: 'CASE STUDY 04 • LOCAL PRIVATE AI',
        loadingLabel: 'LOADING MANAV A.I....',
        ver: 'MANAV A.I. // 2026'
      };
    }
    if (path.includes('ui-foundations')) {
      return {
        title: 'UI FOUNDATIONS',
        badge: 'CASE STUDY 05 • DESIGN TOKENS',
        loadingLabel: 'LOADING UI FOUNDATIONS...',
        ver: 'UI FOUNDATIONS // 2026'
      };
    }
    if (path.includes('taskflow')) {
      return {
        title: 'TASKFLOW AI',
        badge: 'CASE STUDY 06 • AI SAAS PRODUCT',
        loadingLabel: 'LOADING TASKFLOW AI...',
        ver: 'TASKFLOW AI // 2026'
      };
    }
    if (path.includes('projects')) {
      return {
        title: 'PROJECTS',
        badge: 'MANAV TYAGI • SELECTED WORK',
        loadingLabel: 'LOADING PROJECTS...',
        ver: 'PROJECTS // 2026'
      };
    }
    if (path.includes('certificat')) {
      return {
        title: 'CERTIFICATIONS',
        badge: 'MANAV TYAGI • CREDENTIALS',
        loadingLabel: 'LOADING CERTIFICATIONS...',
        ver: 'CERTIFICATIONS // 2026'
      };
    }
    return {
      title: 'MANAV TYAGI',
      badge: 'UI/UX DESIGNER • PORTFOLIO',
      loadingLabel: 'LOADING PORTFOLIO...',
      ver: 'PORTFOLIO // 2026'
    };
  }

  function buildSplitTitleHtml(title) {
    let charIdx = 0;
    return title
      .split(' ')
      .map(word => {
        const chars = Array.from(word)
          .map(ch => `<span class="preloader-char" style="--char-i: ${charIdx++};">${ch}</span>`)
          .join('');
        return `<span class="preloader-word">${chars}</span>`;
      })
      .join('');
  }

  function getPreloaderHtml(config) {
    const splitNameHtml = buildSplitTitleHtml(config.title);
    return `
      <div class="cs-preloader" id="cs-preloader" role="status" aria-live="polite" aria-label="${config.loadingLabel}">
        <!-- 6 Vertical Shutter Columns (Closing towards opposite directions) -->
        <div class="cs-preloader-shutter" aria-hidden="true">
          <div class="cs-preloader-col cs-col--up" style="--col-idx: 0;"></div>
          <div class="cs-preloader-col cs-col--down" style="--col-idx: 1;"></div>
          <div class="cs-preloader-col cs-col--up" style="--col-idx: 2;"></div>
          <div class="cs-preloader-col cs-col--down" style="--col-idx: 3;"></div>
          <div class="cs-preloader-col cs-col--up" style="--col-idx: 4;"></div>
          <div class="cs-preloader-col cs-col--down" style="--col-idx: 5;"></div>
        </div>

        <!-- Ambient glow orb -->
        <div class="cs-preloader-ambient" aria-hidden="true">
          <div class="cs-preloader-orb"></div>
        </div>

        <!-- Central identity & telemetry card (Apple Liquid Glass Signature Stage) -->
        <div class="cs-preloader-content">
          <div class="cs-preloader-brand">
            <div class="cs-preloader-logo-ring">
              <img src="/Images/logo/logo.svg" alt="Manav Tyagi Logo" class="cs-preloader-logo" width="38" height="38" />
              <div class="cs-preloader-spinner-ring" aria-hidden="true"></div>
            </div>
            <div class="cs-preloader-badge">
              <span class="cs-preloader-beacon"></span>
              <span class="cs-preloader-badge-text">${config.badge}</span>
            </div>
          </div>

          <div class="cs-preloader-identity">
            <h1 class="cs-preloader-hero-name" aria-label="${config.title}">
              ${splitNameHtml}
            </h1>
            <div class="cs-preloader-status" id="cs-preloader-status">${config.loadingLabel}</div>
          </div>

          <div class="cs-preloader-progress-wrap">
            <div class="cs-preloader-bar">
              <div class="cs-preloader-fill" id="cs-preloader-fill" style="width: 0%;"></div>
            </div>
            <div class="cs-preloader-meta">
              <span class="cs-preloader-percent" id="cs-preloader-percent">0%</span>
              <span class="cs-preloader-ver">${config.ver}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function initPreloader() {
    const placeholder = document.getElementById('preloader-placeholder');
    if (!placeholder) return;

    const config = getPagePreloaderConfig();
    let preloaderEl = document.getElementById('cs-preloader');
    if (!preloaderEl) {
      placeholder.innerHTML = getPreloaderHtml(config);
      preloaderEl = document.getElementById('cs-preloader');
    }

    const fillEl = document.getElementById('cs-preloader-fill');
    const percentEl = document.getElementById('cs-preloader-percent');
    const statusEl = document.getElementById('cs-preloader-status');

    // Deliberate progressive timing (~2.6s) to ensure the user perceives the craftsmanship
    const TOTAL_DURATION = 2600;
    const startTime = performance.now();
    let isWindowLoaded = false;
    let isDismissed = false;

    const statusPhrases = [
      { at: 0, text: config.loadingLabel },
      { at: 28, text: 'CALIBRATING DESIGN TOKENS' },
      { at: 58, text: 'ASSEMBLING UI INTERFACES' },
      { at: 88, text: 'OPTIMIZING EXPERIENCE' },
      { at: 100, text: 'EXPERIENCE READY' }
    ];

    function getStatusForProgress(p) {
      let matched = statusPhrases[0].text;
      for (let i = 0; i < statusPhrases.length; i++) {
        if (p >= statusPhrases[i].at) {
          matched = statusPhrases[i].text;
        }
      }
      return matched;
    }

    function triggerExitSequence() {
      if (isDismissed) return;
      isDismissed = true;

      if (fillEl) fillEl.style.width = '100%';
      if (percentEl) percentEl.textContent = '100%';
      if (statusEl) statusEl.textContent = 'EXPERIENCE READY';

      // Stage 1: Dwell on 100% for 240ms so the completed status is visible
      setTimeout(() => {
        // Unlock body scroll and fire custom event so Lightfall and background effects can start
        if (document.body) document.body.classList.remove('preloader-active');
        if (document.documentElement) document.documentElement.classList.remove('preloader-active');
        window.dispatchEvent(new CustomEvent('preloaderDismissed'));

        // Stage 2: Fade out central card & ambient glow
        if (preloaderEl) {
          preloaderEl.classList.add('cs-preloader--fade-content');
        }

        // Stage 3: Trigger vertical shutter columns parting in opposite directions
        setTimeout(() => {
          if (preloaderEl) {
            preloaderEl.classList.add('cs-preloader--revealing');
          }

          // Stage 4: After column transition completes (0.92s + stagger), park preloader
          setTimeout(() => {
            if (preloaderEl) {
              preloaderEl.classList.add('cs-preloader--done');
              preloaderEl.style.display = 'none';
            }
          }, 1150);
        }, 220);
      }, 240);
    }

    // Expose programmatic dismissal method
    window.dismissPreloader = triggerExitSequence;

    function animateProgress(now) {
      if (isDismissed) return;

      const elapsed = now - startTime;
      let rawProgress = Math.min(1, elapsed / TOTAL_DURATION);

      // Smooth organic easing curve (ease-out cubic)
      let eased = 1 - Math.pow(1 - rawProgress, 2.2);
      let pct = Math.min(100, Math.round(eased * 100));

      // If window load event is still pending and we hit 98%, hold until loaded
      if (!isWindowLoaded && pct >= 98) {
        pct = 98;
      }

      if (fillEl) fillEl.style.width = pct + '%';
      if (percentEl) percentEl.textContent = pct + '%';
      if (statusEl) statusEl.textContent = getStatusForProgress(pct);

      if (pct < 100 || !isWindowLoaded) {
        requestAnimationFrame(animateProgress);
      } else {
        triggerExitSequence();
      }
    }

    // Start deliberate progress loop
    requestAnimationFrame(animateProgress);

    // Track real window load
    if (document.readyState === 'complete') {
      isWindowLoaded = true;
    } else {
      window.addEventListener('load', () => {
        isWindowLoaded = true;
      }, { once: true });
    }

    // Safety guard: max 4.5s so slow network conditions never block users
    setTimeout(() => {
      isWindowLoaded = true;
      if (!isDismissed) triggerExitSequence();
    }, 4500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreloader);
  } else {
    initPreloader();
  }
})();
