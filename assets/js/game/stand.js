/*
  The Long Road to Dawnspire: stand-ins.

  Whatever the art hasn't got to yet, drawn with the first build's
  pictures and a few plain shapes. mapview.js only asks here when Look
  has no drawing of a name, so this file empties itself as they arrive
  and can go once nothing calls it.
*/

import { spare } from "./slack.js?v=k3";
import { Surface, tables } from "./pixels.js?v=k3";
import * as G from "./grounds.js?v=k3";
import { draw as beast, drawPal, DRAW } from "./beasts.js?v=k3";

const OLD = { wick: "kingdom", cave: "cellars", ruins: "cellars", inside: "halls", dawnspire: "tower", spire: "tower" };
const lookOf = (id) => OLD[id] || id;

const shelf = new Map();
const kept = (key, fn) => { let s = shelf.get(key); if (!s) { spare(); s = fn(); shelf.set(key, s); if (shelf.size > 700) shelf.delete(shelf.keys().next().value); } return s; };

// A surface of palette numbers into a canvas.
function inked(s, look) {
  const c = document.createElement("canvas");
  c.width = s.w;
  c.height = s.h;
  const x = c.getContext("2d");
  const img = x.createImageData(s.w, s.h);
  const out = new Uint32Array(img.data.buffer);
  const lit = kept(`table${look}`, () => tables({ look, cloak: "rust" })[2]);
  for (let i = 0; i < s.px.length; i += 1) if (s.px[i]) out[i] = lit[s.px[i]];
  x.putImageData(img, 0, 0);
  return c;
}

let look = "kingdom";
const sprite = (key, make) => kept(`${key}|${look}`, () => {
  const s = make();
  const c = inked(s, look);
  return { c, ox: s.ox ?? s.w >> 1, oy: s.oy ?? s.h - 1 };
});

const BEASTS = { vulture: "vulture", ogre: "captain", "dune-ogre": "captain", crab: "crab", "teapot-crab": "crab", sandgolem: "bucketed", "sand-golem": "bucketed", jelly: "jelly", cavewolf: "hound", "cave-wolf": "hound", woodwolf: "hound", "wood-wolf": "hound", deadwood: "branch", toadstool: "toadstool", halberdier: "pike", crow: "gull", "storm-crow": "gull", torchbearer: "torchy", paperwork: "papers", snuffer: "snuffer", boiler: "bellows", "boiler-golem": "bellows", echo: "echo", landlord: "landlord", captain: "captain", undertow: "undertow", tangle: "tangle", umber: "umber", goose: "goose", gull: "gull" };

/* ---------- plain shapes for what isn't drawn ---------- */

