/*
  Lamplight Keep: who's in the castle.

  A turn is one of these, and it's written over the enemy's head before
  it happens: a hit (n, sometimes several, sometimes on everybody, or
  straight past your allies), block, burn, chill, shock, power, a bruise
  for your deck, or a call for help.
*/

const hit = (n, more = {}) => ({ hit: n, ...more });

export const FOES = {
  /* the grounds */
  mudlump: { name: "Flowerbed", type: "root", hp: 30, area: 0, turns: [hit(6), { block: 7, name: "settles in" }, hit(8)], note: "It was planted there. Now it goes where it likes." },
  branch: { name: "Deadwood", type: "root", hp: 38, area: 0, turns: [hit(3, { times: 2 }), { power: 2, name: "creaks" }, hit(4, { times: 2 })], note: "Last year's hedge, and still upset about it." },
  moths: { name: "Moths", type: "fire", hp: 24, area: 0, turns: [hit(2, { times: 3 }), { burn: 3, name: "shed sparks" }, hit(3, { times: 3 })], note: "They ate a candle once and never got over it." },
  looseend: { name: "Loose End", type: "storm", hp: 29, area: 0, turns: [{ shock: 2, name: "crackles" }, hit(7), hit(5, { block: 4 })], note: "Off somebody's best jumper. Very static." },
  gate: { name: "Gate Guard", type: "steel", hp: 35, area: 0, turns: [hit(5, { block: 5 }), hit(9)], note: "Guards the gate. You didn't use the gate.", human: true },
  puddle: { name: "Birdbath", type: "frost", hp: 31, area: 0, turns: [{ chill: 2, name: "drips on you" }, hit(8), hit(6, { chill: 1 })], note: "No bird has ever been seen to leave." },
  tangle: { name: "The Tangle", type: "root", hp: 96, area: 0, boss: true, turns: [hit(10), { block: 10, thorns: 1, name: "tightens" }, hit(4, { times: 3 }), { call: "mudlump", name: "pulls something up" }, hit(14)], note: "The head gardener's masterpiece. He retired the same day." },

  /* the halls */
  pike: { name: "Halberdier", type: "steel", hp: 50, area: 1, turns: [hit(8, { block: 5 }), hit(13), { power: 2, name: "stands up straight" }], note: "Twelve feet of pole and no idea what's at the end of it.", human: true },
  archer: { name: "Crossbowman", type: "storm", hp: 39, area: 1, turns: [{ block: 5, shock: 2, name: "winds it up" }, hit(14, { over: true })], note: "His bolts are the other sort of bolts.", human: true },
  torchy: { name: "Torchbearer", type: "fire", hp: 45, area: 1, turns: [hit(7, { burn: 2 }), hit(10), { burn: 4, name: "waves it about" }], note: "Afraid of the dark. Took the obvious job.", human: true },
  hound: { name: "Guard Dog", type: "root", hp: 36, area: 1, turns: [hit(5, { times: 2 }), { ward: 5, name: "barks for everyone" }, hit(6, { times: 2 })], note: "Would rather be your dog, but it's a contract." },
  papers: { name: "Paperwork", type: "storm", hp: 42, area: 1, turns: [{ junk: 2, name: "files something" }, hit(4, { times: 3 }), hit(9)], note: "Signed in triplicate by people who've all left." },
  blank: { name: "Blank Page", type: "frost", hp: 48, area: 1, turns: [{ chill: 3, name: "stares back" }, hit(11), { block: 9, name: "stays blank" }, hit(8, { chill: 1 })], note: "It isn't waiting for anything. That's the awful part." },
  captain: { name: "The Captain", type: "steel", hp: 138, area: 1, boss: true, human: true, turns: [hit(9, { block: 8 }), { call: "pike", name: "shouts for a guard" }, hit(16), { power: 3, ward: 8, name: "inspects the troops" }, hit(6, { times: 3 })], note: "Has never lost a guest. That's his word for it." },

  /* the cellars */
  eel: { name: "Cellar Eel", type: "storm", hp: 66, area: 2, turns: [hit(7, { shock: 2 }), hit(5, { times: 3 }), { block: 10, name: "slides under" }], note: "Came up the drain in spring and liked the wine." },
  bellows: { name: "Diving Bell", type: "steel", hp: 82, area: 2, turns: [{ block: 12, name: "closes the hatch" }, hit(17), hit(9, { all: true })], note: "Nobody's in it. Nobody's been in it for years." },
  echo: { name: "Echo", type: "frost", hp: 63, area: 2, turns: [hit(6, { times: 2 }), { chill: 2, junk: 1, name: "repeats you" }, hit(6, { times: 3 })], note: "Says whatever you said, slightly worse." },
  snuffer: { name: "Snuffer", type: "frost", hp: 73, area: 2, turns: [hit(10, { chill: 2 }), { block: 8, power: 2, name: "straightens its hat" }, hit(14)], note: "Put out every light down here, one night at a time." },
  cask: { name: "Hot Cask", type: "fire", hp: 69, area: 2, turns: [{ burn: 4, name: "leaks" }, hit(8, { all: true }), hit(13, { burn: 2 })], note: "Mulled wine, from before the castle had a chimney." },
  turnip: { name: "Something Turnip", type: "root", hp: 76, area: 2, turns: [hit(11), { heal: 9, thorns: 2, name: "grows back" }, hit(7, { times: 2 })], note: "Was a turnip. Is now something, comma, turnip." },
  undertow: { name: "The Undertow", type: "frost", hp: 205, area: 2, boss: true, turns: [hit(8, { all: true }), { chill: 3, block: 12, name: "goes quiet" }, hit(20), hit(7, { times: 3 }), { call: "eel", name: "gives something back" }], note: "Everything the castle ever poured away, and it remembers." },

  /* the tower */
  leaning: { name: "Long Shadow", type: "storm", hp: 92, area: 3, turns: [hit(15, { over: true }), { shock: 3, name: "leans closer" }, hit(8, { times: 2 })], note: "Belongs to somebody much shorter." },
  watch: { name: "Night Watch", type: "steel", hp: 100, area: 3, turns: [hit(12, { block: 8 }), { ward: 10, name: "locks shields" }, hit(19)], note: "Nine o'clock and all's well. Ten o'clock and all's you.", human: true },
  lampmoths: { name: "Lamp Moths", type: "fire", hp: 78, area: 3, turns: [hit(4, { times: 4 }), { burn: 5, name: "pour out of the lamp" }, hit(5, { times: 3 })], note: "They were here for the lamp. Nobody told them it went out." },
  ivy: { name: "Tower Ivy", type: "root", hp: 96, area: 3, turns: [{ thorns: 3, block: 8, name: "climbs" }, hit(16), hit(6, { times: 3 })], note: "It'll have the whole tower by spring. It has plans for the hall." },
  draught: { name: "The Draught", type: "frost", hp: 85, area: 3, turns: [hit(9, { all: true, chill: 1 }), { chill: 3, name: "gets under the door" }, hit(17)], note: "Every castle has one. This one has teeth." },
  umber: { name: "Lord Umber", type: "fire", hp: 330, area: 3, boss: true, turns: [
    hit(14), { block: 12, burn: 3, type: "frost", name: "changes his coat" },
    hit(9, { all: true, chill: 1 }), hit(18, { type: "storm" }),
    { power: 2, shock: 2, name: "holds the lamp close" }, hit(7, { times: 3, type: "steel" }),
    { call: "watch", block: 10, name: "rings for the watch" }, hit(22, { type: "root" }),
    { heal: 14, thorns: 2, name: "breathes in" }, hit(10, { times: 2, type: "fire" }),
  ], note: "Swallowed the tower lamp so that nobody would see where she was." },
};

