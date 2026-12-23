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
swap("g.away = async (fn) => (/eventWith|shopWith/.test(String(fn)) ? fn() : null);", "");
swap("g.eventWith = async", "g.oldEventWith = async");
swap("g.shopWith = async () => { out.shops += 1; };", "");
swap('g.run.w.flags.bag = "candle";', "globalThis.ours(g, out);");
swap("export async function walk(seed, { most = 400000, log = null } = {}) {", 'export async function walk(seed, { most = 400000, log = null, mode = "normal" } = {}) {');
// LEVEL is how far along the player is: 1 is the first morning, 20 is everything.
const LEVEL = Number(process.env.LEVEL || 20);
swap('mode: "normal", seed', `mode, seed: \`\${seed}-${(process.argv[3] || "normal")[0]}${LEVEL}\``);
code = code.slice(0, code.indexOf("const arg = process.argv[2]"));
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "walk-")), "walk.mjs");
fs.writeFileSync(file, code);
const { walk } = await import(pathToFileURL(file).href);
const { K, R, Fight, mulberry32, hash } = await import("./bots.mjs");
const { hands, journey, meets } = await import("./journey.mjs");
const L = await import(`${G}loot.js?v=${V}`);

const [bot = "sensible", mode = "normal", runs = "40", first = "0"] = process.argv.slice(2);
const all = [];
let now = null;
let salt = 0; // what you do differently about the same seed

globalThis.ours = (g, out) => {
  const { seed } = g.run;
  const rng = mulberry32(hash(`${seed}/choices/map${salt || ""}`));
  const bag = R.bagsFor(seed)[(hash(`${seed}/bag`) + salt) % 3];
  const w = g.run.w;
  const run = R.beginRun({ seed, mode, who: "her", bag, level: g.run.level });
  run.w = w;
  g.run = run;
  w.flags.bag = bag;
  const st = (name) => L.stream(run, name);
  const me = hands({ run, mode, bot, rng, st, put: (c) => L.put(run, c), wild: salt > 2 ? 2 : 0 });
  now = { seed, bag, run, fights: [], chests: 0, met: 0 };
  const got = (k) => { run.got = { ...run.got, [k]: ((run.got || {})[k] || 0) + 1 }; };
  const cards = (name, n = 3, bonus = 0, skip = true, least = 1) => me.take(L.cards(run, name, n, bonus, least), skip);
  cards("home");
  g.fightWith = async ({ foes, how, boss, gift, hard, name, sky }) => {
    out.fights += 1;
    const h0 = run.hp;
    const won = me.fight(foes, { behind: "ambush", ambush: "lurk", seen: boss ? "seen" : "lurk" }[how] || "seen", `fight${name}`, { hard, sky });
    now.fights.push({ stop: run.step, foes, how, lost: h0 - run.hp, won, was: h0 / run.max, max: run.max, deck: run.deck.length, rare: run.deck.reduce((n, c) => n + K.CARDS[c.id].rare, 0) / run.deck.length, ups: run.deck.reduce((n, c) => n + (c.up || 0), 0), met: now.met, chests: now.chests, posted: run.posted || 0, keeps: run.keeps.length, coins: run.coins, turns: 0 });
    if (!won) { now.by = foes.join("+"); run.hp = 0; return { result: "lost" }; }
    const n = foes.length;
    if (boss) {
      L.earn(run, L.PAY.boss(run.step));
      L.heal(run, run.max * R.MODES[mode].heal);
      if (run.step === 1) cards(`spoils${name}`, 3, 0, true, 2);
      if (run.step === 2) L.put(run, L.corners(run, `corner${name}`)[0]);
      if (run.step > 2 && run.step < 5) cards(`spoils${name}`, 3, 0.32, true, 2);
      if (run.step > 2 && run.step < 5) { got("boss"); me.keep(st(`bosskeep${name}`), 2, 3); }
      now.after = { ...now.after, [run.step]: run.hp / run.max };
      return { result: "won" };
    }
    L.earn(run, L.PAY.room(run.step, n));
    if (gift === "coins") L.earn(run, L.PAY.coins(run.step));
    if (gift === "heart") { run.max += L.PAY.heartMax; L.heal(run, L.PAY.heart(n)); }
    if (!gift || gift === "cards") cards(`cards${name}`, 3, 0.05 * n);
    if (gift === "anvil") me.better();
    if (gift === "keep" && !hard) cards(`cards${name}`, 3, 0.05 * n);
    if (hard) got("room");
    if (hard) me.keep(st(`keep${name}`), 1, 3);
    return { result: "won" };
  };
  const all = { run, rng, st, me };
  g.eventWith = async (r, e, { name }) => { out.events += 1; now.met += 1; if (/^fire/.test(name)) { if (!me.pay(-e.choices[0].does[0].coins)) return 1; return 0; } return meets(all, e.choices, `event${name}`); };
  // Somebody selling things: a card or two, something for the shelf, and one posted home.
  g.shopWith = async (r, { name }) => {
    out.shops += 1;
    if (me.who.thinks && run.deck.some(K.bad) && me.pay(L.postPrice(run))) { me.purge(); run.posted = (run.posted || 0) + 1; }
    const tier = me.who.thinks ? (run.coins >= L.PRICE.special ? 2 : run.coins >= L.PRICE.keep ? 1 : 0) : 0;
    if (tier && me.pay(L.PRICE[tier > 1 ? "special" : "keep"])) { got("shop"); me.keep(st(`shopkeep${name}`), tier, 1); }
    if (me.who.thinks && run.coins > L.postPrice(run) + 15 && me.pay(L.postPrice(run))) { me.purge(); run.posted = (run.posted || 0) + 1; }
    if (me.pay(L.PRICE.card + 10)) cards(`shop${name}`, 4, 0.12);
  };
  g.away = async (fn) => {
    const t = String(fn);
    if (/eventWith|shopWith/.test(t)) return fn();
    if (/\.chest\(/.test(t)) { now.chests += 1; cards(`chest${now.chests}.${run.step}`, 3, 0); }
    return null;
  };
};

// TRIES=21: can every seed be beaten on the real map? Go at each one until it's won.
if (process.env.TRIES) {
  const took = [];
  const never = [];
  for (let i = Number(first); i < Number(first) + Number(runs); i += 1) {
    let won = false;
    const ends = {};
    for (salt = 0; salt < Number(process.env.TRIES) && !won; salt += 1) {
      const o = await walk(`w${i}`, { mode });
      const n = now;
      const last = Math.max(0, ...Object.keys(n.after || {}).map(Number));
      won = !!o.done && n.run.hp > 0 && last >= 2 && journey(n.seed, { bot, mode, bag: n.bag, salt, from: { run: n.run, stop: last + 1 } }).won;
      if (!won) { const q = `${n.bag} ${n.by ? `${n.fights.at(-1).stop}:${n.by} after ${n.fights.length}` : `past ${last} ${o.stuck[0] || ""}`}`; ends[q] = (ends[q] || 0) + 1; }
    }
    if (won) took.push(salt); else never.push(`w${i}`);
    if (process.env.WHY && !won) console.log(`w${i}`, Object.entries(ends).sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, n]) => `${k} x${n}`).join(", "));
  }
  took.sort((a, b) => a - b);
  console.log(JSON.stringify({ beaten: took.length, first: took.filter((k) => k === 1).length, most: took.at(-1), over5: took.filter((k) => k > 5).length, never }));
  process.exit(0);
}

