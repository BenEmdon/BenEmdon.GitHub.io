/*
  The Long Road to Dawnspire: you can walk where it looks like you can.

  The last thing that happens to a room before anybody stands in it. Every
  way is made two squares wide, the door on is as wide as the road that
  goes through it, and whatever's hidden behind a roof or up under a tree
  is shut. tools/dawnspire-rooms/steps.mjs measures the result against the
  picture, square by square.
*/

import { push, pull, INSIDE } from "./castle.js?v=k3";
import { nameAt } from "./touch.js?v=k3";

const SHUT = new Set(["#", "o", "b", "~", "S", "X", "H", "K"]);
const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];

// How far up a drawing goes past the squares it stands on, by name: squares
// up from its bottom left one, wherever it covers more than half of one.
const TREE = [[0, 1], [0, 2]];
const BIG = [...TREE, [-1, 2]];
const wide = (n, up) => Array.from({ length: n }, (_, i) => [i, up]);
export const OVER = {
  tree: TREE, fruit: TREE, tree2: TREE, "tree-deep": BIG, "tree-autumn": BIG, "tree-pink": TREE, "tree-dead": TREE, palm: TREE, pillar: [[0, 1]], bigrock: [[0, 1], [-1, 0]], waterfall: [[2, 0], [2, 1]], bookcase: [[0, 1]],
  house: wide(3, 2), bakery: wide(3, 2), stall: wide(2, 1), inn: wide(4, 3), shed: wide(2, 2), palace: wide(5, 3), gatehouse: [...wide(3, 2), [0, 3], [2, 3]], door: [[0, 1]],
  ...Object.fromEntries(["red", "blue", "green", "gold", "plum", "shop", "bakes", "charms"].map((k) => [`wagon-${k}`, wide(4, 2)])), bonfire: [[1, 2]], fountain: [[1, 2], [2, 2]], statue: [[0, 1], [1, 1], [0, 2], [1, 2]], armour: [[0, 1]], throne: [[0, 1], [1, 1]],
};

