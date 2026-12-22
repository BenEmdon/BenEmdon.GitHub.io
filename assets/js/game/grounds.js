/*
  Lamplight Keep: the floors and the furniture.

  One picture of the ground for each room, painted once when you walk in,
  and a handful of things that stand on it. The gardens use the same
  greens as the meadow on the home page. Indoors there are six steps of
  stone, and each part of the castle has its own six.
*/

import { Surface, IDX, bayer, grain, mulberry32, hash, sprite } from "./pixels.js?v=k1";
import * as art from "./art.js?v=k1";
import { T, W, H, OY } from "./castle.js?v=k1";

/* ---------- things that stand about ---------- */

const made = new Map();
const once = (key, fn) => { if (!made.has(key)) made.set(key, fn()); return made.get(key); };
const surf = (w, h, fn) => { const s = new Surface(w, h); fn(s); return s; };

const topiary = (k) => surf(16, 30, (s) => {
  s.rect(3, 23, 10, 6, "K"); s.rect(3, 23, 10, 2, "J"); s.rect(4, 28, 8, 1, "h"); s.rect(7, 18, 2, 6, "g");
  if (k === 0) { s.oval(7.5, 13, 7, 6, "e"); s.oval(6.5, 12, 5.4, 4.6, "d"); s.oval(5.5, 10.5, 3, 2.4, "c"); s.oval(7.5, 4, 4, 3.6, "e"); s.oval(6.7, 3.4, 2.6, 2.2, "c"); s.set(5, 2, "b"); s.set(4, 9, "b"); }
  if (k === 1) for (let y = 0; y < 20; y += 1) { const half = 1 + y * 0.33; for (let x = -half; x <= half; x += 1) s.set(Math.round(7.5 + x), y, x < -half * 0.2 ? (bayer(Math.round(x + 9), y) < 5 ? "b" : "c") : x < half * 0.5 ? "d" : "e"); }
});

const statue = () => surf(16, 32, (s) => {
  s.blit(art.statue, 0, 32 - art.statue.h);
  const map = { [IDX[1]]: IDX.x, [IDX[2]]: IDX.w, [IDX[3]]: IDX.w, [IDX[4]]: IDX.v, [IDX[5]]: IDX.v, [IDX[6]]: IDX.u };
  for (let i = 0; i < s.px.length; i += 1) s.px[i] = map[s.px[i]] || s.px[i];
});

const roses = (k) => surf(16, 15, (s) => {
  s.oval(7.5, 8, 7, 5.6, "e"); s.oval(7, 7, 5.6, 4, "d"); s.oval(5.5, 5.5, 3, 2, "c");
  for (const [x, y] of [[3, 5], [8, 3], [12, 6], [6, 9], [11, 11], [2, 10]]) { s.rect(x, y, 2, 2, ["G", "l", "k"][k]); s.set(x + 1, y + 1, ["H", "t", "J"][k]); }
});

const armour = () => sprite(`
.....GGG........
....GGGG........
....vvvvvv......
...vuuuvvww.....
...vuuvvvww..u..
...xNNNNNNx..u..
...vuNuNuww.uvu.
...vvuuvvww.uvu.
....xxxxxx...i..
..vvuuuvvvww.i..
.vuuuuvvvvwwwi..
.vuwuukkvwwvwi..
.vuwuvkkvwwvwi..
.xvwuuvvvwwvCi..
..xwvuuvvwx..i..
...hhhkkhhh..i..
...vuv..vww..i..
...vuv..vww..i..
...vuv..vww..i..
...xvv..wwx..i..
..3xxx..xxx3.i3.
..3333333333333.
..4444444444443.
..2222222222222.`.trim().split("\n"));

