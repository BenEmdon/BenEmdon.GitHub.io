/*
  The Long Road to Dawnspire: the temples, and the hall you start from.

  Every place on the road ends in a temple of its own. The first room of it
  is big, on two floors, with harder creatures than the road had. The
  second is the innermost one, and somebody's in it. Then there's a camp.

  Letters are as in rooms.js. K is the face of an upper floor, two rows of
  it, and I the steps up through it. T is a cold fire: on the roads where
  you've got the torch by then, a room may want its fires lit before the
  door opens (stop.fires in road.js). Otherwise they aren't there.
*/

import { WARDENS, WARDEN_NAMES } from "./wardens.js?v=k3";

const P = (name, x, y, w = 1, h = 1, more = {}) => ({ name, x, y, w, h, ...more });
const flat = { flat: true };

/* ---------- home: one hall, and one way out ---------- */

// Two thrones at the far end, one either side of the big doors, and two
// people on their feet in front of them who haven't sat down for nine days.
export const HALL = {
  look: "palace", mood: "A tall grey hall in the morning, knights down both sides, sun lying across the floor in long pieces from the side windows, one blue carpet, and a garden through the doors at the end of it.",
  map: [
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    "KKKKIIIIKKKK",
    "KKKKIIIIKKKK",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
    ".....::.....",
  ],
  put: [P("throne-blue", 1, 0, 2, 1), P("throne-blue", 9, 0, 2, 1), P("banner", 0, 0, 1, 1, flat), P("banner", 3, 0, 1, 1, flat), P("banner", 8, 0, 1, 1, flat), P("banner", 11, 0, 1, 1, flat)],
  // Put in last of all, so nothing's moved out of the way for them. In the room's own squares; the chairs take up one more each side.
  laid: [...[10, 16].flatMap((y) => [P("table-long-4", 3, y, 1, 4), P("table-long-4", 10, y, 1, 4)]), ...[9, 14, 20].flatMap((y) => [P("bollard", 5, y), P("bollard", 8, y)])],
  people: [["king", 2, 2, "d", "king"], ["queen", 9, 2, "d", "queen"]],
};

// Out of the doors and through the garden. Nobody's in it but the gardener's
// work. The stone, the lawn and the tall hedge round it are in garden.js.
export const GARDEN = {
  look: "wick", mood: "A clipped garden in full sun: a stone walk round a fountain, tulips in boxes, green knights on white plinths, and the top of the castle behind you.",
  map: Array(21).fill("............."),
  put: [
    P("fountain", 4, 9, 5, 2),
    P("hedge", 0, 1, 4, 1), P("hedge", 9, 1, 4, 1), P("bed-red", 0, 2, 4, 2), P("bed-red", 9, 2, 4, 2),
    P("topiary-balls", 0, 7, 2, 1), P("topiary-balls", 11, 7, 2, 1),
    P("hedge", 0, 9, 1, 4), P("hedge", 12, 9, 1, 4),
    P("topiary-knight", 0, 13, 2, 1), P("topiary-knight", 11, 13, 2, 1),
    P("hedge", 0, 15, 4, 1), P("hedge", 9, 15, 4, 1), P("bed-gold", 0, 16, 4, 2), P("bed-blue", 9, 16, 4, 2),
  ],
};

/* ---------- the big rooms ---------- */

const I5 = "KKKKKIIIIIKKKKK";
const I2 = "KIIIKKKKKKKIIIK";

