(() => {
  const models = {
    multifunction: {
      name: 'Multi-Function Feeder Mat',
      specification: 'Reference size 300 × 200 mm. Silicone mat with an integrated bowl and textured zones.',
      choices: [
        {label: 'Color assortment', photo: 'multifunction', alt: 'Orange, peach, grey and pink feeder mats'},
        {label: 'Periwinkle Blue', photo: 'multifunction-blue', alt: 'Periwinkle blue feeder mat with a bowl'},
      ],
    },
    rose: {
      name: 'Rose Slow Feeder Mat',
      specification: 'Reference size 20 × 20 × 1.5 cm and weight around 165 g. Round silicone mat with raised roses.',
      choices: [{label: 'Pink', photo: 'rose', alt: 'Pink round feeder mat with raised roses'}],
    },
    shapes: {
      name: 'Fun Shape Lick Mats',
      specification: 'Textured star and ice-cream shapes. Confirm the exact dimensions for your selected shape.',
      choices: [
        {label: 'Yellow Star', photo: 'shapes-star', alt: 'Yellow star-shaped lick mat'},
        {label: 'Pink Ice Cream', photo: 'shapes-cone', alt: 'Pink and yellow ice-cream-shaped lick mat'},
      ],
    },
    spatula: {
      name: 'Textured Lick Mat with Spatula',
      specification: 'Reference size 200 × 150 mm. Silicone lick mat with four textures and a matching spatula.',
      choices: [
        {label: 'Golden Yellow', photo: 'spatula', alt: 'Yellow four-zone lick mat and spatula'},
        {label: 'Blue', photo: 'spatula-blue', alt: 'Blue four-zone lick mat'},
      ],
    },
  };
  const dialog = document.querySelector('#lick-detail');
  const image = document.querySelector('#lick-detail-image');
  const title = document.querySelector('#lick-detail-title');
  const specification = document.querySelector('#lick-detail-spec');
  const previewOptions = document.querySelector('#lick-preview-options');
  const quantityField = document.querySelector('#lick-quantity');
  const detailSummary = document.querySelector('#lick-detail-summary');
  const oemStatus = document.querySelector('#lick-oem-status');
  const inquiryLinks = document.querySelectorAll('[data-lick-inquiry]');
  const modelCards = document.querySelectorAll('[data-lick-model]');
  const requestedCustomizations = new Set();
  let selectedModel;
  let selectedChoice;

  function updateInquiry() {
    const details = [];
    const requestedQuantity = quantityField.validity.valid && quantityField.value
      ? String(quantityField.valueAsNumber)
      : '';
    if (selectedModel) {
      details.push('Lick mat model: ' + models[selectedModel].name);
      details.push('Preferred color or shape: ' + selectedChoice.label);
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
    image.src = 'assets/lick-mats/' + choice.photo + '.webp';
    image.alt = choice.alt;
    for (const button of previewOptions.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.textContent === choice.label));
    }
    updateInquiry();
  }

  for (const control of document.querySelectorAll('[data-lick-open]')) {
    control.addEventListener('click', () => {
      const modelId = control.dataset.lickOpen;
      const model = models[modelId];
      const choice = selectedModel === modelId ? selectedChoice : model.choices[0];
      if (selectedModel !== modelId) quantityField.value = '';
      selectedModel = modelId;
      title.textContent = model.name;
      specification.textContent = model.specification;
      for (const card of modelCards) {
        card.classList.toggle('is-selected', card.dataset.lickModel === modelId);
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

  for (const control of document.querySelectorAll('[data-lick-oem]')) {
    control.addEventListener('click', () => {
      const option = control.dataset.lickOem;
      if (requestedCustomizations.has(option)) requestedCustomizations.delete(option);
      else requestedCustomizations.add(option);
      control.setAttribute('aria-pressed', String(requestedCustomizations.has(option)));
      updateInquiry();
    });
  }

  quantityField.addEventListener('input', updateInquiry);
  for (const link of dialog.querySelectorAll('[data-lick-inquiry]')) {
    link.addEventListener('click', event => {
      if (!quantityField.reportValidity()) event.preventDefault();
    });
  }

  if ('IntersectionObserver' in window) {
    const contact = document.querySelector('.floating-contact');
    const heroActions = document.querySelector('.lick-hero .lick-actions');
    const observer = new IntersectionObserver(([entry]) => { contact.hidden = entry.isIntersecting; });
    observer.observe(heroActions);
  }
})();