const pillar = () => surf(16, 32, (s) => {
  for (let y = 0; y < 32; y += 1) {
    const cap = y < 5 || y > 26;
    const x0 = cap ? 1 : 3;
    const x1 = cap ? 14 : 12;
    for (let x = x0; x <= x1; x += 1) {
      const v = (x - x0) / (x1 - x0) + (bayer(x, y) - 8) / 60;
      s.set(x, y, y === 0 || y === 27 ? "6" : v < 0.18 ? "6" : v < 0.45 ? "5" : v < 0.8 ? "4" : "2");
    }
    if (y === 4 || y === 26 || y === 31) s.rect(x0, y, x1 - x0 + 1, 1, "2");
  }
});

const barrels = () => surf(16, 28, (s) => {
  const one = (x0, y0) => {
    for (let y = 0; y < 14; y += 1) for (let x = 0; x < 14; x += 1) {
      if ((y === 0 || y === 13) && (x < 2 || x > 11)) continue;
      const v = x / 13 + (bayer(x, y) - 8) / 60;
      s.set(x0 + x, y0 + y, y === 3 || y === 10 ? (v < 0.4 ? "v" : "x") : x % 4 === 3 ? "h" : v < 0.3 ? "j" : v < 0.7 ? "i" : "g");
    }
    s.rect(x0 + 2, y0, 10, 2, "h"); s.rect(x0 + 3, y0, 8, 1, "g");
  };
  one(1, 14); one(1, 1);
});

const books = () => surf(16, 30, (s) => {
  s.rect(0, 0, 16, 30, "g"); s.rect(0, 0, 16, 2, "i"); s.rect(0, 0, 1, 30, "i"); s.rect(15, 0, 1, 30, "h");
  for (let r = 0; r < 4; r += 1) {
    s.rect(2, 3 + r * 7, 12, 6, "N");
    for (let x = 2; x < 14; x += 2) { const n = grain(x, r, 71); const tall = 4 + Math.floor(n * 2.9); s.rect(x, 9 + r * 7 - tall, 2, tall, ["G", "T", "k", "L", "A", "m", "J"][Math.floor(grain(x, r, 72) * 7)]); s.rect(x + 1, 9 + r * 7 - tall, 1, tall, "N"); if (n > 0.3) s.rect(x, 9 + r * 7 - tall, 1, tall, ["G", "T", "k", "L", "A", "m", "J"][Math.floor(grain(x, r, 72) * 7)]); }
  }
});

const table = () => surf(16, 16, (s) => {
  s.rect(0, 3, 16, 8, "i"); s.rect(0, 3, 16, 1, "j"); s.rect(0, 10, 16, 1, "g"); s.rect(1, 11, 2, 5, "g"); s.rect(13, 11, 2, 5, "g");
  s.rect(3, 5, 5, 3, "l"); s.rect(4, 5, 3, 2, "J"); s.rect(11, 1, 2, 6, "m"); s.set(11, 0, "O"); s.set(12, 0, "P");
});

const crate = () => surf(16, 16, (s) => {
  s.rect(1, 2, 14, 13, "i"); s.rect(1, 2, 14, 2, "j"); s.rect(1, 13, 14, 2, "g"); s.rect(1, 2, 2, 13, "j"); s.rect(13, 2, 2, 13, "g");
  s.line(3, 4, 12, 12, "g", 2); s.rect(3, 4, 10, 1, "h"); s.rect(1, 15, 14, 1, "h");
});

const stool = () => surf(16, 16, (s) => {
  for (let k = 0; k < 3; k += 1) { s.rect(2 + k, 10 - k * 4, 12 - k, 4, ["G", "T", "k"][k]); s.rect(2 + k, 10 - k * 4, 12 - k, 1, "m"); s.rect(3 + k, 13 - k * 4, 10 - k, 1, ["H", "U", "J"][k]); }
  s.rect(3, 14, 10, 1, "N");
});

// A tall thing and a low thing for each part of the castle.
export function prop(area, k, x, y) {
  const n = Math.floor(grain(x, y, 90) * 3);
  if (k === "o") return once(`o${area}${area === 0 ? n : area === 1 || area === 3 ? n % 2 : 0}`, () => [() => (n === 2 ? statue() : topiary(n)), () => (n % 2 ? pillar() : armour()), barrels, () => (n % 2 ? pillar() : books())][area]());
  return once(`b${area}${area === 0 ? n : 0}`, () => [() => roses(n), table, crate, stool][area]());
}

