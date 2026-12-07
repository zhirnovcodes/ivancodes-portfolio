// Draws the desktop and folder icons, and the genre buttons of Let's Make Music: original 32x32 pixel art in the 16 VGA colours
// (plus a skin tone), written as SVG. Run `npm run icons` after a change. Shown at whole multiples of 32px only
// (src/style.css, --icon; pages/daw/daw.css).
import { writeFileSync } from 'node:fs';

const N = 32;
const K = '#000000';
const W = '#ffffff';
const S = '#c0c0c0';
const G = '#808080';
const B = '#0000ff';

/** A blank picture: 32x32 unless told otherwise. */
function grid(w = N, h = N) {
  const px = Array.from({ length: h }, () => Array(w).fill(null));
  const set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < w && y < h) px[y][x] = c;
  };
  const rect = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
  };
  /** Every pixel whose centre is within `r` of (cx, cy); `c` may be a function of (x, y, dx, dy, r). */
  const disc = (cx, cy, r, c) => {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) set(x, y, typeof c === 'function' ? c(x, y, dx, dy, d) : c);
      }
    }
  };
  /** A bitmap: rows of characters, each mapped through `colours` (a space or '.' is left empty). */
  const art = (x0, y0, rows, colours) =>
    rows.forEach((row, y) => [...row].forEach((ch, x) => colours[ch] && set(x0 + x, y0 + y, colours[ch])));
  return { px, w, h, set, rect, disc, art };
}

