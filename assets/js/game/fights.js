/*
  The Long Road to Dawnspire: playing a fight, and everything you can win.

  mount() once on an element that fills the game. Then every call is a
  promise: start() a fight, offer() some cards, look in the bag(). The
  rules (fight.js) decide all of it at once and leave a log behind, and
  this reads the log back one beat at a time, with the picture, the
  noise and the numbers landing together.
*/

import { over, FIRST, LAND } from "./over.js?v=k3";
import { Fight, WEATHER } from "./fight.js?v=k3";
import { Roof } from "./roof.js?v=k3";
import * as K from "./cards.js?v=k3";
import * as L from "./loot.js?v=k3";
import { MODES, canPost, needs, waiting, bagsFor } from "./run.js?v=k3";
import { FOES } from "./foes.js?v=k3";
import { STAGE } from "./backs.js?v=k3";
import * as FX from "./effects.js?v=k3";
import { found } from "./levels.js?v=k3";
import * as Log from "./log.js?v=k3";
import * as V from "./voice.js?v=k3";
import { FightView, LANDS, layout, enough, roomy, tops, hue } from "./fightview.js?v=k3";
import { loadLook, want, picture, long, portrait, somebody, load, fineAt, setFine } from "./figures.js?v=k3";
import { kit, count, kick, Lean, tips, frame, PAINT } from "./kit.js?v=k3";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const el = (tag, cls = "", html = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
// A small picture, by name. Each is painted once and shared from then on.
export const pic = (id, cls = "") => { if (!pics.has(id)) { pics.add(id); fresh.push(id); } return `<i class="lf-pic p-${id.replace(/[^a-z0-9]/gi, "-")} ${cls}"></i>`; };
const pics = new Set();
const fresh = [];
const TYPE_NO = Object.fromEntries(K.KINDS_OF_HURT.map((t, i) => [t, i]));
const RARE = ["", "Common", "Uncommon", "Rare", "Cornerstone", "Legendary"];
const TAU = Math.PI * 2;

let host = null; // where it all goes
let ui = null;
let sound = null;
const still = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const noise = (name, n, more) => { try { if (sound) sound.play(name, n, more); } catch { /* a quiet game is still a game */ } };
const voice = (id, mood) => { try { if (sound && sound.voice) sound.voice(id, mood); } catch { /* same */ } };
const tell = (name, ...a) => { try { if (sound && typeof sound[name] === "function") sound[name](...a); } catch { /* same */ } };
const wait = (ms) => new Promise((r) => setTimeout(r, still() ? Math.min(ms, 120) : ms));

// Paint whatever's been asked for since last time.
// Only what's drawn, without the empty room round it.
function snug(c) {
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let [l, t, r, b] = [c.width, c.height, -1, -1];
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) if (d[(y * c.width + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = y; }
  if (r < 0) return c;
  const o = document.createElement("canvas"); o.width = r - l + 1; o.height = b - t + 1; o.getContext("2d").drawImage(c, -l, -t); return o;
}
export function hang() {
  if (!fresh.length) return;
  const e = document.createElement("style");
  e.className = "lf-pics";
  e.textContent = fresh.splice(0).map((id) => {
    if (id.startsWith("frame:")) { const [, k, t, n] = id.split(":"); return `.${frameClass(k, t, n)}{${frame(k, t, Number(n))}}`; }
    const c = id.startsWith("wee:") ? snug(portrait({ kind: "foe", id: id.slice(4) }, 84, 66)) : id.startsWith("foe:") ? portrait({ kind: "foe", id: id.slice(4) }, 120, 120) : id.startsWith("hero:") ? portrait({ kind: "hero", id: "hero", who: id.slice(5) }, 100, 124) : id.startsWith("face:") ? somebody(id.slice(5)) : picture(id);
    return `.p-${id.replace(/[^a-z0-9]/gi, "-")}{--w:${c.width};--h:${c.height};background-image:url(${c.toDataURL("image/png")})}`;
  }).join("\n");
  document.head.append(e);
}

export function mount(root, { sound: s = null } = {}) {
  host = root;
  sound = s;
  root.classList.add("lf-host");
  kit(root);
  tips(root);
  return loadLook();
}

/* ---------- a card, wherever it turns up ---------- */

const tone = (c) => { const d = K.CARDS[c.id]; return ["curse", "junk"].includes(d.kind) ? "bad" : d.type || "plain"; };
const ring = (c) => { const d = K.CARDS[c.id]; return ["curse", "junk"].includes(d.kind) || d.rare < 2 ? "" : ` k-ring${d.rare}`; };
const typeChip = (t) => `<span class="lf-type k-tag k-${t}">${pic(`small:${t}`)}${K.TYPES[t].name}</span>`;

// What it does as signs and numbers, true right now. `q` is what the rules say it'd do to whoever's marked.
const SIGN = { attack: "kit:attack", block: "small:block", heal: "small:heal", hp: "kit:heart", burn: "small:fire", chill: "small:ice", shock: "small:lightning", thorns: "small:thorns", power: "small:power", draw: "kit:card", energy: "kit:energy" };
const SAYS = { attack: "damage", block: "block", heal: "HP", burn: "burn", chill: "chill", shock: "shock", thorns: "thorns", power: "power", draw: "cards", energy: "energy" };
function effects(c, q = null) {
  const d = K.CARDS[c.id];
  if (["curse", "junk"].includes(d.kind)) return [];
  const out = [];
  const put = (what, n, cls = "", all = false) => out.push({ what, n, cls, all });
  for (const o of d.ops) {
    if (o.quiet) continue;
    const n = typeof o.n === "number" || Array.isArray(o.n) ? K.numOf(o.n, c) : null;
    if (o.do === "hit") {
      if (q) { const one = q.x ? Math.round(q.v / q.x) : n; put("attack", `${q.x === 0 ? 0 : q.v}${q.times > 1 ? `×${q.times}` : ""}`, q.x === 0 ? "is-less" : n !== null && one > n + (c.grown || 0) || q.x > 1 ? "is-more" : (n !== null && one < n) || q.x < 1 ? "is-less" : "", o.all); } else put("attack", n === null ? "?" : `${n + (c.grown || 0)}${typeof o.times === "number" && o.times > 1 ? `×${o.times}` : ""}`, "", o.all);
    } else if (SIGN[o.do]) put(o.do, n, "", o.all);
    else if (o.do === "ally") { const a = K.friendOf(o.n, c.up); put("attack", a.atk, "", a.all); put("hp", a.hp); }
  }
  return out.slice(0, 3);
}
const cell = (e, small) => `<span class="lf-fx lf-fx--${e.what} ${e.cls} ${small || `${e.n}`.length > 2 ? "is-small" : `${e.n}`.length > 1 ? "is-long" : ""}">${pic(SIGN[e.what])}<b>${e.n}</b></span>`;

const frameClass = (k, t, n) => `f-${k}-${t}-${n}`;
const framed = new Set();
function frameOf(c) {
  const d = K.CARDS[c.id];
  const [k, t, n] = [d.kind, tone(c), ["curse", "junk"].includes(d.kind) || d.rare < 2 ? 0 : d.rare];
  const id = frameClass(k, t, n);
  if (!framed.has(id)) { framed.add(id); fresh.push(`frame:${k}:${t}:${n}`); }
  return id;
}
const kindSign = (d) => pic(`kit:${{ strike: "attack", guard: "card" }[d.kind] || (d.kind === "junk" ? "curse" : d.kind)}`);

/* A card. In your hand (q given) it's a name, a picture and either big numbers
   or, on the ones that do something of their own, a few words on gold.
   Everywhere else the words are all there. */
function face(c, { q, cost = null, badge = "", foot = "", warn = "", word = "", mates = [], big = false, ready = false } = {}) {
  const d = K.CARDS[c.id];
  const bad = ["curse", "junk"].includes(d.kind);
  const shown = cost ?? K.costOf(c);
  const fx = effects(c, q);
  const gold = K.starred(c);
  const hand = q !== undefined && !big;
  const words = hand ? K.littleOf(c) : K.textOf(c);
  const sort = K.typeLine(c).filter((x) => !d.type || x !== K.TYPES[d.type].name);
  const all = fx.some((e) => e.all);
  const line = d.kind === "guard" ? pic("small:block") : kindSign(d);
  return `<span class="lf-card__cost">${shown}</span><span class="lf-card__name">${esc(hand ? K.shortOf(c) : K.nameOf(c)).replace(/(Grand|Butter|Thunder)(?=mother|fingers|clap)/, "$1&shy;")}</span>
    <span class="lf-card__art">${pic(`card:${c.id}`)}</span>
    ${fx.length && (words || !hand) ? `<span class="lf-strip">${fx.map((e) => cell(e, fx.length > 1 && !big)).join("")}</span>` : ""}
    <span class="lf-card__text ${gold ? "is-gold" : ""} ${ready ? "is-ready" : ""} ${big && words.length < 22 && !warn && !word ? "k-big" : ""}">${words ? `<span>${esc(words)}</span>` : `<span class="lf-sums lf-sums--${fx.length}">${fx.map((e) => cell(e, fx.length > 2)).join("")}</span>${all ? "<em>hits all</em>" : ""}`}${warn ? `<span class="is-warn">${esc(warn)}</span>` : word ? `<span class="is-word">${esc(word)}</span>` : ""}${mates.length && !warn && !word ? `<span class="is-mates">${mates.map((o) => `<span class="k-tag k-mint">+ ${esc(K.shortOf(o))}</span>`).join("")}</span>` : ""}</span>
    <span class="lf-card__foot">${d.type && !bad && !(hand && sort[0].length > 5) ? pic(`small:${d.type}`) : ""}${hand && ((d.type && !bad) || sort[0].length > 5) ? "" : line}<span>${esc(big || !hand ? sort.slice(0, `${sort[0]}${sort[1] || ""}`.length < (d.type ? 9 : 11) ? 2 : 1).join(" ") : sort[0])}</span></span>
    ${gold ? `<span class="lf-card__star">${pic("kit:star")}</span>` : ""}${badge}${foot}`;
}

export function cardHtml(c, { tag = "button", attrs = "", cost = null, badge = "", foot = "", q, ready = false } = {}) {
  const d = K.CARDS[c.id];
  const bad = ["curse", "junk"].includes(d.kind);
  const shown = cost ?? K.costOf(c);
  return `<${tag} ${tag === "button" ? 'type="button"' : ""} class="lf-card ${frameOf(c)} k-${tone(c)}${ring(c)}${c.up ? " is-up" : ""}" ${attrs} aria-label="${esc(`${K.nameOf(c)}. ${K.typeLine(c).join(", ")}. ${bad ? "" : `${RARE[d.rare] || "Basic"}. `}Costs ${shown}. ${K.textOf(c)}`)}">${face(c, { q, cost, badge, foot, ready })}</${tag}>`;
}

// The one you've picked up: everything it does, in words you can read.
export function bigHtml(c, more) {
  return `<div class="lf-card lf-big ${frameOf(c)} k-${tone(c)}${ring(c)}${c.up ? " is-up" : ""}">${face(c, { ...more, big: true })}</div>`;
}

/* ---------- a sheet over everything ---------- */

function sheet(cls, html) {
  const s = el("div", `lf-sheet ${cls}`, `<div class="lf-sheet__in">${html}</div>`);
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  host.append(s);
  hang(s);
  const first = s.querySelector("[data-first]") || s.querySelector("button");
  if (first) first.focus({ preventScroll: true });
  return s;
}
// Wait for one of the buttons with data-<name>. Arrow keys and numbers work too.
function choice(s, name) {
  return new Promise((done) => {
    const all = () => [...s.querySelectorAll("button:not(:disabled)")].filter((b) => b.offsetParent !== null || !b.isConnected || true);
    s.addEventListener("click", (e) => { const b = e.target.closest(`[data-${name}]`); if (b && s.contains(b) && !b.disabled) done(b); });
    s.addEventListener("keydown", (e) => {
      const list = all();
      const i = list.indexOf(document.activeElement);
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); list[(i + step + list.length) % list.length].focus(); } else if (/^[1-9]$/.test(e.key)) { const b = s.querySelectorAll(`[data-${name}]:not(:disabled)`)[Number(e.key) - 1]; if (b) { e.preventDefault(); done(b); } } else if (e.key === "Escape") { const b = s.querySelector("[data-out]"); if (b) { e.preventDefault(); b.click(); } }
      e.stopPropagation();
    });
  });
}
const close = async (s) => { s.classList.add("is-going"); await wait(180); s.remove(); };

/* ---------- picking cards: the good bit ---------- */

// Face down, then over they go, worst first, so the best comes last.
async function turnOver(s, cards) {
  const list = [...s.querySelectorAll(".lf-flip")];
  await wait(220);
  const order = list.map((e, i) => [K.CARDS[cards[i].id].rare + (cards[i].up ? 0.5 : 0), i]).sort((a, b) => a[0] - b[0]);
  for (const [, i] of order) {
    const { rare } = K.CARDS[cards[i].id];
    if (rare >= 3) { list[i].classList.add("is-humming"); noise("hum", rare); await wait(rare === 5 ? 1100 : rare === 4 ? 760 : 420); }
    list[i].classList.add("is-over");
    if (rare >= 3) list[i].classList.add("is-shown", `is-shown${rare}`);
    noise("flip", rare);
    if (rare >= 4) { s.classList.add("is-shaking"); setTimeout(() => s.classList.remove("is-shaking"), 420); }
    await wait(rare >= 3 ? 420 : 150);
  }
}

async function pickOne(run, cards, { title, line = "", skip = true, cls = "" }) {
  const need = needs(run, run.step).filter((t) => waiting(run.road, run.step).some((f) => f.weak.includes(t) && K.known(run, f.id).includes(t)));
  const good = (c) => need.filter((t) => K.answers(c.id, t));
  const s = sheet(`lf-pick ${cls}`, `<h2>${esc(title)}</h2>${line ? `<p>${esc(line)}</p>` : ""}
    <div class="lf-row">${cards.map((c, i) => { const g = good(c); const mine = [...new Set(run.deck.filter((x) => K.together(c.id, x.id)).map((x) => K.nameOf({ id: x.id })))]; const many = run.deck.filter((x) => K.together(c.id, x.id)).length; return `<div class="lf-flip" style="--i:${i}"><div class="lf-flip__back k-cobalt"></div>${cardHtml(c, { attrs: `data-take="${i}"`, foot: `<span class="lf-card__rare k-tag k-cream">${RARE[K.CARDS[c.id].rare]}</span>`, badge: many > 1 ? `<span class="lf-card__good k-tag k-sun" data-tip="Works well with your ${esc(mine.slice(0, 4).join(", "))}">goes with ${many}</span>` : g.length ? `<span class="lf-card__good k-tag k-mint" title="Somebody ahead is weak to ${esc(K.TYPES[g[0]].name)}">good ahead</span>` : "" })}</div>`; }).join("")}</div>
    <div class="lf-foot">${skip ? `<button type="button" class="lf-btn" data-take="no" data-out>Leave them (+${L.PAY.skip} coins)</button>` : ""}<button type="button" class="lf-btn lf-btn--quiet" data-look>Your deck (${run.deck.length})</button></div>`);
  s.addEventListener("click", (e) => { if (e.target.closest("[data-look]")) bag(run); });
  await turnOver(s, cards);
  s.querySelector("[data-take]").focus({ preventScroll: true });
  const b = await choice(s, "take");
  if (b.dataset.take === "no") { Log.offered(title, cards, null); run.coins += L.PAY.skip; noise("coins", 2); await close(s); return null; }
  const c = cards[Number(b.dataset.take)];
  Log.offered(title, cards, Number(b.dataset.take));
  const { rare } = K.CARDS[c.id];
  L.put(run, c);
  b.closest(".lf-flip").classList.add("is-taken");
  s.classList.add("is-took");
  noise("take", rare);
  await wait(rare >= 4 ? 1300 : rare === 3 ? 900 : 520);
  await close(s);
  return c.id;
}

export async function offer(run, { n = 3, bonus = 0, least = 1, name = `offer${run.deck.length}`, title = "Take one card" } = {}) {
  const list = L.cards(run, name, n, bonus, least);
  return pickOne(run, list, { title, line: "" });
}

export async function corner(run, name = `corner${run.step}`) {
  return pickOne(run, L.corners(run, name), { title: "A cornerstone", line: "Build everything else on it. It's in every opening hand.", skip: false, cls: "lf-pick--corner" });
}

// A chest: cards to pick from. A rare one has better cards, and now and then a keepsake instead.
export async function chest(run, { rare = false, name = `chest${run.deck.length}` } = {}) {
  Log.found(rare ? "rare chest" : "chest");
  if (rare && L.stream(run, `chest/${name}`)() < L.CHEST.keep) return keep(run, { tier: 1, name, title: "Something else in here" });
  return offer(run, { name, bonus: rare ? L.CHEST.rare : 0, title: "Take one card" });
}
// Something lying on the ground: HP, coins, or once in a while a card or a keepsake. Gives back
// { hp }, { coins }, { card } or { keep }, already yours, and `text` for whoever says it.
export function pickup(run, name) {
  const got = L.pickup(run, name);
  noise(got.hp ? "heal" : got.coins ? "coins" : "prize", 3);
  got.text = got.hp ? `${got.hp} HP back.` : got.coins ? `${got.coins} coins.` : got.card ? `A card: ${K.CARDS[got.card].name}.` : `${K.KEEPS[got.keep].name}. ${K.KEEPS[got.keep].text}`;
  Log.found("picked up", got.text);
  return got;
}

