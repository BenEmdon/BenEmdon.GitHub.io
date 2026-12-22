/*
  Lamplight Keep: everybody you fight, drawn.

  One function each. It gets a Cel with the ground under its feet at 0,0
  (up is minus) and a pose, and draws itself back to front. The pose is a
  handful of numbers from 0 to 1:

    t  round and round, for breathing        w  drawing back to strike
    s  the strike itself                     h  being hit
    c  doing something clever                f  falling over
    g  gathering for the big one             u  the big one
    mad  the second half of a boss
*/

import { Cel } from "./cel.js?v=k3";
import { Surface } from "./pixels.js?v=k3";

const TAU = Math.PI * 2;
const wave = (p, at = 0, n = 1) => Math.sin((p.t * n + at) * TAU);
const mix = (a, b, t) => a + (b - a) * t;

export const DRAW = {};

DRAW.goose = (c, p) => {
  const up = wave(p);
  const reach = p.s * 22 - p.w * 9;
  const honk = Math.max(p.c, p.s * 0.8);
  const flap = Math.max(p.c, p.h, p.w * 0.6);
  // the far leg, the tail, the far wing
  c.limb([[12, -14, 2.4], [13, -3, 2]], "orange"); c.shape([[6, 0], [13, -5], [21, 0]], "orange", { curve: false });
  c.shape([[20, -30], [38, -42 - up], [34, -32], [40, -30 - up], [30, -20]], "bone");
  if (flap > 0.1) c.shape([[6, -32], [16, -52 - flap * 18], [30, -58 - flap * 14], [28, -46 - flap * 6], [36, -44 - flap * 4], [22, -28]], "silver");
  c.ball(6, -25 + up * 0.7, 24, 15 - up * 0.6, "bone");
  c.limb([[-4, -14, 2.6], [-5 - p.s * 5, -3, 2.2]], "orange"); c.shape([[-14 - p.s * 5, 0], [-5 - p.s * 5, -5], [3 - p.s * 5, 0]], "orange", { curve: false });
  // neck and head
  const hx = -19 - reach + p.h * 10;
  const hy = -64 + reach * 0.75 + up * 1.4 - p.c * 6;
  c.limb([[-8, -27, 11], [-15 - reach * 0.3, -42 + reach * 0.2, 7.5], [hx + 4, hy + 8, 6], [hx, hy, 7]], "bone");
  // the scarf, wages in lieu of
  c.limb([[-20 - reach * 0.35, -39 + reach * 0.3, 3], [-6 - reach * 0.2, -37 + reach * 0.1, 3.4]], "red");
  c.shape([[-7, -38], [2, -32 + up], [4, -22 + up * 2], [-4, -26]], "red");
  c.ball(hx, hy, 10, 9, "bone");
  c.shape([[hx - 6, hy - 1], [hx - 22, hy - honk * 6 + 1], [hx - 20, hy + 3 - honk * 3], [hx - 6, hy + 4]], "orange", { curve: false });
  if (honk > 0.2) { c.shape([[hx - 6, hy + 2], [hx - 19, hy + 5 + honk * 7], [hx - 5, hy + 8]], "orange", { curve: false }); c.shape([[hx - 7, hy + 2], [hx - 15, hy + 2 + honk * 3], [hx - 6, hy + 5]], "wine", { curve: false }); }
  c.eye(hx - 3, hy - 2, 5, 6, { iris: "blue", look: -0.8, mad: 0.8 + p.s * 0.2, side: -1, lid: p.blink });
  // the helmet it was issued
  c.shape([[hx - 9, hy - 6], [hx - 6, hy - 14], [hx + 2, hy - 17], [hx + 9, hy - 12], [hx + 11, hy - 5]], "steel", { puff: 0.6 });
  c.limb([[hx - 12, hy - 5, 2], [hx + 13, hy - 4, 2]], "steel");
  c.limb([[hx + 2, hy - 17, 2], [hx + 8, hy - 23 + up, 3.4], [hx + 15, hy - 21 + up * 2, 2.6]], "red");
  // the near wing
  if (flap > 0.1) c.shape([[-4, -30], [2, -50 - flap * 20], [16, -62 - flap * 16], [16, -50 - flap * 8], [26, -50 - flap * 6], [23, -40 - flap * 2], [30, -36], [16, -22], [2, -22]], "bone", { puff: 0.4 });
  else { c.shape([[-6, -30], [10, -36 - up], [30, -28], [36, -20], [26, -19], [24, -15], [14, -17], [8, -14], [-2, -20]], "bone", { puff: 0.5, lift: 0.42 }); c.mark(10, -24, 26, -22, "bone1"); c.mark(8, -20, 18, -19, "bone1"); }
};

/* ---------- odds and ends they share ---------- */

const flat = { curve: false };
function flower(c, x, y, r, paint, heart = "gold", turn = 0) {
  for (let i = 0; i < 5; i += 1) { const a = turn + (i / 5) * TAU; c.ball(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.66, r * 0.62, r * 0.55, paint, { soft: true }); }
  c.ball(x, y, r * 0.45, r * 0.42, heart);
}
const leaf = (c, x, y, long, wide, rot, paint = "leaf") => { c.push({ x, y, rot }); c.shape([[0, 0], [long * 0.4, -wide], [long, 0], [long * 0.4, wide]], paint, { puff: 0.5 }); c.mark(long * 0.15, 0, long * 0.8, 0, `${paint}1`); c.pop(); };
const teeth = (c, x0, y0, x1, y1, n, size, down = 1, paint = "bone") => { for (let i = 0; i < n; i += 1) { const a = i / n; const b = (i + 1) / n; const m = (a + b) / 2; c.shape([[mix(x0, x1, a), mix(y0, y1, a)], [mix(x0, x1, b), mix(y0, y1, b)], [mix(x0, x1, m), mix(y0, y1, m) + size * down]], paint, { ...flat, lift: 0.8 }); } };
const bolt = (c, x, y, k = "gold", n = 1) => { c.line(x, y, x + 3 * n, y + 4, `${k}3`); c.line(x + 3 * n, y + 4, x, y + 6, `${k}4`); c.line(x, y + 6, x + 4 * n, y + 11, `${k}3`); };
const flame = (c, x, y, r, tall, p, at = 0) => {
  const a = wave(p, at) * r * 0.25;
  c.shape([[x - r, y], [x - r * 0.9, y - tall * 0.4], [x - r * 0.2 + a, y - tall], [x + r * 0.3, y - tall * 0.55], [x + r * 0.8 - a, y - tall * 0.7], [x + r, y - tall * 0.15], [x + r * 0.5, y + r * 0.4], [x - r * 0.5, y + r * 0.4]], "ember", { puff: 0.7, lift: 0.36, line: false });
  c.shape([[x - r * 0.5, y], [x - r * 0.1 + a * 0.6, y - tall * 0.55], [x + r * 0.5, y - tall * 0.1], [x + r * 0.2, y + r * 0.25], [x - r * 0.3, y + r * 0.25]], "ember", { lift: 0.95, line: false });
};

/* ---------- the grounds ---------- */

DRAW.mudlump = (c, p) => {
  const b = wave(p);
  const arm = p.s;
  // root feet, shuffling
  for (const [x, o] of [[-18, 0], [-6, 0.5], [8, 0.25], [20, 0.75]]) c.limb([[x, -10, 3.4], [x - 2 + wave(p, o) * 1.5, -4, 2.6], [x - 6, -1, 1.8]], "bark");
  // the arm behind
  c.limb([[22, -30, 4], [34 - arm * 10, -40 - p.w * 18, 3.4], [38 - arm * 44, -30 - p.w * 26 + arm * 14, 3]], "moss");
  leaf(c, 38 - arm * 44, -30 - p.w * 26 + arm * 14, 13, 5, -0.4 + arm * 2.4);
  // what's planted, back row
  for (const [x, y, k, r, o] of [[-16, -64, "pink", 7, 0], [14, -66, "gold", 6.4, 0.4], [0, -74, "red", 7.6, 0.7]]) { const sway = wave(p, o) * 2 - arm * 8 + p.w * 4 + p.h * 6; c.limb([[x * 0.8, -40, 1.8], [x + sway * 0.4, y + 14, 1.6], [x + sway, y, 1.4]], "moss"); leaf(c, x * 0.9 + sway * 0.2, y + 20, 10, 4, x < 0 ? 3.6 : -0.4); flower(c, x + sway, y, r, k, k === "gold" ? "orange" : "gold", o + p.c * 2); }
  // the earth it's in, which is also its forehead
  c.shape([[-30, -34], [-24, -48 - b], [-10, -52 - b], [6, -50 - b], [22, -50 - b], [30, -36], [0, -30]], "bark", { puff: 0.5 });
  for (const [x, y] of [[-20, -43], [-8, -47], [10, -45], [20, -41]]) c.mark(x, y - b, x + 3, y - b, "bark1");
  // the box
  c.shape([[-32, -36], [32, -36], [27, -7], [-27, -7]], "bark", { ...flat, puff: 0.35, lift: 0.52 });
  for (const y of [-27, -17]) c.mark(-31, y, 31, y, "bark0");
  for (const [x, y] of [[-24, -31], [22, -22], [-20, -12], [12, -31]]) c.mark(x, y, x + 5, y, "bark1");
  for (const x of [-28, 28]) { c.shape([[x - 4, -38], [x + 4, -38], [x + 3 - x * 0.08, -6], [x - 3 - x * 0.08, -6]], "steel", { ...flat, puff: 0.5 }); c.px(x - x * 0.02 - 1, -32, "steel0", 2, 2); c.px(x - x * 0.1 - 1, -13, "steel0", 2, 2); }
  // two knotholes, and somebody in them
  c.ball(-11, -23, 8, 7, "shade", { lit: 2, dim: 2 }); c.ball(10, -23, 8, 7, "shade", { lit: 2, dim: 2 });
  c.eye(-11, -23, 7, 7, { iris: "gold", glow: true, look: -0.5, mad: 0.5 + arm * 0.4, side: -1, lid: p.blink }); c.eye(10, -23, 7, 7, { iris: "gold", glow: true, look: -0.5, mad: 0.5 + arm * 0.4, lid: p.blink });
  c.shape([[-12, -13], [0, -11 + p.c * 2], [12, -13], [8, -9 + arm * 2], [-8, -9 + arm * 2]], "shade", { ...flat, lit: 2 });
  // the arm in front
  c.limb([[-24, -30, 4], [-38 + p.w * 12, -38 - p.w * 20, 3.6], [-38 - arm * 16 + p.w * 18, -22 - p.w * 40 + arm * 10, 3.4]], "moss");
  for (const r of [-0.7, 0, 0.7]) leaf(c, -38 - arm * 16 + p.w * 18, -22 - p.w * 40 + arm * 10, 12, 4.4, 2.5 + r - p.w * 1.4);
  if (p.c > 0.1) for (let i = 0; i < 6; i += 1) c.px(-30 + i * 11, -58 - p.c * 16 + (i % 3) * 7, i % 2 ? "pink3" : "gold3", 2, 2);
};

DRAW.moths = (c, p) => {
  const one = (x, y, r, at, k, flip) => {
    const f = Math.abs(wave(p, at, 2)) * 0.75 + 0.25;
    c.push({ x: x - p.s * (18 + r) + p.w * 6, y: y + wave(p, at) * 4 + p.s * 14 - p.w * 6 + p.h * 5, sx: r / 20, rot: (flip ? 0.15 : -0.15) - p.s * 0.4 });
    for (const d of [1, -1]) {
      const X = (n) => d * n * f;
      c.shape([[X(3), 0], [X(16), 14], [X(28), 16], [X(24), 4], [X(8), -4]], k[1], { puff: 0.4 });
      c.shape([[X(3), -6], [X(14), -26], [X(34), -30], [X(40), -20], [X(32), -4], [X(12), 2]], k[0], { puff: 0.35 });
      c.ball(X(26), -17, 6 * f + 0.6, 6, k[2]); c.ball(X(26), -17, 2.6 * f + 0.4, 2.8, "shade", { line: false, lit: 2 });
      c.mark(X(8), -7, X(33), -25, `${k[0]}1`);
    }
    c.limb([[0, -4, 6], [0, 6, 5.4], [1, 17, 3]], "paper"); for (const yy of [3, 8, 13]) c.mark(-5, yy, 5, yy, "paper1");
    c.ball(0, -10, 7.4, 7, "paper");
    for (const d of [-1, 1]) { c.line(d * 3, -16, d * 9, -25, "bark0"); c.line(d * 9, -25, d * 13, -25, "bark0"); c.line(d * 6, -20, d * 10, -19, "bark0"); }
    c.eye(-3.4, -10, 4.4, 6, { iris: "red", glow: false, look: -0.4, mad: 0.6, side: -1, lid: p.blink }); c.eye(3.6, -10, 4.4, 6, { iris: "red", look: -0.4, mad: 0.6, lid: p.blink });
    c.pop();
  };
  one(25, -72, 15, 0.3, ["orange", "red", "gold"], true);
  one(-29, -66, 13, 0.6, ["pink", "purple", "paper"], false);
  one(0, -40, 24, 0, ["gold", "orange", "red"], false);
  if (p.c > 0.1) for (let i = 0; i < 12; i += 1) c.px(-40 + ((i * 17) % 76), -20 - ((i * 23) % 60) + p.c * 12, i % 2 ? "gold3" : "gold4", 2, 2);
};

// Everybody who draws wages here has the same coat and a different problem.
function guard(c, p, { coat = "red", tall = 0, wide = 0, back, front, hat, face, cape = null, boots = "bark" }) {
  const b = wave(p) * 0.8;
  const lean = p.s * 9 - p.w * 6 - p.h * 7;
  const W = 17 + wide;
  if (cape) c.shape([[-6, -56 - tall], [W + 4, -54 - tall], [W + 14 + wave(p, 0.2) * 3 + p.w * 4 + p.s * 16, -8], [W + 2 + p.s * 12, -4 + b], [0, -10]], cape, { puff: 0.35, lift: 0.36 });
  for (const [x, step] of [[8 + wide * 0.4, 0], [-8 - wide * 0.4 - p.s * 8, p.w * 4]]) { c.limb([[x, -22, 5.6 + wide * 0.14], [x, -7 - step, 5]], coat === "steel" ? "steel" : "wine"); c.shape([[x - 11, -step], [x - 10, -6 - step], [x - 3, -11 - step], [x + 6, -10 - step], [x + 6, -step]], boots, { puff: 0.6 }); }
  c.push({ x: 0, y: 0, rot: -lean * 0.012 });
  if (back) back(b, lean);
  // the body, belted
  c.shape([[-W + 2, -50 - tall + b], [-4, -55 - tall + b], [W - 2, -50 - tall + b], [W + 1, -30], [W + 3, -15], [0, -12], [-W - 3, -15], [-W - 1, -30]], coat, { puff: 0.55, lift: 0.46 });
  c.mark(-3, -52 - tall, -4, -14, `${coat}1`);
  c.limb([[-W - 1, -26, 2.6], [0, -24, 2.8], [W + 1, -26, 2.6]], "bark"); c.shape([[-8, -29], [0, -29], [0, -21], [-8, -21]], "gold", flat); c.px(-5, -26, "gold0", 2, 2);
  // shoulders, then whoever it is
  c.ball(W - 2, -47 - tall + b, 7 + wide * 0.2, 6, "steel"); c.ball(-W + 1, -47 - tall + b, 7 + wide * 0.2, 6, "steel");
  c.push({ x: -2 - lean * 0.4, y: -60 - tall + b * 1.5 });
  face(b);
  hat(b);
  c.pop();
  if (front) front(b, lean);
  c.pop();
}
const mug = (c, p, { skin = "skin", nose = "skin", lid = 0, look = -0.7, mad = 0, w = 5, h = 6, iris = "blue", tash = null, mouth = 0 }) => {
  c.ball(0, -2, 13, 13, skin);
  c.ball(11, 0, 3, 4, skin);
  if (mouth) c.ball(-4, 8, 4, 1 + mouth * 3, "wine", { lit: 2, dim: 0.6 });
  c.eye(-7, -3, w, h, { iris, look, mad, side: -1, lid: Math.max(lid, p.blink) }); c.eye(3, -3, w, h, { iris, look, mad, lid: Math.max(lid, p.blink) });
  if (tash) { c.shape([[-4, 3], [-12, 5], [-17, 3 - p.s * 3], [-15, 9], [-7, 9], [-3, 6], [2, 9], [9, 9], [12, 3 - p.s * 3], [6, 5]], tash, { puff: 0.6 }); }
  c.ball(-4, 2, 4, 3.4, nose);
};
const kettle = (c, y = -7, plume = null, p = null) => { if (plume) c.limb([[1, y - 11, 2.4], [6, y - 19 + wave(p) * 1.2, 4], [14, y - 17 + wave(p, 0.1) * 2, 3]], plume); c.shape([[-13, y], [-10, y - 9], [-1, y - 13], [9, y - 9], [13, y]], "steel", { puff: 0.6 }); c.limb([[-18, y + 1, 2.2], [0, y - 1, 2.6], [17, y + 1, 2.2]], "steel"); };
const hand = (c, x, y, k = "bark") => c.ball(x, y, 5, 4.6, k);
const arm = (c, x0, y0, x1, y1, x2, y2, k) => { c.limb([[x0, y0, 5.4], [x1, y1, 4.8], [x2, y2, 4.4]], k); };

DRAW.gate = (c, p) => {
  const thrust = p.s * 26 - p.w * 14;
  guard(c, p, {
    coat: "leaf", wide: 4,
    face: () => mug(c, p, { lid: 0.42 - p.s * 0.42 - p.h * 0.4, tash: "orange", iris: "teal" }),
    hat: () => kettle(c, -7, "moss", p),
    back: () => {},
    front: () => {
      // a spear somebody has leaned on too often
      const x = -22 - thrust;
      const y = -36 + p.s * 6;
      c.push({ x, y, rot: -0.22 - p.s * 1.05 + p.w * 0.25 });
      c.limb([[0, 34, 1.8], [0, -30, 1.8]], "bark"); c.shape([[-5, -30], [0, -46], [5, -30], [0, -26]], "steel", flat);
      c.pop();
      arm(c, 17, -46, 10 - thrust * 0.5, -34, x + 6, y + 8, "leaf"); hand(c, x + 3, y + 9);
      arm(c, -19, -46, -28 - thrust * 0.4, -38, x, y - 6, "leaf"); hand(c, x, y - 6);
      if (p.c > 0.1) { /* leans on it */ }
    },
  });
};

DRAW.branch = (c, p) => {
  const b = wave(p);
  const s = p.s;
  for (const [x, a] of [[-22, -14], [-6, -8], [12, 10], [24, 18]]) c.limb([[x * 0.6, -14, 6], [x, -5, 4], [x + a * 0.6, -1, 2.2]], "bark");
  // antlers, more or less
  const twig = (x, y, pts, r) => { let q = [x, y]; for (const [dx, dy] of pts) { const n = [q[0] + dx, q[1] + dy]; c.limb([[...q, r], [...n, r * 0.7]], "bark"); q = n; r *= 0.72; } return q; };
  const sway = b * 1.5 + p.h * 5 - s * 6 + p.w * 5;
  for (const [x, y, pts] of [[8, -60, [[8 + sway, -14], [10 + sway, -10], [2, -9]]], [-8, -62, [[-7 + sway, -15], [-9 + sway, -8], [1, -10]]], [2, -64, [[1 + sway, -16], [5 + sway, -10]]], [16, -76, [[10, 0], [6, -6]]], [-14, -78, [[-10, 2], [-5, -6]]]]) twig(x, y, pts, 3.6);
  for (const [x, y, k, r] of [[26, -92, "orange", 0.4], [-26, -92, "red", 3], [8, -94, "gold", -1.2], [34, -80, "orange", 0], [-32, -80, "gold", 3.4]]) leaf(c, x + sway * 1.6, y, 9, 4, r + b * 0.15, k);
  // the far arm
  c.limb([[16, -42, 5], [32 - s * 12, -50 - p.w * 16, 3.6], [38 - s * 52, -38 - p.w * 30 + s * 4, 3]], "bark");
  for (const r of [-6, 0, 6]) c.limb([[38 - s * 52, -38 - p.w * 30 + s * 4, 2.2], [40 - s * 66 + r * 0.4, -30 - p.w * 34 + s * 12 + r, 1.2]], "bark");
  // the stump itself
  c.shape([[-19, -10], [-21, -30], [-17, -52], [-20, -64], [-10, -60], [-4, -68], [4, -60], [14, -66], [17, -50], [21, -30], [22, -10], [0, -5]], "bark", { puff: 0.5, lift: 0.44 });
  for (const [x0, y0, x1, y1] of [[-14, -54, -13, -46], [12, -56, 13, -40], [16, -34, 17, -16], [-17, -26, -15, -12], [5, -18, 6, -9], [-5, -16, -6, -9], [2, -60, 2, -54]]) c.mark(x0, y0, x1, y1, "bark1");
  c.shape([[-21, -34], [-16, -42], [-10, -36], [-17, -26]], "moss", { puff: 0.6 }); c.shape([[10, -62], [18, -58], [17, -50], [11, -54]], "moss", { puff: 0.6 });
  // the hollow
  const open = 6 + p.s * 7 + p.c * 4;
  c.shape([[-13, -28], [-4, -31], [6, -30], [13, -27], [9, -24 + open], [0, -21 + open], [-9, -23 + open]], "shade", { lit: 2, dim: 2 });
  teeth(c, -11, -28, 11, -27, 5, 5, 1, "bark"); teeth(c, -7, -22 + open, 7, -22 + open, 3, 4, -1, "bark");
  c.ball(-8, -42, 6.4, 6, "shade", { lit: 2, dim: 2 }); c.ball(9, -42, 6.4, 6, "shade", { lit: 2, dim: 2 });
  c.eye(-8, -42, 6, 6, { iris: "leaf", glow: true, look: -0.6, mad: 0.9, side: -1, lid: p.blink }); c.eye(9, -42, 6, 6, { iris: "leaf", glow: true, look: -0.6, mad: 0.9, lid: p.blink });
  // the near arm, with knuckles
  const hx = -36 - s * 16 + p.w * 16;
  const hy = -30 - p.w * 44 + s * 12;
  c.limb([[-18, -42, 5.4], [-34 + p.w * 8, -44 - p.w * 18, 4.4], [hx, hy, 4]], "bark");
  for (const [dx, dy] of [[-9, -2], [-7, 7], [1, 10]]) c.limb([[hx, hy, 2.8], [hx + dx, hy + dy, 1.2]], "bark");
};

