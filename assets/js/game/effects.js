/*
  What a choice does. Somebody offers you something, you pick, and one or
  more of these happen. The names are written up in the game plan, and the
  events themselves (who, where, what they say) belong to the world.

  Nothing here draws. fights.js puts up a sheet when you've got to pick.
*/
import { CARDS, KEEPS, TYPES, KIND, STATUS, nameOf, bad } from "./cards.js?v=k3";
import { FOES } from "./foes.js?v=k3";
import { canPost, party } from "./run.js?v=k3";
import * as L from "./loot.js?v=k3";
import { hasCard, hasKeep } from "./levels.js?v=k3";

export const STARTS = ["block", "energy", "draw", "power", "thorns", "burn", "chill", "shock"];
const CURSED = STATUS.filter((id) => id !== "bruise");
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const kindName = (k) => (KIND[k] ? KIND[k].name : k);
const name = (what) => (TYPES[what] ? TYPES[what].name : what === "any" || what === true ? "" : kindName(what));
const fits = (id, what) => what === "any" || what === true || CARDS[id].type === what || CARDS[id].kind === what;
const part = (run, v) => (typeof v === "string" ? Math.round((run.max * parseFloat(v)) / 100) : v);
export const cutable = (run) => run.deck.filter((c) => bad(c) || canPost(run.deck, c));
// The worst first: the ones that stay however often you play them.
export const curses = (run) => run.deck.filter(bad).sort((a, b) => (CARDS[b.id].kind === "curse") - (CARDS[a.id].kind === "curse"));
const plain = (run) => run.deck.filter((c) => !bad(c));

/* ---------- can you pay for it ---------- */

export function can(run, does) {
  let { coins, hp } = run;
  for (const e of does) {
    if (e.coins < 0) coins += e.coins;
    const h = e.hp === undefined ? 0 : part(run, e.hp);
    if (h < 0) hp += h;
    if (e.max < 0 && run.max + e.max < 20) return false;
    if (e.max < 0) hp = Math.min(hp, run.max + e.max);
    if (e.cut && !cutable(run).length) return false;
    if (e.better && !L.betterable(run).length) return false;
    if ((e.copy || e.swap) && !plain(run).length) return false;
    if (e.lift && !curses(run).length) return false;
    if (e.bless && !curses(run).length && run.hp >= run.max) return false;
    if (e.lose === "keep" && !run.keeps.length) return false;
    if (e.bounty && run.bounty) return false;
  }
  return coins >= 0 && hp > 0;
}

/* ---------- in words ---------- */

const STARTWORDS = { block: (n) => `${n} block`, energy: (n) => `${n} more energy`, draw: (n) => `${many(n, "more card")}`, power: (n) => `${n} power`, thorns: (n) => `${n} thorns`, burn: (n) => `${n} burn on you`, chill: (n) => `${n} chill on you`, shock: (n) => `${n} shock on you` };
export function says(does, run = null) {
  // The same thing twice is said once.
  const twice = does.filter((e) => e.better), two = twice.length > 1 && twice.every((e) => e.better === twice[0].better);
  return does.map((e) => {
    if (two && e.better) return e !== twice[0] ? "" : e.better === "random" ? `${twice.length} of your cards get better.` : `Make ${twice.length} cards better.`;
    if (e.coins) return e.coins > 0 ? `Get ${e.coins} coins.` : `Pay ${-e.coins} coins.`;
    if (e.hp !== undefined) { const n = run ? part(run, e.hp) : e.hp; return `${parseFloat(n) > 0 ? "Heal" : "Lose"} ${`${n}`.replace("-", "")} HP.`; }
    if (e.max) return `${Math.abs(e.max)} ${e.max > 0 ? "more" : "less"} HP for good.`;
    if (e.card) return `Pick ${["", "a", "an uncommon or better", "a rare", "a very silly"][e.rare || 1]} ${name(e.card) ? `${name(e.card)} ` : ""}card.`.replace(/a (Ice|Artifact)/, "an $1");
    if (e.give) return CARDS[e.give] ? `Get ${nameOf({ id: e.give })}.` : `Get a lucky ${name(e.give) ? `${name(e.give)} ` : ""}card.`;
    if (e.cut) return e.cut === "random" ? "Lose a card, any card." : "Be rid of a card.";
    if (e.better) return e.better === "random" ? "One of your cards gets better." : "Make a card better.";
    if (e.copy) return "Have one of your cards twice.";
    if (e.swap) return "Swap a card for a lucky one.";
    if (e.curse) return CARDS[e.curse] ? `${CARDS[e.curse].name} gets into your deck.` : e.curse > 1 ? `${e.curse} Status cards get into your deck.` : "A Status card gets into your deck.";
    if (e.lift) return "Lose your worst Status card for good.";
    if (e.bless) return "Every Status card out of your deck for good, and all your HP back.";
    if (e.keep) return e.keep > 1 ? "Pick a special keepsake." : "Pick a keepsake.";
    if (e.lose === "keep") return "Give up a keepsake.";
    if (e.bounty) return `Beat ${e.n || 1} ${FOES[e.bounty].name.replace(/^The /, "")}${(e.n || 1) > 1 ? "s" : ""}, then: ${says(e.pays, run)}`;
    if (e.steer) return `Your next ${many(e.n || 3, "prize")} will each have a ${name(e.steer)} card.`.replace(/a (Ice|Artifact)/, "an $1").replace("next 1 prize will each", "next prize will");
    if (e.steerkeep) return `The next keepsakes will suit ${name(e.steerkeep)}.`;
    if (e.next) return `Start your next ${(e.n || 1) > 1 ? `${e.n} fights` : "fight"} with ${Object.entries(e.next).map(([k, n]) => STARTWORDS[k](n)).join(" and ")}.`;
    if (e.fight) return `${e.hard ? "A hard fight" : "A fight"}. Win, and: ${says(e.pays || [], run) || "nothing but pride."}`;
    if (e.wheel) return "Spin it and see.";
    return "";
  }).filter(Boolean).join(" ");
}

