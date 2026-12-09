import {mountProductDetails} from './product-detail-dialog.js';

const models = {
  multifunction: {
    name: 'Multi-Function Feeder Mat',
    specification: 'Reference size 300 × 200 mm. Silicone mat with an integrated bowl and textured zones.',
    choices: [
      {label: 'Color assortment', photo: 'multifunction', alt: 'Orange, peach, grey and pink feeder mats'},
      {label: 'Periwinkle Blue', photo: 'multifunction-blue', alt: 'Periwinkle blue feeder mat with a bowl'},
    ],
  },
  rose: {
    name: 'Rose Slow Feeder Mat',
    specification: 'Reference size 20 × 20 × 1.5 cm and weight around 165 g. Round silicone mat with raised roses.',
    choices: [{label: 'Pink', photo: 'rose', alt: 'Pink round feeder mat with raised roses'}],
  },
  shapes: {
    name: 'Fun Shape Lick Mats',
    specification: 'Textured star and ice-cream shapes. Confirm the exact dimensions for your selected shape.',
    choices: [
      {label: 'Yellow Star', photo: 'shapes-star', alt: 'Yellow star-shaped lick mat'},
      {label: 'Pink Ice Cream', photo: 'shapes-cone', alt: 'Pink and yellow ice-cream-shaped lick mat'},
    ],
  },
  spatula: {
    name: 'Textured Lick Mat with Spatula',
    specification: 'Reference size 200 × 150 mm. Silicone lick mat with four textures and a matching spatula.',
    choices: [
      {label: 'Golden Yellow', photo: 'spatula', alt: 'Yellow four-zone lick mat and spatula'},
      {label: 'Blue', photo: 'spatula-blue', alt: 'Blue four-zone lick mat'},
    ],
  },
};

mountProductDetails({
  prefix: 'lick',
  assetDirectory: 'assets/lick-mats',
  modelLabel: 'Lick mat model',
  choiceLabel: 'Preferred color or shape',
  models,
});
