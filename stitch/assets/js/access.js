(function initializeAccessPage() {
  const auth = window.lifeWordAuth;
  const form = document.querySelector('[data-auth-form]');
  const message = document.querySelector('[data-auth-message]');
  const submitButton = document.querySelector('[data-auth-submit]');
  const toggleButton = document.querySelector('[data-auth-toggle]');
  const welcome = document.querySelector('[data-auth-welcome]');
  const continueSignedIn = document.querySelector('[data-auth-continue]');
  const signOutButton = document.querySelector('[data-action="sign-out"]');
  const recoveryButton = document.querySelector('[data-auth-recovery]');
  const recoveryForm = document.querySelector('[data-password-recovery]');
  const recoveryMessage = document.querySelector('[data-recovery-message]');
  const recoverySubmit = document.querySelector('[data-recovery-submit]');
  const recoveryBack = document.querySelector('[data-recovery-back]');
  const emailGroup = document.querySelector('[data-recovery-email]');
  const passkeyGroup = document.querySelector('[data-recovery-passkey]');
  const passwordGroup = document.querySelector('[data-recovery-password]');
  const params = new URLSearchParams(window.location.search);
  let isSignUp = false;
  let recoveryStep = 'email';
  let passwordRecoveryActive = false;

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

  function showRecoveryMessage(text, isError) {
    recoveryMessage.textContent = text;
    recoveryMessage.style.color = isError ? '#b91c1c' : '';
  }

  function setRecoveryStep(step) {
    recoveryStep = step;
    const emailInput = recoveryForm.elements.email;
    const passkeyInput = recoveryForm.elements.passkey;
    const passwordInput = recoveryForm.elements.password;

    emailGroup.hidden = step !== 'email';
    emailInput.disabled = step !== 'email';
    emailInput.required = step === 'email';
    passkeyGroup.hidden = step !== 'passkey';
    passkeyInput.disabled = step !== 'passkey';
    passkeyInput.required = step === 'passkey';
    passwordGroup.hidden = step !== 'password';
    passwordInput.disabled = step !== 'password';
    passwordInput.required = step === 'password';

    if (step === 'email') recoverySubmit.textContent = 'Send passkey';
    if (step === 'passkey') recoverySubmit.textContent = 'Confirm passkey';
    if (step === 'password') recoverySubmit.textContent = 'Create new password';
  }

  function openRecovery() {
    recoveryForm.elements.email.value = form.elements.email.value.trim();
    form.hidden = true;
    recoveryForm.hidden = false;
    recoveryButton.hidden = true;
    setRecoveryStep('email');
    showRecoveryMessage('', false);
    recoveryForm.elements.email.focus();
  }

  function openPasswordReset() {
    passwordRecoveryActive = true;
    form.hidden = true;
    continueSignedIn.hidden = true;
    signOutButton.hidden = true;
    recoveryForm.hidden = false;
    setRecoveryStep('password');
    showRecoveryMessage('Create a new password for your account.', false);
    recoveryForm.elements.password.focus();
  }

  function updateSignedInUi(user) {
    if (passwordRecoveryActive) {
      openPasswordReset();
      return;
    }
    continueSignedIn.hidden = !user;
    signOutButton.hidden = !user;
    form.hidden = Boolean(user);
    welcome.textContent = user ? `Signed in as ${user.email}.` : '';
  }

  function setAuthMode(signUp) {
    isSignUp = signUp;
    recoveryButton.hidden = signUp;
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
      window.localStorage.setItem('life-word-entry-choice', 'guest');
      window.location.assign(new URL('../index.html', window.location.href).href);
    } catch (error) {
      console.error('Unable to continue as a guest.', error);
      showMessage(error.message || 'Unable to continue as a guest.', true);
    }
  });

  document.querySelector('[data-action="continue-contributor"]').addEventListener('click', () => {
    window.localStorage.setItem('life-word-entry-choice', 'contributor');
    window.location.assign(getNextUrl());
  });

  signOutButton.addEventListener('click', async () => {
    signOutButton.disabled = true;
    try {
      await auth.signOut();
      window.localStorage.removeItem('life-word-entry-choice');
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

  recoveryButton.addEventListener('click', openRecovery);

  recoveryBack.addEventListener('click', async () => {
    if (passwordRecoveryActive) {
      try {
        await auth.signOut();
      } catch (error) {
        console.error('Unable to leave password reset.', error);
      }
    }
    passwordRecoveryActive = false;
    recoveryForm.hidden = true;
    form.hidden = false;
    recoveryButton.hidden = false;
    showMessage('', false);
  });

  recoveryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = recoveryForm.elements.email.value.trim();
    recoverySubmit.disabled = true;

    try {
      if (recoveryStep === 'email') {
        await auth.requestPasswordReset(email);
        setRecoveryStep('passkey');
        showRecoveryMessage('Enter the passkey sent to your email.', false);
        recoveryForm.elements.passkey.focus();
      } else if (recoveryStep === 'passkey') {
        await auth.verifyPasswordResetPasskey(
          email,
          recoveryForm.elements.passkey.value.trim()
        );
        setRecoveryStep('password');
        showRecoveryMessage('Passkey confirmed. Create a new password.', false);
        recoveryForm.elements.password.focus();
      } else {
        await auth.updatePassword(recoveryForm.elements.password.value);
        window.localStorage.setItem('life-word-entry-choice', 'contributor');
        window.location.assign(getNextUrl());
      }
    } catch (error) {
      console.error('Password recovery failed.', error);
      showRecoveryMessage(error.message || 'Unable to reset your password. Please try again.', true);
    } finally {
      recoverySubmit.disabled = false;
    }
  });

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
          await auth.signIn(email, password);
        }
      } else {
        await auth.signIn(email, password);
      }

      window.localStorage.setItem('life-word-entry-choice', 'contributor');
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

  auth.onPasswordRecovery(openPasswordReset);
})();
