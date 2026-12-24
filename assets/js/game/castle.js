/*
  The Long Road to Dawnspire: standing, seeing and getting there.

  Everything in a room stands on the grid and moves a whole tile at a
  time, so where somebody can see is a plain list of tiles, and the floor
  can show it. The water, the wind and the boats change what a tile is,
  so anybody who wants to know asks here and not the map.
*/

export const T = 16;
export const OX = 1; // where a map starts inside its border
export const OY = 2;
// Looks that are one big room with a back wall, drawn by indoors.js.
export const INSIDE = new Set(["halls", "dawnspire", "spire", "palace", "temple-forest", "temple-desert", "temple-seaside", "temple-field", "temple-wardens"]);
// Dark enough to want a torch: under the ground, a room with its candles out, or outside at night.
export const dim = (p) => !!(p.under || p.glim || (["night", "deep", "dawn", "gloom"].includes(p.hour) && p.look !== "inside"));
export const FACE = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
export const TURN = { u: "l", l: "d", d: "r", r: "u" };

/* ---------- what a tile is, right now ---------- */

export const boatAt = (p, x, y) => p.boats.find((b) => b.y === y && x >= b.x && x < b.x + b.w);
export const underWater = (p, x, y) => !!p.tide && p.tide.level > 0 && (p.tide.far.get(y * p.w + x) ?? 99) <= p.tide.level;

export const cartAt = (p, x, y) => !!p.cart && y === p.cart.y && x >= p.cart.x && x < p.cart.x + 2;
// Up on a bridge, or down underneath it with everybody else. A ladder is
// both. up: which one you are now. Says which you'd be, or null for neither.
export function level(p, x, y, nx, ny, up) {
  const [a, b] = [(p.t[y] || [])[x], (p.t[ny] || [])[nx]];
  if (b === "A") return a === "I" ? true : a === "A" ? !!up : p.way === "treetops" ? false : null;
  if (b === "I") return a === "A" && !up ? null : false;
  return a === "A" && up ? null : false;
}
export const joins = (p, x, y, nx, ny, up = false) => level(p, x, y, nx, ny, up) !== null;

export function tileAt(p, x, y) {
  if (cartAt(p, x, y)) return "H";
  const k = (p.t[y] && p.t[y][x]) || "#";
  // Levers: a gate, or in the cellars, crates that float up or go under.
  if (k === "1") return p.lever ? (p.wet ? "=" : ".") : p.wet ? "~" : "G";
  if (k === "2") return p.lever ? (p.wet ? "~" : "G") : p.wet ? "=" : ".";
  if (k === "p" || k === "q" || k === "y" || k === "z") return p.grown.includes(k) ? "H" : ".";
  if (k === "G") return p.opened ? "." : "G";
  if (k === "%" && p.gone.includes(y * p.w + x)) return "~";
  if (k === "b" && p.smashed.includes(y * p.w + x)) return ".";
  if (k === "S") return "~";
  if (k === "~") return boatAt(p, x, y) ? "=" : "~";
  if (k === "w") return underWater(p, x, y) ? "~" : ".";
  if (k === "L") { const l = linkAt(p, x, y); return l && l.shut ? "b" : "L"; }
  return k;
}
const SOLID = new Set(["#", "o", "b", "~", "X", "G", "H", "K"]);
const BLIND = new Set(["#", "o", "D", "H", "G", "A", "I", "K"]);
export const solid = (p, x, y) => SOLID.has(tileAt(p, x, y));
export const linkAt = (p, x, y) => Object.values(p.links).find((l) => l.x === x && y >= l.y && y < l.y + (l.h || 1));
// Whoever's hiding doesn't count until they've jumped out.
export const lurkAt = (p, x, y) => p.foes.find((f) => !f.gone && f.state === "lurk" && f.x === x && f.y === y);
export const foeAt = (p, x, y) => p.foes.find((f) => !f.gone && f.state !== "lurk" && !f.watcher && ((f.x === x && f.y === y) || (f.go > 0 && f.fx === x && f.fy === y)));
export const thingAt = (p, x, y) => p.things.find((o) => !o.off && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
export const personAt = (p, x, y) => p.people.find((o) => !o.off && !o.follow && o.x === x && o.y === y);
export const beastAt = (p, x, y) => (p.animals || []).find((o) => !o.off && ((o.x === x && o.y === y) || (o.go > 0 && o.fx === x && o.fy === y)));
export const exitAt = (p, x, y) => p.exits.find((d) => x >= d.x && x < d.x + (d.w || 1) && d.y === y);
export const windy = (p) => !!p.gust && p.gust.state === "blow";

// Where there's light to be seen by, in a room where that matters.
export function lit(p, x, y) {
  if (p.torchAt && p.torchAt[0] === x && p.torchAt[1] === y) return true;
  return p.things.some((o) => (o.name === "brazier" || (o.name === "candle" && o.lit)) && Math.hypot(o.x - x, o.y - y) <= (o.name === "brazier" ? 2.9 : 2.3));
}
// The beam from the castle: two columns of it. Long grass hides you, and
// so does anything tall right in front of you.
export const inBeam = (p, x, y) => !!p.beam && p.beam.wait <= 0 && (x === p.beam.x || x === p.beam.x + 1) && tileAt(p, x, y) !== "," && tileAt(p, x, y - 1) !== "o";

/* ---------- seeing ---------- */

// Nothing tall between here and there.
export function clear(p, x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 1; i < n; i += 1) if (BLIND.has(tileAt(p, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)))) return false;
  return true;
}

