/*
  Lamplight Keep: the pixel layer.

  The game never asks the canvas to draw anything. Every frame is a
  buffer of palette indices, one byte per cell, and the last step turns
  that buffer into colour through a lookup table. That is what makes
  the rest cheap: day and night are two tables over the same cells, a
  lantern's pool is a choice of table per cell with an ordered dither at
  the seam, a scene change is a dither threshold, and nothing anywhere
  fades. Same rule as the meadow on the home page, which is where the
  greens, the night, and the seeded randomness come from.
*/

/* ---------- palette ---------- */

// key: [day, night?]. A missing night shade is worked out from the day
// one, by the ratio the meadow's own two palettes keep. Keys are single
// characters so a sprite can be typed out as rows of them.
const COLOURS = {
  // meadow greens, light to deep
  a: ["#bcd26c", "#3d6b4f"],
  b: ["#8fbc5e", "#2c5741"],
  c: ["#5da24e", "#214636"],
  d: ["#3e7f45", "#173527"],
  e: ["#2b5c46", "#10241c"],
  f: ["#1e4534", "#0a1a20"],
  // wood
  j: ["#c79a5b"],
  i: ["#9a6d3f"],
  g: ["#6e4a2c", "#352a3a"],
  h: ["#4c331e", "#1d1628"],
  // accents
  k: ["#f2cf6b", "#cbb877"],
  l: ["#fdfdff", "#a9b9dc"],
  m: ["#f2ead8", "#97a5cc"],
  // path
  n: ["#e3cf98", "#4a5a7c"],
  o: ["#cdb27a", "#3b496c"],
  p: ["#a98b58", "#2a3558"],
  // sky and water
  q: ["#2e62a7", "#0c1a38"],
  r: ["#5e8ec5", "#14284e"],
  s: ["#9dbfe1", "#1e3862"],
  t: ["#dfeef6", "#5f7fb4"],
  // open-air stone
  u: ["#d5d8d3", "#6b7ba6"],
  v: ["#a9b2b4", "#48577f"],
  w: ["#78869a", "#2f3c63"],
  x: ["#4c5b77", "#1b2547"],
  // cobalt
  A: ["#4a66d0"],
  y: ["#1f3fb5"],
  z: ["#15256e"],
  B: ["#0d1747", "#070c26"],
  // people
  C: ["#e9bd94"],
  D: ["#b97f5c"],
  G: ["#d9534a"],
  H: ["#8f2d3c"],
  I: ["#f0a3a3"],
  J: ["#e8893a"],
  K: ["#a84e22"],
  L: ["#8a6fc0"],
  M: ["#523d86"],
  T: ["#3fa796"],
  U: ["#1f6468"],
  N: ["#141a33", "#070b1d"],
  // the hero's cloak: three slots, filled from CLOAKS
  7: ["#4a66d0"],
  8: ["#1f3fb5"],
  9: ["#15256e"],
  // temple stone, dark to light: filled from RAMPS per floor
  1: ["#1c2433"],
  2: ["#2f3b3f"],
  3: ["#475a4e"],
  4: ["#64795c"],
  5: ["#8a9b6e"],
  6: ["#b9bf8a"],
  // the things that live below: a body in four steps
  V: ["#0b0f2e", "#0b0f2e"],
  W: ["#171d4d", "#171d4d"],
  X: ["#28337a", "#28337a"],
  Y: ["#5a6fd0", "#5a6fd0"],
  // light. These keep their colour in the dark.
  O: ["#ff9e2c", "#ff9e2c", 1],
  P: ["#ffd98a", "#ffd98a", 1],
  Q: ["#a8541c", "#a8541c", 1],
  E: ["#fff6da", "#fff6da", 1],
  R: ["#8fe3ff", "#8fe3ff", 1],
  S: ["#3f8fd6", "#3f8fd6", 1],
};

const KEYS = Object.keys(COLOURS);
export const IDX = { ".": 0 };
KEYS.forEach((k, i) => { IDX[k] = i + 1; });
export const COUNT = KEYS.length + 1;

export const CLOAKS = {
  cobalt: ["#6f8af0", "#3556cf", "#1b2f86"],
  rust: ["#e58a5a", "#b8502f", "#6d2a24"],
  moss: ["#a3b85c", "#64803f", "#354a34"],
  plum: ["#b58ad6", "#7a4fa3", "#432a68"],
};

