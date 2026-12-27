/*
  The Long Road to Dawnspire: what a seed deals.

  run.js says which places come in what order, who lives there and who's
  at the end of each. This file says how you get through them: which way
  each place is explored, which rooms, what's hiding, who's standing about
  and what's in the chests. Every system draws from its own stream, so
  changing one never shifts the others.
*/

import { mulberry32, hash } from "./pixels.js?v=k3";
import * as R from "./rooms.js?v=k3";
import { tidy, bare, dress, reachable, OX, OY } from "./castle.js?v=k3";
import { shape } from "./shape.js?v=k3";
import { turnsOf, SIGHT } from "./wardens.js?v=k3";
import { DENS, LIVES } from "./dens.js?v=k3";
import { party, FIGHTS, TORCH_AT, LAST } from "./run.js?v=k3";
import { FOES, isDrawn, lastOne } from "./foes.js?v=k3";
import { CAMPS, PASSING, ODDITIES, EVENTS } from "./events.js?v=k3";
import { only } from "./later.js?v=k3";
import { footing, settle } from "./footing.js?v=k3";

export const stream = (seed, name) => mulberry32(hash(`${seed}/${name}`));

/*
  The first version is a road, not a maze (Ben, Dec 22). Everything that's
  switched off by this is still here and still checked with it off: the
  other ways through a place, gates that want lighting or levers, forks,
  double-length rooms, the hidden places. game-plan/later.md has the list.
*/
export const SIMPLE = true;
const WAYS = { desert: ["dunes", "caravan"], seaside: ["shore", "cliffs"], forest: ["arches", "brambles"], field: ["beam", "barley"], halls: ["great", "candles", "party"], cellars: ["lamps"], dawnspire: ["shadows"] };
// The same map with nothing in the way that has to be worked out first.
function plainer(spec) {
  if (!SIMPLE || !spec.map) return spec;
  const old = spec.map.some((r) => r.includes("K"));
  return { ...spec, cart: undefined, sun: undefined, map: spec.map.map((r) => r.replace(/G/g, old ? ";" : ".").replace(/[*V/\\E]/g, old ? ";" : ".")) };
}

export const PLACES = {
  wick: { name: "Home", line: "" },
  desert: { name: "The Long Sand", line: "It looked shorter on the map." },
  seaside: { name: "The Seaside", line: "Bracing. Everybody says so." },
  forest: { name: "The Muttering Wood", line: "It's only talking about you." },
  field: { name: "The Big Field", line: "You can see the castle from here. It can see you." },
  halls: { name: "Lord Umber's Castle", line: "Somebody's still up. Several somebodies." },
  cellars: { name: "Under Lord Umber's Castle", line: "Where the water goes." },
  dawnspire: { name: "Dawnspire", line: "All the way up." },
  homeward: { name: "The Way Home", line: "The hard part's done. Everybody says so." },
};
const HOURS = [null, "day", "sunset", "night", "deep", "dawn"];
export const HOUR_WORD = { day: "afternoon", sunset: "sunset", night: "night", deep: "midnight", dawn: "nearly dawn" };

export const ODD = {
  market: { name: "Market day", was: "It was market day.", line: "Every town's got one more thing to sell." },
  goose: { name: "The goose is out", was: "The goose was out.", line: "Nobody's saying whose goose." },
  washing: { name: "Washing day", was: "It was washing day.", line: "Sheets on every line. You could hide behind those." },
  asleep: { name: "Everybody's tired", was: "Everybody was tired.", line: "Half of them have nodded off. Shh." },
};

// What the sky's doing in each place. The seed deals one, and never the same
// twice running. What each does in a fight is fight.js's.
export const SKIES = {
  desert: { sun: 5, wind: 4 }, seaside: { rain: 4, "": 3, wind: 2, fog: 1 }, forest: { fog: 4, rain: 4, "": 3, snow: 1 }, field: { rain: 3, wind: 3, "": 3, sun: 2, snow: 1 },
};
export const SKY = { rain: "It's raining. Nobody can hear a thing.", fog: "Fog. You can't see them. They can't see you.", wind: "Windy. When it blows, nobody can see.", snow: "It's snowing. Everybody's cold, them too.", sun: "Not a cloud. Hot." };
// The end of the road, one step after another. Change the order here and nowhere else.
//   top    whoever's at the top, then Becalyn, and the lamp
//   road   the way back, with her behind you
//   her    the last fight, and the way it ends
export const ENDING = ["top", "road", "her"];

const NAMES = {
  dunes: ["The First Dune", "The Dune You've Seen Before", "The Bones of Something", "The Old Riverbed", "The Standing Stones"],
  ruins: ["The Roofs", "Under the Dome", "Washing Street", "The Sunken Tower", "Somebody's Attic"],
  tide: ["The Flat Beach", "Gull Island", "The Rock Pools", "The Ribs", "Three Headlands"],
  caravan: ["The Cart Track", "A Lift to the Edge", "The Long Flat Bit", "Tea at the Bones", "The Turned-Round Sign"],
  highcliffs: ["The First Step", "Gull Street", "The High Path"],
  cliffs: ["The First Step", "Gull Street", "The High Path", "Somebody's Bench", "Pink Steps"],
  treetops: ["The Low Bridge", "The Sagging Bridge", "Four Ways Over", "The Oldest Tree", "Over Their Heads"],
  arches: ["The Fallen Hall", "Moss and Company", "The Gatehouse", "Nobody's Front Room", "The Old Court"],
  shore: ["The Long Beach", "Between Two Seas", "The Shining Bit", "Not Quite an Island", "Where the Boat Stopped"],
  river: ["The Wide Bend", "Two Jetties", "Reed Corner", "The Hill in the River", "Round and Round"],
  brambles: ["The Thicket", "Two Ways Round", "The Hollow Trunk", "Mushroom Street", "The Prickly Bit"],
  chimes: ["The Clearing", "The Same Clearing", "Not That Way", "Moth Light", "Too Many Trees"],
  beam: ["The Stubble", "Haystack Row", "The Scarecrow", "The Long Wall", "Two Carts"],
  barley: ["In the Barley", "The Crooked Path", "The Ring", "The Gate With No Fence", "Something Rustling"],
  candles: ["The Long Hall", "The Library", "The Small Dog Gallery", "Dinner for Forty", "The Blue Room"],
  great: ["The Long Hall", "The Two Stairs", "The Warm Hall", "The Indoor Garden", "Four Hundred Coats"],
  party: ["The Ballroom", "The Birthday", "Under the Long Table", "The Last Dance", "The Cloakroom"],
  lamps: ["Three Cold Lamps", "Barrels: Do Not", "The Crossroads", "Somebody Lives Here", "The Old Drain"],
  levers: ["The Wheel Room", "Green Water", "The Slow Stream", "The Long Drop", "The Knitted Lever"],
  shadows: ["The Stopped Clock", "The Map Room", "The Tree on the Landing"],
  water: ["The Two Islands", "The Broken Pier", "Pot Alley", "Washing Channel", "The Deep Bit"],
};
const QUIET_NAME = { desert: "The Palace in the Lake", seaside: "The Bench", forest: "The Still Pool", field: "The Small Shrine", halls: "The Kitchen", cellars: "Behind the Waterfall", dawnspire: "The Window" };
const WAY_IN = { desert: "well", seaside: "waterfall", forest: "stump", field: "shrine" };