// The tiles somebody can see, from where they stand.
export function seenBy(p, f, less = 0) {
  const out = [];
  if (f.gone || f.state === "lurk" || f.state === "asleep" || f.state === "alert") return out;
  const wind = windy(p);
  if (f.all) {
    // All the way round, unless there's sand in it.
    if (f.watcher && wind) return out;
    const r = Math.max(1, wind ? 1 : f.sight - less);
    for (let y = -r; y <= r; y += 1) for (let x = -r; x <= r; x += 1) {
      if ((!x && !y) || Math.hypot(x, y) > r + 0.3 || solid(p, f.x + x, f.y + y) || tileAt(p, f.x + x, f.y + y) === "D") continue;
      if (tileAt(p, f.x + x, f.y + y) === "," && Math.hypot(x, y) > 1) continue;
      if (p.glim && Math.hypot(x, y) > 1 && !lit(p, f.x + x, f.y + y)) continue;
      if (clear(p, f.x, f.y, f.x + x, f.y + y)) out.push([f.x + x, f.y + y]);
    }
    return out;
  }
  const [dx, dy] = FACE[f.face];
  // Wider the further it goes, and nothing tall lets it by.
  if (f.cone) {
    const far = Math.max(2, f.sight - less);
    for (let d = 1; d <= far; d += 1) for (let s = -Math.min(3, Math.ceil(d / 2)); s <= Math.min(3, Math.ceil(d / 2)); s += 1) {
      const [x, y] = [f.x + dx * d + dy * s, f.y + dy * d + dx * s], k = tileAt(p, x, y);
      if (k === undefined || BLIND.has(k) || SOLID.has(k) || (k === "," && d > 1) || !clear(p, f.x, f.y, x, y)) continue;
      out.push([x, y]);
    }
    return out;
  }
  const reach = wind ? 1 : Math.max(1, f.sight - less);
  const lanes = f.wide ? [[0, 0], [dy, dx], [-dy, -dx]] : [[0, 0]];
  for (const [sx, sy] of lanes) {
    for (let d = 1; d <= reach; d += 1) {
      const side = sx || sy;
      const x = f.x + dx * d + sx;
      const y = f.y + dy * d + sy;
      const k = tileAt(p, x, y);
      if (BLIND.has(k)) break;
      if (side && d < 2) continue;
      // Tall grass and dark corners hide you unless they're at your elbow.
      if (k === "," && d > 1) continue;
      if (p.glim && d > 1 && !lit(p, x, y)) continue;
      if (SOLID.has(k)) continue;
      out.push([x, y]);
    }
  }
  return out;
}

/* ---------- getting there ---------- */

// Shortest way from a to b, going round what's in the way, and rather
// not through anybody's view. Returns the tiles, without the first.
// Nearest first: a small heap.
export function push(h, o) { let i = h.length; h.push(o); while (i) { const j = (i - 1) >> 1; if (h[j][0] <= o[0]) break; h[i] = h[j]; i = j; } h[i] = o; }
export function pull(h) { const out = h[0]; const o = h.pop(); const n = h.length; if (n) { let i = 0; for (;;) { let j = i * 2 + 1; if (j >= n) break; if (j + 1 < n && h[j + 1][0] < h[j][0]) j += 1; if (h[j][0] >= o[0]) break; h[i] = h[j]; i = j; } h[i] = o; } return out; }
const WAYS = Object.values(FACE);