export const RAMPS = {
  grounds: ["#1c2433", "#2f3b3f", "#475a4e", "#64795c", "#8a9b6e", "#b9bf8a"],
  halls: ["#2a1c30", "#46303f", "#6b4b4c", "#8e6a5a", "#b8946f", "#e0c795"],
  cellars: ["#0d1734", "#182d57", "#26497a", "#3f709f", "#6fa1c4", "#b0d2e2"],
  tower: ["#120e2a", "#221a47", "#392c6b", "#58468f", "#8570b8", "#bba9de"],
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const scale = (c, m, add = [0, 0, 0]) => c.map((v, i) => clamp(v * m[i] + add[i]));

// The three tables a scene is lit with: dark, dim, lit.
export function tables({ ramp = "grounds", cloak = "cobalt", night = false, below = false }) {
  const lit = new Uint32Array(COUNT);
  const dim = new Uint32Array(COUNT);
  const dark = new Uint32Array(COUNT);
  KEYS.forEach((k, i) => {
    let day = COLOURS[k][0];
    let dusk = COLOURS[k][1];
    const glow = COLOURS[k][2];
    if (k >= "1" && k <= "6") day = RAMPS[ramp][k - 1];
    if (k >= "7" && k <= "9") day = CLOAKS[cloak][k - 7];
    const d = rgb(day);
    const at = i + 1;
    if (glow) {
      lit[at] = dim[at] = dark[at] = pack(d);
      return;
    }
    if (below) {
      const thing = "VWXY".includes(k);
      lit[at] = pack(d);
      dim[at] = pack(thing ? d : scale(d, [0.52, 0.56, 0.72], [4, 6, 18]));
      dark[at] = pack(thing ? scale(d, [0.8, 0.8, 0.85]) : scale(d, [0.24, 0.28, 0.46], [5, 7, 24]));
      return;
    }
    if (!night) {
      lit[at] = dim[at] = dark[at] = pack(d);
      return;
    }
    // After dark: the lantern's pool shows the day colour, a step
    // warmer than the night, and the rest is the night palette.
    const n = dusk ? rgb(dusk) : scale(d, [0.4, 0.5, 0.76], [2, 4, 10]);
    dark[at] = pack(n);
    dim[at] = pack(d.map((v, j) => clamp(n[j] * 0.62 + v * 0.38 * [1, 0.92, 0.8][j])));
    lit[at] = pack(d.map((v, j) => clamp(n[j] * 0.3 + v * 0.7 * [1.04, 0.95, 0.78][j])));
  });
  return [dark, dim, lit];
}

/* ---------- ordered dither, seeded chance ---------- */

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];

export function mulberry32(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = (n) => Math.floor(next() * n);
  next.pick = (list) => list[Math.floor(next() * list.length)];
  next.shuffle = (list) => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return next;
}

// A number from a word, so every part of a run can have its own stream.
export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Fixed noise for a cell, for texture that must not move.
export function grain(x, y, salt = 0) {
  let h = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 1274126, 2147483647) ^ Math.imul(salt + 1, 1103515245);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ---------- surfaces ---------- */

export class Surface {
  constructor(w, h, fill = 0) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
    if (fill) this.px.fill(typeof fill === "string" ? IDX[fill] : fill);
  }

  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.px[y * this.w + x];
  }

  set(x, y, k) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px[y * this.w + x] = typeof k === "string" ? IDX[k] : k;
  }

  rect(x, y, w, h, k) {
    const c = typeof k === "string" ? IDX[k] : k;
    const x1 = Math.min(this.w, x + w);
    const y1 = Math.min(this.h, y + h);
    for (let yy = Math.max(0, y); yy < y1; yy += 1) {
      for (let xx = Math.max(0, x); xx < x1; xx += 1) this.px[yy * this.w + xx] = c;
    }
  }

  // The one curve: a filled ellipse with stepped edges.
  oval(cx, cy, rx, ry, k, test) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x += 1) {
        const dx = (x - cx) / (rx + 0.5);
        const dy = (y - cy) / (ry + 0.5);
        if (dx * dx + dy * dy <= 1 && (!test || test(x, y))) this.set(x, y, k);
      }
    }
  }

  line(x0, y0, x1, y1, k, thick = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i += 1) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      this.rect(x - (thick >> 1), y - (thick >> 1), thick, thick, k);
    }
  }

  blit(src, x, y, flip = false) {
    const { w, h, px } = src;
    const x0 = Math.max(0, -x);
    const x1 = Math.min(w, this.w - x);
    const y0 = Math.max(0, -y);
    const y1 = Math.min(h, this.h - y);
    for (let sy = y0; sy < y1; sy += 1) {
      const from = sy * w;
      const to = (y + sy) * this.w + x;
      for (let sx = x0; sx < x1; sx += 1) {
        const c = px[from + (flip ? w - 1 - sx : sx)];
        if (c) this.px[to + sx] = c;
      }
    }
  }

  // A dark line one cell thick around whatever is drawn.
  outline(k) {
    const c = IDX[k];
    const old = this.px.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : old[y * this.w + x]);
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        if (at(x, y)) continue;
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) this.px[y * this.w + x] = c;
      }
    }
    return this;
  }
}

// Rows of palette keys to a surface. Rows may be shorter than the
// widest; a space or a dot is clear.
export function sprite(rows, swap) {
  const list = Array.isArray(rows) ? rows : rows.trim().split(/\s+/);
  const w = Math.max(...list.map((r) => r.length));
  const s = new Surface(w, list.length);
  list.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      let k = row[x];
      if (swap && swap[k]) k = swap[k];
      const c = IDX[k];
      if (c) s.px[y * w + x] = c;
    }
  });
  return s;
}

// Paint a surface straight to a canvas, for the art in the page itself.
export function paint(canvas, surf, table) {
  canvas.width = surf.w;
  canvas.height = surf.h;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(surf.w, surf.h);
  const out = new Uint32Array(img.data.buffer);
  for (let i = 0; i < surf.px.length; i += 1) out[i] = surf.px[i] ? table[surf.px[i]] : 0;
  ctx.putImageData(img, 0, 0);
}