/* ---------- looking through your cards ---------- */

// What each sort of hurt is good for. There's no table of who beats whom: every
// creature has its own weak spots, and you find them by hitting it.
function chart() {
  return `<div class="lf-kinds">${Object.entries(K.TYPES).map(([t, d]) => `<div class="lf-kind">${typeChip(t)}<span>${esc(d.does)}</span></div>`).join("")}</div>
    <p>Every creature has one or two weak spots, and something it shrugs off. Hit it to find out, and it's remembered from then on.</p>`;
}

export async function bag(run, piles = null) {
  const sorted = run.deck.slice().sort((a, b) => K.CARDS[b.id].rare - K.CARDS[a.id].rare || a.id.localeCompare(b.id));
  const keepsHtml = run.keeps.length ? `<div class="lf-keeps">${run.keeps.map((id) => `<div class="k-box k-cream lf-keep">${pic(`keep:${K.KEEPS[id].icon}`)}<b>${esc(K.KEEPS[id].name)}</b><span>${esc(K.KEEPS[id].text)}</span></div>`).join("")}</div>` : "";
  const s = sheet("lf-bag", `<div class="lf-tabs" role="tablist"><button type="button" class="lf-btn is-on" data-tab="deck" data-first>Deck (${run.deck.length})</button><button type="button" class="lf-btn" data-tab="keeps">Keepsakes (${run.keeps.length})</button><button type="button" class="lf-btn" data-tab="types">Types</button><button type="button" class="lf-btn" data-log-open>Log</button><button type="button" class="lf-btn lf-btn--go" data-out data-shut>Close</button></div>
    <div data-pane="deck" class="lf-row lf-row--wrap">${sorted.map((c) => cardHtml(c, { tag: "div" })).join("")}</div><div data-pane="keeps" hidden>${keepsHtml || "<p>Nothing yet. Bosses drop good ones.</p>"}</div><div data-pane="types" hidden>${chart()}<dl class="lf-words">${Object.entries(K.WORDS).map(([, t]) => `<div>${esc(t)}</div>`).join("")}</dl></div>`);
  void piles;
  s.addEventListener("click", (e) => {
    if (e.target.closest("[data-log-open]")) { Log.open(); return; }
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    noise("tap");
    s.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("is-on", b === t));
    s.querySelectorAll("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
  });
  await choice(s, "shut");
  await close(s);
}

async function pickFrom(run, list, { title, line, act, none }) {
  if (!list.length) { const s = sheet("lf-note", `<p>${esc(none)}</p><div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-shut data-first>All right</button></div>`); await choice(s, "shut"); await close(s); return null; }
  const s = sheet("lf-bag", `<h2>${esc(title)}</h2>${line ? `<p>${esc(line)}</p>` : ""}<div class="lf-row lf-row--wrap">${list.map((c, i) => cardHtml(c, { attrs: `data-one="${i}"` })).join("")}</div><div class="lf-foot"><button type="button" class="lf-btn" data-one="no" data-out>Not now</button></div>`);
  const b = await choice(s, "one");
  if (b.dataset.one === "no") { await close(s); return null; }
  const c = list[Number(b.dataset.one)];
  await act(c, b, s);
  await close(s);
  return c;
}

// Three taps of a hammer, and the numbers go up.
export async function better(run) {
  return pickFrom(run, L.betterable(run), { title: "Make one better", line: "Commons and uncommons go up twice.", none: "There's nothing left in your bag to make better. That's a good bag.",
    act: async (c, b, s) => {
      s.classList.add("is-took");
      b.classList.add("is-hammered");
      noise("anvil");
      await wait(650);
      c.up = Number(c.up || 0) + 1;
      Log.found("made better", Log.card(c));
      const holder = el("div");
      holder.innerHTML = cardHtml(c, { tag: "div" });
      const next = holder.firstElementChild;
      next.classList.add("is-better");
      b.replaceWith(next);
      hang(s);
      next.scrollIntoView({ block: "center" });
      noise("prize");
      await wait(1100);
    } });
}

// One card goes home in the post. Status cards too.
export async function post(run) {
  return pickFrom(run, run.deck.filter((c) => K.bad(c) || canPost(run.deck, c)), { title: "Post one card home", line: "Fewer cards means you see the good ones more.", none: "You'd better hang on to what you've got.",
    act: async (c, b, s) => { s.classList.add("is-took"); b.classList.add("is-posted"); noise(K.bad(c) ? "cleanse" : "snip"); run.deck.splice(run.deck.indexOf(c), 1); Log.found("got rid of", Log.card(c)); await wait(700); } });
}

export async function keep(run, { tier = 1, name = `keep${run.keeps.length}`, title = "Take one" } = {}) {
  const ids = L.keeps(run, name, tier);
  if (!ids.length) return null;
  const s = sheet("lf-pick lf-pick--keep", `<h2>${esc(title)}</h2><div class="lf-row">${ids.map((id) => `<button type="button" class="k-box k-cream lf-keep lf-keep--pick lf-keep--${tier}" data-take="${id}">${pic(`keep:${K.KEEPS[id].icon}`)}<b>${esc(K.KEEPS[id].name)}</b><span>${esc(K.KEEPS[id].text)}</span>${K.KEEPS[id].slot ? `<em>to wear${L.swaps(run, id) ? `, instead of the ${esc(L.swaps(run, id))}` : ""}</em>` : ""}</button>`).join("")}</div>`);
  noise("prize");
  const b = await choice(s, "take");
  Log.offered(title, ids, ids.indexOf(b.dataset.take));
  L.takeKeep(run, b.dataset.take);
  b.classList.add("is-chosen");
  s.classList.add("is-took");
  noise("take", tier + 1);
  await wait(620);
  await close(s);
  return b.dataset.take;
}

// For a shop somebody else draws: what's on the shelf and what it costs.
export function stock(run, kind = "cards", name = `shop${run.step}`) {
  if (kind === "keeps") return L.keeps(run, name, 1).map((id) => ({ kind, id, name: K.KEEPS[id].name, text: K.KEEPS[id].text, price: 70 }));
  return L.cards(run, name, 5, 0.12).map((c) => ({ kind: "cards", ...c, name: K.nameOf(c), text: K.textOf(c), price: price(c) }));
}
const priceKeep = (id) => L.PRICE[K.KEEPS[id].tier > 1 ? "special" : "keep"];
const price = (c) => L.PRICE.card + (K.CARDS[c.id].rare === 3 ? 30 : K.CARDS[c.id].rare === 2 ? 10 : 0);

// Four cards, two keepsakes that cost a lot, and somebody who'll take a card
// off your hands. What's on the shelf stays there till you come back.
export async function shop(run, { name = `shop${run.step}`, who = "Take your time. It's all yesterday's.", extra = false } = {}) {
  const shelf = (run.shelf ||= {})[name] ||= [...L.cards(run, name, extra ? 5 : 4, 0.12), ...[1, 2].flatMap((tier) => L.keeps(run, `${name}/keep${tier}`, tier, 1)).map((keep) => ({ keep }))];
  const cost = (o) => (o.keep ? priceKeep(o.keep) : price(o));
  Log.found(`shop, ${run.coins} coins`, shelf.filter((o) => !o.sold).map((o) => `${o.keep ? K.KEEPS[o.keep].name : Log.card(o)} ${cost(o)}`).join(", "));
  for (;;) {
    const post$ = L.postPrice(run);
    const goods = (o, i) => {
      if (o.sold) return '<div class="lf-card lf-card--gone k-night">sold</div>';
      const attrs = `data-buy="${i}" ${run.coins < cost(o) ? "disabled" : ""}`;
      const tag = `<span class="lf-card__price k-tag k-sun">${cost(o)}</span>`;
      if (!o.keep) return cardHtml(o, { attrs, foot: tag });
      const k = K.KEEPS[o.keep];
      return `<button type="button" class="lf-card lf-ware k-box k-cream" ${attrs}>${pic(`keep:${k.icon}`)}<b>${esc(k.name)}</b><span>${esc(k.text)}</span>${tag}</button>`;
    };
    const s = sheet("lf-shop", `<h2>${esc(who)}</h2><p>You have <b>${run.coins}</b> coins.</p><div class="lf-row lf-row--wrap">${shelf.map(goods).join("")}</div>
      <div class="lf-foot"><button type="button" class="lf-btn" data-buy="post" ${run.coins < post$ || !FX.cutable(run).length ? "disabled" : ""}>Be rid of a card (${post$})</button><button type="button" class="lf-btn lf-btn--quiet" data-buy="bag">Your deck</button><button type="button" class="lf-btn lf-btn--go" data-buy="no" data-out>That's all</button></div>`);
    const b = await choice(s, "buy");
    const what = b.dataset.buy;
    if (what === "no") { await close(s); return; }
    if (what === "bag") { await bag(run); s.remove(); continue; }
    if (what === "post") { s.remove(); if (await post(run)) { run.coins -= post$; run.posted = (run.posted || 0) + 1; noise("coins", 3); } continue; }
    const o = shelf[Number(what)];
    run.coins -= cost(o);
    o.sold = true;
    Log.found("bought", `${o.keep ? K.KEEPS[o.keep].name : Log.card(o)} for ${cost(o)}`);
    if (o.keep) L.takeKeep(run, o.keep); else L.put(run, o);
    b.classList.add("is-posted");
    noise("buy");
    if (o.keep) noise("take", 3);
    await wait(420);
    s.remove();
  }
}

/* ---------- somebody offers you something ---------- */

// mine: what you've got to say about it (voice.js).
async function note(title, text, go = "All right", more = "", mine = null) {
  const s = sheet("lf-told", `<h2>${esc(title)}</h2>${more}${text ? `<p>${esc(text)}</p>` : ""}${mine ? `<div class="dw-mine"><p><b>You</b>${esc(mine[1])}</p></div>` : ""}<div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-shut data-first>${esc(go)}</button></div>`);
  if (mine) { const c = V.face(mine[0], mine[1]); if (c) s.querySelector(".dw-mine").prepend(c); }
  await choice(s, "shut");
  await close(s);
}
export const { can, says, bounty } = FX;

// Two or three things you could do about it. What each costs and gives is
// written underneath, unless it's one you find out by trying.
export async function event(run, { who = null, words = "", choices }, { name = "event" } = {}) {
  if (typeof who === "string") await load([who]);
  const face = who ? `<span class="lf-event__who">${typeof who === "string" ? pic(`face:${who}`) : ""}</span>` : "";
  const near = !!(who && who.dataset && who.dataset.who);
  const s = sheet(near ? "lf-event is-near" : "lf-event", `${face}<p class="lf-event__words">${near && who.dataset.name ? `<b>${esc(who.dataset.name)}</b>` : ""}${esc(Array.isArray(words) ? words.join(" ") : words)}</p><div class="lf-event__list">${choices.map((c, i) => {
    const ok = FX.can(run, c.does || []);
    const what = c.hide ? "?" : FX.says(c.does || [], run);
    return `<button type="button" class="lf-offer k-box k-cream" data-say="${i}" ${ok ? "" : "disabled"} ${i ? "" : "data-first"}><b>${esc(c.say)}</b>${what ? `<span>${esc(what)}</span>` : ""}</button>`;
  }).join("")}</div>`);
  if (who && typeof who !== "string") s.querySelector(".lf-event__who").append(who);
  const b = await choice(s, "say");
  const i = Number(b.dataset.say);
  noise("yes");
  b.classList.add("is-chosen");
  s.classList.add("is-took");
  await wait(260);
  await close(s);
  const c = choices[i];
  Log.chose(c.say, `${c.does && c.does.length ? FX.says(c.does, run) : ""}${choices.length > 1 ? ` (or: ${choices.filter((_, n) => n !== i).map((o) => o.say).join(", ")})` : ""}`);
  const told = await does(run, c.does || [], { name: `${name}/${i}`, hidden: !!c.hide });
  if (told === "lost") return "lost";
  if (c.after) await note(c.say, c.after, "All right", "", c.me ? V.line(run, c.me) : null);
  return i;
}

// Makes it all happen, one thing at a time. "lost" if there was a fight in it and it went badly.
export async function does(run, list, { name = "does", hidden = false } = {}) {
  const got = []; // small things, told together at the end
  const tellAll = async () => { if (got.length) { const l = got.splice(0); const s = sheet("lf-won", `<ul>${l.map((t, i) => `<li style="--i:${i}">${t}</li>`).join("")}</ul><div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-shut data-first>Go on</button></div>`); await choice(s, "shut"); await close(s); } };
  let k = 0;
  for (const e of FX.inOrder(list)) {
    const at = `${name}.${(k += 1)}`;
    const rng = L.stream(run, `event/${at}`);
    const r = FX.quietly(run, e, rng);
    if (r) {
      if (r.got) Log.found("got", Log.card(r.got)); if (r.cursed) Log.found("got", r.cursed.map(Log.card).join(", ")); if (r.lost) Log.found("lost", Log.card(r.was)); if (r.bettered) Log.found("made better", Log.card(r.bettered));
      if (r.coins) { noise("coins", 4); got.push(`${pic("mini:coin")}${r.coins > 0 ? "+" : "-"}${Math.abs(r.coins)} coins`); }
      if (r.hp || r.max) { noise(r.hp < 0 ? "ouch" : "heal"); got.push(`${pic(r.hp > 0 ? "small:heal" : "kit:heart")}${r.hp ? `${r.hp > 0 ? "+" : "-"}${Math.abs(r.hp)} HP` : `${Math.abs(r.max)} ${r.max > 0 ? "more" : "less"} HP for good`}`); }
      if (r.got) { noise("take", K.CARDS[r.got].rare); got.push(cardHtml({ id: r.got }, { tag: "div" })); }
      if (r.lost) { noise("snip"); got.push(`${esc(K.nameOf(r.was))} is gone`); }
      if (r.bettered) { noise("anvil"); got.push(cardHtml(r.bettered, { tag: "div" })); }
      if (r.blessed) { noise("cleanse"); noise("heal"); Log.found("blessed", r.blessed.map(Log.card).join(", ") || "nothing to lift"); got.push(`${pic("small:curse")}${r.blessed.length ? `${r.blessed.length} Status ${r.blessed.length === 1 ? "card is" : "cards are"} gone for good` : "Nothing to lift, but it feels nice"}`); }
      if (r.cursed) { noise("curse"); for (const id of r.cursed) got.push(cardHtml({ id }, { tag: "div" })); }
      if (r.bounty || r.steer || r.next) { noise("yes"); got.push(esc(FX.says([e], run))); }
      continue;
    }
    await tellAll();
    if (e.card) { const l = FX.threeOf(run, rng, e.card, e.rare); if (l && l.length) await pickOne(run, l, { title: "Take one card" }); else await offer(run, { name: at }); }
    if (e.cut) for (let i = 0; i < e.cut; i += 1) await post(run);
    if (e.better) for (let i = 0; i < e.better; i += 1) await better(run);
    if (e.copy) await pickFrom(run, run.deck.filter((c) => !["curse", "junk"].includes(K.CARDS[c.id].kind)), { title: "Which one, twice?", line: "", none: "Nothing worth having twice.", act: async (c) => { L.put(run, c); Log.found("copied", Log.card(c)); noise("take", K.CARDS[c.id].rare); await wait(400); } });
    if (e.swap) await pickFrom(run, FX.cutable(run).filter((c) => !["curse", "junk"].includes(K.CARDS[c.id].kind)), { title: "Swap which one?", line: "You'll get a lucky one, just as rare.", none: "You'd better hang on to what you've got.", act: async (c) => { const id = FX.lucky(run, rng, "any", Math.min(3, K.CARDS[c.id].rare)); run.deck.splice(run.deck.indexOf(c), 1); L.put(run, { id }); Log.found("swapped", `${Log.card(c)} for ${Log.card(id)}`); got.push(cardHtml({ id }, { tag: "div" })); noise("snip"); await wait(300); } });
    if (e.keep) await keep(run, { tier: e.keep, name: at });
    if (e.lose === "keep") await lose(run);
    if (e.wheel) { const i = await wheel(e.wheel, FX.spin(rng, e.wheel), run); const [, ...what] = e.wheel[i]; Log.found("the wheel", FX.says(what, run)); if (await does(run, what, { name: `${at}w`, hidden }) === "lost") return "lost"; }
    if (e.fight) { const { result } = await start({ run, foes: e.fight, hard: !!e.hard, prize: false, name: at }); if (result !== "won") return "lost"; if (e.pays) await does(run, e.pays, { name: `${at}f` }); }
  }
  await tellAll();
  return got;
}

// Give one up. Somebody else wants it more, apparently.
async function lose(run) {
  const s = sheet("lf-pick lf-pick--keep", `<h2>Which one goes?</h2><div class="lf-row">${run.keeps.map((id) => `<button type="button" class="k-box k-cream lf-keep lf-keep--pick" data-take="${id}">${pic(`keep:${K.KEEPS[id].icon}`)}<b>${esc(K.KEEPS[id].name)}</b><span>${esc(K.KEEPS[id].text)}</span></button>`).join("")}</div>`);
  const b = await choice(s, "take");
  L.dropKeep(run, b.dataset.take);
  Log.found("gave up", K.KEEPS[b.dataset.take].name);
  noise("snip");
  await close(s);
}

