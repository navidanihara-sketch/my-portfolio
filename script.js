'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initMobileMenu();
  initPageRouter();
  initCodePreviewTabs();
  initCardSpotlight();
  initCategoryFilter('[data-skill-filter]', '[data-skill-card]');
  initCategoryFilter('[data-project-filter]', '[data-project-card]');
  initProjectModal();
  initCopyEmail();
  initContactForm();
});

/* --------------------------------------------------------------------------
   Footer Year
   -------------------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* --------------------------------------------------------------------------
   Mobile Menu Drawer
   -------------------------------------------------------------------------- */
let closeMobileMenuFn = () => {};

function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  if (!menuBtn || !mobileMenu) return;

  const setMenuState = (isOpen) => {
    mobileMenu.classList.toggle('hidden', !isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', isOpen);
      iconClose.classList.toggle('hidden', !isOpen);
    }
  };

  closeMobileMenuFn = () => setMenuState(false);

  menuBtn.addEventListener('click', () => {
    const isCurrentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isCurrentlyOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
      menuBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
   Multi-Page Tabbed Router (Hash-Synced, No Long Vertical Scrolling)
   -------------------------------------------------------------------------- */
const PAGE_TITLES = {
  home: 'Navida Nihara — IT Undergraduate & Developer',
  about: 'About Me — Navida Nihara',
  skills: 'Skills & Stack — Navida Nihara',
  projects: 'Projects — Navida Nihara',
  contact: 'Contact — Navida Nihara',
};

function revealPageElements(pageSection) {
  const revealEls = pageSection.querySelectorAll('[data-reveal]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  revealEls.forEach((el) => {
    if (prefersReducedMotion) {
      el.classList.add('revealed');
      return;
    }
    el.classList.remove('revealed');
    const delay = Number(el.getAttribute('data-reveal-delay') || 0);
    requestAnimationFrame(() => {
      setTimeout(() => {
        el.classList.add('revealed');
      }, delay);
    });
  });
}

function initPageRouter() {
  const pages = Array.from(document.querySelectorAll('section[data-page]'));
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const routeLinks = Array.from(document.querySelectorAll('[data-nav-link], [data-route-link]'));
  const validPages = new Set(pages.map((p) => p.getAttribute('data-page')));

  if (!pages.length) return;

  const getRouteFromHash = () => {
    const raw = window.location.hash.replace(/^#/, '').toLowerCase();
    return validPages.has(raw) ? raw : 'home';
  };

  const showPage = (pageName, { updateHash = false } = {}) => {
    const target = validPages.has(pageName) ? pageName : 'home';

    pages.forEach((section) => {
      const isTarget = section.getAttribute('data-page') === target;
      section.classList.toggle('hidden', !isTarget);
      section.classList.toggle('active', isTarget);
      if (isTarget) {
        revealPageElements(section);
      }
    });

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-link') === target;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (PAGE_TITLES[target]) {
      document.title = PAGE_TITLES[target];
    }

    if (updateHash && window.location.hash !== `#${target}`) {
      history.pushState(null, '', `#${target}`);
    }

    closeMobileMenuFn();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  routeLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = link.getAttribute('data-nav-link') || link.getAttribute('data-route-link');
      if (!target || !validPages.has(target)) return;
      event.preventDefault();
      showPage(target, { updateHash: true });
    });
  });

  window.addEventListener('hashchange', () => {
    showPage(getRouteFromHash(), { updateHash: false });
  });

  // Initialize active view from URL hash (defaults to #home)
  const initialRoute = getRouteFromHash();
  showPage(initialRoute, { updateHash: Boolean(window.location.hash) });
}

/* --------------------------------------------------------------------------
   Hero Interactive Code Preview Tabs
   -------------------------------------------------------------------------- */