const box = (w, h, fn) => { const s = new Surface(w, h); fn(s); return Object.assign(s, { ox: w >> 1, oy: h - 1 }); };
const slab = (s, x, y, w, h, k, top) => { s.rect(x, y, w, h, "ink"); s.rect(x + 1, y + 1, w - 2, h - 2, `${k}2`); s.rect(x + 1, y + 1, w - 2, Math.max(2, Math.round(h * 0.4)), `${k}${top ?? 3}`); s.rect(x + 1, y + 1, w - 2, 1, `${k}4`); };
const SHAPES = {
  bed: () => box(30, 34, (s) => { slab(s, 0, 2, 30, 32, "bark"); s.rect(3, 6, 24, 25, "paper4"); s.rect(3, 15, 24, 16, "blue2"); s.rect(3, 15, 24, 2, "blue3"); s.rect(7, 7, 16, 6, "bone4"); }),
  table: () => box(18, 16, (s) => { slab(s, 0, 2, 18, 12, "bark"); s.rect(5, 4, 8, 5, "bone4"); s.rect(7, 5, 4, 3, "orange3"); }),
  window: () => box(14, 14, (s) => { slab(s, 0, 0, 14, 14, "trim"); s.rect(2, 2, 10, 10, "ice4"); s.rect(6, 2, 1, 10, "trim2"); }),
  plate: () => box(12, 8, (s) => { s.oval(6, 4, 5, 3, "ink"); s.oval(6, 4, 4, 2, "bone4"); }),
  roll: () => box(10, 8, (s) => { s.oval(5, 4, 4, 3, "ink"); s.oval(5, 4, 3, 2, "orange3"); s.set(4, 3, "gold4"); }),
  bird: () => box(12, 10, (s) => { s.line(1, 5, 6, 2, "ink"); s.rect(2, 4, 8, 3, "bone4"); s.line(4, 3, 7, 0, "bone4"); s.line(5, 3, 8, 0, "bone3"); s.set(10, 5, "ember3"); }),
  sign: () => box(16, 18, (s) => { s.rect(7, 8, 2, 10, "bark1"); slab(s, 0, 1, 16, 9, "bark"); s.rect(3, 4, 10, 1, "bark1"); s.rect(3, 6, 7, 1, "bark1"); }),
  shed: () => box(34, 38, (s) => { slab(s, 0, 8, 34, 30, "bark"); slab(s, 0, 0, 34, 14, "red"); s.rect(12, 20, 10, 18, "ink"); }),
  steps: () => box(48, 24, (s) => { for (let i = 0; i < 4; i += 1) slab(s, i * 2, 18 - i * 6, 48 - i * 4, 7, "stone", 3); }),
  palace: () => box(80, 78, (s) => { slab(s, 6, 26, 68, 52, "orange"); for (const x of [6, 32, 58]) { s.oval(x + 8, 24, 9, 12, "ink"); s.oval(x + 8, 24, 8, 11, "orange3"); s.oval(x + 5, 20, 3, 4, "orange4"); } for (const x of [16, 36, 56]) { s.rect(x, 48, 9, 30, "ink"); s.rect(x + 1, 44, 7, 6, "ink"); } }),
  bench: () => box(30, 16, (s) => { slab(s, 0, 2, 30, 5, "bark"); slab(s, 0, 8, 30, 4, "bark"); s.rect(3, 11, 2, 5, "ink"); s.rect(25, 11, 2, 5, "ink"); }),
  stall: () => box(36, 36, (s) => { slab(s, 1, 20, 34, 16, "bark"); for (let i = 0; i < 6; i += 1) s.rect(i * 6, 2, 6, 11, i % 2 ? "bone4" : "red3"); s.rect(0, 13, 36, 1, "ink"); s.rect(2, 13, 2, 10, "ink"); s.rect(32, 13, 2, 10, "ink"); for (let i = 0; i < 4; i += 1) s.oval(8 + i * 7, 20, 2, 2, ["orange3", "leaf3", "red3", "gold3"][i]); }),
  pot: () => box(14, 16, (s) => { s.oval(7, 9, 6, 6, "ink"); s.oval(7, 9, 5, 5, "orange2"); s.oval(5, 7, 2, 3, "orange3"); s.rect(3, 1, 8, 3, "ink"); s.rect(4, 2, 6, 1, "orange3"); }),
  boat: () => box(32, 16, (s) => { s.oval(16, 8, 15, 7, "ink"); s.oval(16, 7, 14, 6, "bark3"); s.oval(16, 7, 11, 4, "bark1"); s.rect(10, 4, 2, 7, "bark4"); s.rect(20, 4, 2, 7, "bark4"); }),
  wreck: () => box(82, 74, (s) => { for (let i = 0; i < 40; i += 1) s.rect(2 + Math.round(i * 0.4), 30 + i, 76 - i, 1, i % 7 === 0 ? "bark0" : i < 8 ? "bark3" : "bark2"); s.rect(34, 0, 4, 34, "bark1"); s.rect(38, 4, 26, 14, "bone3"); s.rect(38, 4, 26, 2, "bone4"); for (const x of [18, 40, 60]) { s.oval(x, 46, 5, 5, "ink"); s.oval(x, 46, 4, 4, "gold4"); s.rect(x - 4, 43, 3, 7, "red3"); } }),
  "ladder-down": () => box(16, 14, (s) => { s.oval(8, 7, 7, 6, "ink"); s.rect(5, 2, 1, 10, "bark3"); s.rect(10, 2, 1, 10, "bark3"); for (let i = 0; i < 4; i += 1) s.rect(5, 3 + i * 2, 6, 1, "bark4"); }),
  "buried-roof": () => box(44, 26, (s) => { s.oval(22, 18, 21, 16, "ink"); s.oval(22, 18, 20, 15, "wall3"); s.oval(16, 12, 9, 6, "wall4"); s.rect(14, 12, 16, 13, "ink"); s.rect(17, 14, 1, 11, "bark3"); s.rect(26, 14, 1, 11, "bark3"); for (let i = 0; i < 4; i += 1) s.rect(17, 15 + i * 3, 10, 1, "bark4"); }),
  sandheap: () => box(30, 14, (s) => { s.oval(15, 10, 14, 7, "floor1"); s.oval(15, 10, 13, 6, "floor3"); s.oval(11, 7, 6, 3, "floor4"); }),
  mirror: () => box(16, 22, (s) => { s.rect(6, 14, 4, 8, "bark1"); s.oval(8, 8, 7, 7, "ink"); s.oval(8, 8, 6, 6, "gold2"); s.oval(8, 8, 5, 5, "ice4"); }),
  eye: () => box(16, 22, (s) => { slab(s, 1, 2, 14, 20, "stone"); s.oval(8, 10, 5, 4, "ink"); s.oval(8, 10, 2, 2, "red3"); }),
  washing: () => box(50, 28, (s) => { s.rect(0, 2, 2, 26, "bark1"); s.rect(48, 2, 2, 26, "bark1"); s.rect(1, 4, 48, 1, "ink"); for (let i = 0; i < 3; i += 1) { s.rect(4 + i * 15, 5, 13, 17, "ink"); s.rect(5 + i * 15, 5, 11, 16, ["bone4", "blue4", "pink4"][i]); } }),
  float: () => box(6, 8, (s) => { s.rect(1, 1, 4, 3, "red3"); s.rect(1, 4, 4, 3, "bone4"); }),
  door: () => box(18, 22, (s) => { slab(s, 0, 0, 18, 22, "bark"); s.set(13, 12, "gold4"); }),
  waterfall: () => box(34, 46, (s) => { for (let x = 0; x < 34; x += 1) for (let y = 0; y < 46; y += 1) s.set(x, y, (x * 7 + y * 2) % 11 < 3 ? "ice4" : "ice3"); }),
  // Rope and planks, joined up to whatever's next to it: up, right, down, left.
  walk: (act) => box(18, 24, (s) => {
    const [u, r, d, l] = [...(act || "1010")].map(Number);
    const across = (r || l) && !(u || d);
    s.rect(4, 20, 3, 3, "leaf1"); s.rect(12, 20, 3, 3, "leaf1");
    s.rect(1, 2, 16, 16, "ink");
    if (across) for (let x = 0; x < 16; x += 4) { s.rect(1 + x, 3, 3, 13, "bark4"); s.rect(1 + x, 3, 3, 2, "bark5"); s.rect(1 + x, 14, 3, 2, "bark3"); } else for (let y = 0; y < 16; y += 4) { s.rect(2, 2 + y, 14, 3, "bark4"); s.rect(2, 2 + y, 14, 1, "bark5"); }
    if (!u) s.rect(1, 1, 16, 1, "bone3"); if (!d) { s.rect(1, 18, 16, 2, "bark2"); s.rect(1, 17, 16, 1, "bone3"); } if (!l) s.rect(0, 2, 1, 16, "bone3"); if (!r) s.rect(17, 2, 1, 16, "bone3");
  }),
  rungs: () => box(12, 20, (s) => { s.rect(1, 0, 2, 20, "bark2"); s.rect(9, 0, 2, 20, "bark2"); for (let y = 2; y < 20; y += 4) { s.rect(1, y + 1, 10, 1, "ink"); s.rect(1, y, 10, 1, "bark5"); } }),
  peek: (act) => box(9, 5, (s) => { s.rect(0, 0, 9, 5, "ink"); if (act !== "shut") { s.rect(2, 1, 2, 2, "white"); s.rect(6, 1, 2, 2, "white"); } }),
  bramble: () => box(20, 22, (s) => { s.oval(10, 13, 10, 9, "ink"); s.oval(10, 13, 9, 8, "leaf1"); for (let i = 0; i < 6; i += 1) { s.line(2 + i * 3, 21, 16 - i * 2, 4 + (i % 3) * 3, "leaf2"); s.set(4 + i * 2, 7 + ((i * 5) % 11), "leaf4"); } s.set(6, 9, "pink3"); s.set(13, 13, "pink3"); s.set(9, 16, "pink4"); }),
  thorns: () => box(16, 12, (s) => { for (const [a, b, c, d] of [[0, 9, 8, 3], [15, 10, 7, 5], [2, 11, 13, 7], [1, 5, 6, 10]]) { s.line(a, b + 1, c, d + 1, "ink"); s.line(a, b, c, d, "leaf2"); } for (const [x, y] of [[4, 5], [11, 6], [8, 9]]) { s.rect(x - 1, y - 1, 3, 3, "ink"); s.rect(x - 1, y - 1, 2, 2, "pink3"); } }),
  // A crooked tree with a face you can only see if you're already worried.
  "tree-dead": () => box(38, 44, (s) => {
    const limb = (x, y, a, b, w) => { for (let i = 0; i < w; i += 1) s.line(x + i, y, a + (i >> 1), b, i === 0 ? "bark2" : i === w - 1 ? "bark4" : "bark3"); };
    s.oval(19, 41, 9, 2, "ink");
    const edge = (x, y, a, b, w) => { s.line(x - 1, y, a - 1, b, "ink"); s.line(x + w, y, a + (w >> 1) + 1, b, "ink"); };
    for (const f of [edge, limb]) { f(15, 41, 17, 24, 8); f(17, 25, 13, 13, 5); f(13, 14, 5, 9, 3); f(14, 14, 15, 3, 3); f(20, 24, 27, 14, 4); f(27, 15, 35, 11, 2); f(27, 15, 28, 5, 2); f(6, 9, 2, 14, 2); f(34, 11, 35, 17, 2); }
    s.rect(17, 29, 2, 3, "ink"); s.rect(22, 29, 2, 3, "ink"); s.rect(18, 35, 5, 2, "ink"); s.set(19, 34, "ink"); s.set(22, 34, "ink");
    s.rect(33, 7, 4, 3, "ink"); s.rect(35, 5, 3, 3, "ink"); s.set(36, 6, "gold4");
  }),
  headstone: () => box(14, 17, (s) => { s.oval(7, 7, 6, 6, "ink"); s.rect(1, 7, 13, 9, "ink"); s.oval(7, 7, 5, 5, "wall3"); s.rect(2, 7, 11, 8, "wall3"); s.oval(6, 6, 3, 3, "wall4"); s.rect(4, 7, 6, 1, "wall1"); s.rect(4, 9, 5, 1, "wall1"); s.rect(4, 11, 3, 1, "wall1"); s.rect(1, 13, 4, 3, "leaf2"); s.rect(10, 14, 4, 2, "leaf3"); }),
  glowcap: () => box(16, 14, (s) => { for (const [x, y, r] of [[5, 6, 4], [11, 9, 3]]) { s.rect(x - 1, y, 3, 13 - y, "ink"); s.rect(x, y, 1, 12 - y, "bone4"); s.oval(x, y - 1, r + 1, r - 1, "ink"); s.oval(x, y - 1, r, r - 2, "ice3"); s.set(x - 1, y - 2, "white"); s.set(x + 1, y - 1, "ice4"); } s.set(4, 9, "ink"); s.set(6, 9, "ink"); }),
  shell: () => box(9, 8, (s) => { s.oval(4, 4, 4, 3, "ink"); s.oval(4, 4, 3, 2, "pink4"); s.set(3, 3, "bone4"); s.set(5, 5, "pink3"); }),
  bottle: () => box(14, 8, (s) => { s.rect(0, 2, 10, 5, "ink"); s.rect(1, 3, 8, 3, "leaf4"); s.rect(3, 3, 4, 2, "bone4"); s.rect(10, 3, 4, 3, "ink"); s.rect(10, 4, 2, 1, "leaf3"); s.rect(12, 4, 1, 1, "orange3"); }),
  tray: () => box(18, 12, (s) => { s.oval(9, 9, 8, 3, "ink"); s.oval(9, 8, 7, 2, "bone3"); for (const x of [5, 9, 13]) { s.rect(x - 1, 2, 3, 5, "ink"); s.rect(x, 3, 1, 3, "gold4"); } }),
  bucket: () => box(12, 12, (s) => slab(s, 0, 1, 12, 11, "bark")),
  chime: (act) => box(12, 16, (s) => { s.rect(1, 0, 10, 2, "bark2"); for (let i = 0; i < 3; i += 1) s.rect(2 + i * 3 + (act === "swinging" && i === 1 ? 1 : 0), 2, 1, 7 + i * 2, "gold4"); }),
  inn: () => box(66, 60, (s) => { slab(s, 0, 24, 66, 36, "bone"); slab(s, 0, 4, 66, 24, "red"); }),
  pillar: () => box(16, 34, (s) => { s.rect(1, 28, 14, 6, "ink"); s.rect(2, 29, 12, 4, "wall3"); s.rect(3, 5, 10, 24, "ink"); s.rect(4, 5, 8, 23, "wall2"); s.rect(4, 5, 3, 23, "wall4"); s.rect(10, 5, 2, 23, "wall1"); s.rect(1, 0, 14, 6, "ink"); s.rect(2, 1, 12, 4, "wall3"); s.rect(2, 1, 12, 1, "wall4"); }),
  bookcase: () => box(16, 28, (s) => { slab(s, 0, 0, 16, 28, "bark", 2); for (let j = 0; j < 3; j += 1) { s.rect(2, 3 + j * 8, 12, 6, "ink"); for (let i = 0; i < 5; i += 1) s.rect(2 + i * 2 + (i > 2 ? 1 : 0), 4 + j * 8 + ((i + j) % 2), 2, 5 - ((i + j) % 2), ["red3", "blue3", "leaf3", "gold3", "purple3"][(i + j * 2) % 5]); } }),
  watcher: (act, f) => box(24, 26, (s) => { s.oval(12, 11, 11, 10, "ink"); s.oval(12, 11, 10, 9, "purple3"); s.oval(9, 7, 5, 3, "purple4"); if (act === "shut" || act === "sleep") s.rect(5, 11, 14, 2, "ink"); else { s.oval(12, 11, 7, act === "spot" ? 7 : 5, "bone4"); s.oval(12 + [0, 2, 0, -2][f % 4], 11, 3, 3, act === "spot" ? "red2" : "ink"); } for (let i = 0; i < 3; i += 1) s.rect(7 + i * 4, 20, 2, 3 + ((i + f) % 3), "purple2"); }),
  fluff: (act, f) => box(11, 10, (s) => { s.oval(5, 5 - (f % 2), 5, 4, "ink"); s.oval(5, 5 - (f % 2), 4, 3, "bone4"); s.set(4, 4 - (f % 2), "ink"); s.set(7, 4 - (f % 2), "ink"); }),
  "": () => box(14, 20, (s) => { s.oval(7, 12, 6, 8, "ink"); s.oval(7, 12, 5, 7, "purple2"); s.set(5, 9, "bone4"); s.set(9, 9, "bone4"); }),
};
const BOX = Object.fromEntries(Object.keys(SHAPES).map((k) => [k, true]));

