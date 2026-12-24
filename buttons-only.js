const quoteForm = document.querySelector('#quote-form');
const product = quoteForm.elements.product;
const color = quoteForm.elements.color;
const quantity = quoteForm.elements.quantity;
const inquiryType = quoteForm.elements.inquiry_type;
const quoteColorField = document.querySelector('#quote-color-field');
const kitBuilder = document.querySelector('#kit-builder');
const kitOptions = document.querySelector('#kit-options');
const kitSummary = document.querySelector('#kit-summary');
const kitMat = quoteForm.elements.kit_mat;
const copyInquiry = document.querySelector('#copy-inquiry');
const copyStatus = document.querySelector('#copy-inquiry-status');
const selection = new URLSearchParams(location.search);
const quoteTitle = document.querySelector('#quote-title');
const requestTitles = {
  'Wholesale quote': 'Request a Quote',
  'Catalog & pricing request': 'Request Catalog & Pricing',
  'OEM / private-label project': 'Discuss a Custom Order',
  'Sample request': 'Request a Sample',
  'Specifications and test documents': 'Request Product Documents',
};

function applySelection(select, value) {
  if (Array.from(select.options).some((option) => option.value === value)) {
    select.value = value;
  }
}

applySelection(product, selection.get('product'));
applySelection(color, selection.get('color'));
applySelection(inquiryType, selection.get('inquiry_type'));
const detailConfiguration = selection.get('detail_configuration');
if (detailConfiguration) {
  const requirements = quoteForm.elements.requirements;
  requirements.value = detailConfiguration.slice(0, requirements.maxLength);
}
const requestedQuantity = selection.get('quantity');
if (/^[1-9]\d{0,7}$/.test(requestedQuantity ?? '')) {
  quantity.value = requestedQuantity;
}

document.querySelectorAll('[data-variant]').forEach((link) => {
  link.addEventListener('click', () => {
    if (product.value !== link.dataset.variant) color.selectedIndex = 0;
    applySelection(product, link.dataset.variant);
    applySelection(color, link.dataset.preferredColor);
    refreshQuoteOptions();
  });
});

document.querySelectorAll('[data-inquiry-type]').forEach((link) => {
  link.addEventListener('click', () => {
    applySelection(inquiryType, link.dataset.inquiryType);
    refreshQuoteOptions();
  });
});

function readKitOptions(fields) {
  const size = fields.get('kit_size');
  const mats = product.value === 'Buttons and mats together' ? 'Include matching mats' : fields.get('kit_mat');
  return [
    size && `Buttons per kit: ${size}`,
    fields.get('kit_logo') && `Logo: ${fields.get('kit_logo')}`,
    fields.get('kit_packaging') && `Packaging: ${fields.get('kit_packaging')}`,
    mats && `Mats: ${mats}`,
  ].filter(Boolean);
}

function refreshQuoteOptions() {
  quoteTitle.textContent = requestTitles[inquiryType.value];
  const isKitProduct = product.selectedOptions[0].hasAttribute('data-kit-style');
  const isMatKit = product.value === 'Buttons and mats together';
  kitBuilder.hidden = !isKitProduct;
  kitOptions.disabled = !isKitProduct;
  const acceptsModelColor = isKitProduct || product.value === 'Matching mats';
  quoteColorField.hidden = !acceptsModelColor;
  color.disabled = !acceptsModelColor;
  kitMat.disabled = isMatKit;
  kitMat.parentElement.hidden = isMatKit;

  const fields = new FormData(quoteForm);
  kitSummary.textContent = [product.value, color.value, ...readKitOptions(fields)].join(' · ');
  copyStatus.textContent = '';
}

function openKitBuilder() {
  if (!product.selectedOptions[0].hasAttribute('data-kit-style')) {
    product.value = 'Buttons and mats together';
    color.selectedIndex = 0;
  }
  kitBuilder.open = true;
  refreshQuoteOptions();
}

document.querySelectorAll('[data-build-kit]').forEach((link) => {
  link.addEventListener('click', openKitBuilder);
});
quoteForm.addEventListener('change', refreshQuoteOptions);
window.addEventListener('pageshow', refreshQuoteOptions);
refreshQuoteOptions();
if (location.hash === '#kit-builder') openKitBuilder();

