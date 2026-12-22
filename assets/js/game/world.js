/*
  Lamplight Below: the places.

  Two of them. The meadow is the same meadow every time, the field from
  the bottom of the home page seen from above, and only its puzzles
  change. The temple under it is dealt again for every run: nine rooms a
  floor, grown as a tree from the stairs, with the way on at the far end
  of it. Each place keeps a map of characters to walk on and a picture of
  its ground, drawn once.
*/

import { Surface, grain, bayer, mulberry32, hash, IDX } from "./pixels.js?v=g2";
import * as art from "./art.js?v=g2";
import { Puzzle, PW, PH } from "./puzzles.js?v=g2";
import { SHADES } from "./cards.js?v=g2";

export const T = 16; // cells to a tile

/* ---------- the meadow ---------- */

export const OVER_W = 40;
export const OVER_H = 34;
export const SITES = [
  { id: "west", ox: 3, oy: 11 },
  { id: "east", ox: 26, oy: 11 },
  { id: "south", ox: 3, oy: 22 },
];

const SOLID_OVER = new Set(["X", "w", "c", "T"]);

function overTiles() {
  const t = Array.from({ length: OVER_H }, () => Array(OVER_W).fill("g"));
  const rect = (x, y, w, h, k) => {
    for (let yy = y; yy < y + h; yy += 1) for (let xx = x; xx < x + w; xx += 1) if (t[yy] && t[yy][xx] !== undefined) t[yy][xx] = k;
  };
  const oval = (cx, cy, rx, ry, k) => {
    for (let y = 0; y < OVER_H; y += 1) for (let x = 0; x < OVER_W; x += 1) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) t[y][x] = k;
  };
  // paths
  rect(19, 10, 2, 24, "p");
  rect(14, 15, 5, 1, "p");
  rect(21, 15, 5, 1, "p");
  rect(21, 10, 15, 1, "p");
  rect(34, 8, 2, 2, "s");
  rect(34, 7, 2, 1, "p");
  rect(29, 7, 5, 1, "p");
  rect(14, 26, 5, 1, "p");
  rect(21, 25, 9, 1, "p");
  // the ridge
  rect(0, 8, 34, 2, "c");
  rect(36, 8, 4, 2, "c");
  rect(19, 8, 2, 2, "d");
  // tall grass and flowers
  oval(16.5, 12, 2.2, 1.6, "t");
  oval(23.5, 12.2, 2.3, 1.4, "t");
  oval(16.5, 30.4, 2.3, 2, "t");
  oval(24, 21.5, 2.6, 2.6, "f");
  oval(16, 17.6, 1.8, 1.2, "f");
  oval(24.5, 29.5, 2, 2.4, "t");
  rect(6, 3, 5, 2, "t");
  rect(14, 4, 4, 2, "f");
  rect(22, 2, 5, 2, "t");
  // water
  oval(33, 29, 4.3, 2.6, "w");
  // the three old floors
  for (const s of SITES) rect(s.ox, s.oy, PW, PH, "r");
  return t;
}

