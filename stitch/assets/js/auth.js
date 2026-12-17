(function initializeAuth() {
  const client = window.lifeWordSupabase;
  if (!client) throw new Error('Supabase client is not configured.');

  let currentUser = null;
  let initializationError = null;
  let passwordRecoveryPending = false;
  const passwordRecoveryListeners = new Set();
  const accessPage = window.location.pathname.endsWith('/access.html');
  const dashboardPage = window.location.pathname.endsWith('/dashboard.html');
  const isAuthPage = document.body.dataset.authPage === 'true';

  function getAccessUrl(nextUrl) {
    const relativePath = window.location.pathname.includes('/stitch/')
      ? 'access.html'
      : 'stitch/access.html';
    const url = new URL(relativePath, window.location.href);
    if (nextUrl && !accessPage) url.searchParams.set('next', nextUrl);
    return url.href;
  }

  function updateUi() {
    const signedIn = Boolean(currentUser);
    const status = document.querySelector('[data-auth-status]');
    const signInLink = document.querySelector('[data-auth-open]');
    const signOutButton = document.querySelector('[data-auth-signout]');

    if (status) {
      status.textContent = initializationError
        ? 'Unable to restore your sign-in. Reload this page to try again.'
        : signedIn
          ? `Signed in as ${currentUser.email}`
          : 'Browsing as a guest. Sign in only when contributing.';
    }
    if (signInLink) signInLink.hidden = signedIn;
    if (signOutButton) signOutButton.hidden = !signedIn;

    document.querySelectorAll('.assembly-card-delete').forEach((button) => {
      button.hidden = !signedIn || button.dataset.ownerId !== currentUser.id;
    });

    document.querySelectorAll('[data-auth-continue]').forEach((element) => {
      element.hidden = !signedIn;
    });
  }

  if (dashboardPage && !isAuthPage) {
    const main = document.querySelector('main');
    if (main) {
      const accountBar = document.createElement('section');
      accountBar.className = 'flex flex-wrap items-center justify-between gap-3 p-4 bg-light-surface-container-lowest border border-blue-border rounded-md shadow-sm';

      const status = document.createElement('p');
      status.className = 'font-body text-body-sm text-light-on-surface-variant';
      status.dataset.authStatus = '';

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-2';

      const signInLink = document.createElement('a');
      signInLink.href = getAccessUrl(window.location.href);
      signInLink.dataset.authOpen = '';
      signInLink.className = 'px-4 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md';
      signInLink.textContent = 'Sign in';

      const signOutButton = document.createElement('button');
      signOutButton.type = 'button';
      signOutButton.hidden = true;
      signOutButton.dataset.authSignout = '';
      signOutButton.className = 'px-4 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md';
      signOutButton.textContent = 'Sign out';
      signOutButton.addEventListener('click', async () => {
        signOutButton.disabled = true;
        try {
          await window.lifeWordAuth.signOut();
          window.localStorage.removeItem('life-word-entry-choice');
          updateUi();
        } catch (error) {
          console.error('Sign out failed.', error);
          window.alert(error.message || 'Unable to sign out. Please try again.');
        } finally {
          signOutButton.disabled = false;
        }
      });

      actions.append(signInLink, signOutButton);
      accountBar.append(status, actions);
      main.prepend(accountBar);
    }
  }

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      passwordRecoveryPending = true;
      passwordRecoveryListeners.forEach((listener) => listener());
    }
    currentUser = session && session.user;
    initializationError = null;
    updateUi();
  });

  const ready = client.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      currentUser = data.session && data.session.user;
      updateUi();
      return currentUser;
    })
    .catch((error) => {
      initializationError = error;
      console.error('Unable to restore sign-in session.', error);
      updateUi();
      return null;
    });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest(
      '[data-action="show-dialog"][data-dialog="upload-modal"], [data-action="show-dialog"][data-dialog="create-report-modal"]'
    );
    if (!trigger) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    requireUser()
      .then((user) => {
        if (user) document.getElementById(trigger.dataset.dialog).showModal();
      })
      .catch((error) => {
        console.error('Unable to verify contributor access.', error);
        window.alert(error.message || 'Unable to verify your sign-in. Please try again.');
      });
  }, true);

  async function requireUser() {
    await ready;
    if (initializationError) throw initializationError;
    if (currentUser) return currentUser;

    window.location.assign(getAccessUrl(window.location.href));
    return null;
  }

  async function signIn(email, password) {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) throw error;
    currentUser = data.user;
    updateUi();
    return data;
  }

  async function signUp(email, password) {
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password
    });
    if (error) throw error;
    if (data.session) {
      currentUser = data.session.user;
      updateUi();
    }
    return data;
  }

  async function signOut() {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    currentUser = null;
    updateUi();
  }

  async function requestPasswordReset(email) {
    const { error } = await client.auth.resetPasswordForEmail(email.trim());
    if (error) throw error;
  }

  async function verifyPasswordResetPasskey(email, token) {
    const { data, error } = await client.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: 'recovery'
    });
    if (error) throw error;
    currentUser = data.user;
    updateUi();
    return data;
  }

  async function updatePassword(password) {
    const { data, error } = await client.auth.updateUser({ password });
    if (error) throw error;
    currentUser = data.user;
    updateUi();
    return data;
  }

  window.lifeWordAuth = {
    ready,
    requireUser,
    signIn,
    signUp,
    signOut,
    requestPasswordReset,
    verifyPasswordResetPasskey,
    updatePassword,
    onPasswordRecovery: (listener) => {
      passwordRecoveryListeners.add(listener);
      if (passwordRecoveryPending) listener();
      return () => passwordRecoveryListeners.delete(listener);
    },
    getCurrentUser: () => currentUser
  };
})();
