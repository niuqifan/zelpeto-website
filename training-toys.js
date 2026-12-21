import {mountPlayGallery} from './play-gallery.js?v=1';
import {mountProductDetails} from './product-detail-dialog.js';

const models = {
  croc: {
    name: 'Treat-Hiding Crocodile Toy',
    specification: 'A plush crocodile with areas to tuck treats for supervised foraging play. Ask for the exact dimensions and available fabrics.',
    choices: [
      {label: 'Product View', photo: 'croc', alt: 'Yellow-green plush crocodile toy'},
      {label: 'Treat-Hiding Play', photo: 'use-croc', alt: 'Corgi searching for treats in the crocodile toy'},
    ],
  },
  coffee: {
    name: 'Coffee Cup Crinkle Toy',
    specification: 'Reference size 17 × 15 cm and weight 81 g. Short plush, PP filling and crinkle paper. Designed for dogs and cats.',
    choices: [{label: 'Blue', photo: 'coffee', alt: 'Blue plush coffee cup with a handle and white topping'}],
  },
  cherry: {
    name: 'Cherry Knot Tug Toy',
    specification: 'Reference M size 20 × 24 cm, 216 g and 8 mm rope. Reference XL size 22 × 28 cm, 260 g and 10 mm rope.',
    choices: [
      {label: 'M Size', photo: 'cherry', alt: 'Green rope tug toy with two red cherry knots'},
      {label: 'XL Size', photo: 'cherry', alt: 'Green rope tug toy with two red cherry knots'},
    ],
  },
  ring: {
    name: 'E-TPU Pull Ring',
    specification: 'Reference outer diameter 18 cm and weight 42 g. The textured E-TPU ring is shown in orange.',
    choices: [
      {label: 'Orange', photo: 'ring', alt: 'Orange E-TPU pull ring with colored speckles'},
      {label: 'Play View', photo: 'use-ring', alt: 'Corgi holding the orange pull ring'},
    ],
  },
  rabbit: {
    name: 'Plush Rabbit Tug Toy',
    specification: 'Gray plush rabbit with long limbs for owner–pet play. Ask about sizing, fabrics and packaging options.',
    choices: [
      {label: 'Gray', photo: 'rabbit', alt: 'Gray plush rabbit with long limbs and pink ears'},
      {label: 'Tug Play', photo: 'use-rabbit', alt: 'Corgi playing with the gray rabbit toy'},
    ],
  },
  mop: {
    name: 'Mop Ball Tug Toy',
    specification: 'Reference length approximately 67 cm for the blue version. Microfiber plush body with a textured TPR ball.',
    choices: [{label: 'Yellow and Blue', photo: 'mop', alt: 'Yellow microfiber tug toy with a blue ball and orange loop'}],
  },
};

mountProductDetails({
  prefix: 'training',
  assetDirectory: 'assets/training-toys',
  modelLabel: 'Training toy model',
  choiceLabel: 'Preferred size, color or view',
  models,
});

mountPlayGallery('training', models);