export function makeMeadow() {
  const t = overTiles();
  const things = [];
  const at = (x, y) => (t[y] && t[y][x]) || "T";

  // Trees stand on the outside, two tiles to a trunk, and wherever the
  // woods come in. A tree's trunk blocks; its crown is only overhead.
  const rng = mulberry32(20261222);
  const tree = (x, y) => {
    if (x < 0 || y < 0 || x >= OVER_W - 1 || y >= OVER_H) return;
    if ("pswcrd".includes(at(x, y)) || "pswcrd".includes(at(x + 1, y))) return;
    t[y][x] = "T";
    t[y][x + 1] = "T";
    things.push({ type: "tree", kind: rng.int(3), x: x * T - 1 + rng.int(3), y: (y + 1) * T });
  };
  for (let x = 0; x < OVER_W; x += 2) {
    tree(x, 0);
    if (x < 27 || x > 32) tree(x + 1, 1);
    if (x < 18 || x > 20) { tree(x, 33); tree(x + 1, 32); }
  }
  for (let y = 2; y < OVER_H - 1; y += 1) {
    if (y >= 8 && y <= 9) continue;
    if (y % 2 === 0) { tree(0, y); tree(38, y); }
    else if (y > 9) { tree(0, y); tree(38, y); }
  }
  for (const [x, y] of [[4, 5], [12, 3], [18, 5], [24, 6], [2, 20], [5, 20], [9, 20], [12, 21], [15, 22], [36, 21], [33, 21], [15, 24], [12, 31], [8, 31], [23, 18], [36, 25]]) tree(x, y);

  const prop = (type, x, y, w = 1, h = 1, more = {}) => {
    for (let yy = y; yy < y + h; yy += 1) for (let xx = x; xx < x + w; xx += 1) t[yy][xx] = "X";
    things.push({ type, x: x * T, y: (y + h) * T, tx: x, ty: y, ...more });
    return things[things.length - 1];
  };
  // The oak: only the trunk is in the way.
  t[20][17] = "X";
  things.push({ type: "oak", x: 17 * T + 8 - 45, y: 21 * T });
  prop("cottage", 27, 23, 4, 2);
  t[24][28] = "X";
  things.push({ type: "tower", x: 30 * T - 6, y: 7 * T });
  for (const x of [30, 31]) for (const y of [5, 6]) t[y][x] = "X";
  prop("keeper", 22, 29, 1, 1, { talk: "keeper" });
  prop("painter", 25, 19, 1, 1, { talk: "painter" });
  prop("easel", 24, 19, 1, 1, { talk: "easel" });
  prop("sign", 18, 29, 1, 1, { talk: "signSouth" });
  prop("sign", 18, 11, 1, 1, { talk: "signDoor" });
  prop("sign", 33, 6, 1, 1, { talk: "signTower" });
  prop("standing", 36, 27, 1, 1, { talk: "standing" });
  for (const [x, y] of [[23, 26], [24, 26], [25, 26], [31, 23], [15, 19], [22, 17]]) prop("rock", x, y, 1, 1, {});
  for (const [x, y] of [[32, 23], [33, 23], [34, 23], [35, 23]]) prop("fence", x, y, 1, 1, {});
  for (const [x, y] of [[13, 20], [21, 12], [35, 31], [30, 32], [7, 6], [28, 3]]) if (at(x, y) === "g") prop("bush", x, y, 1, 1, {});
  // Two bowls by the temple door, and a third for the stubborn.
  things.push({ type: "sealbowl", i: 0, x: 17 * T, y: 11 * T, tx: 17, ty: 10 });
  things.push({ type: "sealbowl", i: 1, x: 22 * T, y: 11 * T, tx: 22, ty: 10 });
  things.push({ type: "sealbowl", i: 2, x: 23 * T + 8, y: 11 * T, tx: 23, ty: 10 });
  t[10][17] = "X";
  t[10][22] = "X";

  const ground = drawMeadow(t);
  return { kind: "over", w: OVER_W, h: OVER_H, t, things, ground };
}

export const overSolid = (k) => SOLID_OVER.has(k);

