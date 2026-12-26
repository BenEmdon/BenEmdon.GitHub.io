// A whole run with no pictures: the same seed, road, offers and rules as the game.
import { K, F, R, Fight, Roof, mulberry32, hash, careless, learning, sensible, knowing, strong } from "./bots.mjs";
const { hasCard, hasKeep } = await import(`${process.env.GAME || new URL("../../assets/js/game", import.meta.url).pathname}/levels.js?v=k3`);

const G = process.env.GAME || new URL("../../assets/js/game", import.meta.url).pathname;
const { PAY, PRICE } = await import(`${G}/loot.js?v=k3`);

const L = await import(`${G}/loot.js?v=k3`);
const FX = await import(`${G}/effects.js?v=k3`);
const E = await import(`${G}/events.js?v=k3`);

// What goes together, and which keepsakes suit it.
const NAMES = Object.keys(K.FAMILIES);
const KEEPS = { matchbox: "ember", thimble: "iron", cloak: "iron", treats: "friends", crown: "friends", bell: "friends", drum: "storm", bells: "storm", thistle: "briar", tray: "frost", toolbox: "snares", bramblecape: "briar", oddgloves: "edge", mothcape: "storm", mapkit: "snares", rod: "storm", veil: "shadow", halo: "shadow", ledger: "edge", hat: "ember", settings: "storm" };
// SNEAK sets how often they get behind somebody, whoever they are.
const often = (n) => Number(process.env.SNEAK ?? n);
const PLAYER = {
  careless: { play: careless, sneaks: often(0.1), thinks: 0 },
  learning: { play: learning, sneaks: often(0.2), thinks: 0.35 },
  // Plays its cards well and picks them blind: whatever's offered, any bag, no shop. What a test that taps does.
  tapping: { play: sensible, sneaks: often(0), thinks: 0 },
  sensible: { play: sensible, sneaks: often(0.3), thinks: 0.6 },
  knowing: { play: knowing, sneaks: often(0.4), thinks: 0.8 },
  strong: { play: strong, sneaks: often(0.45), thinks: 1 },
};
export const BAGS = Object.keys(K.BAGS);

