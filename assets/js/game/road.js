/*
  The Long Road to Dawnspire: what a seed deals.

  Home is first and Dawnspire's last. Between them the seed picks which
  places, in what order, which way each one is explored, which rooms, who
  turns up and what's in the chests. Every system draws from its own
  stream, so changing one never shifts the others.
*/

import { mulberry32, hash } from "./pixels.js?v=k2";
import * as R from "./rooms.js?v=k2";
import * as Fights from "./fights.js?v=k2";

export const OX = 1; // where a map starts inside its border
export const OY = 2;
export const stream = (seed, name) => mulberry32(hash(`${seed}/${name}`));

export const PLACES = {
  wick: { name: "Wick", line: "Home. Everybody's up." },
  desert: { name: "The Long Sand", line: "It looked shorter on the map." },
  seaside: { name: "The Seaside", line: "Bracing. Everybody says so." },
  forest: { name: "The Muttering Wood", line: "It's only talking about you." },
  field: { name: "The Big Field", line: "You can see the castle from here. It can see you." },
  halls: { name: "The Halls", line: "Somebody's still up. Several somebodies." },
  cellars: { name: "The Cellars", line: "Where the water goes." },
  spire: { name: "Dawnspire", line: "All the way up." },
};
const HOURS = ["day", "sunset", "night"];
export const HOUR_WORD = { day: "afternoon", sunset: "sunset", night: "night", deep: "midnight", dawn: "nearly dawn" };

// Who can be at the end of a place. No road has the same one twice.
const BOSSES = {
  desert: ["landlord", "captain"], seaside: ["landlord", "undertow"], forest: ["tangle", "undertow"],
  field: ["tangle", "captain"], halls: ["captain"], cellars: ["undertow"],
};

export const ODD = {
  rain: { name: "It's raining", line: "Nobody can hear a thing." },
  market: { name: "Market day", line: "Every town's got one more thing to sell." },
  goose: { name: "The goose is out", line: "Nobody's saying whose goose." },
  washing: { name: "Washing day", line: "Sheets on every line. You could hide behind those." },
  fog: { name: "Fog", line: "You can't see them. They can't see you." },
  asleep: { name: "Everybody's tired", line: "Half of them have nodded off. Shh." },
};

const NAMES = {
  dunes: ["The First Dune", "The Dune You've Seen Before", "The Bones of Something", "The Old Riverbed", "The Standing Stones"],
  ruins: ["The Roofs", "Under the Dome", "Washing Street", "The Sunken Tower", "Somebody's Attic"],
  tide: ["The Long Beach", "Gull Island", "The Rock Pools", "The Ribs", "Three Headlands"],
  water: ["The Two Islands", "The Broken Pier", "Pot Alley", "Washing Channel", "The Deep Bit"],
};
const QUIET_NAME = { desert: "The Palace in the Lake", seaside: "The Bench" };
const WAY_IN = { desert: "well", seaside: "waterfall", forest: "stump", field: "shrine" };

/* ---------- the road ---------- */

// Rows of stops. Where a row has two, you choose at the fork.
export function plan(seed) {
  const rng = stream(seed, "road/order");
  const legs = rng.shuffle(R.BUILT.slice()).slice(0, 3).map((area, i) => ({ area, slot: i, hour: HOURS[i], way: rng.pick(Object.keys(R.ROOMS[area])) }));
  // One boss each, all different, and only where they'd live.
  const deal = (i, used) => {
    if (i === legs.length) return [];
    for (const b of BOSSES[legs[i].area]) {
      if (used.includes(b)) continue;
      const rest = deal(i + 1, [...used, b]);
      if (rest) return [b, ...rest];
    }
    return null;
  };
  let owners = deal(0, []);
  const last = legs.length - 1;
  // Until the rest of the road is built, this is where it stops.
  if (R.BUILT.length < 4) owners = legs.map((l, i) => (i === last ? "landlord" : null));

  const rows = [[{ type: "home", area: "wick", way: "wick", name: "Wick", hour: "day", slot: 0 }]];
  legs.forEach((leg, i) => {
    const r = stream(seed, `road/${leg.area}`);
    const pool = r.shuffle(R.ROOMS[leg.area][leg.way].map((_, n) => n));
    const names = r.shuffle(NAMES[leg.way].slice());
    const at = (more) => ({ area: leg.area, way: leg.way, hour: leg.hour, slot: i, ...more });
    const room = (n) => at({ type: "danger", map: pool[n % pool.length], flip: r() < 0.5, name: names[n % names.length] });
    rows.push([room(0)]);
    rows.push(r.shuffle([room(1), { ...room(2), prize: r() < 0.5 ? "chest" : "big" }]));
    rows.push([at({ type: "town", name: R.TOWNS[leg.area].name })]);
    rows.push([room(3)]);
    rows.push([at({ type: "quiet", name: QUIET_NAME[leg.area] })]);
    if (i === 1 || (legs.length === 1 && i === 0)) rows.push([at({ type: "cave", name: "The Blue Cave", from: WAY_IN[leg.area] })]);
    if (owners && owners[i]) rows.push([at({ type: "lair", boss: owners[i], name: Fights.NAMES[owners[i]] })]);
  });
  let order = 0;
  rows.forEach((row, y) => { row.forEach((s, i) => { s.row = y; s.id = `${y}.${i}`; s.order = order; }); if (row[0].type === "danger" || row[0].type === "lair") order += 1; });
  // Two side trips, wherever there's a dangerous room to hide one in.
  const s = stream(seed, "secret/where");
  const spots = s.shuffle(rows.flat().filter((o) => o.type === "danger"));
  s.shuffle(Object.keys(R.SECRETS)).slice(0, 2).forEach((id, i) => { if (spots[i]) spots[i].secret = id; });
  return { rows, legs, odd: stream(seed, "road/odd").pick(Object.keys(ODD)) };
}

