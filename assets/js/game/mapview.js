/*
  The Long Road to Dawnspire: putting a frame of the map together.

  Every drawing comes from look.js, which paints the ground and sorts
  whoever's standing on it. This file says who's where and what they're
  doing, and draws the things that are rules and not pictures: where
  somebody's looking, the wind, the tide, and the way you're going.
*/

import { dense, sheetOf, MAP } from "./dense.js?v=k3";
import { spare, rehearse, bits } from "./slack.js?v=k3";
import { closeup, drawing } from "./bust.js?v=k3";
import { drawingsOf } from "./figures.js?v=k3";
import { Look } from "./look.js?v=k3";
import { LANDS, HALLS, seaAt, offshore, wayOut } from "./land.js?v=k3";
import { bayer } from "./tiles.js?v=k3";
import { inHand } from "./loot.js?v=k3";
import { shade } from "./shadow.js?v=k3";
import { guard } from "./guard.js?v=k3";
import { lines, strung, lamps } from "./strings.js?v=k3";
import * as San from "./sanctum.js?v=k3";
import { floorOf as denFloor } from "./dens.js?v=k3";
import * as Hedge from "./hedge.js?v=k3";
import { edged, understory, glowing, lone, prickly, lamps as nooks } from "./understory.js?v=k3";
import { shellOf, gardenOf, marks, isGarden } from "./shell.js?v=k3";
import { fine, num, prick } from "./fine.js?v=k3";
import * as Rise from "./rise.js?v=k3";
import { Plate, INT, css as ink, dith } from "./tiles.js?v=k3";
import { flame } from "./flame.js?v=k3";
import * as Glow from "./glow.js?v=k3";
import { TOUCH, nameAt, lean, pickOf, chance as grain } from "./touch.js?v=k3";
import { T, FACE, STEP, BOAT, seenBy, tileAt, windy, sunbeam, kinds, INSIDE } from "./castle.js?v=k3";

// Ground painted past the edge of the map, for windows wider than a room.
// Mist in the same dots as everything else, thinner towards its edges.
// Where somebody's looking: the whole of it, one shape with an edge, so you
// can tell to the square where it stops. Red for a look, violet for an eye.
// look1 and eye1: you're a step from it.
const SIGHT = { look: ["#d83844", "rgba(176,56,68,.85)", "rgba(92,20,40,.6)"], look1: ["#e8303c", "#ffb0a0", "#7c1024"], eye: ["#8c3cdc", "rgba(140,84,196,.85)", "rgba(60,20,112,.6)"], eye1: ["#8c3cdc", "#ecd8ff", "#3c1470"], hunt: ["#ff2c1c", "#ffffff", "#8c0c10"], ring: [0, "rgba(216,72,84,.8)", "rgba(92,20,40,.55)"], ring1: [0, "#ffb0a0", "#7c1024"] }; // ring: a big one's, only the edge of it
const hatches = new Map(), ways = {};
// By the pink steps: the step in the ground, as bands from hedge to hedge. For every column of one: where it starts, and where its foot is (in squares).
const cliffs = (p) => {
  const ys = p.t.flatMap((r, y) => (r.includes("I") ? [y] : [])); if (!ys.length) return null;
  const at = (x, y) => (p.t[y] || [])[x], rock = (x, y) => ["#", "I"].includes(at(x, y)), runs = [];
  for (let x = 1; x < p.w - 1; x += 1) for (let y = Math.max(1, ys[0] - 3); y <= Math.min(p.h - 2, ys[ys.length - 1] + 3); y += 1) {
    if (!rock(x, y) || rock(x, y - 1)) continue; let d = 1; while (d < 7 && rock(x, y + d)) d += 1; if (d < 6 && y > 1 && y + d < p.h - 1) runs.push({ x, top: y, foot: y + d }); }
  const bands = [], done = new Set();
  for (const r of runs) { if (done.has(r)) continue; const band = [r]; done.add(r); for (const b of band) for (const q of runs) if (!done.has(q) && Math.abs(q.x - b.x) === 1 && q.top <= b.foot && q.foot >= b.top) { done.add(q); band.push(q); } if (band.some((b) => at(b.x, b.top) === "I" || at(b.x, b.foot - 1) === "I")) bands.push(band.sort((m, n) => m.x - n.x)); }
  for (const b of bands) for (const [d, q] of [[-1, b[0]], [1, b[b.length - 1]]]) for (let n = 1; n < 3; n += 1) b[d < 0 ? "unshift" : "push"]({ ...q, x: q.x + d * n, past: true }); // on in under the trees
  return bands;
};
// What there is when there's no more of a place: the wall's own dark, or the dark under the trees, or deep water.
const past = (p) => ink(onHill(p) ? "blue:0" : HALLS[p.look] ? HALLS[p.look].out : { field: "leaf:1", desert: "wood:1", seaside: "sea:0", cave: "ink:0" }[p.look] || "moss:0");
// Its last few squares thin out into that, through the check.
const hems = new Map();
function hem(ctx, p, x, w, h, right) {
  const k = past(p), key = `${k}${right ? 1 : 0}`; if (!hems.has(key)) hems.set(key, fine(72, 48, (i, j) => { const u = (right ? i : 71 - i) / 71; return u ** 1.5 * 1.08 > dith(i, j) ? k : 0; }));
  const im = hems.get(key); for (let y = -(((this_y(ctx) % 32) + 32) % 32); y < h; y += 32) ctx.drawImage(im, x, y); void w;
}
const this_y = (ctx) => ctx.seenFrom || 0;
const onHill = (p) => p.way === "homeward" && p.foes.some((f) => f.boss); // the last place of all: nothing up there but her
// Whoever's part of the floor, and what they're set in: how big, how far its middle is over their foot, and what's in it.
const SET = { pondman: [108, 84, 77, "pond"], undertow: [118, 58, 38, "sea"], tangle: [104, 54, 36, "earth"], mill: [96, 52, 36, "stone"] };
// A stub of candle, its foot at x, y: with a flame, or with only a wick.
const stub = {};
function candle(ctx, x, y, on) {
  const c = (stub[on ? 1 : 0] ||= (() => { const R = on ? ["...o...", "..ooo..", "..oyo..", "..oyo..", "...w...", ".kkkkk.", ".kcedk.", ".kcedk.", ".kcedk.", "kggGggk", ".kkkkk."] : [".......", ".......", ".......", "...k...", "...w...", ".kkkkk.", ".kbabk.", ".kbabk.", ".kbabk.", "kssssk.", ".kkkkk."], K = { o: "#ff9a30", y: "#fff4b0", w: "#241f2b", k: "#17131c", c: "#f6ecd0", e: "#ead9b4", d: "#c49c70", g: "#b57c34", G: "#e8c878", b: "#84868f", a: "#a5a6a6", s: "#656674" }; return fine(7, 11, (i, j) => K[R[j][i]] || 0); })());
  ctx.stamp(c, 0, 0, 7, 11, x, y, -3, -10);
}
let soon = null;
const soonTile = () => (soon ||= fine(24, 24, (i, j) => (i % 5 < 2 && (j + ((i / 5) & 1) * 2) % 5 < 2 ? "#ff9c94" : 0)));
// Slanting lines, thin and even, over a wash of the same colour.
function hatch(how, step) {
  const key = how + step;
  if (!hatches.has(key)) { const [r, g, b] = [1, 3, 5].map((n) => parseInt(SIGHT[how][0].slice(n, n + 2), 16)), hot = how === "hunt", wash = `rgba(${r},${g},${b},${hot ? 0.42 : how.endsWith("1") ? 0.28 : 0.13})`, line = `rgba(${r},${g},${b},${hot ? 0.8 : how.endsWith("1") ? 0.62 : 0.26})`; hatches.set(key, fine(24, 24, (i, j) => ((i + j + step) % 12 < 2 ? line : wash))); }
  return hatches.get(key);
}

// The shine on a window you can look out of: a slant of light across the glass, in dots.
function glint(ctx, x, foot, u) {
  const at = Math.round(-10 + u * 60); ctx.fillStyle = "#fffbe4";
  for (let j = 0; j < 33; j += 1) for (const k of [0, 1, 2, 3, 6]) { const i = at - 33 + j + k; if (i > 6 && i < 21) prick(ctx, x, foot, i - 14, j - 48); }
}
// Fog: one wide piece that joins up with itself, worked out once. It slides over the picture in whole dots, two of them at two speeds.
const FW = 288, FH = 192, fogs = {};
const wrapped = (cw, ch, s) => { // hills and hollows that join up at the edges
  const n = FW / cw, m = FH / ch, H = Array.from({ length: (n + 1) * (m + 1) }, (_, i) => grain((i % (n + 1)) % n, Math.floor(i / (n + 1)) % m, s)), at = (t) => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x / cw), j = Math.floor(y / ch), f = at(x / cw - i), g = at(y / ch - j), q = j * (n + 1) + i, a = H[q] + (H[q + 1] - H[q]) * f; return a + (H[q + n + 1] + (H[q + n + 2] - H[q + n + 1]) * f - a) * g; };
};
const fogOf = (thick) => (fogs[thick] ||= (() => { const A = wrapped(96, 32, 7), B = wrapped(36, 16, 8); return fine(FW, FH, (i, j) => { const w = A(i, j), v = w * 0.62 + B(i, j) * 0.38, d = (v - (thick ? 0.47 : 0.55)) * 7; if (d <= dith(i, j)) return 0; const up = A(i, (j + 5) % FH) < w && (d - 0.7) * 1.4 > dith(i, j); return thick ? (up ? "rgba(214,226,234,.44)" : "rgba(184,202,216,.36)") : up ? "rgba(112,142,190,.3)" : "rgba(92,118,170,.26)"; }); })());
function fog(ctx, w, h, ox, oy, slide, thick) {
  const im = fogOf(thick), x0 = Math.round(((((slide - ox) * MAP) % FW) + FW) % FW) - FW, y0 = Math.round((((-oy * MAP) % FH) + FH) % FH) - FH;
  for (let y = y0; y < h * MAP; y += FH) for (let x = x0; x < w * MAP; x += FW) ctx.own.drawImage(im, x, y);
}
const mists = new Map();
const OUTSIDE = new Set(["desert", "seaside", "forest", "field"]);
// Sun through leaves: a scatter of round bright holes in a patch of shade.
const dapples = [];
function dapple(n) {
  if (!dapples[n]) {
    const w = 168, h = 114, holes = [...Array(34)].map((_, i) => [grain(i, n, 1) * w, grain(n, i, 2) * h, 4 + grain(i, n, 3) * 9]);
    dapples[n] = fine(w, h, (i, j) => { const d = Math.hypot((i - w / 2) / (w / 2), (j - h / 2) / (h / 2)) + Math.sin(i / 13 + n) * 0.08 + Math.sin(j / 9 + n * 2) * 0.08; if (d > 1) return 0; let v = Math.min(1, (1 - d) * 3) * 1.1; for (const [a, b, q] of holes) { const e = Math.hypot(i - a, (j - b) * 1.4) / q; if (e < 1.3) v -= (1.3 - e) * 1.5; } return v > dith(i, j) ? "rgba(18,44,58,.2)" : 0; });
  }
  return dapples[n];
}
// The lamp's own light on the ground: solid in the middle, thinning out in dots.
let swept = null;
function ray(h) { // counted in dots
  if (!swept || swept.height < h) swept = fine(90, Math.ceil(h / 4) * 4, (i, j) => ((1 - Math.abs(i - 44.5) / 45) * 0.82 > dith(i, j) ? "#fff6c0" : 0));
  return swept;
}
const lampglow = [];
function mist(r) {
  const R = Math.round(r * 1.5);
  if (!mists.has(r)) mists.set(r, fine(R * 2, 45, (i, j) => { const d = ((i - R) / R) ** 2 + ((j - 22) / (19 + Math.sin(i / 10) * 3)) ** 2; return d < 1 && dith(i, j) < 0.44 * (1 - d) ? (j > 22 + Math.sin(i / 13) * 4 ? "#b4c4d8" : "#eef4f8") : 0; }));
  return mists.get(r);
}
// A computer sees further to the sides than a phone does, so there has to be
// something there. The bigger picture costs memory, so phones don't get it.
const PX = typeof screen !== "undefined" && Math.max(screen.width, window.innerWidth) > 1000 ? 17 : 6;
const PY = 9;
export const PAD = { x: PX, y: PY };
const DIR = { u: "up", d: "down", l: "left", r: "right" };
const FOE = { sweeper: "broom-robot", pondman: "pond-man", ogre: "dune-ogre", crab: "teapot-crab", sandgolem: "sand-golem", cavewolf: "cave-wolf", woodwolf: "wood-wolf", crow: "storm-crow", boiler: "boiler-golem", longshadow: "long-shadow", nightwatch: "night-watch", lampmoths: "lamp-moths" };
// A beach with the sea down both sides, right to the way you came in.
const spit = (p) => p.look === "seaside" && !p.under && p.t[p.h - 2][1] === "S" && p.t[p.h - 2][p.w - 2] === "S";
// The lantern hangs from their hand from the day it's found, lit up or not.
const carried = (run) => { const g = inHand(run); return run && run.torch && !g.includes("torch") ? [...g, "torch"] : g; };
export const mapName = (id) => `map/${FOE[id] || id}`;
const CASTLE = Object.fromEntries([...INSIDE].map((k) => [k, true]));
const STANDS = { sweeper: "gardener", "net-mender": "maid" }; // till they're drawn
// Whose house it is by the look of it.
const houseOf = (p, o) => (p.type === "home" ? (o.mine ? "house-red" : o.hers ? "house-rose" : "house-blue") : p.look === "seaside" ? (p.type === "town" ? "house-stilt" : "house-teal") : p.look === "desert" ? "house-sand" : `house-${["straw", "teal", "blue", "rose"][o.tone % 4 || 0]}`);
const LINK = { ladder: "ladder", roof: "buried-roof", door: "door", well: "well", hatch: "ladder-down", "cave-mouth": "cave" };

