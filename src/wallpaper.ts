/**
 * The desktop's wallpaper: slow waves of colour that never repeat.
 *
 * A sum of domain-warped sine waves picks a place on a ring of Win95 / VGA colours for every pixel of a tiny canvas
 * (about 64 pixels wide); the browser stretches it over the screen with smoothing, so the bands come out soft. All the
 * frequencies are irrational multiples of each other, so the picture never comes back to where it was. The canvas is
 * redrawn about 15 times a second, which is plenty for movement this slow and costs next to nothing.
 *
 * The screen starts as the plain Win95 desktop colour and morphs into the waves over the first 20 seconds; with
 * reduced motion asked for, it stays plain.
 *
 * Every colour on the ring is dark enough for the icons' white captions (contrast 4.5:1 or more).
 */

/** The ring of colours, in order; the last one blends back into the first. */
/** The desktop's own Win95 colour (--desk in style.css): the screen starts as this, solid. */
const DESK: [number, number, number] = [0x38, 0x7f, 0x81];

// Mostly the desktop's teal, then blue; a little green, a hint of purple, no red.
const RING: [number, number, number][] = [
  DESK,
  DESK,
  [0x00, 0x80, 0x80], // teal
  DESK,
  DESK,
  [0x00, 0x80, 0x00], // green
  DESK,
  DESK,
  [0x00, 0x80, 0x80], // teal
  DESK,
  [0x00, 0x00, 0x80], // navy
  [0x00, 0x00, 0xaa], // blue (the BSOD blue)
  [0x30, 0x00, 0x80], // navy with a hint of purple
  [0x00, 0x00, 0x80], // navy
  [0x00, 0x80, 0x80], // teal
];

/** Seconds the screen takes to morph from the solid desktop colour into the waves. */
const FADE_IN = 20;

const WIDTH = 64; // canvas pixels across; the height follows the screen's shape
const FRAME_MS = 1000 / 15;
const PHI = (1 + Math.sqrt(5)) / 2;
const SQRT2 = Math.SQRT2;
const SQRT3 = Math.sqrt(3);

/**
 * The colour `p` of the way round the ring (any number: it wraps), eased between neighbours, then mixed `m` (0..1) of
 * the way from the solid desktop colour to it.
 */
function ringColour(p: number, m: number, out: Uint8ClampedArray, i: number): void {
  const f = (((p % 1) + 1) % 1) * RING.length;
  const k = Math.floor(f);
  let t = f - k;
  t = t * t * (3 - 2 * t); // smoothstep: no hard edge where one pair of colours hands over to the next
  const a = RING[k]!;
  const b = RING[(k + 1) % RING.length]!;
  out[i] = DESK[0] + (a[0] + (b[0] - a[0]) * t - DESK[0]) * m;
  out[i + 1] = DESK[1] + (a[1] + (b[1] - a[1]) * t - DESK[1]) * m;
  out[i + 2] = DESK[2] + (a[2] + (b[2] - a[2]) * t - DESK[2]) * m;
  out[i + 3] = 255;
}

/** Draws one frame at time `t` (seconds), `m` (0..1) of the way from the solid desktop colour to the waves. */
function paint(image: ImageData, t: number, m: number): void {
  const { width: w, height: h, data } = image;
  const scale = 3 / w; // the screen's width is about 3 units: a couple of waves across it
  // The whole ring drifts slowly too, so every colour gets its turn on screen.
  const drift = t * 0.006;
  let i = 0;
  for (let y = 0; y < h; y++) {
    const sy = y * scale;
    for (let x = 0; x < w; x++, i += 4) {
      const sx = x * scale;
      // Warp the plane with slow waves of its own, so the bands bend and swirl instead of marching in straight lines.
      const u = sx + 0.55 * Math.sin(sy * 1.3 + t * 0.071);
      const v = sy + 0.55 * Math.sin(sx * 1.1 - t * 0.053 * PHI);
      const field =
        Math.sin(u * 1.2 + t * 0.09) +
        Math.sin(v * 1.6 - t * 0.06 * SQRT2) +
        Math.sin((u + v) * 0.7 + t * 0.037 * SQRT3);
      // field is -3..3: span a bit over a third of the ring, so two or three colours share the screen at a time.
      ringColour(drift + field * 0.06, m, data, i);
    }
  }
}

/** Puts the wallpaper behind the desktop. Returns a switch to pause it while something covers the whole screen. */
export function startWallpaper(): (paused: boolean) => void {
  const canvas = document.createElement('canvas');
  canvas.className = 'wallpaper';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    canvas.remove();
    return () => {};
  }

  // The waves start somewhere new on every visit, but the screen starts as the solid desktop colour and morphs into them.
  const born = performance.now();
  const start = born - Math.random() * 1e7;
  let image: ImageData;
  const fit = () => {
    const h = Math.max(1, Math.round((WIDTH * innerHeight) / Math.max(1, innerWidth)));
    if (image && canvas.height === h) return;
    canvas.width = WIDTH;
    canvas.height = h;
    image = ctx.createImageData(WIDTH, h);
  };
  const draw = (now: number) => {
    const f = Math.min(1, Math.max(0, (now - born) / 1000 / FADE_IN));
    paint(image, (now - start) / 1000, f * f * (3 - 2 * f));
    ctx.putImageData(image, 0, 0);
  };
  fit();
  draw(performance.now());
  addEventListener('resize', () => {
    fit();
    draw(performance.now());
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    last = now;
    draw(now);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!paused && !still.matches) frame = requestAnimationFrame(tick);
  };
  still.addEventListener('change', update);
  update();
  return (p) => {
    paused = p;
    update();
  };
}