// Round it goes. Which one was settled before it started, by the seed.
const WEDGE = ["sun", "cobalt", "coral", "mint", "grey", "cream"];
const wheelSign = (e) => (e.coins ? "mini:coin" : e.curse || e.coins < 0 ? "small:curse" : e.keep ? "kit:charm" : e.hp || e.max ? "kit:heart" : e.better ? "small:power" : "kit:card");
async function wheel(list, i, run) {
  const s = sheet("lf-wheel", `<h2>Round it goes</h2><canvas width="112" height="118"></canvas><p class="lf-wheel__said">&nbsp;</p><div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-shut data-first disabled>All right</button></div>`);
  const c = s.querySelector("canvas");
  const x = c.getContext("2d");
  const all = list.reduce((n, [w]) => n + w, 0);
  let a = 0;
  const parts = list.map(([w, e], n) => { const from = a; a += (w / all) * Math.PI * 2; return { from, to: a, tone: PAINT[WEDGE[n % WEDGE.length]], sign: picture(wheelSign(e)), e }; });
  const draw = (turn) => {
    const img = x.createImageData(112, 112);
    for (let y = 0; y < 112; y += 1) for (let u = 0; u < 112; u += 1) {
      const [dx, dy] = [u - 55.5, y - 55.5];
      const r = Math.hypot(dx, dy);
      if (r > 55) continue;
      let k = "#1c1636";
      if (r < 52 && r > 9) { const g = (((Math.atan2(dy, dx) + Math.PI / 2 - turn) % TAU) + TAU) % TAU; const p = parts.find((o) => g < o.to) || parts.at(-1); const edge = Math.min(g - p.from, p.to - g) * r; k = edge < 0.7 ? "#1c1636" : r > 48 ? p.tone[2] : r < 13 ? "#1c1636" : p.tone[r > 45 ? 1 : 0]; } else if (r < 7) k = "#fff2d2";
      const v = parseInt(k.slice(1), 16);
      img.data.set([v >> 16, (v >> 8) & 255, v & 255, 255], (y * 112 + u) * 4);
    }
    x.putImageData(img, 0, 6);
    for (const p of parts) { const g = (p.from + p.to) / 2 + turn - Math.PI / 2; if (p.sign && p.sign.width) x.drawImage(p.sign, Math.round(56 + Math.cos(g) * 32 - p.sign.width / 2), Math.round(62 + Math.sin(g) * 32 - p.sign.height / 2)); }
    // The pin at the top.
    for (let k = 0; k < 11; k += 1) { const w = k < 5 ? 5 : 10 - k; x.fillStyle = "#1c1636"; x.fillRect(56 - w - 1, k, w * 2 + 2, 2); }
    for (let k = 1; k < 10; k += 1) { const w = k < 5 ? 4 : 9 - k; x.fillStyle = "#fff2d2"; x.fillRect(56 - w, k, w * 2, 1); }
  };
  const goal = TAU * 4 - (parts[i].from + parts[i].to) / 2;
  draw(0);
  if (!still()) {
    const n = 60;
    let was = -1;
    for (let k = 0; k <= n; k += 1) {
      const u = 1 - (1 - k / n) ** 3;
      const turn = goal * u;
      draw(turn);
      const on = parts.findIndex((p) => ((((-turn) % TAU) + TAU) % TAU) < p.to);
      if (on !== was) { noise("tap"); was = on; }
      await wait(34);
      if (!s.isConnected) break;
    }
  }
  draw(goal);
  const good = !(parts[i].e.curse || parts[i].e.coins < 0 || parseFloat(parts[i].e.hp) < 0);
  noise(good ? "prize" : "curse");
  s.querySelector(".lf-wheel__said").textContent = FX.says(list[i].slice(1), run);
  s.querySelector("[data-shut]").disabled = false;
  s.querySelector("[data-shut]").focus({ preventScroll: true });
  await choice(s, "shut");
  await close(s);
  return i;
}

export const { forgetAll } = K;
export const nameOf = (id) => (FOES[id] ? FOES[id].name : id);

/* ---------- after a run ---------- */

// The bar you fill with every run, and whatever that brings. `won` is what levels.js worked out.
export function levelBar(won) {
  const first = won.steps[0];
  // Story mode is for the story. Say so, and don't draw a bar that isn't going anywhere.
  if (!won.worth.rows.length) return `<div class="lf-level"><div class="lf-level__why"><span>Story mode doesn't count towards your level.</span></div></div>`;
  return `<div class="lf-level"><div class="lf-level__top"><b class="lf-level__n k-tag k-sun">${first.level}</b><span class="lf-level__bar"><i style="transform:scaleX(${first.from.toFixed(3)})"></i></span><span class="lf-level__add">+${won.worth.all}</span></div>
    <div class="lf-level__why">${won.worth.rows.map(([what, n]) => `<span>${esc(what)} <b>${n}</b></span>`).join("")}</div>
    <div class="lf-level__found">Cards that can turn up: <b>${found(won.level).cards}</b> of ${found().cards}</div><div class="lf-level__new"></div></div>`;
}
const WHAT = { foe: "New creature", area: "New place", way: "New rooms", who: "New face", odd: "New weather" };
export async function fillBar(root, won) {
  const bar = root.querySelector(".lf-level__bar i");
  const n = root.querySelector(".lf-level__n");
  const box = root.querySelector(".lf-level__new");
  if (!bar) return;
  hang(root);
  const met = won.news.flatMap((g) => g.road.filter((o) => o.sort === "foe").map((o) => o.id));
  await Promise.all([wait(500), met.length ? want("her", met) : 0]);
  for (const s of won.steps) {
    if (!root.isConnected) return;
    bar.style.transition = "none";
    bar.style.transform = `scaleX(${s.from})`;
    void bar.offsetWidth;
    const ms = still() ? 0 : 260 + (s.to - s.from) * 900;
    bar.style.transition = `transform ${ms}ms cubic-bezier(.3,.6,.4,1)`;
    bar.style.transform = `scaleX(${s.to})`;
    noise("take", 1);
    await wait(ms + 60);
    if (!s.up) continue;
    n.textContent = s.level + 1;
    kick(n, "is-up");
    noise("take", 3);
    const g = won.news.find((o) => o.level === s.level + 1);
    if (g) {
      const e = el("div", "lf-news", `<b>Level ${g.level}</b><p>${esc(g.line)}</p><div class="lf-row">${g.cards.map((id) => cardHtml({ id }, { tag: "div", q: null })).join("")}</div>
        <div class="lf-news__more">${g.keeps.map((id) => `<div class="lf-news__keep">${pic(`keep:${K.KEEPS[id].icon}`)}<b>${esc(K.KEEPS[id].name)}</b><span>${esc(K.KEEPS[id].text)}</span></div>`).join("")}${g.road.map((o) => `<div class="lf-news__road">${o.sort === "foe" ? pic(`wee:${o.id}`) : ""}<b>${WHAT[o.sort] || "New"}: ${esc(o.name)}</b>${o.told ? `<span>${esc(o.told)}</span>` : ""}</div>`).join("")}</div>`);
      box.append(e);
      hang(e);
      await wait(still() ? 0 : 420);
    }
  }
}

// The words everybody knows. A beat of dark, then the letters land, and it stays till you've had time
// to believe it. A tap moves it along. Falling anywhere but in a fight wants this too.
export function gameOver(run = null) {
  tell("scene", null);
  tell("jingle", "gameover");
  const s = el("div", "lf-gameover", `<div role="alert" aria-label="Game over"></div>`);
  (host || document.body).append(s);
  const stop = over(s, { who: run && run.who, gear: L.inHand(run), neck: run && run.neck, still: still(), dot: parseFloat(getComputedStyle(s).getPropertyValue("--d")) || 2 });
  for (let i = 0; i < 8; i += 1) setTimeout(() => { if (s.isConnected) noise("clang"); }, still() ? 0 : FIRST + 150 + i * LAND);
  return new Promise((done) => {
    const born = performance.now();
    const go = () => { clearTimeout(t); window.removeEventListener("keydown", tap); s.classList.add("is-going"); setTimeout(() => { stop(); s.remove(); }, 200); done(); };
    const tap = (e) => { e.stopPropagation(); if (performance.now() - born > 700) go(); };
    const t = setTimeout(go, 4200);
    s.addEventListener("pointerdown", tap);
    window.addEventListener("keydown", tap);
  });
}

/* ---------- before you set off ---------- */

// Pass the run's seed and there are three to choose from. Without one, all of them.
export async function pickBag(seed) {
  const ids = typeof seed === "string" ? bagsFor(seed) : Object.keys(K.BAGS);
  const s = sheet("lf-start lf-bags", `<h2>Which bag?</h2><div class="lf-row lf-row--wrap">${ids.map((id) => [id, K.BAGS[id]]).map(([id, b], i) => `<button type="button" class="k-box k-cream lf-choice lf-choice--bag" data-bag="${id}" ${i ? "" : "data-first"}>${pic(`keep:${b.icon}`)}<b>${esc(b.name)}</b><span>${esc(b.plan)}</span><em>${esc(b.catch)}</em>${b.fam ? `<i class="lf-choice__fam">Finds more ${esc(K.FAMILIES[b.fam].name)} on the road</i>` : ""}<small>${b.hp} HP · ${b.deck.length} cards · ${esc(K.KEEPS[b.keeps[0]].name)}</small></button>`).join("")}</div>`);
  const b = await choice(s, "bag");
  noise("yes");
  await close(s);
  return b.dataset.bag;
}

/* ---------- what you win ---------- */

function purse(run, bits) {
  const s = sheet("lf-won", `<h2>${esc(bits.title)}</h2><ul>${bits.list.map((t, i) => `<li style="--i:${i}">${t}</li>`).join("")}</ul><div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-shut data-first>${esc(bits.go || "Go on")}</button></div>`);
  return choice(s, "shut").then(() => close(s));
}

export async function prizes(run, { rid = [], stuck = [], gift = "cards", foes, boss = false, den = false, name }) {
  const n = foes.length;
  const stop = run.step;
  const list = [];
  for (const id of new Set(rid)) { const k = rid.filter((x) => x === id).length; list.push(`${pic("small:curse")}${esc(K.CARDS[id].name)}${k > 1 ? ` ×${k}` : ""} is gone for good`); noise("cleanse"); }
  for (const id of new Set(stuck)) { const k = stuck.filter((x) => x === id).length; list.push(`${pic("small:curse")}${esc(K.CARDS[id].name)}${k > 1 ? ` ×${k}` : ""} stays in your deck`); }
  if (boss) {
    list.push(`${pic("mini:coin")}${L.earn(run, L.PAY.boss(stop))} coins`);
    const h = L.heal(run, run.max * MODES[run.mode].heal * (den ? L.PAY.denHeal : 1)); // off the road, with the real one still to come
    if (h) list.push(`${pic("small:heal")}${h} HP back`);
    noise("coins", 6);
    await purse(run, { title: ((d) => (d.both ? `${d.both} are done` : `${d.name} is done`))(FOES[FOES[foes[0]].then || foes[0]]), list, go: stop >= 5 ? "Go on" : "What did it leave?" });
    if (stop >= 5) return;
    // Something good, then what your whole deck's about, then something good and something for the shelf.
    if (stop === 1) { await offer(run, { name: `spoils${name}`, least: 2, title: "Take one card" }); return; }
    if (stop === 2) { await corner(run, `corner${name}`); return; }
    await offer(run, { name: `spoils${name}`, bonus: 0.32, least: 2, title: "Take one card" });
    await keep(run, { tier: 2, name: `bosskeep${name}`, title: "And one thing off the shelf" });
    return;
  }
  list.push(`${pic("mini:coin")}${L.earn(run, L.PAY.room(stop, n))} coins`);
  if (gift === "coins") list.push(`${pic("mini:coin")}${L.earn(run, L.PAY.coins(stop))} more, under a rock`);
  if (gift === "heart") { run.max += L.PAY.heartMax; const h = L.heal(run, L.PAY.heart(n)); list.push(`${pic("small:heal")}${h} HP, and ${L.PAY.heartMax} more for good`); }
  noise("coins", 4);
  const more = { cards: "Pick a card", anvil: "Make a card better", keep: "See what it had" }[gift];
  await purse(run, { title: n > 1 ? "That's all of them" : "Got it", list, go: more || "Go on" });
  if (gift === "cards") await offer(run, { name: `cards${name}`, bonus: 0.05 * n });
  if (gift === "anvil") await better(run);
  if (gift === "keep") await keep(run, { name: `keep${name}` });
}

/* ---------- the fight itself ---------- */

