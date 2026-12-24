/* The two dens in the castle, against the clock: how often a road has one,
   and whether there's a way to the chest and back that she never sees.
   node tools/dawnspire-rooms/dens.mjs [seeds] */
import * as Road from "../../assets/js/game/road.js?v=k3";
import * as C from "../../assets/js/game/castle.js?v=k3";
import * as Run from "../../assets/js/game/run.js?v=k3";

const WALK = 11, STEPS = 500, seeds = Number(process.argv[2] || 60), done = new Map(), count = {};
for (let k = 0; k < seeds; k += 1) {
  const run = Run.beginRun({ seed: `d${k}`, mode: "normal", who: "her", bag: "candle", level: 20 });
  const road = Road.plan(run), leg = road.legs.find((l) => l.step === 4), stop = road.rows.flat().find((s) => s.den);
  const c = (count[leg.area] ||= { roads: 0, asked: 0, got: 0 });
  c.roads += 1; if (!stop) continue; c.asked += 1;
  const r = Road.room(run, road, stop), p = r.floors.side;
  if (!p || !p.den) { console.log(`no room for it: ${stop.name} (${stop.way}${stop.map}) on d${k}`); continue; }
  c.got += 1;
  const key = `${stop.den} ${stop.plan}, off to the ${stop.side}, starts ${p.foes[0].round[3]}`;
  if (done.has(key)) continue;
  const seen = [];
  for (let t = 0; t < STEPS; t += 1) { const s = new Set(); for (let i = 0; i < WALK; i += 1) { for (const f of p.foes) { C.stepFoe(p, f, [-9, -9, 0]); for (const [x, y] of C.seenBy(p, f, 0)) s.add(y * p.w + x); } } seen.push(s); }
  const free = (x, y) => p.t[y] && p.t[y][x] !== undefined && !C.solid(p, x, y) && !C.foeAt(p, x, y);
  const go = (from, t0, goal) => {
    let edge = new Set([from[1] * p.w + from[0]]);
    for (let t = t0; t < STEPS - 1; t += 1) {
      for (const q of edge) if (goal(q % p.w, Math.floor(q / p.w))) return [t, [q % p.w, Math.floor(q / p.w)]];
      const next = new Set();
      for (const q of edge) for (const [a, b] of [[0, 0], [0, -1], [1, 0], [-1, 0], [0, 1]]) { const [x, y] = [(q % p.w) + a, Math.floor(q / p.w) + b], n = y * p.w + x; if (!next.has(n) && free(x, y) && !seen[t].has(n) && !seen[t + 1].has(n)) next.add(n); }
      if (!next.size) return null;
      edge = next;
    }
    return null;
  };
  const chest = p.things.find((o) => o.vault), b = p.foes[0], by = (o) => (x, y) => Math.abs(x - o.x) + Math.abs(y - o.y) === 1;
  const out = (l) => (x, y) => Math.abs(x - l.x) === 1 && Math.abs(y - l.y) <= 1;
  const s = (a) => (a ? `${((a[0] * WALK) / 60).toFixed(0)} s` : "NO WAY");
  // She holds still while the lid's up. Any time you like to set off, as long as you get back.
  let one = null, two = null; for (let t = 0; t < 120 && !two; t += 2) { one = go(p.start, t, by(chest)); two = one && go(one[1], one[0] + 1, out(p.links.m)); }
  const her = go(p.start, 0, by(b));
  // Somebody in a hurry who just walks there, by the shortest way, and doesn't look.
  const way = C.route(p, p.start, [chest.x, chest.y], { near: true, foes: false }) || []; let lucky = 0; for (let t0 = 0; t0 < 200; t0 += 5) if (way.every(([x, y], i) => !seen[t0 + i].has(y * p.w + x))) lucky += 1;
  let late = 0; for (let t = 0; t < 60; t += 4) { const a = go(p.start, t, by(chest)); if (a && go(a[1], a[0] + 1, out(p.links.m))) late += 1; }
  done.set(key, `chest ${s(one)}, out ${s(two)}. Up behind her ${s(her)}. ${late} of 15 starts work, there and back. In a hurry, unseen ${Math.round((lucky / 40) * 100)}%.`);
}
for (const [a, c] of Object.entries(count)) console.log(`${a}: ${c.roads} roads, ${c.asked} with a den, ${c.got} where it fits`);
for (const [k, w] of [...done].sort()) console.log(`${k}: ${w}`);
