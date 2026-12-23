/*
  The Long Road to Dawnspire: what's down the wells.

  Now and then there's a well by the road with a rope in it. Climb down and
  you're somewhere else altogether: one place, always worth it, never
  empty. The letters are the ones in rooms.js. j is the rope back up, C the
  chest (always a good one), O something odd to stop at.
*/

export const WELLS = {
  // The other side of the pond. It's a nice day down here. Nobody can say why.
  garden: { name: "The Other Way Up", mood: "A small green meadow at the bottom of a well, in full sun, with a round pond the same shape as the one at home.", look: "wick", hour: "day", map: [
    "#############",
    "##.........##",
    "#..C....,,..#",
    "#........,..#",
    "#..,........#",
    "#.....~~~...#",
    "#o...~~~~~..#",
    "#....~~~~~.o#",
    "#.....~~~..O#",
    "#..,........#",
    "#...........#",
    "##....j....##",
    "#############",
  ], links: { j: "ladder" } },
  // Everybody on this road's lost some marbles. This is where they went.
  marbles: { name: "The Bottom of the Well", mood: "A blue cave with still water in it, wet stones as tall as you, and a crack of light at the far end.", look: "cave", dark: 1, map: [
    "#############",
    "#C..#...#..U#",
    "#...#...#...#",
    "#..3....4...#",
    "#...~~~~....#",
    "#...~~~~...f#",
    "#...3..4....#",
    "#o..........#",
    "#....#.O....#",
    "#....#......#",
    "#.,.........#",
    "##...j....o##",
    "#############",
  ], links: { j: "ladder" } },
  // There are five of these, all down the road. The road goes round them.
  print: { name: "A Very Large Hole", mood: "A round dry place under the ground with a floor pressed perfectly flat. At one end, four neat hollows and a bigger one.", look: "ruins", dark: 1, print: true, map: [
    "#############",
    "##...f.f...##",
    "#..,.....,..#",
    "#..3.....3..#",
    "#...........#",
    "#.....C.....#",
    "#...........#",
    "#....O......#",
    "#..,.....,..#",
    "#f..........#",
    "##...4.4...##",
    "###..j...####",
    "#############",
  ], links: { j: "ladder" } },
  // A ship. Nobody knows how it got down a well. It isn't saying.
  deck: { name: "The Lower Deck", mood: "The inside of a tilted old ship, a long way from any sea, with a lamp swinging and somebody asleep on a chest.", look: "ruins", dark: 1, map: [
    "#############",
    "#..C.....f..#",
    "#...........#",
    "#.b...3...b.#",
    "#...........#",
    "#........4..#",
    "#.b..o.o..b.#",
    "#...........#",
    "#........O..#",
    "#...........#",
    "#...........#",
    "##f..j....###",
    "#############",
  ], links: { j: "ladder" } },
  // The overflow from the castle library. They ran out of shelves, not books.
  books: { name: "The Overdue Shelves", mood: "A library at the bottom of a well, dry as anything, candles lit, a rope for a front door.", look: "halls", map: [
    "#############",
    "#ooo..C..ooo#",
    "#...........#",
    "#...........#",
    "#ooo..i..ooo#",
    "#...........#",
    "#...........#",
    "#ooo.....ooo#",
    "#...........#",
    "#i.........O#",
    "#...........#",
    "#ooo.j...ooo#",
    "#############",
  ], links: { j: "ladder" } },
};