export const following = (road, stop) => road.rows[stop.row + 1] || [];

/* ---------- one room ---------- */

const TALL = new Set(["house", "bakery", "shed", "palace", "wreck", "stall", "cart", "waterfall"]);
const FLAT = new Set(["plate", "window", "steps", "paperbird"]);
const LINKS = "jklmn";
export const SPOILS = { cards: { icon: "deck" }, coins: { icon: "coin" }, heart: { icon: "heart" }, anvil: { icon: "hammer" }, purge: { icon: "scissors" }, keep: { icon: "gift" } };

// One floor, from letters to a place things can stand in.
function floor(spec, { flip = false, exits = [], look, area, hour, way, rng, id }) {
  const turn = { l: "r", r: "l", u: "u", d: "d", "/": "\\", "\\": "/" };
  const rows = spec.map.map((r) => (flip ? [...r].reverse().map((c) => (c === "/" || c === "\\" ? turn[c] : c)).join("") : r));
  const iw = rows[0].length;
  const w = iw + 2;
  const h = rows.length + 3;
  const t = Array.from({ length: h }, () => Array(w).fill("#"));
  rows.forEach((r, y) => [...r].forEach((c, x) => { t[y + OY][x + OX] = c; }));
  const wet = (c) => c === "~" || c === "S";
  for (let y = OY; y < h - 1; y += 1) { if (wet(t[y][1])) t[y][0] = t[y][1]; if (wet(t[y][w - 2])) t[y][w - 1] = t[y][w - 2]; }
  for (let x = 0; x < w; x += 1) { if (wet(t[OY][x])) { t[1][x] = t[OY][x]; t[0][x] = t[OY][x]; } if (wet(t[h - 2][x])) t[h - 1][x] = t[h - 2][x]; }
  const X = (x, n = 1) => (flip ? iw - x - n : x) + OX;
  const mid = (w - 1) >> 1;
  const p = {
    id, look: spec.look || look, area, way, hour, mood: spec.mood || "", name: spec.name, w, h, t, start: [mid, h - 2], stamp: 0, tick: 0,
    dark: !!spec.dark, under: !!spec.dark, foes: [], things: [], people: [], exits: [], links: {}, boats: [], gone: [], lever: 0, lamps: 0, opened: false, steps: 0, marks: {}, sun: null, eye: null, tide: null, gust: null,
  };
  for (const [name, x, y, bw, bh, more] of (spec.put || []).map((o) => [o.name, o.x, o.y, o.w, o.h, o])) {
    const o = { ...more, name, x: X(x, bw), y: y + OY, w: bw, h: bh };
    p.things.push(o);
    if (!o.flat && !FLAT.has(name)) for (let j = 0; j < bh; j += 1) for (let i = 0; i < bw; i += 1) t[o.y + j][o.x + i] = TALL.has(name) || (name === "lamp") ? "H" : "X";
  }
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const k = t[y][x];
    const thing = (name, more = {}) => { p.things.push({ name, x, y, w: 1, h: 1, ...more }); t[y][x] = more.flat ? "." : "X"; };
    if (k === "C") thing("chest");
    else if (k === "U") thing("hum-chest");
    else if (k === "T") { thing("torch-stand"); p.lamps += 1; } else if (k === "V") thing("lever");
    else if (k === "t") thing("torch", { flat: true });
    else if (k === "E") { thing("eye"); p.eye = [x, y]; } else if (k === "/" || k === "\\") thing("mirror", { turn: k });
    else if (k === "*") { p.sun = { x, y, dir: flip ? turn[spec.sun || "d"] : spec.sun || "d", beam: !!spec.sun }; t[y][x] = "."; } else if (LINKS.includes(k)) { p.links[k] = { x, y, name: (spec.links || {})[k] || "ladder", shut: false }; t[y][x] = "L"; } else if (k === "x" || k === "B" || k === "c" || (k >= "3" && k <= "9")) { (p.marks[k] = p.marks[k] || []).push([x, y]); t[y][x] = k === "9" ? "," : "."; }
  }
  if (spec.sand) p.sand = spec.sand.slice();
  if (p.sand) p.links[p.sand[1]].shut = true;
  (spec.boats || []).forEach(([x, y, go, bw = 2]) => p.boats.push({ x: X(x, bw), y: y + OY, w: bw, go: flip ? [...go].map((c) => turn[c] || c).join("") : go, at: 0, wait: rng ? rng.int(30) : 0, fx: 0, fy: 0, move: 0 }));
  if (t.some((r) => r.includes("S"))) p.tide = tideOf(p);
  if (area === "desert" && !p.under && p.look !== "inside") p.gust = { clock: 200 + (rng ? rng.int(200) : 0), state: "still" };
  // The way out is at the top.
  const slots = exits.length === 1 ? [mid] : exits.length === 2 ? [3, w - 4] : [];
  exits.forEach((to, i) => { p.exits.push({ x: slots[i], y: 1, to, shut: false }); t[1][slots[i]] = "D"; });
  p.X = X;
  return p;
}

