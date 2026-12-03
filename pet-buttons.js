const productForm = document.querySelector('#button-request');
const choiceNote = document.querySelector('#variant-note');
const productNotes = {
  'Small recording buttons': 'Compact format. Request available dimensions and colors.',
  'Large recording buttons with black bases': 'The larger format has a black base. Exact dimensions are confirmed by model.',
  'White-base round recording buttons': 'White base with a colored top. Ask for available colors and dimensions.',
  'Matching mats': 'Tell us which buttons you use so we can confirm compatible mats.',
  'Buttons and mats together': 'Request a coordinated set with model-specific fit and color options.',
};

function updateChoiceNote() {
  choiceNote.textContent = productNotes[productForm.elements.product.value] || '';
}

productForm.addEventListener('change', updateChoiceNote);
window.addEventListener('pageshow', updateChoiceNote);
updateChoiceNote();

document.querySelectorAll('[data-choice]').forEach((button) => {
  button.addEventListener('click', () => {
    productForm.elements.product.value = button.dataset.choice;
    updateChoiceNote();
    productForm.scrollIntoView({block: 'start'});
    productForm.querySelector('input:checked').focus({preventScroll: true});
  });
});

const galleryImage = document.querySelector('#button-gallery-image');
const galleryCaption = document.querySelector('#button-gallery-caption');
const galleryButtons = document.querySelectorAll('[data-gallery]');
const undersideMarkers = document.querySelector('#underside-markers');
const undersideButtons = undersideMarkers.querySelectorAll('[data-bottom-feature]');
const galleryImages = {
  lifestyle: {
    src: 'assets/dog-pressing-button.webp',
    alt: 'Golden retriever gently pressing an orange recording button with its front paw',
    caption: 'Illustrative scene. Final dimensions, colors and mat compatibility are confirmed with your quotation.',
  },
  collection: {
    src: 'assets/pet-buttons-and-mats.webp',
    alt: 'Small colorful recording buttons, coordinating mats and large black-base buttons',
    caption: 'Illustrative collection. Ask us which buttons and mats are available for your order.',
  },
  underside: {
    src: 'assets/button-underside-photo.webp',
    alt: 'Reference photo of a white underside with a speaker grille, recording button and battery cover',
    caption: 'Bottom view reference. Select a marker to identify each part. Ask us to confirm the layout for your chosen model.',
  },
};
const undersideDetails = {
  speaker: 'Speaker grille · The recorded cue plays through these openings.',
  record: 'Recording button · The red callout marks the control used to record a cue on this unit.',
  battery: 'Battery cover · The compartment sits under this panel. Check the battery type for your model.',
};
let galleryView = 'lifestyle';

function showLoadedMarkers() {
  undersideMarkers.hidden = galleryView !== 'underside' ||
    galleryImage.currentSrc !== galleryImage.src || !galleryImage.naturalWidth;
}

galleryImage.addEventListener('load', showLoadedMarkers);
galleryImage.addEventListener('error', () => {
  undersideMarkers.hidden = true;
  galleryCaption.textContent = 'This image could not load. Please choose another view.';
});

function showGallery(view) {
  const image = galleryImages[view];
  galleryView = view;
  galleryImage.alt = image.alt;
  galleryImage.src = image.src;
  galleryCaption.textContent = image.caption;
  showLoadedMarkers();
  for (const button of galleryButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.gallery === view));
  }
  for (const button of undersideButtons) button.setAttribute('aria-pressed', 'false');
}

for (const button of galleryButtons) {
  button.addEventListener('click', () => showGallery(button.dataset.gallery));
}
for (const button of undersideButtons) {
  button.addEventListener('click', () => {
    galleryCaption.textContent = undersideDetails[button.dataset.bottomFeature];
    for (const item of undersideButtons) item.setAttribute('aria-pressed', String(item === button));
  });
}
if (new URLSearchParams(location.search).get('view') === 'underside') showGallery('underside');
