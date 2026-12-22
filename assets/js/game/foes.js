/*
  The Long Road to Dawnspire: who's on the road.

  Numbers here are for the first stretch of road. How far along you are
  scales them (POWER), so any monster can turn up in any area the seed
  puts it in. A turn is written over the enemy's head before it happens.

  Every monster belongs to a family, and a family has one trick:
    gang     hits harder for every friend still standing
    shield   swallows the first hit each turn, whole, until its big swing
    sleeper  asleep for a few turns, or until it's hurt enough
    wolf     swallows 1 energy each turn it isn't hurt; beat it, get it back
    splitter at half HP it's two
    rooted   grows every turn
    flyer    out of reach every other turn
    echo     hits back as hard as your last hit
  In the castle and after it, monsters come with a second type as well.
*/

const hit = (n, more = {}) => ({ hit: n, ...more });
const up = (more = {}) => ({ up: true, ...more });

export const FOES = {
  vulture: { name: "The Vulture", family: "flyer", types: ["plain"], late: "storm", hp: 26, turns: [up({ name: "circles" }), hit(13, { name: "stoops" })], home: ["desert", "seaside"] },
  ogre: { name: "Dune Ogre", family: "gang", types: ["plain"], late: "fire", hp: 34, turns: [hit(8), { power: 1, name: "thumps his chest" }, hit(11)], home: ["desert", "forest", "field", "halls"] },
  crab: { name: "Teapot Crab", family: "shield", types: ["plain"], late: "stone", hp: 27, turns: [hit(6, { block: 4 }), hit(12, { open: true, name: "pinches" })], home: ["seaside", "cellars"] },
  sandgolem: { name: "Sand Golem", family: "sleeper", types: ["stone"], late: "root", hp: 44, turns: [hit(14), hit(6, { block: 8 }), hit(12)], home: ["desert", "seaside"] },
  jelly: { name: "Jelly", family: "splitter", types: ["frost"], late: "storm", hp: 36, turns: [hit(8, { name: "hugs you" }), hit(4, { times: 2 })], home: ["seaside", "cellars"] },
  cavewolf: { name: "Cave Wolf", family: "wolf", types: ["shadow"], late: "frost", hp: 30, turns: [hit(8), hit(5, { times: 2 })], home: ["desert", "seaside", "cellars"] },
  deadwood: { name: "Deadwood", family: "rooted", types: ["root"], late: "shadow", hp: 34, turns: [hit(6), hit(3, { times: 2 })], home: ["forest", "field"] },
  toadstool: { name: "Toadstool", family: "rooted", types: ["root"], late: "shadow", hp: 30, turns: [{ burn: 3, name: "says hello" }, hit(8, { hex: "butter" }), hit(6)], home: ["forest", "cellars", "field"] },
  woodwolf: { name: "Wood Wolf", family: "wolf", types: ["shadow"], late: "root", hp: 34, turns: [hit(9), hit(6, { times: 2 })], home: ["forest", "field"] },
  halberdier: { name: "Halberdier", family: "shield", types: ["stone"], late: "light", hp: 34, turns: [hit(8, { block: 5 }), hit(14, { open: true })], home: ["field", "halls"], staff: true },
  crow: { name: "Storm Crow", family: "flyer", types: ["storm"], late: "shadow", hp: 28, turns: [up({ shock: 2, name: "goes up" }), hit(6, { times: 2 })], home: ["desert", "seaside", "forest", "field"] },
  torchbearer: { name: "Torchbearer", family: "gang", types: ["fire"], late: "light", hp: 30, turns: [hit(6, { burn: 2 }), { burn: 4, name: "waves it about" }, hit(10)], home: ["desert", "halls", "field"], staff: true },
  paperwork: { name: "Paperwork", family: "flyer", types: ["light"], late: "frost", hp: 26, turns: [up({ junk: 1, name: "files something" }), hit(4, { times: 3, hex: "doubt" })], home: ["halls"] },
  snuffer: { name: "Snuffer", family: "wolf", types: ["shadow"], late: "frost", hp: 34, turns: [hit(8, { chill: 1 }), hit(13, { hex: "coldfeet" })], home: ["halls", "cellars"] },
  boiler: { name: "Boiler Golem", family: "sleeper", types: ["stone"], late: "storm", hp: 48, turns: [hit(16), hit(7, { all: true, burn: 2 })], home: ["cellars", "halls"] },
  echo: { name: "Echo", family: "echo", types: ["shadow"], late: "light", hp: 27, turns: [hit(7, { echo: true }), hit(5, { echo: true, hex: "jinx" })], home: ["halls", "cellars"] },

  /* only in the tower */
  longshadow: { name: "Long Shadow", family: "wolf", types: ["shadow", "storm"], hp: 36, turns: [hit(11, { over: true }), hit(6, { shock: 2 }), hit(6, { times: 2, hex: "jinx" })], home: ["dawnspire"] },
  nightwatch: { name: "Night Watch", family: "shield", types: ["stone", "light"], hp: 36, turns: [hit(8, { ward: 4 }), hit(15, { open: true })], home: ["dawnspire"], staff: true },
  lampmoths: { name: "Lamp Moths", family: "flyer", types: ["fire", "light"], hp: 28, turns: [up({ burn: 4, name: "go up" }), hit(3, { times: 4 })], home: ["dawnspire"] },

  /* the big ones. HP is given whole; hits still scale. */
  landlord: {
    name: "The Landlord", types: ["stone"], boss: true, hp: 112,
    turns: [{ deposit: true, name: "takes a deposit" }, hit(10), { block: 12, indoors: true, name: "goes indoors" }, hit(4, { times: 3 }), hit(12)],
    rage: [{ charge: 24, name: "draws up a final notice" }, hit(24, { all: true, ult: true, name: "Rent Day" }), hit(4, { times: 3 }), { power: 1, name: "puts the rent up" }, hit(12)],
  },
  tangle: {
    name: "The Tangle", types: ["root"], boss: true, hp: 118, tie: true,
    turns: [hit(9), { block: 9, thorns: 1, name: "tightens" }, hit(4, { times: 3 }), hit(12)],
    rage: [{ charge: 28, quarters: true, name: "draws every root in" }, hit(26, { all: true, ult: true, name: "The Whole Wood" }), hit(4, { times: 3 }), { heal: 8, name: "grows over the hole" }, hit(12)],
  },
  captain: {
    name: "The Captain", types: ["stone", "light"], boss: true, hp: 112, drill: true, staff: true,
    turns: [hit(9, { block: 6 }), hit(13), { call: "halberdier", name: "shouts for a guard" }, hit(5, { times: 3 })],
    rage: [{ count: 1, block: 6, name: "raises the great sword" }, hit(28, { over: true, ult: true, name: "Thirty Years of Service" }), hit(10, { block: 6 }), hit(5, { times: 3 })],
  },
  undertow: {
    name: "The Undertow", types: ["frost", "shadow"], boss: true, hp: 112, tide: true,
    turns: [hit(8, { all: true }), { chill: 2, block: 8, name: "goes quiet" }, hit(13), hit(4, { times: 3 })],
    rage: [hit(9, { hex: "heavyheart" }), hit(5, { times: 3 }), { chill: 2, heal: 8, name: "goes quiet" }, hit(13)],
    flood: hit(11, { times: 2, all: true, ult: true, name: "High Tide" }),
  },
  umber: {
    name: "Lord Umber", types: ["shadow", "fire"], boss: true, hp: 250, eats: true,
    turns: [hit(8), hit(4, { times: 3 }), { block: 10, burn: 3, name: "does up a button" }, hit(12)],
    rage: [hit(9), hit(4, { times: 3 }), { charge: 50, name: "breathes in" }, hit(24, { all: true, ult: true, name: "Lights Out" }), hit(11, { hex: "heavyheart" })],
    coat: true,
  },
  pondman: {
    name: "The Pond Man", types: ["plain"], boss: true, hp: 140, gentle: true,
    turns: [hit(8, { all: true, name: "has a look at you" }), hit(11, { all: true, name: "leans in" }), hit(4, { times: 4, all: true, name: "shakes off the rain" }), hit(19, { all: true, name: "turns round" }), hit(24, { all: true, name: "lies down" })],
  },
  shade: { name: "Leftover", family: "wolf", types: ["shadow"], hp: 12, turns: [hit(4), hit(2, { times: 2 })], home: [] },
};
for (const f of Object.values(FOES)) f.type = f.types[0] === "plain" ? null : f.types[0];
export const FOE_IDS = Object.keys(FOES);
export const WALKERS = FOE_IDS.filter((id) => !FOES[id].boss && FOES[id].home.length && !FOES[id].home.includes("dawnspire"));
// Who can be waiting at the end of each area.
export const ENDS = {
  desert: ["landlord", "captain"], seaside: ["landlord", "undertow"], forest: ["tangle", "undertow"], field: ["tangle", "captain"],
  halls: ["captain", "undertow"], cellars: ["captain", "undertow"],
};

// How much bigger everything is, by stop and not by area, since the areas
// come in any order. 1 to 3 are the road, 4 the castle, 5 Dawnspire.
export const POWER = {
  hp: [1, 1, 1.3, 1.65, 2.1, 2.6],
  hit: [1, 1.05, 1.28, 1.5, 1.8, 2.1],
  boss: [1, 0.9, 1.25, 1.65, 2.1, 1],
};

export const AREAS = {
  wick: { name: "Wick" }, desert: { name: "The Long Sand" }, seaside: { name: "The Seaside" }, forest: { name: "The Muttering Wood" },
  field: { name: "The Big Field" }, halls: { name: "The Halls" }, cellars: { name: "The Cellars" }, dawnspire: { name: "Dawnspire" },
};
export const SHRINK = [1, 1, 0.68, 0.52]; // HP by how many came

// The old map code still asks for this by name. The new one uses party() in run.js.
export const makeParty = (rng, _area, n) => Array.from({ length: Math.max(1, n) }, () => rng.pick(WALKERS));