function drawMeadow(t) {
  const W = OVER_W * T;
  const H = OVER_H * T;
  const s = new Surface(W, H);
  const at = (x, y) => (t[y] && t[y][x]) || "g";
  // Soft-cornered regions: a cell belongs to a patch if its tile does,
  // except in a corner the patch turns away from, and the reverse.
  const inside = (px, py, set) => {
    const tx = Math.floor(px / T);
    const ty = Math.floor(py / T);
    const lx = px - tx * T;
    const ly = py - ty * T;
    const has = (x, y) => set.includes(at(x, y));
    const sx = lx < 8 ? -1 : 1;
    const sy = ly < 8 ? -1 : 1;
    const cx = lx < 8 ? lx : 15 - lx;
    const cy = ly < 8 ? ly : 15 - ly;
    const round = cx + cy < 6 && (cx < 1 || cy < 1 || cx + cy < 5);
    if (has(tx, ty)) {
      if (!has(tx + sx, ty) && !has(tx, ty + sy) && round) return false;
      // a ragged edge, a cell or two deep
      if (cx < 2 && !has(tx + sx, ty) && grain(px, Math.floor(py / 3), 3) > 0.55 + cx * 0.3) return false;
      if (cy < 2 && !has(tx, ty + sy) && grain(Math.floor(px / 3), py, 4) > 0.55 + cy * 0.3) return false;
      return true;
    }
    return has(tx + sx, ty) && has(tx, ty + sy) && round;
  };

  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const k = at(Math.floor(x / T), Math.floor(y / T));
      // grass: broad drifts of light, then tufts
      const drift = Math.sin(x / 47 + Math.sin(y / 61) * 2) + Math.sin(y / 39 + x / 83);
      let c = drift + (bayer(x, y) - 8) / 14 > 1.05 ? "a" : drift + (bayer(x, y) - 8) / 14 < -1.2 ? "c" : "b";
      if (c === "a" && drift < 1.45) c = "b";
      if (k === "c") {
        const ly = y - 8 * T;
        c = ly < 3 ? (ly === 0 ? "a" : "c") : ly < 5 && grain(x >> 1, 0, 9) > 0.4 ? "d" : "";
        if (!c) {
          const seam = Math.sin(x / 5.3 + Math.sin(ly / 6) * 1.4) + grain(x >> 1, y >> 2, 6) * 0.9;
          const deep = ly / 32;
          c = seam > 1.25 ? "u" : seam > 0.35 - deep * 0.3 ? "v" : seam > -0.55 - deep * 0.2 ? "w" : "x";
          if (ly > 28 && bayer(x, y) / 16 < (ly - 27) / 5) c = "x";
        }
      } else if (k === "s") {
        const step = (y - 8 * T) % 8;
        c = step === 0 ? "u" : step < 5 ? "v" : step < 7 ? "w" : "x";
        const lx = x - 34 * T;
        if (lx < 2 || lx > 29) c = "x";
      }
      s.set(x, y, c);
    }
  }
  const patch = (set, paint) => {
    for (let y = 0; y < H; y += 1) {
      const ty = Math.floor(y / T);
      for (let x = 0; x < W; x += 1) {
        const tx = Math.floor(x / T);
        if (!set.includes(at(tx, ty)) && !set.includes(at(tx - 1, ty)) && !set.includes(at(tx + 1, ty)) && !set.includes(at(tx, ty - 1)) && !set.includes(at(tx, ty + 1))) { x = tx * T + 15; continue; }
        if (at(tx, ty) === "c" || at(tx, ty) === "s") continue;
        if (inside(x, y, set)) paint(x, y, (a, b) => inside(x + a, y + b, set));
      }
    }
  };
  patch("ps", (x, y, has) => {
    let c = "n";
    const g = grain(x, y, 11);
    if (g > 0.965) c = "p";
    else if (g > 0.93) c = "m";
    else if (grain(x >> 2, y >> 1, 12) > 0.8) c = "o";
    if (!has(0, -1) || !has(-1, 0)) c = "p";
    else if (!has(0, 1) || !has(1, 0)) c = "o";
    else if (!has(0, -2)) c = "o";
    s.set(x, y, c);
  });
  patch("w", (x, y, has) => {
    let c = "r";
    if (!has(0, -1)) c = "p";
    else if (!has(0, -2) || !has(0, -3)) c = "h";
    else if (!has(0, -5)) c = "q";
    else if (!has(0, 1) || !has(-1, 0) || !has(1, 0)) c = "t";
    else if (!has(0, 3) || !has(-3, 0) || !has(3, 0)) c = "s";
    else if (Math.sin(x / 6 + y / 2.4) + grain(x >> 2, y, 14) > 1.5) c = "s";
    s.set(x, y, c);
  });
  // The old floors: pale slabs with the meadow coming through.
  patch("r", (x, y, has) => {
    const gx = x % 16;
    const gy = y % 16;
    const n = grain(Math.floor(x / 16), Math.floor(y / 16), 21);
    let c = n > 0.86 ? "u" : "v";
    if (gx === 0 || gy === 0) c = "w";
    else if (gx === 1 || gy === 1) c = "u";
    else if (n < 0.14 && Math.abs(gx - gy + 4 * Math.sin(gx / 3)) < 1) c = "w";
    else if (grain(x, y, 22) > 0.975) c = "w";
    // The meadow is taking it back, edges first.
    let edge = 9;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const far of [8, 5, 2]) if (!has(dx * far, dy * far)) edge = Math.min(edge, far);
    const moss = Math.sin(x / 9 + Math.sin(y / 7) * 2) + Math.sin(y / 8 + x / 21);
    if (moss + (bayer(x, y) - 8) / 9 > (edge === 9 ? 2.35 : edge === 8 ? 1.3 : edge === 5 ? 0.4 : -0.7)) c = grain(x, y >> 1, 24) > 0.6 ? "c" : "b";
    s.set(x, y, c);
  });
  // tufts and flowers, planted in clusters
  const rng = mulberry32(7);
  for (let ty = 0; ty < OVER_H; ty += 1) {
    for (let tx = 0; tx < OVER_W; tx += 1) {
      const k = at(tx, ty);
      if (k === "g" || k === "T" || k === "X") {
        if (rng() < 0.5) {
          const x = tx * T + rng.int(12);
          const y = ty * T + rng.int(12);
          for (const [dx, dy] of [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1]]) if ("abc".includes(charAt(s, x + dx, y + dy))) s.set(x + dx, y + dy, "c");
        }
      }
      if (k === "f") {
        const kind = grain(tx >> 1, ty >> 1, 51) * 3;
        for (let n = 0; n < 2 + rng.int(3); n += 1) s.blit(art.flowers[Math.floor(rng() < 0.75 ? kind : rng() * 3)], tx * T + rng.int(13), ty * T + rng.int(13));
      }
      if (k === "t") { s.blit(art.tallGrass, tx * T, ty * T - 4, true); s.blit(art.tallGrass, tx * T, ty * T + 4); }
    }
  }
  return s;
}
const NAMES = Object.fromEntries(Object.entries(IDX).map(([k, v]) => [v, k]));
const charAt = (s, x, y) => NAMES[s.get(x, y)] || ".";

