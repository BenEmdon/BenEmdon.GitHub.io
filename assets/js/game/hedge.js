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
export function* clip(w, h, n, inside, light, { flowers = 0 } = {}) {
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
// A flower bed: a low box edge, dark earth, and tulips in rows, leaning a dot either way.
const TULIPS = { "bed-red": [["#a83440", "#e4564c", "#ff9c84"], ["#c8607c", "#f49cb0", "#ffd8dc"]], "bed-gold": [["#c07424", "#f4b83c", "#ffe88c"], ["#a8a8c4", "#f4f0ff", "#ffffff"]], "bed-blue": [["#2c4a9c", "#4a78d4", "#94bcf4"], ["#a8a8c4", "#f4f0ff", "#ffffff"]] };
const bed = (name, w, h, lean) => once(`${name}${w}x${h}.${lean}`, () => {
  const W = w * T, H = h * T + 5, c = make(W, H), x = c.getContext("2d"), box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); };
  const at = (k, a, b) => box(k, a, b, 1, 1);
  box(LINE, 1, 4, W - 2, H - 4); box(LINE, 0, 6, W, H - 8);
  for (let b = 5; b < H - 1; b += 1) for (let a = 1; a < W - 1; a += 1) {
    if (a > 4 && a < W - 5 && b > 8 && b < H - 7) { at(grain(a, b, 5) * 16 > bayer(a, b) + 5 ? "#6c4838" : "#4c3230", a, b); continue; }
    const front = b >= H - 5, v = front ? 1.5 - (b - H + 5) * 0.35 : 3.3 - (a > W - 5 ? 0.7 : 0), k = Math.max(0, Math.min(5, v + leaf(a, b, 7) * 6));
    at(LEAF[Math.floor(k) + ((k % 1) * 16 > bayer(a, b) && k < 5 ? 1 : 0)], a, b);
  }
  const rows = Math.max(1, Math.floor((h * T - 6) / 8));
  for (let r = 0; r < rows; r += 1) {
    const y = 14 + r * 8, C = TULIPS[name][r % 2];
    for (let a = 8 + (r % 2) * 4; a < W - 7; a += 8) {
      const n = lean ? 1 : 0, up = grain(a, r, 3) > 0.5 ? 1 : 0;
      at("#2c6844", a - 1, y); at("#68ac50", a + 1, y - 1); at("#438a4a", a, y); at("#438a4a", a, y - 1); at("#438a4a", a + (up ? n : 0), y - 2);
      at("#2c6844", a + 2, y - 2); at("#68ac50", a - 2, y - 1);
      // Three petals, a cup, and the light on the left of it.
      const [i, j] = [a - 2 + n, y - 8 - up];
      box(C[0], i, j, 5, 5); box(C[1], i, j + 1, 4, 3); at(C[2], i, j + 1); at(C[2], i, j + 2); at(C[2], i + 2, j); at(C[1], i, j); at(C[1], i + 4, j); at(C[0], i + 1, j); at(C[0], i + 3, j); at(C[0], i + 4, j + 2);
      at("#4c3230", i, j + 4); at("#4c3230", i + 4, j + 4);
    }
  }
  return c;
});
// The arch at the end of the garden, all over roses. You go under it.
export function arch(ctx, cx, y) {
  const c = once("arch", () => {
    const m = 38, inn = (a, b) => b > 20 ? Math.abs(a - m) < 25 : ((a - m) / 25) ** 2 + ((b - 26) / 17) ** 2 < 1, out = (a, b) => (b > 24 ? Math.abs(a - m) < 36 + Math.sin(b / 4) : ((a - m) / 37) ** 2 + ((b - 26) / 26) ** 2 < 1 + Math.sin(a / 3) * 0.05) && b < 74;
    return clip(76, 76, 9, (a, b) => out(a, b) && !inn(a, b), (a, b) => 0.64 - (a > m ? 0.1 : 0) - (b > 24 ? (b - 24) * 0.005 : 0) - (inn(a + 3, b) || inn(a - 3, b) || inn(a, b + 3) ? 0.16 : 0), { flowers: 0.13 });
  });
  ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(cx - 34, y - 2, 12, 4); ctx.fillRect(cx + 26, y - 2, 13, 4);
  ctx.drawImage(c, cx - 38, y - 74);
}
export const plinth = () => once("plinth", () => {
  const c = make(30, 14), x = c.getContext("2d"), box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); };
  box("#2c3048", 0, 0, 30, 14); box("#dce0ec", 1, 1, 28, 3); box("#a0a8bc", 1, 4, 28, 9); box("#8088a0", 1, 10, 28, 3); for (const a of [9, 20]) box("#646c84", a, 5, 1, 8); box("#f4d070", 13, 6, 4, 3);
  return c;
});

