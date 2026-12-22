/*
  Lamplight Keep: the castle.

  Four areas, five stops in each, and at every stop but the last you pick
  which door to leave by. A stop is one small room of tiles. Everything
  in it stands on the grid and moves a whole tile at a time, so where
  somebody can see is a plain list of tiles, and the floor can show it.

  The rooms are drawn by hand and dealt by seed: which one, which way
  round, who's in it, and what they're carrying.
*/

import { mulberry32, hash } from "./pixels.js?v=k1";
import { AREAS, FOES, makeParty } from "./foes.js?v=k1";

export const T = 16;
export const W = 13;
export const H = 15;
export const OX = 1; // where a room's inside starts
export const OY = 2;
export const START = [6, 13];
export const DOOR_X = [2, 6, 10];
export const FACE = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
export const TURN = { u: "l", l: "d", d: "r", r: "u" };

/*
  . floor   : path or carpet   , somewhere to hide   # wall or hedge
  o tall thing (blocks the view)   b low thing   ~ water
  C chest   N somebody or something   F fire   P peddler

  A foe is [x, y, facing, round]. A round is a loop: small letters walk
  a tile, capitals turn and look, a dot waits.
*/
const PATROL = [
  { map: [
    "...........",
    ".####.####.",
    ".#C..,..,#.",
    ".#.####..#.",
    ".,.......,.",
    ".##.o.o.##.",
    "...........",
    ".,.o.,.o.,.",
    "...........",
    ".###.:.###.",
    ".,,..:..,,.",
    ".....:.....",
  ], foes: [[8, 0, "l", "lllllllL.rrrrrrrR."], [1, 6, "r", "rrrrrrrrR.llllllllL."], [7, 2, "l", "L..D.."]] },
  { map: [
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
    ".##..:..##.",
    ".#C..:...#.",
    ".####:####.",
    ".,...:...,.",
    ".,.b.:.b.,.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
    ".....:.....",
  ], foes: [[5, 2, "d", "D..L..D..R.."], [2, 7, "u", "uU.dD.."], [8, 8, "l", "llllL.rrrrR."]] },
  { map: [
    "...........",
    "...~~~~~...",
    ".,.~~~~~.,.",
    "...~~~~~...",
    ".o.......o.",
    ".....:.....",
    ".##..:..##.",
    ".#,..:..,#.",
    ".#C.....,#.",
    ".####:####.",
    ".,...:...,.",
    ".....:.....",
  ], foes: [[2, 1, "d", "dddrrrrrruuuU.dddlllllluuu"], [7, 7, "l", "L..L..D."], [9, 5, "l", "llllllllL.rrrrrrrrR."]] },
  { map: [
    "....,.,....",
    ".##.....##.",
    ".#..o.o..#.",
    ".#...C...#.",
    ".#.o...o.#.",
    "....,.,....",
    ".##.....##.",
    ".#.......#.",
    ".#.,.b.,.#.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
  ], foes: [[5, 1, "d", "D...L.D...R."], [2, 7, "r", "rrrrrrR.llllllL."], [0, 5, "u", "uuuuuU.dddddD."]] },
  { map: [
    "...........",
    ".#.#####.#.",
    ".#.,...,.#.",
    ".#.#.C.#.#.",
    ".#.#####.#.",
    ".#.......#.",
    ".#.,.o.,.#.",
    ".#.......#.",
    ".###...###.",
    ".,.......,.",
    "....b:b....",
    ".....:.....",
  ], foes: [[2, 7, "u", "uuuuuuU.ddddddD."], [8, 1, "d", "ddddddD.uuuuuuU."], [5, 9, "l", "llllL.rrrrrrrrR.llll"]] },
  { map: [
    "...........",
    ".b.b.:.b.b.",
    "...........",
    ".b.b.:.b.b.",
    ",.........,",
    ".b.b.:.b.b.",
    "...........",
    ".b.b.:.b.b.",
    ",.........,",
    "..o..:..o..",
    ".C...:.....",
    ".....:.....",
  ], foes: [[0, 2, "r", "rrrrrrrrrrR.llllllllllL."], [10, 6, "l", "llllllllllL.rrrrrrrrrrR."], [3, 9, "d", "D..L..D..U."]] },
  { map: [
    "...........",
    ".###.:.###.",
    ".#,,.:.,,#.",
    ".#.......#.",
    ".#.##.##.#.",
    "...#...#...",
    ".,.#.C.#.,.",
    "...#####...",
    ".o.......o.",
    ".,...:...,.",
    ".##..:..##.",
    ".....:.....",
  ], foes: [[2, 8, "u", "uuuuuU.rrrrrrR.dddddD.llllllL."], [5, 0, "d", "llD.rrrrD.ll"], [8, 5, "u", "U..D.."]] },
  { map: [
    "....#:#....",
    ".,..#:#..,.",
    "....#:#....",
    ".##.#:#.##.",
    ".C#.....#..",
    "..#.o.o.#..",
    "..#.....#..",
    "....,:,....",
    ".##..:..##.",
    ".,.......,.",
    ".o..b:b..o.",
    ".....:.....",
  ], foes: [[5, 1, "d", "dddddD.uuuuuU."], [1, 7, "r", "rrrrrrrrR.llllllllL."], [3, 1, "d", "ddddD.uuuuU."]] },
];

