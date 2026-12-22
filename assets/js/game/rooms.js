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

import { LATER, QUIET2, TOWNS2, LAIRS2 } from "./rooms2.js?v=k3";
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

export const WICK = {
  look: "wick", mood: "A small town with blue roofs at sunrise, a round pond with four little ones beside it, long grass, and one green hill sitting right behind the houses.",
  map: [
    ".......:.......",
    ".o.....:.....o.",
    "..bb...:...b.b.",
    ".b.....:....b..",
    "..~~~..:....,,.",
    ".~~~~~.:....,,.",
    ".~~~~~.:.......",
    ".~~~~~.:.o.....",
    "..~~~..:.......",
    "~.....~:.......",
    "..~.~..:.....o.",
    ".......:.......",
    ".......::::::..",
    ".o.....:.......",
    ".......:.......",
    ".......:.......",
    "..::::::::::...",
    ".......:.......",
    ".,,....:.......",
    ".......:.......",
    ".......:.....o.",
    ".......:.......",
    ".o.....:....b..",
    "....::::.......",
    "....:..........",
  ],
  put: [
    P("house", 3, 21, 3, 2, { mine: true }),
    P("bakery", 1, 14, 3, 2), P("house", 11, 14, 3, 2, { hers: true, tone: 1 }), P("plate", 12, 16, 1, 1, { flat: true }),
    P("shed", 12, 10, 2, 2), P("gatehouse", 9, 8, 3, 2, { palace: true }), P("lamp", 8, 18, 1, 1, { town: "wick", nest: true }), P("well", 11, 19, 1, 1), P("sign", 8, 1, 1, 1),
  ],
  people: [["baker", 4, 16, "r"], ["queen", 8, 12, "l"], ["guard", 9, 13, "l"], ["smith", 12, 12, "l"], ["pip", 6, 2, "r"], ["osk", 10, 5, "l"]],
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
    "~~~=~~~~=~~",
    "~~~=~~~~=~~",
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
    "..,...=...,..",
    "~~~~~~=~~~~~~",
    "~~~~~~=~~~~~~",
    "~~~~~~~~~~~~~",
    "~C=~~~~~~~=.~",
    "~~~~~~~~~~~~~",
    "~~~~~~=~~~~~~",
    "~~~~~~=~~~~~~",
    "4.....=.....4",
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
    ".............",
    "...~~~~~~~...",
    "..~~~~~~~~~..",
    ".~~~~~~~~~~~.",
    ".~~~~~~~~~~~.",
    ".~~~~~...~~~.",
    "..~~~~...~~..",
    "...~~~===~...",
    ".............",
    "..~..~..~..~.",
    "......:......",
    "......:......",
  ], put: [P("palace", 4, 4, 5, 3), P("steps", 6, 7, 3, 2, { sit: true, flat: true })], sit: [7, 8], people: [["owl", 5, 10, "r"]] },
  seaside: { mood: "A bench on top of pink cliffs, the whole sea going gold, and a round pool with four small ones where the rain collects.", map: [
    ".............",
    ".,.......o...",
    ".............",
    "....~~~......",
    "...~~~~~.....",
    "...~~~~~...,.",
    "...~~~~~.....",
    "....~~~......",
    ".............",
    "..~.~.~.~....",
    ".............",
    ".o....:......",
    "......:......",
  ], put: [P("bench", 9, 6, 2, 1, { sit: true })], sit: [9, 7], people: [["owl", 11, 8, "l"]] },
};

/* ---------- towns ---------- */

