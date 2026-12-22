/*
  Lamplight Keep: the rooms.

  A road and then a castle, and at most stops you pick which way to leave.
  A stop is one place made of tiles. Everything in it stands on the grid
  and moves a whole tile at a time, so where somebody can see is a plain
  list of tiles, and the floor can show it.

  The places are drawn by hand and dealt by seed: which one, which way
  round, who's in it, and what they're carrying.
*/

import { mulberry32, hash } from "./pixels.js?v=k2";
import { AREAS, FOES, makeParty } from "./foes.js?v=k2";

export const T = 16;
export const OX = 1; // where the inside of a place starts
export const OY = 2;
export const FACE = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
export const TURN = { u: "l", l: "d", d: "r", r: "u" };

/*
  . floor   : path or carpet   , somewhere to hide   # wall
  o tall thing (blocks the view)   b low thing   ~ water, or a drop
  % a floor that goes once you've been over it
  C chest   S a chest with something wrong with it
  N somebody to talk to   F fire   P peddler
  T a dead lamp. Light them all and every G opens
  V a lever. Pull it and every 1 opens and every 2 shuts, or back
  U a way down, or up
  3 to 8 somebody's round: they walk between the same numbers
  9 somebody in the long grass
*/
const PATROL = [
  { map: [
    "3.........3",
    ".####.####.",
    ".#C..,..,#.",
    ".#.####..#.",
    ".,....4.,9.",
    ".##.o.o.##.",
    "5.........5",
    ".,.o.,.o.,.",
    "...........",
    ".###.:.###.",
    ".,,..:..,,.",
    ".....:.....",
  ] },
  { map: [
    ".....:.....",
    ".o.,.:.,.o.",
    "3....:....3",
    ".##..:..##.",
    ".#C..:...#.",
    "4####:####.",
    ".,...:...,.",
    ".,.b.:.b.9.",
    "4...5:....5",
    ".o.,.:.,.o.",
    ".....:.....",
    ".....:.....",
  ] },
  { map: [
    "3.........3",
    "...~~~~~...",
    ".,.~~~~~.,.",
    "...~~~~~...",
    ".o.......o.",
    "4....:....4",
    ".##..:..##.",
    ".#,..5..,#.",
    ".#C.....9#.",
    ".####:####.",
    ".,...:...,.",
    ".....:.....",
  ] },
  { map: [
    "3...,.,...3",
    ".##.....##.",
    ".#..o.o..#.",
    ".#...C...#.",
    ".#.o...o.#.",
    "5...,.,...5",
    ".##.....##.",
    ".#4.....4#.",
    ".#.9.b.,.#.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
  ] },
  { map: [
    "...........",
    ".#.#####.#.",
    ".#3.,.,.4#.",
    ".#.#.C.#.#.",
    ".#.#####.#.",
    ".#.......#.",
    ".#.,.o.,.#.",
    ".#3.....4#.",
    ".###...###.",
    "5,.......,5",
    "....b:b....",
    ".....:.....",
  ] },
  { map: [
    "3.........3",
    ".b.b.:.b.b.",
    "...........",
    ".b.b.:.b.b.",
    ",.........,",
    ".b.b4:4b.b.",
    "...........",
    ".b.b.:.b.b.",
    ",...5....5,",
    "..o..:..o..",
    ".C...:.....",
    ".....:.....",
  ] },
  { map: [
    "...........",
    ".###.:.###.",
    ".#,,.:.,,#.",
    ".#3.....3#.",
    ".#.##.##.#.",
    "...#...#...",
    ".,.#.C.#.,.",
    "...#####...",
    "4o.......o4",
    ".,...:...9.",
    ".##..:..##.",
    ".....:.....",
  ] },
  // the short way goes, once
  { map: [
    "3.........3",
    ".###.:.###.",
    ".~~~%%%~~~.",
    ".~~~%C%~~~.",
    ".~~~%%%~~~.",
    ".~~~~%~~~~.",
    "4....%....4",
    ".##..:..##.",
    ".#,..:..,#.",
    "5....:....5",
    ".,...:...,.",
    ".....:.....",
  ] },
  // a lever: one gate or the other
  { map: [
    "...........",
    ".,3.....3,.",
    "###.###.###",
    "#C1..V..2.#",
    "###.###.###",
    "4....:....4",
    ".o.,.:.,.o.",
    ".....:.....",
    ".##..:..##.",
    ".,,..:..,,.",
    "5....:....5",
    ".....:.....",
  ] },
];