function propOf(name, act, f, more) {
  const old = lookOf(more.look || "wick");
  if (name === "chest") return G.chest(act === "open", false);
  if (name === "hum-chest") return G.chest(act === "open", true);
  if (name === "torch-stand") return G.torch(act === "lit", f);
  if (name === "fire" || name === "torch") return name === "torch" ? G.torch(true, f) : G.fire(f);
  if (name === "lamp") return G.lamp(act === "lit" || act === "catching", f);
  if (name === "well") return G.way("well", false);
  if (name === "cave") return G.way("cave", false);
  if (name === "ladder") return G.way("ladder", true);
  if (name === "lever") return G.lever(act === "on" ? 1 : 0);
  if (name === "gate") return G.gate(old, act !== "open");
  if (name === "house" || name === "bakery") return G.house((more.tone || 0) + (name === "bakery" ? 1 : 0));
  if (["tree", "rock", "palm", "post", "stump", "bush", "crate", "lobster-pot", "tall"].includes(name)) return G.prop(old, "o", more.gx || 0, more.gy || 0);
  if (name === "low") return G.prop(old, "b", more.gx || 0, more.gy || 0);
  if (name === "exit") return G.door(old, act === "shut");
  return null;
}

/* ---------- bigger than one picture ---------- */

const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const WOOD = ["#4c331e", "#9a6d3f", "#c79a5b", "#e3bc7c"];
const LIFT = 12;

