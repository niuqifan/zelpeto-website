(() => {
  const form = document.querySelector('#sample-form');
  const fields = form.elements;
  const productNames = {
    'talking-buttons': 'Talking Buttons',
    'training-mats': 'Training Mats',
    'snuffle-mats': 'Snuffle Mats',
    'lick-mats': 'Lick Mats',
    'puzzle-toys': 'Puzzle Toys',
    'treat-dispensers': 'Treat Dispensers',
    'training-toys': 'Training Toys',
    'custom-packaging': 'Custom Packaging',
  };
  const selected = new Set();
  const choices = [...form.querySelectorAll('[data-sample-choice]')];
  const productSelect = document.querySelector('#sample-product-select');
  const selectedLabel = document.querySelector('#sample-selected-label');
  const productError = document.querySelector('#sample-product-error');
  const countryDetail = document.querySelector('#sample-country-detail');
  const fileInput = fields.references;
  const fileFeedback = document.querySelector('#sample-file-feedback');
  const fileList = document.querySelector('#sample-file-list');
  const fileDrop = form.querySelector('.sample-files');
  const status = document.querySelector('#sample-submit-status');

  function syncProducts() {
    for (const checkbox of choices) checkbox.checked = selected.has(checkbox.dataset.sampleChoice);
    const names = [...selected].map(id => productNames[id]);
    selectedLabel.textContent = names.join(', ') || 'Select products';
    selectedLabel.title = selectedLabel.textContent;
    if (names.length) productError.hidden = true;
  }

  for (const checkbox of choices) {
    checkbox.addEventListener('change', () => {
      const id = checkbox.dataset.sampleChoice;
      if (checkbox.checked) selected.add(id);
      else selected.delete(id);
      syncProducts();
    });
  }
  document.addEventListener('pointerdown', event => {
    if (!productSelect.contains(event.target)) productSelect.open = false;
  });
  productSelect.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      productSelect.open = false;
      productSelect.querySelector('summary').focus();
    }
  });

  function syncCountry() {
    const other = fields.country.value === 'other';
    countryDetail.hidden = !other;
    fields.country_other.disabled = !other;
    fields.country_other.required = other;
  }
  fields.country.addEventListener('change', syncCountry);
  fields.address.addEventListener('input', () => {
    fields.address.setCustomValidity(fields.address.value.trim() ? '' : 'Enter your shipping address.');
  });

  function validateFiles() {
    const files = [...fileInput.files];
    const unsupported = files.some(file => !/\.(jpe?g|png|pdf|ai|zip)$/i.test(file.name));
    const tooLarge = files.reduce((total, file) => total + file.size, 0) > 10 * 1024 * 1024;
    const error = unsupported ? 'Select JPG, PNG, PDF, AI or ZIP files.' : tooLarge ? 'Files must total 10 MB or less.' : '';
    fileInput.setCustomValidity(error);
    fileFeedback.hidden = files.length === 0;
    fileList.textContent = error || files.map(file => file.name).join(', ');
    fileList.classList.toggle('sample-file-error', Boolean(error));
  }
  fileInput.addEventListener('change', validateFiles);
  document.querySelector('#sample-clear-files').addEventListener('click', () => {
    fileInput.value = '';
    validateFiles();
    fileInput.focus();
  });
  fileDrop.addEventListener('dragover', event => {
    event.preventDefault();
    fileDrop.classList.add('sample-drag-active');
  });
  fileDrop.addEventListener('dragleave', () => fileDrop.classList.remove('sample-drag-active'));
  fileDrop.addEventListener('drop', event => {
    event.preventDefault();
    fileDrop.classList.remove('sample-drag-active');
    if (event.dataTransfer.files.length) {
      fileInput.files = event.dataTransfer.files;
      validateFiles();
    }
  });

  const params = new URLSearchParams(location.search);
  const product = params.get('product') || '';
  const productAliases = {
    'Small recording buttons': ['talking-buttons'],
    'Large recording buttons with black bases': ['talking-buttons'],
    'White-base round recording buttons': ['talking-buttons'],
    'Round recording buttons': ['talking-buttons'],
    'Matching mats': ['training-mats'],
    'Buttons and mats together': ['talking-buttons', 'training-mats'],
    'Talking Buttons & Training Mats': ['talking-buttons', 'training-mats'],
    'Packaging and labels for buttons': ['custom-packaging'],
  };
  function addCollection(id) {
    if (Object.hasOwn(productNames, id)) selected.add(id);
  }
  for (const id of params.getAll('collection')) {
    addCollection(id === 'recordable-buttons' ? 'talking-buttons' : id);
    if (id === 'talking-buttons') addCollection('training-mats');
  }
  const matchingProduct = Object.keys(productNames).find(id => productNames[id].toLowerCase() === product.toLowerCase());
  const aliases = Object.hasOwn(productAliases, product) ? productAliases[product] : (matchingProduct ? [matchingProduct] : []);
  for (const id of aliases) addCollection(id);
  const quantity = params.get('quantity') || '';
  if (/^\d{1,8}$/.test(quantity) && Number(quantity) > 0) fields.quantity.value = quantity;

  let configuration = params.get('detail_configuration') || '';
  if (params.get('handoff') === 'list') {
    try { configuration = sessionStorage.getItem('zelpeto.sample.handoff') || configuration; } catch { /* Storage may be unavailable. */ }
  }
  const color = params.get('color');
  const details = [
    product && !selected.size ? 'Requested product: ' + product : '',
    configuration,
    color && !configuration.includes(color) ? 'Preferred color: ' + color : '',
  ].filter(Boolean).join('\n');
  if (details) {
    fields.requirements.maxLength = Math.max(fields.requirements.maxLength, details.length);
    fields.requirements.value = details;
  }
  if (params.get('sample_type') === 'custom' || selected.has('custom-packaging') ||
      /(?:^|\n)Customization: (?!Standard options|None)/i.test(configuration)) {
    fields.sample_type.value = 'custom';
  }
  syncProducts();
  syncCountry();

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!selected.size) {
      productError.hidden = false;
      productSelect.open = true;
      productSelect.querySelector('summary').focus();
      return;
    }
    fields.address.setCustomValidity(fields.address.value.trim() ? '' : 'Enter your shipping address.');
    if (!fields.address.reportValidity() || !fileInput.reportValidity()) return;
    const value = name => fields[name].value.trim();
    const country = value('country') === 'other' ? value('country_other') : value('country');
    const files = [...fileInput.files].map(file => file.name.replace(/[\r\n]+/g, ' '));
    const message = [
      'Hello ZELPETO,',
      'I would like to request product samples.',
      '',
      'Products for sample: ' + [...selected].map(id => productNames[id]).join(', '),
      'Sample type: ' + (fields.sample_type.value === 'custom' ? 'Custom sample' : 'Standard sample'),
      value('quantity') ? 'Estimated order quantity: ' + value('quantity') : '',
      value('requirements') ? 'Requirements:\n' + value('requirements') : '',
      '',
      'Name: ' + value('name'),
      'Business email: ' + value('email'),
      value('company') ? 'Company: ' + value('company') : '',
      'Country / region: ' + country,
      'Shipping address: ' + value('address'),
      value('phone') ? 'Contact phone: ' + value('phone') : '',
      value('shipping') ? 'Preferred shipping method: ' + value('shipping') : '',
      files.length ? 'Reference files to attach: ' + files.join(', ') : '',
    ].join('\n').trim();
    const draft = document.createElement('a');
    draft.href = form.action + '?subject=' + encodeURIComponent('ZELPETO | Sample request') + '&body=' + encodeURIComponent(message);
    draft.click();
    status.hidden = false;
    status.textContent = 'Review the sample request in your email app before sending.' +
      (files.length ? ' Attach the selected files there.' : '');
    status.insertAdjacentHTML('beforeend', ' <a href="thank-you.html">What happens after I send it?</a>');
  });
})();
