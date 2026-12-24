/* The Wardens' rooms against the clock: is there a way to the chest and out
   again that nobody sees, how long does it take, and how much waiting's in it?
   node tools/dawnspire-rooms/sneak.mjs [seeds] */
import * as Road from "../../assets/js/game/road.js?v=k3";
import * as C from "../../assets/js/game/castle.js?v=k3";
import * as Run from "../../assets/js/game/run.js?v=k3";

const WALK = 11, STEPS = 700;
const done = new Map();
for (let k = 0; k < Number(process.argv[2] || 60); k += 1) {
  const run = Run.beginRun({ seed: `v${k}`, mode: "normal", who: "her", bag: "candle", level: 20 });
  const road = Road.plan(run), stop = road.rows.flat().find((s) => s.temple && s.look === "temple-wardens");
  for (const less of [0, -2]) {
    const key = `${stop.name}${stop.flip ? " flipped" : ""}, torch ${less ? "out" : "away"}`;
    const p = Road.room(run, road, stop).floors.main;
    // What's looked at, a step at a time.
    const seen = [];
    for (let t = 0; t < STEPS; t += 1) { const s = new Set(); for (let i = 0; i < WALK; i += 1) { for (const f of p.foes) { C.stepFoe(p, f, [-9, -9, 0]); for (const [x, y] of C.seenBy(p, f, less)) s.add(y * p.w + x); } } seen.push(s); }
    const free = (x, y) => p.t[y] && p.t[y][x] !== undefined && !C.solid(p, x, y) && !C.foeAt(p, x, y) && !p.things.some((o) => !o.flat && x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1));
    const go = (from, t0, goal) => {
      let edge = new Map([[from[1] * p.w + from[0], 0]]);
      for (let t = t0; t < STEPS - 1; t += 1) {
        for (const [q] of edge) if (goal(q % p.w, Math.floor(q / p.w))) return [t, [q % p.w, Math.floor(q / p.w)]];
        const next = new Map();
        for (const [q] of edge) for (const [a, b] of [[0, 0], [0, -1], [1, 0], [-1, 0], [0, 1]]) { const [x, y] = [(q % p.w) + a, Math.floor(q / p.w) + b], n = y * p.w + x; if (!next.has(n) && (C.exitAt(p, x, y) || free(x, y)) && !seen[t].has(n) && !seen[t + 1].has(n)) next.set(n, 1); }
        if (!next.size) return null;
        edge = next;
      }
      return null;
    };
    const chest = p.things.find((o) => o.vault), near = (x, y) => Math.abs(x - chest.x) + Math.abs(y - chest.y) === 1, out = (x, y) => !!C.exitAt(p, x, y);
    const a = go(p.start, 0, near), b = a && go(a[1], a[0] + 5, out), only = go(p.start, 0, out);
    // How many moments you could set off and still make it.
    let late = 0; for (let t = 0; t < 60; t += 4) if (go(p.start, t, near)) late += 1;
    // Somebody in a hurry, straight up the middle: how often do they get away with it?
    let lucky = 0; for (let t0 = 0; t0 < 200; t0 += 5) { let ok = true; for (let y = p.start[1], t = t0; y > 1 && ok; y -= 1, t += 1) if (seen[t].has(y * p.w + p.start[0]) && free(p.start[0], y)) ok = false; if (ok) lucky += 1; }
    const s = (r) => (r ? `${((r[0] * WALK) / 60).toFixed(0)} s` : "NO WAY");
    const word = `${p.foes.length} of them. To the chest ${s(a)}, then out by ${s(b)}. Straight out ${s(only)}. ${late} of 15 starts work. In a hurry, unseen ${Math.round((lucky / 40) * 100)}% of the time.`;
    if (!done.has(key)) done.set(key, word);
  }
}
for (const [k, w] of [...done].sort()) console.log(`${k}: ${w}`);