// One tile of a bridge up in the trees, with legs wherever there's nothing
// in front of it, and a rope along each side.
export function deck(ctx, a, b, p, x, y) {
  const on = (i, j) => (p.t[y + j] || [])[x + i] === "A";
  const box = (c, i, j, w, h) => { ctx.fillStyle = c; ctx.fillRect(a + i, b + j - LIFT, w, h); };
  const [u, r, d, l] = [on(0, -1), on(1, 0), on(0, 1), on(-1, 0)];
  const across = (on(1, 0) && on(2, 0)) || (on(-1, 0) && on(-2, 0));
  box(WOOD[0], 0, 0, 16, 16);
  if (across) for (let i = 0; i < 16; i += 4) { const c = grain(x * 4 + (i >> 2), y >> 1, 3); box(c > 0.6 ? WOOD[3] : c > 0.2 ? WOOD[2] : WOOD[1], i, 0, 3, 16); } else for (let j = 0; j < 16; j += 4) { const c = grain(x >> 1, y * 4 + (j >> 2), 3); box(c > 0.6 ? WOOD[3] : c > 0.2 ? WOOD[2] : WOOD[1], 0, j, 16, 3); }
  const foot = (p.t[y + 1] || [])[x] === "I";
  if (!d) { box(WOOD[1], 0, 16, 16, 3); box(WOOD[0], 0, 19, 16, 1); if (!foot) { ctx.fillStyle = "rgba(14,30,34,.4)"; ctx.fillRect(a, b + 8, 16, 7); for (const i of l && r ? [6] : [2, 11]) { box(WOOD[0], i, 20, 4, LIFT - 5); box(WOOD[1], i + 1, 20, 2, LIFT - 6); } } }
  const post = (i, j) => { box("#2c1c18", i - 1, j - 7, 4, 9); box(WOOD[2], i, j - 6, 2, 7); box(WOOD[3], i, j - 6, 1, 2); };
  const rope = "#f0dcb0";
  if (!u && (p.t[y - 1] || [])[x] !== "I") { box("#2c1c18", 0, -4, 16, 1); box(rope, 0, -5, 16, 1); post(l ? 7 : 0, 1); if (!r) post(14, 1); }
  if (!l) { box("#2c1c18", 1, -5, 1, 16); box(rope, 0, -6, 1, 16); post(0, 2); post(0, 13); }
  if (!r) { box("#2c1c18", 14, -5, 1, 16); box(rope, 15, -6, 1, 16); post(14, 2); post(14, 13); }
}

