/*
  The Long Road to Dawnspire: what the light of a place does to whoever's
  standing in it. Every colour in the game comes out of one palette
  (tools/dawnspire-art/lift/palette.py). A place says how it tints them
  and what falls on their lit side, and each drawing is put through that
  once, whole sheet at a time, and kept: a colour goes to another colour
  of the palette, and the outline on the side the light comes from
  (upper left) takes the light. Lamps, magic and red eyes glow by
  themselves, so they stay as they are.
*/

const RAMPS = {
  ink: "17131c 241f2b", stone: "35323f 4b4a58 656674 84868f a5a6a6 c7c5bb e4e0d2", slate: "1b2433 2a3548 3d4b60 566680 7789a0 a0b0c0 cad6dc",
  wood: "2b1a18 452b22 63402c 855a3a a67a50 c49c70 dcc096", sand: "6b5a48 8f7a5e b59c78 d3bd94 ead9b4 f6ecd0", skin: "8a4a38 b87050 dc9a74 f0c09c fbe0c4",
  red: "3c141c 64202a 8e2f32 b44a40 cf7460 e2a48c", gold: "5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae", leaf: "18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a ccd4a0",
  moss: "1c3434 2c504c 44746a 6c9a8a 9ec0ac", blue: "18203c 26345c 3a5282 587aa8 86a6c8 b8cfde", plum: "201830 38284c 57406e 7c6290 a68cb0 ccb8cc", rose: "5a2c44 86485e b47080 d8a0a0 f0ccc0",
};
const GLOWS = "ff9a30 ffd048 fff4b0 58c8f0 b8f0ff b060f0 8ae060 ff4a38";
const rgb = (h) => { const n = parseInt(h.replace("#", ""), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const lin = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
const cube = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const x = cube((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = cube(0.2126 * r + 0.7152 * g + 0.0722 * b), z = cube((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [(116 * y - 16) * 1.15, 500 * (x - y) * 0.8, 200 * (y - z) * 0.8]; };
const PAL = Object.values(RAMPS).join(" ").split(" ").map(rgb), LAB = PAL.map((c) => lab(...c)), ALL = [...PAL, ...GLOWS.split(" ").map(rgb)], ALAB = ALL.map((c) => lab(...c));
const GLOW = new Set(GLOWS.split(" ").map((h) => pack(rgb(h))));
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const nearest = (l, list = LAB) => { let best = 0, d = 1e9; for (let i = 0; i < list.length; i += 1) { const [a, b, c] = list[i], q = (a - l[0]) ** 2 + (b - l[1]) ** 2 + (c - l[2]) ** 2; if (q < d) { d = q; best = i; } } return best; };
export const near = (c) => PAL[nearest(lab(...c))];
export const nearAll = (c) => ALL[nearest(lab(...c), ALAB)]; // the bright ones too, for magic and fire

// A painted place back onto the palette, after the hour's been through it: every dot one of the two nearest, in a check.
const two = [new Map(), new Map()], FAR = [999, 999, 999],  WARM = new Set(["plum", "rose", "red", "skin"].flatMap((k) => RAMPS[k].split(" ").slice(k === "red" ? 0 : 1).map((h) => pack(rgb(h))))); // 5 bits of each, to [one, the other, how many in sixteen]
const COLD = ALL.map((c, i) => (WARM.has(pack(c)) ? FAR : ALAB[i]));
// cold: a night, where nothing goes purple or pink.
export function settle(px, w, h, cold = false, air = null) {
  const kept = two[cold ? 1 : 0];
  for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
    const c = px[i]; if (!(c >>> 24) || (air && air[i])) continue;
    const key = ((c >> 3) & 31) | ((c >> 6) & 0x3e0) | ((c >> 9) & 0x7c00); let t = kept.get(key);
    if (!t) {
      const l = lab((c & 248) + 4, ((c >> 8) & 248) + 4, ((c >> 16) & 248) + 4), a = nearest(l, cold ? COLD : ALAB), A = ALAB[a]; let e = 1e9; t = [pack(ALL[a]), pack(ALL[a]), 0];
      for (let j = 0; j < ALAB.length; j += 1) { if (j === a || (cold && COLD[j][0] > 900)) continue; const d = ALAB[j].map((v, n) => v - A[n]), q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, u = Math.max(0, Math.min(0.5, (d[0] * (l[0] - A[0]) + d[1] * (l[1] - A[1]) + d[2] * (l[2] - A[2])) / q)), off = (l[0] - A[0] - u * d[0]) ** 2 + (l[1] - A[1] - u * d[1]) ** 2 + (l[2] - A[2] - u * d[2]) ** 2 + 0.12 * q; if (off < e) { e = off; t = [t[0], pack(ALL[j]), u * 11 < 1.7 ? 0 : u * 11]; } }
      kept.set(key, t);
    }
    px[i] = B[((y & 3) << 2) | (x & 3)] + 0.5 < t[2] ? t[1] : t[0];
  }
}

/* ---------- the light in each place ---------- */

// sun: which way a shadow lies: dots to the right for each dot of height, and dots towards you (away, if it's less than nought).
// lamps: where the lights are, across, counted from the middle: whoever's in a place like that is lit by the nearest one. near: how far towards you such a shadow falls.
// tint: what everybody's colours are multiplied by. edge, k: the light on their lit side, and how much of it. dark: their shadow on this ground.
// tuck: what stands in front of their feet: [kind, light, middle, dark].
const G = ["grass", "7c9c5c", "567a48", "263d2c"];
const PLACES = {
  arches: { sun: [-0.5, -0.16], tint: [0.94, 0.97, 0.92], edge: "ccd4a0", k: 0.42, dark: "2b1a18", tuck: G },
  barley: { sun: [0.5, -0.16], tint: [1, 1, 0.98], edge: "f4e2ae", k: 0.35, dark: "452b22", tuck: ["grass", "a4ba7a", "7c9c5c", "3a5a38"] },
  hedges: { sun: [0.62, -0.15], tint: [1, 1, 1], edge: "f6ecd0", k: 0.32, dark: "35323f" },
  shore: { sun: [0.66, -0.14], tint: [1, 0.98, 0.98], edge: "f6ecd0", k: 0.35, dark: "8f7a5e", tuck: ["sand", "ead9b4", "d3bd94", "b59c78"] },
  dunes: { sun: [0.34, -0.13], tint: [1.02, 0.98, 0.94], edge: "f6ecd0", k: 0.42, dark: "8f7a5e", tuck: ["sand", "f6ecd0", "ead9b4", "b59c78"] },
  great: { sun: [0.52, 0.12], tint: [0.98, 0.97, 0.98], edge: "f4e2ae", k: 0.32, dark: "35323f" },
  vault: { lamps: [-60, 60, 230], near: 0.13, tint: [0.84, 0.84, 0.92], edge: "d4a24c", k: 0.45, dark: "17131c", tuck: ["dust", "656674", "4b4a58", "35323f"] },
  wall: { lamps: [-240, -120, 0, 120, 240], near: 0.14, tint: [0.84, 0.88, 0.98], edge: "d4a24c", k: 0.42, dark: "17131c" },
  spire: { lamps: [-160, 160], near: 0.12, tint: [0.9, 0.94, 1.02], edge: "a0b0c0", k: 0.45, dark: "1b2433" },
  blue: { lamps: [-160, 215], near: 0.12, tint: [0.74, 0.86, 1.06], edge: "b8cfde", k: 0.55, dark: "18203c", tuck: ["dust", "566680", "3d4b60", "26345c"] },
  roof: { lamps: [-233, 231], near: 0.1, tint: [0.74, 0.82, 1.02], edge: "a0b0c0", k: 0.45, dark: "17131c" },
  "temple-wardens": { lamps: [0], near: 0.16, tint: [0.84, 0.9, 1.04], edge: "86a6c8", k: 0.5, dark: "17131c" },
  "temple-forest": { sun: [0.5, -0.14], tint: [0.82, 0.9, 0.94], edge: "a4ba7a", k: 0.42, dark: "1b2433", tuck: ["grass", "567a48", "3a5a38", "18261f"] },
  "temple-desert": { sun: [0.46, 0.08], tint: [1.02, 0.96, 0.9], edge: "f4e2ae", k: 0.42, dark: "6b5a48", tuck: ["dust", "f6ecd0", "d3bd94", "8f7a5e"] },
  "temple-seaside": { lamps: [0], near: 0.14, tint: [0.82, 0.96, 0.96], edge: "9ec0ac", k: 0.48, dark: "1c3434" },
  "temple-field": { lamps: [0], near: 0.17, tint: [1.02, 0.94, 0.84], edge: "f4e2ae", k: 0.45, dark: "452b22" },
  hill: { lamps: [-78, 76], near: 0.12, tint: [0.74, 0.8, 0.98], edge: "e8c878", k: 0.42, dark: "17131c" },
};
const HOURS = { dawn: [0.98, 0.9, 0.92], sunset: [1.02, 0.86, 0.78], dusk: [0.94, 0.84, 0.86], night: [0.62, 0.7, 0.98], gloom: [0.72, 0.78, 0.98], deep: [0.52, 0.58, 0.9] };
const WET = { rain: [0.82, 0.88, 0.98], fog: [0.95, 0.98, 1.0], snow: [0.94, 0.98, 1.04] };
// The lower the sun the longer the shadows. Under cloud there are none to speak of, only the dark under somebody's feet.
const LONG = { dawn: 2.3, sunset: 2.7, dusk: 2.5, night: 1.2, gloom: 1.4, deep: 1.2 };
const RIM = { sunset: ["e2a48c", 0.6], dusk: ["d8a0a0", 0.5], dawn: ["f0ccc0", 0.45], night: ["86a6c8", 0.5], gloom: ["86a6c8", 0.4], deep: ["587aa8", 0.5] };
const made = new Map();
export function lightOf(name, sky, inside) {
  const s = sky || {}, out = !inside && !s.under, hour = out ? s.hour || "day" : s.dark ? "gloom" : "day", wet = out ? s.weather || "" : "", key = `${name}|${hour}|${wet}`;
  if (!made.has(key)) {
    const p = PLACES[name] || { tint: [1, 1, 1], edge: "f6ecd0", k: 0.3, dark: "35323f" }, H = HOURS[hour] || [1, 1, 1], W = WET[wet] || [1, 1, 1], tint = p.tint.map((v, i) => v * H[i] * W[i]), [edge, k] = RIM[hour] || [p.edge, wet === "rain" || wet === "fog" ? p.k * 0.6 : p.k];
    const cold = ["night", "gloom", "deep"].includes(hour), through = (h, k = 1) => { const c = rgb(h), v = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return near(c.map((n, i) => Math.min(255, (cold ? n + (v - n) * 0.62 : n) * H[i] * W[i] * k))); };
    const long = out ? LONG[hour] || 1 : 1, soft = !!wet && wet !== "wind", sun = p.sun || [0.4, -0.14], low = long > 2 ? 0.6 : 1;
    const way = (side, skew, near) => ({ side, soft, skew: Math.max(-1.35, Math.min(1.35, skew * long)), near: near * low });
    const all = p.lamps && !(out && false) ? null : way(sun[0] < 0 ? -1 : 1, sun[0], sun[1]);
    // Which way the light falls on somebody this many dots to the right of the middle.
    const from = (x) => { if (all) return all; const l = p.lamps.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)), d = x - l; return way(d < 0 ? -1 : 1, Math.max(-0.7, Math.min(0.7, d / 90)), p.near); };
    made.set(key, { from, key, tint, edge: rgb(edge), k, dark: `rgb(${through(p.dark, cold ? 0.5 : 1)})`, tuck: p.tuck ? [p.tuck[0], ...p.tuck.slice(1).map((h) => `rgb(${through(h, cold ? 0.72 : 1)})`)] : null });
  }
  return made.get(key);
}

// The same place with your lantern up: everybody warmer, with gold all down the side it's on.
const held = new Map();
export function byLantern(L) {
  if (!held.has(L.key)) held.set(L.key, { ...L, key: `${L.key}|lantern`, tint: L.tint.map((v, i) => v + ([1.12, 1.02, 0.86][i] - v) * 0.72), edge: rgb("ffd048"), k: 0.62, all: true });
  return held.get(L.key);
}
// Some colours on some drawings are lights themselves, though they aren't one of the bright ones: they stay as they are in the dark.
const OWN = [[/-torch$/, "ffd048 fff4b0 ff9a30 f4e2ae e8c878 d4a24c b57c34 f6ecd0 fbe0c4"], [/tangle$/, "f4e2ae e8c878 d4a24c"]].map(([r, s]) => [r, new Set(s.split(" ").map((h) => pack(rgb(h))))]);
// And a few colours only go halfway into the night: what she has on, and her hair, before she changes (her face stays warm).
const HALF = [[/becalyn$/, "44746a 2c504c 1c3434 6c9c8a f4e2ae dcc096 d4a24c e8c878 a67a50 855a3a 63402c fbe0c4 f0c09c"]].map(([r, s]) => [r, new Set(s.split(" ").map((h) => pack(rgb(h))))]);
const BRIGHT = /cave-wolf|scree|tangle/; // dark ones who'd be lost in the dark: more of the light falls on them

/* ---------- somebody in it ---------- */

const lit = new Map();
let desk = null; // where one frame at a time is worked on
// a: the drawing's own entry (its frames), im: its sheet, fr: which frame's wanted. Gives back a sheet with that one on it as it looks here.
// Only the frames somebody asks for are put through the light: a big sheet takes a tenth of a second.
// side: 1 with the light on their left, -1 on their right.
export function litSheet(a, im, L, neck = null, side = 1, fr = 0) {
  const key = `${a.s}|${L.key}|${neck || ""}|${side}`; let e = lit.get(key);
  if (!e) {
    if (lit.size > 60) lit.clear();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    lit.set(key, e = { c, x: c.getContext("2d"), done: new Set(), to: new Map(), rim: new Map() });
    if (neck) { const [r, g, b] = rgb(neck); for (const [c, d] of [[[217, 89, 76], [r, g, b]], [[168, 58, 66], [r * 0.74, g * 0.68, b * 0.78]]]) e.to.set(pack(c), pack(near(d.map((n, i) => Math.min(255, n * L.tint[i]))))); } // the neckerchief they chose
  }
  const [sx, sy, sw, sh] = a.q[fr], here = sy * 8192 + sx; if (e.done.has(here)) return e.c; e.done.add(here);
  if (!desk || desk.canvas.width < sw || desk.canvas.height < sh) { const c = document.createElement("canvas"); c.width = Math.max(sw, desk ? desk.canvas.width : 0); c.height = Math.max(sh, desk ? desk.canvas.height : 0); desk = c.getContext("2d", { willReadFrequently: true }); }
  desk.clearRect(0, 0, sw, sh); desk.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
  const kept = (OWN.find(([r]) => r.test(a.s)) || [])[1], half = (HALF.find(([r]) => r.test(a.s)) || [])[1], dim = BRIGHT.test(a.s) && L.tint[0] < 0.9, K = L.all ? L.k : BRIGHT.test(a.s) ? Math.min(0.95, L.k + 0.35) : L.k, up = dim ? 1.28 : 1, floor = dim ? 10 : 0;
  const { to, rim } = e, data = desk.getImageData(0, 0, sw, sh), px = new Uint32Array(data.data.buffer), was = px.slice(), W = sw;
  const snap = a.own ? (c3) => c3.map(Math.round) : near; // drawings in the owner's own tones keep them, only the light changes
  const tinted = (v) => { let q = to.get(v); if (q === undefined) { q = GLOW.has(v) || (kept && kept.has(v)) ? v : pack(snap([v & 255, (v >> 8) & 255, (v >> 16) & 255].map((n, i) => Math.min(255, (n + floor) * (half && half.has(v) ? ((v & 255) > 235 && ((v >> 16) & 255) > 150 ? [0.9, 0.86, 0.84][i] : L.tint[i] * 0.4 + 0.58) : L.tint[i]) * up)))); to.set(v, q); } return q; };
  const light = (v) => (v & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + ((v >> 16) & 255) * 0.11;
  const lift = (v) => { let q = rim.get(v); if (q === undefined) { const c$ = [v & 255, (v >> 8) & 255, (v >> 16) & 255]; q = pack(snap(c$.map((n, i) => n + (L.edge[i] - n) * K))); rim.set(v, q); } return q; };
  for (let i = 0, last = 0, now = 0; i < px.length; i += 1) { const v = was[i]; if (v >>> 24) { if (v !== last) { last = v; now = tinted(v); } px[i] = now; } }
  for (let j = 0; j < sh; j += 1) for (let i = 0, p = j * W; i < sw; i += 1, p += 1) {
    if (!(was[p] >>> 24) || (j && was[p - W] >>> 24 && i - side >= 0 && i - side < sw && was[p - side] >>> 24)) continue; // only the outline
    const at = (b0, d) => { const b = b0 * side; return (i + b < 0 || j + d < 0 || i + b >= sw || j + d >= sh ? 0 : was[(j + d) * W + i + b]); }, v = was[p]; if (GLOW.has(v)) continue;
    const L0 = !(at(-1, 0) >>> 24), U0 = !(at(0, -1) >>> 24); if (!(L0 || U0) || !(at(2, 1) >>> 24) || !(at(1, 2) >>> 24) || !(at(3, 2) >>> 24)) continue;
    if (!(U0 && L0) && !(L0 ? at(0, -1) >>> 24 && !(at(-1, 1) >>> 24) && (j & 1) === 0 : !(at(1, -1) >>> 24) && !(at(-1, -1) >>> 24))) continue; // all of a slope, the top of a flat, every other dot of a side
    let inner = at(1, 1); if (light(at(2, 2) || inner) > light(inner)) inner = at(2, 2) || inner;
    if (light(inner) < light(v)) continue; px[p] = lift(tinted(inner));
  }
  e.x.putImageData(data, sx, sy); return e.c;
}