/* ---------- the ground ---------- */

const NAMES = Object.fromEntries(Object.entries(IDX).map(([k, v]) => [v, k]));

export function paintGround(place, seed) {
  return place.area === 0 ? gardens(place, seed) : indoors(place, seed);
}

function gardens(p, seed) {
  const s = new Surface(W * T, H * T);
  const at = (x, y) => (p.t[y] && p.t[y][x]) || "#";
  const salt = hash(`${seed}/${p.id}`) % 997;
  const isPath = (k) => k === ":" || k === "D";
  for (let y = 0; y < H * T; y += 1) for (let x = 0; x < W * T; x += 1) {
    const tx = Math.floor(x / T);
    const ty = Math.floor(y / T);
    const k = at(tx, ty);
    const n = (bayer(x, y) - 8) / 14;
    // Mown stripes: somebody still does the lawn.
    const drift = Math.sin((x + salt) / 31 + Math.sin(y / 43) * 1.6) + (Math.floor((x + y) / 32) % 2 ? 0.35 : -0.35);
    let c = drift + n > 1.2 ? "a" : drift + n < -1.15 ? "c" : "b";
    const lx = x - tx * T;
    const ly = y - ty * T;
    if (isPath(k)) {
      const side = (dx) => isPath(at(tx + dx, ty));
      const edge = Math.min(side(-1) ? 9 : lx, side(1) ? 9 : 15 - lx, isPath(at(tx, ty - 1)) || ty < 3 ? 9 : ly, isPath(at(tx, ty + 1)) ? 9 : 15 - ly);
      const g = grain(x, y, 11);
      c = edge < 1 && grain(x >> 1, y >> 1, 13) > 0.4 ? "b" : edge < 2 ? "o" : g > 0.96 ? "p" : g > 0.92 ? "m" : grain(x >> 2, y >> 1, 12) > 0.8 ? "o" : "n";
    } else if (k === "~") {
      const wet = (dx, dy) => at(tx + dx, ty + dy) === "~";
      const rim = Math.min(wet(-1, 0) ? 9 : lx, wet(1, 0) ? 9 : 15 - lx, wet(0, -1) ? 9 : ly, wet(0, 1) ? 9 : 15 - ly);
      c = rim < 2 ? "u" : rim < 3 ? "w" : !wet(0, -1) && ly < 6 ? "q" : Math.sin(x / 6 + y / 2.4) + grain(x >> 2, y, 14) > 1.45 ? "s" : "r";
    }
    s.set(x, y, c);
  }
  const rng = mulberry32(salt + 7);
  for (let ty = 0; ty < H; ty += 1) for (let tx = 0; tx < W; tx += 1) {
    const k = at(tx, ty);
    if (k === "." && rng() < 0.45) {
      const x = tx * T + rng.int(11);
      const y = ty * T + rng.int(12);
      for (const [dx, dy] of [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1]]) s.set(x + dx, y + dy, "c");
    }
    if (k === "." && rng() < 0.12) s.blit(art.flowers[rng.int(3)], tx * T + rng.int(12), ty * T + rng.int(12));
    if (k === "~" && rng() < 0.3) { const x = tx * T + 4 + rng.int(4); const y = ty * T + 6 + rng.int(4); s.oval(x, y, 3, 2, "c"); s.set(x - 1, y - 1, "b"); s.set(x + 2, y, "r"); if (rng() < 0.5) { s.set(x, y - 1, "I"); s.set(x + 1, y - 1, "l"); } }
    if (k === ",") { s.blit(art.tallGrass, tx * T, ty * T - 4, true); s.blit(art.tallGrass, tx * T, ty * T + 4); }
  }
  hedges(p, s, at);
  return s;
}

