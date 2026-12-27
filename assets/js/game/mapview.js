/*
  The Long Road to Dawnspire: putting a frame of the map together.

  Every drawing comes from look.js, which paints the ground and sorts
  whoever's standing on it. This file says who's where and what they're
  doing, and draws the things that are rules and not pictures: where
  somebody's looking, the wind, the tide, and the way you're going.
*/

import { dense, sheetOf, MAP } from "./dense.js?v=k3";
import { spare, rehearse, bits } from "./slack.js?v=k3";
import { closeup } from "./bust.js?v=k3";
import { Look } from "./look.js?v=k3";
import { LOOKS, seaAt, offshore } from "./ground.js?v=k3";
import { Sheet, bayer, swell, stone, roof, slot } from "./places.js?v=k3";
import * as In from "./indoors.js?v=k3";
import { inHand } from "./loot.js?v=k3";
import { shade } from "./shadow.js?v=k3";
import { guard } from "./guard.js?v=k3";
import { lines, strung, lamps } from "./strings.js?v=k3";
import * as San from "./sanctum.js?v=k3";
import { floorOf as denFloor } from "./dens.js?v=k3";
import * as Hedge from "./hedge.js?v=k3";
import { edged, understory, glowing, lone, prickly, lamps as nooks } from "./understory.js?v=k3";
import { isGarden, lawn } from "./garden.js?v=k3";
import * as Stand from "./stand.js?v=k3";
import * as Glow from "./glow.js?v=k3";
import { TOUCH, nameAt, lean, pickOf, chance as grain } from "./touch.js?v=k3";
import { T, FACE, STEP, BOAT, seenBy, tileAt, windy, sunbeam, kinds } from "./castle.js?v=k3";

// Ground painted past the edge of the map, for windows wider than a room.
// Mist in the same dots as everything else, thinner towards its edges.
// Where somebody's looking: the whole of it, one shape with an edge, so you
// can tell to the square where it stops. Red for a look, violet for an eye.
const SIGHT = { look: ["#e8303c", "#fff0c0", "#7c1024"], eye: ["#8c3cdc", "#ecd8ff", "#3c1470"], hunt: ["#ff2c1c", "#ffffff", "#8c0c10"] };
const hatches = new Map();
let soon = null;
function soonTile() { if (!soon) { soon = document.createElement("canvas"); soon.width = soon.height = T; const x = soon.getContext("2d"); x.fillStyle = "#ff9c94"; for (let j = 0; j < T; j += 4) for (let i = 0; i < T; i += 4) x.fillRect(i + ((j >> 2) & 1) * 2, j, 1, 1); } return soon; }
function hatch(how, step) {
  const key = how + step;
  if (hatches.has(key)) return hatches.get(key);
  const c = document.createElement("canvas"); c.width = T; c.height = T;
  const x2 = c.getContext("2d");
  x2.fillStyle = SIGHT[how][0]; x2.globalAlpha = how === "hunt" ? 0.42 : 0.3; x2.fillRect(0, 0, T, T);
  x2.globalAlpha = how === "hunt" ? 0.62 : 0.5;
  for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) if ((x + y + step) % 8 < 2) x2.fillRect(x, y, 1, 1);
  hatches.set(key, c);
  return c;
}

