(() => {
  const $ = (id) => document.getElementById(id);
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CONFIG = JSON.parse($('config').textContent);

  /* The live preview: text goes in as text, never as HTML. */
  const controls = $('controls');
  const preview = $('preview');
  const showPreview = () => {
    $('nameA').textContent = controls.a.value.trim() || controls.a.placeholder;
    $('nameB').textContent = controls.b.value.trim() || controls.b.placeholder;
    preview.dataset.palette = controls.palette.value;
    preview.classList.toggle('still', !controls.petals.checked);
  };
  controls.addEventListener('input', showPreview);
  controls.addEventListener('submit', (event) => event.preventDefault());
  showPreview(); // browsers restore typed values on reload

  /* Cloths and flowers: a design's phones show whichever look is picked. */
  document.querySelectorAll('.looks').forEach((picker) => {
    const wear = () => { $(picker.dataset.for).dataset.look = picker.look.value; };
    picker.addEventListener('change', wear);
    wear(); // browsers restore the picked one on reload
  });

  /* The waiting list. */
  const form = $('waitlist');
  const button = form.querySelector('button');
  const today = new Date();
  form.event_date.min = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

  const fail = (message, field) => {
    $('error').textContent = message;
    $('error').hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  };

  const problem = () => {
    if (!form.elements.name.value.trim()) return ['Please enter your name.', form.elements.name];
    if (!EMAIL.test(form.email.value.trim())) return ['Please enter a valid email address.', form.email];
    if (!form.event_date.validity.valid) return ['Please choose a date in the future, or leave it empty.', form.event_date];
    return null;
  };

  const record = () => ({
    name: form.elements.name.value.trim(),
    email: form.email.value.trim(),
    event_type: form.event_type.value,
    event_date: form.event_date.value,
    design: form.design.value,
    service: form.service.value,
    pay_in: form.pay_in.value,
    source: new URLSearchParams(location.search).get('from') ?? '',
  });

  async function join(token) {
    try {
      const res = await fetch(`${CONFIG.url}/functions/v1/waitlist-join`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${CONFIG.anonKey}`, apikey: CONFIG.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ turnstile_token: token, record: record() }),
      });
      const data = await res.json().catch(() => ({}));
      return res.ok && data.success ? null : data.error ?? 'Something went wrong. Please try again.';
    } catch {
      return 'We could not reach the server. Please check your connection and try again.';
    }
  }

  /* A button further up the page fills in the matching question below. */
  for (const field of ['design', 'service']) {
    document.querySelectorAll(`[data-${field}]`).forEach((link) => link.addEventListener('click', () => {
      form.elements[field].value = link.dataset[field];
    }));
  }

  form.addEventListener('input', (event) => event.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || form.website.value) return; // only a bot can see "website"
    $('error').hidden = true;
    const found = problem();
    if (found) { fail(...found); return; }
    const token = form.querySelector('[name="cf-turnstile-response"]')?.value;
    if (!token) { fail('Please wait for the security check above the button, then try again.'); return; }

    button.disabled = true;
    button.textContent = 'Joining…';
    const error = await join(token);
    button.disabled = false;
    button.textContent = 'Join the waiting list';
    if (error) {
      window.turnstile?.reset(); // a token works once
      fail(error);
      return;
    }
    $('joinedName').textContent = form.elements.name.value.trim();
    form.hidden = true;
    $('joined').hidden = false;
    $('joined').focus();
  });
})();