/* ---------- the road ---------- */

// Rows of stops. Where a row has two, you choose at the fork.
export function plan(run) {
  const { seed } = run;
  const legs = run.road.steps.filter((o) => o.step > 0 && built(o.area)).map((o) => ({
    area: o.area, step: o.step, hour: HOURS[o.step], boss: o.boss, way: stream(seed, `rooms/way/${o.area}`).pick(Object.keys(R.ROOMS[o.area])),
  }));
  const rows = [[{ type: "home", area: "wick", way: "wick", name: "The Great Hall", hour: "day", step: 0 }], [{ type: "garden", area: "wick", way: "garden", name: "The Castle Garden", hour: "day", step: 0 }]];
  if (SIMPLE) {
    // Each place is a short road forward: a room or two, the town, another
    // room, and whoever's at the end. One door on, always at the top.
    let sky = null;
    legs.forEach((leg, chapter) => {
      const r = stream(seed, `rooms/${leg.area}`);
      const skies = Object.entries(SKIES[leg.area] || { "": 1 }).filter(([k], _, all) => all.length < 2 || k !== sky);
      let left = stream(seed, `sky/${leg.area}`)() * skies.reduce((n, [, m]) => n + m, 0);
      leg.weather = (skies.find(([, m]) => (left -= m) < 0) || skies[0])[0];
      sky = leg.weather;
      const at = (more) => ({ area: leg.area, way: leg.way, hour: leg.hour, step: leg.step, chapter: chapter + 1, weather: OUT.has(leg.area) ? leg.weather : "", ...more });
      // A different sort of room each time, as far as there are different sorts.
      const sorts = r.shuffle(only("way", WAYS[leg.area], run.level).map((way) => ({ way, left: r.shuffle(R.ROOMS[leg.area][way].map((_, n) => n)), names: r.shuffle(NAMES[way].slice()) })));
      const danger = (n, more = {}) => { const s = sorts[n % sorts.length]; const map = s.left.shift(); s.left.push(map); return at({ type: "danger", way: s.way, map, flip: r() < 0.5, name: s.names[n % s.names.length], ...more }); };
      // The road, then the temple, then whoever's in the innermost room of it, then a camp.
      const temple = R.TEMPLES[leg.area];
      const n = FIGHTS[leg.step] - (temple ? 1 : 0);
      for (let i = 0; i < n; i += 1) rows.push([danger(i, i ? {} : { first: true })]);
      if (leg.step === TORCH_AT) rows.push([at({ type: "cave", name: "The Blue Cave", from: WAY_IN[leg.area] })]);
      const look = OUT.has(leg.area) ? `temple-${leg.area}` : leg.area === "dawnspire" ? "temple-wardens" : "halls";
      if (temple) { const map = r.int(temple.length); rows.push([at({ type: "danger", temple: true, ...(n ? {} : { first: true }), way: "temple", map, flip: r() < 0.5, look, name: R.TEMPLE_NAMES[leg.area][map], weather: "", ...(FIRES[leg.step] ? { fires: FIRES[leg.step] } : {}) })]); }
      rows.push([at({ type: "lair", boss: leg.boss, look, name: FOES[leg.boss].both || FOES[leg.boss].name, weather: leg.boss === "landlord" ? leg.weather : "", ...(leg.step === LAST ? { ending: ENDING[0] } : {}) })]);
      if (leg.step < LAST && R.TOWNS[leg.area]) rows.push([at({ type: "town", name: R.TOWNS[leg.area].name })]);
      leg.ways = sorts.slice(0, n).map((o) => o.way);
    });
    // The way home.
    const last = legs[legs.length - 1];
    if (last && last.step === LAST) for (const what of ENDING.slice(1)) {
      const at = { area: "homeward", way: "homeward", step: LAST, chapter: legs.length + 1, hour: "night", weather: "", ending: what };
      rows.push([what === "road" ? { ...at, type: "homeward", first: true, name: "The Way Home" } : { ...at, type: "lair", boss: lastOne(), name: "The Bare Hill" }]);
    }
  } else legs.forEach((leg) => {
    const r = stream(seed, `rooms/${leg.area}`);
    const pool = r.shuffle(R.ROOMS[leg.area][leg.way].map((_, n) => n));
    const names = r.shuffle(NAMES[leg.way].slice());
    const at = (more) => ({ area: leg.area, way: leg.way, hour: leg.hour, step: leg.step, ...more });
    const maps = R.ROOMS[leg.area][leg.way];
    // The first one's twice as tall, where two of them go together.
    const top = [3, 1, 2, 4].map((n) => pool[n]).find((n) => n !== undefined && n !== pool[0] && tall(maps[pool[0]], maps[n]));
    const long = leg.way !== "chimes" && top !== undefined;
    const room = (n, more = {}) => at({ type: "danger", map: pool[n % pool.length], flip: r() < 0.5, name: names[n % names.length], ...more });
    const town = R.TOWNS[leg.area];
    rows.push([room(0, long ? { first: true, top } : { first: true })]);
    if (FIGHTS[leg.step] > 1) rows.push(r.shuffle([room(1), room(2, { prize: r() < 0.5 ? "chest" : "crowd" })]));
    if (town) rows.push([at({ type: "town", name: town.name })]);
    if (FIGHTS[leg.step] >= 3 && !long) rows.push([room(3)]);
    if (R.QUIET[leg.area]) rows.push([at({ type: "quiet", name: QUIET_NAME[leg.area] })]);
    if (leg.step === TORCH_AT) rows.push([at({ type: "cave", name: "The Blue Cave", from: WAY_IN[leg.area] })]);
    rows.push([at({ type: "lair", boss: leg.boss, name: FOES[leg.boss].both || FOES[leg.boss].name })]);
  });
  rows.forEach((row, y) => row.forEach((s, i) => { s.row = y; s.id = `${y}.${i}`; }));
  // Sunny or spooky, and nothing in between. Spooky places have mist, crooked
  // trees and somebody watching. Everywhere else, the sun's out.
  const eerie = stream(seed, "spooky");
  for (const o of rows.flat()) {
    const toss = eerie() < 0.5;
    o.spooky = !o.temple && !String(o.look).startsWith("temple") && (["cave", "homeward"].includes(o.type) || o.ending === "her" || (o.type === "lair" && o.boss !== "landlord") || (o.area === "cellars" && o.type !== "town") || (o.area === "dawnspire") || (o.type === "danger" && (["brambles", "candles"].includes(o.way) || (toss && ["arches", "treetops", "barley", "lamps"].includes(o.way)))));
    o.hour = o.look === "temple-wardens" ? "gloom" : o.type === "home" || (o.type === "danger" && ["great", "temple"].includes(o.way)) || String(o.look).startsWith("temple") ? "day" : o.area === "homeward" ? "night" : o.type === "town" ? (o.step >= 4 ? "night" : "sunset") : OUT.has(o.area) ? (o.spooky ? "night" : o.weather === "sun" ? "day" : o.step >= 3 ? "sunset" : "day") : o.hour;
  }
  // A well by the road, in most places you're out of doors, and somewhere at the bottom of it.
  const s = stream(seed, "wells");
  const down = s.shuffle(Object.keys(R.WELLS));
  legs.filter((leg) => OUT.has(leg.area)).forEach((leg, i) => {
    const spots = s.shuffle(rows.flat().filter((o) => o.area === leg.area && o.type === "danger" && !o.temple && !NO_WELL.has(o.way)));
    if (spots[0] && (i === 0 || s() < 0.7)) spots[0].well = down[i % down.length];
  });
  // Somebody holy, on about one road in three, once you've had time to need her.
  const h = stream(seed, "holy");
  if (h() < 0.36) { const o = h.pick(rows.flat().filter((q) => q.type === "danger" && !q.temple && q.step >= 2 && q.step <= 4)); if (o) o.holy = true; }
  // One way round in each place, off to one side of the road.
  const b = stream(seed, "byways");
  const kinds = b.shuffle(R.BYWAYS.map((_, n) => n));
  legs.forEach((leg, i) => {
    if (leg.step > 4) return;
    const at = b.shuffle(rows.flat().filter((o) => o.area === leg.area && o.type === "danger" && !o.temple && !o.well && !NO_BYWAY.has(o.way)))[0];
    if (at) { at.byway = kinds[i % kinds.length]; at.side = b() < 0.5 ? "l" : "r"; }
  });
  // On two roads in three somebody big has a room in the castle, and that's where the way round goes.
  const den = stream(seed, "den");
  for (const leg of legs) {
    const who = LIVES[leg.area];
    if (!SIMPLE || !who || !FOES[who] || !isDrawn(who) || den() > DEN) continue;
    const rooms = rows.flat().filter((o) => o.area === leg.area && o.type === "danger" && !o.temple);
    for (const o of rooms) delete o.byway;
    const o = den.pick(rooms);
    if (o) Object.assign(o, { byway: 0, den: who, plan: den.int(DENS[who].maps.length), side: den() < 0.5 ? "l" : "r" });
  }
  // And something odd by the road: one in each place, now and then two.
  const o = stream(seed, "odd/where");
  const deal = o.shuffle(ODDITIES.slice());
  legs.forEach((leg) => {
    const rooms = o.shuffle(rows.flat().filter((q) => q.area === leg.area && q.type === "danger" && !q.temple));
    for (const q of rooms.slice(0, o() < 0.4 ? 2 : 1)) { const n = deal.findIndex((id) => !EVENTS[id].in || EVENTS[id].in.includes(leg.area)); if (n >= 0) [q.odd] = deal.splice(n, 1); }
  });
  return { rows, legs, odd: stream(seed, "rooms/odd").pick(only("odd", Object.keys(ODD), run.level)) };
}

