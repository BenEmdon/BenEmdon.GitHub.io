/*
  Lamplight Keep: the picture on every card, keepsake and sign.

  Drawn the same way as everybody in the castle, out of round parts with
  a light on them, so a card's sword is the same sort of sword. Each one
  is about eighty units wide with its middle at 0,0. The small marks for
  types and plans are still typed out by hand, in icons.js.
*/

import { Surface, IDX, bayer } from "./pixels.js?v=k3";
import { Cel } from "./cel.js?v=k3";
import { CARDS, ALLIES } from "./cards.js?v=k3";
import { PALS, drawPal, trim } from "./beasts.js?v=k3";
import { step, R } from "./grounds.js?v=k3";

const F = { curve: false };
const HOLE = { lit: 2, dim: 2 };
const box = (c, x0, y0, x1, y1, k, m = {}) => c.shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], k, { ...F, puff: 0.5, ...m });
const stick = (c, x0, y0, x1, y1, k = "bark", r = 2.4) => c.limb([[x0, y0, r], [x1, y1, r]], k);
const flame = (c, x, y, s = 1) => { c.shape([[x - 9 * s, y], [x - 11 * s, y - 11 * s], [x - 4 * s, y - 20 * s], [x + 1 * s, y - 34 * s], [x + 6 * s, y - 19 * s], [x + 11 * s, y - 10 * s], [x + 8 * s, y]], "ember", { puff: 0.6 }); c.shape([[x - 4 * s, y], [x - 5 * s, y - 8 * s], [x, y - 19 * s], [x + 5 * s, y - 8 * s], [x + 4 * s, y]], "ember", { line: false, lift: 1, lit: -1, shine: -1 }); };
const blade = (c, x0, y0, x1, y1, w = 6, k = "steel") => { const a = Math.atan2(y1 - y0, x1 - x0); const [s, o] = [Math.sin(a) * w, Math.cos(a) * w]; const [mx, my] = [x1 - Math.cos(a) * w * 1.8, y1 - Math.sin(a) * w * 1.8]; c.shape([[x0 - s, y0 + o], [mx - s, my + o], [x1, y1], [mx + s, my - o], [x0 + s, y0 - o]], k, { ...F, puff: 0.7 }); c.mark(x0, y0, mx, my, `${k}1`); };
const sword = (c, x, y, a, l = 58) => { c.push({ x, y, rot: a }); blade(c, 0, 0, l, 0, 5); c.limb([[0, -11, 3], [0, 11, 3]], "gold"); c.limb([[-3, 0, 3], [-15, 0, 3]], "bark"); c.ball(-18, 0, 4, 4, "gold"); c.pop(); };
const bolt = (c, x, y, s = 1, k = "gold") => c.shape([[x + 6 * s, y - 30 * s], [x - 14 * s, y + 3 * s], [x - 2 * s, y + 2 * s], [x - 9 * s, y + 30 * s], [x + 16 * s, y - 7 * s], [x + 3 * s, y - 5 * s], [x + 15 * s, y - 30 * s]], k, { ...F, puff: 0.7, lift: 0.62 });
const hand = (c, x, y, d = 1, k = "tan") => { c.limb([[x - 26 * d, y + 12, 8], [x - 12 * d, y + 5, 8]], "paper"); c.ball(x, y, 11, 9, k); for (let i = 0; i < 4; i += 1) c.limb([[x + 7 * d, y - 6 + i * 4, 3], [x + 18 * d, y - 8 + i * 4.6, 2.6]], k); c.limb([[x, y - 6, 3.2], [x + 8 * d, y - 14, 2.6]], k); };
const rock = (c, x, y, r, k = "stone") => { c.shape([[x - r, y + r * 0.5], [x - r * 0.9, y - r * 0.4], [x - r * 0.2, y - r * 0.9], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.2], [x + r * 0.6, y + r * 0.7], [x - r * 0.5, y + r * 0.8]], k, { ...F, puff: 0.7 }); c.mark(x - r * 0.2, y - r * 0.8, x + r * 0.1, y, `${k}1`); };
const leaf = (c, x, y, a, l = 20, k = "leaf") => { c.push({ x, y, rot: a }); c.shape([[0, 0], [l * 0.45, -l * 0.34], [l, 0], [l * 0.45, l * 0.34]], k, { puff: 0.5 }); c.mark(2, 0, l * 0.9, 0, `${k}1`); c.pop(); };
const flake = (c, x, y, r, k = "ice3") => { for (let i = 0; i < 6; i += 1) { const a = (i / 6) * Math.PI * 2; const [dx, dy] = [Math.cos(a), Math.sin(a)]; c.line(x, y, x + dx * r, y + dy * r, k, 2); for (const s of [-0.7, 0.7]) c.line(x + dx * r * 0.6, y + dy * r * 0.6, x + Math.cos(a + s) * r * 0.9, y + Math.sin(a + s) * r * 0.9, "ice4"); } };
const shield = (c, k, trimK = "gold") => { c.shape([[-24, -27], [0, -31], [24, -27], [23, 4], [0, 31], [-23, 4]], trimK, { puff: 0.5 }); c.shape([[-19, -22], [0, -26], [19, -22], [18, 2], [0, 25], [-18, 2]], k, { puff: 0.6 }); };
const face = (c, x, y, k = "tan") => { c.ball(x, y, 17, 18, k); };
const flask = (c, k, glass = "ice") => { c.shape([[-7, -24], [7, -24], [8, -8], [21, 12], [17, 27], [-17, 27], [-21, 12], [-8, -8]], glass, { puff: 0.5 }); c.shape([[-13, 4], [13, 4], [17, 14], [14, 23], [-14, 23], [-17, 14]], k, { puff: 0.5, line: false }); c.limb([[-8, -25, 3], [8, -25, 3]], glass); box(c, -5, -35, 5, -26, "bark"); c.mark(-14, 8, -11, 18, "bone4"); };
const boot = (c, x, y, d = 1, k = "bark") => c.shape([[x - 7 * d, y - 24], [x + 7 * d, y - 24], [x + 8 * d, y - 8], [x + 23 * d, y - 2], [x + 24 * d, y + 8], [x - 8 * d, y + 8]], k, { puff: 0.5 });
const moon = (c, x, y, r) => { c.ball(x, y, r, r, "bone"); };
const curse = (c) => { for (const [x, y, r] of [[-30, -20, 7], [31, -14, 6], [-26, 22, 5], [28, 22, 7]]) c.ball(x, y, r, r * 0.7, "purple", { line: false }); };

