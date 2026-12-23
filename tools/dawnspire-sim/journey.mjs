// A whole run with no pictures: the same seed, road, offers and rules as the game.
import { K, F, R, Fight, Roof, mulberry32, hash, careless, learning, sensible, strong } from "./bots.mjs";
const { hasCard, hasKeep } = await import(`${process.env.GAME || new URL("../../assets/js/game", import.meta.url).pathname}/levels.js?v=k3`);

const G = process.env.GAME || new URL("../../assets/js/game", import.meta.url).pathname;
const { PAY, PRICE } = await import(`${G}/loot.js?v=k3`);

export const THEMES = {
  burn: ["match", "torch", "coals", "flare", "kindling", "stoke", "brazier", "bonfire", "imp", "flame", "firewater", "cracker", "creep", "longburn"],
  wall: ["buckler", "parry", "bash", "plate", "armour", "window", "forge", "cairn", "rampart", "cobble", "rink", "bramble", "keep"],
  friends: ["cat", "hedgehog", "imp", "flame", "snowman", "cloud", "squire", "bear", "gnome", "gargoyle", "firefly", "bat", "whistle", "banner", "boots", "tinhat", "wings", "helping", "collar", "everybody"],
  flood: ["spark", "static", "quick", "clap", "vane", "kindling", "acorn", "snowball", "whisper", "breath", "bargain", "fizz", "jar", "glint", "tiptoe", "oldstorm"],
  power: ["whetstone", "flurry", "gravel", "spark", "blizzard", "heavy", "sword", "firewater", "acorn", "oldsword", "parry"],
  thorns: ["whip", "bramble", "hedge", "vines", "collar", "overgrow", "hedgehog", "rosequeen"],
  cold: ["icicle", "snap", "rink", "freeze", "blizzard", "window", "snowman", "dazzle", "snowball", "bucket", "deadwinter"],
  traps: ["bucket", "rug", "cracker", "jaws", "decoy", "vines", "perfectplan"],
};
const NAMES = Object.keys(THEMES);
const CORNER = Object.fromEntries(K.CORNERS.map((id) => [K.CARDS[id].theme, id]));
const KEEPS = { matchbox: "burn", thimble: "wall", cloak: "wall", treats: "friends", crown: "friends", bell: "friends", drum: "flood", bells: "flood", thistle: "thorns", tray: "cold", toolbox: "traps", bramblecape: "thorns", oddgloves: "power", mothcape: "flood", mapkit: "traps", rod: "flood" };
const PLAYER = {
  careless: { play: careless, sneaks: 0.1, thinks: 0 },
  learning: { play: learning, sneaks: 0.2, thinks: 0.35 },
  sensible: { play: sensible, sneaks: 0.3, thinks: 0.6 },
  strong: { play: strong, sneaks: 0.45, thinks: 1 },
};
export const BAGS = Object.keys(K.BAGS);

