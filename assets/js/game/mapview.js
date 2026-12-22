/*
  The Long Road to Dawnspire: putting a frame of the map together.

  Every drawing comes from look.js, which paints the ground and sorts
  whoever's standing on it. This file says who's where and what they're
  doing, and draws the things that are rules and not pictures: where
  somebody's looking, the wind, the tide, and the way you're going.
*/

import { Look } from "./look.js?v=k3";
import { LOOKS } from "./ground.js?v=k3";
import { Sheet, bayer, stone, roof, slot } from "./places.js?v=k3";
import * as Stand from "./stand.js?v=k3";
import { T, FACE, STEP, BOAT, seenBy, tileAt, windy, sunbeam, kinds, underWater } from "./castle.js?v=k3";

// Ground painted past the edge of the map, for windows wider than a room.
// Mist in the same dots as everything else, thinner towards its edges.
const mists = new Map();
function mist(r) {
  if (!mists.has(r)) { const c = document.createElement("canvas"); c.width = r * 2; c.height = 30; const x = c.getContext("2d"); x.fillStyle = "#eef4f8"; for (let j = 0; j < 30; j += 1) for (let i = 0; i < r * 2; i += 1) { const d = ((i - r) / r) ** 2 + ((j - 15) / (13 + Math.sin(i / 7) * 2)) ** 2; if (d < 1 && bayer(i, j) < 3.6 * (1 - d)) x.fillRect(i, j, 1, 1); } mists.set(r, c); }
  return mists.get(r);
}
const PX = 6;
const PY = 9;
const DIR = { u: "up", d: "down", l: "left", r: "right" };
const FOE = { ogre: "dune-ogre", crab: "teapot-crab", sandgolem: "sand-golem", cavewolf: "cave-wolf", woodwolf: "wood-wolf", crow: "storm-crow", boiler: "boiler-golem", longshadow: "long-shadow", nightwatch: "night-watch", lampmoths: "lamp-moths" };
export const mapName = (id) => `map/${FOE[id] || id}`;
// What stands on a tile that's in the way, by place. Two or three each.
const TALLS = { wick: ["tree", "fruit", "tree"], desert: ["bigrock", "palm", "bigrock"], seaside: ["rock-pink", "palm"], forest: ["tree-deep", "tree"], field: ["tree-autumn", "haystack"], cave: ["rock-grey", "rock"], ruins: ["pillar", "rock-grey"], inside: ["bookcase"], halls: ["pillar"], cellars: ["barrel"], spire: ["pillar"], dawnspire: ["pillar"] };
const LOWS = { wick: ["crate", "barrel"], desert: ["pot", "crate"], seaside: ["lobster-pot", "barrel", "crate"], forest: ["stump", "bush"], field: ["crate", "bush2"], cave: ["rock"], ruins: ["pot"], inside: ["crate"], halls: ["table"], cellars: ["barrel", "crate"], dawnspire: ["table"] };
const CASTLE = { halls: ["#1b1230", "#3a1c34", "#8c3a50", "#a84c60", "#f0c878", "#5c3038", "#7c4848"], dawnspire: ["#0f0d20", "#241d40", "#3c3462", "#4c4478", "#a8a0d8", "#2c2448", "#544c80"] };
CASTLE.spire = CASTLE.dawnspire;
const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const pickOf = (list, x, y) => list[Math.floor(grain(x, y, 9) * list.length)];
const STANDS = { sweeper: "gardener", "net-mender": "maid" }; // till they're drawn
// Whose house it is by the look of it.
const houseOf = (p, o) => (p.type === "home" ? (o.mine ? "house-red" : o.hers ? "house-rose" : "house-blue") : p.look === "seaside" ? (p.type === "town" ? "house-stilt" : "house-teal") : p.look === "desert" ? "house-sand" : `house-${["straw", "teal", "blue", "rose"][o.tone % 4 || 0]}`);
const LINK = { ladder: "ladder", roof: "buried-roof", door: "door", well: "well", hatch: "ladder-down", "cave-mouth": "cave" };

const keep = (p, key, value) => Object.defineProperty(p, key, { value, enumerable: false, configurable: true, writable: true });

const dusk = []; // the dark coming in, a dot at a time

