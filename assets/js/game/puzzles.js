/*
  Lamplight Below: the puzzles.

  Six kinds, all of them made fresh from the run's seed and none of them
  by hand. Each maker either builds backwards from a solved room or runs
  a solver over what it made, so a room that can't be opened is never
  dealt. No drawing in here: the state, the moves, and the checks.

  A puzzle fills the inside of a room, 11 cells by 8. The outermost ring
  is always plain floor, so there is a way round to every door.
*/

export const PW = 11;
export const PH = 8;
const key = (x, y) => y * PW + x;
// The bell and the chest stand in the two top corners, so the cell
// diagonally inside each belongs to the ring too, or there'd be no way by.
const ring = (x, y) => x === 0 || y === 0 || x === PW - 1 || y === PH - 1 || (y === 1 && (x === 1 || x === PW - 2));
const corner = (x, y) => y === 0 && (x === 0 || x === PW - 1);
const middle = () => {
  const out = [];
  for (let y = 1; y < PH - 1; y += 1) for (let x = 1; x < PW - 1; x += 1) if (!ring(x, y)) out.push(key(x, y));
  return out;
};
const within = (x, y) => x >= 0 && y >= 0 && x < PW && y < PH;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/* ---------- blocks onto plates ---------- */

// The fewest pushes that solve it, or -1. A state is where the blocks
// are and which side of them you can walk to.
export function solveBlocks(walls, blocks, plates, limit = 30000) {
  const goal = new Set(plates);
  const open = (c) => !walls.has(c);
  const flood = (from, occupied) => {
    const seen = new Uint8Array(PW * PH);
    const queue = [from];
    seen[from] = 1;
    let least = from;
    while (queue.length) {
      const c = queue.pop();
      if (c < least) least = c;
      const x = c % PW;
      const y = (c - x) / PW;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (!within(nx, ny) || corner(nx, ny)) continue;
        const n = key(nx, ny);
        if (seen[n] || !open(n) || occupied.includes(n)) continue;
        seen[n] = 1;
        queue.push(n);
      }
    }
    return { seen, least };
  };
  let frontier = [{ blocks: blocks.slice().sort((a, b) => a - b), at: 0 }];
  const known = new Set();
  let count = 0;
  for (let depth = 0; frontier.length; depth += 1) {
    const next = [];
    for (const s of frontier) {
      if (s.blocks.every((b) => goal.has(b))) return depth;
      const { seen, least } = flood(s.at, s.blocks);
      const id = `${s.blocks.join()}|${least}`;
      if (known.has(id)) continue;
      known.add(id);
      count += 1;
      if (count > limit) return -1;
      s.blocks.forEach((b, i) => {
        const x = b % PW;
        const y = (b - x) / PW;
        for (const [dx, dy] of DIRS) {
          const fx = x - dx;
          const fy = y - dy;
          const tx = x + dx;
          const ty = y + dy;
          if (!within(fx, fy) || corner(fx, fy) || !within(tx, ty) || ring(tx, ty)) continue;
          if (!seen[key(fx, fy)]) continue;
          const to = key(tx, ty);
          if (!open(to) || s.blocks.includes(to)) continue;
          const moved = s.blocks.slice();
          moved[i] = to;
          moved.sort((a, c) => a - c);
          next.push({ blocks: moved, at: b });
        }
      });
    }
    frontier = next;
  }
  return -1;
}

function makeBlocks(rng, d) {
  const least = 4 + d * 2;
  const most = 9 + d * 3;
  for (let tries = 0; tries < 400; tries += 1) {
    const cells = middle();
    const pool = rng.shuffle(cells);
    const walls = new Set(pool.splice(0, 5 + d * 2));
    const plates = pool.splice(0, 2);
    const blocks = pool.splice(0, 2);
    const pushes = solveBlocks(walls, blocks, plates);
    if (pushes >= least && pushes <= most) return { walls, plates, blocks, pushes };
  }
  // Never reached in testing. One push each, so it can't be wrong.
  return { walls: new Set(), plates: [key(4, 3), key(6, 3)], blocks: [key(4, 4), key(6, 4)], pushes: 2 };
}

/* ---------- ice ---------- */

export function slide(walls, x, y, dx, dy) {
  // From a cell, moving one way over ice: where do you come to rest?
  let cx = x;
  let cy = y;
  for (;;) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (!within(nx, ny) || walls.has(key(nx, ny))) return [cx, cy];
    cx = nx;
    cy = ny;
    if (ring(cx, cy)) return [cx, cy];
  }
}

