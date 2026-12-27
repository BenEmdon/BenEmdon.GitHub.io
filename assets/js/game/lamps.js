/*
  The Long Road to Dawnspire: light, made while you look at it.

  A fight place drawn the new way (tools/dawnspire-art/places) comes with
  no light on it: every dot only says what it's made of, how it's turned,
  how far off it is, and which lamps reach it. This file lights it: rings
  of whole steps round a lantern, the moon, or the soft sky in a mist,
  with a few dots of check where two steps meet and nowhere else. A
  lantern swings and flickers, a fire lights up what's round it, and
  everybody who's fighting takes the same light on their own colours,
  with a thin bright edge on the side it comes from. Whoever'd sink into
  what's behind them is brought out of it (LEAST).

  A place is worked out once for each state of its light, a few rows at a
  time between two pictures, and kept.
*/

import { grain } from "./pixels.js?v=k3";

export const SIZE = { w: 1280, h: 760, line: 460 }; // the ground's far edge is on row 460, and everybody stands 110 rows below it
const LEAST = 21; // how far apart in lightness, out of 100, somebody and what's behind them have to be
const HOT = 24, RIM = 25 * 216 - 1, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const cap = (v) => Math.max(0, Math.min(255, Math.round(v)));
const pack = ([r, g, b]) => ((255 << 24) | (cap(b) << 16) | (cap(g) << 8) | cap(r)) >>> 0;
const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const lin = Float32Array.from({ length: 256 }, (_, v) => ((v /= 255) > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92));
const kept$ = new Map();
const L = (v) => { let l = kept$.get(v); if (l === undefined) { const y = 0.2126 * lin[v & 255] + 0.7152 * lin[(v >> 8) & 255] + 0.0722 * lin[(v >> 16) & 255]; l = y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; if (kept$.size > 9000) kept$.clear(); kept$.set(v, l); } return l; }; // 0 to 100
const middle = (l) => { if (!l.length) return 50; l.sort((a, b) => a - b); return l[l.length >> 1]; };

/* ---------- the pictures ---------- */

let LIST = null, asked = null;
const LAYERS = ["back", "ground", "middle", "front"], pics = new Map();
const getList = () => (asked ||= fetch(new URL("../../img/game/stages.json?v=k3", import.meta.url)).then((r) => r.json()).then((j) => { LIST = j; }, () => { asked = null; }));
export const want = async (name) => {
  const one = (file) => { if (!pics.has(file)) { const im = new Image(), p = { im, ok: false }; im.src = new URL(`../../img/game/${file}.png?v=k3`, import.meta.url).href; p.come = im.decode().then(() => { p.ok = true; }, () => { pics.delete(file); }); pics.set(file, p); } return pics.get(file).come; };
  await Promise.all([getList(), ...LAYERS.map((l) => one(`stage-${name}-${l}`))]);
};
const here = (name) => !!(LIST && LIST[name]) && LAYERS.every((l) => { const p = pics.get(`stage-${name}-${l}`); return p && p.ok; });

let now = null; // only one fight at a time
export function scene(name, w, h, line) {
  if (now && now.key === `${name}|${w}x${h}x${line}`) return now;
  if (!here(name)) return null;
  return (now = new Scene(name, w, h, line));
}

/* ---------- a place and its light ---------- */

// Where one step of light ends and the next begins.
function rung(d, out, step, edge) { let v = step[0]; for (let i = 0; i < out.length; i += 1) { const t = (d - out[i]) / edge + 0.5; if (t <= 0) break; v += (step[i + 1] - step[i]) * (t > 1 ? 1 : t); } return v; }

