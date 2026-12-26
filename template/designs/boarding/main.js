/* Boarding Pass in the browser. $, root, showSite, playMusic, between and REDUCED_MOTION come from template/js. */
const TEAR = 1000; // in step with css/10-opening.css
const TICK = 58;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const PLANES = 9;
const PAPER_PLANE = '<svg viewBox="0 0 60 44"><path fill="#fff" d="M0 20 60 0 24 27Z"/><path fill="#d3e4ef" d="M24 27 60 0 36 38Z"/><path fill="#a9c6d8" d="M24 27 21 44 30 32Z"/></svg>';

const flapsOf = () => [...document.querySelectorAll('#hero .flaps i:not(.gap)')].map((flap) => ({ flap, final: flap.textContent }));

/** Every letter turns over a few times before it stops, the first ones soonest. */
function runBoard(board) {
  const stops = board.map((_, i) => 5 + Math.round(i * 0.55 + between(0, 5)));
  let turn = 0;
  const timer = setInterval(() => {
    turn += 1;
    board.forEach(({ flap, final }, i) => {
      if (turn > stops[i]) return;
      flap.textContent = turn === stops[i] ? final : LETTERS[Math.floor(Math.random() * LETTERS.length)];
      flap.classList.toggle('flip', turn < stops[i] && turn % 2 === 0);
    });
    if (turn >= Math.max(...stops)) clearInterval(timer);
  }, TICK);
}

function tear(board) {
  playMusic();
  if (REDUCED_MOTION) { showSite(); return; }
  board.forEach(({ flap }) => { flap.textContent = ''; });
  $('pass').classList.add('torn');
  setTimeout(() => { showSite(); runBoard(board); }, TEAR);
}

/** Paper planes cross the screen as the thank-you is stamped. */
function flyPlanes() {
  if (REDUCED_MOTION) return;
  Array.from({ length: PLANES }, () => {
    const plane = document.createElement('i');
    plane.className = 'paper-plane';
    plane.setAttribute('aria-hidden', 'true');
    plane.innerHTML = PAPER_PLANE;
    document.body.append(plane);
    const [from, size] = [between(35, 100), between(0.7, 1.5)];
    return plane.animate([
      { transform: `translate(-14vw, ${from}vh) scale(${size}) rotate(6deg)` },
      { transform: `translate(48vw, ${from - 34}vh) scale(${size}) rotate(-4deg)`, offset: 0.5 },
      { transform: `translate(112vw, ${from - 88}vh) scale(${size}) rotate(-26deg)` },
    ], { duration: between(2200, 3800), delay: between(0, 1400), easing: 'cubic-bezier(.4,.1,.7,.9)', fill: 'both' })
      .finished.then(() => plane.remove());
  });
}

const board = flapsOf();
$('pass')?.addEventListener('click', () => tear(board), { once: true });
document.addEventListener('rsvpaccepted', (event) => {
  event.preventDefault(); // instead of confetti
  flyPlanes();
});