// What a player does with a run: which card to take, what to make better,
// what to post home, and the fight itself. The map's test uses this too.
// wild: somebody on their fourth go at a seed takes other cards than last time.
export function hands({ run, mode, bot, rng, st, put, wild = 0 }) {
  const M = R.MODES[mode];
  const who = PLAYER[bot];
  const trail = [];
  const heal = (n) => { run.hp = Math.min(run.max, run.hp + Math.round(n)); };
  const count = (t) => run.deck.filter((c) => K.famsOf(c.id).includes(t)).length + (R.familyOf(run) === t ? 2 : 0);
  const lead = () => NAMES.map((t) => [t, count(t)]).sort((a, b) => b[1] - a[1])[0][0];
  const worth = (c) => {
    const d = K.CARDS[c.id];
    if (!who.thinks) return rng();
    let v = [0, 1, 1.4, 2.1, 4, 4][d.rare] + (c.up ? 0.5 : 0) + rng() * (0.9 - who.thinks * 0.6) + (wild ? rng() * wild : 0);
    if (K.famsOf(c.id).includes(lead())) v += 1.4 * who.thinks;
    v += Math.min(1.2, run.deck.filter((o) => K.together(c.id, o.id)).length * 0.2) * who.thinks;
    const need = R.needs(run, run.step);
    if (need.some((t) => K.answers(c.id, t))) v += 1.6 * who.thinks;
    if (d.kind === "charm" && count("friends") < 3) v -= 1.2;
    if (["bash", "cairn", "forge"].includes(c.id) && count("iron") < 3) v -= 0.6;
    if (c.id === "stoke" && count("ember") < 3) v -= 1;
    if (c.id === "whistle" && count("friends") < 3) v -= 1;
    return v;
  };
  const take = (list, skip = true) => {
    const b = list.map((c) => [worth(c), c]).sort((x, y) => y[0] - x[0])[0];
    const bar = !who.thinks ? 0 : run.deck.length < 14 ? 1.1 : run.deck.length < 19 ? 1.9 : 2.7;
    if (!skip || b[0] > bar) put(b[1]); else run.coins += PAY.skip;
  };
  const shown = {}; // how many answers to each type have been put in front of you
  const met = {};
  const look = (list) => { for (const t of K.KINDS_OF_HURT) if (list.some((c) => K.answers(c.id, t))) shown[t] = (shown[t] || 0) + 1; return list; };
  run.deck.forEach((c) => look([c]));
  const offer = (name, n = 3, bonus = 0, least = 1, skip = true) => take(look(L.cards(run, name, n, bonus, least)), skip);
  const better = () => { const l = run.deck.filter((c) => K.canBetter(c)).map((c) => [(who.thinks ? K.CARDS[c.id].rare + (K.famsOf(c.id).includes(lead()) ? 1.5 : 0) - (K.CARDS[c.id].rare ? 0 : 0.5) : 0) + rng() * 0.3, c]).sort((a, b) => b[0] - a[0])[0]; if (l) l[1].up = Number(l[1].up || 0) + 1; };
  const purge = () => {
    const can = run.deck.filter((c) => K.bad(c) || R.canPost(run.deck, c));
    const which = (f) => can.find((c) => !c.up && f(c));
    const c = which((o) => K.CARDS[o.id].kind === "curse") || which(K.bad) || (who.thinks ? which((o) => o.id === "shove") || (run.deck.filter((o) => o.id === "duck").length > 2 && which((o) => o.id === "duck")) : can.length && rng.pick(can));
    if (c) run.deck.splice(run.deck.indexOf(c), 1);
  };
  const addKeep = (id) => { const { slot } = K.KEEPS[id]; if (slot) run.keeps = run.keeps.filter((k) => K.KEEPS[k].slot !== slot); run.keeps.push(id); if (id === "shell") { run.max += 20; run.hp += 20; } if (id === "heart") { run.max = Math.round((run.max * 2) / 3); run.hp = Math.min(run.hp, run.max); } };
  const keep = (r, tier, n) => { const l = K.offerKeeps(r, n, run.keeps, tier, (id) => hasKeep(id, run.level)).map((k) => [who.thinks ? (KEEPS[k] === lead() ? 2 : 0) + (["heart", "pocket", "cloak"].includes(k) ? -1 : 0) + ({ wick: 1.2, settings: 0.8, hourglass: 0.8, shell: 0.6 }[k] || 0) + rng() : rng(), k]).sort((a, b) => b[0] - a[0])[0]; if (l) addKeep(l[1]); };
  const cursed = () => run.deck.some(K.bad);
  const pay = (n) => { if (run.coins < n) return false; run.coins -= n; return true; };

  const fight = (list, how, name, more = {}) => {
    const h0 = run.hp;
    for (const id of list) if (!(id in met)) met[id] = F.FOES[id].weak.reduce((n, t) => n + (shown[t] || 0), 0);
    const f = who.play(new Fight(list, run, st(name), how, more), { rng });
    for (const id of f.settleDeck(run)) { put({ id }); st.hexed = (st.hexed || 0) + 1; }
    if (f.ate) run.deck = run.deck.filter((c) => c.id !== "cheeseroll");
    if (f.grew) { const s = run.deck.find((c) => c.id === "oldsword"); if (s) s.grown = (s.grown || 0) + f.grew; }
    trail.push({ stop: run.step, was: h0 / run.max, deck: run.deck.length, keeps: run.keeps.length, rare: run.deck.reduce((n, c) => n + K.CARDS[c.id].rare, 0) / run.deck.length, ups: run.deck.reduce((n, c) => n + (c.up || 0), 0), foes: list.join("+"), lost: h0 - run.hp, of: run.max, turns: f.turn, bad: run.deck.filter(K.bad).length, won: f.over === "won", stuck: !f.over });
    if (f.over === "won" && run.keeps.includes("mug")) heal(5);
    return f.over === "won";
  };

  return { heal, count, lead, take, offer, better, purge, keep, cursed, pay, fight, trail, met, shown, who };
}

