// The pen for everything the owner has no picture of: the same round parts as ever, laid down in his manner.
// Six tones from a dark one that leans blue to a light one that leans yellow, light from the upper left, dots in turn (a checkerboard)
// between two tones on anything round, a lit top edge, and one dark line of the thing's own colour round the lot.
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const R = (s) => s.split(" ").map((x) => hex(`#${x}`));
// dark line, then five tones
export const TONE = {
  steel: R("141826 343c4e 5a6474 8791a0 b6c0ca eef4f6"), silver: R("1c2036 4a5470 7a88a2 aab8c8 d6e0e8 ffffff"), stone: R("20222c 454a56 6b707a 92959a b8b8b2 e2deca"),
  gold: R("3a1608 7c3e10 b8741a e8a82a ffd84e fff6b8"), copper: R("34100e 6e2c1a a4502a d27e42 f0ae6a ffe0aa"), bark: R("1e0e10 43241c 6c3e22 965c30 c08548 e6b878"),
  leaf: R("0a1f16 1c4620 2f6e28 4c9632 80bf42 c6e67a"), moss: R("0c1a14 233a20 3d5a28 627f32 90a648 c4cc7c"), red: R("2a0614 6a0f20 a81c28 dc3a34 f6705a ffb898"), wine: R("1c0616 460e2a 721c3a 9e3450 c95c6c eea09a"),
  blue: R("0a1034 16287a 2348b4 3a74de 6ca8f4 c2e4ff"), ice: R("0c2460 1c58b0 2f8ee0 66bff2 b0e6fc ffffff"), teal: R("06202c 0f4650 1a7070 36a08a 74cca4 c8f2cc"), purple: R("170a30 38206a 5c38a0 8658cc b48aec e6ccff"),
  shade: R("06050e 14101e 241c34 382e4c 544868 84789a"), paper: R("3c2620 7c5c40 b28e60 dcbe88 f4e2b4 fffae0"), orange: R("341006 84300c c45a18 ee8a2c ffbc54 ffecaa"), pink: R("360c26 86284e c04a72 ea7e94 ffb2b2 ffe6da"),
  bone: R("32242a 7a6460 ae9886 d8c8aa f4ead0 fffef2"), skin: R("3a1418 90483a c67a56 eaa67a fccfa2 ffeed4"), tan: R("3a1418 90483a c67a56 eaa67a fccfa2 ffeed4"), ember: R("5a0e08 b42c0c ee5c10 ff9420 ffcc44 fffbd0"), glow: R("0e4a7c 2288cc 4cc4f4 92ecff d4fcff ffffff"),
  cloak: R("0a1034 16287a 2348b4 3a74de 6ca8f4 c2e4ff"),
  trim: R("33201a 755234 a87e4c d2ac72 eed29c fff4d0"), cloth: R("101a34 26406c 3c62a0 5c8ac8 90b8e8 d4ecff"), night: R("05081c 0c1438 142254 203674 345298 5a7ec4"), lilac: R("201638 4a3a6c 7460a0 a08ccc ccbcec f4ecff"), khaki: R("2a2418 585038 837a54 aca278 d0c89c f2eccc"), iron: R("0c0e16 20242e 363c48 525a68 78828e aab4bc"),
};
const LAMP = new Set(["ember", "glow"]);
const hashed = (x, y, k) => { let h = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 1274126, 1103515245) ^ Math.imul(k + 7, 69069); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cloud = (x, y, k) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = (p, q) => hashed(p, q, k), m = (p, q, t) => p + (q - p) * t * t * (3 - 2 * t); return m(m(f(a, b), f(a + 1, b), u), m(f(a, b + 1), f(a + 1, b + 1), u), v) - 0.5; };
const GRAIN = { bark: (x, y) => cloud(x * 0.5, y * 0.12, 1) * 0.5, stone: (x, y) => cloud(x * 0.3, y * 0.3, 5) * 0.55, moss: (x, y) => cloud(x * 0.4, y * 0.4, 9) * 0.9, leaf: (x, y) => cloud(x * 0.3, y * 0.3, 9) * 0.5, copper: (x, y) => cloud(x * 0.3, y * 0.2, 3) * 0.3, iron: (x, y) => cloud(x * 0.3, y * 0.3, 7) * 0.3 };
const LX = -0.52, LY = -0.66, LZ = 0.54;
const PLAIN = { curve: false };
function blur(f, w, h, r) { const o = new Float32Array(w * h), t = new Float32Array(w * h); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let s = 0; for (let i = -r; i <= r; i += 1) { const q = x + i; if (q >= 0 && q < w) s += f[y * w + q]; } t[y * w + x] = s / (2 * r + 1); } for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let s = 0; for (let i = -r; i <= r; i += 1) { const q = y + i; if (q >= 0 && q < h) s += t[q * w + x]; } o[y * w + x] = s / (2 * r + 1); } return o; }

