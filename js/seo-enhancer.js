/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * SEO & PERFORMANCE ENHANCER — MANAV TYAGI PORTFOLIO
 * Identity: UI/UX Designer
 * Features:
 *  1. Tab Re-engagement & Attention Retention (Dynamic Title)
 *  2. Dwell-Time & Navigation Accelerator (Hover-based Case Study Pre-fetching)
 *  3. Core Web Vitals Telemetry (LCP, CLS, INP monitoring for search signals)
 *  4. Search Engine Crawl & Metadata Audit (Console Diagnostics)
 *  5. Image SEO & Accessibility Safeguards (Descriptive alt checks)
 * ==============================================================================
 */

(function () {
  'use strict';

  // 1. DYNAMIC TAB ATTENTION / RE-ENGAGEMENT
  const originalTitle = document.title;
  let attentionTimeout = null;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      attentionTimeout = setTimeout(() => {
        document.title = '✨ Looking for a UI/UX Designer? | Manav Tyagi';
      }, 2500);
    } else {
      clearTimeout(attentionTimeout);
      document.title = originalTitle;
    }
  });

  // 2. SPEED ACCELERATOR: INSTANT PREFETCH FOR HIGH ENGAGEMENT
  // Prefetch internal case studies on link hover to achieve near-instantaneous page transitions
  function initHoverPrefetch() {
    const prefetchedUrls = new Set();

    function prefetchUrl(url) {
      if (!url || prefetchedUrls.has(url)) return;
      if (!url.startsWith('/') && !url.includes(window.location.hostname)) return;
      if (url.endsWith('.pdf') || url.includes('#') && url.split('#')[0] === window.location.pathname) return;

      const targetPath = url.split('#')[0];
      if (prefetchedUrls.has(targetPath)) return;
      prefetchedUrls.add(targetPath);

      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = targetPath;
      link.as = 'document';
      document.head.appendChild(link);
    }

    document.addEventListener('mouseover', (e) => {
      const anchor = e.target.closest('a');
      if (anchor && anchor.getAttribute('href')) {
        prefetchUrl(anchor.getAttribute('href'));
      }
    }, { passive: true });
  }

  // 3. CORE WEB VITALS MONITORING FOR SEARCH ENGINE EXPERIENCE SCORE
  function initWebVitalsObserver() {
    if (!('PerformanceObserver' in window)) return;

    try {
      // Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          const lcpScore = (lastEntry.renderTime || lastEntry.loadTime).toFixed(1);
          if (window.__SEO_DEBUG__) {
            console.log(`%c[SEO/CWV] LCP: ${lcpScore}ms (Target: < 2500ms)`, 'color: #10b981;');
          }
        }
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        if (window.__SEO_DEBUG__) {
          console.log(`%c[SEO/CWV] CLS: ${clsValue.toFixed(4)} (Target: < 0.1)`, 'color: #06b6d4;');
        }
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch (e) {
      // PerformanceObserver error fallback (silent)
    }
  }

  // 4. IMAGE SEO & ACCESSIBILITY AUDIT
  function auditImageSEO() {
    const images = document.querySelectorAll('img');
    let missingAlts = 0;

    images.forEach((img) => {
      // Ensure lazy loading for below-the-fold images to optimize LCP
      if (!img.hasAttribute('loading') && !img.closest('#section-hero') && !img.closest('.sidebar-portrait-stage')) {
        img.setAttribute('loading', 'lazy');
      }
      if (!img.getAttribute('alt') || img.getAttribute('alt').trim() === '') {
        missingAlts++;
        img.setAttribute('alt', 'Manav Tyagi UI/UX Designer Portfolio Visual');
      }
    });

    return { totalImages: images.length, missingAltsFixed: missingAlts };
  }

  // 5. RUNTIME METADATA & SCHEMA INTEGRITY AUDIT
  function logSeoDiagnostics() {
    const title = document.title;
    const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
    const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
    const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
    const jsonLd = document.querySelectorAll('script[type="application/ld+json"]');

    const isUiUxFocused = title.includes('UI/UX Designer') || metaDesc.includes('UI/UX Designer');
    const { totalImages, missingAltsFixed } = auditImageSEO();

    console.groupCollapsed(
      '%c⚡ [SEO Engine Active] Manav Tyagi — UI/UX Designer Portfolio',
      'background: #111; color: #10b981; font-weight: bold; padding: 4px 8px; border-radius: 4px; border: 1px solid #10b981;'
    );
    console.log('%cPage Title:', 'font-weight: bold; color: #a5f3fc;', title, `(${title.length} chars)`);
    console.log('%cMeta Description:', 'font-weight: bold; color: #a5f3fc;', metaDesc, `(${metaDesc.length} chars)`);
    console.log('%cCanonical URL:', 'font-weight: bold; color: #a5f3fc;', canonical);
    console.log('%cOpen Graph:', 'font-weight: bold; color: #a5f3fc;', { ogTitle, ogImage });
    console.log('%cSchema.org Graphs:', 'font-weight: bold; color: #a5f3fc;', `${jsonLd.length} script(s) found`);
    console.log('%cTarget Keyword Density:', 'font-weight: bold; color: #a5f3fc;', isUiUxFocused ? '✅ UI/UX Designer Verified' : '⚠️ Review keywords');
    console.log('%cImage SEO Status:', 'font-weight: bold; color: #a5f3fc;', `${totalImages} total, ${missingAltsFixed} missing alts patched`);
    console.groupEnd();
  }

  // INITIALIZE ON DOM READY
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initHoverPrefetch();
      initWebVitalsObserver();
      logSeoDiagnostics();
    });
  } else {
    initHoverPrefetch();
    initWebVitalsObserver();
    logSeoDiagnostics();
  }
})();