// The ladder at the end of one. Two tiles share a wide one.
export function climb(ctx, a, b, p, x, y) {
  const left = (p.t[y] || [])[x - 1] !== "I";
  const right = (p.t[y] || [])[x + 1] !== "I";
  const behind = (p.t[y + 1] || [])[x] === "A";
  const box = (c, i, j, w, h) => { ctx.fillStyle = c; ctx.fillRect(a + i, b + j, w, h); };
  const [top, end] = behind ? [-4, 8] : [-LIFT + 2, 15];
  if (!behind) { ctx.fillStyle = "rgba(14,30,34,.3)"; ctx.fillRect(a + 3, b + 12, 13, 4); }
  for (let j = top + 2; j < end - 1; j += 4) { box("#2c1c18", left ? 3 : 0, j + 1, left || right ? 13 : 16, 2); box(WOOD[3], left ? 3 : 0, j, left || right ? 13 : 16, 2); }
  if (left) { box("#2c1c18", 1, top, 4, end - top); box(WOOD[2], 2, top, 2, end - top - 1); }
  if (right) { box("#2c1c18", 11, top, 4, end - top); box(WOOD[2], 12, top, 2, end - top - 1); }
}

const STONE = ["#22302f", "#465650", "#66766c", "#869684", "#aebaa0"];
const MOSS = ["#2f5a44", "#4f8450", "#8cb45c"];