class Scene {
  constructor(name, w, h, line) {
    Object.assign(this, { key: `${name}|${w}x${h}x${line}`, name, w, h, p: LIST[name], ox: Math.round((w - SIZE.w) / 2), oy: line - SIZE.line, feet: line + 110 });
    const { p } = this, colour = (c) => c.map((v, i) => v * p.tint[i] + p.add[i]);
    // Every colour there can be here: what it's made of, how light, how much mist, how warm.
    this.lut = new Uint32Array(25 * 216);
    p.ramps.forEach((r, a) => r.forEach((hex, t) => { const c = colour(rgb(hex)).map((v) => Math.max(0, Math.min(255, v))), hot = c.map((v, i) => Math.max(0, Math.min(255, v * p.warm[i] + [26, 8, -10][i]))); for (let m = 0; m < 9; m += 1) for (let q = 0; q < 4; q += 1) this.lut[a * 216 + t * 36 + m * 4 + q] = pack(c.map((v, i) => { const u = v + (hot[i] - v) * (q / 3); return u + (p.mist[i] - u) * (m / 8); })); }));
    p.hot.forEach((hex, i) => { this.lut[HOT * 216 + i] = pack(rgb(hex)); });
    if (p.rim) this.lut[RIM] = pack(rgb(p.rim));
    this.sky = p.sky ?? -1; // that's too far off for a fire to light
    this.drop = p.lamp ? Math.max(0, Math.min(110, 40 - p.lights[0].y - this.oy)) : 0; // in a low window the lantern hangs further down, so it's in the picture
    this.wob = this.wobble(); this.states = new Map(); this.bits = new Map(); this.behind = new Map(); this.eyes = p.eyes.map((e, i) => [...e, i]);
    // Everything behind the fighters is one sheet, unless mist goes about between two parts of it.
    const [back, ground, mid, front] = LAYERS.map((l) => this.read(`stage-${name}-${l}`));
    const lay = (a, b) => { for (let i = 0; i < b.length; i += 1) if (b[i]) a[i] = b[i]; return a; };
    lay(ground, mid); this.sheets = p.drift ? { back, near: ground } : { near: lay(back, ground) };
    this.front = this.sheet(front); // it's in the shade, and stays as it is
    this.state = "0|0|0"; this.now = this.full("0|0|0"); this.job = null;
  }

  // One of its pictures, cut to what this screen shows, and turned round at the sides where it's not wide enough. Each dot in one number.
  read(file) {
    const { w, h, ox, oy } = this, c = make(w, h), x = c.getContext("2d", { willReadFrequently: true }), { im } = pics.get(file); x.imageSmoothingEnabled = false;
    x.drawImage(im, ox, oy); if (ox > 0) { x.save(); x.scale(-1, 1); x.drawImage(im, -ox, oy); x.drawImage(im, -ox - SIZE.w * 2, oy); x.restore(); }
    if (oy > 0) { x.save(); x.scale(1, -1); x.drawImage(c, 0, oy, w, Math.min(oy, h - oy), 0, -oy, w, Math.min(oy, h - oy)); x.restore(); } // taller than it was drawn: the top once more, upside down
    const px = x.getImageData(0, 0, w, h).data, out = new Uint32Array(w * h);
    for (let i = 0, k = 0; i < out.length; i += 1, k += 4) if (px[k + 3] > 127) {
      const r = Math.round(px[k] / 10), g = r === HOT ? Math.round(px[k + 1] / 10) : Math.round(px[k + 1] / 13), b = Math.round(px[k + 2] / 7);
      out[i] = r === HOT ? (1 << 31 | HOT << 8 | g) >>> 0 : (1 << 31 | r << 8 | g % 6 | Math.floor(g / 6) << 3 | (b % 9) << 16 | Math.floor(b / 9) << 24) >>> 0; // 1, kind of lamp, mist, material, edge, tone
    }
    return out;
  }