export class MapView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.w = canvas.width;
    this.h = canvas.height;
  }

  size(w, h) {
    this.w = w;
    this.h = h;
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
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
    const grid = [];
    for (let y = -PY; y < p.h + PY; y += 1) { const row = []; for (let x = -PX; x < p.w + PX; x += 1) row.push(p.look === "inside" ? "floor" : k[Math.max(0, Math.min(p.h - 1, y))][Math.max(0, Math.min(p.w - 1, x))].replace("house", p.type === "town" && p.look === "seaside" ? "pier" : "floor")); grid.push(p.look === "seaside" ? row.map((c) => (c === "path" ? "floor" : c)) : row); }
    // The way on, and the way you came, carry on out of the picture with clear ground either side.
    if (!p.under && !["inside", "halls", "cellars", "dawnspire"].includes(p.look)) for (const [x, y, wide] of [...p.exits.map((e) => [e.x, e.y, 1]), ...(p.start && p.type !== "side" ? [[p.start[0], p.h - 1, 1]] : [])]) {
      const [dx, dy] = y <= 1 ? [0, -1] : y >= p.h - 2 ? [0, 1] : x <= 1 ? [-1, 0] : x >= p.w - 2 ? [1, 0] : [0, 0];
      if (!dx && !dy) continue;
      const at = (a, b) => (grid[b + PY] && grid[b + PY][a + PX] !== undefined ? grid[b + PY][a + PX] : null), here = at(x, y), road = here === "pier" ? "pier" : p.look === "seaside" || p.look === "cave" ? "floor" : "path";
      for (let n = 0; n <= Math.max(PX, PY); n += 1) for (let q = -1; q <= 1; q += 1) { const off = n ? [0, 1, 1, 1, 0, 0, 0, 1][(n - 1) % 8] * (x > p.w / 2 ? -1 : 1) : 0; const [a, b] = [x + dx * n + (dy ? q + off : 0), y + dy * n + (dx ? q + off : 0)]; const was = at(a, b); if (was === null || ["water", "pier"].includes(was)) continue; if (n === 0 && !q && !["edge", "wall"].includes(was)) continue; if (["edge", "wall"].includes(was) || !q) grid[b + PY][a + PX] = q ? "floor" : road; }
    }
    // A road leans one way and then the other, two squares wide, so its sides run on the diagonal.
    if (!p.under && !["inside", "halls", "cellars", "dawnspire", "cave"].includes(p.look)) {
      const road = grid.map((r) => r.map((c) => c === "path")), [H, W] = [grid.length, grid[0].length];
      const lean = (n, s) => { let m = 0, q = 0, side = 1; while (m <= n) { m += 2 + Math.floor(grain(q, s, 31) * 4); q += 1; side = -side; } return side; };
      for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (road[y][x]) {
        const [up, across] = [(road[y - 1] || [])[x] || (road[y + 1] || [])[x], road[y][x - 1] || road[y][x + 1]];
        const [a, b] = up ? [x + lean(y, p.w * 7 + p.h), y] : across ? [x, y + lean(x, p.h * 5 + y)] : [x + 1, y];
        if (grid[b] && grid[b][a] === "floor") grid[b][a] = "path";
      }
    }
    const o = { id: p.id, seed: p.id, look: LOOKS[p.look] ? p.look : p.look === "inside" ? "halls" : p.look === "dawnspire" ? "spire" : "wick", hour: p.under || p.look === "inside" || p.glim ? "day" : p.way === "party" ? "sunset" : p.hour, dark: p.under ? 0.9 : p.glim ? 0.62 : 0, w: p.w + PX * 2, h: p.h + PY * 2, kinds: grid, stamp, things: [] };
    return o;
  }

  // Paint it before anybody's looking, so walking in doesn't stutter.
  ready(p, now = false) { return Promise.all([Look.prepare(this.room(p), now), p.tide ? Look.prepare(this.room(p, true), now) : null]); }

  // A room you've left: its paint can go.
  forget(p) { for (const key of ["seen", "seen2", "seenNext", "seen2Next"]) if (p[key]) { Look.forget(p[key]); keep(p, key, null); } }

  // What's on the screen, kept, for sliding away.
  snap() { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; c.getContext("2d").drawImage(this.canvas, 0, 0); return c; }

  // The road ahead, over the trees: the tower, a bit bigger each time.
  tower(g, p, room) {
    if (p.under || p.type === "side" || p.type === "cave" || !["wick", "desert", "seaside", "forest", "field"].includes(p.look) || !g.road) return null;
    const u = g.stop.row / Math.max(1, g.road.rows.length - 8);
    const n = Math.round(26 + Math.min(1, u) * 40);
    const wide = Math.max(3, Math.round(n * 0.13));
    const x = Math.round((PX + p.w / 2) * T);
    const y = (PY + 1) * T - 2;
    const base = room;
    if (Look.has("prop/tower")) return { name: "prop/tower", x, y, z: 1 - y };
    const key = `ahead${n}`;
    if (!mists.has(key)) { const c = new Sheet(wide * 2 + 14, n + 26), m = wide + 7; stone(c, m - wide, 22, wide * 2, n + 4, false); stone(c, m - wide - 2, 18, wide * 2 + 4, 6); c.rect(m - wide + 1, 8, wide * 2 - 2, 8, "N"); for (let q = m - wide + 1; q < m + wide; q += 4) c.rect(q, 8, 1, 8, "v"); roof(c, m - wide - 2, 0, wide * 2 + 4, 9); for (let b = 32; b < n + 12; b += 14) slot(c, m - 1, b, false); mists.set(key, c.canvas()); }
    return { name: null, x, y: 1, z: 0, paint: (ctx) => {
      const c = mists.get(key);
      ctx.drawImage(c, x - (c.width >> 1), y - c.height + 2);
      // Whatever grows here grows in front of it.
      ctx.drawImage(Look.ground(base), x - wide - 8, y - 9, wide * 2 + 16, 9, x - wide - 8, y - 9, wide * 2 + 16, 9);
    } };
  }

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
    const far = this.tower(g, p, room);
    if (far) list.push(far);
    room.things = [];
    const put = (name, x, y, o = {}, order = 0) => {
      if (Look.has(name)) list.push({ name, x, y, z: order, t, ...o });
      else list.push({ y, z: order, paint: () => Stand.draw(ctx, name, x, y - (o.up || 0), { t, look: p.look, ...o }) });
    };
    // Things the art sorts itself, or a stand-in if it can't yet.
    const thing = (id, x, y, tw, th, act, o = {}, order = 0) => {
      const name = id === "house" ? houseOf(p, o) : id;
      if (!order && Look.has(`prop/${name}`)) room.things.push({ name: `prop/${name}`, x: x + PX, y: y + PY, w: tw, h: th, act, ...o });
      else put(`prop/${Look.has(`prop/${name}`) ? name : id}`, Math.round((x + PX + tw / 2) * T), Y(y + th - 1), { act, t, frame: act === "open" || act === "on" || act === "lit" ? 1 : 0, ...o }, order);
    };
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      const k = p.t[y][x];
      // A row of things in a library is shelves. One on its own holds the roof up.
      if (k === "o" && CASTLE[p.look] && (p.t[y][x - 1] === "o" || p.t[y][x + 1] === "o")) thing("bookcase", x, y, 1, 1, null, { gx: x, gy: y });
      else if (k === "o") thing(pickOf(TALLS[p.look] || TALLS.wick, x, y), x, y, 1, 1, null, { gx: x, gy: y });
      else if (k === "I") put("prop/rungs", X(x), Y(y) + 3, { gx: x, gy: y, foot: p.way === "treetops" && p.t[y + 1][x] !== "A" && p.t[y + 1][x] !== "I" }, -13);
      else if (k === "A") put("prop/walk", X(x), Y(y) + 2, { gx: x, gy: y, act: [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => ("AI".includes(p.t[y + b][x + a]) ? "1" : "0")).join("") }, -12);
      else if (k === "b") thing(pickOf(LOWS[p.look] || LOWS.wick, x, y), x, y, 1, 1, null, { gx: x, gy: y });
      else if (p.grown.includes(k)) thing("bramble", x, y, 1, 1, null, { gx: x, gy: y });
      else if ("pqyz".includes(k)) put("prop/thorns", X(x), Y(y), { gx: x, gy: y }, -14);
      else if (k === "G" || (!p.wet && (k === "1" || k === "2"))) thing("gate", x, y, 1, 1, tileAt(p, x, y) === "G" ? "shut" : "open");
    }
    // Out past the edge, where nobody goes, something's still growing.
    for (const [name, x, y] of this.beyond(p)) thing(name, x, y, 1, 1, null, { gx: x + 40, gy: y + 40 });
    if (p.chimes) for (const e of p.exits) put("prop/chime", X(e.x), Y(e.y) - 2, { up: 6, act: e.rings ? "swinging" : "still", t: e.rings ? t : 0, frame: e.rings ? undefined : 0, flip: e.rings && Math.floor(tick / 14) % 2 === 0 }, 8);
    for (const e of p.exits) if (e.shut) thing("gate", e.x, e.y, 1, 1, "shut");
    for (const l of Object.values(p.links)) {
      if (l.shut) thing("sandheap", l.x, l.y, 1, 1, null, {}, -14);
      else if (LINK[l.name] && !(l.name === "door" && p.type === "home" && p.look !== "inside")) thing(LINK[l.name], l.x, l.y, 1, 1, null, {}, l.name === "well" ? 0 : -14);
    }
    for (const o of p.things) {
      if (o.off) continue;
      const act = { lamp: o.lit ? "lit" : o.catching ? "catching" : "dead", "torch-stand": o.lit ? "lit" : "dead", chest: o.open ? "open" : o.shaking ? "shaking" : "shut", "hum-chest": o.open ? "open" : "shut", lever: p.lever ? "on" : "off", candle: o.lit ? "lit" : "out", brazier: "lit" }[o.name] || null;
      thing(o.name === "paperbird" ? "bird" : o.name, o.x, o.y, o.w, o.h, act, { tone: o.tone || 0, turn: o.turn, mine: o.mine, hers: o.hers }, o.flat ? -14 : 0);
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
    for (const o of p.people) if (!o.off) put(`map/${Look.has(`map/${o.who}`) ? o.who : STANDS[o.who] || o.who}`, X(o.x), Y(o.y), { act: o.act || "stand", dir: this.looks(o, hero, tick), t: o.since ? t - o.since : t + o.x * 170 });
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
      const back = FACE[f.face] || [0, 1];
      f.party.slice(1).forEach((id, i) => put(mapName(id), X(fx) - back[0] * 9 + (back[1] ? (i ? 9 : -9) : 0), Y(fy) - 3 - back[1] * 4, { act, dir: DIR[f.face], t: t + i * 400 }));
      put(mapName(f.lead), X(fx), Y(fy), { act, dir: DIR[f.face], up: f.watcher ? 8 + Math.round(Math.sin(tick / 20) * 2) : 0 });
      marks.push([f, X(fx), Y(fy)]);
    });
    if (!hero.off) {
      const [hx, hy] = g.heroAt();
      const act = hero.act || (hero.go > 0 ? "walk" : tileAt(p, hero.x, hero.y) === "," ? "hide" : "stand");
      const gear = [...((run && run.wear) || [])];
      if (run && run.torch && run.torchUp) gear.push("torch");
      const x = Math.round(hx + PX * T + T / 2);
      const y = Math.round(hy + (PY + 1) * T - 3);
      put(`map/hero-${run && run.who === "her" ? "her" : "him"}`, x, y, { act, dir: DIR[hero.dir], up: tileAt(p, hero.x, hero.y) === "A" ? 5 : 0, t: hero.since ? t - hero.since : t, gear, neck: run ? run.neck : undefined, flash: hero.flash > 0 ? "hit" : null }, 1);
      if (hero.held) put(`prop/${hero.held}`, x, y - 28, {}, 40);
    }
    if (g.bird) put("prop/bird", g.bird.x + PX * T, g.bird.y + PY * T, { flip: g.bird.vx > 0, frame: Math.floor(tick / 6) % 2 }, 60);

    Look.scene(ctx, room, t, list, { floor: () => { if (p.look === "inside") this.walls(p); else if (CASTLE[p.look]) this.castle(p, t); this.water(p, t); this.sights(g, p, tick); this.beam(p, tick); this.going(g, tick); }, lights: this.lights(g, p, tick) });

    for (const [f, x, y] of marks) {
      if (f.state === "alert" || f.state === "hunt") this.mark("!", x, y - 34 - Math.min(4, tick % 7));
      else if (f.state === "heard") this.mark("?", x + 8, y - 30);
      else if (f.state === "asleep") this.mark("z", x + 7 + ((tick >> 5) % 3), y - 28 - ((tick >> 4) % 6));
      else if (f.reward && !f.boss && !f.wolf) this.prize(f.reward, x, y - 30 - ((tick >> 5) % 2));
    }
    if (g.pebble) { const b = g.pebble; const u = b.age / b.for; const [a, c] = [Math.round(b.x0 + (b.x1 - b.x0) * u + PX * T), Math.round(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * 26 + PY * T)]; ctx.fillStyle = "#1a1420"; ctx.fillRect(a - 1, c - 1, 4, 4); ctx.fillStyle = "#d9d2c2"; ctx.fillRect(a, c, 2, 2); }
    for (const s of g.sparks) { ctx.fillStyle = s.c || "#ffe9a8"; const n = s.big ? 2 : 1; ctx.fillRect(Math.round(s.x) + PX * T, Math.round(s.y) + PY * T, n, n); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.sweep(p, tick);
    this.wind(p, tick);
    this.air(g, p, tick);
    if (g.slide) { const s = Math.round(g.slide.u * h); ctx.drawImage(this.canvas, 0, s - h); ctx.drawImage(g.slide.old, 0, s); }
    this.fade(g.fade || 0);
  }

  beyond(p) {
    if (p.past) return p.past;
    const list = p.under || p.look === "inside" ? null : { desert: ["palm", "rock-pink", "bigrock", "palm"], seaside: ["tree", "bush", "bush2", "tree2"], wick: ["tree", "tree2", "tree", "bush"], forest: ["tree-deep"], field: ["tree-autumn", "bush"] }[p.look];
    const out = [];
    const solid = (x, y) => { const c = (p.t[Math.max(0, Math.min(p.h - 1, y))] || [])[Math.max(0, Math.min(p.w - 1, x))]; return c === "#"; };
    if (list) for (let y = -PY + 1; y < p.h + PY; y += 1) for (let x = -PX; x < p.w + PX; x += 1) {
      if (grain(x, y, 21) > 0.13 || (y < 4 && Math.abs(x - (p.w - 1) / 2) < 3)) continue; // leave the tower some sky
      if ((y < 4 && p.exits.some((e) => Math.abs(e.x - x) < 3)) || (y > p.h - 3 && p.start && Math.abs(p.start[0] - x) < 3)) continue; // and the way through clear
      let ok = true;
      for (let j = -1; j <= 3 && ok; j += 1) for (let i = -1; i <= 1; i += 1) if (!solid(x + i, y - j)) { ok = false; break; }
      if (ok && !out.some(([, a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2)) out.push([pickOf(list, x, y), x, y]);
    }
    Object.defineProperty(p, "past", { value: out, enumerable: false });
    return out;
  }

  // The castle's rooms: papered or bare, with an arch wherever you can go.
  // People stand facing you. Now and then one glances aside, and they turn when you're right beside them.
  looks(o, hero, tick) {
    const [dx, dy] = [hero.x - o.x, hero.y - o.y];
    if (o.hold || o.act) return DIR[o.dir || "d"];
    if (!hero.off && Math.abs(dx) + Math.abs(dy) === 1 && o.greeted) return DIR[dx > 0 ? "r" : dx < 0 ? "l" : dy < 0 ? "u" : "d"];
    const at = tick + o.x * 131 + o.y * 57, n = Math.floor(at / 420), v = grain(n, o.x * 7 + o.y, 23);
    if (at % 420 < 80 && v < 0.6) return DIR[v < 0.3 ? "l" : "r"];
    return DIR.d;
  }

  castle(p, t) {
    const { ctx } = this;
    const [out, line, wall, light, trim, wood, rail] = CASTLE[p.look];
    const [a, b, c, d] = [(1 + PX) * T, (2 + PY) * T, (p.w - 1 + PX) * T, (p.h - 1 + PY) * T];
    const box = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    const W = (p.w + PX * 2) * T;
    box(out, 0, 0, W, b); box(out, 0, d, W, PY * T + T); box(out, 0, 0, a, (p.h + PY * 2) * T); box(out, c, 0, PX * T + T, (p.h + PY * 2) * T);
    box(line, a - 4, b - 43, c - a + 8, d - b + 47);
    ctx.drawImage(Look.ground(this.room(p)), a, b, c - a, d - b, a, b, c - a, d - b);
    // Bricks behind, a checker where the light runs out, like the front of the tower on the title.
    const key = `wall${p.look}${c - a}`;
    if (!mists.has(key)) {
      const m = document.createElement("canvas"); m.width = c - a; m.height = 28; const x2 = m.getContext("2d");
      for (let y = 0; y < 28; y += 1) for (let x = 0; x < c - a; x += 1) { const r = Math.floor(y / 6), o = x + (r % 2) * 6, v = 0.62 - y / 60 + (grain(Math.floor(o / 12), r, 3) - 0.5) * 0.3; x2.fillStyle = y % 6 === 5 || o % 12 === 0 ? line : v * 16 > bayer(x, y) ? light : wall; x2.fillRect(x, y, 1, 1); }
      mists.set(key, m);
    }
    ctx.drawImage(mists.get(key), a, b - 40);
    box(trim, a, b - 40, c - a, 1); box(rail, a, b - 12, c - a, 2); box(wood, a, b - 10, c - a, 10);
    for (let x = a + 5; x < c; x += 12) box(line, x, b - 8, 1, 8);
    ctx.fillStyle = "rgba(20,10,30,.3)"; ctx.fillRect(a, b, c - a, 4); ctx.fillRect(a, b, 2, d - b); ctx.fillRect(c - 2, b, 2, d - b);
    // Tall windows, with whatever's left of the moon in them.
    const far = (x) => p.exits.every((e) => Math.abs((e.x + PX) * T + 8 - x) > 22);
    for (let x = a + 24; x < c - 12; x += 48) if (far(x)) { box(line, x - 6, b - 37, 12, 22); box("#22305c", x - 5, b - 36, 10, 20); box("#3c5490", x - 5, b - 36, 10, 6); box("#cfe0ff", x - 3, b - 33, 1, 1); box("#cfe0ff", x + 2, b - 28, 1, 1); box(line, x, b - 36, 1, 20); }
    for (const e of p.exits) { const x = (e.x + PX) * T; box(trim, x - 3, b - 32, 22, 32); box(line, x - 1, b - 30, 18, 30); box(e.shut ? wood : "#0b0a14", x, b - 28, 16, 28); if (!e.shut) for (let i = 0; i < 4; i += 1) box(["#2c2440", "#3c3458", "#544a74", "#6c6090"][i], x + 3 - i, b - 16 + i * 4, 10 + i * 2, 3); }
    // And the way you came in, at the bottom.
    const s = (p.start[0] + PX) * T;
    box(rail, s - 2, d, 20, 6); box(line, s, d, 16, 6);
    void t;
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
  // through a tile at a time, with foam where it stops.
  water(p, t) {
    if (!p.tide || p.tide.level <= 0) return;
    const { ctx } = this;
    const deep = Look.ground(this.room(p, true));
    const wet = (x, y) => underWater(p, x, y) || ["S", "~"].includes((p.t[y] || [])[x]);
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      if (!underWater(p, x, y)) continue;
      const [a, b] = [(x + PX) * T, (y + PY) * T];
      ctx.drawImage(deep, a, b, T, T, a, b, T, T);
      ctx.fillStyle = "#f4fbf4";
      for (let i = 0; i < T; i += 1) {
        const n = 1 + Math.round(1 + Math.sin((i + x * 16 + y * 16) / 4 + t / 300));
        if (!wet(x, y - 1)) ctx.fillRect(a + i, b, 1, n);
        if (!wet(x, y + 1)) ctx.fillRect(a + i, b + T - n, 1, n);
        if (!wet(x - 1, y)) ctx.fillRect(a, b + i, n, 1);
        if (!wet(x + 1, y)) ctx.fillRect(a + T - n, b + i, n, 1);
      }
    }
  }

  // Everywhere somebody is looking, the floor says so.
  sights(g, p, tick) {
    const { ctx } = this;
    const less = g.unseenBy();
    const on = new Map();
    for (const f of p.foes) {
      if (f.gone || f.state === "alert" || f.hid) continue;
      for (const [x, y] of seenBy(p, f, less)) on.set(y * p.w + x, f.watcher ? "eye" : f.state === "hunt" ? "hunt" : on.get(y * p.w + x) || "look");
    }
    for (const b of p.animals || []) if (b.key && !b.off) for (const [x, y] of seenBy(p, { ...b, face: b.dir, sight: 4, wide: true, state: "round" })) if (!on.has(y * p.w + x)) on.set(y * p.w + x, "look");
    const beat = 0.2 + Math.sin(tick / 16) * 0.05;
    for (const [k, how] of on) {
      const [x, y] = [((k % p.w) + PX) * T, (Math.floor(k / p.w) + PY) * T];
      const c = { look: "255,222,110", eye: "190,120,255", hunt: "255,96,72" }[how];
      ctx.fillStyle = `rgba(${c},${beat + (how === "look" ? 0.12 : 0.14)})`;
      ctx.fillRect(x, y, T, T);
      ctx.fillStyle = `rgba(${how === "look" ? "214,150,30" : c},.8)`;
      if (!on.has(k - 1)) ctx.fillRect(x, y, 1, T);
      if (!on.has(k + 1)) ctx.fillRect(x + T - 1, y, 1, T);
      if (!on.has(k - p.w)) ctx.fillRect(x, y, T, 1);
      if (!on.has(k + p.w)) ctx.fillRect(x, y + T - 1, T, 1);
    }
  }

  going(g, tick) {
    const { ctx } = this;
    // A way round, off the side of the road.
    for (const l of Object.values(g.place.links)) if (l.name === "gap") {
      const way = l.x === 0 ? -1 : 1;
      const [x, y] = [(l.x + PX) * T + 8, (l.y + PY) * T + 8];
      const n = (tick >> 4) % 3;
      for (let i = 0; i < 3; i += 1) for (let j = -3; j <= 3; j += 1) { const a = x + way * (i * 5 - 9 - Math.abs(j)); ctx.fillStyle = "rgba(20,14,28,.55)"; ctx.fillRect(a, y + j + 1, 2, 1); ctx.fillStyle = i === n ? "#fff6c8" : "rgba(255,246,200,.45)"; ctx.fillRect(a, y + j, 2, 1); }
    }
    if (g.path) g.path.slice(0, -1).forEach(([x, y]) => { const [a, b] = [(x + PX) * T, (y + PY) * T]; ctx.fillStyle = "rgba(20,14,28,.5)"; ctx.fillRect(a + 6, b + 7, 4, 4); ctx.fillStyle = "#fff6dc"; ctx.fillRect(a + 7, b + 8, 2, 2); });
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
    const night = ["night", "deep", "dawn"].includes(p.hour) && p.look !== "inside";
    if (!p.under && !night && !p.glim) return [];
    const out = [];
    const spot = (x, y, r, c) => out.push({ x: Math.round((x + PX) * T + 8), y: Math.round((y + PY) * T + 4), r, c });
    const [hx, hy] = g.heroAt();
    const up = g.run && g.run.torch && g.run.torchUp;
    if (up) spot(hx / T, hy / T - 0.5, 62 + ((tick >> 4) % 2)); else if (p.under || p.glim) spot(hx / T, hy / T, p.glim ? 24 : 34, "rgba(120,150,220,A)");
    for (const o of p.things) {
      if (o.off) continue;
      if (o.name === "torch") spot(o.x, o.y, 48);
      else if (o.name === "candle" && o.lit) spot(o.x, o.y, p.glim ? 42 : 24, "rgba(255,190,110,A)");
      else if (o.name === "brazier") spot(o.x, o.y, p.glim ? 52 : 40, "rgba(255,180,96,A)");
      else if (["house", "bakery", "stall"].includes(o.name) && night) spot(o.x + o.w / 2 - 0.5, o.y + 1, 34);
      else if (["chest", "hum-chest"].includes(o.name) && !o.open && p.under) spot(o.x, o.y, 15, "rgba(255,220,130,A)");
      else if (["eye", "mirror"].includes(o.name) && p.under) spot(o.x, o.y, 16, "rgba(255,240,190,A)");
    }
    if (p.sun) for (const [x, y] of [[p.sun.x, p.sun.y], ...sunbeam(p).tiles]) spot(x, y, 22, "rgba(255,240,170,A)");
    if (p.under || p.glim) {
      for (const l of Object.values(p.links)) if (!l.shut) spot(l.x, l.y, 26, "rgba(220,230,255,A)");
      for (const e of p.exits) if (!e.shut) spot(e.x, e.y, 34, "rgba(220,230,255,A)");
      spot(p.start[0], p.start[1], 30, "rgba(220,230,255,A)");
      for (const f of p.foes) if (!f.gone && f.state !== "lurk") spot(f.x, f.y, f.lead === "torchbearer" ? 44 : 14, "rgba(255,120,120,A)");
    }
    for (const o of p.people) if (!o.off && o.who === "owl") spot(o.x, o.y, 46); else if (!o.off && (p.glim || p.under)) spot(o.x, o.y, 40, "rgba(255,214,150,A)");
    return out;
  }

  // The light from the castle, coming round.
  sweep(p, tick) {
    if (!p.beam || p.beam.wait > 0) return;
    const { ctx, h } = this;
    const x = Math.round((p.beam.x + (p.beam.clock / 17) * p.beam.dir) * T - this.cx);
    ctx.fillStyle = `rgba(255,246,190,${0.34 + Math.sin(tick / 9) * 0.03})`;
    ctx.fillRect(x, 0, T * 2, h);
    ctx.fillStyle = "rgba(255,250,220,.22)";
    ctx.fillRect(x - 5, 0, T * 2 + 10, h);
    ctx.fillRect(x + 7, 0, T * 2 - 14, h);
  }

  rustle(x, y, tick) {
    const { ctx } = this;
    for (let i = 0; i < 7; i += 1) { const a = x - 9 + i * 3 + Math.round(Math.sin(tick / 3 + i) * 2); ctx.fillStyle = i % 2 ? "#f4e49c" : "#dcc074"; ctx.fillRect(a, y - 14 - ((i * 5) % 4), 1, 12); }
    ctx.fillStyle = "#fff6c8"; ctx.fillRect(x - 4 + Math.round(Math.sin(tick / 4) * 5), y - 19, 2, 2);
  }

  wind(p, tick) {
    if (!p.gust || p.gust.state === "still") return;
    const { ctx, w, h } = this;
    const blow = p.gust.state === "blow";
    if (blow) { ctx.fillStyle = "rgba(232,190,120,.22)"; ctx.fillRect(0, 0, w, h); }
    for (let i = 0; i < (blow ? 60 : 9); i += 1) {
      const y = Math.floor(grain(i, 3) * (h + 20) + Math.sin(tick / 20 + i) * 3) - 10;
      const long = blow ? 10 + Math.floor(grain(i, 4) * 26) : 6;
      const x = Math.floor(((((grain(i, 5) * 999 + tick * (blow ? 6 : 2.4) * (0.7 + grain(i, 6) * 0.6) - this.cx) % (w + 60)) + w + 60) % (w + 60)) - 40);
      ctx.fillStyle = i % 3 ? "rgba(255,240,200,.75)" : "rgba(176,116,70,.5)";
      ctx.fillRect(x, y, long, 1);
    }
  }

  // Whatever's in the air. It belongs to the place and not to you.
  air(g, p, tick) {
    if (p.under || p.look === "inside" || CASTLE[p.look]) return;
    const { ctx, w, h } = this;
    const drift = (i, vx, vy, wob) => [Math.floor((((grain(i, 1) * 999 + tick * vx - this.cx + Math.sin(tick / 40 + i) * wob) % w) + w) % w), Math.floor((((grain(i, 2) * 777 + tick * vy - this.cy) % h) + h) % h)];
    if (p.road === "rain") { ctx.fillStyle = "rgba(210,228,248,.55)"; for (let i = 0; i < 70; i += 1) { const [x, y] = drift(i, -1.2, 7, 0); ctx.fillRect(x, y, 1, 5); } }
    if (p.road === "fog") for (let i = 0; i < 9; i += 1) { const x = Math.floor((((grain(i, 1) * 999 + tick * 0.22 - this.cx) % (w + 200)) + w + 200) % (w + 200)) - 100; const y = Math.floor((((grain(i, 2) * 777 - this.cy) % (h + 60)) + h + 60) % (h + 60)) - 30; const r = 44 + grain(i, 3) * 40; ctx.globalAlpha = 0.5; ctx.drawImage(mist(Math.round(r)), x - Math.round(r), y - 15); ctx.globalAlpha = 1; }
    if (p.look === "wick" || p.look === "field") for (let i = 0; i < 6; i += 1) { const [x, y] = drift(i, 0.35, 0.2, 14); ctx.fillStyle = "#fffbe8"; ctx.fillRect(x, y, 1, 1); }
    if (p.hour === "night" && p.look !== "seaside") for (let i = 0; i < 9; i += 1) { const [x, y] = drift(i, 0.05, 0.02, 18); if ((tick + i * 37) % 190 < 110) { ctx.fillStyle = "#ffe98a"; ctx.fillRect(x, y, 1, 1); } }
  }

  // In and out of black, in squares and not in fog.
  fade(n) {
    if (n <= 0) return;
    const { ctx, w, h } = this;
    ctx.fillStyle = "#0b0a14";
    if (n < 16) {
      if (!dusk[n]) { const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d"); x.fillStyle = "#0b0a14"; [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { if (v < n) x.fillRect((i & 3) * 4, (i >> 2) * 4, 4, 4); }); dusk[n] = c; }
      ctx.fillStyle = ctx.createPattern(dusk[n], "repeat");
    }
    ctx.fillRect(0, 0, w, h);
  }
}
