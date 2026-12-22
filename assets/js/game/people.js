/*
  Lamplight Keep: the people.

  Small ones that walk about, and big ones that talk to you. Both are
  drawn the same way as the beasts, out of round parts with a line round
  them. A small one has a head nearly half its height, because at this
  size that's where the person is.

  The one you play has no name and says nothing. The one at the top of
  the tower is twenty-nine, keeps the lamps for the whole kingdom, and
  says plenty.
*/

import { Cel } from "./cel.js?v=k2";

const TAU = Math.PI * 2;
const flat = { curve: false };
const REST = { t: 0, step: 0, w: 0, s: 0, h: 0, c: 0, blink: 0, talk: 0, mad: 0, smile: 0, look: 0 };
const wave = (p, at = 0) => Math.sin((p.t + at) * TAU);

/* ---------- small: about 64 high before scaling, feet at 0,0 ---------- */

export function lantern(c, x, y, p, r = 1) {
  c.push({ x, y, rot: wave(p, 0.1) * 0.06 + p.step * 0.12, sx: r });
  c.limb([[-3, 0, 1.2], [0, -3, 1.2], [3, 0, 1.2]], "gold", { bend: true });
  c.shape([[-6, 2], [6, 2], [7, 14], [-7, 14]], "ember", { ...flat, lift: 0.9, puff: 0.6 });
  c.ball(0, 9 + wave(p) * 0.6, 2.6, 3.6, "ember", { line: false, lift: 1, lit: -1, shine: -1 });
  c.limb([[-6, 2, 1.8], [6, 2, 1.8]], "gold"); c.limb([[-7, 15, 2], [7, 15, 2]], "gold");
  c.pop();
}

const boots = (c, p, view, paint, trousers) => {
  const st = p.step * 5;
  if (view === "l") { for (const [x, k] of [[2 + st, 0.7], [-1 - st, 1]]) { const up = Math.max(0, -Math.sign(k - 0.8) * p.step) * 3; c.limb([[0, -16, 4.4], [x, -7 - up, 4]], trousers); c.shape([[x - 8, -up], [x - 6, -6 - up], [x + 1, -9 - up], [x + 5, -7 - up], [x + 5, -up]], paint, { puff: 0.6 }); } return; }
  for (const d of [1, -1]) { const up = Math.max(0, d * p.step) * 4; c.limb([[d * 5, -16, 4.6], [d * 5.4, -7 - up, 4.2]], trousers); c.shape([[d * 5.4 - 5.4, -up], [d * 5.4 - 5, -8 - up], [d * 5.4 + 5, -8 - up], [d * 5.4 + 5.6, -up]], paint, { puff: 0.6 }); }
};

// Eyes for a small face. x is where the face is looking from.
const eyes = (c, p, x, y, iris, gap = 6.4, h = 7.4) => { for (const d of [-1, 1]) c.eye(x + d * gap, y, 5, h, { iris, look: p.look, side: d, lid: p.blink, mad: p.mad }); };

// Whoever's playing says which. The story never needs to know.
export const YOU = { her: false };
export const setHero = (who) => { YOU.her = who === "her"; };