// Bigger ones, where you can't see the far end from the near one.
const WIDE = [
  { map: [
    "3...............3",
    ".o.,,.o.:.o.,,.o.",
    "........:........",
    ".~~~~~~~:~~~~~~~.",
    ".~~~~~~~:~~~~~~~.",
    "%%~~~C~~4~~~~~~..",
    "%%~~~%~~.~~~~~~..",
    "..~~~%~~.~~~~~~..",
    ".....%..:........",
    ".##..5..:....5##.",
    ".#,...o.:.o..,,#.",
    ".#,.....:.....9#.",
    ".######.:.######.",
    "6...............6",
    ".,,.b...:...b.,,.",
    ".,,.....:.....,,.",
    "........:........",
  ] },
  { map: [
    ".......GGG.......",
    ".......#:#.......",
    ".#######:#######.",
    ".#T...3.:.3...T#.",
    ".#.,,.##:##.,,.#.",
    ".#.,9.#...#.,,.#.",
    ".#....#.C.#....#.",
    ".###.##...##.###.",
    "4.......:.......4",
    ".o.,.o..:..o.,.o.",
    "........:........",
    ".##.##..5..##.##.",
    ".#...#..:..#...#.",
    ".#.T.#..:..#.,,#.",
    ".#...#..5..#.,,#.",
    ".##.##..:..##.##.",
    "........:........",
  ], dark: 1, lamps: 1 },
  { map: [
    "3......:......3",
    ".####..:..####.",
    ".#C.#..:..#U.#.",
    ".#..1..V..2..#.",
    ".####..:..####.",
    "4.............4",
    ".,,.~~~:~~~.,,.",
    ".,,.~~~:~~~.9,.",
    "....~~~:~~~....",
    "5......:......5",
    ".o..b..:..b..o.",
    ".......:.......",
    ".##.,,.:.,,.##.",
    ".#..,,.:.,,..#.",
    ".......:.......",
  ] },
  { map: [
    ".,.........,.,.",
    ".,.#######.,.,.",
    "3..#U.4..#....3",
    ".o.#.....#.o...",
    "...###.###.....",
    ".,,.......,,.,.",
    ".9,.o...o.,,.,.",
    "5......:......5",
    "~~~~~%~~~~:~~~~",
    "~~~~~%~~~~:~~~~",
    "~~~~~%~~~~:~~~~",
    "6....%....:...6",
    ".,,.o..:..o.,,.",
    ".,,....:....,,.",
    ".......:.......",
  ] },
];

const DARK = [
  { map: [
    "...........",
    ".##.###.##.",
    ".#3.....3#.",
    ".#.##.##.#.",
    ".,.#C..#.,.",
    ".#.#####.#.",
    ".#4.....4#.",
    ".##.###.##.",
    ".,..,,,..,.",
    "5...,9,...5",
    ".o...:...o.",
    ".....:.....",
  ], dark: 1 },
  { map: [
    "....GGG....",
    "....#:#....",
    ".####:####.",
    ".T.3.:.3.T.",
    ".###.:.###.",
    ".,,#.:.#,,.",
    ".,9..:..,,.",
    ".###.:.###.",
    "4....:....4",
    ".o.,.:.,.o.",
    "..C..:.....",
    ".....:.....",
  ], dark: 1, lamps: 1 },
];

const CAPTAIN = [
  { map: [
    "...........",
    ".##.....##.",
    ".#..o.o..#.",
    ".#...C...#.",
    ".#.......#.",
    ".....8.....",
    ".o.,.:.,.o.",
    ".....:.....",
    ".##.....##.",
    "3,,..:..,,3",
    ".....:.....",
    ".....:.....",
  ] },
  { map: [
    "...........",
    ".###...###.",
    ".#C.....,#.",
    ".#...8...#.",
    ".###.:.###.",
    "3,...:...,3",
    "...o...o...",
    ".,.......,.",
    "...o...o...",
    ".....:.....",
    ".b.b.:.b.b.",
    ".....:.....",
  ] },
];