  // A slow wander, so that no ring of light is a perfect one.
  wobble() {
    const { w, h, ox, oy } = this, n = new Float32Array(w * h), g = (x, y) => grain(x, y, 31) * 2 - 1, s = (t) => t * t * (3 - 2 * t);
    for (let y = 0, i = 0; y < h; y += 1) { const v = (y - oy) / 58, b = Math.floor(v), q = s(v - b); let at = NaN, p00, p10, p01, p11; for (let x = 0; x < w; x += 1, i += 1) { const u = (x - ox) / 58, a = Math.floor(u); if (a !== at) { at = a; p00 = g(a, b); p10 = g(a + 1, b); p01 = g(a, b + 1); p11 = g(a + 1, b + 1); } const t = s(u - a), l = p00 + (p10 - p00) * t, r = p01 + (p11 - p01) * t; n[i] = l + (r - l) * q; } }
    return n;
  }

  // Puts the light on the dots of one box of a sheet. st: { dx, low, dim }, how far the lamp has swung, whether it's just dipped, and how many steps the whole place has gone down.
  // more: another light, only for now: { x, y, r, up, warm }.
  light(src, out, st, [x0, y0, x1, y1], more = null, only = null) {
    const { w, ox, oy, p, lut, wob } = this, small = st.low ? 0.93 : 1, W = x1 - x0;
    const ring = [null, 1, 2, 3].map((k) => { const q = k && p.rings[k]; if (!q) return null; const [x, y, rx, ry, wo, fy, fk] = q.at; return { q, x: x + ox + st.dx * (k === 1 ? 1.4 : 1), y: y + oy + (k > 1 ? this.drop : 0), rx: 1 / (rx * small), ry: 1 / (ry * small), wo, fy: fy ? fy + oy : 1e9, fk: fk || 0 }; });
    for (let y = y0; y < y1; y += 1) for (let x = x0, i = y * w + x0, o = only ? (y - y0) * W : i; x < x1; x += 1, i += 1, o += 1) {
      const v = src[i]; if (!v) continue;
      const r = (v >> 8) & 255; if (r === HOT) { if (!only) out[o] = lut[HOT * 216 + (v & 255)]; continue; }
      let t = v & 7; const mist = (v >> 16) & 255, kind = (v >> 24) & 7, flag = (v >> 3) & 3, b = B4[((y & 3) << 2) | (x & 3)] * p.soft; let warm = 0, up = -st.dim, extra = 0;
      if (more) {
        if (mist > 2 || (!kind && mist) || r === this.sky) continue;
        const a = x - more.x, c = kind === 1 ? (y - more.floor) * 3.3 : y - more.y, d = (a * a + c * c) * more.rr; if (d > 1.1) continue;
        const e = d + wob[i] * 0.1 - b * 0.8; extra = e < 0.3 ? 2 : e < 1 ? 1 : 0; if (!extra) continue;
      }
      const R = ring[kind];
      if (R) {
        const a = (x - R.x) * R.rx, c = (y - R.y) * R.ry; let d = Math.sqrt(a * a + c * c) + wob[i] * R.wo; if (y > R.fy) d += (y - R.fy) * R.fk;
        up += rung(d, R.q.out, R.q.step, R.q.edge); if (R.q.warm) warm = rung(d, R.q.warm, R.q.heat || WARM, R.q.edge);
      }
      if (extra) { up = Math.max(up, Math.min(up + more.up * extra, 1.6)); if (more.warm) warm = Math.max(warm, extra + 1); }
      if (t) { t += Math.floor(up + 0.5 + b); t = t < 1 ? 1 : t > 5 ? 5 : t; }
      if (flag) { if (flag === 2) { out[o] = lut[RIM]; continue; } t = Math.min(5, Math.max(t, 2) + p.rimby); }
      out[o] = lut[r * 216 + t * 36 + mist * 4 + (warm > 0 ? Math.max(0, Math.min(3, Math.floor(warm + 0.5 + b))) : 0)];
    }
  }

  // A canvas out of dots, trimmed to the rows there's something in.
  sheet(src) { const { w, h } = this, im = new ImageData(w, h), px = new Uint32Array(im.data.buffer); this.light(src, px, { dx: 0, low: 0, dim: 0 }, [0, 0, w, h]); let a = 0, b = h; const any = (y) => { for (let x = y * w; x < (y + 1) * w; x += 1) if (px[x]) return true; return false; }; while (a < h - 1 && !any(a)) a += 1; while (b > a + 1 && !any(b - 1)) b -= 1; const c = make(w, b - a); c.getContext("2d").putImageData(im, 0, -a); return { c, y: a }; }