function solveIce(walls) {
  const dist = new Int16Array(PW * PH).fill(-1);
  let frontier = [];
  for (let y = 0; y < PH; y += 1) for (let x = 0; x < PW; x += 1) if (ring(x, y)) { dist[key(x, y)] = 0; frontier.push([x, y]); }
  for (let n = 1; frontier.length; n += 1) {
    const next = [];
    for (const [x, y] of frontier) {
      for (const [dx, dy] of DIRS) {
        if (!within(x + dx, y + dy) || (ring(x, y) && ring(x + dx, y + dy))) continue;
        const [ex, ey] = slide(walls, x, y, dx, dy);
        if (dist[key(ex, ey)] >= 0) continue;
        dist[key(ex, ey)] = n;
        next.push([ex, ey]);
      }
    }
    frontier = next;
  }
  return dist;
}

function makeIce(rng, d) {
  let best = null;
  for (let tries = 0; tries < 300; tries += 1) {
    const cells = middle();
    const walls = new Set(rng.shuffle(cells).slice(0, 8 + rng.int(4)));
    const dist = solveIce(walls);
    let far = 0;
    for (const c of cells) far = Math.max(far, dist[c]);
    const want = 3 + d;
    if (!best || Math.abs(far - want) < Math.abs(best.slides - want)) {
      const goal = rng.pick(cells.filter((c) => dist[c] === far));
      best = { walls, goal, slides: far };
      if (far === want) break;
    }
  }
  return best;
}

/* ---------- lamps that answer their neighbours ---------- */

export const LAMP_CELLS = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) LAMP_CELLS.push([3 + c * 2, 1 + r * 2]);
export function pressLamp(lit, i) {
  const out = lit.slice();
  const r = Math.floor(i / 3);
  const c = i % 3;
  for (const [dr, dc] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const y = r + dr;
    const x = c + dc;
    if (y >= 0 && x >= 0 && y < 3 && x < 3) out[y * 3 + x] = !out[y * 3 + x];
  }
  return out;
}
function makeLamps(rng, d) {
  const presses = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2 + d);
  let lit = Array(9).fill(true);
  for (const p of presses) lit = pressLamp(lit, p);
  return { lit, presses };
}

/* ---------- light and mirrors ---------- */

const TURN = { "/": { "1,0": [0, -1], "-1,0": [0, 1], "0,1": [-1, 0], "0,-1": [1, 0] }, "\\": { "1,0": [0, 1], "-1,0": [0, -1], "0,1": [1, 0], "0,-1": [-1, 0] } };

export function traceBeam(p) {
  const cells = [];
  let [x, y] = p.from;
  let [dx, dy] = [1, 0];
  let hit = false;
  for (let n = 0; n < 120; n += 1) {
    x += dx;
    y += dy;
    if (!within(x, y)) { cells.push([x, y, dx, dy, "end"]); break; }
    const c = key(x, y);
    if (c === p.goal) { hit = true; cells.push([x, y, dx, dy, "goal"]); break; }
    const m = p.mirrors.find((q) => q.at === c);
    if (m) {
      const [ex, ey] = TURN[m.way][`${dx},${dy}`];
      cells.push([x, y, dx, dy, "turn", ex, ey]);
      dx = ex;
      dy = ey;
      continue;
    }
    if (c === key(...p.from)) { cells.push([x, y, dx, dy, "end"]); break; }
    cells.push([x, y, dx, dy, "pass"]);
  }
  return { cells, hit };
}