export function hero(c, p, view = "d") {
  const her = p.her ?? YOU.her;
  const st = p.step; const b = Math.abs(st) * -1.6 + wave(p) * 0.5; const sway = wave(p, 0.2) * 1.2 + st * 2;
  const side = view === "l"; const up = view === "u";
  c.push({ rot: -p.s * 0.16 + p.w * 0.1 + p.h * 0.18, y: p.c * 2 });
  if (!up) c.shape([[-9, -33], [9, -33], [side ? 17 + st * 2 : 15 + sway, -9], [side ? 13 : 5, -6], [side ? 2 : -5, -6], [side ? -4 : -15 + sway, -9]], "cloak", { puff: 0.4, lift: 0.34 });
  boots(c, p, view, "bark", "wine");
  if (up) {
    // from behind it's mostly cloak
    c.limb([[-10, -30, 4], [-15 - p.s * 4, -20, 3.6]], "paper"); c.limb([[10, -30, 4], [14 + p.s * 10, -20 - p.w * 14 - p.s * 14, 3.6]], "paper"); c.ball(14 + p.s * 12, -18 - p.w * 16 - p.s * 17, 3.4, 3.4, "tan");
    c.shape([[-11, -36 + b], [11, -36 + b], [15 + sway * 0.6, -18], [17 + sway, -5], [9 + sway, -8], [2 + sway, -4], [-5 + sway, -8], [-13 + sway, -5], [-15 + sway * 0.6, -18]], "cloak", { puff: 0.45, lift: 0.46 });
    c.mark(-4, -28, -6 + sway, -9, "cloak1"); c.mark(5, -28, 7 + sway, -9, "cloak1");
    c.shape([[-12, -37 + b], [0, -34 + b], [12, -37 + b], [9, -28 + b], [0, -24 + b], [-9, -28 + b]], "cloak", { puff: 0.5, lift: 0.54 }); // the hood, down
  } else if (side) {
    if (her) c.shape([[-6, -34 + b], [6, -34 + b], [7, -21], [12 + sway * 0.6, -8], [-9 + sway * 0.4, -8], [-6, -21]], "paper", { puff: 0.6 }); else c.shape([[-7, -34 + b], [7, -34 + b], [8, -14], [-7, -14]], "paper", { puff: 0.6 });
    c.limb([[-7, her ? -21 : -18, 1.8], [8, her ? -21 : -18, 1.8]], "bark");
    c.shape([[-8, -36 + b], [9, -37 + b], [14, -26], [16 + st * 2 + sway, -10], [6 + sway * 0.5, -12], [2, -24], [-7, -29 + b]], "cloak", { puff: 0.5 });
    c.limb([[-1, -30 + b, 3.8], [-5 - st * 5 - p.s * 10, -21 - p.w * 10, 3.6]], "paper"); c.ball(-7 - st * 6 - p.s * 12, -18 - p.w * 12, 3.4, 3.4, "tan");
  } else {
    if (her) { c.shape([[-9, -34 + b], [9, -34 + b], [8, -22], [15 + sway * 0.5, -8], [6 + sway * 0.5, -6], [0, -9], [-6 + sway * 0.5, -6], [-15 + sway * 0.5, -8], [-8, -22]], "paper", { puff: 0.6 }); for (const d of [-1, 1]) c.mark(d * 4, -18, d * 8 + sway * 0.4, -9, "paper1"); c.limb([[-9, -22, 2], [9, -22, 2]], "bark"); c.px(-1.5, -23, "gold3", 3, 3); } else { c.shape([[-10, -34 + b], [10, -34 + b], [11, -13], [0, -11], [-11, -13]], "paper", { puff: 0.6 }); c.limb([[-11, -18, 2], [11, -18, 2]], "bark"); c.px(-1.5, -19, "gold3", 3, 3); c.mark(0, -31, 0, -21, "paper1"); }
    for (const d of [-1, 1]) { const q = d * st * 4; c.limb([[d * 11, -31 + b, 4.2], [d * 14.6, -20 + q - (d < 0 ? p.w * 12 : 0), 3.8]], "paper"); c.ball(d * 15, -17 + q - (d < 0 ? p.w * 14 : 0), 3.5, 3.5, "tan"); }
    c.shape([[-13, -35 + b], [0, -38 + b], [13, -35 + b], [15, -27 + b], [6, -28 + b], [0, -25 + b], [-6, -28 + b], [-15, -27 + b]], "cloak", { puff: 0.5 }); c.ball(0, -28 + b, 2.6, 2.6, "gold");
  }
  // the head
  const y = -47 + b;
  const ear = (d, back) => c.shape([[d * 10, y - 3], [d * 20, y - 9 + wave(p, 0.1) * 0.8], [d * 27, y - 13 + wave(p, 0.1) * 1.4], [d * 20, y - 1], [d * 11, y + 5]], "tan", { puff: 0.5, lift: back ? 0.4 : 0.5 });
  const tail = wave(p, 0.35) * 1.6 + st * 4;
  if (her && side) {
    // a long tail of it, held up in a ring
    c.shape([[8, y - 16], [18, y - 20], [28 + tail * 0.4, y - 12], [31 + tail, y + 4], [27 + tail * 1.4, y + 22], [22 + tail * 1.6, y + 33], [21 + tail, y + 18], [18, y + 2], [11, y - 7]], "silver", { puff: 0.45, lift: 0.46 }); c.mark(22 + tail * 0.4, y - 10, 25 + tail, y + 14, "silver1");
    c.shape([[2, y - 13], [13, y - 9], [14, y + 2], [10, y + 8], [4, y + 6]], "silver", { puff: 0.5, lift: 0.4 });
    c.shape([[-13, y - 9], [-13, y - 2], [-15.4, y + 1], [-13, y + 3], [-11, y + 8.6], [-3, y + 11.6], [7, y + 8], [10, y - 8], [0, y - 13]], "tan", { puff: 0.6, dim: 0.14 });
    c.eye(-7.6, y + 1, 5, 7.8, { iris: "teal", look: -0.5, lid: p.blink, mad: p.mad, side: -1 }); if (!p.blink) { c.px(-11.4, y - 3.4, "shade0", 2, 1); } c.px(-9, y + 7.6, "red2", 3, 1);
    c.shape([[7, y - 2], [17, y - 9], [25, y - 11 + wave(p, 0.1)], [18, y + 1], [8, y + 6]], "tan", { puff: 0.5 }); c.px(9, y + 6, "gold3", 2, 3);
    c.shape([[-14, y - 3], [-15.6, y - 11], [-9, y - 18], [2, y - 21], [12, y - 17], [15, y - 9], [10, y - 5], [3, y - 9], [1, y + 1], [-1, y + 14], [-5, y + 6], [-4, y - 7], [-9, y - 5], [-12, y + 1]], "silver", { puff: 0.45, lift: 0.58 });
    c.limb([[9, y - 18, 2.6], [14, y - 13, 2.6]], "gold");
  } else if (her && up) {
    ear(-1, true); ear(1, true);
    c.shape([[-14, y - 3], [-14, y - 12], [-7, y - 19], [0, y - 21], [7, y - 19], [14, y - 12], [14, y - 3], [10, y + 8], [0, y + 11], [-10, y + 8]], "silver", { puff: 0.5, lift: 0.46 }); c.mark(-8, y - 12, -3, y - 6, "silver1"); c.mark(8, y - 12, 3, y - 6, "silver1");
    c.shape([[-6, y - 8], [6, y - 8], [10 + tail * 0.4, y + 6], [9 + tail, y + 22], [2 + tail * 1.4, y + 36], [-4 + tail, y + 24], [-9 + tail * 0.4, y + 8]], "silver", { puff: 0.45, lift: 0.56 }); c.mark(-3, y, -2 + tail, y + 22, "silver2"); c.mark(3, y, 4 + tail, y + 18, "silver1"); c.limb([[-5, y - 7, 2.6], [5, y - 7, 2.6]], "gold");
  } else if (her) {
    c.shape([[10, y - 17], [19, y - 20], [26 + tail * 0.4, y - 12], [25 + tail, y + 4], [21 + tail * 1.3, y + 22], [17 + tail, y + 12], [15, y - 4]], "silver", { puff: 0.45, lift: 0.4 });
    c.shape([[-13, y - 10], [13, y - 10], [14, y + 4], [8, y + 9], [-8, y + 9], [-14, y + 4]], "silver", { puff: 0.5, lift: 0.36 });
    ear(-1); ear(1); for (const d of [-1, 1]) c.px(d * 13 - 1, y + 6, "gold3", 2, 3);
    c.shape([[-12, y - 8], [12, y - 8], [12.4, y + 2], [6.4, y + 10], [0, y + 12.6], [-6.4, y + 10], [-12.4, y + 2]], "tan", { puff: 0.6, dim: 0.14 });
    eyes(c, p, 0, y + 2, "teal", 6, 8); if (!p.blink) for (const d of [-1, 1]) c.px(d * 10.4 - 1, y - 2.4, "shade0", 2, 1); c.px(-1.5, y + 8, "red2", 3, 1); for (const d of [-1, 1]) c.px(d * 9.6 - 1, y + 6, "tan2", 2, 1);
    for (const d of [-1, 1]) c.shape([[d * 11, y - 8], [d * 15.6, y - 3], [d * 15, y + 9], [d * 13 + sway * 0.4, y + 21], [d * 10.6, y + 10], [d * 11, y + 1]], "silver", { puff: 0.45, lift: 0.52 });
    c.shape([[-14, y + 1], [-15, y - 9], [-9, y - 17], [1, y - 20], [11, y - 16], [15, y - 8], [14, y + 1], [10, y - 5], [3, y - 11], [-2, y - 6], [-7, y - 1], [-10, y - 4]], "silver", { puff: 0.42, lift: 0.58 }); c.mark(3, y - 18, 3, y - 12, "silver1"); c.limb([[10, y - 18, 2.4], [15, y - 14, 2.4]], "gold");
  } else if (side) {
    c.shape([[4, y - 14], [18, y - 10 + sway * 0.3], [22, y - 1 + sway * 0.4], [15, y + 9], [6, y + 7]], "silver", { puff: 0.5, lift: 0.4 });
    c.shape([[-13, y - 9], [-13, y - 2], [-15.4, y + 1], [-13, y + 3], [-11, y + 9], [-3, y + 12], [8, y + 8], [10, y - 8], [0, y - 13]], "tan", { puff: 0.6, dim: 0.14 });
    c.eye(-7.6, y + 1, 4.6, 7.4, { iris: "teal", look: -0.5, lid: p.blink, mad: p.mad, side: -1 }); c.px(-9, y + 7.6, "tan1", 3, 1);
    c.shape([[7, y - 2], [17, y - 9], [25, y - 11 + wave(p, 0.1)], [18, y + 1], [8, y + 6]], "tan", { puff: 0.5 }); c.px(9, y + 6, "gold3", 2, 3);
    c.shape([[-14, y - 5], [-16, y - 11], [-10, y - 17], [-2, y - 22], [2, y - 17], [12, y - 20], [10, y - 13], [20, y - 12], [14, y - 5], [9, y - 3], [4, y - 6], [2, y + 3], [-2, y - 5], [-7, y + 0], [-8, y - 7], [-12, y - 1]], "silver", { puff: 0.45, lift: 0.56 });
  } else if (up) {
    ear(-1, true); ear(1, true);
    c.shape([[-14, y - 4], [-15, y - 12], [-8, y - 18], [-4, y - 23], [2, y - 18], [9, y - 21], [13, y - 13], [16, y - 8], [14, y + 2], [15, y + 9], [8, y + 7], [4, y + 13], [0, y + 8], [-5, y + 13], [-8, y + 7], [-15, y + 9]], "silver", { puff: 0.5, lift: 0.5 });
    c.mark(-5, y - 8, -7, y + 4, "silver2"); c.mark(4, y - 9, 6, y + 4, "silver2"); c.mark(0, y - 4, 0, y + 5, "silver1");
  } else {
    c.shape([[-14, y - 10], [14, y - 10], [15, y + 6], [9, y + 10], [-9, y + 10], [-15, y + 6]], "silver", { puff: 0.5, lift: 0.36 });
    ear(-1); ear(1); c.px(-12, y + 6, "gold3", 2, 3);
    c.shape([[-12, y - 8], [12, y - 8], [12.6, y + 3], [7, y + 10.5], [0, y + 13], [-7, y + 10.5], [-12.6, y + 3]], "tan", { puff: 0.6, dim: 0.14 });
    eyes(c, p, 0, y + 2, "teal", 6, 7.6); c.px(-1, y + 8, "tan1", 2, 1); c.px(-10, y + 6, "tan1", 1, 1); c.px(8, y + 6, "tan1", 1, 1);
    c.shape([[-14, y + 3], [-16, y - 7], [-11, y - 15], [-5, y - 21], [1, y - 17], [9, y - 20], [12, y - 14], [17, y - 9], [14, y + 3], [11, y - 4], [7, y + 1], [5, y - 6], [1, y + 1], [-3, y - 6], [-7, y + 1], [-10, y - 5]], "silver", { puff: 0.42, lift: 0.56 });
  }
  if (!p.empty) { const at = { d: [-15, -15 - st * 4 - p.w * 14], u: [15 + p.s * 12, -17 - p.w * 16 - p.s * 17], l: [-9 - st * 6 - p.s * 12, -16 - p.w * 12] }[view]; lantern(c, at[0], at[1], p, 0.82); }
  c.pop();
}

