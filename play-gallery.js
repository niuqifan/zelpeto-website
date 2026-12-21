// The static photos remain visible if scripts are unavailable.
export function mountPlayGallery(prefix, models) {
  const original = document.querySelector('[data-play-gallery]');
  const slides = [...original.querySelectorAll('img')].map(photo => {
    const id = photo.dataset.toy;
    const card = document.getElementById('model-' + id);
    return {
      photo, name: models[id].name, thumbnail: card.querySelector('img'),
      details: card.querySelector('[data-' + prefix + '-open]'),
      caption: photo.dataset.play || photo.closest('article').querySelector('p').textContent,
    };
  });

  const gallery = document.createElement('div');
  gallery.className = 'play-demo';
  gallery.setAttribute('role', 'region');
  gallery.setAttribute('aria-roledescription', 'carousel');
  gallery.setAttribute('aria-labelledby', prefix + '-use-title');
  gallery.innerHTML = `
    <div class="play-scene">
      <div class="play-photos"></div>
      <div class="play-controls">
        <button type="button" class="play-back" aria-label="Previous toy">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
        </button>
        <button type="button" class="play-forward" aria-label="Next toy">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
        </button>
        <div class="play-dots" aria-hidden="true"></div>
        <button type="button" class="play-toggle"></button>
      </div>
    </div>
    <div class="play-copy">
      <div class="play-text" aria-atomic="true">
        <h3></h3><p></p>
      </div>
      <div class="play-thumbs" role="group" aria-label="Choose a toy to see it in use"></div>
      <button type="button" class="play-details btn lick-primary" aria-haspopup="dialog">View Details <span aria-hidden="true">→</span></button>
    </div>`;
  const photos = gallery.querySelector('.play-photos');
  const dots = gallery.querySelector('.play-dots');
  const thumbs = gallery.querySelector('.play-thumbs');
  const toggle = gallery.querySelector('.play-toggle');
  const text = gallery.querySelector('.play-text');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let visible = false;
  let current = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (!visible || document.hidden || !playing || document.querySelector('dialog[open]')) return;
    timer = setTimeout(() => show(current + 1), 5500);
  }

  function setPlaying(enable) {
    playing = enable;
    toggle.textContent = playing ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    toggle.classList.toggle('is-playing', playing);
    text.setAttribute('aria-live', playing ? 'off' : 'polite');
    schedule();
  }

  function show(index) {
    const backwards = index < current;
    current = (index + slides.length) % slides.length;
    photos.style.setProperty('--slide-in', backwards ? '-5%' : '5%');
    slides.forEach(({ photo }, i) => {
      photo.classList.toggle('is-current', current === i);
      photo.setAttribute('aria-hidden', String(current !== i));
      dots.children[i].classList.toggle('is-current', current === i);
      thumbs.children[i].setAttribute('aria-pressed', String(current === i));
    });
    text.querySelector('h3').textContent = slides[current].name;
    text.querySelector('p').textContent = slides[current].caption;
    schedule();
  }

  function choose(index) {
    setPlaying(false);
    show(index);
  }

  slides.forEach(({ photo, thumbnail, name }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name);
    const toy = thumbnail.cloneNode();
    toy.alt = '';
    button.append(toy);
    button.addEventListener('click', () => choose(index));
    thumbs.append(button);
    dots.append(document.createElement('i'));
    photos.append(photo);
  });
  original.replaceWith(gallery);
  // Some touch browsers suppress the synthetic click just after a swipe.
  // Accept a released tap once, while keeping native mouse and keyboard clicks.
  function bindStep(button, step) {
    let tapped = false;
    button.addEventListener('pointerdown', () => { tapped = false; });
    button.addEventListener('pointerup', event => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      if (!button.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
      tapped = true;
      choose(current + step);
    });
    button.addEventListener('click', event => {
      if (!tapped || event.detail === 0) choose(current + step);
    });
  }
  bindStep(gallery.querySelector('.play-back'), -1);
  bindStep(gallery.querySelector('.play-forward'), 1);
  gallery.querySelector('.play-details').addEventListener('click', () => {
    setPlaying(false);
    // Only an explicit product request may change the active model for quotes/samples.
    slides[current].details.click();
  });
  toggle.addEventListener('click', () => setPlaying(!playing));
  gallery.addEventListener('focusin', event => {
    if (event.target !== toggle) setPlaying(false);
  });
  gallery.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    choose(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (thumbs.contains(event.target)) thumbs.children[current].focus();
  });

  let start;
  photos.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    photos.setPointerCapture(event.pointerId);
    clearTimeout(timer);
  });
  photos.addEventListener('pointerup', event => {
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > Math.max(35, Math.abs(event.clientY - start.y))) {
      choose(current + (dx > 0 ? -1 : 1));
    }
  });
  photos.addEventListener('lostpointercapture', () => { start = null; schedule(); });
  reduced.addEventListener('change', () => { if (reduced.matches) setPlaying(false); });
  document.addEventListener('visibilitychange', schedule);
  document.getElementById(prefix + '-detail').addEventListener('close', schedule);
  show(0);
  setPlaying(playing);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    schedule();
  }, { threshold: .35 }).observe(gallery);
}
