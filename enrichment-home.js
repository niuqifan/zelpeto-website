(() => {
  const productDetails = document.querySelector('#talking-buttons');
  const popovers = [...document.querySelectorAll('.enrichment-header details')];
  const search = document.querySelector('#collection-search');
  const searchResults = document.querySelectorAll('#collection-results [data-search]');
  const searchEmpty = document.querySelector('#search-empty');

  function revealProductSection() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || target === productDetails || !productDetails.contains(target) || productDetails.open) return;
    productDetails.open = true;
    target.scrollIntoView();
  }

  window.addEventListener('hashchange', revealProductSection);
  revealProductSection();

  search.addEventListener('input', () => {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let matchCount = 0;
    for (const result of searchResults) {
      result.hidden = !terms.every(term => result.dataset.search.includes(term));
      if (!result.hidden) matchCount++;
    }
    searchEmpty.hidden = matchCount > 0;
  });

  for (const popover of popovers) {
    popover.addEventListener('toggle', () => {
      if (!popover.open) return;
      for (const other of popovers) if (other !== popover) other.open = false;
      if (popover.contains(search)) search.focus();
    });
  }

  document.addEventListener('click', (event) => {
    for (const popover of popovers) {
      if (!popover.contains(event.target) || event.target.closest('a')) popover.open = false;
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openPopup = popovers.find(popover => popover.open);
    if (!openPopup) return;
    openPopup.open = false;
    openPopup.querySelector('summary').focus();
  });
})();
