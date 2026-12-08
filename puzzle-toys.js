(() => {
  const cards = [...document.querySelectorAll('[data-puzzle-model]')];
  const customizationControls = document.querySelectorAll('[data-puzzle-oem]');
  const inquiryLinks = document.querySelectorAll('[data-puzzle-inquiry]');
  const selectionPanel = document.querySelector('#puzzle-selection');
  const selectionStatus = document.querySelector('#puzzle-selection-status');
  const requestedCustomizations = new Set();
  let selectedCard;

  function summarizeSelection() {
    const details = [];
    if (selectedCard) {
      details.push('Puzzle toy model: ' + selectedCard.dataset.puzzleModel);
      const swatch = selectedCard.querySelector('.puzzle-swatch[aria-pressed="true"]');
      if (swatch) details.push('Preferred color: ' + swatch.dataset.puzzleColor);
    }
    if (requestedCustomizations.size) {
      details.push('Customization: ' + [...requestedCustomizations].join(', '));
    }
    return details;
  }

  function updateInquiry() {
    const details = summarizeSelection();
    selectionPanel.hidden = details.length === 0;
    selectionStatus.textContent = details.join(' · ');
    for (const link of inquiryLinks) {
      const url = new URL(link.href);
      if (details.length) url.searchParams.set('detail_configuration', details.join('\n'));
      else url.searchParams.delete('detail_configuration');
      link.href = url.href;
    }
  }

  function selectModel(card) {
    selectedCard = card;
    for (const item of cards) {
      const selected = item === card;
      item.classList.toggle('is-selected', selected);
      item.querySelector('.puzzle-model').setAttribute('aria-pressed', String(selected));
    }
    updateInquiry();
  }

  for (const card of cards) {
    const image = card.querySelector('.puzzle-model-image');
    const swatches = card.querySelectorAll('.puzzle-swatch');
    card.querySelector('.puzzle-model').addEventListener('click', () => selectModel(card));
    for (const swatch of swatches) {
      swatch.addEventListener('click', () => {
        for (const option of swatches) option.setAttribute('aria-pressed', String(option === swatch));
        image.src = 'assets/puzzle-toys/' + swatch.dataset.puzzlePhoto + '.webp';
        image.alt = card.dataset.puzzleModel + ' shown in ' + swatch.dataset.puzzleColor;
        selectModel(card);
      });
    }
  }

  for (const control of customizationControls) {
    control.addEventListener('click', () => {
      const option = control.dataset.puzzleOem;
      if (requestedCustomizations.has(option)) requestedCustomizations.delete(option);
      else requestedCustomizations.add(option);
      control.setAttribute('aria-pressed', String(requestedCustomizations.has(option)));
      updateInquiry();
    });
  }

  if ('IntersectionObserver' in window) {
    const contact = document.querySelector('.floating-contact');
    const heroActions = document.querySelector('.puzzle-hero .puzzle-actions');
    const observer = new IntersectionObserver(([entry]) => { contact.hidden = entry.isIntersecting; });
    observer.observe(heroActions);
  }
})();
