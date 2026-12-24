/*
  The Long Road to Dawnspire: what a seed decides.

  Home is first and Dawnspire is last. Between them: three of the four
  road areas in any order, then one of the two ways into the castle. The
  seed also deals who lives in each area, who's waiting at the end of it,
  and which types of card this run deals in.

  Monsters and cards are dealt together. Your bag brings a family of cards,
  and the road brings three more: the ones that are best at the creatures on
  it that your bag isn't good at. Then, for as long as your bag has fewer than
  two answers to a type that's waiting at this stop or the next, the first
  card in every offer is one. It starts at home, where you choose one of
  three before you've met anybody. While anything's still missing, the first
  room of a stop always pays in cards. All of that is on the main road, never
  down a side way. (See familiesFor() and needs().) The same word and the same
  bag are always the same run.
*/

import { mulberry32, hash } from "./pixels.js?v=k3";
import { CARDS, BAGS, FAMILIES, answers } from "./cards.js?v=k3";
import { FOES, WALKERS, TOWER, isDrawn, endsAt } from "./foes.js?v=k3";
import { only } from "./later.js?v=k3";

export const ROAD = ["desert", "seaside", "forest", "field"];
export const WAYS_IN = ["halls", "cellars"];
export const LAST = 5;
export const FIGHTS = [0, 2, 3, 3, 3, 1]; // ordinary ones at each stop
export const TORCH_AT = 2; // always at the second stop, just before the big one

/*
  One game, and it's a hard one: you're meant to lose, and to get further
  each time with a different idea. Story mode is the same game with half the
  HP on everybody else, and you can't stay down. It's for looking round, and
  it isn't tuned. The numbers in "normal" are the only ones that are.
*/
// walkers and bosses: how hard each stop bites, on top of the steady climb.
const REAL = { name: "Normal", hp: 1, hit: 1.05, crowd: 0.9, most: 3, rest: 6, ambush: 0.25, ult: 1, heal: 0.25, startHp: 1, walkers: [1, 1.32, 1.15, 1.08, 1.08, 1.02, 1.08], bosses: [1, 1.18, 1.12, 1.08, 1.12, 1.14, 1.22] };
export const MODES = { normal: REAL, story: { ...REAL, name: "Story", hp: 0.5, story: true } };
export const modeOf = (name) => (name === "story" || name === "easy" ? "story" : "normal"); // saves and words from when there was an Easy

// Three bags on the wall at home, dealt by the seed: two you can lean on,
// and one that needs care. That's what keeps a hard road beatable.
const STEADY = ["tin", "wriggling", "candle", "trapper", "briar"];
export function bagsFor(word) {
  const rng = mulberry32(hash(`${word}/bags`));
  const all = rng.shuffle(Object.keys(BAGS));
  return rng.shuffle([...all.filter((b) => STEADY.includes(b)).slice(0, 2), all.find((b) => !STEADY.includes(b))]);
}

export function dealRun(word, modeName = "normal", level = undefined) {
  modeName = modeOf(modeName);
  const mode = MODES[modeName];
  const rng = mulberry32(hash(`${word}/road`));
  const order = ["wick", ...rng.shuffle(only("area", ROAD, level)).slice(0, 3), rng.pick(only("area", WAYS_IN, level)), "dawnspire"];
  const steps = order.map((area, step) => {
    if (step === 0) return { step, area, foes: [], boss: null };
    // Three kinds for each area out of everybody who lives there. No wolves
    // before the torch. Where there aren't three yet, a skeleton makes it up.
    const at = step === LAST ? TOWER.filter(isDrawn) : only("foe", WALKERS.filter(isDrawn), level).filter((id) => FOES[id].home.includes(area) && !FOES[id].temple && (step > TORCH_AT || FOES[id].family !== "wolf"));
    if (at.length < 3 && !at.includes("skeleton")) at.push("skeleton");
    const list = rng.shuffle(at);
    const foes = [];
    for (const id of list) if (foes.length < 3 && !foes.some((o) => FOES[o].family === FOES[id].family && list.length > 3)) foes.push(id);
    for (const id of list) if (foes.length < 3 && !foes.includes(id)) foes.push(id);
    // Who's in the temple at the end of it: somebody of the place's own, or its hardest.
    const temple = step === LAST ? [] : WALKERS.filter((id) => isDrawn(id) && FOES[id].temple && FOES[id].home.includes(area));
    return { step, area, foes, temple: temple.length ? [...rng.shuffle(temple).slice(0, 2), rng.pick(foes)] : foes.slice(), boss: null }; // and one from outside, so it isn't all stone
  });
  // Nobody's at the end of two areas in one run.
  const deal = (step, used) => {
    if (step === LAST) { const list = endsAt("dawnspire"); steps[step].boss = list.find((id) => !used.includes(id)) || list[0]; return true; }
    for (const id of rng.shuffle(endsAt(steps[step].area))) if (!used.includes(id)) { steps[step].boss = id; if (deal(step + 1, [...used, id])) return true; }
    return false;
  };
  deal(1, []);

  // How many are out there that each sort of hurt is good against, counting big ones double.
  const force = {};
  for (const f of everybody(steps)) for (const t of f.weak) force[t] = (force[t] || 0) + (f.boss ? 2 : 1);
  return { word, mode: modeName, steps, force };
}
const everybody = (steps) => steps.flatMap((s) => [...s.foes, ...(s.boss ? [s.boss] : [])].map((id) => FOES[id]));