  read$(key) { const [dx, low, dim] = key.split("|").map(Number); return { dx, low, dim }; }
  start(key) { return { key, st: this.read$(key), list: Object.keys(this.sheets).map((k) => { const im = new ImageData(this.w, this.h); return { k, im, px: new Uint32Array(im.data.buffer) }; }), at: 0 }; }
  // Rows of it until the time's up. Gives back the finished thing, or nothing yet.
  go(job, ms = 1e9) {
    const { w, h } = this, end = performance.now() + ms, N = 24;
    while (job.at < job.list.length * h) { const l = job.list[Math.floor(job.at / h)], y = job.at % h, y1 = Math.min(h, y + N); if (l.k === "back" && this.farDone) { const f = this.farDone; if (job.st.dim === f.dim) { l.c = f.c; l.px = f.px; job.at += h; continue; } } this.light(this.sheets[l.k], l.px, l.k === "back" ? { dx: 0, low: 0, dim: job.st.dim } : job.st, [0, y, w, y1]); job.at = Math.floor(job.at / h) * h + y1; if (performance.now() > end) return null; }
    const done = { key: job.key }; for (const l of job.list) { if (!l.c) { l.c = make(w, h); l.c.getContext("2d").putImageData(l.im, 0, 0); if (l.k === "back" && !job.st.dim) this.farDone = { c: l.c, px: l.px, dim: 0 }; } done[l.k] = l.c; done[`${l.k}$`] = l.px; }
    if (this.states.size > 12) for (const k of this.states.keys()) if (k !== this.state && k !== "0|0|0") { this.states.delete(k); break; }
    this.states.set(job.key, done); return done;
  }
  full(key) { return this.states.get(key) || this.go(this.start(key)); }

  // The place as it is now. t: ms. dim: whether something enormous is being gathered. calm: nothing moves for somebody who'd rather it didn't.
  tick(t, dim, calm) {
    const { p } = this, hangs = p.lamp && !calm, s = hangs ? Math.sin(t / 900) * 3 * (0.7 + 0.3 * Math.sin(t / 5300)) : 0; this.sway = Math.round(s); this.t = t; this.calm = calm;
    const slot = Math.floor(t / 110), low = hangs && grain(slot, 3, 9) > 0.86 ? 1 : 0, key = `${hangs ? Math.round(s / 2.4) * 6 : 0}|${low}|${dim ? 1 : 0}`; this.low = low; this.dim = dim ? 1 : 0;
    const got = this.states.get(key); if (got) { this.states.delete(key); this.states.set(key, got); this.state = key; this.now = got; return; }
    if (!this.job || (this.job.key !== key && this.job.key.slice(-1) !== key.slice(-1))) this.job = this.start(key);
    if (this.go(this.job, 2.2)) this.job = null; // it'll be there the next time round
  }

  /* ---------- drawing it ---------- */

  // Everything behind whoever's fighting. ctx: the plain pen, in dots.
  paint(put) {
    const { w, h, p, t, ox, oy } = this, { near, back } = this.now;
    if (back) { put.drawImage(back, 0, 0); if (p.drift) p.drift.forEach(([x, y, k, v], i) => { const c = this.bank(i), W = SIZE.w + 420, X = ((((x + (this.calm ? 0 : t * 0.02 * v * 5)) % W) + W) % W) - 200; put.save(); put.globalAlpha = k * 0.5; put.drawImage(c, Math.round(X + ox - c.width / 2), y + oy - c.height); put.restore(); }); }
    put.drawImage(near, 0, 0); void h; void w;
    if (p.lamp) {
      const l = p.lights[0], [top] = l.hangs, q = this.lampPic(), y1 = l.y + p.lamp.y + 3 + this.drop; put.fillStyle = `#${p.lamp.rope}`;
      for (let y = top; y < y1; y += 8) { const e = Math.min(y + 8, y1); put.fillRect(l.x + ox + Math.round((this.sway * (y - top)) / (y1 - top)), y + oy, 1, e - y); }
      put.drawImage(q, l.x + ox + p.lamp.x + this.sway, l.y + oy + p.lamp.y + this.drop);
    }
    for (const e of this.eyes) if (!e[5]) this.look(put, e);
    this.life(put);
  }
  // What stands nearer than they do.
  over(put) { put.drawImage(this.front.c, 0, this.front.y); for (const e of this.eyes) if (e[5]) this.look(put, e); }