function hedges(p, s, at) {
  for (let ty = 0; ty < H; ty += 1) for (let tx = 0; tx < W; tx += 1) {
    if (at(tx, ty) !== "#") continue;
    const open = (dx, dy) => at(tx + dx, ty + dy) !== "#";
    for (let ly = 0; ly < T; ly += 1) for (let lx = 0; lx < T; lx += 1) {
      const x = tx * T + lx;
      const y = ty * T + ly;
      // round off the corners it shows to the world
      const cx = lx < 8 ? lx : 15 - lx;
      const cy = ly < 8 ? ly : 15 - ly;
      if (cx + cy < 3 && open(lx < 8 ? -1 : 1, 0) && open(0, ly < 8 ? -1 : 1)) continue;
      const face = open(0, 1) && ly > 7;
      const leaf = grain(x >> 1, y >> 1, 81) + (bayer(x, y) - 8) / 40;
      let c;
      if (face) c = ly > 14 ? "f" : leaf > 0.72 ? "d" : leaf > 0.3 ? "e" : "f";
      else {
        c = leaf > 0.84 ? "b" : leaf > 0.5 ? "c" : leaf > 0.12 ? "d" : "e";
        if (open(0, -1) && ly < 2) c = ly === 0 ? "f" : "b";
        if (open(-1, 0) && lx < 1) c = "f";
        if (open(1, 0) && lx > 14) c = "f";
      }
      s.set(x, y, c);
    }
    if (open(0, 1) && ty + 1 < H) for (let x = 0; x < T; x += 1) for (let y = 0; y < 3; y += 1) if (bayer(tx * T + x, y) < 11 - y * 3) { const k = NAMES[s.get(tx * T + x, (ty + 1) * T + y)]; s.set(tx * T + x, (ty + 1) * T + y, { a: "c", b: "d", c: "d", n: "p", o: "p", m: "p" }[k] || k); }
  }
}

function indoors(p, seed) {
  const s = new Surface(W * T, H * T);
  const a = p.area;
  const at = (x, y) => (p.t[y] && p.t[y][x]) || "#";
  const rng = mulberry32(hash(`${seed}/${p.id}/dress`));
  if (p.type === "roof") return roof(p, s, at);
  for (let ty = 0; ty < H; ty += 1) for (let tx = 0; tx < W; tx += 1) {
    const k = at(tx, ty);
    const px = tx * T;
    const py = ty * T;
    if (k !== "#") { floor(s, px, py, tx, ty, a, k); continue; }
    const face = at(tx, ty + 1) !== "#" && ty + 1 < H;
    for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) {
      if (!face) { s.set(px + x, py + y, grain((px + x) >> 1, (py + y) >> 1, 31) > 0.9 ? "2" : "1"); continue; }
      let c;
      if (a === 1) {
        // Panelling below, plaster above, all very well kept.
        c = y < 2 ? (y ? "4" : "6") : y < 9 ? (grain((px + x) >> 2, (py + y) >> 1, 33) > 0.8 ? "4" : "5") : y === 9 ? "k" : y === 10 ? "h" : (px + x) % 8 === 0 ? "h" : (px + x) % 8 === 1 ? "i" : "g";
      } else {
        const row = Math.floor(y / 5);
        const bx = px + x + (row % 2) * 5;
        c = y % 5 === 4 || bx % 10 === 0 ? "1" : y % 5 === 0 ? "4" : "3";
        if (y === 0) c = "5";
        if (c === "3" && grain(Math.floor(bx / 10), py + row, 33) > 0.7) c = "2";
        if (a === 2 && c === "3" && grain(px + x, (py + y) >> 1, 35) > 0.93) c = "c";
      }
      if (y > 14) c = "1";
      s.set(px + x, py + y, c);
    }
  }
  for (let y = 1; y < s.h - 1; y += 1) for (let x = 1; x < s.w - 1; x += 1) {
    const tx = Math.floor(x / T);
    const ty = Math.floor(y / T);
    if (at(tx, ty) !== "#" || (at(tx, ty + 1) !== "#" && ty + 1 < H)) continue;
    const next = (dx, dy) => at(Math.floor((x + dx) / T), Math.floor((y + dy) / T)) !== "#";
    const wall = (dx, dy) => { const ax = Math.floor((x + dx) / T); const ay = Math.floor((y + dy) / T); return at(ax, ay) === "#" && at(ax, ay + 1) !== "#" && ay + 1 < H; };
    if (wall(0, 1)) s.set(x, y, "6"); else if (next(0, -1) || next(1, 0) || next(-1, 0)) s.set(x, y, "4");
  }
  // What hangs on the far wall, between the doors.
  for (const tx of [4, 8, 1, 11]) {
    const x = tx * T;
    const y = T;
    if (at(tx, 1) !== "#" || at(tx, 2) === "#") continue;
    if (a === 1) { s.rect(x + 3, y - 4, 10, 15, "G"); s.rect(x + 11, y - 4, 2, 15, "H"); s.rect(x + 2, y - 5, 12, 2, "k"); s.rect(x + 6, y, 4, 4, "k"); s.rect(x + 7, y + 1, 2, 2, "J"); for (let i = 0; i < 5; i += 1) s.rect(x + 3 + i, y + 11 + i, 10 - i * 2, 1, "G"); }
    if (a === 2) { const px = x + 4 + rng.int(6); for (let i = 0; i < 12; i += 1) { s.set(px, y + i, "S"); s.set(px + 1, y + i, i % 3 ? "S" : "R"); } s.rect(px - 2, y + 13, 6, 2, "S"); }
    if (a === 3) { s.rect(x + 2, y - 6, 12, 18, "2"); s.rect(x + 3, y - 5, 10, 16, "B"); s.oval(x + 7.5, y - 4, 4.5, 2, "B"); s.rect(x + 7, y - 5, 2, 16, "4"); s.rect(x + 3, y + 2, 10, 1, "4"); for (let i = 0; i < 5; i += 1) s.set(x + 3 + rng.int(10), y - 4 + rng.int(14), "E"); }
  }
  return s;
}

