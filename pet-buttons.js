const kitForm = document.querySelector('#button-kit-form');
const fields = kitForm.elements;
const matChoices = kitForm.querySelectorAll('input[name="mats"]');
const arrangements = kitForm.querySelectorAll('input[name="arrangement"]');
const modelChoices = document.querySelectorAll('[data-model-choice]');
const styleCards = document.querySelectorAll('[data-style]');
const inquiryLinks = document.querySelectorAll('[data-detail-inquiry]');

const models = {
  white: { title: 'White Base Talking Button', inquiry: 'White-base round recording buttons' },
  black: { title: 'Black Base Large Talking Button', inquiry: 'Large recording buttons with black bases' },
  small: { title: 'Small Button', inquiry: 'Small recording buttons', compatibleMat: 'interlocking-hexagon' },
};
const matTileColors = {
  Orange: '#ef8f3e', Green: '#70bc42', Red: '#e84d44', Pink: '#e69ac4',
  Purple: '#9662c8', Blue: '#43b2e4', Yellow: '#e7bc21',
};

const summary = {
  model: document.querySelector('#summary-model'),
  mats: document.querySelector('#summary-mats'),
  colors: document.querySelector('#summary-color'),
  full: document.querySelector('#summary-full'),
};
const compatibility = document.querySelector('#kit-compatibility');
const matDiagram = document.querySelector('#mat-diagram');
const matCaption = document.querySelector('#mat-diagram-caption');
const chosenColors = new Map();
const matLayout = document.querySelector('#layout-preview');

function selectModel(key) {
  fields.model.value = key;
  refreshKit();
}

for (const card of styleCards) {
  const key = card.dataset.style;
  const photo = card.querySelector('[data-style-photo]');
  const swatches = card.querySelectorAll('[data-color]');
  chosenColors.set(key, card.querySelector('[data-color][aria-pressed="true"]').dataset.color);
  card.querySelector('[data-model-choice]').addEventListener('click', () => selectModel(key));
  for (const swatch of swatches) {
    swatch.addEventListener('click', () => {
      chosenColors.set(key, swatch.dataset.color);
      photo.src = 'assets/button-detail/' + swatch.dataset.colorImage + '.webp?v=hd-20261207';
      photo.alt = models[key].title + ' in ' + swatch.dataset.color;
      kitForm.querySelector('input[name="model"][value="' + key + '"]')
        .closest('label').querySelector('img').src = photo.src;
      for (const item of swatches) item.setAttribute('aria-pressed', String(item === swatch));
      selectModel(key);
    });
  }
}

function showField(field, visible) {
  field.parentElement.hidden = !visible;
  field.disabled = !visible;
  field.required = visible;
}

function kitState() {
  const model = fields.model.value;
  const compatible = Boolean(models[model].compatibleMat);
  const matChoice = compatible ? fields.mats.value : '0';
  const quantity = matChoice === 'custom' ? fields.custom_mats.valueAsNumber : Number(matChoice);
  const mats = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
  const full = compatible && mats === 7 && fields.full_kit.value === 'yes';
  const arrangement = fields.arrangement.value;
  const colors = arrangement === 'single' ? fields.mat_color.value :
    arrangement === 'custom' ? fields.custom_colors.value.trim() : '';
  return { model, compatible, matChoice, mats, full, arrangement, colors, color: chosenColors.get(model) };
}

function layoutTiles(state) {
  if (!matLayout.open) return;
  matDiagram.replaceChildren();
  if (!state.mats) {
    matCaption.textContent = state.compatible ? 'Choose a mat quantity to preview the layout.' :
      'Select the Small Button to preview its matching mat layout.';
    return;
  }
  const colors = Object.values(matTileColors);
  const tiles = Math.min(state.mats, 7);
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < tiles; i++) {
    const tile = document.createElement('span');
    tile.className = 'mat-tile';
    const color = state.arrangement === 'single' ? matTileColors[state.colors] :
      state.arrangement === 'custom' ? '#bc8768' : colors[i];
    tile.style.setProperty('--tile-color', color);
    tile.style.animationDelay = i * 30 + 'ms';
    fragment.append(tile);
  }
  matDiagram.append(fragment);
  matCaption.textContent = 'Layout preview · ' + (state.mats === tiles ?
    tiles + (tiles === 1 ? ' mat shown.' : ' mats shown.') :
    tiles + ' of ' + state.mats + ' mats shown.');
}

function describeColors(state) {
  if (state.matChoice === '0') return 'None';
  if (state.arrangement === 'mixed') return 'Mixed Colors';
  if (state.arrangement === 'single') return 'Single Color · ' + state.colors;
  return state.colors ? 'Custom · ' + state.colors : 'Custom';
}