/** `dir`: where the SVG goes, from the repo root. */
function save(name, { px, w: gw, h: gh }, dir = 'public/icons') {
  let out = '';
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; ) {
      const c = px[y][x];
      let w = 1;
      while (x + w < gw && px[y][x + w] === c) w++;
      if (c) out += `<path fill="${c}" d="M${x} ${y}h${w}v1h-${w}z"/>`;
      x += w;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${gw}" height="${gh}" viewBox="0 0 ${gw} ${gh}" shape-rendering="crispEdges">${out}</svg>\n`;
  writeFileSync(new URL(`../${dir}/${name}.svg`, import.meta.url), svg);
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

/** An envelope sealed with a red heart, with motion lines: a letter on its way. */
function contactMe() {
  const g = grid();
  const R = '#ff0000';
  const M = '#800000';
  // Motion lines on the left.
  g.rect(0, 12, 4, 1, W);
  g.rect(1, 16, 3, 1, W);
  g.rect(0, 20, 4, 1, W);
  // Envelope body, lit from the top left.
  g.rect(5, 7, 26, 19, K);
  g.rect(6, 8, 24, 17, W);
  g.rect(6, 24, 24, 1, S);
  g.rect(29, 8, 1, 17, S);
  // Flap: a V from the top corners to the middle, and the folds from the bottom corners.
  for (let i = 0; i < 12; i++) {
    g.set(6 + i, 8 + Math.floor(i * 0.75), G);
    g.set(29 - i, 8 + Math.floor(i * 0.75), G);
  }
  for (let i = 0; i < 8; i++) {
    g.set(6 + i, 24 - Math.floor(i * 0.6), S);
    g.set(29 - i, 24 - Math.floor(i * 0.6), S);
  }
  // Heart seal where the flap meets.
  const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  heart.forEach((row, y) => [...row].forEach((c, x) => c === 'X' && g.set(14 + x, 14 + y, R)));
  g.set(15, 15, W);
  g.set(19, 17, M);
  g.set(18, 18, M);
  return g;
}

/** A little synth: a panel of knobs and a screen over a keyboard, with a note rising from it. */
function makeMusic() {
  const g = grid();
  const R = '#ff0000';
  const Y = '#ffff00';
  const L = '#00ff00';
  // Case, lit from the top left.
  g.rect(0, 12, 32, 18, K);
  g.rect(1, 13, 30, 16, S);
  g.rect(1, 13, 30, 1, W);
  g.rect(1, 13, 1, 16, W);
  g.rect(30, 14, 1, 15, G);
  // Panel: a green screen and three knobs.
  g.rect(3, 15, 9, 4, K);
  g.rect(4, 16, 7, 2, '#008000');
  g.rect(5, 16, 1, 1, L);
  g.rect(6, 17, 2, 1, L);
  g.rect(8, 16, 2, 1, L);
  for (const [x, c] of [[15, R], [20, Y], [25, B]]) {
    g.rect(x, 15, 4, 4, K);
    g.rect(x + 1, 16, 2, 2, c);
    g.set(x + 1, 16, W);
  }
  // Keys: white ones three pixels wide, black ones over the gaps (C D E | F G A B pattern).
  g.rect(2, 20, 28, 8, K);
  for (let k = 0; k < 9; k++) g.rect(3 + k * 3, 21, 2, 6, W);
  for (const k of [0, 1, 3, 4, 5, 7, 8]) if (k < 8) g.rect(4 + k * 3, 21, 2, 3, K);
  // A note above, with a white halo.
  const note = [
    [20, 2, 2, 8],
    [21, 1, 6, 2],
    [25, 3, 2, 2],
    [17, 8, 4, 3],
  ];
  for (const [x, y, w, h] of note) g.rect(x - 1, y - 1, w + 2, h + 2, W);
  for (const [x, y, w, h] of note) g.rect(x, y, w, h, K);
  g.rect(18, 9, 2, 1, B);
  return g;
}

/** What I'm Working On: an open yellow folder with papers sticking out, a note on the front one. */
function myWork() {
  const g = grid();
  const Y = '#ffff00';
  const O = '#808000';
  // Back of the folder with its tab.
  g.rect(1, 5, 11, 3, K);
  g.rect(2, 6, 9, 2, Y);
  g.rect(1, 7, 29, 21, K);
  g.rect(2, 8, 27, 19, O);
  // Papers, one behind the other.
  g.rect(6, 3, 21, 16, K);
  g.rect(7, 4, 19, 14, S);
  g.rect(4, 6, 21, 13, K);
  g.rect(5, 7, 19, 11, W);
  for (const y of [9, 11, 13]) g.rect(7, y, 10, 1, G);
  // A note on the front paper.
  g.rect(20, 8, 1, 6, K);
  g.rect(20, 8, 3, 1, K);
  g.rect(18, 13, 3, 2, K);
  // The front of the folder, open toward us, lit from the top left.
  for (let y = 14; y < 30; y++) {
    const lean = Math.floor((29 - y) / 5); // the front leans back at the top
    g.rect(lean, y, 31 - lean, 1, K);
    if (y > 14 && y < 29) g.rect(lean + 1, y, 29 - lean, 1, Y);
  }
  g.rect(3, 15, 26, 1, W);
  g.rect(2, 28, 28, 1, O);
  return g;
}

/** Music projects: studio headphones with red ear cups. */
function workMusic() {
  const g = grid();
  const R = '#ff0000';
  const M = '#800000';
  // Head band: a thick arc.
  g.disc(16, 17, 14, K);
  g.disc(16, 17, 12, G);
  g.disc(16, 17, 11, K);
  g.disc(16, 17, 9.5, null);
  g.rect(0, 17, 32, 15, null);
  g.rect(8, 4, 5, 1, S);
  g.rect(6, 6, 2, 1, S);
  // Ear cups, lit from the top left.
  for (const x of [1, 22]) {
    g.rect(x, 14, 9, 16, K);
    g.rect(x + 1, 15, 7, 14, R);
    g.rect(x + 1, 15, 7, 1, '#ff8080');
    g.rect(x + 1, 15, 1, 14, '#ff8080');
    g.rect(x + 7, 16, 1, 13, M);
    g.rect(x + 2, 28, 6, 1, M);
  }
  // Pads on the inner side.
  g.rect(10, 16, 2, 12, K);
  g.rect(20, 16, 2, 12, K);
  return g;
}

/** Game Development: a grey game pad with a cross, two coloured buttons and a pixel heart above it. */
function workGames() {
  const g = grid();
  const R = '#ff0000';
  // Body: a wide rounded bar with two grips.
  g.rect(3, 12, 26, 12, K);
  g.rect(2, 13, 28, 10, K);
  g.disc(7, 22, 6, K);
  g.disc(25, 22, 6, K);
  g.rect(4, 13, 24, 10, S);
  g.rect(3, 14, 26, 8, S);
  g.disc(7, 22, 5, S);
  g.disc(25, 22, 5, S);
  g.rect(4, 13, 24, 1, W);
  g.rect(3, 14, 1, 7, W);
  for (const [x, y] of [[4, 25], [5, 26], [26, 26], [27, 25], [28, 24]]) g.set(x, y, G);
  // Cross, on the left.
  g.rect(6, 15, 3, 9, K);
  g.rect(3, 18, 9, 3, K);
  g.set(7, 16, G);
  // Buttons, on the right.
  g.disc(21.5, 19.5, 2.6, R);
  g.disc(26, 16, 2.6, B);
  g.set(20, 18, W);
  g.set(25, 15, W);
  // Start and select.
  g.rect(13, 19, 2, 1, G);
  g.rect(17, 19, 2, 1, G);
  // A heart: the game's one life.
  const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  heart.forEach((row, y) => [...row].forEach((c, x) => c === 'X' && g.set(13 + x, 3 + y, R)));
  g.set(14, 4, W);
  return g;
}

/** Work Experience: a brown briefcase with a handle, a strap across and a brass clasp, lit from the top left. */
function workExperience() {
  const g = grid();
  const L = '#c08040'; // leather
  const D = '#804000'; // its shade
  const H = '#e0a060'; // its light
  const Y = '#ffff00';
  const O = '#808000';
  // Handle: a black loop on top.
  g.rect(11, 3, 10, 2, K);
  g.rect(10, 4, 2, 6, K);
  g.rect(20, 4, 2, 6, K);
  g.rect(12, 5, 8, 1, G);
  // Body.
  g.rect(2, 9, 28, 20, K);
  g.rect(1, 10, 30, 18, K);
  g.rect(3, 10, 26, 18, L);
  g.rect(2, 11, 28, 16, L);
  g.rect(3, 10, 26, 1, H);
  g.rect(2, 11, 1, 15, H);
  g.rect(29, 12, 1, 15, D);
  g.rect(3, 27, 26, 1, D);
  // The lid's edge and a strap across it.
  g.rect(2, 16, 28, 1, D);
  g.rect(2, 17, 28, 1, H);
  // A brass clasp in the middle of the lid's edge.
  g.rect(13, 14, 6, 5, K);
  g.rect(14, 15, 4, 3, Y);
  g.rect(14, 15, 4, 1, W);
  g.rect(17, 16, 1, 2, O);
  // Corner studs.
  for (const [x, y] of [[4, 12], [27, 12], [4, 25], [27, 25]]) g.set(x, y, K);
  return g;
}

// Project buttons of What I'm Working On (pages/work/img/): 22x24, shown at 2x to fill the 44x48 button.
const PW = 22;
const PH = 24;

/** Stars on a night sky: white ones, and dimmer grey ones. */
function stars(g, bright, dim) {
  for (const [x, y] of bright) g.set(x, y, W);
  for (const [x, y] of dim) g.set(x, y, G);
}

/** Little Planet Keeper: a teal planet in a dark starry sky, with pink and green creatures dotted over it. */
function littlePlanetKeeper() {
  const g = grid(PW, PH);
  g.rect(0, 0, PW, PH, K);
  stars(g, [[2, 2], [18, 3], [4, 21], [19, 20], [15, 0], [1, 11]], [[8, 1], [20, 10], [12, 23], [0, 17], [21, 15]]);
  const cx = 11;
  const cy = 12.5;
  g.disc(cx, cy, 8, (x, y, dx, dy, d) => {
    if (d > 7.2) return '#004040'; // the dark rim
    const lit = -dx - dy; // lit from the top left
    if (lit > 8 && d > 4) return '#00ffff';
    if (lit < -6) return '#005c5c';
    return '#008080';
  });
  for (const [x, y] of [[7, 10], [12, 8], [14, 15], [8, 16], [16, 11]]) g.set(x, y, '#ff00ff');
  for (const [x, y] of [[10, 12], [15, 8], [11, 17], [5, 13], [13, 11]]) g.set(x, y, '#00ff00');
  return g;
}

/** Little Physics: a black hole with a light green swirl of matter around it, on a dark sky. */
function littlePhysics() {
  const g = grid(PW, PH);
  g.rect(0, 0, PW, PH, '#000020');
  stars(g, [[2, 3], [19, 2], [3, 20], [20, 21]], [[10, 0], [0, 12], [21, 9], [13, 23], [7, 22]]);
  blackHole(g, 11, 12, 1);
  // Where the arms are empty the sky shows through.
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (g.px[y][x] === null) g.set(x, y, '#000020');
  return g;
}

/** A black hole with two light green spiral arms around it, `k` times the 22x24 button's size. Gaps are left empty. */
function blackHole(g, cx, cy, k) {
  g.disc(cx, cy, 9.5 * k, (x, y, dx, dy, dist) => {
    const d = dist / k;
    // Two spiral arms: the angle bends with the distance.
    const arm = (((Math.atan2(dy, dx) + d * 0.55) % Math.PI) + Math.PI) % Math.PI;
    if (d > 8) return arm < 0.9 ? '#008000' : null;
    if (d > 6) return arm < 1.4 ? '#00c000' : '#004000';
    if (d > 4.6) return arm < 2 ? '#80ff80' : '#00c000';
    if (d > 3.6) return '#e0ffe0'; // the bright inner edge
    return K;
  });
}

/** The desktop's Little Physics: the button's black hole, bigger, with particles flying off it. */
function littlePhysicsIcon() {
  const g = grid();
  blackHole(g, 16, 16, 1.6);
  for (const [x, y] of [[2, 5], [29, 3], [1, 27], [30, 26], [6, 1], [26, 30]]) g.set(x, y, '#80ff80');
  for (const [x, y] of [[4, 3], [28, 29], [31, 12], [0, 18]]) g.set(x, y, W);
  return g;
}

/** Little Needs: a blue and white fish in deep water, with bubbles. */
function littleNeeds() {
  const g = grid(PW, PH);
  const D = '#000080';
  const L = '#0080ff';
  g.rect(0, 0, PW, PH, D);
  // Body: an oval, blue on top and white below, outlined in black.
  const inBody = (x, y) => ((x + 0.5 - 12) / 7.5) ** 2 + ((y + 0.5 - 13) / 5) ** 2 <= 1;
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      if (!inBody(x, y)) continue;
      const edge = !inBody(x - 1, y) || !inBody(x + 1, y) || !inBody(x, y - 1) || !inBody(x, y + 1);
      g.set(x, y, edge ? K : y < 13 ? (x + y) % 5 === 0 ? L : B : W);
    }
  }
  // Tail on the left, and a fin on top.
  g.art(0, 8, ['K....', 'KK...', 'KBK..', 'KBBK.', 'KBBBK', 'KBBBK', 'KBBK.', 'KBK..', 'KK...', 'K....'], { K, B });
  g.art(9, 6, ['..KK', '.KBK', 'KBBK'], { K, B });
  // Eye and mouth.
  g.rect(15, 11, 2, 2, W);
  g.set(16, 12, K);
  g.set(19, 14, K);
  // Bubbles.
  for (const [x, y] of [[20, 4], [18, 2], [21, 1]]) g.set(x, y, '#00ffff');
  g.rect(19, 6, 2, 2, '#00ffff');
  g.set(19, 6, W);
  return g;
}