function makeInquiryDraft() {
  const fields = new FormData(quoteForm);
  const company = fields.get('company').trim();
  const email = fields.get('email').trim();
  const country = fields.get('country').trim();
  const notes = fields.get('requirements').trim();
  const preferredColor = fields.get('color');
  return [
    'Hello ZELPETO,',
    `Inquiry: ${fields.get('inquiry_type')}`,
    company && `Company: ${company}`,
    `Email: ${email}`,
    `Product: ${fields.get('product')}`,
    preferredColor && `Preferred color: ${preferredColor}`,
    ...readKitOptions(fields),
    fields.get('quantity') && `Estimated order quantity: ${fields.get('quantity')}`,
    country && `Delivery country: ${country}`,
    notes && `Additional details: ${notes}`,
  ].filter(Boolean).join('\n');
}

if (navigator.clipboard?.writeText) {
  copyInquiry.hidden = false;
  copyInquiry.addEventListener('click', async () => {
    if (!quoteForm.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(makeInquiryDraft());
      copyStatus.textContent = 'Inquiry copied.';
    } catch {
      copyStatus.textContent = 'Could not copy the inquiry. Open an email draft to review it.';
    }
  });
}

quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = makeInquiryDraft();

  if (event.submitter?.value !== 'whatsapp') {
    location.href = `mailto:niuqifan764@gmail.com?subject=${encodeURIComponent(`ZELPETO | ${inquiryType.value}`)}&body=${encodeURIComponent(message)}`;
    return;
  }

  window.open(`https://wa.me/8617629173592?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

const colorSelection = document.querySelector('#color-selection');
const colorSelectionStatus = document.querySelector('#color-selection-status');
const colorQuote = document.querySelector('#color-quote');
const capColors = {
  Beige: [236, 205, 165],
  Orange: [255, 118, 35],
  Yellow: [255, 215, 30],
  Green: [125, 198, 80],
  Red: [224, 33, 43],
  Pink: [246, 133, 196],
};
let selectedSwatch;

function useSwatch(swatch) {
  applySelection(product, swatch.closest('[data-color-product]').dataset.colorProduct);
  applySelection(color, swatch.dataset.colorOption);
  refreshQuoteOptions();
}

async function loadPreviewImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  const {naturalWidth: width, naturalHeight: height} = image;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  return {canvas, context, original: context.getImageData(0, 0, width, height)};
}

function tintPreview({canvas, context, original}, color, limeSource) {
  const pixels = context.createImageData(original.width, original.height);
  pixels.data.set(original.data);
  const chromaThreshold = limeSource ? 22 : 9;
  for (let index = 0; index < pixels.data.length; index += 4) {
    const red = original.data[index];
    const green = original.data[index + 1];
    const blue = original.data[index + 2];
    // Isolate the photographed color on the button, preserving neutral parts and shadows.
    const chroma = limeSource ? Math.min(red, green) - blue : Math.min(green, blue) - red;
    const coverage = Math.min(1, Math.max(0, (chroma - chromaThreshold) / 30));
    if (!coverage) continue;
    const lighting = Math.max(green, blue) / 235;
    for (let channel = 0; channel < 3; channel++) {
      const source = original.data[index + channel];
      const tinted = Math.min(255, color[channel] * lighting);
      pixels.data[index + channel] = source + (tinted - source) * coverage;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL('image/png');
}

for (const group of document.querySelectorAll('[data-color-product]')) {
  const preview = group.querySelector('.color-model');
  const originalSrc = preview.src;
  const limeSource = group.dataset.previewSource === 'lime';
  let originalImage;
  const originalSwatch = group.querySelector('[aria-pressed="true"]');
  let activeSwatch = originalSwatch;

  for (const swatch of group.querySelectorAll('[data-color-option]')) {
    swatch.addEventListener('click', async () => {
      activeSwatch?.setAttribute('aria-pressed', 'false');
      swatch.setAttribute('aria-pressed', 'true');
      activeSwatch = swatch;
      selectedSwatch = swatch;
      useSwatch(swatch);
      colorSelection.hidden = false;
      colorSelectionStatus.textContent = `${product.value} · ${color.value}`;

      if (swatch === originalSwatch) {
        preview.src = originalSrc;
        return;
      }

      const sample = swatch.querySelector('span')?.style.getPropertyValue('--swatch').trim();
      const tint = sample ? sample.slice(1).match(/../g).map((hex) => parseInt(hex, 16)) : capColors[swatch.dataset.colorOption];
      try {
        originalImage ??= loadPreviewImage(originalSrc);
        const image = await originalImage;
        if (activeSwatch !== swatch) return;
        preview.src = tintPreview(image, tint, limeSource);
      } catch {
        originalImage = undefined;
      }
    });
  }
}
colorQuote.addEventListener('click', () => {
  if (selectedSwatch) useSwatch(selectedSwatch);
});