  // One drift of mist: round on top, flat below, one thickness all through.
  bank(i) {
    const key = `bank${i}`; if (!this.bits.has(key)) { const W = 230 + ((i * 53) % 90), H = 26 + ((i * 7) % 10), c = make(W, H), x = c.getContext("2d"), o = Array.from({ length: 6 }, (_, n) => { const u = ((n + 0.5) / 6) * 2 - 1; return [W / 2 + u * W * 0.4, H * (1.02 - 0.55 * u * u) * (0.75 + grain(n, i, 5) * 0.25)]; }); x.fillStyle = `rgb(${this.p.mist.map((v) => Math.min(255, v + 14)).join()})`; for (let b = 0; b < H; b += 1) for (let a = 0; a < W; a += 1) if (o.some(([m, r]) => ((a - m) / (r * 1.7)) ** 2 + ((b - H) / r) ** 2 < 1)) x.fillRect(a, b, 1, 1); this.bits.set(key, c); }
    return this.bits.get(key);
  }
  letters(key, d) { if (!this.bits.has(key)) { const c = make(d.w, d.h), x = c.getContext("2d"); for (let i = 0; i < d.d.length; i += 1) if (d.d[i] !== ".") { x.fillStyle = `#${d.c[d.d.charCodeAt(i) - 97]}`; x.fillRect(i % d.w, Math.floor(i / d.w), 1, 1); } this.bits.set(key, c); } return this.bits.get(key); }
  lampPic() { return this.letters("lamp", this.p.lamp); }

  // Little eyes in the bushes. They blink, and now and then they've gone, and then they're back.
  look(put, [x, y, S, gap, col, , n]) {
    const t = this.t + n * 1730, open = this.calm ? 2 : (() => { const long = 7400 + n * 900, u = t % long, k = Math.floor(t / long); if (grain(k, n, 8) > 0.72 && u > long * 0.45) return u < long * 0.45 + 90 || u > long - 90 ? 1 : 0; const b = u % (2600 + n * 310); return b < 60 || (b > 130 && b < 190) ? 1 : b < 130 ? 0 : 2; })();
    if (!open) return; const [a, b] = [["#f8d070", "#fff4c8"], ["#8ee8b0", "#e8ffe8"], ["#f0a0b0", "#ffe8ea"], ["#9cd4f0", "#eefaff"], ["#e8ecc8", "#ffffff"]][col], side = this.calm ? 0 : [-1, 0, 0, 1][Math.floor(t / 3100) % 4], e = S % 2 ? 0 : 0.5, h = Math.ceil(S / 2) + 1;
    const key = `eye${n}|${open}|${side}`; if (!this.bits.has(key)) { const c = make(h * 2 + 1, h * 2 + 1), q = c.getContext("2d"); for (let j = -h; j <= h; j += 1) for (let i = -h; i <= h; i += 1) { if (Math.hypot(i + e, (j + e) * 0.92) > S / 2 || (open === 1 && j !== 0 && j !== 1)) continue; q.fillStyle = open === 2 && Math.abs(i + e - side) < Math.max(0.6, S * 0.14) && Math.abs(j) < S * 0.42 ? "#141a24" : j < 0 && i < side ? b : a; q.fillRect(i + h, j + h, 1, 1); } this.bits.set(key, c); }
    for (const s of [-1, 1]) put.drawImage(this.bits.get(key), Math.round(x + (s * gap) / 2) + this.ox - h, y + this.oy - h);
  }

