/*
  The Long Road to Dawnspire: the castle garden. Clipped hedges with
  rounded ends, and three sorts of topiary, all of it out of one leaf.
*/
import { spare, bits } from "./slack.js?v=k3";
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";

const LINE = "#16342f";
const LEAF = ["#1d4a3a", "#2c6844", "#438a4a", "#68ac50", "#98cc60", "#c8e884"];
const UP = 13; // how tall they're kept

const kept = new Map();
const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const half = new Map(); // begun, not finished
const once = (key, f) => {
  if (!kept.has(key)) {
    spare();
    const got = half.get(key) || f();
    if (got.next) { half.set(key, got); kept.set(key, bits(got)); half.delete(key); } else kept.set(key, got);
  }
  return kept.get(key);
};
// Little clumps of leaf, no two in line: each one lit from the top left, with a dark crook under it.
const leaf = (x, y, n) => {
  let best = 99, u = 0, v = 0, tone = 0;
  const [c, r] = [Math.floor(x / 6), Math.floor(y / 5)];
  for (let j = r - 1; j <= r + 1; j += 1) for (let i = c - 1; i <= c + 1; i += 1) {
    const a = x - (i + 0.15 + grain(i, j, n) * 0.7) * 6, b = (y - (j + 0.15 + grain(j, i, n + 3) * 0.7) * 5) * 1.2, d = a * a + b * b;
    if (d < best) { best = d; u = a; v = b; tone = grain(i + 9, j, n + 5) - 0.5; }
  }
  return tone * 0.16 - (u * 0.025 + v * 0.05) - Math.max(0, best - 7) * 0.022 + 0.06;
};
const dots = new Map();
const dot = (c) => { if (!dots.has(c)) { const n = parseInt(c.slice(1), 16); dots.set(c, (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)); } return dots.get(c); };
// Any shape at all, given its outline and how bright each dot of it is.
function* clip(w, h, n, inside, light, { flowers = 0 } = {}) {
  const c = make(w, h), x = c.getContext("2d"), D = x.createImageData(w, h), px = new Uint32Array(D.data.buffer);
  // Asked once a dot, with a dot of nothing all round, and never again.
  const W = w + 2, is = new Uint8Array(W * (h + 2)), on = new Uint8Array(W * (h + 2));
  for (let b = 0; b < h; b += 1) for (let a = 0; a < w; a += 1) is[(b + 1) * W + a + 1] = inside(a, b) ? 1 : 0;
  yield;
  for (let b = 0; b < h; b += 1) for (let a = 0; a < w; a += 1) { const i = (b + 1) * W + a + 1; if (is[i]) on[i] = (is[i - 1] && is[i + 1] && is[i - W]) || grain(a >> 1, b >> 1, n) > 0.22 ? 1 : 0; }
  yield;
  for (let b = 0; b < h; b += 1) { if (b % 12 === 11) yield; for (let a = 0; a < w; a += 1) {
    const i = (b + 1) * W + a + 1;
    if (!on[i]) { if (on[i - 1] || on[i + 1] || on[i - W] || on[i + W]) px[b * w + a] = dot(LINE); continue; }
    const v = Math.max(0, Math.min(0.999, light(a, b) + leaf(a, b, n)));
    const k = v * (LEAF.length - 1), at = Math.floor(k) + ((k % 1) * 16 > bayer(a, b) ? 1 : 0);
    px[b * w + a] = dot(flowers && at > 1 && grain(a >> 1, b >> 1, n + 9) > 1 - flowers ? (grain(a >> 1, b >> 1, 4) > 0.5 ? "#f4f0ff" : "#f49cb0") : LEAF[at]);
  } }
  x.putImageData(D, 0, 0);
  return c;
}
// A run of hedge, w by h squares, with a flat top and a front.
const hedge = (w, h, n) => once(`h${w}x${h}.${n}`, () => {
  const W = w * T + 2, H = h * T + UP + 1, deep = h * T - 3, r = Math.min(9, deep / 2, W / 2);
  const flat = (a, b) => { if (a < 1 || a > W - 2 || b < 1 || b > deep) return false; const p = Math.max(1 + r - a, a - (W - 2 - r), 0), q = Math.max(1 + r - b, b - (deep - r), 0); return p * p + q * q <= r * r + 1; };
  const inside = (a, b) => { for (let k = 0; k <= UP; k += 1) if (flat(a, b - k)) return true; return false; };
  return clip(W, H, n, inside, (a, b) => { if (flat(a, b)) { const rim = !flat(a - 2, b) || !flat(a, b - 2) ? 0.16 : !flat(a, b + 2) ? 0.1 : 0; return 0.66 + rim - (b / H) * 0.08; } let k = 0; while (!flat(a, b - k)) k += 1; return 0.4 - k * 0.028; }, { flowers: 0.02 });
});
const ball = (a, b, x, y, r) => (a - x) ** 2 + (b - y) ** 2 <= r * r;
const shine = (a, b, x, y, r) => 0.56 - ((a - x) * 0.4 + (b - y) * 0.75) / r / 2.3;
const SHAPES = {
  // Three balls on a stem, the way a gardener shows off.
  "topiary-balls": () => clip(26, 54, 3, (a, b) => ball(a, b, 13, 39, 10) || ball(a, b, 13, 23, 7.5) || ball(a, b, 13, 10, 5.5), (a, b) => (ball(a, b, 13, 10, 5.5) ? shine(a, b, 13, 10, 6) : ball(a, b, 13, 23, 7.5) ? shine(a, b, 13, 23, 8) : shine(a, b, 13, 39, 10) - (b < 33 ? 0.2 : 0))),
  // And a knight, with his leaves on.
  "topiary-knight": function* knight() {
    const parts = [[13, 11, 6.5], [13, 25, 8.5], [6, 21, 4.6], [20, 21, 4.6], [9, 38, 5], [17, 38, 5]];
    const in1 = (a, b) => parts.some(([x, y, r]) => ball(a, b, x, y, r)) || (a > 11 && a < 15 && b > 0 && b < 7) || (a > 23 && a < 27 && b > 2 && b < 45) || (a > 21 && a < 29 && b > 1 && b < 6);
    const c = yield* clip(31, 50, 5, in1, (a, b) => { const q = parts.find(([x, y, r]) => ball(a, b, x, y, r)); return (q ? shine(a, b, ...q) : 0.5) - (a > 8 && a < 18 && b > 9 && b < 13 ? 0.45 : 0); });
    return c;
  },
};
export const plinth = () => once("plinth", () => {
  const c = make(30, 14), x = c.getContext("2d"), box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); };
  box("#2c3048", 0, 0, 30, 14); box("#dce0ec", 1, 1, 28, 3); box("#a0a8bc", 1, 4, 28, 9); box("#8088a0", 1, 10, 28, 3); for (const a of [9, 20]) box("#646c84", a, 5, 1, 8); box("#f4d070", 13, 6, 4, 3);
  return c;
});

// x, y: its left edge and the bottom of its last row.
export function draw(ctx, o, x, y, wob, tick) {
  const lean = wob && tick - wob[0] < 30 ? Math.round(Math.sin((tick - wob[0]) / 2.4) * (1 - (tick - wob[0]) / 30) * 2) : 0;
  if (o.name === "hedge") {
    ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(x + 3, y - 3, o.w * T, 5);
    const c = hedge(o.w, o.h, (o.x * 7 + o.y * 3) % 5);
    ctx.drawImage(c, x - 1 + lean, y - c.height + 1);
    return;
  }
  const c = once(o.name, SHAPES[o.name]);
  ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(x + 2, y - 2, 30, 4);
  ctx.drawImage(plinth(), x + 1, y - 13);
  ctx.drawImage(c, x + 1 + Math.round((30 - c.width) / 2) + lean, y - 12 - (o.name === "topiary-knight" ? 43 : 50));
}