const CAPTAIN = [
  { map: [
    "...........",
    ".##.....##.",
    ".#..o.o..#.",
    ".#...C...#.",
    ".#.......#.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
    ".##.....##.",
    ".,,..:..,,.",
    ".....:.....",
    ".....:.....",
  ], foes: [[2, 7, "r", "rrrrrrR.llllllL."]], boss: [5, 4, "d", "D...L.D...R."] },
  { map: [
    "...........",
    ".###...###.",
    ".#C.....,#.",
    ".#.......#.",
    ".###.:.###.",
    ".,...:...,.",
    "...o...o...",
    ".,.......,.",
    "...o...o...",
    ".....:.....",
    ".b.b.:.b.b.",
    ".....:.....",
  ], foes: [[1, 5, "r", "rrrrrrrrR.llllllllL."]], boss: [4, 3, "l", "L..D..L..R.."] },
];

const TREASURE = [
  { map: [
    "...........",
    ".#########.",
    ".#...C...#.",
    ".#.,...,.#.",
    ".#..o.o..#.",
    ".#.......#.",
    ".#.,...,.#.",
    ".####.####.",
    ".,.......,.",
    "...o.:.o...",
    ".....:.....",
    ".....:.....",
  ], foes: [[2, 3, "d", "dddrrrrrruuullllll"], [1, 8, "r", "rrrrrrrrR.llllllllL."]] },
  { map: [
    "...........",
    ".~~~~.~~~~.",
    ".~C......~.",
    ".~~~~~~~.~.",
    ".~.......~.",
    ".~.~~~~~~~.",
    ".~.......~.",
    ".~~~~.~~~~.",
    ".,..o.o..,.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
  ], foes: [[8, 4, "l", "llllllL.rrrrrrR."], [0, 8, "u", "uuuuuuuuU.ddddddddD."]] },
];

const CALM = {
  camp: [{ map: [
    "...........",
    ".##.....##.",
    ".#.......#.",
    "...........",
    ".o...F...o.",
    ".....:.....",
    ".b.......b.",
    ".....:.....",
    ".##..:..##.",
    ".,...:...,.",
    ".....:.....",
    ".....:.....",
  ], foes: [] }],
  shop: [{ map: [
    "...........",
    ".o.......o.",
    "...........",
    "..b.....b..",
    ".....P.....",
    "..b..:..b..",
    ".....:.....",
    ".o...:...o.",
    ".....:.....",
    ".,...:...,.",
    ".....:.....",
    ".....:.....",
  ], foes: [] }],
  event: [{ map: [
    "...........",
    ".o..,.,..o.",
    "...........",
    ".,.......,.",
    ".....N.....",
    ".,...:...,.",
    ".....:.....",
    ".o..b:b..o.",
    ".....:.....",
    ".....:.....",
    ".,...:...,.",
    ".....:.....",
  ], foes: [] }],
};

