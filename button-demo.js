(() => {
  const demo = document.querySelector('#sound-demo');
  const figure = demo.closest('figure');
  const photo = figure.querySelector('img');
  const status = figure.querySelector('[role="status"]');
  const spots = demo.querySelectorAll('[data-cue]');
  const audio = new Audio();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let feedbackAnimations = [];
  let activeSpot;
  let playbackId = 0;

  function alignSpots() {
    // Match the offset and scale of the photo's object-fit: cover crop.
    const width = photo.width;
    const height = photo.height;
    const sourceWidth = photo.naturalWidth || Number(photo.getAttribute('width'));
    const sourceHeight = photo.naturalHeight || Number(photo.getAttribute('height'));
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const fittedWidth = sourceWidth * scale;
    const fittedHeight = sourceHeight * scale;
    const [positionX, positionY] = getComputedStyle(photo).objectPosition.split(' ').map(parseFloat);
    const offsetX = (width - fittedWidth) * positionX / 100;
    const offsetY = (height - fittedHeight) * positionY / 100;

    for (const spot of spots) {
      spot.style.left = `${offsetX + fittedWidth * Number(spot.dataset.x)}px`;
      spot.style.top = `${offsetY + fittedHeight * Number(spot.dataset.y)}px`;
    }
  }

  function clearHighlight() {
    activeSpot?.classList.remove('is-playing');
    for (const animation of feedbackAnimations) animation.cancel();
    feedbackAnimations = [];
  }

  function showFeedback(spot) {
    spot.classList.add('is-playing');
    if (reducedMotion.matches || typeof spot.animate !== 'function') return;

    feedbackAnimations.push(spot.animate(
      [{scale: '.84'}, {scale: '1.13', offset: .55}, {scale: '1'}],
      {duration: 340, easing: 'cubic-bezier(.25,.7,.34,1)'}
    ));
    for (const [index, wave] of [...spot.querySelectorAll('.sound-wave')].entries()) {
      feedbackAnimations.push(wave.animate(
        [{transform: 'scale(1)', opacity: .94}, {transform: 'scale(2.5)', opacity: 0}],
        {duration: 680, delay: index * 120, easing: 'ease-out'}
      ));
    }
  }

  audio.addEventListener('ended', () => {
    if (!activeSpot || !audio.ended) return;
    clearHighlight();
    status.textContent = `“${activeSpot.dataset.cue}” · Tap to replay`;
  });

  for (const spot of spots) {
    spot.addEventListener('click', () => {
      const request = ++playbackId;
      clearHighlight();
      activeSpot = spot;
      audio.pause();
      audio.src = spot.dataset.audio;
      showFeedback(spot);
      status.textContent = `Playing “${spot.dataset.cue}”`;

      audio.play().catch(() => {
        if (request !== playbackId) return;
        clearHighlight();
        status.textContent = `Audio unavailable · This button says “${spot.dataset.cue}”`;
      });
    });
  }

  if (!demo.hasAttribute('data-fixed-positions')) {
    alignSpots();
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(alignSpots).observe(figure);
    } else {
      window.addEventListener('resize', alignSpots);
    }
  }
  demo.hidden = false;
  status.hidden = false;
})();