  // Fireflies over the ground, or two moths that can't leave the lantern alone.
  life(put) {
    const { p, t, ox, oy, w } = this; if (this.calm) return;
    for (let i = 0; i < (p.flies || 0); i += 1) { const a = Math.sin(t / 700 + i * 1.9); if (a < 0) continue; put.fillStyle = a > 0.6 ? "#e8f8a0" : "#8cc478"; const n = a > 0.75 ? 2 : 1; put.fillRect(Math.round(w * grain(i, 1, 6) + Math.sin(t / 2400 + i) * 14), Math.round(470 + grain(i, 2, 6) * 130 + Math.cos(t / 1900 + i * 2) * 9) + oy, n, n); }
    if (p.moths) for (const i of [0, 1]) { const a = t / (420 + i * 170) + i * 2.6, X = Math.round(p.moths[0] + ox + this.sway + Math.cos(a) * (22 + i * 9 + Math.sin(a * 2.3) * 5)), Y = Math.round(p.moths[1] + oy + this.drop + Math.sin(a * 1.4) * 15 - 2), up = Math.floor(t / 70 + i) % 2; put.fillStyle = "#fff0c0"; put.fillRect(X, Y, 1, 2); put.fillStyle = "#d8b070"; put.fillRect(X - 2, Y - up, 2, 1); put.fillRect(X + 1, Y - up, 2, 1); }
  }

  // A light that's only here for a moment: what's round it a step or two up. x, y in dots; floor: the row its light lies on the ground at.
  burst(put, { x, y, r, up, warm, floor }) {
    const q = 6; x = Math.round(x / q) * q; y = Math.round(y / q) * q; const key = `${x},${y},${r},${up},${warm ? 1 : 0},${this.dim}`, box = [Math.max(0, x - r - 8), Math.max(0, y - r - 8), Math.min(this.w, x + r + 8), Math.min(this.h, floor + Math.round(r * 0.32) + 4)]; if (box[2] - box[0] < 2 || box[3] - box[1] < 2) return;
    this.flares ||= new Map(); let c = this.flares.get(key);
    if (!c) { const [W, H] = [box[2] - box[0], box[3] - box[1]], im = new ImageData(W, H); this.light(this.sheets.near, new Uint32Array(im.data.buffer), { dx: 0, low: 0, dim: this.dim }, box, { x, y, rr: 1 / (r * r), up, warm, floor }, true); c = make(W, H); c.getContext("2d").putImageData(im, 0, 0); if (this.flares.size > 14) this.flares.delete(this.flares.keys().next().value); this.flares.set(key, c); }
    put.drawImage(c, box[0], box[1]);
  }

  /* ---------- the same light on somebody ---------- */

