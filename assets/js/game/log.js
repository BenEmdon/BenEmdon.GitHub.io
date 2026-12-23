/*
  The Long Road to Dawnspire: what happened, in plain words.

  Every room, person, choice, prize and turn of a run, one short line each,
  so somebody who's just played can copy it and paste it to whoever's making
  the game. It stays in this browser: this run and the last four. Nothing
  is ever sent anywhere.

  Every call is safe at any time. Nothing here throws, waits or draws,
  except button() and open().
*/

import { CARDS, KEEPS, ALLIES, nameOf } from "./cards.js?v=k3";
import { FOES } from "./foes.js?v=k3";
import { VERSION } from "./version.js?v=k3";

const KEY = "dawnspire.log";
const OLD = 4;
const MOST = 2600; // lines of one run
let all = null; // { now: { head, at, lines }, old: [...] }
let run = null;
let timer = 0;

const safe = (fn) => (...a) => { try { return fn(...a); } catch { return undefined; } };
function book() {
  if (all) return all;
  try { all = JSON.parse(localStorage.getItem(KEY)); } catch { /* private window */ }
  if (!all || !Array.isArray(all.old)) all = { now: null, old: [] };
  return all;
}
function keep() {
  timer = 0;
  // A full browser drops the oldest run first.
  for (let n = 0; n < 6; n += 1) { try { localStorage.setItem(KEY, JSON.stringify(all)); return; } catch { if (!all.old.length) return; all.old.pop(); } }
}
const later = () => { if (!timer) timer = setTimeout(keep, 1200); };
function put(line) {
  const b = book();
  if (!b.now || b.now.over) return;
  if (b.now.lines.length < MOST) b.now.lines.push(line);
  later();
}

/* ---------- names ---------- */

export const card = (c) => (typeof c === "string" ? (CARDS[c] ? CARDS[c].name : c) : `${nameOf(c)}${c.grown ? `(+${c.grown})` : ""}`);
const foe = (id) => (FOES[id] ? FOES[id].name.replace(/^The /, "") : id);
export function cards(list) {
  const n = new Map();
  for (const c of list) { const k = card(c); n.set(k, (n.get(k) || 0) + 1); }
  return [...n].map(([k, v]) => (v > 1 ? `${k} x${v}` : k)).join(", ");
}
const deckOf = (r) => `deck ${r.deck.length}: ${cards(r.deck)}`;
const keepsOf = (r) => (r.keeps.length ? `, items: ${r.keeps.map((k) => (KEEPS[k] ? KEEPS[k].name : k)).join(", ")}` : "");
const mins = (r) => Math.round(((r && r.w && r.w.stats && r.w.stats.ticks) || 0) / 3600);

/* ---------- a run ---------- */

export const begin = safe((r, { version = VERSION } = {}) => {
  const b = book();
  // Picking a deck a moment after the start is still the same run.
  if (b.now && b.now.lines.length) { b.old.unshift(b.now); b.old.length = Math.min(b.old.length, OLD); }
  run = r;
  b.now = { head: `v${version} ${r.seed} ${r.mode === "story" ? "STORY MODE" : "normal"}, ${r.who === "him" ? "him" : "her"}, ${r.bag}, level ${r.level || "all"}`, at: Date.now(), lines: [] };
  put(`START ${b.now.head}`);
  put(`HP ${r.hp}/${r.max}, ${r.coins} coins, ${deckOf(r)}${keepsOf(r)}`);
});
export const resume = safe((r) => {
  const b = book();
  run = r;
  if (!b.now || b.now.over || !b.now.head.includes(` ${r.seed} `)) { if (b.now) { b.old.unshift(b.now); b.old.length = Math.min(b.old.length, OLD); } b.now = { head: `v${VERSION} ${r.seed} ${r.mode}, ${r.who}, ${r.bag}`, at: Date.now(), lines: [`START ${VERSION} ${r.seed} (the start wasn't kept)`] }; }
  put(`-- carried on, v${VERSION}`);
});
export const end = safe((how) => {
  const b = book();
  if (!b.now || b.now.over) return;
  if (run) put(`${deckOf(run)}${keepsOf(run)}`);
  put(`END ${how}, ${mins(run)} min,${run && run.falls ? ` fell ${run.falls} times,` : ""} HP ${run ? `${run.hp}/${run.max}` : "?"}`);
  b.now.over = true;
  keep();
});