function floor(s, px, py, tx, ty, a, k) {
  const n = grain(tx, ty, 35 + a);
  if (k === "~") {
    for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) {
      const gx = px + x;
      const gy = py + y;
      s.set(gx, gy, a === 2 ? (Math.sin(gx / 6 + gy / 2.4) + grain(gx >> 2, gy, 14) > 1.45 ? "S" : bayer(gx, gy) < 3 ? "2" : "1") : "B");
    }
    s.rect(px, py, T, 1, "2");
    return;
  }
  if (a === 1) {
    // Boards, polished.
    for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) {
      const row = Math.floor(y / 4);
      const end = (px + x + row * 11 + ty * 7) % 23 === 0;
      s.set(px + x, py + y, y % 4 === 3 || end ? "2" : y % 4 === 0 ? "4" : grain((px + x) >> 2, py + row, 36) > 0.72 ? "4" : "3");
    }
  } else if (a === 3) {
    const alt = (tx + ty) % 2;
    s.rect(px, py, T, T, alt ? "3" : "4"); s.rect(px, py, T, 1, alt ? "4" : "5"); s.rect(px, py, 1, T, alt ? "4" : "5"); s.rect(px, py + 15, T, 1, "2"); s.rect(px + 15, py, 1, T, "2");
    if (n > 0.8) { s.rect(px + 6, py + 6, 4, 4, alt ? "4" : "3"); s.rect(px + 7, py + 7, 2, 2, "6"); }
  } else {
    const base = n > 0.82 ? "4" : "3";
    s.rect(px, py, T, T, base); s.rect(px, py, T, 1, "2"); s.rect(px, py, 1, T, "2");
    s.rect(px + 1, py + 1, T - 1, 1, base === "4" ? "5" : "4"); s.rect(px + 1, py + 1, 1, T - 1, base === "4" ? "5" : "4");
    if (n < 0.1) { s.line(px + 4, py + 3, px + 8, py + 8, "2"); s.line(px + 8, py + 8, px + 6, py + 13, "2"); }
    if (grain(tx, ty, 41) > 0.86) { s.oval(px + 8, py + 9, 5, 3, "2"); s.rect(px + 5, py + 8, 4, 1, "5"); }
  }
  if (k === ":" && a !== 2) {
    const red = a === 1 ? ["G", "H", "k"] : ["M", "z", "L"];
    s.rect(px + 1, py, 14, T, red[0]); s.rect(px + 1, py, 1, T, red[2]); s.rect(px + 14, py, 1, T, red[2]); s.rect(px + 2, py, 1, T, red[1]); s.rect(px + 13, py, 1, T, red[1]);
    for (let y = 0; y < T; y += 1) for (let x = 3; x < 13; x += 1) if ((x + ((py + y) % 8 < 4 ? (py + y) % 4 : 3 - ((py + y) % 4))) % 5 === 0) s.set(px + x, py + y, red[1]);
  }
  if (k === ",") {
    // A dark corner, and something to stand behind.
    for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) if (bayer(px + x, py + y) < 11) s.set(px + x, py + y, "1");
    if (a === 1) { s.rect(px, py - 2, T, 3, "k"); for (let x = 0; x < T; x += 1) s.rect(px + x, py + 1, 1, 6 + ((x * 5) % 3), x % 4 === 0 ? "H" : x % 4 === 3 ? "z" : "G"); }
    if (a === 2) for (const [x, w] of [[1, 6], [8, 7]]) { s.oval(px + x + w / 2, py + 11, w / 2, 4, "g"); s.oval(px + x + w / 2 - 1, py + 10, w / 2 - 1, 2, "i"); s.rect(px + x + w / 2 - 1, py + 5, 2, 3, "j"); }
    if (a === 3) { for (let x = 0; x < T; x += 1) s.rect(px + x, py, 1, 7 + ((x * 7) % 4), x % 4 === 0 ? "M" : x % 4 === 3 ? "z" : "L"); s.rect(px, py - 1, T, 2, "k"); }
  }
}