for (let i = Number(first); i < Number(first) + Number(runs); i += 1) {
  const o = await walk(`w${i}`, { mode });
  const r = now;
  const last = Math.max(0, ...Object.keys(r.after || {}).map(Number));
  r.last = last;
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
const tally = (k) => av((r) => ((r.run.got || {})[k] || 0), end);
console.log(JSON.stringify({ bot, mode, items: { boss: tally("boss"), room: tally("room"), chest: tally("chest"), shop: tally("shop"), cutByFights: tally("cut"), held: av((r) => r.run.keeps.length, end) }, runs: all.length, odd: all.length - ok.length, walked: { past: [1, 2, 3, 4, 5].map((n) => pc((r) => (r.after || {})[n] !== undefined, ok)).join(" "), lastStop: Math.max(...ok.map((r) => r.last)), throughTheStretch: pc((r) => r.through, ok), wonItAll: pc((r) => r.won, ok), fights: av((r) => r.fights.length, end), seen: pc((f) => f.how === "seen", ok.flatMap((r) => r.fights)), chests: av((r) => r.chests, end), hpAtTheEnd: av((r) => 100 * r.left, end), deck: av((r) => r.size, end), swims: av((r) => r.water, end), caught: pc((r) => r.caught, ok) }, simulated: { throughTheStretch: pc((r) => r.simThrough, ok), wonItAll: pc((r) => r.simWon, ok), fights: av((r) => r.simFights, ok.filter((r) => r.simThrough)) } }));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(all.map((r) => ({ seed: r.seed, bag: r.bag, through: r.through, won: r.won, odd: r.odd, by: r.by, simThrough: r.simThrough, simWon: r.simWon, fights: r.fights, met: r.met }))));
const why = {}; all.filter((r) => r.odd).forEach((r) => { (why[r.odd] ||= []).push(r.seed); }); for (const [k, v] of Object.entries(why)) console.log(`  ${k} [${v.slice(0, 4)}]${v.length}`);
process.exit(0);
