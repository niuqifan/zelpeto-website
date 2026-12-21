const styleControls = document.querySelectorAll('[data-snuffle-style]');
const customControls = document.querySelectorAll('[data-snuffle-oem]');
const inquiryLinks = document.querySelectorAll('[data-snuffle-inquiry]');
const selectionStatus = document.querySelector('#snuffle-selection-status');
const matNames = {
  garden: 'Interactive Garden Mat',
  carrot: 'Carrot Field Snuffle Mat',
  sunflower: 'Sunflower Snuffle Mat',
  'sunflower-shaped': 'Sunflower Shaped Mat',
  'sunflower-round': 'Round Sunflower Mat',
};

let selectedStyle;
const selectedCustomizations = new Set();

function updateInquiryLinks() {
  const details = [];
  if (selectedStyle) details.push('Snuffle mat style: ' + matNames[selectedStyle]);
  if (selectedCustomizations.size) details.push('Customization: ' + [...selectedCustomizations].join(', '));

  for (const link of inquiryLinks) {
    const sample = link.dataset.snuffleInquiry === 'Sample request';
    const url = new URL(sample ? 'sample-request.html' : 'index.html', location.href);
    url.searchParams.set('product', 'Snuffle Mats');
    url.searchParams.set('inquiry_type', link.dataset.snuffleInquiry);
    if (details.length) url.searchParams.set('detail_configuration', details.join('\n'));
    url.hash = sample ? 'sample-form' : 'quote';
    link.href = url;
  }
}

for (const control of styleControls) {
  control.addEventListener('click', () => {
    selectedStyle = control.dataset.snuffleStyle;
    for (const button of styleControls) {
      button.setAttribute('aria-pressed', String(button === control));
    }
    selectionStatus.textContent = 'Selected ' + matNames[selectedStyle] + ' for your inquiry.';
    updateInquiryLinks();
  });
}

for (const control of customControls) {
  control.addEventListener('click', () => {
    const option = control.dataset.snuffleOem;
    const isSelected = !selectedCustomizations.has(option);
    if (isSelected) selectedCustomizations.add(option);
    else selectedCustomizations.delete(option);
    control.setAttribute('aria-pressed', String(isSelected));
    selectionStatus.textContent = isSelected ? option + ' added to inquiry.' : option + ' removed from inquiry.';
    updateInquiryLinks();
  });
}

updateInquiryLinks();

const quickContact = document.querySelector('.floating-contact');
const heroActions = document.querySelector('.snuffle-hero .snuffle-actions');
const contactObserver = new IntersectionObserver(([entry]) => {
  quickContact.hidden = entry.isIntersecting;
});
contactObserver.observe(heroActions);

function mountGardenExplorer() {
  const explorer = document.querySelector('.garden-explorer');
  const detail = explorer.querySelector('#garden-detail');
  const pins = [...explorer.querySelectorAll('.garden-pin')];
  const cards = [...document.querySelectorAll('[data-zone]')];
  const choose = explorer.querySelector('.garden-choose');
  const garden = document.querySelector('[data-snuffle-style="garden"]');
  explorer.querySelector('.garden-map').prepend(document.querySelector('#model-garden img').cloneNode());
  for (const card of cards) {
    card.querySelector('h3 br').replaceWith(' ');
    card.querySelector('p').textContent = card.dataset.zone;
    detail.append(card);
  }
  function activate(index) {
    pins.forEach((pin, i) => {
      pin.setAttribute('aria-pressed', String(i === index));
      cards[i].hidden = i !== index;
    });
  }
  pins.forEach((pin, i) => pin.addEventListener('click', () => activate(i)));
  choose.addEventListener('click', () => garden.click());
  for (const control of styleControls) {
    control.addEventListener('click', () => {
      choose.setAttribute('aria-pressed', String(control === garden));
      choose.textContent = control === garden ? '✓ Garden Mat selected' : 'Select Garden Mat';
    });
  }
  activate(0);
  explorer.hidden = false;
}
mountGardenExplorer();
