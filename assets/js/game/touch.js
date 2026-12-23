/*
  The Long Road to Dawnspire: what stands on a tile, and what it does.

  Everything's one of two things. It does something when you touch it: a
  crate, a barrel or a pot always has something in it, and there are only a
  few of them, put there one at a time by road.js. Or it's scenery, and
  touching it is only walking up to it. Nothing's in between.

    kind   "pass" stirs as you go by
    move   sway, shake, hop or none, for a third of a second
    puff   colour of what comes off it        noise  what you hear
    breaks it opens, pays you, and leaves clear floor
    far    how far off a monster hears that
*/

import { tileAt, INSIDE } from "./castle.js?v=k3";

const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const pickOf = (list, x, y) => list[Math.floor(grain(x, y, 9) * list.length)];

// What stands on a tile that's in the way, by place.
const TALLS = { wick: ["tree", "fruit", "tree"], desert: ["bigrock", "palm", "bigrock"], seaside: ["rock-pink", "palm"], forest: ["tree-deep", "tree"], field: ["tree-autumn", "haystack"], cave: ["rock-grey", "rock"], ruins: ["pillar", "rock-grey"], inside: ["bookcase"], halls: ["pillar"], cellars: ["pillar", "rock-grey"], spire: ["pillar"], dawnspire: ["pillar"] };
const LOWS = { wick: ["bush", "bush2"], desert: ["rock-pink"], seaside: ["rock", "lobster-pot"], forest: ["stump", "bush"], field: ["bush2", "stump"], cave: ["rock"], ruins: ["rock"], inside: ["table"], halls: ["table"], cellars: ["rock-grey"], dawnspire: ["table"] };
const EERIE = { forest: [["tree-dead", "tree-deep"], ["headstone", "glowcap"]], field: [["tree-dead", "haystack"], ["headstone"]], cave: [["rock-grey"], ["glowcap"]] };

export function nameAt(p, x, y) {
  const k = (p.t[y] || [])[x];
  const as = p.as && p.as[y * p.w + x];
  if (as) return k === "b" && tileAt(p, x, y) !== "b" ? null : as;
  // A row of things in a library is shelves. One on its own holds the roof up.
  if (k === "o") return ["halls", "dawnspire", "spire"].includes(p.look) && (p.t[y][x - 1] === "o" || p.t[y][x + 1] === "o") ? "bookcase" : pickOf((p.spooky && EERIE[p.look] && EERIE[p.look][0]) || TALLS[p.look] || (INSIDE.has(p.look) ? TALLS.halls : TALLS.wick), x, y);
  if (k === "b") return tileAt(p, x, y) === "b" ? pickOf((p.spooky && EERIE[p.look] && EERIE[p.look][1]) || LOWS[p.look] || (INSIDE.has(p.look) ? LOWS.cellars : LOWS.wick), x, y) : null;
  if (k === "K") return "ruin";
  if (tileAt(p, x, y) === "~") return "water";
  return null;
}

