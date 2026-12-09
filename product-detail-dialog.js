export function mountProductDetails({prefix, assetDirectory, modelLabel, choiceLabel, models}) {
  const dialog = document.getElementById(prefix + '-detail');
  const image = document.getElementById(prefix + '-detail-image');
  const title = document.getElementById(prefix + '-detail-title');
  const specification = document.getElementById(prefix + '-detail-spec');
  const previewOptions = document.getElementById(prefix + '-preview-options');
  const quantityField = document.getElementById(prefix + '-quantity');
  const detailSummary = document.getElementById(prefix + '-detail-summary');
  const oemStatus = document.getElementById(prefix + '-oem-status');
  const inquiryLinks = document.querySelectorAll('[data-' + prefix + '-inquiry]');
  const modelCards = document.querySelectorAll('[data-' + prefix + '-model]');
  const requestedCustomizations = new Set();
  let selectedModel;
  let selectedChoice;

  function updateInquiry() {
    const details = [];
    const requestedQuantity = quantityField.validity.valid && quantityField.value
      ? String(quantityField.valueAsNumber)
      : '';
    if (selectedModel) {
      details.push(modelLabel + ': ' + models[selectedModel].name);
      details.push(choiceLabel + ': ' + selectedChoice.label);
    }
    if (requestedCustomizations.size) {
      details.push('Customization: ' + [...requestedCustomizations].join(', '));
    }
    detailSummary.textContent = [...details, ...(requestedQuantity ? ['Target quantity: ' + requestedQuantity] : [])].join(' · ');
    oemStatus.hidden = requestedCustomizations.size === 0;
    oemStatus.textContent = 'Added to your inquiry: ' + [...requestedCustomizations].join(', ');

    for (const link of inquiryLinks) {
      const url = new URL(link.href);
      if (details.length) url.searchParams.set('detail_configuration', details.join('\n'));
      else url.searchParams.delete('detail_configuration');
      if (requestedQuantity) url.searchParams.set('quantity', requestedQuantity);
      else url.searchParams.delete('quantity');
      link.href = url.href;
    }
  }

  function showChoice(choice) {
    selectedChoice = choice;
    image.src = assetDirectory + '/' + choice.photo + '.webp';
    image.alt = choice.alt;
    for (const button of previewOptions.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.textContent === choice.label));
    }
    updateInquiry();
  }

  for (const control of document.querySelectorAll('[data-' + prefix + '-open]')) {
    control.addEventListener('click', () => {
      const modelId = control.getAttribute('data-' + prefix + '-open');
      const model = models[modelId];
      const choice = selectedModel === modelId ? selectedChoice : model.choices[0];
      if (selectedModel !== modelId) quantityField.value = '';
      selectedModel = modelId;
      title.textContent = model.name;
      specification.textContent = model.specification;
      for (const card of modelCards) {
        card.classList.toggle('is-selected', card.getAttribute('data-' + prefix + '-model') === modelId);
      }
      previewOptions.replaceChildren(...model.choices.map(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = option.label;
        button.addEventListener('click', () => showChoice(option));
        return button;
      }));
      showChoice(choice);
      dialog.showModal();
    });
  }

  for (const control of document.querySelectorAll('[data-' + prefix + '-oem]')) {
    control.addEventListener('click', () => {
      const option = control.getAttribute('data-' + prefix + '-oem');
      if (requestedCustomizations.has(option)) requestedCustomizations.delete(option);
      else requestedCustomizations.add(option);
      control.setAttribute('aria-pressed', String(requestedCustomizations.has(option)));
      updateInquiry();
    });
  }

  quantityField.addEventListener('input', updateInquiry);
  for (const link of dialog.querySelectorAll('[data-' + prefix + '-inquiry]')) {
    link.addEventListener('click', event => {
      if (!quantityField.reportValidity()) event.preventDefault();
    });
  }

  if ('IntersectionObserver' in window) {
    const contact = document.querySelector('.floating-contact');
    const heroActions = document.querySelector('.' + prefix + '-hero .lick-actions');
    const observer = new IntersectionObserver(([entry]) => { contact.hidden = entry.isIntersecting; });
    observer.observe(heroActions);
  }
}