// Once you've got the torch, some temples want their fires lit before the door opens. One idea each.
const FIRES = { 3: "dark", 4: "order" };

const DEN = 0.67;

// Where going round the side would skip the whole point.
const NO_WELL = new Set(["brambles", "chimes", "river", "water", "treetops"]);
const NO_BYWAY = new Set(["ruins", "water", "river", "chimes", "lamps", "levers", "shore"]);

// Two rooms, one on top of the other, as one long one. Nothing that opens
// or shuts can be in both.
const LINKED = /[jklmnGVETU*12]/;
const swapFor = { p: "y", q: "z" };
export function tall(low, high) {
  if (!low || !high || low === high || low.floors || high.floors || low.dark || high.dark || low.map[0].length !== high.map[0].length) return null;
  const [a, b] = [low.map.join(""), high.map.join("")];
  // A door that opens with light can be in one half, as long as the other's got none.
  const lit = [a, b].map((s) => /[GE*]/.test(s));
  if (lit[0] && lit[1]) return null;
  const rest = (s, i) => (lit[i] && !/[TV]/.test(s) ? s.replace(/[GE*]/g, "") : s).replace(/U/g, "");
  if (LINKED.test(rest(a, 0)) || LINKED.test(rest(b, 1))) return null;
  let up = high.map;
  if (/[pq]/.test(a) && /[pq]/.test(b)) { if (/[yz]/.test(a + b)) return null; up = up.map((r) => r.replace(/[pq]/g, (c) => swapFor[c])); }
  if (/[yz]/.test(a) && /[yz]/.test(up.join(""))) return null;
  const n = up.length;
  // Whoever's up there keeps their own round: 3 to 8 become A to F's cousins.
  up = up.map((r) => r.replace(/[3-8]/g, (c) => String.fromCharCode(UP + Number(c))));
  return { ...low, sun: low.sun || high.sun, map: [...up, ...low.map], put: [...(high.put || []), ...(low.put || []).map((o) => ({ ...o, y: o.y + n }))], boats: [...(high.boats || []), ...(low.boats || []).map(([x, y, ...o]) => [x, y + n, ...o])], cart: low.cart ? { ...low.cart, y: low.cart.y + n } : undefined };
}
const UP = 0x2460;
const whose = (k) => (k >= "3" && k <= "8") || (k.charCodeAt(0) >= UP + 3 && k.charCodeAt(0) <= UP + 8);

export const built = (area) => R.BUILT.includes(area);
export const following = (road, stop) => road.rows[stop.row + 1] || [];

/* ---------- one room ---------- */

const TALL = new Set(["throne", "throne-blue", "knight", "fountain", "statue", "armour", ...["red", "blue", "green", "gold", "plum", "shop", "bakes", "charms"].map((k) => `wagon-${k}`), "house", "bakery", "shed", "palace", "wreck", "stall", "cart", "waterfall", "inn"]);
const FLAT = new Set(["banner", "banner-blue", "plate", "window", "steps", "paperbird"]);
const LINKS = "jklmn";
const SPOOKED = new Set(["forest", "field"]);
export const OUT = new Set(["wick", "desert", "seaside", "forest", "field"]);
export const SPOILS = { cards: { icon: "deck" }, coins: { icon: "coin" }, heart: { icon: "heart" }, anvil: { icon: "hammer" }, keep: { icon: "gift" } };

