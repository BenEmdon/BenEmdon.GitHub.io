/*
  The Long Road to Dawnspire: every room, as data.

  A room is rows of letters, one a tile. It comes in at the bottom and
  goes out at the top. What the seed changes (which room, which way
  round, who's in it, what they carry) is road.js's business, and how
  any of it looks is the art's.

    . open ground    : path    , somewhere to hide    # solid edge
    o tall thing (blocks the view)    b low thing     ~ water, or a drop
    = boards or a bridge    % a floor that goes once you've crossed it
    w wet sand: sea at high tide      S the sea the tide comes from
    3 to 8 somebody's round, between the same numbers   9 somebody hiding
    C chest   U a chest that hums   T a dead torch stand
    G a gate. It opens when every stand is lit, or the sun hits the eye
    V a lever: every 1 opens and every 2 shuts, or back again
    x the watcher   B whoever owns the place   c somewhere a cat would sit
    j k l m n   a ladder, a well, a hole. The same letter on another
                floor of the same room is the other end of it
    / \\ a mirror, turned by hand   * sun through a hole   E the eye

  put:    [name, x, y, w, h, more] things, by the tiles they stand on
  people: [who, x, y, facing]
  links:  what the letters above look like
*/

import { LATER, QUIET2, LAIRS2 } from "./rooms2.js?v=k3";
import { THIRD } from "./rooms3.js?v=k3";

const P = (name, x, y, w = 1, h = 1, more = {}) => ({ name, x, y, w, h, ...more });

/* ---------- home ---------- */

export const HOME = {
  look: "inside", mood: "Early sun through one window onto a set table, a made bed and a satchel on a chair. Nothing is happening and it's lovely.",
  map: [
    "ooo....",
    ".......",
    ".......",
    "...b...",
    ".......",
    "...:...",
  ],
  put: [P("bed", 5, 0, 2, 2), P("table", 3, 3, 1, 1), P("window", 1, 0, 1, 1, { flat: true })],
};

// Everything else at home you can walk into. at: the step outside, on WICK.
export const INSIDES = {
  hers: { at: [12, 20], name: "Her Room", look: "inside", mood: "The princess's room in town. Boots by the door, a bed nobody's slept in for nine days, and drafts of a letter.", map: [
    "oo.....o",
    "........",
    "........",
    ".b......",
    "........",
    "....:...",
  ], put: [P("bed", 5, 0, 2, 2), P("window", 3, 0, 1, 1, { flat: true }), P("paperbird", 6, 3, 1, 1, { flat: true })] },
  forge: { at: [12, 14], name: "The Shed", look: "inside", mood: "One room, one fire, and three things hanging on the wall.", map: [
    "b.......",
    "........",
    "........",
    "........",
    ".......b",
    "....:...",
  ], put: [P("hearth", 4, 0, 3, 1)], people: [["smith", 3, 2]] },
  palace: { at: [11, 7], name: "The Palace", look: "halls", mood: "A tall quiet hall with a fountain running in the middle of it and four hundred people asleep upstairs.", map: [
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    ".......:.......",
  ], put: [
    P("throne", 6, 0, 2, 1), P("banner-blue", 3, 0, 1, 1, { flat: true }), P("banner-blue", 10, 0, 1, 1, { flat: true }), P("hearth", 12, 0, 3, 1), P("statue", 0, 0, 2, 1),
    P("fountain", 5, 5, 4, 2), P("armour", 0, 4), P("armour", 14, 4), P("armour", 0, 8), P("armour", 14, 8), P("statue", 0, 12, 2, 1), P("statue", 13, 12, 2, 1),
    P("odd", 11, 9, 1, 1, { id: "cupboard", pic: "urn" }),
  ] },
};

export const WICK = {
  look: "wick", mood: "A small town with blue roofs at sunrise, a round pond, long grass, and one green hill sitting right behind the houses.",
  map: [
    "...............",
    "...............",
    "...............",
    ".o.............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...~~~.........",
    "..~~~~~........",
    ".~~~~~~......,,",
    "..~~~~~......,,",
    "..~~~~........,",
    "...~~..........",
    "...............",
    ",,.............",
    ",,o............",
    ".,.............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "...............",
    "............,,.",
    "...........,,o.",
    "...............",
    "...............",
    "...............",
    "...............",
  ],
  put: [
    P("house", 3, 27, 3, 2, { mine: true }),
    P("stall", 1, 22, 2, 1, { bread: true }), P("house", 11, 18, 3, 2, { hers: true, tone: 1 }), P("plate", 11, 20, 1, 1, { flat: true }),
    P("shed", 12, 12, 2, 2), P("gatehouse", 10, 5, 3, 2, { palace: true }), P("lamp", 9, 23, 1, 1, { town: "wick", nest: true }),
  ],
  people: [["baker", 4, 23], ["queen", 10, 8], ["pip", 10, 1]],
  shape: { shift: false, start: [4, 30], hand: true },
};

