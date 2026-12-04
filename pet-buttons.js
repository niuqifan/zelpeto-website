const productForm = document.querySelector('#button-request');
const choiceNote = document.querySelector('#variant-note');
const productOptions = {
  'Small recording buttons': { view: 'small', note: 'Compact button with a scalloped surround.' },
  'Large recording buttons with black bases': { view: 'black', note: 'Large round cap with a black base.' },
  'White-base round recording buttons': { view: 'white', note: 'White base with a colored top.' },
  'Matching mats': { view: 'mats', note: 'Tell us which buttons you use so we can confirm mat compatibility.' },
  'Buttons and mats together': { view: 'kit', note: 'Ask about matched button styles, mats and kit quantities.' },
};

const galleryImage = document.querySelector('#button-gallery-image');
const galleryFrame = galleryImage.closest('.button-gallery-frame');
const galleryCaption = document.querySelector('#button-gallery-caption');
const galleryButtons = document.querySelectorAll('[data-gallery]');
const undersideMarkers = document.querySelector('#underside-markers');
const undersideButtons = undersideMarkers.querySelectorAll('[data-bottom-feature]');
const galleryImages = {
  collection: {
    src: 'assets/talking-buttons/collection.webp',
    alt: 'White-base talking buttons in multiple colors and a yellow training mat',
    caption: 'Product illustration showing white-base buttons and a training mat.',
  },
  small: {
    src: 'assets/buttons-cutout-small.webp',
    alt: 'Small recording buttons with white tops and colorful bases',
    caption: 'Small-button collection reference. Ask which body styles and colors are currently available.',
  },
  black: {
    src: 'assets/talking-buttons/black-base-specs.webp',
    alt: 'Reference specification graphic showing a black-base button, colors, and 88 mm diameter by 40 mm height',
    caption: 'Black-base reference specifications. Confirm dimensions and available colors for your order.',
  },
  white: {
    src: 'assets/talking-buttons/white-base-specs.webp',
    alt: 'Reference specification graphic showing a white-base button, colors, and 85 mm diameter by 35 mm height',
    caption: 'White-base reference specifications. Confirm dimensions and available colors for your order.',
  },
  mats: {
    src: 'assets/talking-buttons/training-mats.webp',
    alt: 'Interlocking colored mats with white-base buttons and a close-up of the joined edges',
    caption: 'Illustrated mat arrangement. Ask which mats fit your chosen button.',
  },
  kit: {
    src: 'assets/talking-buttons/button-mat-kit.webp',
    alt: 'Illustration of a 28-button and 7-mat configuration with example accessories',
    caption: 'Illustrated kit configuration. Confirm quantities, battery inclusion and accessories before ordering.',
  },
  underside: {
    src: 'assets/button-underside-photo.webp',
    alt: 'Reference photo of a white underside with a speaker grille, recording button and battery cover',
    caption: 'Bottom view reference. Select a marker to identify each part. Ask us to confirm the layout for your chosen model.',
  },
};

const undersideDetails = {
  speaker: 'The speaker grille plays back the recorded cue.',
  record: 'The recording button starts cue recording on this unit.',
  battery: 'The battery compartment sits beneath this cover. Check the battery type for your model.',
};

function showLoadedMarkers() {
  undersideMarkers.hidden = galleryFrame.dataset.view !== 'underside' ||
    galleryImage.currentSrc !== galleryImage.src || !galleryImage.naturalWidth;
}

galleryImage.addEventListener('load', showLoadedMarkers);
galleryImage.addEventListener('error', () => {
  undersideMarkers.hidden = true;
  galleryCaption.textContent = 'This image could not load. Please choose another view.';
});

function showGallery(view) {
  const image = galleryImages[view];
  galleryFrame.dataset.view = view;
  galleryImage.alt = image.alt;
  galleryImage.src = image.src;
  galleryCaption.textContent = image.caption;
  showLoadedMarkers();
  for (const button of galleryButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.gallery === view));
  }
  for (const button of undersideButtons) button.setAttribute('aria-pressed', 'false');
}

function updateChoiceNote() {
  const option = productOptions[productForm.elements.product.value];
  choiceNote.textContent = option.note;
  return option;
}

productForm.addEventListener('change', (event) => {
  if (event.target.name === 'product') showGallery(updateChoiceNote().view);
});
window.addEventListener('pageshow', updateChoiceNote);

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