export function route(p, from, to, { avoid = null, near = false, foes = true, ladders = false, up = null } = {}) {
  const { w: W } = p;
  // up: whether you're on a bridge, if it's you. Everybody else stays down.
  const tier = W * p.h;
  const high = up !== null && (p.t[to[1]] || [])[to[0]] === "A" && !near;
  const size = up === null ? tier : tier * 2;
  const wary = p.tide && p.tide.surf ? 2 : 0;
  const cost = new Float64Array(size).fill(Infinity);
  const back = new Int32Array(size).fill(-1);
  const first = from[1] * W + from[0] + (up ? tier : 0);
  // Whoever's standing about, once, instead of asking after each tile.
  const taken = new Set();
  const beasts = new Set();
  if (foes) {
    for (const f of p.foes) if (!f.gone && f.state !== "lurk" && !f.watcher) { taken.add(f.y * W + f.x); if (f.go > 0) taken.add(f.fy * W + f.fx); }
    for (const o of p.people) if (!o.off && !o.follow) taken.add(o.y * W + o.x);
    for (const o of p.animals || []) if (!o.off) { beasts.add(o.y * W + o.x); if (o.go > 0) beasts.add(o.fy * W + o.fx); }
  }
  cost[first] = 0;
  const open = [[0, from[0], from[1], !!up]];
  while (open.length) {
    const [c, x, y, on] = pull(open);
    const at = y * W + x + (on ? tier : 0);
    if (c > cost[at]) continue;
    if (near ? Math.abs(x - to[0]) + Math.abs(y - to[1]) === 1 && !on : x === to[0] && y === to[1] && (!high || on)) {
      const path = [];
      for (let k = at; k !== first && k >= 0; k = back[k]) path.unshift([k % W, Math.floor((k % tier) / W)]);
      return path;
    }
    for (const [dx, dy] of WAYS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= p.h) continue;
      const next = level(p, x, y, nx, ny, on);
      if (next === null || (next && up === null)) continue;
      const n = ny * W + nx + (next ? tier : 0);
      if (cost[n] <= c + 1) continue;
      const k = tileAt(p, nx, ny);
      const end = nx === to[0] && ny === to[1];
      if (SOLID.has(k) || ((k === "D" || (k === "L" && !ladders)) && !end)) continue;
      if (taken.has(n)) continue;
      const nc = c + 1 + (k === "%" ? 4 : 0) + (k === "=" && boatAt(p, nx, ny) ? 1 : 0) + (avoid && avoid.has(n) ? 6 : 0) + (beasts.has(n) ? 5 : 0) + (wary && (p.t[ny] || [])[nx] === "w" ? wary : 0) + 0.001 * Math.abs(dx);
      if (nc < cost[n]) { cost[n] = nc; back[n] = at; push(open, [nc, nx, ny, next]); }
    }
  }
  return null;
}

export function reachable(p, from, up = false) {
  const out = new Map([[from[1] * p.w + from[0], 0]]);
  const seen = new Set([`${from}${up}`]);
  let edge = [[...from, up]];
  while (edge.length) {
    const next = [];
    for (const [x, y, on] of edge) for (const [dx, dy] of Object.values(FACE)) {
      const [nx, ny] = [x + dx, y + dy];
      const k = ny * p.w + nx;
      const lv = level(p, x, y, nx, ny, on);
      if (lv === null || seen.has(`${nx},${ny}${lv}`) || solid(p, nx, ny) || tileAt(p, nx, ny) === "D" || tileAt(p, nx, ny) === "L" || personAt(p, nx, ny)) continue;
      seen.add(`${nx},${ny}${lv}`);
      if (!out.has(k)) out.set(k, out.get(y * p.w + x) + 1);
      next.push([nx, ny, lv]);
    }
    edge = next;
  }
  return out;
}

export const dirTo = (f, [x, y]) => (x > f.x ? "r" : x < f.x ? "l" : y > f.y ? "d" : "u");

/* ---------- somebody's round ---------- */

export const STEP = 26; // frames for somebody on their rounds to cross a tile
const LOOK = 34;

