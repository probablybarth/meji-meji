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
  // Focus on desktop without summoning a mobile keyboard on page load.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) input.focus({ preventScroll: true });
})();