export const TEMPLES = {
  dawnspire: WARDENS.map((m) => ({ ...m, wardens: true })),
  forest: [
    { mood: "Green stone with the roof off, roots down the walls like curtains, and wide steps worn hollow in the middle.", map: [
      ".......:.......",
      ".......:.......",
      ".oT.........To.",
      "3......:......3",
      "...............",
      "...............",
      I5,
      I5,
      ".......:.......",
      ".......:.......",
      "...............",
      "4......:......4",
      "..~~~.....~~~..",
      "..~~~.....~~~..",
      "..~~~..:..~~~..",
      ".......T.......",
      ".o...........o.",
      "5.............5",
      ".......:.......",
      ".......:.......",
    ], put: [P("statue", 0, 9, 2, 1), P("statue", 13, 9, 2, 1)] },
    { mood: "Two stairs up either side of a still pool, and something with moss on it that you'd have sworn was a boulder.", map: [
      ".......:.......",
      ".......:.......",
      "...............",
      "3.............3",
      ".T...o...o...T.",
      "...............",
      I2,
      I2,
      "...............",
      ".....~~~~~.....",
      "4....~~~~~....4",
      ".....~~~~~.....",
      "...............",
      "..o.........o..",
      "......C........",
      "5.............5",
      "..T.........o..",
      ".......:.......",
      ".......:.......",
    ] },
  ],
  desert: [
    { mood: "A long room of warm stone with the sand coming in at the corners, sun discs on the walls and one shaft of real light.", map: [
      ".......:.......",
      ".......:.......",
      "..o.........o..",
      "3......:......3",
      ".T...........T.",
      "...............",
      I2,
      I2,
      "...............",
      "...o...:...o...",
      "...............",
      "4......C......4",
      "...............",
      "...o.......o...",
      "...............",
      "5..T...:......5",
      ".......:.......",
      ".......:.......",
    ] },
    { mood: "Steps up between two rows of pillars, every one leaning a little, all of them the same way.", map: [
      ".......:.......",
      ".......:.......",
      "...............",
      "3.............3",
      "......T........",
      "...............",
      I5,
      I5,
      "...............",
      "..o.........o..",
      "...............",
      "4.............4",
      "..o.........o..",
      ".T...........T.",
      "...............",
      "5.o.........o.5",
      "...............",
      ".......:.......",
    ], put: [P("statue", 2, 0, 2, 1), P("statue", 11, 0, 2, 1)] },
  ],
  seaside: [
    { mood: "Blue stone with pools left in it by the last tide, coral up the pillars, and the sea somewhere just behind the wall.", map: [
      ".......:.......",
      ".......:.......",
      "~~...........~~",
      "~~.....:.....~~",
      "3.............3",
      ".....T.........",
      I5,
      I5,
      "...............",
      "..o.........o..",
      "...............",
      "4.............4",
      "~~~.........~~~",
      "~~~~...:...~~~~",
      "~~~.........~~~",
      ".T...........T.",
      "5.............5",
      ".......:.......",
      ".......:.......",
    ] },
    { mood: "A round pool in a square room, a stair on each side of it, and shells set into the wall by somebody with a lot of time.", map: [
      ".......:.......",
      ".......:.......",
      "3..o.......o..3",
      "...............",
      "..T.........T..",
      "...............",
      I2,
      I2,
      "...............",
      "......~~~......",
      ".....~~~~~.....",
      "4....~~~~~....4",
      "......~~~......",
      "...............",
      ".......C.......",
      "5.............5",
      "..o....T....o..",
      ".......:.......",
      ".......:.......",
    ] },
  ],
  field: [
    { mood: "Under the hill, where the old kings are. Gold stone, straw on the floor, and a shield on the wall for every one of them.", map: [
      ".......:.......",
      ".......:.......",
      "...............",
      "3....o...o....3",
      ".T...........T.",
      "...............",
      I2,
      I2,
      "...............",
      "...............",
      "...o.......o...",
      "4......T......4",
      "...............",
      "...o.......o...",
      "...............",
      "5......C......5",
      "...............",
      ".......:.......",
      ".......:.......",
    ], put: [P("statue", 0, 9, 2, 1), P("statue", 13, 9, 2, 1)] },
    { mood: "A wide low barrow with steps up to where the light gets in, and long stone boxes nobody should open.", map: [
      ".......:.......",
      ".......:.......",
      ".o...........o.",
      "3......:......3",
      "....T.....T....",
      "...............",
      I5,
      I5,
      "...............",
      "..o.........o..",
      "...............",
      "4.............4",
      "..o....T....o..",
      "...............",
      "...............",
      "5.............5",
      ".......:.......",
      ".......:.......",
    ], put: [P("statue", 0, 13, 2, 1), P("statue", 13, 13, 2, 1)] },
  ],
  halls: [
    { mood: "The lamp chapel. Rows of candles that somebody keeps lighting and somebody else keeps putting out.", look: "halls", map: [
      ".......:.......",
      ".......:.......",
      ".i...........i.",
      "3......:......3",
      "..T.........T..",
      "...............",
      I5,
      I5,
      ".......:.......",
      ".i..o.....o..i.",
      "...............",
      "4.............4",
      "....o.....o....",
      ".i.....T.....i.",
      "...............",
      "5...o.....o...5",
      ".......:.......",
      ".......:.......",
    ], put: [P("banner", 3, 0, 1, 1, flat), P("banner", 11, 0, 1, 1, flat)] },
  ],
  cellars: [
    { mood: "The oldest cellar: a chapel somebody built a castle on top of, with the lamp still hanging and nothing in it.", look: "halls", map: [
      ".......:.......",
      ".......:.......",
      "3.............3",
      ".T..o.....o..T.",
      "...............",
      "...............",
      I2,
      I2,
      "...............",
      ".i...~~~~~...i.",
      "4....~~~~~....4",
      ".....~~~~~.....",
      "...............",
      "....o.....o....",
      ".i.....T.....i.",
      "5.............5",
      ".......:.......",
      ".......:.......",
    ] },
  ],
};