function initCodePreviewTabs() {
  const tabButtons = document.querySelectorAll('[data-code-tab]');
  const statusLabel = document.getElementById('code-status-label');
  const statusMap = {
    java: 'Spring Boot 3 \u2022 Property Listings API',
    sql: 'PostgreSQL 16 \u2022 Indexed Listings Schema',
    arduino: 'Arduino C++ \u2022 Autonomous Tracking',
  };

  if (!tabButtons.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-code-tab');

      tabButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      document.querySelectorAll('.code-panel').forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `code-preview-${target}`);
      });

      if (statusLabel && statusMap[target]) {
        statusLabel.textContent = statusMap[target];
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Mouse-Tracking Spotlight Glow on Cards
   -------------------------------------------------------------------------- */
function initCardSpotlight() {
  const cards = document.querySelectorAll('.spotlight-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   Reusable Category Filter (Skills & Projects)
   -------------------------------------------------------------------------- */
function initCategoryFilter(buttonSelector, cardSelector) {
  const filterButtons = document.querySelectorAll(buttonSelector);
  const cards = document.querySelectorAll(cardSelector);
  const attrName = buttonSelector.replace(/[\[\]]/g, '');

  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute(attrName);

      filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));

      cards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const matches = selected === 'all' || categories.includes(selected);
        card.classList.toggle('is-filtered-out', !matches);
        if (matches) {
          card.classList.add('revealed');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Project Architecture Details Modal
   -------------------------------------------------------------------------- */
const PROJECT_DETAILS = {
  realestate: {
    category: 'Full-Stack CRUD Web Application',
    title: 'Real Estate Property Listings Portal',
    summary:
      'A full-stack CRUD web application built with Java Spring Boot and PostgreSQL enabling users to create, browse, filter, update, and manage real estate property listings seamlessly.',
    highlights: [
      'RESTful Spring Boot controller and service layers handle full Create, Read, Update, and Delete workflows with DTO validation.',
      'Spring Data JPA and PostgreSQL persist property records with indexed location and price columns for fast filtering.',
      'Clean relational schema enforces listing integrity, pricing constraints, and availability status.',
      'Responsive HTML/CSS & JavaScript frontend delivers intuitive property cards, search filtering, and listing management forms.',
    ],
    stack: ['Java', 'Spring Boot', 'Spring Data JPA', 'PostgreSQL', 'HTML/CSS', 'JavaScript'],
  },
  airdefense: {
    category: 'Embedded Hardware Prototype • Top 15 in Module',
    title: 'Arduino Air Defense & Autonomous Object Tracking System',
    summary:
      'An embedded hardware prototype ranked in the Top 15 of the SLIIT module, engineered to scan airspace sectors, detect approaching targets, and autonomously track moving objects in real time.',
    highlights: [
      'Recognized in the Top 15 projects in the module for reliable hardware-software integration and real-time tracking accuracy.',
      'Arduino microcontroller coordinates continuous ultrasonic radar sweeps across a servo-driven scanning arc.',
      'Autonomous target-lock algorithm calculates angle and distance thresholds to follow detected objects smoothly.',
      'Hardware alert indicators (buzzer/LED status feedback) and serial telemetry output report range and bearing live.',
    ],
    stack: ['Arduino', 'Embedded C++', 'Ultrasonic Sensor', 'Servo Gimbal', 'Autonomous Tracking'],
  },
};

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const panel = document.getElementById('project-modal-panel');
  const closeBtn = document.getElementById('modal-close-btn');
  const doneBtn = document.getElementById('modal-done-btn');
  const categoryEl = document.getElementById('modal-category');
  const titleEl = document.getElementById('modal-title');
  const summaryEl = document.getElementById('modal-summary');
  const highlightsEl = document.getElementById('modal-highlights');
  const stackEl = document.getElementById('modal-stack');

  if (!modal || !panel) return;

  let lastTriggerBtn = null;

  const openModal = (projectId, triggerBtn) => {
    const data = PROJECT_DETAILS[projectId];
    if (!data) return;

    lastTriggerBtn = triggerBtn;
    categoryEl.textContent = data.category;
    titleEl.textContent = data.title;
    summaryEl.textContent = data.summary;

    highlightsEl.innerHTML = '';
    data.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5';
      li.innerHTML = `
        <span class="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true"></span>
        <span></span>
      `;
      li.querySelector('span:last-child').textContent = item;
      highlightsEl.appendChild(li);
    });

    stackEl.innerHTML = '';
    data.stack.forEach((tech) => {
      const tag = document.createElement('span');
      tag.className = 'tech-tag';
      tag.textContent = tech;
      stackEl.appendChild(tag);
    });

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');

    requestAnimationFrame(() => {
      panel.classList.remove('scale-95', 'opacity-0');
      panel.classList.add('scale-100', 'opacity-100');
    });

    closeBtn.focus();
  };

  const closeModal = () => {
    panel.classList.remove('scale-100', 'opacity-100');
    panel.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
      if (lastTriggerBtn) lastTriggerBtn.focus();
    }, 180);
  };

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-open-modal'), btn);
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  doneBtn?.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   Copy Email & Toast Notification
   -------------------------------------------------------------------------- */
let toastTimeoutId = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-3');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-3');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2600);
}

function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const emailEl = document.getElementById('contact-email-text');
  if (!copyBtn || !emailEl) return;

  copyBtn.addEventListener('click', async () => {
    const email = emailEl.textContent.trim();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      copyBtn.textContent = 'Copied!';
      showToast(`Copied ${email} to clipboard`);
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 2000);
    } catch {
      showToast('Unable to copy automatically — please copy manually');
    }
  });
}

/* --------------------------------------------------------------------------
   Contact Form Validation & Feedback
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  if (!form || !feedback || !submitBtn) return;

  const setFeedback = (text, type) => {
    feedback.textContent = text;
    feedback.className = 'text-sm min-h-[1.25rem]';
    if (type === 'error') {
      feedback.classList.add('text-rose-400');
    } else if (type === 'success') {
      feedback.classList.add('text-emerald-400');
    } else {
      feedback.classList.add('text-slate-400');
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !subject || !message) {
      setFeedback('Please fill out all fields before sending.', 'error');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      setFeedback('Please enter a valid email address.', 'error');
      form.email.focus();
      return;
    }

    submitBtn.disabled = true;
    setFeedback('Sending message...', 'info');

    // Simulated async submission for static portfolio
    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      setFeedback('Message received! Thanks for reaching out.', 'success');
      showToast('Message sent successfully');
    }, 550);
  });
}
