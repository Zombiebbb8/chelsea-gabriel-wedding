function initNav() {
  const nav = $('nav');
  const menu = $('menu');
  const button = $('menuBtn');
  const setOpen = (open) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  document.addEventListener('click', (e) => { if (!menu.contains(e.target) || e.target.closest('#menuList a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.classList.contains('open')) return;
    setOpen(false);
    button.focus();
  });
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  trackSection();
}

/** The menu button names the section being read. */
function trackSection() {
  const label = $('menuLabel');
  const links = [...document.querySelectorAll('#menuList [data-section]')];
  const resting = () => label.getAttribute(`data-${currentLang}`) ?? label.dataset.rest;
  label.dataset.rest = label.textContent;
  let active = null;
  const show = () => {
    links.forEach((a) => a.toggleAttribute('data-active', a === active));
    label.textContent = active ? active.textContent : resting();
  };
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    const link = links.find((a) => a.dataset.section === entry.target.id);
    if (entry.isIntersecting) active = link ?? null;
    else if (link && link === active) active = null;
    show();
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section[id]').forEach((s) => observer.observe(s));
  document.addEventListener('langchange', show);
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    observer.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}