const mayStand = (p, f, x, y, hero) => !solid(p, x, y) && !["D", "L", "I", ...(p.way === "treetops" ? [] : ["A"])].includes(tileAt(p, x, y)) && !boatAt(p, x, y) && !p.foes.some((o) => o !== f && !o.gone && !o.watcher && o.x === x && o.y === y) && !personAt(p, x, y) && !(hero && !hero[2] && hero[0] === x && hero[1] === y);

// One frame of it. hero is the tile you're on.
export function stepFoe(p, f, hero) {
  if (f.gone || f.watcher || ["alert", "lurk", "asleep"].includes(f.state)) return;
  if (f.go > 0) {
    f.go -= 1;
    if (f.go === 0) { f.fx = f.x; f.fy = f.y; }
    return;
  }
  if (f.wait > 0) { f.wait -= 1; return; }
  const walk = (d, quick = false) => {
    f.dir = d;
    f.face = d;
    const x = f.x + FACE[d][0];
    const y = f.y + FACE[d][1];
    if (!mayStand(p, f, x, y, hero)) { f.wait = 12; return false; }
    f.fx = f.x; f.fy = f.y; f.x = x; f.y = y; f.go = quick ? 14 : STEP; f.pace = f.go;
    return true;
  };
  if (f.state === "heard") {
    // Off to see about a noise: a few steps toward it, then a good look.
    const way = f.path && f.path.shift();
    if (way) { if (!walk(dirTo(f, way))) f.path = []; return; }
    if (f.looks > 0) { f.looks -= 1; f.face = TURN[f.face]; f.wait = LOOK; return; }
    f.state = "back";
    f.path = route(p, [f.x, f.y], f.home, { foes: false }) || [];
    return;
  }
  if (f.state === "hunt") {
    // They know you're in here somewhere.
    const way = (route(p, [f.x, f.y], hero, { near: true, foes: false }) || [])[0];
    if (!way || !walk(dirTo(f, way), f.quick)) f.wait = 20;
    else f.wait = f.quick ? 0 : 5;
    return;
  }
  if (f.state === "back") {
    const way = f.path && f.path[0];
    if (way) { if (walk(dirTo(f, way))) f.path.shift(); return; }
    f.state = "round";
    f.at = 0;
    return;
  }
  const c = f.round[f.at % f.round.length];
  if (!c) return;
  if (c === ".") { f.wait = LOOK; f.at += 1; return; }
  const low = c.toLowerCase();
  if (c !== low) { f.face = low; f.dir = low; f.wait = LOOK; f.at += 1; return; }
  if (walk(low)) { f.at += 1; f.stuck = 0; } else if ((f.stuck = (f.stuck || 0) + 1) > 12) { f.stuck = 0; f.state = "back"; f.path = route(p, [f.x, f.y], f.home, { foes: false }) || []; }
}

// Something makes a noise. Whoever is near enough goes to see.
export function noise(p, x, y, far = 7) {
  let n = 0;
  for (const f of p.foes) {
    if (f.gone || f.boss || f.watcher || f.state === "alert" || f.state === "hunt") continue;
    if (Math.abs(f.x - x) + Math.abs(f.y - y) > (f.state === "lurk" ? 2 : far)) continue;
    if (f.state === "lurk") f.sight = 3;
    // One that doesn't walk looks round instead, for a good while.
    if (f.still) { f.face = f.dir = Math.abs(x - f.x) > Math.abs(y - f.y) ? (x > f.x ? "r" : "l") : y > f.y ? "d" : "u"; f.wait = LOOK * 4; f.pricked = 30; n += 1; continue; }
    f.state = "heard";
    f.path = (route(p, [f.x, f.y], [x, y], { foes: false }) || route(p, [f.x, f.y], [x, y], { foes: false, near: true }) || []).slice(0, 4);
    f.looks = 3;
    f.wait = 14;
    f.pricked = 30;
    n += 1;
  }
  return n;
}

/* ---------- the weather, the water, the boats and the sun ---------- */

const CALM = 420; // frames between one gust and the next
const WARN = 80;
const BLOW = 210;
const TIDE = { low: 400, bell: 110, step: 26, high: 220 };
const SURF = { calm: 150, pull: 46, step: 7, high: 30, back: 10, reach: [2, 2, 3, 2, 4] };
const BEAT = 30; // a boat crosses one tile