// The road's three families, for somebody carrying this one. Between them there's something for everybody.
export function familiesFor(road, own) {
  const all = everybody(road.steps);
  const rng = mulberry32(hash(`${road.word}/families/${own}`));
  const ids = Object.keys(FAMILIES).filter((f) => f !== own);
  const most = own ? 3 : 4;
  const sets = [];
  const pick = (from, had) => { if (had.length === most) { sets.push(had); return; } from.forEach((f, i) => pick(from.slice(i + 1), [...had, f])); };
  pick(ids, []);
  // Snares and friends are a bit of everything, so they only half count as an answer.
  const good = (f, set) => set.reduce((n, id) => { const t = FAMILIES[id].types.filter((q) => f.weak.includes(q)).length; return n + (t ? (FAMILIES[id].types.length > 2 ? 0.5 : 1) : 0); }, 0);
  const short = (set) => all.reduce((n, f) => n + Math.max(0, 1 - good(f, own ? [own, ...set] : set)) * (f.boss ? 2 : 1), 0);
  const scored = sets.map((set) => [short(set), set]);
  const least = Math.min(...scored.map((o) => o[0]));
  return rng.pick(scored.filter((o) => o[0] <= least + 0.5).map((o) => o[1]));
}
export const familyOf = (run) => (BAGS[run.bag] ? BAGS[run.bag].fam : null);
export const famsFor = (run) => (run.fams ||= familiesFor(run.road, familyOf(run)));

// What would help with somebody who's coming, and isn't in this bag yet.
export function needs(run, step) {
  const near = [step, step + 1].flatMap((n) => waiting(run.road, n));
  const have = (f) => run.deck.filter((c) => f.weak.some((t) => answers(c.id, t))).length;
  return [...new Set(near.filter((f) => have(f) < 2).flatMap((f) => f.weak))].filter((t) => [familyOf(run), ...famsFor(run)].some((f) => f && FAMILIES[f].types.includes(t)));
}
export function waiting(road, step) {
  const s = road.steps[step];
  return s ? [...s.foes, ...(s.boss ? [s.boss] : [])].map((id) => FOES[id]) : [];
}

// A bag has to be able to hurt something, so your last three hits can't be swapped or sent home.
const hits = (c) => CARDS[c.id].ops.some((o) => o.do === "hit") || CARDS[c.id].kind === "summon";
export const canPost = (deck, card) => deck.length > 8 && (!hits(card) || deck.filter((c) => c !== card && hits(c)).length >= 3);

export const typesIn = (deck) => [...new Set(deck.map((id) => CARDS[id].type).filter(Boolean))];

// Who turns up in one fight.
export function party(rng, road, step, { temple = false } = {}) {
  const mode = MODES[road.mode];
  const at = road.steps[step];
  const foes = temple && at.temple && at.temple.length ? at.temple : at.foes;
  let n = 1;
  const crowd = mode.crowd * (temple ? 1.15 : 1);
  if (step > 1 || temple || rng() < mode.crowd * 0.4) while (n < mode.most && rng() < crowd * (n === 1 ? 1 : 0.25 + step * 0.06)) n += 1;
  // Threes start at the fourth stop, and it's never three of the same.
  if (step < 4) n = Math.min(n, 2);
  // Gangs come in gangs. Some only ever come alone, and some never do.
  const out = [rng.pick(foes)];
  const first = FOES[out[0]];
  if (first.alone) return out;
  if (first.pack) return Array.from({ length: Math.min(first.pack, step < 2 ? 2 : 3) }, () => out[0]);
  while (out.length < n) {
    const twice = out.length === 2 && out[0] === out[1];
    const others = foes.filter((id) => !FOES[id].alone && !FOES[id].pack);
    out.push(first.family === "gang" && !twice && rng() < 0.6 ? out[0] : rng.pick(twice && others.length > 1 ? others.filter((id) => id !== out[0]) : others.length ? others : out));
  }
  return out;
}

// A new run, as plain data: a save is this and nothing else.
export function beginRun({ seed, mode = "normal", who = "her", bag = "candle", neck = null, level = undefined }) {
  mode = modeOf(mode);
  if (MODES[mode].story) level = undefined; // everything there is, whatever you've found
  const B = BAGS[bag];
  const max = Math.round(B.hp * MODES[mode].startHp);
  const road = dealRun(seed, mode, level);
  return {
    v: 1, seed, mode, who, neck, bag, hp: max, max, coins: B.coins, keeps: B.keeps.slice(), wear: [], torch: false, step: 0, lamps: [], falls: 0,
    deck: B.deck.map((id, i) => ({ id, up: 0, uid: `s${i}` })), types: typesIn(B.deck), road, fams: familiesFor(road, B.fam), level,
  };
}