/** Lost In a Cave: a rock wall with a dark cave mouth, a flashlight glowing deep inside. */
function lostInACave() {
  const g = grid(PW, PH);
  const R = '#606060';
  // Rock: blocks of grey, lit from the top left, with dark cracks.
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      const n = (x * 7 + y * 13 + ((x * y) % 5)) % 11;
      g.set(x, y, n < 2 ? S : n < 8 ? G : R);
    }
  }
  for (const [x, y, w] of [[1, 4, 5], [13, 2, 6], [0, 15, 3], [17, 13, 5], [5, 9, 3]]) g.rect(x, y, w, 1, '#404040');
  // The mouth: an arch from the floor, black inside.
  const inMouth = (x, y) => ((x + 0.5 - 11) / 7) ** 2 + ((y + 0.5 - 24) / 15) ** 2 <= 1;
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      if (!inMouth(x, y)) continue;
      g.set(x, y, !inMouth(x, y - 1) || !inMouth(x - 1, y) || !inMouth(x + 1, y) ? '#202020' : K);
    }
  }
  // Teeth of rock hanging over the opening.
  g.art(7, 10, ['G...G...G', 'G...G....', '....G....'], { G });
  // The flashlight: a yellow glow with its beam on the floor.
  g.rect(10, 16, 2, 2, '#ffff00');
  g.set(10, 16, W);
  g.rect(9, 18, 4, 1, '#808000');
  g.rect(8, 20, 6, 1, '#404000');
  // Floor.
  g.rect(0, 23, PW, 1, '#404040');
  return g;
}