/* ---------- the ones with nothing to pick ---------- */

// Prices first, whatever order they were written in.
export const inOrder = (does) => { const cost = (e) => (e.coins < 0 || (e.hp !== undefined && parseFloat(e.hp) < 0) || e.max < 0 || e.lose || e.curse || e.cut === "random" ? 0 : e.fight ? 2 : 1); return does.slice().sort((a, b) => cost(a) - cost(b)); };

export const openFor = (run, what, rare = 1) => Object.keys(CARDS).filter((id) => CARDS[id].rare >= Math.max(1, rare) && CARDS[id].rare < (rare >= 4 ? 6 : 4) && hasCard(id, run.level) && fits(id, what));
// A lucky one, commons more often than not.
export function lucky(run, rng, what, rare = 1) {
  const all = openFor(run, what, rare);
  const best = rng() < 0.12 ? 3 : rng() < 0.35 ? 2 : 1;
  const list = all.filter((id) => CARDS[id].rare === Math.max(best, rare));
  const from = list.length ? list : all;
  return from.length ? rng.pick(from) : null;
}
export function threeOf(run, rng, what, rare = 1) {
  if (what === "any" && rare < 2) return null; // the ordinary offer does it better
  const out = [];
  for (let k = 0; k < 40 && out.length < 3; k += 1) { const id = lucky(run, rng, what, rare); if (id && !out.includes(id)) out.push(id); }
  return out.map((id) => ({ id, up: 0 }));
}

// Does the simple ones, and says what happened. Returns undefined for one that wants a sheet.
export function quietly(run, e, rng) {
  if (e.coins) { if (e.coins > 0) L.earn(run, e.coins); else run.coins += e.coins; return { coins: e.coins }; }
  if (e.hp !== undefined) { const n = part(run, e.hp); if (n > 0) L.heal(run, n); else run.hp = Math.max(1, run.hp + n); return { hp: n }; }
  if (e.max) { run.max += e.max; run.hp = e.max > 0 ? run.hp + e.max : Math.min(run.hp, run.max); return { max: e.max }; }
  if (e.give) { const id = CARDS[e.give] ? e.give : lucky(run, rng, e.give, e.rare); if (id) L.put(run, { id }); return { got: id }; }
  if (e.cut === "random") { const l = cutable(run).filter((c) => !bad(c)); if (!l.length) return {}; const c = rng.pick(l); run.deck.splice(run.deck.indexOf(c), 1); return { lost: c.id, was: c }; }
  if (e.better === "random") { const l = L.betterable(run); if (!l.length) return {}; const c = rng.pick(l); c.up = Number(c.up || 0) + 1; return { bettered: c }; }
  if (e.curse) { const ids = CARDS[e.curse] ? [e.curse] : rng.shuffle(CURSED).slice(0, e.curse); for (const id of ids) L.put(run, { id }); return { cursed: ids }; }
  if (e.lift) { const l = curses(run); if (!l.length) return {}; const c = l[0]; run.deck.splice(run.deck.indexOf(c), 1); return { lost: c.id, was: c }; }
  if (e.bless) { const l = curses(run); run.deck = run.deck.filter((c) => !bad(c)); const n = L.heal(run, run.max); return { blessed: l.map((c) => c.id), hp: n }; }
  if (e.bounty) { run.bounty = { foe: e.bounty, n: e.n || 1, left: e.n || 1, pays: e.pays }; return { bounty: e.bounty }; }
  if (e.steer) { run.steer = { what: e.steer, left: e.n || 3 }; return { steer: e.steer }; }
  if (e.steerkeep) { run.steerkeep = e.steerkeep; return { steer: e.steerkeep }; }
  if (e.next) { (run.next ||= []).push({ ...e.next, left: e.n || 1 }); return { next: e.next }; }
  return undefined;
}
export function spin(rng, wheel) {
  const all = wheel.reduce((n, [w]) => n + w, 0);
  let r = rng() * all;
  for (let i = 0; i < wheel.length; i += 1) { r -= wheel[i][0]; if (r <= 0) return i; }
  return wheel.length - 1;
}

/* ---------- what's owed later ---------- */

// After a fight: who you beat, against what you promised. Gives back what's to be paid.
export function count(run, foes) {
  const b = run.bounty;
  if (!b) return null;
  b.left -= foes.filter((id) => id === b.foe).length;
  if (b.left > 0) return null;
  run.bounty = null;
  return b.pays;
}
export const bounty = (run) => (run.bounty ? { ...run.bounty, name: FOES[run.bounty.foe].name, text: `Beat ${run.bounty.left} more ${FOES[run.bounty.foe].name.replace(/^The /, "")}${run.bounty.left > 1 ? "s" : ""}.` } : null);
// A creature you're sure to meet somewhere in what's left of the road.
export const likely = (run, rng) => { const seen = {}; for (let i = 0; i < 12; i += 1) for (const id of party(rng, run.road, Math.max(1, run.step))) seen[id] = (seen[id] || 0) + 1; return Object.entries(seen).sort((a, b) => b[1] - a[1])[0][0]; };
export { hasKeep, KEEPS };