export const TOWNS = {
  ...TOWNS2,
  desert: {
    name: "Nearly", mood: "A half-buried village of round stone huts with moss on the shady side. Somebody is sweeping the sand off a doorstep, and it's coming straight back.",
    map: [
      ".......:.......",
      ".c.....:.....c.",
      ".......:.......",
      ".......:.......",
      ".......:.......",
      "..:::::::::::..",
      ".......:.......",
      "..c....:.......",
      ".......:....c..",
      ".......:.......",
      "..:::::::::::..",
      ".......:.......",
      ".,.....:.....,.",
      ".o.....:.....o.",
      ".......:.......",
      ".......:.......",
    ],
    put: [P("house", 1, 3, 3, 2, { tone: 2 }), P("house", 11, 3, 3, 2, { tone: 2 }), P("house", 1, 8, 3, 2, { tone: 2 }), P("stall", 10, 9, 2, 1), P("lamp", 8, 6, 1, 1, { town: "desert" }), P("pot", 5, 4), P("pot", 13, 9), P("well", 4, 12, 1, 1)],
    people: [["sand-merchant", 10, 10, "d"], ["hat-seller", 4, 10, "r"], ["sweeper", 4, 5, "r"]], spots: [[9, 14, "l"], [12, 5, "l"], [5, 13, "r"]],
  },
  seaside: {
    name: "Low Damp", mood: "A whole town of huts on boardwalks over clear water, boats tied up under the washing, everybody out of doors.",
    map: [
      "~~~~~~===~~~~~~",
      "~~~~~~===~~~~~~",
      "~=======~~~~~~~",
      "~=====~=======~",
      "~~~~~~~=~~~===~",
      "~~~~~~~=~~~~~~~",
      "~===========~~~",
      "~====~~=~~~~~~~",
      "~~~~~~~=~~~~~~~",
      "~~~~~==========",
      "~~~~~~~==~~===~",
      "~~=======~~~~~~",
      "~~===~~=~~~~~~~",
      "~~~~~~~=~~~~~~~",
      ".......:.......",
      ".,.....:.....,.",
    ],
    put: [P("house", 1, 1, 3, 2, { tone: 1 }), P("house", 11, 1, 3, 2, { tone: 3 }), P("house", 1, 5, 3, 2, { tone: 0 }), P("house", 12, 8, 3, 2, { tone: 1 }), P("stall", 2, 11, 2, 1), P("lamp", 8, 10, 1, 1, { town: "seaside" }), P("boat", 9, 7, 2, 1, { tied: true })],
    people: [["harbourmaster", 5, 3, "r"], ["fisher", 13, 4, "d"], ["bait-seller", 4, 11, "r"], ["net-mender", 10, 6, "l"]], spots: [[13, 10, "l"], [3, 7, "r"], [5, 9, "r"]], fish: [13, 4],
  },
};

/* ---------- the blue cave, and whoever's at the end ---------- */

export const CAVE = {
  look: "cave", dark: 1, mood: "A cave where everything is blue, still water and tall wet stones, with one warm light at the far end.",
  map: [
    "######.######",
    "######G######",
    "#T....:....,#",
    "#.,...t...,.#",
    "~~~~~~=~~~~~~",
    "~~~~~~=~~~~~~",
    ".,..,...,..,.",
    "3...........3",
    ".o..,.o.,..o.",
    "~~~=~~~~~=~~~",
    "~~~=~~~~~=~~~",
    ".,....,....,T",
    "..o.......o..",
    "......:......",
    "......:......",
  ],
};

export const LAIRS = {
  ...LAIRS2,
  landlord: { mood: "A shipwreck on its side with curtains in the portholes, a doormat, and a very large crab.", map: [
    "......:......",
    "......:......",
    ".............",
    ".............",
    ".............",
    "......B......",
    ".,.........,.",
    ".............",
    "..o.......o..",
    ".............",
    ".,....:....,.",
    "......:......",
    "......:......",
  ], put: [P("wreck", 0, 1, 5, 4), P("sign", 8, 8, 1, 1)] },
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

export const SECRETS = {
  soup: { name: "Somebody's House", mood: "One warm room with nobody in it, soup on the table, and a chair pulled out.", look: "inside", in: "house-door", map: [
    "ooo..bb",
    ".......",
    "...b...",
    ".......",
    ".......",
    "...j...",
  ], put: [P("table", 3, 2, 1, 1, { soup: true })], links: { j: "door" } },
  print: { name: "A Very Large Hole", mood: "Stairs down inside a dry round pool. At the bottom, one enormous toe-print and a chest.", look: "ruins", in: "ladder", dark: 1, map: [
    "#########",
    "#...C...#",
    "#..,.,..#",
    "#3.....3#",
    "#.~~~~~.#",
    "#.~~~~~.#",
    "#,.....,#",
    "#...j...#",
    "#########",
  ], links: { j: "ladder" } },
  well: { name: "The Bottom of the Well", mood: "A dry well with a great many marbles in it, and a crack of light at the far end.", look: "cave", in: "well", dark: 1, map: [
    "#########",
    "#U.3.3.C#",
    "#..###..#",
    "#.,#,#,.#",
    "#4.....4#",
    "#,.o.o.,#",
    "#.......#",
    "#...j...#",
    "#########",
  ], links: { j: "ladder" } },
  deck: { name: "The Lower Deck", mood: "The inside of a tilted old ship, hammocks, a lamp swinging, somebody asleep on a chest.", look: "ruins", in: "hatch", dark: 1, map: [
    "###########",
    "#C..o.o..U#",
    "#..9...9..#",
    "#.o.....o.#",
    "#....3....#",
    "#.,.....,.#",
    "#.o..3..o.#",
    "#....j....#",
    "###########",
  ], links: { j: "ladder" } },
};

export const ROOMS = {
  ...LATER,
  desert: { dunes: DUNES, ruins: RUINS, ...THIRD.desert },
  seaside: { tide: TIDE, water: WATER, ...THIRD.seaside },
  forest: { ...LATER.forest, ...THIRD.forest },
  field: { ...LATER.field, ...THIRD.field },
};
export const BUILT = Object.keys(ROOMS);
