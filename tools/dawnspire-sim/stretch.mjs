/*
  Whole runs, really walked, with real fights. The map's own test walker
  (tools/dawnspire-rooms/walk.mjs) does the walking. One of our players
  picks the bag and the prizes, talks to people, spends the coins and
  fights whoever sees it. It never sneaks, so it does worse than a person.

    node tools/dawnspire-sim/stretch.mjs [bot] [mode] [runs] [first]
    SNEAK=0.4   how often it gets behind somebody after all
    TRIES=21    can every seed be beaten? Go at each until it's won
    OUT=file    every fight of every run
    LEVEL=1     somebody's first run. 20 is everything unlocked
*/
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

process.env.SNEAK ??= "0"; // the walked player and the simulated one sneak as often as each other
process.env.LEVEL ??= "20";
const root = new URL("../../", import.meta.url);
const G = new URL("assets/js/game/", root).href;
const V = fs.readFileSync(new URL("assets/js/game/play.js", root), "utf8").match(/\?v=(\w+)/)[1];
let code = fs.readFileSync(new URL("tools/dawnspire-rooms/walk.mjs", root), "utf8");
const swap = (a, b) => { if (!code.includes(a)) throw new Error(`the walker has changed: ${a}`); code = code.replace(a, b); };
swap('const at = "../../assets/js/game/";', `const at = "${G}";`);
code = code.replace(/\?v=k\d+/g, `?v=${V}`);
swap("const off = g.begin({", "globalThis.ours(g, out);\n  const off = g.begin({"); // ours go on last, over the walker's own
swap('mode: "normal", seed', 'mode: globalThis.hard, seed');
code = code.slice(0, code.indexOf("const arg = process.argv[2]"));
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "walk-")), "walk.mjs");
fs.writeFileSync(file, code);
const { walk } = await import(pathToFileURL(file).href);
const { K, R, mulberry32, hash } = await import("./bots.mjs");
const { hands, journey, meets } = await import("./journey.mjs");
const L = await import(`${G}loot.js?v=${V}`);

const [bot = "knowing", mode = "normal", runs = "40", first = "0"] = process.argv.slice(2);
const SNEAK = Number(process.env.SNEAK);
globalThis.hard = mode;
let now = null;
let salt = 0; // what you do differently about the same seed

