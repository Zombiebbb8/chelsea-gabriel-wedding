/* Garden in the browser. $, root, showSite, playMusic, between and REDUCED_MOTION come from template/js. */
const POUR = 1150; // how long the seeds take to land, in step with css/10-opening.css
const PETALS = 40;

function sow() {
  playMusic();
  if (REDUCED_MOTION) { showSite(); return; }
  document.querySelectorAll('.seeds i').forEach((seed) => {
    seed.style.setProperty('--x', `${between(-44, 44)}vw`);
    seed.style.setProperty('--late', `${Math.round(between(0, 260))}ms`);
  });
  $('intro').classList.add('sown');
  setTimeout(showSite, POUR);
}

/** Petals drift down over the flowers that have just opened behind the thank-you. */
function dropPetals() {
  if (REDUCED_MOTION) return;
  Array.from({ length: PETALS }, (_, i) => {
    const petal = document.createElement('i');
    petal.className = 'petal-drop';
    petal.setAttribute('aria-hidden', 'true');
    petal.style.left = `${between(0, 100)}vw`;
    petal.style.background = `var(--petal-${(i % 4) + 1})`;
    document.body.append(petal);
    const [drift, turn] = [between(-120, 120), between(-300, 300)];
    return petal.animate([
      { transform: `translateY(-8vh) rotate(${turn}deg)` },
      { transform: `translate(${drift}px, 50vh) rotate(${turn + 140}deg) rotateY(160deg)`, offset: 0.5 },
      { transform: `translate(${drift * 0.3}px, 108vh) rotate(${turn + 320}deg) rotateY(320deg)` },
    ], { duration: between(3200, 5600), delay: between(0, 1500), easing: 'linear', fill: 'both' })
      .finished.then(() => petal.remove());
  });
}

$('packet')?.addEventListener('click', sow, { once: true });
document.addEventListener('rsvpaccepted', (event) => {
  event.preventDefault(); // instead of confetti
  dropPetals();
});
