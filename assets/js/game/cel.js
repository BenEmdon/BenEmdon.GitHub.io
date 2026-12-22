/*
  Lamplight Keep: how the big sprites are drawn.

  Every creature is built out of round parts, back to front, the way you'd
  block one out with a pencil: a ball, a limb, a curved shape. Each part is
  filled with five flat tones, lit from the top left, with a dark line
  round it where it meets the air and a softer one where it meets another
  part. No blur and no in-between colours: every cell is one of the five.

  Because a creature is a function of its pose, it can be asked for any
  moment of an attack at any size, and it comes out with the same clean
  one-cell line every time.
*/

import { Surface, IDX, ramp } from "./pixels.js?v=k4";

// What each paint is made of, so a flat patch of it isn't flat.
const WEAVE = {
  bark: "grain", paper: "blot", bone: "blot", stone: "chip", steel: "scratch", gold: "scratch", silver: "scratch", leaf: "clump", moss: "clump",
  red: "fold", wine: "fold", purple: "fold", blue: "fold", orange: "fold", teal: "scale", ice: "blot", pink: "blot", skin: "blot", tan: "blot", copper: "grain", shade: "fold", trim: "chip",
};
const hashed = (x, y, k) => { let h = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 1274126, 1103515245) ^ Math.imul(k + 7, 69069); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cloud = (x, y, k) => { const a = Math.floor(x); const b = Math.floor(y); const u = x - a; const v = y - b; const f = (p, q) => hashed(p, q, k); const m = (p, q, t) => p + (q - p) * t * t * (3 - 2 * t); return m(m(f(a, b), f(a + 1, b), u), m(f(a, b + 1), f(a + 1, b + 1), u), v) - 0.5; };
const weave = {
  grain: (x, y) => cloud(x * 0.42, y * 0.1, 1) * 0.7 + cloud(x * 0.9, y * 0.22, 2) * 0.4,
  blot: (x, y) => cloud(x * 0.16, y * 0.16, 3) * 0.5 + (hashed(Math.round(x), Math.round(y), 4) > 0.95 ? -0.3 : 0),
  chip: (x, y) => cloud(x * 0.22, y * 0.22, 5) * 0.5 + cloud(x * 0.7, y * 0.7, 6) * 0.45,
  scratch: (x, y) => cloud(x * 0.12 + y * 0.5, y * 0.1 - x * 0.04, 7) * 0.55 + cloud(x * 0.5, y * 0.5, 8) * 0.25,
  clump: (x, y) => cloud(x * 0.3, y * 0.3, 9) * 0.75 + cloud(x * 0.75, y * 0.75, 10) * 0.4,
  fold: (x, y) => Math.sin(x * 0.42 + cloud(x * 0.08, y * 0.08, 11) * 7) * 0.16 + cloud(x * 0.5, y * 0.12, 12) * 0.25,
  scale: (x, y) => ((Math.floor(x / 3 + (Math.floor(y / 2.4) % 2) * 0.5) + Math.floor(y / 2.4)) % 2 ? 0.1 : -0.12) + cloud(x * 0.2, y * 0.2, 13) * 0.3,
};
// One step darker, for the shadow a part throws on what's under it.
const under = [];
for (const [k, i] of Object.entries(IDX)) { const m = /^([a-z]+)([1-4])$/.exec(k); if (m && !["ember", "glow", "rim"].includes(m[1])) under[i] = IDX[`${m[1]}${m[2] - 1}`]; }

const LX = -0.52;
const LY = -0.66;
const LZ = 0.54;
const paints = new Map();
const five = (name) => { if (!paints.has(name)) paints.set(name, ramp(name)); return paints.get(name); };

export class Cel {
  constructor(w, h, ox, oy, scale = 1, grim = true) {
    this.s = new Surface(w, h);
    this.m = [scale, 0, 0, scale, ox, oy]; // where a point of the drawing lands
    this.stack = [];
    this.size = scale;
    this.oy = oy;
    this.grim = grim;
  }