// How far each bit of wet sand is from the sea, so the water knows where
// to come next.
function tideOf(p) {
  const far = new Map();
  let edge = [];
  for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) if (p.t[y][x] === "S") { far.set(y * p.w + x, 0); edge.push([x, y]); }
  let most = 0;
  while (edge.length) {
    const next = [];
    for (const [x, y] of edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [nx, ny] = [x + dx, y + dy];
      const k = ny * p.w + nx;
      const wet = p.t[ny] && (p.t[ny][nx] === "w" || (p.t[ny][nx] === "X" && p.things.some((o) => o.x === nx && o.y === ny && o.name === "chest")));
      if (!wet || far.has(k)) continue;
      far.set(k, far.get(y * p.w + x) + 1);
      most = Math.max(most, far.get(k));
      next.push([nx, ny]);
    }
    edge = next;
  }
  return { far, most, level: 0, state: "low", clock: 0 };
}

const VISITS = { chest: "keep", big: "cards" };

// Everything about one stop: its floors, and who's on them.
export function room(run, road, stop) {
  const { seed } = run;
  const rng = stream(seed, `room/${stop.id}`);
  const next = following(road, stop);
  const base = { look: stop.area, area: stop.area, hour: stop.hour, way: stop.way, rng, id: stop.id };
  const spec = {
    home: () => R.WICK, danger: () => R.ROOMS[stop.area][stop.way][stop.map], town: () => R.TOWNS[stop.area], quiet: () => R.QUIET[stop.area],
    cave: () => R.CAVE, lair: () => R.LAIRS[stop.boss],
  }[stop.type]();
  const floors = { main: floor(spec, { ...base, flip: !!stop.flip, exits: next.length ? next : [{ end: true, type: "end", name: "The sun's gone down" }] }) };
  const main = floors.main;
  for (const [name, f] of Object.entries(spec.floors || {})) floors[name] = floor(f, { ...base, flip: !!stop.flip });
  if (stop.type === "home") {
    floors.house = floor(R.HOME, { ...base });
    main.start = [main.X(4), 24 + OY];
    link(main, "a", main.X(4), 23 + OY, "door", "house");
    floors.house.links.a = { x: floors.house.start[0], y: floors.house.h - 2, name: "door", to: "main", shut: false };
    floors.house.t[floors.house.h - 2][floors.house.start[0]] = "L";
    floors.house.start = [floors.house.X(4), 1 + OY];
  }
  for (const f of Object.values(floors)) { f.type = stop.type; f.road = road.odd; }
  if (stop.type === "cave") main.from = stop.from;
  // The same letter on another floor is the other end of it.
  const all = Object.entries(floors);
  for (const [name, f] of all) for (const [k, l] of Object.entries(f.links)) if (!l.to) { const o = all.find(([n, g]) => n !== name && g.links[k]); l.to = o ? o[0] : null; }

  if (stop.type === "danger") {
    people(main, rng, run, stop);
    for (const [name, f] of all) if (name !== "main") people(f, rng, run, stop, true);
    if (stop.secret) hideSecret(floors, stop, rng, run, base);
  }
  if (stop.type === "cave") { const [a, b] = main.marks[3]; const w = foe(main, a[0], a[1], ["cave-wolf"], "cards", { round: "walk", sight: 3 }); w.round = roundOf(main, [a, b]); w.wolf = true; }
  if (stop.type === "lair") { const [x, y] = main.marks.B[0]; foe(main, x, y, [stop.boss], "boss", { boss: true, sight: 2, all: true }); main.exits.forEach((e) => { e.shut = true; }); main.start = [main.start[0], main.start[1]]; }
  if (road.odd === "asleep") for (const f of Object.values(floors)) f.foes.forEach((o, i) => { if (!o.boss && !o.wolf && o.state === "round" && (i + stop.row) % 2 === 0) { o.state = "asleep"; } });
  if (stop.type === "danger" && road.odd === "washing") sheets(main, rng);
  if (stop.type === "danger" && road.odd === "goose") { const at = spotFor(main, rng, 1, 1); if (at) main.animals = [{ who: "goose", x: at[0], y: at[1], fx: at[0], fy: at[1], go: 0, dir: "d", wait: 40 }]; }
  if (stop.type === "town") main.animals = stop.area === "desert" ? [catIn(main, rng)] : [];
  return { stop, floors, at: "main" };
}

