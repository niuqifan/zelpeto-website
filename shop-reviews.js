(() => {
  const reviews = document.querySelector('#shop-reviews');
  const track = reviews.querySelector('.shop-review-track');
  const originals = track.querySelector('.shop-review-set');
  if (originals.children.length < 2) return;

  const controls = reviews.querySelector('.shop-review-controls');
  const playback = controls.querySelector('[data-review-playback]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverDevice = window.matchMedia('(hover: hover)');
  const copies = [originals.cloneNode(true), originals.cloneNode(true)];
  for (const copy of copies) {
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
  }
  track.prepend(copies[0]);
  track.append(copies[1]);

  let shouldPlay = true;
  let inView = false;
  let cycleWidth = 0;
  let cardStep = 0;
  let looping = false;
  let frame = 0;
  let previousTime = 0;
  let animatedPosition = 0;
  let settleTimer;
  let drag;

  function wrap(position) {
    return cycleWidth + ((position % cycleWidth) + cycleWidth) % cycleWidth;
  }

  function animate(time) {
    if (previousTime) {
      const elapsed = Math.min(time - previousTime, 50);
      animatedPosition = wrap(animatedPosition + elapsed * .028);
      track.scrollLeft = animatedPosition;
    }
    previousTime = time;
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    frame = 0;
    playback.hidden = reducedMotion.matches;
    playback.textContent = shouldPlay ? 'Pause' : 'Play';
    const hovering = hoverDevice.matches && reviews.matches(':hover');
    const reading = reviews.matches(':focus-within') && document.activeElement !== playback;
    if (looping && shouldPlay && inView && !reducedMotion.matches && !document.hidden &&
        !hovering && !drag && !settleTimer && !reading) {
      previousTime = 0;
      animatedPosition = wrap(track.scrollLeft);
      frame = requestAnimationFrame(animate);
    }
  }

  function snapBackAfterScroll() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settleTimer = undefined;
      if (looping && !drag && (track.scrollLeft < cycleWidth || track.scrollLeft >= 2 * cycleWidth)) {
        track.scrollLeft = wrap(track.scrollLeft);
      }
      updatePlayback();
    }, 150);
  }

  function move(step) {
    if (!looping) return;
    const position = wrap(track.scrollLeft);
    if (Math.abs(position - track.scrollLeft) > 2) track.scrollLeft = position;
    const card = (position - cycleWidth) / cardStep;
    const index = step > 0 ? Math.floor(card + .01) + 1 : Math.ceil(card - .01) - 1;
    snapBackAfterScroll();
    updatePlayback();
    track.scrollTo({left: cycleWidth + index * cardStep, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
  }

  function measure() {
    const previousPhase = cycleWidth && looping ? (track.scrollLeft % cycleWidth) / cycleWidth : 0;
    cycleWidth = originals.getBoundingClientRect().width;
    cardStep = cycleWidth / originals.children.length;
    looping = cycleWidth > track.clientWidth;
    for (const copy of copies) copy.hidden = !looping;
    track.toggleAttribute('data-looping', looping);
    controls.hidden = !looping;
    track.scrollLeft = looping ? cycleWidth * (1 + previousPhase) : 0;
    updatePlayback();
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
    if (!looping || !steps[event.key]) return;
    event.preventDefault();
    move(steps[event.key]);
  });
  track.addEventListener('pointerdown', event => {
    if (!looping || !event.isPrimary || event.button !== 0) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, active: false};
    track.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') event.preventDefault();
    updatePlayback();
  });
  track.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const deltaX = drag.x - event.clientX;
    if (!drag.active && Math.abs(deltaX) < Math.max(5, Math.abs(drag.y - event.clientY))) return;
    drag.active = true;
    drag.x = event.clientX;
    track.classList.add('is-dragging');
    track.scrollLeft = wrap(track.scrollLeft + deltaX);
  });
  track.addEventListener('lostpointercapture', event => {
    if (!drag || drag.id !== event.pointerId) return;
    drag = undefined;
    track.classList.remove('is-dragging');
    updatePlayback();
  });
  track.addEventListener('scroll', () => {
    if (looping && !frame && !drag) snapBackAfterScroll();
  }, {passive: true});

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
  new ResizeObserver(measure).observe(track);
  measure();
})();
