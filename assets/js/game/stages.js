/*
  The Long Road to Dawnspire: where a fight happens. Every kind of place
  has a view of its own behind it, put together out of the owner's own
  scenes (tools/dawnspire-art/lift/stages.py): the deep wood, the road
  through the fields, the beach by the hut, the library in the tower.
  They're bigger than any screen wants, and a fight cuts its piece out of
  the middle. On the tallest screens the top of it is there twice, the
  second time upside down. The horizon is on row 380 of each (line), and everybody stands 110 rows below it. The sky is left open outdoors. It has a picture for every
  hour, and whatever moves is drawn on top, a few dots at a time.
*/

import { STAGE } from "./backs.js?v=k3";
import { bayer, grain } from "./places.js?v=k3";
import { scene, want as wantLit } from "./lamps.js?v=k3";

// inside: no weather gets in, and the light's painted already. dim: it's dark there anyway. rim: how far over the horizon the sky ends.
export const STAGES = {
  arches: { area: "forest", rim: -2 }, shore: { area: "seaside", life: "bay", rim: -2 }, dunes: { area: "desert", rim: -2 }, barley: { area: "field", rim: -2 }, hedges: { area: "wick", rim: -2 },
  vault: { area: "cellars", inside: true, dim: true }, blue: { area: "cave", inside: true, dim: true }, wall: { area: "cellars", inside: true, dim: true },
  great: { area: "halls", inside: true }, spire: { area: "dawnspire", inside: true, dim: true }, "temple-wardens": { area: "dawnspire", inside: true, dim: true },
  roof: { area: "roof", inside: true, dim: true }, // the top of the tower
  hill: { area: "field", inside: true, dim: true }, // the last fight, on the way home
  // one: the places this one can be, and how often. The run's own word picks, so it's the same all through. fog: the one it always is when there's fog about.
  "temple-forest": { area: "forest", inside: true, dim: true, one: [["forest-lantern", 2], ["forest-mist", 1], ["forest-moon", 1]], fog: "forest-mist" },
  // lit: drawn with no light on it, in layers. lamps.js lights it. (tools/dawnspire-art/places/ingame.py)
  "forest-lantern": { area: "forest", inside: true, dim: true, lit: true }, "forest-mist": { area: "forest", inside: true, dim: true, lit: true }, "forest-moon": { area: "forest", inside: true, dim: true, lit: true },
  "temple-desert": { area: "desert", inside: true, dim: true }, "temple-seaside": { area: "seaside", inside: true, dim: true }, "temple-field": { area: "field", inside: true, dim: true },
};
const WAY = { arches: "arches", shore: "shore", dunes: "dunes", barley: "barley", vault: "vault", cave: "blue", garden: "hedges", great: "great" };
export const BIG = { w: 1280, h: 680, line: 380 };
const pics = new Map();
function want(file) {
  if (!file) return Promise.resolve();
  if (!pics.has(file)) { const im = new Image(), p = { im, ok: false }; im.src = new URL(`../../img/game/${file}.png?v=k3`, import.meta.url).href; p.come = im.decode().then(() => { p.ok = true; }, () => { pics.delete(file); }); pics.set(file, p); }
  return pics.get(file).come;
}
// Which of the skies: by the hour, unless the weather's covered it.
const SKY = { day: "day", dawn: "dawn", sunset: "sunset", dusk: "dusk", night: "night", gloom: "night", deep: "night" };
const above = (now) => { const hour = (now && now.hour) || "day", s = SKY[hour] || "day"; return `sky-${s !== "night" && now && (now.weather === "rain" || now.weather === "fog" || now.weather === "snow") ? "rain" : s}`; };