export const TOUCH = {
  tree: { kind: "tap", move: "sway", puff: "#8fbc5e", noise: "leaves" },
  fruit: { kind: "tap", move: "sway", puff: "#8fbc5e", noise: "leaves" },
  "tree-deep": { kind: "tap", move: "sway", puff: "#3e7452", noise: "leaves" },
  "tree-autumn": { kind: "tap", move: "sway", puff: "#e4a83c", noise: "leaves" },
  "tree-dead": { kind: "tap", move: "sway", puff: "#5a5068", noise: "creaky" },
  headstone: { kind: "tap", move: "none", puff: "#98a4bc", noise: "stonetap" },
  glowcap: { kind: "pass", move: "hop", puff: "#a8f0c8", noise: "boing" },
  palm: { kind: "tap", move: "sway", puff: "#a8c46a", noise: "leaves", far: 6 },
  haystack: { kind: "tap", move: "shake", puff: "#f4cc64", noise: "brush" },
  bush: { kind: "pass", move: "shake", puff: "#6ca05c", noise: "leaves" },
  bush2: { kind: "pass", move: "shake", puff: "#c8b04c", noise: "leaves" },
  barrel: { kind: "tap", move: "shake", puff: "#c79a5b", noise: "knock", breaks: 1, far: 4,  broke: "woodbreak" },
  crate: { kind: "tap", move: "shake", puff: "#c79a5b", noise: "knock", breaks: 1, far: 4,  broke: "woodbreak" },
  pot: { kind: "tap", move: "shake", puff: "#d8885a", noise: "pot", breaks: 1, far: 5,  broke: "potbreak" },
  "lobster-pot": { kind: "tap", move: "hop", puff: "#e8fbff", noise: "boards" },
  stump: { kind: "tap", move: "none", puff: "#b89466", noise: "knock" },
  bigrock: { kind: "show", move: "none", puff: "#e6bb78", noise: "stonetap" },
  rock: { kind: "show", move: "none", puff: "#98a4bc", noise: "stonetap" },
  "rock-pink": { kind: "show", move: "none", puff: "#f8bc94", noise: "stonetap" },
  "rock-grey": { kind: "show", move: "none", puff: "#98a4bc", noise: "stonetap" },
  pillar: { kind: "show", move: "none", puff: "#d8c8b0", noise: "stonetap" },
  ruin: { kind: "show", move: "none", puff: "#7ba060", noise: "stonetap" },
  bookcase: { kind: "tap", move: "none", puff: "#d8c8b0", noise: "page" },
  table: { kind: "tap", move: "shake", puff: "#e8dcc0", noise: "knock" },
  water: { kind: "tap", move: "none", noise: "plop" },
  washing: { kind: "pass", move: "sway", noise: "cloth" }, window: { kind: "tap", move: "none", noise: "knock" }, plate: { kind: "tap", move: "hop", noise: "pot" }, bed: { kind: "tap", move: "none", noise: "cloth" },
  gatehouse: { kind: "tap", move: "none", noise: "knock" }, inn: { kind: "tap", move: "none", noise: "knock" }, wreck: { kind: "tap", move: "none", puff: "#c79a5b", noise: "boards" }, tray: { kind: "tap", move: "hop", noise: "pot" }, waterfall: { kind: "show", move: "none", puff: "#e8fbff", noise: "wade" },
  fire: { kind: "show", move: "none", puff: "#f4a04c", noise: "wick" }, brazier: { kind: "show", move: "none", puff: "#f4a04c", noise: "wick" },
  sign: { kind: "tap", move: "shake", noise: "knock" }, lamp: { kind: "tap", move: "none" }, well: { kind: "tap", move: "none", noise: "stonetap" },
  chest: { kind: "tap", move: "hop", noise: "rattle" }, "hum-chest": { kind: "tap", move: "hop", noise: "humming" }, "torch-stand": { kind: "tap", move: "shake", noise: "place" },
  mirror: { kind: "tap", move: "none" }, lever: { kind: "tap", move: "none" }, candle: { kind: "tap", move: "none" }, statue: { kind: "tap", move: "none", noise: "stonetap" }, eye: { kind: "tap", move: "none", noise: "stonetap" }, stall: { kind: "tap", move: "none" }, bench: { kind: "tap", move: "none" },
  house: { kind: "tap", move: "none", noise: "knock" }, bakery: { kind: "tap", move: "none" }, shed: { kind: "tap", move: "none" }, cart: { kind: "tap", move: "shake", noise: "creaky" }, boat: { kind: "tap", move: "hop", noise: "creaky" }, nest: { kind: "pass", move: "none" },
};

export const chance = grain;

// How far over something is, this long after it was touched, in dots.
export function lean(move, age) {
  if (age < 0 || age > 26) return [0, 0];
  const u = 1 - age / 26;
  if (move === "hop") return [0, -Math.round(Math.abs(Math.sin(age / 4)) * 4 * u)];
  if (move === "sway") return [Math.round(Math.sin(age / 3) * 2.4 * u), 0];
  if (move === "shake") return [Math.round(Math.sin(age / 1.6) * 1.8 * u), 0];
  return [0, 0];
}