class Screen {
  constructor(run, fight, { area, boss, how, him = false, sky = null }) {
    this.run = run;
    this.f = fight;
    this.boss = boss;
    this.root = el("div", `lf${boss ? " lf--boss" : ""}`, `
      <div class="lf-stage"><canvas aria-hidden="true"></canvas><div class="lf-plates"></div><div class="lf-pops" aria-hidden="true"></div>
        <button type="button" class="lf-sky k-tag k-glass" tabindex="-1" hidden></button><div class="lf-works" role="group" aria-label="In play"></div></div>
      <div class="lf-tools"><button type="button" class="lf-btn lf-btn--sm lf-btn--go" data-do="throw" hidden>Throw everything</button><button type="button" class="lf-btn lf-btn--sm lf-btn--go" data-do="holdup" hidden>Hold the roof</button><button type="button" class="lf-btn lf-btn--sm" data-do="pay" hidden>Pay him 60</button><button type="button" class="lf-btn lf-btn--sm" data-do="torch" hidden>${pic("small:lantern")}Lantern</button><button type="button" class="lf-btn lf-btn--sm" data-do="bag">Bag</button><button type="button" class="lf-btn lf-btn--sm" data-do="run">Run</button></div>
      <div class="lf-desk">
        <div class="lf-note"></div>
        <div class="lf-hand" role="group" aria-label="Your hand"></div><div class="lf-up" aria-hidden="true"></div>
        <div class="lf-me"><span class="lf-energy" data-tip="Energy. Cards cost it, and it comes back every turn."><b></b></span><span class="lf-hp"><span class="k-bar is-out k-mint"><i></i><em></em><b></b></span><span class="lf-shield k-tag k-ice" hidden></span><span class="lf-marks"></span></span><button type="button" class="lf-btn lf-btn--go lf-end" data-do="end" data-tip="E ends your turn. 1 to 9 pick a card, twice to play it">End turn</button></div>
      </div>
      <div class="lf-live sr-only" aria-live="polite"></div>`);
    host.append(this.root);
    const q = (c) => this.root.querySelector(c);
    this.e = { stage: q(".lf-stage"), plates: q(".lf-plates"), pops: q(".lf-pops"), up: q(".lf-up"), energy: q(".lf-energy b"), hp: q(".lf-hp"), marks: q(".lf-marks"), works: q(".lf-works"), sky: q(".lf-sky"), shield: q(".lf-shield"), hand: q(".lf-hand"), note: q(".lf-note"), live: q(".lf-live"), torch: q("[data-do=torch]"), end: q("[data-do=end]"), flee: q("[data-do=run]"), pay: q("[data-do=pay]"), towns: [q("[data-do=throw]"), q("[data-do=holdup]")] };
    this.view = new FightView(q("canvas"));
    this.plates = new Map();
    this.queue = [];
    this.hold = 0;
    this.tick = 0;
    this.left = new Map();
    this.away = new Map();
    this.pause = 0;
    this.picked = -1;
    this.later = [];
    this.m = { foes: [], pals: [], hp: run.hp, max: run.max, block: 0, me: { ...fight.me, energy: 0 }, target: fight.target, traps: [], fx: [], floats: [], beams: [], sparks: [], shake: 0, hurt: 0, white: 0, ult: null, anim: null, who: run.who, gear: L.inHand(run), neck: run.neck, area, sky, boss: !!boss, dark: 1, shut: true, water: 0 };
    hang(this.root);
    this.fit();
    this.see(fight.log[0] && fight.log[0].now);
    this.drain();
    this.bind();
    void him;
    if (how === "behind") this.say("You got the jump on them.", "1 more energy and 2 more cards.");
    else if (how === "seen" && !boss) this.say("They saw you first.", "1 less energy and 1 less card.");
    else if (how === "ambush") this.say("It was hiding.", "1 less energy and 1 less card.");
    else if (boss) { this.say(FOES[boss].both || FOES[boss].name); voice(boss, "g"); }
    // The weather's rule, in words, the first time you're out in it.
    const w = fight.weather && WEATHER[fight.weather];
    if (w && !(run.told || []).includes(`sky/${fight.weather}`)) { run.told = [...(run.told || []), `sky/${fight.weather}`]; this.after(150, () => this.say(w.name, w.say)); }
    let last = performance.now();
    let owed = 0;
    const loop = (now) => {
      if (this.gone) return;
      owed = Math.min(120, owed + now - last);
      last = now;
      while (owed >= 16.6) { owed -= 16.6; this.step(); }
      this.view.draw(this.m, this.tick);
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  // One size of dot for the monsters, the cards and every word (kit.js).
  fit() {
    // The picture in a fight is drawn at half this size, so it has to halve evenly: the biggest phones take the size below.
    let { k, dot } = kit(host); if (k > 3 && k & 1) ({ k, dot } = kit(host, { k: k - 1 }));
    { const b = host.getBoundingClientRect(), r = window.devicePixelRatio || 1, up = k + 1; if (b.width > b.height * 1.05 && up / r <= 2 && (b.height * r) / up >= 304 && (b.width * r) / up > 540) ({ k, dot } = kit(host, { k: up })); } // with the cards beside the button there's room for bigger dots than elsewhere
    // The picture gets the top, and the cards get the rest.
    const box = host.getBoundingClientRect();
    const all = Math.floor((box.height || 844) / dot);
    const wideOne = Math.floor((box.width || 390) / dot) > 425;
    let stage = Math.max(182, Math.min(wideOne ? 336 : 324, Math.round(all * 0.5)));
    const short = wideOne && all < 372 && box.width / dot > 540; this.sides = short ? 250 : 0; // a low window has the button beside the cards
    this.root.classList.toggle("is-short", short);
    if (wideOne) stage = Math.max(150, Math.min(stage, all - (short ? 166 : 200)));
    // On a computer with a plain screen nobody likes to step back, so the picture grows downwards for the biggest ones.
    this.huge = this.huge || GIANT(this.m.foes) || this.m.foes.some((o) => o.id === "twokings");
    const low = this.huge && k <= 4 && wideOne;
    if (low) stage = Math.max(stage, Math.min(318, all - 200));
    this.root.style.setProperty("--stage", `${stage * dot}px`);
    this.high = Math.max(116, Math.min(wideOne ? 140 : 156, all - stage - (short ? 36 : 72)));
    this.root.style.setProperty("--high", `${this.high * dot}px`);
    this.root.classList.toggle("is-wide", wideOne);
    const r = this.e.stage.getBoundingClientRect();
    this.k = dot;
    this.real = k;
    this.wideness = Math.floor((box.width || 390) / dot); // how many of the buttons' dots across
    this.crowd = this.m.foes.length * 10 + this.m.pals.filter((o) => !o.gone).length;
    this.tall = host.classList.contains("is-tall");
    // Very big ones, and a crowd, get a bigger scene: every drawing keeps its own dots and the
    // whole picture is shown a step smaller, like taking a step back. It never steps forward again in a fight.
    const real = window.devicePixelRatio || 1;
    const across = (n) => Math.max(120, Math.ceil(((r.width || 390) * real) / n));
    const pals = this.m.pals.filter((o) => !o.gone);
    let back = this.back || 0;
    const step = () => setFine(fineAt(k - back).D) || true; // how fine the dots are goes with the step
    while (back < 2 && step() && k - back > ((wideOne ? !GIANT(this.m.foes) || tops((r.height || 440) * real / k, this.m.foes) : !GIANT(this.m.foes) && enough(across(k), this.m.foes, pals, 1)) ? 2 : 1) && !(enough(across(k - back), this.m.foes, pals, k / (k - back)) && (GIANT(this.m.foes) ? roomy(((r.height || 440) * real) / (k - back), this.m.foes, k / (k - back), 200) : back > 0 || roomy(((r.height || 440) * real) / k, this.m.foes, 1)))) back += 1; // one step for height, two for a crowd, or for the two biggest
    const { px, D } = fineAt(k - back); setFine(D);
    if (back !== this.back) { const was = this.back; this.back = back; if (was !== undefined) this.stepBack(k - was, k - back); }
    const z = k / (k - back);
    this.v = (k - back) / real; // one dot of the picture, in CSS pixels
    // The signs in the picture are drawn in its own dots, so many to one of theirs.
    const many = k / px > 3 ? 4 : 2;
    this.s = (many * px) / real;
    for (const e of [this.e.plates, this.e.pops]) { e.classList.add("lf-fine"); e.classList.toggle("is-far", many > 2); e.classList.toggle("is-near", this.s > (k / real) * 1.2); e.style.setProperty("--p", `${px / real}px`); e.style.setProperty("--d", `${this.s + 0.00003}px`); }
    this.m.z = z;
    const w = across(k - back);
    const h = Math.max(100, Math.ceil(((r.height || 440) * real) / (k - back)));
    this.view.size(w, h, D);
    this.m.under = Math.round((low && this.back === 0 ? 46 : 50) * z);
    this.root.style.setProperty("--mine", `${(4 + (wideOne ? Math.round(Math.max(0, w / z - 525) / 2) : 0)) * dot}px`);
    this.view.canvas.style.width = `${(this.view.canvas.width * px) / real}px`;
    this.view.canvas.style.height = `${(this.view.canvas.height * px) / real}px`;
    for (const f of this.m.foes) f.shown = undefined;
    if (this.f) this.paint();
  }

  // The step back is a moment of its own.
  stepBack(from, to) {
    const { canvas } = this.view;
    if (still() || !canvas.animate) return;
    noise("gather");
    canvas.animate([{ transform: `scale(${from / to})` }, { transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)" });
    this.e.plates.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 640 });
  }

  bind() {
    const { root } = this;
    this.onsize = () => this.fit();
    window.addEventListener("resize", this.onsize);
    this.onkey = (e) => this.key(e);
    window.addEventListener("keydown", this.onkey);
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]");
      if (b && !b.disabled) { this.doIt(b.dataset.do); return; }
      const p = e.target.closest("[data-foe]");
      if (p) this.tapFoe(p.dataset.foe);
    });
    // With a card up, looking at somebody marks them.
    this.e.stage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || this.drag || this.locked) return;
      const u = this.under(e.clientX, e.clientY);
      if (u && u !== "stage" && u !== this.f.target && this.f.foe(u)) { this.f.target = u; this.casts(); }
    });
    const { hand } = this.e;
    const over = (e) => { const b = e.target.closest("[data-hand]"); return b && hand.contains(b) ? b : null; };
    // Somebody tapping through the pictures before a fight isn't playing cards yet: their first tap after a breath counts.
    let last = performance.now(), ready = false;
    root.addEventListener("pointerdown", () => { const t = performance.now(); if (t - last > 650) ready = true; last = t; }, true);
    hand.addEventListener("pointerdown", (e) => {
      const b = over(e);
      this.keyed = false;
      if (!b || this.locked || !ready) return;
      this.drag = { i: Number(b.dataset.hand), b, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType !== "mouse", was: this.picked === Number(b.dataset.hand) };
      try { hand.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    });
    hand.addEventListener("pointermove", (e) => {
      const d = this.drag;
      if (!d) { if (e.pointerType === "mouse") { const b = over(e); if (b && !this.locked) this.pick(Number(b.dataset.hand)); } return; }
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      // Sliding along the hand looks through it. Pulling up plays.
      if (!d.on && dy < -12 && Math.abs(dy) > Math.abs(dx) * 0.6) { d.on = true; this.pick(d.i); d.b.classList.add("is-held"); this.e.up.classList.add("is-held"); noise("draw", 1); }
      if (!d.on) return;
      const u = this.under(e.clientX, e.clientY);
      if (u && u !== "stage" && u !== this.f.target && this.f.foe(u)) { this.f.target = u; noise("tap"); this.casts(); }
      this.root.classList.toggle("is-aiming", !!u);
      // The card comes with you, tucked under your finger so you can see who you're over.
      if (!d.lean) { const h = this.e.up.getBoundingClientRect(); d.home = [h.left, h.bottom]; d.lean = new Lean(this.e.up, HELD); }
      d.lean.to(e.clientX - d.home[0], e.clientY + this.k * (40 + (this.high + 10) * HELD) - d.home[1]);
    });
    const drop = (e, play = true) => {
      const d = this.drag;
      this.drag = null;
      if (!d) return;
      this.root.classList.remove("is-aiming");
      if (d.lean) d.lean.drop();
      d.b.classList.remove("is-held"); this.e.up.classList.remove("is-held");
      this.e.up.style.transform = "";
      if (!play) return;
      if (d.on) { const u = this.under(e.clientX, e.clientY); if (u) { const r = this.e.stage.getBoundingClientRect(); this.flung = [e.clientX - r.left, e.clientY - r.top]; this.playCard(d.i, u === "stage" ? null : u); this.flung = null; } return; }
      // A finger's first tap lifts it and shows what it'd do. The second plays it. A mouse has already lifted it.
      if (d.touch && !d.was) { this.pick(d.i); noise("tap"); return; }
      this.playCard(d.i);
    };
    hand.addEventListener("pointerup", (e) => drop(e));
    hand.addEventListener("pointercancel", (e) => drop(e, false));
    hand.addEventListener("focusin", (e) => { const b = over(e); if (b && !this.drag && this.keyed) this.pick(Number(b.dataset.hand)); });
  }


  // What's under a finger: somebody, the stage, or nothing that counts.
  under(x, y) {
    const r = this.e.stage.getBoundingClientRect();
    if (y > r.bottom || y < r.top || x < r.left || x > r.right) return null;
    const px = (x - r.left) / this.v;
    const who = (this.f instanceof Roof ? this.m.foes : this.m.foes).filter((f) => !f.gone && Math.abs(f.x - px) < 48).sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0];
    return who ? who.uid : "stage";
  }

  // While your own cards are still landing you can already play the next one.
  // Nothing can be touched while it's their turn.
  get climbing() { return this.m.foes.some((o) => o.climb < 1); }
  get locked() { return !!this.f.over || this.climbing || !!host.querySelector(".lf-sheet") || (this.busy && !this.mine); }
  get busy() { return this.climbing || this.m.foes.some((o) => o.id === "becalyn" && !o.full) || this.queue.length > 0 || this.hold > 0 || !!this.f.over || !!host.querySelector(".lf-sheet"); }

  key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || host.querySelector(".lf-sheet")) return;
    const k = e.key;
    this.keyed = true;
    const n = this.f.hand.length;
    if (/^[1-9]$/.test(k)) { const i = Number(k) - 1; if (this.locked || i >= n) return; if (this.picked === i) this.playCard(i); else { this.pick(i); this.focus(i); } } else if (k === "ArrowLeft" || k === "ArrowRight") { if (!n) return; const i = (Math.max(0, this.picked) + (this.picked < 0 ? 0 : k === "ArrowRight" ? 1 : -1) + n) % n; this.pick(i); this.focus(i); } else if (k === "ArrowUp" || k === "ArrowDown" ) this.aimNext(k === "ArrowDown" ? -1 : 1);
    else if (k === "Enter" || k === " ") { if (document.activeElement && document.activeElement.closest("[data-do],[data-foe]")) return; if (this.picked >= 0) this.playCard(this.picked); } else if (k === "e" || k === "E") this.doIt("end"); else if (k === "r" || k === "R") this.doIt("torch"); else if (k === "b" || k === "B") this.doIt("bag"); else if (k === "Escape" && (this.picked >= 0 || this.armed)) { this.armed = null; this.root.classList.remove("is-armed"); this.pick(-1); } else return;
    e.preventDefault();
  }

  focus(i) { const b = this.e.hand.querySelector(`[data-hand="${i}"]`); if (b) b.focus({ preventScroll: true }); }

  aimNext(way) {
    const list = this.f instanceof Roof ? this.f.foes.filter((f) => f.hp > 0) : this.f.alive();
    if (this.locked || list.length < 2) return;
    const i = list.findIndex((f) => f.uid === (this.f.aim && this.f.aim.uid));
    this.f.target = list[(i + way + list.length) % list.length].uid;
    noise("tap");
    this.casts();
    this.note();
  }

  tapFoe(uid) {
    if (this.locked || !this.f.foe(uid)) return;
    const i = this.picked;
    const again = this.f.target === uid;
    this.f.target = uid;
    if (i >= 0 && i !== null && this.f.hand[i] && K.aims(this.f.hand[i]) && this.lifted) { this.playCard(i, uid); return; }
    if (!again) noise("tap");
    this.casts();
    this.note();
  }

  async doIt(what) {
    if (what === "bag") { if (!host.querySelector(".lf-sheet")) { noise("tap"); await bag(this.run); } return; }
    if (what === "end" && !this.locked) { this.pick(-1); noise("pick"); this.mine = false; this.f.finish(); this.drain(); return; }
    if (this.busy) return;
    if (what === "pay" && this.f.payUp()) this.drain();
    if ((what === "throw" || what === "holdup") && this.f.towns && this.f.towns.length && this.f.sent !== this.f.turn) { this.f.sent = this.f.turn; this.f.town(what === "throw"); this.drain(); }
    if (what === "torch" && this.f.raise()) this.drain();
    if (what === "run") {
      if (this.sure) { this.f.flee(); this.drain(); return; }
      this.sure = true;
      this.e.flee.textContent = "Sure?";
      this.say("Run for it?", "They all get one swing, and there's no prize.");
      setTimeout(() => { this.sure = false; if (!this.gone) this.e.flee.textContent = "Run"; }, 3200);
    }
  }

  pick(i) {
    if (this.locked && i >= 0) return;
    if (this.picked === i) return;
    this.picked = i;
    this.lifted = i >= 0;
    this.upId = i >= 0 && this.f.hand[i] ? this.f.hand[i].uid : null;
    const up = i >= 0 ? this.f.hand[i] : null;
    this.e.hand.querySelectorAll("[data-hand]").forEach((b) => {
      const n = Number(b.dataset.hand);
      b.classList.toggle("is-picked", n === i);
      // The ones it works well with put their hands up.
      b.classList.toggle("is-with", !!up && n !== i && !!this.f.hand[n] && K.together(up.id, this.f.hand[n].id));
    });
    this.raise();
    this.casts();
    this.note();
  }

  // Up it comes, over the others, big enough to read.
  raise(warn = "") {
    const { f } = this;
    const c = this.picked >= 0 ? f.hand[this.picked] : null;
    if (!c) { if (this.e.up.firstChild) this.e.up.innerHTML = ""; return; }
    const q = f.aim ? this.guess(c, f.aim) : null;
    const w = K.wordsOf(c).filter((x) => !(this.run.told || []).includes(x))[0];
    const n = f.hand.length;
    const step = this.slot || 60;
    const x = Math.max(60, Math.min(this.wideness - 60, this.wideness / 2 + (this.picked - (n - 1) / 2) * step));
    const x2 = q ? q.x : 1;
    const badge = x2 === 1 ? "" : `<span class="lf-card__x k-tag ${x2 > 1 ? "k-mint" : "k-grey"}">${x2 > 1 ? `×${x2}` : x2 === 0 ? "×0" : "½"}</span>`;
    const was = this.e.up.dataset.uid === `${c.uid}`;
    this.e.up.dataset.uid = c.uid;
    this.e.up.style.left = `${x * this.k}px`;
    this.e.up.classList.toggle("is-same", was && !!this.e.up.firstChild);
    this.e.up.innerHTML = bigHtml(c, { q, cost: f.costNow(c), badge, ready: K.readyNow(c, f, f.aim), warn: warn || (f.canPlay(c) ? "" : f.why(c)), word: w ? K.WORDS[w] : "", mates: f.hand.filter((o, i) => i !== this.picked && K.together(c.id, o.id)).filter((o, i, l) => l.findIndex((x) => x.id === o.id) === i).slice(0, 2) });
    hang();
  }

  playCard(i, uid = null) {
    if (this.locked) return;
    const c = this.f.hand[i];
    if (!c) return;
    if (!this.f.canPlay(c)) { noise("no"); this.pick(i); this.nudge(i); this.note(this.f.why(c)); return; }
    if (K.aims(c) && !uid && !this.f.aim) { noise("no"); this.pick(i); this.note("There's only him left. Tap him if you mean it."); return; }
    this.picked = -1;
    this.lifted = false;
    this.lastCard = c;
    // Where it's leaving from, so it can fly from there.
    const b = this.e.hand.querySelector(`[data-hand="${i}"]`);
    const r = this.e.stage.getBoundingClientRect();
    if (b) { const o = b.getBoundingClientRect(); this.left.set(c.uid, o.left + o.width / 2 - r.left); }
    // Once you've played it, the small print's had its turn.
    const w = K.wordsOf(c)[0];
    if (w && !(this.run.told || []).includes(w)) this.run.told = [...(this.run.told || []), w];
    if (this.flung) this.away.set(c.uid, this.flung);
    this.mine = true;
    this.f.play(i, uid || undefined);
    this.drain();
    // The next hand is there at once. What this one does is still landing.
    if (this.queue.length && !this.f.over) this.hand();
  }

  nudge(i) { const b = this.e.hand.querySelector(`[data-hand="${i}"]`); if (b) { b.classList.remove("is-no"); void b.offsetWidth; b.classList.add("is-no"); } }

  drain() { Log.events(this.f.log, this.f); if (this.queue.length) this.rush = true; this.queue.push(...this.f.log.splice(0)); if (!this.queue.length) this.paint(); else this.root.classList.toggle("is-busy", !this.mine); }

  /* ---------- telling it ---------- */

  see(now) {
    const { m, f } = this;
    if (!now) return;
    m.hp = now.hp; m.me = now.me; m.block = now.me.block; m.traps = now.traps;
    for (const n of now.foes) {
      let o = m.foes.find((x) => x.uid === n.uid);
      if (!o) { if (n.hp <= 0) continue; const src = f.foes.find((x) => x.uid === n.uid); m.foes = m.foes.filter((x) => x.gone < 1 || !x.gone); o = { uid: n.uid, id: src.id, name: src.name, boss: !!src.def.boss, gone: 0 }; m.foes.push(o); }
      Object.assign(o, n);
    }
    for (const n of now.allies) {
      let o = m.pals.find((x) => x.uid === n.uid);
      if (!o) { const src = f.allies.find((x) => x.uid === n.uid); if (!src && n.hp <= 0) continue; m.pals = m.pals.filter((x) => !x.gone); o = { uid: n.uid, id: src ? src.id : "cat", gone: 0 }; m.pals.push(o); }
      Object.assign(o, n);
    }
  }

  step() {
    const { m } = this;
    this.tick += 1;
    if (this.pause > 0) { this.pause -= this.rush ? 3 : 1; if (this.tick % 4) return; } // the big ones hang for a moment
    if (m.dark > 0) { m.dark = Math.max(0, m.dark - (m.shut ? 0.035 : 0.05)); if (m.shut) this.e.plates.style.visibility = m.dark ? "hidden" : ""; if (!m.dark) m.shut = false; }
    for (const k of ["shake", "hurt", "white"]) if (m[k] > 0) m[k] -= 1;
    const age = (o) => { if (o.anim && (o.anim.age += 1) * 16.67 >= o.anim.long) o.anim = o.anim.keep ? { ...o.anim, age: o.anim.age - 1 } : null; };
    age(m);
    for (const o of [...m.foes, ...m.pals]) { age(o); if (o.dying) o.gone = Math.min(1, (o.gone || 0) + (o.id === "firstwarden" ? 1 / 126 : 0.035)); }
    if (m.ult) { m.ult.age += 1; this.e.plates.style.visibility = m.ult.age < 97 ? "hidden" : ""; if (m.ult.age >= m.ult.for) m.ult = null; } // nobody's reading signs just now
    m.fx = m.fx.filter((e) => (e.age += 1) < e.for);
    m.floats = m.floats.filter((e) => (e.age += 1) < e.for);
    m.beams = m.beams.filter((b) => (b.left -= 1) > 0);
    m.sparks = m.sparks.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.97; return (p.life -= 1) > 0; });
    for (const w of this.later) { w.n -= 1; if (w.n === 0) w.fn(); }
    this.later = this.later.filter((w) => w.n > 0);
    // He's on his way out of the heap. Whatever's next waits till he's standing on it, with a name.
    const up = m.foes.find((o) => o.climb < 1);
    if (up) { up.climb = Math.min(1, up.climb + (still() ? 1 : 1 / 200)); if (up.climb < 1) return; this.paint(); }
    // The last one's still growing: nothing else happens till she's done.
    const her = m.foes.find((o) => o.id === "becalyn");
    if (her && !her.full) {
      const g = her.grow || 0;
      if (g >= 0.2 && !her.began) { her.began = true; tell("energy", 1); noise("rage"); }
      if (g >= 1) { her.full = true; this.paint(); } else return;
    }
    if (this.hold > 0) { this.hold -= 1; if (this.hold > 0) return; if (!this.queue.length) { this.settled(); return; } }
    while (this.queue.length) {
      const e = this.queue.shift();
      this.see(e.now);
      this.hold = Math.round((this.effect(e) || 0) * (still() ? 0.6 : 1) * (this.rush ? 0.4 : 0.85));
      if (this.hold > 0) { this.paint(); return; }
      if (!this.queue.length) { this.settled(); return; }
    }
  }

  settled() {
    this.root.classList.remove("is-busy");
    this.rush = false;
    this.mine = false;
    this.paint();
    if (this.f.asking && !this.seeking) { this.lookFor(); return; }
    if (this.f.over && !this.told) { this.told = true; if (this.done) this.done(this.f.over); }
  }

  // Looking for a card: a sheet of them, big enough for a thumb, and one tap takes it.
  async lookFor() {
    const { f } = this;
    this.seeking = true;
    while (f.asking && !this.gone) {
      const { cards: every, from, top } = f.asking;
      // Three of the same are one to choose from, with how many.
      const same = (c) => `${c.id}${c.up || 0}${c.grown || 0}`;
      const cards = every.filter((c, i) => every.findIndex((o) => same(o) === same(c)) === i);
      const many = (c) => every.filter((o) => same(o) === same(c)).length;
      const where = from === "gone" ? "discard pile" : "draw pile";
      const s = sheet("lf-bag lf-seek", `<h2>Take one</h2><p>${top ? `The top ${every.length} of your ${where}` : `Your ${where}, best first`}</p><div class="lf-row lf-row--wrap">${cards.map((c, i) => cardHtml(c, { attrs: `data-take="${i}"`, cost: f.costNow(c), badge: many(c) > 1 ? `<span class="lf-card__x k-tag k-cream">×${many(c)}</span>` : "" })).join("")}</div><div class="lf-foot"><button type="button" class="lf-btn" data-take="no" data-out>None of them</button></div>`);
      noise("rustle");
      const b = await choice(s, "take");
      const c = cards[Number(b.dataset.take)];
      if (c) { b.classList.add("is-chosen"); noise("take", K.CARDS[c.id].rare); }
      f.answer(c ? c.uid : null);
      await close(s);
    }
    this.seeking = false;
    if (this.gone) return;
    this.mine = true;
    this.drain();
  }

  after(n, fn) { this.later.push({ n, fn }); }
  spray(x, y, n, keys, { speed = 1, up = 0.3, g = 0.05, life = 26 } = {}) { for (let i = 0; i < n; i += 1) { const a = i * 2.4 + this.tick; const v = speed * (0.4 + ((i * 7) % 10) / 10); this.m.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g, life: life * (0.6 + ((i * 3) % 8) / 10), k: keys[i % keys.length], big: i % 4 === 0 }); } }

  // One voice at a time, and always in the same place: the strip between the
  // picture and your cards. A new line takes the place of the last. Nothing is
  // ever written over anybody's head but numbers.
  pop(o, text, cls = "") { void o; this.line(esc(text), (cls.match(/lf-t-(\w+)/) || [])[1] || (/is-bad/.test(cls) ? "bad" : /is-super/.test(cls) ? "sun" : ""), 1300, text); }
  say(big, small = "") { this.line(`<b>${esc(big)}</b>${small ? `<span>${esc(small)}</span>` : ""}`, "loud", small ? 2600 : 1700, `${big} ${small}`); }
  line(html, tone, ms, said) {
    // Something said out loud isn't talked over by a small remark.
    if (this.said && this.said.tone === "loud" && tone !== "loud" && performance.now() < this.said.until) return;
    this.said = { html, tone, until: performance.now() + ms };
    this.e.live.textContent = said;
    this.note();
    clearTimeout(this.lineTimer);
    this.lineTimer = setTimeout(() => { this.said = null; if (!this.gone) this.note(); }, ms);
  }

  // What a card would do as far as you know. A weak spot you haven't found isn't given away.
  guess(c, o) {
    this.f.blind = (type, def) => K.matchup(type, def) !== 1 && !K.known(this.run, def.id).includes(type);
    const q = this.f.forecast(c, o);
    this.f.blind = null;
    return q;
  }

  // Found out: its sign jumps up over it, once, and from now on you know.
  learnt(o, type, weak) {
    const p = el("span", `lf-learnt k-tag k-${type}`, pic(`small:${type}`));
    p.style.left = `${Math.max(20 * this.m.z, Math.min(this.view.w - 20 * this.m.z, o.x || 60)) * this.v}px`;
    p.style.top = `${Math.max(20 * this.m.z, o.top ?? 40) * this.v}px`;
    hang(p);
    this.e.pops.append(p);
    setTimeout(() => p.remove(), 1500);
    noise(weak ? "solved" : "weak");
    if (weak) { this.spray(o.x, o.mid, 40, hue(type), { speed: 3 }); this.m.shake = Math.max(this.m.shake, 16); this.pause = still() ? 0 : 10; }
    this.said = null;
    this.say(weak ? `${o.name}: ${K.TYPES[type].name} hurts twice as much` : `${o.name}: ${K.TYPES[type].name} only half hurts`);
  }

  effect(e) {
    const { m, f } = this;
    const foe = (uid) => m.foes.find((o) => o.uid === uid) || { x: this.view.w * 0.7, y: 60, mid: 60, top: 30 };
    const pal = (uid) => m.pals.find((o) => o.uid === uid) || { x: 60, y: 120, mid: 100, top: 80 };
    const me = { x: m.hx || this.view.w / 2, y: m.hy || 120, mid: (m.hy || 120) - (m.tall || 100) * 0.5, top: (m.hy || 120) - (m.tall || 100) };
    const act = (o, what, id, extra = {}) => { o.anim = { act: what, age: 0, long: long(id || o.id || "hero", what), ...extra }; };
    const mine = (what) => { m.anim = { act: what, age: 0, long: long("hero", what) }; };
    // Numbers come up beside the head, on the side the blow came from, so nobody's face is under one.
    const side = (o) => (o === me ? 1 : m.foes.includes(o) ? -1 : 1) * Math.max(17, Math.min(40, (o.tall || 60) * 0.34 + 5));
    // One number for each of them: hits that come close together add up.
    const float = (o, text, k, { big = false, small = false } = {}) => {
      const n = /^\d+$/.test(text) ? Number(text) : null;
      const was = n !== null && m.floats.find((x) => x.of === (o.uid || "me") && x.age < 34);
      if (was) { was.sum += n; was.text = `${was.sum}`; was.age = Math.min(was.age, 3); if (n) was.k = k; was.big = was.big || big || was.sum >= 20; was.small = false; return; }
      if (n === null) m.floats = m.floats.filter((x) => x.of !== `${o.uid || "me"}+`);
      m.floats.push({ of: n === null ? `${o.uid || "me"}+` : o.uid || "me", sum: n || 0, text, x: Math.max(16, Math.min(this.view.w - 16, Math.round(o.x + side(o)))), y: Math.round((o.top ?? 40) + 9), age: 0, for: big ? 60 : 48, k, big, small, k2: o.boss ? 1.3 : (o.tall || 90) < 62 ? 0.75 : 1 });
    };
    const boom = (o, type, { big = false, small = false, twice = false } = {}) => m.fx.push({ x: o.x, y: o.mid ?? o.y, type: type || "plain", big, small, twice, age: 0, for: big ? 34 : small ? 18 : 25, seed: (this.seed = (this.seed || 0) + 7), k: (big ? 1.35 : small ? 0.6 : 1) * bulk(o) });
    const flash = (n, key = "bone4") => { if (!still()) { m.white = Math.max(m.white, n); m.whiteKey = key; } };
    const pan = (o) => { try { if (sound && sound.from) sound.from((o.x / this.view.w) * 1.4 - 0.7); } catch { /* mono, then */ } };
    const shake = (n) => { if (!still()) m.shake = Math.max(m.shake, n); };
    const lands = (uid) => { const o = uid && m.foes.find((q) => q.uid === uid); return Math.max(1, o && !(o.anim && o.anim.act === "ult") ? LANDS(o.id) : 1); };
    switch (e.type) {
      case "turn": noise("yourturn"); return e.n > 1 ? 8 : 4;
      case "draw": noise("draw", 1); return 3;
      case "shuffle": noise("draw", 6); return 10;
      case "play": {
        const d = K.CARDS[e.card.id];
        const swing = d.kind === "strike";
                noise("card", d.type ? TYPE_NO[d.type] : 0);
        noise(swing ? "swing" : d.kind === "guard" ? "shelter" : "cast", d.type ? TYPE_NO[d.type] : 0);
        mine(swing ? "swing" : d.kind === "guard" ? "guard" : "cast");
        this.thrown = this.away.get(e.card.uid) || null; this.away.delete(e.card.uid);
        const from = this.thrown ? this.thrown[0] : this.left.get(e.card.uid) ?? (this.view.w * this.v) / 2;
        this.throwCard(e.card, from, K.aims(e.card) ? foe(f.target) : null);
        if (d.ops.some((o) => o.do === "hit") || K.aims(e.card)) {
          const all = d.ops.some((o) => o.all) ? m.foes.filter((o) => !o.gone && !(FOES[o.id].gentle)) : [foe(f.target)];
          for (const t of all) m.beams.push({ x0: from / this.v, y0: this.view.h + 4, x1: t.x, y1: t.mid ?? 60, left: 13, for: 13, arc: swing ? 4 : 20, k: hue(d.type) });
          return swing ? 14 : 17; // it's there before the number is
        }
        if (["spell", "potion"].includes(d.kind)) this.spray(me.x, me.mid, 18, hue(d.type), { speed: 1.4, up: 1, g: -0.01 });
        return d.rare >= 4 ? 16 : 7;
      }
      case "hit": {
        const o = foe(e.uid);
        const strong = e.x > 1;
        const type = e.kind || "plain";
        pan(o);
        // The first time you find something out about somebody.
        const def = FOES[o.id];
        const news = def && e.kind && ([...def.weak, ...def.tough].includes(e.kind)) && K.find(o.id, e.kind);
        if (news) this.learnt(o, e.kind, def.weak.includes(e.kind));
        const drop = type === "crush" && !still() ? 9 : 0; // stones come down from above: nobody's hurt till they do
        boom(o, type, { big: strong || e.lost >= 20, small: e.x < 1 || e.lost <= 0, twice: e.x > 2 });
        const land = () => {
          if (e.n > 0) { act(o, "hurt"); o.tint = hue(type)[0]; }
          noise(e.lost <= 0 ? "blocked" : strong ? "super" : e.x < 1 ? "weak" : "hit", Math.min(8, Math.floor(e.lost / 5)), type);
          float(o, `${e.n}`, e.lost <= 0 ? "ice3" : strong ? "ember3" : e.x < 1 ? "steel3" : "bone4", { big: strong || e.lost >= 20, small: e.x < 1 });
          if (e.lost > 0 && (strong || e.lost > 14)) voice(o.id, "h");
          if (strong && e.lost > 0 && !news) { shake(14 + Math.min(10, Math.floor(e.lost / 4))); this.pause = still() ? 0 : 8; flash(6, hue(type)[0]); this.spray(o.x, o.mid, 34, hue(type), { speed: 2.8 }); this.pop(o, e.x > 2 ? "Super effective, twice!" : "Super effective!", `is-super lf-t-${type}`); return; }
          if (e.x < 1 && e.by === undefined && !news) this.pop(o, "Resisted", "is-weak");
          if (e.lost >= 12) { shake(9); this.pause = still() ? 0 : 4; }
          if (e.lost >= 30) { shake(20); flash(8, "bone4"); this.pause = still() ? 0 : 10; this.pop(o, e.lost >= 60 ? "Ridiculous!" : "Whopper!", "is-super"); }
          this.spray(o.x, o.mid, 8 + Math.min(16, e.lost), hue(type), { speed: 1.7 });
        };
        if (drop) this.after(drop, land); else land();
        return drop + (strong && e.lost > 0 && !news ? 22 : news ? 34 : 11);
      }
      case "ripple": { const o = foe(e.uid); noise("water", Math.min(5, e.n)); m.fx.push({ x: o.x, y: (o.y ?? o.mid) - 4, type: "ice", small: true, age: 0, for: 16, seed: e.n, k: 0.6 }); return 2; }
      case "weather": { const w = WEATHER[e.what]; m.sky = { ...(m.sky || {}), weather: e.what, under: false }; noise({ rain: "water", snow: "glass", sun: "torch" }[e.what] || "cast", 2); flash(8, { rain: "ice4", snow: "bone4", sun: "gold4" }[e.what]); this.say(w.name, w.say); return 34; }
      case "fetch": noise("take", K.CARDS[e.card.id].rare); this.pop(me, `Found ${K.CARDS[e.card.id].name}`, "is-good"); return 6;
      case "nofind": noise("no"); this.pop(me, "Nothing there to find", "is-weak"); return 12;
      case "rid": if (e.id === "toad") return 0; noise("cleanse"); this.spray(me.x, me.mid, 30, ["purple4", "bone4", "glow4"], { speed: 1.4, up: 1, g: -0.02, life: 40 }); this.pop(me, `${K.CARDS[e.id].name} is gone for good`, "is-good"); return 14;
      case "status": noise("curse"); this.spray(me.x, me.mid, 24, ["purple3", "purple2", "shade1"], { speed: 1.2, up: 0.8, g: -0.02, life: 40 }); if (e.id === "page") { this.pop(me, `${e.n} torn pages in your deck`, "is-bad"); return 20; } this.curse(e.id); return 60;
      case "gohome": { const o = pal(e.uid); o.dying = true; o.gone = 0.01; noise("jump"); this.spray(o.x, o.mid, 16, ["bone4", "ice4"], { up: 1, g: -0.01 }); return 12; }
      case "asks": { const o = foe(e.uid); act(o, "trick"); voice(o.id, "g"); this.say(o.name, `"${e.text}"`); return 26; }
      case "answered": { const o = foe(e.uid); noise(e.ok ? "solved" : "no"); if (e.ok) this.spray(o.x, o.mid, 40, ["gold4", "glow4", "bone4"], { speed: 2, up: 1 }); else shake(8); this.say(e.ok ? "\"Hm. Yes.\"" : "\"No.\"", e.ok ? "She's open: everything does double next turn." : "That's going to hurt."); return 40; }
      case "reached": { const o = foe(e.uid); noise("cleanse"); flash(8, "glow4"); this.spray(o.x, o.mid, 60, ["glow4", "gold4", "bone4"], { speed: 1.6, up: 1, g: -0.02, life: 50 }); this.say("She heard you", "She's holding it still. Hit it now."); return 46; }
      case "turns": { const o = foe(e.uid); act(o, "trick"); noise("swallow"); shake(6); this.pop(o, e.front === "her" ? "The eye's shut" : "The eye's open", e.front === "her" ? "" : "is-super"); return 22; }
      case "stage": { const o = foe(e.uid); act(o, "ult"); noise("rage"); voice(o.id, "a"); shake(26); flash(16, "red3"); this.spray(o.x, o.mid, 90, ["red3", "purple3", "ember3", "bone4"], { speed: 3, up: 1, g: -0.01, life: 50 }); tell("energy", e.n); this.say({ 2: "The arms come loose", 3: "Somebody's pulling back" }[e.n], { 2: "All of them.", 3: "Eye open, hit it. Eye shut, that's Becalyn." }[e.n]); return 80; }
      case "down": { const o = foe(e.uid); act(o, "fall", o.id, { keep: true }); noise("bigfall"); shake(16); this.pop(o, "Down, but not for long", "is-super"); return 30; }
      case "jam": { const o = foe(e.uid); noise("fizzle"); noise("crumble"); shake(18); act(o, "hurt"); this.pop(o, "Jammed!", "is-super"); return 30; }
      case "partoff": { const o = foe(e.uid); noise("crumble"); noise("fizzle"); shake(20); flash(6, "gold4"); act(o, "hurt"); o.lost = [...(o.lost || []), e.part]; this.spray(o.x, o.mid, 60, ["bark3", "gold3", "bone4", "steel3"], { speed: 3, up: 1.4 }); this.say("Something comes off", `No more "${e.name}". Ever.`); return 50; }
      case "faster": { const o = foe(e.uid); noise("gather"); this.pop(o, "It speeds up", "is-bad"); return 16; }
      case "climbsout": {
        const o = foe(e.uid); const was = m.foes.find((q) => q.id === "firstwarden");
        if (was) { o.shown = was.x; was.gone = 1; }
        o.heap = { x: Math.round(o.shown ?? o.x ?? this.view.w * 0.7) }; o.climb = 0; this.rush = false; this.mine = false; tell("scene", null);
        this.after(12, () => noise("boards")); this.after(62, () => noise("rustle")); this.after(114, () => noise("boards")); this.after(142, () => noise("jump")); this.after(170, () => { noise("land"); tell("scene", "wizard"); this.say(FOES[e.id].name, "He was in there the whole time."); });
        return 70; // his name, for a moment, and then he starts
      }
      case "toad": noise("swallow"); this.pop(me, `${K.CARDS[e.id].name} is a toad now`, "is-bad"); return 14;
      case "untoad": noise("yes"); this.pop(me, `${K.CARDS[e.id].name} is itself again`, "is-good"); return 10;
      case "heldstill": this.pop(foe(e.uid), "She's holding it", "is-good"); noise("shelter"); return 24;
      case "stands": this.pop(foe(e.uid), "Stands very still", "is-weak"); noise("clang"); return 18;
      case "crash": { const o = foe(e.uid); act(o, "hurt"); noise("clang"); shake(14); this.spray(o.x, o.top ?? 40, 24, ["gold4", "bone4"], { speed: 1.4, up: 1 }); this.pop(o, "Knocked itself silly", "is-super"); return 24; }
      case "copies": noise("glass"); this.pop(foe(e.uid), "Has what you had", "is-weak"); return 12;
      case "hatches": { const o = foe(e.uid); o.id = e.id; o.name = FOES[e.id].name; noise("glass"); voice(e.id, "a"); shake(8); this.spray(o.x, o.mid, 30, ["bone4", "bone3", "purple3"], { speed: 2, up: 1 }); this.pop(o, "It's hatched", "is-bad"); return 26; }
      case "lays": noise("draw", 1); this.pop(foe(e.uid), "An egg", ""); return 14;
      case "cut": noise("snip"); this.spray(me.x, me.mid, 24, ["leaf4", "leaf3", "bark3"], { speed: 1.6, up: 1 }); this.pop(me, "Cut loose!", "is-super"); return 16;
      case "jump": { const [a, b] = [foe(e.from), foe(e.uid)]; m.beams.push({ x0: a.x, y0: a.mid, x1: b.x, y1: b.mid ?? 60, left: 9, for: 9, arc: 0, k: hue("lightning") }); noise("zap"); return 9; }
      case "smash": { const o = foe(e.uid); noise("crumble"); shake(12); this.spray(o.x - 16, o.mid, 30, ["steel4", "steel3", "bark3"], { speed: 2.8, up: 1 }); this.pop(o, "Shield broken!", "is-super"); return 14; }
      case "rises": { const o = foe(e.uid); act(o, "rise", o.id); noise("rustle"); noise("boards"); this.spray(o.x, o.y ?? o.mid, 26, ["bone4", "bone3", "purple3"], { speed: 1.4, up: 1.6 }); this.pop(o, "Gets up again!", "is-weak"); return 26; }
      case "grow": { const o = pal(e.uid); o.more = (o.more || 0) + 1; if (o.id === "bear" && [3, 6].includes(o.more)) { this.pop(o, "Bigger!", "is-good"); this.crowd = -1; } noise("rustle"); this.spray(o.x, o.mid, 14, ["leaf4", "leaf3", "gold4"], { speed: 0.7, up: 1 }); float(o, `+${e.n}`, "leaf3", { small: true }); return 7; }
      case "clang": { const o = foe(e.uid); pan(o); noise("clang"); act(o, "trick"); shake(7); this.pause = still() ? 0 : 5; this.spray(o.x - 24, o.mid, 22, ["gold4", "bone4", "steel4"], { speed: 2.6 }); this.pop(o, "Its shield took that one", "is-weak"); return 18; }
      case "split": { const o = foe(e.uid); noise("split"); shake(8); this.spray(o.x, o.mid, 40, ["ice4", "ice3", "bone4"], { speed: 2.4, up: 1 }); act(o, "split", o.id); for (const x of m.foes) x.shown = o.x; this.pop(o, "Now there are two", ""); return 24; }
      case "fall": { const o = foe(e.uid); o.dying = true; o.gone = 0.01; act(o, "fall", o.id, { keep: true }); pan(o); noise(o.boss ? "bigfall" : "fall"); voice(o.id, "f"); shake(o.boss ? 26 : 10); if (o.boss) { flash(16); for (let i = 0; i < 5; i += 1) this.after(i * 9 + 1, () => boom({ x: o.x + ((i * 37) % 60) - 30, mid: o.mid + ((i * 23) % 50) - 25 }, ["light", "fire", "light", "storm", "light"][i], { big: true })); } this.spray(o.x, o.mid, o.boss ? 110 : 46, ["purple4", "purple3", "bone4", "ember3"], { speed: o.boss ? 3 : 1.8, up: 0.6, g: -0.01, life: 46 }); return o.id === "firstwarden" ? 156 : o.boss ? 64 : 24; }
      case "prick": { const o = foe(e.uid); act(o, "hurt"); o.tint = "leaf4"; float(o, `${e.n}`, "leaf3"); boom(o, "growth", { small: true }); noise("weak", 1); return 9; }
      case "burned": { const o = foe(e.uid); act(o, "hurt"); o.tint = "ember4"; float(o, `${e.n}`, "ember3"); boom(o, "fire", { small: e.n < 8 }); noise("ember"); return 17; }
      case "burn": case "chill": case "shock": { const o = foe(e.uid); boom(o, { burn: "fire", chill: "ice", shock: "lightning" }[e.type], { small: true }); noise({ burn: "ember", chill: "glass", shock: "zap" }[e.type]); return 8; }
      case "solid": { const o = foe(e.uid); noise("glass"); noise("clang"); flash(5, "ice4"); shake(8); this.pop(o, "Frozen solid! Next hit x3", "is-super lf-t-ice"); return 24; }
      case "feed": { const o = pal(e.uid); this.spray(o.x, o.mid, 12, ["ember4", "ember3", "gold4"], { speed: 0.6, up: 1 }); float(o, `+${e.n}`, "ember3", { small: true }); noise("power"); return 6; }
      case "stun": boom(foe(e.uid), "plain", { small: true }); noise("no"); this.pop(foe(e.uid), "Skips a turn"); return 12;
      case "stunned": noise("talk", -6); return 14;
      case "shrug": this.pop(foe(e.uid), "Too big for that", "is-weak"); noise("no"); return 14;
      case "block": noise("shelter"); float(me, `+${e.n}`, "ice3", { small: e.n < 10 }); return 7;
      case "heal": if (!e.n) return 0; noise("heal"); float(me, `+${e.n}`, "leaf3"); this.spray(me.x, me.mid, 18, ["leaf4", "leaf3", "bone4"], { speed: 0.8, up: 1, g: -0.02 }); return 10;
      case "thorns": case "power": noise(e.type === "power" ? "power" : "rustle"); this.spray(me.x, me.mid, 16, e.type === "power" ? ["red3", "ember3"] : ["leaf3", "leaf2"], { speed: 1, up: 1, g: -0.01 }); float(me, `+${e.n}`, e.type === "power" ? "red3" : "leaf3", { small: true }); return 7;
      case "energy": noise("lit"); this.spray(me.x, me.mid, 12, ["glow4", "gold4"], { speed: 0.9, up: 1, g: -0.02 }); return 7;
      case "place": { const d = K.CARDS[e.id]; noise("place"); if (d.rare === 4) { noise("cornerstone"); flash(10, "gold4"); shake(14); this.spray(me.x, me.mid, 70, hue(d.type), { speed: 2.6, up: 1, g: -0.01, life: 50 }); this.say(d.name, K.textOf({ id: e.id })); return 60; } this.pop(me, d.name); return 12; }
      case "stir": { const w = this.e.works.querySelector(`[data-work="${e.id}"]`); if (w) kick(w, "is-stirred"); noise("power"); this.pop({ x: 40, top: 26 }, K.CARDS[e.id].name, "is-good"); return 9; }
      case "set": noise("trapset"); return 12;
      case "spring": { const o = foe(e.uid); noise("trap"); shake(8); this.spray(o.x - 20, o.y ?? o.mid, 24, ["bone4", "gold4", "bark3"], { speed: 2.2, up: 1.2 }); this.pop(o, K.CARDS[e.id].name + "!", ""); return 16; }
      case "charm": { const o = pal(e.uid); noise("yes"); this.spray(o.x, o.mid, 14, ["gold4", "bone4"], { speed: 1, up: 0.8 }); return 9; }
      case "join": { const o = pal(e.uid); act(o, "join", o.id); o.anim.long = 420; noise("join"); return 16; }
      case "lunge": {
        const o = pal(e.uid);
        const src = f.allies.find((a) => a.uid === e.uid);
        const [way, k] = WAYS[o.id] || ["leap", null];
        const all = src && src.def.all;
        const to = all ? m.foes.filter((q) => !q.gone) : [foe(f.target)];
        act(o, "attack", o.id, { way, tx: to[0] ? to[0].x : o.x, ty: to[0] ? to[0].y : o.y });
        o.anim.long = way === "throw" ? 360 : 460;
        voice(o.id, "a");
        if (way === "throw") { noise({ fire: "ember", ice: "glass", lightning: "zap" }[k] || "swing"); for (const t of to) m.beams.push({ x0: o.x, y0: o.mid, x1: t.x, y1: t.mid ?? 60, left: 12, for: 12, arc: k === "lightning" ? 0 : 22, k: hue(k) }); return 16; }
        noise(way === "slam" ? "crumble" : "swing");
        if (way === "slam") this.after(12, () => shake(12));
        return 15;
      }
      case "allyhit": { const o = pal(e.uid), late = lands(e.from); this.swing(e.from, foe); this.after(late, () => { act(o, "hurt"); float(o, `${e.n}`, "red3", { small: true }); boom(o, "plain", { small: true }); noise("hit", 1, "plain"); }); return 11 + late; }
      case "allyfall": { const o = pal(e.uid); o.dying = true; o.gone = 0.01; noise("fall"); this.spray(o.x, o.mid, 20, ["bone4", "purple3"], { up: 1, g: -0.01 }); return 16; }
      case "act": {
        const o = foe(e.uid);
        const p = e.plan;
        if (!p) return 0;
        if (p.name && !p.ult) this.pop(o, /^(?!its )(\w+s|isn't|go|put|come)( |$)/.test(p.name) ? `${o.name || FOES[o.id].name} ${p.name}` : p.name.replace(/^./, (x) => x.toUpperCase()), "is-plan");
        if (p.hit) { act(o, "wind", o.id, { keep: true }); if (!p.ult) voice(o.id, "a"); return p.ult ? 4 : 11; }
        act(o, "trick");
        voice(o.id, "g");
        return p.name ? 18 : 11;
      }
      case "ouch": {
        this.swing(e.from, foe);
        if (e.how === "thorns" || e.how === "burn" || e.how === "heavyheart") { float(me, `${e.n}`, "red3"); mine("hurt"); noise("ember"); m.hurt = 8; return 15; }
        const late = lands(e.from); // whatever it is has to get here first
        if (!e.n) { this.after(late, () => { noise("blocked"); boom(me, "frost", { small: true }); float(me, "0", "ice3", { small: true }); }); return 9 + late; }
        this.after(late, () => {
        mine("hurt");
        noise("ouch", Math.min(8, Math.floor(e.n / 4)));
        if (m.hp < m.max * 0.34 && this.boss !== "becalyn") tell("energy", 2);
        m.hurt = Math.min(20, 8 + e.n); shake(Math.round((6 + Math.min(16, e.n)) * (e.from ? bulk(foe(e.from)) : 1))); this.pause = still() || e.n < 12 ? 0 : 6;
        float(me, `${e.n}`, "red3", { big: e.n >= 14 });
        boom(me, "plain", { big: e.n >= 14 });
        this.jolt();
        });
        return 12 + late;
      }
      case "charge": { const o = foe(e.uid); act(o, "trick"); noise("gather"); voice(o.id, "g"); this.say(`${o.name} is gathering something`, `${e.n} damage before it lands halves it.`); return 50; }
      case "paid": { const o = foe(e.uid); noise("coins", 6); noise("fizzle"); this.pop(o, "Paid in full. For now.", "is-good"); return 30; }
      case "broken": { const o = foe(e.uid); noise("fizzle"); shake(10); act(o, "hurt"); this.pop(o, "Broken!", "is-super"); return 26; }
      case "ult": { const o = foe(e.uid); act(o, "ult"); m.ult = { id: e.name === "All of Its Arms" ? "arms" : o.id, uid: o.uid, age: 0, for: 102 }; noise("ult", 0, o.id); shake(24); this.say(e.name, e.broken ? "Half as big as it wanted to be." : ""); this.after(48, () => { shake(26); if (o.id !== "umber") flash(12); }); return 62; }
      case "rage": { const o = foe(e.uid); act(o, "trick"); noise("rage"); voice(o.id, "a"); shake(18); flash(8, "red3"); this.spray(o.x, o.mid, 50, ["red3", "red2", "ember3"], { speed: 2.4, up: 1, g: -0.01 }); this.say(`${o.name} has had enough`); tell("energy", 2); return 46; }
      case "hex": noise("curse"); m.dark = 0.4; this.spray(me.x, me.mid, 36, ["purple3", "purple2", "shade1"], { speed: 1.2, up: 0.8, g: -0.02, life: 50 }); this.curse(e.id); return 74;
      case "curse": { noise({ burn: "ember", chill: "glass", shock: "zap" }[e.what] || "deposit"); if (e.what !== "less") boom(me, { burn: "fire", chill: "ice", shock: "lightning" }[e.what], {}); this.pop(me, e.what === "less" ? `${e.n} card short next turn` : `${e.what} ${e.n}`, "is-bad"); return 14; }
      case "junk": noise("crumble"); this.pop(me, `${e.n} ${e.n === 1 ? "bruise" : "bruises"} in your deck`, "is-bad"); return 18;
      case "deposit": { const o = foe(e.uid); act(o, "trick"); noise("deposit"); this.pop(o, `Takes your ${K.CARDS[e.id].name}`, "is-bad"); return 28; }
      case "giveback": noise("giveback"); this.pop(me, "You got your card back", "is-good"); return 22;
      case "steal": noise("coins", 3); this.pop(me, `${e.n} coins gone`, "is-bad"); return 16;
      case "swallow": { const o = foe(e.uid); act(o, "trick"); noise("swallow"); for (let i = 0; i < 12; i += 1) m.sparks.push({ x: me.x, y: me.mid, vx: (o.x - me.x) / 26, vy: (o.mid - me.mid) / 26 + (i % 3) - 1, g: 0, life: 24, k: i % 2 ? "gold4" : "glow4", big: true }); this.pop(o, "Swallows 1 energy", "is-bad"); return 24; }
      case "water": m.water = e.n; if (e.n > 0) noise("water", e.n); return 12;
      case "smoked": { const o = foe(e.uid); noise("smoke"); this.spray(o.x, o.mid, 40, ["steel3", "steel2", "bone3"], { speed: 1.4, up: 1, g: -0.02, life: 50 }); this.pop(o, "Smoked out!", "is-super"); return 26; }
      case "torch": noise("torch"); m.lit = true; m.gear = [...new Set([...m.gear, "torch"])]; this.lit = f.lit; flash(7, "gold4"); this.spray(me.x + 24, me.top + 20, 40, ["glow4", "ember4", "ember3"], { speed: 1.6, up: 1, g: -0.01, life: 40 }); this.pop(me, "Everything's lit this turn", "is-good"); return 26;
      case "late": noise("gather"); shake(4); for (const o of m.foes) if (!o.gone) { act(o, "hurt"); float(o, `${e.n}`, "bone4"); } if (e.first) this.say("It's getting late", "Everybody tires a bit more each turn."); return 20;
      case "snores": noise("snore"); return 14;
      case "wakes": { const o = foe(e.uid); noise("wake"); act(o, "trick"); voice(o.id, "a"); shake(12); this.pop(o, "It's awake", "is-bad"); return 26; }
      case "grows": { const o = foe(e.uid); noise("grows"); this.spray(o.x, o.y ?? o.mid, 16, ["leaf4", "leaf3", "bark3"], { speed: 0.8, up: 1.4 }); this.pop(o, "Grows", ""); return 14; }
      case "tied": noise("tie"); this.pop(me, e.n > 1 ? `${e.n} cards tangled: 1 more each` : `${K.CARDS[e.id].name} is tangled: 1 more`, "is-bad"); return 14;
      case "foeblock": noise("shelter"); float(foe(e.uid), `+${e.n}`, "ice3", { small: true }); return 9;
      case "foepower": noise("power"); this.spray(foe(e.uid).x, foe(e.uid).mid, 16, ["red3", "red2"], { up: 1, g: -0.01 }); float(foe(e.uid), `+${e.n}`, "red3", { small: true }); return 10;
      case "foethorns": noise("rustle"); return 9;
      case "foeheal": if (!e.n) return 0; noise("heal"); float(foe(e.uid), `+${e.n}`, "leaf3"); return 12;
      case "call": if (!e.id) { this.pop(foe(e.uid), "Nobody comes", "is-weak"); return 22; } noise("jump"); this.pop(foe(e.uid), FOES[e.id].name, ""); return 20;
      case "doubt": case "butter": noise("no"); this.pop(me, e.type === "doubt" ? "Second thoughts: 1 less energy" : `Dropped ${K.CARDS[e.id].name}`, "is-bad"); return 18;
      case "blessed": case "cleanse": noise("cleanse"); this.spray(me.x, me.mid, 40, ["glow4", "bone4"], { speed: 1.4, up: 1, g: -0.02, life: 44 }); return 18;
      case "breath": noise("heal"); float(me, `+${e.n}`, "leaf3"); this.say("A deep breath first", `${e.n} HP back. You'll want it.`); return 50;
      case "again": m.white = 16; m.whiteKey = "gold4"; noise("caught"); this.say("The spare wick", "Half your HP, and it's used up."); return 70;
      // Story mode: down you go, the whole thing, and then up again.
      case "nevermind": {
        mine("fall"); m.anim.keep = true; noise("out");
        gameOver(this.run).then(() => { if (this.gone) return; this.fit(); if (this.boss) tell("scene", tuneOf(this.boss)); else tell("heat", 1); mine("rise"); m.white = 14; m.whiteKey = "gold4"; noise("caught"); this.said = null; this.say("\"Never mind!\""); this.hold = 46; });
        return 1e6;
      }
      case "again-turn": noise("prize"); this.say("Second breakfast", "Go again."); return 34;
      case "town": noise("townlamp"); shake(8); this.say(TOWNS[e.id] || "Somebody's here", e.attack ? "They throw everything they've got." : "They hold the roof."); return 60;
      case "run": noise("jump"); return 10;
      case "fled": noise("farsteps"); m.anim = { act: "hurt", age: 0, long: 700, keep: true }; return 26;
      case "won": noise("won"); mine("win"); m.anim.keep = true; for (let i = 0; i < 3; i += 1) this.after(i * 10 + 1, () => this.spray(me.x + i * 14, me.top, 24, ["gold4", "bone4", "ember3", "leaf4"], { speed: 1.8, up: 1.6, life: 50 })); return 54;
      case "lost": noise("out"); mine("fall"); m.anim.keep = true; m.hurt = 20; this.after(30, () => { m.dark = 1.6; m.shut = false; }); return 80;
      case "end": noise("theirturn"); m.lit = false; m.gear = L.inHand(this.run); return 5;
      default: return 0;
    }
  }

  jolt() { kick(this.e.hp, "is-hit"); }

  // Whoever's hitting comes in with it.
  swing(uid, foe) { if (!uid) return; const o = foe(uid); if (o.anim && o.anim.act === "ult") return; o.anim = { act: "attack", age: 0, long: long(o.id, "attack") }; }

  // The card you played goes up in the middle of the table and away.
  throwCard(c, from, o) { const h = el("div", "lf-thrown"); const at = this.thrown; this.thrown = null; if (at) { [from] = at; h.style.bottom = "auto"; h.style.top = `${at[1]}px`; } h.style.left = `${from}px`; h.style.setProperty("--tx", `${o ? Math.round((o.x || 0) * this.v - from) : 0}px`); h.style.setProperty("--ty", `${o ? Math.round((o.mid || 60) * this.v - (at ? at[1] + 55 * this.k : this.view.h * this.v)) : -110}px`); h.innerHTML = cardHtml(c, { tag: "div", q: null }); hang(h); this.e.stage.append(h); setTimeout(() => h.remove(), 340); }
  curse(id) { const h = el("div", "lf-cursed"); h.innerHTML = `${cardHtml({ id }, { tag: "div" })}<b>Into your deck</b>`; hang(h); this.e.stage.append(h); setTimeout(() => h.remove(), 1500); this.e.live.textContent = `${K.CARDS[id].name} gets into your deck`; }

  /* ---------- the words round the edge ---------- */

  marks(o) { return [["block", o.block], ["burn", o.burn, "fire"], ["chill", o.chill, "ice"], ["shock", o.shock, "lightning"], ["power", o.power], ["thorns", o.thorns]].filter(([, n]) => n > 0).map(([w, n, i]) => `<span class="lf-mark k-tag k-glass lf-mark--${w}" data-tip="${esc(K.WORDS[w])}">${pic(`small:${i || w}`)}${n}</span>`).join(""); }
  put(e, html) { if (e.dataset.was === html) return; e.dataset.was = html; e.innerHTML = html; hang(e); }

  paint() {
    const { f, m } = this;
    const heads = m.foes.length * 10 + m.pals.filter((o) => !o.gone).length;
    if (heads !== this.crowd) { this.fit(); return; }
    const calm = !this.queue.length && !f.over;
    const at = layout(this.view.w, this.view.h, m.foes, m.boss, m.under, m.pals.filter((o) => !o.gone), m.z);
    const live = m.foes.filter((o) => !o.gone);
    m.many = live.length > 1;
    m.target = f.aim ? f.aim.uid : null;
    m.lit = f.lit === f.turn && f.lit > 0;
    for (const [uid, p] of this.plates) if (!m.foes.some((o) => o.uid === uid && !o.gone) && !m.pals.some((o) => o.uid === uid && !o.gone)) { p.remove(); this.plates.delete(uid); }
    const tools = [...this.root.querySelectorAll(".lf-tools > :not([hidden]), .lf-sky:not([hidden])")].map((e) => { const a = e.getBoundingClientRect(), b = this.e.stage.getBoundingClientRect(); return [a.left - b.left, a.right - b.left, a.bottom - b.top]; });
    const signs = []; // what each is up to, kept from covering each other or running off the side
    m.foes.forEach((o, i) => {
      if (o.gone) return;
      let p = this.plates.get(o.uid);
      if (!p) {
        p = el("button", "lf-foe", '<span class="lf-plan k-tag"></span><span class="lf-cast k-tag"></span><span class="lf-feet k-night"><span class="lf-foe__name"></span><span class="k-bar is-out k-coral"><i></i><em></em><b></b></span><span class="lf-foe__types"></span><span class="lf-marks"></span></span>');
        p.type = "button"; p.tabIndex = -1; p.dataset.foe = o.uid;
        this.e.plates.append(p);
        this.plates.set(o.uid, p);
      }
      const [ax, y] = at.foes[Math.min(i, at.foes.length - 1)]; const x = o.heap ? o.heap.x - 24 : ax;
      const wide = (m.boss && FOES[o.id].boss ? (FOES[o.id].pair ? 62 : 120) : 42) * this.s; // two of them have to share
      const deep = o.up && o.id === "eel"; // only its back fin showing
      const tall = (deep ? 26 : o.tall || 40) * this.v;
      p.style.width = `${wide}px`;
      p.style.left = `${Math.min(this.view.w * this.v - wide / 2 - this.s * (wide > 62 * this.s ? 18 : 1), x * this.v)}px`;
      p.style.top = `${(y + 3) * this.v - Math.max(tall, 25 * this.s)}px`;
      p.style.setProperty("--body", `${Math.max(tall, 25 * this.s)}px`);
      p.classList.toggle("is-aim", m.many && m.target === o.uid); p.classList.toggle("is-pair", !!FOES[o.id].pair);
      const real = f.foe(o.uid);
      const plan = calm && real ? f.planOf(real) : null;
      if (plan && live.length > 2 && plan.short === "winds up") plan.short = "winds"; // a crowd has no room for whole sentences
      const icon = plan && ({ burn: "fire", chill: "ice", shock: "lightning", sleep: "stun", junk: plan.short.includes("card") ? "card" : "page", up: plan.short === "under" ? "down" : "up" }[plan.icon] || plan.icon);
      this.put(p.children[0], plan ? `${pic(icon === "attack" ? "kit:attack" : `small:${icon}`)}<b>${esc(plan.icon === "sleep" ? "zzz" : plan.short)}</b>` : "");
      p.children[0].className = `lf-plan k-tag ${plan && ["charge", "ult"].includes(plan.icon) ? "k-coral" : "k-cream"} lf-plan--${plan ? plan.icon : "none"}`;
      if (plan) {
        const half = Math.max(p.children[0].offsetWidth / 2, (20 + String(plan.icon === "sleep" ? "zzz" : plan.short).length * 8) / 2 * this.s);
        const mid = parseFloat(p.style.left);
        // Somebody whose head's nearly out of the picture has it beside his head and not over his eyes.
        const beside = BESIDE[o.id] && (parseFloat(p.style.top) < 45 * this.s || tools.length > 3);
        const x = beside ? Math.max(at.me[0] * this.v + 17 * this.v + half, mid - BESIDE[o.id] * this.v - half) : Math.min(this.view.w * this.v - half - 2 * this.s, mid + (o.id === "undertow" ? 24 * this.v : 0)); // clear of his lamp
        // Never so high that the sign, or the marker on top of it, runs off the picture or in behind a button.
        const under = tools.reduce((y, [l, r, b]) => (x + half + 2 * this.s > l && x - half - 2 * this.s < r ? Math.max(y, b) : y), 10 * this.s);
        const base = Math.max(under + 31 * this.s, parseFloat(p.style.top) - (o.up && !deep ? 27 * this.v : 0));
        // Clear of the others by a marker's height: where it belongs, or else the nearest free row above or below that's still in the picture.
        const near = signs.filter((s) => Math.abs(s.x - x) < s.half + half + this.s), far = (v) => (v > base ? (v - base) * 6 : base - v), free = (v) => v >= under + 30.9 * this.s && near.every((s) => Math.abs(s.y - v) >= 30.9 * this.s);
        const y = [base, ...near.flatMap((s) => [s.y - 31 * this.s, s.y + 31 * this.s]).sort((p, q) => far(p) - far(q))].find(free) || base;
        signs.push({ x, y, half });
        p.style.setProperty("--lift", `${parseFloat(p.style.top) - y}px`);
        p.sign = [x, y]; // where its sign is, so the marker can sit on top
        p.children[0].style.marginLeft = `${x - mid}px`;
      }
      const foot = p.children[2];
      foot.children[0].textContent = FOES[o.id].boss ? FOES[o.id].plate || o.name : ""; // the small ones round a boss go without, there isn't room
      p.children[0].dataset.tip = plan ? plan.text : "";
      const def = FOES[o.id];
      const found = K.known(this.run, o.id);
      const [weak, tough] = [K.weakTo(def), K.shrugs(def)];
      const left = [...weak, ...tough].filter((t) => !found.includes(t)).length;
      const named = (l) => l.filter((t) => found.includes(t)).map((t) => K.TYPES[t].name).join(" and ");
      const about = `${named(weak) ? ` Weak to ${named(weak)}.` : ""}${named(tough) ? ` Shrugs off ${named(tough)}.` : ""}${left ? ` ${left} more to find by hitting it.` : ""}`;
      foot.dataset.tip = `${o.name}: ${o.hp} of ${o.max} HP.${about}`;
      this.bar(foot.children[1], o.hp, o.max, o.charge ? null : null);
      // What you've found out about it, and an empty place for each thing you haven't.
      const sign = (t, cls, tip) => (found.includes(t) ? `<span class="lf-dot k-${t} ${cls}" data-tip="${K.TYPES[t].name} ${tip}">${pic(`small:${t}`)}</span>` : `<span class="lf-dot lf-dot--not ${cls}" data-tip="Something you haven't found yet">?</span>`);
      this.put(foot.children[2], [...weak.map((t) => sign(t, "is-weak", "hits it twice as hard")), ...tough.map((t) => sign(t, "is-tough", "only half hurts it"))].join(""));
      const eye = o.front ? `<span class="lf-mark k-tag ${o.front === "her" ? "k-glass" : "k-mint"}" data-tip="${o.front === "her" ? "That's Becalyn holding it. Hits don't count now. 12 block, healing or the lantern gets through to her." : "Now. Hit it."}">${o.front === "her" ? "eye shut" : "eye open"}</span>` : "";
      const chip = (html, tip, k = "k-glass") => `<span class="lf-mark k-tag ${k}" data-tip="${esc(tip)}">${html}</span>`;
      const ahead = calm && real ? f.ahead(real) : [];
      this.put(foot.children[3], eye + this.marks(o) +
        (ahead.length > 1 && live.length === 1 ? `<span class="lf-mark k-tag ${["ult", "charge"].includes(ahead[1].icon) ? "k-coral" : "k-glass"}" data-tip="${esc(real.def.clockwork ? "Its whole round, in order. Hurt it enough on the turn a move's due and that move comes off for good." : "Wound up: this is what's coming, soonest first.")}">then ${esc(ahead.slice(1, 3).map((q) => q.short || "?").join(", "))}</span>` : "") +
        (o.jam > 0 && real && (real.def.jams || (real.def.clockwork && real.def.turns.length - (real.gone || []).length > 1)) ? chip(`${real.def.jams ? "jam" : "break"}: ${o.jam}`, real.def.jams ? `${o.jam} more damage this turn jams the sails. It stops, and starts slowly again.` : `${o.jam} more damage this turn and the part it's about to use comes off for good.`, "k-coral") : "") +
        (o.ripples > 0 ? chip(`${o.ripples} ${o.ripples === 1 ? "ripple" : "ripples"}`, "Every card you play makes one, and they all come back.") : "") +
        (o.stage ? chip(`${o.stage} of 3`, ["", "Arms folded. They don't unfold by themselves: Crush and Pierce are good at them.", "Arms loose. It hits harder every time round.", "Becalyn's in there, pulling back. Hit it while the eye's open."][o.stage]) : "") +
        (o.open ? chip("open", "Takes a lot more this turn.", "k-mint") : "") +
        (o.faded ? chip("faded", "Half there. Takes half, until it charges.") : "") + (o.charge > 0 ? `<span class="lf-mark k-tag k-coral lf-mark--charge">break: ${o.charge}</span>` : "") + (o.coat ? `<span class="lf-mark k-tag k-glass" data-tip="${o.coat === "lit" ? "He takes half as much again and hits softly" : "He takes a quarter less and hits hard"}">${o.coat === "lit" ? "lit side: hit him" : "dark side: block"}</span>` : "") + (o.wary ? `<span class="lf-mark k-tag k-glass" data-tip="He takes half from this type until you hit him with another">ready for ${K.TYPES[o.wary].name}</span>` : "") + (o.holding ? `<span class="lf-mark k-tag k-glass" data-tip="Hurt him enough and you get it back">has ${o.holding} ${o.holding === 1 ? "card" : "cards"}</span>` : ""));
      p.setAttribute("aria-label", `${o.name}, ${o.hp} of ${o.max} HP. ${plan ? plan.text : ""}${about}`);
    });
    // Nobody's bar or number runs off the side, and nothing under a big one goes in behind the gold line.
    { const box = this.e.stage.getBoundingClientRect(), s = this.s, feet = live.map((o) => this.plates.get(o.uid)).filter(Boolean).map((p) => p.children[2]);
      for (const e of feet) e.style.translate = "";
      const move = feet.map((e) => { const a = [e, ...e.querySelectorAll(".k-bar b, .lf-mark")].map((q) => q.getBoundingClientRect()).filter((r) => r.width), r = Math.max(...a.map((q) => q.right)), b = Math.max(...a.map((q) => q.bottom)); return [Math.min(0, Math.floor((box.right - 2 * s - r) / s) * s), Math.min(0, Math.floor((box.bottom - 2 * s - b) / s) * s)]; });
      feet.forEach((e, i) => { const [x, y] = move[i]; if (x || y) e.style.translate = `${x}px ${y}px`; }); }
    const pals = m.pals.filter((o) => !o.gone);
    pals.forEach((o, i) => {
      let p = this.plates.get(o.uid);
      if (!p) { p = el("div", "lf-friend", '<span class="k-bar is-out k-mint"><i></i><em></em><b></b></span><span class="lf-plan"></span>'); this.e.plates.append(p); this.plates.set(o.uid, p); }
      const [x, y] = at.pals[i] || at.pals[0];
      p.style.left = `${x * this.v}px`;
      p.style.top = `${(y + 3) * this.v}px`;
      const src = f.allies.find((a) => a.uid === o.uid);
      const atk = src ? src.def.atk + f.works.filter((w) => w.id === "banner").reduce((n, w) => n + w.n, 0) : 0;
      if (src) o.atk = atk;
      this.bar(p.children[0], o.hp, o.max);
      this.put(p.children[1], `${pic("kit:attack")}<b>${o.atk || 0}</b>${(src && src.charms || []).slice(0, 2).map((id) => pic(`small:${{ boots: "sword", tinhat: "block", wings: "lightning", collar: "thorns" }[id] || "heart"}`)).join("")}`);
      p.classList.toggle("is-first", i === 0);
      const extra = src ? [src.def.all && "hits them all", src.def.twice && "attacks twice", src.def.thorns && `gives ${src.def.thorns} back to whoever hits it`, src.def.burn && "its hits burn", src.def.chill && "its hits chill", src.def.guard && `gives you ${src.def.guard} block a turn`, src.def.drink && "its bites heal you"].filter(Boolean).join(", ") : "";
      p.dataset.tip = `${K.ALLIES[o.id] ? K.ALLIES[o.id].name : ""}: hits for ${o.atk || 0} when you end your turn${extra ? `, ${extra}` : ""}.${i === 0 ? " Takes the next hit for you." : ""}`;
    });
    this.e.energy.textContent = m.me.energy;
    this.e.energy.parentElement.classList.toggle("is-out", m.me.energy <= 0);
    this.bar(this.e.hp.children[0], m.hp, m.max);
    this.put(this.e.marks, this.marks({ ...m.me, block: 0 }));
    // What you've got in play stays on the table, as small cards.
    const table = [...f.works.map((o) => ({ id: o.id, card: o.card, key: `data-work="${o.id}"` })), ...(m.traps || []).map((id) => ({ id, card: { id }, key: 'data-trap="1"' }))];
    this.put(this.e.works, table.map(({ id, card, key }) => `<button type="button" tabindex="-1" class="lf-work" ${key} data-tip="${esc(`${K.CARDS[id].name}: ${K.textOf(card)}`)}">${pic(`work:${id}`)}</button>`).join(""));
    for (const b of this.e.towns) { b.hidden = !(f.towns && f.towns.length); b.disabled = !calm || f.sent === f.turn; }
    const w = f.weather && WEATHER[f.weather];
    this.e.sky.hidden = !w;
    if (w) { this.put(this.e.sky, `${pic(w.type ? `small:${w.type}` : "small:odd")}${w.type ? "×2" : esc(w.name)}`); this.e.sky.dataset.tip = w.text; this.e.sky.setAttribute("aria-label", w.text); }
    this.e.pay.hidden = !f.rent; this.e.pay.disabled = !calm;
    this.e.torch.hidden = !this.run.torch || !m.foes.some((o) => !o.gone && FOES[o.id].type === "dark");
    this.e.torch.disabled = !calm || !f.canRaise;
    if (!f.over) this.e.flee.hidden = !f.canFlee;
    this.e.end.disabled = !calm && !(this.mine && !f.over);
    this.threat();
    if (calm) { this.hand(); this.e.end.classList.toggle("is-ready", !f.hand.some((c) => f.canPlay(c))); }
    this.casts();
  }

  bar(e, hp, max) { e.children[0].style.width = `${Math.max(0, Math.round((hp / max) * 100))}%`; e.lastElementChild.textContent = Math.max(0, hp); e.title = `${Math.max(0, hp)} of ${max} HP`; e.classList.toggle("is-low", hp <= max * 0.34); }

  hand() {
    const { f } = this;
    const n = f.hand.length;
    const aim = f.aim;
    const had = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-hand]");
    const at = had ? Number(had.dataset.hand) : -1;
    const up = this.lifted ? this.upId : null;
    const seen = this.seen || new Set();
    this.picked = -1;
    this.lifted = false;
    // Whole dots each, and they overlap when there are a lot.
    const wide = Math.min(70, Math.max(62, Math.floor((this.wideness - 10 - this.sides) / n))) & ~1; // even, so the picture sits on whole dots
    const lean = n > 4 ? 5 / n : 2.4; // a full hand stands straighter, so the cards can lie further apart
    this.slot = Math.min(wide + 2, Math.floor((this.wideness - (n > 4 ? 14 : 24) - this.sides - wide) / Math.max(1, n - 1))); // the first one leans out to the left and has its cost on that corner: there's room for both
    this.e.hand.style.paddingLeft = n > 2 && this.slot < wide + 2 ? `${(n > 4 ? 6 : 10) * this.k}px` : "";
    this.e.hand.style.setProperty("--wide", `${wide * this.k}px`);
    // The words stand in the middle of what shows, not of the whole card, with a letter's room on both sides.
    this.e.hand.style.setProperty("--hid", Math.max(0, wide - this.slot - 4));
    this.e.hand.classList.toggle("is-lapped", wide - this.slot > 4);
    this.e.hand.style.setProperty("--room", Math.max(0, Math.min(4, Math.floor((this.slot - 45) / 2))));
    this.e.hand.classList.toggle("is-tight", this.slot < 47); // so many that they cover each other: the numbers move to the side that shows
    this.e.hand.style.setProperty("--lap", `${(this.slot - wide) * this.k}px`);
    this.e.hand.innerHTML = f.hand.map((c, i) => {
      const d = K.CARDS[c.id];
      const q = aim ? this.guess(c, aim) : null;
      const x = q ? q.x : 1;
      const mid = i - (n - 1) / 2;
      const badge = x === 1 ? "" : `<span class="lf-card__x k-tag ${x > 1 ? "k-mint" : "k-grey"}">${x > 1 ? `×${x}` : x === 0 ? "×0" : "½"}</span>`;
      void d;
      return cardHtml(c, { q, cost: f.costNow(c), badge, ready: K.readyNow(c, f, aim), attrs: `data-hand="${i}" ${seen.has(c.uid) ? "" : 'data-new="1"'} style="--i:${i};--r:${(mid * lean).toFixed(1)}deg;--y:calc(var(--d) * ${Math.round(Math.min(5, mid * mid * 0.6))})" ${f.canPlay(c) ? "" : 'data-dear="1"'}` });
    }).join("");
    this.seen = new Set(f.hand.map((c) => c.uid));
    hang();
    const again = up ? f.hand.findIndex((c) => c.uid === up) : -1;
    if (again >= 0) this.pick(again);
    else if (at >= 0 && this.keyed) this.focus(Math.min(at, n - 1));
    if (this.picked < 0) this.raise();
    this.note();
  }

  // The red marker over whoever you've picked. It's the last thing on the stage and in front of all of it:
  // above the creature, above what it's about to do, and above the number your card would do.
  here() {
    const { m } = this;
    const e = (this.e.here ||= el("i", "lf-here"));
    if (!e.parentNode || e.nextSibling) this.e.plates.append(e);
    const o = m.foes.find((q) => q.uid === m.target && !q.gone && !q.dying);
    // Nobody's got a name or a sign till he's all the way out.
    for (const q of m.foes) if (q.heap || q.id === "becalyn") { const b = this.plates.get(q.uid); if (b) b.style.visibility = q.climb < 1 || (q.id === "becalyn" && !(q.grow >= 1)) ? "hidden" : ""; }
    const p = o && this.plates.get(o.uid);
    e.hidden = !p || !p.sign || o.climb < 1 || (o.id === "becalyn" && !(o.grow >= 1));
    if (e.hidden) return;
    e.style.left = `${p.sign[0]}px`;
    e.style.top = `${p.sign[1] - 25 * this.s}px`;
  }

  // What the lifted card would do: the number over their head, and the piece it'd take out of their HP.
  casts() {
    const { f, m } = this;
    const c = this.picked >= 0 ? f.hand[this.picked] : null;
    m.target = f.aim ? f.aim.uid : null;
    const d = c && f.canPlay(c) ? K.CARDS[c.id] : null;
    m.pick = !d ? null : K.aims(c) ? "one" : d.ops.some((o) => o.do === "hit" && (o.all || o.random)) ? "all" : "self";
    m.calm = still();
    this.e.hp.classList.toggle("is-lit", m.pick === "self");
    this.root.classList.toggle("is-choosing", m.pick === "one" && m.many);
    this.root.classList.toggle("is-lifted", !!c && ["one", "all"].includes(m.pick));
    // Weak spots show while you're choosing who to hit. What your side hits for shows while that's the question.
    this.root.classList.toggle("is-hitting", !!c && m.pick === "one" && !!K.CARDS[c.id].type);
    this.root.classList.toggle("is-rallying", !!c && (["summon", "charm"].includes(K.CARDS[c.id].kind) || ["whistle", "banner", "helping"].includes(c.id)));
    for (const o of m.foes) {
      const p = this.plates.get(o.uid);
      if (!p) continue;
      p.classList.toggle("is-aim", m.many && m.target === o.uid);
      p.classList.toggle("is-target", m.target === o.uid);
      const real = f.foe(o.uid);
      let html = "";
      let cls = "";
      let bite = 0;
      if (c && real && f.canPlay(c)) {
        const q = this.guess(c, real);
        if (q && (q.all ? !real.def.gentle : q.random || !m.many || m.target === o.uid)) {
          const ko = !q.random && !real.guard && q.total >= real.hp + real.block;
          html = ko ? "<b>KO</b>" : `<b>${q.random ? `${q.v}×${q.times}` : q.total}</b>`; // the color says how well it goes
          cls = q.x > 1 ? "is-super" : q.x < 1 ? "is-weak" : "";
          if (!q.random) bite = Math.max(0, Math.min(o.hp, q.total - (o.block || 0)));
        }
      }
      if (p.children[1].dataset.was !== html) { p.children[1].dataset.was = html; p.children[1].innerHTML = html; }
      p.children[1].className = `lf-cast k-tag k-night ${cls}`;
      p.classList.toggle("has-cast", !!html); // its plan steps aside for the number
      this.bite(p.children[2].children[1], o.hp, o.max, bite);
    }
    this.here();
  }

  // The piece of a bar that's about to go.
  bite(e, hp, max, n) {
    const g = e.querySelector("em");
    g.style.left = `${(Math.max(0, hp - n) / max) * 100}%`;
    g.style.width = `${(Math.min(hp, n) / max) * 100}%`;
  }

  // What's coming at you if you stopped here.
  threat() {
    const { f, m } = this;
    const quiet = f.over || (this.busy && !this.mine);
    const { hits, lost, last, pals = new Map() } = quiet ? { hits: 0, lost: 0 } : f.coming();
    // Whoever's in front gets the stripes, so you can see who's about to be hit.
    for (const o of m.pals) { const p = this.plates.get(o.uid); if (p && !o.gone) this.bite(p.children[0], o.hp, o.max, pals.has(o.uid) ? Math.max(0, o.hp - pals.get(o.uid)) : 0); }
    this.bite(this.e.hp.children[0], m.hp, m.max, lost);
    this.e.hp.classList.toggle("is-deadly", !!last);
    this.coming = { hits, lost, last };
    const block = m.block || 0;
    this.e.shield.hidden = !block;
    this.put(this.e.shield, `${pic("small:block")}<b>${block}</b>`);
  }

  // One fixed place for words: the card you've lifted, or what's about to happen to you.
  note(warn = "") {
    const { f } = this;
    const c = this.picked >= 0 ? f.hand[this.picked] : null;
    let html = "";
    if (c) {
      if (warn) this.raise(warn);
    } else if (warn) html = `<span class="is-warn">${esc(warn)}</span>`;
    else if (!f.over && !this.queue.length && this.coming && this.coming.last) html = '<span class="is-warn">As it stands, this turn finishes you.</span>';
    else if (!f.over && f.alive().some((o) => o.ask)) { const o = f.alive().find((q) => q.ask); const ok = f.right(o); html = `<span class="${ok ? "is-right" : ""}"><b>"${esc(o.ask.text)}"</b></span>`; }
    else if (!f.over && f.aim && ["charge", "ult"].includes(f.planOf(f.aim).icon)) html = `<span>${esc(f.planOf(f.aim).text)}</span>`;
    // Anything being said comes first. A warning about to matter waits its turn.
    const { said } = this;
    if (!warn && said) html = said.html;
    this.put(this.e.note, html);
    this.e.note.className = `lf-note${!warn && said && said.tone ? ` is-${said.tone}` : ""}`;
    if (this.e.note.scrollHeight > this.e.note.clientHeight + 1) this.e.note.classList.add("is-long");
  }

  end() { this.gone = true; cancelAnimationFrame(this.frame); window.removeEventListener("resize", this.onsize); window.removeEventListener("keydown", this.onkey); clearTimeout(this.lineTimer); this.root.remove(); }
}

