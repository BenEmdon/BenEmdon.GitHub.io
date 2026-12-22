/*
  The first stretch, really walked, with real fights. The map's own test
  walker (tools/dawnspire-rooms/walk.mjs) does the walking. One of our
  players fights whoever sees it, picks the prizes and spends the coins.
  Health, cards and coins carry over from room to room, as in the game.
  Whoever gets to the end plays the rest of the road in the simulator.

    node tools/dawnspire-sim/stretch.mjs [bot] [mode] [runs] [first]
*/
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../../", import.meta.url);
const G = new URL("assets/js/game/", root).href;
const V = fs.readFileSync(new URL("assets/js/game/play.js", root), "utf8").match(/\?v=(\w+)/)[1];
let code = fs.readFileSync(new URL("tools/dawnspire-rooms/walk.mjs", root), "utf8");
const swap = (a, b) => { if (!code.includes(a)) throw new Error(`the walker has changed: ${a}`); code = code.replace(a, b); };
swap('const at = "../../assets/js/game/";', `const at = "${G}";`);
code = code.replace(/\?v=k\d+/g, `?v=${V}`);
swap('g.fightWith = async () => { out.fights += 1; return { result: "won" }; };', "");
swap("g.away = async () => null;", "");
swap('g.run.w.flags.bag = "candle";', "globalThis.ours(g, out);");
swap("export async function walk(seed, { most = 400000, log = null } = {}) {", 'export async function walk(seed, { most = 400000, log = null, mode = "normal" } = {}) {');
swap('mode: "normal", seed', "mode, seed");
code = code.slice(0, code.indexOf("const arg = process.argv[2]"));
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "walk-")), "walk.mjs");
fs.writeFileSync(file, code);
const { walk } = await import(pathToFileURL(file).href);
const { K, R, Fight, mulberry32, hash } = await import("./bots.mjs");
const { hands, journey } = await import("./journey.mjs");
const L = await import(`${G}loot.js?v=${V}`);

const [bot = "sensible", mode = "normal", runs = "40", first = "0"] = process.argv.slice(2);
const all = [];
let now = null;