export function maren(c, p, view = "d") {
  const b = wave(p) * 0.6; const st = p.step; const sw = wave(p, 0.2) * 1.4 + st * 2;
  const hy = -53 + b;
  if (view !== "u") c.shape([[-13, hy - 12], [13, hy - 12], [18, hy + 4], [17 + sw * 0.6, hy + 22], [20 + sw, hy + 34], [8, hy + 30], [-8, hy + 30], [-19 + sw, hy + 35], [-17 + sw * 0.6, hy + 22], [-18, hy + 4]], "copper", { puff: 0.35, lift: 0.4 });
  // the gown
  c.shape([[-7, -38 + b], [7, -38 + b], [7, -27], [14 + sw * 0.4, -12], [19 + sw, 0], [6, 1.6], [-6, 1.6], [-19 + sw, 0], [-14 + sw * 0.4, -12], [-7, -27]], "teal", { puff: 0.5, lift: 0.5 });
  if (view !== "u") c.shape([[-3, -26], [3, -26], [7 + sw * 0.6, 0], [-7 + sw * 0.6, 0]], "gold", { ...flat, puff: 0.5 }); c.limb([[-18 + sw, -1.6, 1.6], [0, 0, 1.6], [18 + sw, -1.6, 1.6]], "gold", { bend: true });
  c.limb([[-7, -27, 1.6], [0, -25.6, 1.8], [7, -27, 1.6]], "gold", { bend: true });
  for (const d of [-1, 1]) { const q = d * st * 3; const ups = d > 0 ? p.c * 20 : 0; c.limb([[d * 7.6, -35 + b, 3.4], [d * (13 + p.c * 3), -28 + q - ups * 0.4, 3], [d * (12 + (d > 0 ? p.c * 8 : 0)), -20 + q - ups * 1.2, 2.8]], "teal", { bend: true }); c.ball(d * (12 + (d > 0 ? p.c * 9 : 0)), -18 + q - ups * 1.25, 2.6, 2.6, "skin"); }
  c.limb([[0, -40 + b, 3], [0, -37 + b, 3]], "skin"); c.limb([[-7.6, -37 + b, 1.8], [0, -34.6 + b, 2], [7.6, -37 + b, 1.8]], "gold", { bend: true });
  if (view === "u") {
    c.shape([[-13, hy - 10], [0, hy - 17], [13, hy - 10], [18, hy + 6], [15 + sw * 0.5, hy + 20], [17 + sw, hy + 36], [6 + sw, hy + 32], [0 + sw, hy + 38], [-7 + sw, hy + 32], [-17 + sw, hy + 36], [-15 + sw * 0.5, hy + 20], [-18, hy + 6]], "copper", { puff: 0.45, lift: 0.5 }); c.mark(-6, hy - 4, -7, hy + 26, "copper1"); c.mark(6, hy - 4, 8, hy + 26, "copper1"); c.limb([[-11, hy - 12, 1.8], [0, hy - 16, 1.8], [11, hy - 12, 1.8]], "gold", { bend: true }); return;
  }
  const f = view === "l" ? -3 : 0;
  c.shape([[-11 + f, hy - 8], [11 + f, hy - 8], [11.4 + f, hy + 2], [6 + f, hy + 9], [0 + f, hy + 12], [-6 + f, hy + 9], [-11.4 + f, hy + 2]], "skin", { puff: 0.6, dim: 0.1 });
  eyes(c, { ...p, look: p.look || (view === "l" ? -0.6 : 0) }, f, hy + 1, "leaf", 5.4, 6.6); c.px(-1 + f, hy + 7, "red2", 3, 1); c.px(4 + f, hy + 7, "bark0", 1, 1);
  c.shape([[-14, hy + 8], [-15, hy - 6], [-9, hy - 15], [2, hy - 18], [12, hy - 13], [15, hy - 4], [15, hy + 9], [11, hy], [6, hy - 7], [-2 + f, hy - 10], [-9, hy - 5], [-11, hy + 1]], "copper", { puff: 0.42, lift: 0.54 });
  c.limb([[-11, hy - 11, 1.6], [0, hy - 14, 1.8], [11, hy - 11, 1.6]], "gold", { bend: true }); c.shape([[-3, hy - 14], [0, hy - 22], [3, hy - 14]], "gold", flat); c.ball(0, hy - 14.6, 2, 2, "glow");
  for (const d of [-1, 1]) c.px(d * 11 + f, hy + 5, "gold3", 2, 3);
}

