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

// Five steps each, from the line round the edge to the shine on top. The
// dark end leans blue or red and the light end leans yellow, which is
// what makes a flat shape look like a round one.
export const PAINTS = {
  skin: ["#6b2f3c", "#c26a5c", "#eaa184", "#fbd0ac", "#fff0dc"],
  tan: ["#4a2438", "#92523f", "#c9835a", "#e8b482", "#fbdcb0"],
  copper: ["#3c1238", "#84263c", "#bf4a34", "#e88a48", "#ffd08a"],
  silver: ["#33335c", "#69719c", "#a3b0cc", "#d5e0ea", "#ffffff"],
  leaf: ["#122c3a", "#1c5a4a", "#388a48", "#7cb848", "#d2e274"],
  moss: ["#101f33", "#1a4246", "#2f6648", "#5a8c46", "#a8b95a"],
  bark: ["#24142e", "#4c2a34", "#7e4a34", "#b57c48", "#e6bc78"],
  steel: ["#211f40", "#444a70", "#6f7c9c", "#a8b8c6", "#eef4f0"],
  gold: ["#4a1c30", "#97482c", "#d68a30", "#f5c74e", "#fff2ae"],
  red: ["#380e30", "#7c1c3c", "#bf2f3c", "#e8604c", "#ffae86"],
  blue: ["#171640", "#273a80", "#3a64b8", "#64a0dc", "#bce4f2"],
  ice: ["#24336c", "#3f6cac", "#6cb0d4", "#b0e4ea", "#ffffff"],
  teal: ["#0e2442", "#12506a", "#1d8480", "#54bc94", "#bcecb4"],
  purple: ["#1f1040", "#432c74", "#6c48a0", "#a17ac8", "#dcc0ee"],
  shade: ["#0b0820", "#1b1638", "#302850", "#4e4674", "#8a86ac"],
  stone: ["#26223c", "#4a465c", "#75727e", "#aaa69c", "#dcd6be"],
  paper: ["#4a3040", "#957060", "#c8a87c", "#ead8a8", "#fff8dc"],
  orange: ["#4a1834", "#9a3a30", "#d86a30", "#f5a648", "#ffe09a"],
  pink: ["#4c1a48", "#a03c6c", "#dc6c88", "#f8a8a8", "#ffe2d0"],
  wine: ["#1f0a2c", "#4a1840", "#7a2448", "#ac4654", "#dc8c78"],
  bone: ["#3e2c44", "#8a7074", "#c4ac94", "#ece0be", "#fffcea"],
  ember: ["#8c1a1a", "#da461c", "#ff8a24", "#ffca40", "#fff8c8"],
  glow: ["#1c5a86", "#2f9ad0", "#5fd8f4", "#b4f6ff", "#ffffff"],
  // The clothes, dyed to order, and the room, by the part of the castle.
  cloak: ["#15256e", "#1f3fb5", "#4a66d0", "#7f9af4", "#c4d4ff"],
  floor: ["#1f5a3c", "#3f9a48", "#6cbc4e", "#9ad85c", "#d4f084"],
  wall: ["#14362e", "#1f5e3c", "#358548", "#5cac50", "#a2d264"],
  trim: ["#4a2e24", "#8c6440", "#c8a06a", "#ecd29c", "#fff2cc"],
  soft: ["#3a0a28", "#8e1a38", "#d23440", "#f5705a", "#ffbc92"],
};
const SHINES = ["ember", "glow"];
// Candlelight, not daylight: everything a little duller and a lot darker
// at the bottom of its five steps.
const DUSK = [1, 1, 1, 1, 1];
const dusk = (hex, i) => {
  const c = [1, 3, 5].map((q) => parseInt(hex.slice(q, q + 2), 16));
  const grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
  void grey;
  return `#${c.map((v) => Math.round(v * DUSK[i]).toString(16).padStart(2, "0")).join("")}`;
};
for (const [name, list] of Object.entries(PAINTS)) list.forEach((hex, i) => { COLOURS[`${name}${i}`] = SHINES.includes(name) ? [hex, hex, 1] : [["floor", "wall", "trim", "soft", "cloak", "skin", "tan"].includes(name) ? hex : dusk(hex, i)]; });
COLOURS.ink = ["#100c1c", "#100c1c"];
COLOURS.rim0 = ["#38507e"];
COLOURS.rim1 = ["#86aecb"];

