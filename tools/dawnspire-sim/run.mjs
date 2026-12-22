// node tools/dawnspire-sim/run.mjs [bot] [mode] [runs] [first seed] [hunt]
import { journey } from "./journey.mjs";
const [bot = "sensible", mode = "normal", runs = "200", first = "0", hunt] = process.argv.slice(2);
const all = [];
const t = Date.now();
for (let i = 0; i < Number(runs); i += 1) all.push(journey(`seed${Number(first) + i}`, { bot, mode, salt: Number(process.env.SALT || 0), hunt: !!hunt }));
if (process.env.OUT) (await import("node:fs")).writeFileSync(process.env.OUT, all.map((r) => JSON.stringify(r)).join("\n") + "\n");
const pc = (n) => `${Math.round((100 * n) / all.length)}%`;
const by = (f) => Object.entries(all.reduce((o, r) => { const k = f(r); if (k !== null) o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, n]) => `${k} ${n}`).join(", ");
console.log(`${bot} ${mode}: won ${pc(all.filter((r) => r.won).length)} of ${all.length}, caught ${pc(all.filter((r) => r.caught).length)}, ${((Date.now() - t) / all.length).toFixed(0)}ms a run${all.some((r) => r.trail.at(-1).stuck) ? `, STUCK ${all.filter((r) => r.trail.at(-1).stuck).length}` : ""}`);
const bags = {};
for (const r of all) { const b = (bags[r.bag] ||= [0, 0]); b[0] += r.won; b[1] += 1; }
console.log(`  bags: ${Object.entries(bags).map(([k, [w, n]]) => `${k} ${Math.round((100 * w) / n)}`).join(", ")}`);
console.log(`  ends at stop: ${by((r) => (r.won ? null : r.stop))}\n  to: ${by((r) => (r.won ? null : r.foe))}`);
const past = [1, 2, 3, 4, 5].map((s) => `${s} ${Math.round((100 * all.filter((r) => r.won || r.stop > s).length) / all.length)}`);
console.log(`  gets past stop: ${past.join(", ")}`);
