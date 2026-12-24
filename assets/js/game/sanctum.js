/*
  The Long Road to Dawnspire: what's grown over the temples, and what they
  were built with. Each area's is its own: roots and ivy and stone that
  looks back at you in the forest, sand and sun discs in the desert, coral
  and shells by the sea, straw and shields under the hill.

  All of it's laid once for a room and kept. Nothing here is in your way:
  it's on the walls, or it's flat, or it's a pillar the map already had.
*/
import { spare } from "./slack.js?v=k3";
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const kept = new Map();
const once = (key, f) => { if (!kept.has(key)) { spare(); if (kept.size > 64) kept.delete(kept.keys().next().value); kept.set(key, f()); } return kept.get(key); };
export const isTemple = (look) => String(look).startsWith("temple-");

// Slabs up the middle: a pale face, a lit top edge, a shade, the joint, and what's cut into some of them.
const WAY = {
  "temple-forest": { slab: ["#b4c49c", "#a0b48c", "#d0dcb0"], shade: "#6c8468", joint: "#3c6444", cut: "#7c9870" },
  "temple-desert": { slab: ["#f4dca8", "#ecd09c", "#fff0c4"], shade: "#b88850", joint: "#9c6840", cut: "#d88c48" },
  "temple-seaside": { slab: ["#e4e8dc", "#d0dcd4", "#fcfcec"], shade: "#7ca0ac", joint: "#4c7c94", cut: "#e08c7c" },
  "temple-wardens": { slab: ["#8492a4", "#748294", "#a4b4c4"], shade: "#4c586c", joint: "#2c3648", cut: "#58b4e8" },
  "temple-field": { slab: ["#ecd898", "#dcc484", "#fcf0b8"], shade: "#a07c3c", joint: "#74542c", cut: "#b4503c" },
};
// What's cut into every fourth one, 11 across.
const CUT = {
  "temple-forest": [".....c.....", "....c.c....", "...c.c.c...", "..c..c..c..", "..c.ccc.c..", "...c.c.c...", "....ccc....", ".....c....."],
  "temple-desert": [".....c.....", ".c...c...c.", "..c.ccc.c..", "...c...c...", "cc.c...c.cc", "...c...c...", "..c.ccc.c..", ".c...c...c.", ".....c....."],
  "temple-seaside": ["....ccc....", "..cc.c.cc..", ".c.c.c.c.c.", ".c.c.c.c.c.", "..c.ccc.c..", "...c.c.c...", "....ccc....", "...ccccc..."],
  "temple-wardens": ["...ccccc...", "...c...c...", "cccc...cccc", "c....c....c", "cccc...cccc", "...c...c...", "...ccccc..."],
  "temple-field": ["c....c....c", "cc..c.c..cc", "c.cc...cc.c", "c.........c", "c.c..c..c.c", "ccccccccccc", ".ccccccccc."],
};
const cuts = (x, look, a, b, k) => CUT[look].forEach((r, j) => [...r].forEach((q, i) => { if (q === "c") { x.fillStyle = k; x.fillRect(a + i, b + j, 1, 1); } }));

function way(x, look, left, top, end) {
  const W = WAY[look], w = T * 2;
  for (let y = end - 16, n = 0; y > top - 16; y -= 16, n += 1) {
    const whole = n % 4 === 2, parts = whole ? [[0, w]] : n % 2 ? [[0, 12], [12, w - 12]] : [[0, 20], [20, w - 20]];
    for (const [q, m] of parts) for (let j = 0; j < 16; j += 1) for (let i = 0; i < m; i += 1) {
      const yy = y + j; if (yy < top || yy >= end) continue;
      const rim = i === 0 || j === 0 || i === m - 1 || j === 15, corner = (i < 2 || i > m - 3) && (j < 2 || j > 14);
      const v = 0.72 - j / 40 - Math.abs(q + i - 16) / 60 + (grain(n, q, 9) - 0.5) * 0.4;
      x.fillStyle = rim || corner ? W.joint : j === 1 ? W.slab[2] : j === 14 ? W.shade : v * 16 > bayer(q + i, yy) ? W.slab[0] : W.slab[1];
      x.fillRect(left + q + i, yy, 1, 1);
    }
    if (whole && y >= top) cuts(x, look, left + 11, y + 4, W.cut);
  }
}

