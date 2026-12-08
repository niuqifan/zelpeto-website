(() => {
  const productDetails = document.querySelector('#talking-buttons');
  const popovers = [...document.querySelectorAll('.enrichment-header details')];
  const search = document.querySelector('#collection-search');
  const searchResults = document.querySelectorAll('#collection-results [data-search]');
  const searchEmpty = document.querySelector('#search-empty');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selectedProductLink;

  function revealProductSection() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || target === productDetails || !productDetails?.contains(target) || productDetails.open) return;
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
    const productLink = event.target.closest('.nav-dropdown .nav-popover a');
    if (productLink && !event.defaultPrevented && event.button === 0 && !event.ctrlKey &&
        !event.metaKey && !event.shiftKey && !event.altKey && !reducedMotion.matches) {
      event.preventDefault();
      if (selectedProductLink) return;
      selectedProductLink = productLink;
      productLink.classList.add('is-selected');
      // Let the selection feedback finish before leaving the page.
      window.setTimeout(() => location.assign(productLink.href), 180);
      return;
    }
    for (const popover of popovers) {
      if (!popover.contains(event.target) || event.target.closest('a')) popover.open = false;
    }
  });
  window.addEventListener('pagehide', () => {
    selectedProductLink?.classList.remove('is-selected');
    selectedProductLink = undefined;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openPopup = popovers.find(popover => popover.open);
    if (!openPopup) return;
    openPopup.open = false;
    openPopup.querySelector('summary').focus();
  });
})();
