// Match buyer wording consistently in the header, catalog and product results.
window.matchesBuyerSearch = (() => {
  const common = 'wholesale bulk custom private label oem odm supplier pet toys enrichment for dogs cats and in samples pricing with';
  const aliases = { licking: 'lick', dispensing: 'dispenser', recording: 'recordable', vocal: 'voice', sniffing: 'snuffle' };
  function words(text) {
    return (text.toLowerCase().replace(/\bnosework\b/g, 'nose work').match(/[\p{L}\p{N}]+/gu) || []).map(word => {
      const key = word.length > 3 ? word.replace(/s$/, '') : word;
      return Object.hasOwn(aliases, key) ? aliases[key] : key;
    });
  }
  const general = new Set(words(common));
  return (query, text) => {
    const terms = words(query);
    const available = words(text);
    return terms.every(term => general.has(term) || available.some(word => word.startsWith(term)));
  };
})();