  // Move, turn or squash everything drawn until the matching pop().
  push({ x = 0, y = 0, rot = 0, sx = 1, sy = sx }) {
    this.stack.push([this.m, this.size]);
    const [a, b, c, d, e, f] = this.m;
    const co = Math.cos(rot);
    const si = Math.sin(rot);
    const [p, q, r, s] = [co * sx, si * sx, -si * sy, co * sy];
    this.m = [a * p + c * q, b * p + d * q, a * r + c * s, b * r + d * s, a * x + c * y + e, b * x + d * y + f];
    this.size *= (Math.abs(sx) + Math.abs(sy)) / 2;
    return this;
  }

  pop() { [this.m, this.size] = this.stack.pop(); return this; }

  at(x, y) { const [a, b, c, d, e, f] = this.m; return [a * x + c * y + e, b * x + d * y + f]; }

  // Fill a mask. tone(i) is how lit a cell is, about 0 to 1.
  fill(x0, y0, w, h, mask, tone, paint, { line = true, shine = 0.93, lit = 0.66, dim = 0.3, rim = 0, soft = false } = {}) {
    if (this.grim) return this.deep(x0, y0, w, h, mask, tone, paint, { line, lit, dim, shine });
    const { s } = this;
    const k = five(paint);
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const old = line ? s.px.slice() : null;
    for (let y = 0; y < h; y += 1) {
      const sy = y0 + y;
      if (sy < 0 || sy >= s.h) continue;
      for (let x = 0; x < w; x += 1) {
        const sx = x0 + x;
        if (sx < 0 || sx >= s.w || !mask[y * w + x]) continue;
        const v = tone(x, y);
        let c = v > shine && lit < 1 ? k[4] : v > lit ? k[3] : v > dim ? k[2] : k[1];
        if (rim && v < 0.12) c = k[rim];
        if (line) {
          let edge = false;
          let open = false;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!on(x + dx, y + dy)) { edge = true; const ax = sx + dx; const ay = sy + dy; if (ax < 0 || ay < 0 || ax >= s.w || ay >= s.h || !old[ay * s.w + ax]) open = true; }
          if (edge) c = open ? k[0] : v > lit ? (soft ? k[2] : k[1]) : k[0];
        }
        s.px[sy * s.w + sx] = c;
      }
    }
    return this;
  }

  // Flat patches and hard edges. Five tones, big shapes of each, a heavy
  // dark line round the outside, a thinner one where parts overlap, and
  // not one stray cell: nothing here is speckled to fake a tone between.
  deep(x0, y0, w, h, mask, tone, paint, { line, lit, dim, shine }) {
    const { s } = this;
    const k = five(paint);
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const old = s.px.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= s.w || y >= s.h ? 0 : old[y * s.w + x]);
    const lamp = paint === "ember" || paint === "glow";
    const pit = lit >= 2 && dim >= 1; // a hole: no light gets in
    const face = dim < 0.3 && (paint === "skin" || paint === "tan" || paint === "ice");
    const tex = !lamp && !pit && !face && weave[WEAVE[paint]];
    const [a, b, c, d] = this.m;
    const det = a * d - b * c || 1;
    // What's in front throws a solid shadow on what's behind.
    if (line && !lamp && !pit) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      if (!mask[y * w + x] || on(x + 1, y + 1)) continue;
      const reach = Math.max(1, Math.round(this.size * 3.4));
      for (let n = 1; n <= reach; n += 1) for (const [dx, dy] of [[n, n], [n - 1, n]]) { if (on(x + dx, y + dy)) continue; const at0 = (y0 + y + dy) * s.w + x0 + x + dx; const v = at(x0 + x + dx, y0 + y + dy); if (v && under[v]) s.px[at0] = under[v]; }
    }
    const q0 = new Int8Array(w * h);
    const push = lit - 0.66;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      if (!mask[y * w + x]) { q0[y * w + x] = -1; continue; }
      let v = tone(x, y) - push * 0.5;
      if (tex) {
        const sx = x0 + x - this.m[4];
        const sy = y0 + y - this.m[5];
        const t = tex((sx * d - sy * c) / det, (sy * a - sx * b) / det);
        v += t > 0.2 ? 0.17 : t < -0.2 ? -0.17 : 0; // a patch is lighter, or darker, or it isn't
      }
      let q = v < 0.27 ? 0 : v < 0.5 ? 1 : v < 0.79 ? 2 : v < 1.0 ? 3 : 4;
      if (q === 0 && !lamp) q = v < 0.13 ? 0 : 1;
      if (face) q = v < 0.36 ? 1 : v < 0.6 ? 2 : 3;
      if (q === 4 && shine > 1) q = 3;
      if (lit >= 2) q = tone(x, y) > dim ? 2 : 1;
      if (lit < 0 && !lamp) q = shine < 0 ? 4 : 3;
      q0[y * w + x] = q;
    }
    // Sweep up: a cell that's alone among its neighbours joins them.
    for (let pass = 0; pass < 2; pass += 1) {
      const was = q0.slice();
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
        const q = was[y * w + x];
        if (q < 0) continue;
        let same = 0;
        let sum = 0;
        let n = 0;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { if (!on(x + dx, y + dy)) continue; const o = was[(y + dy) * w + x + dx]; n += 1; sum += o; if (o === q) same += 1; }
        if (n > 1 && same < (pass ? 1 : 2) && Math.abs(sum / n - q) > 0.45) q0[y * w + x] = Math.round(sum / n);
      }
    }
    for (let y = 0; y < h; y += 1) {
      const sy = y0 + y;
      if (sy < 0 || sy >= s.h) continue;
      for (let x = 0; x < w; x += 1) {
        const sx = x0 + x;
        if (sx < 0 || sx >= s.w || !mask[y * w + x]) continue;
        let open = false;
        let edge = false;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!on(x + dx, y + dy)) { edge = true; if (!at(sx + dx, sy + dy)) open = true; }
        if (pit) { s.px[sy * s.w + sx] = edge && line && !open ? k[0] : IDX.ink; continue; }
        const q = q0[y * w + x];
        const thin = (!on(x - 1, y) && !on(x + 1, y)) || (!on(x, y - 1) && !on(x, y + 1));
        if (line && edge && !(thin && !open)) {
          if (open) { s.px[sy * s.w + sx] = thin ? k[Math.max(1, q)] : lamp ? k[0] : IDX.ink; continue; }
          s.px[sy * s.w + sx] = q >= 3 ? k[1] : k[0];
          continue;
        }
        s.px[sy * s.w + sx] = lamp ? k[Math.max(1, q)] : k[q];
      }
    }
    return this;
  }

  ball(cx, cy, rx, ry, paint, { rot = 0, ...more } = {}) {
    // Back from the page to the unit circle, through the whole transform.
    const [a, b, c, d] = this.m;
    const co = Math.cos(rot);
    const si = Math.sin(rot);
    const m = [(a * co + c * si) * rx, (b * co + d * si) * rx, (-a * si + c * co) * ry, (-b * si + d * co) * ry];
    const det = m[0] * m[3] - m[1] * m[2];
    if (Math.abs(det) < 0.2) return this;
    const [x, y] = this.at(cx, cy);
    const ex = Math.hypot(m[0], m[2]) + 1;
    const ey = Math.hypot(m[1], m[3]) + 1;
    const x0 = Math.floor(x - ex);
    const y0 = Math.floor(y - ey);
    const w = Math.ceil(ex * 2) + 2;
    const h = Math.ceil(ey * 2) + 2;
    const mask = new Uint8Array(w * h);
    const tone = new Float32Array(w * h);
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
      const px = x0 + i + 0.5 - x;
      const py = y0 + j + 0.5 - y;
      const u = (px * m[3] - py * m[2]) / det;
      const v = (py * m[0] - px * m[1]) / det;
      const r = u * u + v * v;
      if (r > 1) continue;
      mask[j * w + i] = 1;
      // The way the surface faces here, near enough.
      const len = Math.hypot(px / ex, py / ey) || 1;
      const out = Math.sqrt(r);
      tone[j * w + i] = ((px / ex / len) * out * LX + (py / ey / len) * out * LY + Math.sqrt(1 - r) * LZ) * 0.72 + 0.4;
    }
    return this.fill(x0, y0, w, h, mask, (i, j) => tone[j * w + i], paint, more);
  }

  // A chain of circles joined up: [x, y, r]. Arms, tails, necks, noses.
  limb(points, paint, { bend = false, ...more } = {}) {
    if (bend && points.length > 2) {
      const out = [];
      const n = points.length;
      for (let i = 0; i < n - 1; i += 1) {
        const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n - 1, i + 2)]];
        for (let k = 0; k < 5; k += 1) { const t = k / 5; out.push([0, 1, 2].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t))); }
      }
      out.push(points[n - 1]);
      return this.limb(out, paint, more);
    }
    const pts = points.map(([x, y, r]) => [...this.at(x, y), Math.max(0.7, r * this.size)]);
    const x0 = Math.floor(Math.min(...pts.map((p) => p[0] - p[2]))) - 1;
    const y0 = Math.floor(Math.min(...pts.map((p) => p[1] - p[2]))) - 1;
    const w = Math.ceil(Math.max(...pts.map((p) => p[0] + p[2]))) + 2 - x0;
    const h = Math.ceil(Math.max(...pts.map((p) => p[1] + p[2]))) + 2 - y0;
    const mask = new Uint8Array(w * h);
    const tone = new Float32Array(w * h);
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
      const px = x0 + i + 0.5;
      const py = y0 + j + 0.5;
      let best = 1;
      let nx = 0;
      let ny = 0;
      for (let q = 0; q < Math.max(1, pts.length - 1); q += 1) {
        const A = pts[q];
        const B = pts[Math.min(q + 1, pts.length - 1)];
        const dx = B[0] - A[0];
        const dy = B[1] - A[1];
        const l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((px - A[0]) * dx + (py - A[1]) * dy) / l2)) : 0;
        const r = A[2] + (B[2] - A[2]) * t;
        const ox = (px - A[0] - dx * t) / r;
        const oy = (py - A[1] - dy * t) / r;
        const d = Math.hypot(ox, oy);
        if (d < best) { best = d; nx = ox; ny = oy; }
      }
      if (best >= 1) continue;
      mask[j * w + i] = 1;
      tone[j * w + i] = (nx * LX + ny * LY + Math.sqrt(1 - best * best) * LZ) * 0.72 + 0.4;
    }
    return this.fill(x0, y0, w, h, mask, (i, j) => tone[j * w + i], paint, more);
  }

  // Any closed shape through these points: curved, or straight-edged.
  shape(points, paint, { curve = true, puff = 0.3, lift = 0.5, ...more } = {}) {
    let pts = points.map(([x, y]) => this.at(x, y));
    if (curve) {
      const n = pts.length;
      const out = [];
      for (let i = 0; i < n; i += 1) {
        const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
        for (let k = 0; k < 8; k += 1) {
          const t = k / 8;
          out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t)));
        }
      }
      pts = out;
    }
    const x0 = Math.floor(Math.min(...pts.map((p) => p[0]))) - 1;
    const y0 = Math.floor(Math.min(...pts.map((p) => p[1]))) - 1;
    const w = Math.ceil(Math.max(...pts.map((p) => p[0]))) + 2 - x0;
    const h = Math.ceil(Math.max(...pts.map((p) => p[1]))) + 2 - y0;
    if (w < 3 || h < 3 || w * h > 90000) return this;
    const mask = new Uint8Array(w * h);
    for (let j = 0; j < h; j += 1) {
      const y = y0 + j + 0.5;
      const cuts = [];
      for (let i = 0; i < pts.length; i += 1) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y) !== (by <= y)) cuts.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
      cuts.sort((p, q) => p - q);
      for (let q = 0; q + 1 < cuts.length; q += 2) for (let i = Math.max(0, Math.ceil(cuts[q] - x0 - 0.5)); i < w && x0 + i + 0.5 < cuts[q + 1]; i += 1) mask[j * w + i] = 1;
    }
    // Blow it up like a cushion, and see which way each bit of it faces.
    const r = Math.max(1, Math.round(Math.min(w, h) * puff * 0.5));
    let f = Float32Array.from(mask);
    for (let pass = 0; pass < 2; pass += 1) f = blur(f, w, h, r);
    const tone = (i, j) => {
      const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : f[y * w + x]);
      const gx = (g(i - 1, j) - g(i + 1, j)) * r;
      const gy = (g(i, j - 1) - g(i, j + 1)) * r;
      return lift + (gx * LX + gy * LY) * 0.75;
    };
    return this.fill(x0, y0, w, h, mask, tone, paint, more);
  }

  /* ---------- the small print: single cells ---------- */

  px(x, y, key, w = 1, h = 1) {
    const [a, b] = this.at(x, y);
    this.s.rect(Math.round(a), Math.round(b), w, h, key);
    return this;
  }

  line(x0, y0, x1, y1, key, thick = 1) {
    const [a, b] = this.at(x0, y0);
    const [c, d] = this.at(x1, y1);
    this.s.line(Math.round(a), Math.round(b), Math.round(c), Math.round(d), key, thick);
    return this;
  }

  // Lines that only show on what's already there: seams, grain, folds.
  mark(x0, y0, x1, y1, key) {
    const [a, b] = this.at(x0, y0);
    const [c, d] = this.at(x1, y1);
    const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1);
    for (let i = 0; i <= n; i += 1) { const x = Math.round(a + ((c - a) * i) / n); const y = Math.round(b + ((d - b) * i) / n); if (this.s.get(x, y)) this.s.set(x, y, key); }
    return this;
  }

  /*
    An eye. w and h are in cells of the picture, so a face keeps its
    expression at any size. look: -1 to 1. lid: 0 open, 1 shut. mad tilts
    the top lid; side is which side of the nose it's on.
  */
  eye(x, y, w, h, { iris = "red", look = 0, down = 0, lid = 0, mad = 0, side = 1, glow = false, ink = "N" } = {}) {
    if (this.grim === true) return this.stare(x, y, w, h, { iris, look, lid, mad, side });
    const k = Math.max(0.62, Math.min(1.7, this.size));
    const W = Math.max(3, Math.round(w * k));
    const H = Math.max(3, Math.round(h * k));
    const [a, b] = this.at(x, y);
    const x0 = Math.round(a - W / 2);
    const y0 = Math.round(b - H / 2);
    const { s } = this;
    const c = five(iris);
    if (Math.round(w * k) < 5 && !glow && lid < 1) { // too small for a white: a dark one with a shine in it
      const n = Math.max(2, Math.round(w * k * 0.62));
      s.rect(Math.round(a - n / 2), y0, n, H, ink);
      s.set(Math.round(a - n / 2) + (look > 0 ? n - 1 : 0), y0, "l");
      if (mad > 0.4) { const e = side > 0 ? 0 : n - 1; s.set(Math.round(a - n / 2) + e, y0 - 1, ink); s.set(Math.round(a - n / 2) + (side > 0 ? -1 : n), y0 - 1, ink); }
      return this;
    }
    if (lid >= 1) { for (let i = 0; i < W; i += 1) s.set(x0 + i, y0 + Math.round(H * 0.55) + (i === 0 || i === W - 1 ? 0 : 1), ink); return this; }
    const top = (i) => Math.round(H * lid + (mad ? (side > 0 ? 1 - i / (W - 1) : i / (W - 1)) * H * 0.45 * mad : 0));
    for (let i = 0; i < W; i += 1) {
      const cut = (i === 0 || i === W - 1) && W > 3 ? 1 : 0;
      const t = Math.min(H - 1, Math.max(cut, top(i)));
      for (let j = t; j < H - cut; j += 1) s.set(x0 + i, y0 + j, glow ? c[4] : j === t ? "silver2" : "l");
      s.set(x0 + i, y0 + t - 1, ink);
      if (mad > 0.4) s.set(x0 + i, y0 + t - 2, ink);
    }
    for (let j = 1; j < H - 1; j += 1) { if (j >= top(0)) s.set(x0 - 1, y0 + j, ink); if (j >= top(W - 1)) s.set(x0 + W, y0 + j, ink); }
    for (let i = 1; i < W - 1; i += 1) s.set(x0 + i, y0 + H - (W > 3 ? 0 : 1) , ink);
    // the coloured part
    const iw = Math.max(2, Math.round(W * 0.56));
    const ih = Math.max(2, Math.round(H * 0.72));
    const ix = x0 + Math.round((W - iw) / 2 + look * (W - iw) * 0.5);
    const iy = y0 + Math.round((H - ih) / 2 + down * (H - ih) * 0.5 + (mad ? 1 : 0));
    for (let j = 0; j < ih; j += 1) for (let i = 0; i < iw; i += 1) {
      const xx = ix + i;
      const yy = iy + j;
      if (xx < x0 || xx >= x0 + W || yy >= y0 + H || yy < y0 + top(xx - x0)) continue;
      if (iw > 3 && ih > 3 && (i === 0 || i === iw - 1) && (j === 0 || j === ih - 1)) continue;
      const inner = i > 0 && i < iw - 1 && j < ih - 1;
      s.set(xx, yy, glow ? (inner ? ink : c[3]) : inner || iw < 3 ? ink : j > ih * 0.5 ? c[3] : c[1]);
    }
    if (!glow && iw >= 2) { const gx = ix; const gy = iy + (ih > 4 ? 1 : 0); if (gy >= y0 + top(gx - x0)) { s.set(gx, gy, "l"); if (iw > 4) s.set(gx + 1, gy, "l"); } }
    return this;
  }

  // No whites and no lashes: a hole, and something lit at the back of it.
  stare(x, y, w, h, { iris, look, lid, mad, side }) {
    const z = this.size;
    const W = Math.max(2, Math.round(w * z * 0.62));
    const H = Math.max(1, Math.round(h * z * 0.42));
    const [a, b] = this.at(x, y);
    const { s } = this;
    const hot = { ember: 1, gold: 1, orange: 1, red: 1, wine: 1, bark: 1 }[iris] ? "ember" : { leaf: 1, moss: 1 }[iris] ? "leaf" : "glow";
    const c = hot === "leaf" ? [IDX.moss1, IDX.leaf2, IDX.leaf4, IDX.gold4] : hot === "ember" ? [IDX.ember0, iris === "red" || iris === "wine" ? IDX.ember1 : IDX.ember2, iris === "red" || iris === "wine" ? IDX.ember2 : IDX.ember3, IDX.ember4] : [IDX.glow0, IDX.glow1, IDX.glow3, IDX.glow4];
    const x0 = Math.round(a - W / 2 + look * z);
    const y0 = Math.round(b - H / 2 + (mad ? z * 0.6 : 0));
    for (let j = -2; j <= H + 1; j += 1) for (let i = -2; i <= W + 1; i += 1) { const e = (i === -2 || i === W + 1) + (j === -2 || j === H + 1); if (e < 2 && s.get(x0 + i, y0 + j)) s.set(x0 + i, y0 + j, IDX.ink); }
    if (lid >= 0.9) { for (let i = 0; i < W; i += 1) s.set(x0 + i, y0 + (H >> 1), c[0]); return this; }
    for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
      const inner = side > 0 ? i : W - 1 - i;
      if (mad > 0.3 && j === 0 && H > 1 && inner < W * 0.45) { s.set(x0 + i, y0, IDX.ink); continue; }
      const mid = Math.abs(i - (W - 1) / 2) <= Math.max(0.5, W * 0.18);
      s.set(x0 + i, y0 + j, mid ? c[3] : (i === 0 || i === W - 1) && W > 3 ? c[1] : c[2]);
    }
    if (mad > 0.3) { const o = side > 0 ? x0 + W : x0 - 1; s.set(o, y0 - (H > 1 ? 1 : 0), c[1]); }
    return this;
  }

  // Rows of keys, stuck on at a point, never scaled.
  stamp(src, x, y) {
    const [a, b] = this.at(x, y);
    this.s.blit(src, Math.round(a - src.w / 2), Math.round(b - src.h / 2));
    return this;
  }
}

function blur(f, w, h, r) {
  const a = new Float32Array(w * h);
  const b = new Float32Array(w * h);
  const n = r * 2 + 1;
  for (let y = 0; y < h; y += 1) { let sum = 0; for (let x = -r; x < w; x += 1) { if (x + r < w) sum += f[y * w + x + r]; if (x - r - 1 >= 0) sum -= f[y * w + x - r - 1]; if (x >= 0) a[y * w + x] = sum / n; } }
  for (let x = 0; x < w; x += 1) { let sum = 0; for (let y = -r; y < h; y += 1) { if (y + r < h) sum += a[(y + r) * w + x]; if (y - r - 1 >= 0) sum -= a[(y - r - 1) * w + x]; if (y >= 0) b[y * w + x] = sum / n; } }
  return b;
}

// Turn some keys into others, on a copy.
export function dye(src, map) {
  const s = new Surface(src.w, src.h);
  const to = [];
  for (const [a, b] of Object.entries(map)) to[IDX[a]] = IDX[b];
  for (let i = 0; i < src.px.length; i += 1) s.px[i] = to[src.px[i]] || src.px[i];
  return s;
}
