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
import { bayer, grain } from "./places.js?v=k3";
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
      "....o......",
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
    ], put: [vault(1, 1)] },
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
const kept = new Map();
const once = (key, w, h, fn) => { if (!kept.has(key)) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); kept.set(key, c); } return kept.get(key); };
const box = (x, k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a, b, w, h); };

// Loose pages, and a few books it hasn't got round to, thicker the nearer you get.
const COVERS = [["#a8323c", "#d85c54"], ["#2c5c9c", "#5490cc"], ["#2f7a54", "#5cb078"], ["#7a4a94", "#a878c0"], ["#b8782c", "#e8b04c"]];
const pages = () => once("pages", T * 9, T * 7, (x, w, h) => {
  for (let i = 0; i < 74; i += 1) {
    const a = grain(i, 1, 31) * Math.PI * 2, r = 0.2 + grain(i, 2, 31) * 0.78, px = Math.round(w / 2 + Math.cos(a) * r * (w / 2 - 7)), py = Math.round(h / 2 + Math.sin(a) * r * (h / 2 - 6)), n = grain(i, 3, 31);
    if (n < 0.24) { // shut, lying down
      const [dark, lit] = COVERS[i % 5];
      box(x, "#1e1628", px - 1, py - 1, 11, 8); box(x, lit, px, py, 9, 4); box(x, dark, px, py, 1, 6); box(x, "#f4e8cc", px + 1, py + 4, 8, 1); box(x, dark, px, py + 5, 9, 1); box(x, "#ffe08c", px + 3, py + 1, 3, 1);
    } else if (n < 0.4) { // open, on its back
      box(x, "#1e1628", px - 1, py, 13, 7); box(x, "#fbf3dc", px, py, 5, 5); box(x, "#e4d4b0", px + 6, py, 5, 5); box(x, "#b89c78", px + 5, py, 1, 6); for (const q of [1, 3]) { box(x, "#a89478", px + 1, py + q, 3, 1); box(x, "#a08a6c", px + 7, py + q, 3, 1); }
    } else { const f = n > 0.7; box(x, "rgba(24,16,36,.45)", px + 1, py + 1, f ? 5 : 6, f ? 6 : 4); box(x, "#f4e8cc", px, py, f ? 5 : 6, f ? 6 : 4); box(x, "#b8a484", px + 1, py + 1, 3, 1); if (f) box(x, "#b8a484", px + 1, py + 3, 3, 1); }
  }
});

// A round rug she made herself. It's got a fringe.
const rug = () => once("rug", T * 7, T * 5, (x, w, h) => {
  const RINGS = ["#7c3c58", "#e8c8a8", "#a8506c", "#7c3c58", "#d88c8c", "#e8c8a8", "#a8506c"];
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const d = Math.hypot((i + 0.5 - w / 2) / (w / 2 - 3), (j + 0.5 - h / 2) / (h / 2 - 3));
    if (d < 1) { const q = (1 - d) * 6.4, n = Math.min(6, Math.floor(q + (bayer(i, j) / 16 - 0.5) * 0.5)); box(x, RINGS[Math.max(0, n)], i, j, 1, 1); } else if (d < 1.06 && (i + j) % 3) box(x, "#e8c8a8", i, j, 1, 1); else if (d < 1.12 && bayer(i, j) < 7) box(x, "rgba(16,12,30,.5)", i, j, 1, 1);
  }
});

// Webs in the corners, all very neat.
const web = () => once("web", 46, 40, (x) => {
  const line = (a, b, c, d, k) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i += 1) box(x, k, Math.round(a + ((c - a) * i) / n), Math.round(b + ((d - b) * i) / n), 1, 1); };
  const ends = [[45, 0], [42, 13], [32, 26], [18, 35], [0, 39]];
  for (const [a, b] of ends) line(0, 0, a, b, "#c8cce4");
  for (const r of [0.28, 0.5, 0.74, 0.94]) for (let i = 0; i < 4; i += 1) { const [a, b] = [ends[i], ends[i + 1]], m = [(a[0] + b[0]) * 0.44 * r, (a[1] + b[1]) * 0.44 * r]; line(a[0] * r, a[1] * r, m[0], m[1], "#e8ecfa"); line(m[0], m[1], b[0] * r, b[1] * r, "#a8aed0"); }
});

export function floorOf(ctx, p, { PX, PY }) {
  const f = p.foes.find((o) => o.den);
  if (!f) return;
  const [x, y] = [(f.home[0] + PX) * T + 8, (f.home[1] + PY) * T + 6];
  const c = p.den === "bookwyrm" ? pages() : rug();
  ctx.drawImage(c, x - (c.width >> 1), y - (c.height >> 1));
  if (p.den !== "cellarmother") return;
  const w = web(), top = (2 + PY) * T, l = (1 + PX) * T, r = (p.w - 1 + PX) * T;
  ctx.drawImage(w, l, top);
  ctx.save(); ctx.translate(r, top); ctx.scale(-1, 1); ctx.drawImage(w, 0, 0); ctx.restore();
}