DRAW.looseend = (c, p) => {
  const b = wave(p) * 2.4;
  const s = p.s;
  c.push({ y: b - p.w * 6 + s * 8 - 4, x: -s * 20 + p.h * 8, rot: -s * 0.22 + p.w * 0.12 });
  // the thread it's losing
  const pts = []; for (let i = 0; i <= 11; i += 1) pts.push([24 + Math.sin(i * 0.9 + p.t * TAU) * (3 + i) - i * 2.6, -14 + i * 1.3 + Math.cos(i * 1.1) * 3 + b * -0.4, 1.7]); c.limb(pts, "red", { bend: true });
  c.limb([[18, -58, 9], [33 - s * 10, -54 - p.w * 16, 8], [36 - s * 40, -38 - p.w * 34 + s * 4, 7]], "red"); c.limb([[34 - s * 40, -36 - p.w * 34 + s * 4, 7.4], [36 - s * 46, -31 - p.w * 38 + s * 6, 7.4]], "paper");
  // the jumper
  c.shape([[-22, -62], [-10, -68], [12, -68], [23, -62], [22, -40], [24, -20], [14, -14], [6, -18], [-2, -12], [-12, -18], [-23, -15], [-21, -40]], "red", { puff: 0.5, lift: 0.46 });
  for (let x = -20; x < 22; x += 5) { c.mark(x, -44, x + 2, -41, "paper3"); c.mark(x + 2, -41, x + 5, -44, "paper3"); c.mark(x, -35, x + 2, -38, "gold3"); c.mark(x + 2, -38, x + 5, -35, "gold3"); c.mark(x, -52, x + 3, -52, "red1"); c.mark(x + 1, -27, x + 4, -27, "red1"); }
  // nobody in it
  c.limb([[-14, -68, 5], [0, -65, 5], [14, -68, 5]], "paper"); c.ball(0, -72, 14, 8, "shade", { lit: 2, dim: 2 });
  c.ball(0, -80 - b * 0.4, 13, 12, "shade", { dim: 0.5, lit: 0.8 });
  c.eye(-6, -80 - b * 0.4, 7, 8, { iris: "gold", glow: true, look: -0.5, mad: 0.4 + s * 0.6, side: -1, lid: p.blink }); c.eye(6, -80 - b * 0.4, 7, 8, { iris: "gold", glow: true, look: -0.5, mad: 0.4 + s * 0.6, lid: p.blink });
  const hx = -38 - s * 14 + p.w * 14;
  const hy = -40 - p.w * 34 + s * 8;
  c.limb([[-18, -58, 9.4], [-33 + p.w * 6, -56 - p.w * 14, 8.4], [hx, hy, 7.4]], "red"); c.limb([[hx, hy + 2, 7.8], [hx - 3, hy + 7, 7.8]], "paper");
  // hair on end
  const zap = p.c > 0.1 || s > 0.4;
  for (let i = 0; i < 4 + (zap ? 5 : 0); i += 1) { const q = (i * 0.37 + p.t * 2) % 1; if (q < 0.6) bolt(c, -40 + ((i * 29 + Math.floor(p.t * 4) * 13) % 80), -92 + ((i * 41) % 74), "gold", i % 2 ? 1 : -1); }
  c.pop();
};

DRAW.puddle = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const open = 5 + p.s * 13 + p.w * 5 + p.c * 6 + b;
  c.shape([[-20, 0], [-18, -7], [-9, -11], [-8, -26], [-12, -34], [12, -34], [8, -26], [9, -11], [18, -7], [20, 0]], "stone", { puff: 0.5 });
  for (const y of [-14, -22]) c.mark(-8, y, 8, y, "stone1"); c.mark(-3, -26, -4, -14, "stone1");
  c.shape([[-20, -4], [-16, -10], [-8, -9], [-12, -2]], "moss", { puff: 0.6 });
  c.push({ x: -s * 14 + p.h * 6, rot: -s * 0.24 + p.w * 0.1, y: s * 6 });
  // the basin is a jaw
  const lid = -46 - open;
  c.shape([[-30, -46], [30, -46], [26, -38], [14, -30], [0, -28], [-14, -30], [-26, -38]], "stone", { puff: 0.5, lift: 0.44 });
  c.ball(0, -46, 29, 6, "wine", { lit: 2, dim: 0.55 });
  c.shape([[-20, -46], [-6, -48 - open * 0.3], [12, -47 - open * 0.3], [22, -46], [0, -41]], "pink", { puff: 0.5 });
  c.ball(0, lid, 28, 6, "wine", { lit: 2, dim: 0.4 });
  teeth(c, -28, -47, 28, -47, 8, 6, -1, "bone");
  // and the water sits on top, minding everybody's business
  c.shape([[-32, lid], [-28, lid - 14], [-16, lid - 26 - b], [0, lid - 30 - b * 2], [15, lid - 25 - b], [28, lid - 13], [32, lid], [0, lid + 7]], "blue", { puff: 0.5, shine: 0.86, lift: 0.5 });
  teeth(c, -28, lid + 3, 28, lid + 3, 8, 6, 1, "bone");
  c.limb([[-31, lid + 1, 2.8], [-16, lid + 5, 3], [0, lid + 6.4, 3], [16, lid + 5, 3], [31, lid + 1, 2.8]], "stone");
  c.eye(-13, lid - 11, 9, 9, { iris: "gold", look: -0.6, mad: 0.7, side: -1, lid: p.blink }); c.eye(8, lid - 11, 9, 9, { iris: "gold", look: -0.6, mad: 0.7, lid: p.blink });
  // somebody's hat feather
  c.push({ x: 18, y: lid - 22 - b, rot: 0.3 + b * 0.06 }); c.shape([[0, 4], [-3, -6], [1, -18], [5, -6]], "orange", { puff: 0.5 }); c.pop();
  c.pop();
  for (let i = 0; i < 3 + p.c * 6; i += 1) { const q = (p.t + i * 0.31) % 1; c.ball(-34 + ((i * 31) % 72), -30 + q * 28 - p.c * 34, 2, 2.8, "blue"); }
};

/* The hedge itself. A rose the size of a cart, and everything it's got hold of. */
DRAW.tangle = (c, p) => {
  const b = wave(p);
  const m = p.mad;
  const s = p.s;
  const u = p.u;
  const vine = (pts, r, k = "moss") => { c.limb(pts.map(([x, y], i) => [x, y, r * (1 - (i / pts.length) * 0.55)]), k, { bend: true }); for (let i = 1; i < pts.length; i += 1) { const [ax, ay] = pts[i - 1]; const [bx, by] = pts[i]; const l = Math.hypot(bx - ax, by - ay) || 1; const mx = (ax + bx) / 2; const my = (ay + by) / 2; const nx = -(by - ay) / l; const ny = (bx - ax) / l; const d = i % 2 ? 1 : -1; c.shape([[mx + nx * d * r * 0.5 - 2, my + ny * d * r * 0.5], [mx + nx * d * (r + 5), my + ny * d * (r + 5)], [mx + nx * d * r * 0.5 + 2, my + ny * d * r * 0.5 + 1]], "red", { ...flat, lift: 0.7 }); } };
  // roots under everything
  for (let i = 0; i < 7; i += 1) { const x = -48 + i * 16; vine([[x * 0.6, -14], [x + wave(p, i * 0.2) * 3, -8], [x * 1.25, -1]], 6, i % 2 ? "moss" : "bark"); }
  // vines behind, reaching
  const lift = p.w * 26 + p.c * 18 + p.g * 30 + u * 40;
  for (const [d, h0, o] of [[1, 0, 0], [-1, 6, 0.3], [1, 24, 0.6], [-1, 28, 0.8]]) {
    const sw = wave(p, o) * 5;
    vine([[d * 24, -36 - h0], [d * (46 + sw * 0.4), -52 - h0 - lift * 0.4], [d * (56 - lift * 0.3) + sw - s * 20, -72 - h0 - lift + s * 34], [d * (46 - lift * 0.5) + sw * 1.6 - s * 38, -88 - h0 * 0.6 - lift * 1.1 + s * 66]], 6.4);
  }
  // the body: hedge, in lumps
  c.ball(-24, -26, 26, 22, "moss"); c.ball(26, -26, 26, 22, "moss"); c.ball(0, -30, 34, 28 + b, "moss");
  for (const [x, y, r] of [[-34, -34, 3.4], [-22, -14, 0.5], [30, -38, -0.6], [38, -20, 0.2], [14, -12, 1.4], [-8, -10, 2], [-40, -20, 3], [20, -26, 0.9], [-18, -40, 3.9]]) leaf(c, x, y, 13, 5, r + b * 0.05);
  for (const [x, y, k] of [[-36, -22, "pink"], [34, -28, "red"], [22, -8, "pink"], [-20, -6, "red"]]) flower(c, x, y + b * 0.4, 5.4, k, "gold", x);
  // other eyes, further in
  for (const [x, y, o] of [[-26, -30, 0], [28, -18, 0.4], [-12, -16, 0.7]]) if ((p.t + o) % 1 < 0.86 || m) { c.ball(x, y, 4.4, 3.6, "shade", { lit: 2, dim: 2 }); c.eye(x, y, 4.4, 4, { iris: m ? "red" : "gold", glow: true, mad: m, side: x < 0 ? -1 : 1 }); }
  // the neck, and the rose
  const hx = -s * 28 + p.h * 9 + wave(p, 0.15) * 2 + p.w * 6;
  const hy = -84 + b * 1.6 + s * 30 - p.w * 9 - p.g * 8 - u * 10;
  vine([[2, -40], [10 + hx * 0.2, -58], [hx + 5, hy + 10]], 10);
  const gape = 0.35 + s * 0.65 + p.c * 0.3 + p.g * 0.35 + u * 0.75 + m * 0.18;
  const R = 26 + gape * 7 + b * 0.6;
  leaf(c, hx + 6, hy + 20, 26, 8, 0.7); leaf(c, hx - 6, hy + 20, 26, 8, 2.4);
  for (let ring = 0; ring < 3; ring += 1) {
    const r = R * (1 - ring * 0.23);
    const n = 8 - ring;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * TAU + ring * 0.5 + (ring % 2 ? 1 : -1) * (p.t * 0.0 + u * 0.5) + b * 0.03;
      c.push({ x: hx + Math.cos(a) * r * 0.62, y: hy + Math.sin(a) * r * 0.55, rot: a });
      c.shape([[-r * 0.36, -r * 0.34], [r * 0.24, -r * 0.42], [r * 0.52, 0], [r * 0.24, r * 0.42], [-r * 0.36, r * 0.34]], m ? "wine" : "red", { puff: 0.45, lift: 0.5 - ring * 0.05 });
      c.pop();
    }
  }
  // its mouth
  const mw = R * 0.52;
  const mh = R * (0.2 + gape * 0.42);
  c.ball(hx, hy, mw, mh, "shade", { lit: 2, dim: 2 });
  if (gape > 0.5) c.ball(hx + 1, hy + mh * 0.45, mw * 0.55, mh * 0.42, "pink");
  for (let i = 0; i < 9; i += 1) { const a = (i / 9) * TAU + 0.2; const e = [hx + Math.cos(a) * mw, hy + Math.sin(a) * mh]; const q = [hx + Math.cos(a) * mw * 0.48, hy + Math.sin(a) * mh * 0.42]; const t = [-Math.sin(a) * 3.2, Math.cos(a) * 3.2]; c.shape([[e[0] + t[0], e[1] + t[1]], q, [e[0] - t[0], e[1] - t[1]]], "bone", { ...flat, lift: 0.78 }); }
  // eyes on the petals, because why not
  for (const d of [-1, 1]) { const ey = hy - R * 0.62; c.ball(hx + d * 12, ey, 8, 7, "shade", { lit: 2, dim: 2 }); c.eye(hx + d * 12, ey, 8, 7, { iris: m ? "red" : "gold", glow: true, look: -0.4, mad: 0.8 + m * 0.2, side: d, lid: p.blink }); }
  // vines in front
  for (const [d, o] of [[1, 0.5], [-1, 0.1]]) {
    const sw = wave(p, o) * 4;
    const ex = d * (54 + sw) - s * 40 - lift * d * 0.3;
    const ey = -30 - lift * 1.3 + s * 18 + sw;
    vine([[d * 30, -20], [d * 48, -14 - lift * 0.3], [d * 60 - s * 14, -24 - lift * 0.8 + sw], [ex, ey]], 7.4);
    leaf(c, ex, ey, 15, 6, d > 0 ? -1.2 : 4.2);
  }
  if (p.g > 0.1) for (let i = 0; i < 14; i += 1) { const a = i * 2.4 + p.t * TAU; const r = (1 - ((p.t * 2 + i * 0.13) % 1)) * 58 + 8; c.px(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, i % 2 ? "leaf4" : "gold3", 2, 2); }
};
DRAW.tangle.boss = true;

/* ---------- the halls ---------- */

DRAW.hound = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const lean = -s * 16 + p.w * 7 + p.h * 8;
  // far legs, tail
  for (const [x, o] of [[24, 0], [-6, 0.5]]) c.limb([[x + lean * 0.2, -24, 6], [x + 2, -12, 4.6], [x + o * 2 - s * 4, -3, 4]], "bark", { dim: 0.6, lit: 2 });
  c.limb([[32, -36, 5], [42, -46 - b * 3, 4], [44 + b * 4, -58 - b * 2, 2.6]], "bark", { bend: true });
  c.ball(14 + lean * 0.3, -32, 23, 15 + b * 0.6, "bark");
  c.ball(-10 + lean * 0.6, -36, 18, 18 + b * 0.6, "bark"); c.shape([[-22 + lean * 0.7, -40], [-10 + lean * 0.7, -30], [-6 + lean * 0.6, -20], [-20 + lean * 0.7, -20], [-28 + lean * 0.7, -30]], "paper", { puff: 0.6 });
  // near legs
  for (const [x, o] of [[30, 1], [-18 - s * 8, -1]]) { c.limb([[x + lean * 0.2, -24, 7], [x + o * 2, -12, 5], [x, -5, 4.6]], "bark"); c.ball(x - 3, -3, 6.4, 3.6, "paper"); c.px(x - 5, -3, "paper0", 1, 3); c.px(x - 2, -3, "paper0", 1, 3); }
  const hx = -22 + lean;
  const hy = -60 + b * 1.4 + s * 9 - p.w * 6 - p.c * 5;
  // the collar, on contract
  c.limb([[hx - 4, hy + 17, 4], [hx + 8, hy + 20, 4.4], [hx + 18, hy + 12, 4]], "red", { bend: true }); for (const [x, y] of [[-6, 18], [2, 21], [11, 20]]) c.shape([[hx + x - 2.4, hy + y], [hx + x + 2.4, hy + y], [hx + x, hy + y + 6]], "steel", flat); c.ball(hx - 2, hy + 25, 3.6, 3.6, "gold");
  c.shape([[hx + 6, hy - 10], [hx + 16, hy - 24 + b], [hx + 21, hy - 8], [hx + 15, hy]], "bark", { puff: 0.5 });
  c.ball(hx + 2, hy, 17, 15, "bark");
  const jaw = 3 + s * 9 + p.c * 9 + p.w * 3;
  c.shape([[hx - 24, hy + 6], [hx - 6, hy + 4], [hx + 6, hy + 10], [hx - 2, hy + 11 + jaw], [hx - 18, hy + 9 + jaw]], "paper", { puff: 0.5 });
  c.shape([[hx - 22, hy + 5], [hx - 2, hy + 5], [hx, hy + 7 + jaw * 0.8], [hx - 18, hy + 6 + jaw * 0.8]], "wine", { lit: 2, dim: 0.5 });
  if (jaw > 5) c.shape([[hx - 14, hy + 5 + jaw * 0.5], [hx - 2, hy + 6 + jaw * 0.4], [hx - 4, hy + 9 + jaw * 0.8], [hx - 17, hy + 12 + jaw * 0.8]], "pink", { puff: 0.6 });
  teeth(c, hx - 20, hy + 5 + jaw * 0.8, hx - 6, hy + 7 + jaw * 0.8, 4, 4, -1);
  c.shape([[hx - 28, hy - 2], [hx - 18, hy - 7], [hx - 4, hy - 5], [hx + 2, hy + 4], [hx - 6, hy + 8], [hx - 24, hy + 7]], "paper", { puff: 0.6 });
  teeth(c, hx - 24, hy + 6, hx - 4, hy + 7, 5, 4.4);
  c.ball(hx - 26, hy - 2, 4.6, 3.6, "shade");
  c.shape([[hx - 8, hy - 10], [hx - 6, hy - 25 - b], [hx + 4, hy - 13], [hx + 1, hy - 6]], "bark", { puff: 0.5 });
  c.eye(hx - 9, hy - 5, 5, 6, { iris: "gold", look: -0.7, mad: 0.9, side: -1, lid: p.blink }); c.eye(hx + 3, hy - 5, 5, 6, { iris: "gold", look: -0.7, mad: 0.9, lid: p.blink });
};

DRAW.pike = (c, p) => {
  const s = p.s;
  guard(c, p, {
    coat: "red", tall: 16, wide: -1,
    face: () => { mug(c, p, { nose: "pink", iris: "teal", lid: 1 }); c.limb([[-8, 8, 1], [2, 7, 1]], "wine"); },
    hat: () => {
      // it came down over his eyes in 1612 and he's never said
      c.limb([[1, -20, 2.4], [6, -30 + wave(p), 4.4], [14, -28 + wave(p, 0.1) * 2, 3]], "gold");
      c.shape([[-14, 1], [-13, -10], [-7, -18], [0, -21], [8, -17], [13, -10], [14, 1], [4, 3], [-4, 5]], "steel", { puff: 0.5 }); c.limb([[-15, 0, 2], [-3, 3, 2.2], [15, 0, 2]], "gold"); for (const x of [-9, -5, 2, 6]) c.mark(x, -7, x + 2, -7, "steel0"); c.mark(0, -19, 0, 0, "steel1");
    },
    front: () => {
      const x = -28 - s * 14 + p.w * 10;
      const y = -46 - p.w * 12 + s * 16;
      c.push({ x, y, rot: -s * 1.15 + p.w * 0.5 + p.c * 0.1 });
      c.limb([[0, 46, 1.9], [0, -46, 1.9]], "bark");
      c.shape([[-2, -26], [-18, -24], [-21, -33], [-17, -43], [-2, -38]], "steel", { puff: 0.5 }); c.shape([[2, -30], [11, -33], [2, -38]], "steel", flat); c.shape([[-3, -44], [0, -62], [3, -44]], "steel", flat); c.limb([[-3, -24, 1.6], [3, -24, 1.6]], "gold");
      c.pop();
      arm(c, 15, -62, 6 - s * 14, -44, x + 4, y + 14, "red"); hand(c, x + 3, y + 14, "paper");
      arm(c, -16, -62, -27 - s * 6, -50 - p.w * 8, x + s * 6, y - 6, "red"); hand(c, x + s * 6, y - 6, "paper");
    },
  });
};