// Everybody else: the same bones, dressed differently.
export function folk(c, p, view, o) {
  const b = wave(p) * 0.6; const st = p.step; const W = 10 + (o.wide || 0); const H = o.tall || 0;
  if (o.robe) c.shape([[-W + 1, -34 - H], [W - 1, -34 - H], [W + 4 + wave(p, 0.2) * 0.6, -4], [W + 2, 0], [-W - 2, 0], [-W - 4, -4]], o.coat, { puff: 0.5 });
  else { boots(c, p, view, o.boots || "bark", o.legs || "wine"); c.shape([[-W, -34 - H + b], [W, -34 - H + b], [W + 1.4, -12], [-W - 1.4, -12]], o.coat, { puff: 0.6 }); c.limb([[-W, -18, 1.8], [W, -18, 1.8]], o.belt || "bark"); }
  if (o.front && view !== "u") o.front(c, p, b, W, H);
  for (const d of [-1, 1]) { const q = d * st * 3; const raise = (d > 0 ? o.right : o.left) || 0; c.limb([[d * (W - 0.6), -31 - H + b, 4], [d * (W + 3.6), -21 - H * 0.5 + q - raise * 11, 3.6]], o.sleeve || o.coat); c.ball(d * (W + 4), -18 - H * 0.5 + q - raise * 14, 3.3, 3.3, o.skin || "skin"); }
  const y = -46 - H + b;
  c.push({ x: view === "l" ? -2 : 0, y });
  if (o.back) o.back(c, p, view);
  c.shape([[-12, -8], [12, -8], [12.4, 3], [7, 10], [0, 12], [-7, 10], [-12.4, 3]], o.skin || "skin", { puff: 0.6, dim: 0.14 });
  if (o.ears !== false) for (const d of [-1, 1]) c.ball(d * 12.6, 2, 2.6, 3.4, o.skin || "skin");
  if (view !== "u") { eyes(c, { ...p, look: p.look || (view === "l" ? -0.7 : 0), blink: p.blink || o.lid || 0, mad: o.mad || p.mad }, view === "l" ? -2 : 0, 1, o.iris || "bark", 5.6, o.eye || 6.6); const n = o.nose || o.skin || "skin"; c.px(view === "l" ? -5 : -1, 4, `${n}4`, 2, 1); c.px(view === "l" ? -5 : -1, 5.8, `${n}1`, 2, 1); }
  o.hair(c, p, view);
  c.pop();
  if (o.held) o.held(c, p, b, W, H);
}
const cap = (k, more = {}) => (c, p, view) => { c.shape([[-14, 2], [-15, -8], [-8, -17], [6, -18], [14, -10], [14, 2], [10, -5], [view === "u" ? 0 : -2, view === "u" ? 6 : -9], [-9, -4]], k, { puff: 0.45, ...more }); };
const beard = (k, long = 14) => (c) => c.shape([[-12, 1], [-7, 5], [0, 7], [7, 5], [12, 1], [10, 10], [4, long], [-4, long], [-10, 10]], k, { puff: 0.6 });

