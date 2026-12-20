/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * CASE STUDY "MORE PROJECTS" MODULE — MANAV TYAGI PORTFOLIO
 * Mounts dynamically into: #more-projects-placeholder (Case Study pages only)
 * Automatically excludes the currently viewed case study and renders the
 * remaining case studies + Projects Archive card using the apple-bento-card
 * design system (identical to Section 03 on index.html).
 * Uses only global :root CSS tokens from /css/common-css/common.css
 * and .apple-bento-card / .portfolio-proj-* classes from /css/all-css-files/portfolio.css.
 * ==============================================================================
 */
(function () {
  'use strict';

  /* ─── Project data (matches index.html Section 03 exactly) ───────────────── */
  const CASE_STUDIES = [
    {
      slug: 'ayushi-elevators',
      matchers: ['ayushi'],
      tag: 'ENTERPRISE PLATFORM',
      pill: '+140% Inquiries',
      title: 'Ayushi Elevators',
      role: 'Lead UI/UX Designer • Spec Configurator',
      desc: 'Redesigned enterprise vertical transportation platform with an interactive spec configurator that simplified complex engineering dimensions for B2B procurement, driving a +140% surge in inquiries.',
      tags: ['Configurator', 'Figma', 'Bootstrap 5'],
      image: '/Images/img-case-study/ayushi/hero.png',
      alt: 'Ayushi Elevators Enterprise Platform Showcase',
      url: '/case-study/ayushi-elevators.html',
      live: 'https://ayushi-elevators.vercel.app/'
    },
    {
      slug: 'canopy-paws',
      matchers: ['canopy'],
      tag: 'MOBILE & GEOLOCATION',
      pill: 'Live GPS',
      title: 'Canopy Paws',
      role: 'Mobile UX Designer • iOS & Android',
      desc: 'On-demand dog walking and pet care ecosystem featuring real-time GPS tracking, milestone logs, and verified walker dispatch across 32+ screens.',
      tags: ['Mobile App', 'Live Tracking', 'Figma iOS Kit'],
      image: '/Images/img-case-study/Canopy-paws/canopy-paws-hero-showcase.png',
      alt: 'Canopy Paws Mobile UX Showcase',
      url: '/case-study/canopy-paws.html'
    },
    {
      slug: 'dsk-legal',
      matchers: ['dsk'],
      tag: 'LEGALTECH UX',
      pill: 'Corporate IA',
      title: 'DSK Legal',
      role: 'UX Architect • Practice Discovery & Directory',
      desc: 'Authoritative corporate law portal structuring 85+ practice areas into Bar Council compliant discovery and consultation pathways.',
      tags: ['LegalTech UX', 'Directory IA', 'Figma'],
      image: '/Images/img-case-study/dsk-legal/dsk-hero-section.png',
      alt: 'DSK Legal Corporate Portal UI Showcase',
      url: '/case-study/dsk-legal.html'
    },
    {
      slug: 'manav-ai',
      matchers: ['manav-ai'],
      tag: 'LOCAL AI ASSISTANT',
      pill: '100% Private',
      title: 'Manav A.I.',
      role: 'Product Designer • Conversational AI Interface',
      desc: 'Private, 100% local conversational assistant running on Ollama with instant semantic FAQ matching, multi-model switching, and real-time WebSocket heartbeat guard.',
      tags: ['Ollama REST', 'Local LLM', 'Conversational UI'],
      image: '/Images/img-case-study/manav-ai/hero-imag.png',
      alt: 'Manav A.I. Private Local Workbench Showcase',
      url: '/case-study/manav-ai.html',
      github: 'https://github.com/Manav9495/Manav-A.I./'
    },
    {
      slug: 'ui-foundations',
      matchers: ['ui-foundations'],
      tag: 'DESIGN SYSTEM',
      pill: 'WCAG AAA',
      title: 'UI Foundations',
      role: 'Design Systems Architect • Token Primitives',
      desc: '3-tier design token architecture bridging Figma variables directly with CSS custom properties for zero-drift handoff across 120+ tokens.',
      tags: ['120+ Tokens', 'Atomic Design', 'Tokens Studio'],
      image: '/Images/img-case-study/ui-foundations/ui-case-banner.png',
      alt: 'UI Foundations Design System Architecture Showcase',
      url: '/case-study/ui-foundations.html'
    },
    {
      slug: 'taskflow-ai',
      matchers: ['taskflow'],
      tag: 'AI SAAS',
      pill: '10 Modules',
      title: 'Taskflow AI',
      role: 'Product Designer • AI Workflow UX',
      desc: 'Unified productivity workspace combining tasks, projects, meetings, documents, and an embedded Manav.AI companion across 10 integrated modules.',
      tags: ['AI SaaS', 'Product Design', 'Figma'],
      image: '/Images/img-case-study/Task-flow-AI/Taskflow AI \u2014 Enterprise Productivity Dashboard.png',
      alt: 'Taskflow AI Enterprise Productivity Dashboard',
      url: '/case-study/taskflow-ai.html'
    }
  ];

  /* ─── Helpers ─────────────────────────────────────────────────────────────── */
  function isCurrentCaseStudy(item, pathname) {
    return item.matchers.some((token) => pathname.includes(token));
  }

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ─── Card renderer (apple-bento-card — matches index.html Section 03) ───── */
  function renderProjectCard(item) {
    const tagsHtml = item.tags
      .map((t) => `<span class="portfolio-proj-tag">${esc(t)}</span>`)
      .join('');

    let secondaryBtn = '';
    if (item.live) {
      secondaryBtn = `
        <a href="${esc(item.live)}" target="_blank" rel="noopener noreferrer"
          class="portfolio-btn portfolio-btn--outline" title="Launch Live Website">
          <i class="bi bi-box-arrow-up-right text-accent" aria-hidden="true"></i>
          <span>Live ↗</span>
        </a>`;
    } else if (item.github) {
      secondaryBtn = `
        <a href="${esc(item.github)}" target="_blank" rel="noopener noreferrer"
          class="portfolio-btn portfolio-btn--outline" title="GitHub Repository">
          <i class="bi bi-github text-accent" aria-hidden="true"></i>
          <span>GitHub</span>
        </a>`;
    }

    return `
      <article class="apple-bento-card">
        <div class="portfolio-proj-img-wrap">
          <img src="${esc(item.image)}" alt="${esc(item.alt)}"
            class="portfolio-proj-img" loading="lazy" decoding="async" />
        </div>
        <div class="portfolio-proj-body">
          <div class="portfolio-proj-badge-row">
            <span class="cs-tag"><span class="cs-tag-dot"></span> ${esc(item.tag)}</span>
            <span class="cs-pill cs-pill--accent">${esc(item.pill)}</span>
          </div>
          <h3 class="portfolio-proj-title">${esc(item.title)}</h3>
          <div class="portfolio-proj-role">${esc(item.role)}</div>
          <p class="portfolio-proj-desc">${esc(item.desc)}</p>
          <div class="portfolio-proj-tags">${tagsHtml}</div>
          <div class="portfolio-proj-actions">
            <a href="${esc(item.url)}" class="portfolio-btn portfolio-btn--primary" style="flex:1; justify-content:center;">
              <span>Case Study</span>
              <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
            ${secondaryBtn}
          </div>
        </div>
      </article>`;
  }

  /* ─── Archive / "Explore All" card ───────────────────────────────────────── */
  function renderArchiveCard() {
    return `
      <article class="apple-bento-card">
        <div class="portfolio-proj-img-wrap"
          style="display:flex; align-items:center; justify-content:center;
                 background:radial-gradient(circle at center, rgba(var(--accent-rgb),0.16) 0%, rgba(12,15,23,0.96) 80%);">
          <div style="text-align:center; padding:1.25rem;">
            <div style="width:52px; height:52px; border-radius:14px;
                        background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12);
                        display:inline-flex; align-items:center; justify-content:center;
                        font-size:1.45rem; color:var(--accent-color); margin-bottom:0.65rem;
                        box-shadow:0 8px 24px rgba(0,0,0,0.4);">
              <i class="bi bi-folder-symlink" aria-hidden="true"></i>
            </div>
            <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display',system-ui;
                        font-size:1.05rem; font-weight:700; color:#fff;">Product Archive</div>
            <div style="font-size:11.5px; color:var(--cs-muted); margin-top:0.2rem;">8+ Digital Initiatives</div>
          </div>
        </div>
        <div class="portfolio-proj-body">
          <div class="portfolio-proj-badge-row">
            <span class="cs-tag"><span class="cs-tag-dot" style="background:#a855f7;"></span> ARCHIVE &amp; LABS</span>
            <span class="cs-pill cs-pill--white">8+ Projects</span>
          </div>
          <h3 class="portfolio-proj-title">More Initiatives</h3>
          <div class="portfolio-proj-role">FinTech &bull; Healthcare &bull; SaaS Portals</div>
          <p class="portfolio-proj-desc">
            Explore additional digital product case studies including Trade Udhar (+22% conversion lift),
            MediCheck (Healthcare UX), PixelCanvas, and Manav CoWork SaaS portal.
          </p>
          <div class="portfolio-proj-tags">
            <span class="portfolio-proj-tag">Trade Udhar</span>
            <span class="portfolio-proj-tag">MediCheck</span>
            <span class="portfolio-proj-tag">CoWork SaaS</span>
          </div>
          <div class="portfolio-proj-actions">
            <a href="/projects.html" class="portfolio-btn portfolio-btn--primary" style="width:100%;">
              <span>Explore All Projects</span>
              <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>`;
  }

  /* ─── Section scaffold (shelf + grid toggle, matches index.html Section 03) ─ */
  function buildSectionHtml(cardsHtml) {
    return `
      <section id="section-more-projects" class="cs-more-projects-section" aria-labelledby="more-projects-heading">
        <div class="cs-section-header" style="margin-bottom:1.25rem;">
          <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:1rem;">
            <div>
              <span class="cs-section-label">MORE WORK // CASE STUDIES</span>
              <h2 class="cs-section-title" id="more-projects-heading">More Projects</h2>
            </div>
            <div class="apple-shelf-controls">
              <div class="apple-segmented-pill" role="tablist" aria-label="Layout view mode">
                <button type="button" class="apple-segment-btn active" id="mp-btn-view-scroll"
                  aria-selected="true" title="Horizontal Scroll Shelf">
                  <i class="bi bi-arrow-left-right" aria-hidden="true"></i> Scroll Shelf
                </button>
                <button type="button" class="apple-segment-btn" id="mp-btn-view-grid"
                  aria-selected="false" title="3-Column Bento Grid">
                  <i class="bi bi-grid-3x3-gap-fill" aria-hidden="true"></i> Grid
                </button>
              </div>
              <div class="apple-shelf-nav" aria-label="Shelf navigation">
                <button type="button" class="apple-glass-nav-btn" id="mp-btn-shelf-prev"
                  aria-label="Scroll previous card" title="Previous card">
                  <i class="bi bi-chevron-left" aria-hidden="true"></i>
                </button>
                <button type="button" class="apple-glass-nav-btn" id="mp-btn-shelf-next"
                  aria-label="Scroll next card" title="Next card">
                  <i class="bi bi-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="apple-scroll-container is-shelf-active" id="more-projects-scroll-container">
          <div class="apple-bento-grid apple-shelf-mode" id="more-projects-card-track">
            ${cardsHtml}
          </div>
        </div>
      </section>`;
  }

  /* ─── Self-contained shelf controller (no dependency on apple-liquid-glass.js) */
  function initShelfController() {
    const container  = document.getElementById('more-projects-scroll-container');
    const track      = document.getElementById('more-projects-card-track');
    const btnScroll  = document.getElementById('mp-btn-view-scroll');
    const btnGrid    = document.getElementById('mp-btn-view-grid');
    const btnPrev    = document.getElementById('mp-btn-shelf-prev');
    const btnNext    = document.getElementById('mp-btn-shelf-next');

    if (!container || !track || !btnScroll || !btnGrid) return;

    /* Toggle between shelf and grid modes */
    function activateShelf() {
      container.classList.add('is-shelf-active');
      track.classList.add('apple-shelf-mode');
      track.classList.remove('apple-grid-mode');
      btnScroll.classList.add('active');
      btnScroll.setAttribute('aria-selected', 'true');
      btnGrid.classList.remove('active');
      btnGrid.setAttribute('aria-selected', 'false');
      if (btnPrev) btnPrev.style.display = '';
      if (btnNext) btnNext.style.display = '';
    }

    function activateGrid() {
      container.classList.remove('is-shelf-active');
      track.classList.remove('apple-shelf-mode');
      track.classList.add('apple-grid-mode');
      btnGrid.classList.add('active');
      btnGrid.setAttribute('aria-selected', 'true');
      btnScroll.classList.remove('active');
      btnScroll.setAttribute('aria-selected', 'false');
      if (btnPrev) btnPrev.style.display = 'none';
      if (btnNext) btnNext.style.display = 'none';
    }

    btnScroll.addEventListener('click', activateShelf);
    btnGrid.addEventListener('click', activateGrid);

    /* Chevron navigation — scroll by one card width */
    function getCardWidth() {
      const firstCard = track.querySelector('.apple-bento-card');
      if (!firstCard) return 320;
      const style = window.getComputedStyle(firstCard);
      const gap = parseFloat(window.getComputedStyle(track).columnGap || '0') || 24;
      return firstCard.offsetWidth + gap;
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        container.scrollBy({ left: -getCardWidth(), behavior: 'smooth' });
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        container.scrollBy({ left: getCardWidth(), behavior: 'smooth' });
      });
    }

    /* Update chevron opacity based on scroll position */
    function updateNavState() {
      if (!btnPrev || !btnNext) return;
      const { scrollLeft, scrollWidth, clientWidth } = container;
      btnPrev.style.opacity = scrollLeft > 10 ? '1' : '0.35';
      btnNext.style.opacity = scrollLeft + clientWidth < scrollWidth - 10 ? '1' : '0.35';
    }

    container.addEventListener('scroll', updateNavState, { passive: true });
    updateNavState();
  }

  /* ─── Mount ───────────────────────────────────────────────────────────────── */
  function mountMoreProjects() {
    const placeholder = document.getElementById('more-projects-placeholder');
    if (!placeholder || placeholder.dataset.mounted === 'true') return;

    const pathname = (window.location.pathname || '').toLowerCase();

    /* Only render on case study pages */
    const isCaseStudyPage =
      pathname.includes('case-study') ||
      CASE_STUDIES.some((item) => isCurrentCaseStudy(item, pathname));
    if (!isCaseStudyPage) return;

    placeholder.dataset.mounted = 'true';

    const related   = CASE_STUDIES.filter((item) => !isCurrentCaseStudy(item, pathname));
    const cardsHtml = related.map(renderProjectCard).join('') + renderArchiveCard();
    const html      = buildSectionHtml(cardsHtml);

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    placeholder.replaceWith(wrapper.firstElementChild);

    /* Boot shelf controller after DOM insertion */
    requestAnimationFrame(initShelfController);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMoreProjects, { once: true });
  } else {
    mountMoreProjects();
  }
})();
