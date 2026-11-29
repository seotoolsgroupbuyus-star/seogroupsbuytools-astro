// SEO Group Buy Tools — Main JS
(function () {
  'use strict';

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navMenu.classList.toggle('open');
      navToggle.classList.toggle('active');
      this.setAttribute('aria-expanded', navMenu.classList.contains('open'));
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 900) {
          navMenu.classList.remove('open');
          navToggle.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Header scroll effect
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Scroll reveal — cards only (never hide whole sections)
  const revealElements = document.querySelectorAll(
    '.cat-card, .tool-card, .feature-card, .pricing-card'
  );

  if ('IntersectionObserver' in window && revealElements.length) {
    document.documentElement.classList.add('js-reveal');

    revealElements.forEach(function (el) {
      el.classList.add('reveal');
    });

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 0px 0px' });

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  // Category filter on homepage tools grid
  const catButtons = document.querySelectorAll('.hero-cat-filter button');
  const toolCards = document.querySelectorAll('.js-resource-card');
  if (catButtons.length && toolCards.length) {
    catButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        catButtons.forEach(function (b) {
          b.parentElement.classList.remove('active');
        });
        btn.parentElement.classList.add('active');
        const cat = btn.querySelector('.cat-name')?.textContent?.trim().toLowerCase() || 'all';
        toolCards.forEach(function (card) {
          if (cat === 'all tools' || cat === 'all') {
            card.classList.remove('is-hidden');
          } else {
            const tags = (card.getAttribute('data-tags') || '').toLowerCase();
            card.classList.toggle('is-hidden', !tags.includes(cat));
          }
        });
      });
    });
  }

  // Article table of contents from section headings (skip on homepage guide)
  const mainContent = document.querySelector('.main-content.content-article');
  if (mainContent && !mainContent.classList.contains('content-article--plain')) {
    const headings = mainContent.querySelectorAll('.content-section > h2');
    if (headings.length >= 3) {
      const toc = document.createElement('nav');
      toc.className = 'article-toc';
      toc.setAttribute('aria-label', 'On this page');

      const title = document.createElement('div');
      title.className = 'article-toc__title';
      title.textContent = 'On this page';
      toc.appendChild(title);

      const ol = document.createElement('ol');
      headings.forEach(function (h2, index) {
        const section = h2.closest('.content-section');
        let id = section && section.id;
        if (!id) {
          id = 'section-' + (index + 1);
          if (section) section.id = id;
        }
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#' + id;
        a.textContent = h2.textContent.replace(/^\d+\s*/, '').trim();
        li.appendChild(a);
        ol.appendChild(li);
      });
      toc.appendChild(ol);
      mainContent.insertBefore(toc, mainContent.firstChild);
    }
  }

  // Curated catalog filtering (Homepage & /tools/)
  const catalogRoot = document.querySelector('[data-curated-catalog]');
  if (catalogRoot) {
    const cards = Array.from(catalogRoot.querySelectorAll('[data-catalog-card]'));
    const searchInput = catalogRoot.querySelector('[data-catalog-search]');
    const planSelect = catalogRoot.querySelector('[data-catalog-plan]');
    const catTabs = Array.from(catalogRoot.querySelectorAll('[data-catalog-cat]'));
    const toggleBtn = catalogRoot.querySelector('[data-catalog-toggle]');
    const emptyMsg = catalogRoot.querySelector('[data-catalog-empty]');
    const resetBtn = catalogRoot.querySelector('[data-catalog-reset]');

    let activeCat = 'all';
    let activePlan = 'all';
    let query = '';
    let expanded = window.location.pathname.indexOf('/tools/') === 0;

    function applyCatalogFilter() {
      const hasActiveFilter = Boolean(query || activeCat !== 'all' || activePlan !== 'all');
      let visibleCount = 0;

      cards.forEach(function (card) {
        const isFlagship = card.getAttribute('data-flagship') === 'true';
        const cardCat = card.getAttribute('data-category') || '';
        const cardPlan = card.getAttribute('data-plan') || '';
        const cardName = card.getAttribute('data-name') || '';

        const matchCat = activeCat === 'all' || cardCat === activeCat;
        const matchPlan =
          activePlan === 'all' ||
          (activePlan === 'budget' && cardPlan === 'budget') ||
          (activePlan === 'pro' && (cardPlan === 'budget' || cardPlan === 'pro')) ||
          activePlan === 'agency';
        const matchQuery = !query || cardName.indexOf(query) !== -1;
        const matchFlagship = expanded || hasActiveFilter || isFlagship;

        const show = matchCat && matchPlan && matchQuery && matchFlagship;
        card.hidden = !show;
        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
      if (toggleBtn) {
        toggleBtn.hidden = hasActiveFilter;
        toggleBtn.setAttribute('data-expanded', expanded ? 'true' : 'false');
        toggleBtn.textContent = expanded ? 'Show 12 Flagship Tools' : 'Show All ' + cards.length + ' Tools';
      }
    }

    catTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        catTabs.forEach(function (t) {
          t.classList.remove('is-active');
        });
        tab.classList.add('is-active');
        activeCat = tab.getAttribute('data-catalog-cat') || 'all';
        applyCatalogFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        query = searchInput.value.toLowerCase().trim();
        applyCatalogFilter();
      });
    }

    if (planSelect) {
      planSelect.addEventListener('change', function () {
        activePlan = planSelect.value || 'all';
        applyCatalogFilter();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        expanded = !expanded;
        applyCatalogFilter();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCat = 'all';
        activePlan = 'all';
        query = '';
        if (searchInput) searchInput.value = '';
        if (planSelect) planSelect.value = 'all';
        catTabs.forEach(function (t, idx) {
          t.classList.toggle('is-active', idx === 0);
        });
        applyCatalogFilter();
      });
    }

    applyCatalogFilter();
  }

  // Product / Tool page 2-column buy-box variant switcher & mobile sticky buy bar
  const buyBox = document.querySelector('[data-pdp-buybox]');
  if (buyBox) {
    const variantBtns = Array.from(buyBox.querySelectorAll('[data-pdp-variant]'));
    const priceEl = buyBox.querySelector('[data-pdp-price]');
    const periodEl = buyBox.querySelector('[data-pdp-period]');
    const dailyEl = buyBox.querySelector('[data-pdp-daily]');
    const ctaEl = buyBox.querySelector('[data-pdp-cta]');
    const mobileBar = document.querySelector('[data-mobile-buy-bar]');
    const mobilePrice = mobileBar ? mobileBar.querySelector('[data-mobile-price]') : null;
    const mobileCta = mobileBar ? mobileBar.querySelector('[data-mobile-cta]') : null;

    variantBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        variantBtns.forEach(function (b) {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');

        const price = btn.getAttribute('data-price') || '$5';
        const period = btn.getAttribute('data-period') || '/mo';
        const daily = btn.getAttribute('data-daily') || '';
        const note = btn.getAttribute('data-note') || '';
        const cta = btn.getAttribute('data-cta') || 'Buy Now';
        const url = btn.getAttribute('data-url') || '#';

        if (priceEl) priceEl.textContent = price;
        if (periodEl) periodEl.textContent = period;
        if (dailyEl) {
          dailyEl.textContent = daily + (note ? ' · ' + note : '');
        }
        if (ctaEl) {
          ctaEl.textContent = cta;
          ctaEl.setAttribute('href', url);
        }
        if (mobilePrice) mobilePrice.textContent = price + period;
        if (mobileCta) {
          mobileCta.textContent = cta;
          mobileCta.setAttribute('href', url);
        }
      });
    });
  }

  // Homepage 3-step guide scroll entrance; content is always visible if JS
  // is disabled, IntersectionObserver is unavailable, or motion is reduced.
  const processSection = document.getElementById('how-group-buy-works');
  if (processSection && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const parts = processSection.querySelectorAll(
      '.sgbt-hiw__heading, .sgbt-hiw__step, .sgbt-hiw__actions'
    );
    const observer = new IntersectionObserver(function (entries, activeObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-hiw--visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 40px 0px' });
    parts.forEach(function (part) { observer.observe(part); });
    processSection.classList.add('sgbt-hiw--motion');
  }


  // Approved price comparison: one-time scroll entrance without concealing
  // table content when JavaScript, observers or reduced-motion handling fail.
  const comparisonSection = document.getElementById('official-subscription-comparison');
  if (comparisonSection && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const comparisonParts = comparisonSection.querySelectorAll(
      '.sgbt-pricecmp__heading, .sgbt-pricecmp__table-scroll, .sgbt-pricecmp__bottom'
    );
    const comparisonObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-pricecmp--visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 70px 0px' });
    comparisonParts.forEach(function (part) { comparisonObserver.observe(part); });
    comparisonSection.classList.add('sgbt-pricecmp--motion');
  }


  // Task finder: progressive-enhancement reveal, always readable without JS.
  const taskPicker = document.getElementById('which-tool-for-which-job');
  if (taskPicker && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pickerParts = taskPicker.querySelectorAll(
      '.sgbt-picker__heading, .sgbt-picker__table-wrap, .sgbt-picker__footer'
    );
    const pickerObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-picker--visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 70px 0px' });
    pickerParts.forEach(function (part) { pickerObserver.observe(part); });
    taskPicker.classList.add('sgbt-picker--motion');
  }

})();

