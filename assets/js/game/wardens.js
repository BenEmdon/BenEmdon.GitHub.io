/*
  The Long Road to Dawnspire: the Wardens' rooms, at the bottom of the tower.

  Very old machines, built to look after the light. They don't walk about.
  Each stands on its plate and turns its head, slowly, always the same way
  round, and what it can see is the longest and widest there is.

  Never be seen and the chest is yours without a fight. Be seen once and it
  locks for good, and the next Warden along looks your way. With your torch
  out they see you from further off, so put it away and go in the dark.

  Letters are as in rooms.js. Turns are worked out from where each one
  stands (turnsOf). tools/dawnspire-rooms/sneak.mjs walks each of these
  against the clock and says whether there's a way to do it unseen.
*/
const P = (name, x, y, w = 1, h = 1, more = {}) => ({ name, x, y, w, h, ...more });
const vault = (x, y) => P("chest", x, y, 1, 1, { vault: true, holds: "rare" });

export const WARDENS = [
  { mood: "A long dark hall with light running along the floor in straight lines, and three shapes that weren't statues.", map: [
    ".......:.......",
    ".......:.......",
    ".............o.",
    "...5...:.......",
    "...........o...",
    "o..............",
    "...o...:......4",
    ".......:...o...",
    ".......:.......",
    ".......:.....o.",
    "o......:.......",
    "....o..:.......",
    "3......:.......",
    "...o...:.......",
    ".......:....o..",
    ".......:.......",
    ".......:.......",
    ".......:.......",
  ], put: [vault(1, 2)] },
  { mood: "A square hall with one of them in the middle of it, turning. It's been turning a long time.", map: [
    ".......:.......",
    ".......:.......",
    ".......:.....o.",
    "..o.......o....",
    ".......5.......",
    "...............",
    "...o.......o...",
    "...............",
    "...............",
    "..oo.......oo..",
    "3.............4",
    "...............",
    ".....o...o.....",
    "...............",
    "..o....:....o..",
    ".......:.......",
    ".......:.......",
    ".......:.......",
  ], put: [vault(1, 1)] },
  { mood: "Steps up both sides, and one of them at the top, keeping an eye on both.", map: [
    ".......:.......",
    ".......:.......",
    "....o.....o....",
    ".......5.......",
    "...............",
    "....o.....o....",
    "KIIIKKKKKKKIIIK",
    "KIIIKKKKKKKIIIK",
    "...............",
    "...............",
    ".....o...o.....",
    "3.............4",
    "...............",
    "...o.......o...",
    "...............",
    ".......:.......",
    ".......:.......",
    ".......:.......",
  ], put: [vault(1, 3)] },
];
export const WARDEN_NAMES = ["The Long Watch", "The Turning Hall", "The Last Stairs"];

// Up against a wall there's no sense in looking at it. In the middle, all the way round.
export function turnsOf(p, f) {
  const mid = (p.w - 1) / 2, side = f.x < mid - 2 ? "l" : f.x > mid + 2 ? "r" : "";
  return side === "l" ? "R...D..R..U.." : side === "r" ? "D..L...U..L.." : "D...L...U..R...";
}
export const SIGHT = 6;