/* ---------- the temple ---------- */

export const RW = 13; // a room in tiles, walls and all
export const RH = 11;
export const IX = 1; // where its inside starts
export const IY = 2;
export const COLS = 4;
export const ROWS = 3;
export const FLOORS = [
  { id: "roots", name: "The Roots", line: "Something has been growing down here with nobody to prune it." },
  { id: "cistern", name: "The Cistern", line: "Rain from every year at once." },
  { id: "quiet", name: "The Quiet", line: "Your own footsteps arrive a little late." },
];

const DOOR = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
export const BACK = { n: "s", s: "n", e: "w", w: "e" };

const PILLARS = [
  [[2, 2], [8, 2], [2, 5], [8, 5]],
  [[3, 1], [3, 6], [7, 1], [7, 6]],
  [[3, 3], [7, 3], [3, 5], [7, 5]],
  [[2, 2], [3, 2], [7, 5], [8, 5]],
  [[1, 1], [1, 6], [9, 6]],
  [[4, 2], [6, 2], [4, 5], [6, 5]],
];

export function makeFloor(seed, floor) {
  const rng = mulberry32(hash(`${seed}/floor${floor}`));
  let rooms;
  for (;;) {
    rooms = grow(rng);
    if (rooms) break;
  }
  const start = rooms[0];
  start.type = "start";
  const boss = rooms.find((r) => r.type === "boss");
  const before = rooms.find((r) => r !== boss && Object.values(r.doors).includes(boss.id));
  if (before !== start) before.type = "hearth";
  const rest = rng.shuffle(rooms.filter((r) => !r.type));
  const need = ["shade", "shade", "shade", "key", "gift", "event"];
  if (before === start) need.push("hearth");
  // Puzzles would rather be out at the ends, shades on the way.
  rest.sort((a, b) => Object.keys(b.doors).length - Object.keys(a.doors).length);
  rest.forEach((r, i) => { r.type = need[i] || "shade"; });

  const mine = Object.keys(SHADES).filter((id) => SHADES[id].floor === floor);
  const shades = rng.shuffle(mine.filter((id) => !SHADES[id].boss));
  const kinds = rng.shuffle(floor === 0 ? ["blocks", "lamps", "beam", "walk", "chimes"] : ["blocks", "ice", "lamps", "beam", "walk", "chimes"]);
  if (floor === 1) { kinds.splice(kinds.indexOf("ice"), 1); kinds.unshift("ice"); }
  let nook = 0;
  for (const r of rooms) {
    if (r.type === "shade") r.shade = shades.pop() || rng.pick(mine.filter((id) => !SHADES[id].boss));
    if (r.type === "boss") r.shade = mine.find((id) => SHADES[id].boss);
    if (r.type === "key" || r.type === "gift") r.puzzle = new Puzzle(kinds.shift(), rng, floor);
    if (r.type === "event") r.event = rng.int(1000);
    r.pillars = [];
    if (r.type === "shade" || r.type === "event") {
      r.pillars = rng.pick(PILLARS);
      if (nook < 2) {
        r.nook = rng.pick(nook === 0 ? ["step", "heave", "toss"] : ["step", "heave", "toss"].filter((k) => !rooms.some((q) => q.nook === k)));
        nook += 1;
        r.pillars = r.pillars.filter(([x, y]) => x < 7 || y > 3);
      }
    }
    if (r.type === "boss") r.pillars = [[1, 1], [9, 1], [1, 6], [9, 6]];
  }
  const w = COLS * RW;
  const h = ROWS * RH;
  const place = { kind: "temple", floor, w, h, rooms, start: start.id, boss: boss.id };
  place.t = templeTiles(place);
  place.ground = drawTemple(place, rng);
  return place;
}

