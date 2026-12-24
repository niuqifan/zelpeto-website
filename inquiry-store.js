(() => {
  const key = 'zelpeto.catalog.inquiry';
  const products = {
    'talking-buttons': {
      title: 'Pet Talking Buttons',
      collection: 'Talking Buttons & Training Mats',
      image: 'assets/inquiry-list/talking-buttons.webp',
      url: 'pet-buttons.html',
      details: ['Styles: Round buttons and kits', 'Size: Confirm by model', 'Colors: Multiple options'],
    },
    'snuffle-mats': {
      title: 'Snuffle Mat',
      collection: 'Snuffle Mats',
      image: 'assets/inquiry-list/snuffle-mats.webp',
      url: 'snuffle-mats.html',
      details: ['Styles: Garden / Flower', 'Size: Confirm by style', 'Options: OEM / ODM'],
    },
    'puzzle-toys': {
      title: 'Puzzle Toys',
      collection: 'Puzzle Toys',
      image: 'assets/catalog/puzzle-toys.webp',
      url: 'puzzle-toys.html',
      details: ['Styles: Sliding and rotating puzzles', 'Size: Confirm by style', 'Colors: Confirm available options'],
    },
    'lick-mats': {
      title: 'Lick Mats',
      collection: 'Lick Mats',
      image: 'assets/inquiry-list/lick-mats.webp',
      url: 'lick-mats.html',
      details: ['Shown: Rose style', 'Rose size: 20 × 20 cm', 'Material (rose): Silicone'],
    },
    'treat-dispensers': {
      title: 'Treat Dispensers',
      collection: 'Treat Dispensers',
      image: 'assets/catalog/treat-dispensers.webp',
      url: 'treat-dispensers.html',
      details: ['Styles: Ball and wobble toys', 'Size: Confirm by style', 'Colors: Confirm available options'],
    },
    'training-toys': {
      title: 'Training Toys',
      collection: 'Training Toys',
      image: 'assets/catalog/training-toys.webp',
      url: 'training-toys.html',
      details: ['Styles: Tug, chew and plush toys', 'Size: Confirm by style', 'Packaging: Discuss your preferences'],
    },
  };

  // A search hit can be requested independently of its parent collection.
  const models = [
    ["recordable", "Recordable Talking Buttons", "talking-buttons", "site-services/recordable", "style-title", "voice speech communication sound train training dog cat white base matching mats"],
    ["mats", "Matching Training Mats", "talking-buttons", "site-services/mats", "matching-mats", "interlocking hexagon tiles small buttons communication"],
    ["garden", "Garden Snuffle Mat", "snuffle-mats", "site-services/garden", "garden", "scent sniff nose work slow feeding foraging training enrichment"],
    ["sliding", "Interactive Puzzle Toy", "puzzle-toys", "site-services/sliding", "sliding", "training sliding puzzle toy hide food enrichment"],
    ["ring", "E-TPU Pull Ring", "training-toys", "site-services/ring", "ring", "pull tug chew fetch training"],
    ["cherry", "Cherry Knot Tug Toy", "training-toys", "site-services/cherry", "cherry", "rope tug play training"],
    ["rose", "Rose Slow Feeder Mat", "lick-mats", "lick-mats/rose", "rose", "flower silicone slow feeding"],
    ["pinecone", "Pinecone Treat Toy", "treat-dispensers", "treat-dispensers/pinecone", "pinecone", "pine cone kibble slow feeding"],
    ["carrot", "Carrot Field Snuffle Mat", "snuffle-mats", "snuffle-mats/style-carrot", "carrot", "foldable foraging scent sniff"],
    ["sunflower", "Sunflower Snuffle Mat", "snuffle-mats", "snuffle-mats/style-sunflower", "sunflower", "round flower foraging sniff"],
    ["rotating", "Rotating Puzzle Toy", "puzzle-toys", "puzzle-toys/rotating", "rotating", "turn honeycomb slow feeding"],
    ["maze", "Maze Puzzle Toy", "puzzle-toys", "puzzle-toys/maze", "maze", "tunnel interactive foraging"],
    ["multi", "Multi-Function Feeder Mat", "lick-mats", "lick-mats/multifunction", "multifunction", "bowl texture slow feeding silicone"],
    ["shapes", "Fun Shape Lick Mats", "lick-mats", "lick-mats/shapes", "shapes", "star ice cream"],
    ["spatula", "Textured Lick Mat with Spatula", "lick-mats", "lick-mats/spatula", "spatula", "spreader"],
    ["acorn", "Acorn Slow Feeder Toy", "treat-dispensers", "treat-dispensers/acorn", "acorn", "slow feeding chew"],
    ["shrimp", "Silicone Shrimp Cat Toy", "treat-dispensers", "treat-dispensers/shrimp", "shrimp", "chew silicone cat"],
    ["croissant", "Croissant Chew Treat Toy", "treat-dispensers", "treat-dispensers/croissant", "croissant", "chew silicone"],
    ["wobble", "Wobble Treat Dispenser", "treat-dispensers", "treat-dispensers/wobble", "wobble", "kibble wobble ball interactive"],
    ["coffee", "Coffee Cup Crinkle Toy", "training-toys", "training-toys/coffee", "coffee", "plush squeak"],
    ["croc", "Treat-Hiding Crocodile Toy", "training-toys", "training-toys/croc", "croc", "foraging plush"],
    ["rabbit", "Plush Rabbit Tug Toy", "training-toys", "training-toys/rabbit", "rabbit", "bunny plush"],
    ["mop", "Mop Ball Tug Toy", "training-toys", "training-toys/mop", "mop", "ball rope tug"],
  ];
  const categories = Object.keys(products);
  for (const [id, title, category, image, anchor, keywords] of models) {
    const group = products[category];
    products[id] = {
      title, category, keywords, collection: title,
      url: group.url + '#' + (category === 'talking-buttons' ? anchor : 'model-' + anchor),
      image: 'assets/' + image + '.webp',
      details: [group.collection],
    };
  }

  function normalize(value) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    const rows = [];
    for (const entry of value) {
      // Older versions of the catalog stored an array of collection IDs.
      const item = typeof entry === 'string' ? { id: entry } : entry;
      if (!item || !Object.hasOwn(products, item.id) || seen.has(item.id)) continue;
      seen.add(item.id);
      rows.push({
        id: item.id,
        quantity: Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99999999 ? item.quantity : null,
        customized: item.customized === true,
        included: item.included !== false,
      });
    }
    return rows;
  }

  let memory = [];
  let memoryOnly = false;
  function read() {
    if (!memoryOnly) {
      try {
        memory = normalize(JSON.parse(localStorage.getItem(key)));
      } catch {
        memoryOnly = true;
      }
    }
    return memory.map(row => ({ ...row }));
  }

  function change(mutate) {
    memory = normalize(mutate(read()));
    try {
      localStorage.setItem(key, JSON.stringify(memory));
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }
    return memory.map(row => ({ ...row }));
  }

  function sampleParams(rows) {
    const params = new URLSearchParams({ inquiry_type: 'Sample request' });
    const quantity = rows.reduce((sum, row) => sum + (row.quantity || 0), 0);
    for (const { id } of rows) {
      const product = products[id];
      const collection = id === 'mats' ? 'training-mats' : id === 'recordable' ? 'recordable-buttons' : product.category;
      params.append('collection', collection || id);
    }
    if (quantity > 0 && quantity <= 99999999 && rows.every(row => row.quantity !== null)) {
      params.set('quantity', String(quantity));
    }
    if (rows.some(row => row.customized)) params.set('sample_type', 'custom');
    if (rows.length) {
      params.set('detail_configuration', rows.map(row => products[row.id].collection +
        '\nEstimated order quantity: ' + (row.quantity ?? 'To discuss') +
        '\nCustomization: ' + (row.customized ? 'Requested' : 'Standard options')).join('\n\n'));
    }
    return params;
  }

  window.ZelpetoInquiry = { key, products, categories, read, change, sampleParams };
})();