// One floor, from letters to a place things can stand in.
export function* floor(spec, { flip = false, exits = [], look, area, hour, way, rng, id, bend, spooky = false, weather = "" }) {
  const danger = !!NAMES[way] && !(spec.people || []).length;
  // Out of doors, the ruler comes out of it first.
  if (bend && !spec.dark && OUT.has(spec.look || look) && !(danger && way === "chimes" && spec.map[0].length === 15)) spec = shape(spec, bend, { exits: exits.length || 1, road: (spec.look || look) !== "seaside", shift: danger, tidy: danger && !["arches", "shore", "treetops", "barley", "chimes"].includes(way), area: spooky && SPOOKED.has(spec.look || look) ? `spooky-${spec.look || look}` : spec.look || look, dense: way === "beam", most: way === "cliffs" ? 2 : undefined, ...(spec.shape || {}) });
  yield;
  const turn = { l: "r", r: "l", u: "u", d: "d", "/": "\\", "\\": "/" };
  const rows = spec.map.map((r) => (flip ? [...r].reverse().map((c) => (c === "/" || c === "\\" ? turn[c] : c)).join("") : r));
  const iw = rows[0].length;
  const w = iw + 2;
  const h = rows.length + 3;
  const t = Array.from({ length: h }, () => Array(w).fill("#"));
  rows.forEach((r, y) => [...r].forEach((c, x) => { t[y + OY][x + OX] = c; }));
  const wet = (c) => c === "~" || c === "S";
  // Water runs on past the edge, except at home, where it's a pond.
  if (area !== "wick") for (let y = OY; y < h - 1; y += 1) { if (wet(t[y][1])) t[y][0] = t[y][1]; if (wet(t[y][w - 2])) t[y][w - 1] = t[y][w - 2]; }
  for (let x = 0; x < w; x += 1) { if (wet(t[OY][x])) { t[1][x] = t[OY][x]; t[0][x] = t[OY][x]; } if (wet(t[h - 2][x])) t[h - 1][x] = t[h - 2][x]; }
  const X = (x, n = 1) => (flip ? iw - x - n : x) + OX;
  const mid = (w - 1) >> 1;
  const p = {
    id, look: spec.look || look, area, way, hour, spooky: spooky && !["town", "inside"].includes(spec.look), mood: spec.mood || "", name: spec.name, w, h, t, start: [mid, h - 2], stamp: 0, tick: 0,
    weather: OUT.has(spec.look || look) && !spec.dark ? weather : "", dark: !!spec.dark, under: !!spec.dark, wet: !!spec.wet, grown: [], glim: false, beam: null, torchAt: null, foes: [], things: [], people: [], exits: [], links: {}, boats: [], as: {}, gone: [], smashed: [], lever: 0, lamps: 0, opened: false, steps: 0, marks: {}, sun: null, eye: null, tide: null, gust: null,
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
    else if (k === "i") thing("candle", { lit: true });
    else if (k === "f") thing("brazier", { act: "lit" });
    else if (k === "r") thing("tray", { flat: true });
    else if (k === "e") thing("nest");
    else if (k === "d") { // two to a square, and the fourth of them has sat down
      t[y][x] = "."; const l = (p.animals = p.animals || []), n = l.length, two = [["old-lord", "maid"], ["nobleman", "hat-seller"], ["old-knight", "moth-seller"], 0, ["carpenter", "baker"], ["harbourmaster", "net-mender"]][n % 6];
      l.push(!two ? { who: "farmer", x, y, fx: x, fy: y, go: 0, dir: "d", act: "sit" } : { who: two[0], with: two[1], x, y, fx: x, fy: y, go: 0, dir: "r", dance: "rdlu", at: (x * 3 + y) % 4, wait: 20 });
    }
    else if (k === "E") { thing("eye"); p.eye = [x, y]; } else if (k === "/" || k === "\\") thing("mirror", { turn: k });
    else if (k === "*") { p.sun = { x, y, dir: flip ? turn[spec.sun || "d"] : spec.sun || "d", beam: !!spec.sun }; t[y][x] = "."; } else if (LINKS.includes(k)) { p.links[k] = { x, y, name: (spec.links || {})[k] || "ladder", shut: false }; t[y][x] = "L"; } else if (k === "x" || k === "B" || k === "c" || k === "9" || k === "Z" || whose(k)) { (p.marks[k] = p.marks[k] || []).push([x, y]); t[y][x] = k === "9" ? "," : k === "Z" ? ";" : "."; }
  }
  // What the shaping put where, by name.
  for (const [x, y, name] of spec.as || []) p.as[(y + OY) * w + X(x)] = name;
  for (const [who, x, y, dir, role] of spec.people || []) p.people.push({ who, role, x: X(x), y: y + OY, dir: "d", rest: dir ? (flip ? turn[dir] : dir) : "d" });
  if (spec.sand) p.sand = spec.sand.slice();
  if (p.sand) p.links[p.sand[1]].shut = true;
  (spec.boats || []).forEach(([x, y, go, bw = 2]) => p.boats.push({ x: X(x, bw), y: y + OY, w: bw, go: flip ? [...go].map((c) => turn[c] || c).join("") : go, at: 0, wait: rng ? rng.int(30) : 0, fx: 0, fy: 0, move: 0, ...(way === "river" ? { pace: 19 } : {}) }));
  if (t.some((r) => r.includes("S"))) { p.tide = tideOf(p); p.tide.surf = way === "shore"; }
  if (weather === "wind" && OUT.has(p.look) && !p.under && danger) p.gust = { clock: 200 + (rng ? rng.int(200) : 0), state: "still" };
  if (way === "beam" && !p.under && spec.map[0].length > 13) p.beam = { x: 0, dir: 1, clock: 0, wait: 120 };
  if (spec.cart) { const c = spec.cart; p.cart = { x: X(c.x, 2), y: c.y + OY, go: c.go, tea: c.tea, at: 0, state: "ready", move: 0, clock: 0 }; p.cart.fx = p.cart.x; p.cart.fy = p.cart.y; }
  if (way === "candles" || way === "shadows") p.glim = p.things.some((o) => o.name === "candle");
  // The way out is at the top. Among the chimes there are four, and only
  // the ones that lead somewhere ring.
  const chimes = danger && way === "chimes" && spec.map[0].length === 15 && exits.length;
  if (chimes) { const at = rng.shuffle([2, 6, 10, 14]); exits.forEach((to, i) => { p.exits.push({ x: at[i], y: 1, to, shut: false, rings: true }); }); at.slice(exits.length).forEach((x) => p.exits.push({ x, y: 1, to: { name: "Out?" }, shut: false, wrong: true })); p.exits.forEach((e) => { t[1][e.x] = "D"; }); p.chimes = true; p.X = X; return p; }
  const slots = exits.length === 1 ? [mid] : exits.length === 2 ? [3, w - 4] : [];
  exits.forEach((to, i) => { p.exits.push({ x: slots[i], y: 1, to, shut: false }); t[1][slots[i]] = "D"; });
  p.X = X;
  // You can walk where it looks like you can.
  yield* footing(p, { road: !!bend && p.look !== "seaside" && OUT.has(p.look) && !p.dark });
  if (p.tide) { const surf = p.tide.surf; p.tide = tideOf(p); p.tide.surf = surf; }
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

// Who's in this caravan today: a shop, a second one, and somebody by the fire.
function campOf(seed, stop, level) {
  const spec = R.TOWNS[stop.area];
  const who = CAMPS[stop.area];
  const { at } = spec;
  const r = stream(seed, `camp/${stop.area}`);
  const second = r() < 0.5 ? "bakes" : "charms";
  // Half the time it's one of theirs, and half the time it's only somebody passing.
  const roam = stream(seed, "people/passing").shuffle(only("who", PASSING, level));
  const keeper = r.pick(who.two);
  const guest = r() < 0.5 ? r.pick(who.fire.filter((w) => w !== keeper)) : roam[(stop.step - 1) % roam.length];
  return { ...spec, put: spec.put.map((o) => (o.name === "wagon-two" ? { ...o, name: `wagon-${second}` } : { ...o })), people: [[who.shop[0], ...at.keeper, "d", "shop"], [keeper, ...at.second, "d", second], [guest, ...at.by, null]] };
}

// What a crate, a barrel or a pot has in it.
const HOLDERS = { desert: ["pot"], seaside: ["barrel", "crate"], forest: ["crate", "barrel"], field: ["crate", "pot"], halls: ["pot"], cellars: ["barrel", "crate"], dawnspire: ["pot"] };

// A temple room: the same map, with or without fires to light, and now and then in the dark.
function templeOf(stop) {
  const spec = R.TEMPLES[stop.area][stop.map];
  const map = stop.fires ? spec.map : spec.map.map((q) => q.replace(/T/g, "."));
  return { ...spec, look: spec.look || stop.look, map, dark: stop.fires === "dark" };
}

// Everything about one stop: its floors, and who's on them.
// All at once if it's wanted now. roomSlowly hands it over in small pieces,
// so the next room can be got ready while somebody's walking about in this one.
export function room(run, road, stop) { const it = roomSlowly(run, road, stop); let o = it.next(); while (!o.done) o = it.next(); return o.value; }
export function* roomSlowly(run, road, stop) {
  const { seed } = run;
  const rng = stream(seed, `rooms/one/${stop.id}`);
  const next = following(road, stop);
  const base = { look: stop.look || (stop.area === "homeward" ? "field" : stop.area), weather: stop.weather || "", area: stop.area, hour: stop.hour, way: stop.way, rng, id: stop.id, spooky: !!stop.spooky };
  const bend = ["danger", "town", "quiet", "lair", "homeward"].includes(stop.type) ? stream(seed, `shape/${stop.id}`) : null;
  const spec = {
    home: () => R.HALL, garden: () => R.GARDEN, homeward: () => R.HOMEWARD, danger: () => { if (stop.temple) return templeOf(stop); const m = R.ROOMS[stop.area][stop.way]; return plainer((stop.top !== undefined && tall(m[stop.map], m[stop.top])) || m[stop.map]); }, town: () => campOf(seed, stop, run.level), quiet: () => R.QUIET[stop.area],
    cave: () => R.CAVE, lair: () => R.LAIRS[stop.boss] || R.LAIRS.any,
  }[stop.type]();
  const floors = { main: yield* floor(spec, { ...base, bend, flip: !!stop.flip, exits: next.length ? next : [{ end: true, type: "end", name: "The sun's gone down" }] }) };
  const main = floors.main;
  for (const [name, f] of Object.entries(spec.floors || {})) floors[name] = yield* floor(f, { ...base, flip: !!stop.flip });
  // Its fires, and a door that's waiting for them.
  if (stop.fires && main.lamps) {
    main.exits.forEach((e) => { e.shut = true; });
    main.gated = true;
    if (stop.fires === "order") { const all = main.things.filter((o) => o.name === "torch-stand").sort((a, b) => a.x - b.x || a.y - b.y); const n = stream(seed, `fires/${stop.id}`).shuffle(all.map((_, k) => k)); all.forEach((o, k) => { o.nth = n.indexOf(k); }); main.order = n; }
  }
  for (const f of Object.values(floors)) { tidy(f); f.type = stop.type; f.road = stop.type === "home" ? null : road.odd; f.temple = !!stop.temple; f.chapter = stop.chapter; }
  if (stop.type === "cave") main.from = stop.from;
  // The same letter on another floor is the other end of it.
  const all = Object.entries(floors);
  for (const [name, f] of all) for (const [k, l] of Object.entries(f.links)) if (!l.to) { const o = all.find(([n, g]) => n !== name && g.links[k]); l.to = o ? o[0] : null; }

  if (stop.type === "danger") {
    yield; people(main, rng, run, stop); yield;
    for (const [name, f] of all) if (name !== "main") people(f, rng, run, stop, true);
    if (stop.well) yield* dig(floors, stop, stream(seed, `well/${stop.id}`), run, base);
    if (stop.byway !== undefined) yield* goRound(floors, stop, stream(seed, `byways/${stop.id}`), run, base);
  }
  if (stop.type === "cave") { const [a, b] = main.marks[3]; foe(main, a[0], a[1], party(rng, run.road, stop.step).slice(0, 1), "cards", { sight: 3 }).round = roundOf(main, [a, b]); }
  if (stop.type === "lair") { const [x, y] = main.marks.B[0]; foe(main, x, y, [stop.boss], "boss", { boss: true, sight: 2, all: true, ...(stop.ending === "her" ? { seems: "becalyn" } : {}) }); main.exits.forEach((e) => { e.shut = true; }); main.start = [main.start[0], main.start[1]]; }
  if (road.odd === "asleep") for (const f of Object.values(floors)) f.foes.forEach((o, i) => { if (!o.boss && !o.still && o.state === "round" && (i + stop.row) % 2 === 0 && !inTheWay(f, o)) { o.state = "asleep"; } });
  yield;
  if (stop.type === "danger" && road.odd === "washing" && !stop.temple && stop.area !== "dawnspire") sheets(main, rng);
  if (stop.type === "danger" && road.odd === "goose" && !main.animals) { const at = spotFor(main, rng, 1, 1); if (at) main.animals = [{ who: "goose", x: at[0], y: at[1], fx: at[0], fy: at[1], go: 0, dir: "d", wait: 40 }]; }
  if (stop.type === "danger") for (const f of Object.values(floors)) spread(f, stream(seed, `spread/${stop.id}`));
  // The tower's lit, so the Wardens have come out to see you off. One each side, three times.
  if (stop.type === "homeward") for (let y = main.h - 6, n = 0; y > main.h - 18 && n < 3; y -= 1) {
    const mid = main.t[y].indexOf(":"), free = (x) => main.t[y][x] === "." && !main.things.some((o) => o.x <= x && x < o.x + (o.w || 1) && o.y <= y && y < o.y + (o.h || 1));
    const two = [-1, 1].map((d) => [4, 3, 5].map((q) => mid + q * d).find(free));
    if (mid < 0 || two.includes(undefined)) continue;
    two.forEach((x, k) => { main.things.push({ name: "warden", kind: n, side: k ? "l" : "r", x, y, w: 1, h: 1 }); main.t[y][x] = "X"; });
    n += 1; y -= 2;
  }
  // Something odd, lying about. It wasn't there yesterday.
  if (stop.odd) { const at = sideOf(main, stream(seed, `odd/${stop.id}`)); if (at) { main.things.push({ name: "odd", id: stop.odd, pic: EVENTS[stop.odd].pic, x: at[0], y: at[1], w: 1, h: 1 }); main.t[at[1]][at[0]] = "X"; } }
  if (stop.holy) { const at = sideOf(main, stream(seed, `holy/${stop.id}`)); if (at) main.people.push({ who: "lampsister", x: at[0], y: at[1], dir: "d", rest: "d" }); }
  // Now and then, one thing to break open: HP, money, or once in a while a card or an item.
  if (stop.type === "danger") {
    const r = stream(seed, `finds/${stop.id}`);
    if (r() < 0.36) { const at = sideOf(main, r); if (at) { main.things.push({ name: (HOLDERS[stop.area] || ["crate"])[r.int((HOLDERS[stop.area] || ["crate"]).length)], x: at[0], y: at[1], w: 1, h: 1, has: true }); main.t[at[1]][at[0]] = "X"; } }
  }
  // A chest stands on dry sand, not with its feet in the sea.
  if (stop.area === "seaside") for (const o of main.things) if (o.name === "chest") {
    const q = (x) => (main.t[o.y] || [])[x], wet = (x) => q(x) === "S" || q(x) === "~", to = wet(o.x - 1) || wet(o.x - 2) ? 1 : wet(o.x + 1) || wet(o.x + 2) ? -1 : 0;
    if (to && ["w", "."].includes(q(o.x + to)) && [".", "w", ","].includes(q(o.x + to * 2)) && !main.foes.some((f) => onRound(f, o.x + to, o.y))) { main.t[o.y][o.x] = "w"; o.x += to; main.t[o.y][o.x] = "X"; }
  }
  // Whatever the seed did, there's a way through. Anybody asleep across it
  // is woken up, and the goose stays at home.
  yield;
  if (!through(main)) { for (const f of main.foes) if (f.state === "asleep") f.state = "round"; main.animals = main.type === "danger" ? undefined : main.animals; }
  for (const f of Object.values(floors)) { yield; tidy(f); bare(f); yield; dress(f); }
  if (stop.type === "home") for (const o of R.HALL.laid) { main.things.push({ ...o }); const s = o.name.startsWith("table") ? 1 : 0; for (let y = o.y; y < o.y + o.h; y += 1) for (let x = o.x - s; x <= o.x + s; x += 1) main.t[y][x] = "X"; }
  return { stop, floors, at: "main" };
}

// Can you walk from the way in to every way out, round everybody who won't
// budge? Boats, levers, ladders and gates count as open: they are, sooner
// or later (tools/dawnspire-rooms/check.mjs tries those for real).
export const through = (p) => reach(p).ok;
function reach(p) {
  const shut = new Set([...p.foes.filter((f) => !f.gone && f.state === "asleep"), ...p.people].map((o) => `${o.x},${o.y}`));
  const boats = new Set();
  for (const b of p.boats) { let { x, y } = b; const put = () => { for (let i = 0; i < b.w; i += 1) boats.add(`${x + i},${y}`); }; put(); for (const c of b.go) if (c !== ".") { x += { l: -1, r: 1 }[c] || 0; y += { u: -1, d: 1 }[c] || 0; put(); } }
  const seen = new Set([p.start.join()]);
  const edge = [p.start, ...(p.start && Object.values(p.links).map((l) => [l.x, l.y]))];
  edge.forEach((e) => seen.add(e.join()));
  while (edge.length) {
    const [x, y] = edge.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = `${x + dx},${y + dy}`;
      const k = p.t[y + dy] && p.t[y + dy][x + dx];
      if (seen.has(n) || shut.has(n) || k === undefined || (["#", "o", "b", "X", "H", "K"].includes(k) || ((k === "~" || k === "S") && !boats.has(n)))) continue;
      seen.add(n);
      if (k !== "D") edge.push([x + dx, y + dy]);
    }
  }
  return { seen, ok: p.exits.every((e) => e.wrong || seen.has(`${e.x},${e.y}`)) };
}

