(() => {
  const contact = document.querySelector('.floating-contact') ?? document.createElement('aside');
  if (!contact.isConnected) {
    contact.className = 'floating-contact';
    contact.setAttribute('aria-label', 'Quick contact');
    document.body.append(contact);
  }

  const chat = document.createElement('a');
  chat.className = 'whatsapp-fab';
  chat.href = 'https://wa.me/8617629173592';
  chat.target = '_blank';
  chat.rel = 'noopener noreferrer';
  chat.setAttribute('aria-label', 'Chat with ZELPETO on WhatsApp');
  chat.title = 'Chat on WhatsApp';
  chat.innerHTML = `<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" focusable="false">
    <ellipse cx="14" cy="23" rx="7" ry="10" transform="rotate(-28 14 23)"/>
    <ellipse cx="27" cy="14" rx="7" ry="10" transform="rotate(-8 27 14)"/>
    <ellipse cx="42" cy="16" rx="7" ry="10" transform="rotate(14 42 16)"/>
    <ellipse cx="53" cy="28" rx="7" ry="10" transform="rotate(30 53 28)"/>
    <path d="M15 46c0-8 7-17 16-17s18 11 18 19c0 7-6 11-12 8-4-2-7-2-11 0-7 3-12-2-11-10Z"/>
  </svg>`;
  contact.prepend(chat);
})();