// One frame of everything in a room that moves by itself. Says what
// happened, so the game can make a noise about it.
export function weather(p) {
  const news = [];
  p.tick += 1;
  const g = p.gust;
  if (g) {
    g.clock -= 1;
    if (g.clock <= 0) {
      if (g.state === "still") { g.state = "whistle"; g.clock = WARN; news.push("whistle"); } else if (g.state === "whistle") {
        g.state = "blow"; g.clock = BLOW; g.since = p.tick; news.push("gust");
        if (p.sand) { for (const k of p.sand) p.links[k].shut = !p.links[k].shut; p.stamp += 1; }
      } else { g.state = "still"; g.clock = CALM; news.push("still"); }
    }
  }
  const t = p.tide;
  if (t && t.surf) {
    // One wave after another, and every fifth one means it. It draws back
    // first, so you can always see it coming.
    t.clock += 1;
    const go = (state) => { t.state = state; t.clock = 0; };
    if (t.state === "low" && t.clock > SURF.calm) { go("bell"); t.reach = Math.min(t.most, SURF.reach[(t.n = (t.n || 0) + 1) % 5]); news.push("draws"); } else if (t.state === "bell" && t.clock > SURF.pull) { go("in"); news.push("tide"); } else if (t.state === "in" && t.clock > SURF.step) { t.clock = 0; t.level += 1; p.stamp += 1; if (t.level >= t.reach) t.state = "high"; } else if (t.state === "high" && t.clock > SURF.high) go("out"); else if (t.state === "out" && t.clock > SURF.back) { t.clock = 0; t.level -= 1; p.stamp += 1; if (t.level <= 0) { t.level = 0; t.state = "low"; news.push("left"); } }
  } else if (t) {
    t.clock += 1;
    if (t.state === "low" && t.clock > TIDE.low) { t.state = "bell"; t.clock = 0; news.push("bell"); } else if (t.state === "bell" && t.clock > TIDE.bell) { t.state = "in"; t.clock = 0; news.push("tide"); } else if (t.state === "in" && t.clock > TIDE.step) { t.clock = 0; t.level += 1; p.stamp += 1; news.push("wave"); if (t.level >= t.most) t.state = "high"; } else if (t.state === "high" && t.clock > TIDE.high) { t.state = "out"; t.clock = 0; } else if (t.state === "out" && t.clock > TIDE.step) { t.clock = 0; t.level -= 1; p.stamp += 1; if (t.level <= 0) { t.level = 0; t.state = "low"; } }
  }
  const m = p.beam;
  if (m) {
    if (m.wait > 0) { m.wait -= 1; if (m.wait === 0) news.push("beam"); } else if ((m.clock += 1) >= 17) {
      m.clock = 0;
      m.x += m.dir;
      if (m.x < 0 || m.x > p.w - 2) { m.dir = -m.dir; m.wait = 150; m.x = Math.max(0, Math.min(p.w - 2, m.x)); }
    }
  }
  const c = p.cart;
  if (c) {
    if (c.move > 0) { c.move -= 1; if (c.move === 0) { c.fx = c.x; c.fy = c.y; } } else if (c.state === "tea") { c.clock += 1; if (c.clock === 1) news.push("tea"); if (c.clock === 170) news.push("looks"); if (c.clock > 300) { c.state = "ready"; news.push("ready"); } } else if (c.state === "rolls") {
      const d = c.go[c.at];
      if (!d) { c.state = "there"; news.push("there"); } else if (c.tea.includes(c.at) && c.had !== c.at) { c.had = c.at; c.state = "tea"; c.clock = 0; } else {
        const [dx, dy] = FACE[d];
        if (p.foes.some((f) => !f.gone && f.y === c.y + dy && f.x >= c.x + dx && f.x < c.x + dx + 2)) news.push("wait");
        else { c.fx = c.x; c.fy = c.y; c.x += dx; c.y += dy; c.move = CART; c.went = d; c.at += 1; news.push("roll"); }
      }
    }
  }
  for (const b of p.boats) {
    if (b.move > 0) { b.move -= 1; if (b.move === 0) news.push("bump"); continue; }
    if (b.wait > 0) { b.wait -= 1; continue; }
    const c = b.go[b.at % b.go.length];
    if (c === ".") { b.wait = b.pace || BEAT; b.at += 1; continue; }
    const [dx, dy] = FACE[c];
    // Wait for whoever's in the way.
    if (p.boats.some((o) => o !== b && o.y === b.y + dy && o.x < b.x + dx + b.w && o.x + o.w > b.x + dx)) { b.wait = 6; continue; }
    b.fx = b.x; b.fy = b.y;
    b.x += dx; b.y += dy;
    b.move = b.pace || BEAT;
    b.at += 1;
    b.went = c;
  }
  return news;
}
export const BOAT = BEAT;
export const CART = 24;