export const say = safe((text) => put(String(text)));
export const room = safe((area, name = "", more = []) => { const bits = (Array.isArray(more) ? more : [more]).filter(Boolean); put(`# ${area}: ${name}${bits.length ? ` (${bits.join(", ")})` : ""}${run ? ` HP ${run.hp}/${run.max}, ${run.coins} coins` : ""}`); });
export const met = safe((who, words = "") => put(`met ${who}${words ? `: ${words}` : ""}`));
export const chose = safe((what, got = "") => put(`chose "${what}"${got ? `: ${got}` : ""}`));
export const found = safe((what, got = "") => put(`${what}${got ? `: ${got}` : ""}`));
export const seen = safe((foes, how = "seen") => put(`${{ ambush: "jumped by", behind: "jumped out at" }[how] || "spotted by"} ${[].concat(foes).map(foe).join(" + ")}`));
export const oops = safe((e) => {
  const where = e && e.stack ? (String(e.stack).split("\n").find((l) => /\.js/.test(l)) || "").replace(/^.*\/([\w-]+\.js)\S*?(:\d+)(:\d+)?\)?.*$/, " $1$2") : e && e.filename ? ` ${String(e.filename).split("/").pop().split("?")[0]}:${e.lineno}` : "";
  const line = `! ${(e && e.message) || e}${where}`;
  const b = book();
  if (b.now && b.now.lines.at(-1) !== line) put(line);
});
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("error", (e) => oops(e.error || e));
  window.addEventListener("unhandledrejection", (e) => oops(e.reason));
  window.addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); keep(); } });
}

/* ---------- prizes ---------- */

export const offered = safe((what, list, took) => { const names = list.map((o) => (KEEPS[o] ? KEEPS[o].name : card(o))); const t = took === null || took === undefined ? null : names[took]; put(`${what}: ${t ? `took ${t}` : "took none"}${names.length > (t ? 1 : 0) ? `, left ${names.filter((_, i) => i !== took).join(", ")}` : ""}`); });

/* ---------- a fight, a turn at a time ---------- */

let F = null; // the one being written down
export const fight = safe((f, { foes, how, sky = null }) => {
  if (!book().now || book().now.over || (run && run.seed !== f.run.seed)) begin(f.run);
  run = f.run;
  F = { f, bits: [], mine: true, hp: f.run.hp, from: f.run.hp, played: 0 };
  const boss = foes.some((id) => FOES[id] && FOES[id].boss);
  if (boss) put(deckOf(f.run) + keepsOf(f.run));
  put(`${boss ? "BOSS" : "FIGHT"} ${f.foes.map((o) => `${foe(o.id)} ${o.hp}`).join(" + ")}${how && how !== "seen" ? ` (${how === "behind" ? "you jumped them" : "ambushed"})` : ""}${sky && (sky.weather || sky.hour) ? ` [${[sky.weather, sky.hour].filter(Boolean).join(" ")}]` : ""}, HP ${f.run.hp}/${f.run.max}`);
});
const WORD = { block: "block", heal: "HP", power: "power", thorns: "thorns", energy: "energy" };
function flush() {
  if (!F || !F.bits.length) return;
  put(`  ${F.mine ? "you" : "they"}: ${F.bits.join("; ")}`);
  F.bits = [];
}
const last = (t) => { if (F.bits.length) F.bits[F.bits.length - 1] += t; else F.bits.push(t.trim()); };
export const events = safe((list, f) => {
  if (!F || F.f !== f) return;
  const many = f.foes.length > 1;
  const who = (uid) => { const o = f.foes.find((x) => x.uid === uid); return o ? foe(o.id) : "?"; };
  const at = (uid) => (many ? `>${who(uid)}` : "");
  for (const e of list) {
    switch (e.type) {
      case "turn": flush(); F.mine = true; F.turn = e.n; break;
      case "end": flush(); F.mine = false; break;
      case "play": F.played += 1; F.bits.push(card(e.card)); break;
      case "hit": last(`${at(e.uid)} ${e.n}${e.x > 1 ? "!" : e.x < 1 ? "~" : ""}${e.lost < e.n ? `(${e.lost})` : ""}`); break;
      case "block": case "heal": case "power": case "thorns": case "energy": if (e.n) last(` +${e.n} ${WORD[e.type]}`); break;
      case "burn": case "chill": case "shock": last(`${at(e.uid)} ${e.type} ${e.n}`); break;
      case "burned": F.bits.push(`${who(e.uid)} burns ${e.n}`); break;
      case "prick": F.bits.push(`thorns${at(e.uid)} ${e.n}`); break;
      case "lunge": { const a = f.allies.find((x) => x.uid === e.uid); F.bits.push(a && ALLIES[a.id] ? ALLIES[a.id].name : "summon"); break; }
      case "join": if (e.id && !(F.bits.at(-1) || "").includes(ALLIES[e.id].name)) F.bits.push(`${ALLIES[e.id].name} joins`); break;
      case "allyhit": last(` ${e.n} on a summon`); break;
      case "allyfall": F.bits.push("a summon falls"); break;
      case "act": F.bits.push(`${who(e.uid)}${e.plan && e.plan.name ? ` "${e.plan.name}"` : ""}`); break;
      case "ouch": if (e.how) F.bits.push(`${e.how} -${e.n} HP`); else last(` ${e.all}${e.n ? ` -${e.n} HP` : " blocked"}`); break;
      case "fall": F.bits.push(`${who(e.uid)} DOWN`); break;
      case "stunned": F.bits.push(`${who(e.uid)} skips`); break;
      case "foeblock": last(` block ${e.n}`); break;
      case "curse": last(` ${e.what} ${e.n} on you`); break;
      case "hex": F.bits.push(`you get ${card(e.id)}`); break;
      case "status": F.bits.push(`${card(e.id)}${e.n > 1 ? ` x${e.n}` : ""} into your deck`); break;
      case "junk": F.bits.push(`${e.n} bruises`); break;
      case "fetch": last(` finds ${card(e.card || e.id)}`); break;
      case "rage": F.bits.push(`${who(e.uid)} RAGES`); break;
      case "note": F.bits.push(e.text); break;
      case "again": F.bits.push("YOU FELL, spare wick"); break;
      case "nevermind": F.bits.push(`YOU FELL (${e.n}), never mind`); break;
      case "torch": F.bits.push("torch"); break;
      case "won": flush(); put(`  WON in ${f.turn} turns, HP ${f.run.hp} (${f.run.hp - F.from}), ${F.played} cards`); break;
      case "lost": flush(); put(`  LOST in ${f.turn} turns to ${f.foes.filter((o) => o.hp > 0).map((o) => `${foe(o.id)} ${o.hp}/${o.max}`).join(" + ")}`); break;
      case "fled": flush(); put(`  RAN after ${f.turn} turns, HP ${f.run.hp}`); break;
      default:
    }
  }
  // What's in your hand once it's your turn, which is the thing you need to judge a turn by.
  if (F.mine && F.handed !== f.turn && !f.over && f.hand.length) {
    F.handed = f.turn;
    put(`  T${f.turn} HP ${f.run.hp}, ${f.me.energy} energy, hand: ${cards(f.hand)} | ${f.alive().map((o) => { const p = f.planOf(o); return `${many ? `${foe(o.id)} ` : ""}${o.hp} HP plans ${p.name ? `"${p.name}" ` : ""}${p.short}`; }).join(", ")}`);
  }
});