// Nine rooms out of twelve, joined up. Fails now and then; ask again.
function grow(rng) {
  const cells = new Map();
  const add = (cx, cy) => {
    const r = { id: cells.size, cx, cy, doors: {}, depth: 0, type: null };
    cells.set(`${cx},${cy}`, r);
    return r;
  };
  const order = [add(rng.int(COLS), ROWS - 1)];
  let guard = 0;
  while (order.length < 9) {
    guard += 1;
    if (guard > 200) return null;
    const from = rng() < 0.55 ? order[order.length - 1] : rng.pick(order);
    const way = rng.pick(["n", "n", "e", "w", "s"]);
    const [dx, dy] = DOOR[way];
    const cx = from.cx + dx;
    const cy = from.cy + dy;
    if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || cells.has(`${cx},${cy}`)) continue;
    const r = add(cx, cy);
    r.depth = from.depth + 1;
    from.doors[way] = r.id;
    r.doors[BACK[way]] = from.id;
    order.push(r);
  }
  const ends = order.filter((r) => Object.keys(r.doors).length === 1 && r.depth >= 3).sort((a, b) => b.depth - a.depth);
  if (!ends.length) return null;
  const boss = ends[0];
  boss.type = "boss";
  // One way round, so it isn't all doubling back.
  const loops = [];
  for (const r of order) {
    for (const way of ["e", "s"]) {
      const o = cells.get(`${r.cx + DOOR[way][0]},${r.cy + DOOR[way][1]}`);
      if (o && r.doors[way] === undefined && r !== boss && o !== boss) loops.push([r, way, o]);
    }
  }
  for (const [r, way, o] of rng.shuffle(loops).slice(0, 2)) {
    r.doors[way] = o.id;
    o.doors[BACK[way]] = r.id;
  }
  const beside = order.find((r) => Object.values(r.doors).includes(boss.id));
  if (beside === order[0]) return null;
  return order;
}