const TREASURE = [
  { map: [
    "...........",
    ".#########.",
    ".#3..C..3#.",
    ".#.,...,.#.",
    ".#..o.o..#.",
    ".#.......#.",
    ".#.,...,.#.",
    ".####.####.",
    "4,.......,4",
    "...o.:.o...",
    ".....:.....",
    ".....:.....",
  ] },
  { map: [
    "...........",
    ".~~~~.~~~~.",
    ".~C......~.",
    ".~~~~~~~.~.",
    ".~3.....3~.",
    ".~.~~~~~~~.",
    ".~.......~.",
    ".~~~~%~~~~.",
    "4,..o.o..,4",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
  ] },
  { map: [
    "3.........3",
    ".#########.",
    ".#S.#U#.C#.",
    ".#..#.#..#.",
    ".#1##.##2#.",
    "...V.......",
    ".,.o...o.,.",
    "4.........4",
    ".9.b.:.b.,.",
    ".....:.....",
    ".o.,.:.,.o.",
    ".....:.....",
  ] },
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
    ".,...:..N,.",
    ".....:.....",
    ".....:.....",
  ] }],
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
    ".,.N.:...,.",
    ".....:.....",
    ".....:.....",
  ] }],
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
  ] }],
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
] };

// Home. Nobody here wants to fight you. Several of them want to chat.
// H is a house, two tiles by three; W the well in the middle.
const HOME = { map: [
  ".......:.......",
  ".,.....:.....,.",
  "...N...:...N...",
  ".......:.......",
  ".HH....:....HH.",
  ".HH..o.:.o..HH.",
  ".HH.N..:..N.HH.",
  ".:::::.:.:::::.",
  "......:W:......",
  ".b.N..:::..N.b.",
  ".HH....:....HH.",
  ".HH.b..:..b.HH.",
  ".HH....:....HH.",
  ".:::::::::::::.",
  ".o.,...:...,.o.",
  ".......:.......",
] };

const FIRST = { map: [
  "...........",
  ".,,.....,,.",
  ".,,.o.o.,,.",
  ".3.......3.",
  ".##..:..##.",
  ".#...:...#.",
  ".,.N.:...,.",
  ".....:.....",
  ".o...:...o.",
  ".....:.....",
  ".b...:...b.",
  ".....:.....",
] };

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
] };

// Down a well, up a ladder, under a trapdoor. Small, dark, and there's
// always a reason somebody put a lid on it.
const SIDE = [
  { map: [
    "#########",
    "#C.3.3.S#",
    "#..###..#",
    "#.,#,#,.#",
    "#4.....4#",
    "#,.o.o.,#",
    "#.......#",
    "###.U.###",
  ], dark: 1 },
  { map: [
    "#########",
    "#~~~C~~~#",
    "#~~~%~~~#",
    "#3..%..3#",
    "#.o...o.#",
    "#4,..,9.#",
    "#.......#",
    "###.U.###",
  ], dark: 1 },
  { map: [
    "#########",
    "#.......#",
    "#.T#G#T.#",
    "#3#C.S#3#",
    "#.#####.#",
    "#4.....4#",
    "#,.,.,.,#",
    "###.U.###",
  ], dark: 1, lamps: 1 },
];

/* ---------- what's behind the doors ---------- */

export const STOPS = {
  home: { word: "home" },
  patrol: { word: "guards" },
  captain: { word: "a big one" },
  treasure: { word: "a chest" },
  camp: { word: "a fire" },
  shop: { word: "the peddler" },
  event: { word: "something odd" },
  boss: { word: "the big door" },
  roof: { word: "up" },
  side: { word: "down there" },
};