// The top of an old wall you can walk along: worn slabs, a broken kerb
// either side with moss on it, and the front of it where it ends.
export function walk(ctx, a, b, p, x, y) {
  const on = (i, j) => { const k = (p.t[y + j] || [])[x + i]; return k === "A"; };
  const [u, r, d, l] = [on(0, -1), on(1, 0), on(0, 1), on(-1, 0)];
  const box = (c, i, j, w, h) => { ctx.fillStyle = c; ctx.fillRect(a + i, b + j - LIFT, w, h); };
  box(STONE[2], 0, 0, 16, 16);
  // big slabs, two tiles across, staggered
  for (let j = 0; j < 16; j += 8) {
    const row = y * 2 + (j >> 3);
    for (let i = -16; i < 16; i += 1) {
      const wx = x * 16 + i + (row % 2) * 7;
      if (wx % 14 !== 0) continue;
      const v = grain(wx / 14, row, 21);
      const w = 13;
      const c = v > 0.66 ? STONE[4] : v > 0.25 ? "#9cab96" : STONE[3];
      const s0 = Math.max(0, i); const e = Math.min(16, i + w);
      if (e > s0) { box(c, s0, j, e - s0, 7); box("#c6d0b6", s0, j, e - s0, 1); if (v > 0.85) box(MOSS[2], s0 + 1, j + 4, Math.min(4, e - s0 - 1), 3); }
    }
  }
  const foot = (p.t[y + 1] || [])[x] === "I";
  const head = (p.t[y - 1] || [])[x] === "I";
  if (!d && !foot) { for (let j = 0; j < LIFT; j += 1) { const row = Math.floor(j / 4); for (let i = 0; i < 16; i += 1) box(j % 4 === 3 || (i + (row % 2) * 4) % 8 === 0 ? STONE[1] : STONE[2], i, 16 + j, 1, 1); } box(STONE[0], 0, 16 + LIFT, 16, 1); }
  // the kerb: a lump here, a gap there
  const kerb = (i, j, w, n) => { const h = 3 + Math.floor(grain(x * 2 + n, y * 2, 23) * 4); if (grain(x + n, y, 24) < 0.16) return; box(STONE[0], i - 1, j - h - 1, w + 2, h + 6); box(STONE[3], i, j - h, w, 3); box(MOSS[grain(x, y + n, 25) > 0.5 ? 2 : 1], i, j - h, w, 2); box(STONE[2], i, j - h + 3, w, h + 1); };
  if (!u && !head) { kerb(1, 2, 6, 1); kerb(9, 2, 6, 2); }
  if (!l) { box(STONE[0], 0, 0, 1, 16); kerb(0, 5, 3, 3); kerb(0, 13, 3, 4); }
  if (!r) { box(STONE[0], 15, 0, 1, 16); kerb(13, 5, 3, 5); kerb(13, 13, 3, 6); }
  // its side, down to the grass
  if (!l && !d) box(STONE[0], 0, 16, 1, LIFT);
  if (!r && !d) box(STONE[0], 15, 16, 1, LIFT);
}