function link(p, k, x, y, name, to) { p.links[k] = { x, y, name, to, shut: false }; p.t[y][x] = "L"; }

function catIn(p, rng) {
  const spots = p.marks.c;
  const [x, y] = rng.pick(spots);
  return { who: "cat", x, y, fx: x, fy: y, go: 0, dir: "d", wait: 60, spots, key: true };
}

export function foe(p, x, y, party, reward, more = {}) {
  const f = { i: p.foes.length, party, lead: party[0], reward, x, y, home: [x, y], fx: x, fy: y, go: 0, dir: "d", face: "d", round: "D...", at: 0, wait: 30, sight: 3, wide: false, state: "round", gone: false, ...more };
  p.foes.push(f);
  return f;
}

function people(p, rng, run, stop, under = false) {
  const spoils = ["cards", ...rng.shuffle(["coins", "heart", "anvil", "purge"])];
  let n = 0;
  for (const k of Object.keys(p.marks).filter((q) => q >= "3" && q <= "8").sort()) {
    const spots = p.marks[k];
    const size = stop.order === 0 ? 1 : 1 + (rng() < 0.3 + stop.order * 0.05 ? 1 : 0);
    // The first room only wants two of them about.
    if (stop.order === 0 && n >= 2) continue;
    const f = foe(p, spots[0][0], spots[0][1], Fights.party(rng, stop.area, stop.order, size, { night: stop.hour === "night", torch: stop.slot > 1 }), spoils[n % spoils.length], { wait: 20 + rng.int(40) });
    n += 1;
    f.round = roundOf(p, spots);
    f.dir = (f.round[0] || "d").toLowerCase().replace(".", "d");
    f.face = f.dir;
  }
  for (const [x, y] of p.marks[9] || []) if (rng() < 0.75) foe(p, x, y, Fights.party(rng, stop.area, stop.order, 1, {}), rng.pick(["anvil", "heart", "coins"]), { state: "lurk", sight: 0 });
  for (const [x, y] of p.marks.x || []) foe(p, x, y, ["watcher"], null, { watcher: true, sight: 3, all: true, round: "" });
  for (const c of p.things) if (c.name === "chest") c.holds = stop.prize && !under ? VISITS[stop.prize] : rng.pick(["coins", "cards", "heart", "coins"]);
}