const NAMES = {
  kingdom: { home: ["The Square"] },
  desert: { patrol: ["The First Dune", "The Second Dune", "The Dune You've Seen Before", "The Old Riverbed", "The Bones of Something"], captain: ["The Sunken Temple"], treasure: ["The Dry Fountain"], camp: ["The Only Tree"], shop: ["The Mirage (Real)"], event: ["The Crossroads", "The Fallen Statue"] },
  seaside: { patrol: ["The Rock Pools", "Low Tide", "The Smugglers' Steps", "The Long Beach"], captain: ["The Wreck"], treasure: ["The Tidal Cave"], camp: ["The Driftwood Fire"], shop: ["The Bait Shop"], event: ["The End of the Pier", "The Lifeboat Hut"], boss: ["The Rent Office"] },
  forest: { patrol: ["The Crooked Path", "The Other Crooked Path", "The Clearing", "The Muttering Trees", "The Stepping Stones"], captain: ["The Fairy Ring"], treasure: ["The Hollow Oak", "The Moss Maze"], camp: ["The Woodcutter's Fire"], shop: ["The Tree With a Door"], event: ["The Standing Stones", "The Lost Glove"], boss: ["The Heart of the Wood"] },
  field: { patrol: ["The Barley", "The Ha-Ha", "The Croquet Lawn", "The Yew Alley", "The Haystacks"], captain: ["The Statue Court"], treasure: ["The Hedge Maze"], camp: ["The Bonfire Heap"], shop: ["The Potting Shed"], event: ["The Old Orchard", "The Gate With No Fence"] },
  halls: { patrol: ["The Portrait Gallery", "The Coat Room", "The Long Corridor", "The Boot Hall", "The Lesser Hall", "The Greater Hall"], captain: ["The Trophy Room", "The Guard Room"], treasure: ["The Counting House", "The Silver Room"], camp: ["The Kitchen Hearth"], shop: ["The Servants' Stair"], event: ["The Music Room", "The Map Room"], boss: ["The Muster Hall"] },
  cellars: { patrol: ["The Wine Cellar", "The Coal Hole", "The Drains", "The Root Store", "The Cheese Vault", "The Lower Drains"], captain: ["The Flooded Vault", "The Boiler"], treasure: ["The Strongroom", "The Sluice"], camp: ["The Night Watchman's Stove"], shop: ["The Smugglers' Door"], event: ["The Old Well", "The Bricked-Up Room"], boss: ["The Cistern"] },
  tower: { patrol: ["The First Landing", "The Clock Room", "The Pigeon Loft", "The Narrow Stair"], captain: ["The Armoury", "The Watch Room"], treasure: ["The Star Room"], camp: ["The Last Warm Room"], shop: ["The Window Ledge"], event: ["The Bell Loft", "The Library"], boss: ["The Lamp Room"] },
};
// How you get down there, and what's at the bottom.
export const WAYS = {
  kingdom: ["well", "The Bottom of the Well"], desert: ["well", "Under the Sand"], seaside: ["cave", "The Smugglers' Cave"], forest: ["burrow", "Somebody's Burrow"],
  field: ["well", "The Well, Further Down"], halls: ["ladder", "The Attic"], cellars: ["trapdoor", "Under the Cellars"], tower: ["ladder", "The Space Between Floors"],
};

// The whole road for one seed.
export function plan(seed) {
  return AREAS.map((area, a) => {
    const rng = mulberry32(hash(`${seed}/plan/${area.id}`));
    const mid = rng.shuffle(["treasure", "captain", "event"]);
    const fork = (...list) => rng.shuffle([...new Set(list)]);
    const rows = {
      kingdom: () => [["home"]],
      desert: () => [["patrol"], fork("patrol", rng() < 0.5 ? "treasure" : "captain", rng() < 0.5 ? "event" : "shop")],
      seaside: () => [["patrol"], fork("patrol", mid[0], rng() < 0.5 ? "camp" : "shop"), ["boss"]],
      forest: () => [["patrol"], fork("patrol", mid[0], mid[1]), fork("camp", "shop"), ["boss"]],
      field: () => [["patrol"], fork("patrol", mid[1], mid[2])],
      halls: () => [["patrol"], fork("patrol", mid[0], mid[1]), fork("camp", rng() < 0.6 ? "shop" : "event"), ["boss"]],
      cellars: () => [["patrol"], fork("patrol", mid[0], mid[1]), fork("camp", rng() < 0.6 ? "shop" : "event"), ["boss"]],
      tower: () => [["patrol"], fork("patrol", "captain", "event"), fork("camp", "shop"), ["boss"]],
    }[area.id]();
    const used = new Set();
    return rows.map((row, r) => row.map((type, i) => {
      const list = NAMES[area.id][type];
      const free = list.filter((n) => !used.has(n));
      const name = rng.pick(free.length ? free : list);
      used.add(name);
      return { type, name, id: `${a}.${r}.${i}`, area: a, row: r };
    }));
  });
}

/* ---------- one room ---------- */

// What a beaten party leaves. The picture over their heads says which.
export const SPOILS = {
  cards: { icon: "deck", word: "a card" },
  coins: { icon: "coin", word: "coins" },
  heart: { icon: "heart", word: "health" },
  anvil: { icon: "hammer", word: "an upgrade" },
  purge: { icon: "scissors", word: "lose a card" },
  keep: { icon: "gift", word: "a keepsake" },
};

const THINGS = { C: "chest", S: "cursed", N: "npc", F: "fire", P: "peddler", Q: "princess", L: "lamp", T: "torch", V: "lever", U: "way", W: "fountain" };

