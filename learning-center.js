(() => {
  const search = document.querySelector('#learn-search');
  const query = search.elements.query;
  const categories = document.querySelector('#learn-categories');
  const tabs = [...categories.querySelectorAll('[data-learn-category]')];
  const featured = document.querySelector('#learn-feature');
  const viewAll = document.querySelector('#learn-view-all');
  const library = document.querySelector('#articles');
  const title = document.querySelector('#learn-section-label');
  const searchStatus = document.querySelector('#learn-search-status');
  const empty = document.querySelector('#learn-empty');
  const cards = [...library.querySelectorAll('.learn-card')].map(card => ({
    element: card,
    categories: card.dataset.categories.split(' '),
    text: (card.querySelector('h3').textContent + ' ' + card.dataset.terms).toLowerCase(),
    latest: card.hasAttribute('data-latest'),
  }));
  const requested = new URLSearchParams(location.search).get('category');
  let category = tabs.some(tab => tab.dataset.learnCategory === requested) ? requested : '';
  let showAll = location.hash === '#articles';

  function showArticles() {
    const words = query.value.toLowerCase().match(/[a-z0-9]+/g) ?? [];
    const searching = words.length > 0 || category !== '';
    const showFullList = showAll || searching;
    let results = 0;
    for (const card of cards) {
      const matches = (!category || card.categories.includes(category)) &&
        words.every(word => card.text.includes(word));
      const visible = matches && (showFullList || card.latest);
      card.element.hidden = !visible;
      if (visible) results++;
    }
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.learnCategory === category));
    featured.hidden = showFullList;
    title.textContent = searching ? 'Article Results' : showAll ? 'All Articles' : 'Latest Articles';
    viewAll.hidden = showFullList;
    empty.hidden = results !== 0;
    searchStatus.textContent = searching ? results + (results === 1 ? ' article found.' : ' articles found.') : '';
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      category = tab.dataset.learnCategory;
      if (!category) {
        query.value = '';
        showAll = true;
      }
      showArticles();
    });
  }
  search.addEventListener('submit', event => {
    event.preventDefault();
    showArticles();
  });
  query.addEventListener('input', showArticles);
  viewAll.addEventListener('click', () => {
    showAll = true;
    showArticles();
    document.querySelector('#learn-library-title').focus();
  });
  document.querySelector('#learn-reset').addEventListener('click', () => {
    category = '';
    query.value = '';
    showAll = true;
    showArticles();
    query.focus();
  });

  const subscribe = document.querySelector('#learn-subscribe');
  const feedback = document.querySelector('#learn-subscribe-status');
  subscribe.addEventListener('submit', event => {
    event.preventDefault();
    const address = subscribe.elements.email.value.trim();
    const body = 'Hello ZELPETO, please add me to your pet tips mailing list.\n\nEmail: ' + address;
    const draft = document.createElement('a');
    draft.href = subscribe.action + '?subject=' + encodeURIComponent('ZELPETO pet tips subscription request') +
      '&body=' + encodeURIComponent(body);
    feedback.hidden = false;
    feedback.textContent = 'Review and send the subscription request from your email app.';
    draft.click();
  });

  showArticles();
  categories.hidden = false;
  search.hidden = false;
})();
