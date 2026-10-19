(() => {
  // Preview only: change this value to update both the code and pill count.
  // Production verification belongs on the server, never in this file.
  const previewPassword = 'mama22';
  const form = document.querySelector('.lock');
  const input = document.querySelector('#access-code');
  const count = form.dataset.endpoint
    ? Number(form.dataset.codeLength)
    : Array.from(previewPassword).length;
  const container = document.querySelector('.slots');
  const ring = document.querySelector('.focus-ring');
  const slots = Array.from({ length: count }, (_, index) => {
    const slot = document.createElement('span');
    slot.className = 'slot';
    slot.style.setProperty('--position', index - (count - 1) / 2);
    container.insertBefore(slot, ring);
    return slot;
  });
  form.style.setProperty('--count', count);
  document.querySelector('label[for="access-code"]').textContent = `Enter your ${count}-character access code`;
  const feedback = document.querySelector('#feedback');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;
  let composing = false;
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));

  function render() {
    const characters = Array.from(input.value).slice(0, count);
    if (input.value !== characters.join('')) input.value = characters.join('');
    slots.forEach((slot, index) => { slot.textContent = characters[index] || ''; });
    const cursor = Array.from(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
    form.style.setProperty('--active', Math.min(cursor, slots.length - 1));
    form.toggleAttribute('data-filled', characters.length === slots.length);
  }

  async function reset(message) {
    form.dataset.state = 'error';
    input.setAttribute('aria-invalid', 'true');
    feedback.textContent = message;
    await pause(650);
    form.dataset.state = 'reset';
    await pause(380);
    input.value = '';
    render();
    delete form.dataset.state;
    input.readOnly = false;
    form.removeAttribute('aria-busy');
    busy = false;
    input.focus({ preventScroll: true });
  }

  async function unlock() {
    if (busy || composing) return;
    if (Array.from(input.value).length !== slots.length) {
      feedback.textContent = `Enter all ${count} characters to continue.`;
      input.focus();
      return;
    }
    busy = true;
    input.readOnly = true;
    form.dataset.state = 'checking';
    form.setAttribute('aria-busy', 'true');
    feedback.textContent = '';

    // Demo navigation only; this does not create an authenticated session.
    if (!form.dataset.endpoint) {
      if (input.value === previewPassword) {
        feedback.textContent = 'You’re in. Welcome to Meji-Meji.';
        await pause(350);
        window.location.assign('../index.html');
      } else {
        await reset('That code didn’t open the door. Try again.');
      }
      return;
    }

    try {
      const endpoint = new URL(form.dataset.endpoint, window.location.href);
      if (endpoint.origin !== window.location.origin) throw new Error('Invalid endpoint');
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input.value }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 401 || response.status === 403) {
        await reset('That code didn’t open the door. Try again.');
        return;
      }
      if (response.status === 429) {
        await reset('Too many attempts. Wait a moment before trying again.');
        return;
      }
      if (!response.ok) throw new Error('Unable to verify access');
      const result = await response.json();
      if (result.unlocked !== true) throw new Error('Access not confirmed');
      const destination = new URL(result.redirect || '/', window.location.origin);
      if (destination.origin !== window.location.origin) throw new Error('Invalid redirect');
      feedback.textContent = 'You’re in. Welcome to Meji-Meji.';
      window.location.assign(destination.href);
    } catch {
      await reset('We couldn’t check your code. Please try again.');
    }
  }

  form.addEventListener('submit', (event) => { event.preventDefault(); unlock(); });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    feedback.textContent = '';
    render();
    if (Array.from(input.value).length === slots.length) unlock();
  });
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => {
    composing = false;
    render();
    if (Array.from(input.value).length === slots.length) unlock();
  });
  ['click', 'keyup', 'select', 'focus'].forEach((event) => input.addEventListener(event, render));
  render();

  // Countdown. Set launchAt to a fixed time (e.g. '2026-10-20T18:00:00+01:00') for a real launch;
  // left null, each visitor gets countdownHours from their first visit, kept across reloads.
  const launchAt = null;
  const countdownHours = 9;
  const storageKey = 'meji-launch-at';
  function launchTime() {
    if (launchAt) return new Date(launchAt).getTime();
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (saved) return saved;
      const target = Date.now() + countdownHours * 3600000;
      localStorage.setItem(storageKey, String(target));
      return target;
    } catch {
      return Date.now() + countdownHours * 3600000;
    }
  }
  const target = launchTime();
  const countdown = document.querySelector('.countdown');
  const timer = document.querySelector('.timer');
  const pad = (n) => String(n).padStart(2, '0');
  const units = ['hours', 'minutes', 'seconds'];

  // One flip card: static top/bottom halves, plus two flaps that animate on change.
  function createFlip(parent) {
    const make = (className, value) => {
      const half = document.createElement('span');
      half.className = `half ${className}`;
      const face = document.createElement('span');
      face.textContent = value;
      half.append(face);
      return half;
    };
    const card = document.createElement('span');
    card.className = 'flip';
    const top = make('top', '');
    const bottom = make('bottom', '');
    card.append(top, bottom);
    parent.append(card);
    let current = null;
    let flaps = [];
    const settle = () => {
      flaps.forEach((flap) => flap.remove());
      flaps = [];
      card.classList.remove('flipping');
      bottom.firstChild.textContent = current;
    };
    return (value) => {
      if (value === current) return;
      const previous = current;
      settle();
      current = value;
      top.firstChild.textContent = value;
      if (previous === null || reducedMotion.matches || document.hidden) {
        bottom.firstChild.textContent = value;
        return;
      }
      const flapTop = make('flap-top', previous);
      const flapBottom = make('flap-bottom', value);
      flapBottom.addEventListener('animationend', (event) => {
        if (event.target === flapBottom && !event.pseudoElement) settle();
      });
      flaps = [flapTop, flapBottom];
      card.append(flapTop, flapBottom);
      void card.offsetWidth; // restart the shading animations
      card.classList.add('flipping');
    };
  }

  // Each variant returns a setter per unit that takes a two-character string.
  const variants = {
    classic(value) {
      return (text) => { value.textContent = text; };
    },
    flip(value) {
      return createFlip(value);
    },
    splitflap(value) {
      const setters = [createFlip(value), createFlip(value)];
      return (text) => setters.forEach((set, index) => set(text[index]));
    },
  };
  let display = {};
  let currentVariant = 'classic';
  function buildTimer(variant) {
    currentVariant = variants[variant] ? variant : 'classic';
    timer.dataset.variant = currentVariant;
    timer.textContent = '';
    display = {};
    units.forEach((unit, index) => {
      if (index) {
        const colon = document.createElement('span');
        colon.className = 'colon';
        colon.setAttribute('aria-hidden', 'true');
        colon.textContent = ':';
        timer.append(colon);
      }
      const wrap = document.createElement('div');
      wrap.className = 'unit';
      const value = document.createElement('span');
      value.className = 'digits';
      value.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'unit-label';
      label.textContent = unit;
      wrap.append(value, label);
      timer.append(wrap);
      display[unit] = variants[currentVariant](value);
    });
  }

  function paint() {
    const left = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    const hours = Math.floor(left / 3600);
    const minutes = Math.floor((left % 3600) / 60);
    const seconds = left % 60;
    display.hours(pad(hours));
    display.minutes(pad(minutes));
    display.seconds(pad(seconds));
    timer.setAttribute('aria-label', `${hours} hours, ${minutes} minutes, ${seconds} seconds`);
    return left;
  }

  function tick() {
    const left = paint();
    if (left === 0) {
      document.querySelector('#countdown-label').textContent = 'Doors are open';
      return;
    }
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  // Design variations switcher: remove with its markup before launch.
  const variantKey = 'meji-countdown-variant';
  const toggleButtons = Array.from(document.querySelectorAll('.variant-toggle [data-variant]'));
  function useVariant(variant) {
    buildTimer(variant);
    paint();
    toggleButtons.forEach((button) => {
      button.setAttribute('aria-checked', String(button.dataset.variant === currentVariant));
    });
    try { localStorage.setItem(variantKey, currentVariant); } catch {}
  }
  toggleButtons.forEach((button) => {
    button.addEventListener('click', () => useVariant(button.dataset.variant));
  });
  let initialVariant = new URLSearchParams(window.location.search).get('v');
  if (!initialVariant) {
    try { initialVariant = localStorage.getItem(variantKey); } catch {}
  }
  useVariant(initialVariant || 'classic');
  tick();

  function show(view) {
    view.hidden = false;
    view.classList.remove('view-enter');
    void view.offsetWidth;
    view.classList.add('view-enter');
  }
  document.querySelector('.password-button').addEventListener('click', () => {
    countdown.hidden = true;
    show(form);
    input.focus({ preventScroll: true });
  });
  document.querySelector('.back-button').addEventListener('click', () => {
    if (busy) return;
    form.hidden = true;
    input.value = '';
    feedback.textContent = '';
    render();
    show(countdown);
    document.querySelector('.password-button').focus({ preventScroll: true });
  });
})();
