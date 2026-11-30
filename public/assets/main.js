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

  // Cards remain visible immediately; do not gate page content on scroll observers.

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

  // No automatic 'On this page' menu: product pages keep their editorial sections and FAQs without duplicate navigation.

  // Event delegation works even when pricing cards are rendered after this script.
  // A single handler prevents double-toggle and handles all six cards consistently.
  document.addEventListener('click', function(event) {
    const button = event.target.closest('[data-plan-show-tools], [data-plan-show-front]');
    if (!button) return;
    const card = button.closest('[data-plan-flip]');
    if (!card) return;
    event.preventDefault();
    const open = button.hasAttribute('data-plan-show-tools');
    const front = card.querySelector('.sgbt-pricing__front');
    const back = card.querySelector('.sgbt-pricing__back');
    const toggle = card.querySelector('[data-plan-show-tools]');
    const returnButton = card.querySelector('[data-plan-show-front]');
    if (!front || !back || !toggle || !returnButton) return;
    card.classList.toggle('is-flipped', open);
    toggle.setAttribute('aria-expanded', String(open));
    front.setAttribute('aria-hidden', String(open));
    back.setAttribute('aria-hidden', String(!open));
    if ('inert' in front) front.inert = open;
    if ('inert' in back) back.inert = !open;
    (open ? returnButton : toggle).focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape') return;
    const card = event.target.closest('[data-plan-flip].is-flipped');
    if (!card) return;
    const returnButton = card.querySelector('[data-plan-show-front]');
    if (returnButton) returnButton.click();
  });

  // Plan inclusions behave as one exclusive accordion.
  // The selected card grows; all other cards remain their compact normal size.
  document.addEventListener('click', function(event) {
    const summary = event.target.closest('.sgbt-pricing__grid--six .sgbt-source-included > summary');
    if (!summary) return;
    const selected = summary.parentElement;
    if (selected.open) return;
    document.querySelectorAll('.sgbt-pricing__grid--six .sgbt-source-included[open]').forEach(function(item) {
      if (item !== selected) item.open = false;
    });
  });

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

        const matchCat = activeCat === 'all' || cardCat === activeCat || (activeCat === 'more' && (cardCat === 'tools' || cardCat === 'ecommerce-tools'));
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
        toggleBtn.textContent = expanded ? 'Show 8 Featured Tools' : 'Show All ' + cards.length + ' Tools';
      }
    }

    catTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        catTabs.forEach(function (t) {
          t.classList.remove('is-active');
        });
        tab.classList.add('is-active');
        catTabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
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
          t.setAttribute('aria-pressed', String(idx === 0));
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


  // Approved Savings Calculator. All calculations use the visible per-tool
  // monthly rates; durations are multiplication, not annual discounts.
  const savingsSection = document.getElementById('savings-calculator');
  if (savingsSection) {
    const tools = Array.from(savingsSection.querySelectorAll('.sgbt-savings__tool'));
    const durations = Array.from(savingsSection.querySelectorAll('[data-savings-months]'));
    const display = {
      official: savingsSection.querySelector('[data-savings-official]'),
      shared: savingsSection.querySelector('[data-savings-shared]'),
      amount: savingsSection.querySelector('[data-savings-amount]'),
      percent: savingsSection.querySelector('[data-savings-percent]'),
      period: savingsSection.querySelector('[data-savings-period]')
    };
    let months = 1;
    const formatUsd = function (cents) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: 'USD',
        minimumFractionDigits: 2, maximumFractionDigits: 2
      }).format(cents / 100);
    };
    const moneyCents = function (input) {
      const n = Number(input);
      return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
    };
    const update = function () {
      let officialCents = 0;
      let sharedCents = 0;
      let selected = 0;
      tools.forEach(function (tool) {
        const input = tool.querySelector('.sgbt-savings__check');
        if (!input || !input.checked) return;
        selected += 1;
        officialCents += moneyCents(tool.dataset.official);
        sharedCents += moneyCents(tool.dataset.shared);
      });
      const officialTotal = officialCents * months;
      const sharedTotal = sharedCents * months;
      const difference = officialTotal - sharedTotal;
      const savingsPct = officialTotal > 0 ?
        Math.round(100 * difference / officialTotal) : 0;
      display.official.textContent = formatUsd(officialTotal);
      display.shared.textContent = formatUsd(sharedTotal);
      display.amount.textContent = formatUsd(difference);
      display.percent.textContent = savingsPct + '%';
      display.period.textContent =
        'For ' + months + ' month' + (months === 1 ? '' : 's') +
        ' · ' + selected + ' selected tool' + (selected === 1 ? '' : 's');
    };
    tools.forEach(function (tool) {
      const input = tool.querySelector('.sgbt-savings__check');
      if (input) input.addEventListener('change', update);
    });
    durations.forEach(function (button) {
      button.addEventListener('click', function () {
        const count = Number(button.dataset.savingsMonths);
        if (![1, 3, 6, 12].includes(count)) return;
        months = count;
        durations.forEach(function (other) {
          const active = other === button;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        update();
      });
    });
    const reset = savingsSection.querySelector('[data-savings-reset]');
    if (reset) reset.addEventListener('click', function () {
      tools.forEach(function (tool, index) {
        const input = tool.querySelector('.sgbt-savings__check');
        if (input) input.checked = index < 3;
      });
      months = 1;
      durations.forEach(function (button) {
        const active = button.dataset.savingsMonths === '1';
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      update();
    });
    update();

    // Visible without JS, IntersectionObserver or motion support.
    if ('IntersectionObserver' in window &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const parts = savingsSection.querySelectorAll(
        '.sgbt-savings__heading, .sgbt-savings__selector, .sgbt-savings__result'
      );
      const observer = new IntersectionObserver(function (entries, active) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('sgbt-savings--visible');
            active.unobserve(entry.target);
          }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px 70px 0px' });
      parts.forEach(function (part) { observer.observe(part); });
      savingsSection.classList.add('sgbt-savings--motion');
    }
  }


  // Five-card trust section: staggered entrance with progressive enhancement.
  // Without JS, or with reduced motion, content remains fully visible.
  const trustSection = document.getElementById('access-security-and-refunds');
  if (trustSection && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const trustParts = trustSection.querySelectorAll(
      '.sgbt-trust__heading, .sgbt-trust__card, .sgbt-trust__bar, .sgbt-trust__actions'
    );
    const trustObserver = new IntersectionObserver(function (entries, activeObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-trust--visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 60px 0px' });
    trustParts.forEach(function (part) { trustObserver.observe(part); });
    trustSection.classList.add('sgbt-trust--motion');
  }


  // Why Choose Us: reveal newly styled cards as they enter the viewport.
  // With scripting disabled or reduced-motion enabled, cards remain visible.
  const whySection = document.getElementById('sgbt-why');
  if (whySection && whySection.classList.contains('sgbt-why-new') &&
      'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const whyParts = whySection.querySelectorAll(
      '.sgbt-why-new__heading, .sgbt-why-new__card, .sgbt-why-new__actions'
    );
    const whyObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-why-new--visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 60px 0px' });
    whyParts.forEach(function (part) { whyObserver.observe(part); });
    whySection.classList.add('sgbt-why-new--motion');
  }


  // Approved category grid: accessible scroll entrance, no hidden content without JS.
  const homeCategories = document.getElementById('home-tool-categories');
  if (homeCategories && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const parts = homeCategories.querySelectorAll(
      '.sgbt-categories__heading, .sgbt-categories__card, .sgbt-categories__actions'
    );
    const observer = new IntersectionObserver(function (entries, active) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-categories--visible');
          active.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 60px 0px' });
    parts.forEach(function (part) { observer.observe(part); });
    homeCategories.classList.add('sgbt-categories--motion');
  }


  // Approved featured catalog scroll reveal, with content always visible
  // without scripting/IntersectionObserver or when reduced-motion is enabled.
  const browseSection = document.querySelector('.sgbt-browse[data-curated-catalog]');
  if (browseSection && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const browseParts = browseSection.querySelectorAll(
      '.sgbt-browse__heading, .sgbt-browse__card, .sgbt-browse__actions'
    );
    const browseObserver = new IntersectionObserver(function (entries, active) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-browse--visible');
          active.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px 70px 0px' });
    browseParts.forEach(function (part) { browseObserver.observe(part); });
    browseSection.classList.add('sgbt-browse--motion');
  }


  // Approved homepage pricing section motion. Cards remain visible if JavaScript
  // is disabled or when the customer prefers reduced motion.
  const pricingSection = document.querySelector('.sgbt-pricing');
  if (pricingSection && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pricingParts = pricingSection.querySelectorAll(
      '.sgbt-pricing__heading, .sgbt-pricing__card, .sgbt-pricing__actions'
    );
    const pricingObserver = new IntersectionObserver(function (entries, active) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-pricing--visible');
          active.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 60px 0px' });
    pricingParts.forEach(function (part) { pricingObserver.observe(part); });
    pricingSection.classList.add('sgbt-pricing--motion');
  }


  // Homepage guide overview entrance, progressively enhanced for motion.
  const homeGuide = document.querySelector('.sgbt-guide');
  if (homeGuide && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const guideParts = homeGuide.querySelectorAll(
      '.sgbt-guide__heading, .sgbt-guide__main-card, .sgbt-guide__aside'
    );
    const guideObserver = new IntersectionObserver(function (entries, active) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('sgbt-guide--visible');
          active.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 70px 0px' });
    guideParts.forEach(function (part) { guideObserver.observe(part); });
    homeGuide.classList.add('sgbt-guide--motion');
  }

})();