/** Ivan Codes: the YouTube channel. A red play button on white. */
function ivanCodes() {
  const g = grid(PW, PH);
  const R = '#ff0000';
  g.rect(0, 0, PW, PH, W);
  // A rounded red box with a soft grey shadow.
  g.rect(3, 8, 18, 12, S);
  g.rect(2, 6, 18, 12, R);
  for (const [x, y] of [[2, 6], [19, 6], [2, 17], [19, 17]]) g.set(x, y, W);
  g.set(3, 7, '#ff6060');
  g.rect(4, 7, 4, 1, '#ff6060');
  // The white play triangle.
  g.art(9, 8, ['W....', 'WWW..', 'WWWW.', 'WWWWW', 'WWWWW', 'WWWW.', 'WWW..', 'W....'], { W });
  return g;
}

/** Nature of the Sound: a plucked string between two pegs on blue, swinging up and down. */
function natureOfTheSound() {
  const g = grid(PW, PH);
  g.rect(0, 0, PW, PH, B);
  // Faint sound rings behind.
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const d = Math.hypot(x + 0.5 - 11, y + 0.5 - 12);
    if (Math.abs(d - 10) < 0.5 || Math.abs(d - 7) < 0.5) g.set(x, y, '#0000c0');
  }
  // The string: a standing wave, drawn at both ends of its swing.
  const at = (x, side) => 12 + Math.round(side * 5 * Math.sin((Math.PI * (x - 2)) / 17));
  for (let x = 2; x <= 19; x++) g.set(x, at(x, -1), '#00ffff');
  for (let x = 2; x <= 19; x++) g.set(x, at(x, 1), '#00ffff');
  for (let x = 2; x <= 19; x++) g.set(x, 12, W);
  // Pegs at the ends.
  for (const x of [0, 20]) {
    g.rect(x, 10, 2, 5, K);
    g.rect(x, 10, 1, 4, S);
  }
  return g;
}

/** DAW: Let's Make Music's synth (makeMusic) redrawn at the button's size: panel, keyboard and the note rising from it. */
function daw() {
  const g = grid(PW, PH);
  // Case, lit from the top left.
  g.rect(0, 10, PW, 14, K);
  g.rect(1, 11, 20, 12, S);
  g.rect(1, 11, 20, 1, W);
  g.rect(1, 11, 1, 12, W);
  g.rect(20, 12, 1, 11, G);
  // Panel: a green screen and three knobs.
  g.rect(2, 12, 6, 3, K);
  g.rect(3, 13, 4, 1, '#008000');
  g.set(3, 13, '#00ff00');
  g.set(5, 13, '#00ff00');
  for (const [x, c] of [[9, '#ff0000'], [13, '#ffff00'], [17, B]]) {
    g.rect(x, 12, 3, 3, K);
    g.set(x + 1, 13, c);
  }
  // Keys: white ones two pixels wide, black ones over the gaps (C D E F G A).
  g.rect(2, 16, 18, 6, K);
  for (let k = 0; k < 6; k++) g.rect(3 + k * 3, 17, 2, 4, W);
  for (const k of [0, 1, 3, 4]) g.rect(4 + k * 3, 17, 2, 2, K);
  // A note above, with a white halo.
  const note = [
    [13, 1, 2, 6],
    [14, 0, 5, 2],
    [17, 2, 2, 2],
    [10, 6, 4, 3],
  ];
  for (const [x, y, w, h] of note) g.rect(x - 1, y - 1, w + 2, h + 2, W);
  for (const [x, y, w, h] of note) g.rect(x, y, w, h, K);
  g.rect(11, 7, 2, 1, B);
  return g;
}