// How big a card is while you're holding it, next to the one you read.
const HELD = 0.56;
// How much somebody weighs: a jelly's knock is a small one, a boss's isn't.
const bulk = (o) => (o.boss ? 1.3 : Math.max(0.65, Math.min(1.1, (o.tall || 90) / 90)));

// How each of your friends goes at somebody.
const WAYS = { cat: ["leap"], hedgehog: ["roll"], imp: ["throw", "fire"], flame: ["throw", "fire"], snowman: ["throw", "ice"], cloud: ["throw", "lightning"], squire: ["leap"], bear: ["slam"], gnome: ["throw", "crush"], gargoyle: ["slam"], firefly: ["throw", "lightning"], bat: ["swoop"] };

// Every big one has its own tune, by its own name. The robot and whoever's in it share theirs.
const BESIDE = { pondman: 60, twokings: 26, twoking: 26, firstwarden: 38, umber: 36, becalyn: 20, mill: 56, strawking: 34, bookwyrm: 88, asker: 72, cellarmother: 82 }; // how far out from the middle, past the side of the head
const GIANT = (foes) => foes.some((o) => ["firstwarden", "becalyn", "mill", "strawking", "bookwyrm"].includes(o.id));
const tuneOf = (id) => ({ firstwarden: "warden", gloam: "wizard" }[id] || id);
const TOWNS = { desert: "Nearly turns up, and it isn't late", seaside: "Low Damp is here, in boats", forest: "Underbough drops in from above", field: "Last Orders! Everybody up the stairs" };

