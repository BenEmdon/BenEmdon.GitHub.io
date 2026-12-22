/*
  The Long Road to Dawnspire: what a fight's worth.

  Pure sums and draws, no page. The screen and the simulator both use
  these, so what the test players win is what you win.
*/

import { mulberry32, hash } from "./pixels.js?v=k3";
import { CARDS, KEEPS, CORNERS, KINDS_OF_HURT, offerCards, offerKeeps, canBetter } from "./cards.js?v=k3";
import { hasCard, hasKeep } from "./levels.js?v=k3";
import { MODES, needs, seasonOf, typesIn } from "./run.js?v=k3";

export const stream = (run, name) => mulberry32(hash(`${run.seed}/loot/${name}`));

export const PAY = {
  room: (step, n) => 11 + step * 3 + n * 5,
  boss: (step) => 40 + step * 5,
  coins: (step) => 28 + step * 5,
  heart: (n) => 14 + n * 4,
  heartMax: 2,
  skip: 8, // for leaving the cards
};
export const PRICE = { card: 45, better: 40, post: 40, bed: 45, oil: 35 };

export const mode = (run) => MODES[run.mode];
export function earn(run, n) { const v = Math.round(n * (run.keeps.includes("coin") ? 1.5 : 1)); run.coins += v; return v; }
export function heal(run, n) { const v = Math.min(run.max - run.hp, Math.round(n)); run.hp += v; return v; }

let count = 0;
export function put(run, c) { count = Math.max(count, run.deck.length) + 1; const o = { id: c.id, up: c.up || 0, uid: `c${count}${Math.floor(Math.random() * 1e6)}` }; run.deck.push(o); return o; }

// What's in the bag you started with counts as in season.
export const season = (run) => seasonOf(run, run.types || []);
export function cards(run, name, n = 3, bonus = 0) {
  return offerCards(stream(run, name), n + (run.keeps.includes("mirror") ? 2 : 0), run.step * 0.55, null, bonus, { season: season(run), need: needs(run, run.step), known: run.step < 3 ? [] : null, has: (id) => hasCard(id, run.level) });
}

// Which cornerstone your deck is leaning towards: the ones most like it first.
export const THEMES = {
  longburn: ["match", "torch", "coals", "flare", "kindling", "stoke", "brazier", "bonfire", "imp", "flame", "firewater", "cracker", "creep"],
  keep: ["buckler", "parry", "bash", "plate", "armour", "window", "forge", "cairn", "rampart", "cobble", "rink", "bramble"],
  everybody: ["cat", "hedgehog", "imp", "flame", "snowman", "cloud", "squire", "bear", "gnome", "gargoyle", "firefly", "bat", "whistle", "banner", "boots", "tinhat", "wings", "helping", "collar"],
  oldstorm: ["spark", "static", "quick", "clap", "vane", "kindling", "acorn", "snowball", "whisper", "breath", "bargain", "fizz", "jar", "glint", "tiptoe"],
  oldsword: ["whetstone", "flurry", "gravel", "spark", "blizzard", "heavy", "sword", "firewater", "acorn", "parry"],
  rosequeen: ["whip", "bramble", "hedge", "vines", "collar", "overgrow", "hedgehog"],
  deadwinter: ["icicle", "snap", "rink", "freeze", "blizzard", "window", "snowman", "dazzle", "snowball", "bucket"],
  perfectplan: ["bucket", "rug", "cracker", "jaws", "decoy", "vines"],
  badcompany: ["pinch", "bargain", "creep", "listener", "night"],
};
export function corners(run, name) {
  const rng = stream(run, name);
  const curses = run.deck.filter((c) => CARDS[c.id].kind === "curse").length;
  const score = (id) => run.deck.filter((c) => THEMES[id].includes(c.id)).length + (id === "badcompany" ? curses * 2 : 0) + rng() * 0.8;
  const list = CORNERS.filter((id) => hasCard(id, run.level)).map((id) => [score(id), id]).sort((a, b) => b[0] - a[0]).map((o) => o[1]);
  // The best two for what you've got, and one you weren't expecting.
  return [list[0], list[1], rng.pick(list.slice(2))].map((id) => ({ id, up: 0 }));
}

export const keeps = (run, name, tier, n = 3) => offerKeeps(stream(run, name), n, run.keeps, tier, (id) => hasKeep(id, run.level));
const GEAR = { crown: "crown", hat: "hat", veil: "veil", cloak: "cloak", bramblecape: "bramble-cape", mothcape: "moth-cape", toolbox: "gloves", oddgloves: "odd-gloves", slippers: "slippers" };
export const worn = (run) => [...run.keeps.filter((k) => GEAR[k]).map((k) => GEAR[k]), ...(run.torch ? ["torch"] : [])];
export const swaps = (run, id) => { const { slot } = KEEPS[id]; const old = slot && run.keeps.find((k) => KEEPS[k].slot === slot); return old ? KEEPS[old].name : ""; };
export function takeKeep(run, id) {
  // One thing on your head, one on your back, one on your hands and one on your feet.
  const slot = KEEPS[id].slot;
  const old = slot && run.keeps.find((k) => KEEPS[k].slot === slot);
  if (old) run.keeps.splice(run.keeps.indexOf(old), 1);
  run.keeps.push(id);
  run.wear = worn(run);
  if (id === "shell") { run.max += 20; run.hp += 20; }
  if (id === "heart") { run.max = Math.round((run.max * 2) / 3); run.hp = Math.min(run.hp, run.max); }
}
export const betterable = (run) => run.deck.filter(canBetter);
export const typesOfBag = (deck) => typesIn(deck.map((c) => c.id || c));
export { KINDS_OF_HURT, KEEPS };
