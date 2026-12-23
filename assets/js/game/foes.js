/*
  The Long Road to Dawnspire: who's on the road.

  Numbers here are for the first stretch of road. How far along you are
  scales them (POWER), so an area can come at any point. `home` is where each
  one lives, and it never turns up anywhere it'd look lost. A turn is written over the enemy's head before it happens.

  Every monster belongs to a family, and a family has one trick:
    gang     hits harder for every friend still standing
    shield   swallows the first hit each turn, whole, until its big swing
    sleeper  asleep for a few turns, or until it's hurt enough
    wolf     swallows 1 energy each turn it isn't hurt; beat it, get it back
    splitter at half HP it's two
    rooted   grows every turn
    flyer    out of reach every other turn
    echo     hits back as hard as your last hit
    bones    gets up again once, unless it was Crush that finished it

  `weak` hurts it double and `tough` by half. One or two of the first, one at
  most of the second, and two and two for the big ones. They come from what it
  looks like it's made of, not from a table. `type` is only what its own hits
  look and sound like.
*/

const hit = (n, more = {}) => ({ hit: n, ...more });
const up = (more = {}) => ({ up: true, ...more });

export const FOES = {
  vulture: { name: "The Vulture", family: "flyer", type: "pierce", weak: ["pierce", "fire"], tough: ["crush"], hp: 26, turns: [up({ name: "circles" }), hit(13, { name: "stoops" })], home: ["desert"] },
  ogre: { name: "Dune Ogre", family: "gang", type: "crush", weak: ["pierce", "dark"], tough: ["crush"], hp: 34, turns: [hit(8), { power: 1, name: "thumps his chest" }, hit(11)], home: ["desert"] },
  crab: { name: "Teapot Crab", family: "shield", type: "ice", weak: ["crush", "lightning"], tough: ["pierce"], hp: 27, turns: [hit(6, { block: 4 }), hit(12, { open: true, name: "pinches" })], home: ["seaside"] },
  sandgolem: { name: "Sand Golem", family: "sleeper", type: "crush", weak: ["crush", "growth"], tough: ["fire"], hp: 44, turns: [hit(14), hit(6, { block: 8 }), hit(12)], home: ["desert"] },
  jelly: { name: "Jelly", family: "splitter", type: "ice", weak: ["pierce", "lightning"], tough: ["crush"], hp: 36, turns: [hit(8, { name: "hugs you" }), hit(4, { times: 2 })], home: ["seaside"] },
  cavewolf: { name: "Cave Wolf", family: "wolf", type: "dark", weak: ["fire", "pierce"], tough: ["dark"], hp: 30, turns: [hit(8), hit(5, { times: 2 })], home: ["cellars"] },
  deadwood: { name: "Deadwood", family: "rooted", type: "growth", weak: ["fire", "dark"], tough: ["growth"], hp: 34, turns: [hit(6), hit(3, { times: 2 })], home: ["forest", "field"] },
  toadstool: { name: "Toadstool", family: "rooted", type: "growth", weak: ["ice", "crush"], tough: ["growth"], hp: 30, turns: [{ burn: 3, name: "says hello" }, hit(8, { hex: "butter" }), hit(6)], home: ["forest", "field"] },
  woodwolf: { name: "Wood Wolf", family: "wolf", type: "dark", weak: ["growth", "pierce"], tough: ["dark"], hp: 34, turns: [hit(9), hit(6, { times: 2 })], home: ["forest", "field"] },
  halberdier: { name: "Halberdier", family: "shield", type: "pierce", weak: ["lightning", "crush"], tough: ["pierce"], hp: 32, turns: [hit(7, { block: 4 }), hit(12, { open: true })], home: ["field", "halls"], staff: true },
  crow: { name: "Storm Crow", family: "flyer", type: "lightning", weak: ["pierce", "ice"], tough: ["lightning"], hp: 28, turns: [up({ shock: 2, name: "goes up" }), hit(6, { times: 2 })], home: ["desert", "seaside", "forest", "field"] },
  torchbearer: { name: "Torchbearer", family: "gang", type: "fire", weak: ["ice", "dark"], tough: ["fire"], hp: 30, turns: [hit(6, { burn: 2 }), { burn: 4, name: "waves it about" }, hit(10)], home: ["halls", "cellars"], staff: true },
  paperwork: { name: "Paperwork", family: "flyer", type: "pierce", weak: ["fire", "pierce"], tough: ["crush"], hp: 26, turns: [up({ junk: 1, name: "files something" }), hit(4, { times: 3, hex: "doubt" })], home: ["halls", "cellars"] },
  snuffer: { name: "Snuffer", family: "wolf", type: "dark", weak: ["lightning", "crush"], tough: ["fire"], hp: 34, turns: [hit(8, { chill: 1 }), hit(13, { hex: "coldfeet" })], home: ["halls", "cellars"] },
  boiler: { name: "Boiler Golem", family: "sleeper", type: "fire", weak: ["ice", "lightning"], tough: ["fire"], hp: 48, turns: [hit(16), hit(7, { all: true, burn: 2 })], home: ["cellars"] },
  skeleton: { name: "Rattlebones", family: "bones", type: "dark", weak: ["crush"], tough: ["pierce"], hp: 24, turns: [hit(7), { block: 5, name: "holds himself together" }, hit(4, { times: 2 })], home: ["desert", "seaside", "forest", "field", "cellars"] },
  echo: { name: "Echo", family: "echo", type: "dark", weak: ["growth", "ice"], tough: ["crush"], hp: 27, turns: [hit(7, { echo: true }), hit(5, { echo: true, hex: "jinx" })], home: ["halls", "cellars"] },

  /* only in the tower */
  longshadow: { name: "Long Shadow", family: "wolf", type: "dark", weak: ["fire", "lightning"], tough: ["dark"], hp: 36, turns: [hit(11, { over: true }), hit(6, { shock: 2 }), hit(6, { times: 2, hex: "jinx" })], home: ["dawnspire"] },
  nightwatch: { name: "Night Watch", family: "shield", type: "pierce", weak: ["crush", "dark"], tough: ["pierce"], hp: 34, turns: [hit(7, { ward: 4 }), hit(13, { open: true })], home: ["dawnspire"], staff: true },
  lampmoths: { name: "Lamp Moths", family: "flyer", type: "fire", weak: ["dark", "ice"], tough: ["fire"], hp: 28, turns: [up({ burn: 4, name: "go up" }), hit(3, { times: 4 })], home: ["dawnspire"] },

  /* the big ones. HP is given whole; hits still scale. */
  landlord: {
    name: "The Landlord", place: "seaside", type: "ice", weak: ["crush", "lightning"], tough: ["pierce", "ice"], boss: true, hp: 140,
    turns: [{ deposit: true, name: "takes a deposit" }, hit(12), { block: 12, indoors: true, name: "goes indoors" }, hit(5, { times: 3 }), hit(15)],
    rage: [{ charge: 24, name: "draws up a final notice" }, hit(24, { all: true, ult: true, name: "Rent Day" }), hit(5, { times: 3 }), { power: 1, name: "puts the rent up" }, hit(14)],
  },
  tangle: {
    name: "The Tangle", type: "growth", weak: ["fire", "pierce"], tough: ["growth", "crush"], boss: true, hp: 118, tie: true,
    turns: [hit(9), { block: 9, thorns: 1, name: "tightens" }, hit(4, { times: 3 }), hit(11)],
    rage: [{ charge: 26, quarters: true, name: "draws every root in" }, hit(26, { all: true, ult: true, name: "The Whole Wood" }), hit(4, { times: 3 }), { heal: 8, name: "grows over the hole" }, hit(12)],
  },
  captain: {
    name: "The Captain", type: "pierce", weak: ["ice", "dark"], tough: ["pierce", "crush"], boss: true, hp: 96, drill: true, staff: true,
    turns: [hit(9, { block: 6 }), hit(12), { call: "halberdier", name: "shouts for a guard" }, hit(5, { times: 3 })],
    rage: [{ count: 1, block: 6, name: "raises the great sword" }, hit(28, { over: true, ult: true, name: "Thirty Years of Service" }), hit(10, { block: 6 }), hit(5, { times: 3 })],
  },
  undertow: {
    name: "The Undertow", type: "ice", weak: ["lightning", "growth"], tough: ["ice", "fire"], boss: true, hp: 110, tide: true,
    turns: [hit(10, { all: true }), { chill: 2, block: 8, name: "goes quiet" }, hit(14), hit(5, { times: 3 })],
    rage: [hit(10, { hex: "heavyheart" }), hit(5, { times: 3 }), { chill: 2, heal: 6, name: "goes quiet" }, hit(12)],
    flood: hit(9, { times: 2, all: true, ult: true, name: "High Tide" }),
  },
  umber: {
    name: "Lord Umber", type: "dark", weak: ["lightning", "growth"], tough: ["fire", "dark"], boss: true, hp: 250, eats: true,
    turns: [hit(8), hit(4, { times: 3 }), { block: 10, burn: 3, name: "does up a button" }, hit(12)],
    rage: [hit(9), hit(4, { times: 3 }), { charge: 50, name: "breathes in" }, hit(24, { all: true, ult: true, name: "Lights Out" }), hit(11, { hex: "heavyheart" })],
    coat: true,
  },
  pondman: {
    name: "The Pond Man", type: null, weak: ["growth"], tough: [], boss: true, hp: 140, gentle: true,
    turns: [hit(8, { all: true, name: "has a look at you" }), hit(11, { all: true, name: "leans in" }), hit(4, { times: 4, all: true, name: "shakes off the rain" }), hit(19, { all: true, name: "turns round" }), hit(24, { all: true, name: "lies down" })],
  },
  shade: { name: "Leftover", family: "wolf", type: "dark", weak: ["fire", "lightning"], tough: ["dark"], hp: 12, turns: [hit(4), hit(2, { times: 2 })], home: [] },
};
for (const [id, f] of Object.entries(FOES)) f.id = id;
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