const O = {
  shove: (c) => { hand(c, 2, 2); for (const y of [-14, 0, 14]) c.line(27, y, 37, y, "bone4", 2); },
  duck: (c) => { c.ball(3, 8, 24, 16, "gold"); c.ball(-15, -14, 13, 12, "gold"); c.shape([[-26, -14], [-40, -10], [-27, -6]], "orange", { puff: 0.5 }); c.shape([[4, 0], [28, -8], [24, 10], [8, 14]], "gold", { puff: 0.5 }); c.ball(-19, -17, 2.4, 3, "shade", HOLE); c.limb([[-34, 24, 2], [0, 21, 2.4], [36, 24, 2]], "blue", { bend: true }); },
  bruise: (c) => { c.ball(0, 0, 26, 20, "purple", { line: false }); c.ball(-3, 1, 17, 12, "wine", { line: false }); c.ball(-4, 2, 8, 6, "shade", { line: false }); },
  match: (c) => { stick(c, 22, 26, -8, -6, "paper", 3); c.ball(-10, -9, 6, 6, "red"); flame(c, -11, -4, 0.9); },
  swing: (c) => { stick(c, 26, 28, -2, -4, "bark", 4); c.ball(-5, -7, 8, 8, "wine"); flame(c, -8, 0, 1.1); for (let i = 0; i < 5; i += 1) c.px(8 + i * 6, -24 + i * i * 1.4, "ember3", 2, 2); },
  coals: (c) => { for (const [x, y, r] of [[-20, 15, 12], [2, 18, 13], [22, 13, 12], [-8, 4, 11], [12, 2, 11]]) { rock(c, x, y, r, "shade"); c.mark(x - r * 0.4, y, x + r * 0.5, y + 2, "ember2"); } flame(c, -10, -3, 0.62); flame(c, 9, -5, 0.8); },
  allatonce: (c) => { flame(c, -22, 26, 1); flame(c, 22, 26, 1); flame(c, 0, 28, 1.6); },
  kindling: (c) => { for (const [a, b] of [[-28, 24], [-14, 30], [26, -24], [14, -30]]) stick(c, a, 22, b, -2, "bark", 3.4); flame(c, 0, 4, 0.9); },
  bellows: (c) => { c.shape([[-34, 2], [-22, -18], [2, -16], [18, -2], [18, 6], [2, 18], [-22, 20]], "bark", { puff: 0.5 }); for (const x of [-20, -10, 0]) c.mark(x, -14, x, 16, "bark0"); c.limb([[18, 2, 4], [32, 2, 2.4]], "gold"); for (const y of [-6, 2, 10]) c.line(36, y, 42, y, "ember3"); },
  brazier: (c) => { flame(c, 0, 4, 1.2); c.shape([[-26, 0], [26, 0], [16, 15], [-16, 15]], "gold", { puff: 0.6 }); stick(c, -10, 14, -18, 30, "gold"); stick(c, 10, 14, 18, 30, "gold"); },
  forge: (c) => { box(c, -30, -28, 30, 28, "stone", { puff: 0.3 }); c.shape([[-19, 28], [-19, 0], [0, -14], [19, 0], [19, 28]], "shade", HOLE); flame(c, 0, 26, 1); for (const y of [-18, -6]) c.mark(-29, y, 29, y, "stone0"); },
  bonfire: (c) => { flame(c, -13, 18, 1.1); flame(c, 14, 18, 1.1); flame(c, 0, 20, 1.6); for (const [a, b] of [[-28, 22], [28, -22]]) stick(c, a, 26, b, 14, "bark", 4); },
  whip: (c) => { c.limb([[-32, 24, 5], [-18, 6, 4], [4, 14, 3.4], [16, -8, 3], [-2, -20, 2.4], [22, -28, 1.6]], "leaf", { bend: true }); for (const [x, y] of [[-24, 10], [-6, 14], [12, 6], [16, -10], [0, -18]]) c.shape([[x - 3, y], [x, y - 9], [x + 3, y]], "bone", F); },
  bramble: (c) => { for (const o of [-14, 4, 20]) c.limb([[-38, o + 8, 3.4], [-14, o - 10, 3.4], [12, o + 8, 3.4], [38, o - 8, 3.4]], "moss", { bend: true }); for (const [x, y] of [[-26, -8], [-6, 2], [14, -12], [26, 8], [-16, 18], [6, 20]]) c.shape([[x - 3, y], [x + 1, y - 8], [x + 4, y + 1]], "bone", F); c.ball(-2, -14, 7, 6, "red"); c.ball(24, 18, 6, 5, "pink"); },
  herbs: (c) => { for (const a of [-2.4, -2, -1.57, -1.1, -0.7]) { stick(c, 0, 20, Math.cos(a) * 22, 14 + Math.sin(a) * 26, "leaf", 1.6); leaf(c, Math.cos(a) * 14, 14 + Math.sin(a) * 18, a, 22); } c.limb([[-9, 18, 3], [9, 18, 3]], "red"); stick(c, -3, 20, -6, 30, "leaf", 2); stick(c, 3, 20, 6, 30, "leaf", 2); },
  leafy: (c) => { for (const [x, y, a, l] of [[-6, 8, -2.6, 30], [6, 8, -0.5, 30], [0, 4, -1.57, 32], [-4, 12, 2.7, 26], [5, 12, 0.4, 26]]) leaf(c, x, y, a, l); },
  acorn: (c) => { c.shape([[-16, -4], [16, -4], [13, 14], [0, 28], [-13, 14]], "gold", { puff: 0.6 }); c.shape([[-21, -4], [-15, -18], [0, -22], [15, -18], [21, -4]], "bark", { puff: 0.6 }); stick(c, 0, -20, 4, -30, "bark"); },
  hedge: (c) => { for (const [x, y] of [[-27, 12], [-9, 12], [9, 12], [27, 12], [-18, -6], [0, -6], [18, -6]]) c.ball(x, y, 12, 11, "leaf"); box(c, -8, 6, 8, 28, "shade", HOLE); },
  oak: (c) => { stick(c, 0, 30, 0, 0, "bark", 7); for (const [x, y, r] of [[-20, -4, 15], [20, -4, 15], [0, 0, 15], [-10, -17, 15], [12, -17, 14]]) c.ball(x, y, r, r * 0.86, "leaf"); },
  bolt: (c) => bolt(c, 0, 0),
  static: (c) => { c.ball(0, 0, 13, 13, "purple"); for (let i = 0; i < 7; i += 1) { const a = i * 0.9; let [x, y] = [Math.cos(a) * 12, Math.sin(a) * 12]; for (let k = 1; k < 4; k += 1) { const nx = Math.cos(a + (k % 2 ? 0.2 : -0.2)) * (12 + k * 7); const ny = Math.sin(a + (k % 2 ? 0.2 : -0.2)) * (12 + k * 6); c.line(x, y, nx, ny, "gold4", 1); [x, y] = [nx, ny]; } } },
  forked: (c) => { bolt(c, -14, 0, 0.9); bolt(c, 15, 0, 0.9); },
  quick: (c) => { bolt(c, 8, 0, 0.9); for (const y of [-12, 0, 12]) c.line(-34, y, -14 - Math.abs(y) * 0.3, y, "gold4", 2); },
  clap: (c) => { for (const [x, y, r] of [[-18, -10, 13], [18, -10, 13], [0, -16, 16]]) c.ball(x, y, r, r * 0.76, "shade"); bolt(c, 0, 13, 0.6); bolt(c, -20, 13, 0.42); bolt(c, 20, 13, 0.42); },
  vane: (c) => { stick(c, 0, 30, 0, -20, "steel"); stick(c, -30, 2, 26, 2, "steel", 2); c.shape([[24, -5], [36, 2], [24, 9]], "gold", F); c.shape([[-34, -7], [-22, 2], [-34, 11]], "gold", F); c.shape([[-10, -18], [-4, -30], [4, -26], [11, -31], [8, -18]], "copper", { puff: 0.6 }); },
  jar: (c) => { c.shape([[-16, -20], [16, -20], [21, -8], [20, 26], [-20, 26], [-21, -8]], "ice", { puff: 0.4 }); c.ball(0, 2, 15, 9, "shade"); bolt(c, 0, 13, 0.4); box(c, -15, -30, 15, -20, "bark"); },
  sword: (c) => sword(c, -16, 16, -0.78),
  buckler: (c) => { c.ball(0, 0, 28, 28, "steel"); c.ball(0, 0, 21, 21, "blue"); c.ball(0, 0, 8, 8, "gold"); for (let i = 0; i < 8; i += 1) c.ball(Math.cos(i * 0.785) * 24, Math.sin(i * 0.785) * 24, 2, 2, "gold"); },
  parry: (c) => { sword(c, -20, 22, -0.72, 56); sword(c, 20, 22, -2.42, 56); for (let i = 0; i < 6; i += 1) c.line(Math.cos(i) * 6, -4 + Math.sin(i) * 6, Math.cos(i) * 14, -4 + Math.sin(i) * 14, "gold4"); },
  axe: (c) => { stick(c, -20, 30, 12, -26, "bark", 3.6); c.shape([[4, -26], [30, -30], [36, -8], [24, 6], [14, -8]], "steel", { puff: 0.5 }); c.mark(29, -26, 32, -4, "steel4"); },
  bash: (c) => { c.push({ x: -6, sx: 0.9 }); shield(c, "red", "steel"); c.pop(); for (const [x, y] of [[26, -20], [32, 0], [26, 20]]) c.line(x, y, x + 9, y * 1.2, "gold4", 2); },
  whetstone: (c) => { c.shape([[-32, 10], [-22, -2], [28, -2], [34, 10], [26, 22], [-26, 22]], "stone", { ...F, puff: 0.5 }); c.push({ x: -10, y: 0, rot: -0.24 }); blade(c, -22, -7, 38, -9, 5); c.pop(); for (const [x, y] of [[20, -20], [28, -13], [13, -26]]) c.px(x, y, "gold4", 2, 2); },
  plate: (c) => { c.shape([[-26, -20], [-12, -26], [0, -20], [12, -26], [26, -20], [20, -2], [16, 28], [-16, 28], [-20, -2]], "steel", { puff: 0.5 }); c.mark(0, -18, 0, 26, "steel0"); c.mark(-17, 8, 17, 8, "steel0"); for (const d of [-1, 1]) c.ball(d * 26, -15, 9, 9, "steel"); },
  suit: (c) => { c.ball(0, -16, 12, 13, "steel"); c.mark(-9, -15, 9, -15, "ink"); c.shape([[-20, -2], [20, -2], [14, 28], [-14, 28]], "steel", { puff: 0.6 }); for (const d of [-1, 1]) c.ball(d * 20, 2, 7, 7, "steel"); c.limb([[0, -28, 2], [9, -34, 3], [18, -27, 2]], "red", { bend: true }); },
  knives: (c) => { for (const [x, a] of [[-24, -1.9], [-8, -1.68], [8, -1.46], [24, -1.24]]) { c.push({ x, y: 14, rot: a }); blade(c, 0, 0, 38, 0, 4); stick(c, 0, 0, -13, 0, "bark", 3); c.pop(); } },
  icicle: (c) => { for (const [x, l, w] of [[-22, 34, 7], [0, 54, 9], [21, 28, 6]]) c.shape([[x - w, -26], [x + w, -26], [x, -26 + l]], "ice", { ...F, puff: 0.7 }); box(c, -34, -32, 34, -24, "bone"); },
  flake: (c) => { flake(c, 0, 0, 27); flake(c, 28, -18, 9); flake(c, -28, 18, 8); },
  iceshield: (c) => { shield(c, "ice", "blue"); flake(c, 0, -3, 13, "blue2"); },
  snowball: (c) => { c.ball(5, 2, 20, 19, "bone"); for (const y of [-12, 2, 14]) c.line(-34, y, -20, y, "ice4", 2); for (const [x, y] of [[28, -16], [32, 4], [24, 20]]) c.px(x, y, "bone4", 2, 2); },
  shard: (c) => { for (const [x, y, a, l] of [[-14, 22, -1.9, 34], [14, 22, -1.2, 34], [0, 26, -1.57, 56]]) blade(c, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 9, "ice"); },
  window: (c) => { c.shape([[-22, 28], [-22, -8], [0, -30], [22, -8], [22, 28]], "bark", { puff: 0.3 }); c.shape([[-17, 24], [-17, -7], [0, -23], [17, -7], [17, 24]], "ice", { puff: 0.3 }); c.line(0, -24, 0, 24, "bark1", 2); c.line(-17, 4, 17, 4, "bark1", 2); flake(c, -9, 14, 6, "bone4"); flake(c, 9, -5, 6, "bone4"); },
  wind: (c) => { for (const [y, x] of [[-14, 0], [2, -8], [17, 4]]) c.limb([[-36 + x, y, 1.6], [0 + x, y - 4, 3], [22 + x, y - 6, 3], [26 + x, y - 15, 2.6], [15 + x, y - 16, 1.8]], "ice", { bend: true }); flake(c, -24, 24, 7); flake(c, 28, 20, 8); },
  whistle: (c) => { c.shape([[-24, -9], [22, -13], [24, -2], [2, 3], [-24, 4]], "gold", { puff: 0.5 }); c.ball(-17, 7, 14, 13, "gold"); c.ball(-17, 7, 5, 5, "shade", HOLE); for (const y of [-20, -8, 4]) c.line(29, y, 38, y - 4, "bone4", 2); },
  banner: (c) => { stick(c, -20, 32, -20, -30, "bark", 3); c.shape([[-18, -28], [28, -24], [20, -10], [28, 4], [-18, 8]], "red", { ...F, puff: 0.4 }); c.ball(-20, -32, 4, 4, "gold"); c.ball(2, -11, 7, 7, "gold"); },
  breath: (c) => { face(c, -14, 0, "tan"); c.ball(-19, -4, 2, 3, "shade", HOLE); c.ball(0, 6, 4, 3, "wine", HOLE); for (const y of [-6, 5, 16]) c.limb([[8, y, 1.6], [22, y - 3, 2.6], [34, y, 1.6]], "ice", { bend: true }); },
  flask: (c) => { c.shape([[-14, -16], [14, -16], [19, 0], [15, 26], [-15, 26], [-19, 0]], "bark", { puff: 0.5 }); box(c, -6, -28, 6, -16, "steel"); c.limb([[-15, -10, 1.8], [0, -20, 1.8], [15, -10, 1.8]], "red", { bend: true }); c.shape([[-6, 4], [0, -5], [6, 4], [0, 14]], "gold", { puff: 0.6 }); },
  step: (c) => { boot(c, -14, 16, 1, "teal"); boot(c, 8, -4, 1, "teal"); for (const [x, y] of [[-30, 28], [-6, 8]]) c.line(x, y, x + 30, y, "bone1"); },
  smoke: (c) => { for (const [x, y, r] of [[-22, 10, 13], [22, 10, 13], [0, 14, 15], [-12, -8, 13], [13, -10, 13], [0, -20, 10]]) c.ball(x, y, r, r * 0.85, "stone"); for (const d of [-1, 1]) c.px(d * 7, 2, "gold4", 2, 1); },
  glance: (c) => { c.shape([[-32, 0], [-12, -17], [12, -17], [32, 0], [12, 17], [-12, 17]], "bone", { puff: 0.5 }); c.ball(4, 0, 13, 13, "teal"); c.ball(5, 0, 6, 6, "shade", HOLE); c.px(0, -7, "bone4", 2, 2); },
  prism: (c) => { c.shape([[-22, 22], [0, -26], [22, 22]], "ice", { ...F, puff: 0.7 }); c.line(-38, 8, -12, 0, "bone4", 2); ["red2", "orange3", "gold4", "leaf3", "blue3", "purple3"].forEach((k, i) => c.line(12, 2 + i, 40, -8 + i * 6, k, 2)); },
  echo: (c) => { for (const [o, k] of [[14, "shade"], [6, "purple"], [-4, "gold"]]) box(c, -14 + o, -22 + o * 0.8, 14 + o, 18 + o * 0.8, k); c.shape([[-13, -2], [-4, -14], [5, -2], [-4, 10]], "red", F); },
  gravel: (c) => { for (const [x, y, r] of [[-24, 14, 8], [-8, 19, 9], [10, 16, 8], [26, 12, 7], [-14, 0, 7], [4, 2, 8], [20, -6, 6], [-2, -16, 5], [-26, -10, 5]]) rock(c, x, y, r); },
  cobble: (c) => { rock(c, 2, 2, 24); for (const y of [-10, 4, 18]) c.line(-40, y, -28, y, "bone3", 2); },
  rockfall: (c) => { rock(c, -16, 8, 15); rock(c, 14, 14, 17); rock(c, 4, -14, 12); for (const x of [-22, -2, 20]) c.line(x, -32, x, -24, "bone2", 1); },
  rampart: (c) => { box(c, -32, -8, 32, 28, "stone", { puff: 0.3 }); for (const x of [-32, -10, 12]) box(c, x, -22, x + 14, -6, "stone"); for (const y of [4, 16]) c.mark(-31, y, 31, y, "stone0"); for (const [x, y] of [[-14, -4], [10, -4], [-2, 8], [20, 8], [-20, 8], [-10, 20], [12, 20]]) c.mark(x, y, x, y + 8, "stone0"); },
  cairn: (c) => { for (const [y, r] of [[20, 24], [4, 18], [-10, 13], [-23, 8]]) c.ball((y * 7) % 5, y, r, 8.6, "stone"); },
  boulder: (c) => { rock(c, 0, 0, 29); c.mark(-8, -16, 2, 4, "stone0"); c.mark(2, 4, -4, 18, "stone0"); c.ball(14, 14, 7, 4, "moss"); },
  glint: (c) => { for (const [x, y, s] of [[0, 0, 26], [22, -18, 10], [-22, 16, 9]]) for (const [a, b] of [[1, 0], [0, 1]]) c.shape([[x - a * s, y - b * s], [x + b * s * 0.16, y - a * s * 0.16], [x + a * s, y + b * s], [x - b * s * 0.16, y + a * s * 0.16]], "glow", { ...F, line: false, lift: 1 }); },
  sunbeam: (c) => { c.ball(-18, -18, 13, 13, "gold"); for (const [a, b] of [[34, -8], [30, 12], [16, 28], [-2, 32]]) c.shape([[-14, -14], [a, b], [a - 7, b + 6]], "gold", { ...F, line: false, lift: 0.9 }); },
  pilot: (c) => { c.shape([[-13, -10], [13, -10], [16, 18], [-16, 18]], "ember", { ...F, puff: 0.6, lift: 0.7 }); box(c, -17, 16, 17, 25, "gold"); c.shape([[-18, -9], [-7, -21], [7, -21], [18, -9]], "gold", { puff: 0.5 }); c.limb([[-9, -20, 2], [0, -33, 2], [9, -20, 2]], "gold", { bend: true }); stick(c, 0, -10, 0, 17, "gold", 1.4); },
  dazzle: (c) => { c.ball(0, 0, 11, 11, "glow", { line: false, lit: -1 }); for (let i = 0; i < 12; i += 1) { const a = (i / 12) * Math.PI * 2; const l = i % 2 ? 23 : 32; c.shape([[Math.cos(a - 0.16) * 13, Math.sin(a - 0.16) * 13], [Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.16) * 13, Math.sin(a + 0.16) * 13]], "gold", { ...F, line: false, lift: 0.9 }); } },
  beacon: (c) => { c.shape([[-9, 30], [-6, -10], [6, -10], [9, 30]], "bone", F); for (const y of [0, 16]) box(c, -7, y, 7, y + 7, "red", { line: false }); box(c, -9, -14, 9, -9, "steel"); box(c, -6, -23, 6, -14, "ember", { lift: 0.9 }); c.shape([[-9, -22], [0, -31], [9, -22]], "red", F); for (const d of [-1, 1]) c.shape([[d * 8, -19], [d * 40, -28], [d * 40, -10]], "gold", { ...F, line: false, lift: 1 }); },
  daybreak: (c) => { c.ball(0, 10, 19, 19, "gold"); for (let i = 0; i < 7; i += 1) { const a = Math.PI + (i / 6) * Math.PI; c.line(Math.cos(a) * 24, 10 + Math.sin(a) * 24, Math.cos(a) * 34, 10 + Math.sin(a) * 34, "gold4", 2); } c.shape([[-42, 12], [-14, 6], [14, 12], [42, 6], [42, 32], [-42, 32]], "moss", { puff: 0.3 }); },
  pinch: (c) => { hand(c, -8, -2, 1, "shade"); c.ball(23, -4, 7, 7, "gold"); },
  listener: (c) => { c.shape([[-14, 24], [-18, -4], [-8, -25], [10, -22], [15, -4], [4, 8], [2, 22]], "shade", { puff: 0.5 }); c.limb([[-7, 12, 2.4], [-9, -6, 2.4], [2, -14, 2.4], [6, -4, 2.4]], "purple", { bend: true }); for (const r of [0, 8, 16]) c.limb([[20 + r, -14, 1.4], [25 + r, -4, 1.6], [20 + r, 6, 1.4]], "purple", { bend: true }); },
  creep: (c) => { for (const [x, l] of [[-28, 24], [-14, 38], [0, 30], [14, 42], [28, 26]]) { c.limb([[x * 1.2, 34, 5], [x, 34 - l * 0.6, 3.6], [x + 4, 34 - l, 2]], "shade", { bend: true }); c.shape([[x + 1, 36 - l], [x + 6, 26 - l], [x + 8, 36 - l]], "purple", F); } for (const d of [-1, 1]) c.px(d * 7, -20, "gold4", 3, 1); },
  bargain: (c) => { box(c, -20, -28, 20, 26, "paper", { puff: 0.2 }); for (const y of [-19, -11, -3]) c.mark(-13, y, 13, y, "paper1"); c.limb([[-12, 10, 1.4], [-4, 5, 1.4], [3, 12, 1.4], [12, 6, 1.4]], "red", { bend: true }); c.ball(12, 20, 7, 7, "red"); c.px(10, 18, "ink", 1, 2); c.px(13, 18, "ink", 1, 2); },
  night: (c) => { moon(c, 0, -2, 22); c.ball(10, -8, 19, 19, "shade", { line: false, lit: 2, dim: 2 }); for (const [x, y] of [[24, 14], [30, -20], [-30, -20], [-28, 18]]) c.px(x, y, "glow4", 2, 2); },
  darklamp: (c) => { c.shape([[-14, -10], [14, -10], [17, 18], [-17, 18]], "shade", { ...F, puff: 0.6 }); flamePurple(c, 0, 15, 0.8); box(c, -18, 16, 18, 25, "steel"); c.shape([[-19, -9], [-7, -21], [7, -21], [19, -9]], "steel", { puff: 0.5 }); c.limb([[-9, -20, 2], [0, -33, 2], [9, -20, 2]], "steel", { bend: true }); },
  bucket: (c) => { c.push({ rot: -0.5, x: 2, y: -6 }); c.shape([[-20, -14], [20, -14], [14, 20], [-14, 20]], "steel", { ...F, puff: 0.6 }); c.ball(0, -14, 20, 6, "blue"); c.limb([[-18, -14, 1.8], [0, -34, 1.8], [18, -14, 1.8]], "steel", { bend: true }); c.pop(); for (const [x, y] of [[-26, 6], [-22, 18], [-32, 20], [-14, 26]]) c.shape([[x, y - 7], [x + 4, y + 2], [x, y + 5], [x - 4, y + 2]], "blue", { puff: 0.6 }); },
  rug: (c) => { c.shape([[-36, 20], [-26, -6], [2, -2], [14, -20], [30, -14], [22, 6], [36, 22]], "red", { puff: 0.3 }); c.mark(-22, 0, 4, 5, "gold3"); c.mark(4, 5, 17, -13, "gold3"); c.mark(-30, 15, 31, 17, "gold3"); for (let i = 0; i < 9; i += 1) c.line(-36 + i * 9, 21, -36 + i * 9, 27, "gold3"); },
  cracker: (c) => { c.push({ rot: -0.5 }); box(c, -20, -9, 14, 9, "red"); for (const x of [-20, -4, 14]) c.limb([[x, -9, 1.6], [x, 9, 1.6]], "gold"); c.limb([[14, 0, 1.6], [24, -6, 1.6], [30, 0, 1.4]], "paper", { bend: true }); c.pop(); for (let i = 0; i < 6; i += 1) c.line(27, -14, 27 + Math.cos(i) * 11, -14 + Math.sin(i) * 11, i % 2 ? "ember4" : "ember2", 2); },
  jaws: (c) => { c.limb([[-32, 12, 4], [0, 20, 4.4], [32, 12, 4]], "steel", { bend: true }); for (const d of [-1, 1]) c.limb([[d * 32, 12, 3], [d * 26, -12, 3], [d * 6, -20, 3]], "steel", { bend: true }); for (let i = 0; i < 7; i += 1) c.shape([[-27 + i * 9 - 4, 14], [-27 + i * 9, -1 - (3 - Math.abs(i - 3))], [-27 + i * 9 + 4, 14]], "steel", F); c.ball(0, 20, 8, 5, "gold"); },
  decoy: (c) => { c.shape([[-13, 28], [-15, 0], [15, 0], [13, 28]], "cloak", { puff: 0.5 }); c.ball(0, -12, 14, 13, "paper"); for (const d of [-1, 1]) { c.shape([[d * 11, -14], [d * 30, -22], [d * 12, -6]], "paper", { puff: 0.5 }); c.px(d * 5, -12, "ink", 2, 2); } c.mark(-5, -5, 5, -5, "ink"); for (const a of [-20, 0, 20]) c.line(a, 28, a * 1.5, 33, "bark2"); },
  snare: (c) => { c.limb([[-30, 26, 3], [-10, 14, 3], [16, 22, 3], [24, 2, 3], [4, -8, 3], [-14, 2, 3], [-4, 14, 3]], "moss", { bend: true }); c.limb([[4, -8, 2.6], [-6, -24, 2], [8, -32, 1.6]], "moss", { bend: true }); for (const [x, y, a] of [[24, 2, -0.6], [-14, 2, 2.8], [-6, -22, 3.4]]) leaf(c, x, y, a, 14); },
  boots: (c) => { boot(c, -12, 18, 1, "steel"); boot(c, 8, 6, 1, "steel"); c.limb([[1, -14, 2.4], [15, -14, 2.4]], "gold"); },
  tinhat: (c) => { c.shape([[-22, 8], [-18, -14], [0, -24], [18, -14], [22, 8]], "steel", { puff: 0.6 }); c.limb([[-32, 9, 4], [0, 13, 4.4], [32, 9, 4]], "steel", { bend: true }); c.ball(0, -24, 4, 4, "gold"); c.mark(0, -20, 0, 8, "steel1"); },
  wing: (c) => { for (const d of [-1, 1]) for (let i = 0; i < 4; i += 1) c.shape([[d * 3, 14 - i * 4], [d * (34 - i * 5), -18 + i * 13 - 8], [d * (28 - i * 4), -8 + i * 12], [d * 6, 18 - i * 3]], "paper", { puff: 0.4 }); },
  helping: (c) => { c.ball(0, 12, 27, 13, "blue"); c.ball(0, 5, 24, 8, "bark"); for (const [x, y] of [[-10, 2], [4, 0], [12, 6]]) c.ball(x, y, 5, 4, "orange"); for (const x of [-10, 2, 14]) c.limb([[x, -8, 1.4], [x + 4, -16, 1.8], [x, -26, 1.2]], "bone", { bend: true }); },
  collar: (c) => { c.ball(0, 2, 28, 20, "red"); c.ball(0, 0, 21, 13, "shade", HOLE); for (let i = 0; i < 7; i += 1) { const a = 0.2 + (i / 6) * 2.74; const [x, y] = [Math.cos(a) * 27, 3 + Math.sin(a) * 19]; c.shape([[x - 4, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + 4, y]], "steel", F); } },
  firewater: (c) => { flask(c, "ember"); flame(c, 0, -30, 0.32); },
  ink: (c) => { c.shape([[-22, 26], [-24, 2], [-10, -8], [10, -8], [24, 2], [22, 26]], "shade", { puff: 0.5 }); box(c, -9, -17, 9, -7, "shade"); c.limb([[2, -12, 1.8], [20, -34, 1.4]], "paper"); c.shape([[6, -17], [30, -38], [22, -20]], "bone", { puff: 0.5 }); box(c, -14, 6, 14, 18, "paper"); },
  fizz: (c) => { c.shape([[-14, -14], [14, -14], [17, 0], [15, 28], [-15, 28], [-17, 0]], "orange", { puff: 0.5 }); box(c, -7, -26, 7, -13, "orange"); box(c, -12, 4, 12, 17, "paper"); for (const [x, y, r] of [[-7, -31, 4], [4, -34, 5], [13, -29, 3], [22, -24, 2]]) c.ball(x, y, r, r, "bone"); },
  moonwater: (c) => { flask(c, "blue"); c.ball(0, 14, 6, 6, "bone", { line: false }); },
  coldfeet: (c) => { curse(c); for (const [x, y] of [[-14, 6], [12, 0]]) { c.shape([[x - 8, y - 22], [x + 4, y - 22], [x + 5, y - 2], [x + 18, y + 5], [x + 17, y + 15], [x - 8, y + 15]], "ice", { puff: 0.5 }); for (let i = 0; i < 3; i += 1) c.ball(x + 17 - i * 4, y + 6 - i, 2.6, 2.6, "ice"); } flake(c, 26, -22, 7); },
  heavyheart: (c) => { curse(c); c.shape([[0, 26], [-25, 0], [-22, -18], [-9, -20], [0, -10], [9, -20], [22, -18], [25, 0]], "stone", { puff: 0.6 }); c.mark(-2, -8, 5, 4, "stone0"); c.mark(5, 4, -3, 14, "stone0"); c.limb([[-14, 24, 1.8], [-20, 32, 1.8]], "steel"); },
  butter: (c) => { curse(c); hand(c, -10, -6, 1, "tan"); c.shape([[10, 14], [28, 10], [31, 20], [13, 25]], "gold", F); for (const x of [4, 14]) c.limb([[x, -2, 2], [x + 1, 6, 2.4]], "gold"); },
  doubt: (c) => { curse(c); c.limb([[-13, -14, 5], [-6, -26, 5], [9, -25, 5], [13, -12, 5], [2, -2, 5], [0, 10, 5]], "purple", { bend: true }); c.ball(0, 24, 5.4, 5.4, "purple"); },
  loud: (c) => { curse(c); boot(c, -6, 14, 1, "red"); c.ball(-6, -10, 5, 5, "gold"); for (const r of [0, 8]) c.limb([[24 + r, -10, 1.6], [30 + r, 2, 1.8], [24 + r, 14, 1.6]], "gold", { bend: true }); },
  penny: (c) => { curse(c); c.ball(0, 0, 23, 23, "copper"); c.ball(0, 0, 17, 17, "copper"); for (const d of [-1, 1]) c.eye(d * 6, -3, 5, 5, { iris: "red", side: d, mad: 0.8 }); c.mark(-7, 8, 7, 8, "ink"); },
  jinx: (c) => { curse(c); c.ball(-2, 6, 18, 14, "shade"); c.ball(-14, -10, 11, 10, "shade"); for (const d of [-1, 1]) { c.shape([[-14 + d * 7, -16], [-14 + d * 9, -28], [-14 + d * 2, -18]], "shade", F); c.px(-15 + d * 4, -11, "gold4", 2, 2); } c.limb([[14, 10, 4], [28, 2, 3], [24, -14, 2.4]], "shade", { bend: true }); },
  // keepsakes
  mug: (c) => { c.shape([[-18, -10], [14, -10], [12, 24], [-16, 24]], "red", { ...F, puff: 0.6 }); c.limb([[13, -3, 3], [25, 4, 3], [12, 15, 3]], "red", { bend: true }); c.ball(-2, -10, 16, 5, "bark"); for (const x of [-9, 3]) c.limb([[x, -17, 1.4], [x + 4, -24, 1.8], [x, -32, 1.2]], "bone", { bend: true }); },
  thimble: (c) => { c.shape([[-16, 22], [-13, -12], [0, -22], [13, -12], [16, 22]], "silver", { puff: 0.6 }); c.limb([[-17, 21, 3], [17, 21, 3]], "silver"); for (let i = 0; i < 9; i += 1) c.px(-8 + (i % 3) * 7, -8 + Math.floor(i / 3) * 8, "silver1", 1, 1); },
  copper: (c) => { c.shape([[-20, 14], [-15, -4], [-9, -18], [9, -18], [15, -4], [20, 14]], "gold", { puff: 0.6 }); c.limb([[-22, 15, 3], [22, 15, 3]], "gold"); c.ball(0, 22, 5, 5, "copper"); c.limb([[-6, -20, 2], [0, -29, 2], [6, -20, 2]], "red", { bend: true }); },
  coin: (c) => { c.ball(0, 0, 23, 23, "gold"); c.ball(0, 0, 17, 17, "gold"); c.shape([[0, -11], [4, -3], [12, -2], [6, 4], [8, 12], [0, 7], [-8, 12], [-6, 4], [-12, -2], [-4, -3]], "gold", { ...F, lift: 0.9 }); },
  lens: (c) => { stick(c, 10, 10, 28, 28, "bark", 4); c.ball(-6, -6, 21, 21, "gold"); c.ball(-6, -6, 16, 16, "ice"); c.mark(-14, -12, -8, -17, "bone4"); },
  slippers: (c) => { for (const [x, y] of [[-12, -4], [8, 12]]) { c.shape([[x - 18, y + 8], [x - 16, y - 6], [x - 2, y - 7], [x + 18, y - 2], [x + 20, y + 8]], "red", { puff: 0.5 }); c.ball(x - 8, y - 5, 8, 4, "shade", HOLE); c.ball(x + 15, y - 5, 5, 5, "bone"); } },
  shell: (c) => { c.shape([[-32, 22], [-22, 8], [20, 8], [34, 2], [36, 12], [24, 24]], "tan", { puff: 0.5 }); c.ball(-4, -2, 23, 21, "copper"); c.limb([[-4, 14, 3], [-16, 2, 3], [-5, -11, 3], [6, -1, 2.6], [-4, 4, 2]], "bark", { bend: true }); stick(c, 30, 2, 34, -9, "tan", 1.6); },
  matchbox: (c) => { c.push({ rot: -0.2 }); box(c, -26, -8, 24, 18, "red"); box(c, -18, -3, 16, 13, "paper"); for (let i = 0; i < 4; i += 1) { stick(c, -14 + i * 9, -8, -12 + i * 9, -20, "paper", 1.8); c.ball(-12 + i * 9, -21, 3, 3, "red"); } c.pop(); },
  cube: (c) => { c.shape([[-20, -8], [0, -20], [20, -8], [20, 14], [0, 26], [-20, 14]], "ice", { ...F, puff: 0.4 }); c.line(-20, -8, 0, 3, "ice4"); c.line(20, -8, 0, 3, "ice4"); c.line(0, 3, 0, 26, "ice4"); c.ball(-22, 26, 8, 3, "blue"); },
  thread: (c) => { for (let i = 0; i < 5; i += 1) c.limb([[-20 + i * 9, 18, 2.6], [-25 + i * 9, 0, 2.6], [-15 + i * 9, -16, 2.6], [-11 + i * 9, 6, 2.6]], "copper", { bend: true }); c.limb([[24, 6, 2], [34, -12, 1.8]], "copper"); },
  thistle: (c) => { stick(c, 0, 32, 0, 6, "leaf"); leaf(c, 0, 22, -0.4, 22, "moss"); leaf(c, 0, 24, 3.5, 22, "moss"); c.ball(0, 2, 12, 11, "leaf"); for (let i = 0; i < 7; i += 1) c.line(0, -4, -15 + i * 5, -28 + Math.abs(i - 3) * 3, i % 2 ? "purple3" : "pink3", 3); },
  candle: (c) => { c.shape([[-11, 26], [-12, 2], [11, 0], [12, 26]], "bone", { ...F, puff: 0.6 }); c.ball(-10, 8, 4, 7, "bone"); flame(c, 0, 0, 0.8); c.ball(0, 27, 22, 5, "gold"); },
  spoon: (c) => { stick(c, 20, 28, -4, -4, "silver", 3); c.push({ x: -13, y: -15, rot: -0.9 }); c.ball(0, 0, 11, 15, "silver"); c.ball(0, 0, 7, 11, "silver", { line: false, lit: 0.9 }); c.pop(); },
  treats: (c) => { c.shape([[-19, 26], [-23, 6], [-10, -10], [10, -10], [23, 6], [19, 26]], "bark", { puff: 0.5 }); c.limb([[-10, -11, 3], [10, -11, 3]], "red"); c.shape([[-12, -14], [-14, -26], [0, -20], [14, -26], [12, -14]], "bark", { puff: 0.5 }); c.limb([[-9, 10, 3], [9, 10, 3]], "bone"); for (const d of [-1, 1]) for (const e of [-3, 3]) c.ball(d * 11, 10 + e, 3.6, 3.6, "bone"); },
  cork: (c) => { c.push({ rot: 0.4 }); c.shape([[-13, -18], [13, -18], [10, 20], [-10, 20]], "tan", { ...F, puff: 0.7 }); for (const [x, y] of [[-5, -8], [4, 0], [-2, 10], [5, -12]]) c.px(x, y, "tan1", 2, 1); c.pop(); },
  trapmap: (c) => { c.shape([[-32, -18], [-10, -23], [10, -16], [32, -21], [32, 18], [10, 23], [-10, 16], [-32, 21]], "paper", { ...F, puff: 0.2 }); c.mark(-10, -22, -10, 16, "paper1"); c.mark(10, -16, 10, 22, "paper1"); for (let i = 0; i < 5; i += 1) c.px(-24 + i * 9, 10 - ((i * 7) % 13), "red2", 2, 1); c.line(18, -8, 26, 0, "red2", 2); c.line(26, -8, 18, 0, "red2", 2); },
  halo: (c) => { c.ball(0, 0, 30, 13, "paper"); c.ball(0, -1, 21, 7, "shade", HOLE); for (const [x, y] of [[-20, -22], [0, -27], [20, -22]]) c.line(x, y, x * 1.2, y - 7, "gold4", 2); },
  nose: (c) => { c.shape([[-4, -28], [6, -28], [10, 0], [23, 13], [17, 25], [-15, 25], [-21, 13], [-8, 0]], "tan", { puff: 0.6 }); for (const d of [-1, 1]) c.ball(1 + d * 8, 21, 4.4, 3, "shade", HOLE); for (const y of [-14, -2]) c.line(30, y, 38, y - 3, "leaf4", 1); },
  hourglass: (c) => { c.shape([[-16, -24], [16, -24], [3, 0], [16, 24], [-16, 24], [-3, 0]], "ice", { ...F, puff: 0.5 }); c.shape([[-9, -13], [9, -13], [0, 0]], "gold", { ...F, line: false }); c.shape([[-12, 22], [0, 11], [12, 22]], "gold", { ...F, line: false }); for (const y of [-27, 27]) c.limb([[-20, y, 3.4], [20, y, 3.4]], "bark"); c.mark(5, -20, 1, -10, "ink"); },
  jester: (c) => { for (const [x, y, k] of [[-28, 6, "red"], [0, -28, "gold"], [28, 6, "blue"]]) { c.shape([[-12, 18], [x * 0.7 - 6, y - 5], [x, y], [12, 18]], k, { puff: 0.5 }); c.ball(x, y + 3, 5, 5, "gold"); } c.limb([[-15, 20, 4], [15, 20, 4]], "purple"); },
  stained: (c) => { c.shape([[-22, 28], [-22, -8], [0, -30], [22, -8], [22, 28]], "steel", { puff: 0.3 }); [[-17, -4, -2, 8, "red"], [2, -4, 17, 8, "blue"], [-17, 11, -2, 24, "gold"], [2, 11, 17, 24, "leaf"]].forEach(([a, b, d, e, k]) => box(c, a, b, d, e, k, { line: false })); c.shape([[-13, -8], [0, -22], [13, -8]], "purple", { ...F, line: false }); },
  crown: (c) => { c.shape([[-26, 16], [-30, -14], [-14, 0], [0, -24], [14, 0], [30, -14], [26, 16]], "gold", { ...F, puff: 0.5 }); box(c, -27, 13, 27, 22, "gold"); for (const [x, k] of [[-14, "red"], [0, "blue"], [14, "red"]]) c.ball(x, 17, 3, 3, k); },
  hood: (c) => { c.shape([[-22, 30], [-26, 6], [-18, -20], [0, -30], [18, -20], [26, 6], [22, 30]], "purple", { puff: 0.4 }); c.shape([[-13, 10], [-14, -8], [0, -20], [14, -8], [13, 10], [0, 17]], "shade", HOLE); c.ball(0, 19, 4, 4, "gold"); },
  pocket: (c) => { c.shape([[-24, -20], [24, -20], [22, 14], [0, 26], [-22, 14]], "blue", { puff: 0.4 }); c.limb([[-25, -19, 3], [25, -19, 3]], "blue"); c.ball(4, 8, 9, 7, "shade", HOLE); c.ball(8, 26, 5, 5, "gold"); for (let i = 0; i < 6; i += 1) c.px(-18 + i * 7, -10, "gold3", 2, 1); },
  glassheart: (c) => { c.shape([[0, 28], [-27, 0], [-24, -19], [-10, -22], [0, -11], [10, -22], [24, -19], [27, 0]], "pink", { puff: 0.6 }); c.mark(-14, -14, -18, -4, "bone4"); c.mark(3, -9, -3, 4, "bone4"); c.mark(-3, 4, 5, 13, "bone4"); },
  skeleton: (c) => { c.ball(-14, -14, 14, 14, "bone"); c.ball(-14, -14, 6, 6, "shade", HOLE); stick(c, -4, -4, 24, 24, "bone", 4); for (const [x, y] of [[12, 12], [21, 21]]) stick(c, x, y, x + 8, y - 8, "bone", 3); },
  rose: (c) => { stick(c, 0, 32, 0, 6, "leaf"); leaf(c, 0, 24, -0.5, 20); c.ball(0, -7, 20, 18, "red"); c.shape([[-13, -9], [0, -19], [13, -9], [0, 3]], "wine", { puff: 0.5 }); for (const d of [-1, 1]) c.eye(d * 7, -5, 5, 5, { iris: "gold", side: d, mad: 0.8 }); },
  candles: (c) => { for (const [x, h] of [[-19, 26], [0, 36], [19, 20]]) { box(c, x - 6, 28 - h, x + 6, 28, "bone"); flame(c, x, 27 - h, 0.5); } },
  drum: (c) => { c.shape([[-24, -8], [24, -8], [22, 20], [-22, 20]], "red", { ...F, puff: 0.4 }); c.ball(0, 20, 22, 7, "red"); for (let i = 0; i < 5; i += 1) { c.mark(-20 + i * 9, -6, -15 + i * 9, 20, "gold3"); c.mark(-12 + i * 9, -6, -16 + i * 9, 20, "gold3"); } c.ball(0, -8, 24, 8, "bone"); stick(c, 6, -12, 30, -30, "bark"); c.ball(6, -12, 4, 4, "bark"); },
  ledger: (c) => { box(c, -22, -26, 20, 26, "wine", { puff: 0.3 }); box(c, -16, -20, 15, 20, "paper", { puff: 0.2 }); for (const y of [-12, -4, 4, 12]) c.mark(-11, y, 10, y, "paper1"); c.ball(20, 14, 8, 8, "gold"); c.limb([[-22, -25, 2], [-22, 25, 2]], "gold"); },
  settings: (c) => { c.ball(0, 2, 20, 20, "bone"); c.ball(0, 2, 13, 13, "bone"); stick(c, -32, 26, -32, -4, "silver", 2); for (const d of [-4, 0, 4]) stick(c, -32 + d, -6, -32 + d, -20, "silver", 1.4); blade(c, 32, 6, 32, -24, 4); stick(c, 32, 6, 32, 27, "bark", 2.4); },
  hat: (c) => { c.shape([[-17, 14], [-15, -28], [15, -28], [17, 14]], "shade", { ...F, puff: 0.6 }); c.limb([[-30, 17, 4], [0, 21, 4.4], [30, 17, 4]], "shade", { bend: true }); box(c, -17, 4, 17, 13, "red"); for (const [x, y] of [[26, -20], [-27, -12], [33, -6]]) c.px(x, y, "gold4", 2, 2); },
  toolbox: (c) => { box(c, -30, -4, 30, 24, "red", { puff: 0.4 }); c.limb([[-14, -5, 2.6], [-12, -20, 2.6], [12, -20, 2.6], [14, -5, 2.6]], "steel"); box(c, -30, -8, 30, 0, "red"); box(c, -6, -4, 6, 7, "steel"); },
  handmirror: (c) => { stick(c, 0, 32, 0, 12, "gold", 4); c.ball(0, -8, 20, 22, "gold"); c.ball(0, -8, 15, 17, "ice"); c.mark(-8, -16, -2, -21, "bone4"); c.mark(-9, -9, 2, -20, "bone4"); },
  // signs and services
  deck: (c) => { for (const [o, a, k] of [[-9, -0.24, "blue"], [0, 0, "red"], [9, 0.24, "gold"]]) { c.push({ x: o, rot: a }); box(c, -14, -22, 14, 22, "paper", { puff: 0.2 }); box(c, -9, -16, 9, 0, k); c.pop(); } },
  hammer: (c) => { stick(c, -16, 28, 8, -10, "bark", 4); c.push({ x: 10, y: -14, rot: -0.55 }); box(c, -18, -10, 18, 10, "steel"); c.pop(); },
  heart: (c) => c.shape([[0, 26], [-26, 0], [-23, -18], [-10, -21], [0, -10], [10, -21], [23, -18], [26, 0]], "red", { puff: 0.6 }),
  scissors: (c) => { blade(c, 4, 2, -20, -28, 5); blade(c, -4, 2, 20, -28, 5); for (const d of [-1, 1]) { c.ball(d * 13, 17, 11, 11, "red"); c.ball(d * 13, 17, 5, 5, "shade", HOLE); } c.ball(0, -1, 3.4, 3.4, "gold"); },
  gift: (c) => { box(c, -22, -6, 22, 26, "blue", { puff: 0.3 }); box(c, -26, -14, 26, -4, "blue"); box(c, -5, -14, 5, 26, "gold"); for (const d of [-1, 1]) c.shape([[0, -14], [d * 17, -28], [d * 19, -15]], "gold", { puff: 0.6 }); },
  pebble: (c) => { c.shape([[-20, 6], [-13, -10], [6, -13], [20, -2], [16, 12], [-10, 14]], "stone", { puff: 0.6 }); c.mark(-8, -6, 2, -8, "stone4"); },
  lantern: (c) => O.pilot(c), dark: (c) => O.darklamp(c),
};
function flamePurple(c, x, y, s) { c.shape([[x - 9 * s, y], [x - 11 * s, y - 11 * s], [x + 1 * s, y - 30 * s], [x + 11 * s, y - 10 * s], [x + 8 * s, y]], "purple", { puff: 0.6 }); c.shape([[x - 4 * s, y], [x - 4 * s, y - 8 * s], [x, y - 17 * s], [x + 4 * s, y - 8 * s], [x + 3 * s, y]], "purple", { line: false, lift: 1 }); }