/** Music Hands: the hand tracker's white skeleton of an open hand, alone on dark, in its blue box with a blue dot on the palm. */
function musicHands() {
  const g = grid(PW, PH);
  g.rect(0, 0, PW, PH, '#202020');
  // The box: the button's edge.
  g.rect(0, 0, PW, 1, B);
  g.rect(0, PH - 1, PW, 1, B);
  g.rect(0, 0, 1, PH, B);
  g.rect(PW - 1, 0, 1, PH, B);
  // Landmarks: the wrist, then each finger from its root to its tip, spread wide so each finger reads at this size.
  const wrist = [12, 21];
  const fingers = [
    [[8, 19], [5, 16], [3, 13], [2, 10]],
    [[9, 12], [8, 8], [7, 5], [7, 2]],
    [[12, 11], [12, 7], [12, 4], [12, 1]],
    [[15, 12], [16, 8], [16, 5], [17, 2]],
    [[18, 14], [19, 11], [20, 9], [20, 7]],
  ];
  /** Every pixel on the line from a to b. */
  const line = ([x0, y0], [x1, y1]) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) g.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), W);
  };
  // The thumb hangs off the wrist; the palm joins the wrist to the index and little fingers and their roots together.
  line(wrist, fingers[0][0]);
  line(wrist, fingers[1][0]);
  line(wrist, fingers[4][0]);
  for (let i = 1; i < fingers.length - 1; i++) line(fingers[i][0], fingers[i + 1][0]);
  for (const f of fingers) for (let i = 0; i < f.length - 1; i++) line(f[i], f[i + 1]);
  // The dot on the palm.
  g.rect(13, 15, 2, 2, B);
  return g;
}

/** Volca Metronome: an orange pyramid metronome on the app's dark grey, its white pendulum swung to the left. */
function volcaMetronome() {
  const g = grid(PW, PH);
  const O = '#ff8000';
  g.rect(0, 0, PW, PH, '#202020');
  // The body: a pyramid, 4 wide at the top, 16 at the foot, with a darker face cut into it.
  for (let y = 3; y <= 20; y++) {
    const half = 2 + ((y - 3) * 6) / 17;
    const l = Math.round(11 - half);
    const r = Math.round(11 + half) - 1;
    g.rect(l, y, r - l + 1, 1, O);
    if (y >= 6 && y <= 17) g.rect(l + 2, y, r - l - 3, 1, '#804000');
  }
  g.rect(2, 20, 18, 2, O);
  g.rect(2, 21, 18, 1, '#804000');
  // The scale: ticks down the face.
  for (const y of [8, 11, 14]) g.rect(10, y, 2, 1, '#ffff00');
  // The pendulum: from its pivot near the foot up past the top, with its weight.
  const [x0, y0, x1, y1] = [11, 17, 5, 2];
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) g.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), W);
  g.rect(6, 6, 3, 2, W);
  g.rect(10, 17, 3, 1, S);
  return g;
}

/** A pixel line from a to b in `c`. */
function line(g, [x0, y0], [x1, y1], c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) g.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
}

/** A raised panel: `face`, lit top left, shaded bottom right, with a black edge. */
function panel(g, x, y, w, h, face, light, shade) {
  g.rect(x, y, w, h, K);
  g.rect(x + 1, y + 1, w - 2, h - 2, face);
  g.rect(x + 1, y + 1, w - 2, 1, light);
  g.rect(x + 1, y + 1, 1, h - 2, light);
  g.rect(x + 1, y + h - 2, w - 2, 1, shade);
  g.rect(x + w - 2, y + 2, 1, h - 3, shade);
}

/** Beatality: its green-on-metal panel. A screen full of the loop's waveform, and the effect faders below it. */
function beatality() {
  const g = grid(PW, PH);
  const LIME = '#a0ff00';
  const DG = '#004000';
  panel(g, 0, 0, PW, PH, S, W, G);
  // The samples screen: a lime waveform on dark green.
  g.rect(2, 2, 18, 9, K);
  g.rect(3, 3, 16, 7, DG);
  const wave = [1, 3, 2, 3, 1, 2, 3, 2, 1, 3, 2, 1, 2, 3, 2, 1];
  wave.forEach((h, i) => g.rect(3 + i, 6 - h, 1, h * 2 + 1, i % 2 ? '#60c000' : LIME));
  // The effects: a green box of faders, their lime knobs at different heights.
  g.rect(2, 12, 18, 10, K);
  g.rect(3, 13, 16, 8, '#40a000');
  [16, 19, 14, 18].forEach((y, i) => {
    const x = 5 + i * 4;
    g.rect(x, 14, 1, 6, K);
    g.rect(x - 1, y, 3, 2, LIME);
  });
  return g;
}

/**
 * The egg-shaped toy of Brimstone Bass and Axolotl Pad: a body with a dark rim, a row of FX buttons and the mix knob on
 * top, a screen with the pet in the middle, knobs at the sides and the three LFO knobs below.
 */