// By the look of the room first, then the kind of place, then the part of the country.
const HOME = { forest: "arches", seaside: "shore", wreck: "shore", desert: "dunes", field: "barley", halls: "great", cellars: "vault", spire: "spire", dawnspire: "spire", cave: "blue", ruins: "wall", wick: "hedges", roof: "roof" };
const pick = (name, S) => { const o = STAGES[name]; if (!o || !o.one) return name; if (S.fog && o.fog) return o.fog; let h = 2166136261; for (const c of `${S.seed || ""}/${name}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; let n = (h >>> 0) % o.one.reduce((a, [, k]) => a + k, 0); return o.one.find(([, k]) => (n -= k) < 0)[0]; };
const LOOKS = { halls: "great", dawnspire: "spire", spire: "spire", cave: "blue", ruins: "wall", cellars: "vault" };
STAGE.of = (area, sky) => {
  const S = sky || {}, way = WAY[S.way];
  if (STAGES[S.look] || LOOKS[S.look]) return STAGES[S.look] ? pick(S.look, S) : LOOKS[S.look];
  return way && STAGES[way].area === area ? way : HOME[area] || null;
};
STAGE.want = (area, sky) => { const n = STAGE.of(area, sky); return STAGES[n] && STAGES[n].lit ? wantLit(n) : STAGES[n] ? Promise.all([want(`stage-${n}`), STAGES[n].inside ? null : want(above(sky))]) : Promise.resolve(); };
STAGE.info = (name) => STAGES[name];
STAGE.scene = scene;
// The view onto a sheet: its sky first, then itself. No if the picture isn't here (backs.js has a plainer one).
STAGE.paint = (s, name, f, now) => {
  const p = pics.get(`stage-${name}`), S = STAGES[name], { w, h } = s; if (!p || !p.ok) return false;
  const sheet = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d", { willReadFrequently: true }); };
  // The picture in the middle, and itself again to the sides, turned round.
  const lay = (x, im, top) => { const at = Math.round((w - BIG.w) / 2); if (at > 0) { x.save(); x.scale(-1, 1); x.drawImage(im, -at, top); x.drawImage(im, -at - BIG.w * 2, top); x.restore(); } x.drawImage(im, at, top); if (top > 0) { x.save(); x.scale(1, -1); x.drawImage(x.canvas, 0, top, w, top, 0, -top, w, top); x.restore(); } };
  const bits = (x) => new Uint32Array(x.getImageData(0, 0, w, h).data.buffer);
  if (!S.inside) {
    const up = pics.get(above(now)), end = f - (S.rim || 0);
    if (up && up.ok) { const x = sheet(); lay(x, up.im, end - up.im.height); s.px.set(bits(x).subarray(0, w * Math.min(h, Math.max(0, end))), 0); } else STAGE.sky(s, end, "qrst", undefined);
    s.air = new Uint8Array(w * h).fill(1);
  }
  const x = sheet(); lay(x, p.im, f - BIG.line);
  const from = bits(x); for (let i = 0; i < from.length; i += 1) if (from[i] >>> 24) { s.px[i] = from[i]; if (s.air) s.air[i] = 0; }
  if (s.air && now && ["deep", "gloom"].includes(now.hour)) for (let i = 0; i < s.px.length; i += 1) if (s.air[i]) { const c = s.px[i]; s.px[i] = ((255 << 24) | (Math.round(((c >> 16) & 255) * 0.86) << 16) | (Math.round(((c >> 8) & 255) * 0.78) << 8) | Math.round((c & 255) * 0.76)) >>> 0; }
  return true;
};

/* ---------- what moves ---------- */

const R = (i, k = 1) => grain(i, k, 77), wrap = (v, n) => ((v % n) + n) % n;
// A few pictures of one thing, made the first time it's seen.
const reels = new Map();
function reel(key, n, w, h, dot) {
  if (!reels.has(key)) reels.set(key, Array.from({ length: n }, (_, i) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); for (let b = 0; b < h; b += 1) for (let a = 0; a < w; a += 1) { const q = dot(a, b, i); if (q) { x.fillStyle = q; x.fillRect(a, b, 1, 1); } } return c; }));
  return reels.get(key);
}
const flames = () => reel("flame", 8, 17, 26, (a, b, i) => { const p = (i / 8) * Math.PI * 2, y = 23 - b, k = y / 22, u = a - 8 - Math.sin(p + y * 0.42) * k * 2.6, r = 6.6 * Math.sin(Math.min(1, (y + 4) / 9) * 1.57) * (1 - Math.max(0, y - 4) / (17 + Math.sin(p * 2) * 2.4)), d = Math.abs(u) / Math.max(0.1, r); return r < 0.4 || d > 1 ? null : d < 0.34 && k < 0.3 ? "#fffcdc" : d < 0.6 && k < 0.46 ? "#fce484" : d < 0.82 && k < 0.7 ? "#fc9c3c" : "#e85c2c"; });
const sails = () => reel("sails", 12, 65, 65, (a, b, i) => { for (let q = 0; q < 4; q += 1) { const t = ((i / 12 + q) * Math.PI) / 2, c = Math.cos(t), z = Math.sin(t), X = a - 32, Y = b - 32, u = X * c + Y * z, v = -X * z + Y * c; if (u > 0 && u < 31 && Math.abs(v) < 0.9) return "#5c3c34"; if (u > 5 && u < 30 && v >= 0 && v < 6) return Math.floor(u) % 5 === 0 || v > 5 ? "#c8a878" : "#fcf4dc"; } return Math.hypot(a - 32, b - 32) < 2.4 ? "#4c3440" : null; });
const FISH = ["..kkkk....", ".kaaaakk.k", "kaeaaaaaka", "kaaaaabbab", ".kbbbbkk.k", "..kkkk...."], TINT = [["#fc9c5c", "#d8603c"], ["#fce07c", "#d89c3c"], ["#f47c8c", "#b84468"], ["#dcf4fc", "#7cbcd8"]];
const fish = (c, flip) => reel(`fish${c}${flip}`, 1, 10, 6, (a, b) => { const k = FISH[b][flip ? 9 - a : a]; return { a: TINT[c][0], b: TINT[c][1], k: "#14284c", e: "#10183c" }[k] || null; });
const heart = () => reel("heart", 8, 84, 84, (a, b, i) => { const X = a - 41.5, Y = b - 41.5, r = Math.hypot(X, Y), p = (i / 8) * 40; if (r > 39 || r < 14) return null; const t = Math.atan2(Y, X), spoke = Math.abs(((t + Math.PI * 2 + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) * r; if (spoke < 3.2) return null; const d = Math.min(Math.abs(r - p), Math.abs(r - p + 40)); return (1 - d / 9) * 16 > bayer(a, b) + 0.5 ? (d < 3 ? "#e0f8ff" : "#6cc4fc") : null; });
const WICKS = [[573, 188], [563, 188], [608, 195], [32, 186], [30, 193], [278, 193], [105, 190], [464, 193], [363, 185], [552, 189], [599, 191], [216, 187], [126, 191], [133, 185], [194, 185], [22, 190], [504, 196], [409, 193], [588, 187], [139, 194], [295, 188], [419, 190], [292, 184], [515, 195], [539, 185], [39, 193], [328, 195], [484, 191], [280, 189], [217, 194], [446, 188], [120, 193], [16, 184], [477, 187], [89, 191], [350, 187], [180, 195], [14, 186], [602, 187], [608, 192], [139, 192], [25, 190], [553, 190], [42, 188]];
// D.p(x, y, colour, wide, tall) and D.pic(canvas, x, y), both in the big picture's own dots.
const drops = (D, t, x, w, y0, y1, n, cols, fast) => { for (let i = 0; i < n; i += 1) D.p(x - w + R(i, 2) * (w * 2 - 1), y0 + wrap(R(i) * (y1 - y0) + t * fast * (0.7 + R(i, 3) * 0.6), y1 - y0), cols[i % cols.length], 1, 3 + (i % 4)); };
const splash = (D, t, x, w, y) => { for (let i = 0; i < 7; i += 1) D.p(x - w + R(i + Math.floor(t * 8) * 7) * w * 2, y - R(i + Math.floor(t * 8) * 7, 5) * 4, "#f4ffff", i % 3 ? 1 : 2); };
const glitter = (D, t, n, x0, x1, y0, y1, c) => { for (let i = 0; i < n; i += 1) { const a = Math.sin(t * (1 + R(i, 6)) + i * 2.4); if (a > 0.3) D.p(x0 + R(i, 7) * (x1 - x0) + Math.sin(t * 0.5 + i) * 3, y0 + R(i, 8) * (y1 - y0), c, a > 0.75 ? 4 : 2); } };
const wick = (D, t, x, y, i, [a, b] = ["#fcac3c", "#fffce0"]) => { const k = Math.floor(t * 7 + i * 1.7) % 4, s = [0, 1, 0, -1][k]; D.p(x - 1, y - 2, a, 3, 2); D.p(x, y - 2, b, 1, 2); D.p(x + (k === 1 ? s : 0), y - 4, a, 1, 2); };
const MILL = [326, 123];
const MOVES = {
  shore(D, t, day) { glitter(D, t, 46, 800, 1280, 384, 432, day ? "#b8cfde" : "#587aa8"); glitter(D, t, 14, 850, 1000, 500, 600, day ? "#b8cfde" : "#587aa8"); },
};
STAGE.moves = (put, ctx, name, t, w, f, day) => {
  const ox = Math.round((w - BIG.w) / 2), oy = f - BIG.line, D = { p: (x, y, c, a = 1, b = 1) => { x = Math.round(x) + ox; if (x + a < 0 || x >= w) return; ctx.fillStyle = c; put(x, Math.round(y) + oy, a, b); } };
  if (MOVES[name]) MOVES[name](D, t, day);
};