export const PICTURED = Object.keys(O);
const kept = new Map();
const once = (k, fn) => { if (!kept.has(k)) kept.set(k, fn()); return kept.get(k); };

// Just the thing, on nothing, about 40 * scale * 2 cells wide.
export const thing = (id, scale = 0.42) => once(`t${id}${scale}`, () => {
  if (id.startsWith("ally:")) return trim(drawPal(PALS[id.slice(5)] ? id.slice(5) : "cat", { t: 0.1 }, scale));
  if (!O[id]) return null;
  const c = new Cel(Math.ceil(92 * scale), Math.ceil(82 * scale), Math.round(46 * scale), Math.round(42 * scale), scale, "warm");
  O[id](c);
  return trim(c.s);
});

const BACKS = { fire: "wine", frost: "blue", storm: "purple", steel: "steel", root: "moss", stone: "stone", light: "gold", shadow: "shade", crush: "stone", pierce: "steel", ice: "blue", lightning: "gold", dark: "shade", growth: "moss", none: "bark", curse: "shade" };
// The whole panel, painted behind and all, for the front of a card.
export const panel = (id, w = 48, h = 34, bare = false) => once(`p${id}${bare ? "-" : ""}`, () => {
  const d = CARDS[id];
  const s = new Surface(w, h);
  const back = R[BACKS[["curse", "junk"].includes(d.kind) ? "curse" : d.type || "none"]];
  const trap = d.kind === "trap" || d.kind === "summon";
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const r = Math.hypot((x - w / 2) / (w * 0.6), (y - h * 0.5) / (h * 0.66));
    const ray = d.kind === "spell" || d.kind === "potion" ? (Math.sin(Math.atan2(y - h / 2, x - w / 2) * 10) > 0.3 ? 0.08 : 0) : 0;
    s.px[y * w + x] = trap && y > h - 8 ? step(back, 0.3 + (h - y) * 0.01, x, y) : step(back, 0.62 - r * 0.5 + ray, x, y);
  }
  if (bare) return s;
  const ally = d.icon.startsWith("ally:") && d.icon.slice(5);
  if (ally) { const q = thing(d.icon, Math.min(0.42, 30 / (ALLIES[ally] && ally === "bear" ? 84 : 66))); for (let i = -12; i <= 12; i += 1) for (let j = -2; j <= 2; j += 1) if ((i / 12) ** 2 + (j / 2.4) ** 2 < 1 && bayer(i + 64, j + 64) < 12) s.set((w >> 1) + i, h - 4 + j, "ink"); s.blit(q, (w - q.w) >> 1, h - 4 - q.h); return s; }
  const c = new Cel(w, h, w / 2, h / 2, 0.45, "warm");
  (O[d.icon] || O.deck)(c);
  // A shadow on the panel behind it.
  for (let y = 0; y < h - 1; y += 1) for (let x = 0; x < w - 1; x += 1) if (c.s.px[y * w + x]) { const at = (y + 2) * w + x + 2; if (y + 2 < h && x + 2 < w && bayer(x, y) < 11) s.px[at] = back[0]; }
  s.blit(c.s, 0, 0);
  return s;
});
void IDX;