function egg({ body, rim, light, button, screen, ground, pet, petColours }) {
  const g = grid(PW, PH);
  const inside = (x, y) => {
    const dx = (x + 0.5 - 11) / 10.6;
    const dy = y + 0.5 < 13 ? (y + 0.5 - 13) / 13 : (y + 0.5 - 13) / 11;
    return (y + 0.5 < 13 ? dx * dx + dy * dy : dx ** 4 + dy ** 4) <= 1;
  };
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      g.set(x, y, edge ? rim : body);
    }
  }
  // A shine on the top left.
  for (const [x, y] of [[6, 2], [5, 3], [4, 4], [3, 6]]) g.set(x, y, light);
  // FX buttons and the mix knob.
  for (const [x, y] of [[7, 2], [10, 1], [13, 2], [5, 5], [15, 4], [17, 6]]) {
    g.rect(x, y, 2, 2, button);
    g.set(x + 1, y + 1, rim);
  }
  g.rect(10, 5, 2, 2, light);
  g.set(11, 6, G);
  // The screen.
  g.rect(5, 8, 12, 11, K);
  g.rect(6, 9, 10, 9, screen);
  g.rect(6, 16, 10, 2, ground);
  g.art(7, 10, pet, petColours);
  // Side knobs and the LFO knobs.
  for (const y of [10, 13]) {
    g.rect(2, y, 2, 2, rim);
    g.rect(18, y, 2, 2, rim);
  }
  for (const x of [5, 10, 15]) g.rect(x, 20, 2, 2, rim);
  return g;
}

/** Brimstone Bass: the red egg with orange buttons, a little red devil on its orange screen. */
function brimstoneBass() {
  return egg({
    body: '#a00000',
    rim: '#400000',
    light: '#ff8040',
    button: '#ff6000',
    screen: '#ffa000',
    ground: '#ff6000',
    pet: [
      'h......h',
      'hrrrrrrh',
      'rrkrrkrr',
      '.rrrrrr.',
      'w.rwwr.w',
      'ww.rr.ww',
    ],
    petColours: { h: K, r: '#e00000', k: K, w: '#800000' },
  });
}

/** Axolotl Pad: the pink egg with pink buttons, a pink axolotl with its gills out on the lilac screen. */
function axolotlPad() {
  return egg({
    body: '#ffc0e0',
    rim: '#c06090',
    light: W,
    button: '#ff60a0',
    screen: '#e8c8f0',
    ground: '#e0e0a0',
    pet: [
      'g.gggg.g',
      '.pppppp.',
      'gpkppkpg',
      '.pppppp.',
      '..pppp..',
      '.p.pp.p.',
    ],
    petColours: { g: '#ff4080', p: '#ff90c0', k: K },
  });
}

/** Banana Chords: its cream panel. Sliders on teal, a banana, the pink Shuffle button and the keyboard with red notes. */
function bananaChords() {
  const g = grid(PW, PH);
  const CREAM = '#f0e0b0';
  const Y = '#ffe000';
  panel(g, 0, 0, PW, PH, CREAM, W, '#c0a070');
  // Sliders.
  g.rect(2, 2, 18, 9, K);
  g.rect(3, 3, 16, 7, '#a0e0d0');
  for (const [y, k] of [[4, 10], [6, 5], [8, 13]]) {
    g.rect(4, y, 14, 1, K);
    g.rect(k, y - 1, 2, 3, S);
    g.set(k + 1, y + 1, G);
  }
  // A banana.
  for (const [x, y, w] of [[2, 12, 1], [2, 13, 2], [3, 14, 3], [4, 15, 4], [6, 16, 3]]) g.rect(x, y, w, 1, Y);
  for (const [x, y] of [[3, 12], [4, 13], [6, 14], [8, 15], [9, 16], [1, 11]]) g.set(x, y, '#806000');
  // Shuffle.
  g.rect(2, 18, 8, 4, K);
  g.rect(3, 19, 6, 2, '#ff9090');
  g.rect(3, 19, 6, 1, '#ffc0c0');
  // The keyboard: white keys, black keys, red dots on the notes it plays.
  g.rect(11, 12, 9, 10, K);
  for (let k = 0; k < 4; k++) g.rect(12 + k * 2, 13, 1, 8, W);
  for (const x of [13, 15, 17]) g.rect(x, 13, 1, 5, K);
  for (const x of [12, 16]) g.set(x, 19, '#ff0000');
  g.set(13, 16, '#ff0000');
  return g;
}

/** Choco Arpegio: a chocolate-brown frame round a mint screen of sliders, and its two grey buttons below. */
function chocoArpegio() {
  const g = grid(PW, PH);
  const CHOC = '#603010';
  panel(g, 0, 0, PW, PH, CHOC, '#a05020', '#301000');
  g.rect(2, 2, 18, 13, K);
  g.rect(3, 3, 16, 11, '#80e0c0');
  for (const [y, k] of [[4, 14], [7, 7], [10, 11]]) {
    g.rect(4, y + 1, 14, 1, '#205040');
    g.rect(k, y, 2, 3, S);
    g.set(k + 1, y + 2, G);
  }
  // A bit of chocolate: a square of it in the corner of the screen.
  g.rect(4, 12, 1, 1, K);
  for (const x of [2, 12]) {
    g.rect(x, 17, 8, 5, K);
    g.rect(x + 1, 18, 6, 3, S);
    g.rect(x + 1, 18, 6, 1, W);
    g.rect(x + 1, 20, 6, 1, G);
  }
  return g;
}