// Butterflies: they go from bed to bed, and never the same way twice running.
export function flutter(ctx, beds, tick, ox, oy) {
  [["#fff4c8", "#f0c068"], ["#ffffff", "#94bcf4"], ["#ffd8dc", "#f08c8c"]].forEach(([a, b], n) => {
    if (!beds.length) return;
    const leg = Math.floor((tick + n * 260) / 520), u = ((tick + n * 260) % 520) / 520, on = (k) => { const o = beds[Math.floor(grain(k, n, 3) * beds.length)]; return [(o.x + 0.5 + grain(k, n, 4) * (o.w - 1)) * T, (o.y + o.h) * T - 12 - grain(k, n, 5) * 14]; };
    const [p, q] = [on(leg), on(leg + 1)], m = Math.max(0, Math.min(1, (u - 0.35) / 0.65)), s = m * m * (3 - 2 * m), up = Math.sin(m * Math.PI);
    const x = Math.round(ox + p[0] + (q[0] - p[0]) * s + Math.sin(tick / 9 + n) * up * 5), y = Math.round(oy + p[1] + (q[1] - p[1]) * s - up * 22 + Math.sin(tick / 5 + n * 2) * up * 4), open = m > 0 ? Math.floor(tick / 5) % 2 : Math.floor(tick / 26 + n) % 3 > 0;
    ctx.fillStyle = "#2c1c28"; ctx.fillRect(x, y - 1, 1, 3);
    for (const d of [-1, 1]) { ctx.fillStyle = a; if (open) { ctx.fillRect(d > 0 ? x + 1 : x - 2, y - 2, 2, 2); ctx.fillStyle = b; ctx.fillRect(x + d, y, 1, 1); ctx.fillRect(x + d * 2, y - 2, 1, 1); } else { ctx.fillRect(x + d, y - 2, 1, 2); } }
  });
}
export const grows = (o) => o.name === "hedge" || o.name.startsWith("topiary") || o.name.startsWith("bed-");
// x, y: its left edge and the bottom of its last row.
export function draw(ctx, o, x, y, wob, tick) {
  const lean = wob && tick - wob[0] < 30 ? Math.round(Math.sin((tick - wob[0]) / 2.4) * (1 - (tick - wob[0]) / 30) * 2) : 0;
  if (o.name === "hedge") {
    ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(x + 3, y - 3, o.w * T, 5);
    const c = hedge(o.w, o.h, (o.x * 7 + o.y * 3) % 5);
    ctx.drawImage(c, x - 1 + lean, y - c.height + 1);
    return;
  }
  if (o.name.startsWith("bed-")) {
    ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(x + 3, y - 2, o.w * T, 4);
    const f = bed(o.name, o.w, o.h, Math.round((Math.sin(tick / 38 + x * 0.05) + 1) * 0.5 + 0.02));
    ctx.drawImage(f, x, y - f.height + 1);
    return;
  }
  const c = once(o.name, SHAPES[o.name]);
  ctx.fillStyle = "rgba(20,40,52,.34)"; ctx.fillRect(x + 2, y - 2, 30, 4);
  ctx.drawImage(plinth(), x + 1, y - 13);
  ctx.drawImage(c, x + 1 + Math.round((30 - c.width) / 2) + lean, y - 12 - (o.name === "topiary-knight" ? 43 : 50));
}
