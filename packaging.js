(() => {
  const builder = document.querySelector('#pack-config-form');
  const inquiry = document.querySelector('#pack-inquiry');
  const fields = builder.elements;
  const configuration = document.querySelector('#pack-inquiry-config');
  const summary = document.querySelector('#pack-config-summary');
  const inquirySummary = document.querySelector('#pack-inquiry-summary');
  const whatsapp = document.querySelector('#pack-whatsapp');
  const sample = document.querySelector('#pack-sample');
  const whatsappNumber = '8617629173592';
  let includeConfiguration = false;

  function estimate() {
    return fields.quantity.value && fields.quantity.validity.valid
      ? String(fields.quantity.valueAsNumber)
      : '';
  }

  function selection() {
    const productLabel = fields.product.selectedOptions[0].textContent.trim();
    return [
      'Product category: ' + productLabel,
      'Box style: ' + fields.box.value,
      'Card type: ' + fields.card.value,
      'Logo status: ' + fields.logo.value,
      'Artwork style: ' + fields.artwork.value,
      estimate() && 'Estimated order quantity: ' + estimate(),
    ].filter(Boolean).join('\n');
  }

  function refresh() {
    const details = selection();
    summary.textContent = details;
    inquirySummary.textContent = includeConfiguration ? details : '';
    configuration.hidden = !includeConfiguration;

    const params = new URLSearchParams({
      inquiry_type: 'Sample request',
      sample_type: 'custom',
      collection: 'custom-packaging',
      product: fields.product.value,
      detail_configuration: details,
    });
    if (estimate()) params.set('quantity', estimate());
    sample.href = 'sample-request.html?' + params + '#sample-form';

    const message = 'Hello ZELPETO, I’d like to discuss custom packaging and brand cards.';
    whatsapp.href = 'https://wa.me/' + whatsappNumber +
      (includeConfiguration ? '?text=' + encodeURIComponent(message + '\n\n' + details) : '');
  }

  document.querySelectorAll('[data-pack-product]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      fields.product.value = link.dataset.packProduct;
      includeConfiguration = true;
      refresh();
      fields.product.focus({ preventScroll: true });
    });
  });

  builder.addEventListener('input', () => {
    includeConfiguration = true;
    refresh();
  });

  sample.addEventListener('click', event => {
    if (!builder.reportValidity()) event.preventDefault();
  });

  builder.addEventListener('submit', event => {
    event.preventDefault();
    includeConfiguration = true;
    refresh();
    configuration.open = true;
    location.hash = 'pack-contact';
    inquiry.elements.name.focus({ preventScroll: true });
  });

  inquiry.addEventListener('submit', event => {
    event.preventDefault();
    const details = new FormData(inquiry);
    const company = details.get('company').trim();
    const requirements = details.get('requirements').trim();
    const body = [
      'Hello ZELPETO,',
      'I’d like a quote for custom pet product packaging and brand cards.',
      'Name: ' + details.get('name').trim(),
      'Email: ' + details.get('email').trim(),
      company && 'Company: ' + company,
      includeConfiguration && '\nPackaging configuration\n' + selection(),
      requirements && '\nRequirements: ' + requirements,
    ].filter(Boolean).join('\n');
    const draft = document.createElement('a');
    draft.href = inquiry.action + '?subject=' +
      encodeURIComponent('ZELPETO | Custom packaging inquiry') + '&body=' + encodeURIComponent(body);
    draft.click();
  });

  window.addEventListener('pageshow', refresh);
  refresh();
})();