function makeBeam(rng, d) {
  const turns = 2 + d;
  for (let tries = 0; tries < 2000; tries += 1) {
    const from = [0, rng.pick([1, 2, 3, 5, 6])];
    const path = new Set([key(...from)]);
    const mirrors = [];
    let [x, y] = from;
    let [dx, dy] = [1, 0];
    let ok = true;
    let goal = -1;
    for (let t = 0; t <= turns && ok; t += 1) {
      const n = 2 + rng.int(4);
      for (let i = 0; i < n; i += 1) {
        x += dx;
        y += dy;
        if (!within(x, y) || ring(x, y) || path.has(key(x, y))) { ok = false; break; }
        path.add(key(x, y));
      }
      if (!ok) break;
      if (t === turns) { goal = key(x, y); break; }
      const way = rng() < 0.5 ? "/" : "\\";
      mirrors.push({ at: key(x, y), way });
      [dx, dy] = TURN[way][`${dx},${dy}`];
    }
    if (!ok) continue;
    const spare = middle().filter((c) => !path.has(c));
    for (const at of rng.shuffle(spare).slice(0, 1 + d)) mirrors.push({ at, way: rng() < 0.5 ? "/" : "\\" });
    const answer = mirrors.map((m) => m.way);
    // Every glass has to have somewhere to stand beside it.
    const solid = new Set([...mirrors.map((m) => m.at), goal, key(...from)]);
    const seen = new Set([key(5, 7)]);
    const queue = [[5, 7]];
    while (queue.length) {
      const [cx, cy] = queue.pop();
      for (const [ex, ey] of DIRS) {
        const c = key(cx + ex, cy + ey);
        if (!within(cx + ex, cy + ey) || corner(cx + ex, cy + ey) || solid.has(c) || seen.has(c)) continue;
        seen.add(c);
        queue.push([cx + ex, cy + ey]);
      }
    }
    const reach = mirrors.every((m) => DIRS.some(([ex, ey]) => seen.has(m.at + ex + ey * PW)));
    if (!reach) continue;
    for (const m of mirrors) if (rng() < 0.6) m.way = m.way === "/" ? "\\" : "/";
    if (mirrors.slice(0, turns).filter((m, i) => m.way !== answer[i]).length < 2) continue;
    const p = { from, goal, mirrors, answer };
    if (!traceBeam(p).hit) return p;
  }
  return null;
}

/* ---------- every stone once ---------- */

function makeWalk(rng, d) {
  const length = 9 + d * 4;
  for (let tries = 0; tries < 4000; tries += 1) {
    const [sx, sy] = rng.pick([[1, 3], [9, 3], [5, 1], [5, 6], [3, 6], [7, 1]]);
    const path = [key(sx, sy)];
    const on = new Set(path);
    let x = sx;
    let y = sy;
    while (path.length < length) {
      const options = DIRS.filter(([dx, dy]) => within(x + dx, y + dy) && !ring(x + dx, y + dy) && !on.has(key(x + dx, y + dy)));
      if (!options.length) break;
      const [dx, dy] = rng.pick(options);
      x += dx;
      y += dy;
      path.push(key(x, y));
      on.add(key(x, y));
    }
    if (path.length === length) return { path };
  }
  return { path: [key(4, 1), key(4, 2), key(4, 3)] };
}

/* ---------- chimes ---------- */

export const CHIME_CELLS = [[2, 3], [4, 2], [6, 2], [8, 3]];
function makeChimes(rng, d) {
  const n = 3 + d;
  const tune = [];
  while (tune.length < n) {
    const c = rng.int(4);
    if (tune.length > 1 && tune[tune.length - 1] === c && tune[tune.length - 2] === c) continue;
    tune.push(c);
  }
  return { tune };
}

/* ---------- one of them, in play ---------- */

export const KINDS = {
  blocks: { make: makeBlocks, title: "Weights", hint: "Two stones, two plates. Lean on a stone to move it. They only push, never pull." },
  ice: { make: makeIce, title: "Ice", hint: "Once you're moving you keep moving. Come to a stop on the plate." },
  lamps: { make: makeLamps, title: "Neighbours", hint: "Touch a brazier and the ones beside it change their minds too. Get them all burning." },
  beam: { make: makeBeam, title: "Mirrors", hint: "Turn the glass until the light finds the crystal." },
  walk: { make: makeWalk, title: "Old floor", hint: "Each stone holds you once. Light every one before you leave." },
  chimes: { make: makeChimes, title: "Chimes", hint: "Listen, then play it back. The statue will start over if you ask." },
};

export class Puzzle {
  constructor(kind, rng, level = 0) {
    this.kind = kind;
    this.level = level;
    this.made = KINDS[kind].make(rng, level);
    if (!this.made) { this.kind = "lamps"; this.made = makeLamps(rng, level); }
    this.solved = false;
    this.reset();
  }

  reset() {
    if (this.solved) return;
    const m = this.made;
    if (this.kind === "blocks") this.blocks = m.blocks.slice();
    if (this.kind === "lamps") this.lit = m.lit.slice();
    if (this.kind === "beam") {
      this.first = this.first || m.mirrors.map((g) => g.way);
      m.mirrors.forEach((g, i) => { g.way = this.first[i]; });
      this.beam = traceBeam(m);
    }
    if (this.kind === "walk") { this.state = new Map(m.path.map((c) => [c, "stone"])); this.on = -1; }
    if (this.kind === "chimes") this.heard = 0;
  }