  // Which side it's on for somebody at x, how strong, and what's behind them. box: where they stand, in dots: left, top, right, bottom.
  // near: a fire or your own lantern beside them, { side, up }.
  // going: they're on their way across, over ground that may be lighter than where they stood.
  on(x, box, near = null, going = false) {
    const { p } = this, l = p.lights[0], lx = l.x + this.ox, side = l.kind === "sky" ? 1 : x < lx ? -1 : 1, far = Math.abs(x - lx); // side 1: light from the left, as everywhere else in the game
    let step = l.kind === "lamp" ? (far < l.reach * 0.45 ? 2 : far < l.reach ? 1 : 0) - this.low : 1, c = rgb(l.colour), { k } = l, way = side, hot = l.kind === "lamp" ? 1 : 0; const cool = l.kind === "moon" ? 1 : 0;
    if (near) { way = near.side; c = near.warm ? [255, 214, 110] : [226, 240, 255]; k = 0.8; step = Math.min(3, Math.max(1, step) + near.up); hot = near.warm ? 2 : hot; }
    const day = this.lightness(box, 0), dark = this.lightness(box), back = (near || going) && day <= 52 ? dark + 9 : dark; if (day > 52 && step > 1) step = 1; // they're the dark ones here, and more light would only lose them
    step = Math.max(0, step);
    return { fig: true, side: way, rim: c, k: k + (step - 1) * 0.08, step, hot, cool, back, day, key: `${this.name}|${way}|${step}|${hot}${near ? "n" : ""}${going ? "g" : ""}` };
  }
  // How light it is behind somebody: the middle one of the dots round there. dim: 0 for how it is when nothing's being gathered.
  lightness(box, dim = this.dim) {
    const q = 12, [a, b, c, d] = box.map((v) => Math.round(v / q) * q), key = `${a},${b},${c},${d},${dim}`; if (this.behind.has(key)) return this.behind.get(key);
    const own = this.states.get(`0|0|${dim}`) || (this.now.key.endsWith(`|${dim}`) ? this.now : null), { near$, back$ } = own || this.now, l = [], { w, h } = this; for (let y = Math.max(0, b); y < Math.min(h, d - 6); y += 3) for (let x = Math.max(0, a); x < Math.min(w, c); x += 3) { const v = near$[y * w + x] || (back$ && back$[y * w + x]); if (v) l.push(L(v)); }
    const v = Math.round(middle(l) / 3) * 3; if (this.behind.size > 200) this.behind.clear(); if (own) this.behind.set(key, v); return v;
  }
}
const WARM = [1, 0.67, 0.33, 0].map((v) => v * 3);

/* ---------- somebody's own colours ---------- */

