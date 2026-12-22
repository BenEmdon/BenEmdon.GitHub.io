/*
  The Long Road to Dawnspire: what a seed decides.

  Home is first and Dawnspire is last. Between them: three of the four
  road areas in any order, then one of the two ways into the castle. The
  seed also deals who lives in each area, who's waiting at the end of it,
  and which types of card this run deals in.

  Monsters and cards are dealt together. A run's cards are drawn from a
  season of types, and a season is only allowed if every type on the road
  can be hit for double by something in it. Then, for as long as your bag
  has fewer than two answers to a type that's waiting at this stop or the
  next, the first card in every offer is one. It starts at home,
  where you choose one of three before you've met anybody. While anything's
  still missing, the first room of a stop always pays in cards. All of that
  is on the main road, never down a side way. (See needs().)
*/

import { mulberry32, hash } from "./pixels.js?v=k3";
import { TYPES, KINDS_OF_HURT, CARDS, BAGS, answers, matchup } from "./cards.js?v=k3";
import { FOES, WALKERS, ENDS } from "./foes.js?v=k3";

export const ROAD = ["desert", "seaside", "forest", "field"];
export const WAYS_IN = ["halls", "cellars"];
export const LAST = 5;
export const FIGHTS = [0, 2, 3, 3, 3, 1]; // ordinary ones at each stop
export const TORCH_AT = 2; // always at the second stop, just before the big one
export const LATE = 4; // second types from here on

/*
  Easy is for the story. Normal is a roguelike: you're meant to lose, and
  to get further each time. The settings change how clever and how many
  they are, and what catches you when you fall. HP and hits come last.
*/
// walkers and bosses: how hard each area bites, on top of the steady climb.
// On Normal the first few fights are gentle and the second area isn't.
export const MODES = {
  easy: { name: "Easy", hp: 1, hit: 1, crowd: 0.5, most: 2, late: 5, tricks: 0.5, rest: 12, catch: "gentle", ambush: 0, hexes: false, ult: 0.7, heal: 0.45, startHp: 1.15, walkers: [1, 1, 1, 0.96, 0.94, 0.94], bosses: [1, 1, 1, 0.96, 0.95, 0.95] },
  normal: { name: "Normal", hp: 1, hit: 1.05, crowd: 0.9, most: 3, late: LATE, tricks: 1, rest: 6, catch: "bargain", ambush: 0.25, hexes: true, ult: 1, heal: 0.25, startHp: 1, walkers: [1, 1, 1.21, 1.08, 0.98, 0.93], bosses: [1, 1.27, 1.51, 1.04, 0.95, 0.93] },
};

export const weaknesses = (t) => KINDS_OF_HURT.filter((a) => TYPES[a].strong.includes(t));
export const typesOf = (id, step, mode) => { const f = FOES[id]; if (f.tide && step < TORCH_AT) return ["frost"]; return f.late && step >= mode.late ? [...f.types, f.late].filter((t) => t !== "plain") : f.types.slice(); };

// Three bags on the wall at home, dealt by the seed: two you can lean on,
// and one that needs care. That's what keeps a hard road beatable.
const STEADY = ["tin", "wriggling", "humming", "trapper"];
export function bagsFor(word) {
  const rng = mulberry32(hash(`${word}/bags`));
  const all = rng.shuffle(Object.keys(BAGS));
  return rng.shuffle([...all.filter((b) => STEADY.includes(b)).slice(0, 2), all.find((b) => !STEADY.includes(b))]);
}

