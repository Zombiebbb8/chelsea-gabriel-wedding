function initGallery() {
  const strip = $('strip');
  const box = $('lightbox');
  if (!strip || !box) return;
  const shots = [...strip.querySelectorAll('.shot:not([data-clone])')].map((s) => ({ src: s.dataset.full, alt: s.dataset.alt }));
  const img = $('lightboxImg');
  let index = 0;

  const show = (next) => {
    index = (next + shots.length) % shots.length;
    img.src = shots[index].src;
    img.alt = shots[index].alt;
    $('lightboxCount').textContent = `${index + 1} of ${shots.length}`;
    [index + 1, index - 1].forEach((n) => { new Image().src = shots[(n + shots.length) % shots.length].src; });
  };
  const actions = { close: () => box.close(), prev: () => show(index - 1), next: () => show(index + 1) };

  strip.addEventListener('click', (e) => {
    const shot = e.target.closest('.shot');
    if (!shot) return;
    show(Number(shot.dataset.index));
    box.showModal();
  });
  box.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action) actions[action]();
    else if (e.target === box) box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') actions.next();
    if (e.key === 'ArrowLeft') actions.prev();
  });

  let startX = 0;
  box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 48) show(index + (moved < 0 ? 1 : -1));
  }, { passive: true });

  whileVisible(strip, (visible) => strip.classList.toggle('moving', visible));
}