const SKIN = new Set("fff0dc f8d8b8 e8b08c c47c60 f0a48c c8544c ffe4c0 f4c498 dc9868 b0643c e88c6c b84840 fcd4a0 e8b080 c88050 984c30 d87854 9c3c34".split(" ").map((h) => pack(rgb(h)))); // a face has one skin and no bright line down it
const SELF = new Set("ff9a30 ffd048 fff4b0 58c8f0 b8f0ff b060f0 8ae060 ff4a38 d4882c f0bc4c fce08c fff8d8".split(" ").map((h) => pack(rgb(h)))); // eyes, fire and magic light themselves
const mids = new Map(), frames = new Map(); let desk = null;
// What colours somebody's in, standing still, and how many dots of each. [x, y, w, h]: that frame in their sheet.
function dotsOf(key, im, [x, y, w, h]) {
  if (!mids.has(key)) { const c = make(w, h), t = c.getContext("2d", { willReadFrequently: true }); t.drawImage(im, x, y, w, h, 0, 0, w, h); const px = new Uint32Array(t.getImageData(0, 0, w, h).data.buffer), n = new Map(); for (let i = 0; i < px.length; i += 1) if (px[i] >>> 24 > 200) n.set(px[i], (n.get(px[i]) || 0) + 1); mids.set(key, [...n]); }
  return mids.get(key);
}
// One colour in this light. lift: how much lighter or darker they are than they were drawn. The outline stays dark, and the lightest colours have nowhere left to go.
const MUL = { 0: [1, 1, 1], 1: [1.07, 1.01, 0.91], 2: [1.12, 1.03, 0.84] }, COOL = [0.96, 1.02, 1.07];
function inLight(v, G, lift) {
  if (SELF.has(v)) return v; const l = L(v), c = [v & 255, (v >> 8) & 255, (v >> 16) & 255]; if (l < 14) return v;
  const k = lift > 1 && l > 62 ? 1 + (lift - 1) * Math.max(0, 1 - (l - 62) / 26) : lift, m = G.cool && !G.hot ? COOL : MUL[G.hot]; return pack(c.map((n, i) => (n * m[i] + (G.cool ? 3 + i * 3 : 0)) * k));
}
// The step they need to stand out from what's behind them: the smallest one that will do. Against the dark that's always lighter.
// Against a pale mist whoever's dark goes darker, and whoever's as light as it is goes lighter still, so nobody changes colour.
// About one dot in seven of them is the bright edge.
const steps = new Map(), UP = Array.from({ length: 13 }, (_, i) => i), DOWN = UP.map((i) => -i);
export function bringOut(key, dots, G) {
  const id = `${key}|${G.key}|${G.back}`; let s = steps.get(id); if (s !== undefined) return s;
  const sum = dots.reduce((n, [, k]) => n + k, 0), bright = sum * 0.14, base = 1 + (G.step - 1) * 0.045, at = (i) => Math.round(base * (1 + i * 0.05) * 50) / 50;
  const mid = (i) => { const l = [...dots.map(([v, n]) => [L(inLight(v, G, at(i))), n]), [80, bright]].sort((p, q) => p[0] - q[0]); let n = 0; for (const [v, k] of l) { n += k; if (n * 2 >= sum + bright) return v; } return 50; };
  const dark = G.day > 52 && mid(0) < G.day - 11, enough = LEAST; let most = -99;
  for (const i of dark ? DOWN : UP) { const far = (mid(i) - G.back) * (dark ? -1 : 1); if (far > most + 0.4) { most = far; s = at(i); } if (far >= enough) break; }
  if (steps.size > 900) steps.clear(); steps.set(id, s); return s;
}
// One frame of a drawing in this light, on a canvas of its own. main: the drawing whose lightness counts (a cloak goes along with whoever's in it). paint: colours to change first.
export function litFrame(a, im, fr, G, main, paint = null) {
  const who = main.s + main.key, lift = bringOut(who, dotsOf(who, main.im, main.q), G), [sx, sy, sw, sh] = a.q[fr], key = `${a.s}|${sx},${sy}|${G.key}|${lift}|${paint ? paint.key : ""}`;
  let c = frames.get(key); if (c) { frames.delete(key); frames.set(key, c); return c; }
  if (!desk || desk.canvas.width < sw || desk.canvas.height < sh) desk = make(Math.max(sw, desk ? desk.canvas.width : 0), Math.max(sh, desk ? desk.canvas.height : 0)).getContext("2d", { willReadFrequently: true });
  desk.clearRect(0, 0, sw, sh); desk.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); const data = desk.getImageData(0, 0, sw, sh), px = new Uint32Array(data.data.buffer), was = px.slice(), to = new Map(), rim = new Map(), W = sw, hero = /hero-/.test(a.s);
  const tinted = (v) => { let q = to.get(v); if (q === undefined) { q = inLight(paint && paint.to.has(v) ? paint.to.get(v) : v, G, lift); to.set(v, q); } return q; };
  const edge = (v) => { let q = rim.get(v); if (q === undefined) { q = pack([v & 255, (v >> 8) & 255, (v >> 16) & 255].map((n, i) => n + (G.rim[i] - n) * G.k)); rim.set(v, q); } return q; };
  for (let i = 0, last = 0, then = 0; i < px.length; i += 1) { const v = was[i]; if (v >>> 24) { if (v !== last) { last = v; then = tinted(v); } px[i] = then; } }
  // The line round them stays dark. The dot just inside it, on the lit side and on top, takes the light.
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < sh && was[y * W + x] >>> 24 > 0, s = G.side;
  for (let y = 0, p = 0; y < sh; y += 1) for (let x = 0; x < W; x += 1, p += 1) {
    const v = was[p]; if (!(v >>> 24) || !on(x - s, y) || !on(x, y - 1)) continue; if (!(!on(x - 2 * s, y) || !on(x, y - 2)) || (hero && SKIN.has(v)) || SELF.has(v)) continue;
    if (!on(x + s, y) || !on(x, y + 1)) continue; if (L(px[p]) < 92) px[p] = edge(px[p]);
  }
  c = make(Math.max(1, sw), Math.max(1, sh)); c.getContext("2d").putImageData(data, 0, 0); if (frames.size > 170) frames.delete(frames.keys().next().value); frames.set(key, c); return c;
}
