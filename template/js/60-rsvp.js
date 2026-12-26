const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const turnstileToken = () =>
  window.__tsToken ?? (document.querySelector('input[name="cf-turnstile-response"]')?.value || null);

/** Returns the first problem as { field, message }, or null when complete. */
function rsvpProblem(form) {
  if (!form.first.value.trim()) return { field: form.first, message: 'Please enter your first name.' };
  if (!EMAIL.test(form.email.value.trim())) return { field: form.email, message: 'Please enter a valid email address.' };
  return null;
}

const rsvpRecord = (form) => ({
  first_name: form.first.value.trim(),
  last_name: form.last.value.trim(),
  email: form.email.value.trim(),
  attending: form.attending.value,
  guests: Number(form.guests.value),
  meal_preference: form.meal.value,
  message: form.message.value.trim(),
  phone: form.phone.value.trim() || null,
  song_request: form.song.value.trim() || null,
});

/** Swap the form for the thank-you. A design can celebrate its own way by cancelling the event. */
function showAnswered(declined) {
  root.classList.add('has-answered');
  root.classList.toggle('has-declined', declined);
  $('rsvp').scrollIntoView();
  $('rsvpThanks').focus({ preventScroll: true });
  if (!declined && document.dispatchEvent(new CustomEvent('rsvpaccepted', { cancelable: true }))) launchConfetti();
}

function initRsvp() {
  const form = $('rsvpForm');
  if (!form) return;
  const error = $('rsvpError');
  const button = $('rsvpSubmit');
  const fail = (message, field) => {
    error.textContent = message;
    error.hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  };

  form.addEventListener('change', () => form.classList.toggle('declining', form.attending.value === 'no'));
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.website.value.trim()) return; // only a bot can see this field
    error.hidden = true;
    const problem = rsvpProblem(form);
    if (problem) { fail(problem.message, problem.field); return; }
    const declined = form.attending.value === 'no';
    if (!SITE.backend) { showAnswered(declined); return; } // an example: nothing is sent or remembered
    const token = turnstileToken();
    if (!token) { fail('Please complete the verification check above the button.'); return; }

    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    const { ok, data } = await callFunction('rsvp-notify', { turnstile_token: token, record: rsvpRecord(form) });
    button.disabled = false;
    button.textContent = label;
    // A token works once, so a retry always needs a new one.
    window.__tsToken = null;
    if (!ok || data.error) {
      window.turnstile?.reset();
      fail(data.error ?? 'Something went wrong. Please try again.');
      return;
    }
    store.set('wdg_rsvp_done', '1');
    store.set('wdg_rsvp_declined', declined ? '1' : '0');
    showAnswered(declined);
  });

  $('share')?.addEventListener('click', shareInvitation);
}

async function shareInvitation() {
  const text = `You're invited to ${SITE.couple.first} & ${SITE.couple.second}'s wedding, ${SITE.longDate}.`;
  if (navigator.share) {
    try { await navigator.share({ text, url: SITE.url }); } catch { /* the visitor closed the share sheet */ }
    return;
  }
  // The address is the plain site, never location.href: that can hold a guest's private token.
  open(`https://wa.me/?text=${encodeURIComponent(`${text} ${SITE.url}`)}`, '_blank', 'noopener');
}

function launchConfetti() {
  if (REDUCED_MOTION) return;
  const colors = ['--primary', '--accent', '--accent-light', '--seal', '--primary-pale'];
  const bits = Array.from({ length: 60 }, (_, i) => {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    const size = 5 + Math.random() * 7;
    bit.style.cssText = `left:${Math.random() * 100}vw;width:${size}px;height:${size / 2}px;background:var(${colors[i % colors.length]});animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`;
    return bit;
  });
  document.body.append(...bits);
  setTimeout(() => bits.forEach((b) => b.remove()), 6000);
}