globalThis.ours = (g, out) => {
  const { seed } = g.run;
  const rng = mulberry32(hash(`${seed}/choices/map`));
  const bag = R.bagsFor(seed)[hash(`${seed}/bag`) % 3];
  const w = g.run.w;
  const run = R.beginRun({ seed, mode, who: "her", bag });
  run.w = w;
  g.run = run;
  w.flags.bag = bag;
  const st = (name) => L.stream(run, name);
  const me = hands({ run, mode, bot, rng, st, season: L.season(run), put: (c) => L.put(run, c) });
  now = { seed, bag, run, fights: [], chests: 0, met: 0 };
  const cards = (name, n = 3, bonus = 0, skip = true) => me.take(L.cards(run, name, n, bonus), skip);
  cards("home");
  g.fightWith = async ({ foes, how, boss, gift, name }) => {
    out.fights += 1;
    const h0 = run.hp;
    const won = me.fight(foes, { behind: "ambush", ambush: "lurk" }[how] || "seen", `fight${name}`);
    now.fights.push({ stop: run.step, foes, how, lost: h0 - run.hp, won });
    if (!won) { now.by = foes.join("+"); run.hp = 0; return { result: "lost" }; }
    const n = foes.length;
    if (boss) {
      L.earn(run, L.PAY.boss(run.step));
      L.heal(run, run.max * R.MODES[mode].heal);
      if (run.step === 1) L.put(run, L.corners(run, `corner${name}`)[0]); else cards(`spoils${name}`, 3, 0.32);
      me.keep(st(`bosskeep${name}`), 2, 3);
      now.after = { ...now.after, [run.step]: run.hp / run.max };
      return { result: "won" };
    }
    L.earn(run, L.PAY.room(run.step, n));
    if (gift === "coins") L.earn(run, L.PAY.coins(run.step));
    if (gift === "heart") { run.max += L.PAY.heartMax; L.heal(run, L.PAY.heart(n)); }
    if (!gift || gift === "cards") cards(`cards${name}`, 3, 0.05 * n);
    if (gift === "anvil") me.better();
    if (gift === "keep") me.keep(st(`keep${name}`), 1, 3);
    if (gift === "purge") me.purge();
    return { result: "won" };
  };
  const { gives } = g;
  let what = "";
  g.gives = function s(a, name) { what = a; now.chests += 1; return gives.call(g, a, name); };
  g.away = async (fn) => {
    const t = String(fn);
    const name = `away${now.chests}.${run.step}.${run.deck.length}`;
    if (/\.offer\(/.test(t)) cards(name, 3, what === "rare" ? 0.35 : 0);
    else if (/\.keep\(/.test(t)) me.keep(st(name), what === "wear" ? 2 : 1, 3);
    else if (/\.post\(/.test(t)) me.purge();
    return null;
  };
  // The first time in a town, spend some money.
  const been = new Set();
  const { meet } = g;
  g.meet = function s(o) {
    const { stop } = g;
    if (stop.type === "town" && !been.has(stop.id)) {
      been.add(stop.id);
      if (stop.area === "seaside") for (let i = 0; i < 2; i += 1) if (me.pay(L.PRICE.card)) cards(`shop${stop.id}${i}`, 5, 0.12);
      if (stop.area === "forest") for (let i = 0; i < 2; i += 1) if (me.pay(L.PRICE.better)) me.better();
      if (stop.area === "field" && run.hp < run.max * 0.65 && me.pay(L.PRICE.bed)) me.heal(run.max * 0.5);
      if (me.cursed() && me.who.thinks && me.pay(L.PRICE.post)) me.purge();
      if (run.coins > 70 && me.pay(L.PRICE.oil)) run.lamps.push(stop.area);
    }
    return meet.call(g, o);
  };
};

for (let i = Number(first); i < Number(first) + Number(runs); i += 1) {
  const o = await walk(`w${i}`, { mode });
  const r = now;
  const last = Math.max(0, ...Object.keys(r.after || {}).map(Number));
  r.through = !!o.done && r.run.hp > 0 && last >= 2;
  const alive = r.run.hp > 0;
  r.odd = o.err ? String(o.err.message).split("\n")[0] : !o.done && alive ? o.stuck[0] || "?" : alive && !r.through ? `stopped after ${last}` : "";
  r.left = r.run.hp / r.run.max; r.caught = !!r.run.caught; r.size = r.run.deck.length;
  r.water = o.swims; r.bites = o.bites;
  if (r.through) r.won = journey(r.seed, { bot, mode, bag: r.bag, from: { run: r.run, stop: last + 1 } }).won;
  // The same seed and bag, all in the simulator.
  const j = journey(r.seed, { bot, mode, bag: r.bag });
  r.simThrough = j.stop > 2; r.simWon = j.won; r.simFights = j.trail.filter((t) => t.stop <= 2).length;
  all.push(r);
}
const pc = (f, l = all) => `${Math.round((100 * l.filter(f).length) / Math.max(1, l.length))}%`;
const av = (f, l = all) => (l.reduce((n, r) => n + f(r), 0) / Math.max(1, l.length)).toFixed(1);
const ok = all.filter((r) => !r.odd);
const end = ok.filter((r) => r.through);
console.log(JSON.stringify({ bot, mode, runs: all.length, odd: all.length - ok.length, walked: { throughTheStretch: pc((r) => r.through, ok), wonItAll: pc((r) => r.won, ok), fights: av((r) => r.fights.length, end), seen: pc((f) => f.how === "seen", ok.flatMap((r) => r.fights)), chests: av((r) => r.chests, end), hpAtTheEnd: av((r) => 100 * r.left, end), deck: av((r) => r.size, end), swims: av((r) => r.water, end), caught: pc((r) => r.caught, ok) }, simulated: { throughTheStretch: pc((r) => r.simThrough, ok), wonItAll: pc((r) => r.simWon, ok), fights: av((r) => r.simFights, ok.filter((r) => r.simThrough)) } }));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(all.map((r) => ({ seed: r.seed, bag: r.bag, through: r.through, won: r.won, odd: r.odd, by: r.by, simThrough: r.simThrough, simWon: r.simWon, fights: r.fights }))));
const why = {}; all.filter((r) => r.odd).forEach((r) => { (why[r.odd] ||= []).push(r.seed); }); for (const [k, v] of Object.entries(why)) console.log(`  ${k} [${v.slice(0, 4)}]${v.length}`);
process.exit(0);
