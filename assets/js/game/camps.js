/*
  The Long Road to Dawnspire: the caravans. Four families of wagons who
  live on the road, pulled up round a bonfire nobody's allowed to light.

  You come in at the bottom and the road goes straight through. Everything
  with a counter is a shop, everybody by the fire's got something for you,
  and nothing here is a building. Who's who is in events.js.

    keeper   behind the counter of the shop wagon, and of the second one
    fire     where whoever's by the fire sits
    passing  where somebody who's only passing through stands
*/

const P = (name, x, y, w = 1, h = 1, more = {}) => ({ name, x, y, w, h, ...more });

// Which side everything's on, so no two are pulled up the same way.
const RIGHT = { shop: [10, 2], keeper: [12, 4], two: [1, 3], second: [3, 5], home: [1, 9], fire: [10, 8], log: [10, 10], by: [13, 10], passing: [5, 13], tent: [11, 14], odds: [[14, 5], [5, 7]] };
const LEFT = { shop: [1, 2], keeper: [3, 4], two: [10, 3], second: [12, 5], home: [10, 9], fire: [2, 8], log: [3, 10], by: [1, 10], passing: [10, 13], tent: [1, 14], odds: [[0, 5], [10, 7]] };

const camp = (area, name, mood, at, map, tone, tent) => ({
  name, mood, camp: true, map,
  put: [
    P("wagon-shop", ...at.shop, 4, 2), P("wagon-two", ...at.two, 4, 2), P(`wagon-${tone}`, ...at.home, 4, 2),
    P("bonfire", ...at.fire, 3, 2, { town: area }), P("log", ...at.log, 2, 1), P(`tent-${tent}`, ...at.tent, 3, 2),
  ],
  at,
});
const LAND = [
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  "...:::::::::...",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
];
// In the yard at the back of the castle, with the tower right over it.
const YARD = { ...camp("halls", "The Yard", "Plum wagons in a castle yard after dark, nobody supposed to be here, and Dawnspire so close you have to lean back to see the top.", RIGHT, LAND, "plum", "blue"), look: "wick" };
const BEACH = LAND.map((r) => `~${r.slice(1, -1).replace(/:/g, ".")}~`);
// The road goes round the fire, and everybody's pulled up facing it.
const ROUND = [
  ".......:.......",
  ".......:.......",
  ".......:.......",
  "......::.......",
  "....:::........",
  "...::..........",
  "...:...........",
  "...:...........",
  "...:...........",
  "...::..........",
  "....:::........",
  "......::.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
  ".......:.......",
];
const RING = { shop: [10, 2], keeper: [12, 4], two: [1, 1], second: [3, 3], home: [10, 11], fire: [7, 7], log: [7, 9], by: [11, 8], passing: [5, 13], tent: [1, 12], odds: [[14, 6], [0, 6]] };
// The same the other way about, in a hole mown in the barley.
const flip = ([x, y], w) => [15 - w - x, y];
const MOWN = { shop: flip(RING.shop, 4), keeper: [2, 4], two: flip(RING.two, 4), second: [11, 3], home: flip(RING.home, 4), fire: flip(RING.fire, 3), log: [6, 9], by: [3, 8], passing: [9, 13], tent: flip(RING.tent, 3), odds: [[0, 6], [14, 6]] };
const HOLE = ROUND.map((r, y) => { const q = [...r].reverse(); if (y < 2 || y > 13) for (const x of [0, 1, 2, 12, 13, 14]) if (q[x] === ".") q[x] = ","; if (y === 6 || y === 10) for (const x of [0, 14]) q[x] = ","; return q.join(""); });
// One long row under the trees, and the fire across the road from it.
const ROW = { shop: [1, 1], keeper: [3, 3], two: [1, 6], second: [3, 8], home: [1, 11], fire: [10, 6], log: [10, 8], by: [13, 7], passing: [9, 12], tent: [11, 12], odds: [[14, 3], [0, 9]] };
const LANE = LAND.map((r, y) => (y === 5 ? LAND[0] : [3, 8].includes(y) ? "...:::::......." : r));

export const TOWNS = {
  desert: camp("desert", "Nearly", "Red wagons in a ring in the lee of a rock, everything flapping, and a cold fire in the middle.", RING, ROUND, "red", "gold"),
  seaside: camp("seaside", "Low Damp", "Blue wagons pulled up on the dry sand with their wheels chocked, washing out, the sea on both sides.", LEFT, BEACH, "blue", "red"),
  forest: camp("forest", "Underbough", "Green wagons under enormous firs, curtains drawn, everybody talking in a whisper.", ROW, LANE, "green", "plum"),
  halls: YARD, cellars: YARD,
  field: camp("field", "Last Orders", "Gold wagons in a mown ring in the barley, one of them with a bar.", MOWN, HOLE, "gold", "blue"),
};