async function run_(run, fight, more) {
  ui = new Screen(run, fight, more);
  const over = await new Promise((r) => { ui.done = r; });
  return over;
}

// start({ run, foes, ... }) or start(game, { foes, ... }), where the run is game.run.
export async function start(a, b) {
  const { run, foes, how = "even", boss = false, gift = "cards", name = `f${Date.now()}`, area = null, prize = true, hard = false, sky = null } = b ? { run: a.run, ...b } : a;
  const list = Array.isArray(foes) ? foes : [foes];
  const big = boss || !!FOES[list[0]].boss;
  const last = area === "homeward"; // the bare hill, in the dark, with nothing after it
  const where = last ? "field" : FOES[list[0]].place || area || (run.road.steps[run.step] || {}).area || "field";
  if (big) tell("scene", tuneOf(list[0])); else tell("heat", 1);
  tell("energy", 1);
  tell("danger", 0);
  await want(run.who, [...new Set(list.flatMap((id) => [id, FOES[id].twin, FOES[id].then, ...(FOES[id].boss ? ["shade", "halberdier"] : []), ...(id === "firstwarden" ? ["wreck"] : []), ...(id === "hive" ? ["bee"] : id === "cellarmother" ? ["egg", "hatchling"] : id === "strawking" ? ["crow"] : [])]).filter(Boolean))], where);
  // The Landlord's always down by the sea, whatever room you met him in.
  const outside = last ? { hour: "night", weather: "", under: true, look: "hill" } : sky && FOES[list[0]].place ? { ...sky, under: false, look: undefined } : sky;
  if (outside && !outside.seed) outside.seed = run.seed; // which of its places it is goes by the run
  await STAGE.want(where, outside);
  // Ours has its own words for these.
  const f = new Fight(list, run, L.stream(run, `fight${name}`), { behind: "ambush", ambush: "lurk", seen: big ? "seen" : "lurk" }[how] || "seen", { hard, last, sky: outside });
  Log.fight(f, { foes: list, how: big ? "even" : how, sky: outside });
  const result = await run_(run, f, { area: where, boss: big ? list[0] : null, how, sky: outside });
  // What it did to your deck: Status cards you played are gone, and the ones you were given are in.
  const rid = run.deck.filter((c) => f.spent.includes(c.uid)).map((c) => c.id);
  const stuck = f.settleDeck(run);
  for (const id of stuck) L.put(run, { id });
  if (f.ate) run.deck = run.deck.filter((c) => c.id !== "cheeseroll");
  if (f.grew) { const s = run.deck.find((c) => c.id === "oldsword"); if (s) s.grown = (s.grown || 0) + f.grew; }
  if (!big) tell("heat", 0);
  if (result === "won") {
    tell("jingle", "cheer");
    if (run.keeps.includes("mug")) L.heal(run, 5);
    // An ordinary fight's worth cards and coins. Keepsakes are for bosses and the hard ones.
    if (prize && !last) await prizes(run, { rid, stuck, gift: hard ? "keep" : gift === "keep" ? "cards" : gift, foes: list, boss: big, den: big && hard, name });
    const owed = FX.count(run, f.foes.map((o) => o.id));
    if (owed) { await note("That's the promise kept", FX.says(owed, run), "Collect"); await does(run, owed, { name: `bounty${name}` }); }
  }
  if (result === "lost") { run.fell = f.foes.filter((o) => o.hp > 0).map((o) => o.id); await gameOver(run); }
  ui.end();
  ui = null;
  return { result, foes: list, seen: [...new Set(f.foes.map((o) => o.id))] };
}

export async function roof({ run }) {
  tell("scene", "pondman");
  tell("energy", run.lamps.length > 1 ? 2 : 1);
  await want(run.who, ["pondman", "shade"]);
  await STAGE.want("roof", null);
  const f = new Roof(run, L.stream(run, "roof"), run.lamps);
  const result = await run_(run, f, { area: "roof", boss: "pondman", how: "seen", him: true });
  ui.end();
  ui = null;
  if (result === "won") tell("scene", f.how2 === "home" ? "asleep" : "driven");
  return { result, ending: result === "won" ? f.how2 : null };
}
export { TAU };