// Wide steps, with the light on the front of every tread. `rock` is the
// colour of whatever they were cut out of.
const CUT = { stone: ["#2c3a38", "#5c6c62", "#94a28c", "#c6d0b6"], pink: ["#5a2430", "#a8545a", "#eab084", "#ffe0b0"] };
export function steps(ctx, a, b, p, x, y, rock = "stone") {
  const at = (i, j) => (p.t[y + j] || [])[x + i];
  const c = CUT[rock];
  const [left, right] = [at(-1, 0) !== "I", at(1, 0) !== "I"];
  const box = (k, i, j, w, h) => { ctx.fillStyle = k; ctx.fillRect(a + i, b + j, w, h); };
  const behind = at(0, 1) === "A";
  const [top, end] = rock === "pink" ? [at(0, -1) === "I" ? 0 : -8, 16] : behind ? [-2, 6] : [-LIFT + 4, 16];
  const [i, w] = [left ? 1 : 0, 16 - (left ? 1 : 0) - (right ? 1 : 0)];
  box(c[0], left ? 0 : 0, top, 16, end - top);
  for (let j = top; j < end; j += 4) { box(c[2], i, j, w, 2); box(c[3], i, j, w, 1); box(c[1], i, j + 2, w, 1); }
}
// A tile of an old wall: never the same height twice, moss on top, and it
// tails off where it ends.
export function wall(ctx, a, b, p, x, y) {
  const on = (i, j) => (p.t[y + j] || [])[x + i] === "K" || (p.t[y + j] || [])[x + i] === "G";
  const [r, d, l] = [on(1, 0), on(0, 1), on(-1, 0)];
  const box = (c, i, j, w, h) => { ctx.fillStyle = c; ctx.fillRect(a + i, b + j, w, h); };
  for (let i = 0; i < 16; i += 1) {
    const e = Math.min(l ? 16 : i, r ? 16 : 15 - i);
    const n = grain(x * 3 + Math.floor(i / 5.4), y, 7);
    // Low enough that the ground behind it's still ground.
    const h = Math.round((d ? 6 : 7) + n * 3 - (e < 3 ? 3 - e : 0));
    // the top of it, then the front of it down to the ground
    const back = on(0, -1) ? 0 : 5;
    box(STONE[0], i, back - h - 1, 1, 17 + h - back);
    for (let j = back - h; j < 16 - (d ? 0 : h); j += 1) { const m = grain(Math.floor((i + x * 16) / 3), Math.floor((j + y * 16) / 2), 5); box(m > 0.62 ? MOSS[2] : m > 0.3 ? MOSS[1] : STONE[4], i, j, 1, 1); }
    if (!d) for (let j = 16 - h; j < 15; j += 1) {
      const row = Math.floor((j + 40) / 5);
      const seam = (j + 40) % 5 === 4 || (i + x * 16 + (row % 2) * 4) % 9 === 0;
      const v = grain(Math.floor((i + x * 16 + (row % 2) * 4) / 9), row + y * 4, 8);
      box(seam ? STONE[1] : j === 16 - h ? STONE[4] : v > 0.7 ? STONE[3] : v > 0.16 ? STONE[2] : MOSS[0], i, j, 1, 1);
    }
    if ((!l && i === 0) || (!r && i === 15)) box(STONE[0], i, back - h, 1, 16 + h - back);
  }
  if (!d) { ctx.fillStyle = "rgba(14,30,34,.35)"; ctx.fillRect(a, b + 15, 16, 3); }
  // What's left of an arch, reaching for the other side.
  for (const s of [1, -1]) {
    let gap = 1;
    while (gap < 5 && [";", ":"].includes(p.t[y][x + s * gap])) gap += 1;
    if (gap < 2 || gap > 4 || p.t[y][x + s * gap] !== "K" || on(0, 1) === on(0, 9) && d) continue;
    // Whole from one side, and most of the way from the other. A few stones short is what makes it old.
    const whole = grain(Math.min(x, x + s * gap), y, 11) > 0.3;
    const reach = whole || s > 0 ? (gap - 1) * 8 + 1 : Math.round((gap - 1) * 8 * 0.55);
    for (let i = 0; i < reach; i += 1) { const px = s > 0 ? 16 + i : -1 - i; const u = 1 - i / ((gap - 1) * 8); const up = Math.round(-20 - Math.sqrt(1 - u * u) * 9); box(STONE[0], px, up - 1, 1, 9); box(i % 5 === 4 ? STONE[1] : STONE[3], px, up, 1, 6); box(grain(i, x, 2) > 0.5 ? MOSS[1] : MOSS[2], px, up, 1, 2); }
    box(STONE[0], s > 0 ? 9 : 0, -24, 7, 20); box(STONE[3], s > 0 ? 10 : 1, -23, 5, 19); box(MOSS[1], s > 0 ? 10 : 1, -23, 5, 2);
  }
}