DRAW.archer = (c, p) => {
  const s = p.s;
  guard(c, p, {
    coat: "gold", tall: 4, cape: "purple",
    face: () => {
      mug(c, p, { w: 5, h: 6, iris: "purple", mad: 0.5, look: -0.9 });
      c.ball(-7, -3, 6.6, 6.6, "gold"); c.ball(-7, -3, 4.6, 4.6, "glow", { shine: 0.7 }); // one very good eye
    },
    hat: () => { c.shape([[-15, 4], [-14, -9], [-6, -20], [6, -20], [16, -10], [17, 8], [11, 13], [10, -2], [4, -8], [-5, -9], [-10, -4]], "purple", { puff: 0.45 }); c.shape([[8, -18], [20, -22], [16, -10]], "purple", { puff: 0.5 }); },
    front: () => {
      const x = -22 - p.h * -4 + s * 9 - p.w * 2;
      const y = -38 + p.c * 6 - p.w * 3;
      arm(c, 15, -48, 14, -34, x + 14, y + 2, "gold");
      c.push({ x, y, rot: p.w * 0.06 - s * 0.14 + p.c * 0.5 });
      c.limb([[-20, 0, 3], [22, 1, 3.6], [30, 6, 3]], "bark");
      const pull = s > 0.3 ? 0 : 12;
      c.limb([[-12, -22, 1.8], [-18, -11, 2.6], [-20, 0, 3], [-18, 11, 2.6], [-12, 22, 1.8]], "steel", { bend: true });
      c.line(-12, -22, -12 + pull, 0, "paper3"); c.line(-12 + pull, 0, -12, 22, "paper3");
      if (s < 0.3) { c.limb([[-32, -2, 1.4], [-2, -2, 1.4]], "gold"); c.shape([[-32, -6], [-42, -2], [-32, 2]], "gold", flat); }
      c.pop();
      hand(c, x + 14, y + 5, "bark"); arm(c, -17, -49, -27, -40, x - 6, y + 4, "gold"); hand(c, x - 6, y + 5, "bark");
      if (p.c > 0.1 || p.w > 0.3 || s > 0.3) for (let i = 0; i < 4; i += 1) bolt(c, x - 30 + ((i * 17 + Math.floor(p.t * 8) * 7) % 40), y - 18 + i * 7, "gold", i % 2 ? 1 : -1);
    },
  });
};

DRAW.torchy = (c, p) => {
  const s = p.s;
  const shiver = p.c || s ? 0 : wave(p, 0, 4) * 0.7;
  const torch = (x, y, rot, at) => { c.push({ x, y, rot }); c.limb([[0, 14, 2.4], [0, -10, 3.4]], "bark"); c.limb([[-4, -11, 2], [4, -11, 2]], "steel"); flame(c, 0, -14, 7 + p.c * 3, 20 + p.c * 14 + wave(p, at) * 3, p, at); c.pop(); };
  guard(c, p, {
    coat: "orange", wide: 1, tall: -2,
    back: () => { arm(c, 17, -46, 30, -44 - p.w * 14 - p.c * 10, 33 - s * 20, -56 - p.w * 16 - p.c * 16 + s * 20, "orange"); torch(34 - s * 22, -62 - p.w * 16 - p.c * 16 + s * 20, 0.3 - s * 1.1, 0.4); hand(c, 33 - s * 20, -56 - p.w * 16 - p.c * 16 + s * 20); },
    face: () => { c.push({ x: shiver }); mug(c, p, { w: 8, h: 9, iris: "teal", look: s ? -0.6 : wave(p, 0, 2) * 0.8, mouth: 0.4 + s * 0.6 }); c.pop(); },
    hat: () => { kettle(c, -9); c.limb([[0, -24, 2.6], [0, -32, 2.6]], "paper"); flame(c, 0, -34, 3, 9, p, 0.2); },
    front: () => { const x = -32 - s * 18 + p.w * 14; const y = -50 - p.w * 22 + s * 20 - p.c * 8; torch(x, y, -0.25 - s * 0.9 + p.w * 0.6, 0); arm(c, -18, -45, -28 - s * 6, -38 - p.w * 10, x + 1, y + 6, "orange"); hand(c, x + 1, y + 6); },
  });
};

DRAW.papers = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const sheet = (x, y, rot, w = 18, h = 22, seal = false) => { c.push({ x, y, rot }); c.shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "paper", { ...flat, puff: 0.2, lift: 0.8 }); for (let i = 0; i < 4; i += 1) c.mark(-w / 2 + 3, -h / 2 + 5 + i * 4, w / 2 - (i % 2 ? 7 : 4), -h / 2 + 5 + i * 4, "steel1"); if (seal) c.ball(w * 0.2, h * 0.28, 3, 3, "red"); c.pop(); };
  for (let i = 0; i < 6; i += 1) { const a = (i / 6 + p.t) * TAU; if (Math.sin(a) < 0) sheet(Math.cos(a) * (44 + p.c * 10) - s * 16, -44 + Math.sin(a) * 12 - i * 2, a + i, 13, 16); }
  // the stack, leaning where it likes
  const n = 11;
  const at = (i) => [Math.sin(i * 1.3) * 2.4 + wave(p, i * 0.06) * i * 0.35 - s * i * i * 0.2 + p.w * i * 1 + p.h * i * 0.9, -5 - i * 6.4 + s * i * 0.8];
  for (let i = 0; i < n; i += 1) {
    if (i === 5) { const [x, y] = at(5); c.shape([[x - 25, y + 3], [x + 24, y + 3], [x + 24, y - 6 - s * 6], [x - 25, y - 6 - s * 6]], "shade", { ...flat, lit: 2, dim: 2 }); teeth(c, x - 24, y + 3, x + 22, y + 3, 9, 5, -1, "paper"); continue; }
    const [x, y] = at(i); const up = i > 5 ? -s * 5 - p.c * 3 : 0; const w = 25 + ((i * 7) % 5) - 2;
    c.shape([[x - w, y - 3 + up], [x + w - 2, y - 4 + up], [x + w, y + 3 + up], [x - w + 2, y + 4 + up]], ["paper", "bone", "paper", "orange", "bone"][i % 5], { ...flat, puff: 0.5, lift: 0.55 });
    c.mark(x - w + 4, y + up, x + w - 6, y + up, "paper1");
    if (i === 6) teeth(c, x - 24, y + 4 + up, x + 22, y + 4 + up, 9, 5, 1, "paper");
  }
  const [tx, ty] = at(9); const up = -s * 5 - p.c * 3;
  c.ball(tx - 12, ty + up, 8.4, 8, "red"); c.ball(tx + 11, ty + up, 8.4, 8, "red"); c.eye(tx - 12, ty + up, 7, 7, { iris: "blue", look: -0.5, mad: 1, side: -1, lid: p.blink }); c.eye(tx + 11, ty + up, 7, 7, { iris: "blue", look: -0.5, mad: 1, lid: p.blink });
  c.shape([[tx - 12, ty + up + 8], [tx - 15, ty + up + 22 + b], [tx - 10, ty + up + 18], [tx - 7, ty + up + 21 + b], [tx - 8, ty + up + 7]], "red", { puff: 0.5 });
  // quill for a hat, rubber stamp for a fist
  c.push({ x: tx + 8, y: ty + up - 12, rot: 0.5 + b * 0.05 - s * 0.6 }); c.shape([[0, 4], [-6, -12], [-2, -34], [6, -20], [4, -4]], "blue", { puff: 0.5 }); c.mark(0, 2, 0, -30, "blue4"); c.pop();
  const hx = -40 + p.w * 14 - s * 6; const hy = -34 - p.w * 36 + s * 14;
  c.limb([[at(4)[0] - 20, -30, 3], [-34 + p.w * 6, -34 - p.w * 16, 3], [hx, hy, 3.4]], "steel", { bend: true }); c.limb([[hx, hy, 3], [hx, hy + 9, 3]], "bark"); c.shape([[hx - 9, hy + 9], [hx + 9, hy + 9], [hx + 10, hy + 16], [hx - 10, hy + 16]], "bark", { ...flat, puff: 0.6 }); c.shape([[hx - 9, hy + 16], [hx + 9, hy + 16], [hx + 9, hy + 19], [hx - 9, hy + 19]], "red", flat);
  for (let i = 0; i < 6; i += 1) { const a = (i / 6 + p.t) * TAU; if (Math.sin(a) >= 0) sheet(Math.cos(a) * (44 + p.c * 10) - s * 24, -36 + Math.sin(a) * 14 - i * 3, a + i, 13, 16, i % 2 === 0); }
};

DRAW.blank = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const fold = s * 26 - p.w * 12;
  c.push({ x: p.h * 8, y: 0, rot: -s * 0.12 });
  // the back of the page, curling round
  c.shape([[24, -90 + b], [40 - fold * 0.2, -84 + b * 3], [40, -66 + b * 2], [30, -60]], "bone", { puff: 0.5, lift: 0.3 });
  c.shape([[-28 - fold, -86 + fold * 0.7 + b], [-8 - fold * 0.7, -92 + fold * 0.5 + b * 2], [14 - fold * 0.5, -90 + fold * 0.3 + b], [28 - fold * 0.3, -84 + b * 2], [26, -60], [29 + b, -36], [25, -12], [30 + b * 2, -4], [14, -8], [2, -3 - b], [-10, -8], [-24 - b, -3], [-27, -20], [-24 - fold * 0.2, -44], [-27 - fold * 0.5, -66 + fold * 0.3]], "bone", { puff: 0.26, lift: 0.7 });
  for (let i = 0; i < 6; i += 1) c.mark(-20 - fold * 0.2, -20 + i * 3 - (i > 2 ? 0 : 0), -20 - fold * 0.2, -20 + i * 3, "bone2");
  c.mark(-24, -30, 26, -32, "bone2"); c.mark(-25 - fold * 0.3, -56, 26, -58, "bone2");
  // the corner somebody turned down
  c.shape([[14 - fold * 0.5, -91 + fold * 0.3 + b], [29 - fold * 0.3, -84 + b * 2], [15 - fold * 0.4, -76 + b]], "ice", flat);
  const fx = -3 - fold * 0.55; const fy = -58 + fold * 0.3 + b;
  const gape = 1 + s * 1 + p.c * 0.8;
  for (const [d, r] of [[-1, 8], [1, 9]]) c.ball(fx + d * 11, fy, r * 0.8, r * (1 + p.c * 0.25) * (p.blink ? 0.2 : 1), "shade", { lit: 2, dim: 2 });
  if (!p.blink) for (const d of [-1, 1]) c.px(fx + d * 11 - 3 - p.c, fy - 1, "glow3", 2, 2);
  c.ball(fx - 1, fy + 19, 5.6 * gape, 3 * gape + s * 5, "shade", { lit: 2, dim: 2 });
  for (const [x, y, n] of [[-11, 10, 14], [11, 11, 9], [0, 26, 8]]) c.mark(fx + x, fy + y, fx + x, fy + y + n + b * 2, "shade1");
  // paper hands
  for (const d of [1, -1]) { const x = d * 34 - s * (d < 0 ? 18 : 30) + p.w * 8; const y = -42 - p.w * 26 + s * 6 + wave(p, d * 0.2) * 3; c.shape([[x - 7, y + 6], [x - 9, y - 4], [x - 4, y - 2], [x - 3, y - 11], [x + 1, y - 3], [x + 5, y - 10], [x + 5, y - 1], [x + 9, y - 5], [x + 7, y + 6], [x, y + 9]], "bone", { puff: 0.4 }); }
  c.pop();
};

/* The Captain: thirty years, one sword, no time off. */
DRAW.captain = (c, p) => {
  const b = wave(p);
  const s = Math.max(p.s, p.u);
  const w = Math.max(p.w, p.g);
  const lean = -s * 14 + w * 5 + p.h * 7;
  c.push({ rot: lean * 0.008 });
  // cape
  c.shape([[-14, -98], [30, -98], [46 + b * 2 + s * 10, -60], [54 + b * 5 + s * 16 + w * 4, -10], [40, -14 + b * 2], [30, -4], [16, -12], [-26, -8], [-30, -40]], "wine", { puff: 0.25, lift: 0.42 });
  c.mark(38, -70, 46 + b * 3, -16, "wine1"); c.mark(30, -60, 34 + b * 2, -14, "wine1");
  // legs like gateposts
  for (const x of [17, -17 - s * 8]) { c.limb([[x, -42, 11], [x, -22, 9.4], [x, -10, 8.4]], "steel"); c.ball(x, -25, 9.4, 7, "gold"); c.shape([[x - 17, 0], [x - 16, -7], [x - 8, -13], [x + 8, -12], [x + 9, 0]], "steel", { puff: 0.6 }); }
  // the sword arm behind, if it's a two-hander
  const gx = s > 0.1 ? -46 + (1 - s) * 40 : 6 - w * 26;
  const gy = s > 0.1 ? -38 - (1 - s) * 70 : -56 - w * 62;
  // tassets, breastplate, belt
  c.shape([[-30, -48], [30, -48], [34, -28], [18, -32], [6, -24], [-6, -24], [-18, -32], [-34, -28]], "red", { puff: 0.5 });
  c.shape([[-32, -92 + b], [-14, -102 + b], [14, -102 + b], [32, -92 + b], [33, -70], [25, -46], [0, -42], [-25, -46], [-33, -70]], "steel", { puff: 0.55, lift: 0.48 });
  c.mark(-1, -100, -1, -46, "steel1"); c.mark(-27, -70, 25, -70, "steel1");
  c.limb([[-26, -48, 3.6], [0, -45, 4], [26, -48, 3.6]], "gold", { bend: true }); c.ball(0, -46, 7, 6, "gold"); c.ball(0, -46, 3, 2.8, "red");
  // medals, one a year
  for (let i = 0; i < 9; i += 1) { const x = -21 + (i % 5) * 6; const y = -82 + Math.floor(i / 5) * 9 + b; c.px(x, y - 3, i % 2 ? "red2" : "blue2", 3, 3); c.ball(x + 1, y + 2, 2.4, 2.4, i % 3 ? "gold" : "silver"); }
  // head
  const hx = -5 + lean * 0.5; const hy = -116 + b * 1.4 + s * 6;
  c.ball(hx, hy, 17, 17, "skin"); c.ball(hx + 15, hy + 2, 4, 5, "skin");
  c.eye(hx - 9, hy - 2, 6, 6, { iris: p.mad ? "red" : "steel", look: -0.6, mad: 0.9, side: -1, lid: p.blink }); c.eye(hx + 4, hy - 2, 6, 6, { iris: p.mad ? "red" : "steel", look: -0.6, mad: 0.9, lid: p.blink });
  c.limb([[hx - 15, hy - 9 + s * 3, 2.4], [hx - 5, hy - 6 + s * 3, 2.6]], "bone"); c.limb([[hx + 1, hy - 6 + s * 3, 2.6], [hx + 11, hy - 9 + s * 3, 2.4]], "bone");
  if (s > 0.2 || w > 0.4 || p.c > 0.2) { c.ball(hx - 3, hy + 13, 7, 5.4, "wine", { lit: 2, dim: 0.5 }); teeth(c, hx - 8, hy + 10, hx + 3, hy + 10, 4, 3); }
  c.shape([[hx - 3, hy + 5], [hx - 14, hy + 5], [hx - 25, hy + 1 - s * 7 - p.c * 6], [hx - 28, hy + 9 - s * 5], [hx - 20, hy + 15], [hx - 7, hy + 14], [hx - 2, hy + 10], [hx + 4, hy + 14], [hx + 15, hy + 14], [hx + 23, hy + 8 - s * 5], [hx + 20, hy + 1 - s * 7 - p.c * 6], [hx + 9, hy + 5]], "bone", { puff: 0.5, lift: 0.62 });
  c.ball(hx - 4, hy + 4, 5.6, 5, "pink");
  if (!p.mad) {
    c.shape([[hx - 20, hy - 7], [hx - 18, hy - 20], [hx - 6, hy - 27], [hx + 9, hy - 25], [hx + 19, hy - 15], [hx + 20, hy - 6], [hx, hy - 12]], "steel", { puff: 0.55 });
    c.limb([[hx - 21, hy - 7, 2.8], [hx - 2, hy - 12, 3], [hx + 21, hy - 6, 2.8]], "gold", { bend: true });
    for (let i = 0; i < 6; i += 1) { const a = i / 5; c.limb([[hx - 12 + a * 26, hy - 26 + Math.abs(a - 0.4) * 9, 3], [hx - 10 + a * 34 + b, hy - 42 + a * 12 + wave(p, a * 0.3) * 1.5, 5], [hx - 4 + a * 42 + b * 2, hy - 38 + a * 20 + wave(p, a * 0.3) * 2, 3.4]], i % 2 ? "red" : "orange", { bend: true }); }
  } else { c.ball(hx + 2, hy - 13, 15, 7, "skin"); for (const d of [-1, 1]) c.shape([[hx + d * 13, hy - 14], [hx + d * 24, hy - 12 + b], [hx + d * 20, hy - 3], [hx + d * 25, hy + 1], [hx + d * 14, hy + 4]], "bone", { puff: 0.5 }); }
  // pauldrons
  for (const x of [33, -33]) { c.ball(x, -92 + b, 14, 12, "steel"); c.limb([[x - 11, -85 + b, 2.6], [x, -81 + b, 2.8], [x + 11, -85 + b, 2.6]], "gold", { bend: true }); for (let i = -2; i <= 2; i += 1) c.limb([[x + i * 4.4, -82 + b, 1.6], [x + i * 4.6, -74 + b + wave(p, i * 0.1), 1.4]], "gold"); }
  // the great sword
  const blade = 78;
  c.limb([[33, -88, 9], [38 - s * 14 - w * 10, -70 - w * 24, 8.4], [gx + 10, gy + 6, 7]], "steel");
  c.push({ x: gx, y: gy, rot: s > 0.1 ? -1.75 * s + 0.35 * (1 - s) : 2.96 - w * 2.5 });
  c.shape([[-7, -14], [-8, -blade + 14], [0, -blade], [8, -blade + 14], [7, -14]], p.g > 0.1 || p.u > 0.1 ? "glow" : "steel", { ...flat, puff: 0.3, lift: 0.55 }); c.mark(0, -blade + 10, 0, -16, p.g > 0.1 || p.u > 0.1 ? "glow1" : "steel1");
  c.limb([[-17, -13, 3.4], [0, -11, 4], [17, -13, 3.4]], "gold", { bend: true }); c.limb([[0, -10, 3], [0, 12, 3]], "bark"); c.ball(0, 15, 5, 5, "gold"); c.ball(0, 15, 2.2, 2.2, "red");
  c.pop();
  c.limb([[-33, -88, 9], [-42 + w * 18 + s * 4, -70 - w * 20, 8.4], [gx - 2, gy - 2, 7]], "steel"); c.ball(gx - 2, gy - 2, 7.6, 7, "bark"); c.ball(gx + 7, gy + 6, 7, 6.6, "bark");
  c.pop();
};
DRAW.captain.boss = true;

/* ---------- the cellars ---------- */