const BOSS = { map: [
  "...........",
  ".o.......o.",
  ".....B.....",
  "...........",
  ".o.......o.",
  ".....:.....",
  ".....:.....",
  ".o...:...o.",
  ".....:.....",
  ".b.F.:...b.",
  ".....:.....",
  ".....:.....",
], foes: [] };

const FIRST = { map: [
  "...........",
  ".,,.....,,.",
  ".,,.o.o.,,.",
  "...........",
  ".##..:..##.",
  ".#...:...#.",
  ".,.N.:...,.",
  ".....:.....",
  ".o...:...o.",
  ".....:.....",
  ".b...:...b.",
  ".....:.....",
], foes: [[7, 3, "l", "llllL.rrrrR."]] };

const ROOF = { map: [
  "###########",
  "###########",
  "###.....###",
  "##..L.Q..##",
  "##.......##",
  "##.......##",
  "##.......##",
  "###.....###",
  "####...####",
  "#####.#####",
  "#####.#####",
  "#####.#####",
], foes: [] };

/* ---------- what's behind the doors ---------- */

export const STOPS = {
  patrol: { word: "guards", text: "Somebody's walking about in there." },
  captain: { word: "a big one", text: "One of them's large. It's sitting on something good." },
  treasure: { word: "a chest", text: "A chest, and people paid to look at it." },
  camp: { word: "a fire", text: "It smells of toast." },
  shop: { word: "the peddler", text: "Somebody's humming, and clinking." },
  event: { word: "something odd", text: "Hard to say. That's rather the point." },
  boss: { word: "the big door", text: "This is the one." },
  roof: { word: "up", text: "Cold air. Stars." },
};

const NAMES = [
  { patrol: ["The Long Border", "The Rose Walk", "The Topiary", "The Croquet Lawn", "The Herb Beds", "The Yew Alley"], captain: ["The Sunken Garden", "The Statue Court"], treasure: ["The Hedge Maze", "The Lily Pond"], camp: ["The Bonfire Heap"], shop: ["The Potting Shed"], event: ["The Quiet Corner", "The Old Orchard"], boss: ["The Head Gardener's Pride"] },
  { patrol: ["The Portrait Gallery", "The Coat Room", "The Long Corridor", "The Boot Hall", "The Lesser Hall", "The Greater Hall"], captain: ["The Trophy Room", "The Guard Room"], treasure: ["The Counting House", "The Silver Room"], camp: ["The Kitchen Hearth"], shop: ["The Servants' Stair"], event: ["The Music Room", "The Map Room"], boss: ["The Muster Hall"] },
  { patrol: ["The Wine Cellar", "The Coal Hole", "The Drains", "The Root Store", "The Cheese Vault", "The Lower Drains"], captain: ["The Flooded Vault", "The Boiler"], treasure: ["The Strongroom", "The Sluice"], camp: ["The Night Watchman's Stove"], shop: ["The Smugglers' Door"], event: ["The Old Well", "The Bricked-Up Room"], boss: ["The Cistern"] },
  { patrol: ["The First Landing", "The Clock Room", "The Pigeon Loft", "The Narrow Stair"], captain: ["The Armoury", "The Watch Room"], treasure: ["The Star Room"], camp: ["The Last Warm Room"], shop: ["The Window Ledge"], event: ["The Bell Loft", "The Library"], boss: ["The Lamp Room"] },
];

