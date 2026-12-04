// Draws the desktop icons: original 32x32 pixel art in the 16 VGA colours, written as SVG.
// Run `npm run icons` after a change. Shown at whole multiples of 32px only (src/style.css, --icon).
import { writeFileSync } from 'node:fs';

const N = 32;
const K = '#000000';
const W = '#ffffff';
const S = '#c0c0c0';
const G = '#808080';
const B = '#0000ff';

function grid() {
  const px = Array.from({ length: N }, () => Array(N).fill(null));
  const set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < N && y < N) px[y][x] = c;
  };
  const rect = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
  };
  return { px, set, rect };
}

function save(name, { px }) {
  let out = '';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; ) {
      const c = px[y][x];
      let w = 1;
      while (x + w < N && px[y][x + w] === c) w++;
      if (c) out += `<path fill="${c}" d="M${x} ${y}h${w}v1h-${w}z"/>`;
      x += w;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${out}</svg>\n`;
  writeFileSync(new URL(`../public/icons/${name}.svg`, import.meta.url), svg);
}

/** A CD with coloured reflections and a pair of notes in front of it. */
function myMusic() {
  const g = grid();
  const cx = 18.5;
  const cy = 18.5;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 13) continue;
      const a = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 180; // reflections repeat on both sides
      let c = (x + y) % 2 ? S : W;
      if (a > 20 && a < 36) c = '#00ffff';
      else if (a >= 36 && a < 50) c = B;
      else if (a >= 50 && a < 64) c = '#ff00ff';
      else if (a >= 64 && a < 78) c = '#ffff00';
      else if (a >= 78 && a < 125) c = S;
      if (r > 12) c = K;
      else if (r < 2) c = W;
      else if (r < 3) c = K;
      else if (r < 4.6) c = G;
      g.set(x, y, c);
    }
  }
  // Notes: a white halo first, then the shape.
  const notes = [
    [4, 1, 11, 3],
    [4, 4, 2, 9],
    [13, 4, 2, 7],
    [1, 11, 5, 4],
    [10, 9, 5, 4],
  ];
  for (const [x, y, w, h] of notes) g.rect(x - 1, y - 1, w + 2, h + 2, W);
  for (const [x, y, w, h] of notes) g.rect(x, y, w, h, K);
  for (const [x, y] of [[1, 11], [1, 14], [5, 14], [10, 9], [10, 12], [14, 12]]) g.set(x, y, W);
  g.rect(2, 12, 2, 1, B);
  g.rect(11, 10, 2, 1, B);
  return g;
}

/** A computer whose screen shows a smiling face: "this is me". */
function aboutMe() {
  const g = grid();
  const N_ = '#000080';
  const Y = '#ffff00';
  // Monitor case, lit from the top left.
  g.rect(3, 2, 26, 21, K);
  g.rect(4, 3, 24, 19, S);
  g.rect(4, 3, 24, 1, W);
  g.rect(4, 3, 1, 19, W);
  g.rect(27, 4, 1, 18, G);
  g.rect(5, 21, 22, 1, G);
  // Screen, sunken.
  g.rect(6, 5, 20, 14, G);
  g.rect(7, 6, 19, 13, W);
  g.rect(7, 6, 18, 12, N_);
  // Face.
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      const r = Math.hypot(x - 4.5, y - 4.5);
      if (r <= 5) g.set(11 + x, 7 + y, r > 4.2 ? K : Y);
    }
  }
  g.rect(13, 10, 2, 2, K);
  g.rect(17, 10, 2, 2, K);
  g.set(13, 13, K);
  g.set(18, 13, K);
  g.rect(14, 14, 4, 1, K);
  // Power light and stand.
  g.set(24, 20, '#00ff00');
  g.rect(12, 23, 8, 2, K);
  g.rect(13, 23, 6, 1, G);
  g.rect(6, 25, 20, 4, K);
  g.rect(7, 26, 18, 2, S);
  g.rect(7, 26, 18, 1, W);
  return g;
}

save('my-music', myMusic());
save('about-me', aboutMe());
