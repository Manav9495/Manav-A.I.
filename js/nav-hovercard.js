/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * ==============================================================================
 * SIDEBAR NAVIGATION HOVERCARD POPOVER COMPONENT
 * Complies with Modern Web Guidance: hovercard / interest invokers pattern
 * Identity: UI/UX Designer
 * Features:
 *   - Appears on hover/focus over any sidebar nav link
 *   - Displays image preview, metadata badge, section info/summary, and actionable CTA
 *   - 250ms transit buffer so user can easily hover into the card to click the CTA
 *   - Seamless vertical gliding transition when moving between adjacent links
 *   - Viewport clamping to prevent overflow at top/bottom edges
 *   - Accessible: handles Escape key, click dismiss, focusin/focusout
 * ==============================================================================
 */

(function () {
  'use strict';

  // Section registries for each page
  const pageRegistries = {
    index: {
      '#section-profile': {
        num: '00',
        badge: 'BIO & OVERVIEW',
        tag: 'ABOUT MANAV',
        title: 'Profile & UI/UX Philosophy',
        desc: 'UI/UX Designer with 3.5 years experience designing scalable SaaS, FinTech, AI & enterprise software.',
        image: '/Images/profile/manav-portrait.png',
        ctaText: 'Jump to Profile',
        target: '/index.html#section-profile'
      },
      '#section-experience': {
        num: '01',
        badge: 'CAREER TIMELINE',
        tag: '3.5 YRS EXP',
        title: 'Work Experience & Roles',
        desc: 'Track record across full-time and part-time design roles crafting high-impact digital products.',
        image: '/Images/logo/index-hero-img.png',
        ctaText: 'View Work Roles',
        target: '/index.html#section-experience'
      },
      '#section-skills': {
        num: '02',
        badge: 'EXPERTISE',
        tag: 'CORE ARSENAL',
        title: 'Skills, Tools & Design Stack',
        desc: 'UX research, information architecture, Figma design systems, responsive UI and developer handoff.',
        image: '/Images/img-case-study/ui-foundations/ui-foundation.png',
        ctaText: 'Inspect Skill Matrix',
        target: '/index.html#section-skills'
      },
      '#section-projects': {
        num: '03',
        badge: 'SELECTED WORK',
        tag: '5 CASE STUDIES',
        title: 'Selected UX Case Studies',
        desc: '5 deep-dive production architectures: Ayushi Elevators, Canopy Paws, DKSS Legal, Manav A.I., & UI Foundations.',
        image: '/Images/img-case-study/ui-foundations/banner-2.png',
        ctaText: 'Explore Projects Page',
        target: '/projects.html'
      },
      '/projects.html': {
        num: '03',
        badge: 'SELECTED WORK',
        tag: '5 CASE STUDIES',
        title: 'Selected UX Case Studies',
        desc: '5 deep-dive production architectures: Ayushi Elevators, Canopy Paws, DKSS Legal, Manav A.I., & UI Foundations.',
        image: '/Images/img-case-study/ui-foundations/banner-2.png',
        ctaText: 'Explore Projects Page',
        target: '/projects.html'
      },
      '#section-education': {
        num: '04',
        badge: 'CREDENTIALS',
        tag: 'GOOGLE & IBM',
        title: 'Education & Certifications',
        desc: 'B.Tech Computer Science background paired with verified Google UI/UX & IBM enterprise certifications.',
        image: '/Images/Certifications/Google UX Design.jpeg',
        ctaText: 'View Certifications',
        target: '/certificates.html'
      },
      '/certificates.html': {
        num: '04',
        badge: 'CREDENTIALS',
        tag: 'GOOGLE & IBM',
        title: 'Education & Certifications',
        desc: 'B.Tech Computer Science background paired with verified Google UI/UX & IBM enterprise certifications.',
        image: '/Images/Certifications/Google UX Design.jpeg',
        ctaText: 'View Certifications',
        target: '/certificates.html'
      },
      '#section-contact': {
        num: '05',
        badge: 'DIRECT CONNECT',
        tag: 'AVAILABLE',
        title: 'Recommendations & Contact',
        desc: 'Client references, verified feedback, and direct contact channels to discuss design collaborations.',
        image: '/Images/Testimonials/shubham-dkss.jpg',
        ctaText: 'Get in Touch',
        target: '/index.html#section-contact'
      }
    },
    ayushi: {
      '#section-hero': {
        num: '01',
        badge: 'FULL OVERVIEW',
        tag: 'INDUSTRIAL B2B',
        title: 'Ayushi Elevators B2B Platform',
        desc: 'Interactive 3D configurator, cabin specs, and lead capture architecture with +210% lead surge.',
        image: '/Images/img-case-study/ayushi/services-page-design.png',
        ctaText: 'Jump to Overview',
        target: '#section-hero'
      },
      '#section-problem-outcome': {
        num: '02',
        badge: 'PROBLEM & OUTCOME',
        tag: 'CHALLENGE',
        title: 'Offline Fragmentation Bottleneck',
        desc: '45-minute manual quoting cycle, fragmented catalog sheets, and technical UX barriers.',
        image: '/Images/img-case-study/ayushi/ayushi-home-page.png',
        ctaText: 'Read Challenge',
        target: '#section-problem-outcome'
      },
      '#section-design-breakdown': {
        num: '03',
        badge: 'DESIGN SOLUTIONS',
        tag: 'WALKTHROUGH',
        title: 'Interactive 3D Cabin Configurator',
        desc: 'Step-by-step visual configuration workflow, material selectors, and instant PDF quotation.',
        image: '/Images/img-case-study/ayushi/services-page-design.png',
        ctaText: 'Explore Walkthrough',
        target: '#section-design-breakdown'
      },
      '#section-design-system': {
        num: '04',
        badge: 'DESIGN SYSTEM',
        tag: 'TOKENS',
        title: 'Industrial High-Contrast Tokens',
        desc: 'Industrial high-contrast typography, accessibility compliance (WCAG AAA), and reusable UI tokens.',
        image: '/Images/img-case-study/ayushi/nav.png',
        ctaText: 'Inspect Design System',
        target: '#section-design-system'
      },
      '#section-results': {
        num: '05',
        badge: 'RESULTS & IMPACT',
        tag: 'ROI',
        title: 'Quantitative Business Lift',
        desc: '+210% lead surge, quoting reduced from 45m to 3.2m, and verified leadership testimonials.',
        image: '/Images/img-case-study/ayushi/contact-ayushi.png',
        ctaText: 'See Verified Impact',
        target: '#section-results'
      }
    },
    canopy: {
      '#section-hero': {
        num: '01',
        badge: 'FULL OVERVIEW',
        tag: 'MOBILE APP',
        title: 'Canopy Paws Mobile UX',
        desc: 'On-demand dog walking ecosystem with live GPS tracking, telemetry, and community pack hub.',
        image: '/Images/img-case-study/Canopy-paws/canopy-paws-hero-showcase.png',
        ctaText: 'Jump to Overview',
        target: '#section-hero'
      },
      '#section-problem-outcome': {
        num: '02',
        badge: 'PROBLEM & OUTCOME',
        tag: 'SAFETY & TRUST',
        title: 'High Anxiety & Trust Deficit',
        desc: 'Resolving owner anxiety with unvetted strangers and walkers juggling reactive leashes.',
        image: '/Images/img-case-study/Canopy-paws/first-time-user-welcome-dashboard.png',
        ctaText: 'Read Challenge',
        target: '#section-problem-outcome'
      },
      '#section-design-breakdown': {
        num: '03',
        badge: 'DESIGN SOLUTIONS',
        tag: 'WALKTHROUGH',
        title: 'One-Handed Walk Command Center',
        desc: 'Live GPS route drawing, instant milestone tagging (pee/poo/hydration), and safety alerts.',
        image: '/Images/img-case-study/Canopy-paws/live_walk_tracker.png',
        ctaText: 'Explore Walkthrough',
        target: '#section-design-breakdown'
      },
      '#section-design-system': {
        num: '04',
        badge: 'DESIGN SYSTEM',
        tag: 'CANINE TOKENS',
        title: 'Outdoor Sunlight-Readable UI',
        desc: 'Outdoor sunlight-readable contrast, 48px touch targets, and calming botanical sage palette.',
        image: '/Images/img-case-study/Canopy-paws/community_feed.png',
        ctaText: 'Inspect Design System',
        target: '#section-design-system'
      },
      '#section-results': {
        num: '05',
        badge: 'RESULTS & IMPACT',
        tag: 'METRICS',
        title: 'Verified Performance ROI',
        desc: '99.2% GPS precision, 32+ custom mobile screens, and 4.9-star pet owner rating.',
        image: '/Images/img-case-study/Canopy-paws/walk_completed.png',
        ctaText: 'See Verified Impact',
        target: '#section-results'
      }
    },
    dsk: {
      '#section-hero': {
        num: '01',
        badge: 'FULL OVERVIEW',
        tag: 'LEGAL PORTAL',
        title: 'DKSS Legal Web Redesign',
        desc: 'Practice area matrix, senior attorney credentials, and high-trust consultation portal.',
        image: '/Images/img-case-study/dsk-legal/dsk-hero-section.png',
        ctaText: 'Jump to Overview',
        target: '#section-hero'
      },
      '#section-problem-outcome': {
        num: '02',
        badge: 'PROBLEM & OUTCOME',
        tag: 'HIGH-STAKES UX',
        title: 'Legacy Friction & Jargon',
        desc: 'Overcoming legacy legal jargon, low mobile inquiries, and slow partner discovery.',
        image: '/Images/img-case-study/dsk-legal/dsk-landing-page.png',
        ctaText: 'Read Challenge',
        target: '#section-problem-outcome'
      },
      '#section-design-breakdown': {
        num: '03',
        badge: 'DESIGN SOLUTIONS',
        tag: 'WALKTHROUGH',
        title: 'Practice Area Matrix & Handoff',
        desc: 'Case-matched attorney matching, secure consultation intake, and credential verification.',
        image: '/Images/img-case-study/dsk-legal/dsk-practice-main.png',
        ctaText: 'Explore Walkthrough',
        target: '#section-design-breakdown'
      },
      '#section-design-system': {
        num: '04',
        badge: 'DESIGN SYSTEM',
        tag: 'TRUST PALETTE',
        title: 'Authoritative Enterprise Tokens',
        desc: 'Deep navy and warm ivory palette, authoritative typography, and encrypted UI badges.',
        image: '/Images/img-case-study/dsk-legal/dsk-about-section.png',
        ctaText: 'Inspect Design System',
        target: '#section-design-system'
      },
      '#section-results': {
        num: '05',
        badge: 'RESULTS & IMPACT',
        tag: 'CLIENT LIFT',
        title: 'Verified Engagement Growth',
        desc: '+185% retained client inquiries, 68% mobile engagement lift, and partner endorsement.',
        image: '/Images/img-case-study/dsk-legal/dsk-contact-page.png',
        ctaText: 'See Verified Impact',
        target: '#section-results'
      }
    },
    manavAi: {
      '#section-hero': {
        num: '01',
        badge: 'FULL OVERVIEW',
        tag: 'LOCAL AI',
        title: 'Manav A.I. Private Assistant',
        desc: '100% on-device private conversational LLM workstation with zero cloud telemetry.',
        image: '/Images/img-case-study/manav-ai/hero-imag.png',
        ctaText: 'Jump to Overview',
        target: '#section-hero'
      },
      '#section-problem-outcome': {
        num: '02',
        badge: 'PROBLEM & OUTCOME',
        tag: 'PRIVACY RISK',
        title: 'Cloud Leakage & Latency Barriers',
        desc: 'Eliminating enterprise IP leakage and latency by hosting local weights on personal silicon.',
        image: '/Images/img-case-study/manav-ai/home-screen.png',
        ctaText: 'Read Challenge',
        target: '#section-problem-outcome'
      },
      '#section-design-breakdown': {
        num: '03',
        badge: 'DESIGN SOLUTIONS',
        tag: 'WALKTHROUGH',
        title: 'Air-Gapped Neural Workspace',
        desc: 'Live model switcher (Llama 3 / Mistral), local vector memory, and streaming code sandbox.',
        image: '/Images/img-case-study/manav-ai/chat-1.png',
        ctaText: 'Explore Walkthrough',
        target: '#section-design-breakdown'
      },
      '#section-design-system': {
        num: '04',
        badge: 'DESIGN SYSTEM',
        tag: 'DARK NEURAL',
        title: 'Dark Terminal Aesthetic & Tokens',
        desc: 'Obsidian dark workspace, monospace telemetry readouts, and token-streaming indicators.',
        image: '/Images/img-case-study/manav-ai/model-seting.png',
        ctaText: 'Inspect Design System',
        target: '#section-design-system'
      },
      '#section-results': {
        num: '05',
        badge: 'RESULTS & IMPACT',
        tag: 'PERFORMANCE',
        title: 'Local Silicon Adoption',
        desc: 'Zero cloud egress, 120ms token latency, and 100% private developer adoption.',
        image: '/Images/img-case-study/manav-ai/coding-exp.png',
        ctaText: 'See Verified Impact',
        target: '#section-results'
      }
    },
    uiFoundations: {
      '#section-hero': {
        num: '01',
        badge: 'FULL OVERVIEW',
        tag: 'DESIGN SYSTEM',
        title: 'UI Foundations System',
        desc: 'Scalable multi-brand design tokens, atomic components, and Figma-to-code synchronizer.',
        image: '/Images/img-case-study/ui-foundations/ui-case-banner.png',
        ctaText: 'Jump to Overview',
        target: '#section-hero'
      },
      '#section-problem-outcome': {
        num: '02',
        badge: 'PROBLEM & OUTCOME',
        tag: 'DESIGN DEBT',
        title: 'Component Sprawl & Divergence',
        desc: 'Eliminating inconsistent brand colors, rogue CSS variables, and slow sprint handoffs.',
        image: '/Images/img-case-study/ui-foundations/ui-foundation.png',
        ctaText: 'Read Challenge',
        target: '#section-problem-outcome'
      },
      '#section-design-breakdown': {
        num: '03',
        badge: 'DESIGN SOLUTIONS',
        tag: 'WALKTHROUGH',
        title: '3-Tier Token Architecture',
        desc: 'Global primitive tokens, semantic alias tokens, and component-scoped variables.',
        image: '/Images/img-case-study/ui-foundations/banner-2.png',
        ctaText: 'Explore Walkthrough',
        target: '#section-design-breakdown'
      },
      '#section-design-system': {
        num: '04',
        badge: 'DESIGN SYSTEM',
        tag: 'ATOMIC CORE',
        title: 'Universal Token Synchronizer',
        desc: 'WCAG AAA accessible contrast formulas, 8pt spatial grid, and interactive Figma library.',
        image: '/Images/img-case-study/ui-foundations/ui-foundation.png',
        ctaText: 'Inspect Design System',
        target: '#section-design-system'
      },
      '#section-results': {
        num: '05',
        badge: 'RESULTS & IMPACT',
        tag: 'VELOCITY',
        title: 'Engineering & Design Velocity',
        desc: '4x faster UI delivery, 100% design-to-dev token parity, and zero regression handoffs.',
        image: '/Images/img-case-study/ui-foundations/ui-case-banner.png',
        ctaText: 'See Verified Impact',
        target: '#section-results'
      }
    },
    projects: {
      '#proj-ayushi': {
        num: '01',
        badge: 'B2B CPQ',
        tag: 'ELEVATORS',
        title: 'Ayushi Elevators Platform',
        desc: 'Interactive 3D configurator, cabin specs, and lead capture architecture with +210% lead surge.',
        image: '/Images/img-case-study/ayushi/services-page-design.png',
        ctaText: 'View Case Study',
        target: '/case-study/ayushi-elevators.html'
      },
      '#proj-canopy': {
        num: '02',
        badge: 'MOBILE UX',
        tag: 'GEOLOCATION',
        title: 'Canopy Paws Mobile App',
        desc: 'Real-time GPS tracker, pet safety telemetry, and high-contrast mobile design system.',
        image: '/Images/img-case-study/Canopy-paws/canopy-paws-hero-showcase.png',
        ctaText: 'View Case Study',
        target: '/case-study/canopy-paws.html'
      },
      '#proj-dsk': {
        num: '03',
        badge: 'LEGALTECH',
        tag: 'PORTAL',
        title: 'DKSS Legal Practice Hub',
        desc: 'B2B client portal, automated consultation booking, and high-trust accessibility compliance.',
        image: '/Images/img-case-study/dsk-legal/dsk-hero-section.png',
        ctaText: 'View Case Study',
        target: '/case-study/dsk-legal.html'
      },
      '#proj-manav-ai': {
        num: '04',
        badge: 'LOCAL AI',
        tag: 'PRIVATE ASSISTANT',
        title: 'Manav A.I. System Interface',
        desc: 'Local-first private AI assistant, hardware telemetry monitors, and sub-100ms response UX.',
        image: '/Images/img-case-study/manav-ai/hero-imag.png',
        ctaText: 'View Case Study',
        target: '/case-study/manav-ai.html'
      },
      '#proj-ui-foundations': {
        num: '05',
        badge: 'TOKENS',
        tag: 'DESIGN SYSTEM',
        title: 'UI Foundations Design System',
        desc: '3-tier design token architecture, cross-platform components, and 4x delivery velocity.',
        image: '/Images/img-case-study/ui-foundations/ui-foundation.png',
        ctaText: 'View Case Study',
        target: '/case-study/ui-foundations.html'
      }
    },
    certificates: {
      '#cert-bundle-ux': {
        num: '01',
        badge: 'GOOGLE SPECIALIZATION',
        tag: '7 COURSES',
        title: 'Google UX Design Professional',
        desc: 'Rigorous 7-course specialization covering design thinking, user research, wireframes, Figma, and usability.',
        image: '/Images/Certifications/Google UX Design.jpeg',
        ctaText: 'Inspect UX Credential',
        target: '#cert-bundle-ux'
      },
      '#cert-bundle-support': {
        num: '02',
        badge: 'GOOGLE SPECIALIZATION',
        tag: '5 COURSES',
        title: 'Google IT Support Professional',
        desc: 'Networking, operating systems, system administration, and enterprise security fundamentals.',
        image: '/Images/Certifications/Google IT Support.jpeg',
        ctaText: 'Inspect IT Credential',
        target: '#cert-bundle-support'
      },
      '#cert-bundle-ibm': {
        num: '03',
        badge: 'IBM SPECIALIZATION',
        tag: 'DESIGN THINKING',
        title: 'IBM Full-Stack & React',
        desc: 'Front-end web development with React, microservices, cloud applications, and IBM design thinking.',
        image: '/Images/Certifications/IBM Full Stack.png',
        ctaText: 'Inspect IBM Credential',
        target: '#cert-bundle-ibm'
      },
      '#cert-bundle-python': {
        num: '04',
        badge: 'GOOGLE SPECIALIZATION',
        tag: '6 COURSES',
        title: 'Google IT Automation with Python',
        desc: 'Python scripting, Git/GitHub version control, OS interaction, and configuration management.',
        image: '/Images/Certifications/google IT Automation with python.png',
        ctaText: 'Inspect Python Credential',
        target: '#cert-bundle-python'
      },
      '#cert-bundle-ai': {
        num: '05',
        badge: 'GOOGLE AI & CLOUD',
        tag: 'AI ESSENTIALS',
        title: 'Google AI Essentials & Cloud',
        desc: 'Prompt engineering, generative AI workflows, cloud computing fundamentals, and responsible AI.',
        image: '/Images/Certifications/Google AI Essensials.png',
        ctaText: 'Inspect AI Credential',
        target: '#cert-bundle-ai'
      },
      '#academic-degrees': {
        num: '06',
        badge: 'ACADEMIC DEGREES',
        tag: 'B.TECH CSE',
        title: 'Formal Engineering Degrees',
        desc: 'Bachelor of Technology (B.Tech CSE) from Monad University & Diploma in Engineering from BTEUP.',
        image: '/Images/about-ed/monad-eu.png',
        ctaText: 'View Academic Degrees',
        target: '#academic-degrees'
      }
    }
  };

  function getCurrentRegistry() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.includes('ayushi')) return pageRegistries.ayushi;
    if (path.includes('canopy')) return pageRegistries.canopy;
    if (path.includes('dsk')) return pageRegistries.dsk;
    if (path.includes('manav-ai')) return pageRegistries.manavAi;
    if (path.includes('ui-foundations')) return pageRegistries.uiFoundations;
    if (path.includes('projects')) return pageRegistries.projects;
    if (path.includes('certificat')) return pageRegistries.certificates;
    return pageRegistries.index;
  }

  function initHovercard() {
    // Only mount on screens where fixed sidebar is visible (>= 992px)
    if (window.innerWidth < 992) return;

    const navLinks = document.querySelectorAll('#sidebar-nav .cs-nav-link');
    if (!navLinks.length) return;

    const registry = getCurrentRegistry();

    // Pre-cache preview images in memory for frame-1 instant rendering
    Object.values(registry).forEach(item => {
      if (item.image) {
        const pre = new Image();
        pre.src = item.image;
      }
    });

    // Create or locate the single floating hovercard element in DOM
    let card = document.getElementById('cs-nav-hovercard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'cs-nav-hovercard';
      card.setAttribute('role', 'tooltip');
      card.setAttribute('aria-hidden', 'true');
      card.innerHTML = `
        <div class="cs-hovercard-media">
          <img src="" alt="Section Preview" class="cs-hovercard-img" decoding="async" />
          <span class="cs-hovercard-tag-pill" id="cs-hovercard-tag">SECTION</span>
        </div>
        <div class="cs-hovercard-body">
          <div class="cs-hovercard-meta-row">
            <span class="cs-hovercard-num" id="cs-hovercard-num">00</span>
            <span class="cs-hovercard-badge" id="cs-hovercard-badge">BIO</span>
          </div>
          <h4 class="cs-hovercard-title" id="cs-hovercard-title">Section Title</h4>
          <p class="cs-hovercard-desc" id="cs-hovercard-desc">Section Description</p>
          <a href="#" class="cs-hovercard-btn" id="cs-hovercard-cta">
            <span id="cs-hovercard-btn-text">Explore Section</span>
            <i class="bi bi-arrow-right"></i>
          </a>
        </div>
      `;
      document.body.appendChild(card);
    }

    const imgEl = card.querySelector('.cs-hovercard-img');
    const tagEl = card.querySelector('#cs-hovercard-tag');
    const numEl = card.querySelector('#cs-hovercard-num');
    const badgeEl = card.querySelector('#cs-hovercard-badge');
    const titleEl = card.querySelector('#cs-hovercard-title');
    const descEl = card.querySelector('#cs-hovercard-desc');
    const ctaEl = card.querySelector('#cs-hovercard-cta');
    const btnTextEl = card.querySelector('#cs-hovercard-btn-text');

    let hideTimer = null;
    let activeLink = null;

    function showCardForLink(link) {
      if (window.innerWidth < 992) return;

      const rawHref = link.getAttribute('href') || '';
      const hash = rawHref.includes('#') ? '#' + rawHref.split('#')[1] : rawHref;
      const data = registry[rawHref] || registry[hash] || pageRegistries.index[rawHref] || pageRegistries.index[hash];
      if (!data) return;

      activeLink = link;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }

      // Populate content
      imgEl.src = data.image;
      imgEl.alt = data.title;
      tagEl.textContent = data.tag;
      numEl.textContent = data.num;
      badgeEl.textContent = data.badge;
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;
      btnTextEl.textContent = data.ctaText;
      ctaEl.setAttribute('href', data.target);

      // Position card adjacent to sidebar link
      const linkRect = link.getBoundingClientRect();
      const sidebar = document.querySelector('.cs-sidebar');
      const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : { right: 360 };

      const cardHeight = card.offsetHeight || 315;
      const viewportH = window.innerHeight;

      // Position horizontally: right of sidebar + 14px gap
      const leftPos = Math.round(sidebarRect.right + 14);

      // Position vertically: align center with link, clamped within viewport bounds
      const linkCenterY = linkRect.top + (linkRect.height / 2);
      let topPos = Math.round(linkCenterY - (cardHeight / 2));

      // Viewport safety margin (topbar height 72px + 12px, bottom 16px)
      const minTop = 84;
      const maxTop = viewportH - cardHeight - 16;
      topPos = Math.max(minTop, Math.min(topPos, maxTop));

      // Calculate arrow indicator Y relative to card
      const arrowRelY = Math.round(Math.max(24, Math.min(linkCenterY - topPos, cardHeight - 24)));
      card.style.setProperty('--hovercard-arrow-y', `${arrowRelY}px`);

      card.style.left = `${leftPos}px`;
      card.style.top = `${topPos}px`;

      card.classList.add('is-active');
      card.setAttribute('aria-hidden', 'false');
    }

    function scheduleHideCard() {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        card.classList.remove('is-active');
        card.setAttribute('aria-hidden', 'true');
        activeLink = null;
      }, 250);
    }

    // Bind link events
    navLinks.forEach(link => {
      link.addEventListener('mouseenter', () => showCardForLink(link));
      link.addEventListener('mouseleave', scheduleHideCard);
      link.addEventListener('focus', () => showCardForLink(link));
      link.addEventListener('blur', scheduleHideCard);

      // Close when clicking link
      link.addEventListener('click', () => {
        card.classList.remove('is-active');
        card.setAttribute('aria-hidden', 'true');
      });
    });

    // Keep card alive when cursor enters it (safe transit)
    card.addEventListener('mouseenter', () => {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    });

    card.addEventListener('mouseleave', scheduleHideCard);

    // Dismiss on clicking CTA
    ctaEl.addEventListener('click', () => {
      card.classList.remove('is-active');
      card.setAttribute('aria-hidden', 'true');
    });

    // Global keyboard accessibility: dismiss on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && card.classList.contains('is-active')) {
        card.classList.remove('is-active');
        card.setAttribute('aria-hidden', 'true');
        if (activeLink) activeLink.focus();
      }
    });

    // Dismiss on window resize
    window.addEventListener('resize', () => {
      if (window.innerWidth < 992) {
        card.classList.remove('is-active');
      }
    }, { passive: true });

    // Auto-hover support for testing & preview via ?autohover=... query param
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const autoHover = urlParams.get('autohover');
      if (autoHover) {
        const trigger = () => {
          const targetLink = document.querySelector(`#sidebar-nav .cs-nav-link[href="#${autoHover}"]`);
          if (targetLink) showCardForLink(targetLink);
        };
        if (document.body && document.body.classList.contains('preloader-active')) {
          window.addEventListener('preloaderDismissed', () => {
            setTimeout(trigger, 1400);
          }, { once: true });
        } else {
          setTimeout(trigger, 500);
        }
      }
    } catch {
      // Hovercard is an optional enhancement; keep the page working without it.
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHovercard);
  } else {
    initHovercard();
  }
})();