DRAW.eel = (c, p) => {
  const b = wave(p);
  const s = p.s;
  // loops of it, in a puddle it brought with it
  c.ball(4, -3, 42, 5, "blue", { dim: 0.7 });
  c.limb([[36, -8, 4], [44, -20 + b * 3, 3.4], [40, -32 + b * 4, 2]], "teal", { bend: true }); c.shape([[40, -30 + b * 4], [50, -40 + b * 4], [38, -44 + b * 3], [32, -34 + b * 4]], "gold", { puff: 0.5 });
  c.limb([[34, -8, 8], [22, -26 - b, 11], [4, -20, 12], [-6, -7, 12]], "teal", { bend: true });
  const hx = -14 - s * 26 + p.w * 14 + p.h * 9; const hy = -72 + s * 26 - p.w * 8 + b * 2;
  // fin along the back
  c.shape([[20, -10], [30, -30], [26, -50 + b], [14 + hx * 0.2, -74 + s * 14], [hx + 14, hy - 8], [hx + 10, hy + 10], [8, -44], [12, -20]], "gold", { puff: 0.35 });
  c.limb([[-4, -8, 13], [14, -22, 13], [13, -42 + b, 12], [hx * 0.4 + 6, -58 + s * 10, 11.4], [hx + 4, hy + 2, 12]], "teal", { bend: true });
  c.limb([[-8, -9, 8], [5, -24, 8], [4, -42 + b, 7], [hx * 0.4 - 1, -56 + s * 10, 6.4], [hx + 1, hy + 10, 6]], "paper", { bend: true, line: false, lit: 0.8 });
  for (let i = 0; i < 6; i += 1) c.mark(-4 + (i > 2 ? -2 : 2), -20 - i * 6, 8, -21 - i * 6, "paper1");
  const jaw = 4 + s * 13 + p.c * 9 + p.w * 7;
  c.shape([[hx + 8, hy + 5], [hx - 8, hy + 4 + jaw * 0.6], [hx - 24, hy + 1 + jaw], [hx - 14, hy + 10 + jaw * 0.7], [hx + 6, hy + 14]], "teal", { puff: 0.5 });
  c.shape([[hx + 6, hy + 3], [hx - 22, hy + 1], [hx - 20, hy + jaw], [hx + 2, hy + 8]], "wine", { lit: 2, dim: 0.4 }); teeth(c, hx - 23, hy + 1 + jaw, hx - 2, hy + 6 + jaw * 0.4, 5, 5, -1);
  c.shape([[hx + 14, hy - 4], [hx + 6, hy - 13], [hx - 8, hy - 11], [hx - 26, hy - 3], [hx - 25, hy + 3], [hx - 8, hy + 4], [hx + 10, hy + 6]], "teal", { puff: 0.5 }); teeth(c, hx - 24, hy + 2, hx - 2, hy + 4, 6, 5);
  c.eye(hx - 3, hy - 5, 7, 7, { iris: "gold", glow: true, look: -0.6, mad: 0.9, side: -1, lid: p.blink }); c.px(hx - 22, hy - 3, "teal0", 2, 1);
  for (const d of [0, 1]) c.shape([[hx + 9, hy + d * 5 - 4], [hx + 25 + d * 2, hy - 12 + d * 14 + b * 2], [hx + 12, hy + 5 + d * 5]], "gold", { puff: 0.5 });
  for (let i = 0; i < 3 + (p.c > 0.1 || s > 0.3 ? 5 : 0); i += 1) if ((i + Math.floor(p.t * 8)) % 3) bolt(c, -40 + ((i * 37 + Math.floor(p.t * 8) * 11) % 80), -78 + ((i * 23) % 66), i % 2 ? "gold" : "glow", i % 2 ? 1 : -1);
};

DRAW.bellows = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const hop = p.w * 10 - s * 2;
  // stubby boots
  for (const x of [15, -15 - s * 6]) { c.limb([[x, -20, 7], [x, -8, 6.4]], "teal"); c.shape([[x - 13, 0], [x - 12, -8], [x - 4, -13], [x + 9, -11], [x + 10, 0]], "bark", { puff: 0.6 }); c.limb([[x - 11, -2, 2], [x + 8, -2, 2]], "steel"); }
  c.push({ y: -hop, rot: -s * 0.22 + p.w * 0.12, x: -s * 12 + p.h * 6 });
  // hose, going nowhere
  c.limb([[22, -78, 3.6], [40, -84 + b * 2, 3.6], [46, -66 + b * 3, 3.4], [42 + b * 2, -46, 3.2]], "red", { bend: true });
  c.limb([[28, -46, 7], [38 - s * 16, -40 - p.w * 14, 6], [36 - s * 34, -28 - p.w * 20, 6]], "teal", { bend: true }); c.ball(36 - s * 34, -26 - p.w * 20, 7, 6, "bark");
  c.shape([[-30, -16], [-33, -50], [-24, -76], [0, -86], [24, -76], [33, -50], [30, -16], [0, -11]], "gold", { puff: 0.55, lift: 0.46 });
  for (const y of [-20, -66]) { c.limb([[y > -40 ? -30 : -28, y, 3], [0, y + 5, 3.2], [y > -40 ? 30 : 28, y, 3]], "orange", { bend: true }); for (let i = -3; i <= 3; i += 1) c.px(i * 8.4, y + 3.4 - Math.abs(i) * 0.9, "gold4", 2, 2); }
  c.limb([[0, -84, 5], [0, -93, 5]], "orange"); c.limb([[-7, -95, 3], [7, -95, 3]], "gold"); c.ball(0, -101, 6, 5, "steel");
  // the window
  c.ball(-6, -44, 21, 20, "orange"); c.ball(-6, -44, 16, 15.4, "shade", { lit: 2, dim: 2 });
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU; c.px(-7 + Math.cos(a) * 18.6, -45 + Math.sin(a) * 17.6, "gold4", 2, 2); }
  const q = p.c > 0.4; // the hatch
  if (q) { c.ball(-6, -44, 16, 15.4, "gold"); c.limb([[-15, -44, 2], [3, -44, 2]], "steel"); c.limb([[-6, -53, 2], [-6, -35, 2]], "steel"); } else {
    c.ball(-8, -40, 9, 9, "blue", { dim: 0.7 }); // water, to the brim
    c.eye(-9, -45, 15, 14, { iris: "glow", look: -0.5, mad: 0.5 + s * 0.5, side: -1, lid: p.blink });
    c.line(-18, -50, -13, -55, "l"); c.px(4, -36, "silver3", 2, 2);
  }
  // an anchor on a chain, for conversation
  const ax = -42 - s * 14 + p.w * 18; const ay = -30 - p.w * 50 + s * 6;
  c.limb([[-30, -48, 7], [-40 + p.w * 6, -44 - p.w * 16, 6], [ax + 4, ay - 4, 6]], "teal", { bend: true }); c.ball(ax + 3, ay - 3, 7, 6, "bark");
  c.push({ x: ax, y: ay, rot: p.w * 2.4 - s * 0.9 + b * 0.05 }); c.limb([[0, 0, 2.6], [0, 24, 2.8]], "steel"); c.limb([[-7, 6, 2], [7, 6, 2]], "steel"); c.limb([[-13, 14, 1.6], [-9, 23, 2.8], [0, 27, 3.2], [9, 23, 2.8], [13, 14, 1.6]], "steel", { bend: true }); c.pop();
  c.pop();
};

DRAW.cask = (c, p) => {
  const b = wave(p);
  const s = p.s;
  for (const x of [-16 - s * 6, 14]) { c.limb([[x, -12, 5], [x - 1, -5, 4.4]], "bark"); c.shape([[x - 11, 0], [x - 9, -6], [x + 6, -7], [x + 7, 0]], "bark", { puff: 0.6 }); }
  c.push({ rot: -s * 0.4 + p.w * 0.2 + p.h * 0.1 + b * 0.012, x: -s * 6, y: -p.w * 4 });
  const lid = 8 + p.c * 14 + s * 12 + b * 1.4;
  flame(c, -9, -70, 9, 18 + lid + p.c * 14, p, 0); flame(c, 12, -70, 8, 14 + lid + p.c * 16, p, 0.4); flame(c, 2, -70, 10, 22 + lid + p.c * 18, p, 0.7);
  c.shape([[-24, -72], [-30, -52], [-32, -38], [-30, -22], [-23, -6], [0, -2], [23, -6], [30, -22], [32, -38], [30, -52], [24, -72], [0, -67]], "bark", { puff: 0.5, lift: 0.46 });
  for (const x of [-20, -11, 0, 11, 20]) c.mark(x, -68, x * 1.36, -40, "bark1"); for (const x of [-20, -11, 0, 11, 20]) c.mark(x * 1.36, -40, x, -6, "bark1");
  for (const [y, w] of [[-61, 27], [-16, 28]]) { c.limb([[-w, y, 3.4], [0, y + 5, 3.6], [w, y, 3.4]], "steel", { bend: true }); for (const x of [-16, 0, 16]) c.px(x, y + 4, "steel4", 2, 2); }
  // lid, not entirely on
  c.push({ x: 4, y: -72 - lid, rot: 0.16 + b * 0.03 + p.c * 0.25 }); c.ball(0, 0, 26, 6, "bark"); c.ball(0, -3, 24, 5, "bark"); c.limb([[-4, -8, 3], [4, -8, 3]], "steel"); c.pop();
  c.ball(-11, -44, 8, 8, "shade", { lit: 2, dim: 2 }); c.ball(10, -44, 8, 8, "shade", { lit: 2, dim: 2 });
  c.eye(-11, -44, 8, 8, { iris: "ember", glow: true, look: -0.5, mad: 0.8, side: -1, lid: p.blink }); c.eye(10, -44, 8, 8, { iris: "ember", glow: true, look: -0.5, mad: 0.8, lid: p.blink });
  // the tap is the nose, and it runs
  c.limb([[-1, -33, 3.4], [-8, -32, 3.4], [-9, -27, 3]], "gold", { bend: true }); c.limb([[-3, -39, 1.8], [-3, -35, 1.8]], "gold"); c.limb([[-7, -40, 1.8], [2, -40, 1.8]], "gold");
  if (p.c > 0.1 || p.blink || s > 0.2) c.limb([[-9, -24, 2], [-11 - p.c * 12 - s * 14, -12, 3], [-14 - p.c * 26 - s * 30, -2, 3 + p.c * 2]], "ember", { bend: true, line: false }); else c.ball(-9, -22 + p.t * 18, 1.8, 2.6, "ember", { line: false });
  c.shape([[-14, -22], [0, -19], [14, -22], [8, -14 + s * 4], [-8, -14 + s * 4]], "shade", { ...flat, lit: 2, dim: 2 }); teeth(c, -12, -21, 12, -21, 5, 4, 1, "bark");
  c.pop();
};

DRAW.turnip = (c, p) => {
  const b = wave(p);
  const s = p.s;
  c.push({ x: -s * 14 + p.h * 6, y: -p.w * 6 + s * 2, rot: -s * 0.26 + p.w * 0.14 });
  for (const [x, a, r] of [[-3, -0.7, 0], [6, 0.7, 0.2], [-1, -0.25, 0.4], [4, 0.25, 0.6], [1, 0, 0.8]]) { const k = a + wave(p, r) * 0.06 + s * 0.4 - p.w * 0.3; const len = 27 + p.c * 9 - Math.abs(a) * 5; const ex = x + Math.sin(k) * len; const ey = -72 - Math.cos(k) * len; c.limb([[x, -68, 3.4], [mix(x, ex, 0.5), mix(-70, ey, 0.5), 2.8], [ex, ey, 2]], "leaf"); for (const q of [0.45, 0.72, 0.98]) for (const d of [-1, 1]) leaf(c, mix(x, ex, q), mix(-70, ey, q), 13 - q * 3, 5, k - Math.PI / 2 + d * 0.9); }
  // roots for legs, and one for luck
  for (const [x, dx] of [[-12, -8], [0, 1], [12, 9]]) c.limb([[x, -18, 5], [x + dx * 0.6, -8, 3], [x + dx, -1, 1.6]], "bone", { bend: true });
  c.limb([[26, -40, 4.4], [38 - s * 10, -44 - p.w * 16, 3.2], [42 - s * 36, -30 - p.w * 28, 2]], "purple", { bend: true });
  c.shape([[0, -76], [19, -73], [32, -58], [33, -40], [23, -24], [8, -13], [0, -8], [-8, -13], [-23, -24], [-33, -40], [-32, -58], [-19, -73]], "bone", { puff: 0.6 });
  c.shape([[0, -77], [19, -74], [32, -58], [33, -44], [20, -39], [8, -43], [-6, -38], [-20, -43], [-33, -42], [-32, -58], [-19, -74]], "purple", { puff: 0.6 });
  for (const [x, y, l] of [[-24, -52, 7], [18, -62, 8], [12, -28, 9], [-14, -24, 7]]) c.mark(x, y, x + l, y - 1, y > -40 ? "bone1" : "purple1");
  c.ball(-13, -50, 9, 10, "shade", { lit: 2, dim: 2 }); c.ball(12, -50, 9, 10, "shade", { lit: 2, dim: 2 });
  c.eye(-13, -49, 8, 9, { iris: "leaf", glow: true, look: -0.5, mad: 1, side: -1, lid: p.blink }); c.eye(12, -49, 8, 9, { iris: "leaf", glow: true, look: -0.5, mad: 1, lid: p.blink });
  const m = 8 + s * 9 + p.c * 6;
  c.shape([[-20, -36], [-8, -33], [8, -33], [20, -36], [14, -32 + m], [0, -29 + m], [-14, -32 + m]], "shade", { lit: 2, dim: 2 }); teeth(c, -19, -35, 19, -35, 6, 6, 1); teeth(c, -13, -31 + m, 13, -31 + m, 4, 5, -1);
  const hx = -42 - s * 16 + p.w * 18; const hy = -28 - p.w * 40 + s * 4;
  c.limb([[-27, -42, 5], [-38 + p.w * 6, -44 - p.w * 18, 4], [hx, hy, 3.4]], "purple", { bend: true }); for (const [dx, dy] of [[-8, 1], [-5, 8], [3, 9]]) c.limb([[hx, hy, 2.4], [hx + dx, hy + dy, 1]], "bone");
  c.pop();
};

DRAW.echo = (c, p) => {
  const s = p.s;
  // itself, itself, and itself
  const one = (at, x, y, k, main) => {
    const b = wave(p, at);
    c.push({ x: x - s * (main ? 14 : 4) + p.h * 5, y: y + b * 3 });
    c.shape([[-24, -58], [-19, -80], [0, -92], [19, -80], [24, -58], [27, -30], [32 + b * 3, -6], [18, -14], [10 + b * 2, 0], [0, -12], [-9 - b * 2, -1], [-17, -13], [-32 - b * 3, -5], [-27, -30]], k, { puff: 0.4, lift: main ? 0.5 : 0.34 });
    if (main) for (const d of [1, -1]) { const hy = -44 - p.w * 26 - p.c * 18 + s * 10; c.limb([[d * 22, -50, 6], [d * 34 - s * 10 + p.w * 4 * -d, -46 - p.w * 12, 5], [d * 36 - s * (d < 0 ? 16 : 40), hy, 4.4]], k, { bend: true }); }
    const gape = 8 + s * 14 + p.c * 12 + p.w * 4;
    c.ball(0, -44 + gape * 0.3, 10 + gape * 0.25, gape, "shade", { lit: 2, dim: 2, line: main });
    if (main && gape > 14) c.ball(0, -36 + gape * 0.7, 6, 5, "purple");
    c.ball(-10, -70, 5.6, 7, "shade", { lit: 2, dim: 2, line: main }); c.ball(10, -70, 5.6, 7, "shade", { lit: 2, dim: 2, line: main });
    if (main) { c.eye(-10, -70, 5, 6, { iris: "glow", glow: true, mad: 0.3 + s * 0.7, side: -1, lid: p.blink }); c.eye(10, -70, 5, 6, { iris: "glow", glow: true, mad: 0.3 + s * 0.7, lid: p.blink }); }
    c.pop();
  };
  const far = 1 + p.c * 0.8 + p.w * 0.5;
  one(0.72, 24 * far, -12, "shade", false); one(0.86, 13 * far, -6, "purple", false); one(0, 0, 0, "silver", true);
  if (p.c > 0.1 || s > 0.4) for (let i = 1; i < 4; i += 1) { const r = i * 9 + p.c * 6 + s * 8; for (let a = -8; a <= 8; a += 1) { const q = Math.PI + a * 0.09; c.px(-20 + Math.cos(q) * r, -42 + Math.sin(q) * r, i % 2 ? "glow3" : "purple3", 1, 2); } }
};

DRAW.snuffer = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const tilt = p.c * 0.2;
  c.push({ x: -s * 10 + p.h * 7, rot: -s * 0.1 });
  // smoke, from whatever it did last
  for (let i = 0; i < 5; i += 1) { const q = (p.t + i / 5) % 1; c.ball(4 + Math.sin(q * 7 + i) * 6, -110 - q * 12, 2 + q * 4, 2 + q * 3, "purple", { line: false, lit: 2 }); }
  c.shape([[-12, -74], [12, -74], [24, -44], [28 + b, -14], [34 + b * 2, -2], [20, -6], [10, -1], [0, -6], [-12, -1], [-20, -6], [-32 - b, -2], [-26, -16], [-20, -44]], "shade", { puff: 0.4, lift: 0.44 });
  c.mark(-8, -60, -14, -8, "shade3"); c.mark(6, -60, 10, -8, "shade1"); c.mark(14, -50, 20, -10, "shade1");
  c.limb([[10, -66, 7], [28 - s * 8, -58 - p.w * 12, 6], [30 - s * 34, -44 - p.w * 14, 5]], "shade", { bend: true });
  c.limb([[-16, -72, 5], [0, -68, 6], [16, -72, 5]], "ice", { bend: true });
  // a long white face under a lot of brass
  c.shape([[-11, -92], [11, -92], [12, -78], [4, -66 + s * 3], [-3, -64 + s * 3], [-12, -76]], "bone", { puff: 0.5 });
  c.ball(-6, -82, 4.6, 5.6, "shade", { lit: 2, dim: 2 }); c.ball(5, -82, 4.6, 5.6, "shade", { lit: 2, dim: 2 }); if (!p.blink) { c.px(-7.6, -82, "glow3", 2, 2); c.px(3.4, -82, "glow3", 2, 2); }
  c.shape([[-6, -72], [3, -72], [1, -69 + s * 5], [-4, -69 + s * 5]], "shade", { ...flat, lit: 2, dim: 2 });
  c.push({ x: 0, y: -90, rot: tilt + b * 0.02 - s * 0.12 }); c.shape([[-22, 3], [-13, -10], [-6, -26], [0, -32], [6, -26], [13, -10], [22, 3], [0, 8]], "gold", { puff: 0.55, lift: 0.46 }); c.limb([[-22, 2, 2.6], [0, 7, 3], [22, 2, 2.6]], "orange", { bend: true }); c.ball(0, -34, 4, 4, "gold"); c.pop();
  // the snuffer, on a very long handle
  const x = -34 - s * 12 + p.w * 16; const y = -52 - p.w * 26 + s * 10;
  c.push({ x, y, rot: -0.12 - s * 1.1 + p.w * 0.7 }); c.limb([[0, 48, 1.9], [0, -40, 1.9], [-6, -48, 1.8], [-13, -44, 1.8]], "steel"); c.shape([[-22, -28], [-15, -45], [-11, -45], [-4, -28], [-13, -25]], "gold", { puff: 0.5 }); c.pop();
  c.limb([[-13, -66, 7], [-26, -56 - p.w * 10, 6], [x + 2, y + 4, 5]], "shade", { bend: true }); for (const d of [-3, 0, 3]) c.limb([[x + 4, y + 4 + d, 1.8], [x - 3, y + 3 + d, 1.4]], "bone");
  if (p.w > 0.2 || s > 0.2) for (let i = 0; i < 8; i += 1) c.px(-44 + ((i * 19) % 40), -80 + ((i * 31) % 50), i % 2 ? "ice3" : "ice4", 2, 2);
  c.pop();
};

