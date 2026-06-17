/*
  Contact page client-side submission (NO backend).
  Stores messages in localStorage for demo purposes.
*/

(function () {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('contactNote');
  if (!form) return;

  const LS_CONTACT = 'neonforge.contact.v1'; // array of {name,email,message,createdAt}

  function setNote(msg, isError) {
    if (!note) return;
    note.textContent = msg || '';
    note.style.color = isError ? 'rgba(255,79,216,.95)' : 'var(--muted)';
  }

  function loadMessages() {
    try {
      const raw = localStorage.getItem(LS_CONTACT);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveMessages(messages) {
    localStorage.setItem(LS_CONTACT, JSON.stringify(messages));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName')?.value?.trim();
    const email = document.getElementById('contactEmail')?.value?.trim();
    const message = document.getElementById('contactMessage')?.value?.trim();

    if (!name || name.length < 2) return setNote('Please enter your name.', true);
    if (!email) return setNote('Please enter your email.', true);
    if (!message || message.length < 8) return setNote('Message must be at least 8 characters.', true);

    try {
      setNote('Sending message…');

      const messages = loadMessages();
      messages.push({ name, email, message, createdAt: Date.now() });
      saveMessages(messages);

      setNote('Message sent successfully. We’ll get back to you soon.');
      form.reset();
    } catch (err) {
      setNote(err?.message || 'Could not send message.', true);
    }
  });
})();