/* ---------- the desert ---------- */

// Open dunes: dash while the gust hides you.
const DUNES = [
  { mood: "One smooth dune with a dead tree on it and long afternoon shadows.", map: [
    "3.........3",
    ".,...o...,.",
    ".....x.....",
    "..##...##..",
    "..#C...,#..",
    "4.##...##.4",
    "....,......",
    ".o.......o.",
    ".,...5...,.",
    "...........",
    "5....:....,",
    ".....:.....",
  ] },
  { mood: "The bones of something enormous, half out of the sand, with the wind going through them.", map: [
    "...........",
    "3.o.o.o.o.3",
    "...........",
    ",..x....C..",
    "..o.o.o.o..",
    "4.........4",
    ".,.......,.",
    "...o.b.o...",
    "5.........5",
    ".,..o.o..,.",
    ".....:.....",
    ".....:.....",
  ] },
  { mood: "A dry riverbed with a plank over it, and one palm that's doing its best.", map: [
    "3...,.,...3",
    ".....o.....",
    "...........",
    "~~~==~~~==~",
    "~~~==~~~==~",
    "4....x....4",
    ".,b.....b,.",
    ".....#.....",
    "5...#C#...5",
    "...........",
    ".,...:...,.",
    ".....:.....",
  ] },
  { mood: "Three dunes like steps, each a little paler than the last.", map: [
    "...........",
    ".####.####.",
    "3....,....3",
    "...........",
    "####.x.####",
    ".C........,",
    ".o...,...o.",
    "4.........4",
    "..###.###..",
    ".,.......,.",
    ".....:.....",
    ".....:.....",
  ] },
  { mood: "A big flat of sand with a ring of standing stones, very quiet between gusts.", map: [
    "3...............3",
    "....o.......o....",
    ".,.............,.",
    "......o.,.o......",
    "4.......x.......4",
    "......o...o......",
    ".,....,...,....,.",
    "...##.......##...",
    "...#C.......U#...",
    "...##.......##...",
    "5...............5",
    ".,..o...,...o..,.",
    "........:........",
    "........:........",
  ] },
];