function templeTiles(p) {
  const t = Array.from({ length: p.h }, () => Array(p.w).fill(" "));
  for (const r of p.rooms) {
    const ox = r.cx * RW;
    const oy = r.cy * RH;
    for (let y = 0; y < RH; y += 1) {
      for (let x = 0; x < RW; x += 1) {
        const wall = x < IX || x >= IX + PW || y < IY || y >= IY + PH;
        t[oy + y][ox + x] = wall ? (y === 1 && x >= IX && x < IX + PW ? "F" : "#") : ".";
      }
    }
    if (r.doors.n !== undefined) { t[oy][ox + 6] = "D"; t[oy + 1][ox + 6] = "D"; }
    if (r.doors.s !== undefined) t[oy + RH - 1][ox + 6] = "D";
    if (r.doors.w !== undefined) t[oy + 6][ox] = "D";
    if (r.doors.e !== undefined) t[oy + 6][ox + RW - 1] = "D";
    for (const [x, y] of r.pillars) t[oy + IY + y][ox + IX + x] = "O";
    if (r.nook) {
      // A corner cut off by a gap, with a chest on the far side of it.
      for (const [x, y] of [[9, 0], [9, 2], [10, 2]]) t[oy + IY + y][ox + IX + x] = "o";
      t[oy + IY + 1][ox + IX + 9] = r.nook === "step" ? "o" : ".";
    }
  }
  return t;
}

