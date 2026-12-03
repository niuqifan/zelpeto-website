(() => {
  const demo = document.querySelector('#sound-demo');
  const status = demo.closest('figure').querySelector('[role="status"]');
  const audio = new Audio();
  let pressedButton;
  let releaseTimer;
  let requestId = 0;

  for (const button of demo.querySelectorAll('[data-audio]')) {
    button.addEventListener('click', () => {
      clearTimeout(releaseTimer);
      pressedButton?.classList.remove('is-pressing');
      pressedButton = button;
      button.classList.add('is-pressing');
      releaseTimer = setTimeout(() => {
        button.classList.remove('is-pressing');
        pressedButton = undefined;
      }, 155);

      const request = ++requestId;
      const {message, audio: sample} = button.dataset;
      status.textContent = message;
      audio.pause();
      audio.src = sample;
      audio.play().catch(() => {
        if (request === requestId) status.textContent = `${message} · Sound unavailable`;
      });
    });
  }

  demo.hidden = false;
  status.hidden = false;
})();
