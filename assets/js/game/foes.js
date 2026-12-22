/*
  Lamplight Keep: who's in the castle.

  A turn is one of these, and it's written over the enemy's head before
  it happens: a hit (n, sometimes several, sometimes on everybody, or
  straight past your summons), block, burn, chill, shock, power, a bruise
  for your deck, a curse if the hit gets through, or a call for help.

  The first things on the road have no type at all. After that they have
  one, and by the cellars most of them have two.

  A boss has two halves. At half HP it changes, and from then on every so
  often it gathers itself for one enormous thing. Hurt it enough while
  it's gathering and the enormous thing only comes out half as big.
*/

const hit = (n, more = {}) => ({ hit: n, ...more });

export const FOES = {
  /* the long sand */
  prickle: { name: "Prickle", types: ["plain"], hp: 28, area: 1, from: 0, turns: [hit(6), { thorns: 2, block: 5, name: "bristles" }, hit(9)], note: "Offered a hug once, in 1580. Still waiting for the thank-you note." },
  vulture: { name: "The Vulture", types: ["plain"], hp: 25, area: 1, from: 0, turns: [{ shock: 2, name: "looks at its watch" }, hit(4, { times: 2 }), hit(10, { name: "stoops" })], note: "Has been following you since before you set off. Very optimistic bird." },
  devil: { name: "Dust Devil", types: ["fire"], hp: 30, area: 1, from: 1, turns: [hit(3, { times: 3 }), { burn: 3, name: "gets in your boots" }, hit(9)], note: "Not a real devil. It's only the dust that's upset." },

  /* the seaside */
  gull: { name: "The Gull", types: ["plain"], hp: 28, area: 2, from: 0, turns: [hit(5, { steal: 8, name: "has your chips" }), { power: 2, name: "screams" }, hit(4, { times: 3 })], note: "Those were somebody's chips. Now they're a lifestyle." },
  crab: { name: "Teapot Crab", types: ["plain"], hp: 32, area: 2, from: 0, turns: [hit(8), { block: 11, name: "puts the lid on" }, hit(5, { times: 2 })], note: "Between shells. Don't mention the shell." },
  jelly: { name: "Jelly", types: ["storm"], hp: 31, area: 2, from: 1, turns: [{ shock: 3, name: "trails about" }, hit(8), hit(4, { times: 2, shock: 1 })], note: "No brain, no bones, no plans. Doing very well." },
  bucketed: { name: "Sandcastle", types: ["stone"], hp: 37, area: 2, from: 1, turns: [{ block: 9, name: "pats itself down" }, hit(11), hit(7, { block: 4 })], note: "First prize, under-sixes. It has never got over it." },
  landlord: {
    name: "The Landlord", types: ["stone"], hp: 104, area: 2, boss: true,
    turns: [hit(10), { block: 11, name: "goes indoors" }, hit(4, { times: 3 }), hit(9, { steal: 12, name: "collects" }), hit(14)],
    rage: [{ charge: 24, block: 6, name: "draws up a final notice" }, hit(28, { all: true, ult: true, name: "Rent Day" }), hit(5, { times: 3 }), { power: 2, name: "puts the rent up" }, hit(13)],
    note: "Owns the beach. Says so on a sign, which he also owns.",
  },

  /* the wood */
  moths: { name: "Moths", types: ["plain"], hp: 36, area: 3, from: 0, turns: [hit(3, { times: 3 }), { shock: 3, name: "get in your eyes" }, hit(3, { times: 4 })], note: "They ate a candle once and never got over it." },
  branch: { name: "Deadwood", types: ["root"], hp: 43, area: 3, from: 0, turns: [hit(5, { times: 2 }), { power: 2, name: "creaks" }, hit(6, { times: 2 })], note: "Last year's tree, and still upset about it." },
  toadstool: { name: "Toadstool", types: ["shadow"], hp: 38, area: 3, from: 0, turns: [{ burn: 3, chill: 1, name: "puffs" }, hit(10), hit(7, { hex: "butter" })], note: "The spots are a warning. The face is also a warning." },
  looseend: { name: "Loose End", types: ["storm"], hp: 37, area: 3, from: 1, turns: [{ shock: 3, name: "crackles" }, hit(11), hit(8, { block: 6 })], note: "Off somebody's best jumper. Very static." },
  tangle: {
    name: "The Tangle", types: ["root"], hp: 126, area: 3, boss: true,
    turns: [hit(11), { block: 11, thorns: 1, name: "tightens" }, hit(5, { times: 3 }), { call: "toadstool", name: "pulls something up" }, hit(15)],
    rage: [{ charge: 28, name: "draws every root in" }, hit(31, { all: true, ult: true, name: "The Whole Wood" }), hit(5, { times: 3 }), { heal: 8, thorns: 1, name: "grows over the hole" }, hit(15)],
    note: "It was one rose. Somebody was unkind to it.",
  },

  /* the big field */
  goose: { name: "The Goose", types: ["plain"], hp: 43, area: 4, from: 0, turns: [hit(6, { times: 2, name: "pecks" }), { power: 3, name: "honks" }, hit(12, { name: "runs at you" })], note: "Technically a guard. It takes the work very personally." },
  gate: { name: "Gate Guard", types: ["steel"], hp: 48, area: 4, from: 0, turns: [hit(8, { block: 7 }), hit(15)], note: "Guards the gate. There isn't a fence.", human: true },
  mudlump: { name: "Flowerbed", types: ["root"], hp: 47, area: 4, from: 0, turns: [hit(10), { block: 10, name: "settles in" }, hit(14)], note: "It was planted there. Now it goes where it likes." },
  puddle: { name: "Birdbath", types: ["frost"], hp: 46, area: 4, from: 0, turns: [{ chill: 2, block: 7, name: "drips on you" }, hit(12), hit(9, { chill: 1 })], note: "No bird has ever been seen to leave." },
  scarecrow: { name: "The Scarecrow", types: ["shadow"], hp: 50, area: 4, from: 1, turns: [hit(13), { chill: 2, power: 2, name: "waves" }, hit(9, { times: 2, hex: "coldfeet" })], note: "The crow is a friend. The crow is his only friend." },

  /* the halls */
  hound: { name: "Guard Dog", types: ["plain"], hp: 46, area: 5, from: 0, turns: [hit(7, { times: 2 }), { ward: 7, name: "barks for everyone" }, hit(8, { times: 2 })], note: "Would rather be your dog, but it's a contract." },
  pike: { name: "Halberdier", types: ["steel"], hp: 56, area: 5, from: 0, turns: [hit(10, { block: 7 }), hit(16), { power: 3, name: "stands up straight" }], note: "Twelve feet of pole and no idea what's at the end of it.", human: true },
  archer: { name: "Crossbowman", types: ["storm"], hp: 44, area: 5, from: 0, turns: [{ block: 6, shock: 3, name: "winds it up" }, hit(18, { over: true })], note: "His bolts are the other sort of bolts.", human: true },
  torchy: { name: "Torchbearer", types: ["fire"], hp: 50, area: 5, from: 0, turns: [hit(9, { burn: 2 }), hit(13), { burn: 5, name: "waves it about" }], note: "Afraid of the dark. Took the obvious job.", human: true },
  papers: { name: "Paperwork", types: ["light"], hp: 48, area: 5, from: 1, turns: [{ junk: 2, name: "files something" }, hit(5, { times: 3 }), hit(12, { hex: "doubt" })], note: "Signed in triplicate by people who've all left." },
  blank: { name: "Blank Page", types: ["frost"], hp: 53, area: 5, from: 1, turns: [{ chill: 3, name: "stares back" }, hit(14), { block: 11, name: "stays blank" }, hit(10, { chill: 2 })], note: "It isn't waiting for anything. That's the awful part." },
  captain: {
    name: "The Captain", types: ["steel"], hp: 142, area: 5, boss: true, human: true,
    turns: [hit(11, { block: 9 }), { call: "pike", name: "shouts for a guard" }, hit(19), { power: 3, ward: 9, name: "inspects the troops" }, hit(8, { times: 3 })],
    rage: [{ charge: 34, block: 10, name: "raises the great sword" }, hit(40, { over: true, ult: true, name: "Thirty Years of Service" }), hit(12, { block: 10 }), hit(8, { times: 3 }), { power: 2, name: "takes his hat off" }],
    note: "Has never lost a guest. That's his word for it.",
  },

  /* the cellars */
  eel: { name: "Cellar Eel", types: ["storm", "frost"], hp: 74, area: 6, from: 0, turns: [hit(10, { shock: 2 }), hit(7, { times: 3 }), { block: 13, name: "slides under" }], note: "Came up the drain in spring and liked the wine." },
  bellows: { name: "Diving Bell", types: ["steel", "stone"], hp: 88, area: 6, from: 0, turns: [{ block: 15, name: "closes the hatch" }, hit(22), hit(12, { all: true })], note: "Nobody's in it. Nobody's been in it for years." },
  cask: { name: "Hot Cask", types: ["fire", "root"], hp: 78, area: 6, from: 0, turns: [{ burn: 5, name: "leaks" }, hit(11, { all: true }), hit(16, { burn: 2 })], note: "Mulled wine, from before the castle had a chimney." },
  turnip: { name: "Something Turnip", types: ["root", "stone"], hp: 84, area: 6, from: 0, turns: [hit(14), { heal: 10, thorns: 2, name: "grows back" }, hit(9, { times: 2 })], note: "Was a turnip. Is now something, comma, turnip." },
  echo: { name: "Echo", types: ["shadow", "light"], hp: 70, area: 6, from: 1, turns: [hit(8, { times: 2 }), { chill: 2, junk: 1, name: "repeats you" }, hit(8, { times: 3, hex: "jinx" })], note: "Says whatever you said, slightly worse." },
  snuffer: { name: "Snuffer", types: ["shadow", "frost"], hp: 80, area: 6, from: 1, turns: [hit(13, { chill: 2 }), { block: 9, power: 3, name: "straightens its hat" }, hit(18, { hex: "coldfeet" })], note: "Put out every light down here, one night at a time." },
  undertow: {
    name: "The Undertow", types: ["frost", "shadow"], hp: 245, area: 6, boss: true,
    turns: [hit(11, { all: true }), { chill: 3, block: 14, name: "goes quiet" }, hit(25), hit(9, { times: 3 }), { call: "eel", name: "gives something back" }],
    rage: [{ charge: 48, name: "drinks the whole room" }, hit(16, { times: 3, all: true, ult: true, name: "High Tide" }), hit(24, { hex: "heavyheart" }), { chill: 3, heal: 12, name: "goes quiet" }, hit(10, { times: 3 })],
    note: "Everything the castle ever poured away, and it remembers.",
  },

  /* the tower */
  leaning: { name: "Long Shadow", types: ["shadow", "storm"], hp: 98, area: 7, from: 0, turns: [hit(19, { over: true }), { shock: 4, name: "leans closer" }, hit(11, { times: 2, hex: "doubt" })], note: "Belongs to somebody much shorter." },
  watch: { name: "Night Watch", types: ["steel", "light"], hp: 106, area: 7, from: 0, turns: [hit(16, { block: 10 }), { ward: 12, name: "locks shields" }, hit(25)], note: "Nine o'clock and all's well. Ten o'clock and all's you.", human: true },
  lampmoths: { name: "Lamp Moths", types: ["fire", "light"], hp: 84, area: 7, from: 0, turns: [hit(6, { times: 4 }), { burn: 6, name: "pour out of the lamp" }, hit(8, { times: 3 })], note: "They were here for the lamp. Nobody told them it went out." },
  ivy: { name: "Tower Ivy", types: ["root", "stone"], hp: 104, area: 7, from: 0, turns: [{ thorns: 3, block: 10, name: "climbs" }, hit(21), hit(8, { times: 3 })], note: "It'll have the whole tower by spring. It has plans for the hall." },
  draught: { name: "The Draught", types: ["frost", "storm"], hp: 92, area: 7, from: 0, turns: [hit(12, { all: true, chill: 1 }), { chill: 3, name: "gets under the door" }, hit(22)], note: "Every castle has one. This one has teeth." },
  umber: {
    name: "Lord Umber", types: ["shadow", "fire"], hp: 350, area: 7, boss: true,
    turns: [
      hit(18), { block: 14, burn: 4, type: "frost", name: "changes his coat" },
      hit(12, { all: true, chill: 1 }), hit(23, { type: "storm" }),
      { power: 2, shock: 3, name: "holds the lamp close" }, hit(9, { times: 3, type: "steel" }),
      { call: "watch", block: 12, name: "rings for the watch" }, hit(26, { type: "root" }),
    ],
    rage: [
      { charge: 60, type: "fire", name: "opens his coat" }, hit(54, { all: true, ult: true, name: "Lights Out" }),
      hit(12, { times: 2, type: "frost", chill: 2 }), hit(24, { type: "storm", hex: "jinx" }),
      { heal: 16, thorns: 2, type: "stone", name: "breathes in" }, hit(10, { times: 3, type: "steel" }),
    ],
    note: "Swallowed the tower lamp so that nobody would see where she was.",
  },
};
for (const f of Object.values(FOES)) f.type = f.types[0] === "plain" ? null : f.types[0];