// Somebody by the road with an offer. Takes the best of it, as far as this player can tell.
export function meets({ run, rng, st, me }, choices, name) {
  const { who } = me;
  const low = run.hp / run.max;
  const worth = (does) => does.reduce((n, e) => {
    if (e.fight) return n - 50;
    if (e.wheel) return n + 1;
    if (e.coins) return n + e.coins / 22;
    if (e.hp !== undefined) { const v = typeof e.hp === "string" ? (run.max * parseFloat(e.hp)) / 100 : e.hp; return n + (v > 0 ? Math.min(v, run.max - run.hp) / 5 : v / (low < 0.5 ? 2 : 6)); }
    if (e.max) return n + e.max / 3;
    if (e.card) return n + 1 + (e.rare || 1); if (e.give) return n + 1.2; if (e.cut) return n + (e.cut === "random" ? -0.5 : 2.4); if (e.better) return n + 2.4; if (e.copy) return n + 2; if (e.swap) return n + 1;
    if (e.curse) return n - 2.5; if (e.lift) return n + 3; if (e.bless) return n + 6; if (e.keep) return n + 4 * e.keep; if (e.lose) return n - 4;
    return n + 1;
  }, 0);
  const ok = choices.filter((c) => FX.can(run, c.does || []) && !(c.does || []).some((e) => e.fight));
  if (!ok.length) return choices.length - 1;
  const c = who.thinks ? ok.map((o) => [(o.hide ? 0.8 : worth(o.does || [])) + rng() * 0.8, o]).sort((a, b) => b[0] - a[0])[0][1] : rng.pick(ok);
  const go = (does, at) => { for (const e of FX.inOrder(does)) {
    const r = L.stream(run, `event/${at}`);
    if (FX.quietly(run, e, r)) continue;
    if (e.card) { const l = FX.threeOf(run, r, e.card, e.rare); if (l && l.length) me.take(l); else me.offer(at); }
    if (e.cut) for (let i = 0; i < e.cut; i += 1) me.purge();
    if (e.better) for (let i = 0; i < e.better; i += 1) me.better();
    if (e.copy) { const b = run.deck.filter((o) => !K.bad(o)).sort((x, y) => K.CARDS[y.id].rare - K.CARDS[x.id].rare)[0]; if (b) L.put(run, b); }
    if (e.keep) me.keep(L.stream(run, `${at}k`), e.keep, 3);
    if (e.wheel) { const w = e.wheel[FX.spin(r, e.wheel)]; go(w.slice(1), `${at}w`); }
  } };
  go(c.does || [], name);
  return choices.indexOf(c);
}
const PEOPLE = Object.keys(E.EVENTS).filter((id) => !E.EVENTS[id].home);