// A handful of leaves, darker underneath.
function leaves(x, cx, cy, r, K, seed, flat = 0.75) {
  const n = Math.round(r * r * 0.5);
  for (const pass of [0, 1, 2]) for (let i = 0; i < n >> (pass ? 1 : 0); i += 1) {
    const u = grain(i, seed, 31 + pass) * Math.PI * 2, d = Math.sqrt(grain(seed, i, 41 + pass)) * r * (1 - pass * 0.16);
    const a = Math.round(cx + Math.cos(u) * d), b = Math.round(cy + Math.sin(u) * d * flat - pass * 1.6);
    x.fillStyle = K[pass]; x.fillRect(a - 1, b, 3, 2); if (pass === 0) x.fillRect(a, b + 1, 2, 2);
  }
}
// A root let down from somewhere, thinner as it goes.
function root(x, a, b, long, fat, K, seed) {
  let cx = a;
  for (let j = 0; j < long; j += 1) {
    const w = Math.max(1, Math.round(fat * (1 - j / long))); cx += (grain(j >> 2, seed, 51) - 0.5) * 1.3 + Math.sin(j / 7 + seed) * 0.35;
    const p = Math.round(cx); x.fillStyle = K[0]; x.fillRect(p - 1, b + j, w + 2, 1); x.fillStyle = K[1]; x.fillRect(p, b + j, w, 1); if (w > 1) { x.fillStyle = K[2]; x.fillRect(p, b + j, 1, 1); }
  }
  return cx;
}
// Colour that thins out into the floor, dot by dot, the way the light does.
function creep(x, room, fall, k, thick) {
  const { a, b, c, d } = room; x.fillStyle = k;
  for (let y = b; y < d; y += 1) for (let i = 0; i < 46; i += 1) for (const right of [0, 1]) {
    const r = Math.floor(y / 11), u = (y % 11) / 11, g = grain(r, right, 61) * (1 - u) + grain(r + 1, right, 61) * u, deep = thick * (0.25 + g * 1.1) + Math.max(0, 1 - (d - y) / 60) * thick * 0.6;
    if (i < deep && (1 - i / deep) * fall * 16 > bayer(i, y)) x.fillRect(right ? c - 1 - i : a + i, y, 1, 1);
  }
}

const IVY = ["#23483a", "#3f7c48", "#84bc5c"], ROOT = ["#2c241c", "#6c5438", "#a4845c"];
// Where a Warden stands: eight flat sides, and a ring of light in it.
function plate(x, cx, cy) {
  for (let j = -11; j <= 11; j += 1) for (let i = -17; i <= 17; i += 1) { const r = Math.max(Math.abs(i) / 17, Math.abs(j) / 11, (Math.abs(i) / 17 + Math.abs(j) / 11) / 1.42); if (r > 1) continue; x.fillStyle = r > 0.92 ? "#101828" : r > 0.8 ? "#7890a8" : r > 0.62 ? "#26324a" : r > 0.5 ? "#3c9cdc" : (0.6 - (i + j) / 50) * 16 > bayer(i + 20, j + 20) ? "#5c7088" : "#44566e"; x.fillRect(cx + i, cy + j, 1, 1); }
}
// From under each one, square across to the way up, and on to the door. In squares of the map.
function lines(p) {
  const main = p.exits[0]; if (!main) return [];
  const m = main.x + ((main.w || 1) - 1) / 2;
  return p.foes.filter((f) => f.still).map((f) => { const [x, y] = f.home, q = m + (x < m ? -1.45 : 1.45); return [[x, y], [q, y], [q, 1.6]]; }).filter((L) => L[0][1] > 2);
}
// The light going along them, a beat at a time. Whoever draws the dark wants to know where it is.
export function beats(p, tick) {
  if (p.look !== "temple-wardens") return [];
  return lines(p).map((L, n) => {
    const long = L.slice(1).map(([x, y], i) => Math.abs(x - L[i][0]) + Math.abs(y - L[i][1])), all = long[0] + long[1], u = ((tick / 13 + n * 5) % (all + 7));
    if (u > all) return null;
    return u < long[0] ? [L[0][0] + Math.sign(L[1][0] - L[0][0]) * u, L[0][1], true] : [L[1][0], L[1][1] - (u - long[0]), false];
  }).filter(Boolean);
}
export function pulse(ctx, p, tick, { PX, PY }) {
  const at = (q, d) => Math.round((q + d + 0.5) * T);
  for (const [x, y, flat] of beats(p, tick)) { const [a, b] = [at(x, PX), at(y, PY)]; ctx.fillStyle = "#5cc4ff"; if (flat) ctx.fillRect(a - 7, b - 1, 14, 2); else ctx.fillRect(a - 1, b - 7, 2, 14); ctx.fillStyle = "#e4faff"; if (flat) ctx.fillRect(a - 3, b - 1, 6, 2); else ctx.fillRect(a - 1, b - 3, 2, 6); }
  const on = 0.35 + 0.35 * Math.sin(tick / 22);
  ctx.globalAlpha = on; ctx.fillStyle = "#9ce4ff"; for (const f of p.foes) if (f.still) { const [a, b] = [at(f.home[0], PX), at(f.home[1], PY)]; ctx.fillRect(a - 9, b - 1, 1, 3); ctx.fillRect(a + 9, b - 1, 1, 3); ctx.fillRect(a - 5, b - 6, 11, 1); ctx.fillRect(a - 5, b + 6, 11, 1); } ctx.globalAlpha = 1;
}