/* The Undertow. All of it came down a plughole. */
DRAW.undertow = (c, p) => {
  const b = wave(p);
  const s = p.s; const u = p.u; const m = p.mad;
  const rise = p.g * 16 + u * 22 + p.w * 8;
  // the water it's in
  for (let i = 0; i < 3; i += 1) c.ball((i - 1) * 40 + wave(p, i * 0.3) * 5, -4, 44, 8 + i % 2 * 2, "blue", { dim: 0.6, lit: 0.95 });
  // arms of it, behind
  const claw = (d, back) => {
    const a = back ? 0.35 : 0;
    const hx = d * (62 - rise * 0.2) - s * (d < 0 ? 22 : 56); const hy = -58 - rise * 1.7 - p.w * 28 - p.c * 16 + s * 44 + wave(p, a + d * 0.1) * 4;
    c.limb([[d * 26, -30, 15], [d * 50, -44 - rise * 0.6 - p.w * 10, 11], [d * 62 - s * 12, -58 - rise - p.w * 18 + s * 16, 9], [hx, hy, 8]], back ? "purple" : "blue", { bend: true });
    for (const [q, l] of [[-0.9, 17], [-0.2, 20], [0.5, 18], [1.2, 13]]) { const r = (d < 0 ? Math.PI - 0.4 : 0.4) * 1 + q * d * -1 + (s ? -0.6 * d : 0) - (d < 0 ? 0 : 0.2); c.limb([[hx, hy, 5], [hx + Math.cos(r) * l * 0.6, hy + Math.sin(r) * l * 0.6, 3.6], [hx + Math.cos(r) * l, hy + Math.sin(r) * l + 4, 1]], back ? "purple" : "blue"); }
  };
  claw(1, true);
  // the body, a wave that has stopped going anywhere
  c.shape([[-60, -4], [-50, -40], [-46, -76 - rise + b * 2], [-30, -106 - rise - b * 2], [0, -118 - rise + b], [30, -106 - rise - b], [48, -76 - rise + b], [52, -40], [62, -4], [0, 2]], "blue", { puff: 0.4, lift: 0.4, shine: 2 });
  c.shape([[-40, -10], [-36, -60 - rise * 0.6], [0, -88 - rise], [36, -60 - rise * 0.6], [42, -10], [0, -2]], "shade", { puff: 0.3, line: false, lift: 0.34, lit: 2 });
  for (let i = 0; i < 9; i += 1) { const q = (p.t + i * 0.23) % 1; c.ball(-34 + ((i * 29) % 70), -12 - q * 74, 2.2, 2.2, "glow", { line: false, dim: 0.5 }); }
  // foam for hair
  for (let i = 0; i < 9; i += 1) { const a = Math.PI + (i / 8) * Math.PI; c.ball(Math.cos(a) * 42, -78 - rise + Math.sin(a) * 38 + wave(p, i * 0.17) * 2.4, 9 + (i % 3) * 2, 7 + (i % 2) * 2, "ice"); }
  // teeth: spoons, forks, and one good knife
  const gape = 20 + s * 13 + p.c * 6 + p.g * 14 + u * 22 + m * 5 + b;
  const my = -44 - rise * 0.5;
  c.ball(0, my, 36, gape, "shade", { lit: 2, dim: 2 }); c.ball(0, my + gape * 0.3, 22, gape * 0.5, "wine", { line: false, lit: 2, dim: 0.5 });
  for (let i = 0; i < 9; i += 1) {
    const q = -0.92 + (i / 8) * 1.84; const x = q * 33; const e = Math.sqrt(1 - q * q) * gape;
    const long = 12 + ((i * 5) % 4) * 1.6 + u * 4;
    c.limb([[x, my - e - 1, 1.6], [x * 0.94, my - e + long * 0.6, 1.4]], "silver"); c.ball(x * 0.93, my - e + long * 0.8, 3, 4.6, "silver");
    if (i % 2 === 0) for (const d of [-2.4, 0, 2.4]) c.limb([[x * 0.96 + d, my + e - 1, 1], [x * 0.92 + d, my + e - long, 0.8]], "silver"); else c.shape([[x - 3, my + e], [x + 3, my + e], [x, my + e - long]], "silver", flat);
  }
  // eyes that don't match
  const ey = -86 - rise - (gape - 20) * 0.35;
  c.ball(-18, ey, 13, 11, "shade", { lit: 2, dim: 2 }); c.ball(18, ey + 1, 11, 10, "shade", { lit: 2, dim: 2 });
  c.eye(-18, ey, 15, 13, { iris: m ? "ember" : "glow", glow: true, look: -0.4, mad: 0.7 + m * 0.3, side: -1, lid: p.blink }); c.eye(18, ey + 1, 12, 11, { iris: m ? "ember" : "glow", glow: true, look: -0.4, mad: 0.7 + m * 0.3, lid: p.blink });
  for (const [x, y] of [[-32, 12], [33, 11], [0, -14]]) c.eye(x, ey + y, 5, 5, { iris: "glow", glow: true, lid: (p.t + x) % 1 > 0.8 ? 1 : 0 });
  // somebody's lantern, on a string
  const lx = -26 - s * 20 + b * 4; const ly = -122 - rise * 0.8 + s * 16;
  c.limb([[2, -114 - rise, 2.4], [-8, -134 - rise * 0.9, 2], [lx, ly - 13, 1.6]], "teal", { bend: true });
  c.limb([[lx - 5, ly - 9, 1.6], [lx + 5, ly - 9, 1.6]], "gold"); c.ball(lx, ly, 7.4, 8.4, "ember"); c.limb([[lx - 6, ly + 8, 2], [lx + 6, ly + 8, 2]], "gold");
  claw(-1, false);
};
DRAW.undertow.boss = true;

/* ---------- the tower ---------- */

DRAW.leaning = (c, p) => {
  const b = wave(p);
  const s = p.s;
  // a very small pair of shoes
  for (const x of [5, -6]) c.shape([[x - 7, 0], [x - 5, -5], [x + 3, -6], [x + 4, 0]], "red", { puff: 0.6 });
  const top = [-22 - s * 26 + p.w * 26 + b * 3, -96 + s * 20 - p.c * 6];
  c.limb([[2, -4, 4], [8 + p.w * 6, -30, 8], [2 + b * 2, -60, 11], [top[0] + 8, top[1] + 14, 11]], "shade", { bend: true, lit: 0.8 });
  // arms with too much elbow
  const armz = (d, o) => { const hx = d * 30 - 14 - s * (d < 0 ? 30 : 48) + p.w * 16; const hy = -20 - p.w * 60 - p.c * 34 + s * 6 + wave(p, o) * 3; c.limb([[top[0] * 0.5 + d * 6, -72, 5], [d * 36 - s * 14 + p.w * 6, -66 - p.w * 22, 3.6], [hx, hy, 3.4]], "shade", { bend: true, lit: 0.8 }); for (const q of [-0.7, -0.1, 0.5, 1.1]) c.limb([[hx, hy, 2.4], [hx + Math.sin(q * -1 - s * 0.9) * 12, hy + Math.cos(q) * 13, 0.9]], "shade", { lit: 0.8 }); };
  armz(1, 0.3);
  c.ball(top[0], top[1], 17, 15, "shade", { lit: 0.8 });
  // the hat it grew into
  c.shape([[top[0] - 24, top[1] - 6], [top[0] - 6, top[1] - 13], [top[0] + 22, top[1] - 10], [top[0] + 4, top[1] - 3]], "shade", { puff: 0.6, lit: 0.8 }); c.shape([[top[0] - 11, top[1] - 9], [top[0] - 9, top[1] - 30], [top[0] + 2, top[1] - 33], [top[0] + 11, top[1] - 29], [top[0] + 11, top[1] - 10]], "shade", { puff: 0.5, lit: 0.7 }); c.limb([[top[0] - 10, top[1] - 13, 2], [top[0] + 10, top[1] - 13, 2]], "purple");
  c.eye(top[0] - 8, top[1] - 1, 7, 7, { iris: "purple", glow: true, look: -0.5, mad: 0.6 + s * 0.4, side: -1, lid: p.blink }); c.eye(top[0] + 6, top[1] - 1, 7, 7, { iris: "purple", glow: true, look: -0.5, mad: 0.6 + s * 0.4, lid: p.blink });
  c.shape([[top[0] - 12, top[1] + 6], [top[0] - 2, top[1] + 9], [top[0] + 10, top[1] + 6], [top[0] + 2, top[1] + 10 + s * 6 + p.c * 5], [top[0] - 7, top[1] + 10 + s * 6 + p.c * 5]], "bone", { ...flat, lift: 0.8 }); for (let i = -2; i < 3; i += 1) c.mark(top[0] - 1 + i * 4, top[1] + 6, top[0] - 1 + i * 4, top[1] + 16, "shade0");
  armz(-1, 0);
  if (p.c > 0.1 || s > 0.3) for (let i = 0; i < 4; i += 1) bolt(c, -46 + ((i * 23 + Math.floor(p.t * 8) * 9) % 80), -104 + ((i * 29) % 80), "purple", i % 2 ? 1 : -1);
};

DRAW.watch = (c, p) => {
  const s = p.s;
  guard(c, p, {
    coat: "steel", tall: 10, wide: 4, cape: "blue", boots: "steel",
    back: () => {
      const x = 28 - s * 34 + p.w * 6; const y = -62 - p.w * 26 + s * 18;
      c.push({ x, y, rot: 0.25 - s * 1.7 + p.w * 0.5 }); c.shape([[-3.4, -6], [-3.4, -48], [0, -56], [3.4, -48], [3.4, -6]], "glow", { ...flat, puff: 0.4 }); c.limb([[-9, -5, 2.4], [9, -5, 2.4]], "gold"); c.limb([[0, -4, 2.4], [0, 8, 2.4]], "bark"); c.pop();
      arm(c, 20, -56, 30 - s * 14, -48 - p.w * 10, x, y, "steel"); hand(c, x, y, "steel");
    },
    face: () => { c.ball(0, -3, 13, 13, "shade", { lit: 2, dim: 2 }); },
    hat: () => {
      c.shape([[-15, 10], [-16, -8], [-9, -20], [2, -24], [13, -18], [17, -6], [15, 10], [4, 14], [-6, 14]], "steel", { puff: 0.5 });
      // his head's a lantern. It saves on lanterns.
      const wide = 1 + p.c * 1.6 + s;
      c.shape([[-13, -7 - wide], [-2, -5 - wide], [10, -7 - wide], [10, -3 + wide], [-2, -1 + wide], [-13, -3 + wide]], "ember", { ...flat, lift: 0.8, line: false }); c.mark(-2, -10, -2, 12, "steel0"); for (const x of [-9, -6, 3, 6]) c.mark(x, 3, x, 8, "steel0");
      c.limb([[0, -23, 2], [-2, -34, 4], [8, -40 + wave(p), 5], [18, -32 + wave(p, 0.1) * 2, 4]], "blue", { bend: true });
      if (p.c > 0.1) for (let i = 0; i < 14; i += 1) c.px(-18 - i * 2.4, -6 + Math.sin(i * 2.6) * i * 0.9, i % 2 ? "ember3" : "ember4", 2, 1);
    },
    front: () => {
      const x = -25 - p.c * 6 + p.w * 6 + s * 12; const y = -42 - p.c * 4;
      c.shape([[x - 17, y - 30], [x, y - 35], [x + 17, y - 30], [x + 18, y + 8], [x + 9, y + 26], [x, y + 33], [x - 9, y + 26], [x - 18, y + 8]], "blue", { puff: 0.45 });
      c.shape([[x - 12, y - 25], [x, y - 29], [x + 12, y - 25], [x + 13, y + 6], [x + 6, y + 21], [x, y + 26], [x - 6, y + 21], [x - 13, y + 6]], "steel", { puff: 0.4 });
      c.ball(x, y - 3, 8.6, 8.6, "gold"); for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU + 0.2; c.limb([[x + Math.cos(a) * 8, y - 3 + Math.sin(a) * 8, 1.6], [x + Math.cos(a) * 12, y - 3 + Math.sin(a) * 12, 0.9]], "gold"); } c.px(x - 3.6, y - 4, "gold0", 2, 2); c.px(x + 1.6, y - 4, "gold0", 2, 2); c.mark(x - 3, y + 1, x + 2, y + 1, "gold0");
    },
  });
};

DRAW.lampmoths = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const f = Math.abs(wave(p, 0, 2)) * 0.6 + 0.4;
  c.push({ x: -s * 20 + p.h * 7, y: -8 + b * 4 + s * 14 - p.w * 9, rot: -s * 0.3 + p.w * 0.12 });
  // wings of whatever it is that burns
  for (const d of [1, -1]) {
    const X = (n) => d * n * f;
    c.shape([[X(8), -26], [X(24), -8], [X(38), -4], [X(36), -20], [X(18), -34]], "red", { puff: 0.4 });
    c.shape([[X(8), -42], [X(22), -74], [X(48), -84], [X(58), -66], [X(46), -40], [X(20), -30]], "orange", { puff: 0.35 });
    c.shape([[X(16), -44], [X(28), -64], [X(44), -70], [X(48), -60], [X(38), -46], [X(22), -38]], "ember", { puff: 0.4, line: false });
    c.ball(X(37), -57, 6 * f + 1, 7, "shade", { lit: 2, dim: 2 }); c.ball(X(37), -57, 2.4 * f + 0.6, 3, "ember", { line: false });
  }
  // the lantern they moved into
  c.limb([[-6, -72, 2], [0, -81, 2], [6, -72, 2]], "steel", { bend: true }); c.shape([[-17, -60], [-9, -72], [9, -72], [17, -60]], "steel", { puff: 0.6 });
  c.shape([[-14, -60], [14, -60], [16, -22], [-16, -22]], "shade", { ...flat, lit: 2, dim: 2 });
  flame(c, 0, -26, 11, 28 + p.c * 10 + s * 4, p, 0.3);
  for (const x of [-15, 14]) c.limb([[x, -60, 2], [x, -22, 2]], "steel"); c.shape([[-19, -24], [19, -24], [15, -14], [-15, -14]], "steel", { ...flat, puff: 0.6 }); c.limb([[0, -14, 5], [0, -3, 3.4], [2, 5, 1.6]], "paper"); c.mark(-4, -9, 4, -9, "paper1"); c.mark(-3, -4, 3, -4, "paper1");
  c.eye(-7, -44, 7, 9, { iris: "red", look: -0.5, mad: 0.9, side: -1, lid: p.blink, ink: "ember0" }); c.eye(7, -44, 7, 9, { iris: "red", look: -0.5, mad: 0.9, lid: p.blink, ink: "ember0" });
  for (const d of [-1, 1]) { c.line(d * 5, -76, d * 13, -91 + b, "steel0"); c.line(d * 13, -91 + b, d * 18, -92 + b, "ember3", 2); }
  c.pop();
  for (let i = 0; i < 4; i += 1) { const a = p.t * TAU + i * 1.6; const r = 44 + (i % 2) * 9 + p.c * 6; const x = Math.cos(a) * r - s * 26; const y = -48 + Math.sin(a * 1.3 + i) * 32; const g = Math.abs(wave(p, i * 0.2, 4)); for (const d of [-1, 1]) c.shape([[x, y], [x + d * (3 + 6 * g), y - 6], [x + d * (3 + 5 * g), y + 4]], i % 2 ? "ember" : "orange", { puff: 0.6 }); }
};

DRAW.ivy = (c, p) => {
  const b = wave(p);
  const s = p.s;
  const vine = (pts, r) => { c.limb(pts.map(([x, y], i) => [x, y, r * (1 - (i / pts.length) * 0.5)]), "moss", { bend: true }); };
  // legs, borrowed from the wall
  for (const [x, o] of [[24, 0.5], [-24, 0], [8, 0.7], [-8, 0.2]]) { vine([[x * 0.7, -26], [x * 1.3, -20 + wave(p, o) * 2], [x * 1.4, -8], [x * 1.7, -1]], 5.6); leaf(c, x * 1.3, -14, 11, 5, x > 0 ? 0.5 : 2.7); }
  c.push({ x: -s * 14 + p.h * 6, y: b * 1.6 - p.w * 7 + s * 6, rot: -s * 0.2 + p.w * 0.1 + b * 0.015 });
  vine([[26, -56], [42 - s * 10, -66 - p.w * 18, 0], [46 - s * 30, -48 - p.w * 34], [40 - s * 60, -36 - p.w * 40 + s * 10]], 6.4); for (const r of [-1.2, 0, 1]) leaf(c, 40 - s * 60, -36 - p.w * 40 + s * 10, 15, 6, 1.4 + r + s);
  // the bit of tower
  c.shape([[-28, -20], [-26, -74], [-20, -76], [-18, -84], [-8, -84], [-7, -76], [5, -76], [6, -86], [16, -86], [18, -77], [27, -74], [29, -20], [16, -16], [4, -22], [-10, -15], [-20, -21]], "stone", { ...flat, puff: 0.35, lift: 0.5 });
  for (let r = 0; r < 6; r += 1) { c.mark(-28, -26 - r * 9, 29, -26 - r * 9, "stone1"); for (let k = 0; k < 5; k += 1) { const x = -24 + k * 12 + (r % 2) * 6; c.mark(x, -26 - r * 9, x, -34 - r * 9, "stone1"); } }
  // two arrow slits and a doorway
  c.shape([[-17, -42], [-17, -56], [-11, -63], [-5, -56], [-5, -42]], "shade", { lit: 2, dim: 2 }); c.shape([[5, -42], [5, -56], [11, -63], [17, -56], [17, -42]], "shade", { lit: 2, dim: 2 });
  c.eye(-11, -51, 8, 9, { iris: "leaf", glow: true, look: -0.5, mad: 0.9, side: -1, lid: p.blink }); c.eye(11, -51, 8, 9, { iris: "leaf", glow: true, look: -0.5, mad: 0.9, lid: p.blink });
  const o = 4 + s * 10 + p.c * 5; c.shape([[-14, -34], [0, -37], [14, -34], [12, -34 + o + 6], [-12, -34 + o + 6]], "shade", { ...flat, lit: 2, dim: 2 }); teeth(c, -13, -34, 13, -34, 5, 6, 1, "stone"); teeth(c, -11, -29 + o, 11, -29 + o, 4, 5, -1, "stone");
  // and what's holding it all up
  vine([[-26, -26], [-10, -32], [6, -24], [28, -30]], 4); vine([[-27, -66], [-14, -70], [0, -66], [12, -73], [27, -68]], 4.4); vine([[25, -70], [22, -50], [28, -34]], 3.6);
  for (const [x, y, r] of [[-24, -68, 3.6], [-14, -70, -1.4], [-2, -66, 1.2], [10, -74, -1], [22, -70, 0], [25, -54, 0.4], [-22, -30, 2.4], [2, -26, 1], [20, -30, 0.6], [-9, -32, 2]]) leaf(c, x, y, 12, 5.4, r + b * 0.06, "leaf");
  const hx = -46 - s * 16 + p.w * 20; const hy = -34 - p.w * 46 + s * 6;
  vine([[-26, -56], [-40 + p.w * 6, -62 - p.w * 16], [hx + 2, hy - 8], [hx, hy]], 6.4); for (const r of [-1.1, -0.2, 0.8]) leaf(c, hx, hy, 16, 6.4, 2.4 + r - p.w * 1.6);
  c.pop();
};

DRAW.draught = (c, p) => {
  const b = wave(p);
  const s = p.s;
  // the door it came with
  const gust = 14 + s * 18 + p.c * 12 + b * 2;
  for (let i = 0; i < 6; i += 1) { const q = (p.t + i / 6) % 1; const y = -10 - i * 14; const x = 14 - q * (54 + gust); c.limb([[x + 26, y + Math.sin(q * 6 + i) * 4, 1], [x + 12, y + Math.sin(q * 6 + i + 1) * 5, 2.6], [x, y + Math.sin(q * 6 + i + 2) * 5, 1]], i % 2 ? "ice" : "silver", { bend: true, line: false }); }
  c.shape([[-24, 0], [-24, -86], [-14, -98], [8, -102], [28, -96], [36, -86], [36, 0]], "stone", { ...flat, puff: 0.25 }); for (let r = 0; r < 8; r += 1) { c.mark(-24, -8 - r * 11, -15, -8 - r * 11, "stone1"); c.mark(28, -12 - r * 11, 36, -12 - r * 11, "stone1"); }
  c.shape([[-16, 0], [-16, -82], [-8, -91], [7, -94], [22, -90], [28, -82], [28, 0]], "shade", { ...flat, lit: 2, dim: 2 });
  // it
  const x = -6 - s * 18 + p.w * 8 + p.h * 5; const y = -58 + b * 2 + s * 8;
  c.shape([[4, 0], [14, -30], [x + 18, y - 14], [x + 4, y - 24], [x - 12, y - 16], [x - 18, y + 4], [x - 8, y + 20], [-14, -20], [-22 - b * 3, -4], [-8, -8]], "ice", { puff: 0.4, lift: 0.44 });
  for (let i = 0; i < 4; i += 1) c.shape([[x - 12 + i * 9, y - 16], [x - 10 + i * 11 + b * 2 + s * 8, y - 34 - (i % 2) * 6], [x - 4 + i * 9, y - 18]], "ice", { puff: 0.4 });
  c.ball(x - 8, y - 3, 6, 7, "shade", { lit: 2, dim: 2 }); c.ball(x + 8, y - 3, 6, 7, "shade", { lit: 2, dim: 2 }); c.eye(x - 8, y - 3, 6, 7, { iris: "glow", glow: true, look: -0.5, mad: 0.8, side: -1, lid: p.blink }); c.eye(x + 8, y - 3, 6, 7, { iris: "glow", glow: true, look: -0.5, mad: 0.8, lid: p.blink });
  const g = 5 + s * 9 + p.c * 7; c.ball(x - 1, y + 12, 9 + s * 3, g, "shade", { lit: 2, dim: 2 }); teeth(c, x - 9, y + 12 - g * 0.6, x + 7, y + 12 - g * 0.6, 4, 5, 1, "ice"); teeth(c, x - 8, y + 12 + g * 0.7, x + 6, y + 12 + g * 0.7, 3, 5, -1, "ice");
  // the door, still trying
  c.push({ x: 28, y: 0, sx: 0.42 + b * 0.05 - s * 0.24 + p.w * 0.2, sy: 1 }); c.shape([[0, 0], [0, -84], [-16, -92], [-34, -88], [-44, -80], [-44, 0]], "bark", { ...flat, puff: 0.3 }); for (const q of [-11, -22, -33]) c.mark(q, -88, q, 0, "bark1"); c.pop(); for (const q of [-70, -20]) c.limb([[28, q, 2.6], [15 - b, q + 1, 2.4]], "steel");
  // fingers round the frame, and then the rest of the arm
  for (const [d, o] of [[1, 0.4], [-1, 0]]) { const hx = d > 0 ? 34 - s * 50 : -36 - s * 20 + p.w * 14; const hy = -40 - p.w * 34 - p.c * 20 + s * 8 + wave(p, o) * 3; c.limb([[x + d * 12, y + 14, 5], [d * 30 - 4 - s * 12, y + 4 - p.w * 18, 4.4], [hx, hy, 4]], "ice", { bend: true }); for (const q of [-7, -2, 3, 8]) c.limb([[hx, hy, 2.4], [hx - 9 + Math.abs(q) * 0.4, hy + q, 1]], "ice"); }
};

