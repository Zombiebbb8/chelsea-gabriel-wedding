/* The pleated fan under the names, cut from the same strips as the curtain. */
const BLADES = 21;

/** One pleat: a wedge of cloth, shaded so it reads as a fold. */
function cutBlade(strip, radius, angle, edge) {
  const width = Math.ceil(2 * radius * Math.sin(angle / 2)) + 4;
  const canvas = Object.assign(document.createElement('canvas'), { width, height: Math.ceil(radius) });
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const mid = width / 2;
  const shoulder = radius * 0.045;
  ctx.beginPath();
  ctx.moveTo(mid, radius);
  ctx.lineTo(1, shoulder);
  ctx.lineTo(mid, 2);
  ctx.lineTo(width - 1, shoulder);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const tile = (width / strip.naturalWidth) * strip.naturalHeight;
  for (let y = 0; y < radius; y += tile) ctx.drawImage(strip, 0, y, width, tile);
  const fold = ctx.createLinearGradient(0, 0, width, 0);
  fold.addColorStop(0, 'rgb(0 0 0 / .42)');
  fold.addColorStop(0.5, 'rgb(0 0 0 / 0)');
  fold.addColorStop(1, 'rgb(255 255 255 / .16)');
  ctx.fillStyle = fold;
  ctx.fillRect(0, 0, width, radius);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(1, shoulder); ctx.lineTo(mid, 2); ctx.lineTo(width - 1, shoulder);
  ctx.strokeStyle = edge;
  ctx.lineWidth = Math.max(3, radius * 0.008);
  ctx.stroke();
  return canvas;
}

/**
 * Prepare a fan for the canvas's current size.
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLImageElement[]} strips loaded pictures of the cloth
 * @param {{ trim: string, hub: string }} colours
 * @returns {(openness: number) => void} draws the fan from 0 (shut) to 1 (open)
 */
export function makeFan(canvas, strips, { trim, hub }) {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  const ctx = canvas.getContext('2d');
  const radius = canvas.height - 4 * ratio;
  const step = Math.PI / BLADES;
  const blades = strips.map((strip) => cutBlade(strip, radius, step * 1.12, trim));
  const half = (size, colour) => {
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height, size, Math.PI, 0);
    ctx.fillStyle = colour;
    ctx.fill();
  };

  return function draw(openness) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < BLADES; i += 1) {
      const blade = blades[i % blades.length];
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height);
      ctx.rotate((i - (BLADES - 1) / 2) * step * openness);
      ctx.drawImage(blade, -blade.width / 2, -radius);
      ctx.restore();
    }
    half(radius * 0.2, trim);
    half(radius * 0.156, hub);
  };
}
