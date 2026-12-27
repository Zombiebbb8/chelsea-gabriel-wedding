import { type Hotel, HOTELS, type Tier } from './hotels.ts';
import { hotelScene } from './hotel-scene.ts';

const TIERS: Tier[] = ['Luxury', 'Mid-Range', 'Budget'];
const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value: string): string => value.replace(/[&<>"']/g, (c) => ENTITIES[c]);
const naira = (amount: number): string => `₦${amount.toLocaleString('en-NG')}`;

const PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14.5s5-4.6 5-8.3a5 5 0 0 0-10 0c0 3.7 5 8.3 5 8.3z"/><circle cx="8" cy="6.2" r="1.7"/></svg>';
const PHONE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 2H3.3C2.6 2 2 2.6 2 3.3 2 9.2 6.8 14 12.7 14c.7 0 1.3-.6 1.3-1.3v-1.9l-3-1.2-1.3 1.3a8.5 8.5 0 0 1-4.6-4.6L6.4 5z"/></svg>';
const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 22V8l9-5 9 5v14"/><path d="M9 22V12h6v10"/></svg>';

const external = (href: string, className: string, label: string, name: string): string =>
  `<a class="${className}" href="${esc(href)}" target="_blank" rel="noopener">${label}<span class="sr"> ${esc(name)} (opens in a new tab)</span></a>`;

const mapsUrl = ({ name, address }: Hotel): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address ?? 'Enugu'}, Nigeria`)}`;

function contact(hotel: Hotel): string {
  const map = external(mapsUrl(hotel), 'hotel-link', `${PIN}${esc(hotel.address ?? 'Find it on the map')}`, hotel.name);
  const call = hotel.phone ? `<a class="hotel-link" href="tel:${hotel.phone.replace(/\s/g, '')}">${PHONE}${hotel.phone}</a>` : '';
  return `<div class="hotel-contact">${map}${call}</div>`;
}

export function hotelCard(hotel: Hotel, index: number): string {
  const { name, tier, price: [low, high], airport, about, amenities = [], photo, book, lat, lon } = hotel;
  const coords = lat && lon ? ` data-lat="${lat}" data-lon="${lon}"` : '';
  const picture = photo ? `<img src="${esc(photo)}" alt="${esc(name)}" loading="lazy" width="800" height="480">` : hotelScene(hotel, index);
  const tags = amenities.length ? `<ul class="hotel-tags">${amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : '';
  const action = book
    ? external(book, 'hotel-btn hotel-btn-primary', 'Book now', name)
    : external(mapsUrl(hotel), 'hotel-btn', 'View map', name);
  return `<article class="hotel-card" data-tier="${tier}" data-name="${esc(name)}"${coords}>
  <div class="hotel-photo">${picture}<span class="hotel-badge">${tier}</span><span class="hotel-badge hotel-badge--far">${airport} min from airport</span></div>
  <div class="hotel-body">
    <h3 class="hotel-name">${esc(name)}</h3>
    ${contact(hotel)}
    <p class="hotel-about">${esc(about ?? 'Please contact this hotel directly to confirm the details before you book.')}</p>
    ${tags}
    <div class="hotel-foot">
      <p class="hotel-price"><span>From</span> <strong>${naira(low)}</strong> <span>up to ${naira(high)} a night</span></p>
      ${action}
    </div>
  </div>
</article>`;
}

export function hotelSection(hotels: Hotel[] = HOTELS): string {
  const filter = (value: string, label: string, count: number): string =>
    `<button type="button" class="hf-btn${value === 'all' ? ' active' : ''}" data-tier="${value}" aria-pressed="${value === 'all'}">${label} <span>${count}</span></button>`;
  const filters = TIERS.map((t) => filter(t, t, hotels.filter((h) => h.tier === t).length)).join('');
  return `<div class="travel-block">
    <div class="travel-block-title">${HOUSE}Where to Stay</div>
    <p class="hotel-note">Prices are a guide and can change, so please confirm with the hotel.${hotels.some((h) => !h.photo) ? ' The illustrations are drawings, not photographs.' : ''}</p>
    <div class="hotel-filters" role="group" aria-label="Filter hotels by price level">${filter('all', 'All', hotels.length)}${filters}</div>
    <div class="hotel-grid" id="hotelGrid">${hotels.map(hotelCard).join('\n')}</div>
    <button type="button" class="hotel-more" id="hotelMore" hidden></button>
    <div id="hotels-map"></div>
    <p class="map-note">The map shows the hotels whose exact position we have confirmed.</p>
  </div>`;
}