/** V91 Player: Ivamp's silver body. The navy display with the time, the round transport buttons and the visuals. */
function v91Player() {
  const g = grid(PW, PH);
  const NAVY = '#102850';
  const CYAN = '#80d0ff';
  panel(g, 0, 0, PW, PH, '#c0c8d0', W, '#708090');
  // Display: the time, "0:00".
  g.rect(2, 2, 18, 6, K);
  g.rect(3, 3, 16, 4, NAVY);
  g.art(5, 3, ['ccc...ccc.ccc', 'c.c.c.c.c.c.c', 'c.c...c.c.c.c', 'ccc.c.ccc.ccc'], { c: CYAN });
  // Seek bar.
  g.rect(2, 9, 18, 1, NAVY);
  g.rect(3, 8, 2, 3, W);
  // Transport: four round buttons.
  for (let i = 0; i < 4; i++) {
    g.disc(3.5 + i * 4.5, 13, 2, K);
    g.disc(3.5 + i * 4.5, 13, 1.3, S);
  }
  g.set(7, 13, K);
  g.rect(16, 12, 1, 2, K);
  g.rect(12, 12, 1, 2, K);
  // Visuals: swirls of colour on dark.
  g.rect(2, 16, 18, 6, K);
  g.rect(3, 17, 16, 4, '#003020');
  const dots = [[4, 18, '#40ff80'], [6, 19, '#ffff40'], [8, 17, '#80c0ff'], [10, 19, '#40ff80'], [12, 18, '#ff80ff'],
    [14, 20, '#ffff40'], [16, 17, '#40ff80'], [17, 19, '#80c0ff'], [5, 20, '#80c0ff'], [11, 17, '#ffff40']];
  for (const [x, y, c] of dots) g.set(x, y, c);
  return g;
}

/** Tutorial: a big blue question mark. */
function tutorial() {
  const g = grid();
  const glyph = [
    '.XXXXXX.',
    'XXX..XXX',
    'XX....XX',
    '......XX',
    '.....XXX',
    '....XXX.',
    '...XXX..',
    '...XX...',
    '........',
    '...XX...',
    '...XX...',
  ];
  // Drawn at 2x: a grey drop shadow, a black outline, then the blue mark with a light edge.
  const big = (dx, dy, c) => glyph.forEach((row, y) => [...row].forEach((ch, x) => ch === 'X' && g.rect(dx + x * 2, dy + y * 2, 2, 2, c)));
  big(9, 7, G);
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) big(8 + ox, 5 + oy, K);
  big(8, 5, B);
  glyph.forEach((row, y) => [...row].forEach((ch, x) => ch === 'X' && g.set(8 + x * 2, 5 + y * 2, '#00ffff')));
  return g;
}

/** House: a disco ball on its string, mirror tiles lit from the top left, with sparkles. */
function house() {
  const g = grid();
  g.rect(16, 0, 1, 7, K);
  const cx = 16.5;
  const cy = 18;
  g.disc(cx, cy, 12, K);
  g.disc(cx, cy, 11, (x, y, dx, dy, d) => {
    // Tile seams: a grid that bends a little toward the edges, like a sphere.
    const u = Math.round(dx * (1 + d / 30));
    const v = Math.round(dy * (1 + d / 30));
    if (((u % 3) + 3) % 3 === 0 || ((v % 3) + 3) % 3 === 0) return G;
    const light = -dx - dy - d * 0.6; // brighter to the top left
    if (light > 2) return W;
    if (light > -10) return (x * 7 + y * 3) % 5 === 0 ? '#00ffff' : S;
    return (x * 5 + y) % 7 === 0 ? '#ff00ff' : G;
  });
  // A bright glint and two sparkles.
  g.rect(9, 11, 2, 2, W);
  for (const [x, y, c] of [[4, 4, '#ffff00'], [27, 6, W]]) {
    g.rect(x - 2, y, 5, 1, c);
    g.rect(x, y - 2, 1, 5, c);
  }
  g.set(29, 28, '#ffff00');
  g.set(2, 26, W);
  return g;
}