export function dealRun(word, modeName = "normal") {
  const mode = MODES[modeName];
  const rng = mulberry32(hash(`${word}/road`));
  const order = ["wick", ...rng.shuffle(ROAD).slice(0, 3), rng.pick(WAYS_IN), "dawnspire"];
  const steps = order.map((area, step) => {
    if (step === 0) return { step, area, foes: [], boss: null };
    // Three kinds for each area out of everybody who could live there.
    // No shadows before the torch.
    const at = step === LAST ? Object.keys(FOES).filter((id) => FOES[id].home && FOES[id].home.includes("dawnspire")) : WALKERS.filter((id) => FOES[id].home.includes(area) && (step > TORCH_AT || !FOES[id].types.includes("shadow")));
    const list = rng.shuffle(at);
    const foes = [];
    for (const id of list) if (foes.length < 3 && !foes.some((o) => FOES[o].family === FOES[id].family && list.length > 3)) foes.push(id);
    for (const id of list) if (foes.length < Math.min(3, list.length) && !foes.includes(id)) foes.push(id);
    return { step, area, foes, boss: null };
  });
  // Nobody's at the end of two areas in one run.
  const deal = (step, used) => {
    if (step === LAST) return true;
    for (const id of rng.shuffle(ENDS[steps[step].area])) if (!used.includes(id)) { steps[step].boss = id; if (deal(step + 1, [...used, id])) return true; }
    return false;
  };
  deal(1, []);
  steps[LAST].boss = "umber";

  // How much of each type is out there, counting big ones double.
  const force = {};
  for (const s of steps) {
    for (const id of s.foes) for (const t of typesOf(id, s.step, mode)) if (t !== "plain") force[t] = (force[t] || 0) + 1;
    if (s.boss) for (const t of typesOf(s.boss, s.step, mode)) force[t] = (force[t] || 0) + 2;
  }
  // The season: four or five types of card, able to answer all of it.
  const size = 4 + rng.int(2);
  const all = [];
  const pick = (from, had) => { if (had.length === size) { all.push(had); return; } from.forEach((t, i) => pick(from.slice(i + 1), [...had, t])); };
  pick(KINDS_OF_HURT, []);
  const good = all.filter((set) => Object.keys(force).every((t) => weaknesses(t).some((a) => set.includes(a))));
  const season = rng.pick(good);
  return { word, mode: modeName, steps, force, season };
}

// The types waiting in a stretch that this bag has nothing strong against.
export function needs(run, step) {
  const near = [step, step + 1].flatMap((n) => waiting(run.road, n));
  const have = (t) => run.deck.filter((c) => answers(c.id, t)).length;
  return [...new Set(near)].filter((t) => have(t) < 2);
}

export function waiting(road, step) {
  const s = road.steps[step];
  if (!s) return [];
  const mode = MODES[road.mode];
  const there = new Set();
  for (const id of s.foes) for (const t of typesOf(id, step, mode)) there.add(t);
  if (s.boss) for (const t of typesOf(s.boss, step, mode)) there.add(t);
  there.delete("plain");
  return [...there];
}

// A bag has to be able to hurt anything it meets, since some types do
// nothing at all to others. So your last three plain hits, or the last
// thing you've got that works on somebody, can't be swapped or sent home.
const hits = (c) => CARDS[c.id].ops.some((o) => o.do === "hit") || CARDS[c.id].kind === "summon";
export function canPost(deck, card) {
  if (!hits(card)) return deck.length > 8;
  const left = deck.filter((c) => c !== card && hits(c));
  return deck.length > 8 && ["plain", ...KINDS_OF_HURT].every((t) => left.filter((c) => matchup(CARDS[c.id].type, [t]) > 0).length >= 3);
}

export const seasonOf = (run, bagTypes = []) => [...new Set([...run.road.season, ...bagTypes])];
export const typesIn = (deck) => [...new Set(deck.map((id) => CARDS[id].type).filter((t) => t && t !== "plain"))];

// Who turns up in one fight.
export function party(rng, road, step) {
  const mode = MODES[road.mode];
  const { foes } = road.steps[step];
  let n = 1;
  if (step > 1 || rng() < mode.crowd * 0.4) while (n < mode.most && rng() < mode.crowd * (n === 1 ? 1 : 0.25 + step * 0.06)) n += 1;
  // Threes start at the fourth stop, and it's never three of the same.
  if (step < 4) n = Math.min(n, 2);
  // Gangs come in gangs.
  const out = [rng.pick(foes)];
  while (out.length < n) {
    const twice = out.length === 2 && out[0] === out[1];
    out.push(FOES[out[0]].family === "gang" && !twice && rng() < 0.6 ? out[0] : rng.pick(twice && foes.length > 1 ? foes.filter((id) => id !== out[0]) : foes));
  }
  return out;
}

// A new run, as plain data: a save is this and nothing else.
export function beginRun({ seed, mode = "normal", who = "her", bag = "candle", neck = null }) {
  const B = BAGS[bag];
  const max = Math.round(B.hp * MODES[mode].startHp);
  return {
    v: 1, seed, mode, who, neck, bag, hp: max, max, coins: B.coins, pebbles: B.pebbles, keeps: B.keeps.slice(), wear: [], torch: false, step: 0, lamps: [], caught: false,
    deck: B.deck.map((id, i) => ({ id, up: 0, uid: `s${i}` })), types: typesIn(B.deck), road: dealRun(seed, mode),
  };
}