/*
  What there is between two big ones, on top of the fights: a couple of
  people with offers, a fire, a shop, a chest or two and what's lying about.
  Counted from the walked runs (stretch.mjs), so this and those agree.
*/
export const ROADSIDE = { people: 2, chests: 1.5, bits: 2 };
export function journey(word, { mode = "normal", bot = "knowing", bag = null, salt = 0, hunt = false, lamps = null, from = null, only = null } = {}) {
  const level = from ? from.run.level : Number(process.env.LEVEL || 20);
  // The seed decides the road, the monsters and the offers. The salt is only what you do about it.
  const st = (name) => mulberry32(hash(`${word}/${name}`));
  const rng = mulberry32(hash(`${word}/choices/${salt}`));
  const bagId = bag || R.bagsFor(word)[(hash(`${word}/bag`) + salt) % 3];
  const run = from ? from.run : R.beginRun({ seed: word, mode, bag: bagId, level });
  run.w ||= { flags: {}, stats: {} };
  const { road } = run;
  const M = R.MODES[mode];
  const who = PLAYER[bot];
  const put = (c) => L.put(run, c);
  const me = hands({ run, mode, bot, rng, st, put });
  const { heal, lead, offer, better, purge, keep, cursed, fight, trail, met } = me;
  const all = { run, rng, st, me };
  const done = (won, foe = "", more = {}) => ({ word, mode, bot, bag: bagId, won, stop: run.step, foe, deck: run.deck.length, theme: lead(), fams: R.famsFor(run), cards: run.deck.map((c) => c.id), keeps: run.keeps.slice(), lamps: run.lamps.length, trail, road: road.steps.map((s) => s.area), met, ...more });
  // Home: one card of three for the road, and the first is good against what's waiting.
  if (!from) offer("home");
  const times = (n, r) => Math.floor(n) + (r() < n % 1 ? 1 : 0);

  for (let stop = from ? from.stop : 1; stop <= R.LAST; stop += 1) {
    run.step = stop;
    const s = road.steps[stop];
    const n = R.FIGHTS[stop];
    const side = st(`side${stop}`);
    const people = side.shuffle(PEOPLE).slice(0, times(ROADSIDE.people, side) * (stop < R.LAST ? 1 : 0.5));
    const chests = times(ROADSIDE.chests, side);
    const bits = times(ROADSIDE.bits, side);
    for (let i = 0; i < Math.max(n, people.length, chests, bits); i += 1) {
      if (i < bits) L.pickup(run, `bit${stop}.${i}`);
      if (i < chests) offer(`chest${stop}.${i}`);
      if (people[i]) { const q = E.EVENTS[people[i]]; const rr = st(`who${stop}.${i}`); meets(all, typeof q.choices === "function" ? q.choices(rr, run) : q.choices, `who${stop}.${i}`); }
      if (run.hp <= 0) return done(false, "somebody's offer");
      if (i >= n) continue;
      const r = st(`room${stop}.${i}`);
      const roll = () => { const q = r(); return { list: R.party(r, road, stop, { temple: i === n - 1 && stop < R.LAST }), gift: q < 0.6 || (i === 0 && R.needs(run, stop).length) ? "cards" : q < 0.75 ? "anvil" : q < 0.88 ? "heart" : "coins" }; };
      const opts = i === 1 ? [roll(), roll()] : [roll()];
      const score = (o) => ({ cards: run.deck.length < 18 ? 3 : 1.5, anvil: 2, heart: run.hp < run.max * 0.6 ? 4 : 0.5, coins: 1 }[o.gift]) - o.list.length * (run.hp < run.max * 0.5 ? 1.6 : 0.5);
      const o = who.thinks ? opts.sort((a, b) => score(b) - score(a))[0] : opts[0];
      const z = rng();
      const how = z < who.sneaks ? "ambush" : "lurk"; // from behind, or they got the jump on you
      if (!fight(o.list, how, `fight${stop}.${i}`, { sky: skyOf(st(`sky${stop}.${i}`), s.area) })) return done(false, o.list.join("+"));
      L.earn(run, PAY.room(stop, o.list.length));
      if (o.gift === "cards") offer(`cards${stop}.${i}`, 3, 0.05 * o.list.length);
      if (o.gift === "anvil") better();
      if (o.gift === "heart") { run.max += PAY.heartMax; heal(PAY.heart(o.list.length)); }
      if (o.gift === "coins") L.earn(run, PAY.coins(stop));
      // The side room in the castle. DEN=sneak takes the chest, seen and ambush have it out with them first. Off unless asked.
      const den = i === 1 && process.env.DEN && { halls: "bookwyrm", cellars: "cellarmother" }[s.area];
      if (den && run.hp >= run.max * Number(process.env.DEN_AT || 0)) {
        if (process.env.DEN !== "sneak") {
          if (!fight([den], process.env.DEN, `den${stop}`, { hard: true })) return done(false, den);
          L.earn(run, PAY.boss(stop)); heal(run.max * M.heal * PAY.denHeal); offer(`denspoils${stop}`, 3, 0.32, 2); keep(st(`denkeep${stop}`), 2, 3);
        }
        if (st(`denchest${stop}`)() < L.CHEST.keep) keep(st(`denchestkeep${stop}`), 1, 3); else offer(`denchest${stop}`, 3, L.CHEST.rare);
      }
    }
    if (stop === R.TORCH_AT) run.torch = true;
    if (process.env.HP) heal(Number(process.env.HP) * run.max);
    if (!fight([only || s.boss], "seen", `boss${stop}`, { sky: skyOf(st(`bosssky${stop}`), s.area) })) return done(false, s.boss);
    L.earn(run, PAY.boss(stop));
    heal(run.max * M.heal);
    // What the big ones leave: something good, then what your deck's about, then something for the shelf.
    if (stop === 1) offer(`spoils${stop}`, 3, 0, 2);
    if (stop === 2) { const l = L.corners(run, `corner${stop}`); put(who.thinks || rng() < 0.5 ? l[0] : rng.pick(l)); }
    if (stop > 2 && stop < R.LAST) offer(`spoils${stop}`, 3, 0.32, 2);
    if (stop > 2 && stop < R.LAST) keep(st(`bosskeep${stop}`), 2, 3);
    // Then the camp: a fire, and somebody selling things.
    if (stop < R.LAST) {
      if (me.pay(PRICE.oil)) meets(all, E.FIRE.lit.choices(), `fire${stop}`);
      if (cursed() && who.thinks && me.pay(L.postPrice(run))) { purge(); run.posted = (run.posted || 0) + 1; }
      if (who.thinks) { const tier = run.coins >= PRICE.special ? 2 : run.coins >= PRICE.keep ? 1 : 0; if (tier) { run.coins -= tier > 1 ? PRICE.special : PRICE.keep; keep(st(`shopkeep${stop}`), tier, 1); } }
      if (who.thinks && run.coins > L.postPrice(run) + 15) { run.coins -= L.postPrice(run); purge(); run.posted = (run.posted || 0) + 1; }
      if (run.coins > PRICE.card + 10) { run.coins -= PRICE.card + 10; offer(`shop${stop}`, 4, 0.12); }
    }
  }
  // The way home: HP full again, two or three people, and then the last one.
  if (F.NEW_ROAD.on) { const end = F.lastOne(); run.step = 6; heal(run.max); if (!fight([end], "seen", "the last one", { last: true })) return done(false, `the last one, ${end}`); return done(true); }
  // The lamp room: a cheese roll, and then the roof.
  heal(run.max); // she's kept one for you
  const h0 = run.hp;
  const f = new Roof(run, st("roof"), lamps === null ? run.lamps : R.ROAD.slice(0, lamps));
  f.hunt = hunt;
  who.play(f, { rng });
  trail.push({ stop: 6, foes: "pondman", lost: h0 - run.hp, of: run.max, turns: f.turn, won: f.over === "won" });
  run.step = 6;
  return done(f.over === "won", f.over === "won" ? "" : "the roof", { ending: f.how2 });
}
// About how often each sort of weather turns up, outdoors.
export function skyOf(rng, area) {
  if (["halls", "cellars", "dawnspire", "wick"].includes(area)) return null;
  const q = rng();
  const weather = area === "desert" ? (q < 0.35 ? "sun" : q < 0.6 ? "wind" : "") : q < 0.22 ? "rain" : q < 0.32 ? "fog" : q < 0.45 ? "wind" : "";
  return weather ? { weather } : null;
}
