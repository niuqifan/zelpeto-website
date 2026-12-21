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

// Enhance the two side-by-side examples, keeping their original links to the builder.
(() => {
  const section = document.querySelector('.pack-compare');
  const grid = section.querySelector('.pack-compare-grid');
  const examples = [...grid.querySelectorAll('.pack-compare-row')].map(row => ({
    name: row.dataset.example,
    image: row.lastElementChild,
    link: row.querySelector('[data-pack-product]'),
  }));
  const compare = document.createElement('div');
  compare.className = 'pack-reveal';
  compare.innerHTML = `
    <div class="pack-picks" role="group" aria-label="Packaging example"></div>
    <div class="pack-window">
      <span class="pack-divider" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="m9 7-5 5 5 5m6-10 5 5-5 5"/></svg>
      </span>
      <input type="range" min="0" max="100" value="20" aria-label="Reveal generic packaging">
    </div>
    <div class="pack-stops">
      <button type="button" data-split="100">Before</button>
      <button type="button" data-split="50">Compare</button>
      <button type="button" data-split="0">After</button>
    </div>
    <div class="pack-use-example"></div>`;
  const windowEl = compare.querySelector('.pack-window');
  const slider = compare.querySelector('input');
  const picks = compare.querySelector('.pack-picks');
  const plain = grid.querySelector('.pack-compare-row img');
  plain.className = 'pack-plain';
  windowEl.prepend(plain);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let interacted = false;

  function split(amount) {
    slider.value = Math.round(amount);
    windowEl.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% generic, ' + (100 - slider.value) + '% branded');
  }

  function moveTo(target) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const from = Number(slider.value);
    if (reduced.matches) return split(target);
    function tick(now) {
      const progress = Math.min(1, (now - start) / 650);
      split(from + (target - from) * (1 - Math.cos(progress * Math.PI)) / 2);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function select(index) {
    examples.forEach(({ image }, i) => {
      image.hidden = index !== i;
      picks.children[i].setAttribute('aria-pressed', String(index === i));
    });
    const { name, link } = examples[index];
    slider.setAttribute('aria-label', name + ' packaging comparison');
    compare.querySelector('.pack-use-example').replaceChildren(link);
  }

  examples.forEach(({ name, image, link }, i) => {
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.textContent = name;
    pick.addEventListener('click', () => {
      select(i);
      if (!reduced.matches) split(64);
      moveTo(11);
    });
    picks.append(pick);
    windowEl.prepend(image);
    link.className = 'btn lick-primary';
    link.textContent = 'Customize this box →';
  });
  compare.addEventListener('pointerdown', () => { interacted = true; cancelAnimationFrame(frame); });
  slider.addEventListener('input', () => {
    interacted = true;
    cancelAnimationFrame(frame);
    split(slider.value);
  });
  compare.querySelectorAll('[data-split]').forEach(button => {
    button.addEventListener('click', () => moveTo(Number(button.dataset.split)));
  });
  grid.replaceWith(compare);
  section.querySelector('.pack-section-intro').textContent = 'Drag the slider to compare a plain box with a branded box and matching card.';
  select(0);
  split(11);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!interacted && !reduced.matches) {
      split(76);
      moveTo(11);
    }
  }, { threshold: .5 });
  observer.observe(windowEl);
})();