// Buried ruins: only the roofs show. Every gust digs out one way down
// and buries the other.
const RUINS = [
  { mood: "Two stone roofs sticking out of the sand below a cliff. Under them, cool rooms with sun falling through the holes.", map: [
    "3.........3",
    "....,......",
    "..k...o....",
    ".........,.",
    "###########",
    "...........",
    ".o.......,.",
    "4....x....4",
    "..j.....l..",
    "...........",
    ".,...:...o.",
    ".....:.....",
  ], links: { j: "roof", l: "roof", k: "roof" }, sand: ["j", "l"],
    floors: { below: { look: "ruins", dark: 1, map: [
      "#########",
      "#k..,..C#",
      "#.##.##.#",
      "#3.....3#",
      "#.##,##.#",
      "#.#.*.#.#",
      "#j#...#l#",
      "#...,...#",
      "#########",
    ], links: { j: "ladder", l: "ladder", k: "ladder" } } } },
  { mood: "A dome with a hole in it, and a stone eye down below that's been waiting for the sun.", map: [
    "3.........3",
    "....,k.....",
    ".,.......,.",
    "###########",
    "..o.....o..",
    "4....x....4",
    ".,.......,.",
    "..j.....l..",
    "...........",
    ".....:.....",
    ".....:.....",
  ], links: { j: "roof", l: "roof", k: "roof" }, sand: ["j", "l"],
    floors: { below: { look: "ruins", dark: 1, sun: "d", map: [
      "###########",
      "#C..#k#...#",
      "#...#G#.*.#",
      "#.,.....,.#",
      "#..E..../.#",
      "#.,.....,.#",
      "#3.......3#",
      "#.###.###.#",
      "#j#.....#l#",
      "#....,....#",
      "###########",
    ], links: { j: "ladder", l: "ladder", k: "ladder" } } } },
  { mood: "A street of rooftops. Somebody's left washing out on one of them, about a thousand years ago.", map: [
    ".....,.....",
    "3.m.....k.3",
    "...........",
    "#####.#####",
    "#####C#####",
    "###########",
    "4....x....4",
    ".,b.....b,.",
    "..j..o..l..",
    "...........",
    ".....:.....",
    ".....:.....",
  ], links: { j: "roof", l: "roof", k: "roof", m: "roof" }, sand: ["j", "l"],
    floors: { below: { look: "ruins", dark: 1, map: [
      "###########",
      "#m..,#,..k#",
      "#.##.#.##.#",
      "#.3......3#",
      "#.#.#*#.#.#",
      "#,#.....#,#",
      "#.4.....4.#",
      "#j#.o.o.#l#",
      "#....,....#",
      "###########",
    ], links: { j: "ladder", l: "ladder", k: "ladder", m: "ladder" } } } },
  { mood: "A tower that sank up to its top window, with a swing still tied to it.", map: [
    "3.........3",
    ".k...,.....",
    ".......o...",
    "###########",
    ".,.......,.",
    "4....x....4",
    "...o...o...",
    ".l.......j.",
    "...........",
    ".,...:...,.",
    ".....:.....",
  ], links: { j: "roof", l: "roof", k: "roof" }, sand: ["l", "j"],
    floors: { below: { look: "ruins", dark: 1, sun: "r", map: [
      "###########",
      "#k#C....E.#",
      "#G#.##.#..#",
      "#.........#",
      "#.,.o.o.,.#",
      "#*....../.#",
      "#.,.....,.#",
      "#3.......3#",
      "#l###.###j#",
      "#....,....#",
      "###########",
    ], links: { j: "ladder", l: "ladder", k: "ladder" } } } },
];

/* ---------- the seaside ---------- */

// Low tide: run out for it and get back before the water does.
const TIDE = [
  { mood: "Pink rocks running out into a flat, shining beach.", map: [
    "3....3.wwwwSS",
    ".,.....wwwwSS",
    "..o....wwwwwS",
    "######wwwwwwS",
    "######wwwCwwS",
    "######wwwwwwS",
    "..o....wwwwwS",
    ".,..4..wwwwSS",
    "........wwwSS",
    "..b..4..wwwSS",
    ".....:..,wwSS",
    ".....:...wwSS",
  ] },
  { mood: "A little island with a chest on it and one very smug gull.", map: [
    "SSwww......3.",
    "Swwww..,.....",
    "Swwwww...o...",
    "Swwwwwww#####",
    "SwCwwwww#####",
    "Swwwwwww#####",
    "Swwwww......4",
    "SSwwww..o....",
    "SSwww......,.",
    "SSwww..3.b...",
    "SSww,..:.....",
    "SSww...:....4",
  ] },
  { mood: "Rock pools with a crab in each, and a wide wet shine between two headlands.", map: [
    "...3.....3...",
    ".,....o....,.",
    ".............",
    "####wwwww####",
    "####wwwwwwSSS",
    "####wwwwwwwSS",
    "####wwwwwwCSS",
    "####wwwwwwSSS",
    ".4..wwwww..4.",
    ".,....b....,.",
    "...o.....o...",
    "......:......",
    "......:......",
  ] },
  { mood: "The ribs of an old boat in the sand, and the sea a long way out.", map: [
    "3...........3",
    "..,..o.o..,..",
    "wwwwwwwwwwwww",
    "wwwwwwwwwwwww",
    "wwbwwwwwwwbww",
    "SwwwwwCwwwwwS",
    "SwwwwwwwwwwwS",
    "wwwwwwwwwwwww",
    "4....,.,....4",
    "..o.......o..",
    ".,....:....,.",
    "......:......",
  ] },
  { mood: "A long bay with three headlands. You can see the whole way across, and so can everybody else.", map: [
    "3.......3..wwwwSS",
    "..,.o......wwwwSS",
    "###########wwwwwS",
    "###########wwwwwS",
    "SSwwww...,...wwSS",
    "SSwwwww..o....wSS",
    "SwwwCwwwww...4.SS",
    "SSwwwww..o....wSS",
    "SSwwww...,...wwSS",
    "###########wwwwwS",
    "###########wwUwwS",
    "4......5...wwwwSS",
    ".,..o......wwwwSS",
    ".......5...,wwwSS",
    "........:...wwwSS",
    "........:....wwSS",
  ] },
];

