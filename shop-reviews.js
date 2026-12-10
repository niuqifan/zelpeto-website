(() => {
  const reviews = document.querySelector('#shop-reviews');
  const track = reviews.querySelector('.shop-review-track');
  const count = track.children.length;
  if (count < 2) return;

  const controls = reviews.querySelector('.shop-review-controls');
  const playback = controls.querySelector('[data-review-playback]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let shouldPlay = true;
  let inView = false;
  let timer;

  controls.hidden = false;
  track.tabIndex = 0;

  function move(step) {
    const current = Math.round(track.scrollLeft / track.clientWidth);
    const next = (current + step + count) % count;
    const behavior = reducedMotion.matches || Math.abs(next - current) > 1 ? 'auto' : 'smooth';
    track.scrollTo({left: next * track.clientWidth, behavior});
  }

  function updatePlayback() {
    clearInterval(timer);
    playback.hidden = reducedMotion.matches;
    playback.textContent = shouldPlay ? 'Pause' : 'Play';
    if (shouldPlay && inView && !reducedMotion.matches && !document.hidden && !reviews.matches(':hover, :focus-within')) {
      timer = setInterval(() => move(1), 7200);
    }
  }

  for (const button of controls.querySelectorAll('[data-review-step]')) {
    button.addEventListener('click', () => move(Number(button.dataset.reviewStep)));
  }
  playback.addEventListener('click', () => {
    shouldPlay = !shouldPlay;
    updatePlayback();
  });
  track.addEventListener('keydown', event => {
    const steps = {ArrowLeft: -1, ArrowRight: 1};
    if (!steps[event.key]) return;
    event.preventDefault();
    move(steps[event.key]);
  });
  for (const name of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    reviews.addEventListener(name, () => requestAnimationFrame(updatePlayback));
  }
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .4;
    updatePlayback();
  }, {threshold: .4});
  observer.observe(reviews);
  updatePlayback();
})();