// Where there's room in the side of the road for a gap two squares high, and what's to be dug out for it.
function gapsIn(p, right) {
  const inner = right ? p.w - 2 : 1;
  const { seen } = reach(p);
  const good = [];
  const digs = new Map();
  for (let y = OY + 1; y < p.h - 2; y += 1) {
    // The edge comes in here and there, so the gap goes on until it's through.
    const dig = [];
    let x2 = inner;
    while (p.t[y][x2] === "#" && dig.length < 4) { dig.push(x2); x2 += right ? -1 : 1; }
    if ([".", ":", ",", ";"].includes(p.t[y][x2]) && seen.has(`${x2},${y}`) && !p.foes.some((f) => onRound(f, x2, y)) && !p.things.some((o) => o.y === y && x2 >= o.x && x2 < o.x + o.w)) { good.push(y); digs.set(y, dig); }
  }
  // Two squares high, like every other way.
  return { two: good.filter((y) => good.includes(y + 1)), digs };
}

// A gap in the side of the road, and another one further up that it comes
// back out of. A den's only got the one: in and out the same way.
function* goRound(floors, stop, rng, run, base) {
  const p = floors.main;
  let right = stop.side === "r";
  let { two, digs } = gapsIn(p, right);
  if (stop.den && !two.length) { right = !right; ({ two, digs } = gapsIn(p, right)); }
  const x = right ? p.w - 1 : 0;
  const low = two.filter((y) => y > p.h * 0.5);
  const high = two.filter((y) => low.length && y < p.h * 0.5 && y < low[0] - 4);
  if (stop.den ? !two.length : !low.length || !high.length) { delete stop.byway; delete stop.den; return; }
  const spec = stop.den ? { ...DENS[stop.den].maps[stop.plan], name: DENS[stop.den].name } : R.BYWAYS[stop.byway];
  const f = yield* floor(spec, { ...base, flip: right, ...(stop.den ? { way: "den", hour: "day", spooky: false } : {}) });
  Object.assign(f, { type: "side", name: spec.name, den: stop.den });
  floors.side = f;
  for (const [k, y] of stop.den ? [["m", rng.pick(two)]] : [["m", rng.pick(low)], ["n", rng.pick(high)]]) {
    const l = f.links[k];
    f.t[l.y][l.x] = ".";
    Object.assign(l, { x: right ? 0 : f.w - 1, name: "gap", to: "main" });
    f.t[l.y][l.x] = "L";
    for (const j of [0, 1]) for (const i of digs.get(y + j)) p.t[y + j][i] = ".";
    link(p, k, x, y, "gap", "side");
    p.links[k].h = 2; p.t[y + 1][x] = "L";
    // And the same the other side of it.
    const d = l.y > f.h - 3 ? -1 : 1;
    f.t[l.y + d][l.x] = "L";
    for (let i = l.x + (right ? 1 : -1), n = 0; n < 3 && f.t[l.y + d][i] !== undefined; i += right ? 1 : -1, n += 1) { if (["#", "o", "b"].includes(f.t[l.y + d][i])) f.t[l.y + d][i] = "."; else if (n) break; }
    if (d < 0) l.y -= 1;
    l.h = 2;
  }
  f.start = [f.links.m.x + (right ? 1 : -1), f.links.m.y];
  people(f, rng, run, stop, true);
  if (stop.den) {
    const [x, y] = f.marks.B[0];
    foe(f, x, y, [stop.den], "boss", { boss: true, den: true, still: true, cone: true, sight: 6, round: rng() < 0.5 ? "D..L..U..R.." : "D..R..U..L..", wait: 34 });
    return;
  }
  if (spec.nap) for (const o of f.foes) if (o.state === "round") o.state = "asleep";
  for (const o of f.people) o.dir = "d";
  for (const c of f.things) if (c.name === "chest") c.holds = "cards";
}

