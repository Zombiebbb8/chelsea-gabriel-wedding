/* Decorative layers, switched on per site in site.json → "effects". Every one
   ignores clicks and only animates transform and opacity, so scrolling stays
   smooth. Visitors who ask for reduced motion get the still grain only. */
const between = (min, max) => min + Math.random() * (max - min);

function effectLayer(name) {
  const layer = document.createElement('div');
  layer.className = name;
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  return layer;
}

/** A fixed set of petals that loop, each starting partway through its fall. */
function startPetals() {
  const petals = Array.from({ length: innerWidth < 700 ? 6 : 12 }, () => {
    const fall = between(11, 21);
    const petal = document.createElement('i');
    petal.style.cssText = `left:${between(0, 98)}%;width:${between(9, 17)}px;--drift:${between(-60, 90)}px;--turn:${between(260, 520)}deg;animation-duration:${fall}s;animation-delay:${-between(0, fall)}s`;
    return petal;
  });
  effectLayer('petals').append(...petals);
}

/** Fireflies live in the dark sections and rest while those are off screen. */
function startFireflies() {
  document.querySelectorAll('main > .night').forEach((section) => {
    const swarm = document.createElement('div');
    swarm.className = 'fireflies';
    swarm.setAttribute('aria-hidden', 'true');
    swarm.append(...Array.from({ length: 9 }, () => {
      const fly = document.createElement('i');
      fly.style.cssText = `left:${between(2, 97)}%;top:${between(6, 92)}%;animation-duration:${between(6, 12)}s;animation-delay:${-between(0, 8)}s`;
      return fly;
    }));
    section.prepend(swarm);
    whileVisible(section, (visible) => swarm.classList.toggle('awake', visible));
  });
}

/** Gold sparks behind a mouse. A small pool is reused; touch screens get none. */
function startSparkles() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const layer = effectLayer('sparkles');
  const pool = Array.from({ length: 16 }, () => layer.appendChild(document.createElement('i')));
  let next = 0;
  let last = 0;
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || event.timeStamp - last < 55) return;
    last = event.timeStamp;
    const spot = `translate(${event.clientX + between(-6, 6)}px, ${event.clientY + between(-6, 6)}px)`;
    pool[next].animate([
      { transform: `${spot} scale(${between(0.7, 1.4)})`, opacity: 0.9 },
      { transform: `${spot} translateY(14px) scale(0)`, opacity: 0 },
    ], { duration: 800, easing: 'ease-out' });
    next = (next + 1) % pool.length;
  }, { passive: true });
}

/** One tile of noise, drawn once and nudged about by CSS. */
function startGrain() {
  const SIZE = 192;
  const canvas = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });
  const ctx = canvas.getContext('2d');
  const noise = ctx.createImageData(SIZE, SIZE);
  for (let i = 0; i < noise.data.length; i += 4) {
    const shade = Math.random() * 255;
    noise.data.set([shade, shade * 0.92, shade * 0.76, 255], i); // warm, so cream paper stays cream
  }
  ctx.putImageData(noise, 0, 0);
  effectLayer('grain').style.backgroundImage = `url(${canvas.toDataURL()})`;
}

function initEffects() {
  const moving = { petals: startPetals, fireflies: startFireflies, sparkles: startSparkles };
  SITE.effects.forEach((name) => {
    if (name === 'grain') startGrain();
    else if (!REDUCED_MOTION) moving[name]();
  });
}