// Somewhere clear, away from where you come in and out of everybody's way.
function spotFor(p, rng, w, h) {
  const good = [];
  const [sx, sy] = p.start;
  for (let y = OY; y < p.h - 2 - h; y += 1) for (let x = OX; x + w < p.w; x += 1) {
    let ok = Math.abs(x - sx) + Math.abs(y - sy) > 4;
    for (let j = -1; j <= h && ok; j += 1) for (let i = -1; i <= w && ok; i += 1) {
      const inside = i >= 0 && i < w && j >= 0 && j < h;
      const k = p.t[y + j] && p.t[y + j][x + i];
      if (inside ? k !== "." : j === h && ![".", ","].includes(k)) ok = false;
      if (inside && (p.foes.some((f) => (f.x === x + i && f.y === y + j) || onRound(f, x + i, y + j)) || p.exits.some((e) => Math.abs(e.x - x - i) < 1 && y + j < 3))) ok = false;
    }
    if (ok) good.push([x, y]);
  }
  return good.length ? rng.pick(good) : null;
}
function onRound(f, x, y) {
  let [a, b] = f.home;
  if (a === x && b === y) return true;
  for (const c of f.round) { if (c === "u") b -= 1; else if (c === "d") b += 1; else if (c === "l") a -= 1; else if (c === "r") a += 1; if (a === x && b === y) return true; }
  return false;
}

function hideSecret(floors, stop, rng, run, base) {
  const s = R.SECRETS[stop.secret];
  const p = floors.main;
  const big = s.in === "house-door";
  const at = spotFor(p, rng, big ? 3 : 1, big ? 3 : 1) || (big ? null : spotFor(p, rng, 1, 1));
  if (!at) { stop.secret = null; return; }
  const [x, y] = at;
  if (big) { p.things.push({ name: "house", x, y, w: 3, h: 2, tone: 3, secret: true }); for (let j = 0; j < 2; j += 1) for (let i = 0; i < 3; i += 1) p.t[y + j][x + i] = "H"; }
  const [lx, ly] = big ? [x + 1, y + 2] : [x, y];
  const f = floor({ ...s, map: s.map }, { ...base });
  f.type = "side";
  f.name = s.name;
  f.secret = stop.secret;
  floors.secret = f;
  link(p, "s", lx, ly, s.in, "secret");
  f.links.s = { ...f.links.j, to: "main" };
  delete f.links.j;
  // The bird that never got to you.
  const near = [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]].map(([a, b]) => [lx + a, ly + b]).find(([a, b]) => p.t[b] && p.t[b][a] === "." && !p.foes.some((o) => onRound(o, a, b)));
  if (near) p.things.push({ name: "paperbird", x: near[0], y: near[1], w: 1, h: 1, flat: true, secret: stop.secret });
  people(f, rng, run, stop, true);
  for (const c of f.things) if (c.name === "chest") c.holds = rng.pick(["wear", "rare", "keep"]);
}

function sheets(p, rng) {
  for (let i = 0; i < 2; i += 1) {
    const at = spotFor(p, rng, 3, 1);
    if (!at) return;
    p.things.push({ name: "washing", x: at[0], y: at[1], w: 3, h: 1, flat: true });
    for (let k = 0; k < 3; k += 1) p.t[at[1]][at[0] + k] = ",";
  }
}

// Between the same numbers and back, with a look round at each.
export function roundOf(p, spots) {
  if (spots.length < 2) return "D..L..D..R..";
  const loop = [...spots, spots[0]];
  let out = "";
  for (let i = 0; i + 1 < loop.length; i += 1) {
    const way = plain(p, loop[i], loop[i + 1]);
    let [x, y] = loop[i];
    let last = "d";
    for (const [nx, ny] of way) { last = nx > x ? "r" : nx < x ? "l" : ny > y ? "d" : "u"; out += last; x = nx; y = ny; }
    out += `${last.toUpperCase()}.`;
    if (last === "l" || last === "r") out += "D.";
  }
  return out || "D...";
}

// Dry land only, whatever the water's doing.
function plain(p, a, b) {
  const ok = (x, y) => [".", ":", ",", "="].includes(p.t[y] && p.t[y][x]);
  const back = new Map([[a.join(), null]]);
  let edge = [a];
  while (edge.length) {
    const next = [];
    for (const [x, y] of edge) {
      if (x === b[0] && y === b[1]) { const out = []; let k = b.join(); while (back.get(k)) { out.unshift(k.split(",").map(Number)); k = back.get(k); } return out; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (ok(...n) && !back.has(n.join())) { back.set(n.join(), [x, y].join()); next.push(n); } }
    }
    edge = next;
  }
  return [];
}
