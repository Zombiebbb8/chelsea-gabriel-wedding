/* ── Hero date: types itself, holds, clears, repeats ─────────────────── */
function typeHeroDate() {
  const el = $('heroDate');
  if (!el || REDUCED_MOTION) return;
  const text = SITE.numericDate;
  let timer = 0;
  const step = (length, direction) => {
    el.textContent = text.slice(0, length) || '\u200b';
    if (direction > 0 && length === text.length) { timer = setTimeout(step, 5000, length - 1, -1); return; }
    if (direction < 0 && length === 0) { timer = setTimeout(step, 500, 1, 1); return; }
    timer = setTimeout(step, direction > 0 ? 120 : 55, length + direction, direction);
  };
  whileVisible($('hero'), (visible) => {
    clearTimeout(timer);
    if (visible) step(1, 1);
    else el.textContent = text;
  });
}

/* ── Countdown label: letters churn, then settle ─────────────────────── */
function scrambleLabel() {
  const el = $('countLabel');
  if (!el || REDUCED_MOTION) return;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const rest = el.textContent;
  let timer = 0;
  const target = () => el.getAttribute(`data-${currentLang}`) ?? rest;
  const run = (frame) => {
    const text = target();
    const settled = Math.floor(frame / 1.4);
    el.textContent = [...text].map((ch, i) => (ch === ' ' || i < settled - 8 ? ch
      : i <= settled ? LETTERS[Math.floor(Math.random() * 26)] : '\u00a0')).join('');
    if (settled - 8 >= text.length) { el.textContent = text; timer = setTimeout(run, 6000, 0); return; }
    timer = setTimeout(run, 40, frame + 1);
  };
  el.setAttribute('aria-label', rest);
  whileVisible(el, (visible) => {
    clearTimeout(timer);
    if (visible) run(0);
    else el.textContent = target();
  });
}

function startCountdown() {
  if (!$('count-days')) return;
  const start = new Date(SITE.start).getTime();
  const pad = (n, size = 2) => String(n).padStart(size, '0');
  const tick = () => {
    const left = Math.max(0, start - Date.now());
    const values = {
      days: pad(Math.floor(left / 864e5), 3),
      hours: pad(Math.floor(left / 36e5) % 24),
      minutes: pad(Math.floor(left / 6e4) % 60),
      seconds: pad(Math.floor(left / 1e3) % 60),
    };
    Object.entries(values).forEach(([unit, value]) => {
      const el = $(`count-${unit}`);
      if (el.textContent !== value) el.textContent = value;
    });
  };
  tick();
  setInterval(tick, 1000);
}

function initSlides() {
  const slides = [...document.querySelectorAll('#slides .slide')];
  if (!slides.length) return;
  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', `Photo ${i + 1} of ${slides.length}`);
    dot.addEventListener('click', () => { show(i); play(true); });
    return dot;
  });
  let current = 0;
  let timer = 0;
  const show = (index) => {
    current = index;
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
  };
  const play = (on) => {
    clearInterval(timer);
    if (on && !REDUCED_MOTION && slides.length > 1) timer = setInterval(() => show((current + 1) % slides.length), 5000);
  };
  if (slides.length > 1) $('dots').append(...dots);
  show(0);
  whileVisible($('slides'), play);
}

/* ── Weather: fetched once, when the venue section is near ───────────── */
const WEATHER = [
  [0, 'clear sky'], [1, 'mostly clear'], [2, 'partly cloudy'], [3, 'overcast'], [48, 'foggy'],
  [57, 'drizzle'], [67, 'rain'], [77, 'snow'], [82, 'showers'], [86, 'snow showers'], [99, 'thunderstorms'],
];

function initWeather() {
  const row = $('weather');
  if (!row) return;
  let asked = false;
  whileVisible($('venue'), async (visible) => {
    if (!visible || asked) return;
    asked = true;
    const { lat, lon } = SITE.venue;
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`);
      const { current } = await res.json();
      const [, sky] = WEATHER.find(([code]) => current.weather_code <= code);
      $('weatherNow').textContent = `${Math.round(current.temperature_2m)}°C, ${sky}`;
      row.hidden = false;
    } catch { /* the line simply stays hidden */ }
  });
}
