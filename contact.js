(() => {
  const form = document.querySelector('#contact-form');
  const fields = form.elements;
  const topic = document.querySelector('#contact-topic');
  const countryDetail = document.querySelector('#contact-country-detail');
  const fileFeedback = document.querySelector('#contact-file-feedback');
  const fileList = document.querySelector('#contact-file-list');
  const draftStatus = document.querySelector('#contact-draft-status');
  const topicLinks = [...document.querySelectorAll('[data-contact-type]')];
  const topicTypes = new Set(topicLinks.map(link => link.dataset.contactType));
  const modelCategories = new Set([
    'Small recording buttons',
    'Large recording buttons with black bases',
    'White-base round recording buttons',
    'Matching mats',
  ]);
  const initial = new URLSearchParams(location.search);
  const requestedProduct = initial.get('product');
  const selectedModel = modelCategories.has(requestedProduct) ? requestedProduct : '';
  const requestedCategory = selectedModel ? 'Buttons and mats together' : requestedProduct;

  function selectTopic(value) {
    fields.inquiry_type.value = value;
    topic.hidden = false;
    topic.textContent = 'Inquiry type: ' + value;
    for (const link of topicLinks) {
      if (link.dataset.contactType === value) link.setAttribute('data-active', '');
      else link.removeAttribute('data-active');
    }
  }

  function updateCountry() {
    const showOther = fields.country.value === 'other';
    countryDetail.hidden = !showOther;
    fields.country_other.disabled = !showOther;
    fields.country_other.required = showOther;
  }

  function validateFiles() {
    const files = [...fields.references.files];
    const unsupported = files.some(file => !/\.(jpe?g|png|pdf|ai|zip)$/i.test(file.name));
    const oversize = files.reduce((sum, file) => sum + file.size, 0) > 10 * 1024 * 1024;
    const message = unsupported ? 'Select JPG, PNG, PDF, AI or ZIP files.' :
      oversize ? 'Files must total 10 MB or less.' : '';
    fields.references.setCustomValidity(message);
    fileFeedback.hidden = !files.length;
    fileList.textContent = message || files.map(file => file.name).join(', ');
    fileList.classList.toggle('contact-file-error', Boolean(message));
  }

  for (const link of topicLinks) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      selectTopic(link.dataset.contactType);
    });
  }

  if (topicTypes.has(initial.get('inquiry_type'))) selectTopic(initial.get('inquiry_type'));
  if ([...fields.product.options].some(option => option.value === requestedCategory)) {
    fields.product.value = requestedCategory;
  }
  if (/^[1-9]\d{0,7}$/.test(initial.get('quantity') ?? '')) fields.quantity.value = initial.get('quantity');
  fields.requirements.value = (initial.get('detail_configuration') ?? '').slice(0, fields.requirements.maxLength);

  fields.country.addEventListener('change', updateCountry);
  fields.references.addEventListener('change', validateFiles);
  document.querySelector('#contact-clear-files').addEventListener('click', () => {
    fields.references.value = '';
    validateFiles();
    fields.references.focus();
  });
  window.addEventListener('pageshow', updateCountry);
  updateCountry();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const type = values.get('inquiry_type');
    const country = values.get('country') === 'other' ? values.get('country_other').trim() : values.get('country');
    const company = values.get('company').trim();
    const requirements = values.get('requirements').trim();
    const quantity = values.get('quantity');
    const attachments = [...fields.references.files].map(file => file.name.replace(/[\r\n]+/g, ' '));
    const message = [
      'Hello ZELPETO,',
      'Inquiry: ' + type,
      'Name: ' + values.get('name').trim(),
      'Business email: ' + values.get('email').trim(),
      company && 'Company: ' + company,
      country && 'Country / region: ' + country,
      'Product category: ' + fields.product.selectedOptions[0].textContent.trim(),
      selectedModel && fields.product.value === requestedCategory && 'Selected model: ' + selectedModel,
      quantity && 'Estimated quantity: ' + String(fields.quantity.valueAsNumber),
      requirements && 'Requirements: ' + requirements,
      attachments.length && 'Reference files to attach: ' + attachments.join(', '),
    ].filter(Boolean).join('\n');

    const draft = document.createElement('a');
    draft.href = form.action + '?subject=' + encodeURIComponent('ZELPETO | ' + type) + '&body=' + encodeURIComponent(message);
    draftStatus.hidden = false;
    draftStatus.textContent = attachments.length ?
      'Review the email draft and attach your selected files before sending.' :
      'Review and send the inquiry from your email app.';
    draftStatus.insertAdjacentHTML('beforeend', ' <a href="thank-you.html">What happens after I send it?</a>');
    draft.click();
  });
})();
