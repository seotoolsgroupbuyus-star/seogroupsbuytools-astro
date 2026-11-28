(() => {
  const root = document.querySelector('[data-hero-finder]');
  if (!root) return;

  const form = root.querySelector('[data-hero-search]');
  const input = root.querySelector('[data-search-input]');
  const menu = root.querySelector('[data-search-results]');
  const card = root.querySelector('[data-finder-card]');
  const chips = root.querySelectorAll('[data-finder-pick]');
  const dataEl = document.getElementById('hero-finder-data');

  let items = [];
  try {
    items = JSON.parse(dataEl?.textContent || '[]');
  } catch {
    items = [];
  }
  if (!form || !input || !menu || !card || !items.length) return;

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMatchCard(item) {
    if (!item) {
      card.hidden = true;
      card.innerHTML = '';
      return;
    }
    card.innerHTML =
      '<div class="finder-card__left">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + ' logo" class="finder-card__logo" width="48" height="48" onerror="this.onerror=null;this.src=\'' + esc(item.fallback) + '\'">' +
        '<div class="finder-card__info">' +
          '<div class="finder-card__meta">' + esc(item.category) + ' <span aria-hidden="true">·</span> Single tool ' + esc(item.price) + '/mo (' + esc(item.dailyCost) + ')</div>' +
          '<strong>' + esc(item.name) + '</strong>' +
          '<p>Recommended bundle: <b>' + esc(item.planName) + ' Plan (' + esc(item.planPrice) + '/mo)</b> includes multi-tool access.</p>' +
        '</div>' +
      '</div>' +
      '<div class="finder-card__actions">' +
        '<a class="finder-btn finder-btn--ghost" href="' + esc(item.route) + '">View Tool</a>' +
        '<a class="finder-btn finder-btn--primary" href="' + esc(item.checkoutUrl) + '" target="_blank" rel="noopener">Get Started</a>' +
      '</div>';
    card.hidden = false;
  }

  let suggestions = [];
  function renderDropdown() {
    const q = input.value.toLowerCase().trim();
    suggestions = q
      ? items.filter(x => x.name.toLowerCase().includes(q) || x.category.toLowerCase().includes(q)).slice(0, 6)
      : [];
    menu.innerHTML = '';
    for (const item of suggestions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sres__item';
      btn.innerHTML =
        '<span><b>' + esc(item.name) + '</b> · ' + esc(item.category) + '</span>' +
        '<span class="sres__price">' + esc(item.price) + '/mo →</span>';
      btn.addEventListener('click', () => {
        input.value = item.name;
        menu.hidden = true;
        renderMatchCard(item);
      });
      menu.appendChild(btn);
    }
    menu.hidden = !suggestions.length;
  }

  input.addEventListener('input', () => {
    renderDropdown();
    if (!input.value.trim()) renderMatchCard(null);
  });

  form.addEventListener('submit', e => {
    if (suggestions.length) {
      e.preventDefault();
      menu.hidden = true;
      renderMatchCard(suggestions[0]);
    }
  });

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const target = (chip.getAttribute('data-finder-pick') || '').toLowerCase();
      const found = items.find(x => x.name.toLowerCase().includes(target));
      if (found) {
        input.value = found.name;
        menu.hidden = true;
        renderMatchCard(found);
      }
    });
  });

  document.addEventListener('click', e => {
    if (!form.contains(e.target)) menu.hidden = true;
  });
})();