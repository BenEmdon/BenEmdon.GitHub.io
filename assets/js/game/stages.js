/*
  The Long Road to Dawnspire: where a fight happens. Every kind of place
  has a view of its own behind it: the deep wood, the farm and its mill,
  the hall's windows, the inside of the sea. They're painted beforehand in
  the map's dots (tools/dawnspire-art/vista), bigger than any screen
  wants, and a fight cuts its piece out of the middle. The sky is left
  open in them, so the hour and the weather can be put in behind, and
  whatever moves is drawn on top, a few dots at a time.
*/

import { STAGE } from "./backs.js?v=k3";
import { bayer, grain } from "./places.js?v=k3";

// inside: no weather gets in. dim: painted dark already. rim: how far over the ground the sky stops. fires: where a bowl of fire stands. sky: colours of its own by day.
export const STAGES = {
  arches: { area: "forest", light: "leaves" }, shore: { area: "seaside", life: "bay", rim: 52 }, dunes: { area: "desert", rim: 8, sky: ["y1", "y2", "y3", "y4", "y5"], sun: [262, 104] }, barley: { area: "field", rim: 38 }, hedges: { area: "wick", rim: 36 },
  vault: { area: "cellars", inside: true }, blue: { area: "cave", inside: true, dim: true }, wall: { area: "cellars", inside: true, dim: true },
  great: { area: "halls", inside: true, window: true, light: "sides" }, spire: { area: "dawnspire", inside: true }, "temple-wardens": { area: "dawnspire", inside: true },
  hill: { edge: [110, 130], area: "field", inside: true, dim: true }, // the last fight, on the way home
  "temple-forest": { area: "forest", inside: true, window: true, fires: [[262, 175], [378, 175]] }, "temple-desert": { area: "desert", inside: true, fires: [[296, 175], [350, 175]] }, "temple-seaside": { area: "seaside", inside: true }, "temple-field": { area: "field", inside: true, fires: [[274, 178], [366, 178]] },
};
const WAY = { arches: "arches", shore: "shore", dunes: "dunes", barley: "barley", vault: "vault", cave: "blue", garden: "hedges", great: "great" };
export const BIG = { w: 640, h: 340, line: 190 };
const pics = new Map();
function want(name) {
  if (!STAGES[name]) return Promise.resolve();
  if (!pics.has(name)) { const im = new Image(), p = { im, ok: false }; im.src = new URL(`../../img/game/stage-${name}.png`, import.meta.url).href; p.come = im.decode().then(() => { p.ok = true; }, () => { pics.delete(name); }); pics.set(name, p); }
  return pics.get(name).come;
}

// Light through leaves: whole dots in the map's own checker, never a haze.
const mix = (c, to, k) => { let o = 0xff000000; for (const b of [0, 8, 16]) o |= Math.round(((c >> b) & 255) * (1 - k) + ((to >> b) & 255) * k) << b; return o >>> 0; };
const SUN = 0x9cf4ff, MOON = 0xf0c4a0, SHADE = 0x4a3214;
function leaves(px, w, h, f, night) {
  const beams = [[0.1, 26, 0.62], [0.34, 13, 0.45], [0.62, 34, 0.7], [0.9, 16, 0.5]];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, b = (bayer(x, y) + 0.5) / 16;
    const u = x - y * 0.62, down = Math.min(1, y / (f * 0.5)) * Math.min(1, (h * 0.98 - y) / (h * 0.36));
    let v = 0; for (const [at, wide, k] of beams) { const d = Math.abs(((u - at * w * 1.4 + w * 2.1) % (w * 1.4)) - w * 0.7); if (d < wide / 2) v = Math.max(v, k * Math.min(1, (wide / 2 - d) / 4)); }
    if (v * down > b) px[i] = mix(px[i], night ? MOON : SUN, night ? 0.2 : 0.26);
    // It closes in at the bottom corners.
    const e = Math.max(0, (y - f) / (h - f) - 0.55) * (Math.abs(x / w - 0.5) * 2) ** 2 * 1.3; if (e > b) px[i] = mix(px[i], SHADE, 0.42);
  }
}
// The hall's windows throw their shapes on the floor, one long piece of sun each.
function sides(px, w, h, f, night) {
  const x0 = Math.round((w - BIG.w) / 2);
  for (let y = Math.max(0, f - 60); y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, b = (bayer(x, y) + 0.5) / 16, u = x - x0 - (y - f + 60) * 0.62, d = Math.abs(((u - 60 + 1300) % 130) - 65), v = 65 - d < 17 ? Math.min(1, (17 - 65 + d) / 4) * (y > f + 2 ? 0.7 : 0.3) * Math.min(1, (h - y) / 40) : 0;
    if (v > b) px[i] = mix(px[i], night ? MOON : SUN, night ? 0.2 : 0.28);
  }
}
const LIGHT = { leaves, sides };

