/*
  The Long Road to Dawnspire: nothing out of doors is square.

  A map in rooms.js says what's in a place and how it plays. Before it's
  used, this file takes the ruler out of it: the edges come in on the
  slant and open towards the way on, straight banks and hedges lean,
  things set out in pairs shuffle about, tall grass grows in clumps, and
  a road two wide wanders from the way in to the way out. You still walk
  on the same grid, and it's never the same edge twice.

  Every change is one tile at a time and only where it can't cut anything
  off, so a room that worked still does.
*/

const PLAIN = new Set([".", ":", ","]);
const WALK = new Set([".", ":", ",", "=", "%", "w", "p", "q", "y", "z", "I", "A", "1", "2", "G", "j", "k", "l", "m", "n", "3", "4", "5", "6", "7", "8", "9", "x", "c", "B", "t", "r", "d", "*", ";", "Z"]);
const mark = (k) => (k >= "3" && k <= "8") || k > "\u2460";
const walks = (k) => WALK.has(k) || mark(k);
const RING = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Small arrangements, each one thought about: a letter's a thing, a comma's
// long grass. Mirrored now and then, never closer than four squares.
const SETS = {
  desert: [
    { tall: true, soft: true, map: ["T.", ",,"], T: "palm" }, { tall: true, map: ["R,", " ,"], R: "bigrock" }, { soft: true, map: [",, ", " ,,"] },
    { tall: true, map: ["T ", ".b"], T: "palm", b: "rock-pink" }, { soft: true, map: [" ,", ",,", ", "] }, { tall: true, map: ["R"], R: "bigrock" },
  ],
  seaside: [
    { tall: true, soft: true, map: ["T,", " ,"], T: "palm" }, { tall: true, map: ["R,,"], R: "rock-pink" }, { soft: true, map: [",, ", " ,,"] },
    { map: ["b."], b: "lobster-pot" }, { soft: true, map: [",,", " ,"] }, { tall: true, map: ["R"], R: "rock-pink" },
  ],
  forest: [
    { tall: true, soft: true, map: ["T ", ",,"], T: "tree-deep" }, { tall: true, map: ["T,"], T: "tree" }, { soft: true, map: [" ,,", ",, "] },
    { map: ["b,"], b: "stump" }, { soft: true, map: [",,", ", "] }, { map: ["b"], b: "bush" },
  ],
  // Three things that go together: a crooked tree, a stone, and mushrooms lit from inside.
  "spooky-forest": [
    { tall: true, soft: true, map: ["T ", ",,"], T: "tree-dead" }, { map: ["b "], b: "headstone" }, { tall: true, map: ["T"], T: "tree-dead" },
    { map: ["b"], b: "glowcap" }, { soft: true, map: [",b", ", "], b: "glowcap" }, { map: ["b,"], b: "headstone" },
  ],
  "spooky-field": [
    { tall: true, map: ["T "], T: "tree-dead" }, { soft: true, map: [",,,", " , "] }, { map: ["b"], b: "headstone" }, { tall: true, map: ["H,"], H: "haystack" }, { map: ["b,"], b: "headstone" },
  ],
  field: [
    { tall: true, map: ["H "], H: "haystack" }, { tall: true, soft: true, map: ["T ", ",,"], T: "tree-autumn" }, { soft: true, map: [" ,,", ",, "] },
    { tall: true, map: ["H ", ".b"], H: "haystack", b: "stump" }, { soft: true, map: [",,,", " , "] }, { tall: true, map: ["H,"], H: "haystack" },
  ],
};

