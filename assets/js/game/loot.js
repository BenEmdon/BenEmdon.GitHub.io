/*
  The Long Road to Dawnspire: what a fight's worth.

  Pure sums and draws, no page. The screen and the simulator both use
  these, so what the test players win is what you win.
*/

import { mulberry32, hash } from "./pixels.js?v=k3";
import { CARDS, KEEPS, CORNERS, FAMILIES, KINDS_OF_HURT, famsOf, bad, offerCards, offerKeeps, canBetter } from "./cards.js?v=k3";
import { hasCard, hasKeep } from "./levels.js?v=k3";
import { MODES, needs, typesIn, familyOf, famsFor } from "./run.js?v=k3";

export const stream = (run, name) => mulberry32(hash(`${run.seed}/loot/${name}`));

export const PAY = {
  room: (step, n) => 11 + step * 3 + n * 5,
  boss: (step) => 40 + step * 5,
  denHeal: 0.4, // how much of a boss's rest you get for one you went looking for
  coins: (step) => 28 + step * 5,
  heart: (n) => 14 + n * 4,
  heartMax: 2,
  skip: 8, // for leaving the cards
};
export const PRICE = { card: 45, better: 40, post: 40, bed: 45, oil: 35, keep: 120, special: 180 };
// Being rid of a card costs more every time you do it.
export const postPrice = (run) => PRICE.post + 20 * (run.posted || 0);

export const mode = (run) => MODES[run.mode];
export function earn(run, n) { const v = Math.round(n * (run.keeps.includes("coin") ? 1.5 : 1)); run.coins += v; return v; }
export function heal(run, n) { const v = Math.min(run.max - run.hp, Math.round(n)); run.hp += v; return v; }

let count = 0;
export function put(run, c) { count = Math.max(count, run.deck.length) + 1; const o = { id: c.id, up: c.up || 0, uid: `c${count}${Math.floor(Math.random() * 1e6)}` }; run.deck.push(o); return o; }

// Cards to choose from. least: nothing commoner than that.
export function cards(run, name, n = 3, bonus = 0, least = 1) {
  const out = offerCards(stream(run, name), n + (run.keeps.includes("mirror") ? 2 : 0), run.step, { bonus, least, own: familyOf(run), fams: famsFor(run), need: least > 1 ? [] : needs(run, run.step), known: run.step < 3 ? [] : null, has: (id) => hasCard(id, run.level) });
  // Somebody on the road put in a word for you: one of these is what you asked for.
  const s = run.steer;
  if (s && s.left > 0) {
    const fits = (id) => s.what === "any" || CARDS[id].type === s.what || CARDS[id].kind === s.what;
    const list = Object.keys(CARDS).filter((id) => CARDS[id].rare > 0 && CARDS[id].rare < 4 && hasCard(id, run.level) && fits(id) && !out.some((c) => c.id === id));
    if (!out.some((c) => fits(c.id)) && list.length) { const rng = stream(run, `steer/${name}`); const rare = Math.max(1, ...out.map((c) => Math.min(3, CARDS[c.id].rare))); const best = list.filter((id) => CARDS[id].rare <= rare); out[0] = { id: rng.pick(best.length ? best : list), up: 0 }; }
    s.left -= 1;
    if (!s.left) run.steer = null;
  }
  return out;
}
const SUITS = { fire: ["matchbox", "drum"], ice: ["tray"], lightning: ["rod", "lens"], growth: ["thistle", "bramblecape", "rosethorn"], dark: ["veil", "halo"], crush: ["key", "lens"], pierce: ["key", "lens"], strike: ["oddgloves", "bells"], guard: ["thimble", "cloak"], spell: ["hat", "drum"], summon: ["bell", "treats", "crown"], trap: ["mapkit", "toolbox"], charm: ["toolbox"], artifact: ["lantern"], potion: ["cork"] };

// How many of a deck's cards belong to each family.
export const leaning = (run) => { const n = {}; for (const c of run.deck) for (const f of famsOf(c.id)) n[f] = (n[f] || 0) + 1; return n; };
export function corners(run, name) {
  const rng = stream(run, name);
  const own = familyOf(run);
  const here = [own, ...famsFor(run)];
  const n = leaning(run);
  const score = (f) => (n[f] || 0) + (f === own ? 3 : 0) + (here.includes(f) ? 2 : 0) + (f === "shadow" ? run.deck.filter(bad).length : 0) + rng() * 0.8;
  const list = Object.keys(FAMILIES).filter((f) => f === own || hasCard(FAMILIES[f].corner, run.level)).map((f) => [score(f), f]).sort((a, b) => b[0] - a[0]).map((o) => FAMILIES[o[1]].corner);
  // The best two for what you've got, and one you weren't expecting.
  return [list[0], list[1], rng.pick(list.slice(2))].filter(Boolean).map((id) => ({ id, up: 0 }));
}
void CORNERS;

export function keeps(run, name, tier, n = 3) {
  const out = offerKeeps(stream(run, name), n, run.keeps, tier, (id) => hasKeep(id, run.level));
  if (run.steerkeep) {
    const list = (SUITS[run.steerkeep] || []).filter((id) => hasKeep(id, run.level) && !run.keeps.includes(id) && !out.includes(id));
    if (list.length && out.length && !out.some((id) => (SUITS[run.steerkeep] || []).includes(id))) out[0] = list[0];
    run.steerkeep = null;
  }
  return out;
}
const GEAR = { crown: "crown", hat: "hat", veil: "veil", cloak: "cloak", bramblecape: "bramble-cape", mothcape: "moth-cape", toolbox: "gloves", oddgloves: "odd-gloves", slippers: "slippers" };
// What's on you. The torch isn't: it's in your hand or it's put away (inHand).
export const worn = (run) => run.keeps.filter((k) => GEAR[k]).map((k) => GEAR[k]);
export const inHand = (run) => (run ? [...(run.wear || []).filter((g) => g !== "torch"), ...(run.torch && run.torchUp ? ["torch"] : [])] : []);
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
export function dropKeep(run, id) {
  const i = run.keeps.indexOf(id);
  if (i < 0) return;
  run.keeps.splice(i, 1);
  run.wear = worn(run);
  if (id === "shell") { run.max -= 20; run.hp = Math.min(run.hp, run.max); }
  if (id === "heart") run.max = Math.round(run.max * 1.5);
}
export const betterable = (run) => run.deck.filter(canBetter);
export const typesOfBag = (deck) => typesIn(deck.map((c) => c.id || c));
export { KINDS_OF_HURT, KEEPS };

export const CHEST = { rare: 0.35, keep: 0.3 }; // how much luckier a rare chest is, and how often it's a keepsake
// What's lying about. Mostly HP and coins, and HP more often when you need it.
export function pickup(run, name) {
  const rng = stream(run, `pickup/${name}`);
  const q = rng();
  const low = run.hp < run.max * 0.5;
  if (q > 0.97) { const id = offerKeeps(rng, 1, run.keeps, 1, (k) => hasKeep(k, run.level))[0]; if (id) { takeKeep(run, id); return { keep: id }; } }
  if (q > 0.84) { const [c] = cards(run, `pickup/${name}`, 1); if (c) { put(run, c); return { card: c.id }; } }
  if (q < (low ? 0.55 : 0.32) && run.hp < run.max) return { hp: heal(run, 6 + rng.int(5) + run.step) };
  return { coins: earn(run, 9 + rng.int(8) + run.step * 3) };
}