export const FOLK = {
  // the kingdom
  queen: { coat: "purple", robe: true, tall: 4, wide: 2, iris: "leaf", skin: "skin", sleeve: "purple", front: (c, p, b) => { c.shape([[-4, -36 + b], [4, -36 + b], [6, 0], [-6, 0]], "paper", { ...flat, puff: 0.5 }); c.limb([[-11, -37 + b, 3], [0, -33 + b, 3.2], [11, -37 + b, 3]], "bone", { bend: true }); }, hair: (c, p, v) => { c.ball(-9, -14, 7, 6, "silver"); c.ball(9, -14, 7, 6, "silver"); cap("silver")(c, p, v); c.shape([[-9, -13], [-10, -22], [-5, -18], [0, -25], [5, -18], [10, -22], [9, -13]], "gold", flat); c.ball(0, -16, 1.8, 1.8, "red"); } },
  brother: { coat: "red", tall: 3, wide: 3, iris: "leaf", belt: "gold", legs: "bone", right: 1, front: (c, p, b) => { c.limb([[-9, -34 + b, 2], [8, -20, 2]], "gold"); }, hair: (c, p, v) => { cap("copper")(c, p, v); if (v !== "u") c.shape([[-3, 6], [-9, 6], [-7, 9], [0, 8], [7, 9], [9, 6], [3, 6]], "copper", { puff: 0.6 }); }, held: (c, p) => { c.limb([[16, -34, 1.6], [16, -56, 1.6]], "bark"); c.shape([[16, -57], [31 + wave(p), -53], [16, -47]], "blue", flat); } },
  baker: { coat: "bone", wide: 5, iris: "bark", sleeve: "bone", skin: "tan", front: (c, p, b) => { c.shape([[-9, -30 + b], [9, -30 + b], [10, -10], [-10, -10]], "paper", { ...flat, puff: 0.5 }); }, hair: (c, p) => { c.shape([[-12, -4], [-13, -14], [-9, -24], [0, -20 + wave(p)], [9, -25], [13, -14], [12, -4]], "bone", { puff: 0.55 }); c.limb([[-12, -6, 2], [12, -6, 2]], "bone"); }, held: (c) => { c.limb([[-22, -18, 3], [-8, -22, 3.2]], "gold"); } },
  smith: { coat: "bark", wide: 6, tall: 2, iris: "teal", skin: "tan", sleeve: "tan", left: 1, front: (c, p, b) => { c.shape([[-8, -34 + b], [8, -34 + b], [11, -8], [-11, -8]], "wine", { ...flat, puff: 0.4 }); }, hair: (c, p, v) => { cap("shade")(c, p, v); c.ball(0, -18, 6, 5, "shade"); c.limb([[-13, -7, 1.8], [13, -7, 1.8]], "red"); }, held: (c) => { c.limb([[-20, -34, 1.8], [-20, -56, 1.8]], "bark"); c.shape([[-29, -64], [-12, -64], [-12, -54], [-29, -54]], "steel", { ...flat, puff: 0.6 }); } },
  child: { coat: "gold", tall: -8, iris: "blue", legs: "blue", eye: 7.4, hair: (c, p, v) => { cap("bark")(c, p, v); for (const d of [-1, 1]) { c.ball(d * 15, 0, 5, 6, "bark"); c.px(d * 12, -4, "red3", 2, 3); } } },
  guardhome: { coat: "blue", tall: 3, wide: 1, iris: "blue", lid: 0.3, belt: "gold", hair: (c) => { c.shape([[-13, -4], [-11, -14], [0, -20], [11, -14], [13, -4]], "steel", { puff: 0.6 }); c.limb([[-16, -4, 1.8], [16, -4, 1.8]], "steel"); c.limb([[0, -19, 1.6], [5, -26, 3], [11, -24, 2]], "blue", { bend: true }); }, held: (c) => { c.limb([[16, 0, 1.6], [16, -58, 1.6]], "bark"); c.shape([[12, -56], [16, -70], [20, -56]], "steel", flat); } },
  // the road
  merchant: { coat: "teal", wide: 5, robe: true, iris: "bark", skin: "tan", front: (c) => c.limb([[-14, -18, 2.4], [14, -18, 2.4]], "orange"), hair: (c, p, v) => { if (v !== "u") beard("shade", 12)(c); c.ball(0, -10, 16, 9, "paper"); c.limb([[-13, -8, 3], [0, -13, 3.4], [13, -10, 3]], "orange", { bend: true }); c.ball(0, -14, 2.6, 2.6, "red"); } },
  camel: null,
  fisher: { coat: "gold", wide: 3, iris: "blue", legs: "blue", boots: "leaf", nose: "pink", hair: (c, p, v) => { if (v !== "u") beard("bone", 15)(c); c.shape([[-13, -5], [-11, -15], [0, -19], [11, -15], [13, -5]], "gold", { puff: 0.6 }); c.limb([[-17, -4, 2], [0, -6, 2.2], [19, -2, 2]], "gold", { bend: true }); }, held: (c, p) => { c.limb([[-14, -16, 1.4], [-30, -58, 1]], "bark"); c.line(-30, -58, -34 + wave(p) * 2, -26, "bone3"); c.ball(-34 + wave(p) * 2, -24, 2.4, 2.4, "red"); } },
  witch: { coat: "moss", robe: true, wide: 1, iris: "purple", skin: "skin", mad: 0.2, hair: (c, p, v) => { c.shape([[-13, 0], [-17, 12], [-10, 16], [-9, 0]], "silver", { puff: 0.5 }); c.shape([[13, 0], [17, 12], [10, 16], [9, 0]], "silver", { puff: 0.5 }); cap("silver")(c, p, v); c.limb([[-21, -7, 2.4], [0, -11, 3], [21, -7, 2.4]], "purple", { bend: true }); c.shape([[-12, -10], [-6, -26], [4, -38 + wave(p)], [12, -40 + wave(p)], [7, -28], [12, -10]], "purple", { puff: 0.5 }); c.limb([[-10, -13, 1.8], [10, -13, 1.8]], "gold"); }, held: (c, p) => { c.limb([[17, 0, 1.8], [17, -44, 2]], "bark"); c.ball(17, -48, 4.6 + wave(p) * 0.4, 4.6, "leaf"); } },
  farmer: { coat: "paper", wide: 4, iris: "bark", legs: "blue", skin: "tan", front: (c, p, b) => { c.shape([[-8, -30 + b], [8, -30 + b], [11, -10], [-11, -10]], "blue", { ...flat, puff: 0.5 }); for (const d of [-1, 1]) c.limb([[d * 6, -34 + b, 1.6], [d * 5, -26, 1.6]], "blue"); }, hair: (c, p, v) => { cap("orange")(c, p, v); c.limb([[-20, -8, 2.2], [0, -11, 2.8], [20, -8, 2.2]], "gold", { bend: true }); c.shape([[-11, -10], [-8, -20], [8, -20], [11, -10]], "gold", { puff: 0.6 }); c.limb([[-10, -12, 1.8], [10, -12, 1.8]], "red"); }, held: (c) => { c.limb([[17, 0, 1.6], [17, -48, 1.6]], "bark"); for (const d of [-4, 0, 4]) c.limb([[17 + d, -48, 1.2], [17 + d, -59, 1]], "steel"); c.limb([[12, -48, 1.4], [22, -48, 1.4]], "steel"); } },
  // the castle
  gardener: { coat: "leaf", wide: 3, iris: "blue", nose: "pink", legs: "bark", hair: (c, p, v) => { if (v !== "u") beard("bone", 17)(c); c.shape([[-13, -4], [-5, -16], [-3, -30], [6, -20], [13, -4]], "red", { puff: 0.6 }); }, held: (c, p) => { c.push({ x: 18, y: -26, rot: 0.3 + wave(p) * 0.1 }); c.limb([[0, 8, 1.4], [0, -2, 1.4]], "red"); c.shape([[-3, -2], [-5, -16], [0, -4], [5, -16], [3, -2]], "steel", flat); c.pop(); } },
  painter: { coat: "purple", tall: 4, iris: "teal", skin: "tan", hair: (c, p, v) => { cap("shade")(c, p, v); if (v !== "u") c.shape([[-1, 6], [-9, 4], [-6, 8], [0, 8], [6, 8], [9, 4], [1, 6]], "shade", { puff: 0.6 }); c.ball(-3, -14, 14, 6, "red"); c.px(-3, -20, "red3", 2, 3); }, held: (c, p) => { c.ball(-16, -20, 9, 7, "bark"); for (const [x, y, k] of [[-20, -22, "red2"], [-15, -24, "gold3"], [-12, -19, "blue2"], [-18, -17, "leaf2"]]) c.px(x, y, k, 2, 2); c.limb([[15, -24, 1.2], [20, -38 + wave(p) * 2, 1]], "bark"); c.px(20, -40 + wave(p) * 2, "red2", 2, 3); } },
  peddler: { coat: "purple", robe: true, wide: 4, iris: "gold", skin: "tan", back: (c, p) => { c.shape([[-20, -26], [20, -26], [22, 10], [-22, 10]], "bark", { ...flat, puff: 0.4 }); for (const [x, y, k] of [[-15, -33, "gold"], [-4, -34, "teal"], [8, -34, "red"], [17, -31, "steel"]]) c.ball(x, y + wave(p, x) * 0.6, 5, 5, k); c.limb([[-21, -27, 2], [21, -27, 2]], "gold"); }, hair: (c, p, v) => { c.shape([[-15, 8], [-16, -7], [-8, -17], [6, -18], [16, -8], [15, 8], [10, 1], [8, -7], [0, -10], [-8, -7], [-10, 1]], "purple", { puff: 0.45 }); if (v !== "u") c.shape([[-12, 4], [0, 7], [12, 4], [11, 13], [0, 16], [-11, 13]], "orange", { puff: 0.5 }); } },
  cook: { coat: "bone", wide: 7, iris: "bark", nose: "pink", mad: 0.5, front: (c, p, b) => { c.shape([[-10, -28 + b], [10, -28 + b], [12, -9], [-12, -9]], "red", { ...flat, puff: 0.4 }); }, hair: (c, p) => { c.shape([[-1, 6], [-10, 5], [-7, 9], [0, 8], [7, 9], [10, 5], [1, 6]], "shade", { puff: 0.6 }); c.shape([[-12, -5], [-13, -20], [-8, -28], [0, -24 + wave(p)], [8, -29], [14, -20], [12, -5]], "bone", { puff: 0.5 }); }, held: (c, p) => { c.limb([[-19, -22, 1.8], [-26, -44 + wave(p) * 2, 1.8]], "bark"); c.ball(-27, -47 + wave(p) * 2, 5, 4, "bark"); } },
  ghost: { coat: "ice", robe: true, iris: "blue", skin: "ice", wide: 1, lid: 0.3, hair: (c, p, v) => { cap("ice", { lift: 0.4 })(c, p, v); beard("ice", 13)(c); c.limb([[-15, -6, 2], [15, -6, 2]], "steel"); } },
  maid: { coat: "shade", robe: true, iris: "leaf", front: (c, p, b) => { c.shape([[-6, -32 + b], [6, -32 + b], [9, -2], [-9, -2]], "bone", { ...flat, puff: 0.5 }); }, hair: (c, p, v) => { cap("gold")(c, p, v); c.ball(0, -18, 6, 5, "gold"); c.limb([[-12, -10, 2.4], [0, -14, 2.8], [12, -10, 2.4]], "bone", { bend: true }); }, held: (c) => { c.limb([[17, 0, 1.6], [17, -36, 1.6]], "bark"); c.shape([[12, 0], [14, -9], [20, -9], [23, 0]], "gold", { puff: 0.5 }); } },
};
delete FOLK.camel;