export function shape(spec, rng, { exits = 1, road = true, edge = true, shift = true, tidy = false, area = "wick", dense = false, most: cap } = {}) {
  const g = spec.map.map((r) => [...r]);
  const [W, H] = [g[0].length, g.length];
  const mid = ((W + 1) >> 1) - 1;
  const [sx, sy] = (spec.shape && spec.shape.start) || [mid, H - 1];
  const at = (x, y) => (y >= 0 && y < H && x >= 0 && x < W ? g[y][x] : "#");
  const doors = exits === 2 ? [2, W - 3] : [mid];
  // Where nothing may change: doors, houses and what's in front of them, people, the cart.
  const keep = new Set();
  const hold = (x, y) => keep.add(y * W + x);
  const held = (x, y) => keep.has(y * W + x);
  for (const d of doors) for (let i = -1; i <= 1; i += 1) for (let j = 0; j < 2; j += 1) hold(d + i, j);
  for (let i = -1; i <= 1; i += 1) for (let j = 1; j < 3; j += 1) hold(mid + i, H - j);
  hold(sx, sy); hold(sx, sy - 1);
  for (const o of spec.put || []) for (let j = 0; j <= o.h; j += 1) for (let i = 0; i < o.w; i += 1) hold(o.x + i, o.y + j);
  for (const [, x, y] of [...(spec.people || []), ...(spec.spots || []).map(([x, y]) => [0, x, y])]) { hold(x, y); for (const [a, b] of SIDES) hold(x + a, y + b); }
  if (spec.cart) { let { x, y } = spec.cart; const put = () => { for (let i = -1; i < 3; i += 1) hold(x + i, y); }; put(); for (const c of spec.cart.go) { y += { u: -1, d: 1 }[c] || 0; x += { l: -1, r: 1 }[c] || 0; put(); } }

  for (const [bx, by, go, n = 2] of spec.boats || []) { let [x, y] = [bx, by]; const put = () => { for (let i = -1; i <= n; i += 1) for (let j = -1; j <= 1; j += 1) hold(x + i, y + j); }; put(); for (const c of go) { x += { l: -1, r: 1 }[c] || 0; y += { u: -1, d: 1 }[c] || 0; put(); } }

  // Can this tile be filled in without cutting one side off from the other?
  const simple = (x, y) => {
    const on = RING.map(([a, b]) => walks(at(x + a, y + b)));
    let runs = 0;
    let first = false;
    // Pieces of floor round it that touch it side on, and whether they join up round the corner.
    for (let i = 0; i < 8; i += 1) if (on[i] && !on[(i + 7) % 8]) { let k = i; let side = false; while (on[k % 8] && k < i + 8) { if (k % 2 === 0) side = true; k += 1; } if (side) runs += 1; }
    if (on.every(Boolean)) { runs = 1; first = true; }
    return runs <= 1 && !first;
  };
  // Is everywhere you could walk still one piece?
  const pieces = () => {
    const seen = new Set();
    let n = 0;
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      if (seen.has(y * W + x) || !walks(g[y][x])) continue;
      n += 1;
      const edge = [[x, y]];
      seen.add(y * W + x);
      while (edge.length) { const [a, b] = edge.pop(); for (const [c, d] of SIDES) { const k = (b + d) * W + a + c; if (!seen.has(k) && walks(at(a + c, b + d))) { seen.add(k); edge.push([a + c, b + d]); } } }
    }
    return n;
  };
  // Something you have to be able to stand next to.
  const wanted = (x, y) => at(x, y - 1) === "I" || at(x, y + 1) === "I" || SIDES.some(([a, b]) => { const k = at(x + a, y + b); return k !== "#" && !walks(k) && k !== "~" && k !== "S" && k !== "o" && k !== "b"; });
  const run = (x, y) => { let n = 1; for (let i = x - 1; walks(at(i, y)); i -= 1) n += 1; for (let i = x + 1; walks(at(i, y)); i += 1) n += 1; return n; };
  const fill = (x, y, k, least = 4) => {
    let c = at(x, y);
    if (held(x, y) || wanted(x, y)) return false;
    if (mark(c)) { // whoever walks here walks one tile further in
      const to = [x < W / 2 ? 1 : -1, 0];
      if (at(x + to[0], y) !== ".") return false;
      g[y][x + to[0]] = c; g[y][x] = "."; c = ".";
      if (!simple(x, y) || run(x, y) - 1 < least) { g[y][x] = g[y][x + to[0]]; g[y][x + to[0]] = "."; return false; }
      g[y][x] = k;
      return true;
    }
    if (!PLAIN.has(c) || !simple(x, y) || run(x, y) - 1 < least) return false;
    g[y][x] = k;
    return true;
  };

  if (road) for (const r of g) for (let x = 0; x < W; x += 1) if (r[x] === ":") r[x] = ".";

  // ---- banks two deep, all the way across: up a bit here, down a bit there
  if (shift) for (let y = 1; y < H - 2; y += 1) {
    const solid = (j) => g[j].every((k) => k === "#" || k === "I");
    if (!solid(y) || !solid(y + 1) || solid(y - 1) || (y + 2 < H && solid(y + 2))) continue;
    let d = rng.int(3) - 1;
    const was = g.map((r) => r.slice());
    const whole = pieces();
    const by = [];
    for (let x = 0, left = 2 + rng.int(2); x < W; x += 1, left -= 1) {
      if (left <= 0) { d = Math.max(-1, Math.min(1, d + (rng() < 0.5 ? -1 : 1))); left = 2 + rng.int(3); }
      by.push(d);
    }
    for (let x = 0; x < W; x += 1) {
      const e = by[x];
      const [from, to] = e < 0 ? [y + 1, y - 1] : [y, y + 2];
      if (!e || held(x, to) || held(x, from) || at(x, to) !== "." && at(x, to) !== ",") { by[x] = 0; continue; }
      if (g[y][x] === "I" && !walks(at(x, e < 0 ? y - 2 : y + 3))) { by[x] = 0; continue; }
      if (Math.abs(e - (by[x - 1] ?? e)) > 1) { by[x] = 0; continue; }
      g[to][x] = g[y][x];
      g[from][x] = ".";
    }
    if (pieces() > whole) was.forEach((r, j) => { g[j] = r; });
    y += 2;
  }

  // ---- hedges and walls that lie dead level: one end drops
  if (shift) for (let y = 1; y < H - 1; y += 1) for (let x = 0; x < W; x += 1) {
    if (g[y][x] !== "#" || at(x - 1, y) === "#") continue;
    let n = 0;
    while (at(x + n, y) === "#" && x + n < W && at(x + n, y - 1) !== "#" && at(x + n, y + 1) !== "#") n += 1;
    if (n < 3 || at(x + n, y) === "#" && x + n < W) { x += Math.max(0, n - 1); continue; }
    const p = 1 + rng.int(n - 2);
    const right = rng() < 0.5;
    const e = rng() < 0.5 ? -1 : 1;
    const part = Array.from({ length: n }, (_, i) => i).filter((i) => (right ? i >= p : i <= p)).map((i) => x + i);
    if (part.every((i) => at(i, y + e) === "." && !held(i, y + e) && !held(i, y) && walks(at(i, y + e * 2)) && !wanted(i, y + e))) {
      for (const i of part) g[y + e][i] = "#";
      for (const i of part) if (i !== x + p) g[y][i] = ".";
    }
    x += n;
  }

  // ---- big square lumps lose their corners
  if (shift) for (const [x, y] of g.flatMap((r, j) => r.map((k, i) => [i, j, k])).filter(([, , k]) => k === "#")) {
    if (x < 1 || y < 1 || x > W - 2 || y > H - 2 || rng() < 0.2) continue;
    const [u, r, d, l] = SIDES.map(([a, b]) => at(x + a, y + b));
    const open = (k) => k === "." || k === ",";
    const [dy, dx] = [open(u) && d === "#" ? 1 : open(d) && u === "#" ? -1 : 0, open(l) && r === "#" ? 1 : open(r) && l === "#" ? -1 : 0];
    if (dx && dy && at(x + dx, y + dy) === "#" && at(x - dx, y - dy) !== "#" && !["C", "U", "X"].includes(at(x + dx * 2, y)) && at(x, y + dy * 2) === "#" && at(x + dx * 2, y) === "#") g[y][x] = ".";
  }

  // ---- take the furniture out, and remember roughly where it was
  const spots = [];
  const as = [];
  if (tidy) g.forEach((r, y) => r.forEach((k, x) => { if (k === "o" || k === "b" || k === ",") { if (!held(x, y)) spots.push([x, y, k]); r[x] = "."; } }));

  // ---- trees and rocks set out in pairs: each takes a step somewhere
  if (shift && !tidy) for (const [x, y] of rng.shuffle(g.flatMap((r, j) => r.map((k, i) => [i, j, k])).filter(([, , k]) => k === "o" || k === "b"))) {
    if (rng() < 0.35 || held(x, y) || SIDES.some(([a, b]) => ["o", "b", "#"].includes(at(x + a, y + b)))) continue;
    const [a, b] = rng.pick([...SIDES, [1, 1], [-1, 1], [1, -1], [-1, -1]]);
    const [i, j] = [x + a, y + b];
    if (at(i, j) !== "." || held(i, j) || i < 1 || i > W - 2 || j < 1 || j > H - 2) continue;
    const k = g[y][x];
    g[y][x] = ".";
    if (simple(i, j) || RING.every(([c, d]) => walks(at(i + c, j + d)))) g[j][i] = k; else g[y][x] = k;
  }

  // ---- the edges: in at the corners, out in the middle, a waist somewhere
  if (edge) {
    const line = (side) => {
      const out = [];
      const funnel = exits === 1 ? Math.max(1, Math.floor(W / 2) - 2) : rng.int(2);
      let n = funnel - (rng() < 0.4 ? 1 : 0);
      let hold2 = 1 + rng.int(2);
      let goal = rng.int(2);
      let turn = 5 + rng.int(4);
      for (let y = 0; y < H; y += 1) {
        out.push(n);
        const foot = H - 1 - y;
        if (foot < 4) goal = Math.max(goal, Math.min(Math.floor(W / 2) - 2, 4 - foot));
        else if (y > turn) { goal = goal > 1 ? rng.int(2) : 1 + rng.int(3); turn = y + 3 + rng.int(4); }
        hold2 -= 1;
        if (hold2 <= 0 && n !== goal) { const step = n > goal && y < 6 && rng() < 0.45 ? 2 : 1; n += Math.sign(goal - n) * Math.min(step, Math.abs(goal - n)); hold2 = rng() < 0.6 ? 1 : 2; }
      }
      return out.map((v) => Math.max(0, Math.min(Math.floor(W / 2) - 2, v + (side && false ? 1 : 0))));
    };
    const [L, R] = [line(0), line(1)];
    for (let k = 0; k < Math.floor(W / 2); k += 1) for (let y = 0; y < H; y += 1) {
      const least = y < 2 || y > H - 3 ? 3 : W > 12 ? 5 : 4;
      if (k < L[y] && (k === 0 || at(k - 1, y) === "#")) fill(k, y, "#", least);
      if (k < R[y] && (k === 0 || at(W - k, y) === "#")) fill(W - 1 - k, y, "#", least);
    }
    // Between two ways on, the wood comes down to a point.
    if (exits === 2) { const deep = 2 + rng.int(2); for (let y = 0; y < deep; y += 1) for (let x = 5 + y; x <= W - 6 - y; x += 1) if (y === 0 || at(x, y - 1) === "#") fill(x, y, "#", 3); }
    // No teeth: a tile sticking out alone, or a notch one deep.
    for (let n = 0; n < 2; n += 1) for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (g[y][x] === "." && SIDES.filter(([a, b]) => at(x + a, y + b) === "#").length >= 3) fill(x, y, "#", 1);
  }

  // ---- ponds lose their corners
  const wet = (k) => k === "~";
  if (shift && !spec.boats) {
    const done = new Set();
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      if (!wet(g[y][x]) || done.has(y * W + x)) continue;
      const all = [[x, y]];
      done.add(y * W + x);
      for (let i = 0; i < all.length; i += 1) for (const [a, b] of SIDES) { const [c, d] = [all[i][0] + a, all[i][1] + b]; if (wet(at(c, d)) && !done.has(d * W + c)) { done.add(d * W + c); all.push([c, d]); } }
      const xs = all.map((q) => q[0]);
      if (all.length < 9 || (Math.min(...xs) === 0 && Math.max(...xs) === W - 1)) continue;
      for (const [i, j] of all) if (rng() < 0.8) { const dry = SIDES.map(([a, b]) => at(i + a, j + b) === "." || at(i + a, j + b) === ","); if (dry.filter(Boolean).length === 2 && dry[0] !== dry[2]) g[j][i] = "."; }
    }
  }

  // ---- the road, two wide, never quite straight
  // And a bit of one to every door in a town.
  const homes = (spec.put || []).filter((o) => ["house", "bakery", "stall", "inn", "shed"].includes(o.name) || o.name.startsWith("wagon-")).map((o) => [o.x + (o.w >> 1), o.y + o.h]).filter(([x, y]) => walks(at(x, y)));
  // The straight line down the middle was only ever a plan. Rub it out first.
  if (road) for (let y = 2; y < H - 2; y += 1) for (let x = 0; x < W; x += 1) if (g[y][x] === ":" && !held(x, y)) g[y][x] = ".";
  const [swing, slow, from] = [1.6 + rng() * 1.2, 2.3 + rng() * 1.1, rng() * 6.3];
  if (road) for (const [d, d2] of [...doors.map((x) => [x, 0]), ...homes]) {
    const way = [];
    const home = d2 > 0;
    const cost = Array.from({ length: H }, () => Array.from({ length: W }, () => 1 + rng() * 3.4));
    const can = (x, y) => walks(at(x, y)) && at(x, y) !== ",";
    const far = new Map([[(H - 1) * W + mid, 0]]);
    const back = new Map();
    const open = [[0, mid, H - 1]];
    let end = null;
    while (open.length) {
      let q = 0;
      for (let i = 1; i < open.length; i += 1) if (open[i][0] < open[q][0]) q = i;
      const [c, x, y] = open.splice(q, 1)[0];
      if (y === d2 && x === d) { end = [x, y]; break; }
      if (c > far.get(y * W + x)) continue;
      for (const [a, b] of SIDES) {
        const [i, j] = [x + a, y + b];
        if (!can(i, j) && !(at(i, j) === ",")) continue;
        const tight = SIDES.filter(([e, f]) => !can(i + e, j + f)).length;
        const n = c + cost[j][i] + tight * 1.6 + (home ? 0 : Math.abs(i - (mid + Math.sin(j / slow + from) * swing * Math.min(1, j / 3, (H - 1 - j) / 3))) * 3) + (at(i, j) === "," ? 7 : 0) + (at(i, j) === ":" ? (home ? 0.2 - cost[j][i] : -0.9) : 0) + (b > 0 && !home ? 3 : 0);
        if (n < (far.get(j * W + i) ?? 1e9)) { far.set(j * W + i, n); back.set(j * W + i, [x, y]); open.push([n, i, j]); }
      }
    }
    for (let q = end; q; q = back.get(q[1] * W + q[0])) way.push(q);
    const side = rng() < 0.5 ? 1 : -1;
    for (const [x, y] of way) for (const [i, j] of home ? [[x, y], [x, y + 1]] : [[x, y], [x + side, y], [x, y - 1]]) if (at(i, j) === "." || (at(i, j) === ";" && !held(i, j))) g[j][i] = ":";
  }

  // ---- and put a few things back, each one set out by hand
  if (tidy) {
    const put = [];
    const gap = dense ? 3 : 4;
    const most = cap ?? Math.round((H / 12) * (dense ? 6 : 4));
    const sets = rng.shuffle((SETS[area] || SETS.wick).slice());
    for (const [x0, y0, k] of rng.shuffle(spots)) {
      if (put.length >= most) break;
      if (put.some(([a, b]) => Math.max(Math.abs(a - x0), Math.abs(b - y0)) < gap)) continue;
      // The next one that suits: something tall where there was something tall.
      const n = sets.findIndex((s) => (k === "o" ? s.tall : k === "," ? s.soft : true));
      const [set] = sets.splice(n < 0 ? 0 : n, 1);
      sets.push(set);
      const rows = rng() < 0.5 ? set.map : set.map.map((r) => [...r].reverse().join(""));
      let done = false;
      for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, 1], [-2, 0], [2, 0]]) {
        const cells = rows.flatMap((r, j) => [...r].map((c, i) => [x0 + dx + i, y0 + dy + j, c])).filter(([, , c]) => c !== " ");
        if (!cells.every(([x, y]) => at(x, y) === "." && !held(x, y) && x >= 0 && y > 0 && x < W && y < H - 1)) continue;
        const hard = cells.filter(([, , c]) => c !== ",");
        // Room to walk all the way round anything solid.
        if (!hard.every(([x, y]) => RING.every(([a, b]) => walks(at(x + a, y + b))))) continue;
        for (const [x, y, c] of cells) { g[y][x] = c === "," ? "," : c === "b" ? "b" : "o"; if (c !== ",") as.push([x, y, set[c]]); }
        put.push([x0 + dx, y0 + dy]);
        done = true;
        break;
      }
      if (!done && k === "," && at(x0, y0) === "." && !held(x0, y0)) { for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) if (at(x0 + a, y0 + b) === "." && !held(x0 + a, y0 + b)) g[y0 + b][x0 + a] = ","; put.push([x0, y0]); }
    }
  }
  // Nothing tall stands where you'd walk behind it: its top hangs over two squares.
  if (road) for (let y = 1; y < H; y += 1) for (let x = 0; x < W; x += 1) if (g[y][x] === "o" && !held(x, y) && [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, -2]].some(([a, b]) => at(x + a, y + b) === ":")) { g[y][x] = "."; const n = as.findIndex(([a, b]) => a === x && b === y); if (n >= 0) as.splice(n, 1); }
  return { ...spec, as, map: g.map((r) => r.join("")) };
}