const KEYS = Object.keys(COLOURS);
export const IDX = { ".": 0 };
KEYS.forEach((k, i) => { IDX[k] = i + 1; });
export const COUNT = KEYS.length + 1;
// The five numbers of a paint, line first.
export const ramp = (name) => [0, 1, 2, 3, 4].map((i) => IDX[`${name}${i}`]);

export const CLOAKS = {
  cobalt: ["#6f8af0", "#3556cf", "#1b2f86"],
  rust: ["#e58a5a", "#b8502f", "#6d2a24"],
  moss: ["#a3b85c", "#64803f", "#354a34"],
  plum: ["#b58ad6", "#7a4fa3", "#432a68"],
};

const DYES = {
  cobalt: ["#141c60", "#2440b4", "#3f6ae0", "#78a6f8", "#c8e4ff"],
  rust: ["#4a1420", "#96341e", "#d86430", "#f89a54", "#ffd89a"],
  moss: ["#1e2c2c", "#46602e", "#7c9a3c", "#b4ca5c", "#eaf09c"],
  plum: ["#2a1044", "#5e2a86", "#944cc0", "#c886ea", "#f0ccff"],
};

export const RAMPS = {
  grounds: ["#1c2433", "#2f3b3f", "#475a4e", "#64795c", "#8a9b6e", "#b9bf8a"],
};