// Behind the walls the whole tower's going round. Wheels, one driving the next.
const COG = ["#0a0f1c", "#1c273c", "#2c3a54", "#425672", "#62809c"];
const cog = (r, n, k) => once(`cog${r},${n},${k}`, () => {
  const R = r + 5, c = make(R * 2 + 1, R * 2 + 1), x = c.getContext("2d"), turn = (k / 6) * (Math.PI * 2 / n), img = x.createImageData(R * 2 + 1, R * 2 + 1), D = new Uint32Array(img.data.buffer), K = COG.concat("#2c78b4", "#9ce4ff").map((q) => { const v = parseInt(q.slice(1), 16); return ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0; });
  const is = (i, j) => { const d = Math.hypot(i, j); if (d > R - 0.5) return 0; const t = (Math.atan2(j, i) + turn) / (Math.PI * 2), tooth = ((t * n) % 1 + 1) % 1; if (d > r) return tooth < 0.5 ? 1 : 0; if (d > r * 0.72 || d < r * 0.3) return 1; const arm = ((t * 5) % 1 + 1) % 1; return Math.abs(arm - 0.5) * d * 1.256 < r * 0.09 + 1 ? 1 : 0; };
  const S = R * 2 + 5, M = new Uint8Array(S * S), on = (i, j) => M[(j + R + 2) * S + i + R + 2]; for (let j = -R; j <= R; j += 1) for (let i = -R; i <= R; i += 1) M[(j + R + 2) * S + i + R + 2] = is(i, j);
  for (let j = -R; j <= R; j += 1) for (let i = -R; i <= R; i += 1) {
    if (!on(i, j)) continue;
    const d = Math.hypot(i, j), edge = !on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1), lit = !on(i - 1, j - 1) || !on(i - 2, j - 2);
    const v = 1.9 - (i + j) / R * 0.7 + (lit ? 0.9 : 0) - (d > r * 0.72 && d < r * 0.78 ? 1 : 0);
    D[(j + R) * (R * 2 + 1) + i + R] = d < 2.6 ? K[6] : d < 4.4 ? K[5] : edge ? K[0] : K[Math.max(1, Math.min(4, Math.floor(v) + ((v % 1) * 16 > bayer(i + R, j + R) ? 1 : 0)))];
  }
  x.putImageData(img, 0, 0); return c;
});
// All of them, one at a time, before anybody's there (mapview.js, ready).
export const cogs = () => [0, 1, 2, 3, 4, 5].flatMap((k) => [() => cog(38, 20, k), () => cog(22, 12, k)]);
export function wheels(ctx, p, tick, { PX, PY, top, end }) {
  const a = (1 + PX) * T, b = (2 + PY) * T - 48, c = (p.w - 1 + PX) * T, d = (p.h - 1 + PY) * T + 5, W = (p.w + PX * 2) * T;
  for (const [edge, up] of [[b, true], [d, false]]) {
    if (up ? edge < top : edge > end) continue;
    ctx.save(); ctx.beginPath(); if (up) ctx.rect(0, 0, W, edge); else ctx.rect(0, edge, W, 400); ctx.clip();
    // A big one, a small one, a big one: each turns the other way from the last, and as many teeth a second.
    for (let n = -3, m = (a + c) / 2; n <= 3; n += 1) {
      const big = n % 2 === 0, r = big ? 38 : 22, teeth = big ? 20 : 12, k = Math.floor(tick / 9 + (big ? 0 : 3)) % 6, s = cog(r, teeth, big ? k : 5 - k), y = edge + (up ? -1 : 1) * (big ? 20 : 31);
      ctx.drawImage(s, Math.round(m + n * 62) - (s.width >> 1), y - (s.width >> 1));
    }
    ctx.restore();
  }
  // On a wide screen, down both sides as well.
  if (PX > 8) for (const right of [false, true]) {
    const edge = right ? c + 14 : a - 14; ctx.save(); ctx.beginPath(); ctx.rect(right ? edge : 0, b, right ? W - edge : edge, d - b); ctx.clip();
    for (let n = 0, y = b + 46; y < d + 20; n += 1, y += 62) { if (y < top - 50 || y > end + 50) continue; const big = n % 2 === 0, k = Math.floor(tick / 9 + (big ? 0 : 3)) % 6, s = cog(big ? 38 : 22, big ? 20 : 12, big === right ? k : 5 - k); ctx.drawImage(s, edge + (right ? 1 : -1) * (big ? 24 : 34) - (s.width >> 1), Math.round(y) - (s.width >> 1)); }
    ctx.restore();
  }
}