// High water: no beach today. Step from boat to boat.
// boats: [x, y, how it goes, w]. One letter a beat, "." waits.
const WATER = [
  { mood: "Two green islands in flat bright water, and boats going about their day.", map: [
    ".....3...3...",
    ".o.........,.",
    ".............",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "~~~~~.C.~~~~~",
    "~~~~~,o,~~~~~",
    "~~~~~...~~~~~",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "4...........4",
    ".,..o...o..,.",
    "......:......",
    "......:......",
  ], boats: [[2, 9, "uuuuuu..dddddd.."], [9, 3, "dddddd..uuuuuu.."], [5, 9, "u...d..."]] },
  { mood: "A broken pier with the middle gone, and a rowing boat somebody forgot to tie up.", map: [
    "3...........3",
    "..,...==..,..",
    "~~~~~~==~~~~~",
    "~~~~~~==~~~~~",
    "~~~~~~~~~~~~~",
    "~C.~~~~~~~..~",
    "~..~~~~~~~..~",
    "~~~~~~==~~~~~",
    "~~~~~~==~~~~~",
    "4.....==....4",
    ".,..o...o..,.",
    "......:......",
    "......:......",
  ], boats: [[6, 6, "uu..dd.."], [4, 7, "..uul...rdd"]] },
  { mood: "Lobster pots on every post, and mist sitting on the water.", map: [
    "..3.......3..",
    ".,....o....,.",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "~~..~~~~~..~~",
    "~~,b~~~~~b,~~",
    "~~..~~~~~C.~~",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "..4.......4..",
    ".o..,...,..o.",
    "......:......",
    "......:......",
  ], boats: [[2, 8, "u..d.."], [4, 5, "rrr..lll.."], [9, 7, "d..u.."], [9, 2, "d..u.."], [2, 3, "u..d.."]] },
  { mood: "The whole village's washing hung between two masts, over deep green water.", map: [
    "3...........3",
    ".,.C.....o.,.",
    ".............",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "...~~~~~~~...",
    ".,.~~~~~~~.,.",
    "...~~~~~~~...",
    "...~~~~~~~...",
    "4..~~~~~~~..4",
    ".............",
    ".o....:....o.",
    "......:......",
  ], boats: [[3, 8, "rrrrr..lllll.."], [0, 5, "uu..dd.."], [11, 3, "dd..uu.."], [3, 4, "rrrrr...lllll..."]] },
];

/* ---------- quiet places ---------- */

export const QUIET = {
  ...QUIET2,
  desert: { mood: "An orange palace standing in a still, perfectly round lake with not a ripple on it. Four small round pools sit along one side.", map: [
    ".............",
    ".o.........o.",
    "...~.~.~.~...",
    "..~~~~~~~~~..",
    ".~~~~~~~~~~~.",
    ".~~~~~~~~~~~.",
    ".~~~~~~~~~~~.",
    ".~~~~...~~~..",
    "..~~~~==~~~..",
    "...~~~==~~...",
    "......==.....",
    ".............",
    "......:......",
    "......:......",
  ], put: [P("palace", 4, 4, 5, 3), P("steps", 6, 7, 3, 2, { sit: true, flat: true })], sit: [7, 8], people: [["owl", 4, 10]] },
  seaside: { mood: "A bench on top of pink cliffs, the whole sea going gold, and a round pool with four small ones where the rain collects.", map: [
    ".............",
    ".,.......o...",
    ".............",
    ".~.~.~.~.....",
    ".~~~~~~~.....",
    "..~~~~~~...,.",
    "..~~~~~......",
    "...~~~.......",
    ".............",
    ".............",
    ".............",
    ".o....:......",
    "......:......",
  ], put: [P("bench", 9, 6, 2, 1, { sit: true })], sit: [9, 7], people: [["owl", 11, 8]] },
};

/* ---------- the caravans ---------- */

export { TOWNS } from "./camps.js?v=k3";
export { WELLS } from "./wells.js?v=k3";

/* ---------- the blue cave, and whoever's at the end ---------- */

