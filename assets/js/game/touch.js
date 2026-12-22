/*
  The Long Road to Dawnspire: everything answers.

  What stands on a tile, why it's there, and what it does when you walk
  past it, bump into it or tap it. The table is also in joins.md.

    kind   "pass" does something as you go by, "tap" when you touch it,
           "show" is only there to be itself (and still gives a little)
    move   sway, shake, hop or none, for a third of a second
    puff   colour of what comes off it        noise  what you hear
    far    how far off a monster hears it, if it does
    breaks the tap that opens it up and leaves clear floor
    says   what you get told, once each a run
*/

import { tileAt } from "./castle.js?v=k3";

const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const pickOf = (list, x, y) => list[Math.floor(grain(x, y, 9) * list.length)];

// What stands on a tile that's in the way, by place.
const TALLS = { wick: ["tree", "fruit", "tree"], desert: ["bigrock", "palm", "bigrock"], seaside: ["rock-pink", "palm"], forest: ["tree-deep", "tree"], field: ["tree-autumn", "haystack"], cave: ["rock-grey", "rock"], ruins: ["pillar", "rock-grey"], inside: ["bookcase"], halls: ["pillar"], cellars: ["barrel"], spire: ["pillar"], dawnspire: ["pillar"] };
const LOWS = { wick: ["crate", "barrel"], desert: ["pot"], seaside: ["lobster-pot", "barrel"], forest: ["stump", "bush"], field: ["crate", "bush2"], cave: ["rock"], ruins: ["pot"], inside: ["crate"], halls: ["table"], cellars: ["barrel", "crate"], dawnspire: ["table"] };
const EERIE = { forest: [["tree-dead", "tree-deep"], ["headstone", "glowcap"]], field: [["tree-dead", "haystack"], ["headstone"]], cave: [["rock-grey"], ["glowcap"]] };
const INDOORS = new Set(["halls", "dawnspire", "spire"]);

export function nameAt(p, x, y) {
  const k = (p.t[y] || [])[x];
  const as = p.as && p.as[y * p.w + x];
  if (as) return k === "b" && tileAt(p, x, y) !== "b" ? null : as;
  // A row of things in a library is shelves. One on its own holds the roof up.
  if (k === "o") return INDOORS.has(p.look) && (p.t[y][x - 1] === "o" || p.t[y][x + 1] === "o") ? "bookcase" : pickOf((p.spooky && EERIE[p.look] && EERIE[p.look][0]) || TALLS[p.look] || TALLS.wick, x, y);
  if (k === "b") return tileAt(p, x, y) === "b" ? pickOf((p.spooky && EERIE[p.look] && EERIE[p.look][1]) || LOWS[p.look] || LOWS.wick, x, y) : null;
  if (k === "K") return "ruin";
  if (tileAt(p, x, y) === "~") return "water";
  return null;
}

export const TOUCH = {
  tree: { kind: "tap", move: "sway", puff: "#8fbc5e", noise: "leaves", drops: "apple", says: ["An apple. It was aiming for you."] },
  fruit: { kind: "tap", move: "sway", puff: "#8fbc5e", noise: "leaves", drops: "apple", says: ["Two apples. You keep the good one."] },
  "tree-deep": { kind: "tap", move: "sway", puff: "#3e7452", noise: "leaves", drops: "bird", says: ["Somebody lives up there, and now they're awake."] },
  "tree-autumn": { kind: "tap", move: "sway", puff: "#e4a83c", noise: "leaves", drops: "apple", says: ["Half the leaves come down. The tree looks relieved."] },
  "tree-dead": { kind: "tap", move: "sway", puff: "#5a5068", noise: "creaky", drops: "bird", says: ["The crow was only resting. So was the tree.", "It leans in. You lean out."] },
  headstone: { kind: "tap", move: "none", puff: "#98a4bc", noise: "stonetap", says: ["HERE LIES BOB. Underneath: BACK SOON.", "It says SHHH. So you do.", "It's got your name on it. Somebody's spelled it wrong, so it can't be you."] },
  glowcap: { kind: "pass", move: "hop", puff: "#a8f0c8", noise: "boing", says: ["It giggles."] },
  palm: { kind: "tap", move: "sway", puff: "#a8c46a", noise: "leaves", drops: "coconut", far: 6, says: ["A coconut. Everybody heard that."] },
  haystack: { kind: "tap", move: "shake", puff: "#f4cc64", noise: "brush", drops: "needle", says: ["You found the needle. Nobody's ever going to believe you."] },
  bush: { kind: "pass", move: "shake", puff: "#6ca05c", noise: "leaves", drops: "coin", says: ["Berries. And somebody's change."] },
  bush2: { kind: "pass", move: "shake", puff: "#c8b04c", noise: "leaves", drops: "coin", says: ["A coin. Bushes don't even have pockets."] },
  barrel: { kind: "tap", move: "shake", puff: "#c79a5b", noise: "knock", breaks: 2, far: 4, holds: "coin", says: ["Pickles. It was all pickles."], broke: "woodbreak" },
  crate: { kind: "tap", move: "shake", puff: "#c79a5b", noise: "knock", breaks: 2, far: 4, holds: "coin", says: ["THIS WAY UP, it says, on the bottom."], broke: "woodbreak" },
  pot: { kind: "tap", move: "shake", puff: "#d8885a", noise: "pot", breaks: 1, far: 5, holds: "coin", says: ["You broke somebody's pot. There was a coin in it, so that's all right."], broke: "potbreak" },
  "lobster-pot": { kind: "tap", move: "hop", puff: "#e8fbff", noise: "boards", says: ["Occupied."] },
  stump: { kind: "tap", move: "none", puff: "#b89466", noise: "knock", says: ["Two hundred and six rings. Somebody's written it on the side."] },
  bigrock: { kind: "show", move: "none", puff: "#e6bb78", says: ["It's a rock. It's very good at it."], noise: "stonetap" },
  rock: { kind: "show", move: "none", puff: "#98a4bc", says: ["Cold. A bit wet. It doesn't mind."], noise: "stonetap" },
  "rock-pink": { kind: "show", move: "none", puff: "#f8bc94", says: ["Warm from the sun. You nearly sit down."], noise: "stonetap" },
  "rock-grey": { kind: "show", move: "none", puff: "#98a4bc", says: ["It's a rock. It's very good at it."], noise: "stonetap" },
  pillar: { kind: "show", move: "none", puff: "#d8c8b0", says: ["It's holding the roof up. You leave it to it."], noise: "stonetap" },
  ruin: { kind: "show", move: "none", puff: "#7ba060", says: ["Moss, all the way up. It's softer than your pillow."], noise: "stonetap" },
  bookcase: { kind: "tap", move: "none", puff: "#d8c8b0", noise: "page", says: ["\"Moss: A Life\", in nine volumes.", "\"How to Get Out of Libraries\". Somebody's got it out."] },
  table: { kind: "tap", move: "shake", puff: "#e8dcc0", noise: "knock", says: ["Crumbs. Good ones."] },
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