// The whole castle for one seed: five stops an area, some of them forked.
export function plan(seed) {
  return AREAS.map((area, a) => {
    const rng = mulberry32(hash(`${seed}/plan/${a}`));
    const mid = rng.shuffle(["treasure", "captain", "event"]);
    const rows = a === 3
      ? [["patrol"], rng.shuffle(["patrol", "captain", "event"]), rng.shuffle(["camp", "shop"]), ["boss"]]
      : [["patrol"], rng.shuffle(["patrol", mid[0], rng() < 0.4 ? "shop" : mid[1]]), rng.shuffle(["patrol", mid[1], mid[2]]), rng.shuffle(["camp", rng() < 0.6 ? "shop" : "event"]), ["boss"]];
    const used = new Set();
    return rows.map((row, r) => row.map((type, i) => {
      const list = NAMES[a][type];
      const free = list.filter((n) => !used.has(n));
      const name = rng.pick(free.length ? free : list);
      used.add(name);
      return { type, name, id: `${a}.${r}.${i}`, area: a, row: r };
    }));
  });
}

/* ---------- one room ---------- */

const flipRound = (s) => s.replace(/[lrLR]/g, (c) => ({ l: "r", r: "l", L: "R", R: "L" }[c]));

// What a beaten party leaves. The picture over their heads says which.
export const SPOILS = {
  cards: { icon: "deck", word: "a card" },
  coins: { icon: "coin", word: "coins" },
  heart: { icon: "heart", word: "health" },
  anvil: { icon: "hammer", word: "an upgrade" },
  purge: { icon: "scissors", word: "lose a card" },
  keep: { icon: "gift", word: "a keepsake" },
};

export function makeRoom(seed, stop, doors, first = false) {
  const rng = mulberry32(hash(`${seed}/room/${stop.id}`));
  const { area, type } = stop;
  const list = first ? [FIRST] : type === "patrol" ? PATROL : type === "captain" ? CAPTAIN : type === "treasure" ? TREASURE : type === "boss" ? [BOSS] : type === "roof" ? [ROOF] : CALM[type];
  const plan0 = rng.pick(list);
  const flip = !first && type !== "boss" && type !== "roof" && rng() < 0.5;
  const rows = plan0.map.map((r) => (flip ? [...r].reverse().join("") : r));
  const t = Array.from({ length: H }, () => Array(W).fill("#"));
  rows.forEach((r, y) => [...r].forEach((c, x) => { t[y + OY][x + OX] = c; }));
  const place = { kind: area === 0 ? "over" : "temple", area, type, name: stop.name, id: stop.id, w: W, h: H, t, foes: [], things: [], doors: [] };
  // Whatever is standing about becomes a thing you can walk up to.
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const k = t[y][x];
    const thing = { C: "chest", N: "npc", F: "fire", P: "peddler", Q: "princess", L: "lamp" }[k];
    if (thing) { place.things.push({ kind: thing, x, y, open: false }); t[y][x] = "X"; }
  }
  const slots = doors.length === 1 ? [6] : doors.length === 2 ? [2, 10] : DOOR_X;
  doors.forEach((to, i) => { place.doors.push({ x: slots[i], y: 1, to }); t[1][slots[i]] = "D"; });

  const put = (spec, party, reward, big = false) => {
    const [x0, y, d0, r0] = spec;
    const x = flip ? 10 - x0 : x0;
    const lead = party[0];
    place.foes.push({
      i: place.foes.length, party, lead, reward, big,
      x: x + OX, y: y + OY, home: [x + OX, y + OY], fx: x + OX, fy: y + OY, go: 0,
      dir: flip ? flipRound(d0) : d0, face: flip ? flipRound(d0) : d0,
      round: flip ? flipRound(r0) : r0, at: 0, wait: 20 + rng.int(40),
      sight: big ? 4 : area === 0 ? 3 : 4, wide: big || (area > 0 && FOES[lead].human === true) || area === 3,
      state: "round", gone: false,
    });
  };
  // Deal the spoils so that one room never offers the same thing twice.
  const spoils = rng.shuffle(["cards", "cards", "coins", area === 0 ? "cards" : "heart", "anvil", "purge"]);
  const bag = [...new Set(["cards", ...spoils])];
  if (type === "boss") {
    const by = 2 + OY;
    place.t[by][5 + OX] = ".";
    place.foes.push({ i: 0, party: [AREAS[area].boss], lead: AREAS[area].boss, reward: "boss", big: true, boss: true, x: 6, y: by, home: [6, by], fx: 6, fy: by, go: 0, dir: "d", face: "d", round: "D...", at: 0, wait: 30, sight: 3, wide: true, state: "round", gone: false });
  } else {
    plan0.foes.forEach((spec, i) => {
      const size = first ? 1 : area === 0 ? (stop.row === 0 ? 1 : 1 + rng.int(2)) : 1 + (rng() < 0.65 ? 1 : 0) + (rng() < 0.2 + area * 0.08 ? 1 : 0);
      put(spec, first ? ["moths"] : makeParty(rng, area, Math.min(3, size)), type === "treasure" ? rng.pick(["cards", "coins"]) : bag[i % bag.length]);
    });
    if (plan0.boss) put(plan0.boss, makeParty(rng, area, area === 0 ? 2 : 3), "keep", true);
  }
  for (const c of place.things) if (c.kind === "chest") c.holds = type === "treasure" ? "keep" : type === "captain" ? "coins" : rng.pick(["coins", "cards", "heart"]);
  return place;
}