/* Lord Umber. The coat has a lining, and the lining has him. */
const COAT = { fire: "wine", frost: "ice", storm: "gold", steel: "steel", root: "moss", stone: "stone" };
DRAW.umber = (c, p) => {
  const b = wave(p);
  const s = Math.max(p.s, p.u * 0.6); const m = p.mad; const u = p.u; const g = p.g;
  const coat = COAT[p.type] || "wine";
  const open = m * 0.45 + g * 0.55 + u * 0.75 + p.c * 0.15;
  const float = m ? 8 + b * 3 : 0;
  c.push({ x: -s * 14 + p.h * 8, y: -float, rot: -s * 0.08 + p.w * 0.05 });
  // the shadow he keeps behind him
  if (m) for (let i = 0; i < 7; i += 1) { const a = -2.6 + i * 0.7; const l = 62 + g * 16 + u * 24 + wave(p, i * 0.21) * 7; c.limb([[Math.cos(a - 0.3) * 18, -78 + Math.sin(a) * 14, 9], [Math.cos(a) * l * 0.66, -84 + Math.sin(a) * l * 0.56, 6], [Math.cos(a + 0.16) * l, -84 + Math.sin(a + 0.16) * l * 0.86, 1.6]], "shade", { bend: true, lit: 0.8 }); }
  // the coat
  const W = 30 + open * 22;
  c.shape([[-20, -104], [20, -104], [32 + open * 10, -80], [W + 8, -44], [W + 18 + b * 3, -6 + float * 0.4], [W, -10 + b * 2], [W - 12, -2 + float * 0.5], [14, -8], [-14, -8], [-W + 12, -2 + float * 0.5], [-W, -10 - b * 2], [-W - 18 - b * 3, -6 + float * 0.4], [-W - 8, -44], [-32 - open * 10, -80]], coat, { puff: 0.35, lift: 0.4 });
  // whatever is inside it
  const iw = 10 + open * 26;
  c.shape([[-8 - open * 8, -98], [8 + open * 8, -98], [iw, -66], [iw + 4, -12], [0, -8], [-iw - 4, -12], [-iw, -66]], m || g ? "shade" : "bone", { puff: 0.4, lift: 0.42, lit: m || g ? 2 : 0.66 });
  if (m || g > 0.3 || u) {
    // the flame he swallowed, behind the ribs
    const r = 10 + g * 9 + u * 12 + b * 1.4; flame(c, 0, -46, r, r * 3.1, p, 0.2);
    for (let i = 0; i < 4; i += 1) for (const d of [-1, 1]) c.limb([[d * 1, -78 + i * 13, 1.8], [d * iw * 0.62, -76 + i * 13, 2.2], [d * iw * 0.86, -66 + i * 13, 1.6]], "bone", { bend: true });
    if (open > 0.6) for (const d of [-1, 1]) for (let i = 0; i < 3; i += 1) c.eye(d * (iw + 6), -70 + i * 20, 5, 5, { iris: "ember", glow: true, mad: 1, side: d, lid: (p.t * 2 + i * 0.3) % 1 > 0.85 ? 1 : 0 });
  } else {
    // or, on a good day, a waistcoat with a light on in it
    c.shape([[-11, -92], [11, -92], [13, -52], [0, -46], [-13, -52]], "gold", { ...flat, puff: 0.5 }); c.ball(0, -62, 7 + b * 0.8, 8 + b * 0.8, "ember", { line: false }); for (const y of [-84, -76, -50]) c.px(-1, y, "gold0", 2, 2); for (const d of [-1, 1]) { c.limb([[d * 8, -46, 5.4], [d * 9, -8, 4.4]], "shade"); c.shape([[d * 9 - 10, 0], [d * 9 - 7, -7], [d * 9 + 5, -8], [d * 9 + 6, 0]], "shade", { puff: 0.6 }); }
  }
  c.mark(-22, -92, -W - 2, -14, `${coat}1`); c.mark(22, -92, W + 2, -14, `${coat}1`); for (const y of [-78, -64, -50]) { c.px(-iw - 5, y, "gold3", 3, 3); c.px(iw + 3, y, "gold3", 3, 3); }
  // the far arm
  const claws = (d) => { const hx = d * (46 + open * 8) - s * (d < 0 ? 26 : 62) + (d < 0 ? p.w * 14 : 0) - g * d * 4; const hy = -48 - p.w * 40 - g * 46 - u * 60 - p.c * 24 + s * 18 + wave(p, d * 0.12) * 2; c.limb([[d * 26, -94, 9], [d * 46 - s * 10, -82 - p.w * 14 - g * 16 - u * 16, 8], [hx, hy, 6.4]], coat, { bend: true }); c.limb([[hx, hy, 7], [hx + d * 0.5, hy + (p.w > 0.4 || g || u ? -4 : 5), 7]], "gold"); const q0 = p.w > 0.4 || g > 0.4 || u ? -1 : 1; for (const q of [-7, -2.4, 2.4, 7]) c.limb([[hx + q * 0.6, hy + q0 * 6, 2.8], [hx + q - s * 8, hy + q0 * 15, 2], [hx + q * 1.3 - s * 13, hy + q0 * 21, 0.9]], "bone"); };
  claws(1);
  // two collars. Somebody told him a lord wears a collar
  for (const [d, k, w, h] of [[1, coat, 28, 34], [-1, coat, 28, 34], [1, "red", 21, 26], [-1, "red", 21, 26]]) c.shape([[d * 4, -94], [d * w, -102], [d * (w + 5 + open * 5), -102 - h + b], [d * (w - 7), -114]], k, { puff: 0.35 });
  // the face
  const hx = -s * 5; const hy = -120 + b * 1.6 + s * 5 - g * 5;
  if (m) c.push({ x: hx, y: hy, rot: wave(p, 0, 1) * 0.05 - u * 0.1 }); else c.push({ x: hx, y: hy });
  c.shape([[-13, -12], [0, -17], [13, -12], [15, 0], [9, 13 + s * 3 + g * 6 + u * 9], [0, 19 + s * 4 + g * 8 + u * 11], [-9, 13 + s * 3 + g * 6 + u * 9], [-15, 0]], "bone", { puff: 0.5 });
  c.shape([[-9, -4], [-14, 2], [-9, 7]], "purple", { puff: 0.5, line: false, lit: 2 }); c.shape([[9, -4], [14, 2], [9, 7]], "purple", { puff: 0.5, line: false, lit: 2 });
  if (m || g || u) { c.ball(-6, -1, 5.4, 5.4, "shade", { lit: 2, dim: 2 }); c.ball(6, -1, 5.4, 5.4, "shade", { lit: 2, dim: 2 }); }
  c.eye(-6, -1, 7, 6, { iris: m ? "ember" : "orange", glow: !!(m || g || u), look: -0.4, mad: 1, side: -1, lid: p.blink ? 1 : m ? 0 : 0.2 }); c.eye(6, -1, 7, 6, { iris: m ? "ember" : "orange", glow: !!(m || g || u), look: -0.4, mad: 1, lid: p.blink ? 1 : m ? 0 : 0.2 });
  c.shape([[-2, 0], [2, 0], [1, 7], [-3, 7]], "bone", { ...flat, dim: 0.6 });
  if (s > 0.2 || g > 0.2 || u || m || p.c > 0.2) { const o = 2.4 + s * 4 + g * 7 + u * 10; c.ball(0, 10 + o * 0.5, 7, o, "ember", { lit: 0.8 }); teeth(c, -7, 9 - o * 0.3, 7, 9 - o * 0.3, 5, 3.4); teeth(c, -6, 11 + o, 6, 11 + o, 4, 3.4, -1); } else { c.mark(-6, 11, 5, 11, "bone0"); c.mark(5, 11, 7, 9, "bone0"); }
  c.shape([[-1, 7], [-9, 7], [-16, 3 - b], [-19, 5], [-10, 11], [0, 9], [10, 11], [19, 5], [16, 3 - b], [9, 7]], "shade", { puff: 0.6 });
  c.shape([[-15, -4], [-17, -14], [-8, -20], [0, -13], [8, -20], [17, -14], [15, -4], [11, -10], [0, -9], [-11, -10]], "shade", { puff: 0.5 });
  c.push({ y: -18 - (m ? 3 + b : 0), rot: m ? 0 : 0.14 }); c.shape([[-15, 2], [-17, -13], [-9, -6], [-6, -17], [0, -7], [6, -17], [9, -6], [17, -13], [15, 2]], "gold", { ...flat, puff: 0.4 }); c.limb([[-15, 2, 2.4], [0, 4, 2.6], [15, 2, 2.4]], "gold", { bend: true }); c.ball(0, -2, 3, 3, "red"); c.ball(-9, 0, 2.2, 2.2, "teal"); c.ball(9, 0, 2.2, 2.2, "teal"); c.pop();
  c.pop();
  claws(-1);
  c.pop();
  if (g > 0.1 || u > 0.1) for (let i = 0; i < 18; i += 1) { const a = i * 2.4 + p.t * TAU; const q = (p.t * 2 + i * 0.13) % 1; const r = (u ? q : 1 - q) * 76 + 8; c.px(Math.cos(a) * r, -64 + Math.sin(a) * r * 0.8, i % 3 ? "ember3" : "ember4", 2, 2); }
};
DRAW.umber.boss = true;

/* ---------- the road: sand, then sea, then trees, then a very big field ---------- */

DRAW.prickle = (c, p) => {
  const b = wave(p); const s = p.s;
  c.ball(2, -2, 26, 4, "trim", { line: false, lit: 2 });
  c.push({ x: p.h * 6 - s * 8, rot: -s * 0.2 + p.w * 0.12 + b * 0.012 });
  const spine = (x, y, d) => { c.line(x, y, x + d * 3, y - 2, "paper4"); };
  c.limb([[14, -38, 7], [30, -38, 7.4], [32 - s * 20, -54 - p.w * 12 - p.c * 8 + s * 14, 7]], "leaf", { bend: true });
  c.shape([[-17, -3], [-19, -34], [-16, -66], [0, -80 - b], [16, -66], [19, -34], [17, -3], [0, 0]], "leaf", { puff: 0.6 });
  for (const x of [-9, 0, 9]) { c.mark(x, -72, x * 1.3, -6, "leaf1"); for (let i = 0; i < 6; i += 1) spine(x * 1.15 + (i % 2) * 2, -14 - i * 10, x < 0 ? -1 : 1); }
  flower(c, 8, -80 - b, 8, "pink", "gold", b * 0.1);
  const hx = -36 - s * 12 + p.w * 14; const hy = -56 - p.w * 18 + s * 26 - p.c * 6;
  c.limb([[-14, -34, 7], [-31 + p.w * 4, -34 - p.w * 6, 7.6], [hx, hy, 7.4]], "leaf", { bend: true }); for (const d of [-1, 0, 1]) spine(hx + d * 3, hy - 4 + d * 4, d || 1);
  // a hat, a moustache, and an old grudge
  c.eye(-9, -50, 7, 7, { iris: "gold", look: -0.6, mad: 0.8, side: -1, lid: p.blink }); c.eye(7, -50, 7, 7, { iris: "gold", look: -0.6, mad: 0.8, lid: p.blink });
  if (s > 0.3 || p.c) c.ball(-2, -32, 6, 4 + s * 3, "wine", { lit: 2, dim: 0.5 });
  c.shape([[-2, -40], [-10, -41], [-18, -37 - s * 4], [-16, -32], [-8, -34], [-1, -37], [6, -34], [14, -32], [16, -37 - s * 4], [8, -41]], "bark", { puff: 0.6 });
  c.pop();
  if (p.c > 0.1 || s > 0.4) for (let i = 0; i < 8; i += 1) { const a = 2.4 + i * 0.35; const r = 34 + (p.c || s) * 22; c.line(Math.cos(a) * r, -40 + Math.sin(a) * r * 0.9, Math.cos(a) * (r + 6), -40 + Math.sin(a) * (r + 6) * 0.9, "paper4"); }
};

DRAW.vulture = (c, p) => {
  const b = wave(p); const s = p.s; const f = Math.max(p.w, p.c, p.h * 0.6);
  // it brought its own gatepost
  c.shape([[-8, 0], [-9, -26], [8, -27], [9, 0]], "bark", { ...flat, puff: 0.5 }); c.mark(-3, -24, -3, -2, "bark1"); c.mark(4, -24, 3, -4, "bark1"); c.limb([[-15, -20, 3], [16, -23, 3]], "bark");
  c.push({ x: -s * 18 + p.h * 6, y: -f * 8 + s * 6, rot: -s * 0.24 });
  c.shape([[14, -34], [30, -22 + b], [24, -20], [32, -12 + b], [12, -24]], "shade", { puff: 0.4 });
  if (f > 0.1) c.shape([[8, -56], [22, -78 - f * 12], [44, -84 - f * 6], [40, -72], [50, -68], [42, -60], [48, -52], [20, -42]], "shade", { puff: 0.4 });
  c.ball(4, -46, 19, 20 + b * 0.6, "shade", { lift: 0.5 });
  for (const x of [-6, 5]) { c.limb([[x, -30, 2.4], [x, -27, 2.4]], "orange"); for (const d of [-3, 0, 3]) c.limb([[x, -27, 1.6], [x + d, -23, 1.2]], "orange"); }
  if (f > 0.1) c.shape([[-8, -58], [-20, -82 - f * 14], [-44, -88 - f * 4], [-38, -76], [-49, -71], [-40, -63], [-46, -54], [-14, -42]], "shade", { puff: 0.4 });
  else { c.shape([[-14, -60], [2, -66], [14, -52], [12, -32], [2, -24], [-4, -34], [-12, -38]], "shade", { puff: 0.5, lift: 0.36 }); c.mark(-4, -42, 6, -30, "shade3"); c.mark(0, -50, 9, -38, "shade3"); }
  c.limb([[-14, -62, 6], [-4, -66, 7], [8, -64, 6]], "bone", { bend: true });
  const hx = -18 - s * 12 + p.w * 6; const hy = -84 + b * 1.6 + s * 20;
  c.limb([[-4, -64, 5], [-2 - s * 6, -76 + s * 8, 4], [hx + 6, hy + 3, 4.6]], "pink", { bend: true });
  c.ball(hx, hy, 9.4, 8.6, "pink");
  c.shape([[hx - 5, hy - 3], [hx - 16, hy - 1], [hx - 20, hy + 9], [hx - 13, hy + 5], [hx - 5, hy + 5]], "gold", { puff: 0.6 }); if (s > 0.2 || p.c) c.shape([[hx - 5, hy + 5], [hx - 13, hy + 9], [hx - 4, hy + 8]], "gold", flat);
  c.eye(hx - 2, hy - 2, 5, 5, { iris: "red", look: -0.6, mad: 1, side: -1, lid: p.blink || 0.2 });
  c.shape([[hx - 9, hy - 6], [hx - 5, hy - 13], [hx + 6, hy - 13], [hx + 9, hy - 5]], "shade", { puff: 0.6 }); c.limb([[hx - 12, hy - 5, 1.8], [hx + 12, hy - 5, 1.8]], "shade"); // bowler
  c.pop();
};

DRAW.devil = (c, p) => {
  const s = p.s; const spin = p.t * TAU;
  c.ball(0, -2, 20 + p.c * 8, 4, "paper", { line: false });
  c.push({ x: -s * 26 + p.h * 8 + p.w * 8, rot: -s * 0.2 + p.w * 0.16 });
  for (let i = 0; i < 7; i += 1) {
    const y = -8 - i * 11; const r = 8 + i * 4.4 + p.c * 4 + (s ? 2 : 0); const x = Math.sin(spin + i * 0.8) * (3 + i * 0.5);
    c.ball(x, y, r, 7.6, i % 2 ? "trim" : "orange", { lit: 0.72 });
    for (let k = 0; k < 3; k += 1) { const a = spin * 2 + i + k * 2.1; if (Math.sin(a) > -0.2) c.mark(x + Math.cos(a) * r * 0.8 - 5, y + Math.sin(a) * 2.6, x + Math.cos(a) * r * 0.8 + 5, y + Math.sin(a) * 2.6, "trim3"); }
  }
  for (let k = 0; k < 5; k += 1) { const a = spin + k * 1.26; const r = 40 + (k % 2) * 8; const x = Math.cos(a) * r; const y = -30 - k * 11 + Math.sin(a) * 6; if (k === 0) { c.push({ x, y, rot: a }); c.shape([[-6, -2], [4, -4], [8, 2], [-5, 4]], "bark", { puff: 0.6 }); c.pop(); } else if (k === 1) c.ball(x, y, 3.4, 3, "stone"); else c.px(x, y, k % 2 ? "trim3" : "trim2", 3, 2); }
  const x = Math.sin(spin + 4) * 3;
  c.ball(x - 11, -58, 7.6, 8, "shade", { lit: 2, dim: 2 }); c.ball(x + 10, -58, 7.6, 8, "shade", { lit: 2, dim: 2 }); c.eye(x - 11, -58, 7, 8, { iris: "ember", glow: true, look: -0.5, mad: 0.9, side: -1, lid: p.blink }); c.eye(x + 10, -58, 7, 8, { iris: "ember", glow: true, look: -0.5, mad: 0.9, lid: p.blink });
  const g = 4 + s * 8 + p.c * 6; c.shape([[x - 14, -42], [x, -39], [x + 13, -42], [x + 8, -40 + g], [x - 1, -37 + g], [x - 9, -40 + g]], "shade", { lit: 2, dim: 2 }); teeth(c, x - 12, -41, x + 12, -41, 6, 4, 1, "paper");
  c.pop();
};

DRAW.gull = (c, p) => {
  const b = wave(p); const s = p.s; const f = Math.max(p.w, p.c, s, p.h * 0.5);
  c.push({ x: -s * 24 + p.h * 6, y: -f * 12 + s * 14, rot: -s * 0.35 });
  for (const x of [9, -5]) { c.limb([[x, -16, 2], [x + 1, -3 + f * 4, 1.6]], "gold"); c.shape([[x - 7, f * 4], [x + 1, -5 + f * 4], [x + 7, f * 4]], "gold", flat); }
  c.shape([[18, -26], [36, -24 - b], [32, -20], [20, -18]], "shade", { puff: 0.5 });
  if (f > 0.1) c.shape([[4, -34], [18, -58 - f * 10], [44, -62 - f * 4], [48, -54], [30, -46], [20, -30]], "steel", { puff: 0.4 });
  c.ball(4, -26, 21, 14, "bone"); c.limb([[-10, -30, 10], [-15, -44, 9]], "bone");
  if (f > 0.1) { c.shape([[-6, -36], [2, -64 - f * 14], [26, -78 - f * 6], [32, -70], [18, -56], [16, -32]], "steel", { puff: 0.4 }); c.shape([[18, -72 - f * 8], [26, -78 - f * 6], [32, -70], [24, -66]], "shade", { puff: 0.4 }); } else { c.shape([[-8, -32], [8, -38 - b], [28, -30], [34, -22], [12, -20], [-2, -22]], "steel", { puff: 0.5 }); c.shape([[24, -30], [38, -24], [28, -21]], "shade", flat); }
  const hx = -17; const hy = -50 + b;
  c.ball(hx, hy, 12, 11, "bone");
  const g = 1 + s * 5 + p.c * 6; c.shape([[hx - 8, hy], [hx - 25, hy + 2 - g * 0.4], [hx - 27, hy + 6 - g * 0.3], [hx - 8, hy + 5]], "gold", { puff: 0.6 }); c.shape([[hx - 8, hy + 5], [hx - 21, hy + 6 + g], [hx - 7, hy + 8]], "gold", flat); c.px(hx - 22, hy + 4, "red2", 2, 2);
  c.eye(hx - 3, hy - 3, 7, 6, { iris: "gold", look: -0.9, mad: 0.9, side: -1, lid: p.blink });
  if (!f) { c.push({ x: hx - 25, y: hy + 8, rot: 0.3 + b * 0.05 }); c.limb([[0, 0, 2.4], [2, 11, 2.4]], "gold"); c.limb([[-5, 1, 2.4], [-5, 12, 2.4]], "orange"); c.pop(); } // somebody's chips
  c.limb([[hx - 9, hy - 9, 2.4], [hx + 9, hy - 10, 2.4]], "red"); c.shape([[hx - 9, hy - 9], [hx - 5, hy - 16], [hx + 8, hy - 15], [hx + 10, hy - 9]], "red", { puff: 0.6 }); c.shape([[hx + 9, hy - 10], [hx + 18, hy - 7 + b], [hx + 11, hy - 6]], "red", flat);
  c.pop();
};

