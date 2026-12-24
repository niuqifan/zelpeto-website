(() => {
  const store = window.ZelpetoInquiry;
  const find = selector => document.querySelector(selector);
  const form = find('.service-search');
  const input = form.elements.q;
  const sort = find('#result-sort');
  const clear = find('.clear-search');
  const categoryList = find('#result-categories');
  const scopes = [...document.querySelectorAll('[data-scope]')];
  const productGrid = find('#product-grid');
  const articleGrid = find('#article-grid');
  const status = find('#result-count');
  const articles = [
    ['talking-buttons-guide.html', 'How to Teach Your Dog to Use Talking Buttons', 'A step-by-step guide to help your dog learn to press talking buttons and communicate more effectively.', 'site-services/guide', 'training sound record communication speech'],
    ['#dog-enrichment', 'Daily Enrichment Activities for Dogs', 'Simple and effective enrichment ideas to keep your dog happy, confident and active every day.', 'site-services/activities', 'training foraging snuffle mat'],
    ['#choose-enrichment-toys', 'How to Choose the Right Enrichment Toys', 'Key factors to consider when selecting enrichment toys that match your dog’s needs, learning style and play habits.', 'site-services/choose', 'training puzzle'],
    ['#lick-mat-benefits', 'The Benefits of Lick Mats for Dogs and Cats', 'Learn how to introduce a lick mat and choose a texture that suits your pet.', 'learning-center/lick-mat-benefits', 'feeding'],
    ['#puzzle-toy-skills', 'How Puzzle Toys Improve Your Pet’s Problem-Solving Skills', 'Introduce moving covers and hidden treats one step at a time.', 'learning-center/puzzle-toy-skills', 'training slow feeding'],
    ['#talking-buttons-faq', 'Talking Buttons: Frequently Asked Questions', 'Find answers about recording, placement and adding new words.', 'learning-center/talking-faq', 'speech voice communication'],
    ['#dog-training-at-home', 'A Beginner’s Guide to Dog Training at Home', 'Try simple cues and rewards with your dog during everyday routines.', 'learning-center/dog-training', 'training'],
    ['#indoor-cat-enrichment', 'Enrichment Ideas for Indoor Cats', 'Build opportunities for climbing, hiding and foraging into your cat’s day.', 'learning-center/cat-enrichment', 'cat'],
    ['#choose-treat-dispenser', 'How to Choose the Right Treat Dispenser', 'Compare play styles and choose an opening that suits your treats.', 'learning-center/treat-guide', 'feeding'],
    ['#wholesale-buyer-guide', 'How to Prepare a Wholesale Pet Product Inquiry', 'Gather product details, quantities and artwork for your quote.', 'catalog/talking-buttons', 'buyer oem odm samples packaging'],
    ['faq.html', 'Buyer FAQ', 'Read about samples, order quantities, payment, customization and shipping.', 'buyer-faq/hero-small', 'wholesale moq private label logo oem odm'],
  ].map(([url, title, copy, image, keywords]) => ({
    url: url.startsWith('#') ? 'guide-articles.html' + url : url,
    image: 'assets/' + image + '.webp', title, copy, keywords,
  }));
  const models = Object.entries(store.products).filter(([, item]) => item.category)
    .map(([id, item]) => ({ ...item, id, group: store.products[item.category].collection }));
  let scope = 'all';

  for (const id of store.categories) {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = id;
    label.append(box, store.products[id].collection);
    categoryList.append(label);
  }
  const filters = [...categoryList.querySelectorAll('input')];
  const chosen = () => filters.filter(box => box.checked).map(box => box.value);
  function card(item) {
    const product = Boolean(item.id);
    const tile = find(product ? '#product-result' : '#article-result').content.firstElementChild.cloneNode(true);
    tile.querySelector('img').src = item.image;
    tile.querySelector('h3').textContent = item.title;
    tile.querySelector('p').textContent = product ? item.group : item.copy;
    if (product) {
      for (const link of tile.querySelectorAll('a')) link.href = item.url;
      tile.querySelector('.service-link').setAttribute('aria-label', 'View details for ' + item.title);
      tile.querySelector('button').dataset.add = item.id;
    } else {
      tile.href = item.url;
    }
    return tile;
  }

  function syncSelection() {
    const saved = new Set(store.read().map(item => item.id));
    for (const button of productGrid.querySelectorAll('button[data-add]')) {
      const added = saved.has(button.dataset.add);
      button.textContent = added ? 'View Inquiry' : 'Add to Inquiry';
      button.setAttribute('aria-label', button.textContent + ' — ' + store.products[button.dataset.add].title);
      button.classList.toggle('solid', added);
    }
  }
  productGrid.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    const id = button.dataset.add;
    if (store.read().some(row => row.id === id)) {
      location.assign('inquiry-list.html');
      return;
    }
    store.change(rows => [...rows, { id }]);
    syncSelection();
    status.textContent = store.products[id].title + ' added to your inquiry.';
  });

  const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  function render() {
    const terms = words(input.value);
    const selected = chosen();
    const match = item => {
      const text = [item.title, item.group, item.keywords, item.copy].filter(Boolean).join(' ').toLowerCase();
      if (item.id) {
        const type = { 'puzzle-toys': 'interactive puzzle feeder', 'snuffle-mats': 'foraging nose work scent', 'talking-buttons': 'communication button kit starter pack', 'lick-mats': 'lick mat', 'treat-dispensers': 'treat' }[item.category] || '';
        return window.matchesBuyerSearch(input.value, text + ' ' + type);
      }
      return terms.every(term => text.includes(term) || (term.length > 3 && term.endsWith('s') && text.includes(term.slice(0,-1))));
    };
    const products = models.filter(item => (!selected.length || selected.includes(item.category)) && match(item));
    const guides = articles.filter(match);
    if (sort.value !== 'relevance') {
      products.sort((a, b) => a.title.localeCompare(b.title, 'en') * (sort.value === 'desc' ? -1 : 1));
    }
    clear.hidden = !input.value;
    scopes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scope === scope)));
    find('.results-layout').hidden = scope === 'articles';
    find('.article-results').hidden = scope === 'products';
    find('[data-more="products"]').hidden = scope !== 'all' || !products.length;
    find('[data-more="articles"]').hidden = scope !== 'all' || !guides.length;
    find('#no-products').hidden = products.length !== 0;
    find('#no-articles').hidden = guides.length !== 0;
    productGrid.replaceChildren(...(scope === 'all' ? products.slice(0, 6) : products).map(card));
    articleGrid.replaceChildren(...(scope === 'all' ? guides.slice(0, 3) : guides).map(card));
    status.textContent = [scope !== 'articles' && products.length + ' products', scope !== 'products' && guides.length + ' articles'].filter(Boolean).join(', ') + ' found.';
    syncSelection();
  }

  function update() {
    const url = new URL(location.href);
    url.search = '';
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    if (scope !== 'all') url.searchParams.set('type', scope);
    for (const category of chosen()) url.searchParams.append('category', category);
    if (sort.value !== 'relevance') url.searchParams.set('sort', sort.value);
    if (url.href !== location.href && location.protocol !== 'file:') history.pushState(null, '', url);
    render();
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    input.value = (params.get('q') || '').slice(0, input.maxLength);
    scope = scopes.find(button => button.dataset.scope === params.get('type'))?.dataset.scope || 'all';
    sort.value = ['asc','desc'].includes(params.get('sort')) ? params.get('sort') : 'relevance';
    for (const box of filters) box.checked = params.getAll('category').includes(box.value);
    render();
  }

  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  input.addEventListener('input', () => { clear.hidden = !input.value; });
  input.addEventListener('search', () => { if (!input.value) update(); });
  clear.addEventListener('click', () => { input.value = ''; update(); input.focus(); });
  find('#clear-filters').addEventListener('click', () => {
    filters.forEach(box => { box.checked = false; });
    update();
  });
  categoryList.addEventListener('change', update);
  sort.addEventListener('change', update);
  for (const button of [...scopes, ...document.querySelectorAll('[data-more]')]) {
    button.addEventListener('click', () => {
      scope = button.dataset.scope || button.dataset.more;
      update();
      if (button.dataset.more) find('[data-scope="' + scope + '"]').focus();
    });
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', syncSelection);
  window.addEventListener('storage', event => {
    if (!event.key || event.key === store.key) syncSelection();
  });
  restore();
})();
