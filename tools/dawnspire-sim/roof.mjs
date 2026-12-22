// The last five turns, both ways, for everybody who gets that far.
// node tools/dawnspire-sim/roof.mjs [bot] [mode] [runs]
import { journey } from "./journey.mjs";
const [bot = "sensible", mode = "normal", runs = "600"] = process.argv.slice(2);
for (const hunt of [false, true]) for (const lamps of [0, 2, 3]) {
  const o = { got: 0, won: 0, driven: 0, killed: 0 };
  for (let i = 0; i < Number(runs); i += 1) { const r = journey(`roof${i}`, { bot, mode, hunt, lamps }); if (r.stop < 6) continue; o.got += 1; o.won += r.won; o.driven += r.ending === "driven"; if (r.ending === "driven" && r.trail.at(-1).turns <= 5) o.killed += 1; }
  console.log(`${bot} ${mode} ${hunt ? "hits him" : "leaves him be"}, ${lamps} towns: lasts ${Math.round((100 * o.won) / o.got)}% of ${o.got}${hunt ? `, ends driven off ${Math.round((100 * o.driven) / o.got)}%, beaten outright ${Math.round((100 * o.killed) / o.got)}%` : ""}`);
}