// The top of the tower: stone in the middle, and a very long way down.
function roof(p, s, at) {
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) {
    const g = grain(x, y, 61);
    s.set(x, y, g > 0.994 ? "E" : g > 0.988 ? "Y" : y > 150 && bayer(x, y) / 16 < (y - 150) / 110 ? "z" : "B");
  }
  for (let ty = 0; ty < H; ty += 1) for (let tx = 0; tx < W; tx += 1) {
    if (at(tx, ty) === "#") continue;
    floor(s, tx * T, ty * T, tx, ty, 3, ".");
  }
  for (let ty = 0; ty < H; ty += 1) for (let tx = 0; tx < W; tx += 1) {
    if (at(tx, ty) !== "#") continue;
    const px = tx * T;
    const py = ty * T;
    if (at(tx, ty + 1) !== "#" && ty + 1 < H) { s.rect(px, py + 6, T, 10, "4"); s.rect(px, py + 6, T, 1, "6"); s.rect(px + 1, py, 6, 7, "4"); s.rect(px + 1, py, 6, 1, "6"); s.rect(px + 9, py, 6, 7, "4"); s.rect(px + 9, py, 6, 1, "6"); s.rect(px, py + 14, T, 2, "2"); }
    else if (at(tx, ty - 1) !== "#" && ty > 0) { s.rect(px, py, T, 5, "5"); s.rect(px, py, T, 1, "6"); s.rect(px, py + 5, T, 11, "2"); for (let i = 0; i < T; i += 5) s.rect(px + i, py + 6, 4, 3, "3"); }
    if (at(tx - 1, ty) !== "#" && tx > 0) { s.rect(px, py, 5, T, "4"); s.rect(px, py, 5, 1, "6"); s.rect(px + 4, py, 1, T, "2"); }
    if (at(tx + 1, ty) !== "#" && tx + 1 < W) { s.rect(px + 11, py, 5, T, "4"); s.rect(px + 11, py, 5, 1, "6"); s.rect(px + 11, py, 1, T, "2"); }
  }
  return s;
}
