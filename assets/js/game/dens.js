/*
  The Long Road to Dawnspire: two dens in the castle, off to the side.

  Somebody big lives in each, and nobody has to go in. One doorway, her in
  the middle, and a chest on the far side of her. She stays where she is and
  turns her head. Get there and back and the chest's yours. Get seen, and
  it's her or you, and she's harder in here than anybody at the end of a
  road (hard: true in play.js).

  Drawn as if they're off to the left of the road. Letters are as in
  rooms.js, and B is whoever lives there. o hides you and b doesn't.
  tools/dawnspire-rooms/dens.mjs walks each against the clock.
*/
import { fine, lay } from "./fine.js?v=k3";
import { Plate, ink, dith } from "./tiles.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { T } from "./castle.js?v=k3";

const P = (name, x, y, w = 1, h = 1, more = {}) => ({ name, x, y, w, h, ...more });
const vault = (x, y) => P("chest", x, y, 1, 1, { vault: true, holds: "rare" });

export const LIVES = { halls: "bookwyrm", cellars: "cellarmother" };

export const DENS = {
  bookwyrm: { name: "The Reading Room", maps: [
    { mood: "Every book that was ever borrowed and not brought back, in one heap, and the heap's breathing.", map: [
      "...........",
      "...........",
      "..o.....o..",
      "...........",
      "o....o....o",
      "...........",
      "..o........",
      ".....B..o..",
      "...........",
      "..o........",
      "........o..",
      "o....o.....",
      "...........",
      "..........m",
      "...........",
    ], put: [vault(5, 1)] },
    { mood: "Shelves up to the roof, and one long gap where something's been pulling them out to sleep on.", map: [
      "...........",
      "...........",
      "......o....",
      "........o..",
      ".o.........",
      "...........",
      "....B....o.",
      "...........",
      ".o.........",
      "........o..",
      "...o.......",
      "...........",
      "..........m",
      "...........",
    ], put: [vault(3, 1)] },
  ] },
  cellarmother: { name: "The Good Room", maps: [
    { mood: "The one clean corner of the cellars. There's a rug, and a very large somebody knitting on it.", map: [
      "...........",
      "...........",
      "...o....o..",
      "...........",
      "o....o.....",
      "...........",
      ".........o.",
      ".o...B.....",
      "...........",
      "........o..",
      "...o.......",
      "......o....",
      "...........",
      "..........m",
      "...........",
    ], put: [vault(5, 1)] },
    { mood: "Somebody's laid the table for two. You're expected.", map: [
      "...........",
      "...........",
      "......o....",
      "..o......o.",
      "...........",
      "...........",
      "o....B....o",
      "...........",
      "...........",
      "..o.....o..",
      "...........",
      ".....o.....",
      "..........m",
      "...........",
    ], put: [vault(2, 1)] },
  ] },
};

/* ---------- what's on the floor in there ---------- */

// All of it's flat, and you can walk on any of it.
const kept = new Map(), once = (key, f) => { if (!kept.has(key)) kept.set(key, f()); return kept.get(key); };
// Loose pages, and a few books it hasn't got round to, thicker the nearer you get.
const COVERS = [["red:2", "red:4"], ["blue:2", "blue:5"], ["mead:2", "mead:4"], ["plum:2", "plum:5"], ["gold:3", "gold:6"]];
const pages = () => once("pages", () => {
  const w = 216, h = 168, q = new Plate(w, h);
  for (let i = 0; i < 88; i += 1) {
    const a = grain(i, 1, 31) * Math.PI * 2, r = 0.2 + grain(i, 2, 31) * 0.78, x = Math.round(w / 2 + Math.cos(a) * r * (w / 2 - 12)), y = Math.round(h / 2 + Math.sin(a) * r * (h / 2 - 10)), n = grain(i, 3, 31), c = ink;
    if (n < 0.24) { const [d, l] = COVERS[i % 5]; q.rect(x - 1, y - 1, 15, 12, c("ink:1")).rect(x, y, 13, 7, c(l)).rect(x, y, 13, 1, ink(l) + 1).rect(x, y, 2, 10, c(d)).rect(x + 2, y + 7, 11, 2, c("sand:9")).rect(x, y + 9, 13, 1, c(d)).rect(x + 5, y + 2, 5, 1, c("gold:8")).rect(x + 5, y + 4, 5, 1, c("gold:6")); }
    else if (n < 0.4) { q.rect(x - 1, y - 1, 19, 11, c("ink:1")).rect(x, y, 8, 8, c("sand:10")).rect(x + 9, y, 8, 8, c("sand:8")).rect(x + 8, y, 1, 9, c("wood:6")).rect(x, y + 8, 17, 1, c("wood:5")); for (const j of [2, 4, 6]) q.rect(x + 1, y + j, 5 + (j % 3), 1, c("wood:7")).rect(x + 10, y + j, 6 - (j % 4), 1, c("wood:7")); }
    else { const f = n > 0.7, [m, k] = f ? [8, 10] : [10, 7]; q.rect(x + 1, y + 1, m, k, c("stone:1")).rect(x, y, m, k, c("sand:9")).rect(x, y, m, 1, c("sand:10")); for (let j = 2; j < k - 1; j += 2) q.rect(x + 1, y + j, m - 3 - (j % 4), 1, c("wood:7")); }
  }
  return q.canvas();
});
// A round rug she made herself. It's got a fringe.
const RINGS = ["rose:1", "sand:7", "rose:3", "rose:1", "rose:6", "sand:7", "rose:3"];
const rug = () => once("rug", () => fine(168, 120, (i, j) => { const d = Math.hypot((i + 0.5 - 84) / 79, (j + 0.5 - 60) / 55); if (d < 1) { const q = (1 - d) * 6.4, n = Math.min(6, Math.floor(q)); return (i * 2 + j) % 7 === 0 && q % 1 > 0.2 ? RINGS[n].replace(/\d+$/, (v) => +v + 1) : RINGS[n]; } return d < 1.055 && (Math.floor(Math.atan2(j - 60, i - 84) * 40) & 1) ? "sand:7" : d < 1.09 && dith(i, j) < 0.4 ? "ink:1" : 0; }));
// Webs in the corners, all very neat.
const web = () => once("web", () => {
  const q = new Plate(70, 61), line = (a, b, c, d, k) => { const n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))); for (let i = 0; i <= n; i += 1) q.set(Math.round(a + ((c - a) * i) / n), Math.round(b + ((d - b) * i) / n), ink(k)); }, ends = [[68, 0], [63, 20], [48, 39], [27, 53], [0, 59]];
  for (const [a, b] of ends) line(0, 0, a, b, "slate:9");
  for (const r of [0.2, 0.36, 0.54, 0.74, 0.94]) for (let i = 0; i < 4; i += 1) { const [a, b] = [ends[i], ends[i + 1]], m = [(a[0] + b[0]) * 0.44 * r, (a[1] + b[1]) * 0.44 * r]; line(a[0] * r, a[1] * r, m[0], m[1], "slate:11"); line(m[0], m[1], b[0] * r, b[1] * r, "slate:9"); }
  return q.canvas();
});

export function floorOf(ctx, p, { PX, PY }) {
  const f = p.foes.find((o) => o.den); if (!f) return;
  lay(ctx, p.den === "bookwyrm" ? pages() : rug(), (f.home[0] + PX) * T + 8, (f.home[1] + PY) * T + 6);
  if (p.den !== "cellarmother") return;
  lay(ctx, web(), (1 + PX) * T, (2 + PY) * T, 0, 0); lay(ctx, web(), (p.w - 1 + PX) * T, (2 + PY) * T, 0, 0, true);
}
