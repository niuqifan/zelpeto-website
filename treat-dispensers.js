import {mountPlayGallery} from './play-gallery.js?v=1';
import {mountProductDetails} from './product-detail-dialog.js';

const models = {
  pinecone: {
    name: 'Pinecone Treat Toy',
    specification: 'Perforated pinecone design with a refillable treat chamber. Ask for exact dimensions and available color combinations.',
    choices: [
      {label: 'Yellow and Coral', photo: 'pinecone-spec', alt: 'Yellow and coral closed pinecone toy'},
      {label: 'Refill View', photo: 'pinecone', alt: 'Closed and opened pinecone toys showing the treat chamber'},
    ],
  },
  acorn: {
    name: 'Acorn Slow Feeder Toy',
    specification: 'Reference height 14 cm, width 9 cm and dispensing hole diameter 15.5 mm.',
    choices: [{label: 'Golden Yellow', photo: 'acorn', alt: 'Golden yellow slow feeder with a textured acorn cap'}],
  },
  shrimp: {
    name: 'Silicone Shrimp Cat Toy',
    specification: 'Reference size 8 × 9 cm. Curled silicone toy with textured treat openings.',
    choices: [{label: 'Orange, Yellow and Pink', photo: 'shrimp', alt: 'Multicolored curled silicone shrimp cat toy'}],
  },
  croissant: {
    name: 'Croissant Chew Treat Toy',
    specification: 'Reference size 120 × 55 mm and weight approximately 37 g. Silicone with molded treat openings.',
    choices: [{label: 'Yellow', photo: 'croissant', alt: 'Three views of the yellow croissant treat toy'}],
  },
  wobble: {
    name: 'Wobble Treat Dispenser',
    specification: 'Egg-shaped dispenser with a clear treat chamber and a rounded base for rocking play.',
    choices: [
      {label: 'Pink', photo: 'wobble-spec', alt: 'Pink treat dispenser with a clear chamber'},
      {label: 'Blue', photo: 'wobble-blue', alt: 'Blue treat dispenser with a clear chamber'},
      {label: 'Green', photo: 'wobble-green', alt: 'Green treat dispenser with a clear chamber'},
    ],
  },
};

mountProductDetails({
  prefix: 'treat',
  assetDirectory: 'assets/treat-dispensers',
  modelLabel: 'Treat toy model',
  choiceLabel: 'Preferred color or view',
  models,
});

mountPlayGallery('treat', models);
