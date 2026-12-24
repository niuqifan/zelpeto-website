(() => {
  const header = document.querySelector('.enrichment-header');
  const nav = header.querySelector('.header-content > nav');
  const search = header.querySelector('.site-search');
  const toggle = document.createElement('button');
  nav.id = 'main-navigation';
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-label', 'Main menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/><path d="M5 5l14 14M19 5L5 19"/></svg>';
  nav.before(toggle);

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (open && search) search.open = false;
    if (!open) nav.querySelectorAll('details[open]').forEach(group => group.open = false);
  }

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (toggle.contains(event.target) || toggle.getAttribute('aria-expanded') !== 'true') return;
    if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && event.target !== toggle) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    const group = nav.querySelector('details[open]');
    if (group) {
      group.open = false;
      group.querySelector('summary').focus();
    } else {
      setMenu(false);
      toggle.focus();
    }
  });
  const compact = matchMedia('(max-width: 1024px)');
  compact.addEventListener('change', () => setMenu(false));
  window.addEventListener('pagehide', () => setMenu(false));

  // The hero already offers the same actions.
  const actions = document.querySelector('.enrichment-hero .hero-actions, .detail-hero .detail-actions');
  if (actions && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('hero-actions-visible', entry.isIntersecting);
    });
    observer.observe(actions);
  }

  // Keep contact shortcuts out of the way of the buyer's form and its send controls.
  const form = document.querySelector('#quote, #sample-form, #contact-form, #combined-form, #pack-inquiry, #oem-project-form');
  if (form && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('inquiry-visible', entry.isIntersecting);
    }, {rootMargin: '12px 0px'});
    observer.observe(form);
  }
})();
