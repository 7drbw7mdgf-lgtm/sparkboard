import { authProviders } from './auth-providers.js';
import { $ } from './core.js';

const guestKey = 'sparkboard.guest-session';

function rememberedGuest() {
  try {
    return sessionStorage.getItem(guestKey) === 'yes';
  } catch {
    return false;
  }
}

function rememberGuest() {
  try {
    sessionStorage.setItem(guestKey, 'yes');
  } catch {
    // Private browsing can disable session storage. Guest access still works.
  }
}

export function shouldShowStartup(signedIn, guestChoice) {
  return !signedIn && !guestChoice;
}

export function setupStartupScreen() {
  const screen = $('#start-screen');
  const workspaceOpening = $('#workspace-opening');
  const workspaceEntry = document.documentElement.classList.contains('opening-workspace');
  const title = $('#start-title');
  const authSection = $('#start-auth');
  const form = $('#start-email-form');
  const emailEntry = $('#start-email-entry');
  const email = $('#start-email');
  const submit = $('#start-email-submit');
  const inbox = $('#start-email-inbox');
  const inboxTitle = $('#start-inbox-title');
  const sentTo = $('#start-sent-to');
  const changeEmail = $('#start-change-email');
  const resend = $('#start-resend');
  const guest = $('#start-guest');
  const providers = $('#start-providers');
  const unavailable = $('#start-unavailable');
  const feedback = $('#start-feedback');
  let signInEmail = null;
  let signInProvider = null;
  let pending = false;
  let ready = false;

  const setBackgroundInert = (blocked) => {
    for (const element of document.body.children) {
      if (element !== screen && element !== workspaceOpening && element.tagName !== 'SCRIPT')
        element.inert = blocked;
    }
  };

  function message(text, error = false) {
    feedback.textContent = text;
    feedback.classList.toggle('is-error', error);
  }

  function toggleBusy(busy) {
    pending = busy;
    submit.disabled = busy;
    email.disabled = busy;
    changeEmail.disabled = busy;
    resend.disabled = busy;
    submit.textContent = busy && inbox.hidden ? 'Sending…' : 'Send sign-in link';
    resend.textContent = busy && !inbox.hidden ? 'Sending…' : 'Resend link';
    for (const button of providers.querySelectorAll('button')) button.disabled = busy;
  }

  function scrollToSection(target) {
    const page = screen.querySelector('.landing-page');
    const scroller = page && getComputedStyle(page).overflowY === 'auto' ? page : screen;
    const headerHeight = screen.querySelector('.landing-nav')?.getBoundingClientRect().height || 0;
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      headerHeight -
      8;
    scroller.scrollTo({
      top: Math.max(0, top),
      behavior: target === authSection ? 'instant' : 'smooth',
    });
    if (target === authSection) title.focus({ preventScroll: true });
  }

  function dismiss({ remember = false } = {}) {
    if (remember) rememberGuest();
    screen.hidden = true;
    document.documentElement.classList.remove('opening-workspace');
    screen.setAttribute('aria-busy', 'false');
    setBackgroundInert(false);
  }

  function open({ focusAuth = false } = {}) {
    if (!ready) return;
    screen.hidden = false;
    screen.setAttribute('aria-busy', 'false');
    setBackgroundInert(true);
    screen.scrollTop = 0;
    screen.querySelector('.landing-page')?.scrollTo?.(0, 0);
    if (focusAuth) scrollToSection(authSection);
    else screen.querySelector('#landing-headline')?.focus({ preventScroll: true });
  }

  // A real modal barrier: keyboard navigation cannot reach an unseen canvas.
  screen.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || screen.hidden) return;
    const controls = [
      ...screen.querySelectorAll(
        'a[href], button:not(:disabled):not([hidden]), input:not(:disabled):not([hidden])',
      ),
    ].filter((control) => control.getClientRects().length);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  guest.onclick = () => dismiss({ remember: true });

  const menu = screen.querySelector('.landing-menu');
  screen.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !screen.contains(link)) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    if (menu?.contains(link)) menu.open = false;
    scrollToSection(target);
  });
  screen.addEventListener('pointerdown', (event) => {
    if (!menu?.open || menu.contains(event.target)) return;
    menu.open = false;
  });

  changeEmail.onclick = () => {
    inbox.hidden = true;
    emailEntry.hidden = false;
    message('');
    email.focus();
    email.select();
  };

  form.onsubmit = async (event) => {
    event.preventDefault();
    if (pending || !signInEmail) return;
    if (!email.reportValidity()) return;
    toggleBusy(true);
    message('');
    const address = email.value.trim();
    const resending = !inbox.hidden;
    try {
      await signInEmail(address);
      sentTo.textContent = address;
      inbox.hidden = false;
      emailEntry.hidden = true;
      if (!screen.hidden) {
        inboxTitle.focus();
        if (resending) message('A fresh sign-in link is on its way.');
      }
    } catch (error) {
      message(error.message, true);
    } finally {
      toggleBusy(false);
    }
  };

  providers.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-start-provider]');
    if (!button || pending || !signInProvider) return;
    toggleBusy(true);
    message('');
    try {
      await signInProvider(button.dataset.startProvider);
    } catch {
      message('This sign-in provider is unavailable. Try another option.', true);
      toggleBusy(false);
    }
  });

  setBackgroundInert(true);

  return {
    dismiss,
    open,
    boardReady() {
      if (!workspaceEntry) return;
      dismiss({ remember: true });
      const url = new URL(location.href);
      if (!url.searchParams.has('workspace')) return;
      url.searchParams.delete('workspace');
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    },
    signedIn: () => dismiss(),
    ready({
      user = null,
      emailEnabled = false,
      enabledProviders = [],
      onEmail,
      onProvider,
      error = '',
    } = {}) {
      ready = true;
      signInEmail = emailEnabled ? onEmail : null;
      signInProvider = onProvider || null;
      form.hidden = !emailEnabled;
      const divider = screen.querySelector('.start-divider');
      if (divider) divider.hidden = !(emailEnabled || enabledProviders.length);
      providers.replaceChildren();
      for (const key of enabledProviders) {
        if (!Object.hasOwn(authProviders, key)) continue;
        const button = document.createElement('button');
        button.className = 'start-provider';
        button.type = 'button';
        button.dataset.startProvider = key;
        button.textContent = authProviders[key].label;
        providers.append(button);
      }
      providers.hidden = !providers.children.length;
      unavailable.hidden = emailEnabled || enabledProviders.length > 0;
      guest.disabled = false;
      screen.setAttribute('aria-busy', 'false');
      message(error);
      const focusAuth = Boolean(error) || location.hash === '#start-auth';
      if (workspaceEntry || !shouldShowStartup(Boolean(user), rememberedGuest() && !focusAuth))
        dismiss();
      else open({ focusAuth });
    },
  };
}