// Everything at once, or a piece at a time with a breath in between (road.js).
export function* footing(p, { hide = true, road = false } = {}) {
  const { w: W, h: H, t } = p;
  const at = (x, y) => (t[y] && t[y][x]) || "#";
  const opens = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !SHUT.has(at(x, y));
  const marked = new Set(Object.values(p.marks).flat().map(([x, y]) => y * W + x));
  for (const o of [...p.people, ...(p.animals || [])]) marked.add(o.y * W + o.x);
  const lid = new Map(); // square under a crown → whose crown it is
  const drop = (x, y) => { t[y][x] = "."; delete p.as[y * W + x]; for (const [k, q] of lid) if (q === y * W + x) { lid.delete(k); const [a, b] = [k % W, Math.floor(k / W)]; if (t[b][a] === "X") t[b][a] = "."; else if (t[b][a] === "H") t[b][a] = "="; } };

  // ---- the door's as wide as the road
  for (const e of p.exits) {
    if (e.y !== 1 || p.chimes) { e.w = 1; continue; }
    const s = [1, -1].map((d) => [d, at(e.x + d, 2) === ":" ? 2 : opens(e.x + d, 2) ? 1 : 0]).sort((a, b) => b[1] - a[1])[0][0];
    // A hall with a middle has its doors in the middle, three wide.
    if ((INSIDE.has(p.look) || p.way === "garden") && W % 2 && e.x === (W - 1) >> 1 && opens(e.x - 1, 2) && opens(e.x + 1, 2)) { e.x -= 1; e.w = 3; for (let x = e.x; x < e.x + 3; x += 1) t[1][x] = "D"; continue; }
    e.w = 2;
    e.x = Math.min(e.x, e.x + s);
    for (const x of [e.x, e.x + 1]) { t[1][x] = "D"; if (at(x, 2) === "#" || at(x, 2) === "o" || at(x, 2) === "b") { t[2][x] = "."; delete p.as[2 * W + x]; } }
  }

  // ---- two wide, all the way: what it would cost to clear a square
  const price = (x, y) => {
    if (x < 0 || y < 1 || x >= W || y >= H) return Infinity;
    const k = at(x, y);
    if (k === "D" || !SHUT.has(k)) return 0;
    if (y < 2 || y > H - 2 || x < 1 || x > W - 2) return Infinity;
    if (k === "o" || k === "b") return 2;
    if (k === "X" || k === "H") return lid.has(y * W + x) ? 2 : Infinity;
    if (k === "#") return 3;
    if (k === "K") return 4;
    if (k === "~") return SIDES.some(([a, b]) => at(x + a, y + b) === "=") ? 3 : 9;
    return Infinity;
  };
  const clear = (x, y) => {
    const k = at(x, y);
    if (k === "D" || !SHUT.has(k)) return;
    if (lid.has(y * W + x)) { const q = lid.get(y * W + x); drop(q % W, Math.floor(q / W)); return; }
    if (k === "o") drop(x, y); // and its leaves with it
    const beside = [at(x - 1, y), at(x + 1, y)];
    const same = ["I", "G", "=", "A"].find((c) => beside.includes(c));
    const near = SIDES.map(([a, b]) => at(x + a, y + b));
    delete p.as[y * W + x];
    t[y][x] = same || (k === "~" ? "=" : near.includes(";") ? ";" : near.filter((c) => c === ":").length ? ":" : ".");
  };
  // One step, without climbing up the side of a wall.
  const steps = (x, y, a, b) => opens(a, b) && ((at(x, y) === "A") === (at(a, b) === "A") || at(x, y) === "I" || at(a, b) === "I");
  const four = (x, y) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
  const of = (x, y) => [[x, y], [x - 1, y], [x, y - 1], [x - 1, y - 1]];
  // Up on a wall and down beside it aren't the same place, except where there are steps.
  // The squares of a block of four, as steps from its top left one.
  const Q = [0, 1, W, W + 1];
  const S4 = [W, 1, -1, -W];
  const NEW = [[W, W + 1], [1, W + 1], [0, W], [0, 1]]; // the two it gains going each way
  const blocks = () => {
    const out = new Uint8Array(W * H);
    const kind = new Uint8Array(W * H); // 1 open, 2 up on a wall, 3 steps
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const k = t[y][x]; kind[y * W + x] = SHUT.has(k) ? 0 : k === "A" ? 2 : k === "I" ? 3 : 1; }
    for (let y = 0; y < H - 1; y += 1) for (let x = 0; x < W - 1; x += 1) {
      const n = y * W + x;
      const [a, b, c, d] = [kind[n], kind[n + 1], kind[n + W], kind[n + W + 1]];
      if (a && b && c && d) { const up = a === 2 || b === 2 || c === 2 || d === 2; out[n] = !up || (a > 1 && b > 1 && c > 1 && d > 1) ? 1 : 0; }
    }
    return out;
  };
  // Every block of four you can get to from the way in, a square at a time.
  const held = () => {
    const B = blocks();
    const seen = new Set();
    const first = of(...p.start).find(([a, b]) => a >= 0 && b >= 0 && B[b * W + a]);
    if (!first) return seen;
    seen.add(first[1] * W + first[0]);
    for (const n of seen) for (let i = 0; i < 4; i += 1) { const k = n + S4[i]; if (B[k]) seen.add(k); }
    return seen;
  };
  // The cheapest way for somebody two wide to get to one of these blocks.
  const dig = (goals, most) => {
    const P = new Float64Array(W * H);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) P[y * W + x] = price(x, y);
    const inside = (n) => n >= 0 && n % W < W - 1 && n < W * (H - 1);
    const cost = new Float64Array(W * H).fill(Infinity);
    const back = new Int32Array(W * H).fill(-1);
    const heap = [];
    const start = (n) => { if (!inside(n)) return; let c = 0; for (const q of Q) c += P[n + q]; if (c < Infinity) { cost[n] = c; push(heap, [c, n]); } };
    for (const [a, b] of of(...p.start)) if (a >= 0 && b >= 0) start(b * W + a);
    const want = new Set(goals.map(([a, b]) => b * W + a));
    while (heap.length) {
      const [c, n] = pull(heap);
      if (c > cost[n]) continue;
      if (c > most) return false;
      if (want.has(n)) { for (let k = n; k >= 0; k = back[k]) for (const q of Q) clear((k + q) % W, Math.floor((k + q) / W)); return true; }
      for (let i = 0; i < 4; i += 1) {
        const k = n + S4[i];
        if (!inside(k)) continue;
        const m = c + 0.01 + P[k + NEW[i][0]] + P[k + NEW[i][1]];
        if (m < cost[k]) { cost[k] = m; back[k] = n; push(heap, [m, k]); }
      }
    }
    return false;
  };
  const wanted = () => [
    ...p.exits.filter((e) => !e.wrong).map((e) => [[e.x, 1]]),
    ...Object.values(p.links).map((l) => l),
    ...p.things.filter((o) => !o.flat && !o.off && !["bed", "wreck"].includes(o.name)),
    ...p.people, ...Object.values(p.marks).flat().map(([x, y]) => ({ x, y, on: true })),
    ...t.flatMap((r, y) => r.map((k, x) => ({ x, y, k, on: true })).filter((o) => o.k === "I" || o.k === "=")),
  ];
  const widen = function* widen() {
    let seen = held();
    for (const o of wanted()) {
      let goals;
      if (Array.isArray(o)) goals = o;
      else {
        // Beside it, or one step short of beside it.
        const [ow, oh] = [o.w || 1, o.h || 1];
        const by = [];
        for (let j = -1; j <= oh; j += 1) for (let i = -1; i <= ow; i += 1) if ((i >= 0 && i < ow) !== (j >= 0 && j < oh) && at(o.x + i, o.y + j) !== "A" && price(o.x + i, o.y + j) < 60) by.push([o.x + i, o.y + j]);
        const near = by.filter(([x, y]) => opens(x, y));
        const front = o.on ? [[o.x, o.y]] : near.length ? near : by;
        const step = o.on ? [] : front.flatMap(([x, y]) => SIDES.map(([a, b]) => [x + a, y + b])).filter(([x, y]) => opens(x, y));
        goals = [...front, ...step].flatMap(([x, y]) => of(x, y));
      }
      if (!goals.some(([a, b]) => seen.has(b * W + a)) && dig(goals, 60)) { seen = held(); yield; }
    }
  };
  // Little nooks nobody could turn round in fill up with whatever's next to them.
  const tidy = () => {
    const seen = held();
    const ok = (x, y) => of(x, y).some(([a, b]) => seen.has(b * W + a));
    // The one square you can use something from stays, however small.
    const all = new Set([p.start[1] * W + p.start[0]]); for (const k of all) for (const [a, b] of SIDES) { const [x, y] = [(k % W) + a, Math.floor(k / W) + b]; if (steps(k % W, Math.floor(k / W), x, y)) all.add(y * W + x); }
    const step = (x, y) => (SIDES.some(([a, b]) => ok(x + a, y + b)) ? 1 : 0);
    const only = (o) => { const by = []; for (let j = -1; j <= o.h; j += 1) for (let i = -1; i <= o.w; i += 1) if ((i >= 0 && i < o.w) !== (j >= 0 && j < o.h) && at(o.x + i, o.y + j) !== "A" && all.has((o.y + j) * W + o.x + i)) by.push([o.x + i, o.y + j]); return by.some(([a, b]) => ok(a, b)) ? [] : by.sort((q, r) => step(...r) - step(...q)).slice(0, 1); };
    const saved = new Set([...p.things.filter((o) => !o.flat).flatMap(only), ...p.people.flatMap((o) => only({ ...o, w: 1, h: 1 })), ...Object.values(p.links).flatMap((l) => only({ ...l, w: 1, h: 1 }))].map(([x, y]) => y * W + x));
    let n = 0;
    for (let y = 2; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) {
      const k = at(x, y);
      if (![".", ",", ":", ";", "w", "p", "q", "y", "z", "="].includes(k) || ok(x, y)) continue;
      // First see if it's only a pot or a bush in the way.
      const soft = of(x, y).find(([a, b]) => { const c = four(a, b).map(([i, j]) => at(i, j)); return four(a, b).some(([i, j]) => ok(i, j) && opens(i, j)) && c.some((q) => q === "o" || q === "b") && c.every((q) => q === "o" || q === "b" || !SHUT.has(q)); });
      if (soft) { for (const [a, b] of four(...soft)) clear(a, b); n += 1; continue; }
      if (marked.has(y * W + x) || saved.has(y * W + x) || (x === p.start[0] && y === p.start[1])) continue;
      const near = SIDES.map(([a, b]) => at(x + a, y + b));
      const fill = k === "=" ? (near.includes("~") ? "~" : null) : k === "w" ? (near.includes("S") ? "S" : null) : near.includes("#") ? "#" : near.includes("~") ? "~" : near.includes("K") ? "K" : null;
      if (fill) { t[y][x] = fill; delete p.as[y * W + x]; n += 1; }
    }
    return n;
  };
  // Anybody who'd have been stuck in a corner starts a step or two out of it.
  const move = () => {
    const seen = held();
    const ok = (x, y) => opens(x, y) && !["D", "L", "I", "A"].includes(at(x, y)) && of(x, y).some(([a, b]) => seen.has(b * W + a));
    if (!seen.size) return;
    for (const m of Object.values(p.marks).flat()) if (!ok(m[0], m[1])) {
      let best = null;
      for (let y = 2; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) if (ok(x, y) && !marked.has(y * W + x)) { const d = Math.abs(x - m[0]) + Math.abs(y - m[1]); if (!best || d < best[0]) best = [d, x, y]; }
      if (!best || best[0] > 6) continue;
      marked.delete(m[1] * W + m[0]); [m[0], m[1]] = [best[1], best[2]]; marked.add(m[1] * W + m[0]);
    }
  };
  const relay = () => {
    const goal = p.exits[0];
    const on = (x, y) => [":", "D"].includes(at(x, y)) || "pqyz=;IG".includes(at(x, y));
    const seen = new Set([p.start[1] * W + p.start[0]]);
    for (const k of seen) for (const [a, b] of SIDES) { const [x, y] = [(k % W) + a, Math.floor(k / W) + b]; if (on(x, y)) seen.add(y * W + x); }
    if (!goal || p.exits.length > 1 || seen.has(goal.y * W + goal.x)) return;
    // Once more from the bottom to the top, two wide, keeping to what's there and clear of corners.
    const good = held();
    const first = of(...p.start).filter(([a, b]) => good.has(b * W + a));
    const cost = new Map(first.map(([a, b]) => [b * W + a, 0]));
    const back = new Map();
    const open = first.map(([a, b]) => [0, a, b]);
    while (open.length) {
      let q = 0;
      for (let i = 1; i < open.length; i += 1) if (open[i][0] < open[q][0]) q = i;
      const [c, x, y] = open.splice(q, 1)[0];
      if (c > cost.get(y * W + x)) continue;
      if (y === 1 && x === goal.x) {
        const way = new Set();
        for (let k = y * W + x; k !== undefined; k = back.get(k)) for (const [a, b] of four(k % W, Math.floor(k / W))) way.add(b * W + a);
        for (let j = 2; j < H - 1; j += 1) for (let i = 1; i < W - 1; i += 1) if (t[j][i] === ":" && !way.has(j * W + i)) t[j][i] = ".";
        for (const k of way) { const [i, j] = [k % W, Math.floor(k / W)]; if ([".", ","].includes(t[j][i])) t[j][i] = ":"; }
        return;
      }
      for (const [a, b] of SIDES) {
        const k = (y + b) * W + x + a;
        if (!good.has(k)) continue;
        const n = c + 1 + four(x + a, y + b).reduce((m, [i, j]) => m + (at(i, j) === ":" ? 0 : at(i, j) === "," ? 0.8 : 0.3) + SIDES.filter(([e, f]) => !opens(i + e, j + f)).length * 0.12, 0);
        if (n < (cost.get(k) ?? Infinity)) { cost.set(k, n); back.set(k, y * W + x); open.push([n, x + a, y + b]); }
      }
    }
  };
  yield; yield* widen(); move(); yield;
  for (let i = 0; i < 6 && tidy(); i += 1) yield;

  // ---- behind a roof, or up under a tree, is nowhere to be
  if (hide) {
    const cover = (name, x, y, who) => { for (const [i, up] of OVER[name] || []) { const [a, b] = [x + i, y - up]; if (b > 1 && [".", ",", ":", ";", "="].includes(at(a, b)) && ![...p.people, ...(p.animals || [])].some((o) => o.x === a && o.y === b)) { t[b][a] = at(a, b) === "=" ? "H" : "X"; if (who !== undefined) lid.set(b * W + a, who); } } };
    for (const o of p.things) cover(o.name, o.x, o.y + o.h - 1);
    for (let y = 2; y < H; y += 1) for (let x = 0; x < W; x += 1) if (t[y][x] === "o") cover(nameAt(p, x, y), x, y, y * W + x);
    yield; yield* widen(); move(); yield;
    for (let i = 0; i < 6 && tidy(); i += 1) yield;
  }
  // ---- a hedge that shuts behind you is only fun if there's another way on
  for (const pair of ["pq", "yz"]) {
    const fine = [...pair].every((k) => {
      const seen = new Set([p.start[1] * W + p.start[0]]);
      for (const n of seen) for (const [a, b] of SIDES) { const [x, y] = [(n % W) + a, Math.floor(n / W) + b]; if (steps(n % W, Math.floor(n / W), x, y) && at(x, y) !== k) seen.add(y * W + x); }
      const by = (x, y) => SIDES.some(([a, b]) => seen.has((y + b) * W + x + a));
      return p.exits.every((e) => e.wrong || seen.has(e.y * W + e.x)) && p.things.every((o) => o.name !== "chest" || by(o.x, o.y));
    });
    if (!fine) t.forEach((r) => r.forEach((k, x) => { if (pair.includes(k)) r[x] = "."; }));
  }

  // ---- a flight of steps is as wide at the top as at the bottom
  const flight = (x, y) => { let [l, r] = [x, x]; while (at(l - 1, y) === "I") l -= 1; while (at(r + 1, y) === "I") r += 1; return [l, r]; };
  const taken = (x, y) => p.things.some((o) => o.x <= x && x < o.x + o.w && o.y <= y && y < o.y + o.h) || p.people.some((o) => o.x === x && o.y === y) || Object.values(p.links).some((l) => l.x === x && l.y === y) || marked.has(y * W + x);
  for (let k = 0; k < 2; k += 1) for (let y = 2; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) if (at(x, y) === "I") for (const j of [-1, 1]) {
    const [a, b] = flight(x, y);
    const more = []; if (x === a) for (let i = a; i <= b; i += 1) if (at(i, y + j) !== "I") more.push(i);
    if (!more.length || more.length > b - a) continue;
    // The wall gives way for it. If it can't, the flight's narrower instead.
    if (more.every((i) => ["#", "K", ".", ",", ":"].includes(at(i, y + j)) && !taken(i, y + j) && opens(i, y + j * 2))) more.forEach((i) => { t[y + j][i] = "I"; delete p.as[(y + j) * W + i]; });
    else if (b - a + 1 - more.length > 1 && more.every((i) => ["#", "K"].includes(at(i, y + j)))) more.forEach((i) => { t[y][i] = at(i, y + j); });
  }

  // ---- and which two squares you come in by, so one room's road runs on into the next's
  { const y = p.start[1]; const pair = (x) => (opens(x, y) && opens(x + 1, y) ? 1 + (at(x, y) === ":") + (at(x + 1, y) === ":") : 0); const s = p.start[0]; p.door = pair(s) >= pair(s - 1) ? s : s - 1; }

  // ---- the road itself, if any of that went across it
  if (road) relay();
  return p;
}

// The nearest square to here with room round it, for somebody to stand on.
export function settle(p, x, y) {
  const at = (a, b) => (p.t[b] && p.t[b][a]) || "#";
  const free = (a, b) => [".", ",", ":", ";", "="].includes(at(a, b)) && ![...p.people, ...p.foes].some((o) => o.x === a && o.y === b);
  const seen = new Set([p.start.join()]);
  const all = [p.start];
  for (const [a, b] of all) for (const [i, j] of SIDES) { const n = [a + i, b + j]; if (!seen.has(n.join()) && !SHUT.has(at(...n)) && !["D", "L"].includes(at(...n))) { seen.add(n.join()); all.push(n); } }
  let best = null;
  for (const [a, b] of all) { if (b < 3 || b > p.h - 4 || !free(a, b) || SIDES.filter(([i, j]) => !SHUT.has(at(a + i, b + j))).length < 3) continue; const d = Math.abs(a - x) + Math.abs(b - y) + (at(a, b) === ":" ? 1.5 : 0); if (!best || d < best[0]) best = [d, a, b]; }
  return best ? [best[1], best[2]] : [x, y];
}