export const FOE_IDS = Object.keys(FOES);
// tier: how far in it counts as, for coins and cards. tune: what plays.
export const AREAS = [
  { id: "kingdom", name: "The Kingdom of Wick", line: "Home. It's all right, really.", tier: 0, foes: [] },
  { id: "desert", name: "The Long Sand", line: "It was a shortcut on the map.", tier: 0, first: true, foes: ["prickle", "vulture", "devil"] },
  { id: "seaside", name: "The Seaside", line: "Bracing. Everybody keeps saying so.", tier: 0.3, boss: "landlord", foes: ["gull", "crab", "jelly", "bucketed"] },
  { id: "forest", name: "The Muttering Wood", line: "It's only talking about you.", tier: 0.7, boss: "tangle", foes: ["moths", "branch", "toadstool", "looseend"] },
  { id: "field", name: "The Big Field", line: "You can see the castle from here. It can see you.", tier: 1, foes: ["goose", "gate", "mudlump", "puddle", "scarecrow"] },
  { id: "halls", name: "The Halls", line: "Red carpet, polished boots, no whispering.", tier: 1.4, indoor: true, boss: "captain", foes: ["hound", "pike", "archer", "torchy", "papers", "blank"] },
  { id: "cellars", name: "The Cellars", line: "Under the kitchens, where the castle keeps what it's sorry about.", tier: 2.2, indoor: true, boss: "undertow", foes: ["eel", "bellows", "cask", "turnip", "echo", "snuffer"] },
  { id: "tower", name: "The Tower", line: "Three hundred steps. She's at the top of them.", tier: 3, indoor: true, boss: "umber", foes: ["leaning", "watch", "lampmoths", "ivy", "draught"] },
];

// Who turns up together. Smaller each when there are more of them.
export function makeParty(rng, area, size, row = 9) {
  const pool = AREAS[area].foes.filter((id) => FOES[id].from <= row);
  const out = [];
  while (out.length < size && pool.length) {
    const id = rng.pick(pool);
    if (size > 1 && out.includes(id) && rng() < 0.7) continue;
    out.push(id);
  }
  return out;
}
export const SHRINK = [1, 1, 0.68, 0.52]; // HP by how many came