/* ---------- large: head and shoulders, for talking, with the chin at 0,0 ---------- */

// An eye with a lid, a lash and somebody behind it.
function fineEye(c, x, y, d, { iris, look = 0, lid = 0, mad = 0, w = 7, h = 5, lash = 1, ink = "shade" }) {
  const up = h * (1 - lid);
  if (lid >= 0.95) { c.limb([[x - w, y + 1, 0.8], [x, y + h * 0.7, 1.2], [x + w, y + 1, 0.8]], ink, { bend: true, lit: 2, dim: 2 }); if (lash > 1) c.limb([[x + d * w, y + 1, 1], [x + d * (w + 3), y - 1, 0.7]], ink, { lit: 2, dim: 2 }); return; }
  const inn = y + mad * 1.6;
  c.shape([[x - d * w, inn + 0.6], [x - d * w * 0.4, y - up + mad * 1.4], [x + d * w * 0.45, y - up], [x + d * w, y - 1], [x + d * w * 0.5, y + h * 0.72], [x - d * w * 0.4, y + h * 0.7]], "bone", { puff: 0.5, line: false, lift: 0.7 });
  const ix = x + look * w * 0.34; const r = h * 0.86;
  c.ball(ix, y - up * 0.08, r * 0.86, Math.min(r, up * 0.96), iris, { line: false, lit: 2, dim: 0.52 });
  c.ball(ix, y - up * 0.08, r * 0.44, r * 0.52, ink, { line: false, lit: 2, dim: 2 });
  c.ball(ix - r * 0.36, y - up * 0.5, r * 0.24, r * 0.24, "bone", { line: false, lift: 1, dim: -1, lit: -1, shine: -1 }); c.ball(ix + r * 0.3, y + r * 0.34, r * 0.16, r * 0.16, "bone", { line: false, lift: 1, dim: -1, lit: -1 });
  // the lid, and the lash off the end of it
  c.limb([[x - d * (w + 0.4), inn + 0.4, 0.5], [x - d * w * 0.4, y - up + mad * 1.4, 1.2], [x + d * w * 0.45, y - up - 0.2, 1.4], [x + d * (w + 0.6), y - 1.4, 1]], ink, { bend: true, lit: 2, dim: 2 });
  if (lash > 1) { c.limb([[x + d * (w - 0.6), y - 1.6, 1], [x + d * (w + 3.4), y - 4.4, 0.5]], ink, { lit: 2, dim: 2 }); }
}

