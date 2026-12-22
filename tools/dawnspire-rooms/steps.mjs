/* Does the walking match the picture? For every room of every seed:
   how much ground is drawn under each square you can stand on, whether
   every way is two squares wide, and whether open ground is open.
     node tools/dawnspire-rooms/steps.mjs [seeds] [from] [all] */
const noop = () => {};
globalThis.document ||= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => noop, set: () => true }) }), addEventListener: noop };
globalThis.Image ||= class {};
const at = "../../assets/js/game/";
const [Road, C, { MapView }, { paintGround }, { dealRun }] = await Promise.all(["road", "castle", "mapview", "ground", "run"].map((f) => import(`${at}${f}.js?v=k3`)));
const T = 16;
const EDGE = 0.25; // the most of a square that may be drawn as something else
const END = new Set(["chest", "hum-chest", "lever", "torch-stand", "mirror", "eye", "candle", "brazier", "nest"]);

export function look(p, { paint = true } = {}) {
  const out = { edge: [], thin: [], open: [], cut: [], n: 0 };
  p.opened = true; // every gate's going to be, sooner or later
  const go = C.reachable(p, p.start);
  for (const e of p.exits) for (let i = 0; i < (e.w || 1); i += 1) go.set(e.y * p.w + e.x + i, 0);
  for (const l of Object.values(p.links)) go.set(l.y * p.w + l.x, 0);
  const stand = (x, y) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? false : go.has(y * p.w + x) || !!C.personAt(p, x, y) || !!C.beastAt(p, x, y) || !!C.boatAt(p, x, y));
  out.n = go.size;
  // ---- the ground under each square
  const rm = paint && MapView.prototype.lay.call({}, p, false, "");
  const m = paint && paintGround({ w: rm.w, h: rm.h, area: rm.look, seed: rm.seed, grid: rm.kinds, probe: 1 });
  const [PX, PY] = paint ? [(rm.w - p.w) / 2, (rm.h - p.h) / 2] : [0, 0];
  const drawn = (i, j) => { if (!paint) return 0; let k = 0; for (let b = 0; b < T; b += 1) for (let a = 0; a < T; a += 1) if (m.mask[((j + PY) * T + b) * m.W + (i + PX) * T + a]) k += 1; return k / 256; };
  for (let y = 1; y < p.h - 1; y += 1) for (let x = 0; x < p.w; x += 1) {
    const k = p.t[y][x];
    if (go.has(y * p.w + x)) { if (!["I", "L", "~", "=", "D"].includes(k) && !(k === "w" && p.tide && !p.tide.surf)) { const a = drawn(x, y); if (a > EDGE) out.edge.push([x, y, k, +a.toFixed(2)]); } } else if (p.look !== "inside" && !["o", "b", "~", "S", "X", "H", "K", "G", "1", "2", "A", "L"].includes(k) && y > 0 && !C.thingAt(p, x, y) && !C.personAt(p, x, y) && drawn(x, y) < 0.35) out.open.push([x, y, k]);
  }
  // ---- two wide: every square's part of a block of four, and all the blocks hold on to each other
  const block = (x, y) => stand(x, y) && stand(x + 1, y) && stand(x, y + 1) && stand(x + 1, y + 1);
  const of = (x, y) => [[x, y], [x - 1, y], [x, y - 1], [x - 1, y - 1]].filter(([a, b]) => block(a, b));
  const seen = new Set();
  const edge = of(...p.start).slice(0, 1);
  for (const [a, b] of edge) seen.add(b * p.w + a);
  while (edge.length) { const [a, b] = edge.pop(); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (b + d) * p.w + a + c; if (!seen.has(k) && a + c >= 0 && block(a + c, b + d)) { seen.add(k); edge.push([a + c, b + d]); } } }
  const wide = (x, y) => of(x, y).some(([a, b]) => seen.has(b * p.w + a));
  const near = (x, y) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => { const o = C.thingAt(p, x + a, y + b); return (o && END.has(o.name)) || C.linkAt(p, x + a, y + b) || C.exitAt(p, x + a, y + b) || C.personAt(p, x + a, y + b); });
  for (const k of go.keys()) { const [x, y] = [k % p.w, Math.floor(k / p.w)]; if (wide(x, y) || C.exitAt(p, x, y) || C.linkAt(p, x, y)) continue; if (near(x, y)) continue; out.thin.push([x, y, p.t[y][x]]); }
  for (const e of p.exits) if (!e.wrong && !wide(e.x, e.y + 1)) out.cut.push([e.x, e.y]);
  p.opened = false;
  return out;
}

if (typeof process !== "undefined" && process.argv[1].endsWith("steps.mjs")) {
  const [many, from, all] = [Number(process.argv[2]) || 40, Number(process.argv[3]) || 0, process.argv[4]];
  const by = new Map();
  let rooms = 0;
  for (let i = from; i < from + many; i += 1) {
    const seed = `s${i}`;
    const run = { seed, road: dealRun(seed, "normal") };
    const road = Road.plan(run);
    for (const stop of road.rows.flat()) {
      const { floors } = Road.room(run, road, stop);
      for (const [n, p] of Object.entries(floors)) {
        rooms += 1;
        const r = look(p);
        const key = `${stop.area} ${stop.type} ${stop.way || ""}${stop.type === "danger" ? stop.map : stop.boss || ""}/${n}`;
        const o = by.get(key) || { rooms: 0, edge: 0, thin: 0, open: 0, cut: 0, eg: {} };
        o.rooms += 1;
        for (const k of ["edge", "thin", "open", "cut"]) { o[k] += r[k].length; if (r[k].length && !o.eg[k]) o.eg[k] = `${seed}: ${r[k].slice(0, 5).map((q) => q.join(",")).join(" ")}`; }
        by.set(key, o);
      }
    }
  }
  const sum = { edge: 0, thin: 0, open: 0, cut: 0 };
  for (const [k, o] of [...by].sort()) { for (const q in sum) sum[q] += o[q]; if (all || o.edge + o.thin + o.open + o.cut) console.log(`${k} (${o.rooms})  edge ${o.edge}  thin ${o.thin}  open ${o.open}  cut ${o.cut}   ${Object.entries(o.eg).map(([a, b]) => `${a} ${b}`).join(" | ")}`); }
  console.log(`${rooms} rooms: ${sum.edge} squares on an edge, ${sum.thin} one wide, ${sum.open} open but shut, ${sum.cut} ways out you can't get to two wide`);
}