function link(p, k, x, y, name, to) { p.links[k] = { x, y, name, to, shut: false }; p.t[y][x] = "L"; }

export function foe(p, x, y, party, reward, more = {}) {
  const f = { i: p.foes.length, party, lead: party[0], reward, x, y, home: [x, y], fx: x, fy: y, go: 0, dir: "d", face: "d", round: "D...", at: 0, wait: 30, sight: 3, wide: false, state: "round", gone: false, ...more };
  p.foes.push(f);
  return f;
}

function people(p, rng, run, stop, under = false) {
  const spoils = ["cards", ...rng.shuffle(["coins", "heart", "anvil"])]; // never a keepsake, never one card fewer: those are earned
  let n = 0;
  // On a long road, some from the near half and some from the far one.
  const list = Object.keys(p.marks).filter(whose).sort();
  const far = list.filter((k) => k > "9");
  const near = list.filter((k) => k <= "9");
  const most = under ? (SIMPLE ? 3 : 9) : SIMPLE ? ((stop.first && stop.step === 1) || stop.area === "desert" ? 2 : 3) : stop.top === undefined ? (stop.step === 1 && stop.first ? 2 : 9) : [9, 3, 4, 5, 5, 3][stop.step];
  const order = [];
  while (near.length || far.length) { if (near.length) order.push(near.shift()); if (far.length) order.push(far.shift()); }
  for (const k of order) {
    const spots = p.marks[k];
    // The very first room only wants two of them about.
    if (n >= most) continue;
    const f = foe(p, spots[0][0], spots[0][1], party(rng, run.road, stop.step, { temple: !!stop.temple }), spoils[n % spoils.length], { wait: 20 + rng.int(40) });
    n += 1;
    f.round = roundOf(p, spots);
    f.dir = (f.round[0] || "d").toLowerCase().replace(".", "d");
    f.face = f.dir;
    // The Wardens stay where they stand, turn their heads, and see a very long way.
    if (stop.look === "temple-wardens") Object.assign(f, { still: true, cone: true, sight: SIGHT, round: turnsOf(p, f), wait: 34 }, { face: turnsOf(p, f)[0].toLowerCase(), dir: turnsOf(p, f)[0].toLowerCase() });
  }
  for (const [x, y] of p.marks[9] || []) if (rng() < 0.75 && !(SIMPLE && p.foes.length >= 4)) foe(p, x, y, party(rng, run.road, stop.step).slice(0, 1), rng.pick(["anvil", "heart", "coins"]), { state: "lurk", sight: 0 });
  // Fast asleep, on top of something good.
  for (const [x, y] of p.marks.Z || []) foe(p, x, y, party(rng, run.road, stop.step).slice(0, 1), "keep", { state: "asleep", heavy: true });
  for (const [x, y] of p.marks.x || []) foe(p, x, y, ["watcher"], null, { watcher: true, sight: 3, all: true, round: "" });
  for (const c of p.things) if (c.name === "chest" && !c.vault) c.holds = "cards"; // always, and only the humming ones have anything rarer
  // Not one in every room, or you'd be carrying half the cards there are.
  if (!under) { const q = stream(run.seed, `chests/${stop.id}`); p.things = p.things.filter((c) => { if (c.name !== "chest" || c.vault || q() < 0.5) return true; p.t[c.y][c.x] = "."; return false; }); }
}