export class Pen {
  constructor(w, h, ox, oy, scale = 1) {
    this.w = w; this.h = h; this.m = [scale, 0, 0, scale, ox, oy]; this.stack = []; this.size = scale;
    this.c = new Array(w * h).fill(null); // [r,g,b]
    this.k = new Array(w * h).fill(null); // whose paint it is, for the line round it
    this.part = new Int16Array(w * h); this.parts = 0;
  }
  push({ x = 0, y = 0, rot = 0, sx = 1, sy = sx }) { this.stack.push([this.m, this.size]); const [a, b, c, d, e, f] = this.m, co = Math.cos(rot), si = Math.sin(rot); const [p, q, r, s] = [co * sx, si * sx, -si * sy, co * sy]; this.m = [a * p + c * q, b * p + d * q, a * r + c * s, b * r + d * s, a * x + c * y + e, b * x + d * y + f]; this.size *= (Math.abs(sx) + Math.abs(sy)) / 2; return this; }
  pop() { [this.m, this.size] = this.stack.pop(); return this; }
  at(x, y) { const [a, b, c, d, e, f] = this.m; return [a * x + c * y + e, b * x + d * y + f]; }
  put(x, y, col, name) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.c[y * this.w + x] = col; if (name) this.k[y * this.w + x] = name; } }
  fill(x0, y0, w, h, mask, tone, paint0, { line = true, shine = 0.93, lit = 0.66, dim = 0.3 } = {}) {
    const paint = TONE[paint0] ? paint0 : (console.log("no paint", paint0), "stone"), T = TONE[paint], on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x], lamp = LAMP.has(paint), pit = lit >= 2 && dim >= 1, id = (this.parts += 1), tex = GRAIN[paint];
    const [a, b, c, d] = this.m, det = a * d - b * c || 1, had = this.c.slice();
    const was = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? null : had[y * this.w + x]);
    // the shadow it throws on what's behind it
    if (line && !lamp && !pit) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (mask[y * w + x] && !on(x + 1, y + 1)) for (const [dx, dy] of [[1, 1], [2, 2], [1, 2], [0, 2]]) { const [X, Y] = [x0 + x + dx, y0 + y + dy]; if (on(x + dx, y + dy) || !was(X, Y) || (dx + dy > 2 && (X + Y) % 2)) continue; const n = this.k[Y * this.w + X]; if (!n || LAMP.has(n)) continue; this.c[Y * this.w + X] = had[Y * this.w + X].map((v, i) => Math.round(v * 0.62 + TONE[n][0][i] * 0.25)); }
    const push = (lit - 0.66) * 0.5;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      if (!mask[y * w + x]) continue;
      const [X, Y] = [x0 + x, y0 + y]; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
      if (pit) { this.put(X, Y, !on(x, y - 1) || !on(x - 1, y) ? TONE.shade[0] : T[0].map((v) => Math.round(v * 0.8)), paint); this.part[Y * this.w + X] = id; continue; }
      let v = tone(x, y) - push; if (tex) { const sx = X - this.m[4], sy = Y - this.m[5]; v += tex((sx * d - sy * c) / det, (sy * a - sx * b) / det) * 0.6; }
      let q = lit < 0 ? 4 + (v > 0.6) * 0.99 : 1 + Math.max(0, Math.min(3.99, (v - 0.16) / 0.86 * 4)); // 1 to 5
      const f = q - Math.floor(q); q = Math.floor(q); if (f > 0.8 && (X + Y) % 2 && q < 5 && w * h > 90) q += 1; // turn about, where two tones meet
      const up = !on(x, y - 1), dn = !on(x, y + 1), lf = !on(x - 1, y), rt = !on(x + 1, y), thin = (up && dn) || (lf && rt);
      if (!thin && !lamp && lit >= 0) { if ((up || lf) && !(dn || rt)) q = Math.min(5, q + 1); else if (dn || rt) q = Math.max(1, q - 1); }
      if (lamp) q = Math.max(2, Math.min(5, q + 1));
      if (q === 5 && shine > 1) q = 4;
      let col = T[q];
      // a line where it lies on something else, on the side away from the light
      if (line && !lamp && (dn || rt) && was(X + (rt ? 1 : 0), Y + (dn ? 1 : 0)) && !thin) col = T[0];
      this.put(X, Y, col, paint); this.part[Y * this.w + X] = id;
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

  // An eye: white, a round of colour, a bright dot, and a lid that says how it feels.
  eye(x, y, w, h, { iris = "red", look = 0, mad = 0, lid = 0, side = 1 } = {}) { const [a, b] = this.at(x, y).map(Math.round), W = Math.max(3, Math.round(w * 0.7)), Hh = Math.max(3, Math.round(h * 0.7)); for (let j = 0; j < Hh; j += 1) for (let i = 0; i < W; i += 1) { const inn = side > 0 ? i : W - 1 - i; if (j < lid * Hh || (mad && j < (inn < W / 2 ? 1 : 0))) this.put(a - (W >> 1) + i, b - (Hh >> 1) + j, TONE.shade[0], "shade"); else this.put(a - (W >> 1) + i, b - (Hh >> 1) + j, TONE.bone[5], "bone"); } const px = a + Math.round(look); this.put(px, b, TONE.shade[0], "shade"); this.put(px, b + 1, TONE.shade[0], "shade"); void iris; return this; }
  tone(key) { const m = /^([a-z]+)([0-4])$/.exec(key); if (!m) return [TONE.shade[0], "shade"]; const T = TONE[m[1]] || TONE.stone; return [T[Number(m[2]) + (m[2] === "0" ? 0 : 1)], TONE[m[1]] ? m[1] : "stone"]; }
  px(x, y, key, w = 1, h = 1) { const [a, b] = this.at(x, y); const [c, n] = this.tone(key); if (this.size < 0.4) { w = Math.max(1, Math.round(w * this.size * 2)); h = Math.max(1, Math.round(h * this.size * 2)); } for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) this.put(Math.round(a) + i, Math.round(b) + j, c, n); return this; }
  line(x0, y0, x1, y1, key, thick = 1) { if (this.size < 0.35) thick = 1; const [a, b] = this.at(x0, y0).map(Math.round), [c, d] = this.at(x1, y1).map(Math.round); const [col, name] = this.tone(key), n = Math.max(Math.abs(c - a), Math.abs(d - b), 1); for (let i = 0; i <= n; i += 1) { const x = Math.round(a + ((c - a) * i) / n), y = Math.round(b + ((d - b) * i) / n); for (let q = 0; q < thick; q += 1) for (let p = 0; p < thick; p += 1) this.put(x + p, y + q, col, name); } return this; }
  mark(x0, y0, x1, y1, key) { const [a, b] = this.at(x0, y0), [c, d] = this.at(x1, y1), [col, name] = this.tone(key), n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b), 1)); for (let i = 0; i <= n; i += 1) { const x = Math.round(a + ((c - a) * i) / n), y = Math.round(b + ((d - b) * i) / n); if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.c[y * this.w + x]) this.put(x, y, col, name); } return this; }
  // One dark line round everything, in the colour of what it goes round. Lamps glow instead.
  done() {
    const { w, h } = this, out = this.c.slice();
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { if (this.c[y * w + x]) continue; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const [X, Y] = [x + dx, y + dy]; if (X < 0 || Y < 0 || X >= w || Y >= h || !this.c[Y * w + X]) continue; const n = this.k[Y * w + X]; if (LAMP.has(n)) { if (!out[y * w + x] && (x + y) % 2) out[y * w + x] = n === "ember" ? TONE.ember[1] : TONE.glow[0]; continue; } out[y * w + x] = TONE[n || "shade"][0]; break; } }
    return out;
  }
}
