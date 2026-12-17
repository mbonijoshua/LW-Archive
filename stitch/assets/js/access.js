(function initializeAccessPage() {
  const auth = window.lifeWordAuth;
  const form = document.querySelector('[data-auth-form]');
  const message = document.querySelector('[data-auth-message]');
  const submitButton = document.querySelector('[data-auth-submit]');
  const toggleButton = document.querySelector('[data-auth-toggle]');
  const welcome = document.querySelector('[data-auth-welcome]');
  const continueSignedIn = document.querySelector('[data-auth-continue]');
  const signOutButton = document.querySelector('[data-action="sign-out"]');
  const params = new URLSearchParams(window.location.search);
  let isSignUp = false;

  function getNextUrl() {
    const requestedUrl = params.get('next');
    if (!requestedUrl) return new URL('../index.html', window.location.href).href;

    try {
      const target = new URL(requestedUrl, window.location.href);
      if (target.origin === window.location.origin &&
          !target.pathname.endsWith('/access.html')) {
        return target.href;
      }
    } catch (error) {
      console.error('Invalid post-sign-in destination.', error);
    }
    return new URL('../index.html', window.location.href).href;
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.style.color = isError ? '#b91c1c' : '';
  }

  function updateSignedInUi(user) {
    continueSignedIn.hidden = !user;
    signOutButton.hidden = !user;
    form.hidden = Boolean(user);
    welcome.textContent = user ? `Signed in as ${user.email}.` : '';
  }

  function setAuthMode(signUp) {
    isSignUp = signUp;
    document.getElementById('contributor-heading').textContent =
      isSignUp ? 'Create a contributor account' : 'Contributor sign in';
    form.elements.password.autocomplete = isSignUp ? 'new-password' : 'current-password';
    submitButton.textContent = isSignUp ? 'Create account' : 'Sign in';
    toggleButton.textContent = isSignUp ? 'I already have an account' : 'Create a contributor account';
    showMessage('', false);
  }

  document.querySelector('[data-action="continue-guest"]').addEventListener('click', async () => {
    try {
      await auth.ready;
      if (auth.getCurrentUser()) await auth.signOut();
      window.sessionStorage.setItem('life-word-entry-choice', 'guest');
      window.location.assign(new URL('../index.html', window.location.href).href);
    } catch (error) {
      console.error('Unable to continue as a guest.', error);
      showMessage(error.message || 'Unable to continue as a guest.', true);
    }
  });

  document.querySelector('[data-action="continue-contributor"]').addEventListener('click', () => {
    window.sessionStorage.setItem('life-word-entry-choice', 'contributor');
    window.location.assign(getNextUrl());
  });

  signOutButton.addEventListener('click', async () => {
    signOutButton.disabled = true;
    try {
      await auth.signOut();
      window.sessionStorage.removeItem('life-word-entry-choice');
      updateSignedInUi(null);
      setAuthMode(false);
    } catch (error) {
      console.error('Sign out failed.', error);
      showMessage(error.message || 'Unable to sign out. Please try again.', true);
    } finally {
      signOutButton.disabled = false;
    }
  });

  toggleButton.addEventListener('click', () => setAuthMode(!isSignUp));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    toggleButton.disabled = true;
    showMessage(isSignUp ? 'Creating your account...' : 'Signing in...', false);

    try {
      const email = form.elements.email.value.trim();
      const password = form.elements.password.value;
      if (isSignUp) {
        const result = await auth.signUp(email, password);
        if (!result.session) {
          setAuthMode(false);
          form.elements.email.value = email;
          showMessage('Account created. Check your email to confirm it, then sign in here.', false);
          return;
        }
      } else {
        await auth.signIn(email, password);
      }

      window.sessionStorage.setItem('life-word-entry-choice', 'contributor');
      window.location.assign(getNextUrl());
    } catch (error) {
      console.error('Contributor authentication failed.', error);
      showMessage(error.message || 'Unable to authenticate. Please try again.', true);
    } finally {
      submitButton.disabled = false;
      toggleButton.disabled = false;
    }
  });

  auth.ready.then((user) => {
    updateSignedInUi(user);
  });
})();