export function marenBig(c, p) {
  const b = wave(p); const sm = p.smile; const nod = p.nod || 0;
  const hair = (pts, more) => c.shape(pts, "copper", { puff: 0.34, ...more });
  // a great deal of hair, behind
  hair([[-24, -46], [-6, -58], [18, -56], [34, -38], [38, -12], [33, 10], [42, 30 + b], [36, 54 + b], [24, 60 + b], [6, 40], [-14, 40], [-30, 52 + b], [-41, 36 + b], [-34, 14], [-39, -8], [-33, -32]], { lift: 0.32 });
  // shoulders, the gown, the collar
  c.shape([[-14, 14], [14, 14], [34, 22], [46, 34], [52, 62], [-52, 62], [-46, 34], [-34, 22]], "teal", { puff: 0.4, lift: 0.52 });
  c.mark(-22, 30, -28, 60, "teal1"); c.mark(22, 30, 28, 60, "teal1");
  c.shape([[-10, 24], [0, 30], [10, 24], [13, 62], [-13, 62]], "gold", { ...flat, puff: 0.4 }); for (let i = 0; i < 3; i += 1) c.ball(0, 38 + i * 9, 2.4, 2.4, "red");
  for (const d of [-1, 1]) { c.shape([[d * 26, 20], [d * 44, 26], [d * 53, 40], [d * 40, 44], [d * 28, 34]], "gold", { puff: 0.5 }); for (let i = 0; i < 4; i += 1) c.limb([[d * (31 + i * 6), 36 + i * 1.6, 1.8], [d * (32 + i * 6.4), 44 + i * 1.6, 1.4]], "gold"); }
  c.push({ x: nod * 1.4, y: b * 0.8 });
  c.shape([[-8, -6], [8, -6], [9, 14], [17, 21], [0, 27], [-17, 21], [-9, 14]], "skin", { puff: 0.5, dim: 0.34 }); // neck
  c.shape([[-7, 1], [0, 6], [8, 0], [7, 8], [0, 11], [-6, 8]], "skin", { puff: 0.4, line: false, lift: 0.1, lit: 2, dim: 0.9 });
  c.shape([[-17, 15], [-11, 20], [0, 24], [11, 20], [17, 15], [21, 22], [0, 33], [-21, 22]], "gold", { puff: 0.5 }); c.ball(0, 27, 4.4, 4.4, "gold"); c.ball(0, 27, 2.8, 2.8, "ember", { line: false }); // the keeper's collar: a lamp
  c.push({ rot: nod * 0.05 });
  // the face
  c.shape([[-20, -32], [-12, -44], [0, -47], [12, -44], [20, -32], [20.6, -20], [17, -8], [9, 1], [0, 5], [-9, 1], [-17, -8], [-20.6, -20]], "skin", { puff: 0.36, lift: 0.62, dim: 0.26 });
  for (const d of [-1, 1]) for (let i = 0; i < 5; i += 1) c.px(d * (11 + i * 1.2), -9.6 + (i % 2) * 1.3, "pink2");
  const o = { iris: "leaf", look: p.look * 0.8 - 0.05, mad: p.mad * 0.6 + 0.15, lash: 2, w: 6.4, h: 5 };
  for (const d of [-1, 1]) { c.shape([[d * 3, -21], [d * 9, -28.4], [d * 17, -24], [d * 9, -24]], "wine", { line: false, puff: 0.5, lift: 0.3, lit: 2 }); fineEye(c, d * 9.6, -19, d, { ...o, lid: Math.max(p.blink, 0.12 + (d > 0 ? 0 : 0.1) * sm) }); }
  c.limb([[-15.6, -28.6 + p.mad * 0.6, 0.7], [-10, -31.4, 1.3], [-4, -28.6 + p.mad * 2, 1.1]], "copper", { bend: true, lit: 2, dim: 0.9 }); c.limb([[4, -29 + p.mad * 2 - sm, 1.1], [10, -33 - sm * 1.6, 1.3], [16, -29.6 - sm, 0.7]], "copper", { bend: true, lit: 2, dim: 0.9 });
  c.mark(-1, -15, -2, -10.4, "skin2"); c.px(-2.4, -10, "skin1", 1.6, 1); c.px(1, -10, "skin1", 1.2, 1); c.px(-1, -13, "skin4", 1, 2);
  // the mouth. She's usually about to say something
  const t = p.talk; const q = sm * 1.8;
  if (t > 0.15) { c.shape([[-6, -4.6 - q * 0.6], [0, -5.6], [6.6, -5 - q], [4.6, -2 + t * 3], [0, -1 + t * 4], [-4, -2 + t * 3]], "wine", { line: false, lit: 2, dim: 2 }); c.shape([[-4, -4.6], [4, -4.8], [3, -3.4], [-3, -3.4]], "bone", { ...flat, line: false, lift: 1 }); }
  c.shape([[-6.4, -4.4 - q * 0.6], [-2.4, -6.6], [0, -5.8], [2.4, -6.8], [7, -5 - q], [2, -4.4], [-2, -4.2]], "red", { puff: 0.4, line: false, dim: 0.5 }); c.shape([[-5, -3.8 + t * 2.6], [0, -3.4 + t * 3.6], [5.4, -4.2 + t * 2.4], [3, -1 + t * 4], [-2.6, -0.8 + t * 4]], "red", { puff: 0.4, line: false }); c.px(-1.6, -2.4 + t * 3.6, "red4", 1.6, 1); c.ball(9.4, -4.4 + 1.6, 0.8, 0.8, "bark", { line: false, lit: 2, dim: 2 });
  // hair in front: parted, and thrown over one shoulder
  hair([[6, -49], [18, -50], [29, -36], [31, -16], [27, 0], [33, 20], [30, 40 + b], [22, 48 + b], [19, 30], [21, 12], [17, -4], [22, -20], [18, -34]], { lift: 0.52 });
  hair([[8, -50], [-6, -54], [-22, -48], [-32, -32], [-33, -14], [-27, 2], [-36, 18], [-38, 36 + b], [-30, 52 + b], [-22, 40 + b], [-24, 24], [-17, 8], [-22, -8], [-19, -24], [-8, -36], [4, -42]], { lift: 0.56 });
  for (const [x0, y0, x1, y1, x2, y2] of [[-14, -46, -26, -30, -27, -12], [-27, -6, -30, 20, -33, 34], [18, -44, 26, -28, 25, -10], [24, 2, 27, 20, 26, 36], [-6, -48, -18, -38, -22, -26]]) { c.mark(x0, y0, x1, y1, "copper4"); c.mark(x1, y1, x2, y2, "copper4"); }
  for (const d of [-1, 1]) { const x = d * 20.6; c.line(x, -8, x, -4, "gold2"); c.shape([[x, -5], [x + 2, -1], [x + 5, 0], [x + 2, 2], [x, 6], [x - 2, 2], [x - 5, 0], [x - 2, -1]], "gold", { ...flat, lift: 0.8 }); } // stars
  // the circlet
  c.limb([[-25, -36, 1.8], [-12, -44, 2], [2, -46, 2.2], [14, -44, 2], [26, -36, 1.8]], "gold", { bend: true }); c.shape([[-3, -46], [2, -58], [7, -46], [2, -42]], "gold", { ...flat }); c.ball(2, -47, 3, 3.6, "glow"); for (const d of [-1, 1]) c.shape([[2 + d * 9, -45], [2 + d * 11, -52], [2 + d * 14, -43]], "gold", flat);
  c.pop(); c.pop();
}