const mists = new Map();
const OUTSIDE = new Set(["desert", "seaside", "forest", "field"]);
// Sun through leaves: a scatter of round bright holes in a patch of shade.
const dapples = [];
function dapple(n) {
  if (!dapples[n]) {
    spare();
    const w = 112, h = 76, c = document.createElement("canvas"), holes = [...Array(26)].map((_, i) => [grain(i, n, 1) * w, grain(n, i, 2) * h, 3 + grain(i, n, 3) * 6]);
    c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "rgba(18,44,58,.26)";
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const d = Math.hypot((i - w / 2) / (w / 2), (j - h / 2) / (h / 2)) + Math.sin(i / 9 + n) * 0.08 + Math.sin(j / 6 + n * 2) * 0.08; if (d > 1) continue; let v = Math.min(1, (1 - d) * 3) * 12; for (const [a, b, q] of holes) { const e = Math.hypot(i - a, (j - b) * 1.4) / q; if (e < 1.3) v -= (1.3 - e) * 22; } if (v > bayer(i, j)) x.fillRect(i, j, 1, 1); }
    dapples[n] = c;
  }
  return dapples[n];
}
// The lamp's own light on the ground: solid in the middle, thinning out in dots.
let swept = null;
function ray(h) {
  if (!swept || swept.height < h) { swept = document.createElement("canvas"); swept.width = 60; swept.height = Math.ceil(h / 4) * 4; const x = swept.getContext("2d"); x.fillStyle = "#fff6c0"; for (let j = 0; j < swept.height; j += 1) for (let i = 0; i < 60; i += 1) { const u = Math.abs(i - 29.5) / 30; if ((1 - u) * 13 > bayer(i, j)) x.fillRect(i, j, 1, 1); } }
  return swept;
}
const lampglow = [];
function mist(r) {
  if (!mists.has(r)) { const c = document.createElement("canvas"); c.width = r * 2; c.height = 30; const x = c.getContext("2d"); x.fillStyle = "#eef4f8"; for (let j = 0; j < 30; j += 1) for (let i = 0; i < r * 2; i += 1) { const d = ((i - r) / r) ** 2 + ((j - 15) / (13 + Math.sin(i / 7) * 2)) ** 2; if (d < 1 && bayer(i, j) < 6.5 * (1 - d)) { x.fillStyle = j > 15 + Math.sin(i / 9) * 3 ? "#b4c4d8" : "#eef4f8"; x.fillRect(i, j, 1, 1); } } mists.set(r, c); }
  return mists.get(r);
}
// A computer sees further to the sides than a phone does, so there has to be
// something there. The bigger picture costs memory, so phones don't get it.
const PX = typeof screen !== "undefined" && Math.max(screen.width, window.innerWidth) > 1000 ? 11 : 6;
const PY = 9;
export const PAD = { x: PX, y: PY };
const DIR = { u: "up", d: "down", l: "left", r: "right" };
const FOE = { sweeper: "broom-robot", pondman: "pond-man", ogre: "dune-ogre", crab: "teapot-crab", sandgolem: "sand-golem", cavewolf: "cave-wolf", woodwolf: "wood-wolf", crow: "storm-crow", boiler: "boiler-golem", longshadow: "long-shadow", nightwatch: "night-watch", lampmoths: "lamp-moths" };
// A beach with the sea down both sides, right to the way you came in.
const spit = (p) => p.look === "seaside" && !p.under && p.t[p.h - 2][1] === "S" && p.t[p.h - 2][p.w - 2] === "S";
// The lantern hangs from their hand from the day it's found, lit up or not.
const carried = (run) => { const g = inHand(run); return run && run.torch && !g.includes("torch") ? [...g, "torch"] : g; };
export const mapName = (id) => `map/${FOE[id] || id}`;
const CASTLE = { halls: ["#14121e", "#35323f", "#63606f", "#7b7888", "#b9b4c4", "#4c4957", "#8f8b9d"], dawnspire: ["#0f0d20", "#241d40", "#3c3462", "#4c4478", "#a8a0d8", "#2c2448", "#544c80"] };
CASTLE.dawnspire.push(["#3c4c98", "#2c3878", "#a8b8e8"]);
// outside, lines, bricks, their light side, trim, panels, rail; the carpet; and what's in the windows, light to dark
// Grey brick, whoever's castle it is. The carpet's what's different: blue at home, red at Lord Umber's.
CASTLE.halls.push(["#a8344a", "#8c2840", "#e8b860"], ["#dce8f8", "#8ca4d0", "#4c5c94", "#c4d0ec"]);
CASTLE.palace = ["#1c2030", "#4c5268", "#8088a0", "#a0a8bc", "#dce0ec", "#646c84", "#b4bccc", ["#3c62b8", "#2c4a98", "#f4d070"], ["#fffdf0", "#cfe4f4", "#8cb0d8", "#fff4c8"]];
CASTLE["temple-wardens"] = ["#0a0e18", "#1c2434", "#485468", "#647488", "#a4b4c4", "#343e50", "#78889c", ["#2c4c8c", "#203a70", "#6cc8f8"], ["#c8f4ff", "#5cb8f0", "#2860a8", "#9cdcff"]];
CASTLE["temple-forest"] = ["#0c1c1c", "#28463c", "#567a62", "#7ca47c", "#a8c490", "#34584a", "#86a878", ["#5e9454", "#4a7a48", "#a8cc78"], ["#f0fcc0", "#a4d488", "#4c8c64", "#dcfcb8"]];
CASTLE["temple-desert"] = ["#2c1620", "#7c4838", "#cc9860", "#e8bc80", "#fce0a4", "#a06848", "#f0c074", ["#b04c38", "#8c382c", "#f4cc70"], ["#fff4c0", "#f8c464", "#b87040", "#fff0b0"]];
CASTLE["temple-seaside"] = ["#0c1c34", "#2c4c6c", "#648ca4", "#94bcc8", "#f4ccb8", "#44687c", "#e8a498", ["#d88478", "#b8645c", "#fcd8c0"], ["#d8fff8", "#74ccd4", "#30809c", "#c8fcf4"]];
CASTLE["temple-field"] = ["#1c180c", "#64481f", "#bc9444", "#dcb85c", "#f8e094", "#84602c", "#e8c460", ["#a83c34", "#842c28", "#f8d870"], ["#fff8c0", "#f8c850", "#ac7030", "#fff0b0"]];
CASTLE.spire = CASTLE.dawnspire;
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
    this.ctx = dense(canvas.getContext("2d"), MAP);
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
    const stamp = `${p.gone.length}.${p.wet ? p.lever : 0}`;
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
    const o = { id: p.id, seed: p.id, look: LOOKS[p.look] ? p.look : p.look === "inside" ? "halls" : p.look === "dawnspire" ? "spire" : "wick", hour: p.under || p.look === "inside" || p.glim ? "day" : p.way === "party" ? "sunset" : p.spooky && p.hour === "night" ? "gloom" : p.hour, dark: p.under ? 0.9 : p.glim ? 0.62 : p.spooky && !CASTLE[p.look] ? 0.12 : 0, w: p.w + PX * 2, h: p.h + PY * 2, kinds: grid, stamp, things: [] };
    return o;
  }

  // Paint it before anybody's looking, so walking in doesn't stutter.
  ready(p, now = false) {
    const dry = Promise.all([Look.prepare(this.room(p), now), p.tide ? Look.prepare(this.room(p, true), now) : null]).then(async () => {
      const breath = () => new Promise((r) => { setTimeout(r, now ? 0 : 40); });
      // What's laid over a temple, and the leaf shade, before anybody's there to wait for them.
      if (San.isTemple(p.look)) { await breath(); San.laid(p, { PX, PY }); if (p.look === "temple-wardens") for (const f of San.cogs()) { await breath(); f(); } } else if (["wick", "forest", "field"].includes(p.look)) for (const n of [0, 1, 2, 3]) if (!dapples[n]) { await breath(); dapple(n); }
      if (!p.under && this.w) for (const f of Glow.ahead(p.hour, this.w, this.h)) { await breath(); f(); }
      return this.fallen(p, now);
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
    if (["snow", "rain"].includes(p.weather) && !p.lain) return false;
    const v = this.wings || (this.wings = new MapView(Object.assign(document.createElement("canvas"), { width: 8, height: 8 })));
    v.canvas.width = 8; [v.w, v.h] = [p.w * T, p.h * T + 80];
    const q = { place: p, run: g.run, stop: g.stop, tick: 400, fade: 0, still: true, sparks: [], cam: { x: 0, y: 0 }, unseenBy: () => 0, heroAt: () => [-99, -99], hero: { x: -9, y: -9, fx: -9, fy: -9, go: 0, dir: "u", off: true }, room: g.room, road: g.road };
    return rehearse(() => v.draw(q), ms);
  }

  // A room you've left: its paint can go.
  forget(p) { keep(p, "lain", null); keep(p, "shell", null); keep(p, "raising", null); keep(p, "lawn", null); keep(p, "mowing", null); keep(p, "built", null); keep(p, "practised", false); for (const key of ["seen", "seen2", "seenNext", "seen2Next"]) if (p[key]) { Look.forget(p[key]); keep(p, key, null); } }

  // Somebody close up, or something, stood on a bit of the ground they're on.
  portrait(name, look, act = "stand") {
    const near = name.startsWith("map/") && closeup({ who: name.slice(4) }); if (near) { near.dataset.who = name.slice(4); return near; }
    const c = document.createElement("canvas");
    [c.width, c.height] = [64, 52];
    c.className = "dw-close";
    const x = c.getContext("2d");
    const [g0, g1, g2] = ((LOOKS[look] || {}).floor || LOOKS.wick.floor).map((q) => `rgb(${q})`);
    x.fillStyle = g1; x.fillRect(0, 0, 64, 52);
    for (let i = 0; i < 40; i += 1) { x.fillStyle = i % 2 ? g0 : g2; x.fillRect(Math.floor(grain(i, 1, 7) * 64), Math.floor(grain(i, 2, 7) * 52), 1 + (i % 3), 1); }
    x.fillStyle = "rgba(20,16,42,.25)"; for (let j = -3; j <= 3; j += 1) { const w = Math.round(Math.sqrt(1 - (j / 3.6) ** 2) * (name.includes("bonfire") ? 20 : 10)); x.fillRect(32 - w, 43 + j, w * 2, 1); }
    if (Look.has(name)) Look.draw(x, name, 32, 44, { act, dir: "down", t: 0 }); else Stand.draw(x, name, 32, 44, { t: 0, look });
    return c;
  }

  // What's on the screen, kept, for sliding away.
  snap() { const [c, x] = sheetOf(this.w, this.h); x.drawImage(this.canvas, 0, 0); return c; }


  draw(g) {
    const { ctx, w, h } = this;
    const { place: p, hero, tick, run } = g;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#0b0a14";
    ctx.fillRect(0, 0, w, h);
    if (!p) return;
    const shake = g.shake > 0 ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0;
    const cx = (this.cx = Math.round(g.cam.x) + shake);
    const cy = (this.cy = Math.round(g.cam.y));
    if (g.fade >= 16 && !g.slide) return; // it's black anyway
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
    // One shine for everything that does something when you touch it, and nothing else. Only where there's light on it.
    const lit = this.lights(g, p, tick), seen = (x, y) => !(p.under || p.glim) || lit.some((l) => Math.hypot((x + PX) * T + 8 - l.x, (y + PY) * T + 4 - l.y) < l.r * 0.8);
    const shine = (o, x, y, yes) => { if (o.use === undefined ? !yes : !o.use) return 0; const u = (tick + x * 23 + y * 41) % 170; return u < 30 && seen(x, y) ? (u + 1) / 30 : 0; };
    const put = (name, x, y, o = {}, order = 0) => {
      if (Look.has(name)) list.push({ name, x, y, z: order, t, ...o });
      else list.push({ y, z: order, paint: () => Stand.draw(ctx, name, x, y - (o.up || 0), { t, look: p.look, ...o }) });
    };
    // Things the art sorts itself, or a stand-in if it can't yet.
    const thing = (id, x, y, tw, th, act, o = {}, order = 0) => {
      const name = id === "house" ? houseOf(p, o) : id;
      const wob = g.wob && g.wob.get(`${x},${y}`);
      const [sx, sy] = wob ? lean(wob[1], tick - wob[0]) : [0, 0];
      if (!order && Look.has(`prop/${name}`)) room.things.push({ name: `prop/${name}`, x: x + PX + sx / T, y: y + PY + sy / T, w: tw, h: th, act, ...o });
      else put(`prop/${Look.has(`prop/${name}`) ? name : id}`, Math.round((x + PX + tw / 2) * T) + sx, Y(y + th - 1) + sy, { act, t, frame: act === "open" || act === "on" || act === "lit" ? 1 : 0, ...o }, order);
    };
    // Walls, walks and steps never move, so a row of them is painted once and kept.
    if (!p.built || p.built.stamp !== room.stamp) keep(p, "built", { stamp: room.stamp, rows: new Map() });
    const indoors = !!CASTLE[p.look];
    const rows = new Map();
    const FLAT = -99;
    const built = (y, z, how, x, ...more) => { const key = `${y},${z}`; if (!rows.has(key)) rows.set(key, [y, z, []]); rows.get(key)[2].push([how, x, more]); };
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      const k = p.t[y][x];
      if (indoors && k === "," && !p.gone.includes(y * p.w + x)) list.push({ y: Y(y) + 2, z: 0, paint: () => { const f = In.fern(); ctx.drawImage(f, X(x) - 9, Y(y) - f.height + 3 - (g.wob && g.wob.has(`${x},${y}`) ? (tick >> 2) & 1 : 0)); } });
      else if (k === "o" || k === "b") {
        const n = nameAt(p, x, y);
        if (indoors && n === "table") { // pushed together, they're one
          if (nameAt(p, x - 1, y) === "table") continue;
          let m = 1; while (nameAt(p, x + m, y) === "table") m += 1;
          if (m > 1) { list.push({ y: Y(y), z: 0, paint: () => ctx.drawImage(In.table(m), X(x) - 9, Y(y) - 21) }); continue; }
        }
        if (n === "pillar" && San.isTemple(p.look)) { const c = San.pillar(p.look, Math.floor(grain(x, y, 77) * 3)); list.push({ y: Y(y), z: 0, paint: () => ctx.drawImage(c, X(x) - 15, Y(y) - 53) }); continue; }
        if (n && !(indoors && n === "window")) thing(n, x, y, 1, 1, null, { gx: x, gy: y, shine: TOUCH[n] && TOUCH[n].breaks ? shine({}, x, y, true) : 0 });
      } else if (indoors && k === "K") built(y, 0, In.ledge, x, CASTLE[p.look]);
      else if (indoors && k === "I") built(y, FLAT, In.flight, x, CASTLE[p.look]);
      else if (k === "K") built(y, 0, Stand.wall, x);
      else if (k === "I" && p.way === "treetops") built(y, p.t[y + 1][x] === "A" ? -2 : -13, Stand.climb, x);
      else if (k === "I") built(y, FLAT, Stand.steps, x, p.way === "arches" ? "stone" : "pink");
      else if (k === "A") built(y, p.way === "treetops" ? 6 : -1, p.way === "treetops" ? Stand.deck : Stand.walk, x);
      else if (p.grown.includes(k)) thing("bramble", x, y, 1, 1, null, { gx: x, gy: y });
      else if ("pqyz".includes(k)) put("prop/thorns", X(x), Y(y), { gx: x, gy: y }, -14);
      else if (k === "G" || (!p.wet && (k === "1" || k === "2"))) thing("gate", x, y, 1, 1, tileAt(p, x, y) === "G" ? "shut" : "open");
    }
    // Steps lie on the ground, so they're under anybody's feet, whichever side of them they stand.
    for (const [key, [y, z, tiles]] of rows) list.push({ y: Y(y) - (z === FLAT ? T + 1 : 0), z, paint: () => {
      let c = p.built.rows.get(key);
      if (!c) {
        spare();
        c = document.createElement("canvas");
        c.width = (p.w + 4) * T; c.height = T * 5;
        const x2 = c.getContext("2d");
        for (const [how, x, more] of tiles) how(x2, (x + 2) * T, T * 3, p, x, y, ...more);
        if (San.isTemple(p.look) && tiles[0][0] === In.ledge) San.hang(x2, p, y, tiles.map(([, x]) => x));
        p.built.rows.set(key, c);
      }
      ctx.drawImage(c, (PX - 2) * T, (y + PY - 3) * T);
    } });
    // Out past the edge, where nobody goes, something's still growing.
    for (const [name, x, y] of this.beyond(p)) thing(name, x, y, 1, 1, null, { gx: x + 40, gy: y + 40 });
    // Over a gate that's waiting for light: a small lamp for every fire, and how many are lit.
    if (p.lamps && !p.opened && !p.t.some((r) => r.includes("G")) && p.exits[0]) { const e = p.exits[0], on = p.things.filter((o) => o.name === "torch-stand" && o.lit).length, mx = Math.round((e.x + (e.w || 1) / 2 + PX) * T), my = Math.round((e.y + PY) * T) - 30; list.push({ y: Y(e.y) + 40, z: 0, paint: () => this.pips(mx, my, p.lamps, on) }); } else if (p.lamps && !p.opened) { const ys = p.t.findIndex((r) => r.includes("G")), xs = ys < 0 ? [] : p.t[ys].map((k, x) => (k === "G" ? x : -1)).filter((x) => x >= 0); if (xs.length) { const on = p.things.filter((o) => o.name === "torch-stand" && o.lit).length, mx = Math.round(((xs[0] + xs[xs.length - 1] + 1) / 2 + PX) * T), my = Y(ys) - 24; list.push({ y: Y(ys) + 30, z: 0, paint: () => this.pips(mx, my, p.lamps, on) }); } }
    if (p.chimes) for (const e of p.exits) put("prop/chime", X(e.x), Y(e.y) - 2, { up: 6, act: e.rings ? "swinging" : "still", t: e.rings ? t : 0, frame: e.rings ? undefined : 0, flip: e.rings && Math.floor(tick / 14) % 2 === 0 }, 8);
    for (const e of p.exits) if (e.shut) for (let i = 0; i < (e.w || 1); i += 1) thing("gate", e.x + i, e.y, 1, 1, "shut");
    for (const o of p.things) if (Hedge.grows(o)) list.push({ y: Y(o.y + o.h - 1), z: 0, paint: () => Hedge.draw(ctx, o, X(o.x) - (T >> 1), Y(o.y + o.h - 1) + 4, g.wob && g.wob.get(`${o.x},${o.y}`), tick) });
    for (const [x, y] of p.stray || []) if (p.look === "desert" && prickly(x, y)) list.push({ y: Y(y), z: 0, paint: () => lone(ctx, X(x), Y(y) + 2, x, y) }); else thing(p.look === "desert" ? "rock-pink" : "bush", x, y);
    if (p.look === "forest" && edged(p) && !["day", "sunset"].includes(p.hour)) list.push(...glowing(p, { PX, PY }, tick));
    if (isGarden(p)) list.push({ y: Y(2) + 6, z: 0, paint: () => Hedge.arch(ctx, (p.w / 2 + PX) * T, Y(2) + 6) }, { y: Y(p.h) + 99, z: 9, paint: () => Hedge.flutter(ctx, p.things.filter((o) => o.name.startsWith("bed-")), tick, PX * T, PY * T) });
    for (const l of Object.values(p.links)) {
      if (l.shut) thing("sandheap", l.x, l.y, 1, 1, null, {}, -14);
      else if (LINK[l.name] && !(l.name === "door" && p.type === "home" && p.look !== "inside")) thing(LINK[l.name], l.x, l.y, 1, 1, null, { shine: shine(l, l.x, l.y, l.name === "well") }, l.name === "well" ? 0 : -14);
    }
    // Which fire's next: one dot over the first, two over the second.
    if (p.order && !p.opened) for (const o of p.things) if (o.name === "torch-stand" && !o.lit) list.push({ y: Y(o.y) + 30, z: 1, paint: () => {
      const n = o.nth + 1, x = X(o.x) - n * 3 + 1, y = Y(o.y) - 24;
      ctx.fillStyle = "#1a1430"; ctx.fillRect(x - 2, y - 2, n * 6 + 2, 8);
      for (let i = 0; i < n; i += 1) { ctx.fillStyle = (tick >> 4) % (p.order.length + 2) === o.nth ? "#ffe9a0" : "#9fb0ff"; ctx.fillRect(x + i * 6, y, 4, 4); }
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
      if (o.name === "torch-stand") { list.push({ y: Y(o.y), z: 0, paint: () => In.brazier(ctx, X(o.x), Y(o.y), !!o.lit, tick) }); continue; }
      if (o.name === "statue" && San.isTemple(p.look)) { list.push({ y: Y(o.y + (o.h || 1) - 1), z: 0, paint: () => San.sat(ctx, X(o.x) + (((o.w || 1) - 1) * T >> 1), Y(o.y), p.look, Math.hypot(g.hero.x - o.x - 0.5, g.hero.y - o.y) < 4.5, tick) }); continue; }
      if (o.name === "warden") {
        const near = !!o.met && Math.abs(g.hero.y - o.y) < 3, n = tick - (o.met || 0);
        list.push({ y: Y(o.y), z: 0, paint: () => guard(ctx, X(o.x), Y(o.y), tick, { kind: o.kind, side: o.side, seen: near, bow: near && n > 14 }) });
        continue;
      }
      if (indoors && o.name === "window") { const u = shine(o, o.x, o.y, true); if (u) list.push({ y: 0, z: 0, paint: () => In.glint(ctx, X(o.x), (PY + 2) * T - 41, u) }); continue; }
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
    for (const o of p.animals || []) if (!o.off) { const u = o.go > 0 ? o.go / (o.pace || 12) : 0; put(`map/${o.who}`, X(o.x + (o.fx - o.x) * u), Y(o.y + (o.fy - o.y) * u), { act: o.go > 0 ? "walk" : o.act || "stand", dir: DIR[o.dir], t: t + o.x * 170 }); }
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
      put(!f.seems && f.lead === "skeleton" && f.i % 2 ? "map/skeleton-club" : mapName(f.seems || f.lead), X(fx), Y(fy), { act, dir: DIR[f.face], up: f.watcher ? 8 + Math.round(Math.sin(tick / 20) * 2) : 0 });
      marks.push([f, X(fx), Y(fy)]);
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
    if (g.bird) put("prop/bird", g.bird.x + PX * T, g.bird.y + PY * T, { flip: g.bird.vx > 0, frame: Math.floor(tick / 6) % 2 }, 60);

    Look.scene(ctx, room, t, list, { top: PY * T + cy, end: PY * T + cy + h, floor: () => { this.under(g, p, tick); if (p.look === "inside") this.walls(p); else if (CASTLE[p.look]) this.castle(p, t); if (p.den) denFloor(ctx, p, { PX, PY }); this.water(p, t); this.sights(g, p, tick); this.beam(p, tick); this.going(g, tick); }, lights: lit });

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
      else if (near && near[1] === f && f.reward && !f.boss && !f.wolf) this.prize(f.reward, x, y - tall - 5 - ((tick >> 5) % 2));
    }
    for (const s of g.sparks) { ctx.fillStyle = s.c || "#ffe9a8"; const n = s.big ? 2 : 1; ctx.fillRect(Math.round(s.x) + PX * T, Math.round(s.y) + PY * T, n, n); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (g.slide) this.join(g, g.slide, Math.round(hero.off ? 0 : g.heroAt()[0]), Math.round(g.heroAt()[1]));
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
  // What's come down and stayed: snow on everything that grows, puddles with the
  // sky in them. Worked out a strip at a time, before you get there.
  fallen(p, now) {
    if (p.lain || !["snow", "rain"].includes(p.weather)) return null;
    if (!p.laying) keep(p, "laying", this.lay2(p, now));
    return p.laying;
  }

  async lay2(p, now) {
    const W = (p.w + PX * 2) * T, H = (p.h + PY * 2) * T, c = document.createElement("canvas"), pools = []; [c.width, c.height] = [W, H];
    const x = c.getContext("2d", { willReadFrequently: true });
    if (p.weather === "snow") {
      // The same ground, the same lines, with everything that was growing under it.
      const own = Look.ground(this.room(p));
      x.imageSmoothingEnabled = false;
      const lum = (d, n) => d[n] * 0.3 + d[n + 1] * 0.59 + d[n + 2] * 0.11, grows = (d, n) => d[n] < d[n + 1] * 1.09 && d[n + 2] < d[n + 1] * 1.12;
      x.drawImage(own, 0, 0, W, H, 0, 0, 64, 96);
      const few = x.getImageData(0, 0, 64, 96).data, all = []; for (let n = 0; n < few.length; n += 4) if (grows(few, n)) all.push(lum(few, n));
      all.sort((a, b) => a - b);
      const top = all[Math.floor(all.length * 0.86)] || 160, k = Math.max(0.62, Math.min(1, top / 150));
      const RAMP = [[44, 68, 108], [104, 136, 184], [158, 188, 222], [206, 224, 242], [240, 247, 253], [255, 255, 255]];
      x.clearRect(0, 0, W, H); x.drawImage(own, 0, 0);
      for (let b0 = 0; b0 < H; b0 += 40) {
        const h = Math.min(40, H - b0), img = x.getImageData(0, b0, W, h), d = img.data;
        for (let b = 0; b < h; b += 1) for (let a = 0; a < W; a += 1) {
          const n = (b * W + a) * 4;
          if (!grows(d, n)) { d[n + 3] = 0; continue; }
          const v = Math.min(1.12, lum(d, n) / top) * 4.3 + (swell(a, (b + b0) * 1.7, 40, 5) - 0.5) * 1.5, r = RAMP[Math.max(0, Math.min(5, Math.floor(v) + ((v % 1) * 16 > bayer(a, b + b0) ? 1 : 0)))];
          d[n] = r[0] * k * (0.8 + k * 0.2); d[n + 1] = r[1] * k; d[n + 2] = r[2] * Math.min(1, k * 1.08);
        }
        x.putImageData(img, 0, b0);
        if (!now) await new Promise((r) => { setTimeout(r, 12); });
      }
    } else for (let y = 2; y < p.h - 2; y += 1) for (let i = 1; i < p.w - 2; i += 1) {
      if (grain(i, y, 61) < 0.965 || !".:".includes(p.t[y][i]) || !".:".includes(p.t[y][i + 1])) continue;
      const cx = (i + PX + 1) * T, cy = (y + PY) * T + 9, rx = 13 + grain(i, y, 3) * 9, ry = 4 + grain(y, i, 4) * 3;
      pools.push([cx, cy, rx * 0.8, ry * 0.8]);
      if (!now && pools.length % 3 === 0) await new Promise((r) => { setTimeout(r, 12); });
      // A few that have run together, the way they do, with mud round them and the sky in the middle.
      const lobes = [[0, 0, rx * 0.8, ry * 0.9], ...[0, 1, 2].map((n) => [(grain(i, n, 5) - 0.5) * rx * 1.9, (grain(n, y, 6) - 0.5) * ry * 2.1, rx * (0.34 + grain(i, y, 7 + n) * 0.3), ry * (0.42 + grain(y, i, 7 + n) * 0.34)])];
      for (let b = -Math.ceil(ry * 2) - 2; b <= ry * 2 + 2; b += 1) for (let a = -Math.ceil(rx * 1.6) - 2; a <= rx * 1.6 + 2; a += 1) {
        const v = lobes.reduce((m, [u, w, R, S]) => m + Math.exp(-(((a - u) / R) ** 2 + ((b - w) / S) ** 2) * 1.5), 0) + (swell(cx + a, (cy + b) * 2, 5, 8) - 0.5) * 0.16; if (v < 0.2) continue;
        const X = Math.round(cx + a), Y = Math.round(cy + b), d = bayer(X, Y) / 16;
        if (v < 0.3) { if ((v - 0.18) * 7 < d) continue; x.fillStyle = "rgba(44,40,64,.34)"; } else if (v < 0.35) x.fillStyle = b < 0 ? "#48607c" : "#c4dcec"; else {
          const q = (swell(cx + a * 0.8, (cy + b) * 3.4, 15, 9) - 0.42) * 2.3 + b / ry * 0.32 + 0.34; x.fillStyle = q > 1.02 + d * 0.3 ? "#e4f0f8" : q > 0.62 + d * 0.3 ? "#b4d0e4" : q > 0.24 + d * 0.3 ? "#88a8c8" : "#6484a8";
        }
        x.fillRect(X, Y, 1, 1);
      }
    }
    keep(p, "laying", null);
    if (p.seen) keep(p, "lain", { c, pools });
  }

  lies(p, tick) {
    const { ctx } = this;
    if (!p.lain) { this.fallen(p, true); if (!p.lain) return; }
    ctx.drawImage(p.lain.c, 0, 0);
    // Where a drop's just landed in one.
    p.lain.pools.forEach(([x, y, rx, ry], i) => { for (let k = 0; k < 2; k += 1) { const u = (tick + i * 17 + k * 31) % 46; if (u > 16) continue; const n = Math.floor((tick + i * 17 + k * 31) / 46), a = x + (grain(n, i, k) - 0.5) * rx, b = y + (grain(i, n, k + 2) - 0.5) * ry, q = 1 + u / 5; ctx.fillStyle = "#e4f0f8"; for (const [m, o] of [[-q, 0], [q, 0], [0, -q * 0.5], [0, q * 0.5]]) ctx.fillRect(Math.round(a + m), Math.round(b + o), m ? 1 : 2, 1); } });
  }

  under(g, p, tick) {
    const { ctx } = this;
    if (p.slabs === undefined) spare();
    if (p.slabs === undefined) Object.defineProperty(p, "slabs", { value: p.t.some((r) => r.includes(";")) ? Stand.paving(p) : null, enumerable: false });
    if (p.slabs) ctx.drawImage(p.slabs, PX * T, PY * T);
    if (edged(p)) understory(ctx, p, { PX, PY, past: this.beyond(p) }, this.cy + PY * T, this.cy + PY * T + this.h);
    if (isGarden(p)) { if (!p.lawn) { if (!p.mowing) keep(p, "mowing", lawn(p, { PX, PY })); keep(p, "lawn", bits(p.mowing)); keep(p, "mowing", null); } ctx.drawImage(p.lawn, 0, 0); }
    if (p.weather === "snow" || p.weather === "rain") this.lies(p, tick);
    // Leaf shade lies on the ground by day, and moves when the leaves do.
    else if (["wick", "forest", "field"].includes(p.look) && p.weather !== "fog" && !p.spooky && !["night", "deep"].includes(p.hour) && !p.under && !isGarden(p)) {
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
    list.push({ y: y - 120, z: -1, paint: () => shade(ctx, x, y - 2, tick, how) });
    put("map/becalyn", x, y - (tick - o.said < 14 ? Math.round(Math.sin((tick - o.said) / 4.5) * 3) : 0), { act: o.go > 0 ? "walk" : "stand", dir: DIR[o.dir], t: (tick * 1000) / 60 });
  }

  pips(mx, my, n, on) {
    const { ctx } = this;
    for (let i = 0; i < n; i += 1) { const a = mx - n * 4 + i * 8 + 1; ctx.fillStyle = "#1a1430"; ctx.fillRect(a - 1, my - 1, 7, 8); ctx.fillStyle = i < on ? "#ff9c3c" : "#4c5474"; ctx.fillRect(a, my, 5, 6); if (i < on) { ctx.fillStyle = "#fff0a8"; ctx.fillRect(a + 1, my + 1, 3, 3); } }
  }

  beyond(p) {
    if (p.past) return p.past;
    const list = p.under || p.look === "inside" ? null : { desert: ["palm", "rock-pink", "bigrock", "palm"], seaside: ["tree", "bush", "bush2", "tree2"], wick: ["tree", "tree2", "tree", "bush"], forest: ["tree-deep"], field: ["tree-autumn", "bush"] }[p.look];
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

  // Walls, windows, carpet and stairs, all in one picture: nothing in it moves, so it's put together once.
  castle(p) {
    const room = this.room(p), key = `${room.stamp}|${p.exits.map((e) => (e.shut ? 1 : 0)).join("")}|${p.things.filter((o) => o.name === "window").length}|${!!p.glim}`;
    if (!p.shell || p.shell.key !== key) {
      if (!p.raising || p.raising.key !== key) {
        const c = document.createElement("canvas"); [c.width, c.height] = [room.w * T, room.h * T];
        keep(p, "raising", { key, c, it: In.castle(c.getContext("2d"), p, CASTLE[p.look], { PX, PY, ground: Look.ground(room), dim: p.under || p.glim || p.look === "temple-wardens" }) });
      }
      const { c, it } = p.raising;
      bits(it);
      keep(p, "raising", null); keep(p, "shell", { key, c });
    }
    this.ctx.drawImage(p.shell.c, 0, 0);
    if (p.look === "temple-wardens") { San.pulse(this.ctx, p, this.beat || 0, { PX, PY }); San.wheels(this.ctx, p, this.beat || 0, { PX, PY, top: this.cy + PY * T, end: this.cy + PY * T + this.h }); }
  }

  // Indoors stops where the walls do. There's nothing outside it.
  walls(p) {
    const { ctx } = this;
    const [a, b, c, d] = [(1 + PX) * T, (2 + PY) * T, (p.w - 1 + PX) * T, (p.h - 1 + PY) * T];
    ctx.fillStyle = "#1b1530";
    ctx.fillRect(0, 0, (p.w + PX * 2) * T, b);
    ctx.fillRect(0, d, (p.w + PX * 2) * T, PY * T + T);
    ctx.fillRect(0, 0, a, (p.h + PY * 2) * T);
    ctx.fillRect(c, 0, PX * T + T, (p.h + PY * 2) * T);
    // The back wall, plaster over boards, with a rail along it.
    ctx.fillStyle = "#4a2c38"; ctx.fillRect(a - 3, b - 27, c - a + 6, d - b + 30);
    ctx.drawImage(Look.ground(this.room(p)), a, b, c - a, d - b, a, b, c - a, d - b);
    ctx.fillStyle = "#f2dcb4"; ctx.fillRect(a, b - 24, c - a, 15);
    ctx.fillStyle = "#e2c496"; ctx.fillRect(a, b - 24, c - a, 2);
    ctx.fillStyle = "#8c5a40"; ctx.fillRect(a, b - 9, c - a, 9);
    ctx.fillStyle = "#b07a50"; ctx.fillRect(a, b - 9, c - a, 2);
    ctx.fillStyle = "rgba(60,24,40,.25)"; ctx.fillRect(a, b, c - a, 3);
    for (let x = a + 6; x < c; x += 11) { ctx.fillStyle = "#74462f"; ctx.fillRect(x, b - 7, 1, 7); }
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
      const c = this.flood(p, LAPS[Math.round(1.5 + Math.sin(t / 900) * 1.5)]);
      ctx.drawImage(c, PX * T, PY * T);
      if (spit(p)) { ctx.save(); ctx.translate(PX * T, (PY + p.h * 2) * T); ctx.scale(1, -1); ctx.drawImage(c, 0, c.height - PY * T, c.width, PY * T, 0, p.h * T - PY * T, c.width, PY * T); ctx.restore(); } // the same shore again, the other way up
    }
    ctx.fillStyle = "rgba(255,255,246,.8)";
    for (const [k, d] of p.tide.far) if (d === 1 && grain(k % p.w, Math.floor(k / p.w), 41) < 0.6) {
      const [x, y] = [k % p.w, Math.floor(k / p.w)];
      const beat = (t / 16 + grain(x, y, 42) * 300) % 300;
      if (beat < 50) ctx.fillRect((x + PX) * T + 3 + Math.floor(grain(x, y, 43) * 8), (y + PY) * T + 3 + Math.floor(grain(x, y, 44) * 9), beat > 12 && beat < 38 ? 3 : 1, 1);
    }
  }

  flood(p, at) {
    if (!p.floods) Object.defineProperty(p, "floods", { value: new Map(), enumerable: false });
    if (p.floods.has(at)) return p.floods.get(at);
    const [W, H] = [p.w * T, p.h * T];
    if (!p.floods.far) {
      // How far from the sea every dot is, smooth between the middles of the tiles.
      const n = Array.from({ length: p.h }, (_, y) => Array.from({ length: p.w }, (_2, x) => p.tide.far.get(y * p.w + x) ?? (p.t[y][x] === "~" ? 0 : 99)));
      if (spit(p)) n[p.h - 1] = n[p.h - 2].slice();
      const deepness = offshore(p.w, p.h, (x, y) => n[y][x] === 0); n.forEach((r, y) => r.forEach((v, x) => { if (v === 0) r[x] = 1 - deepness[y][x]; })); // and how far out, below nothing
      const m = n.map((r, y) => r.map((v, x) => (v < 99 ? v : Math.min(p.tide.most + 2, 1 + Math.min(...[[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => (n[y + b] || [])[x + a] ?? 99))))));
      // Once round with a soft brush, so the waterline runs in curves and not from square to square.
      for (let q = 0; q < 2; q += 1) { const was = m.map((r) => r.slice()); m.forEach((r, y) => r.forEach((v, x) => { let [sum, by] = [0, 0]; for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) { const o = (was[y + j] || [])[x + i]; if (o === undefined) continue; const w = (i ? 1 : 2) * (j ? 1 : 2); sum += o * w; by += w; } r[x] = sum / by; })); }
      const f = new Float32Array(W * H);
      const get = (x, y) => m[Math.max(0, Math.min(p.h - 1, y))][Math.max(0, Math.min(p.w - 1, x))];
      const [lefts, us] = [new Int16Array(W), new Float32Array(W)];
      for (let x = 0; x < W; x += 1) { const gx = (x + 0.5) / T - 0.5; lefts[x] = Math.floor(gx) + 1; us[x] = gx - Math.floor(gx); }
      const [over, below] = [new Float32Array(p.w + 2), new Float32Array(p.w + 2)];
      for (let y = 0; y < H; y += 1) {
        const gy = (y + 0.5) / T - 0.5;
        const row = Math.floor(gy);
        const v = gy - row;
        for (let q = 0; q < p.w + 2; q += 1) { over[q] = get(q - 1, row); below[q] = get(q - 1, row + 1); }
        for (let x = 0; x < W; x += 1) {
          const a = lefts[x];
          const u = us[x];
          f[y * W + x] = (over[a] * (1 - u) + over[a + 1] * u) * (1 - v) + (below[a] * (1 - u) + below[a + 1] * u) * v + Math.sin(x / 9 + y / 13) * 0.16 + Math.sin(y / 7 - x / 17) * 0.12;
        }
      }
      p.floods.far = f;
      if (p.tide.surf) p.floods.low = Look.ground(this.room(p)).getContext("2d", { willReadFrequently: true }).getImageData(PX * T, PY * T, W, H).data;
      p.floods.deep = Look.ground(this.room(p, true)).getContext("2d", { willReadFrequently: true }).getImageData(PX * T, PY * T, W, H).data;
    }
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x2 = c.getContext("2d");
    const img = x2.createImageData(W, H);
    const out = new Uint32Array(img.data.buffer);
    const { far, deep, low } = p.floods;
    const line = at / 3 + 0.5;
    const ink = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
    const [WET, WETTER, FOAM, SHALLOW] = [ink(216, 176, 124), ink(204, 160, 112), ink(244, 252, 250), ink(150, 214, 228)], inks = new Map(), sea = (h) => { if (!inks.has(h)) inks.set(h, ink(...h)); return inks.get(h); }, beach = p.look === "seaside", open = spit(p);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const k = y * W + x;
      const d = line - far[k];
      if (d < -1.4 || (p.t[y >> 4][x >> 4] === "#" && !(open && y >> 4 === p.h - 1))) continue;
      const o = k * 4;
      if (d < 0) {
        // Any corner of the sea that pokes out past the curve is wet sand instead.
        if (low && low[o + 2] > low[o] - 24) out[k] = (x + y) % 2 ? WET : WETTER;
      } else if (d < 0.1 || (d > 0.24 && d < 0.3 && (x + (y >> 1)) % 11 < 7)) out[k] = FOAM;
      else if (d < 0.24 && (x + y) % 2) out[k] = SHALLOW;
      else if (beach) { if (d < 1.3) out[k] = sea(seaAt(d < 0.5 ? d : 0.5 + (d - 0.5) * 1.7, x + PX * T, y + PY * T)); } // out there the ground's own sea shows, with what glints on it
      else out[k] = deep[o] > deep[o + 2] - 30 ? ink(36, 112, 180) : ink(deep[o], deep[o + 1], deep[o + 2]);
    }
    x2.putImageData(img, 0, 0);
    p.floods.set(at, c);
    return c;
  }

  // Everywhere somebody is looking, the floor says so.
  sights(g, p, tick) {
    const { ctx } = this;
    const less = g.unseenBy();
    const on = new Map();
    const add = (x, y, how) => { const k = y * p.w + x; if (!on.has(k) || how === "hunt") on.set(k, how); };
    for (const f of p.foes) if (!f.gone && !f.seems && f.state !== "alert" && !f.hid) for (const [x, y] of seenBy(p, f, less)) add(x, y, f.watcher ? "eye" : f.state === "hunt" ? "hunt" : "look");
    // Where it stands is part of the shape when it sees all round itself, or there'd be a hole under it.
    for (const f of p.foes) if (!f.gone && [[0, -1], [0, 1], [-1, 0], [1, 0]].every(([i, j]) => on.has((f.y + j) * p.w + f.x + i))) add(f.x, f.y, on.get((f.y + 1) * p.w + f.x));
    for (const b of p.animals || []) if (b.key && !b.off) for (const [x, y] of seenBy(p, { ...b, face: b.dir, sight: 4, wide: true, state: "round" })) add(x, y, "look");
    // A Warden's about to turn: where it'll look next comes up in dots first.
    for (const f of p.foes) if (f.still && !f.gone && f.state === "round" && f.wait < 30) { const c = f.round[f.at % f.round.length]; if (c >= "A" && c <= "Z" && c.toLowerCase() !== f.face) for (const [x, y] of seenBy(p, { ...f, face: c.toLowerCase() }, less)) if (!on.has(y * p.w + x)) ctx.drawImage(soonTile(), (x + PX) * T, (y + PY) * T); }
    const step = 7 - ((tick >> 3) % 8), at = (x, y) => x >= 0 && x < p.w && on.has(y * p.w + x);
    for (const [k, how] of on) {
      const x = k % p.w, y = Math.floor(k / p.w), a = (x + PX) * T, b = (y + PY) * T;
      ctx.drawImage(hatch(how, step), a, b);
      const [, edge, dark] = SIGHT[how], [u, d, l, r] = [!at(x, y - 1), !at(x, y + 1), !at(x - 1, y), !at(x + 1, y)];
      ctx.fillStyle = dark;
      if (u) ctx.fillRect(a, b, T, 1); if (d) ctx.fillRect(a, b + T - 1, T, 1); if (l) ctx.fillRect(a, b, 1, T); if (r) ctx.fillRect(a + T - 1, b, 1, T);
      ctx.fillStyle = edge;
      if (u) ctx.fillRect(a + (l ? 1 : 0), b + 1, T - (l ? 1 : 0) - (r ? 1 : 0), 1); if (d) ctx.fillRect(a + (l ? 1 : 0), b + T - 2, T - (l ? 1 : 0) - (r ? 1 : 0), 1); if (l) ctx.fillRect(a + 1, b + (u ? 1 : 0), 1, T - (u ? 1 : 0) - (d ? 1 : 0)); if (r) ctx.fillRect(a + T - 2, b + (u ? 1 : 0), 1, T - (u ? 1 : 0) - (d ? 1 : 0));
    }
  }

  going(g, tick) {
    const { ctx } = this;
    // A way round, off the side of the road.
    for (const l of Object.values(g.place.links)) if (l.name === "gap") {
      const way = l.x === 0 ? -1 : 1;
      const [x, y] = [(l.x + PX) * T + 8, (l.y + PY) * T + 8 * (l.h || 1)];
      const n = (tick >> 4) % 3;
      for (let i = 0; i < 3; i += 1) for (let j = -3; j <= 3; j += 1) { const a = x + way * (i * 5 - 9 - Math.abs(j)); ctx.fillStyle = "rgba(20,14,28,.55)"; ctx.fillRect(a, y + j + 1, 2, 1); ctx.fillStyle = i === n ? "#fff6c8" : "rgba(255,246,200,.45)"; ctx.fillRect(a, y + j, 2, 1); }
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
    if (up) spot(hx / T, hy / T - 0.5, 62 + ((tick >> 4) % 2)); else if (eerie) spot(hx / T, hy / T - 0.3, 58, "rgba(150,170,230,A)"); else if (p.under || p.glim) spot(hx / T, hy / T, p.glim ? 24 : 34, "rgba(120,150,220,A)");
    if (p.spooky) { if (!p.caps) keep(p, "caps", p.t.flatMap((r, y) => r.map((k, x) => (k === "b" && nameAt(p, x, y) === "glowcap" ? [x, y] : null)).filter(Boolean))); for (const [x, y] of p.caps) spot(x, y, 20 + (((tick >> 5) + x) % 2), "rgba(140,255,200,A)"); }
    if (eerie) for (const e of p.exits) spot(e.x + (e.w || 1) / 2 - 0.5, e.y, 40, "rgba(230,235,255,A)");
    for (const f of p.foes) if (f.lead === "firstwarden" && !f.gone) spot(f.x, f.y - 1.6, 46 + ((tick >> 5) % 3), "rgba(120,200,255,A)"); // what runs in it lights the room
    if (p.look === "temple-wardens") { for (const [x, y] of San.beats(p, tick)) spot(x, y + 0.2, 22, "rgba(120,210,255,A)"); for (const f of p.foes) if (f.still) spot(f.home[0], f.home[1] - 0.2, 40 + ((tick >> 5) % 2), "rgba(110,190,255,A)"); for (const o of p.things) if (o.vault && !o.open) spot(o.x, o.y, 26, "rgba(255,214,150,A)"); }
    for (const o of p.things) {
      if (o.off) continue;
      if (o.name === "torch") spot(o.x, o.y, 48);
      else if (o.name === "warden") spot(o.x, o.y - 0.7, 26 + ((tick >> 5) % 2), "rgba(120,200,255,A)");
      else if (o.name === "torch-stand") { if (o.lit) spot(o.x, o.y - 0.5, 50); else if (g.run && g.run.torch) spot(o.x, o.y - 0.3, 15, "rgba(255,214,150,A)"); }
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
      spot(p.start[0], p.start[1], 30, "rgba(220,230,255,A)");
      for (const f of p.foes) if (!f.gone && f.state !== "lurk") spot(f.x, f.y, f.lead === "torchbearer" ? 44 : 14, "rgba(255,120,120,A)");
    }
    for (const o of p.people) if (!o.off && o.who === "lampsister") spot(o.x, o.y - 1.6, 58 + ((tick >> 5) % 2), "rgba(255,232,170,A)"); else if (!o.off && o.who === "owl") spot(o.x, o.y, 46); else if (!o.off && (p.glim || p.under)) spot(o.x, o.y, 40, "rgba(255,214,150,A)");
    return out;
  }

  // The light from the castle, coming round.
  // One of them has a lamp that nobody's holding. It's drawn after the dark is, so it shines.
  halo(p, tick) {
    const { ctx } = this;
    for (const o of p.people) if (!o.off && o.who === "lampsister") {
      const [x, y] = [Math.round(o.x * T + 8 - this.cx), Math.round(o.y * T + 14 - 47 - this.cy + Math.round(Math.sin(tick / 26) * 2))];
      const n = Math.round(Math.sin(tick / 12) + 1);
      if (!lampglow[n]) { const c = lampglow[n] = document.createElement("canvas"); c.width = c.height = 53; const q = c.getContext("2d"); q.fillStyle = "#ffe9a0"; for (let j = -26; j <= 26; j += 1) for (let i = -26; i <= 26; i += 1) { const d = Math.hypot(i, j); if (d < 26 && (1 - d / 26) * 10 + (n - 1) * 0.8 > bayer(i + 32, j + 32)) q.fillRect(i + 26, j + 26, 1, 1); } }
      ctx.drawImage(lampglow[n], x - 26, y - 26);
      ["..kkk..", ".kyyyk.", "kywwwyk", "kywwwyk", ".kyyyk.", "..kgk..", "...g..."].forEach((r, j) => [...r].forEach((k, i) => { const c = { k: "#7c4c1c", y: "#ffc850", w: "#fffdf0", g: "#d08f38" }[k]; if (c) { ctx.fillStyle = c; ctx.fillRect(x - 3 + i, y - 3 + j, 1, 1); } }));
    }
  }

  sweep(p, tick) {
    if (!p.beam || p.beam.wait > 0) return;
    const { ctx, h } = this;
    const x = Math.round((p.beam.x + (p.beam.clock / 17) * p.beam.dir) * T - this.cx);
    ctx.globalAlpha = 0.5 + Math.sin(tick / 9) * 0.05;
    ctx.drawImage(ray(h), x + T - 30, -(((this.cy % 4) + 4) % 4));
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
      if (OUTSIDE.has(p.look)) for (let y = 3; y < p.h - 3; y += 1) for (let x = 0; x < p.w; x += 1) if (p.t[y][x] === "#" && (see(x - 1, y) || see(x + 1, y)) && grain(x, y, 31) < 0.6 && !p.things.some((o) => o.name === "warden" && Math.abs(o.x - x) < 3 && y <= o.y && y > o.y - 4)) all.push([x, y]);
      keep(p, "peeps", all.filter((_, i) => i % Math.max(1, Math.ceil(all.length / 9)) === 0));
    }
    // These light themselves, so the night goes on underneath them.
    for (const [x, y] of p.caps || []) {
      const [a, b] = [x * T + 8 - this.cx, (y + 1) * T - 3 - this.cy];
      const wide = 13 + (((tick >> 5) + x) & 1);
      ctx.fillStyle = "rgba(150,255,210,.5)";
      for (let j = -wide; j <= wide; j += 1) for (let i = -wide; i <= wide; i += 1) if (((i + a) & 1) === 0 && ((j + b) & 1) === 0 && i * i + j * j < wide * wide) ctx.fillRect(a + i, b - 6 + j, 1, 1);
      if (Look.has("prop/glowcap")) Look.draw(ctx, "prop/glowcap", a, b); else Stand.draw(ctx, "prop/glowcap", a, b, { look: p.look });
    }
    for (const [x, y] of p.peeps) {
      const near = Math.abs(g.hero.x - x) + Math.abs(g.hero.y - y) < 4;
      const beat = (tick + x * 91 + y * 47) % 340;
      if (near || beat > 270 || (beat > 110 && beat < 118)) continue;
      const [a, b] = [x * T + 4 - this.cx, y * T + 5 - this.cy];
      ctx.fillStyle = "#1a1426"; ctx.fillRect(a - 1, b - 1, 9, 4);
      ctx.fillStyle = "#ffe27a"; ctx.fillRect(a, b, 2, 2); ctx.fillRect(a + 5, b, 2, 2);
    }
    if (OUTSIDE.has(p.look)) for (let i = 0; i < 5; i += 1) { const r = 50 + Math.round(grain(i, 3) * 30); const x = Math.floor((((grain(i, 1) * 999 + tick * 0.14 - ox) % (w + 200)) + w + 200) % (w + 200)) - 100; const y = Math.floor((((grain(i, 2) * 777 - oy) % (h + 60)) + h + 60) % (h + 60)) - 30; ctx.globalAlpha = 0.24; ctx.drawImage(mist(r), x - r, y - 15); ctx.globalAlpha = 1; }
  }

  // Whatever's in the air. It belongs to the place and not to you.
  air(g, p, tick) {
    // Going home, it gets darker the further you get. The lamp's behind you.
    const late = p.follow ? Math.min(1, p.follow.how || 0) : g.stop && g.stop.ending === "her" ? 1 : 0;
    if (late > 0.1) { this.ctx.fillStyle = `rgba(16,14,48,${(late * 0.42).toFixed(3)})`; this.ctx.fillRect(0, 0, this.w, this.h); }
    if (p.spooky) this.eerie(g, p, tick);
    if (CASTLE[p.look] && p.panes && !p.glim) this.motes(p, tick);
    if (p.under || p.look === "inside" || CASTLE[p.look]) return;
    const { ctx, w, h } = this;
    const [ox, oy] = this.over();
    const drift = (i, vx, vy, wob) => [Math.floor((((grain(i, 1) * 999 + tick * vx - ox + Math.sin(tick / 40 + i) * wob) % w) + w) % w), Math.floor((((grain(i, 2) * 777 + tick * vy - oy) % h) + h) % h)];
    const clear = !p.weather || p.weather === "wind", dim = p.hour === "sunset";
    if (dim || (p.look === "forest" && p.hour === "day" && clear)) { if (p.weather !== "rain" && p.weather !== "fog") Glow.shafts(ctx, this.cx, this.cy, w, h, dim ? "#fff0b0" : "#f8ffc8", dim ? 8 : 6, tick); }
    if (!p.spooky) for (const o of p.things) {
      if (o.off || !(o.name.startsWith("wagon") || o.name === "house" || o.name === "bakery" || (o.name === "bonfire" && o.lit))) continue;
      const house = !o.name.startsWith("wagon"), fire = o.name === "bonfire", a = (o.x + o.w / 2) * T - this.cx, b = (o.y + o.h) * T - 3 - this.cy;
      if (a > -40 && a < w + 40 && b > -10 && b < h + 70) Glow.smoke(ctx, Math.round(a + (fire ? 0 : 14)), Math.round(b - (fire ? 26 : house ? 56 : 51)), tick, o.x * 3 + o.y, p.weather === "wind" ? 2.2 : 1, dim ? "#f4dcc8" : p.hour === "day" ? "#eceaea" : "#a8a8c4");
    }
    if (dim) Glow.edges(ctx, w, h, ...Glow.EVENING); else if (["night", "dawn"].includes(p.hour)) Glow.edges(ctx, w, h, ...Glow.NIGHT);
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
    if (p.weather === "snow") for (let i = 0, n = Math.round((w * h) / 560); i < n; i += 1) { const near = i % 5 === 0, [x, y] = drift(i, near ? -0.35 : -0.18, near ? 0.95 : 0.5 + (i % 3) * 0.12, 5); ctx.fillStyle = near ? "#ffffff" : "#e8f0fc"; ctx.fillRect(x, y, near ? 2 : 1, near ? 2 : 1); }
    if (p.weather === "rain") { ctx.fillStyle = "rgba(210,228,248,.55)"; for (let i = 0, n = Math.round((w * h) / 700); i < n; i += 1) { const [x, y] = drift(i, -1.2, 7, 0); ctx.fillRect(x, y, 1, 5); } }
    // Low mist where there's water standing about.
    if (!["seaside", "desert"].includes(p.look) && p.weather !== "sun") {
      if (!p.damp) { const all = []; for (let y = 1; y < p.h - 1; y += 1) for (let x = 1; x < p.w - 1; x += 1) if (p.t[y][x] === "~" && p.t[y][x - 1] === "~" && p.t[y - 1][x] === "~" && !all.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 6)) all.push([x, y]); keep(p, "damp", all); }
      ctx.globalAlpha = 0.6; for (const [a, b] of p.damp) { const q = b * T - this.cy; if (q > -20 && q < h + 20) ctx.drawImage(mist(34), Math.round(a * T - 34 - this.cx + Math.sin(tick / 130 + a) * 12), Math.round(q - 16)); } ctx.globalAlpha = 1;
    }
    if (p.weather === "fog") for (let i = 0; i < 12; i += 1) { const x = Math.floor((((grain(i, 1) * 999 + tick * (i % 2 ? 0.22 : 0.36) - ox) % (w + 200)) + w + 200) % (w + 200)) - 100; const y = Math.floor((((grain(i, 2) * 777 - oy) % (h + 60)) + h + 60) % (h + 60)) - 30; const r = 44 + grain(i, 3) * 40; ctx.globalAlpha = 0.72; ctx.drawImage(mist(Math.round(r)), x - Math.round(r), y - 15); ctx.globalAlpha = 1; }
    if (p.look === "wick" || p.look === "field") for (let i = 0; i < 6; i += 1) { const [x, y] = drift(i, 0.35, 0.2, 14); ctx.fillStyle = "#fffbe8"; ctx.fillRect(x, y, 1, 1); }
    if (p.hour === "night" && p.look !== "seaside") for (let i = 0; i < 9; i += 1) { const [x, y] = drift(i, 0.05, 0.02, 18); if ((tick + i * 37) % 190 < 110) { ctx.fillStyle = "#ffe98a"; ctx.fillRect(x, y, 1, 1); } }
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