const keep = (p, key, value) => Object.defineProperty(p, key, { value, enumerable: false, configurable: true, writable: true });

const LAPS = [0.3, 0.7, 1.1, 1.5]; // how far up the sand the sea gets between waves
let eyes = null; // the ring closing, one for each step
const dusk = []; // the dark coming in, a dot at a time

export class MapView {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.dots = true;
    this.ctx = dense(canvas.getContext("2d", { alpha: false }), MAP);
    this.w = Math.round(canvas.width / MAP);
    this.h = Math.round(canvas.height / MAP);
  }

  size(w, h) {
    this.w = w;
    this.h = h;
    const [W, H] = [Math.ceil(w * MAP), Math.ceil(h * MAP)];
    if (this.canvas.width !== W) this.canvas.width = W;
    if (this.canvas.height !== H) this.canvas.height = H;
    this.ctx.home();
  }

  // The room as the art wants it: kinds, with some more of the same all round.
  room(p, flood = false) {
    const key = flood ? "seen2" : "seen";
    const stamp = `${p.gone.length}.${p.wet ? p.lever : 0}.${marks(p)}`;
    const now = p[key];
    if (now && now.stamp === stamp) return now;
    // Something's changed in a room you're looking at: the old ground stays till the new one's dry.
    if (now && now._look) {
      const next = p[`${key}Next`];
      if (!next || next.stamp !== stamp) {
        const o = this.lay(p, flood, stamp);
        keep(p, `${key}Next`, o);
        Look.prepare(o, true).then(() => { if (p[`${key}Next`] === o) { keep(p, `${key}Next`, null); keep(p, key, o); Look.forget(now); } });
      }
      return now;
    }
    const o = this.lay(p, flood, stamp);
    keep(p, key, o);
    return o;
  }

  lay(p, flood, stamp) {
    const k = kinds(p, flood);
    // A dab of path that doesn't go anywhere isn't a path.
    const dab = (x, y) => k[y] && k[y][x] === "path";
    const lone = []; for (let y = 1; y < p.h - 1; y += 1) for (let x = 1; x < p.w - 1; x += 1) if (dab(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => dab(x + i, y + j)).length === 0) lone.push([x, y]);
    for (const [x, y] of lone) k[y][x] = "floor";
    { // nor is a handful of squares that joins up with nothing
      const done = new Set(); for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
        if (!dab(x, y) || done.has(y * p.w + x)) continue;
        const lump = [[x, y]]; done.add(y * p.w + x); for (const [a, b] of lump) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dab(a + i, b + j) && !done.has((b + j) * p.w + a + i)) { done.add((b + j) * p.w + a + i); lump.push([a + i, b + j]); }
        if (lump.length < 5 && lump.every(([a, b]) => a > 0 && b > 0 && a < p.w - 1 && b < p.h - 1)) for (const [a, b] of lump) k[b][a] = "floor";
      }
    }
    // A square or three of wood on their own are bushes.
    const stray = [], known = new Set(), edge = (x, y) => k[y] && k[y][x] === "edge";
    const most = p.look === "desert" ? 6 : 3; // rocks, in the desert
    if (["wick", "forest", "field", "desert"].includes(p.look) && !p.under) for (let y = 1; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      if (!edge(x, y) || known.has(y * p.w + x)) continue;
      const lump = [[x, y]]; known.add(y * p.w + x);
      for (const [a, b] of lump) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (edge(a + i, b + j) && !known.has((b + j) * p.w + a + i)) { known.add((b + j) * p.w + a + i); lump.push([a + i, b + j]); }
      if (lump.length <= most && lump.every(([a, b]) => a > 0 && b > 1 && a < p.w - 1 && b < p.h - 1)) stray.push(...lump);
    }
    for (const [x, y] of stray) k[y][x] = "floor";
    keep(p, "stray", stray);
    if (CASTLE[p.look]) for (const row of k) row.forEach((c, x) => { if (c === "path" || c === "hide") row[x] = "floor"; });
    const grid = [];
    for (let y = -PY; y < p.h + PY; y += 1) { const row = []; for (let x = -PX; x < p.w + PX; x += 1) row.push(p.look === "inside" ? "floor" : k[Math.max(0, Math.min(p.h - 1, y))][Math.max(0, Math.min(p.w - 1, x))].replace("house", "floor")); grid.push(p.look === "seaside" ? row.map((c) => (c === "path" ? "floor" : c)) : row); }
    // Nothing grows in front of a line of washing. Steps come out on the road, and a way off to the side is a gap in the hedge with a path through it.
    const lie = (x, y, to, only) => { const r = grid[y + PY]; if (r && r[x + PX] !== undefined && (!only || only.includes(r[x + PX]))) r[x + PX] = to; };
    for (const o of p.things) if (o.name === "washing") for (let i = 0; i < (o.w || 1); i += 1) lie(o.x + i, o.y, "floor", ["hide"]);
    if (p.way === "arches") p.t.forEach((r, y) => r.forEach((q, x) => { if (q !== "I") return; for (const d of [-1, 1]) if ([":", ".", ";"].includes((p.t[y + d] || [])[x])) { lie(x, y + d, "path", ["floor"]); const run = [-3, -2, -1, 1, 2, 3].find((i) => (p.t[y + d] || [])[x + i] === ":"); if (run === undefined) lie(x, y + d * 2, "path", ["floor"]); } }));
    if (!p.under && !CASTLE[p.look] && p.look !== "inside") for (const l of Object.values(p.links)) if (l.name === "gap") { const d = l.x <= 1 ? -1 : 1, road = p.look === "seaside" ? "floor" : "path"; for (let j = 0; j < (l.h || 1); j += 1) for (let i = -2; i <= PX; i += 1) lie(l.x + d * i, l.y + j, i > 1 && !j ? road : road, i < 0 ? ["floor"] : null); }
    // A beach with the sea on both sides goes on being one behind you.
    if (spit(p)) { grid[p.h - 1 + PY] = grid[p.h - 2 + PY].slice(); for (let y = p.h; y < p.h + PY; y += 1) grid[y + PY] = grid[p.h * 2 - 1 - y + PY].map((c) => (["water", "wet"].includes(c) ? c : "floor")); }
    // The way on, and the way you came, carry on out of the picture with clear ground either side.
    if (!p.under && !CASTLE[p.look] && !["inside", "cellars"].includes(p.look)) for (const [x, y, wide] of [...p.exits.map((e) => [e.x, e.y, e.w || 1]), ...(p.start && p.type !== "side" ? [[p.door ?? p.start[0], p.h - 1, p.door === undefined ? 1 : 2]] : [])]) {
      const [dx, dy] = y <= 1 ? [0, -1] : y >= p.h - 2 ? [0, 1] : x <= 1 ? [-1, 0] : x >= p.w - 2 ? [1, 0] : [0, 0];
      if (!dx && !dy) continue;
      const at = (a, b) => (grid[b + PY] && grid[b + PY][a + PX] !== undefined ? grid[b + PY][a + PX] : null), here = at(x, y), road = here === "pier" ? "pier" : p.look === "seaside" || p.look === "cave" ? "floor" : "path";
      // Two wide like the road it joins, and always overlapping the bit before, so it never comes apart.
      const beside = (o) => at(x - dx * 2 + (dy ? o : 0), y - dy * 2 + (dx ? o : 0)) === "path";
      const s = wide > 1 ? 1 : beside(1) && !beside(-1) ? 1 : beside(-1) && !beside(1) ? -1 : x > p.w / 2 ? -1 : 1;
      for (let n = 0; n <= Math.max(PX, PY) + 1; n += 1) for (let q = -1; q <= 2; q += 1) {
        const off = [0, 0, 0, 0, 1, 1, 1, 0, 0, -1, -1, 0][n % 12];
        const c = (q + off) * s;
        const [a, b] = [x + dx * (n - 1) + (dy ? c : 0), y + dy * (n - 1) + (dx ? c : 0)];
        const was = at(a, b);
        if (was === null || ["water", "pier", "house"].includes(was)) continue;
        const on = q === 0 || q === 1;
        if (on) grid[b + PY][a + PX] = road; else if (["edge", "wall"].includes(was) && (b < 0 || b >= p.h)) grid[b + PY][a + PX] = "floor";
      }
    }
    const o = { id: p.id, seed: p.id, look: p.look === "dawnspire" ? "spire" : p.look, hour: p.under || p.look === "inside" || p.glim ? "day" : p.way === "party" ? "sunset" : p.spooky && p.hour === "night" ? "gloom" : p.hour, dark: p.under ? 0.9 : p.glim ? 0.62 : p.spooky && !CASTLE[p.look] ? 0.12 : 0, w: p.w + PX * 2, h: p.h + PY * 2, kinds: grid, stamp, things: [], weather: p.weather || "", shell: shellOf(p, { PX, PY }), garden: gardenOf(p, { PX, PY }), bare: onHill(p), hollow: p.way === "well", cliffs: p.way === "cliffs" ? (cliffs(p) || []).map((b) => b.map((q) => [q.x + PX, q.top + PY, q.foot + PY, q.past ? 1 : 0])) : null };
    return o;
  }

  // Paint it before anybody's looking, so walking in doesn't stutter.
  ready(p, now = false) {
    // Whoever you could talk to here close up, and whoever you could end up fighting: on their way before you are. You wait a moment for a face, and for nothing else.
    const faces = Look.want((p.people || []).map(drawing).filter(Boolean).map((d) => d.name)), coming = () => Look.want(drawingsOf([...new Set((p.foes || []).flatMap((f) => f.party || []))]));
    faces.then(coming);
    const dry = Promise.all([now ? Promise.race([faces, new Promise((r) => { setTimeout(r, 1500); })]) : null, Look.prepare(this.room(p), now), p.tide ? Look.prepare(this.room(p, true), now) : null]).then(async () => {
      const breath = () => new Promise((r) => { setTimeout(r, now ? 0 : 40); });
      // What's laid over a temple, and the leaf shade, before anybody's there to wait for them.
      if (San.isTemple(p.look)) { await breath(); if (p.look === "temple-wardens") for (const f of San.cogs()) { await breath(); f(); } } else if (["wick", "forest", "field"].includes(p.look)) for (const n of [0, 1, 2, 3]) if (!dapples[n]) { await breath(); dapple(n); }
      if (!p.under && this.w) for (const f of Glow.ahead(p.hour, this.w, this.h)) { await breath(); f(); }
    });
    if (!p.tide || !p.tide.surf || p.floods) return dry;
    // The edge of the sea has four pictures. One at a time, with a breath between.
    return dry.then(async () => { for (const at of LAPS) { if (!p.seen || !p.seen2) return; this.flood(p, at); await new Promise((r) => { setTimeout(r, now ? 0 : 60); }); } });
  }

  // The title picture at this window's size, ready for when it's wanted.
  warm() { const [, x] = sheetOf(this.w, this.h); Look.title(x, 0, { w: this.w, h: this.h }); }

  // Draw a room nobody's in yet, a bit at a time, so everything in it's painted by the time you are. True when it's done.
  rehearse(g, p, ms) {
    if (!p.seen || !p.seen._look || p.seen._look.stamp !== p.seen.stamp) return false;
    if (p.tide && (!p.seen2 || !p.seen2._look || !p.floods || p.floods.size < LAPS.length)) return false;
    
    const v = this.wings || (this.wings = new MapView(Object.assign(document.createElement("canvas"), { width: 8, height: 8 })));
    v.canvas.width = 8; [v.w, v.h] = [p.w * T, p.h * T + 80];
    const q = { place: p, run: g.run, stop: g.stop, tick: 400, fade: 0, still: true, sparks: [], cam: { x: 0, y: 0 }, unseenBy: () => 0, heroAt: () => [-99, -99], hero: { x: -9, y: -9, fx: -9, fy: -9, go: 0, dir: "u", off: true }, room: g.room, road: g.road };
    if (!rehearse(() => v.draw(q), ms)) return false;
    // and its lamps, and what will be in the air there
    return rehearse(() => {
      for (const at of [400, 416, 432, 464]) Look.kindle(p.seen, this.lights(q, p, at));
      if (p.under || p.look === "inside" || CASTLE[p.look]) return;
      if (p.weather === "fog") fogOf(1); else if (p.spooky && OUTSIDE.has(p.look)) fogOf(0);
      const dim = p.hour === "sunset"; if ((dim || (p.look === "forest" && p.hour === "day")) && !["rain", "fog"].includes(p.weather)) Glow.cut(this.h, dim ? "#fff0b0" : "#f8ffc8", dim ? 8 : 6);
    }, ms);
  }

  // A room you've left: its paint can go.
  forget(p) { keep(p, "shell", null); keep(p, "raising", null); keep(p, "lawn", null); keep(p, "mowing", null); keep(p, "built", null); keep(p, "practised", false); for (const key of ["seen", "seen2", "seenNext", "seen2Next"]) if (p[key]) { Look.forget(p[key]); keep(p, key, null); } }

  // Somebody close up, or something, stood on a bit of the ground they're on.
  portrait(name, look, act = "stand") {
    const near = name.startsWith("map/") && closeup({ who: name.slice(4) }); if (near) { near.dataset.who = name.slice(4); return near; }
    const own = LANDS[look], tones = own ? [own.lo, own.a, own.b] : ["putty:7", "putty:8", "putty:9"], q = fine(128, 104, (i, j) => { const n = grain(i >> 2, j >> 1, 7), d = ((i - 64) / (name.includes("bonfire") ? 30 : 15)) ** 2 + ((j - 87) / 5.4) ** 2; return ink(tones[d < 1 ? 0 : n > 0.86 ? 2 : n < 0.14 ? 0 : 1]); });
    q.className = "dw-close"; const x = dense(q.getContext("2d"), MAP);
    Look.draw(x, name, 42, 58, { act, dir: "down", t: 0 });
    return q;
  }

  // What's on the screen, kept, for sliding away.
  snap() { const [c, x] = sheetOf(this.w, this.h); x.drawImage(this.canvas, 0, 0); return c; }


  draw(g) {
    const { ctx, w, h } = this;
    const { place: p, hero, tick, run } = g;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (!p) { ctx.fillStyle = "#0b0a14"; ctx.fillRect(0, 0, w, h); return; }
    const shake = g.shake > 0 ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0;
    const cx = (this.cx = Math.round(g.cam.x) + shake);
    const cy = (this.cy = Math.round(g.cam.y));
    const gone = g.fade >= 16 && !g.slide; // it's black anyway
    // The dark past the edge of a room, when there's any of it to see.
    if (gone || cx < PX * -T || cy < PY * -T || cx + w > (p.w + PX) * T - 1 || cy + h > (p.h + PY) * T - 1) { ctx.fillStyle = gone ? "#0b0a14" : past(p); ctx.fillRect(0, 0, w, h); }
    if (gone) return;
    const t = (tick * 1000) / 60;
    const room = this.room(p);
    ctx.translate(PX * -T - cx, PY * -T - cy);
    // From here on, everything's in the art's room: tiles, plus the bit round the edge.
    const X = (x) => Math.round((x + PX) * T + T / 2);
    const Y = (y) => Math.round((y + PY + 1) * T - 3);
    this.X = X;
    this.Y = Y;

    Look.ground(room);
    const list = [];
    room.things = [];
    // Flat on the ground, or growing at the foot of a wall: under everything, and never moves.
    room.low ||= () => {
      if (p.slabs === undefined) spare();
      if (p.slabs === undefined) Object.defineProperty(p, "slabs", { value: p.t.some((r) => r.includes(";")) ? Rise.paving(p) : null, enumerable: false });
      const all = p.slabs ? [{ pic: () => p.slabs, key: "slabs", x: PX * T, y: PY * T, top: PY * T }] : [];
      if (edged(p) && !onHill(p) && p.way !== "well") understory((name, x, y, flip) => all.push({ name, x, y, flip, frame: 0 }), p, { PX, PY, past: this.beyond(p) }, -1e4, 1e4);
      return all;
    };
    // One shine for everything that does something when you touch it, and nothing else. Only where there's light on it.
    const lit = this.lights(g, p, tick), seen = (x, y) => !(p.under || p.glim) || lit.some((l) => Math.hypot((x + PX) * T + 8 - l.x, (y + PY) * T + 4 - l.y) < l.r * 0.8);
    const shine = (o, x, y, yes) => { if (o.use === undefined ? !yes : !o.use) return undefined; const u = (tick + x * 23 + y * 41) % 170; return u < 30 && seen(x, y) ? (u + 1) / 30 : 0; };
    const snowy = p.weather === "snow" && !p.under;
    const put = (name, x, y, o = {}, order = 0) => {
      if (snowy && !o.flash && Look.SNOWY.test(name)) o = { ...o, flash: "snow" };
      list.push({ name, x, y, z: order, t, ...o });
    };
    // Things the art sorts itself, or a stand-in if it can't yet.
    const thing = (id, x, y, tw, th, act, o = {}, order = 0) => {
      const name = id === "house" ? houseOf(p, o) : p.look === "desert" && id === "bigrock" ? "rock-pink" : p.look === "field" && /^bush2?$/.test(id) ? `bush-olive-${Math.floor(grain(x, y, 61) * 3)}` : id;
      const wob = g.wob && g.wob.get(`${x},${y}`);
      const [sx, sy] = wob ? lean(wob[1], tick - wob[0]) : [0, 0];
      if (!order && Look.has(`prop/${name}`)) room.things.push({ name: `prop/${name}`, x: x + PX + sx / T, y: y + PY + sy / T, w: tw, h: th, act, ...o });
      else put(`prop/${Look.has(`prop/${name}`) ? name : id}`, Math.round((x + PX + tw / 2) * T) + sx, Y(y + th - 1) + sy, { act, t, frame: act === "open" || act === "on" || act === "lit" ? 1 : 0, ...o }, order);
    };
    // Walls, walks and steps never move, so a row of them is painted once and kept.
    if (!p.built || p.built.stamp !== room.stamp) keep(p, "built", { stamp: room.stamp, rows: new Map() });
    const indoors = !!CASTLE[p.look];
    const rows = new Map();
    const hung = (x, y) => p.things.some((o) => o.name === "washing" && o.y === y && x >= o.x && x < o.x + (o.w || 1)); // sheets on a line are enough to hide behind
    const FLAT = -99;
    const built = (y, z, how, x, ...more) => { const key = `${y},${z}`; if (!rows.has(key)) rows.set(key, [y, z, []]); rows.get(key)[2].push([how, x, more]); };
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      const k = p.t[y][x];
      if (indoors && k === "," && !p.gone.includes(y * p.w + x)) { if (!hung(x, y)) put("prop/fern", X(x) + (g.wob && g.wob.has(`${x},${y}`) ? (tick >> 2) & 1 : 0), Y(y) + 2, {}); }
      else if (k === "o" || k === "b") {
        const n = nameAt(p, x, y);
        if (indoors && n === "table") { // pushed together, they're one
          if (nameAt(p, x - 1, y) === "table") continue;
          let m = 1; while (nameAt(p, x + m, y) === "table") m += 1;
          if (m > 1) { put(`prop/table-${Math.min(7, m)}`, X(x) + (m - 1) * (T >> 1), Y(y)); continue; }
        }
        if (n === "pillar" && San.isTemple(p.look)) { put(`prop/column-${p.look.slice(7)}-${Math.floor(grain(x, y, 77) * 3)}`, X(x), Y(y)); continue; }
        if (n && !(indoors && n === "window")) thing(n, x, y, 1, 1, null, { gx: x, gy: y, shine: TOUCH[n] && TOUCH[n].breaks ? shine({}, x, y, true) : undefined });
      } else if (indoors && k === "K") built(y, 0, Rise.ledge, x);
      else if (indoors && k === "I") built(y, FLAT, Rise.flight, x);
      else if (k === "K") built(y, 0, Rise.wall, x);
      else if (k === "I" && p.way === "treetops") built(y, p.t[y + 1][x] === "A" ? -2 : -13, Rise.climb, x);
      else if (k === "I") built(y, FLAT, Rise.steps, x, p.way === "arches" ? "stone" : "pink");
      else if (k === "A") built(y, p.way === "treetops" ? 6 : -1, p.way === "treetops" ? Rise.deck : Rise.walk, x);
      else if (p.grown.includes(k)) thing("bramble", x, y, 1, 1, null, { gx: x, gy: y });
      else if ("pqyz".includes(k)) put("prop/thorns", X(x), Y(y), { gx: x, gy: y }, -14);
      else if (k === "G" && p.look === "cave") continue; // bars in the rock: see the ways out
      else if (k === "G" || (!p.wet && (k === "1" || k === "2"))) thing("gate", x, y, 1, 1, tileAt(p, x, y) === "G" ? "shut" : "open");
    }
    // Steps lie on the ground, so they're under anybody's feet, whichever side of them they stand.
    for (const [key, [y, z, tiles]] of rows) list.push({ x: (PX - 2) * T, y: Y(y) - (z === FLAT ? T + 1 : 0), top: (y + PY - 3) * T, z, key, pic: () => {
      let c = p.built.rows.get(key);
      if (!c) {
        spare();
        const q = new Plate((p.w + 4) * 24, 120);
        for (const [how, x, more] of tiles) how(q, (x + 2) * 24, 72, p, x, y, ...more);
        if (snowy && tiles.some(([how]) => how === Rise.wall)) Rise.snowed(q);
        c = q.canvas();
        p.built.rows.set(key, c);
      }
      return c;
    } });
    // Out past the edge, where nobody goes, something's still growing.
    for (const [name, x, y] of this.beyond(p)) thing(name, x, y, 1, 1, null, { gx: x + 40, gy: y + 40 });
    // Over a gate that's waiting for light: a small lamp for every fire, and how many are lit.
    if (p.lamps && !p.opened && !p.t.some((r) => r.includes("G")) && p.exits[0]) { const e = p.exits[0], on = p.things.filter((o) => o.name === "torch-stand" && o.lit).length, mx = Math.round((e.x + (e.w || 1) / 2 + PX) * T), my = Math.round((e.y + PY) * T) - (p.under ? 43 : 35); list.push({ y: Y(e.y) + 40, z: 0, paint: () => this.pips(mx, my, p.lamps, on) }); } else if (p.lamps && !p.opened) { const ys = p.t.findIndex((r) => r.includes("G")), xs = ys < 0 ? [] : p.t[ys].map((k, x) => (k === "G" ? x : -1)).filter((x) => x >= 0); if (xs.length) { const on = p.things.filter((o) => o.name === "torch-stand" && o.lit).length, mx = Math.round(((xs[0] + xs[xs.length - 1] + 1) / 2 + PX) * T), my = Y(ys) - (p.look === "cave" ? 52 : 24); list.push({ y: Y(ys) + 30, z: 0, paint: () => this.pips(mx, my, p.lamps, on) }); } }
    if (p.chimes) for (const e of p.exits) put("prop/chime", X(e.x), Y(e.y) - 2, { up: 6, act: e.rings ? "swinging" : "still", t: e.rings ? t : 0, frame: e.rings ? undefined : 0, flip: e.rings && Math.floor(tick / 14) % 2 === 0 }, 8);
    // Out of a cellar it's up a stair, and out of a cave through a hole in the rock: neither has a wall for a door to be in.
    const holed = p.under && !CASTLE[p.look] && !San.isTemple(p.look);
    const barred = holed && p.look === "cave" ? p.t.findIndex((q) => q.includes("G")) : -1;
    if (barred > 0) { const from = p.t[barred].indexOf("G"), n = p.t[barred].lastIndexOf("G") - from + 1, shut = tileAt(p, from, barred) === "G", key = `cave${n}${shut ? "s" : ""}`; list.push({ x: (from + PX) * T - 28 / 3, y: Y(barred) - T - 1, top: (barred + PY + 1) * T - 73 / 1.5, z: -9, key: `way${key}`, pic: () => (ways[key] ||= wayOut("cave", n, shut)) }); }
    if (holed) for (const e of barred > 0 ? [] : p.exits) { const kind = p.look === "cave" ? "cave" : "stair", key = `${kind}${e.w || 1}${kind === "cave" && e.shut ? "s" : ""}`; list.push({ x: (e.x + PX) * T - 28 / 3, y: Y(e.y) - T - 1, top: (e.y + PY + 1) * T - 73 / 1.5, z: -9, key: `way${key}`, pic: () => (ways[key] ||= wayOut(kind, e.w || 1, !!e.shut)) }); }
    for (const e of p.exits) if (e.shut && !(holed && p.look === "cave")) for (let i = 0; i < (e.w || 1); i += 1) thing("gate", e.x + i, e.y, 1, 1, "shut");
    for (const o of p.things) if (Hedge.grows(o)) list.push({ y: Y(o.y + o.h - 1), z: 0, paint: () => Hedge.draw(ctx, o, X(o.x) - (T >> 1), Y(o.y + o.h - 1) + 4, g.wob && g.wob.get(`${o.x},${o.y}`), tick, Look.draw) });
    for (const [x, y] of p.stray || []) if (p.look === "desert" && prickly(x, y)) put(`nook/${lone(x, y)}`, X(x), Y(y) + 2, { flip: grain(y, x, 9) < 0.5 }); else thing(p.look === "desert" ? "rock-pink" : "bush", x, y);
    if (p.look === "forest" && edged(p) && !["day", "sunset"].includes(p.hour)) list.push(...glowing(p, { PX, PY }, tick, Look.draw));
    if (isGarden(p)) list.push({ y: Y(2) + 6, z: 0, paint: () => Look.draw(ctx, "prop/arch", (p.w / 2 + PX) * T, Y(2) + 6) }, { y: Y(p.h) + 99, z: 9, paint: () => Hedge.flutter(ctx, p.things.filter((o) => o.name.startsWith("bed-")), tick, PX * T, PY * T) });
    for (const l of Object.values(p.links)) {
      if (l.shut) thing("sandheap", l.x, l.y, 1, 1, null, {}, -14);
      else if (LINK[l.name] && !(l.name === "door" && p.type === "home" && p.look !== "inside")) thing(LINK[l.name], l.x, l.y, 1, 1, null, { shine: shine(l, l.x, l.y, l.name === "well") }, l.name === "well" ? 0 : -14);
    }
    // Which fire's next: one dot over the first, two over the second.
    // Which one comes when: notches cut in the stand, and they catch the light in turn.
    if (p.order && !p.opened) for (const o of p.things) if (o.name === "torch-stand" && !o.lit) list.push({ y: Y(o.y) + 1, z: 1, paint: () => {
      const n = o.nth + 1, on = (tick >> 4) % (p.order.length + 2) === o.nth, x = X(o.x) - Math.round(n * 1.5) + 1, y = Y(o.y) - 8;
      for (let i = 0; i < n; i += 1) { ctx.fillStyle = "#17131c"; ctx.fillRect(x + i * 3 - 1, y - 1, 3, 5); } for (let i = 0; i < n; i += 1) { ctx.fillStyle = on ? "#fff4b0" : "#d4a24c"; ctx.fillRect(x + i * 3, y, 1, 3); }
    } });
    // Over a camp: flags, and lanterns that catch one after another once the fire's lit.
    const fire = p.type === "town" || p.camp ? p.things.find((o) => o.name === "bonfire") : null;
    if (fire) {
      if (!p.strings) keep(p, "strings", { all: lines(p), lit: fire.lit ? -999 : 0 });
      if (fire.lit && !p.strings.lit) p.strings.lit = tick;
      p.strings.all.forEach((s, i) => list.push({ y: Math.round(s.foot + PY * T) - 3, z: 1, paint: () => strung(ctx, s, PX * T, PY * T, tick, { on: p.strings.lit ? Math.floor((tick - p.strings.lit) / 9) : 0, wind: p.weather === "wind", seed: i + p.w }) }));
    }
    for (const o of p.things) {
      if (o.off || Hedge.grows(o)) continue;
      if (o.name === "banner" && p.look === "halls") continue; // the hangings are part of the wall
      if (o.name === "tray" && !o.off) { put("prop/barrel", X(o.x), Y(o.y)); put("prop/tray", X(o.x), Y(o.y), { up: 15, shine: shine(o, o.x, o.y, true) }, 1); continue; } // put down on something
      if (o.name === "torch-stand") { const by = !hero.off && hero.x === o.x && hero.y === o.y + 1; /* stood right under it, it burns low, or your hair's on fire */ put("prop/fire-bowl", X(o.x), Y(o.y), { frame: o.lit && !by ? 1 : 0 }); if (o.lit && !by) list.push({ y: Y(o.y), z: 1, paint: () => flame(ctx, X(o.x), Y(o.y) - 11, t + o.x * 50, 2) }); continue; }
      if (o.name === "statue" && San.isTemple(p.look)) { put(`prop/idol-${p.look.slice(7)}`, X(o.x) + (((o.w || 1) - 1) * T >> 1), Y(o.y + (o.h || 1) - 1), { frame: Math.hypot(g.hero.x - o.x - 0.5, g.hero.y - o.y) < 4.5 && tick % 230 > 8 ? 1 : 0 }); continue; }
      if (o.name === "warden") {
        const near = !!o.met && Math.abs(g.hero.y - o.y) < 3, n = tick - (o.met || 0);
        list.push({ y: Y(o.y), z: 0, paint: () => guard(ctx, X(o.x), Y(o.y), tick, { kind: o.kind, side: o.side, seen: near, bow: near && n > 14 }) });
        continue;
      }
      if (indoors && o.name === "window") { const u = shine(o, o.x, o.y, true); if (u) list.push({ y: 0, z: 0, paint: () => glint(ctx, X(o.x), (PY + 2) * T, u) }); continue; }
      const act = { lamp: o.lit ? "lit" : o.catching ? "catching" : "dead", bonfire: o.lit ? "lit" : o.catching ? "catching" : "dead", odd: "lit", hearth: "lit", fountain: "run", statue: "dark", "torch-stand": o.lit ? "lit" : "dead", chest: o.open ? "open" : o.shaking ? "shaking" : "shut", "hum-chest": o.open ? "open" : "shut", lever: p.lever ? "on" : "off", candle: o.lit ? "lit" : "out", brazier: "lit" }[o.name] || null;
      thing(o.name === "odd" ? o.pic : o.name === "paperbird" ? "bird" : o.name === "shell" ? o.what : o.name, o.x, o.y, o.w, o.h, act, { shine: shine(o, o.x, o.y, (o.name === "chest" || o.name === "hum-chest") ? !o.open : o.name === "lever" && !p.lever), tone: o.tone || 0, turn: o.turn, mine: o.mine, hers: o.hers }, o.flat ? -14 : 0);
      if (o.name === "nest") { const up = o.up && g.tick - o.up < 200 ? g.tick - o.up : -1; put("map/gull", X(o.x) + (up >= 0 ? Math.round(Math.sin(up / 14) * 22) : 0), Y(o.y) - (up >= 0 ? 26 + Math.round(Math.cos(up / 10) * 6) : 5), { act: up >= 0 ? "walk" : "stand", dir: (tick >> 7) % 2 ? "left" : "right", t: t + o.x * 200 }, 2); }
      if (o.name === "plate" && o.roll) put("prop/roll", X(o.x), Y(o.y) - 2, {}, -13);
    }
    if (p.cart) {
      const c = p.cart;
      const u = c.move / 24;
      const [ax, ay] = [Math.round((c.x + (c.fx - c.x) * u + PX + 1) * T), Y(c.y + (c.fy - c.y) * u) - (c.move && (tick >> 2) % 2 ? 1 : 0)];
      put("prop/cart", ax, ay, {}, 1);
      put("map/sand-merchant", ax, ay - 14, { act: c.state === "tea" ? "sit" : "stand", dir: c.state === "tea" && c.clock > 140 ? "down" : "up", t }, 2);
      if (g.riding) put("prop/peek", ax + 8, ay - 3, { act: (tick >> 5) % 4 === 0 ? "shut" : "" }, 3);
    }
    for (const b of p.boats) {
      const u = b.move / (b.pace || BOAT);
      const [bx, by] = [b.x + (b.fx - b.x) * u, b.y + (b.fy - b.y) * u];
      thing(p.way === "river" ? "raft" : "boat", bx, by + (Math.sin(tick / 26 + b.x) > 0.5 ? 1 / T : 0), b.w, 1, null, {}, -15);
    }
    if (p.follow && !p.follow.off) this.omen(put, list, p.follow, X, Y, tick);
    for (const o of p.people) if (!o.off && !o.follow) put(`map/${Look.has(`map/${o.who}`) ? o.who : STANDS[o.who] || o.who}`, X(o.x), Y(o.y) - (tick - (o.said ?? -99) < 14 ? Math.round(Math.sin((tick - o.said) / 4.5) * 3) : 0), { act: o.act || "stand", dir: DIR[o.dir || "d"], shine: shine(o, o.x, o.y, false), t: o.since ? t - o.since : t + o.x * 170 });
    for (const o of p.animals || []) if (!o.off) {
      const u = o.go > 0 ? o.go / (o.pace || 12) : 0, x = X(o.x + (o.fx - o.x) * u), y = Y(o.y + (o.fy - o.y) * u), more = { act: o.go > 0 ? "walk" : o.act || "stand", dir: DIR[o.dir], t: t + o.x * 170 };
      // Two of them, going round together and looking at each other. Whoever's had enough sits down.
      if (o.dance) { put(`map/${o.who}`, x - 7, y, { ...more, dir: "right" }); put(`map/${o.with || "maid"}`, x + 7, y, { ...more, dir: "left", t: more.t + 300 }); continue; }
      if (o.act === "sit") put("prop/bench", x, y - 1, {}, -1);
      put(`map/${o.who}`, x, y, more);
    }
    const marks = [];
    p.foes.forEach((f) => {
      if (f.gone || f.state === "lurk") return;
      const u = f.go > 0 ? f.go / (f.pace || STEP) : 0;
      const [fx, fy] = [f.x + (f.fx - f.x) * u, f.y + (f.fy - f.y) * u];
      const act = f.watcher ? (windy(p) ? "shut" : f.state === "alert" ? "spot" : "stand") : f.state === "asleep" ? "sleep" : ["alert", "hunt"].includes(f.state) ? "spot" : f.go > 0 ? "walk" : "stand";
      // In the barley, all you get is the barley moving.
      if (p.way === "barley" && ["round", "asleep", "back", "heard"].includes(f.state) && tileAt(p, f.x, f.y) === "," && Math.abs(f.x - hero.x) + Math.abs(f.y - hero.y) > 2) { f.hid = true; if (f.go > 0) list.push({ y: Y(fy), z: 2, paint: () => this.rustle(X(fx), Y(fy), tick) }); return; }
      f.hid = false;
      // One of them stands for the lot. The rest turn up in the fight.
      // A wide one beside a wall stands clear of it, not in it.
      const name = !f.seems && f.lead === "skeleton" && f.i % 2 ? "map/skeleton-club" : mapName(f.seems || f.lead), half = Math.min(24, Look.size(name).w * 0.36), x0 = indoors ? Math.max((PX + 1) * T + half - 2, Math.min((PX + p.w - 1) * T - half + 2, X(fx))) : X(fx);
      const set = f.boss && SET[f.seems || f.lead]; if (set) list.push({ x: Math.round(x0 - set[0] / 2 / MAP), y: Y(fy) - T - 2, top: Math.round(Y(fy) - set[2] / MAP), z: -9, key: `set-${f.lead}`, pic: () => (ways[`set-${f.lead}`] ||= Rise.basin(...set)) });
      put(name, Math.round(x0), Y(fy), { grounded: set ? 1 : undefined, act, dir: DIR[f.face], up: f.watcher ? 8 + Math.round(Math.sin(tick / 20) * 2) : 0 });
      marks.push([f, Math.round(x0), Y(fy)]);
    });
    if (!hero.off) {
      const [hx, hy] = g.heroAt();
      const act = hero.act || (hero.go > 0 ? "walk" : tileAt(p, hero.x, hero.y) === "," ? "hide" : "stand");
      const gear = carried(run);
      const x = Math.round(hx + PX * T + T / 2);
      const y = Math.round(hy + (PY + 1) * T - 3);
      put(`map/hero-${run && run.who === "her" ? "her" : "him"}`, x, y, { act, dir: DIR[hero.dir], up: hero.up ? 12 : ["treetops", "arches"].includes(p.way) && tileAt(p, hero.x, hero.y) === "I" ? 6 : 0, t: hero.since ? t - hero.since : t, gear, neck: run ? run.neck : undefined, flash: hero.flash > 0 ? "hit" : null }, hero.up ? 9 : 1);
      if (hero.held) put(`prop/${hero.held}`, x, y - 28, {}, 40);
    }
    // Smoke, over the roof it comes from and behind whoever's in front of the house.
    if (!p.spooky && !p.under && p.look !== "inside" && !CASTLE[p.look]) for (const o of p.things) {
      if (o.off || !(o.name.startsWith("wagon") || o.name === "house" || o.name === "bakery" || (o.name === "bonfire" && o.lit))) continue;
      const house = !o.name.startsWith("wagon"), fire = o.name === "bonfire", a = Math.round((o.x + o.w / 2 + PX) * T + (fire ? 0 : 14)), b = Y(o.y + o.h - 1);
      if (b - PY * T - cy > -10 && b - PY * T - cy < h + 70) list.push({ y: b, z: 1, paint: () => Glow.smoke(ctx, a, b - (fire ? 32 : house ? 62 : 57), tick, o.x * 3 + o.y, p.weather === "wind" ? 2.2 : 1, p.hour === "sunset" ? "#f4dcc8" : p.hour === "day" ? "#eceaea" : "#a8a8c4") });
    }
    if (g.bird) put("prop/bird", g.bird.x + PX * T, g.bird.y + PY * T, { flip: g.bird.vx > 0, frame: Math.floor(tick / 6) % 2 }, 60);

    Look.scene(ctx, room, t, list, { top: PY * T + cy, end: PY * T + cy + h, floor: () => { this.under(g, p, tick); if (p.look === "temple-wardens") { San.pulse(ctx, p, tick, { PX, PY }); San.wheels(ctx, p, tick, { PX, PY, top: PY * T + cy, end: PY * T + cy + h }); } if (p.den) denFloor(ctx, p, { PX, PY }); this.water(p, t); if (!g.still) this.slants(p, tick); this.sights(g, p, tick); this.beam(p, tick); this.going(g, tick); }, lights: lit });

    // Behind a tree you can still make yourself out.
    if (!hero.off && !hero.up && [1, 2].some((d) => [-1, 0, 1].some((e) => tileAt(p, hero.x + e, hero.y + d) === "o" && (d === 1 || !e)))) {
      const [hx, hy] = g.heroAt();
      ctx.globalAlpha = 0.4;
      Look.draw(ctx, `map/hero-${run && run.who === "her" ? "her" : "him"}`, Math.round(hx + PX * T + T / 2), Math.round(hy + (PY + 1) * T - 3), { act: hero.go > 0 ? "walk" : "stand", dir: DIR[hero.dir], t: hero.since ? t - hero.since : t, neck: run ? run.neck : undefined });
      ctx.globalAlpha = 1;
    }
    // What it's worth: only for the one in front of you, and not over somebody talking.
    const near = g.ui && g.ui.saying ? null : marks.reduce((a, m) => { const d = Math.abs(m[0].x - hero.x) + Math.abs(m[0].y - hero.y); return d <= 5 && (!a || d < a[0]) ? [d, m[0]] : a; }, null);
    for (const [f, x, y] of marks) {
      // Over their heads, however tall they are. Over the bridge, if they're under one.
      const tall = Math.max(16, Look.size(mapName(f.seems || f.lead)).ay || 24) + (p.t[f.y][f.x] === "A" ? 8 : 0);
      if (f.state === "alert" || f.state === "hunt") this.mark("!", x, y - tall - 8 - Math.min(4, tick % 7));
      else if (f.state === "heard") this.mark("?", x + 6, y - tall - 5);
      else if (f.state === "asleep") this.mark("z", x + 6 + ((tick >> 5) % 3), y - tall - 2 - ((tick >> 4) % 6));
      else if (near && near[1] === f && f.reward && !f.boss && !f.wolf) { // over its own head, and off to the side when there's a face carved in the wall just there
        const stone = p.things.find((o) => o.name === "statue" && Math.abs(X(o.x) + (((o.w || 1) - 1) * T >> 1) - x) < 34 && Y(o.y + (o.h || 1) - 1) < y && Y(o.y + (o.h || 1) - 1) > y - tall - 6);
        this.prize(f.reward, stone ? x + (X(stone.x) + (((stone.w || 1) - 1) * T >> 1) >= x || x > (PX + p.w / 2) * T ? -34 : 34) : x, y - tall + (stone ? 8 : -5) - ((tick >> 5) % 2)); }
    }
    for (const s of g.sparks) { ctx.fillStyle = s.c || "#ffe9a8"; const n = s.big ? 2 : 1; ctx.fillRect(Math.round(s.x) + PX * T, Math.round(s.y) + PY * T, n, n); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (g.slide) this.join(g, g.slide, Math.round(hero.off ? 0 : g.heroAt()[0]), Math.round(g.heroAt()[1]));
    // Wider than the place is: its sides go off into the dark, and don't just stop.
    { const l = -PX * T - cx, e = (p.w + PX) * T - cx; ctx.seenFrom = cy; if (l > 0) { hem(ctx, p, l, w, h, false); } if (e < w) { hem(ctx, p, e - 48, w, h, true); } }
    if (g.still) return;
    this.sweep(p, tick);
    this.halo(p, tick);
    this.wind(p, tick);
    this.air(g, p, tick);
    if (g.fade > 0) { const [a, b] = g.eye || g.heroAt(); this.iris(g.fade, Math.round(a - cx + 8), Math.round(b - cy - 4)); }
  }

  // Walking from one room up into the next: the one you're leaving, still
  // underneath, moving with the ground. Whoever's walking stays on top of both.
  join(g, sl, hx, hy) {
    const { ctx, w, h, cx, cy } = this;
    const at = (g.place.h - 1) * T - cy; // where one stops and the other starts
    if (at >= h + 6) return;
    if (!this.under2 || this.under2.w !== w || this.under2.h !== h) { const [c, x] = sheetOf(w, h); this.under2 = { c, x, w, h }; }
    const { c, x } = this.under2;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, w, h);
    x.drawImage(sl.old, Math.round(sl.x - cx), Math.round(sl.y - cy));
    if (!g.hero.off) {
      const { run, hero, tick } = g;
      const t = (tick * 1000) / 60;
      x.globalCompositeOperation = "destination-out";
      const gear = carried(run);
      Look.draw(x, `map/hero-${run && run.who === "her" ? "her" : "him"}`, hx + T / 2 - cx, hy + T - 3 - cy, { act: hero.go > 0 ? "walk" : "stand", dir: DIR[hero.dir], step: { d: hy, u: -hy, l: -hx, r: hx }[hero.dir], t: hero.since ? t - hero.since : t, gear, neck: run ? run.neck : undefined });
    }
    // What was over the way out gives way to the new ground a dot at a time, and
    // the line where the two meet is ragged, so nothing ever switches.
    x.globalCompositeOperation = "destination-out";
    const thin = (n, y0, y1) => { if (n <= 0 || y1 <= y0) return; x.save(); x.beginPath(); x.rect(0, y0, w, y1 - y0); x.clip(); if (n < 16) { x.translate(-cx & 3, -cy & 3); x.fillStyle = this.sieve(x, n); } else x.fillStyle = "#000"; x.fillRect(-4, y0 - 4, w + 8, y1 - y0 + 8); x.restore(); };
    const gone = Math.min(16, Math.round((sl.age || 0) * 1.1));
    thin(gone, 0, at - 6);
    for (let k = 0; k < 6; k += 1) thin(Math.min(gone, 14 - k * 2), at - 6 + k * 3, at - 3 + k * 3);
    ctx.drawImage(c, 0, 0);
  }

  // A sieve with n holes in every sixteen dots.
  sieve(x, n) {
    this.sieves ||= [];
    if (!this.sieves[n]) {
      const t = document.createElement("canvas");
      t.width = 4; t.height = 4;
      const q = t.getContext("2d");
      [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { if (v < n) q.fillRect(i & 3, i >> 2, 1, 1); });
      this.sieves[n] = x.createPattern(t, "repeat");
    }
    return this.sieves[n];
  }

  // What's on the ground itself: old paving, footprints, rings in the water,
  // and the shade under a bridge.
  // Where a drop's just landed in a puddle (land.js painted them).
  lies(p, tick) {
    const { ctx } = this, g = p.seen && p.seen._look; if (!g || !g.pools) return;
    g.pools.forEach(([x, y, rx, ry], i) => { for (let k = 0; k < 2; k += 1) { const u = (tick + i * 17 + k * 31) % 46; if (u > 16) continue; const n = Math.floor((tick + i * 17 + k * 31) / 46), a = x + (grain(n, i, k) - 0.5) * rx, b = y + (grain(i, n, k + 2) - 0.5) * ry, q = Math.round(2 + u / 3); ctx.fillStyle = ink("slate:12"); for (let m = -q; m <= q; m += 1) for (const o of [-1, 1]) { const v = Math.round(o * Math.sqrt(Math.max(0, 1 - (m / q) ** 2)) * q * 0.45); if ((m + q) % 3) prick(ctx, a, b, m, v); } } });
  }

  under(g, p, tick) {
    const { ctx } = this;
    if (p.weather === "rain") this.lies(p, tick);
    // Leaf shade lies on the ground by day, and moves when the leaves do.
    else if (["wick", "forest", "field"].includes(p.look) && !["fog", "snow"].includes(p.weather) && !p.spooky && !["night", "deep"].includes(p.hour) && !p.under && !isGarden(p)) {
      const sway = Math.sin(tick / 44) * (p.weather === "wind" ? 4 : 1.6), top = this.cy + PY * T;
      for (let y = 0; y * 84 < p.h * T; y += 1) for (let x = 0; x < 3; x += 1) {
        if (grain(x, y, 57) > (p.look === "forest" ? 0.75 : p.look === "field" ? 0.3 : 0.4)) continue;
        const [a, b] = [x * 92 - 10 + grain(y, x, 58) * 40 + PX * T, y * 84 + grain(x, y, 59) * 30 + PY * T];
        if (b > top + this.h || b + 76 < top) continue;
        ctx.drawImage(dapple((x + y * 3) % 4), Math.round(a + sway), Math.round(b));
      }
    }
    const open = OUTSIDE.has(p.look) || p.look === "wick";
    if (open && !p.under && !p.spooky && p.hour === "day" && (!p.weather || p.weather === "wind")) Glow.clouds(ctx, this.cy + PY * T, this.cx + PX * T, this.w, this.h, (p.w + PX * 2) * T, (p.h + PY * 2) * T, tick, p.weather === "wind");
    // Somebody's stood here. Once, and with one foot.
    if (p.print) for (const [a, b, r, q] of [[0, 14, 46, 34], [-34, -30, 13, 11], [-13, -38, 12, 11], [8, -39, 11, 10], [27, -34, 10, 9], [44, -26, 9, 8]]) {
      const [mx, my] = [(PX + p.w / 2) * T + a, (PY + p.h / 2) * T + b];
      for (let j = -q; j <= q; j += 1) for (let i = -r; i <= r; i += 1) { const d = (i / r) ** 2 + (j / q) ** 2; if (d > 1) continue; const X2 = Math.round(mx + i), Y2 = Math.round(my + j); if (d > 0.8 ? j > 0 : ((X2 + Y2) & 1) === 0) { ctx.fillStyle = d > 0.8 ? "rgba(255,240,200,.35)" : "rgba(24,14,40,.4)"; ctx.fillRect(X2, Y2, 1, 1); } }
    }
    if (p.way === "treetops") { ctx.fillStyle = "rgba(14,30,34,.34)"; p.t.forEach((r, y) => r.forEach((k, x) => { if (k === "A") ctx.fillRect((x + PX) * T + 5, (y + PY) * T + 3, T, T); })); }
    for (const [x, y, d, at] of g.prints || []) {
      const [a, b] = [(x + PX) * T, (y + PY) * T];
      const old = tick - at;
      ctx.fillStyle = `rgba(120,72,40,${old > 420 ? 0.14 : 0.3})`;
      const flat = d === "l" || d === "r";
      for (const k of [0, 1]) if (flat) { ctx.fillRect(a + 3 + k * 7, b + 9 + k * 3, 3, 1); ctx.fillRect(a + 2 + k * 7, b + 10 + k * 3, 3, 1); } else { ctx.fillRect(a + 5 + k * 4, b + 4 + k * 6, 2, 3); }
    }
    for (const [x, y, at] of g.rings || []) {
      const r = 2 + (tick - at) / 5;
      if (r > 11) continue;
      const [a, b] = [(x + PX) * T + 8, (y + PY) * T + 8];
      ctx.fillStyle = `rgba(235,250,250,${0.9 - r / 14})`;
      for (let i = 0; i < 20; i += 1) { const q = (i / 20) * Math.PI * 2; ctx.fillRect(Math.round(a + Math.cos(q) * r), Math.round(b + Math.sin(q) * r * 0.6), 1, 1); }
    }
    // The sea breathing in, before a wave: the wet sand shows further out.
    if (p.tide && p.tide.surf && p.tide.state === "bell") { const u = p.tide.clock / 46; ctx.fillStyle = `rgba(255,255,255,${0.25 + (Math.sin(tick / 4) + 1) * 0.2})`; for (const [k, d] of p.tide.far) if (d > 0 && d <= p.tide.reach && (d > p.tide.reach * (1 - u) || d === p.tide.reach)) { const [a, b] = [((k % p.w) + PX) * T, (Math.floor(k / p.w) + PY) * T]; for (const [i, j] of [[3, 4], [10, 2], [6, 9], [13, 12]]) ctx.fillRect(a + i, b + j, 2, 1); } }
  }

  // A row of small lamps: how many there are to light, and how many are lit.
  // Whoever's walking after you, and what the light behind her says she is.
  omen(put, list, o, X, Y, tick) {
    const { ctx } = this;
    const u = o.go > 0 ? o.go / o.pace : 0;
    const [x, y] = [X(o.x + (o.fx - o.x) * u), Y(o.y + (o.fy - o.y) * u)];
    const how = Math.max(0, Math.min(1, ((o.how || 0) - 0.3) / 0.42));
    list.push({ y: y - 120, z: -1, paint: () => { const [a, b] = ctx.at(x, y - 2); shade({ set fillStyle(k) { ctx.fillStyle = k; }, fillRect: (i, j, w, h) => ctx.own.fillRect(i, j, w, h) }, a, b, tick, how, { size: 1.5 }); } });
    put("map/becalyn", x, y - (tick - o.said < 14 ? Math.round(Math.sin((tick - o.said) / 4.5) * 3) : 0), { act: o.go > 0 ? "walk" : "stand", dir: DIR[o.dir], t: (tick * 1000) / 60 });
  }

  // Small candles on the lintel, one for every fire there is to light.
  pips(mx, my, n, on) {
    const { ctx } = this;
    for (let i = 0; i < n; i += 1) candle(ctx, mx - n * 4 + i * 8 + 4, my + 8, i < on);
  }

  beyond(p) {
    if (p.past) return p.past;
    const list = p.under || p.look === "inside" || onHill(p) || p.way === "well" ? null : { desert: ["palm", "rock-pink", "rock-pink", "palm"], seaside: ["tree", "bush", "bush2", "tree2"], wick: ["tree", "tree2", "tree", "bush"], forest: ["tree-deep"], field: ["tree-autumn", "bush"] }[p.look];
    const out = [], end = spit(p) ? p.h - 1 : p.h + PY;
    const solid = (x, y) => { const c = (p.t[Math.max(0, Math.min(p.h - 1, y))] || [])[Math.max(0, Math.min(p.w - 1, x))]; return c === "#"; };
    if (list) for (let y = -PY + 1; y < end; y += 1) for (let x = -PX; x < p.w + PX; x += 1) {
      if (isGarden(p) && (y > p.h - 5 || (y > -2 && y < 4))) continue; // that's the castle, and the far hedge
      if (grain(x, y, 21) > 0.13 || (y < 4 && Math.abs(x - (p.w - 1) / 2) < 3)) continue; // leave the tower some sky
      if ((y < 4 && p.exits.some((e) => Math.abs(e.x - x) < 3)) || (y > p.h - 3 && p.start && Math.abs(p.start[0] - x) < 3)) continue; // and the way through clear
      let ok = true;
      for (let j = -1; j <= 3 && ok; j += 1) for (let i = -1; i <= 1; i += 1) if (!solid(x + i, y - j)) { ok = false; break; }
      if (ok && !out.some(([, a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2)) out.push([pickOf(list, x, y), x, y]);
    }
    Object.defineProperty(p, "past", { value: out, enumerable: false });
    return out;
  }

  // The castle's rooms (indoors.js).
  // Dust, where the light comes in.
  motes(p, tick) {
    const { ctx } = this;
    const [ox, oy] = this.over();
    ctx.fillStyle = "#fffbe8";
    p.panes.forEach((y, n) => { for (const d of [1, -1]) for (let i = 0; i < 4; i += 1) {
      const u = (grain(i, n, d + 5) + tick / 900) % 1, a = 10 + u * 70, x = d > 0 ? T + a : (p.w - 1) * T - a, q = y * T + a * 0.5 + grain(n, i, 7) * 24 + Math.sin(tick / 50 + i * 2) * 3;
      if ((tick + i * 40 + n * 23) % 160 < 110) ctx.fillRect(Math.round(x - ox), Math.round(q - oy), 1, 1);
    } });
  }

  // The sea when it's over the sand: the same beach painted flooded, let
  // through up to a line that curves, with foam along it. Three pictures to
  // every tile it comes in, made the first time each is wanted.
  water(p, t) {
    if (!p.tide) return;
    if (p.tide.surf) this.lap(p, t);
    if (p.tide.level <= 0 && p.tide.state !== "in") return;
    const { tide } = p;
    const pace = tide.surf ? { in: 7, out: 10 } : { in: 26, out: 26 };
    const part = tide.state === "in" ? Math.min(1, tide.clock / pace.in) : tide.state === "out" ? 1 - Math.min(1, tide.clock / pace.out) : 0;
    const at = Math.max(0, Math.round((tide.level + (tide.state === "in" ? part : tide.state === "out" ? part - 1 : 0)) * 3));
    if (!at) return;
    const { ctx } = this;
    ctx.drawImage(this.flood(p, at), PX * T, PY * T);
    void t;
  }

  // Between waves the edge still comes and goes, and the wet sand shines.
  lap(p, t) {
    const { ctx } = this;
    if (p.tide.level <= 0 && p.tide.state !== "in") {
      const c = this.flood(p, LAPS[Math.round(1.5 + Math.sin(t / 900) * 1.5)]), x = PX * T, y = PY * T;
      ctx.drawImage(c, x, y);
      if (spit(p)) { const [a, b] = ctx.at(x, (PY + p.h) * T); ctx.own.save(); ctx.own.setTransform(1, 0, 0, -1, a, b); ctx.own.drawImage(c, 0, c.height - PY * 24, c.width, PY * 24, 0, -PY * 24, c.width, PY * 24); ctx.own.restore(); } // the same shore again, the other way up
    }
    ctx.fillStyle = ink("stone:12");
    for (const [k, d] of p.tide.far) if (d === 1 && grain(k % p.w, Math.floor(k / p.w), 41) < 0.6) {
      const [x, y] = [k % p.w, Math.floor(k / p.w)];
      const beat = (t / 16 + grain(x, y, 42) * 300) % 300;
      if (beat < 50) prick(ctx, (x + PX) * T + 3 + Math.floor(grain(x, y, 43) * 8), (y + PY) * T + 3 + Math.floor(grain(x, y, 44) * 9), 0, 0, beat > 12 && beat < 38 ? 4 : 1, 1);
    }
  }

  flood(p, at) {
    if (!p.floods) Object.defineProperty(p, "floods", { value: new Map(), enumerable: false });
    if (p.floods.has(at)) return p.floods.get(at);
    const S = 24, [W, H] = [p.w * S, p.h * S], beach = p.look === "seaside", open = spit(p);
    if (!p.floods.far) {
      // How far from the sea every dot is, smooth between the middles of the squares.
      const n = Array.from({ length: p.h }, (_, y) => Array.from({ length: p.w }, (_2, x) => p.tide.far.get(y * p.w + x) ?? (p.t[y][x] === "~" ? 0 : 99)));
      if (open) n[p.h - 1] = n[p.h - 2].slice();
      const deepness = offshore(p.w, p.h, (x, y) => n[y][x] === 0); n.forEach((r, y) => r.forEach((v, x) => { if (v === 0) r[x] = 1 - deepness[y][x]; })); // and how far out, below nothing
      const m = n.map((r, y) => r.map((v, x) => (v < 99 ? v : Math.min(p.tide.most + 2, 1 + Math.min(...[[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => (n[y + b] || [])[x + a] ?? 99))))));
      // Twice round with a soft brush, so the waterline runs in curves and not from square to square.
      for (let q = 0; q < 2; q += 1) { const was = m.map((r) => r.slice()); m.forEach((r, y) => r.forEach((v, x) => { let [sum, by] = [0, 0]; for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) { const o = (was[y + j] || [])[x + i]; if (o === undefined) continue; const w = (i ? 1 : 2) * (j ? 1 : 2); sum += o * w; by += w; } r[x] = sum / by; })); }
      const f = new Float32Array(W * H), get = (x, y) => m[Math.max(0, Math.min(p.h - 1, y))][Math.max(0, Math.min(p.w - 1, x))];
      for (let y = 0; y < H; y += 1) { const gy = (y + 0.5) / S - 0.5, row = Math.floor(gy), v = gy - row; for (let x = 0; x < W; x += 1) { const gx = (x + 0.5) / S - 0.5, i = Math.floor(gx), u = gx - i; f[y * W + x] = (get(i, row) * (1 - u) + get(i + 1, row) * u) * (1 - v) + (get(i, row + 1) * (1 - u) + get(i + 1, row + 1) * u) * v + Math.sin(x / 14 + y / 20) * 0.16 + Math.sin(y / 11 - x / 26) * 0.12; } }
      p.floods.far = f; const dots = (flood) => new Uint32Array(Look.ground(this.room(p, flood)).getContext("2d", { willReadFrequently: true }).getImageData(PX * S, PY * S, W, H).data.buffer);
      if (p.tide.surf) p.floods.low = dots(false); p.floods.deep = dots(true);
    }
    const c = document.createElement("canvas"); c.width = W; c.height = H; c.dots = true;
    const x2 = c.getContext("2d"), img = x2.createImageData(W, H), out = new Uint32Array(img.data.buffer), { far, deep, low } = p.floods, line = at / 3 + 0.5;
    const [WET, WETTER, FOAM, LACE, SHALLOW, IN] = (beach ? ["clay:9", "clay:8", "sea:12", "sea:11", "sea:10", "sea:3"] : ["slate:4", "slate:3", "sea:9", "sea:8", "sea:7", "sea:3"]).map(num);
    for (let y = 0; y < H; y += 1) { const ty = Math.floor(y / S); for (let x = 0; x < W; x += 1) {
      const k = y * W + x, d = line - far[k];
      if (d < -1.4 || (p.t[ty][Math.floor(x / S)] === "#" && !(open && ty === p.h - 1))) continue;
      if (d < 0) { if (low && ((low[k] >> 16) & 255) > (low[k] & 255) - 24) out[k] = dith(x, y) > 0.5 + d * 0.6 ? WET : WETTER; } // any corner of the sea that pokes out past the curve is wet sand instead
      else if (d < 0.09) out[k] = FOAM; else if (d < 0.2) out[k] = dith(x, y) < 0.45 ? LACE : SHALLOW; else if (d < 0.27) out[k] = (x + (y >> 1)) % 17 < 11 ? FOAM : SHALLOW; else if (d < 0.34) out[k] = SHALLOW;
      else if (beach) { if (d < 1.3) out[k] = INT[seaAt(d < 0.5 ? d : 0.5 + (d - 0.5) * 1.7, x + PX * S, y + PY * S)]; } // out there the ground's own sea shows, with what glints on it
      else out[k] = (deep[k] & 255) > ((deep[k] >> 16) & 255) - 6 ? IN : deep[k];
    } }
    x2.putImageData(img, 0, 0);
    p.floods.set(at, c);
    return c;
  }

  // Everywhere somebody is looking, the floor says so.
  sights(g, p, tick) {
    const { ctx } = this;
    const less = g.unseenBy();
    const on = new Map();
    const add = (x, y, how) => { const k = y * p.w + x; if (!on.has(k) || how === "hunt" || (how.endsWith("1") && on.get(k) !== "hunt")) on.set(k, how); };
    const { x: ux, y: uy } = g.hero, close = (all) => all.some(([x, y]) => Math.abs(x - ux) + Math.abs(y - uy) < 2) ? "1" : ""; // louder when you're a step away from it
    for (const f of p.foes) if (!f.gone && !f.seems && f.state !== "alert" && !f.hid) { const all = seenBy(p, f, less), n = close(all); for (const [x, y] of all) add(x, y, f.boss ? "ring" + n : f.watcher ? "eye" + n : f.state === "hunt" ? "hunt" : "look" + n); }
    // Where it stands is part of the shape when it sees all round itself, or there'd be a hole under it.
    for (const f of p.foes) if (!f.gone && [[0, -1], [0, 1], [-1, 0], [1, 0]].every(([i, j]) => on.has((f.y + j) * p.w + f.x + i))) add(f.x, f.y, on.get((f.y + 1) * p.w + f.x));
    for (const b of p.animals || []) if (b.key && !b.off) for (const [x, y] of seenBy(p, { ...b, face: b.dir, sight: 4, wide: true, state: "round" })) add(x, y, "look");
    // A Warden's about to turn: where it'll look next comes up in dots first.
    for (const f of p.foes) if (f.still && !f.gone && f.state === "round" && f.wait < 30) { const c = f.round[f.at % f.round.length]; if (c >= "A" && c <= "Z" && c.toLowerCase() !== f.face) for (const [x, y] of seenBy(p, { ...f, face: c.toLowerCase() }, less)) if (!on.has(y * p.w + x)) ctx.drawImage(soonTile(), (x + PX) * T, (y + PY) * T); }
    if (!on.size) return;
    // The lines on it only move every fourth beat, so the whole shape is kept till then.
    const step = 11 - ((tick >> 2) % 12), at = (x, y) => x >= 0 && x < p.w && on.has(y * p.w + x);
    let key = `${p.id}.${step}`, l0 = p.w, r0 = 0, u0 = p.h, d0 = 0; for (const [k, how] of on) { key += `,${k}${how[0]}${how.slice(-1)}`; const x = k % p.w, y = Math.floor(k / p.w); if (x < l0) l0 = x; if (x > r0) r0 = x; if (y < u0) u0 = y; if (y > d0) d0 = y; }
    const S = (this.seen_ ||= {}); if (S.key !== key) {
      S.key = key; const [w, h] = [(r0 - l0 + 1) * T, (d0 - u0 + 1) * T]; if (!S.c || S.w < w || S.h < h) { [S.c, S.x] = sheetOf(S.w = Math.max(w, S.w || 0), S.h = Math.max(h, S.h || 0)); } else S.x.clearRect(0, 0, S.w, S.h);
      const x2 = S.x;
      for (const [k, how] of on) {
        const x = k % p.w, y = Math.floor(k / p.w), a = (x - l0) * T, b = (y - u0) * T;
        if (!how.startsWith("ring")) x2.drawImage(hatch(how, step), a, b);
        const [, edge, dark] = SIGHT[how], [u, d, l, r] = [!at(x, y - 1), !at(x, y + 1), !at(x - 1, y), !at(x + 1, y)];
        x2.fillStyle = dark;
        if (u) x2.fillRect(a, b, T, 1); if (d) x2.fillRect(a, b + T - 1, T, 1); if (l) x2.fillRect(a, b, 1, T); if (r) x2.fillRect(a + T - 1, b, 1, T);
        x2.fillStyle = edge;
        if (u) x2.fillRect(a + (l ? 1 : 0), b + 1, T - (l ? 1 : 0) - (r ? 1 : 0), 1); if (d) x2.fillRect(a + (l ? 1 : 0), b + T - 2, T - (l ? 1 : 0) - (r ? 1 : 0), 1); if (l) x2.fillRect(a + 1, b + (u ? 1 : 0), 1, T - (u ? 1 : 0) - (d ? 1 : 0)); if (r) x2.fillRect(a + T - 2, b + (u ? 1 : 0), 1, T - (u ? 1 : 0) - (d ? 1 : 0));
      }
    }
    if (S.key2 !== key) { // in a few boxes, since most of the square round it can be empty
      S.key2 = key; S.boxes = []; let open = [];
      for (let y = u0; y <= d0; y += 1) { const now = []; for (let x = l0, from = -1; x <= r0 + 1; x += 1) { const i = x <= r0 && at(x, y); if (i && from < 0) from = x; if (!i && from >= 0) { const same = open.find((q) => q[0] === from && q[2] === x - from); if (same) { same[3] += 1; now.push(same); } else { const q = [from, y, x - from, 1]; S.boxes.push(q); now.push(q); } from = -1; } } open = now; }
    }
    const E = T * MAP; for (const [x, y, w, h] of S.boxes) ctx.stamp(S.c, (x - l0) * E, (y - u0) * E, w * E, h * E, (x + PX) * T, (y + PY) * T);
  }

  going(g, tick) {
    const { ctx } = this;
    // A way round, off the side of the road.
    for (const l of Object.values(g.place.links)) if (l.name === "gap") {
      const way = l.x === 0 ? -1 : 1;
      const [x, y] = [(l.x + PX) * T + 8, (l.y + PY) * T + 8 * (l.h || 1)];
      const n = (tick >> 4) % 3;
      for (let i = 0; i < 3; i += 1) for (let j = -3; j <= 3; j += 1) { const a = x + way * (i * 5 - 9 - Math.abs(j)); ctx.fillStyle = "rgba(20,14,28,.25)"; ctx.fillRect(a, y + j + 1, 2, 1); ctx.fillStyle = i === n ? "rgba(255,246,200,.6)" : "rgba(255,246,200,.16)"; ctx.fillRect(a, y + j, 2, 1); }
      // Something worth having, and somebody sitting on it.
      const den = g.room && g.room.at === "main" && g.room.floors[l.to];
      if (den && den.den && den.things.some((o) => o.vault && !o.open)) this.prize("keep", (l.x + PX) * T + 8 - way * 16, (l.y + PY) * T - 6 - ((tick >> 5) % 2));
    }
    if (g.path) g.path.slice(0, -1).forEach(([x, y]) => { const [a, b] = [(x + PX) * T, (y + PY) * T]; ctx.fillStyle = "rgba(20,14,28,.5)"; ctx.fillRect(a + 6, b + 7, 4, 4); ctx.fillStyle = "#fff6dc"; ctx.fillRect(a + 7, b + 8, 2, 2); });
    // Not there: a little cross where you pointed, gone in half a second.
    if (g.not && tick - g.not.at < 34) {
      const [a, b] = [(g.not.x + PX) * T + 5, (g.not.y + PY) * T + 5];
      const up = Math.min(2, (tick - g.not.at) >> 2);
      for (const [c, d] of [["rgba(20,14,28,.6)", 1], ["#ff8a70", 0]]) { ctx.fillStyle = c; for (let i = 0; i < 6; i += 1) { ctx.fillRect(a + i, b + i + d - up, 2, 1); ctx.fillRect(a + 5 - i, b + i + d - up, 2, 1); } }
    }
    if (!g.mark) return;
    const [x, y] = [(g.mark[0] + PX) * T, (g.mark[1] + PY) * T];
    const n = (tick >> 3) % 2;
    const e = T - 1 - n;
    for (const [c, d] of [["rgba(20,14,28,.6)", 1], ["#fff6dc", 0]]) {
      ctx.fillStyle = c;
      for (const [a, b, i, j] of [[n, n, 1, 1], [e, n, -1, 1], [n, e, 1, -1], [e, e, -1, -1]]) { ctx.fillRect(x + (i > 0 ? a : a - 3) + d, y + b + d, 4, 1); ctx.fillRect(x + a + d, y + (j > 0 ? b : b - 3) + d, 1, 4); }
    }
  }

  mark(what, x, y) {
    const { ctx } = this;
    const rows = { "!": ["##", "##", "##", "##", "..", "##"], "?": ["###.", "...#", ".##.", ".#..", "....", ".#.."], z: ["###", ".#.", "###"] }[what];
    const c = { "!": "#ff5a48", "?": "#ffd35c", z: "#cfe0ff" }[what];
    const w = rows[0].length;
    for (const pass of [0, 1]) rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== "#") return; ctx.fillStyle = pass ? c : "#15101f"; if (pass) ctx.fillRect(x - (w >> 1) + i, y + j, 1, 1); else ctx.fillRect(x - (w >> 1) + i - 1, y + j - 1, 3, 3); }));
  }

  // What beating somebody gets you, over their head.
  prize(id, x, y) {
    const { ctx } = this;
    ctx.fillStyle = "#2a2140"; ctx.fillRect(x - 6, y - 6, 13, 11); ctx.fillRect(x - 1, y + 5, 3, 2);
    ctx.fillStyle = "#fbf3df"; ctx.fillRect(x - 5, y - 5, 11, 9); ctx.fillRect(x, y + 4, 1, 2);
    const art = {
      cards: ["#3f6ae0", [[-3, -3, 4, 6], [1, -2, 3, 5]]], coins: ["#d9962a", [[-2, -3, 5, 6], [-3, -2, 7, 4]]], heart: ["#d8404c", [[-3, -3, 3, 3], [1, -3, 3, 3], [-3, -1, 7, 2], [-2, 1, 5, 1], [-1, 2, 3, 1]]],
      anvil: ["#5b6274", [[-4, -2, 8, 2], [-1, 0, 3, 2], [-3, 2, 7, 1]]], purge: ["#7a4fa3", [[-3, -3, 2, 2], [-1, -1, 2, 2], [1, 1, 2, 2], [1, -3, 2, 2], [-3, 1, 2, 2]]], keep: ["#c2543a", [[-3, -1, 7, 4], [-3, -3, 7, 1], [0, -3, 1, 6]]],
    }[id];
    if (!art) return;
    [ctx.fillStyle] = art;
    for (const [a, b, c, d] of art[1]) ctx.fillRect(x + a, y + b, c, d);
  }

  // Sun coming through a hole, and wherever the mirrors send it.
  beam(p, tick) {
    if (!p.sun) return;
    const { ctx } = this;
    const a = 0.4 + Math.sin(tick / 40) * 0.05;
    ctx.fillStyle = `rgba(255,232,150,${a + 0.2})`;
    ctx.fillRect((p.sun.x + PX) * T + 1, (p.sun.y + PY) * T + 1, T - 2, T - 2);
    for (const [x, y, d] of sunbeam(p).tiles) { const flat = d === "l" || d === "r"; ctx.fillStyle = `rgba(255,232,150,${a})`; ctx.fillRect((x + PX) * T + (flat ? 0 : 5), (y + PY) * T + (flat ? 5 : 0), flat ? T : 6, flat ? 6 : T); }
  }

  // How far you can see in the dark: lamps, sun, and whatever's in your hand.
  lights(g, p, tick) {
    this.beat = tick;
    const night = ["night", "deep", "dawn", "gloom"].includes(p.hour) && p.look !== "inside";
    const eerie = p.spooky && !p.under && !p.glim && !CASTLE[p.look];
    if (!p.under && !night && !p.glim) return [];
    const out = [];
    const spot = (x, y, r, c) => out.push({ x: Math.round((x + PX) * T + 8), y: Math.round((y + PY) * T + 4), r, c });
    const [hx, hy] = g.heroAt();
    const up = g.run && g.run.torch && g.run.torchUp;
    if (up && !p.under && !p.glim && (!p.spooky || p.way === "homeward")) out.push({ x: Math.round(hx + PX * T + 8), y: Math.round(hy + PY * T - 2), r: 54 + ((tick >> 4) % 2), c: "rgba(255,160,70,A)", k: 0.12, soft: 1 }); /* out at night under the sky: warm round you, and the blue goes on past it */ else if (up) spot(hx / T, hy / T - 0.5, 80 + ((tick >> 4) % 2), "rgba(255,140,40,A)"), out[out.length - 1].warm = 1; else if (eerie) spot(hx / T, hy / T - 0.3, 58, "rgba(150,170,230,A)"); else if (p.under || p.glim) spot(hx / T, hy / T, p.glim ? 24 : 34, "rgba(120,150,220,A)");
    if (p.spooky) { if (!p.caps) keep(p, "caps", p.t.flatMap((r, y) => r.map((k, x) => (k === "b" && nameAt(p, x, y) === "glowcap" ? [x, y] : null)).filter(Boolean))); for (const [x, y] of p.caps) spot(x, y, 20 + (((tick >> 5) + x) % 2), "rgba(140,255,200,A)"); }
    if (onHill(p)) for (const f of p.foes) if (f.lead === "becalyn" && !f.gone) out.push({ x: Math.round((f.x + PX) * T + 8), y: Math.round((f.y + PY) * T - 6), r: 40, c: "rgba(255,190,120,A)", k: 0.1, own: true }); // your lamp's on her face
    if (eerie) for (const e of p.exits) spot(e.x + (e.w || 1) / 2 - 0.5, e.y, 40, "rgba(230,235,255,A)");
    for (const f of p.foes) if (f.lead === "umber" && f.boss && !f.gone && !p.glim && !p.under) out.push({ x: Math.round((f.x + PX) * T + 8), y: Math.round((f.y + PY) * T - 8), r: 62 + ((tick >> 4) % 2), c: "rgba(255,170,84,A)", k: 0.12, own: true }); // his own flame: warm on the floor in front of him, and his silver and black left as they are
    for (const f of p.foes) if (f.lead === "firstwarden" && !f.gone) spot(f.x, f.y - 1.6, 46 + ((tick >> 5) % 3), "rgba(120,200,255,A)"); // what runs in it lights the room
    if (p.look === "temple-wardens") { for (const [x, y] of San.beats(p, tick)) spot(x, y + 0.2, 22, "rgba(120,210,255,A)"); for (const f of p.foes) if (f.still) spot(f.home[0], f.home[1] - 0.2, 40 + ((tick >> 5) % 2), "rgba(110,190,255,A)"); for (const o of p.things) if (o.vault && !o.open) spot(o.x, o.y, 26, "rgba(255,214,150,A)"); }
    for (const o of p.things) {
      if (o.off) continue;
      if (o.name === "torch") { spot(o.x, o.y, 48); out[out.length - 1].warm = 1; }
      else if (o.name === "warden") spot(o.x, o.y - 0.7, 26 + ((tick >> 5) % 2), "rgba(120,200,255,A)");
      else if (o.name === "torch-stand") { if (o.lit) { spot(o.x, o.y - 0.5, 50); out[out.length - 1].warm = 1; } }
      else if (o.name === "candle" && o.lit) spot(o.x, o.y, p.glim ? 42 : 24, "rgba(255,190,110,A)");
      else if (o.name === "brazier") spot(o.x, o.y, p.glim ? 52 : 40, "rgba(255,180,96,A)");
      else if ((["house", "bakery", "stall"].includes(o.name) || o.name.startsWith("wagon")) && night) spot(o.x + o.w / 2 - 0.5, o.y + 1, 34);
      else if (["eye", "mirror"].includes(o.name) && p.under) spot(o.x, o.y, 16, "rgba(255,240,190,A)");
    }
    if (p.under && edged(p)) out.push(...nooks(p, { PX, PY }, tick));
    if (p.strings && p.strings.lit) for (const s of p.strings.all) for (const [x, y] of lamps(s, Math.floor((tick - p.strings.lit) / 9))) out.push({ x: Math.round((x + PX) * T + 8), y: Math.round((y + PY) * T + 4), r: 24, c: "rgba(255,190,96,A)", k: 0.12 });
    if (p.sun) for (const [x, y] of [[p.sun.x, p.sun.y], ...sunbeam(p).tiles]) spot(x, y, 22, "rgba(255,240,170,A)");
    if (p.under || p.glim) {
      for (const l of Object.values(p.links)) if (!l.shut) spot(l.x, l.y, 26, "rgba(220,230,255,A)");
      for (const e of p.exits) if (!e.shut) spot(e.x + (e.w || 1) / 2 - 0.5, e.y, 34, "rgba(220,230,255,A)");
      if (p.look !== "cellars") spot(p.start[0], p.start[1], 30, "rgba(220,230,255,A)");
      for (const f of p.foes) if (!f.gone && f.state !== "lurk") spot(f.x, f.y, f.lead === "torchbearer" ? 44 : 14, "rgba(255,120,120,A)");
    }
    for (const o of p.people) if (!o.off && o.who === "lampsister") spot(o.x, o.y - 1.6, 58 + ((tick >> 5) % 2), "rgba(255,232,170,A)"); else if (!o.off && o.who === "owl") spot(o.x, o.y, 46); else if (!o.off && (p.glim || p.under)) spot(o.x, o.y, 40, "rgba(255,214,150,A)");
    return out;
  }

  // The light from the castle, coming round.
  // One of them has a lamp that nobody's holding. It's drawn after the dark is, so it shines.
  halo(p, tick) {
    const { ctx } = this;
    // A cold bowl you've got the lantern for: two embers in it, no more.
    if (p.under || p.glim) for (const o of p.things) if (o.name === "torch-stand" && !o.lit && !o.off) { const x = Math.round(o.x * T + 8 - this.cx), y = Math.round((o.y + 1) * T - 3 - 13 - this.cy); ctx.fillStyle = (tick >> 5) % 3 ? "#c4583c" : "#8c3c3c"; ctx.fillRect(x - 3, y, 2, 1); ctx.fillStyle = (tick >> 5) % 3 === 1 ? "#e8904c" : "#8c3c3c"; ctx.fillRect(x + 1, y + 1, 2, 1); }
    for (const o of p.people) if (!o.off && o.who === "lampsister") {
      const [x, y] = [Math.round(o.x * T + 8 - this.cx), Math.round(o.y * T + 14 - 47 - this.cy + Math.round(Math.sin(tick / 26) * 2))];
      const n = Math.round(Math.sin(tick / 12) + 1);
      lampglow[n] ||= fine(79, 79, (i, j) => { const d = Math.hypot(i - 39, j - 39) / 39; return d < 1 && (1 - d) * 0.62 + (n - 1) * 0.05 > dith(i, j) ? "#ffe9a0" : 0; });
      ctx.drawImage(lampglow[n], x - 26, y - 26);
      ["..kkk..", ".kyyyk.", "kywwwyk", "kywwwyk", ".kyyyk.", "..kgk..", "...g..."].forEach((r, j) => [...r].forEach((k, i) => { const c = { k: "#7c4c1c", y: "#ffc850", w: "#fffdf0", g: "#d08f38" }[k]; if (c) { ctx.fillStyle = c; ctx.fillRect(x - 3 + i, y - 3 + j, 1, 1); } }));
    }
  }

  sweep(p, tick) {
    if (!p.beam || p.beam.wait > 0) return;
    const { ctx, h } = this;
    const x = Math.round((p.beam.x + (p.beam.clock / 17) * p.beam.dir) * T - this.cx);
    ctx.globalAlpha = 0.5 + Math.sin(tick / 9) * 0.05;
    ctx.drawImage(ray(h * MAP + 8), x + T - 30, -(((this.cy % 8) + 8) % 8) / 2);
    ctx.globalAlpha = 1;
  }

  rustle(x, y, tick) {
    const { ctx } = this;
    for (let i = 0; i < 7; i += 1) { const a = x - 9 + i * 3 + Math.round(Math.sin(tick / 3 + i) * 2); ctx.fillStyle = i % 2 ? "#f4e49c" : "#dcc074"; ctx.fillRect(a, y - 14 - ((i * 5) % 4), 1, 12); }
    ctx.fillStyle = "#fff6c8"; ctx.fillRect(x - 4 + Math.round(Math.sin(tick / 4) * 5), y - 19, 2, 2);
  }

  wind(p, tick) {
    const { gust } = p;
    if (!gust) return;
    const { ctx, w, h } = this;
    const [ox, oy] = this.over();
    // There's always some. It gets up over a third of a second and drops the same way.
    const want = { still: 0.12, whistle: 0.3, blow: 1 }[gust.state] || 0;
    if (gust.air === undefined) gust.air = want;
    gust.air += Math.max(-0.05, Math.min(0.05, want - gust.air));
    const n = Math.round(((w * h) / 1400) * gust.air);
    if (gust.air > 0.32) { ctx.fillStyle = `rgba(232,190,120,${((gust.air - 0.3) * 0.31).toFixed(2)})`; ctx.fillRect(0, 0, w, h); }
    for (let i = 0; i < n; i += 1) {
      const y = Math.floor((((grain(i, 3) * 999 + Math.sin(tick / 20 + i) * 3 - oy) % (h + 20)) + h + 20) % (h + 20)) - 10;
      const long = 5 + Math.floor(grain(i, 4) * 26 * gust.air);
      gust.blown = gust.at === tick ? gust.blown : (gust.blown || 0) + 2 + gust.air * 4; gust.at = tick;
      const x = Math.floor((((grain(i, 5) * 999 + gust.blown * (0.7 + grain(i, 6) * 0.6) - ox) % (w + 60)) + w + 60) % (w + 60)) - 40;
      ctx.fillStyle = i % 3 ? "rgba(255,240,200,.75)" : "rgba(176,116,70,.5)";
      ctx.fillRect(x, y, long, 1);
    }
  }

  // Where the sky is. It doesn't start again when you go from one room to the next.
  over() { const d = this.drift || [0, 0]; return [this.cx + d[0], this.cy + d[1]]; }

  // Low mist, and somebody in the hedge who shuts their eyes when you look.
  eerie(g, p, tick) {
    const { ctx, w, h } = this;
    const [ox, oy] = this.over();
    if (!p.peeps) {
      const all = [];
      const see = (x, y) => p.t[y] && p.t[y][x] !== undefined && !["#", "K", "o"].includes(p.t[y][x]);
      if (OUTSIDE.has(p.look) && !onHill(p)) for (let y = 3; y < p.h - 3; y += 1) for (let x = 0; x < p.w; x += 1) if (p.t[y][x] === "#" && (see(x - 1, y) || see(x + 1, y)) && grain(x, y, 31) < 0.6 && !p.things.some((o) => o.name === "warden" && Math.abs(o.x - x) < 3 && y <= o.y && y > o.y - 4)) all.push([x, y]);
      keep(p, "peeps", all.filter((_, i) => i % Math.max(1, Math.ceil(all.length / 9)) === 0));
    }
    // These light themselves, so the night goes on underneath them.
    for (const [x, y] of p.caps || []) {
      const [a, b] = [x * T + 8 - this.cx, (y + 1) * T - 3 - this.cy];
      const wide = 13 + (((tick >> 5) + x) & 1);
      ctx.fillStyle = "rgba(150,255,210,.5)";
      for (let j = -wide; j <= wide; j += 1) for (let i = -wide; i <= wide; i += 1) if (((i + a) & 1) === 0 && ((j + b) & 1) === 0 && i * i + j * j < wide * wide) ctx.fillRect(a + i, b - 6 + j, 1, 1);
      Look.draw(ctx, "prop/glowcap", a, b);
    }
    for (const [x, y] of p.peeps) {
      const near = Math.abs(g.hero.x - x) + Math.abs(g.hero.y - y) < 4;
      const beat = (tick + x * 91 + y * 47) % 340;
      if (near || beat > 270 || (beat > 110 && beat < 118)) continue;
      const [a, b] = [x * T + 4 - this.cx, y * T + 5 - this.cy];
      ctx.fillStyle = "#1a1426"; ctx.fillRect(a - 1, b - 1, 9, 4);
      ctx.fillStyle = "#ffe27a"; ctx.fillRect(a, b, 2, 2); ctx.fillRect(a + 5, b, 2, 2);
    }
    if (OUTSIDE.has(p.look) && p.weather !== "fog") this.round(this.faces(g, p), () => fog(ctx, w, h, ox, oy, tick * 0.14, 0));
  }

  // Where the faces are, on the screen: yours, and whoever there is to talk to. Mist, slants of light and drops leave them alone.
  faces(g, p) {
    const [ox, oy] = [this.cx, this.cy], out = [], [hx, hy] = g.heroAt(), end = p.way === "homeward" && p.foes.some((f) => f.lead === "becalyn");
    const add = (x, y) => { const a = Math.round(x + 8 - ox), b = Math.round(y - oy); if (a > -60 && a < this.w + 60 && b > -60 && b < this.h + 80) out.push(end ? [a, b, 54, 40] : [a, b - 8, 13, 17]); };
    if (!g.hero.off) add(hx, hy);
    for (const o of p.people) if (!o.off) add(o.x * T, o.y * T);
    for (const f of p.foes) if (!f.gone && (f.boss || f.lead === "becalyn")) add(f.x * T, f.y * T);
    if (p.follow && !p.follow.off) add(p.follow.x * T, p.follow.y * T);
    return out;
  }

  // f draws everywhere but there.
  round(all, f) {
    const { own } = this.ctx, W = this.ctx.canvas.width, H = this.ctx.canvas.height;
    own.save();
    for (const [x, y, rx, ry] of all) {
      const [a, b, u, v] = [x * MAP, y * MAP, rx * MAP, ry * MAP], n = 6, d = (v * 2) / n; own.beginPath(); own.rect(0, 0, W, H);
      for (let i = 0; i < n; i += 1) { const q = ((i + 0.5) / n) * 2 - 1, l = Math.round(u * Math.sqrt(1 - q * q * 0.86)), t0 = Math.round(b - v + i * d), t1 = Math.round(b - v + (i + 1) * d); own.rect(Math.round(a) - l, t0, l * 2, t1 - t0); }
      own.clip("evenodd");
    }
    f(); own.restore();
  }

  // Slants of sun and the evening coming in from the edges. They lie on the ground, so a check never runs over anybody.
  slants(p, tick) {
    if (p.under || p.look === "inside" || CASTLE[p.look]) return;
    const { ctx, w, h } = this, dim = p.hour === "sunset", clear = !p.weather || p.weather === "wind";
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if ((dim || (p.look === "forest" && p.hour === "day" && clear)) && p.weather !== "rain" && p.weather !== "fog") Glow.shafts(ctx, this.cx, this.cy, w, h, dim ? "#fff0b0" : "#f8ffc8", 6, tick);
    if (dim || ["night", "dawn"].includes(p.hour)) Glow.edges(ctx, w, h, ...(dim ? Glow.EVENING : Glow.NIGHT));
    ctx.restore();
  }

  // Whatever's in the air. It belongs to the place and not to you.
  air(g, p, tick) {
    const faces = this.faces(g, p), over = (x, y, q = 0) => faces.some(([a, b, u, v]) => Math.abs(x - a) < Math.min(u, 13) && y > b - Math.min(v, 17) - q && y < b + Math.min(v, 17));
    // Going home, it gets darker the further you get. The lamp's behind you.
    const late = p.follow ? Math.min(1, p.follow.how || 0) : g.stop && g.stop.ending === "her" ? 1 : 0;
    if (late > 0.1) { this.ctx.fillStyle = `rgba(16,14,48,${(late * 0.2).toFixed(3)})`; this.ctx.fillRect(0, 0, this.w, this.h); }
    if (p.spooky) this.eerie(g, p, tick);
    if (CASTLE[p.look] && p.panes && !p.glim) this.motes(p, tick);
    if (p.under || p.look === "inside" || CASTLE[p.look]) return;
    const { ctx, w, h } = this;
    const [ox, oy] = this.over();
    const drift = (i, vx, vy, wob) => [Math.floor((((grain(i, 1) * 999 + tick * vx - ox + Math.sin(tick / 40 + i) * wob) % w) + w) % w), Math.floor((((grain(i, 2) * 777 + tick * vy - oy) % h) + h) % h)];
        // Rain cools everything down. A blazing sun bleaches it, and the air over the ground won't keep still.
    const tint = { rain: "rgba(44,62,112,.2)", sun: "rgba(255,246,206,.17)", fog: "rgba(206,216,226,.14)" }[p.weather];
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, w, h); }
    if (p.weather === "sun") {
      ctx.fillStyle = "#fffbe0";
      for (let i = 0, n = Math.round((w * h) / 2600); i < n; i += 1) {
        const [x, y] = drift(i, 0, -0.22, 0), long = 14 + grain(i, 4) * 26, u = Math.sin(tick / 60 + i * 1.7);
        if (u > 0.1) for (let a = 0; a < long; a += 1) if (bayer(x + a, y) < u * 7 * Math.sin((a / long) * Math.PI)) ctx.fillRect(x + a, y + Math.round(Math.sin(a / 5 + tick / 11 + i)), 1, 1);
      }
    }
    if (p.weather === "snow") for (let i = 0, n = Math.round((w * h) / 560); i < n; i += 1) { const near = i % 9 === 0, [x, y] = drift(i, near ? -0.35 : -0.18, near ? 0.95 : 0.5 + (i % 3) * 0.12, 5); if (over(x, y)) continue; ctx.fillStyle = near ? "#ffffff" : "#e8f0fc"; prick(ctx, x, y, 0, 0); if (near) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) prick(ctx, x, y, a, b); }
    if (p.weather === "rain") { ctx.fillStyle = "rgba(210,228,248,.55)"; for (let i = 0, n = Math.round((w * h) / 700); i < n; i += 1) { const [x, y] = drift(i, -1.2, 7, 0); if (!over(x, y, 7)) prick(ctx, x, y, 0, 0, 1, 5 + (i % 3) * 2); } }
    // Low mist where there's water standing about.
    if (!["seaside", "desert"].includes(p.look) && p.weather !== "sun") {
      if (!p.damp) { const all = []; for (let y = 1; y < p.h - 1; y += 1) for (let x = 1; x < p.w - 1; x += 1) if (p.t[y][x] === "~" && p.t[y][x - 1] === "~" && p.t[y - 1][x] === "~" && !all.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 6)) all.push([x, y]); keep(p, "damp", all); }
      ctx.globalAlpha = 0.6; for (const [a, b] of p.damp) { const q = b * T - this.cy; if (q > -20 && q < h + 20) ctx.drawImage(mist(34), Math.round(a * T - 34 - this.cx + Math.sin(tick / 130 + a) * 12), Math.round(q - 16)); } ctx.globalAlpha = 1;
    }
    if (p.weather === "fog") this.round(faces, () => fog(ctx, w, h, ox, oy, tick * 0.26, 1));
    if (p.look === "wick" || p.look === "field") for (let i = 0; i < 6; i += 1) { const [x, y] = drift(i, 0.35, 0.2, 14); ctx.fillStyle = "#fffbe8"; prick(ctx, x, y, 0, 0); }
    if (p.hour === "night" && p.look !== "seaside") for (let i = 0; i < 9; i += 1) { const [x, y] = drift(i, 0.05, 0.02, 18); if ((tick + i * 37) % 190 < 110) { ctx.fillStyle = "#ffe98a"; prick(ctx, x, y, 0, 0); if ((tick + i * 37) % 190 < 60) { ctx.fillStyle = "rgba(255,226,120,.4)"; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) prick(ctx, x, y, a, b); } } }
  }

  // From one place to the next, the dark comes in from the edges to whoever it's about, and goes out again the same way.
  iris(n, x, y) {
    const { ctx, w, h } = this, [W2, H2] = [Math.ceil(w * MAP), Math.ceil(h * MAP)], D = "#0b0a14", X = Math.max(0, Math.min(w, x)), Y = Math.max(0, Math.min(h, y));
    if (n >= 16) { ctx.fillStyle = D; ctx.fillRect(0, 0, w, h); return; }
    if (!eyes || eyes.w !== w || eyes.h !== h) eyes = { w, h, at: [] };
    if (!eyes.at[n]) { // one quarter of it, and the other three are the same turned over
      const c = document.createElement("canvas"); c.width = W2; c.height = H2; c.dots = true; const k = c.getContext("2d"), I = k.createImageData(W2, H2), d = new Uint32Array(I.data.buffer), band = 81, R = (1 - n / 16) ** 1.35 * (Math.hypot(W2, H2) * 0.72 + band) - band * 0.3;
      for (let j = 0; j < H2; j += 1) { // nothing inside the ring, everything outside it, and dot by dot only in between
        const from = R > j ? Math.floor(Math.sqrt(R * R - j * j)) : 0, F = R + band, full = F > j ? Math.min(W2, Math.ceil(Math.sqrt(F * F - j * j))) : 0;
        for (let i = from; i < full; i += 1) if ((Math.sqrt(i * i + j * j) - R) / band * 16 > bayer(i, j)) d[j * W2 + i] = 0xff140a0b;
        if (full < W2) d.fill(0xff140a0b, j * W2 + full, (j + 1) * W2);
      }
      k.putImageData(I, 0, 0); eyes.at[n] = c;
    }
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { ctx.save(); ctx.translate(X, Y); ctx.scale(a, b); ctx.drawImage(eyes.at[n], 0, 0); ctx.restore(); }
  }

  // In and out of black, in squares and not in fog. For a picture with the whole screen to itself.
  fade(n) {
    if (n <= 0) return;
    const { ctx, w, h } = this;
    ctx.fillStyle = "#0b0a14";
    if (n < 16) {
      if (!dusk[n]) { const c = document.createElement("canvas"); c.width = c.height = 4; const x = c.getContext("2d"); x.fillStyle = "#0b0a14"; [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { if (v < n) x.fillRect(i & 3, i >> 2, 1, 1); }); dusk[n] = c; }
      ctx.fillStyle = ctx.createPattern(dusk[n], "repeat");
    }
    ctx.fillRect(0, 0, w, h);
  }
}
