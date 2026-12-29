(() => {
  const hero = document.querySelector('.pet-story');
  const find = selector => hero.querySelector(selector);
  const picture = find('#scene-photo');
  const moment = find('.moment');
  const board = find('.button-pads');
  const trigger = find('.watch-story');
  const label = find('.watch-label');
  const shape = find('.round-play path');
  const playIcon = shape.getAttribute('d');
  const film = find('#story-clip');
  const controls = find('.story-controls');
  const exit = find('.exit-clip');
  const mute = find('.mute-clip');
  const timer = find('.time');
  const caption = find('.story-caption');
  const line = find('.line');
  const bar = find('.story-time i');
  const sample = new Audio();
  const firstShot = picture.src;
  const media = JSON.parse(find('#story-media').textContent);
  const scenes = {
    play: ['Let’s play!', picture.alt],
    water: ['Water, please!', 'A tabby presses the white button with the teal base as the golden retriever watches.'],
    treat: ['A treat, please!', 'The dog presses the blue button. Both pets look up expectantly.'],
    love: ['Cuddle time!', 'The tabby presses the lavender button and leans into the golden retriever.']
  };
  const pads = Object.fromEntries([...board.querySelectorAll('button')].map(pad => [pad.dataset.phrase, pad]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let counter = 0, timeout, mode, speaking, loop;
  let onScreen = !('IntersectionObserver' in window);
  let pausedByUser = false, autoPending = !reduced.matches;
  let userMuted = false;
  function display(key) {
    if (picture.dataset.scene !== key) {
      picture.src = key === 'play' ? firstShot : media[key].image;
      picture.alt = scenes[key][1];
      picture.dataset.scene = key;
    }
  }
  picture.dataset.scene = 'play';
  function cue(key) {
    if (speaking === key) return;
    if (speaking) pads[speaking].classList.remove('speaking');
    speaking = key;
    caption.classList.toggle('visible', !!key);
    if (!key) { line.textContent = ''; return; }
    caption.dataset.phrase = key;
    const pad = pads[key];
    pad.classList.add('speaking');
    const at = Math.max(23, Math.min(77, parseFloat(pad.style.getPropertyValue('--x'))));
    caption.style.setProperty('--at', at + '%');
    caption.style.setProperty('--accent', pad.style.getPropertyValue('--ink'));
    line.textContent = scenes[key][0];
  }
  function setLabel(paused) {
    shape.setAttribute('d', paused ? playIcon : 'M5 3h3.5v14H5zM12 3h3.5v14H12Z');
    label.textContent = mode ? (paused ? 'Resume demo' : 'Pause demo') : 'Watch the demo';
    hero.classList.toggle('demo-paused', !!mode && paused);
  }
  function setMuted(value) {
    film.muted = value;
    mute.title = value ? 'Unmute' : 'Mute';
    mute.setAttribute('aria-label', mute.title);
  }
  function reset() {
    autoPending = false;
    pausedByUser = false;
    ++counter;
    clearTimeout(timeout);
    cancelAnimationFrame(loop);
    sample.pause();
    film.pause();
    film.loop = false;
    mode = null;
    caption.setAttribute('aria-live','polite');
    cue(null);
    setLabel(true);
    if (controls.contains(document.activeElement)) trigger.focus({preventScroll:true});
    controls.hidden = film.hidden = true;
    hero.classList.remove('is-showing','auto-demo');
    delete moment.dataset.shot;
    caption.style.removeProperty('--play-x');
    bar.style.transform = 'scaleX(0)';
    timer.textContent = '0:09';
  }
  function select(key) {
    reset();
    display(key);
    cue(key);
    const id = counter;
    sample.src = media[key].sound;
    sample.muted = userMuted;
    sample.play().catch(() => {
      if (id === counter) line.textContent = scenes[key][0] + ' (Audio unavailable)';
    });
    timeout = setTimeout(() => cue(null), 1980);
  }
  function progress() {
    if (!mode) return;
    const t = film.currentTime;
    const duration = mode === 'single' ? 2.98 : film.duration || 9;
    if (mode === 'single' && t >= duration - .015) {
      display('play');
      reset();
      return;
    }
    const shot = t < 2 / 3 ? 'close' : t < 2 ? 'wide' : '';
    if (shot !== (moment.dataset.shot || '')) {
      if (shot) moment.dataset.shot = shot;
      else delete moment.dataset.shot;
      caption.style.setProperty('--play-x',shot ? '56%' : '41.55%');
    }
    const key = t < .68 ? null : t < 2.9 ? 'play' : t < 3.05 ? null : t < 4.86 ? 'water' :
      t < 5.05 ? null : t < 6.86 ? 'treat' : t < 7.05 ? null : 'love';
    cue(key);
    bar.style.transform = 'scaleX(' + t / duration + ')';
    const remaining = '0:0' + Math.max(0, Math.ceil(duration - t));
    if (timer.textContent !== remaining) timer.textContent = remaining;
    if (!film.paused) loop = requestAnimationFrame(progress);
  }
  function playFilm() {
    const id = ++counter;
    // Inline playback on mobile needs a visible video. Keep the photo underneath until ready.
    film.hidden = false;
    film.play().then(() => {
      if (counter !== id) return;
      controls.hidden = false;
      hero.classList.add('is-showing');
      hero.classList.toggle('auto-demo',mode === 'auto');
      setLabel(false);
      cancelAnimationFrame(loop);
      progress();
    }).catch(() => {
      if (counter !== id) return;
      // A refused autoplay request must never trigger a separate audio sample.
      if (mode === 'single') select('play');
      else reset();
    });
  }
  function startFilm(kind) {
    reset();
    mode = kind;
    film.loop = kind === 'auto';
    setMuted(kind === 'auto' || userMuted);
    caption.setAttribute('aria-live',kind === 'auto' ? 'off' : 'polite');
    if (kind === 'single') trigger.focus({preventScroll:true});
    film.currentTime = 0;
    playFilm();
  }
  film.onended = () => {
    if (!mode || mode === 'auto') return;
    display(mode === 'single' ? 'play' : 'love');
    reset();
  };
  for (const [key,pad] of Object.entries(pads)) {
    pad.onclick = () => key === 'play' ? startFilm('single') : select(key);
  }
  trigger.onclick = () => {
    if (!mode) startFilm('tour');
    else if (film.paused) {
      pausedByUser = false;
      playFilm();
    } else {
      pausedByUser = true;
      pauseFilm();
    }
  };
  mute.onclick = () => {
    userMuted = !film.muted;
    setMuted(userMuted);
  };
  exit.onclick = reset;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') reset(); });
  function pauseFilm() {
    ++counter;
    cancelAnimationFrame(loop);
    film.pause();
    setLabel(true);
  }
  function updateVisibility() {
    if (!onScreen || document.hidden) {
      sample.pause();
      if (mode && !film.paused) pauseFilm();
      return;
    }
    if (autoPending) startFilm('auto');
    else if (mode && !pausedByUser && film.paused) playFilm();
  }
  document.addEventListener('visibilitychange',updateVisibility);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      autoPending = false;
      if (mode === 'auto') reset();
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      updateVisibility();
    }).observe(moment);
  }
  board.hidden = false;
  updateVisibility();
  // Preload alternate shots only after the first picture is ready.
  picture.decode().then(() => {
    if (navigator.connection?.saveData) return;
    for (const id of ['water','love','treat']) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = media[id].image;
    }
  }).catch(() => {});
})();
