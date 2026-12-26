/* Editorial in the browser. $, showSite, playMusic, between and REDUCED_MOTION come from template/js. */
const TURN = 1150; // in step with css/10-opening.css
const FLASHES = 14;

/** The cover swings away on its spine while the page behind it grows to fill the screen. */
function turnPage() {
  playMusic();
  if (REDUCED_MOTION) { showSite(); return; }
  const issue = $('issue');
  const box = issue.getBoundingClientRect();
  issue.style.setProperty('--fill', Math.max(innerWidth / box.width, innerHeight / box.height) * 1.06);
  issue.classList.add('turning');
  setTimeout(showSite, TURN);
}

/** Photographers' flashes: small, scattered and one at a time, so the whole screen never flickers. */
function flash() {
  if (REDUCED_MOTION) return;
  Array.from({ length: FLASHES }, (_, i) => {
    const bulb = document.createElement('i');
    bulb.className = 'flash';
    bulb.setAttribute('aria-hidden', 'true');
    bulb.style.left = `${between(4, 96)}vw`;
    bulb.style.top = `${between(10, 92)}vh`;
    document.body.append(bulb);
    const [size, turn] = [between(0.5, 1.3), between(-20, 20)];
    return bulb.animate([
      { opacity: 0, transform: `scale(.1) rotate(${turn}deg)` },
      { opacity: 1, transform: `scale(${size}) rotate(${turn}deg)`, offset: 0.25 },
      { opacity: 0, transform: `scale(${size * 1.15}) rotate(${turn}deg)` },
    ], { duration: 620, delay: i * 210, easing: 'ease-out', fill: 'both' }).finished.then(() => bulb.remove());
  });
}

$('issue')?.addEventListener('click', turnPage, { once: true });
document.addEventListener('rsvpaccepted', (event) => {
  event.preventDefault(); // instead of confetti
  flash();
});