/* ---------- walking and seeing ---------- */

const SOLID = new Set(["#", "o", "b", "~", "X"]);
const BLIND = new Set(["#", "o", "D"]);
export const tileAt = (p, x, y) => (p.t[y] && p.t[y][x]) || "#";
export const solid = (p, x, y) => SOLID.has(tileAt(p, x, y));
export const foeAt = (p, x, y) => p.foes.find((f) => !f.gone && ((f.x === x && f.y === y) || (f.go > 0 && f.fx === x && f.fy === y)));
export const thingAt = (p, x, y) => p.things.find((o) => o.x === x && o.y === y);
export const doorAt = (p, x, y) => p.doors.find((d) => d.x === x && d.y === y);

// The tiles somebody can see, from where they stand.
export function seenBy(p, f, less = 0) {
  const out = [];
  const [dx, dy] = FACE[f.face];
  const reach = Math.max(1, f.sight - less);
  const lanes = f.wide ? [[0, 0], [dy, dx], [-dy, -dx]] : [[0, 0]];
  for (const [sx, sy] of lanes) {
    for (let d = 1; d <= reach; d += 1) {
      const side = sx || sy;
      const x = f.x + dx * d + sx;
      const y = f.y + dy * d + sy;
      if (BLIND.has(tileAt(p, x, y))) break;
      if (side && d < 2) continue;
      // Tall grass and dark corners hide you unless they're at your elbow.
      if (tileAt(p, x, y) === "," && d > 1) continue;
      if (SOLID.has(tileAt(p, x, y))) continue;
      out.push([x, y]);
    }
  }
  return out;
}

