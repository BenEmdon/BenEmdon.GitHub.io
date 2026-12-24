// One boss against another: the same runs, with the same boss at the end of every area, first three areas only.
// node tools/dawnspire-sim/duel.mjs asker,mill,tangle [runs] [first] [bot]
process.env.SNEAK ??= "0.4"; process.env.LEVEL ??= "20";
const { journey } = await import("./journey.mjs");
const [who, runs = "100", first = "0", bot = "knowing"] = process.argv.slice(2);
for (const only of who.split(",")) {
  const by = [[], [], []];
  for (let i = Number(first); i < Number(first) + Number(runs); i += 1) for (const t of journey(`duel${i}`, { only, bot }).trail) if (t.foes === only && t.stop < 4) by[t.stop - 1].push(t);
  const av = (l, f) => l.reduce((n, x) => n + f(x), 0) / Math.max(1, l.length);
  console.log(only.padEnd(12), by.map((l) => { const w = l.filter((t) => t.won); return `${String(Math.round(100 * w.length / Math.max(1, l.length))).padStart(3)}% -${String(Math.round(av(w, (t) => t.lost))).padStart(2)} HP ${av(l, (t) => t.turns).toFixed(1)} turns`; }).join(" | "));
}
