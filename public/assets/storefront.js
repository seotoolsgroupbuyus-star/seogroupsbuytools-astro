document.querySelectorAll('[data-catalog]').forEach(catalog => {
  const search = catalog.querySelector('[data-filter-search]');
  const category = catalog.querySelector('[data-filter-category]');
  const plan = catalog.querySelector('[data-filter-plan]');
  const view = catalog.querySelector('[data-filter-view]');
  const cards = [...catalog.querySelectorAll('[data-tool]')];
  const update = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const card of cards) {
      const matches = card.dataset.tool.includes(query)
        && (!category.value || card.dataset.category === category.value)
        && (!plan.value || card.dataset.plan.split(' ').includes(plan.value))
        && (query || category.value || plan.value || !view.value || card.dataset.featured === 'true');
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    catalog.querySelector('[data-count]').textContent = visible ? `${visible} tools` : 'No matching tools.';
  };
  catalog.addEventListener('input', update);
  update();
});

document.querySelectorAll('[data-finder]').forEach(finder => {
  const select = finder.querySelector('[data-find]');
  const search = finder.querySelector('[data-find-search]');
  const options = [...select.options].slice(1);
  const result = finder.querySelector('[data-find-result]');
  const details = finder.querySelector('[data-find-details]');
  const checkout = finder.querySelector('[data-find-checkout]');
  const update = () => {
    const selected = select.selectedOptions[0];
    result.textContent = selected.dataset.summary || (search.value.trim() && options.every(option => option.hidden) ? 'No matching tools.' : '');
    details.hidden = !selected.value;
    checkout.hidden = !selected.dataset.url;
    if (selected.value) details.href = selected.value;
    else details.removeAttribute('href');
    if (selected.dataset.url) checkout.href = selected.dataset.url;
    else checkout.removeAttribute('href');
  };
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    for (const option of options) option.hidden = !option.textContent.toLowerCase().includes(query);
    const matches = options.filter(option => !option.hidden);
    select.value = query && matches.length === 1 ? matches[0].value : '';
    update();
  });
  select.addEventListener('change', update);
  update();
});

document.querySelectorAll('[data-variant]').forEach(select => {
  const buy = select.closest('[data-buy]');
  const mobile = document.querySelector('.mobile-buy');
  const update = () => {
    const option = select.selectedOptions[0].dataset;
    buy.querySelector('[data-price-output]').textContent = option.price;
    buy.querySelector('[data-renewal-output]').textContent = option.renewal;
    buy.querySelector('[data-day-output]').textContent = option.day;
    const item = buy.querySelector('[data-item-output]');
    item.textContent = option.item;
    item.hidden = !option.item;
    buy.querySelector('.checkout').href = option.url;
    if (mobile) {
      mobile.querySelector('[data-mobile-price]').textContent = option.price;
      mobile.querySelector('.checkout').href = option.url;
    }
  };
  select.disabled = false;
  select.addEventListener('change', update);
  update();
});
document.querySelectorAll('[data-controls]').forEach(control => { control.hidden = false; });
document.querySelectorAll('.logo img').forEach(image => {
  const showFallback = () => { image.hidden = true; };
  image.addEventListener('error', showFallback);
  if (image.complete && image.naturalWidth === 0) showFallback();
});