function inquiryUrl(link, state) {
  const sample = link.dataset.detailInquiry === 'Sample request';
  const url = new URL(sample ? 'sample-request.html' : 'index.html', location.href);
  const hasMats = state.compatible && state.mats > 0;
  url.searchParams.set('product', hasMats ? 'Buttons and mats together' : models[state.model].inquiry);
  url.searchParams.set('inquiry_type', link.dataset.detailInquiry);
  url.searchParams.set('color', state.color);
  const config = [
    'Button style: ' + models[state.model].title,
    'Button color: ' + state.color,
    'Mats per kit: ' + state.mats,
    state.mats > 0 && 'Mat colors: ' + describeColors(state),
    'Full kit: ' + (state.full ? 'Yes (please confirm included accessories)' : 'No'),
  ].filter(Boolean);
  url.searchParams.set('detail_configuration', config.join('\n'));
  url.hash = sample ? 'sample-form' : 'quote';
  return url;
}

function refreshKit() {
  const canUseMats = Boolean(models[fields.model.value].compatibleMat);
  if (!canUseMats) {
    fields.mats.value = '0';
    fields.full_kit.value = 'no';
  }
  const state = kitState();
  const canChooseColors = state.compatible && state.matChoice !== '0';
  showField(fields.custom_mats, state.matChoice === 'custom');
  showField(fields.mat_color, canChooseColors && state.arrangement === 'single');
  showField(fields.custom_colors, canChooseColors && state.arrangement === 'custom');
  for (const choice of matChoices) choice.disabled = !state.compatible && choice.value !== '0';
  for (const choice of arrangements) choice.disabled = !canChooseColors;
  kitForm.querySelector('[name="full_kit"][value="yes"]').disabled = !state.compatible;
  for (const choice of modelChoices) choice.setAttribute('aria-pressed', String(choice.dataset.modelChoice === state.model));
  compatibility.hidden = state.compatible;
  compatibility.textContent = 'The matching set shows the Small Button. Select it to add mats. Ask us to confirm mat fit for the other styles.';
  summary.model.textContent = models[state.model].title;
  summary.mats.textContent = state.matChoice === 'custom' && !state.mats ? 'Enter quantity' :
    state.mats ? state.mats + (state.mats === 1 ? ' pc' : ' pcs') : 'None';
  summary.colors.textContent = describeColors(state);
  summary.full.textContent = state.full ? 'Yes (with accessories)' : 'No';
  for (const link of inquiryLinks) link.href = inquiryUrl(link, state);
  layoutTiles(state);
}

kitForm.addEventListener('change', (event) => {
  if (event.target.name === 'mats' && fields.mats.value !== '7') fields.full_kit.value = 'no';
  if (event.target.name === 'full_kit' && fields.full_kit.value === 'yes') fields.mats.value = '7';
  refreshKit();
});
kitForm.addEventListener('input', (event) => {
  if (event.target.name === 'custom_mats' || event.target.name === 'custom_colors') refreshKit();
});
kitForm.addEventListener('submit', (event) => event.preventDefault());
matLayout.addEventListener('toggle', () => layoutTiles(kitState()));
for (const link of inquiryLinks) {
  link.addEventListener('click', (event) => {
    if (!kitForm.reportValidity()) event.preventDefault();
  });
}
window.addEventListener('pageshow', refreshKit);
refreshKit();

const cueStatus = document.querySelector('#cue-status');
const audio = new Audio();
let playing;
let cueRequest = 0;
audio.addEventListener('ended', () => {
  playing?.removeAttribute('data-playing');
  playing = undefined;
});
for (const trigger of document.querySelectorAll('[data-cue]')) {
  trigger.addEventListener('click', () => {
    const request = ++cueRequest;
    const cue = trigger.dataset.cue;
    playing?.removeAttribute('data-playing');
    audio.pause();
    audio.src = 'assets/sample-' + cue + '.wav';
    trigger.dataset.playing = 'true';
    playing = trigger;
    cueStatus.textContent = 'Playing example cue: ' + cue + '.';
    audio.play().catch(() => {
      if (request !== cueRequest) return;
      trigger.removeAttribute('data-playing');
      cueStatus.textContent = 'The example cue could not play.';
    });
  });
}

const bottomView = document.querySelector('#bottom-view');
const features = {
  speaker: 'The speaker grille plays back the recorded cue.',
  record: 'The recording button starts cue recording on this unit.',
  battery: 'The battery compartment sits beneath this cover. Check the battery type for your model.',
};
document.querySelector('[data-open-bottom]').addEventListener('click', () => bottomView.showModal());
for (const marker of bottomView.querySelectorAll('[data-bottom-feature]')) {
  marker.addEventListener('click', () => {
    document.querySelector('#bottom-view-status').textContent = features[marker.dataset.bottomFeature];
  });
}
if (new URLSearchParams(location.search).get('view') === 'underside') bottomView.showModal();

const productsMenu = document.querySelector('#detail-products');
document.addEventListener('click', (event) => {
  if (!productsMenu.contains(event.target)) productsMenu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && productsMenu.open) {
    productsMenu.open = false;
    productsMenu.querySelector('summary').focus();
  }
});