// The torch is the first thing you come to. After that it's yours, and the
// way out wants three cold fires lit with it.
export const CAVE = {
  look: "cave", dark: 1, mood: "A cave where everything is blue, still water and tall wet stones, one warm light, and three fires that have gone out.",
  map: [
    "######..#####",
    "######GG#####",
    "#T....:....,#",
    "#.,.......,.#",
    "~~~~~~==~~~~~",
    "~~~~~~==~~~~~",
    ".,.......,..T",
    "3...........3",
    ".o..,...,..o.",
    "~~~==~~~~==~~",
    "~~~==~~~~==~~",
    ".,.........,.",
    "T.o...t...o..",
    ".............",
    "......:......",
    "......:......",
  ],
};

export const LAIRS = {
  ...LAIRS2,
  // Always by the sea, whichever road it's on: the tide on both sides, and his ship lying in the edge of it.
  landlord: { look: "seaside", mood: "A shipwreck on its side in the shallows with curtains in the portholes, a doormat, and a very large crab.", map: [
    "~~~~....:....~~~~",
    "~~~.....:.....~~~",
    "~~.............~~",
    "~~.............~~",
    "~~.............~~",
    "~~......B......~~",
    "~.,...........,.~",
    "~...............~",
    "~~.............~~",
    "~~.............~~",
    "~~,...........,~~",
    "~~~.....:.....~~~",
    "~~~~....:....~~~~",
  ], put: [P("wreck", 0, 1, 5, 4)] },
  any: { mood: "A wide clear place with four tall stones and one very large somebody in the middle of it.", map: [
    "......:......",
    "......:......",
    "..o.......o..",
    ".............",
    "......B......",
    ".............",
    ".,.........,.",
    ".............",
    "..o.......o..",
    ".............",
    "......:......",
    "......:......",
  ] },
};

/* ---------- down there: side trips ---------- */

// A paper bird on the ground says there's one of these.
// Little ways round, off the side of the road. In low, out higher up, so
// you've always got further on. Drawn as if they're off to the left.
//   m the way in (bottom)   n the way out (top)
export const BYWAYS = [
  { name: "The Long Way Round", mood: "Somebody's asleep across a chest, with one arm round it.", nap: "3", map: [
    "o...,...n",
    "...o.....",
    "..,...o..",
    ".....3...",
    ".o...C.,.",
    "..,......",
    "o.....o..",
    "...o,....",
    ".,......m",
    "o...,....",
  ] },
  { name: "A Bad Idea", mood: "A hollow with a chest in it that's humming to itself.", map: [
    "..o....,n",
    ".........",
    ".,.o.o...",
    "...U.....",
    "...o.o.,.",
    ".3.....3.",
    "..,......",
    "o....o...",
    "...,....m",
    ".o...,...",
  ] },
  { name: "Somebody's Pitch", mood: "A stall set up where nobody walks, by somebody who's thought about that and disagrees.", put: [P("stall", 2, 3, 2, 1)], people: [["peddler", 3, 5, "r"]], map: [
    "o..o....n",
    ".........",
    ".,.......",
    ".........",
    ".........",
    ".......,.",
    ".,.......",
    "o....,...",
    "........m",
    ".o...,...",
  ] },
  { name: "The Quiet Bit", mood: "Long grass on both sides, and it isn't the wind.", map: [
    ".C.,,...n",
    "...,9....",
    "o..,,..o.",
    ".........",
    ",,.....,,",
    ",9..o..9,",
    ",,.....,,",
    ".........",
    "o..,,...m",
    "...,,....",
  ] },
  { name: "Somewhere to Sit", mood: "A bench facing nothing much, and it's lovely.", put: [P("bench", 2, 4, 2, 1, { sit: true })], map: [
    "o..,....n",
    "......o..",
    ".,.......",
    ".........",
    ".........",
    "......,..",
    ".........",
    ".o...,...",
    "........m",
    "..,......",
  ] },
];

export const ROOMS = {
  ...LATER,
  desert: { dunes: DUNES, ruins: RUINS, ...THIRD.desert },
  seaside: { tide: TIDE, water: WATER, ...THIRD.seaside },
  forest: { ...LATER.forest, ...THIRD.forest },
  field: { ...LATER.field, ...THIRD.field },
};
export const BUILT = Object.keys(ROOMS);
