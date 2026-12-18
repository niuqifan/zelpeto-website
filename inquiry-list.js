(() => {
  const store = window.ZelpetoInquiry;
  const form = document.querySelector('#combined-form');
  const list = document.querySelector('#list-items');
  const template = document.querySelector('#list-item-template');
  const empty = document.querySelector('#list-empty');
  const actions = document.querySelector('#list-actions');
  const count = document.querySelector('#list-count');
  const selectAll = [
    document.querySelector('#list-select-top'),
    document.querySelector('#list-select-all'),
  ];
  const summaryProducts = document.querySelector('#list-total-products');
  const summaryQuantity = document.querySelector('#list-total-quantity');
  const summaryCustom = document.querySelector('#list-total-custom');
  const pending = document.querySelector('#list-pending');
  const listStatus = document.querySelector('#list-status');
  const sendStatus = document.querySelector('#list-send-status');
  const sendButtons = [...form.querySelectorAll('button[name="channel"]')];
  const removeSelected = form.querySelector('[data-list-action="remove-selected"]');
  const files = form.elements.references;
  const fileFeedback = document.querySelector('#list-file-feedback');
  const fileList = document.querySelector('#list-file-list');
  const drop = document.querySelector('#list-drop');
  const number = new Intl.NumberFormat('en-US');
  let rows = store.read();

  function changeRows(mutate) {
    rows = store.change(mutate);
  }

  function totals() {
    const included = rows.filter(row => row.included);
    const quantity = included.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
    const unspecified = included.filter(row => row.quantity === null).length;
    return { included, quantity, unspecified };
  }

  function updateSummary() {
    const { included, quantity, unspecified } = totals();
    const custom = included.filter(row => row.customized).length;
    count.textContent = String(rows.length);
    summaryProducts.textContent = String(included.length);
    summaryQuantity.textContent = quantity ? number.format(quantity) + ' pcs' : '—';
    summaryCustom.textContent = custom + (custom === 1 ? ' product' : ' products');
    pending.hidden = unspecified === 0;
    pending.textContent = unspecified + (unspecified === 1 ? ' quantity to discuss.' : ' quantities to discuss.');
    for (const checkbox of selectAll) {
      checkbox.checked = rows.length > 0 && included.length === rows.length;
      checkbox.indeterminate = included.length > 0 && included.length < rows.length;
      checkbox.disabled = rows.length === 0;
    }
    for (const button of sendButtons) button.disabled = included.length === 0;
    removeSelected.disabled = included.length === 0;
    empty.hidden = rows.length !== 0;
    actions.hidden = rows.length === 0;
    sendStatus.hidden = true;
  }

  function updateRow(node, row, updateQuantity = true) {
    const quantity = node.querySelector('[data-list-field="quantity"]');
    node.querySelector('[data-list-field="included"]').checked = row.included;
    const customized = node.querySelector('[data-list-field="customized"]');
    customized.checked = row.customized;
    customized.disabled = !row.included;
    quantity.disabled = !row.included;
    if (updateQuantity) quantity.value = row.quantity ?? '';
    node.querySelector('[data-list-action="minus"]').disabled = !row.included || row.quantity === null || row.quantity <= 1;
    node.querySelector('[data-list-action="plus"]').disabled = !row.included || row.quantity === 99999999;
    node.classList.toggle('list-item-excluded', !row.included);
  }

  function render() {
    list.replaceChildren(...rows.map(row => {
      const info = store.products[row.id];
      const item = template.content.firstElementChild.cloneNode(true);
      item.dataset.listId = row.id;
      const heading = item.querySelector('h3 a');
      heading.textContent = info.title;
      for (const link of item.querySelectorAll('[data-list-detail]')) link.href = info.url;
      const image = item.querySelector('img');
      image.src = info.image;
      image.alt = info.title;
      const details = item.querySelector('.list-item-details');
      for (const text of info.details) {
        const li = document.createElement('li');
        li.textContent = text;
        details.append(li);
      }
      const quantity = item.querySelector('[data-list-field="quantity"]');
      quantity.id = 'list-quantity-' + row.id;
      item.querySelector('.list-quantity label').htmlFor = quantity.id;
      quantity.setAttribute('aria-label', 'Quantity for ' + info.title);
      item.querySelector('[data-list-field="included"]').setAttribute('aria-label', 'Select ' + info.title);
      item.querySelector('[data-list-field="customized"]').setAttribute('aria-label', 'Customization for ' + info.title);
      for (const [action, label] of [['minus', 'Decrease quantity for '], ['plus', 'Increase quantity for '], ['remove', 'Remove ']]) {
        item.querySelector('[data-list-action="' + action + '"]').setAttribute('aria-label', label + info.title);
      }
      updateRow(item, row);
      return item;
    }));
    updateSummary();
  }

  function updateItem(id, updates) {
    changeRows(items => items.map(item => item.id === id ? { ...item, ...updates } : item));
  }

  list.addEventListener('input', event => {
    const input = event.target;
    if (!input.matches('[data-list-field]')) return;
    const node = input.closest('[data-list-id]');
    const field = input.dataset.listField;
    const value = field === 'quantity' ?
      (input.value && input.validity.valid ? input.valueAsNumber : null) : input.checked;
    updateItem(node.dataset.listId, { [field]: value });
    const row = rows.find(item => item.id === node.dataset.listId);
    if (row) updateRow(node, row, field !== 'quantity');
    updateSummary();
  });

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-list-action]');
    if (!button) return;
    const node = button.closest('[data-list-id]');
    const id = node.dataset.listId;
    const action = button.dataset.listAction;
    if (action === 'remove') {
      const position = rows.findIndex(item => item.id === id);
      changeRows(items => items.filter(item => item.id !== id));
      render();
      listStatus.textContent = store.products[id].title + ' removed.';
      const next = list.children[Math.min(position, list.children.length - 1)]?.querySelector('[data-list-action="remove"]');
      (next ?? empty.querySelector('a')).focus();
      return;
    }
    const row = rows.find(item => item.id === id);
    if (!row) return;
    const current = row.quantity ?? 0;
    const quantity = Math.max(1, Math.min(99999999, current + (action === 'plus' ? 1 : -1)));
    updateItem(id, { quantity });
    updateRow(node, rows.find(item => item.id === id));
    updateSummary();
  });

  for (const checkbox of selectAll) {
    checkbox.addEventListener('change', () => {
      changeRows(items => items.map(item => ({ ...item, included: checkbox.checked })));
      for (const node of list.children) updateRow(node, rows.find(item => item.id === node.dataset.listId));
      updateSummary();
    });
  }

  actions.addEventListener('click', event => {
    const button = event.target.closest('[data-list-action]');
    if (!button) return;
    const clear = button.dataset.listAction === 'clear';
    changeRows(items => clear ? [] : items.filter(item => !item.included));
    render();
    listStatus.textContent = clear ? 'Inquiry list cleared.' : 'Selected products removed.';
    if (!rows.length) empty.querySelector('a').focus();
    else list.firstElementChild.querySelector('[data-list-detail]').focus();
  });

  function validateFiles() {
    const chosen = [...files.files];
    const unsupported = chosen.some(file => !/\.(jpe?g|png|pdf|ai|zip)$/i.test(file.name));
    const large = chosen.reduce((sum, file) => sum + file.size, 0) > 10 * 1024 * 1024;
    const error = unsupported ? 'Select JPG, PNG, PDF, AI or ZIP files.' : large ? 'Files must total 10 MB or less.' : '';
    files.setCustomValidity(error);
    fileFeedback.hidden = chosen.length === 0;
    fileList.textContent = error || chosen.map(file => file.name).join(', ');
    fileList.classList.toggle('list-file-error', Boolean(error));
  }

  files.addEventListener('change', validateFiles);
  document.querySelector('#list-clear-files').addEventListener('click', () => {
    files.value = '';
    validateFiles();
    files.focus();
  });
  drop.addEventListener('dragover', event => {
    event.preventDefault();
    drop.classList.add('list-drop-active');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('list-drop-active'));
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('list-drop-active');
    if (event.dataTransfer.files.length) {
      files.files = event.dataTransfer.files;
      validateFiles();
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const { included, quantity, unspecified } = totals();
    if (!included.length) return;
    for (const input of list.querySelectorAll('[data-list-field="quantity"]:not(:disabled)')) {
      if (!input.reportValidity()) return;
    }
    if (!files.reportValidity()) return;
    const channel = event.submitter?.value;
    const attachments = [...files.files].map(file => file.name.replace(/[\r\n]+/g, ' '));
    const note = form.elements.requirements.value.trim();
    if (channel === 'sample') {
      const params = store.sampleParams(included);
      const details = [
        params.get('detail_configuration'),
        note && 'Additional requirements: ' + note,
        attachments.length && 'Reference files to attach: ' + attachments.join(', '),
      ].filter(Boolean).join('\n\n');
      try {
        sessionStorage.setItem('zelpeto.sample.handoff', details);
        params.set('handoff', 'list');
        params.delete('detail_configuration');
      } catch {
        params.set('detail_configuration', details);
      }
      location.href = 'sample-request.html?' + params + '#sample-form';
      return;
    }
    const type = 'Combined wholesale quote';
    const message = [
      'Hello ZELPETO,',
      'I would like a ' + type.toLowerCase() + ' for these product collections.',
      '',
      ...included.map((row, index) => (index + 1) + '. ' + store.products[row.id].collection +
        '\n   Estimated quantity: ' + (row.quantity === null ? 'To discuss' : number.format(row.quantity) + ' pcs') +
        '\n   Customization: ' + (row.customized ? 'Requested' : 'Standard options')),
      '\nEstimated quantity: ' + (quantity ? number.format(quantity) + ' pcs' : 'To discuss') +
        (unspecified ? ' (' + unspecified + ' pending)' : ''),
      note ? '\nAdditional requirements: ' + note : '',
      attachments.length ? '\nReference files to attach: ' + attachments.join(', ') : '',
    ].join('\n').trim();

    if (channel === 'whatsapp') {
      window.open('https://wa.me/8617629173592?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    } else {
      const draft = document.createElement('a');
      draft.href = form.action + '?subject=' + encodeURIComponent('ZELPETO | ' + type) + '&body=' + encodeURIComponent(message);
      draft.click();
    }
    sendStatus.hidden = false;
    sendStatus.textContent = 'Review your inquiry in ' + (channel === 'whatsapp' ? 'WhatsApp' : 'your email app') + ' before sending.' +
      (attachments.length ? ' Attach the selected files there.' : '');
    sendStatus.insertAdjacentHTML('beforeend', ' <a href="thank-you.html">What happens after I send it?</a>');
  });

  function sync() {
    rows = store.read();
    render();
  }
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', event => {
    if (event.key === store.key || event.key === null) sync();
  });
  render();
})();