// Shortest way from a to b, going round what's in the way, and rather
// not through anybody's view. Returns the tiles, without the first.
export function route(p, from, to, { avoid = null, near = false, foes = true } = {}) {
  const key = (x, y) => y * W + x;
  const cost = new Map([[key(...from), 0]]);
  const back = new Map();
  const open = [[0, from[0], from[1]]];
  const done = (x, y) => (near ? Math.abs(x - to[0]) + Math.abs(y - to[1]) === 1 : x === to[0] && y === to[1]);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i += 1) if (open[i][0] < open[bi][0]) bi = i;
    const [c, x, y] = open.splice(bi, 1)[0];
    if (c > cost.get(key(x, y))) continue;
    if (done(x, y)) {
      const path = [];
      let k = key(x, y);
      while (back.has(k)) { path.unshift([k % W, Math.floor(k / W)]); k = back.get(k); }
      return path;
    }
    for (const [dx, dy] of Object.values(FACE)) {
      const nx = x + dx;
      const ny = y + dy;
      if (solid(p, nx, ny) || (tileAt(p, nx, ny) === "D" && !(nx === to[0] && ny === to[1]))) continue;
      if (foes && foeAt(p, nx, ny)) continue;
      const nc = c + 1 + (avoid && avoid.has(key(nx, ny)) ? 1.5 : 0) + 0.001 * Math.abs(dx);
      if (nc < (cost.get(key(nx, ny)) ?? Infinity)) { cost.set(key(nx, ny), nc); back.set(key(nx, ny), key(x, y)); open.push([nc, nx, ny]); }
    }
  }
  return null;
}

export const STEP = 26; // frames for somebody on their rounds to cross a tile
const LOOK = 34;

const mayStand = (p, f, x, y, hero) => !solid(p, x, y) && tileAt(p, x, y) !== "D" && !p.foes.some((o) => o !== f && !o.gone && o.x === x && o.y === y) && !(hero && hero[0] === x && hero[1] === y);

// One frame of somebody's round. hero is the tile you're on.
export function stepFoe(p, f, hero) {
  if (f.gone || f.state === "alert") return;
  if (f.go > 0) {
    f.go -= 1;
    if (f.go === 0) { f.fx = f.x; f.fy = f.y; }
    return;
  }
  if (f.wait > 0) { f.wait -= 1; return; }
  const walk = (d) => {
    f.dir = d;
    f.face = d;
    const x = f.x + FACE[d][0];
    const y = f.y + FACE[d][1];
    if (!mayStand(p, f, x, y, hero)) { f.wait = 12; return false; }
    f.fx = f.x; f.fy = f.y; f.x = x; f.y = y; f.go = STEP;
    return true;
  };
  if (f.state === "heard") {
    // Off to see about a noise: a few steps toward it, then a good look.
    const way = f.path && f.path.shift();
    if (way) { if (!walk(dirTo(f, way))) f.path = []; return; }
    if (f.looks > 0) { f.looks -= 1; f.face = TURN[f.face]; f.wait = LOOK; return; }
    f.state = "back";
    f.path = route(p, [f.x, f.y], f.home, { foes: false }) || [];
    return;
  }
  if (f.state === "back") {
    const way = f.path && f.path[0];
    if (way) { if (walk(dirTo(f, way))) f.path.shift(); return; }
    f.state = "round";
    f.at = 0;
    return;
  }
  const c = f.round[f.at % f.round.length];
  if (c === ".") { f.wait = LOOK; f.at += 1; return; }
  const low = c.toLowerCase();
  if (c !== low) { f.face = low; f.dir = low; f.wait = LOOK; f.at += 1; return; }
  if (walk(low)) f.at += 1;
}

export const dirTo = (f, [x, y]) => (x > f.x ? "r" : x < f.x ? "l" : y > f.y ? "d" : "u");

// A pebble lands. Whoever is near enough goes to see.
export function noise(p, x, y) {
  let n = 0;
  for (const f of p.foes) {
    if (f.gone || f.boss || f.state === "alert") continue;
    if (Math.abs(f.x - x) + Math.abs(f.y - y) > 7) continue;
    f.state = "heard";
    f.path = (route(p, [f.x, f.y], [x, y], { foes: false }) || route(p, [f.x, f.y], [x, y], { foes: false, near: true }) || []).slice(0, 4);
    f.looks = 3;
    f.wait = 14;
    f.pricked = 30;
    n += 1;
  }
  return n;
}

export const ROOMS = { PATROL, CAPTAIN, TREASURE, CALM, BOSS, FIRST };