const DRESS = {
  "temple-forest"(x, room, clear) {
    const { a, b, c, d } = room;
    creep(x, room, 1, "#5c8c4c", 26); creep(x, room, 0.6, "#8cb85c", 15);
    for (let i = 0; i * 21 < c - a; i += 1) { const p = a + 8 + i * 21 + grain(i, 1, 3) * 12; if (!clear(p)) continue; root(x, p, b - 47, 22 + grain(i, 2, 3) * 30, 3 + (i % 2), ROOT, i + 3); if (grain(i, 5, 3) > 0.35) leaves(x, p, b - 44 + grain(i, 6, 3) * 6, 9, IVY, i); }
    for (let i = 0; i < (d - b) / 34; i += 1) for (const right of [0, 1]) { if (grain(i, right, 71) < 0.3) continue; const p = right ? c + 5 : a - 5, y = b + 10 + i * 34 + grain(i, right, 72) * 14; root(x, p, y, 26, 2, ROOT, i * 2 + right + 20); leaves(x, p + (right ? -2 : 2), y, 8 + grain(i, right, 73) * 4, IVY, i * 2 + right + 40, 1.1); }
  },
  "temple-desert"(x, room, clear) {
    const { a, b, c, d } = room;
    creep(x, room, 1.1, "#f8dc9c", 34); creep(x, room, 0.7, "#fff0c0", 17);
    for (const s of [0.2, 0.8]) { const m = Math.round(a + (c - a) * s); if (!clear(m, 14)) continue; for (let j = -12; j <= 12; j += 1) for (let i = -12; i <= 12; i += 1) { const r = Math.hypot(i, j), ray = r > 8.5 && r < 12 && Math.floor(((Math.atan2(j, i) + Math.PI) / Math.PI) * 6 + 0.5) % 2 === 0; if (r > 8.2 && !ray) continue; x.fillStyle = r > 7.2 || ray ? (j < 0 ? "#f8d068" : "#b86c2c") : (0.7 - (i + j) / 22) * 16 > bayer(i + 20, j + 20) ? "#ffe89c" : "#f0a848"; x.fillRect(m + i, b - 23 + j, 1, 1); } for (const q of [-3, 2]) { x.fillStyle = "#8c4c28"; x.fillRect(m + q, b - 25, 2, 2); } x.fillRect(m - 3, b - 19, 7, 1); }
  },
  "temple-seaside"(x, room, clear, busy) {
    const { a, b, c, d } = room;
    creep(x, room, 0.8, "#5c90a4", 24); creep(x, room, 0.4, "#b8e0dc", 12);
    for (let i = 0; i * 15 < c - a; i += 1) { const p = Math.round(a + 9 + i * 15); if (!clear(p)) continue; const k = i % 3; x.fillStyle = ["#fcd8c0", "#f0948c", "#fcfcec"][k]; const y = b - 34 + (i % 2) * 7; x.fillRect(p - 2, y, 5, 3); x.fillRect(p - 1, y - 1, 3, 5); x.fillStyle = "#7c5c70"; for (const q of [-1, 1]) x.fillRect(p + q, y, 1, 3); }
    for (let i = 0; i < (d - b) / 40; i += 1) for (const right of [0, 1]) { if (grain(i, right, 81) < 0.35) continue; const p = right ? c - 2 : a + 2, y = Math.round(b + 24 + i * 40 + grain(i, right, 82) * 14); if (busy(p, y)) continue; const K = i % 2 ? ["#8c3c54", "#e0706c", "#fcb094"] : ["#6c3868", "#c0689c", "#f0a8c0"]; for (let s = 0; s < 5; s += 1) { const lean = (s - 2) * 2.2 + (right ? -3 : 3), tall = 9 + grain(s, i, 83) * 8; for (let j = 0; j < tall; j += 1) { const q = Math.round(p + lean * (j / 7)); x.fillStyle = K[0]; x.fillRect(q - 1, y - j, 4, 1); x.fillStyle = K[1]; x.fillRect(q, y - j, 2, 1); } const q = Math.round(p + lean * (tall / 7)); x.fillStyle = K[0]; x.fillRect(q - 1, y - tall - 2, 4, 3); x.fillStyle = K[2]; x.fillRect(q, y - tall - 1, 2, 2); } }
  },
  // Metal plates, rivets, and light let into the floor: from under each of them to the way up.
  "temple-wardens"(x, room, clear, busy, p, at) {
    const { a, b, c, d } = room;
    creep(x, room, 0.7, "#28364c", 26);
    for (let i = 0; i * 32 < c - a; i += 1) { const q = Math.round(a + 10 + i * 32); if (!clear(q, 10)) continue; x.fillStyle = "#1a2438"; x.fillRect(q - 9, b - 36, 19, 24); x.fillStyle = "#3c5068"; x.fillRect(q - 8, b - 35, 17, 22); x.fillStyle = "#6484a0"; x.fillRect(q - 8, b - 35, 17, 1); x.fillStyle = "#101828"; x.fillRect(q - 5, b - 31, 11, 14); x.fillStyle = "#2c78b4"; x.fillRect(q - 1, b - 30, 3, 12); x.fillStyle = "#7cd4ff"; x.fillRect(q, b - 30, 1, 12); for (const [m, n] of [[-7, -34], [6, -34], [-7, -15], [6, -15]]) { x.fillStyle = "#90acc4"; x.fillRect(q + m, b + n, 2, 1); } }
    for (const f of p.foes) if (f.still) plate(x, at(f.home[0]), at(f.home[1], 1));
    for (const L of lines(p)) for (let i = 0; i + 1 < L.length; i += 1) { const [[u, v], [m, n]] = [L[i], L[i + 1]].map(([q, w]) => [at(q), at(w, 1)]), w = Math.abs(m - u), h = Math.abs(n - v); x.fillStyle = "#101828"; x.fillRect(Math.min(u, m) - 2, Math.min(v, n) - 2, w + 4, h + 4); x.fillStyle = "#245c90"; x.fillRect(Math.min(u, m) - 1, Math.min(v, n) - 1, w + 2, h + 2); x.fillStyle = "#3c8cc8"; x.fillRect(Math.min(u, m) - 1, Math.min(v, n) - 1, w + 2 > 2 ? w + 2 : 1, h + 2 > 2 && w <= 2 ? h + 2 : 1); }
  },
  "temple-field"(x, room, clear) {
    const { a, b, c, d } = room;
    creep(x, room, 0.8, "#f0d878", 28);
    for (let i = 0; i < 90; i += 1) { const right = i % 2, q = grain(i, 1, 91) ** 2 * 40, y = b + 6 + grain(i, 2, 91) * (d - b - 10), p = Math.round(right ? c - 4 - q : a + 3 + q); x.fillStyle = i % 3 ? "#fcf0a8" : "#94702c"; const slant = i % 4; for (let s = 0; s < 5; s += 1) x.fillRect(p + s, Math.round(y + (slant - 1.5) * s * 0.4), 1, 1); }
    const S = [["#a83c34", "#dc6c4c"], ["#38548c", "#6c94cc"], ["#4c7848", "#88b868"], ["#6c4070", "#a878a8"]];
    for (let i = 0; i * 27 < c - a - 20; i += 1) { const p = Math.round(a + 16 + i * 27); if (!clear(p, 9)) continue; const [k, l] = S[i % 4]; for (let j = 0; j < 19; j += 1) { const w = j < 10 ? 8 : Math.round(8 - (j - 9) * 0.8); for (let q = -w; q <= w; q += 1) { const rim = Math.abs(q) >= w - 1 || j < 2 || j > 17; x.fillStyle = rim ? (q < 0 || j < 2 ? "#fce8a0" : "#a87830") : (0.65 - q / 20 - j / 40) * 16 > bayer(q + 20, j) ? l : k; x.fillRect(p + q, b - 33 + j, 1, 1); } } x.fillStyle = "#fce8a0"; x.fillRect(p - 1, b - 29, 2, 9); x.fillRect(p - 4, b - 26, 8, 2); }
  },
};