export function heroBig(c, p) {
  const b = wave(p); const sm = p.smile; const her = p.her ?? YOU.her;
  if (her) { c.shape([[14, -52], [34, -58], [48, -40], [48 + b, -8], [42 + b, 26], [32 + b, 50], [28, 20], [24, -16]], "silver", { puff: 0.35, lift: 0.36 }); c.mark(38, -44, 40 + b, 10, "silver1"); c.mark(32, -40, 33, 6, "silver1"); }
  c.shape([[-26, -40], [0, -54], [26, -40], [30, -10], [26, 12], [14, 8], [-14, 8], [-26, 12], [-30, -10]], "silver", { puff: 0.35, lift: 0.3 });
  for (const d of [-1, 1]) { c.shape([[d * 18, -24], [d * 34, -34 + b * 0.6], [d * 50, -44 + b], [d * 40, -22 + b * 0.4], [d * 20, -9]], "tan", { puff: 0.4, lift: 0.52 }); c.mark(d * 24, -22, d * 38, -32, "tan1"); c.ball(d * 22, -9, 2, 2.6, "gold"); if (her) c.limb([[d * 22, -7, 0.8], [d * 22, 2, 1.8]], "gold"); }
  c.shape([[-12, 12], [12, 12], [30, 18], [42, 30], [48, 62], [-48, 62], [-42, 30], [-30, 18]], "paper", { puff: 0.4 });
  c.shape(her ? [[-6, -6], [6, -6], [6.6, 14], [0, 20], [-6.6, 14]] : [[-7.6, -6], [7.6, -6], [9, 14], [0, 22], [-9, 14]], "tan", { puff: 0.5, dim: 0.34 });
  c.shape([[-14, 11], [0, 24], [14, 11], [36, 18], [48, 34], [52, 62], [22, 62], [15, 38], [0, 31], [-15, 38], [-22, 62], [-52, 62], [-48, 34], [-36, 18]], "cloak", { puff: 0.35, lift: 0.5 }); c.mark(-28, 30, -34, 60, "cloak1"); c.mark(28, 30, 34, 60, "cloak1"); c.ball(0, 30, 5, 5, "gold"); c.ball(0, 30, 2.4, 2.4, "ember", { line: false });
  c.push({ y: b * 0.7, rot: (p.nod || 0) * 0.05 });
  c.shape(her ? [[-19, -32], [0, -46], [19, -32], [19, -18], [13.6, -6], [6, 1.6], [0, 4.4], [-6, 1.6], [-13.6, -6], [-19, -18]] : [[-20, -32], [0, -46], [20, -32], [20.4, -18], [16.6, -4], [8.6, 3], [0, 6], [-8.6, 3], [-16.6, -4], [-20.4, -18]], "tan", { puff: 0.36, lift: 0.6, dim: 0.26 });
  for (const d of [-1, 1]) fineEye(c, d * 9.4, -17, d, { iris: "teal", look: p.look * 0.8, lid: Math.max(p.blink, 0.04), mad: p.mad * 0.7 + (her ? 0.1 : 0), w: 6.4, h: her ? 6.4 : 5.6, lash: her ? 2 : 0 });
  for (const d of [-1, 1]) c.limb([[d * 15, -28 + p.mad * -1, 0.8], [d * 9, -29.6 - (her ? 1 : 0), her ? 1.1 : 1.8], [d * 4, -27.6 + p.mad * 2.4, her ? 0.9 : 1.4]], "silver", { bend: true, lit: 2, dim: 0.9 });
  c.mark(-1, -13, -2, -8.6, "tan1"); c.px(-2, -8, "tan1", 2, 1); for (const [x, y] of [[-12, -8], [-9, -6.6], [-14, -5.6], [11, -8], [14, -6.4], [9, -6]]) c.px(x, y, "tan1");
  if (her) { c.shape([[-5, -2.6 - sm * 0.5], [-1.6, -4], [0, -3.4], [1.6, -4], [5.6, -3 - sm], [2, -0.6], [-2, -0.4]], "red", { puff: 0.4, line: false, lift: 0.3 }); c.mark(-5, -2.6 - sm * 0.5, 5, -2.8 - sm, "tan0"); } else { c.mark(-4, -2.6 - sm * 0.6, 0, -2, "tan0"); c.mark(0, -2, 5, -2.8 - sm * 1.4, "tan0"); }
  if (her) {
    for (const d of [-1, 1]) c.shape([[d * 18, -40], [d * 26, -30], [d * 27, -8], [d * 24 + b * 0.5, 18], [d * 20, 32 + b], [d * 18, 10], [d * 19, -14]], "silver", { puff: 0.36, lift: 0.5 });
    c.shape([[-24, -18], [-27, -34], [-20, -48], [-6, -57], [10, -56], [23, -46], [27, -32], [24, -18], [18, -30], [8, -42], [0, -32], [-10, -24], [-17, -23]], "silver", { puff: 0.36, lift: 0.58 });
    for (const [x0, y0, x1, y1] of [[6, -54, 6, -43], [-8, -52, -16, -28], [-16, -46, -21, -28], [14, -50, 21, -34]]) c.mark(x0, y0, x1, y1, "silver2");
    c.limb([[18, -53, 3], [28, -46, 3]], "gold");
  } else {
    c.shape([[-23, -8], [-27, -28], [-22, -44], [-10, -54], [-4, -62], [2, -54], [14, -60], [18, -50], [29, -44], [26, -30], [24, -8], [20, -26], [15, -24], [11, -33], [3, -23], [-3, -34], [-9, -24], [-14, -33], [-19, -22]], "silver", { puff: 0.36, lift: 0.56 });
    for (const [x0, y0, x1, y1] of [[-14, -46, -20, -30], [-2, -52, -4, -34], [10, -50, 13, -32], [20, -42, 22, -26]]) c.mark(x0, y0, x1, y1, "silver2");
  }
  c.pop();
}

// w by h, chin about two thirds down.
export function drawBig(id, pose, scale = 1, w = 112, h = 126) {
  const c = new Cel(Math.ceil(w * scale), Math.ceil(h * scale), Math.round((w * scale) / 2), Math.round((h - 60) * scale), scale, "warm");
  const p = { ...REST, ...pose };
  if (id === "maren") marenBig(c, p);
  else heroBig(c, p);
  return c.s;
}

export function drawSmall(id, view, pose, scale = 0.4) {
  const [w, h, ox] = [84, 92, 42];
  const c = new Cel(Math.ceil(w * scale), Math.ceil(h * scale), Math.round(ox * scale), Math.round((h - 4) * scale), scale, "warm");
  const p = { ...REST, ...pose };
  if (id === "hero") hero(c, p, view);
  else if (id === "maren") maren(c, p, view);
  else folk(c, p, view, FOLK[id] || FOLK.gardener);
  return Object.assign(c.s, { ox: Math.round(ox * scale), oy: Math.round((h - 4) * scale) });
}