  get hint() { return KINDS[this.kind].hint; }
  get title() { return KINDS[this.kind].title; }

  // What the floor is like at a cell: floor, wall, ice, stone, warm, gap.
  floor(x, y) {
    const c = key(x, y);
    const m = this.made;
    if (this.kind === "blocks" && m.walls.has(c)) return "wall";
    if (this.kind === "ice" && !ring(x, y)) return m.walls.has(c) ? "wall" : "ice";
    if (this.kind === "walk" && !ring(x, y)) return this.solved ? (this.state.has(c) ? "warm" : "floor") : this.state.get(c) || "gap";
    return "floor";
  }

  // Things standing on it that stop you.
  solid(x, y) {
    const c = key(x, y);
    const f = this.floor(x, y);
    if (f === "wall" || f === "gap") return true;
    if (this.kind === "blocks") return this.blocks.includes(c);
    if (this.kind === "lamps") return LAMP_CELLS.some(([a, b]) => a === x && b === y);
    if (this.kind === "beam") return c === this.made.goal || c === key(...this.made.from) || this.made.mirrors.some((g) => g.at === c);
    if (this.kind === "chimes") return CHIME_CELLS.some(([a, b]) => a === x && b === y) || (x === 5 && y === 4);
    return false;
  }

  push(x, y, dx, dy) {
    if (this.kind !== "blocks" || this.solved) return false;
    const i = this.blocks.indexOf(key(x, y));
    const tx = x + dx;
    const ty = y + dy;
    if (i < 0 || !within(tx, ty) || ring(tx, ty) || this.solid(tx, ty)) return false;
    this.blocks[i] = key(tx, ty);
    if (this.blocks.every((b) => this.made.plates.includes(b))) this.solved = true;
    return true;
  }

  // Standing on a cell. Returns what happened, for the noise it makes.
  stand(x, y) {
    if (this.solved) return null;
    const c = key(x, y);
    if (this.kind === "ice" && c === this.made.goal) { this.solved = true; return "solved"; }
    if (this.kind === "walk" && c !== this.on) {
      let out = null;
      if (this.on >= 0 && this.state.has(this.on)) { this.state.set(this.on, "gap"); out = "fell"; }
      this.on = c;
      if (this.state.get(c) === "stone") {
        this.state.set(c, "warm");
        out = "warm";
        if (![...this.state.values()].includes("stone")) { this.solved = true; return "solved"; }
      }
      return out;
    }
    return null;
  }

  // On an old stone with nowhere left to go.
  stranded(x, y) {
    if (this.kind !== "walk" || this.solved || ring(x, y)) return false;
    return DIRS.every(([dx, dy]) => this.solid(x + dx, y + dy));
  }

  touch(x, y) {
    const c = key(x, y);
    if (this.solved) return null;
    if (this.kind === "lamps") {
      const i = LAMP_CELLS.findIndex(([a, b]) => a === x && b === y);
      if (i < 0) return null;
      this.lit = pressLamp(this.lit, i);
      if (this.lit.every(Boolean)) this.solved = true;
      return { what: "lamp", i };
    }
    if (this.kind === "beam") {
      const m = this.made.mirrors.find((g) => g.at === c);
      if (!m) return null;
      m.way = m.way === "/" ? "\\" : "/";
      this.beam = traceBeam(this.made);
      if (this.beam.hit) this.solved = true;
      return { what: "mirror" };
    }
    if (this.kind === "chimes") {
      if (x === 5 && y === 4) return { what: "listen" };
      const i = CHIME_CELLS.findIndex(([a, b]) => a === x && b === y);
      if (i < 0) return null;
      if (this.made.tune[this.heard] === i) {
        this.heard += 1;
        if (this.heard === this.made.tune.length) this.solved = true;
        return { what: "chime", i, right: true };
      }
      this.heard = 0;
      return { what: "chime", i, right: false };
    }
    return null;
  }

  // Shown the way: put it in its finished state.
  open() {
    if (this.kind === "blocks") this.blocks = this.made.plates.slice();
    if (this.kind === "lamps") this.lit = this.lit.map(() => true);
    if (this.kind === "beam") {
      this.made.mirrors.forEach((g, i) => { g.way = this.made.answer[i]; });
      this.beam = traceBeam(this.made);
    }
    if (this.kind === "walk") for (const c of this.state.keys()) this.state.set(c, "warm");
    this.solved = true;
  }
}