// Each place on the road paints its own floor, walls, paths and cloth, and
// has its own hour of the day. light: how bright it is where no lamp is
// (2 is broad day, 1 is dusk, 0 is dark). dim and dark: what happens to a
// colour there: times this, plus that.
export const LOOKS = {
  kingdom: {
    floor: ["#16362e", "#28603a", "#42894a", "#6cb256", "#b4d874"], wall: ["#2a2438", "#574e62", "#86798a", "#b6a8ac", "#e8dcc8"],
    trim: ["#4a3038", "#8a6258", "#bc8f70", "#dfbd8c", "#f8e6b8"], soft: ["#3a0a28", "#8e1a38", "#d23440", "#f5705a", "#ffbc92"],
    light: 2, dim: [[0.62, 0.6, 0.78], [8, 4, 22]], dark: [[0.32, 0.34, 0.56], [8, 6, 26]],
  },
  desert: {
    floor: ["#5a2c28", "#a45c34", "#d08c48", "#eab868", "#fbe29a"], wall: ["#401a26", "#7c3830", "#b0603c", "#d8935a", "#f4c890"],
    trim: ["#522a2c", "#94563a", "#be8450", "#e2b474", "#f8deA0"], soft: ["#0e3040", "#1c6470", "#2f9a94", "#66cdae", "#c4f4d4"],
    light: 2, dim: [[0.66, 0.54, 0.62], [8, 0, 24]], dark: [[0.3, 0.26, 0.44], [10, 4, 30]],
  },
  seaside: {
    floor: ["#4a4450", "#8c7c74", "#bca68c", "#dccaa6", "#f6ecce"], wall: ["#1c2438", "#3c4a60", "#647488", "#92a2ae", "#ccd8d6"],
    trim: ["#3a2a32", "#6e5448", "#9c7a5c", "#c4a47c", "#ead2a4"], soft: ["#0c2448", "#1a4c80", "#2f7eae", "#64b4cc", "#c4ecec"],
    light: 2, dim: [[0.6, 0.66, 0.78], [2, 6, 18]], dark: [[0.28, 0.34, 0.5], [4, 8, 28]],
  },
  forest: {
    floor: ["#0e1c26", "#1c3a34", "#2f5a40", "#4e7e4c", "#8cac64"], wall: ["#081420", "#10302e", "#1e4c3c", "#34704a", "#6ca05c"],
    trim: ["#241a28", "#4a3634", "#6e5444", "#96785a", "#c4a87c"], soft: ["#28104c", "#5a2c94", "#9a54d0", "#d090f0", "#f4d4ff"],
    light: 1.02, dim: [[0.62, 0.74, 0.8], [2, 6, 20]], dark: [[0.26, 0.36, 0.48], [4, 8, 24]],
  },
  field: {
    floor: ["#3a2230", "#6e4a34", "#a27c3e", "#d2ac50", "#f6de88"], wall: ["#14222a", "#28442e", "#466a34", "#739044", "#b4bc64"],
    trim: ["#34222e", "#60443e", "#8a6a50", "#b49468", "#e0c894"], soft: ["#3a1428", "#8c2c30", "#cc5a34", "#f0924c", "#ffd08c"],
    light: 1.02, dim: [[0.78, 0.66, 0.72], [8, 4, 22]], dark: [[0.32, 0.28, 0.5], [12, 6, 34]],
  },
  halls: {
    floor: ["#2a1430", "#54283c", "#824648", "#b07054", "#dca878"], wall: ["#22102e", "#432450", "#684070", "#946a90", "#ccA4b8"],
    trim: ["#3a1c1c", "#7c4a24", "#b8803a", "#e4b45c", "#f8e4a4"], soft: ["#30081e", "#6e1430", "#a82a3c", "#d85a50", "#f8a888"],
    light: 1.02, dim: [[0.52, 0.52, 0.66], [5, 4, 18]], dark: [[0.22, 0.24, 0.4], [5, 5, 22]],
  },
  cellars: {
    floor: ["#0e1a30", "#1c3450", "#30546c", "#4e7a88", "#88b0ac"], wall: ["#0a122a", "#182c4a", "#2a4a68", "#486e86", "#84a8b0"],
    trim: ["#221420", "#4c3028", "#745038", "#a07850", "#d0ac78"], soft: ["#0a2a30", "#145850", "#2a8a6c", "#5cbc84", "#b8ecac"],
    light: 1.02, dim: [[0.5, 0.58, 0.7], [3, 5, 18]], dark: [[0.2, 0.26, 0.42], [3, 6, 24]],
  },
  tower: {
    floor: ["#160e34", "#2e2058", "#4c3880", "#745aa8", "#b096d4"], wall: ["#100a2a", "#241a4c", "#3e3074", "#64509c", "#a088cc"],
    trim: ["#2c2e58", "#565c94", "#8c94c0", "#c0cae0", "#f4f8fc"], soft: ["#14204e", "#243c88", "#3a62c4", "#6c9cec", "#bcdcfc"],
    light: 1.02, dim: [[0.54, 0.52, 0.72], [4, 3, 20]], dark: [[0.22, 0.22, 0.42], [5, 4, 26]],
  },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const scale = (c, m, add = [0, 0, 0]) => c.map((v, i) => clamp(v * m[i] + add[i]));

// The three tables a scene is lit with: dark, dim, lit.
export function tables({ look = "kingdom", cloak = "cobalt" } = {}) {
  const L = LOOKS[look] || LOOKS.kingdom;
  const lit = new Uint32Array(COUNT);
  const dim = new Uint32Array(COUNT);
  const dark = new Uint32Array(COUNT);
  KEYS.forEach((k, i) => {
    let day = COLOURS[k][0];
    if (k >= "1" && k <= "6") day = L.wall[Math.min(4, k - 1)];
    if (k >= "7" && k <= "9") day = CLOAKS[cloak][k - 7];
    const slot = /^(floor|wall|trim|soft|cloak)(\d)$/.exec(k);
    if (slot) day = slot[1] === "cloak" ? DYES[cloak][slot[2]] : L[slot[1]][slot[2]];
    const d = rgb(day);
    const at = i + 1;
    lit[at] = pack(d);
    const own = COLOURS[k][2]; // makes its own light
    dim[at] = own ? pack(d) : pack(scale(d, ...L.dim));
    dark[at] = own ? pack(d) : pack(scale(d, ...L.dark));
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