// How many fires, chests and levers you can stand beside. A barrel once shut somebody in with a fire they couldn't light.
function touch(p) {
  const on = reachable(p, p.start);
  return p.things.filter((o) => ["torch-stand", "chest", "lever"].includes(o.name) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on.has((o.y + b) * p.w + o.x + a))).length;
}

// Up against something at the side, where it's in nobody's way and nothing
// gets narrower than two squares for it.
function sideOf(p, rng) {
  const shut = new Set(["#", "o", "b", "~", "S", "X", "H", "K", undefined]);
  const open = (x, y) => p.t[y] && !shut.has(p.t[y][x]);
  // Every square that's in a block of four you can get to by blocks of four.
  const wide = () => {
    const block = (x, y) => open(x, y) && open(x + 1, y) && open(x, y + 1) && open(x + 1, y + 1);
    const [sx, sy] = p.start;
    const edge = [[0, 0], [-1, 0], [0, -1], [-1, -1]].map(([a, b]) => [sx + a, sy + b]).filter(([x, y]) => block(x, y)).slice(0, 1);
    const seen = new Set(edge.map(([x, y]) => y * p.w + x));
    const on = new Set();
    while (edge.length) {
      const [x, y] = edge.pop();
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) on.add((y + b) * p.w + x + a);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + b) * p.w + x + a; if (!seen.has(k) && block(x + a, y + b)) { seen.add(k); edge.push([x + a, y + b]); } }
    }
    return on;
  };
  const good = [];
  for (let y = 4; y < p.h - 4; y += 1) for (let x = 1; x < p.w - 1; x += 1) {
    if (p.t[y][x] !== "." || !open(x, y + 1)) continue;
    // Not in the surf, and not behind a tree.
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => p.t[y + b][x + a] === "S") || [[0, 1], [-1, 1], [1, 1], [0, 2]].some(([a, b]) => p.t[y + b] && p.t[y + b][x + a] === "o")) continue;
    if (p.way === "cliffs" && p.t.some((r, j) => r.includes("I") && j - y > -4 && j - y < 3)) continue; // not in front of the steps, where it hides them
    if (Math.abs(x - p.start[0]) + Math.abs(y - p.start[1]) < 5 || p.exits.some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 4)) continue;
    if (p.foes.some((f) => onRound(f, x, y) || (f.x === x && f.y === y)) || [...p.people, ...(p.animals || [])].some((o) => Math.abs(o.x - x) + Math.abs(o.y - y) < 2)) continue;
    if (p.things.some((o) => !o.flat && x >= o.x - 1 && x <= o.x + (o.w || 1) && y >= o.y - 1 && y <= o.y + (o.h || 1)) || Object.values(p.links).some((l) => Math.abs(l.x - x) + Math.abs(l.y - y) < 3)
      || p.things.some((o) => o.name === "odd" && Math.abs(o.x - x) < 4 && Math.abs(o.y - y) < 3)) continue; // the big ones need room round them
    good.push([[1, 0], [-1, 0], [0, -1]].every(([a, b]) => open(x + a, y + b)) ? 1 : 0, x, y);
  }
  const all = [];
  while (good.length) all.push(good.splice(0, 3));
  const n = wide().size;
  const near = touch(p);
  // Up against something first, and out in the open if there's nowhere else.
  for (const [, x, y] of rng.shuffle(all).sort((a, b) => a[0] - b[0])) { p.t[y][x] = "X"; const left = wide().size; const ok = left === n - 1 && touch(p) === near; p.t[y][x] = "."; if (ok) return [x, y]; }
  return null;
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
      if (inside ? k !== "." : (j === h && ![".", ","].includes(k)) || k === "X" || k === "L" || k === "H") ok = false;
      if (inside && (p.foes.some((f) => (f.x === x + i && f.y === y + j) || onRound(f, x + i, y + j)) || p.exits.some((e) => Math.abs(e.x - x - i) < 1 && y + j < 3))) ok = false;
    }
    if (ok) good.push([x, y]);
  }
  // Never where it would shut anything off.
  const open = room4(p);
  for (const [x, y] of rng.shuffle(good)) {
    const was = [];
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { was.push([x + i, y + j, p.t[y + j][x + i]]); p.t[y + j][x + i] = "X"; }
    const left = room4(p);
    was.forEach(([a, b, k]) => { p.t[b][a] = k; });
    if (left === open - w * h) return [x, y];
  }
  return null;
}
// How much of a floor you can get to from where you come in.
function room4(p) {
  const seen = new Set([p.start.join()]);
  let edge = [p.start];
  while (edge.length) {
    const next = [];
    for (const [x, y] of edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [nx, ny] = [x + dx, y + dy];
      if ([".", ":", ",", "=", "w", "%", "L", "p", "q", "y", "z", "1", "2", "I", "A", ";"].includes(p.t[ny] && p.t[ny][nx]) && !seen.has(`${nx},${ny}`)) { seen.add(`${nx},${ny}`); next.push([nx, ny]); }
    }
    edge = next;
  }
  return seen.size;
}
// Nobody nods off in a doorway, or anywhere you'd have to step over them.
function inTheWay(p, f) {
  if (p.exits.some((e) => Math.abs(e.x - f.x) + Math.abs(e.y - f.y) < 2)) return true;
  const open = room4(p);
  const was = p.t[f.y][f.x];
  p.t[f.y][f.x] = "X";
  const left = room4(p);
  p.t[f.y][f.x] = was;
  return left !== open - 1;
}
function onRound(f, x, y) {
  let [a, b] = f.home;
  if (a === x && b === y) return true;
  for (const c of f.round) { if (c === "u") b -= 1; else if (c === "d") b += 1; else if (c === "l") a -= 1; else if (c === "r") a += 1; if (a === x && b === y) return true; }
  return false;
}

