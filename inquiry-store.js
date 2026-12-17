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
    for (const row of rows) params.append('collection', row.id);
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

  window.ZelpetoInquiry = { key, products, read, change, sampleParams };
})();