// What a player does with a run: which card to take, what to make better,
// what to post home, and the fight itself. The map's test uses this too.
// wild: somebody on their fourth go at a seed takes other cards than last time.
export function hands({ run, mode, bot, rng, st, season, put, wild = 0 }) {
  const M = R.MODES[mode];
  const who = PLAYER[bot];
  const trail = [];
  const heal = (n) => { run.hp = Math.min(run.max, run.hp + Math.round(n)); };
  const count = (t) => run.deck.filter((c) => THEMES[t].includes(c.id)).length;
  const lead = () => NAMES.map((t) => [t, count(t)]).sort((a, b) => b[1] - a[1])[0][0];
  const worth = (c) => {
    const d = K.CARDS[c.id];
    if (!who.thinks) return rng();
    let v = [0, 1, 1.4, 2.1, 4, 4][d.rare] + (c.up ? 0.5 : 0) + rng() * (0.9 - who.thinks * 0.6) + (wild ? rng() * wild : 0);
    if (THEMES[lead()].includes(c.id)) v += 1.4 * who.thinks;
    const need = R.needs(run, run.step);
    if (need.some((t) => K.answers(c.id, t))) v += 1.6 * who.thinks;
    if (d.kind === "charm" && count("friends") < 3) v -= 1.2;
    if (["bash", "cairn", "forge"].includes(c.id) && count("wall") < 3) v -= 0.6;
    if (c.id === "stoke" && count("burn") < 3) v -= 1;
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
  const offer = (r, n = 3, bonus = 0) => take(look(K.offerCards(r, n + (run.keeps.includes("mirror") ? 2 : 0), run.step * 0.55, null, bonus, { season, need: R.needs(run, run.step), known: run.step < 3 ? [] : null, has: (id) => hasCard(id, run.level) })));
  const better = () => { const l = run.deck.filter((c) => K.canBetter(c)).map((c) => [(who.thinks ? K.CARDS[c.id].rare + (THEMES[lead()].includes(c.id) ? 1.5 : 0) - (K.CARDS[c.id].rare ? 0 : 0.5) : 0) + rng() * 0.3, c]).sort((a, b) => b[0] - a[0])[0]; if (l) l[1].up = Number(l[1].up || 0) + 1; };
  const purge = () => {
    const can = run.deck.filter((c) => K.CARDS[c.id].kind === "curse" || R.canPost(run.deck, c));
    const which = (f) => can.find((c) => !c.up && f(c));
    const c = which((o) => K.CARDS[o.id].kind === "curse") || (who.thinks ? which((o) => o.id === "shove") || (run.deck.filter((o) => o.id === "duck").length > 2 && which((o) => o.id === "duck")) : can.length && rng.pick(can));
    if (c) run.deck.splice(run.deck.indexOf(c), 1);
  };
  const addKeep = (id) => { const { slot } = K.KEEPS[id]; if (slot) run.keeps = run.keeps.filter((k) => K.KEEPS[k].slot !== slot); run.keeps.push(id); if (id === "shell") { run.max += 20; run.hp += 20; } if (id === "heart") { run.max = Math.round((run.max * 2) / 3); run.hp = Math.min(run.hp, run.max); } };
  const keep = (r, tier, n) => { const l = K.offerKeeps(r, n, run.keeps, tier, (id) => hasKeep(id, run.level)).map((k) => [who.thinks ? (KEEPS[k] === lead() ? 2 : 0) + (["heart", "pocket", "cloak"].includes(k) ? -1 : 0) + ({ wick: 1.2, settings: 0.8, hourglass: 0.8, shell: 0.6 }[k] || 0) + rng() : rng(), k]).sort((a, b) => b[0] - a[0])[0]; if (l) addKeep(l[1]); };
  const cursed = () => run.deck.some((c) => K.CARDS[c.id].kind === "curse");
  const pay = (n) => { if (run.coins < n) return false; run.coins -= n; return true; };

  const fight = (list, how, name, more = {}) => {
    const h0 = run.hp;
    for (const id of list) if (!(id in met)) met[id] = F.FOES[id].weak.reduce((n, t) => n + (shown[t] || 0), 0);
    const f = who.play(new Fight(list, run, st(name), how, more), { rng });
    const gone = f.lifted;
    run.deck = run.deck.filter((c) => !gone.includes(c.id));
    for (const id of f.hexed) put({ id });
    if (f.ate) run.deck = run.deck.filter((c) => c.id !== "cheeseroll");
    if (f.grew) { const s = run.deck.find((c) => c.id === "oldsword"); if (s) s.grown = (s.grown || 0) + f.grew; }
    trail.push({ stop: run.step, foes: list.join("+"), lost: h0 - run.hp, of: run.max, turns: f.turn, won: f.over === "won", stuck: !f.over });
    if (f.over === "won" && run.keeps.includes("mug")) heal(5);
    return f.over === "won";
  };

  return { heal, count, lead, take, offer, better, purge, keep, cursed, pay, fight, trail, met, shown, who };
}

export function journey(word, { mode = "normal", bot = "sensible", bag = null, salt = 0, hunt = false, lamps = null, from = null } = {}) {
  const level = from ? from.run.level : Number(process.env.LEVEL || 20);
  const road = R.dealRun(word, mode, level);
  const M = R.MODES[mode];
  const who = PLAYER[bot];
  // The seed decides the road, the monsters and the offers. The salt is only what you do about it.
  const st = (name) => mulberry32(hash(`${word}/${name}`));
  const rng = mulberry32(hash(`${word}/choices/${salt}`));
  const bagId = bag || R.bagsFor(word)[(hash(`${word}/bag`) + salt) % 3];
  const B = K.BAGS[bagId];
  const max = Math.round(B.hp * M.startHp);
  let uid = 0;
  const run = from ? from.run : { road, mode, hp: max, max, coins: B.coins, keeps: B.keeps.slice(), deck: [], step: 0, torch: false, lamps: [], level };
  const put = (c) => run.deck.push({ id: c.id, up: c.up || 0, uid: `c${(uid += 1)}` });
  if (!from) B.deck.forEach((id) => put({ id }));
  const season = R.seasonOf(run, R.typesIn(B.deck));
  const { heal, lead, offer, better, purge, keep, cursed, pay, fight, trail, met } = hands({ run, mode, bot, rng, st, season, put });
  const done = (won, foe = "", more = {}) => ({ word, mode, bot, bag: bagId, won, stop: run.step, foe, deck: run.deck.length, theme: lead(), cards: run.deck.map((c) => c.id), caught: !!run.caught, lamps: run.lamps.length, trail, season, road: road.steps.map((s) => s.area), met, ...more });
  // Home: one card of three for the road, and the first is good against what's waiting.
  if (!from) offer(st("home"));

  for (let stop = from ? from.stop : 1; stop <= R.LAST; stop += 1) {
    run.step = stop;
    const s = road.steps[stop];
    const n = R.FIGHTS[stop];
    for (let i = 0; i < n; i += 1) {
      const r = st(`room${stop}.${i}`);
      const roll = () => { const q = r(); return { list: R.party(r, road, stop), gift: q < 0.6 || (i === 0 && R.needs(run, stop).length) ? "cards" : q < 0.75 ? "anvil" : q < 0.88 ? "heart" : "coins" }; };
      const opts = i === 1 ? [roll(), roll()] : [roll()];
      const score = (o) => ({ cards: run.deck.length < 18 ? 3 : 1.5, anvil: 2, heart: run.hp < run.max * 0.6 ? 4 : 0.5, keep: 3.2, purge: cursed() ? 3 : 1.4, coins: 1 }[o.gift]) - o.list.length * (run.hp < run.max * 0.5 ? 1.6 : 0.5);
      const o = who.thinks ? opts.sort((a, b) => score(b) - score(a))[0] : opts[0];
      const z = rng();
      const how = z < who.sneaks ? "ambush" : "lurk"; // from behind, or they got the jump on you
      if (!fight(o.list, how, `fight${stop}.${i}`)) return done(false, o.list.join("+"));
      run.coins += PAY.room(stop, o.list.length);
      if (o.gift === "cards") offer(r, 3, 0.05 * o.list.length);
      if (o.gift === "anvil") better();
      if (o.gift === "heart") { run.max += PAY.heartMax; heal(PAY.heart(o.list.length)); }
      if (o.gift === "keep") keep(r, 1, 3);
      if (o.gift === "purge") purge();
      if (o.gift === "coins") run.coins += PAY.coins(stop);
      // The town's after the first dangerous room of a road area.
      if (i === 0 && stop <= 3) {
        const t = st(`town${stop}`);
        if (s.area === "desert") { const j = run.deck.findIndex((c) => c.id === "shove" && !c.up && R.canPost(run.deck, c)); const [c] = K.offerCards(t, 1, stop * 0.5, null, 0.2, { season, need: R.needs(run, stop) }); if (j >= 0 && who.thinks) { run.deck.splice(j, 1); put(c); } }
        if (s.area === "seaside" && who.thinks) for (const [tier, p] of [[2, PRICE.special], [1, PRICE.keep]]) if (pay(p)) keep(t, tier, 1);
        if (s.area === "seaside") for (let k = 0; k < 2; k += 1) if (pay(PRICE.card)) offer(t, 5, 0.12);
        if (s.area === "forest") for (let k = 0; k < 2; k += 1) if (pay(PRICE.better)) better();
        if (s.area === "field") if (run.hp < run.max * 0.65 && pay(PRICE.bed)) heal(run.max * 0.5);
        if (cursed() && who.thinks && pay(PRICE.post)) purge();
        if ((bot === "careless" ? rng() < 0.4 : run.coins > 70) && pay(PRICE.oil)) run.lamps.push(s.area);
      }
    }
    if (stop === R.TORCH_AT) run.torch = true;
    // The quiet place: sit, or post a card home.
    if (run.hp < run.max * 0.7 || run.deck.length < 10 || !who.thinks) heal(M.rest); else purge();
    if (!fight([s.boss], "seen", `boss${stop}`)) return done(false, s.boss);
    run.coins += PAY.boss(stop);
    heal(run.max * M.heal);
    const b = st(`spoils${stop}`);
    if (stop < R.LAST) {
      if (stop === 1) { const mine = CORNER[lead()]; const other = b.pick(K.CORNERS.filter((id) => id !== mine)); put({ id: who.thinks || rng() < 0.5 ? mine : other }); } else offer(b, 3, 0.32);
      if (stop > 1 && stop < 5) keep(b, 2, 3);
    }
  }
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