export const TEMPLE_NAMES = {
  dawnspire: WARDEN_NAMES,
  forest: ["The Green Temple", "The Root Court"], desert: ["The Buried Temple", "The Leaning Court"], seaside: ["The Drowned Temple", "The Shell Court"],
  field: ["Under the Hill", "The Barrow of Kings"], halls: ["The Lamp Chapel"], cellars: ["The Chapel Underneath"],
};

/* ---------- the innermost rooms ---------- */

export const INNER = { mood: "A square room with nothing in it but four pillars, a door, and whoever's been waiting.", map: [
  "......:......",
  "......:......",
  "..o.......o..",
  ".............",
  "......B......",
  ".............",
  ".............",
  "..o.......o..",
  ".............",
  "......:......",
  "......:......",
] };
// Somebody very large, asleep in a very small pond.
export const POND = { mood: "A sunken court with a ring of still water in it, light coming straight down, and one green hill in the middle that breathes.", map: [
  "......:......",
  "......:......",
  ".............",
  "..~~.....~~..",
  ".~~...B...~~.",
  ".~~.......~~.",
  "..~~.....~~..",
  ".............",
  ".o.........o.",
  "......:......",
  "......:......",
] };

/* ---------- the road home ---------- */

// One road back, with the tower lit behind you and somebody walking after
// you. Nothing's here. That's what's wrong with it.
export const HOMEWARD = { look: "field", mood: "The road home at night, lit from behind, long grass standing perfectly still, and one shadow more than there should be.", map: [
  "......:......",
  "......:......",
  "......:......",
  ".,....:....,.",
  "......:......",
  "......:......",
  "...o..:......",
  "......:......",
  "......:......",
  "......:....,.",
  "......:......",
  ".,....:......",
  "......:......",
  "......:..o...",
  "......:......",
  "......:......",
  "......:......",
  "...,..:......",
  "......:......",
  "......:....,.",
  "......:......",
  "......:......",
  "......:......",
  ".o....:......",
  "......:......",
  "......:......",
  "......:...,..",
  "......:......",
  ".,....:......",
  "......:......",
  "......:......",
  "......:......",
  "......:......",
] };
// And where she stops walking.
export const ALONE = { look: "field", mood: "A bare round hill in the dark, no trees, no wind, and her with her back to you.", map: [
  "......:......",
  "......:......",
  ".............",
  ".............",
  "......B......",
  ".............",
  ".............",
  ".............",
  ".............",
  "......:......",
  "......:......",
] };
