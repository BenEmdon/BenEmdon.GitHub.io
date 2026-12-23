/*
  The Long Road to Dawnspire: what's on the road from the first morning, and
  what turns up later.

  Level 1 is the whole journey: home, three places, the castle, Dawnspire.
  Everything here only ever adds to what a road can hold. Nothing in it
  makes you stronger. Who counts levels is fights.js; who asks is road.js
  and run.js, with open("foe", "echo", level).

  A road's word carries its level and how hard it is, so a friend who types
  it gets the same road whatever they've got themselves: "marble-n4" is
  marble, Normal, level 4.
*/

export const TOP = 20;
// level, what sort of thing, what it is, its name, and what you're told.
export const JOINS = [
  [2, "foe", "woodwolf", "Wood Wolf", "Something in the trees has noticed you're back."],
  [3, "way", "barley", "In the barley", "They've stopped cutting the big field. You can't see over it."],
  [4, "who", "beekeeper", "The beekeeper", "Passing through. Mind the bees."],
  [4, "odd", "rain", "Rain", "Some days it rains, and nobody hears you coming."],
  [5, "area", "desert", "The Long Sand", "There's another way to go. It's mostly sand."],
  [5, "foe", "vulture", "The Vulture", null], [5, "foe", "ogre", "Dune Ogre", null], [5, "foe", "sandgolem", "Sand Golem", null],
  [6, "foe", "snuffer", "Snuffer", "Somebody at the castle's been told to put the candles out."],
  [7, "way", "party", "The party", "There's a party at the castle. You're not invited. Go anyway."],
  [8, "who", "old-knight", "The old knight", "Still looking for his horse. It's behind him."],
  [8, "odd", "fog", "Fog", "Some days you can't see them. They can't see you."],
  [9, "foe", "echo", "Echo", "It says what you say. It hits what you hit."],
  [10, "area", "cellars", "The Cellars", "There's a second door into the castle. It's round the back, and it's wet."],
  [10, "foe", "cavewolf", "Cave Wolf", null], [10, "foe", "boiler", "Boiler Golem", null],
  [11, "who", "osk", "Osk", "He's come to see what all the noise is."],
  [11, "odd", "market", "Market day", "Some days every town's got one more thing to sell."],
];
// Drawn, walked and checked, but switched off since the road was made simple.
// Each wants another look before its level's real.
export const PLANNED = [
  [12, "way", "treetops", "The rope bridges"], [13, "way", "river", "The rafts"], [14, "way", "highcliffs", "The high cliffs, and the gulls"], [15, "way", "tide", "The flat beach, and the tide"],
  [16, "way", "ruins", "The buried roofs"], [17, "way", "levers", "The wheel room, and the water"], [18, "way", "chimes", "The clearing with four ways out"], [19, "place", "secrets", "The hidden places"], [20, "place", "forks", "Two ways on, and you choose"],
];
const AT = new Map(JOINS.map(([n, sort, id]) => [`${sort}/${id}`, n]));
export const levelOf = (sort, id) => AT.get(`${sort}/${id}`) || 1;
// No level at all means everything: that's how the checks and old saves ask.
export const open = (sort, id, level) => level === undefined || level === null || levelOf(sort, id) <= level;
export const only = (sort, list, level) => { const some = list.filter((id) => open(sort, id, level)); return some.length ? some : list; };

export const codeOf = ({ word, mode = "normal", level = TOP }) => `${word}-${mode === "story" ? "s" : "n"}${level}`;
export function readCode(text) {
  const said = String(text || "").trim().toLowerCase();
  const m = said.match(/^(.+)-([ens])(\d{1,2})$/);
  return m ? { word: m[1], mode: m[2] === "n" ? "normal" : "story", level: Math.max(1, Math.min(TOP, Number(m[3]))) } : { word: said };
}
