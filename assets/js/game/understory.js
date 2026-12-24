/*
  The Long Road to Dawnspire: what's along the edge of a place. Ferns and
  toadstools under the wood, cacti and old bones below the cliffs, crystals
  in the caves, and whatever Lord Umber keeps in his cellars. All of it stands
  on squares you couldn't walk on anyway, so nothing here is ever in your way.
  Toadstools and crystals give off a little light of their own.
*/
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { spare } from "./slack.js?v=k3";

const I = { k: "#10282c", d: "#1a3f3c", g: "#2f6048", h: "#4f8a50", l: "#7cb45c", y: "#b4d878", b: "#4c3230", w: "#7a5440", o: "#a87c54", c: "#d8b07c", r: "#a83c44", p: "#e0605c", q: "#ff9c88", e: "#f8f0dc", f: "#c8b8a4", s: "#4c5c68", t: "#74889a", u: "#a4b8bc", 1: "#3cb0a4", 2: "#8cf0d4", 3: "#f0fff4" };
const PICS = {
  fern: [
    ".....l...h.....",
    "..h.lh..hl..l..",
    ".lhh.lh.lh.hhl.",
    "lh.hh.lhh.hh.hh",
    "h.lhhhhhhhhhl.h",
    "..h.hhghhghh.h.",
    ".h.hhggdggghh..",
    "...hgdkgkdgh...",
    "....dkkdkkd....",
  ],
  sprig: [
    "...l....l..",
    ".l.h.l.h.l.",
    ".hh.hhh.hh.",
    "h.hhhghhh.h",
    "..hggdggh..",
    "...dkdkd...",
  ],
  caps: [
    "....ppq......",
    "..ppqeppr....",
    ".rpepppepr...",
    ".krrrrrrrk.p.",
    "...kfek..pqpr",
    "....fe..rrprr",
    ".qp.fe...kfk.",
    "rprrfe...gfg.",
    ".kfkgfgh.hgh.",
    ".gfghghgh.g..",
  ],
  log: [
    "......lll..yl........",
    "..kklllhlllllhhlkkk..",
    ".kohhlhhllhhllhhwwbk.",
    "kcock.wwhhwwwhhwwwwbk",
    "kockokwwwwwwwwwwwbwbk",
    "kcockowwbwwwwbbwwwwbk",
    "kookokbbwwwwwwwwbbwbk",
    ".kckobbbbbbbbbbbbbbk.",
    "..kkkhkkgkkkkhkkkkk..",
    "...g.h.gh..g.h..g....",
  ],
  stone: [
    "....llyl....",
    "..kllhllhk..",
    ".khhuuthhtk.",
    "khuuttttthsk",
    "kuuttttttssk",
    "kuttttstsssk",
    ".kttssssssk.",
    ".hkkkkkkkkh.",
    "..g.h..gh...",
  ],
  root: [
    "kk..........",
    "wwkk....kkk.",
    "owwwkkkkwwbk",
    "bbwwwwwwwbbk",
    "kkbbkkbbbkk.",
    "..kk..kkk...",
  ],
};
// The same, but drawn with a brush: [wide, tall, how].
const box = (x, k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
const shard = (x, a, b, w, h, lean, K) => { // one crystal: a dark edge, a lit side and a shaded one
  for (let j = 0; j < h; j += 1) { const u = j / h, half = u < 0.32 ? (w / 2) * (u / 0.32) : w / 2 - (u - 0.32) * 0.8, m = a + lean * (1 - u); for (let i = -Math.ceil(half); i <= Math.ceil(half); i += 1) { const e = Math.abs(i) > half - 0.6; box(x, e ? K[0] : i < -half * 0.2 ? K[3] : i < half * 0.35 ? K[2] : K[1], Math.round(m + i), b - h + j, 1, 1); } }
};
const GEM = { blue: ["#1c3c7c", "#3478c4", "#64c4f0", "#dcf8ff"], rose: ["#5c2460", "#b04c9c", "#f08cc4", "#ffe4f4"], green: ["#14504c", "#2c9c84", "#74e4b4", "#ecfff0"] };
const gems = (K) => [26, 23, (x) => { box(x, "#0d1747", 2, 20, 22, 3); shard(x, 6, 21, 6, 11, -3, K); shard(x, 19, 21, 7, 13, 4, K); shard(x, 12, 22, 9, 21, -1, K); shard(x, 23, 22, 4, 6, 2, K); }];
const cask = (x, a, b) => { // the end of a barrel, lying down
  for (let j = -7; j <= 7; j += 1) for (let i = -7; i <= 7; i += 1) { const r = Math.hypot(i, j); if (r > 7.4) continue; box(x, r > 6.5 ? "#241a24" : r > 5 ? (j < -1 ? "#a8b0bc" : "#5c6474") : (i + 20) % 3 === 0 ? "#5c3c30" : j - i < -3 ? "#c08c5c" : "#94643f", a + i, b + j, 1, 1); }
  box(x, "#3c2828", a - 1, b + 3, 3, 2); box(x, "#d8b07c", a, b + 3, 1, 1);
};
const DRAWN = {
  "gem-blue": gems(GEM.blue), "gem-rose": gems(GEM.rose), "gem-green": gems(GEM.green),
  spike: [16, 22, (x) => { for (const [m, h, w] of [[5, 21, 4], [11, 13, 4]]) for (let j = 0; j < h; j += 1) { const q = Math.max(0.5, (j / h) * w + (j % 5 === 4 ? 0.8 : 0)); for (let i = -Math.ceil(q); i <= Math.ceil(q); i += 1) box(x, Math.abs(i) > q - 0.5 ? "#0d1747" : i < 0 ? "#6088bc" : "#2c447c", m + i, 22 - h + j, 1, 1); } }],
  // Three below and two on top, on a stand.
  casks: [50, 32, (x) => { box(x, "#241a24", 0, 28, 50, 4); box(x, "#6c4838", 1, 28, 48, 2); for (const a of [9, 25, 41]) cask(x, a, 22); for (const a of [17, 33]) cask(x, a, 9); }],
  row: [50, 18, (x) => { box(x, "#241a24", 0, 14, 50, 4); box(x, "#6c4838", 1, 14, 48, 2); for (const a of [9, 25, 41]) cask(x, a, 8); }],
  cask: [18, 18, (x) => { box(x, "#241a24", 1, 15, 16, 3); box(x, "#6c4838", 2, 15, 14, 1); cask(x, 9, 8); }],
  bottles: [24, 27, (x) => { box(x, "#241a24", 0, 0, 24, 27); box(x, "#6c4838", 1, 1, 22, 25); box(x, "#a07050", 1, 1, 22, 1); for (let r = 0; r < 4; r += 1) { box(x, "#2c1e28", 2, 3 + r * 6, 20, 5); box(x, "#8c5c44", 2, 8 + r * 6, 20, 1); for (let i = 0; i < 5; i += 1) { if (grain(i, r, 6) < 0.22) continue; const K = [["#2c6c50", "#8cdca0"], ["#8c2c40", "#f08c8c"], ["#3c4c94", "#94b4f4"]][Math.floor(grain(r, i, 7) * 3)]; box(x, K[0], 3 + i * 4, 4 + r * 6, 3, 3); box(x, K[1], 3 + i * 4, 4 + r * 6, 1, 1); } } }],
  // Water finds its own way through a grate.
  grate: [18, 24, (x) => { box(x, "#181c38", 2, 0, 14, 15); box(x, "#8f9cb2", 1, 0, 16, 1); box(x, "#66728f", 1, 1, 1, 14); box(x, "#66728f", 16, 1, 1, 14); for (const a of [4, 8, 12]) { box(x, "#465070", a, 1, 2, 13); box(x, "#8f9cb2", a, 1, 1, 13); } box(x, "#249890", 6, 13, 6, 9); box(x, "#54c4ac", 7, 13, 2, 9); box(x, "#c8fce4", 7, 14, 1, 5); box(x, "#249890", 3, 21, 12, 3); box(x, "#54c4ac", 5, 21, 8, 1); }],
  // One arm up, one arm sulking, and a flower on top.
  cactus: [21, 26, (x) => { const arm = (a, b, w, h) => { box(x, "#234c3c", a - 1, b, w + 2, h); box(x, "#234c3c", a, b - 1, w, h + 2); for (let i = 0; i < w; i += 1) box(x, i === 0 ? "#8cc468" : i === w - 1 ? "#34704c" : i % 2 ? "#4c9458" : "#68ac5c", a + i, b, 1, h); }; arm(2, 9, 3, 6); arm(2, 14, 6, 3); arm(16, 5, 3, 7); arm(13, 11, 6, 3); arm(8, 3, 6, 22); for (const [a, b] of [[9, 7], [12, 10], [9, 15], [12, 19], [3, 11], [17, 7]]) box(x, "#f4f0c8", a, b, 1, 1); box(x, "#c84c74", 8, 0, 6, 3); box(x, "#f48cac", 9, 0, 4, 2); box(x, "#fff0a4", 10, 1, 2, 1); }],
  pads: [18, 15, (x) => { for (const [a, b, r] of [[6, 10, 4.6], [12, 8, 4.4], [8, 4, 3.4]]) for (let j = -5; j <= 5; j += 1) for (let i = -5; i <= 5; i += 1) { const d = Math.hypot(i, j * 0.9); if (d < r + 0.4) box(x, d > r - 0.6 ? "#234c3c" : i + j < -2 ? "#8cc468" : i + j < 2 ? "#5ca05c" : "#3c7c50", a + i, b + j, 1, 1); } for (const [a, b] of [[8, 0], [15, 4]]) { box(x, "#c84c3c", a, b, 3, 2); box(x, "#ffa04c", a, b, 2, 1); } }],
  // Something large lay down here a long time ago and was very comfortable.
  bones: [38, 19, (x) => { const K = ["#7c5c48", "#dcc8a4", "#fffaea"]; box(x, K[0], 13, 14, 24, 4); box(x, K[1], 13, 14, 23, 3); box(x, K[2], 13, 14, 23, 1); for (let n = 0; n < 5; n += 1) { const a = 16 + n * 4, h = 12 - Math.abs(n - 1.5) * 1.6; for (let j = 0; j < h; j += 1) { const q = a + Math.round(Math.sin((j / h) * 2.6) * 3); box(x, K[0], q - 1, 14 - j, 4, 1); box(x, j > h - 3 ? K[2] : K[1], q, 14 - j, 2, 1); } } for (let j = 0; j < 10; j += 1) { const w = [6, 8, 10, 11, 11, 10, 8, 7, 6, 5][j]; box(x, K[0], 1, 8 + j, w + 1, 1); if (j > 0 && j < 9) box(x, j < 4 ? K[2] : K[1], 2, 8 + j, w - 1, 1); } box(x, "#4c3430", 4, 11, 3, 3); box(x, "#4c3430", 3, 16, 1, 2); box(x, "#4c3430", 6, 16, 1, 1); box(x, K[0], 9, 4, 2, 5); box(x, K[2], 10, 4, 1, 4); }],
  brush: [17, 10, (x) => { for (let i = 0; i < 9; i += 1) { const a = 8 + (i - 4) * 0.9, l = (i - 4) * 0.95, h = 9 - Math.abs(i - 4) * 0.7; for (let j = 0; j < h; j += 1) box(x, j > h - 3 ? "#f0cc7c" : i % 2 ? "#a87440" : "#7c5434", Math.round(a + (l * j) / 5), 9 - j, 1, 1); } }],
  // A step up in the rock, and the lines the wind has cut in it.
  mesa: [58, 38, (x) => {
    const E = ["#5c2c38", "#8c4840", "#b4644a", "#d8885a", "#eeb074", "#fcd498"], top = (a, b) => ((a - 28.5) / 28) ** 4 + ((b - 12) / 11.5) ** 4 < 1 + Math.sin(a / 5) * 0.12;
    for (let a = 0; a < 58; a += 1) for (let b = 0; b < 38; b += 1) {
      if (top(a, b)) { const rim = !top(a, b - 1) || !top(a - 1, b); box(x, rim ? E[0] : !top(a, b - 2) || !top(a - 2, b) ? "#fff0c4" : !top(a, b + 2) ? E[5] : (0.35 + b / 40 + (grain(a >> 3, b >> 2, 5) - 0.5) * 0.4) * 16 > bayer(a, b) ? E[4] : E[5], a, b, 1, 1); continue; }
      let k = 1; while (k < 15 && !top(a, b - k)) k += 1; if (k >= 15) continue;
      const row = Math.floor((b + 2) / 6), o = a + (row % 2) * 6, side = !top(a - 1, b - k) || !top(a + 1, b - k);
      box(x, k === 1 || k === 14 || side ? E[0] : (b + 2) % 6 === 5 || o % 12 === 0 ? E[1] : (0.9 - k / 16 + (grain(Math.floor(o / 12), row, 4) - 0.5) * 0.5) * 16 > bayer(a, b) ? E[3] : E[2], a, b, 1, 1);
    }
  }],
  cuts: [44, 14, (x) => { for (const [n, y, w] of [[4, 2, 24], [0, 7, 40], [14, 11, 26]]) for (let i = 0; i < w; i += 1) { const b = y + Math.round(Math.sin((i + n * 3) / 6) * 1.4); if (grain(i >> 2, n, 3) < 0.12) continue; box(x, "#d8885a", n + i, b, 1, 1); box(x, "#fff0c4", n + i, b + 1, 1, 1); } }],
};
PICS.lit = PICS.caps.map((r) => r.replace(/[pqre]/g, (k) => ({ r: "1", p: "2", q: "3", e: "3" }[k])));
// What's in each place, by how often: at the foot of a wall, and up the side of one.
const KITS = {
  forest: { often: 0.62, sides: 0.5, front: [["fern", 0.3], ["caps", 0.2], ["stone", 0.14], ["log", 0.14, 2], ["root", 0.1], ["sprig", 0.12]], side: [["fern", 0.44], ["caps", 0.18], ["stone", 0.14], ["sprig", 0.24]] },
  desert: { often: 0.42, sides: 0.1, front: [["cactus", 0.24], ["pads", 0.2], ["brush", 0.3], ["bones", 0.26, 2]], side: [["pads", 1]] },
  cave: { often: 0.5, sides: 0.3, apart: 44, front: [["gem-blue", 0.3], ["spike", 0.26], ["gem-green", 0.2], ["gem-rose", 0.24]], side: [["spike", 0.4], ["gem-blue", 0.3], ["gem-green", 0.3]] },
  cellars: { often: 0.66, sides: 0.3, apart: 30, front: [["casks", 0.3, 3], ["bottles", 0.22], ["cask", 0.14], ["grate", 0.16], ["lit", 0.18]], side: [["lit", 1]] },
};
const GLOW = { "gem-blue": "rgba(120,200,255,A)", "gem-rose": "rgba(255,150,220,A)", "gem-green": "rgba(130,255,200,A)", grate: "rgba(110,230,200,A)", lit: "rgba(130,255,200,A)" };
const WIDE = Object.fromEntries(Object.entries(PICS).map(([n, R]) => [n, [Math.max(...R.map((r) => r.length)), R.length]]));

const kit = (p) => (p.look === "forest" && p.under ? null : KITS[p.look === "ruins" ? "desert" : p.look] || null);
export const edged = (p) => !!kit(p);
const LOW = { casks: "row", bottles: "cask", cactus: "pads", grate: "cask" }; // instead, where somebody could walk behind it
// A rock on its own, or something growing.
export const lone = (ctx, x, y, a, b) => { const c = pic(grain(a, b, 9) < 0.5 ? "cactus" : "pads", grain(b, a, 9) < 0.5); ctx.fillStyle = "rgba(60,32,40,.3)"; ctx.fillRect(x - 8, y - 2, 18, 4); ctx.drawImage(c, x - (c.width >> 1), y - c.height + 1); };
export const prickly = (a, b) => grain(a, b, 8) < 0.5;
const choose = (list, v, room) => { let n = 0; for (const [name, share, wide = 1] of list) { n += share; if (v < n) return wide <= room ? name : list.find((q) => !q[2])[0]; } return null; };

// Where each thing goes, worked out once from the place itself.
export function grown(p, { PX, PY, past = [] }) {
  if (p.nook !== undefined) return p.nook;
  const K = kit(p), out = [], lone = new Set((p.stray || []).map(([x, y]) => y * p.w + x));
  const solid = (x, y) => ((p.t[Math.max(0, Math.min(p.h - 1, y))] || [])[Math.max(0, Math.min(p.w - 1, x))]) === "#" && !lone.has(y * p.w + x), bare = (x, y) => { const c = (p.t[y] || [])[x]; return c !== undefined && ".,:".includes(c); };
  const road = (x, y) => [[0, 0], [1, 0], [-1, 0]].some(([i, j]) => (p.t[y + j] || [])[x + i] === ":"), door = (x, y) => p.exits.some((e) => Math.abs(e.y - y) < 3 && x > e.x - 2 && x < e.x + (e.w || 1) + 1) || Object.values(p.links).some((l) => Math.abs(l.x - x) < 3 && Math.abs(l.y - y) < 3);
  const put = (name, x, y, flip, tall = 13) => { if (name && !out.some((o) => Math.abs(o.x - x) < (K.apart || 24) && Math.abs(o.y - y) < tall)) out.push({ name, x: Math.round(x), y: Math.round(y), flip }); };
  for (let y = 1; y < p.h - 1; y += 1) for (let x = 0; x < p.w; x += 1) {
    if (!solid(x, y) || door(x, y)) continue;
    const a = (x + PX) * T, b = (y + PY) * T, v = grain(x, y, 71), w = grain(y, x, 72), low = !solid(x, y - 1) || y < 2, foot = (i) => solid(i, y) && bare(i, y + 1) && !road(i, y + 1);
    if (foot(x)) { // the front of it: things at the foot of the wall
      const wide = !foot(x + 1) || !solid(x + 1, y) ? 1 : !foot(x + 2) || !solid(x + 2, y) ? 2 : 3, pick = v < K.often ? choose(K.front, w, wide) : null, name = pick && (low || !solid(x + 1, y - 1)) ? LOW[pick] || pick : pick, long = pick ? (K.front.find((q) => q[0] === pick)[2] || 1) : 1;
      if (name) put(name, a + long * 8 + (long > 1 ? 0 : (v / K.often - 0.5) * 6), b + T + (p.look === "cellars" ? 1 : 3), v > K.often / 2 && long < 3);
    } else for (const d of [-1, 1]) if (bare(x + d, y) && !road(x + d, y) && v < K.sides) put(choose(K.side, w, 1), a + 8 + d * 5, b + 13, d > 0, 34);
  }
  // Up on the cliffs it's only more cliff, so that has steps in it.
  if (p.look === "desert") for (let y = -PY + 1; y < p.h + PY - 2; y += 1) for (let x = -PX + 1; x < p.w + PX - 2; x += 1) {
    const v = grain(x, y, 75); if (v > 0.55) continue;
    let ok = true; for (let j = -1; j <= 2 && ok; j += 1) for (let i = -1; i <= 3; i += 1) if (!solid(x + i, y + j)) { ok = false; break; }
    if (!ok || (Math.abs(x + 1.5 - p.w / 2) < 4.4 && (y < 3 || y > p.h - 4))) continue;
    const a = (x + PX) * T + 24, b = (y + PY + 2) * T + 4;
    if (past.some(([, i, j]) => Math.abs(i - x - 1.5) < 4 && j > y - 1 && j < y + 5) || out.some((o) => Math.abs(o.x - a) < 70 && Math.abs(o.y - b) < 46)) continue;
    out.push({ name: grain(y, x, 76) < 0.45 ? "mesa" : "cuts", x: a, y: b, flip: v < 0.27 });
  }
  Object.defineProperty(p, "nook", { value: out, enumerable: false, configurable: true, writable: true });
  return out;
}

const kept = new Map();
function pic(name, flip) {
  const key = name + (flip ? 1 : 0);
  if (!kept.has(key)) {
    spare();
    const [w, h, how] = DRAWN[name] || WIDE[name], c = document.createElement("canvas"), x = c.getContext("2d"); [c.width, c.height] = [w, h];
    if (how) { if (flip) { x.translate(w, 0); x.scale(-1, 1); } how(x); } else PICS[name].forEach((r, j) => [...r].forEach((k, i) => { if (I[k]) { x.fillStyle = I[k]; x.fillRect(flip ? w - 1 - i : i, j, 1, 1); } }));
    kept.set(key, c);
  }
  return kept.get(key);
}

export function understory(ctx, p, at, from, to) {
  for (const o of grown(p, at)) {
    if (o.y < from || o.y - 38 > to) continue;
    const c = pic(o.name, o.flip), l = o.x - (c.width >> 1);
    if (o.name !== "cuts") { ctx.fillStyle = "rgba(12,32,36,.3)"; ctx.fillRect(l + 2, o.y - 2, c.width - 2, o.name === "mesa" ? 5 : 3); }
    ctx.drawImage(c, l, o.y - c.height);
  }
}

// What gives off light where it's dark: for the lights in mapview.js.
export const lamps = (p, at, tick) => grown(p, at).filter((o) => GLOW[o.name]).map((o) => ({ x: o.x, y: o.y - 9, r: 17 + Math.round(Math.sin(tick / 46 + o.x)), c: GLOW[o.name] }));

// After dark the toadstools give off a little light, in dots, and breathe.
let halo = null;
export function glowing(p, at, tick) {
  if (!halo) halo = [0, 1, 2].map((n) => { spare(); const r = 13 + n, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = r * 2 + 1; x.fillStyle = "#8cf0d4"; for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) { const v = 1 - Math.hypot(i, j * 1.25) / r; if (v > 0 && v * v * 13 > bayer(i + 32, j + 32)) x.fillRect(i + r, j + r, 1, 1); } return c; });
  return grown(p, at).filter((o) => o.name === "caps").map((o) => ({ y: o.y - 9, z: 0, paint: (ctx) => {
    const c = halo[Math.round(Math.sin(tick / 50 + o.x) + 1)], s = pic("lit", o.flip);
    ctx.globalAlpha = 0.6; ctx.drawImage(c, o.x - (c.width >> 1), o.y - 6 - (c.width >> 1)); ctx.globalAlpha = 1;
    ctx.drawImage(s, o.x - (s.width >> 1), o.y - s.height);
  } }));
}