// Flagstones, with grass coming up through most of them.
export function paving(p) {
  const c = document.createElement("canvas");
  c.width = p.w * 16; c.height = p.h * 16;
  const ctx = c.getContext("2d");
  const on = (x, y) => (p.t[y] || [])[x] === ";" || (p.t[y] || [])[x] === "K" || (p.t[y] || [])[x] === "G";
  for (let y = 0; y < p.h * 2; y += 1) for (let x = -1; x < p.w * 2; x += 1) {
    const [w, h] = [11 + Math.floor(grain(x, y, 1) * 4), 7];
    const [a, b] = [x * 12 + (y % 2) * 6, y * 8];
    if (!on(Math.floor((a + w / 2) / 16), Math.floor((b + 4) / 16))) continue;
    const n = grain(x, y, 2);
    if (n < 0.16) continue; // gone
    const tone = n > 0.7 ? "#a8b49c" : n > 0.4 ? "#94a28c" : "#84947e";
    ctx.fillStyle = "#4a6450"; ctx.fillRect(a, b, w, h + 1);
    ctx.fillStyle = tone; ctx.fillRect(a, b, w - 1, h);
    ctx.fillStyle = "#c0c8ac"; ctx.fillRect(a + 1, b, w - 3, 1);
    ctx.fillStyle = "#5e9454"; const k = Math.floor(grain(x, y, 4) * 4); if (k < 2) ctx.fillRect(a, b + 4, 2 + k, 3); if (n > 0.85) { ctx.fillStyle = "#64745f"; ctx.fillRect(a + 3, b + 1, 1, 2); ctx.fillRect(a + 4, b + 3, 2, 1); ctx.fillRect(a + 6, b + 4, 1, 2); }
  }
  return c;
}

/* ---------- the one call ---------- */

export function draw(ctx, name, x, y, { act = "stand", dir = "down", t = 0, flip = false, look: at = "wick", tone = 0, gx = 0, gy = 0, turn = "" } = {}) {
  const [shelfName, id] = name.split("/");
  look = lookOf(at);
  let s;
  if (shelfName !== "map") {
    const f = Math.floor(t / 130) % 4;
    const has = !!SHAPES[id] && BOX[id];
    s = sprite(`prop${id}|${act}|${has ? 0 : f}|${tone}|${gx % 5},${gy % 5}`, () => (has ? SHAPES[id](act, f) : propOf(id, act, f, { look: at, tone, gx, gy }) || SHAPES[""](act, f)));
  } else if (id === "cat" || SHAPES[id]) {
    const f = Math.floor(t / 180) % 8;
    s = sprite(`${id}|${act}|${f}`, () => (id === "cat" ? drawPal("cat", { t: f / 8 }, 0.36) : SHAPES[id](act, f)));
  } else {
    const f = Math.floor(t / 90) % 16;
    const k = BEASTS[id];
    s = sprite(`${id}|${act}|${f}`, () => (k && DRAW[k] ? beast(k, { t: f / 16, mad: act === "spot" ? 1 : 0, w: act === "spot" ? 0.5 : 0, type: "shadow" }, id === "landlord" ? 0.46 : 0.3) : SHAPES[""](act, f)));
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip || turn === "\\" || (dir === "right" && shelfName === "map")) ctx.scale(-1, 1);
  ctx.drawImage(s.c, -s.ox, -s.oy);
  ctx.restore();
}