// Every tile a boat covers on its way round, and how long it stops there.
export function berths(p, b) {
  const out = new Map();
  let [x, y] = [b.x, b.y];
  const call = (n) => { for (let i = 0; i < b.w; i += 1) { const k = y * p.w + x + i; out.set(k, [x + i, y, Math.max(n, out.has(k) ? out.get(k)[2] : 0)]); } };
  for (let i = 0; i < b.go.length * 2; i += 1) {
    const c = b.go[(b.at + i) % b.go.length];
    if (c === ".") { call(1); continue; }
    x += FACE[c][0];
    y += FACE[c][1];
    call(0);
  }
  return [...out.values()];
}

// Where the sun goes once it's through the hole: straight on, round any
// mirror, until it lands on something.
export function sunbeam(p) {
  if (!p.sun || !p.sun.beam) return { tiles: [], hit: false };
  const tiles = [];
  let { x, y, dir } = p.sun;
  const bend = { "/": { r: "u", u: "r", l: "d", d: "l" }, "\\": { r: "d", d: "r", l: "u", u: "l" } };
  tiles.push([x, y, dir]);
  for (let n = 0; n < 60; n += 1) {
    x += FACE[dir][0];
    y += FACE[dir][1];
    const o = thingAt(p, x, y);
    if (o && o.name === "mirror") { tiles.push([x, y, dir]); dir = bend[o.turn][dir]; continue; }
    if (o && (o.name === "eye")) { tiles.push([x, y, dir]); return { tiles, hit: true }; }
    if (["#", "o", "H", "G", "X", "b", "K"].includes(tileAt(p, x, y))) break;
    tiles.push([x, y, dir]);
  }
  return { tiles, hit: false };
}

// What the art calls each tile.
const KINDS = { "#": "edge", ".": "floor", ":": "path", ",": "hide", "~": "water", "=": "pier", w: "wet", D: "path", L: "floor", H: "house", o: "floor", b: "floor", X: "floor", "%": "floor", G: "floor", 1: "floor", 2: "floor", I: "edge", A: "floor", K: "floor", ";": "floor" };
// flood: how it looks with the tide all the way in.
export function kinds(p, flood = false) {
  return p.t.map((row, y) => [...row].map((c, x) => {
    if (c === "S") return "water";
    if (c === "X" && p.tide && p.tide.far.has(y * p.w + x)) return flood ? "water" : "wet";
    if (c === "~") return "water";
    if (p.wet && (c === "1" || c === "2")) return tileAt(p, x, y) === "=" ? "pier" : "water";
    // On the long beach only the sand the sea can lick is wet, so it's one band and not a bog.
    if (c === "w") return flood ? "water" : p.tide && p.tide.surf && (p.tide.far.get(y * p.w + x) || 0) > 1 ? "floor" : "wet";
    if (c === "I" && ["treetops", "arches"].includes(p.way)) return "floor";
    if (c === "%") return p.gone.includes(y * p.w + x) ? "hole" : "floor";
    if (c === "#" && (p.under || INSIDE.has(p.look) && p.look !== "spire" || p.look === "cellars" || p.look === "inside")) return "wall";
    return KINDS[c] || "floor";
  }));
}