/** Hard Techno: a black knitted balaclava, eyes and mouth showing. */
function hardTechno() {
  const g = grid();
  const F = '#ffcc99'; // skin
  const D = '#404040';
  // Head: an egg shape, slightly wider at the top.
  for (let y = 2; y < 31; y++) {
    const t = (y - 15) / 14;
    const half = Math.round(12 * Math.sqrt(Math.max(0, 1 - t * t)) * (y < 15 ? 1 : 1 - (y - 15) / 60));
    g.rect(16 - half, y, half * 2, 1, K);
  }
  // Knit ribs, and a soft light on the top left.
  for (let y = 4; y < 30; y++) for (let x = 5; x < 27; x++) if (g.px[y][x] === K && x % 3 === 0 && y % 2 === 0) g.set(x, y, D);
  for (const [x, y] of [[10, 4], [8, 6], [7, 8], [6, 10]]) g.rect(x, y, 2, 1, G);
  // Eye slit with two eyes.
  g.rect(7, 11, 18, 6, F);
  g.rect(7, 11, 18, 1, '#c08060');
  for (const x of [9, 18]) {
    g.rect(x, 13, 5, 3, W);
    g.rect(x + 2, 13, 2, 3, K);
  }
  g.rect(15, 12, 2, 5, '#c08060');
  // Mouth hole.
  g.rect(12, 21, 8, 5, F);
  g.rect(11, 22, 1, 3, F);
  g.rect(20, 22, 1, 3, F);
  g.rect(13, 23, 6, 1, '#800000');
  return g;
}

/** Dream Pop: a shooting star with a rainbow-pastel trail. */
function dreamPop() {
  const g = grid();
  const Y = '#ffff00';
  // Trail: three lines from the bottom left toward the star, broken up as it fades.
  const trail = [
    [0, '#ff00ff'],
    [2, '#00ffff'],
    [4, W],
  ];
  for (const [o, c] of trail) {
    for (let i = 0; i < 17; i++) {
      if (i < 7 && i % 2) continue;
      g.set(2 + i, 27 - i + o - 2, c);
      g.set(2 + i + 1, 27 - i + o - 2, c);
    }
  }
  // Five-pointed star: pixels inside the polygon.
  const cx = 22.5;
  const cy = 10;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + 0.25;
    const r = i % 2 ? 4.2 : 9.5;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const fill = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inside(x + 0.5, y + 0.5)) fill.push([x, y]);
  for (const [x, y] of fill) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.set(x + ox, y + oy, K);
  for (const [x, y] of fill) g.set(x, y, Y);
  for (const [x, y] of fill) if (x + y < cx + cy - 5) g.set(x, y, W);
  // Tiny stars.
  for (const [x, y] of [[5, 6], [28, 25], [12, 3]]) {
    g.set(x, y, W);
    g.set(x - 1, y, S);
    g.set(x + 1, y, S);
    g.set(x, y - 1, S);
    g.set(x, y + 1, S);
  }
  return g;
}

/** Hip Hop: a boombox with two big speakers and a tape deck. */
function hipHop() {
  const g = grid();
  // Handle.
  g.rect(7, 3, 18, 2, K);
  g.rect(7, 3, 2, 7, K);
  g.rect(23, 3, 2, 7, K);
  g.rect(9, 4, 14, 1, G);
  // Body, lit from the top left.
  g.rect(0, 9, 32, 20, K);
  g.rect(1, 10, 30, 18, S);
  g.rect(1, 10, 30, 1, W);
  g.rect(1, 10, 1, 18, W);
  g.rect(30, 11, 1, 17, G);
  g.rect(2, 27, 28, 1, G);
  // Buttons along the top.
  for (const [x, c] of [[12, '#ff0000'], [15, '#00ff00'], [18, '#ffff00']]) g.rect(x, 11, 2, 2, c);
  // Speakers: a rim, a cone and a dust cap.
  for (const sx of [7, 25]) {
    g.disc(sx, 20, 6, K);
    g.disc(sx, 20, 5, G);
    g.disc(sx, 20, 3.6, '#404040');
    g.disc(sx, 20, 1.6, K);
    g.set(sx - 3, 17, S);
    g.set(sx - 2, 16, S);
  }
  // Tape deck in the middle: a window with two reels.
  g.rect(12, 15, 8, 10, K);
  g.rect(13, 16, 6, 8, G);
  g.rect(13, 18, 6, 3, '#000080');
  g.set(14, 19, W);
  g.set(17, 19, W);
  return g;
}

save('my-music', myMusic());
save('about-me', aboutMe());
save('contact-me', contactMe());
save('make-music', makeMusic());
save('my-work', myWork());
save('work-music', workMusic());
save('work-games', workGames());
save('work-experience', workExperience());
save('little-physics', littlePhysicsIcon());
for (const [name, draw] of [
  ['tutorial', tutorial],
  ['house', house],
  ['hard-techno', hardTechno],
  ['dream-pop', dreamPop],
  ['hip-hop', hipHop],
]) {
  save(name, draw(), 'pages/daw/img');
}
for (const [name, draw] of [
  ['little-planet-keeper', littlePlanetKeeper],
  ['little-physics', littlePhysics],
  ['little-needs', littleNeeds],
  ['lost-in-a-cave', lostInACave],
  ['ivan-codes', ivanCodes],
  ['nature-of-the-sound', natureOfTheSound],
  ['daw', daw],
  ['music-hands', musicHands],
  ['volca-metronome', volcaMetronome],
  ['beatality', beatality],
  ['brimstone-bass', brimstoneBass],
  ['axolotl-pad', axolotlPad],
  ['banana-chords', bananaChords],
  ['choco-arpegio', chocoArpegio],
  ['v91-player', v91Player],
]) {
  save(name, draw(), 'pages/work/img');
}
