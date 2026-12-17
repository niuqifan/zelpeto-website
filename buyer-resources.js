(() => {
  const menu = document.querySelector('.resource-header .nav-dropdown');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const contents = document.querySelector('.training-toc');
  if (contents) {
    const links = [...contents.querySelectorAll('a[href^="#"]')];
    function highlightSection() {
      const active = links.find(link => link.hash === location.hash) ?? links[0];
      links.forEach(link => {
        if (link === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('hashchange', highlightSection);
    highlightSection();
  }

  const filters = document.querySelector('.buyer-topics');
  if (!filters) return;
  const search = document.querySelector('.buyer-search');
  const input = search.querySelector('input');
  const empty = document.querySelector('.buyer-empty');
  const status = document.querySelector('#buyer-status');
  const topics = [...filters.querySelectorAll('[data-topic]')];
  const questions = [...document.querySelectorAll('#buyer-answers details')].map(element => ({
    element,
    topics: element.dataset.topics.split(' '),
    index: (element.querySelector('summary').textContent + ' ' + element.dataset.keywords).toLowerCase()
  }));
  let topic = '';
  function filterQuestions() {
    const words = input.value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    const visible = questions.filter(question =>
      (!topic || question.topics.includes(topic)) && words.every(word => question.index.includes(word)));
    for (const question of questions) {
      question.element.hidden = !visible.includes(question);
      question.element.open = visible[0] === question;
    }
    empty.hidden = visible.length > 0;
    status.textContent = visible.length + (visible.length === 1 ? ' question found.' : ' questions found.');
  }
  function selectTopic(value) {
    topic = value;
    if (!topic) input.value = '';
    topics.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));
    filterQuestions();
  }
  topics.forEach(button => button.addEventListener('click', () => selectTopic(button.dataset.topic)));
  empty.querySelector('button').addEventListener('click', () => {
    selectTopic('');
    input.focus();
  });
  search.addEventListener('submit', event => {
    event.preventDefault();
    filterQuestions();
  });
  input.addEventListener('input', filterQuestions);
  filters.hidden = search.hidden = false;
  filterQuestions();
})();