export function makeRoom(seed, stop, doors, first = false) {
  const rng = mulberry32(hash(`${seed}/room/${stop.id}`));
  const { area, type } = stop;
  const A = AREAS[area];
  const pool = first ? [FIRST]
    : type === "patrol" ? (() => { const r = rng(); return A.first && stop.row === 0 ? PATROL.slice(0, 7) : r < 0.32 ? WIDE : r < (A.indoor ? 0.55 : 0.42) ? DARK : PATROL; })()
      : { captain: CAPTAIN, treasure: TREASURE, boss: [BOSS], roof: [ROOF], home: [HOME], side: SIDE }[type] || CALM[type];
  const spec = rng.pick(pool);
  const flip = !first && !["boss", "roof", "home"].includes(type) && rng() < 0.5;
  const rows = spec.map.map((r) => (flip ? [...r].reverse().join("") : r));
  const w = rows[0].length + 2;
  const h = rows.length + 3;
  const mid = (w - 1) / 2;
  const t = Array.from({ length: h }, () => Array(w).fill("#"));
  rows.forEach((r, y) => [...r].forEach((c, x) => { t[y + OY][x + OX] = c; }));
  const place = { area, look: A.id, indoor: !!A.indoor, type, name: stop.name, id: stop.id, w, h, t, start: [mid, h - 2], foes: [], things: [], doors: [], gone: [], dark: !!spec.dark && (A.indoor || type === "side" || !!spec.lamps || rng() < 0.6), lever: 0, lamps: 0, steps: 0 };
  const marks = {};
  // Whatever is standing about becomes a thing you can walk up to.
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const k = t[y][x];
    if (THINGS[k]) { place.things.push({ kind: THINGS[k], x, y, open: false }); t[y][x] = "X"; }
    if (k >= "3" && k <= "9") { (marks[k] = marks[k] || []).push([x, y]); t[y][x] = k === "9" ? "," : "."; }
    if (k === "T") place.lamps += 1;
  }
  const slots = doors.length === 1 ? [mid] : doors.length === 2 ? [3, w - 4] : [3, mid, w - 4];
  doors.forEach((to, i) => { place.doors.push({ x: slots[i], y: 1, to }); t[1][slots[i]] = "D"; });
  if (type === "side") { const u = place.things.find((o) => o.kind === "way"); u.back = true; place.start = [u.x, u.y - 1]; }

  const put = (x, y, party, reward, more = {}) => {
    const lead = party[0];
    const f = {
      i: place.foes.length, party, lead, reward, big: false, x, y, home: [x, y], fx: x, fy: y, go: 0, dir: "d", face: "d", round: "D...", at: 0, wait: 20 + rng.int(40),
      sight: A.indoor ? 4 : 3, wide: A.indoor && (FOES[lead].human === true || A.id === "tower"), state: "round", gone: false, ...more,
    };
    place.foes.push(f);
    return f;
  };
  // Deal the spoils so that one room never offers the same thing twice.
  const spoils = rng.shuffle(["cards", "coins", "heart", "anvil", "purge"]);
  const bag = ["cards", ...spoils.filter((q) => q !== "cards")];
  if (type === "boss") {
    place.foes.push({ i: 0, party: [A.boss], lead: A.boss, reward: "boss", big: true, boss: true, x: mid, y: 2 + OY, home: [mid, 2 + OY], fx: mid, fy: 2 + OY, go: 0, dir: "d", face: "d", round: "D...", at: 0, wait: 30, sight: 3, wide: true, state: "round", gone: false });
    t[2 + OY][mid] = ".";
  } else {
    const row = type === "side" ? 9 : stop.row;
    const many = () => (first ? 1 : A.tier < 0.4 ? (stop.row === 0 ? 1 : 1 + (rng() < 0.4 ? 1 : 0)) : 1 + (rng() < 0.62 ? 1 : 0) + (A.tier >= 1.4 && rng() < 0.12 + A.tier * 0.1 ? 1 : 0));
    let n = 0;
    for (const k of Object.keys(marks).sort()) {
      const spots = flip ? marks[k].slice().reverse() : marks[k];
      if (k === "8") { put(...spots[0], makeParty(rng, area, A.tier < 1 ? 2 : 3, row), "keep", { big: true, sight: 4, wide: true, round: "D...L.D...R." }); continue; }
      if (k === "9") { for (const [x, y] of spots) if (rng() < 0.75) put(x, y, makeParty(rng, area, A.tier < 1 ? 1 : 2, row), rng.pick(["anvil", "heart", "coins"]), { state: "lurk", sight: 0 }); continue; }
      const f = put(...spots[0], makeParty(rng, area, many(), row), type === "treasure" || type === "side" ? rng.pick(["cards", "coins", "anvil"]) : bag[n % bag.length]);
      n += 1;
      f.round = roundOf(place, spots);
      f.dir = f.round[0].toLowerCase().replace(".", "d");
      f.face = f.dir;
    }
  }
  for (const c of place.things) if (c.kind === "chest") c.holds = type === "treasure" ? "keep" : type === "captain" ? "coins" : type === "side" ? rng.pick(["keep", "rare"]) : rng.pick(["coins", "cards", "heart"]);
  return place;
}

