(() => {
  const controls = document.querySelector('#catalog-controls');
  const form = document.querySelector('#catalog-search');
  const { query, category } = form.elements;
  const tabs = [...controls.querySelectorAll('[data-category]')];
  const grid = document.querySelector('#catalog-grid');
  const resultsStatus = document.querySelector('#catalog-results-status');
  const empty = document.querySelector('#catalog-empty');
  const list = document.querySelector('#catalog-selection');
  const count = document.querySelector('#catalog-count');
  const listHint = document.querySelector('#catalog-list-hint');
  const listStatus = document.querySelector('#catalog-list-status');
  const send = document.querySelector('#catalog-send');
  const sample = document.querySelector('#catalog-sample');
  const quote = document.querySelector('[data-catalog-quote]');
  const inquiry = window.ZelpetoInquiry;
  const cards = new Map([...grid.querySelectorAll('.catalog-tile')].map(card => {
    const title = card.querySelector('h2').textContent.trim();
    return [card.id, {
      card,
      title,
      search: (title + ' ' + card.dataset.keywords).toLowerCase(),
      product: card.dataset.quoteProduct,
      button: card.querySelector('[data-catalog-save]'),
    }];
  }));
  let selected = new Set(inquiry.read().map(item => item.id));

  // Preview a collection without navigating away or changing the inquiry list.
  for (const { card, title } of cards.values()) {
    const art = card.querySelector('[data-scene]');
    const still = art.querySelector('img');
    const scene = new Image();
    scene.alt = art.dataset.sceneAlt;
    scene.className = 'catalog-in-use';
    scene.loading = 'lazy';
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'catalog-preview';
    preview.setAttribute('aria-label', 'Show ' + title + ' in use');
    preview.innerHTML = '<span><svg class="lick-icon" aria-hidden="true"><use href="#lick-paw"></use></svg><span>In use</span></span>';
    const label = preview.querySelector('span span');
    function showScene(active) {
      art.classList.toggle('show-scene', active);
      preview.setAttribute('aria-pressed', String(active));
      still.setAttribute('aria-hidden', String(active));
      scene.setAttribute('aria-hidden', String(!active));
      label.textContent = active ? 'Products' : 'In use';
    }
    showScene(false);
    art.append(scene);
    scene.addEventListener('load', () => {
      art.append(preview);
      if (matchMedia('(hover:hover)').matches && art.matches(':hover')) showScene(true);
    }, {once: true});
    scene.src = art.dataset.scene;
    art.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && preview.isConnected) showScene(true);
    });
    art.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') showScene(false);
    });
    preview.addEventListener('click', () => showScene(!art.classList.contains('show-scene')));
    preview.addEventListener('keydown', event => {
      if (event.key === 'Escape') showScene(false);
    });
  }

  function filter() {
    const terms = query.value.toLowerCase().match(/[a-z0-9]+/g) || [];
    let shown = 0;
    for (const [id, item] of cards) {
      const visible = (!category.value || id === category.value) &&
        terms.every(term => item.search.includes(term));
      item.card.hidden = !visible;
      if (visible) shown++;
    }
    for (const tab of tabs) {
      tab.setAttribute('aria-pressed', String(tab.dataset.category === category.value));
    }
    empty.hidden = shown !== 0;
    resultsStatus.textContent = shown === 1 ? '1 collection found.' : shown + ' collections found.';
  }

  function inquiryHref(items, type) {
    const params = new URLSearchParams({ inquiry_type: type });
    if (items.length) {
      params.set('product', items[0].product);
      params.set('detail_configuration', 'Requested collections:\n' +
        items.map(item => '• ' + item.title).join('\n'));
    }
    return 'index.html?' + params + '#quote';
  }

  function selectedItem(id) {
    return cards.get(id) ?? inquiry.products[id];
  }

  function renderInquiry() {
    const items = [...selected].map(selectedItem);
    count.textContent = String(items.length);
    listHint.hidden = items.length > 0;
    list.hidden = !items.length;
    sample.hidden = !items.length;
    for (const [id, item] of cards) {
      item.button.setAttribute('aria-pressed', String(selected.has(id)));
    }
    list.replaceChildren(...[...selected].map(id => {
      const item = selectedItem(id);
      const row = document.createElement('li');
      const title = document.createElement('span');
      title.textContent = item.title;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.removeCategory = id;
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Remove ' + item.title + ' from inquiry list');
      row.append(title, remove);
      return row;
    }));
    quote.href = items.length ? 'inquiry-list.html' : inquiryHref(items, 'Wholesale quote');
    send.href = items.length ? 'inquiry-list.html' : '#catalog-grid';
    sample.href = 'sample-request.html?' + inquiry.sampleParams(inquiry.read()) + '#sample-form';
  }

  function toggleSelection(id) {
    let removed;
    const rows = inquiry.change(items => {
      removed = items.some(item => item.id === id);
      return removed ? items.filter(item => item.id !== id) : [...items, { id }];
    });
    selected = new Set(rows.map(item => item.id));
    renderInquiry();
    listStatus.textContent = selectedItem(id).title + (removed ? ' removed. ' : ' added. ') +
      selected.size + (selected.size === 1 ? ' item selected.' : ' items selected.');
  }

  for (const [id, item] of cards) item.button.addEventListener('click', () => toggleSelection(id));
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-category]');
    if (!button) return;
    const position = [...list.querySelectorAll('button')].indexOf(button);
    toggleSelection(button.dataset.removeCategory);
    const buttons = list.querySelectorAll('button');
    (buttons[Math.min(position, buttons.length - 1)] ?? send).focus();
  });
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      category.value = tab.dataset.category;
      if (!category.value) query.value = '';
      filter();
    });
  }
  document.querySelector('#catalog-reset').addEventListener('click', () => {
    category.value = '';
    query.value = '';
    filter();
    query.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    filter();
  });
  form.addEventListener('input', filter);
  send.addEventListener('click', event => {
    if (selected.size) return;
    event.preventDefault();
    const visibleItem = [...cards.values()].find(item => !item.card.hidden);
    (visibleItem?.button ?? query).focus();
    listStatus.textContent = 'Use the heart button on a collection to add it to your inquiry.';
  });
  function syncSelection() {
    selected = new Set(inquiry.read().map(item => item.id));
    renderInquiry();
  }
  window.addEventListener('pageshow', syncSelection);
  window.addEventListener('storage', event => {
    if (event.key === inquiry.key || event.key === null) syncSelection();
  });
  filter();
  renderInquiry();
  controls.hidden = false;
})();
