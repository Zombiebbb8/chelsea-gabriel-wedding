/* A private link carries the guest's token. It is remembered on this device
   so the other pages open unlocked without the token in every address. */
const urlToken = new URLSearchParams(location.search).get('guest');
if (urlToken) store.set('wdg_guest_token', urlToken);
const guestToken = urlToken ?? store.get('wdg_guest_token');
let attireGuest = null;

function showGuestBar(guest, days) {
  const bar = $('guestBar');
  if (!bar) return;
  $('guestName').textContent = `Welcome, ${guest.first_name}`;
  $('guestStatus').textContent = guest.attending === 'yes' ? 'You are confirmed' : 'We will miss you';
  $('guestDays').textContent = days > 0 ? `${days} days to go` : 'See you today';
  if ($('guestAttire')) $('guestAttire').hidden = guest.attending !== 'yes';
  bar.hidden = false;
}

/** Fill a section with its unlocked content, or say when it opens. */
function fillSection(id, { unlocked, content }) {
  const host = $(`${id}-content`);
  if (!host) return;
  if (unlocked.includes(id) && content[id]) {
    host.innerHTML = content[id]; // markup from our own guest-auth function
    host.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    return;
  }
  const message = host.querySelector('.locked-msg');
  if (message && host.dataset.opens) message.textContent = `Your access is confirmed. This section opens ${host.dataset.opens}.`;
  host.querySelector('.locked-cta')?.remove();
}

async function initGuestPortal() {
  if (!guestToken || !SITE.backend) return;
  const { ok, data } = await callFunction('guest-auth', { token: guestToken });
  if (!ok || !data.valid) return;
  root.classList.add('has-answered');
  root.classList.toggle('has-declined', data.guest.attending !== 'yes');
  showGuestBar(data.guest, data.days_until_wedding);
  ['timeline', 'travel', 'photos'].forEach((id) => fillSection(id, data));
  if (data.unlocked.includes('travel')) initHotels();
  if ($('attire-order')) openAttire(data);
}

/* ── Hotels: tier filters, and a map loaded only when it is needed ───── */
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
  const cards = [...grid.querySelectorAll('.hotel-card')];
  if ($('hotels-map')) drawHotelMap($('hotels-map'), cards.filter((c) => c.dataset.lat));
  const buttons = [...document.querySelectorAll('.hf-btn')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((b) => b.classList.toggle('active', b === button));
    cards.forEach((c) => c.classList.toggle('hf-hidden', button.dataset.tier !== 'all' && c.dataset.tier !== button.dataset.tier));
  }));
}

/* ── Guest photos (markup comes from guest-auth on the day) ──────────── */
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

function previewPhoto(input) {
  const [file] = input.files;
  if (!file) return;
  $('previewImg').src = URL.createObjectURL(file);
  $('previewName').textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
  $('uploadPreview').style.display = 'block';
}

async function uploadPhoto() {
  const [file] = $('photoFile').files;
  if (!file) { showToast('Please choose a photo first.'); return; }
  if (file.size > MAX_PHOTO_BYTES) { showToast('That photo is over 10MB. Please choose a smaller one.'); return; }
  const name = $('up-name').value.trim();
  const button = $('uploadBtn');
  button.disabled = true;
  const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `guest-photos/${Date.now()}-${(name || 'guest').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.${ext}`;
  try {
    const saved = (await uploadFile('wedding-photos', path, file))
      && (await insertRow('photos', { uploader_name: name || 'A guest', file_path: path, caption: $('up-caption').value.trim() || null }));
    if (!saved) throw new Error('rejected');
    ['photoFile', 'up-name', 'up-caption'].forEach((id) => { $(id).value = ''; });
    $('uploadPreview').style.display = 'none';
    showToast('Photo shared. Thank you!');
    launchConfetti();
  } catch {
    showToast('Upload failed. Please try again.');
  } finally {
    button.disabled = false;
  }
}
