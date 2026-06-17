/*
  Mock client-side authentication for NeonForge (NO backend).
  - Signup/Login are stored in localStorage.
  - This is easy to deploy on static hosts, but NOT secure.
*/

(function () {
  const byId = (id) => document.getElementById(id);

  const LS_USERS = 'neonforge.users.v1'; // { [email]: { id, email, password } }
  const LS_SESSION = 'neonforge.session.v1'; // { user: { id, email } }

  function setNote(noteEl, msg, isError) {
    if (!noteEl) return;
    noteEl.textContent = msg || '';
    noteEl.style.color = isError ? 'rgba(255,79,216,.95)' : 'var(--muted)';
  }

  function isValidEmail(email) {
    return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function loadUsers() {
    try {
      const raw = localStorage.getItem(LS_USERS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(LS_USERS, JSON.stringify(users));
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(LS_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    localStorage.setItem(LS_SESSION, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(LS_SESSION);
  }

  async function getMe() {
    const session = loadSession();
    if (!session?.user) return { ok: true, user: null };
    return { ok: true, user: session.user };
  }

  function initLogin() {
    const form = byId('loginForm');
    if (!form) return;

    const emailEl = byId('loginEmail');
    const pwEl = byId('loginPassword');
    const noteEl = byId('loginNote');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = emailEl?.value?.trim();
      const password = pwEl?.value;

      if (!isValidEmail(email)) return setNote(noteEl, 'Enter a valid email address.', true);
      if (!password || password.length < 1) return setNote(noteEl, 'Enter your password.', true);

      try {
        setNote(noteEl, 'Logging in…');

        const emailNorm = email.toLowerCase();
        const users = loadUsers();
        const user = users[emailNorm];

        if (!user || user.password !== password) {
          setNote(noteEl, 'Invalid email or password.', true);
          return;
        }

        saveSession({ user: { id: user.id, email: user.email } });
        setNote(noteEl, 'Login successful. Redirecting…');
        setTimeout(() => {
          window.location.href = '/';
        }, 600);
      } catch (err) {
        setNote(noteEl, err?.message || 'Login failed.', true);
      }
    });
  }

  function initSignup() {
    const form = byId('signupForm');
    if (!form) return;

    const emailEl = byId('signupEmail');
    const pwEl = byId('signupPassword');
    const confirmEl = byId('signupConfirm');
    const noteEl = byId('signupNote');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = emailEl?.value?.trim();
      const password = pwEl?.value;
      const confirm = confirmEl?.value;

      if (!isValidEmail(email)) return setNote(noteEl, 'Enter a valid email address.', true);
      if (!password || password.length < 8) return setNote(noteEl, 'Password must be at least 8 characters.', true);
      if (password !== confirm) return setNote(noteEl, 'Passwords do not match.', true);

      try {
        setNote(noteEl, 'Creating account…');

        const emailNorm = email.toLowerCase();
        const users = loadUsers();

        if (users[emailNorm]) {
          setNote(noteEl, 'Email already exists. Please log in.', true);
          return;
        }

        const id = Math.floor(Date.now() / 10);
        users[emailNorm] = { id, email: emailNorm, password };
        saveUsers(users);

        saveSession({ user: { id, email: emailNorm } });

        setNote(noteEl, 'Account created. Redirecting…');
        setTimeout(() => {
          window.location.href = '/';
        }, 650);
      } catch (err) {
        setNote(noteEl, err?.message || 'Signup failed.', true);
      }
    });
  }

  function initLogoutButton() {
    const logout = document.querySelector('[data-action="logout"]');
    if (!logout) return;

    logout.addEventListener('click', () => {
      clearSession();
      window.location.href = '/';
    });
  }

  function updateIndexAuthUI() {
    const getAccessBtn = document.querySelector('[data-open="auth"]');
    const authState = document.querySelector('[data-auth-state]');
    const logoutBtn = document.querySelector('[data-action="logout"]');

    if (!authState && !logoutBtn && !getAccessBtn) return;

    getMe()
      .then(({ user }) => {
        const loggedIn = !!user;
        if (authState) authState.textContent = loggedIn ? `Logged in as ${user.email}` : 'Not logged in';
        if (logoutBtn) logoutBtn.style.display = loggedIn ? 'inline-flex' : 'none';
        if (getAccessBtn) getAccessBtn.style.display = loggedIn ? 'none' : '';
      })
      .catch(() => {
        if (authState) authState.textContent = 'Auth unavailable';
      });
  }

  window.addEventListener('DOMContentLoaded', () => {
    initLogin();
    initSignup();
    initLogoutButton();
    updateIndexAuthUI();
  });
})();