// Everything that lies still, laid over the floor and the walls once.
// A thousand years of feet and weather, in patches out on the floor: what's grown or blown in, darker to lighter, and cracks in the bare stone between.
const WORN = {
  "temple-forest": { cols: ["#4c7c44", "#6ca04c", "#98c060"], much: 0.43, crack: "#3c6444", bit: ["#f4e8f4", "#fcd46c"] },
  "temple-desert": { cols: ["#d8a86c", "#f4d494", "#fce8b4"], much: 0.46, crack: "#a87044", ripple: "#d09c60" },
  "temple-seaside": { cols: ["#5c94ac", "#80b4c4", "#b4dcdc"], much: 0.41, crack: "#4c7c94", bit: ["#fcd8c0", "#f0948c"] },
  "temple-field": { cols: ["#b48c48", "#d0a85c", "#e8cc88"], much: 0.41, crack: "#74542c", straw: ["#fcf0ac", "#c89440"] },
  "temple-wardens": { cols: ["#2c3c58", "#34486c", "#4c6488"], much: 0.33, crack: "#1c2844", glow: "#58b4e8" },
};
const soft = (x, y, n, k) => { const i = Math.floor(x / n), j = Math.floor(y / n), u = x / n - i, v = y / n - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (grain(i, j, k) * (1 - a) + grain(i + 1, j, k) * a) * (1 - b) + (grain(i, j + 1, k) * (1 - a) + grain(i + 1, j + 1, k) * a) * b; };
function worn(x, look, { a, b, c, d }, seed, dry) {
  const W = WORN[look]; if (!W) return;
  const dot = (k, i, j, w = 1, h = 1) => { x.fillStyle = k; x.fillRect(i, j, w, h); }, here = (i, j) => soft(i, j, 30, seed) * 0.72 + soft(i, j, 9, seed + 1) * 0.28 + W.much - 1.06;
  // Worked out every fourth dot, and in between by eye.
  const w = c - a, h = d - b, G = (w >> 2) + 2, V = new Float32Array(G * ((h >> 2) + 2)); for (let j = 0; j * G < V.length; j += 1) for (let i = 0; i < G; i += 1) V[j * G + i] = here(a + i * 4, b + j * 4);
  const at = (i, j) => { const u = (i & 3) / 4, v = (j & 3) / 4, k = (j >> 2) * G + (i >> 2); return (V[k] * (1 - u) + V[k + 1] * u) * (1 - v) + (V[k + G] * (1 - u) + V[k + G + 1] * u) * v; };
  const hex = (k) => { const n = parseInt(k.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }, cols = W.cols.map(hex), wave = W.ripple && hex(W.ripple), out = make(w, h), y = out.getContext("2d"), img = y.createImageData(w, h), D = new Uint32Array(img.data.buffer);
  for (let j = 6; j < h - 2; j += 1) for (let i = 3; i < w - 3; i += 1) {
    const v = at(i, j); if (v < 0 || v * 160 < bayer(i, j) || !dry(a + i, b + j)) continue; // thin at the edges
    const n = v * 6 + bayer(i, j) / 16 - 0.5 + (at(i, j - 3) < 0 ? 0.6 : 0);
    D[j * w + i] = wave && n > 0.5 && (j + Math.round(Math.sin(i / 7 + seed) * 2)) % 6 === 0 ? wave : cols[n > 1.25 ? 2 : n > 0.45 ? 1 : 0];
  }
  y.putImageData(img, 0, 0); x.drawImage(out, a, b);
  for (let j = b + 10, n = 0; j < d - 8; j += 11) for (let i = a + 8; i < c - 8; i += 17, n += 1) {
    const X = Math.round(i + grain(i, j, seed + 5) * 12), Y = Math.round(j + grain(j, i, seed + 6) * 8), v = here(X, Y), r = grain(i, j, seed + 7); if (!dry(X, Y) || !dry(X + 14, Y)) continue;
    if (v > 0.06 && W.bit && r < 0.3) { const k = W.bit[n % 2]; dot(k, X - 1, Y); dot(k, X + 1, Y); dot(k, X, Y - 1); dot(k, X, Y + 1); dot("#fcfcec", X, Y); }
    if (v > -0.05 && W.straw && r < 0.5) for (let m = 0; m < 6; m += 1) { dot(W.straw[0], X + m, Y - Math.round(m * (r - 0.2) * 1.4)); dot(W.straw[1], X + m, Y + 1 - Math.round(m * (r - 0.2) * 1.4)); }
    if (v < -0.12 && r > 0.9) { let [e, f] = [X, Y]; for (let m = 0; m < 14 + r * 8; m += 1) { dot(W.glow && m > 5 && m < 9 ? W.glow : W.crack, e, f); const g = grain(m, X + Y, seed + 8); e += g < 0.72 ? 1 : 0; f += g > 0.45 ? (r > 0.95 ? 1 : -1) : 0; if (g > 0.86) dot(W.crack, e, f + (r > 0.95 ? -1 : 1), 2, 1); } }
  }
}

const floors = new WeakMap(); // one for each room, gone when the room is
export function laid(p, { PX, PY }) {
  if (!floors.has(p)) floors.set(p, (() => {
    const c = make((p.w + PX * 2) * T, (p.h + PY * 2) * T), x = c.getContext("2d");
    const room = { a: (1 + PX) * T, b: (2 + PY) * T, c: (p.w - 1 + PX) * T, d: (p.h - 1 + PY) * T };
    const main = p.exits[0], s = p.start;
    // Only on bare floor: water stays clear to its edge, and so does anything you can't walk on.
    const bare = (q, y) => { const r = p.t[Math.floor(y / T) - PY], k = r && r[Math.floor(q / T) - PX]; return k === "." || k === ":" || k === ","; };
    spare(); worn(x, p.look, room, p.w * 7 + p.h + (p.exits[0] ? p.exits[0].x : 0), (q, y) => bare(q, y) && bare(q - 6, y) && bare(q + 6, y) && bare(q, y - 6) && bare(q, y + 6));
    const clear = (q, by = 5) => p.exits.every((e) => q < (e.x + PX) * T - 8 - by || q > (e.x + PX + (e.w || 1)) * T + 8 + by);
    // The slabs stop at the foot of the steps and go on from the top of them.
    if (main && s) {
      const left = Math.round((s[0] + 0.5 + PX) * T) - T, fits = Math.abs(main.x + (main.w || 1) / 2 - 0.5 - s[0]) < 1.1;
      const stop = (y) => "#KoS~b".includes((p.t[y] || [])[s[0]]) || p.things.some((o) => o.name === "torch-stand" && o.x === s[0] && o.y === y);
      let end = p.h - 1;
      for (let y = p.h - 2; y >= 1; y -= 1) { const k = (p.t[y] || [])[s[0]], cut = y === 1 || stop(y) || k === "I"; if (!cut) continue; if (end > y + 1) way(x, p.look, left, (y + 1 + PY) * T, (end + PY) * T); end = y; if (!fits && y < p.h - 3 && stop(y)) break; }
    }
    // Coral growing where somebody's standing looks like a hat.
    const busy = (q, y) => p.foes.some((f) => Math.abs((f.home[0] + PX + 0.5) * T - q) < 28 && Math.abs((f.home[1] + PY + 1) * T - y) < 30);
    DRESS[p.look](x, room, clear, busy, p, (q, up) => Math.round((q + (up ? PY : PX) + 0.5) * T));
    return c;
  })());
  return floors.get(p);
}

// And over the edge of the upper floor, down its face.
export function hang(x, p, y, tiles) {
  if ((p.t[y + 1] || [])[tiles[0]] === "K") return; // from the lower of its two rows
  for (const i of tiles) {
    if (tiles.every((q) => q !== i - 1) || tiles.every((q) => q !== i + 1) || grain(i, y, 13) < 0.45) continue; // not by the steps
    const a = (i + 2) * T + 8, b = T * 3 - 16;
    if (p.look === "temple-forest") { root(x, a, b, 16 + grain(i, 3, 13) * 12, 2, ROOT, i + 60); leaves(x, a, b, 7, IVY, i + 70); }
    else if (p.look === "temple-desert") { x.fillStyle = "#f8dc9c"; for (let j = 0; j < 15; j += 1) x.fillRect(a - 7 + j, b - 1 - Math.round(3 * Math.sin((j / 14) * Math.PI)), 1, 4 + Math.round(grain(i, j >> 1, 14) * (6 - Math.abs(j - 7) * 0.6))); }
    else if (p.look === "temple-seaside") { x.fillStyle = "#3c7c6c"; for (let j = 0; j < 12; j += 3) { x.fillRect(a - 6 + j, b, 2, 5 + Math.round(grain(i, j, 14) * 12)); } x.fillStyle = "#74b494"; for (let j = 0; j < 12; j += 3) x.fillRect(a - 6 + j, b, 1, 3 + Math.round(grain(i, j, 14) * 8)); }
    else { x.fillStyle = "#fcf0a8"; for (let j = 0; j < 7; j += 1) x.fillRect(a - 6 + j * 2, b + (j % 2), 1, 3 + Math.round(grain(i, j, 14) * 7)); }
  }
}

/* ---------- pillars, one kind for each ---------- */
const STONE = { "temple-wardens": ["#141c2c", "#4c5a70", "#7888a0", "#b4c4d4"], "temple-forest": ["#22382e", "#5c7c60", "#8cac80", "#c4d8a4"], "temple-desert": ["#5c3420", "#c08850", "#e8bc7c", "#fff0bc"], "temple-seaside": ["#20405c", "#6c98ac", "#a8ccd0", "#f0fcf4"], "temple-field": ["#4c3418", "#a88040", "#d8b464", "#fcecac"] };
export const pillar = (look, kind) => once(`pillar${look}${kind}`, () => {
  const c = make(30, 58), x = c.getContext("2d"), [line, low, mid, high] = STONE[look], broken = kind === 2, box = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
  const top = broken ? 20 : 6;
  for (let y = top; y < 50; y += 1) for (let i = 0; i < 14; i += 1) {
    if (broken && y < top + 6 && grain(i >> 1, 3, 7) * 6 > y - top + 1) continue;
    const drum = (y - 6) % 14, u = i / 13, v = 0.95 - Math.abs(u - 0.3) * 1.35 - (drum > 11 ? 0.2 : 0);
    x.fillStyle = i === 0 || i === 13 || drum === 13 ? line : drum === 0 ? high : i % 4 === 3 ? low : v * 16 > bayer(i, y) ? high : v * 16 + 8 > bayer(i, y) ? mid : low; x.fillRect(8 + i, y, 1, 1);
  }
  const slab = (y, w, h) => { box(line, 15 - w, y - 1, w * 2, h + 2); for (let j = 0; j < h; j += 1) for (let i = 0; i < w * 2 - 2; i += 1) box(j === 0 ? high : (0.8 - i / (w * 2)) * 16 > bayer(i, j) ? mid : low, 16 - w + i, y + j, 1, 1); };
  if (!broken) { slab(2, 10, 5); slab(8, 8, 2); }
  slab(47, 9, 3); slab(51, 11, 4);
  if (look === "temple-forest") { leaves(x, 9, broken ? 26 : 8, 7, IVY, 5 + kind); root(x, 9, broken ? 28 : 10, 30, 2, ["#23483a", "#3f7c48", "#84bc5c"], 6 + kind); leaves(x, 21, 44, 6, IVY, 9 + kind); leaves(x, 8, 52, 5, IVY, 12 + kind); }
  if (look === "temple-desert") { x.fillStyle = "#f8dc9c"; for (let i = 0; i < 28; i += 1) { const h = Math.round(5 * Math.sin((i / 27) * Math.PI) + grain(i, 1, 2)); x.fillRect(1 + i, 57 - h, 1, h); } x.fillStyle = "#d88c48"; if (!broken) for (let i = 2; i < 12; i += 3) x.fillRect(8 + i, 15, 2, 2); }
  if (look === "temple-seaside") { for (let i = 0; i < 9; i += 1) { const a = 7 + Math.round(grain(i, kind, 5) * 14), b = 36 + Math.round(grain(kind, i, 5) * 12); box("#4c3c5c", a, b, 3, 3); box(i % 2 ? "#fcd8c0" : "#e88078", a, b, 2, 2); } for (let i = 1; i < 13; i += 1) if (bayer(i, 40) < 9) box("#488c74", 8 + i, 40 + (i % 3), 1, 6); }
  if (look === "temple-wardens") { box("#101828", 13, broken ? 28 : 12, 4, broken ? 18 : 34); box("#2c78b4", 14, broken ? 29 : 13, 2, broken ? 16 : 32); box("#7cd4ff", 14, broken ? 29 : 13, 1, broken ? 16 : 32); }
  if (look === "temple-field" && !broken) { box("#a83c34", 9, 20, 12, 5); box("#dc6c4c", 9, 20, 12, 1); box("#fce8a0", 9, 25, 12, 1); }
  return c;
});

/* ---------- the ones made of stone that aren't quite ---------- */
// Somebody large, sitting down, a very long time ago. It isn't in anybody's way and it doesn't want
// anything. When you come close its eyes open.
export const idol = (look) => once(`idol${look}`, () => {
  const c = make(34, 46), x = c.getContext("2d"), [line, low, mid, high] = STONE[look];
  const lump = (cx, cy, rx, ry, off = 0) => { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y += 1) for (let i = Math.floor(cx - rx - 1); i <= cx + rx + 1; i += 1) { const u = (i - cx) / rx, v = (y - cy) / ry, r = Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6; if (r > 1.22) continue; const q = 0.62 - u * 0.4 - v * 0.55 + off + (grain(i >> 2, y >> 2, 17) - 0.5) * 0.24; x.fillStyle = r > 0.94 ? line : q * 16 > bayer(i, y) + 5 ? high : q * 16 + 5 > bayer(i, y) ? mid : low; x.fillRect(i, y, 1, 1); } };
  lump(17, 41, 15, 4); lump(17, 28, 11, 11, -0.1); lump(6, 30, 5, 9); lump(28, 30, 5, 9); lump(8, 38, 6, 4, 0.1); lump(26, 38, 6, 4, 0.1); lump(17, 13, 10, 9, 0.08);
  x.fillStyle = line; x.fillRect(9, 9, 7, 2); x.fillRect(18, 9, 7, 2); x.fillRect(15, 14, 4, 3); x.fillRect(13, 19, 8, 1); // brow, nose, a straight mouth
  x.fillStyle = high; x.fillRect(9, 8, 7, 1); x.fillRect(18, 8, 7, 1); x.fillRect(15, 13, 3, 1);
  x.fillStyle = line; x.fillRect(10, 12, 5, 1); x.fillRect(19, 12, 5, 1); // shut
  cuts(x, look, 12, 25, WAY[look].joint);
  if (look === "temple-forest") { leaves(x, 17, 4, 7, IVY, 3); leaves(x, 5, 23, 5, IVY, 4); leaves(x, 29, 24, 4, IVY, 8); leaves(x, 24, 43, 5, IVY, 6); }
  if (look === "temple-desert") { x.fillStyle = "#f8dc9c"; for (let i = 0; i < 32; i += 1) { const h = Math.round(4 * Math.sin((i / 31) * Math.PI) + 1); x.fillRect(1 + i, 46 - h, 1, h); } x.fillRect(11, 4, 12, 1); x.fillRect(13, 3, 8, 1); }
  if (look === "temple-seaside") { for (const [a, b, k] of [[8, 4, "#e88078"], [12, 2, "#fcd8c0"], [22, 4, "#f0a8c0"], [29, 23, "#e88078"], [3, 25, "#fcd8c0"]]) { x.fillStyle = "#4c3c5c"; x.fillRect(a - 1, b - 1, 5, 5); x.fillStyle = k; x.fillRect(a, b, 3, 3); } }
  if (look === "temple-field") { x.fillStyle = "#74542c"; x.fillRect(8, 1, 18, 5); x.fillStyle = "#fce060"; for (let i = 0; i < 16; i += 1) x.fillRect(9 + i, i % 5 === 2 ? 0 : 3, 1, i % 5 === 2 ? 5 : 2); }
  return c;
});
const EYES = { "temple-wardens": ["#ffd0c0", "#f0402c"], "temple-forest": ["#e8ffa0", "#9cf07c"], "temple-desert": ["#fff4b0", "#ffb040"], "temple-seaside": ["#e4ffff", "#6ce8f0"], "temple-field": ["#fff8c8", "#ffd04c"] };
export function sat(ctx, x, y, look, near, tick) {
  ctx.fillStyle = "rgba(12,16,32,.35)"; ctx.fillRect(x - 15, y - 2, 31, 4);
  ctx.drawImage(idol(look), x - 17, y - 44);
  if (near && tick % 230 > 8) { const [a, b] = EYES[look]; for (const q of [-7, 2]) { ctx.fillStyle = b; ctx.fillRect(x + q, y - 33, 5, 3); ctx.fillStyle = a; ctx.fillRect(x + q + 1, y - 33, 3, 2); } }
}
export const glow = (look) => EYES[look][1];