DRAW.crab = (c, p) => {
  const b = wave(p); const s = p.s; const tuck = p.c;
  for (const d of [1, -1]) for (let i = 0; i < 3; i += 1) c.limb([[d * 14, -14 + tuck * 6, 3.4], [d * (28 + i * 5) * (1 - tuck * 0.4), -22 + i * 4 + wave(p, i * 0.3 + d) * 1.6, 3], [d * (36 + i * 4) * (1 - tuck * 0.5), -1, 1.8]], "orange", { bend: true });
  // a teapot. It was between shells
  c.limb([[26, -42, 3], [40, -46 + b, 3.4], [40, -28, 3], [26, -24, 2.6]], "blue", { bend: true });
  c.ball(6, -36 + b * 0.6 + tuck * 7, 27, 23, "blue"); c.ball(6, -56 + b * 0.8 + tuck * 7 - s * 3, 14, 5, "blue"); c.ball(6, -63 + b * 0.8 + tuck * 7 - s * 3, 4, 4, "gold");
  c.limb([[-10, -56 + tuck * 7, 2], [6, -52 + tuck * 7, 2.2], [22, -56 + tuck * 7, 2]], "gold", { bend: true });
  for (const [x, y] of [[12, -36], [-2, -44], [20, -28]]) flower(c, x, y + tuck * 7, 5, "bone", "gold", x);
  if (tuck < 0.7) {
    c.ball(-10 - s * 8 + tuck * 10, -20, 17, 13, "orange"); for (const d of [-1, 1]) { const x = -12 - s * 8 + d * 7; c.limb([[x, -28, 2], [x - 1, -39 + b, 2]], "orange"); c.eye(x - 1, -42 + b, 7, 7, { iris: "teal", look: -0.6, mad: 0.6 + s * 0.4, side: d, lid: p.blink }); }
    c.shape([[-20 - s * 8, -17], [-10 - s * 8, -15], [-2 - s * 8, -18], [-8 - s * 8, -11], [-15 - s * 8, -11]], "wine", { lit: 2 });
  } else { c.ball(-10, -18, 12, 11, "shade", { lit: 2, dim: 2 }); c.eye(-14, -19, 4, 5, { iris: "gold", glow: true, side: -1 }); c.eye(-6, -19, 4, 5, { iris: "gold", glow: true }); }
  const claw = (x, y, r, o, rot) => { c.push({ x, y, rot }); c.shape([[-r, 2], [-r * 1.1, -r * 0.9], [-r * 0.2, -r * 1.5], [r * 0.1, -r * (0.5 + 0)], [r * 0.7, -r * (1.3 + o * 0.3)], [r * 1.1, -r * 0.3], [r * 0.6, r * 0.7], [-r * 0.4, r * 0.8]], "red", { puff: 0.6 }); c.pop(); };
  c.limb([[14, -20, 4], [28 - s * 6, -30 - p.w * 14, 3.6], [26 - s * 20, -44 - p.w * 14 + s * 18, 3.4]], "orange", { bend: true }); if (tuck < 0.7) claw(26 - s * 20, -48 - p.w * 14 + s * 18, 8, s, 0.3 - s);
  const hx = -36 - s * 14 + p.w * 12 + tuck * 18; const hy = -30 - p.w * 34 + s * 6 + tuck * 14;
  c.limb([[-20 - s * 6, -20, 4.4], [-34 + p.w * 6, -20 - p.w * 10, 4], [hx, hy, 4]], "orange", { bend: true }); claw(hx - 1, hy - 5, 13, s + p.w, -0.5 - s * 0.7 + p.w * 0.4);
};

DRAW.jelly = (c, p) => {
  const b = wave(p); const s = p.s; const sq = b * 2.4 + p.w * 4 - s * 4;
  c.push({ x: -s * 20 + p.h * 7, y: -8 + b * 4 - p.w * 8 + s * 10, rot: -s * 0.3 });
  for (let i = 0; i < 7; i += 1) { const x = -21 + i * 7; const l = 30 + (i % 3) * 9 + s * 8; c.limb([[x, -44, 3], [x + wave(p, i * 0.15) * 4, -44 + l * 0.45, 2.4], [x + wave(p, i * 0.15 + 0.25) * 7 - s * 10, -44 + l, 1.2]], i % 2 ? "pink" : "purple", { bend: true }); }
  for (const x of [-7, 5]) c.limb([[x, -44, 5], [x + b * 2, -32, 5], [x - b * 2, -20, 3]], "silver", { bend: true });
  c.shape([[-31 + sq, -46], [-28 + sq, -66], [-12, -82 - sq], [10, -82 - sq], [28 - sq, -66], [31 - sq, -46], [20, -41], [10, -45], [0, -41], [-10, -45], [-20, -41]], "pink", { puff: 0.55, lift: 0.5 });
  for (const [x, y, r] of [[-14, -72, 4], [2, -76, 3], [16, -68, 4]]) c.ball(x, y - sq * 0.6, r, r * 0.8, "bone", { line: false });
  c.eye(-11, -56, 7, 8, { iris: "purple", look: -0.5, mad: 0.4 + s * 0.6, side: -1, lid: p.blink || 0.15 }); c.eye(7, -56, 7, 8, { iris: "purple", look: -0.5, mad: 0.4 + s * 0.6, lid: p.blink || 0.15 }); c.mark(-5, -48, 2, -48, "pink0");
  c.pop();
  for (let i = 0; i < 3 + (p.c > 0.1 || s > 0.4 ? 5 : 0); i += 1) if ((i + Math.floor(p.t * 8)) % 3) bolt(c, -36 + ((i * 31 + Math.floor(p.t * 8) * 13) % 70), -30 + ((i * 17) % 28), i % 2 ? "gold" : "glow", i % 2 ? 1 : -1);
};

DRAW.bucketed = (c, p) => {
  const b = wave(p); const s = p.s; const K = "trim";
  // a sandcastle. Somebody was very proud of it
  c.shape([[-42, 0], [-34, -8], [34, -9], [42, 0]], K, { puff: 0.5 });
  c.push({ x: -s * 14 + p.h * 6, y: -p.w * 6 + s * 2, rot: -s * 0.2 + p.w * 0.1 });
  const tower = (x, w, h, more = 0) => { c.shape([[x - w, -6], [x - w * 0.82, -h], [x + w * 0.82, -h], [x + w, -6]], K, { ...flat, puff: 0.5 }); for (let i = 0; i < 3; i += 1) c.shape([[x - w * 0.86 + i * w * 0.64, -h + 1], [x - w * 0.86 + i * w * 0.64, -h - 6], [x - w * 0.86 + i * w * 0.64 + w * 0.42, -h - 6], [x - w * 0.86 + i * w * 0.64 + w * 0.42, -h + 1]], K, flat); if (more) { c.line(x, -h - 5, x, -h - 20, "bark1"); c.shape([[x, -h - 21], [x - 12, -h - 17 + b], [x, -h - 12]], "red", flat); } };
  tower(23, 10, 48 + p.c * 4); tower(-23, 10, 44 + p.c * 4); tower(0, 17, 62 + b + p.c * 6, 1);
  for (const [x, y] of [[-24, -14], [22, -18], [5, -58], [-6, -12]]) { c.ball(x, y, 4, 3.4, "pink"); c.mark(x, y - 3, x, y + 2, "pink1"); }
  c.ball(-8, -45, 6, 6.4, "shade", { lit: 2, dim: 2 }); c.ball(8, -45, 6, 6.4, "shade", { lit: 2, dim: 2 }); c.eye(-8, -45, 6, 6, { iris: "glow", glow: true, look: -0.5, mad: 0.8, side: -1, lid: p.blink }); c.eye(8, -45, 6, 6, { iris: "glow", glow: true, look: -0.5, mad: 0.8, lid: p.blink });
  const g = 10 + s * 8 + p.c * 4; c.shape([[-10, -18], [-10, -20 - g], [0, -26 - g], [10, -20 - g], [10, -18]], "shade", { lit: 2, dim: 2 }); for (const x of [-6, 0, 6]) c.limb([[x, -24 - g, 1], [x, -20, 1]], "bark"); // the portcullis is a lolly stick
  const hx = -44 - s * 16 + p.w * 20; const hy = -24 - p.w * 40 + s * 4;
  c.limb([[-28, -34, 6], [-38 + p.w * 6, -36 - p.w * 14, 6], [hx + 2, hy, 6]], K, { bend: true }); c.push({ x: hx, y: hy, rot: -0.5 - s * 1.2 + p.w }); c.limb([[0, 6, 2.6], [0, -8, 2.4]], "red"); c.shape([[-7, -8], [7, -8], [8, -22], [0, -28], [-8, -22]], "red", { puff: 0.5 }); c.pop();
  c.limb([[28, -34, 6], [40, -28, 5.6], [40 - s * 10, -14, 5]], K, { bend: true });
  c.pop();
  for (let i = 0; i < 6; i += 1) { const q = (p.t + i * 0.17) % 1; c.px(-34 + ((i * 23) % 70), -46 + q * 42, "trim3", 2, 1); }
};

/* The Landlord. Lives in a ship. Would like to discuss the rent. */
DRAW.landlord = (c, p) => {
  const b = wave(p); const s = Math.max(p.s, p.u); const w = Math.max(p.w, p.g * 0.9); const m = p.mad;
  c.ball(0, -3, 88, 7, "blue", { dim: 0.6 });
  for (const d of [1, -1]) for (let i = 0; i < 3; i += 1) c.limb([[d * 28, -28, 7], [d * (54 + i * 9), -46 + i * 8 + wave(p, i * 0.3 + d * 0.2) * 3, 5.6], [d * (68 + i * 9), -2, 2.6]], "wine", { bend: true });
  // the ship, tipped up on its back
  c.push({ x: 12, y: -40 + b * 1.4 - p.g * 6 - p.u * 4, rot: 0.1 + b * 0.012 - s * 0.05 });
  c.limb([[14, -40, 3.6], [18, -112, 2.6]], "bark"); c.limb([[-2, -92, 2], [38, -88, 2]], "bark"); c.shape([[0, -91], [37, -87], [42 + b * 2, -66], [30, -56], [22, -64], [14, -54], [2, -62], [-4 + b * 2, -74]], m ? "wine" : "bone", { puff: 0.4 }); for (const x of [8, 20, 30]) c.mark(x, -88, x + 1, -60, m ? "wine1" : "bone1");
  c.shape([[18, -112], [40, -108 + b * 2], [36, -103], [41, -98 + b * 2], [18, -100]], "shade", flat); c.px(26, -107, "bone3", 3, 3); c.px(25, -103, "bone3", 5, 1);
  c.shape([[-46, -38], [-30, -44], [40, -46], [66, -58], [62, -36], [48, -8], [20, 8], [-22, 8], [-40, -10]], "bark", { puff: 0.45, lift: 0.46 });
  for (let i = 0; i < 4; i += 1) c.mark(-44 + i * 4, -30 + i * 10, 62 - i * 8, -36 + i * 11, "bark1");
  c.limb([[-46, -39, 3.4], [-30, -45, 3.4], [40, -47, 3.6], [67, -60, 3.6]], "gold", { bend: true });
  for (const x of [-22, 4, 30]) { c.ball(x, -26, 7.4, 7.4, "gold"); c.ball(x, -26, 5, 5, m ? "ember" : "gold", { lift: 1, lit: 0.1, line: false }); c.mark(x, -31, x, -21, "bark0"); c.mark(x - 5, -26, x + 5, -26, "bark0"); }
  c.shape([[44, -58], [62, -66], [64, -84], [46, -78]], "bark", { ...flat, puff: 0.5 }); c.push({ x: 40, y: -60, rot: b * 0.06 }); c.limb([[0, 0, 1.4], [0, 9, 1.4]], "steel"); c.shape([[-12, 9], [12, 9], [12, 22], [-12, 22]], "paper", { ...flat, lift: 0.8 }); c.px(-7, 13, "red2", 5, 2); c.px(1, 13, "red2", 6, 2); c.px(-6, 17, "red2", 12, 2); c.pop(); // TO LET
  c.pop();
  // him, out of the front of it
  const hx = -22 - s * 12 + p.h * 6; const hy = -36 + b;
  c.ball(hx, hy, 34, 24, "red"); for (const [x, y, r] of [[-14, -12, 4], [6, -16, 3], [18, -6, 4], [-22, 2, 3]]) c.ball(hx + x, hy + y, r, r * 0.8, "orange", { line: false });
  const g = 6 + s * 12 + p.g * 8 + p.c * 6; c.ball(hx - 6, hy + 10, 15, g, "shade", { lit: 2, dim: 2 }); teeth(c, hx - 20, hy + 9 - g * 0.5, hx + 8, hy + 9 - g * 0.5, 6, 6); for (const d of [-1, 1]) for (let i = 0; i < 2; i += 1) c.limb([[hx - 6 + d * 13, hy + 9 + i * 4, 3], [hx - 6 + d * (6 - i * 2) + wave(p, i * 0.2 + d) * 2, hy + 17 + i * 5, 1.6]], "orange");
  for (const d of [-1, 1]) { const x = hx - 5 + d * 13; const y = hy - 34 + wave(p, d * 0.2) * 2 - p.g * 5; c.limb([[x, hy - 18, 4], [x + d * 2, y + 6, 3.6]], "red"); c.ball(x + d * 2, y, 10, 9.4, "red"); c.eye(x + d * 1.4, y, 11, 10, { iris: m ? "ember" : "gold", glow: !!m, look: -0.5, mad: 0.8 + m * 0.2, side: d, lid: p.blink || (m ? 0 : 0.2) }); }
  c.push({ x: hx - 3, y: hy - 28, rot: -0.06 }); c.shape([[-12, 2], [-11, -20], [11, -20], [12, 2]], "shade", { ...flat, puff: 0.6 }); c.limb([[-18, 2, 3], [18, 2, 3]], "shade"); c.limb([[-11, -3, 2.4], [11, -3, 2.4]], "gold"); c.pop(); // top hat, for collecting in
  const claw = (x, y, r, rot, o) => { c.push({ x, y, rot }); c.shape([[-r * 0.5, r * 0.9], [-r * 1.05, 0], [-r, -r], [-r * 0.2, -r * 1.75], [-r * 0.05, -r * 0.7], [-r * 0.1, -r * 0.3]], "red", { puff: 0.6 }); c.push({ rot: o * 0.6 }); c.shape([[-r * 0.1, -r * 0.2], [r * 0.2, -r * 0.8], [r * 0.5, -r * 1.6], [r * 1.05, -r * 0.7], [r * 0.9, r * 0.2], [r * 0.2, r * 0.9]], "orange", { puff: 0.6 }); for (let i = 0; i < 3; i += 1) c.ball(r * 0.12 + i * 1.4, -r * (0.5 + i * 0.3), 2.2, 2.2, "bone"); c.pop(); c.pop(); };
  c.limb([[18, -30, 8], [50, -44 - w * 24, 7.4], [52 - s * 34, -70 - w * 20 + s * 34, 7]], "red", { bend: true }); claw(52 - s * 34, -80 - w * 20 + s * 34, 15, 0.4 - s * 1.2, 0.4 + s * 0.6 - w * 0.2);
  const cx = -72 - s * 14 + w * 26; const cy = -44 - w * 62 + s * 12;
  c.limb([[hx - 20, hy + 4, 9], [-62 + w * 12, -30 - w * 26, 8.4], [cx + 4, cy + 8, 8]], "red", { bend: true }); claw(cx, cy - 6, 25, -0.5 - s * 0.9 + w * 0.5, 0.3 + w * 0.7 - s * 0.3);
  if (p.g > 0.1 || p.u > 0.1) for (let i = 0; i < 10; i += 1) { const q = (p.t * 2 + i * 0.1) % 1; c.ball(-80 + ((i * 37) % 160), -4 - q * 90, 2.6, 2.6, i % 2 ? "gold" : "blue"); }
};
DRAW.landlord.boss = true;

DRAW.toadstool = (c, p) => {
  const b = wave(p); const s = p.s; const sq = p.w * 0.16 - s * 0.1 + b * 0.02 + p.c * -0.08;
  for (const x of [-11, 11]) c.shape([[x - 9, 0], [x - 7, -7], [x + 6, -7], [x + 7, 0]], "bone", { puff: 0.6 });
  c.push({ x: -s * 16 + p.h * 6, y: -3 + p.w * 3 - s * 6, rot: -s * 0.35, sx: 1 + sq, sy: 1 - sq });
  c.shape([[-17, -4], [-14, -34], [14, -34], [18, -4], [0, 0]], "bone", { puff: 0.6 });
  c.ball(0, -38, 26, 8, "paper", { lit: 0.9 }); for (let i = -4; i <= 4; i += 1) c.mark(i * 3, -40, i * 6, -33, "paper1");
  c.shape([[-37, -40], [-33, -60], [-14, -78], [12, -78], [33, -60], [37, -40], [18, -36], [0, -38], [-18, -36]], "red", { puff: 0.55 });
  for (const [x, y, r] of [[-20, -56, 6], [2, -70, 7], [22, -54, 6], [-4, -48, 4], [14, -44, 3], [-30, -44, 3]]) c.ball(x, y, r, r * 0.8, "bone");
  c.eye(-9, -22, 6, 7, { iris: "wine", look: -0.6, mad: 0.8, side: -1, lid: p.blink }); c.eye(6, -22, 6, 7, { iris: "wine", look: -0.6, mad: 0.8, lid: p.blink });
  const g = 2 + s * 5 + p.c * 4; c.ball(-2, -11, 6, g, "wine", { lit: 2, dim: 0.5 }); c.ball(-17, -14, 3.4, 2.4, "pink", { line: false }); c.ball(14, -14, 3.4, 2.4, "pink", { line: false });
  for (const d of [-1, 1]) c.limb([[d * 15, -22, 4], [d * 26 - s * 12, -24 - p.w * 10 - p.c * 8, 4], [d * 30 - s * 22, -16 - p.w * 22 - p.c * 14, 4.6]], "bone", { bend: true });
  c.pop();
  if (p.c > 0.1 || s > 0.4) for (let i = 0; i < 16; i += 1) { const a = i * 2.4; const r = 14 + ((i * 7) % 34) * (p.c + s); c.ball(Math.cos(a) * r - s * 14, -54 + Math.sin(a) * r * 0.8, 2.4, 2.4, i % 2 ? "leaf" : "purple", { line: false }); }
};

DRAW.scarecrow = (c, p) => {
  const b = wave(p); const s = p.s;
  c.limb([[0, 0, 3], [0, -50, 3]], "bark"); c.shape([[-14, 0], [-6, -5], [8, -5], [14, 0]], "bark", { puff: 0.6 });
  c.push({ x: p.h * 7 - s * 10, y: -p.w * 5 + s * 3, rot: b * 0.03 - s * 0.36 + p.w * 0.22 });
  const straw = (x, y, a, n = 5) => { for (let i = 0; i < n; i += 1) { const r = a + (i - (n - 1) / 2) * 0.3; c.limb([[x, y, 1.6], [x + Math.cos(r) * 10, y + Math.sin(r) * 10, 0.9]], i % 2 ? "gold" : "paper"); } };
  c.limb([[-40 + p.c * 4, -58 - p.c * 14, 2.4], [40 - p.c * 4, -58 - p.c * 14, 2.4]], "bark");
  straw(38, -52 - p.w * 14 - p.c * 14 + s * 12, 0.8 + s); straw(-6, -20, 1.8); straw(8, -20, 1.3);
  c.shape([[0, -66], [24, -64], [39, -60 - p.w * 12 - p.c * 14 + s * 10], [38, -47 - p.w * 12 - p.c * 14 + s * 12], [20, -48], [22, -20], [10, -24], [0, -18], [-10, -24], [-22, -20], [-20, -48], [-38 - s * 10, -47 - p.w * 30 - p.c * 14 + s * 16], [-39 - s * 10, -60 - p.w * 30 - p.c * 14 + s * 12], [-24, -64]], "orange", { puff: 0.4, lift: 0.46 });
  for (const [x, y, k] of [[-10, -36, "blue"], [9, -30, "red"], [6, -52, "leaf"]]) { c.shape([[x - 5, y - 5], [x + 5, y - 4], [x + 4, y + 5], [x - 5, y + 4]], k, flat); }
  c.limb([[-20, -36, 2.2], [0, -34, 2.2], [20, -36, 2.2]], "bark", { bend: true });
  straw(-39 - s * 10, -53 - p.w * 30 - p.c * 14 + s * 14, 2.6 - s * 0.4 + p.w * 0.8);
  // sickle
  c.push({ x: -42 - s * 12, y: -52 - p.w * 32 - p.c * 14 + s * 16, rot: -0.3 - s * 1.3 + p.w * 1 }); c.limb([[0, 8, 2.2], [0, -10, 2.2]], "bark"); c.shape([[-2, -10], [-14, -16], [-18, -30], [-8, -42], [-12, -30], [-7, -20], [3, -14]], "steel", { puff: 0.4 }); c.pop();
  straw(0, -66, 1.57, 7);
  c.ball(0, -80, 16, 15, "paper"); c.mark(0, -94, 0, -68, "paper1");
  for (const d of [-1, 1]) { c.ball(d * 7 - 1, -81, 5, 5.6, "shade", { lit: 2, dim: 2 }); c.eye(d * 7 - 1, -81, 5, 5, { iris: "ember", glow: true, look: -0.4, mad: 0.8, side: d, lid: p.blink }); }
  c.mark(-10, -72, 9, -72, "shade0"); for (let x = -9; x < 10; x += 4) c.mark(x, -74, x, -70 + s * 3, "shade0");
  c.shape([[-28, -88], [-12, -92], [-9, -106], [4, -112 + b], [14, -106], [12, -92], [28, -87], [14, -84], [-14, -84]], "bark", { puff: 0.5 }); c.limb([[-12, -91, 2], [12, -91, 2]], "red");
  // his only friend
  if (!p.w && !s) { c.ball(30, -70 + b, 6, 6, "shade"); c.shape([[34, -70 + b], [43, -66 + b], [34, -66 + b]], "shade", flat); c.shape([[25, -72 + b], [18, -70 + b], [25, -69 + b]], "gold", flat); c.px(27, -73 + b, "l", 2, 2); }
  c.pop();
};