function drawTemple(p, rng) {
  const s = new Surface(p.w * T, p.h * T);
  const f = p.floor;
  for (let ty = 0; ty < p.h; ty += 1) {
    for (let tx = 0; tx < p.w; tx += 1) {
      const k = p.t[ty][tx];
      if (k === " ") continue;
      const px = tx * T;
      const py = ty * T;
      if (k === "." || k === "D" || k === "O" || k === "o") floorTile(s, px, py, tx, ty, f);
      if (k === "#") {
        for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) {
          const n = grain((px + x) >> 1, (py + y) >> 1, 31);
          s.set(px + x, py + y, n > 0.9 ? "2" : "1");
        }
      }
      if (k === "F") {
        for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) {
          const row = Math.floor(y / 5);
          const bx = px + x + (row % 2) * 5;
          let c = y % 5 === 4 || bx % 10 === 0 ? "1" : y % 5 === 0 ? "4" : "3";
          if (y === 0) c = "5";
          if (y > 13) c = "1";
          if (c === "3" && grain(Math.floor(bx / 10), py + row, 33) > 0.7) c = "2";
          s.set(px + x, py + y, c);
        }
      }
    }
  }
  // An edge of light where a wall top meets the room.
  for (let y = 1; y < s.h - 1; y += 1) {
    for (let x = 1; x < s.w - 1; x += 1) {
      const kind = p.t[Math.floor(y / T)][Math.floor(x / T)];
      if (kind !== "#") continue;
      const next = (dx, dy) => { const q = p.t[Math.floor((y + dy) / T)][Math.floor((x + dx) / T)]; return q !== "#" && q !== " "; };
      if (next(0, 1)) s.set(x, y, "4");
      else if (next(0, -1)) s.set(x, y, "5");
      else if (next(1, 0) || next(-1, 0)) s.set(x, y, "4");
    }
  }
  // Dressing, by floor.
  for (const r of p.rooms) {
    const x0 = (r.cx * RW + IX) * T;
    const y0 = (r.cy * RH + IY) * T;
    const w = PW * T;
    const h = PH * T;
    const clear = r.puzzle;
    if (f === 0) {
      for (let n = 0; n < 5; n += 1) {
        let x = x0 + rng.int(w);
        let y = y0 - 14;
        const len = 10 + rng.int(clear ? 8 : 22);
        for (let i = 0; i < len; i += 1) {
          s.set(x, y, "h"); s.set(x + 1, y, "g");
          y += 1;
          if (rng() < 0.35) x += rng() < 0.5 ? -1 : 1;
        }
        s.set(x, y, "c"); s.set(x + 1, y + 1, "c"); s.set(x - 1, y + 1, "d");
      }
    }
    if (f === 1) {
      for (let n = 0; n < 4; n += 1) {
        const x = x0 + rng.int(w - 4);
        s.rect(x, y0 - 13, 2, 11, "r"); s.set(x, y0 - 13, "s"); s.set(x + 1, y0 - 9, "s"); s.rect(x - 1, y0 - 2, 4, 1, "s");
      }
      if (!clear) for (let n = 0; n < 3; n += 1) {
        const cx = x0 + 20 + rng.int(w - 40);
        const cy = y0 + 16 + rng.int(h - 32);
        const rx = 8 + rng.int(12);
        s.oval(cx, cy, rx, 4 + rng.int(4), "q", (x, y) => grain(x >> 2, y >> 1, 41) < 0.86);
        s.rect(cx - 4, cy - 1, 5, 1, "r");
      }
    }
    if (f === 2 && !clear) {
      // Old writing, worn past reading.
      for (let n = 0; n < 7; n += 1) {
        const x = x0 + 8 + rng.int(w - 16);
        const y = y0 + 6 + rng.int(h - 12);
        for (let i = 0; i < 8 + rng.int(18); i += 1) if (rng() < 0.75) s.set(x + i, y + (i % 5 === 2 ? 1 : 0), "5");
      }
    }
    if (r.type === "boss") {
      const cx = x0 + w / 2;
      const cy = y0 + h / 2 - 8;
      for (let a = 0; a < 720; a += 1) {
        const q = (a / 720) * Math.PI * 2;
        for (const rad of [40, 43, 30]) if (rad !== 30 || a % 60 < 30) s.set(Math.round(cx + Math.cos(q) * rad), Math.round(cy + Math.sin(q) * rad * 0.7), rad === 43 ? "2" : "6");
      }
    }
    if (r.type === "start") {
      const cx = x0 + 5 * T;
      const cy = y0 + 3 * T;
      for (let i = 0; i < 6; i += 1) { s.rect(cx - 8, cy - 6 + i * 4, 32, 3, i % 2 ? "4" : "5"); s.rect(cx - 8, cy - 3 + i * 4, 32, 1, "1"); }
    }
  }
  return s;
}

export function floorTile(s, px, py, tx, ty, f) {
  const n = grain(tx, ty, 35);
  const base = n > 0.82 ? "4" : "3";
  s.rect(px, py, T, T, base);
  s.rect(px, py, T, 1, "2");
  s.rect(px, py, 1, T, "2");
  s.rect(px + 1, py + 1, T - 1, 1, base === "4" ? "5" : "4");
  s.rect(px + 1, py + 1, 1, T - 1, base === "4" ? "5" : "4");
  if (n < 0.07) {
    const m = grain(tx, ty, 37) < 0.5 ? (x) => px + x : (x) => px + 16 - x;
    s.line(m(4), py + 3, m(8), py + 8, "2"); s.line(m(8), py + 8, m(6), py + 13, "2"); s.line(m(8), py + 8, m(13), py + 10, "2");
  }
  else if (n < 0.28) { s.set(px + 5, py + 6, "2"); s.set(px + 6, py + 6, "2"); s.set(px + 11, py + 11, "4"); }
  if (f === 0 && grain(tx, ty, 36) > 0.8) for (const [x, y] of [[3, 12], [4, 11], [5, 12], [12, 5], [13, 4], [11, 5]]) s.set(px + x, py + y, "c");
}

export const roomAt = (p, tx, ty) => p.rooms.find((r) => r.cx === Math.floor(tx / RW) && r.cy === Math.floor(ty / RH));
