/* Owambe in the browser. $, root, showSite, playMusic, between and REDUCED_MOTION come from template/js. */
import { makeFan } from './fan.js';

const NOTES = 34;
const NOTE_COLOURS = ['--night', '--seal', '--primary-dark'];

const isOpen = () => root.dataset.stage === 'site';
let drawFan = () => {};
let frame = 0;

/** The strips part from the middle outwards, so each one's wait depends on where it hangs. */
function openCurtain() {
  document.querySelectorAll('#curtain .strips i').forEach((strip) => {
    const middle = strip.offsetLeft + strip.offsetWidth / 2;
    strip.style.setProperty('--wait', `${Math.round((Math.abs(middle - innerWidth / 2) / innerWidth) * 900)}ms`);
  });
  $('curtain').offsetHeight; // apply the waits before the move starts
  playMusic();
  showSite();
  openFan();
}

function openFan() {
  if (REDUCED_MOTION) { drawFan(1); return; }
  const start = performance.now() + 650;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / 1500));
    drawFan(1 - (1 - t) ** 4);
    if (t < 1) frame = requestAnimationFrame(step);
  };
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(step);
}

async function initFan() {
  const strips = [...document.querySelectorAll('#fanCloth img')];
  if (!strips.length) return;
  await Promise.all(strips.map((strip) => strip.decode()));
  const style = getComputedStyle(root);
  const colours = { trim: style.getPropertyValue('--dye-light'), hub: style.getPropertyValue('--dye-dark') };
  let width = 0;
  // Watching the canvas itself covers rotation and resizing, and ignores a phone's address bar.
  new ResizeObserver(([entry]) => {
    if (!$('fan').clientHeight || Math.abs(entry.contentRect.width - width) < 1) return;
    width = entry.contentRect.width;
    cancelAnimationFrame(frame);
    drawFan = makeFan($('fan'), strips, colours);
    drawFan(isOpen() ? 1 : 0);
  }).observe($('fan'));
}

/** Guests who say yes are sprayed, as they would be on the dance floor. The notes are made up, not real currency. */
function spray() {
  if (REDUCED_MOTION) return;
  Array.from({ length: NOTES }, (_, i) => {
    const note = document.createElement('i');
    note.className = 'note';
    note.setAttribute('aria-hidden', 'true');
    note.textContent = '₦';
    note.style.left = `${between(-4, 96)}vw`;
    note.style.background = `var(${NOTE_COLOURS[i % NOTE_COLOURS.length]})`;
    document.body.append(note);
    const turn = between(-200, 200);
    return note.animate([
      { transform: `translateY(-14vh) rotate(${turn}deg) rotateX(0deg)` },
      { transform: `translate(${between(-90, 90)}px, 112vh) rotate(${turn + between(-160, 160)}deg) rotateX(${between(500, 1100)}deg)` },
    ], { duration: between(2600, 4600), delay: between(0, 1300), easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' })
      .finished.then(() => note.remove());
  });
}

$('curtain')?.addEventListener('click', openCurtain, { once: true });
document.addEventListener('rsvpaccepted', (event) => {
  event.preventDefault(); // instead of confetti
  spray();
});
initFan();