export const FOE_IDS = Object.keys(FOES);
export const AREAS = [
  { id: "grounds", name: "The Castle Grounds", line: "Hedges first. Everybody forgets to guard the hedges.", boss: "tangle", foes: ["mudlump", "branch", "moths", "looseend", "gate", "puddle"] },
  { id: "halls", name: "The Halls", line: "Red carpet, polished boots, no whispering.", boss: "captain", foes: ["pike", "archer", "torchy", "hound", "papers", "blank"] },
  { id: "cellars", name: "The Cellars", line: "Under the kitchens, where the castle keeps what it's sorry about.", boss: "undertow", foes: ["eel", "bellows", "echo", "snuffer", "cask", "turnip"] },
  { id: "tower", name: "The Tower", line: "Three hundred steps. She's at the top of them.", boss: "umber", foes: ["leaning", "watch", "lampmoths", "ivy", "draught"] },
];

// Who turns up together. Smaller each when there are more of them.
export function makeParty(rng, area, size) {
  const pool = AREAS[area].foes;
  const out = [];
  while (out.length < size) {
    const id = rng.pick(pool);
    if (size > 1 && out.includes(id) && rng() < 0.7) continue;
    out.push(id);
  }
  return out;
}
export const SHRINK = [1, 1, 0.68, 0.52]; // HP by how many came