// By the look of the room first, then the kind of place, then the part of the country.
const HOME = { forest: "arches", seaside: "shore", wreck: "shore", desert: "dunes", field: "barley", halls: "great", cellars: "vault", spire: "spire", dawnspire: "spire", cave: "blue", ruins: "wall", wick: "hedges" };
const LOOKS = { halls: "great", dawnspire: "spire", spire: "spire", cave: "blue", ruins: "wall", cellars: "vault" };
STAGE.of = (area, sky) => {
  const S = sky || {}, way = WAY[S.way];
  if (STAGES[S.look] || LOOKS[S.look]) return STAGES[S.look] ? S.look : LOOKS[S.look];
  return way && STAGES[way].area === area ? way : HOME[area] || null;
};
STAGE.want = (area, sky) => want(STAGE.of(area, sky));
STAGE.info = (name) => STAGES[name];
// One moon's enough. Past the sides, the sky's made of the last bit of each side of the picture, there and back.
function edges(x, im, [l, r], at, top, f) {
  const high = Math.min(BIG.line, f - top) - 1;
  for (const [n, from, go] of [[l, 0, -1], [r, BIG.w - r, 1]]) for (let k = 0; k * n < at; k += 1) {
    const X = go < 0 ? at - (k + 1) * n : at + BIG.w + k * n, turned = k % 2 === 0;
    x.save(); if (turned) { x.translate(X * 2 + n, 0); x.scale(-1, 1); } x.clearRect(X, Math.max(0, top), n, high + Math.min(0, top)); x.drawImage(im, from, 0, n, high, X, top, n, high); x.restore();
  }
}
// From a step back there's more sky than the picture has. Its top row goes on up, and the picture comes out of that in dots.
function higher(x, w, top) {
  const deep = 34, I = x.getImageData(0, top, w, deep), d = new Uint32Array(I.data.buffer), n = new Map();
  for (let i = 0; i < w * 2; i += 1) if (d[i] >>> 24) n.set(d[i], (n.get(d[i]) || 0) + 1);
  if (!n.size) return; // cut out against the sky, which goes up by itself
  const [c, many] = [...n].sort((a, b) => b[1] - a[1])[0]; if (many < w * 0.3) return;
  x.fillStyle = `rgb(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255})`; x.fillRect(0, 0, w, top);
  for (let j = 0; j < deep; j += 1) for (let i = 0; i < w; i += 1) if (bayer(i, j) + 0.5 > (j / deep) * 16) d[j * w + i] = c;
  x.putImageData(I, 0, top);
}
// The view onto a sheet: its sky first, then itself. No if the picture isn't here (backs.js has a plainer one).
STAGE.paint = (s, name, f, now, hour) => {
  const p = pics.get(name), S = STAGES[name], { w, h } = s; if (!p || !p.ok) return false;
  if (!S.inside || S.window) STAGE.sky(s, S.inside ? 110 : f - (S.rim || 0), S.sky || "qrst", S.window ? { hour: hour || "day", weather: "" } : undefined, S.sun && [Math.round((w - BIG.w) / 2) + S.sun[0], f - BIG.line + S.sun[1]]);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }), at = Math.round((w - BIG.w) / 2), top = f - BIG.line;
  if (at > 0) { x.save(); x.scale(-1, 1); x.drawImage(p.im, -at, top); x.drawImage(p.im, -at - BIG.w * 2, top); x.restore(); if (S.edge) edges(x, p.im, S.edge, at, top, f); }
  x.drawImage(p.im, at, top);
  if (top > 0) higher(x, w, top);
  const from = new Uint32Array(x.getImageData(0, 0, w, h).data.buffer); for (let i = 0; i < from.length; i += 1) if (from[i] >>> 24) s.px[i] = from[i];
  const night = ["night", "gloom", "deep"].includes(S.inside ? hour : now && now.hour);
  s.after = S.light && (S.inside || !now || !now.weather) ? () => LIGHT[S.light](s.px, w, h, f, night) : null;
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
  hill(D, t) { for (let i = 0; i < 30; i += 1) { const a = Math.sin(t * 1.6 + i * 2.2), x = R(i, 3) * 640, y = R(i, 4) * 70; if (a > 0.75 && Math.hypot(x - 374, y - 114) > 100) D.p(x, y, "#ffffff"); } const k = Math.sin(t * 2.4); D.p(244, 121, k > 0 ? "#ffffff" : "#fce8a0", 4, 2); for (let i = 0; i < 26; i += 1) { const u = (t * 0.05 + R(i, 6)) % 1; D.p(200 + R(i, 7) * 260 + Math.sin(u * 14 + i) * 8, 214 - u * 150, i % 3 ? "#0a0618" : "#fc9c78", u < 0.4 ? 2 : 1); } },
  barley(D, t) { D.pic(sails()[11 - (Math.floor(t * 5) % 12)], MILL[0] - 32, MILL[1] - 32); },
  shore(D, t, day) { glitter(D, t, 60, 0, 640, 142, 184, day ? "#f4ffff" : "#a8bcf0"); },
  hedges(D, t) { for (const x of [246, 456]) { splash(D, t, x, 22, 196); for (let i = 0; i < 8; i += 1) { const u = (t * 0.9 + i / 8) % 1, q = i % 2 ? 1 : -1; D.p(x + q * u * 17, 158 - Math.sin(u * 2.6) * 7 + u * u * 34, "#e8fcff"); } } },
  spire(D, t) { for (const [i, x] of [140, 275, 365, 500].entries()) wick(D, t, x, 155, i, ["#6c8cfc", "#e4f0ff"]); for (let i = 0; i < 26; i += 1) { const x = 26 + R(i, 3) * 588, a = Math.sin(t * 1.7 + i * 2.2); if (a > 0.7 && Math.abs(((x - 50) % 90) - 45) > 22 && Math.hypot(x - 302, 60) > 70) D.p(x, 40 + R(i, 4) * 60, "#ffffff"); } },
  vault(D, t) { glitter(D, t, 40, 0, 640, 172, 192, "#3c80a0"); for (const [i, x] of [96, 208, 320, 432, 544].entries()) { for (let k = 0; k < 6; k += 1) D.p(x - 5 + Math.sin(t * 2.2 + k * 1.9 + i) * 3, 172 + k * 4, "#fce08c", 5 + (k % 3)); } },
  blue(D, t) { drops(D, t, 262, 9, 0, 184, 26, ["#f4ffff", "#9cdcf4", "#e4fcff"], 130); drops(D, t, 404, 14, 0, 184, 40, ["#f4ffff", "#9cdcf4", "#e4fcff"], 150); splash(D, t, 262, 14, 184); splash(D, t, 404, 20, 184); glitter(D, t, 34, 60, 600, 184, 196, "#dcfcff"); for (const [i, [x, y]] of [[212, 170], [226, 184], [442, 164], [458, 180], [96, 164], [560, 160]].entries()) { const a = Math.sin(t * 1.6 + i * 2.1); if (a > 0.72) { D.p(x, y, "#ffffff"); if (a > 0.86) { D.p(x - 1, y, "#ffffff", 3); D.p(x, y - 1, "#ffffff", 1, 3); } } } for (let i = 0; i < 4; i += 1) { const u = (t * 0.5 + R(i) * 3) % 3; if (u < 0.75) D.p(180 + R(i, 7) * 280, 90 + u * u * 190, "#d1f8ff", 1, 2); } },
  wall(D, t) { for (let i = 0; i < 26; i += 1) { const y = wrap(R(i, 2) * 200 + t * (4 + R(i, 3) * 5), 200), a = Math.sin(t + i * 1.7); if (a > -0.2) D.p(270 + y * 0.1 + (R(i) - 0.5) * (30 + y * 0.3) + Math.sin(t * 0.6 + i) * 3, y, a > 0.6 ? "#f4f8ff" : "#a8b8ec"); } },
  "temple-forest"(D, t) { for (let i = 0; i < 9; i += 1) { const u = (t * 0.06 + R(i)) % 1; D.p(230 + R(i, 3) * 190 + Math.sin(u * 20 + i) * 9, 60 + u * 150, i % 2 ? "#a8dc78" : "#72b860", 2); } },
  "temple-desert"(D, t) { for (const x of [76, 564, 262]) { drops(D, t, x + 0.5, 3, 0, x === 262 ? 172 : 172, 16, ["#fff4cc", "#dca468", "#fce4a8"], 110); splash(D, t, x, 5, 175); } },
  "temple-seaside"(D, t) {
    for (const x of [60, 136, 204, 436, 504, 580]) { drops(D, t, x, 3, 150, 186, 7, ["#ffffff", "#84d8dc"], 70); splash(D, t, x, 7, 187); } glitter(D, t, 40, 0, 640, 180, 196, "#d4f8f4");
    for (const [n, [cx, cy, r, k]] of [[320, 104, 54, 6], [168, 106, 30, 2], [472, 106, 30, 2], [34, 106, 30, 2], [606, 106, 30, 2]].entries()) {
      for (let i = 0; i < k; i += 1) { const y = cy - r * 0.62 + ((i + R(i, n + 20) * 0.6) / k) * r * 1.2, half = Math.sqrt(Math.max(0, r * r - (Math.abs(y - cy) + 4) ** 2)) - 7, u = wrap(t * (0.045 + R(i, n + 30) * 0.05) + R(i, n + 40), 1) * 2, back = u > 1, x = cx - half + (back ? 2 - u : u) * half * 2; if (half > 6) D.pic(fish((i + n) % 4, !back)[0], x - 5, y - 3 + Math.sin(t * 1.3 + i * 2) * 2); }
      for (let i = 0; i < k + 1; i += 1) { const u = (t * 0.16 + R(i, n + 50)) % 1, x = cx + (R(i, n + 60) - 0.5) * r + Math.sin(u * 16 + i) * 2, y = cy + r * 0.7 - u * r * 1.4; D.p(x, y - 1, "#d4fcfc", 2); D.p(x - 1, y, "#d4fcfc"); D.p(x + 2, y, "#d4fcfc"); D.p(x, y + 1, "#d4fcfc", 2); }
    }
  },
  "temple-field"(D, t) { WICKS.forEach(([x, y], i) => wick(D, t, x, y, i)); },
  "temple-wardens"(D, t) {
    D.pic(heart()[Math.floor(t * 5) % 8], 278.5, 64.5);
    const run = (x0, y0, x1, y1, o) => { const n = Math.abs(x1 - x0) + Math.abs(y1 - y0), k = wrap(t * 46 + o, 74); for (let d = k; d < n; d += 74) D.p(x0 + Math.sign(x1 - x0) * d - 1, y0 + Math.sign(y1 - y0) * d - 1, "#f4fcff", x1 === x0 ? 3 : 7, x1 === x0 ? 7 : 3); };
    run(320, 176, 190, 176, 0); run(320, 176, 450, 176, 0); run(190, 176, 190, 40, 74 - (130 % 74)); run(450, 176, 450, 40, 74 - (130 % 74)); run(130, 130, 130, 30, 20); run(512, 130, 512, 30, 20);
    const e = Math.sin(t * 0.7); if (e > 0.93) for (const x of [476, 482]) D.p(x, 125, "#fc5c3c", 3); // one of them isn't quite finished
  },
};
STAGE.moves = (ctx, name, t, w, f, day) => {
  const S = STAGES[name], ox = Math.round((w - BIG.w) / 2), oy = f - BIG.line, D = { p: (x, y, c, a = 1, b = 1) => { x = Math.round(x) + ox; if (x + a < 0 || x >= w) return; ctx.fillStyle = c; ctx.fillRect(x, Math.round(y) + oy, a, b); }, pic: (c, x, y) => { x = Math.round(x) + ox; if (x + c.width > 0 && x < w) ctx.drawImage(c, x, Math.round(y) + oy); } };
  if (MOVES[name]) MOVES[name](D, t, day);
  for (const [i, [x, y]] of (S.fires || []).entries()) { D.pic(flames()[(Math.floor(t * 11) + i * 3) % 8], x - 8, y - 23); for (let k = 0; k < 4; k += 1) { const u = (t * 0.6 + k / 4 + i * 0.13) % 1; if (u < 0.85) D.p(x + Math.sin(u * 7 + k * 2) * 5, y - 18 - u * 34, u < 0.4 ? "#fce484" : "#fc9c3c"); } }
};
