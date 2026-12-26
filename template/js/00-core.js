/* Classic scripts sharing one scope: files are joined in name order. The
   portal's server-rendered markup calls uploadPhoto() and previewPhoto()
   from onclick attributes, so those must stay global. */
const SITE = JSON.parse(document.getElementById('config').textContent);
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const $ = (id) => document.getElementById(id);

/* A site published inside another shares its address, so its keys get a prefix. */
const store = {
  get(key) { try { return localStorage.getItem(PAGE.storage + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(PAGE.storage + key, value); } catch { /* private mode: nothing persists */ } },
};

let toastTimer = 0;
function showToast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

/** Run a callback only while an element is on screen. */
function whileVisible(el, onChange) {
  if (!el) return;
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting)).observe(el);
}

/* ── Backend ─────────────────────────────────────────────────────────── */

const authHeaders = () => ({ Authorization: `Bearer ${SITE.backend.anonKey}`, apikey: SITE.backend.anonKey });

/** POST JSON to an edge function. Resolves to { ok, data }, and never rejects. */
async function callFunction(name, body) {
  try {
    const res = await fetch(`${SITE.backend.url}/functions/v1/${name}`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: 'We could not reach the server. Please check your connection and try again.' } };
  }
}

async function uploadFile(bucket, path, file) {
  const res = await fetch(`${SITE.backend.url}/storage/v1/object/${bucket}/${encodeURI(path)}`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': file.type, 'x-upsert': 'false' },
    body: file,
  });
  return res.ok;
}

async function insertRow(table, row) {
  const res = await fetch(`${SITE.backend.url}/rest/v1/${table}`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  return res.ok;
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button || !button.dataset.copy) return;
  event.preventDefault();
  if (!(await copyToClipboard(button.dataset.copy))) {
    showToast('Could not copy. Please select it and copy by hand.');
    return;
  }
  const label = button.dataset.label ?? button.textContent;
  button.dataset.label = label;
  button.textContent = 'Copied';
  setTimeout(() => { button.textContent = label; }, 1800);
});

/* ── Language ────────────────────────────────────────────────────────── */

let currentLang = root.lang;

function setLang(lang) {
  currentLang = lang;
  root.lang = lang;
  store.set('wdg_lang', lang);
  document.querySelectorAll('.lang').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll(`[data-${lang}]`).forEach((el) => { el.innerHTML = el.getAttribute(`data-${lang}`); });
  document.dispatchEvent(new CustomEvent('langchange'));
}

document.querySelectorAll('.lang').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