/* ---------- friends. They stand on your side, so they face the other way ---------- */

export const PALS = {};
PALS.cat = (c, p) => {
  const b = wave(p); const x = p.s * 14 - p.w * 5;
  c.limb([[-14, -10, 3], [-24, -18, 3], [-22 + b * 3, -32, 2.4]], "orange", { bend: true });
  c.ball(-3 + x * 0.4, -12, 14, 11, "orange"); for (const q of [-10, -4, 2]) c.mark(q + x * 0.4, -22, q + 1 + x * 0.4, -15, "orange1");
  for (const q of [-11, 5]) c.limb([[q + x * 0.5, -8, 3.6], [q + 1 + x * (q > 0 ? 1 : 0.4), -2, 3]], "orange");
  const h = 9 + x; const y = -26 + b * 0.8 - p.w * 3;
  c.shape([[h - 9, y - 6], [h - 8, y - 17], [h - 1, y - 9]], "orange", flat); c.shape([[h + 2, y - 9], [h + 9, y - 17], [h + 10, y - 5]], "orange", flat);
  c.ball(h, y, 11.4, 10, "orange"); c.ball(h + 4, y + 4, 6.6, 4.4, "bone", { line: false });
  c.eye(h - 1, y - 1, 4.4, 5.4, { iris: "leaf", look: 0.6, side: -1, lid: p.blink, mad: p.s * 0.8 }); c.eye(h + 7, y - 1, 4.4, 5.4, { iris: "leaf", look: 0.6, lid: p.blink, mad: p.s * 0.8 }); c.px(h + 3, y + 2, "pink2", 2, 1); c.mark(h - 3, y - 10, h - 2, y - 7, "orange1"); c.mark(h + 1, y - 10, h + 1, y - 7, "orange1");
};
PALS.hedgehog = (c, p) => {
  const b = wave(p); const x = p.s * 12 - p.w * 4;
  for (let r = 0; r < 2; r += 1) for (let i = 0; i < 9; i += 1) { const a = Math.PI * (0.96 + (i / 8) * 0.92) - r * 0.1; const l = (r ? 17 : 21) + p.c * 4 + p.h * 3; c.shape([[Math.cos(a - 0.16) * 13 - 4 + x * 0.4, -12 + Math.sin(a - 0.16) * 11], [Math.cos(a) * l - 4 + x * 0.4, -12 + Math.sin(a) * (l - 1)], [Math.cos(a + 0.16) * 13 - 4 + x * 0.4, -12 + Math.sin(a + 0.16) * 11]], r ? "bark" : "wine", flat); }
  c.ball(-4 + x * 0.4, -12, 15, 12, "bark"); for (const [q, w] of [[-12, -16], [-6, -20], [0, -16], [-8, -10], [-14, -9]]) c.mark(q + x * 0.4, w, q - 2 + x * 0.4, w - 3, "bark3");
  c.ball(9 + x, -10 + b * 0.5, 9.4, 8.4, "paper"); c.shape([[14 + x, -14], [24 + x, -9 + b * 0.5], [14 + x, -5]], "paper", { puff: 0.6 }); c.ball(24 + x, -9 + b * 0.5, 2.6, 2.4, "shade"); c.eye(12 + x, -13, 4, 5, { iris: "bark", look: 0.6, lid: p.blink, mad: p.s });
  for (const q of [-10, 6]) c.ball(q + x * 0.5, -1.6, 4, 2.4, "paper");
};
PALS.imp = (c, p) => {
  const b = wave(p); const x = p.s * 13 - p.w * 4;
  flame(c, x, -34 + b, 5 + p.w * 2 + p.s, 17 + p.w * 7 + b, p);
  c.limb([[x * 0.4, -5, 8.6], [x, -26, 8]], "bone"); for (const [q, l] of [[-7, 9], [6, 6], [2, 4]]) c.limb([[x + q, -31, 2], [x + q * 1.05, -31 + l, 2]], "paper", { line: false }); c.ball(x, -33 + b * 0.4, 8, 3, "paper");
  c.eye(x + 1, -22, 4.4, 6, { iris: "red", look: 0.6, side: -1, lid: p.blink, mad: 0.6 }); c.eye(x + 8, -22, 4, 6, { iris: "red", look: 0.6, lid: p.blink, mad: 0.6 }); c.ball(x + 5, -14, 3, 1.4 + p.s * 2, "wine", { lit: 2 });
  for (const d of [-1, 1]) c.limb([[x + d * 7, -16, 2], [x + d * 14 + p.s * 5, -18 - p.w * 6 - b, 2.2]], "bone"); c.shape([[-13, 0], [-10, -5], [10, -5], [13, 0]], "gold", { puff: 0.6 });
};
PALS.snowman = (c, p) => {
  const b = wave(p); const x = p.s * 12 - p.w * 4;
  c.ball(0, -11, 16, 12, "ice"); c.ball(x * 0.5, -29 + b * 0.4, 12, 10, "ice"); c.ball(x, -44 + b, 10.4, 9.4, "ice");
  c.limb([[x - 9, -36 + b, 3], [x + 2, -34 + b, 3.4], [x + 10, -37 + b, 3]], "red", { bend: true }); c.shape([[x - 8, -36], [x - 16, -28 + b * 2], [x - 12, -22 + b * 2], [x - 5, -33]], "red", { puff: 0.5 });
  c.shape([[x + 5, -45 + b], [x + 18, -42 + b], [x + 5, -41 + b]], "orange", flat); c.eye(x, -47 + b, 4, 4, { iris: "shade", look: 0.6, side: -1, lid: p.blink, mad: p.s }); c.eye(x + 7, -47 + b, 4, 4, { iris: "shade", look: 0.6, lid: p.blink, mad: p.s });
  c.shape([[x - 9, -51 + b], [x - 7, -63 + b], [x + 7, -64 + b], [x + 8, -51 + b]], "shade", { ...flat, puff: 0.5 }); c.limb([[x - 13, -51 + b, 2], [x + 12, -52 + b, 2]], "shade"); for (const q of [-32, -26]) c.px(x * 0.5 + 3, q, "shade1", 2, 2);
  c.limb([[x * 0.5 - 10, -31, 1.4], [-22 + x, -38 - p.w * 6, 1.4]], "bark"); c.limb([[x * 0.5 + 10, -31, 1.4], [21 + x * 1.4, -36 - p.w * 12 + p.s * 6, 1.4]], "bark");
};
PALS.cloud = (c, p) => {
  const b = wave(p); const x = p.s * 12 - p.w * 3; const y = -30 + b * 2.4 - p.w * 6; const k = p.w || p.s ? "steel" : "silver";
  if (p.s > 0.2 || p.w > 0.5) { bolt(c, x - 6, y + 14, "gold", 1); bolt(c, x + 6, y + 14, "gold", 1); }
  for (const [q, w, r] of [[-15, 3, 9], [15, 3, 9], [-7, -6, 11], [7, -5, 11], [0, 4, 13]]) c.ball(x + q, y + w, r, r * 0.86, k);
  c.ball(x, y + 5, 19, 8, k, { line: false }); c.eye(x + 1, y + 1, 5, 6, { iris: "blue", look: 0.6, side: -1, lid: p.blink, mad: 0.7 }); c.eye(x + 10, y + 1, 5, 6, { iris: "blue", look: 0.6, lid: p.blink, mad: 0.7 }); c.mark(x + 4, y + 8, x + 8, y + 8, "steel0");
  for (let i = 0; i < 3; i += 1) c.px(x - 10 + i * 10, y + 16 + ((p.t * 2 + i * 0.4) % 1) * 13, "blue3", 1, 3);
};
PALS.squire = (c, p) => {
  const b = wave(p); const x = p.s * 13 - p.w * 5;
  for (const q of [-6, 6]) c.limb([[q + x * 0.4, -12, 4], [q + x * (q > 0 ? 0.8 : 0.3), -3, 4]], "bark");
  c.shape([[-10 + x * 0.6, -31], [10 + x * 0.6, -31], [13 + x * 0.4, -9], [-13 + x * 0.4, -9]], "blue", { puff: 0.6 }); c.limb([[-12 + x * 0.4, -17, 1.8], [12 + x * 0.5, -17, 1.8]], "bark");
  c.push({ x: 17 + x * 1.7, y: -26 - p.w * 14, rot: 0.5 + p.s * 0.9 - p.w * 0.9 }); c.shape([[-2.4, -2], [-2, -26], [0, -31], [2, -26], [2.4, -2]], "steel", flat); c.limb([[-5, -1, 1.6], [5, -1, 1.6]], "gold"); c.pop(); c.limb([[8 + x * 0.6, -27, 3.6], [16 + x * 1.6, -24 - p.w * 12, 3.4]], "blue");
  const h = x; const y = -40 + b * 0.8; c.ball(h, y, 10.4, 10, "tan"); c.eye(h + 1, y + 1, 4.4, 5, { iris: "bark", look: 0.6, side: -1, lid: p.blink, mad: p.s }); c.eye(h + 7, y + 1, 4, 5, { iris: "bark", look: 0.6, lid: p.blink, mad: p.s });
  c.shape([[h - 12, y - 1], [h - 10, y - 11], [h, y - 15], [h + 10, y - 10], [h + 12, y - 2]], "steel", { puff: 0.6 }); c.limb([[h - 14, y - 2, 1.8], [h + 14, y - 2, 1.8]], "steel"); c.limb([[h, y - 14, 1.6], [h - 6, y - 22 + b, 3], [h - 12, y - 20 + b, 2]], "red", { bend: true });
  c.ball(-12 + x * 0.6, -20, 8.6, 10, "blue"); c.ball(-12 + x * 0.6, -20, 5, 6, "gold");
};
PALS.bear = (c, p) => {
  const b = wave(p); const x = p.s * 14 - p.w * 5;
  for (const q of [-16, 12]) c.limb([[q + x * 0.3, -14, 7.4], [q + x * 0.5, -4, 6.4]], "bark");
  c.ball(-3 + x * 0.4, -28, 25, 21 + b * 0.5, "bark"); c.ball(3 + x * 0.5, -25, 15, 14, "paper", { line: false, dim: 0.5 });
  c.limb([[16 + x * 0.5, -38, 7.4], [28 + x, -40 - p.w * 22 + p.s * 6, 6.6], [32 + x * 1.5, -30 - p.w * 34 + p.s * 10, 7]], "bark", { bend: true }); for (const q of [-3, 0, 3]) c.limb([[35 + x * 1.5, -28 - p.w * 34 + p.s * 10 + q, 1.6], [40 + x * 1.5, -26 - p.w * 34 + p.s * 10 + q, 0.9]], "bone");
  const h = 8 + x; const y = -56 + b; for (const d of [-1, 1]) { c.ball(h + d * 11, y - 11, 5.4, 5.4, "bark"); c.ball(h + d * 11, y - 11, 2.6, 2.6, "pink", { line: false }); }
  c.ball(h, y, 16, 14, "bark"); c.ball(h + 7, y + 5, 9, 6.6, "paper"); c.ball(h + 11, y + 2, 3.4, 2.6, "shade"); if (p.s > 0.2 || p.w > 0.3) c.ball(h + 8, y + 9, 4.4, 3, "wine", { lit: 2 });
  c.eye(h - 1, y - 3, 4.6, 5, { iris: "bark", look: 0.6, side: -1, lid: p.blink, mad: 0.5 + p.s * 0.5 }); c.eye(h + 9, y - 3, 4.6, 5, { iris: "bark", look: 0.6, lid: p.blink, mad: 0.5 + p.s * 0.5 });
};
PALS.gnome = (c, p) => {
  const b = wave(p, 0, 1) * 0.3; const x = p.s * 14 - p.w * 4; c.push({ rot: p.s * 0.3 - p.w * 0.2, x: x * 0.4, y: -Math.abs(p.s) * 3 });
  for (const q of [-6, 6]) c.shape([[q - 6, 0], [q - 5, -5], [q + 6, -5], [q + 8, 0]], "bark", { puff: 0.6 }); c.shape([[-11, -4], [-10, -24], [10, -24], [12, -4]], "blue", { puff: 0.6 }); c.limb([[-11, -10, 1.8], [11, -10, 1.8]], "bark"); c.px(-1, -12, "gold3", 3, 3);
  c.limb([[9, -20, 3], [17, -22 - p.w * 6, 3]], "blue"); c.limb([[18, -4, 1.2], [18, -34 - p.w * 6, 1.2]], "bark"); c.shape([[13, -34 - p.w * 6], [23, -34 - p.w * 6], [22, -44 - p.w * 6], [14, -44 - p.w * 6]], "steel", { puff: 0.5 });
  c.ball(1, -30 + b, 8, 7.4, "skin"); c.shape([[-8, -30], [9, -30], [9, -20], [2, -10], [-6, -18]], "bone", { puff: 0.6 }); c.ball(6, -30, 3, 2.6, "pink"); c.eye(1, -33, 3.6, 3.6, { iris: "blue", look: 0.6, side: -1, lid: p.blink, mad: 0.4 }); c.eye(8, -33, 3.4, 3.6, { iris: "blue", look: 0.6, lid: p.blink, mad: 0.4 });
  c.shape([[-11, -35], [-2, -54], [-5, -64], [6, -54], [11, -35]], "red", { puff: 0.6 }); c.mark(-3, -50, 2, -38, "red1"); c.pop();
};
PALS.gargoyle = (c, p) => {
  const b = wave(p); const x = p.s * 14 - p.w * 5; const f = 1 + p.w * 0.3 - p.s * 0.2 + b * 0.03;
  for (const d of [-1, 1]) c.shape([[d * 8 + x * 0.4, -36], [d * 24 * f + x * 0.3, -62 * f], [d * 38 * f, -52 * f], [d * 32 * f, -40], [d * 26, -36], [d * 18, -26]], "stone", { puff: 0.35, lift: 0.4 });
  for (const q of [-10, 10]) { c.limb([[q + x * 0.4, -14, 6.4], [q + x * 0.5, -4, 5]], "stone"); c.ball(q + 2 + x * 0.5, -2.4, 6, 3, "stone"); }
  c.ball(x * 0.4, -23, 16, 15, "stone"); c.limb([[12 + x * 0.6, -28, 5], [22 + x * 1.3, -26 - p.w * 14, 5]], "stone"); c.ball(-8 + x * 0.4, -23, 5, 5, "moss");
  const h = 4 + x; const y = -44 + b * 0.6; for (const d of [-1, 1]) c.shape([[h + d * 5, y - 8], [h + d * 13, y - 20], [h + d * 11, y - 4]], "stone", flat); c.ball(h, y, 13, 11, "stone"); c.ball(h + 5, y + 5, 8, 5, "stone");
  c.eye(h - 1, y - 2, 5, 5, { iris: "ember", glow: true, look: 0.6, side: -1, lid: p.blink, mad: 0.8 }); c.eye(h + 8, y - 2, 5, 5, { iris: "ember", glow: true, look: 0.6, lid: p.blink, mad: 0.8 }); teeth(c, h, y + 7 + p.s * 2, h + 11, y + 7 + p.s * 2, 3, 4, -1);
};
PALS.firefly = (c, p) => {
  const b = wave(p, 0, 2); const x = p.s * 18 - p.w * 5; const y = -26 + b * 3 - p.w * 5; const f = Math.abs(wave(p, 0, 4));
  for (const d of [-1, 1]) c.shape([[x - 2, y - 5], [x - 6 + d * 3, y - 14 - f * 10], [x - 15 + d * 3, y - 14 - f * 6], [x - 8, y - 4]], "silver", { puff: 0.5 });
  c.ball(x - 11, y + 4, 10 + p.w * 3 + p.s * 2, 9 + p.w * 3 + p.s * 2, "ember"); c.ball(x - 11, y + 4, 5, 4.4, "ember", { line: false, lift: 1, lit: -1, shine: -1 }); c.ball(x + 1, y - 1, 7, 6.4, "bark"); c.ball(x + 9, y - 3, 7, 7, "red"); c.eye(x + 9, y - 3, 4, 5, { iris: "shade", look: 0.6, side: -1, lid: p.blink, mad: p.s }); c.eye(x + 14, y - 3, 3.4, 5, { iris: "shade", look: 0.6, lid: p.blink, mad: p.s });
  c.line(x + 9, y - 9, x + 14, y - 17, "shade0"); c.line(x + 6, y - 9, x + 5, y - 17, "shade0");
};
PALS.bat = (c, p) => {
  const b = wave(p, 0, 2); const x = p.s * 16 - p.w * 4; const y = -30 + b * 3 - p.w * 6 + p.s * 6; const f = wave(p, 0.2, 2) * 9;
  for (const d of [-1, 1]) c.shape([[x + d * 5, y - 4], [x + d * 16, y - 16 - f], [x + d * 34, y - 10 - f], [x + d * 30, y + 1 - f * 0.4], [x + d * 23, y - 2 - f * 0.3], [x + d * 17, y + 6], [x + d * 6, y + 6]], "purple", { puff: 0.35 });
  for (const d of [-1, 1]) c.shape([[x + d * 3, y - 8], [x + d * 11, y - 22], [x + d * 11, y - 5]], "purple", flat); c.ball(x, y, 12, 11, "purple"); c.ball(x + 2, y + 5, 7, 5, "pink", { line: false });
  c.eye(x - 2, y - 2, 5, 6, { iris: "red", look: 0.6, side: -1, lid: p.blink, mad: 0.5 }); c.eye(x + 7, y - 2, 5, 6, { iris: "red", look: 0.6, lid: p.blink, mad: 0.5 }); teeth(c, x - 1, y + 5, x + 8, y + 5, 2, 4.4);
};

/* ---------- making a frame ---------- */

// w, h, and where the feet go across it, before scaling.
const BOX = { tangle: [190, 172, 104], captain: [196, 176, 108], undertow: [196, 186, 106], umber: [196, 186, 108], landlord: [230, 172, 122] };
const REST = { t: 0, w: 0, s: 0, h: 0, c: 0, f: 0, g: 0, u: 0, mad: 0, blink: 0 };

export function draw(id, pose, scale = 1) {
  const [w, h, ox] = BOX[id] || [146, 142, 84];
  const c = new Cel(Math.ceil(w * scale), Math.ceil(h * scale), Math.round(ox * scale), Math.round((h - 8) * scale), scale);
  DRAW[id](c, { ...REST, ...pose });
  return Object.assign(c.s, { ox: Math.round(ox * scale), oy: Math.round((h - 8) * scale) });
}

export function drawPal(id, pose, scale = 1) {
  const [w, h, ox] = [104, 88, 46];
  const c = new Cel(Math.ceil(w * scale), Math.ceil(h * scale), Math.round(ox * scale), Math.round((h - 4) * scale), scale, "warm");
  PALS[id](c, { ...REST, ...pose });
  return Object.assign(c.s, { ox: Math.round(ox * scale), oy: Math.round((h - 4) * scale) });
}

// Just the drawing, with the empty edges cut off.
export function trim(s) {
  let [x0, y0, x1, y1] = [s.w, s.h, 0, 0];
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) if (s.px[y * s.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Surface(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1));
  out.blit(s, -x0, -y0);
  return out;
}
