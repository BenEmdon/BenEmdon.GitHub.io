/*
  The Long Road to Dawnspire: the castle garden, laid out. A stone walk up
  the middle with a round of paving about the fountain, a mown lawn in
  stripes, a tall hedge all round it, and behind you the top of the castle
  you've just come out of. Beyond the hedge it's the ordinary wild wood.
  One picture, made a piece at a time (slack.js) and kept with the place.
*/
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { clip } from "./hedge.js?v=k3";

const num = (c) => { const n = parseInt(c.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const LAWN = ["#74a850", "#8bbb5a", "#9cc862", "#b4d86e"].map(num);
const STONE = ["#74687c", "#a89c9c", "#c8bcae", "#dcd2be", "#f0e8d2"].map(num);
const GREY = ["#1c2030", "#4a5270", "#747c98", "#949cb4", "#b4bccc", "#dce0ec"].map(num);
const SLATE = ["#141c44", "#1f2f6c", "#2f4a98", "#4468bc", "#7898dc"].map(num);
const SPRIG = [num("#5da24e"), num("#fdfdff"), num("#f2cf6b"), num("#bcd26c")];

export const isGarden = (p) => p.way === "garden" && p.type === "garden";
const pick = (R, v, x, y) => R[Math.max(0, Math.min(R.length - 1, Math.floor(v) + ((v % 1) * 16 > bayer(x, y) ? 1 : 0)))];

export function* lawn(p, { PX, PY }) {
  const W = (p.w + PX * 2) * T, H = (p.h + PY * 2) * T, c = document.createElement("canvas"); [c.width, c.height] = [W, H];
  const x = c.getContext("2d"), f = p.things.find((o) => o.name === "fountain");
  // Everything's measured from the middle of the walk, and from the fountain.
  const cx = (p.w / 2 + PX) * T, top = PY * T, wall = (p.h - 1 + PY) * T + 3, l = PX * T + 10, r = (p.w + PX) * T - 10;
  const fy = f ? (f.y + PY) * T + 20 : -999, RX = 76, RY = 64;
  for (let y0 = top; y0 < wall; y0 += 40) {
    yield;
    const h = Math.min(40, wall - y0), img = x.createImageData(r - l, h), D = new Uint32Array(img.data.buffer);
    for (let y = y0; y < y0 + h; y += 1) for (let a = l; a < r; a += 1) {
      const dx = a + 0.5 - cx, ax = Math.abs(dx), dy = y + 0.5 - fy, e = Math.sqrt((dx / RX) ** 2 + (dy / RY) ** 2);
      let k;
      if (ax < 25 || e < 1) {
        // Stone. Round the fountain it goes in rings, and up the walk it's laid like a wall.
        const rim = e >= 1 ? 25 - ax : ax < 25 ? 9 : (1 - e) * 66, round = e < 1;
        let u, v, row, col;
        if (round) { const R = (1 - e) * 66; row = Math.floor(R / 11); v = R - row * 11; const n = Math.max(8, Math.round((66 - row * 11) * 0.42)), t = (Math.atan2(dy / RY, dx / RX) / (Math.PI * 2) + 1.5) * n + (row % 2) * 0.5; col = Math.floor(t); u = (t - col) * ((66 - row * 11) * 6.28 / n); } else { row = Math.floor((y - top) / 11); v = (y - top) % 11; const o = a - Math.floor(cx) + 200 + (row % 2) * 8; col = Math.floor(o / 16); u = o % 16; }
        const g = grain(col + 50, row, round ? 7 : 5);
        if (rim < 1.2) k = STONE[0]; else if (rim < 4) k = rim < 2.2 ? STONE[4] : STONE[3]; else if (rim < 5) k = STONE[1];
        else if (v < 1 || u < 1) k = grain(a, y, 3) > 0.9 ? SPRIG[0] : STONE[1];
        else k = pick(STONE, 1.9 + g * 1.1 + (v < 2 ? 0.7 : 0) + (round && row === 1 ? -0.55 : 0) + (grain(a >> 1, y >> 1, 4) - 0.5) * 0.3, a, y);
        // A small dark diamond up the middle, every third row.
        if (!round && ax < 5 && !((row + 1) % 4)) { const d = ax + Math.abs(v - 5.5); if (d < 5) k = d < 3.4 ? SLATE[3] : STONE[1]; }
      } else {
        // Mown one way and then the other.
        const s = Math.floor((ax - 25) / 16) % 2, m = ((ax - 25) % 16) / 16, edge = s ? 1 : 0, soft = m < 0.12 ? (1 - m / 0.12) * 0.5 : 0;
        k = pick(LAWN, 1 + (edge ? 0.92 - soft : soft) + (grain(a >> 3, y >> 2, 8) - 0.5) * 0.35 + (y % 7 === 0 && grain(a, y, 1) > 0.6 ? 0.4 : 0), a, y);
        const by = e < 1.07 || ax < 28; if (by && dx > 0) k = LAWN[0]; else if (by) k = LAWN[0];
        const w = grain(a, y, 2); if (w > 0.994) k = SPRIG[3]; else if (w < 0.0016) k = SPRIG[1];
      }
      D[(y - y0) * (r - l) + a - l] = k;
    }
    x.putImageData(img, l, y0);
  }
  // The shade of the hedge on the left, and under the one at the far end.
  const g0 = top + 2 * T;
  x.fillStyle = "rgba(24,52,52,.3)";
  for (let y = g0; y < wall; y += 1) for (let a = 0; a < 9; a += 1) if ((9 - a) * 2.2 > bayer(a, y)) x.fillRect(l + 12 + a, y, 1, 1);
  for (let y = 0; y < 8; y += 1) for (let a = l; a < r; a += 1) if (Math.abs(a - cx) > 26 && (8 - y) * 2.6 > bayer(a, y)) x.fillRect(a, g0 + y, 1, 1);
  yield;
  // The tall hedge: down both sides, then across the end with a gap for the road.
  const long = wall - top + 14;
  for (const right of [false, true]) {
    const s = yield* clip(26, long, right ? 4 : 1, (a, b) => { const u = right ? 25 - a : a; return u > 0 && u < 24 + (Math.sin(b / 9) > 0.2 ? 1 : 0); }, (a, b) => 0.6 + (a < 3 ? 0.18 : 0) - (a > 20 ? 0.22 : 0), { flowers: 0.012 });
    x.drawImage(s, right ? r - 14 : l - 12, top - 12);
    yield;
  }
  const deep = 26, face = 24, half = cx - 27 - (l - 12);
  for (const right of [false, true]) {
    const w = Math.round(half), s = yield* clip(w, deep + face, right ? 6 : 2, (a, b) => b > 0 && b < deep + face - 1 && (right ? a > (b < 6 ? 6 - b : 0) : w - 1 - a > (b < 6 ? 6 - b : 0)), (a, b) => (b < deep ? 0.62 + (b < 3 ? 0.16 : b > deep - 3 ? 0.14 : 0) : 0.42 - (b - deep) * 0.013), { flowers: 0.03 });
    x.drawImage(s, right ? Math.round(cx + 27) : l - 12, g0 - deep - face + 2);
    yield;
  }
  yield* roofs(x, W, H, cx, wall);
  return c;
}

// What you can see of the castle from up here: the notched top of its wall, a
// walk along it, and blue slates going down out of the picture.
function* roofs(x, W, H, cx, y0) {
  const h = H - y0;
  for (let b0 = 0; b0 < h; b0 += 36) {
    yield;
    const n = Math.min(36, h - b0), img = x.createImageData(W, n), D = new Uint32Array(img.data.buffer);
    for (let b = b0; b < b0 + n; b += 1) for (let a = 0; a < W; a += 1) {
      const y = y0 + b, dx = a + 0.5 - cx, ax = Math.abs(dx), m = (ax + 5) % 18; let k = 0;
      if (b < 13) { // the notches
        if (m < 11) k = b === 0 || m < 1 || m >= 10 ? GREY[0] : b < 4 ? GREY[5] : b < 5 ? GREY[4] : pick(GREY, 3.4 - (b - 4) * 0.12, a, y); else if (b > 6) k = b === 7 ? GREY[0] : b < 10 ? GREY[4] : GREY[2];
        else continue;
      } else if (b < 34) { // the walk behind them
        const q = b - 13, row = Math.floor(q / 7), o = Math.floor(ax + (row % 2) * 7), joint = q % 7 === 6 || o % 14 === 0;
        k = joint ? GREY[2] : pick(GREY, 3.3 + (grain(Math.floor(o / 14), row, 6) - 0.5) * 0.8 - (q < 4 ? 1.3 - q * 0.3 : 0), a, y);
      } else if (b < 40) k = b === 34 ? GREY[0] : b < 37 ? GREY[5] : b < 39 ? GREY[3] : GREY[0];
      else { // slates, each course over the one below it, getting darker as they go
        const q = b - 40, row = Math.floor(q / 8), v = q % 8, o = Math.floor(ax + (row % 2) * 5), u = o % 10, g = grain(Math.floor(o / 10) + (dx > 0 ? 40 : 0), row, 9);
        const lip = v === 7 || (v === 6 && (u === 0 || u === 9)); k = lip || u === 0 ? SLATE[0] : pick(SLATE, 2.1 + (g - 0.5) * 0.9 + (v === 0 ? 0.8 : -v * 0.05) - q * 0.012, a, y);
      }
      D[(b - b0) * W + a] = k;
    }
    x.putImageData(img, 0, y0 + b0);
  }
  yield;
  // The porch you came out of, with the end of the carpet, and a round tower either side.
  const box = (k, a, b, w, m) => { x.fillStyle = k; x.fillRect(Math.round(cx + a), y0 + b, w, m); };
  box("#24387c", -17, -13, 34, 14); box("#3c5cac", -16, -13, 32, 13); box("#4a70c4", -13, -13, 26, 13); box("#f0c068", -15, -13, 1, 13); box("#f0c068", 14, -13, 1, 13); box("#24387c", -17, -14, 34, 1);
  for (let a = -16; a < 16; a += 1) for (let b = -7; b < 0; b += 1) if ((b + 8) * 2 > bayer(a & 3, b & 3)) box("rgba(16,20,56,.5)", a, b, 1, 1);
  box("#1c2030", -28, -3, 56, 18); box("#dce0ec", -27, -2, 54, 5); box("#b4bccc", -27, 3, 54, 5); box("#949cb4", -27, 8, 54, 6); for (const a of [-14, 0, 13]) box("#747c98", a, 3, 1, 11); box("#747c98", -27, 8, 54, 1);
  for (const side of [-1, 1]) {
    const mx = side * 47, R = 21, base = 52, tip = 4;
    for (let b = tip; b <= base + 7; b += 1) for (let a = -R - 1; a <= R + 1; a += 1) {
      const t = (b - tip) / (base - tip), w = Math.min(1, t) * R, under = b > base ? Math.sqrt(Math.max(0, 1 - ((b - base) / 7) ** 2)) * R : w; if (Math.abs(a) > under + 0.5) continue;
      const u = under ? a / under : 0, row = Math.floor((b + Math.sqrt(Math.max(0, 1 - u * u)) * -6 + 40) / 7), v = (b - Math.sqrt(Math.max(0, 1 - u * u)) * 6 + 40) % 7;
      const col = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 9 + (row % 2) * 0.5), edge = Math.abs(a) > under - 0.8 || b >= base + 6;
      const k = edge ? SLATE[0] : v < 1 ? SLATE[1] : pick(SLATE, 2.75 - u * 1.25 - (u > 0.5 ? 0.3 : 0) + (grain(col + 9, row, 3) - 0.5) * 0.7, a + 64, b);
      x.fillStyle = `#${((k & 255) << 16 | (k & 0xff00) | ((k >> 16) & 255)).toString(16).padStart(6, "0")}`; x.fillRect(Math.round(cx + mx + a), y0 + b, 1, 1);
    }
    box("#8a5a1c", mx - 2, tip - 4, 5, 6); box("#f4d070", mx - 1, tip - 4, 3, 4); box("#fff4c0", mx - 1, tip - 4, 1, 2);
  }
}
