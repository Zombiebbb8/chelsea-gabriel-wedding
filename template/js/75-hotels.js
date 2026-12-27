/* Hotels: filters, a short list that opens out, and a map (markup comes
   from guest-auth). */
const HOTELS_AT_FIRST = 6;
const LEAFLET = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';

function loadLeaflet() {
  return new Promise((resolve, reject) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${LEAFLET}.css` });
    const js = Object.assign(document.createElement('script'), { src: `${LEAFLET}.js`, onload: resolve, onerror: reject });
    document.head.append(css, js);
  });
}

async function drawHotelMap(el, cards) {
  const spots = cards.map((c) => ({ name: c.dataset.name, at: [Number(c.dataset.lat), Number(c.dataset.lon)] }))
    .filter((s) => s.at.every(Number.isFinite));
  if (!spots.length) { el.remove(); return; }
  try {
    await loadLeaflet();
  } catch {
    el.remove();
    return;
  }
  const map = L.map(el, { scrollWheelZoom: false }).setView(spots[0].at, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 18 }).addTo(map);
  spots.forEach((s) => L.marker(s.at).addTo(map).bindPopup(document.createTextNode(s.name)));
  if (spots.length > 1) map.fitBounds(spots.map((s) => s.at), { padding: [30, 30] });
}

function initHotels() {
  const grid = $('hotelGrid');
  if (!grid) return;
  const more = $('hotelMore');
  const cards = [...grid.querySelectorAll('.hotel-card')];
  const buttons = [...document.querySelectorAll('.hf-btn')];

  const show = (tier, all) => {
    const matches = cards.filter((c) => tier === 'all' || c.dataset.tier === tier);
    const visible = all || !more ? matches : matches.slice(0, HOTELS_AT_FIRST);
    cards.forEach((c) => { c.hidden = !visible.includes(c); });
    buttons.forEach((b) => {
      b.classList.toggle('active', b.dataset.tier === tier);
      b.setAttribute('aria-pressed', String(b.dataset.tier === tier));
    });
    if (!more) return;
    more.hidden = visible.length === matches.length;
    more.textContent = `Show all ${matches.length} hotels`;
    more.onclick = () => {
      show(tier, true);
      matches[HOTELS_AT_FIRST].querySelector('a').focus({ preventScroll: true });
    };
  };

  buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.tier, false)));
  show('all', false);
  if ($('hotels-map')) drawHotelMap($('hotels-map'), cards.filter((c) => c.dataset.lat));
}