// Everybody's drawn starting at the left. So each sets off from somewhere else on the round they walk: one at the left, the next at the right, one in the
// middle looking down, and which is which goes by the seed. Not beside a well, or a chest, or you, and not two of them together.
function spread(p, rng) {
  const all = p.foes.filter((f) => !f.boss && !f.still && !f.watcher && f.state === "round" && f.round.length > 8), over = rng() < 0.5, put = p.foes.filter((f) => !all.includes(f)).map((f) => [f.x, f.y]);
  all.forEach((f, i) => {
    const at = []; let [x, y] = f.home, face = "d", ok = true;
    for (let n = 0; n < f.round.length; n += 1) { // where it'd be before each step of its round
      at.push([n, x, y, face]); const c = f.round[n]; if (c === ".") continue; face = c.toLowerCase(); if (c !== face) continue; const [i2, j2] = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[c]; x += i2; y += j2; if (!p.t[y] || "#~SXHobKG".includes(p.t[y][x])) ok = false;
    }
    if (!ok || !at.length) { put.push([f.x, f.y]); return; }
    const want = [over ? 0.86 : 0.14, over ? 0.14 : 0.86, 0.5][i % 3], near = (a, b) => Math.abs(a - x) + Math.abs(b - y);
    let best = null; for (const [n, a, b, d] of at) {
      [x, y] = [a, b]; const c = f.round[n]; if (c !== "." && c === c.toLowerCase() && n % 3) continue; // stood still, for choice
      if (near(...p.start) < 6 || put.some(([q, r]) => near(q, r) < 4)) continue;
      const q = Math.abs(a / (p.w - 1) - want) * 10 + (Object.values(p.links).some((l) => near(l.x, l.y) < 3) ? 6 : 0) + (p.things.some((o) => !o.flat && near(o.x, o.y) < 2) ? 3 : 0) + (i % 3 === 2 && d !== "d" ? 1 : 0) + (c === "." ? 0 : 0.5) + rng() * 0.4;
      if (!best || q < best[0]) best = [q, n, a, b, d];
    }
    if (best) { const [, n, a, b, d] = best; Object.assign(f, { at: n, x: a, y: b, fx: a, fy: b, face: d, dir: d }); }
    put.push([f.x, f.y]);
  });
}

// A well, a rope, and wherever it goes.
function* dig(floors, stop, rng, run, base) {
  const p = floors.main;
  const at = sideOf(p, rng);
  if (!at) { stop.well = null; return; }
  const W = R.WELLS[stop.well];
  const mark = W.map.map((r, y) => [r.indexOf("O"), y]).find(([x]) => x >= 0);
  const f = yield* floor({ ...W, map: W.map.map((r) => r.replace("O", ".")) }, { ...base, look: W.look, area: "well", way: "well", hour: W.hour || base.hour, spooky: false, flip: rng() < 0.5 });
  f.type = "side";
  f.print = !!W.print;
  f.name = W.name;
  floors.well = f;
  link(p, "s", at[0], at[1], "well", "well");
  f.links.s = { ...f.links.j, to: "main" };
  delete f.links.j;
  f.start = [f.links.s.x, f.links.s.y - 1];
  f.t[f.h - 2].fill("#"); // the only way in's the rope
  people(f, rng, run, stop, true);
  for (const c of f.things) if (c.name === "chest") c.holds = "rare";
  // Something odd down there too, and not the one that's up here.
  const id = rng.pick(ODDITIES.filter((o) => o !== stop.odd && !EVENTS[o].in));
  const [x, y] = [f.X(mark[0]), mark[1] + OY];
  if (f.t[y][x] === ".") { f.things.push({ name: "odd", id, pic: EVENTS[id].pic, x, y, w: 1, h: 1 }); f.t[y][x] = "X"; }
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
  const ok = (x, y) => [".", ":", ",", "=", ";", "A"].includes(p.t[y] && p.t[y][x]);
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