// Between the same numbers and back, with a look round at each.
function roundOf(p, spots) {
  if (spots.length < 2) return "D..L..D..R..";
  const loop = [...spots, ...(spots.length > 2 ? [] : []), spots[0]];
  let out = "";
  for (let i = 0; i + 1 < loop.length; i += 1) {
    const way = route(p, loop[i], loop[i + 1], { foes: false }) || [];
    let [x, y] = loop[i];
    let last = "d";
    for (const [nx, ny] of way) { last = nx > x ? "r" : nx < x ? "l" : ny > y ? "d" : "u"; out += last; x = nx; y = ny; }
    out += `${last.toUpperCase()}.`;
    if (last === "l" || last === "r") out += "D.";
  }
  return out || "D...";
}

/* ---------- walking and seeing ---------- */

const SOLID = new Set(["#", "o", "b", "~", "X", "G", "H"]);
const BLIND = new Set(["#", "o", "D", "H"]);
// Gates and floors change, so ask here and not the drawing.
export function tileAt(p, x, y) {
  const k = (p.t[y] && p.t[y][x]) || "#";
  if (k === "1") return p.lever ? "." : "G";
  if (k === "2") return p.lever ? "G" : ".";
  if (k === "G") return lampsLit(p) ? "." : "G";
  if (k === "%" && p.gone.includes(y * p.w + x)) return "~";
  return k;
}
export const lampsLit = (p) => p.lamps > 0 && p.things.filter((o) => o.kind === "torch").every((o) => o.open);
export const solid = (p, x, y) => SOLID.has(tileAt(p, x, y));
// Whoever's hiding doesn't count until they've jumped out.
export const lurkAt = (p, x, y) => p.foes.find((f) => !f.gone && f.state === "lurk" && f.x === x && f.y === y);
export const foeAt = (p, x, y) => p.foes.find((f) => !f.gone && f.state !== "lurk" && ((f.x === x && f.y === y) || (f.go > 0 && f.fx === x && f.fy === y)));
export const thingAt = (p, x, y) => p.things.find((o) => o.x === x && o.y === y);
export const doorAt = (p, x, y) => p.doors.find((d) => d.x === x && d.y === y);

// The tiles somebody can see, from where they stand.
export function seenBy(p, f, less = 0) {
  const out = [];
  if (f.state === "lurk") return out;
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
  const { w: W } = p;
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
      const nc = c + 1 + (tileAt(p, nx, ny) === "%" ? 4 : 0) + (avoid && avoid.has(key(nx, ny)) ? 1.5 : 0) + 0.001 * Math.abs(dx);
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
  if (f.gone || f.state === "alert" || f.state === "lurk") return;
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
  if (f.state === "hunt") {
    // Whoever came in after you. They know you're in here somewhere.
    const way = (route(p, [f.x, f.y], hero, { near: true, foes: false }) || [])[0];
    if (!way || !walk(dirTo(f, way))) f.wait = 20;
    else f.wait = 5;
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
    if (Math.abs(f.x - x) + Math.abs(f.y - y) > (f.state === "lurk" ? 2 : 7)) continue;
    if (f.state === "lurk") f.sight = p.indoor ? 4 : 3;
    f.state = "heard";
    f.path = (route(p, [f.x, f.y], [x, y], { foes: false }) || route(p, [f.x, f.y], [x, y], { foes: false, near: true }) || []).slice(0, 4);
    f.looks = 3;
    f.wait = 14;
    f.pricked = 30;
    n += 1;
  }
  return n;
}

export const ROOMS = { PATROL, WIDE, DARK, CAPTAIN, TREASURE, CALM, BOSS, FIRST, HOME, SIDE, ROOF };