/* ---------- getting it out ---------- */

// The short one leaves out the turns: rooms, choices, prizes and how each fight went.
const isTurn = (l) => /^ {2}(T\d|you:|they:)/.test(l);
export function text({ full = true, which = 0 } = {}) {
  const b = book();
  const r = [b.now, ...b.old].filter(Boolean)[which];
  if (!r) return "Nothing yet. Play a bit first.";
  return ["The Long Road to Dawnspire, a log", `${new Date(r.at).toISOString().slice(0, 16).replace("T", " ")} UTC`, ...(full ? r.lines : r.lines.filter((l) => !isTurn(l)))].join("\n");
}
export const runs = () => [book().now, ...book().old].filter(Boolean).map((r) => r.head);

// Copies while the tap is still warm, which is the only time a phone allows it.
function copy(words, box) {
  const old = () => { try { box.focus({ preventScroll: true }); box.select(); box.setSelectionRange(0, words.length); return document.execCommand("copy"); } catch { return false; } };
  try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(words).then(() => true, old); } catch { /* try the old way */ }
  return Promise.resolve(old());
}

export function open(root = document.querySelector(".lf-host") || document.body) {
  const was = root.querySelector(".lf-log");
  if (was) was.remove();
  let full = true;
  let which = 0;
  const s = document.createElement("div");
  s.className = "lf-sheet lf-log";
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  s.setAttribute("aria-label", "The log of your run");
  s.innerHTML = `<div class="lf-sheet__in"><h2>Your log</h2><p class="lf-log__said" aria-live="polite"></p>
    <textarea class="lf-log__text k-box k-cream" readonly spellcheck="false" aria-label="The log"></textarea>
    <div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-log="copy">Copy it</button><button type="button" class="lf-btn" data-log="size"></button>${runs().length > 1 ? '<button type="button" class="lf-btn" data-log="which">Run before</button>' : ""}<button type="button" class="lf-btn lf-btn--quiet" data-log="shut">Close</button></div></div>`;
  root.append(s);
  const box = s.querySelector("textarea");
  const said = s.querySelector("p");
  const show = () => { box.value = text({ full, which }); s.querySelector('[data-log="size"]').textContent = full ? "Shorter" : "Every turn"; };
  const take = () => copy(box.value, box).then((ok) => { said.textContent = ok ? `Copied, ${box.value.split("\n").length} lines. Paste it anywhere.` : "Your browser won't let me. Hold the text, select all, copy."; });
  show();
  take();
  s.addEventListener("keydown", (e) => { if (e.key === "Escape") s.remove(); e.stopPropagation(); });
  s.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-log]");
    if (!b) return;
    if (b.dataset.log === "shut") { s.remove(); return; }
    if (b.dataset.log === "size") full = !full;
    if (b.dataset.log === "which") { which = (which + 1) % runs().length; b.textContent = which + 1 < runs().length ? "Run before" : "This run"; }
    show();
    take();
  });
  return s;
}
export function button(cls = "lf-btn lf-btn--quiet") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = "Copy log";
  b.addEventListener("click", (e) => { e.stopPropagation(); open(); });
  return b;
}
