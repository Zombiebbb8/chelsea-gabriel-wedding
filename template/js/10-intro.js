/* The invitation code, then the envelope. The stage itself lives on <html>
   (set by the boot script before first paint) and CSS shows the right layer. */

/** Continue to the page the visitor first asked for. Same-origin paths only. */
function continueToNext() {
  const next = new URLSearchParams(location.search).get('next');
  if (!next) return;
  const url = new URL(next, location.origin);
  if (url.origin === location.origin) location.replace(url.pathname + url.search);
}

function initGate() {
  const form = $('gateForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('gateInput');
    if (input.value.trim().toLowerCase() !== SITE.code) {
      $('gateError').hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.select();
      return;
    }
    store.set('wdg_v1_unlocked', '1');
    root.dataset.stage = 'envelope';
    document.querySelector('#intro button').focus({ preventScroll: true });
    // Sent once per device: this form only shows before the code is accepted.
    if (SITE.backend) callFunction('notify-visit', { referrer: document.referrer, userAgent: navigator.userAgent });
  });
}

/** The invitation is open: show the site, now and on every later visit. */
function showSite() {
  store.set('wdg_v1_opened', '1');
  root.dataset.stage = 'site';
  continueToNext();
}

function initEnvelope() {
  const envelope = $('envelope');
  if (!envelope) return;
  if (root.dataset.stage !== 'site') startDust();
  envelope.addEventListener('click', () => {
    envelope.classList.add('open');
    playMusic();
    setTimeout(showSite, REDUCED_MOTION ? 0 : 1900);
  }, { once: true });
}

/** Gold dust behind the envelope. Stops for good once the site is showing. */
function startDust() {
  const canvas = $('dust');
  if (!canvas || REDUCED_MOTION) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const specks = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), size: 0.4 + Math.random() * 1.4, speed: 0.2 + Math.random() * 0.8, phase: Math.random() * 6.28,
  }));
  ctx.fillStyle = getComputedStyle(root).getPropertyValue('--accent-light');
  const draw = (time) => {
    if (root.dataset.stage === 'site') { removeEventListener('resize', resize); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(root).getPropertyValue('--accent-light');
    specks.forEach((s) => {
      ctx.globalAlpha = 0.15 + 0.35 * Math.abs(Math.sin(time / 1800 + s.phase));
      const y = (s.y - (time * s.speed) / 90000) % 1;
      ctx.beginPath();
      ctx.arc(s.x * canvas.width, (y < 0 ? y + 1 : y) * canvas.height, s.size, 0, 6.28);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