// Indoors, what isn't doing anything goes: stubs of wall in the corners, ferns
// in the middle of the carpet, windows stood on the floor.
export function tidy(p) {
  if (!INSIDE.has(p.look) || p.tidied) return p;
  p.tidied = true;
  const seen = new Set(), inside = (x, y) => x > 0 && x < p.w - 1 && y > 1 && y < p.h - 1 && p.t[y][x] === "#";
  for (let y = 2; y < p.h - 1; y += 1) for (let x = 1; x < p.w - 1; x += 1) {
    if (seen.has(y * p.w + x) || !inside(x, y)) continue;
    const lump = [[x, y]]; seen.add(y * p.w + x);
    for (const [a, b] of lump) for (const [i, j] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (inside(i, j) && !seen.has(j * p.w + i)) { seen.add(j * p.w + i); lump.push([i, j]); }
    const near = lump.some(([a, b]) => { for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) if (inside(a + i, Math.max(0, Math.min(p.h - 1, b + j))) && !lump.some(([m, n]) => m === a + i && n === b + j)) return true; return false; });
    if (lump.length > 5 || near) continue;
    for (const [a, b] of lump) p.t[b][a] = ".";
    // Not if it leaves a gap only one square wide.
    const open = (i, j) => p.t[j] && !["#", "o", "X", undefined].includes(p.t[j][i]);
    if (!/^(temple|palace)/.test(p.look) && !["great", "temple"].includes(p.way) && lump.some(([a, b]) => ![[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([i, j]) => open(a + i, b + j) && open(a + i + 1, b + j) && open(a + i, b + j + 1) && open(a + i + 1, b + j + 1)))) for (const [a, b] of lump) { p.t[b][a] = "o"; (p.as = p.as || {})[b * p.w + a] = "bookcase"; } // then it's shelves
  }
  const c = p.start && p.start[0];
  p.t.forEach((r, y) => r.forEach((k, x) => { if (k === "," && (x === c || p.exits.some((e) => x >= e.x && x < e.x + (e.w || 1) && y < 4))) r[x] = "."; }));
  p.things = p.things.filter((o) => o.name !== "window" || o.view || o.yard);
  // A window you can look out of is in the wall, clear of the stairs.
  for (const o of p.things) if (o.name === "window") {
    const ok = (x) => x > 0 && x < p.w - 1 && p.exits.every((e) => x < e.x - 2 || x > e.x + (e.w || 1) + 1) && ".:".includes(p.t[o.y][x]) && !["#", "o"].includes((p.t[2] || [])[x]) && !p.things.some((q) => q !== o && q.y <= o.y + 1 && x >= q.x - 1 && x <= q.x + (q.w || 1));
    for (let d = 0; d < p.w; d += 1) { const x = [o.x + d, o.x - d].find(ok); if (x !== undefined) { o.x = x; break; } }
  }
  return p;
}
// Down both sides of a hall, turn and turn about: a tall window, a knight.
// A row counts if there's nothing on it at either side.
export function dress(p) {
  if (!INSIDE.has(p.look) || p.panes) return p;
  const temple = p.look.startsWith("temple");
  const free = (y) => y > 2 && y < p.h - 1 && [1, p.w - 2].every((x) => ".:,".includes(p.t[y][x]) && ".:,".includes(p.t[y][x === 1 ? 2 : x - 1]) && !p.foes.some((f) => f.home[0] === x && Math.abs(f.home[1] - y) < 1))
    && !p.things.some((o) => (o.x <= 1 || o.x + (o.w || 1) >= p.w - 1) && y >= o.y - 1 && y <= o.y + (o.h || 1) + 1) && !Object.values(p.links).some((l) => Math.abs(l.y - y) < 3) && !p.people.some((o) => (o.x <= 1 || o.x >= p.w - 2) && Math.abs(o.y - y) < 2);
  // Never where it'd leave you one square to squeeze by, or stand on somebody.
  const roomy = (y) => [1, p.w - 2].every((x) => { const d = x === 1 ? 1 : -1; for (let j = -2; j <= 2; j += 1) for (let i = 0; i < 4; i += 1) if ((i || Math.abs(j) < 2) && !".:,DKI".includes((p.t[y + j] || [])[x + i * d] || "K")) return false; return !p.foes.some((f) => Math.abs(f.home[0] - x) < 3 && Math.abs(f.home[1] - y) < 4); });
  p.panes = [];
  let last = 0, pane = true;
  for (let y = 3; y < p.h - 1; y += 1) {
    if (y - last < 3 || !free(y)) continue;
    if (pane) p.panes.push(y);
    else if (!temple && roomy(y)) { for (const x of [1, p.w - 2]) { p.things.push({ name: p.look === "palace" ? "knight" : "armour", x, y, w: 1, h: 1 }); p.t[y][x] = "X"; } } else continue;
    pane = !pane || temple;
    last = y;
  }
  return p;
}
// Ferns are for hiding in, so where there's nobody to hide from they go too.
export function bare(p) {
  if (INSIDE.has(p.look) && !p.foes.length) p.t.forEach((r) => r.forEach((k, x) => { if (k === ",") r[x] = "."; }));
}