globalThis.ours = (g, out) => {
  now = { fights: [], chests: 0, met: 0, won: false };
  g.past.level = Number(process.env.LEVEL); // 1 is somebody's first morning, 20 has everything
  let [run, me, rng, st, all] = [];
  const got = (k) => { run.got = { ...run.got, [k]: ((run.got || {})[k] || 0) + 1 }; };
  const cards = (name, n = 3, bonus = 0, least = 1) => me.take(L.cards(run, name, n, bonus, least));
  g.bagWith = (seed) => { now.seed = seed; now.bag = R.bagsFor(seed)[(hash(`${seed}/bag`) + salt) % 3]; return now.bag; };
  g.offerWith = (r) => {
    run = r; now.run = run; now.level = r.level;
    rng = mulberry32(hash(`${run.seed}/choices/map${salt || ""}`));
    st = (name) => L.stream(run, name);
    me = hands({ run, mode, bot, rng, st, put: (c) => L.put(run, c), wild: salt > 2 ? 2 : 0 });
    all = { run, rng, st, me };
    cards("home");
    return null;
  };
  g.fightWith = async ({ foes, how, boss, gift, hard, name, sky, area }) => {
    out.fights += 1;
    const h0 = run.hp;
    const last = area === "homeward";
    const way = { behind: "ambush", ambush: "lurk", seen: boss ? "seen" : "lurk" }[how] || "seen";
    const began = !boss && rng() < SNEAK ? "ambush" : way;
    const won = me.fight(foes, began, `fight${name}`, { hard, sky, last });
    const rare = run.deck.reduce((n, c) => n + K.CARDS[c.id].rare, 0) / run.deck.length;
    now.fights.push({ stop: last ? 6 : run.step, foes, how, began, room: g.stop && g.stop.name, boss: !!boss, lost: h0 - run.hp, won, was: h0 / run.max, deck: run.deck.length, rare, ups: run.deck.reduce((n, c) => n + (c.up || 0), 0), keeps: run.keeps.length, coins: run.coins, turns: me.trail.at(-1).turns });
    if (!won) { now.by = foes.join("+"); run.hp = 0; return { result: "lost" }; }
    if (last) { now.won = true; return { result: "won" }; }
    const n = foes.length;
    const s = run.step;
    if (boss) {
      now.past = s;
      L.earn(run, L.PAY.boss(s));
      L.heal(run, run.max * R.MODES[mode].heal);
      if (s === 1) cards(`spoils${name}`, 3, 0, 2);
      if (s === 2) L.put(run, L.corners(run, `corner${name}`)[0]);
      if (s > 2 && s < R.LAST) { cards(`spoils${name}`, 3, 0.32, 2); got("boss"); me.keep(st(`bosskeep${name}`), 2, 3); }
      return { result: "won" };
    }
    L.earn(run, L.PAY.room(s, n));
    if (gift === "coins") L.earn(run, L.PAY.coins(s));
    if (gift === "heart") { run.max += L.PAY.heartMax; L.heal(run, L.PAY.heart(n)); }
    if (!gift || gift === "cards" || (gift === "keep" && !hard)) cards(`cards${name}`, 3, 0.05 * n);
    if (gift === "anvil") me.better();
    if (hard) { got("room"); me.keep(st(`keep${name}`), 1, 3); }
    return { result: "won" };
  };
  g.eventWith = async (r, e, { name }) => {
    out.events += 1; now.met += 1;
    if (/^fire/.test(name)) return me.pay(-e.choices[0].does[0].coins) ? 0 : 1; // always worth the wood
    return meets(all, e.choices, `event${name}`);
  };
  g.shopWith = async (r, { name }) => {
    out.shops += 1;
    const post = () => { if (me.pay(L.postPrice(run))) { me.purge(); run.posted = (run.posted || 0) + 1; } };
    if (me.who.thinks && run.deck.some(K.bad)) post();
    const tier = me.who.thinks ? (run.coins >= L.PRICE.special ? 2 : run.coins >= L.PRICE.keep ? 1 : 0) : 0;
    if (tier && me.pay(L.PRICE[tier > 1 ? "special" : "keep"])) { got("shop"); me.keep(st(`shopkeep${name}`), tier, 1); }
    if (me.who.thinks && run.coins > L.postPrice(run) + 15) post();
    if (me.pay(L.PRICE.card + 10)) cards(`shop${name}`, 4, 0.12);
  };
  g.away = async (fn) => {
    const t = String(fn);
    if (/eventWith|shopWith|bagWith|offerWith/.test(t)) return fn();
    if (/\.chest\(/.test(t)) { now.chests += 1; cards(`chest${now.chests}.${run.step}`); }
    return null;
  };
};

if (process.env.TRIES) {
  const took = [];
  const never = [];
  const ends = {}; // who stopped it, for the roads nobody's won
  for (let i = Number(first); i < Number(first) + Number(runs); i += 1) {
    let won = false;
    for (salt = 0; salt < Number(process.env.TRIES) && !won; salt += 1) { await walk(`w${i}`); won = now.won; if (!won) { const o = (ends[`w${i}`] ||= {}); const k = `${now.fights.at(-1)?.stop} ${now.by || "?"}`; o[k] = (o[k] || 0) + 1; } }
    if (won) took.push(salt); else never.push(`w${i}`);
  }
  took.sort((a, b) => a - b);
  console.log(JSON.stringify({ beaten: took.length, first: took.filter((k) => k === 1).length, middle: took[took.length >> 1], most: took.at(-1), never, ends: Object.fromEntries(never.map((w) => [w, Object.entries(ends[w]).sort((a, b) => b[1] - a[1]).slice(0, 6)])) }));
  process.exit(0);
}

const all = [];
for (let i = Number(first); i < Number(first) + Number(runs); i += 1) {
  const o = await walk(`w${i}`);
  const r = now;
  r.odd = o.err ? String(o.err.message).split("\n")[0] : r.won || r.by || r.run.hp <= 0 ? "" : o.stuck[0] || `stopped after ${r.past}`;
  r.minutes = o.ticks / 3600; r.caught = !!r.run.caught;
  const j = journey(r.seed, { bot, mode, bag: r.bag }); // the same seed and bag, all in the simulator
  r.sim = j.won ? 6 : j.stop - 1; r.simWon = j.won;
  all.push(r);
}
const pc = (f, l = all) => `${Math.round((100 * l.filter(f).length) / Math.max(1, l.length))}%`;
const ok = all.filter((r) => !r.odd);
console.log(JSON.stringify({ bot, mode, runs: all.length, odd: all.length - ok.length, walked: { won: pc((r) => r.won, ok), past: [1, 2, 3, 4, 5].map((n) => pc((r) => (r.past || 0) >= n, ok)).join(" ") }, simulated: { won: pc((r) => r.simWon, ok), past: [1, 2, 3, 4, 5].map((n) => pc((r) => r.sim >= n, ok)).join(" ") } }));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(all.map((r) => ({ seed: r.seed, bag: r.bag, won: r.won, odd: r.odd, by: r.by, past: r.past, minutes: r.minutes, met: r.met, chests: r.chests, size: r.run.deck.length, caught: r.caught, fights: r.fights }))));
for (const r of all.filter((q) => q.odd).slice(0, 6)) console.log(`  ${r.seed}: ${r.odd}`);
process.exit(0);
