(() => {
  const form = document.querySelector('#oem-project-form');
  const product = form.elements.product;
  const quantity = form.elements.quantity;
  const summary = document.querySelector('#oem-project-summary');
  const whatsapp = document.querySelector('#oem-project-whatsapp');
  const colorImage = document.querySelector('#oem-color-image');
  const swatches = document.querySelectorAll('[data-oem-color]');
  const optionCards = document.querySelectorAll('[data-oem-option]');
  const packages = document.querySelectorAll('[data-oem-package]');
  const checks = Array.from(form.querySelectorAll('[data-oem-check]'));
  const checksByLabel = new Map(checks.map(input => [input.dataset.oemCheck, input]));
  const selectedPackages = new Set();
  let preferredColor = '';

  function refreshProject() {
    const options = checks.filter(input => input.checked).map(input => input.dataset.oemCheck);
    const color = options.includes('Custom Colors') ? preferredColor : '';
    const packaging = options.includes('Custom Packaging') ? [...selectedPackages] : [];
    const orderQuantity = quantity.value && quantity.validity.valid ? String(quantity.valueAsNumber) : '';
    const productName = product.selectedOptions[0].textContent;
    const details = ['OEM product: ' + productName];
    if (options.length) details.push('Customization: ' + options.join(', '));
    if (color) details.push('Preferred color: ' + color);
    if (packaging.length) details.push('Packaging formats: ' + packaging.join(', '));

    form.elements.color.value = color;
    form.elements.detail_configuration.value = details.join('\n');
    checks[0].setCustomValidity(options.length ? '' : 'Choose at least one customization option.');
    const preview = orderQuantity ? [...details, 'Estimated order quantity: ' + orderQuantity] : details;
    summary.textContent = preview.join('\n');
    const message = ['Hello ZELPETO, I’d like to discuss an OEM project.', ...preview].join('\n');
    whatsapp.href = 'https://wa.me/8617629173592?text=' + encodeURIComponent(message);
    for (const button of optionCards) {
      button.setAttribute('aria-pressed', String(checksByLabel.get(button.dataset.oemOption).checked));
    }
    for (const button of packages) {
      button.setAttribute('aria-pressed', String(packaging.includes(button.dataset.oemPackage)));
    }
  }

  for (const button of optionCards) {
    button.addEventListener('click', () => {
      const checkbox = checksByLabel.get(button.dataset.oemOption);
      checkbox.checked = !checkbox.checked;
      refreshProject();
    });
  }
  for (const button of swatches) {
    button.addEventListener('click', () => {
      preferredColor = button.dataset.oemColor;
      colorImage.src = 'assets/oem-detail/' + button.dataset.image + '.webp';
      colorImage.alt = preferredColor + ' paw-print button color concept';
      checksByLabel.get('Custom Colors').checked = true;
      for (const swatch of swatches) swatch.setAttribute('aria-pressed', String(swatch === button));
      refreshProject();
    });
  }
  for (const button of packages) {
    button.addEventListener('click', () => {
      const checkbox = checksByLabel.get('Custom Packaging');
      const label = button.dataset.oemPackage;
      if (checkbox.checked && selectedPackages.has(label)) selectedPackages.delete(label);
      else selectedPackages.add(label);
      checkbox.checked = true;
      refreshProject();
    });
  }
  form.addEventListener('input', refreshProject);
  form.addEventListener('submit', () => {
    if (quantity.value) quantity.value = String(quantity.valueAsNumber);
    refreshProject();
  });
  refreshProject();
})();
