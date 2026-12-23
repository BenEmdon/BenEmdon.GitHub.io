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
const NOTE = /^\* NOTE/;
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
  if (!b.now || (b.now.over && !NOTE.test(line))) return; // a note can still go in after the end
  if (b.now.lines.length < MOST) b.now.lines.push(line);
  later();
}
// How long since the run was opened, for the things where the moment matters.
let born = Date.now();
const clock = () => { const t = Math.round((Date.now() - born) / 1000); return `${Math.floor(t / 60)}:${`${t % 60}`.padStart(2, "0")}`; };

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
  born = Date.now();
  b.now = { head: `v${version} ${r.seed} ${r.mode === "story" ? "STORY MODE" : "normal"}, ${r.who === "him" ? "him" : "her"}, ${r.bag}, level ${r.level || "all"}`, at: Date.now(), lines: [] };
  put(`START ${b.now.head}`);
  put(`HP ${r.hp}/${r.max}, ${r.coins} coins, ${deckOf(r)}${keepsOf(r)}${r.fams ? `. Cards on this road: ${r.fams.join(", ")}` : ""}`);
});
export const resume = safe((r) => {
  const b = book();
  run = r;
  born = Date.now();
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
// What's playing: "start", "stop", "pause", "resume" and the tune's name. Two starts with no stop between them is an overlap.
let playing = "";
export const tune = safe((what, name = "") => { if (what === "start" || what === "resume") playing = name; else if (playing === name) playing = ""; put(`~ ${clock()} tune ${what} ${name}`); });
// Something somebody typed while playing, with whatever was going on around it.
let where = null; // the last room, as it was written
let look = null; // the map can say more: here(() => ["at 6,12", "talking to the baker"])
export const here = (fn) => { look = fn; };
export const note = safe((words) => {
  const text = String(words).replace(/\s+/g, " ").trim().slice(0, 400);
  if (!text) return;
  const f = F && !F.f.over ? F.f : null;
  const at = [where, f ? `fighting ${f.alive().map((o) => `${foe(o.id)} ${o.hp}`).join(" + ")}, turn ${f.turn}, hand: ${cards(f.hand)}` : "", run ? `HP ${run.hp}/${run.max}` : "", playing ? `playing ${playing}` : "", ...((look && !f && look()) || [])].filter(Boolean).join("; ");
  put(`* NOTE ${clock()} "${text}" [${at}]`);
  keep();
});
export const room = safe((area, name = "", more = []) => { where = `${area}: ${name}`; const bits = (Array.isArray(more) ? more : [more]).filter(Boolean); put(`# ${clock()} ${area}: ${name}${bits.length ? ` (${bits.join(", ")})` : ""}${run ? ` HP ${run.hp}/${run.max}, ${run.coins} coins` : ""}`); });
export const met = safe((who, words = "") => put(`met ${who}${words ? `: ${words}` : ""}`));
export const chose = safe((what, got = "") => put(`chose "${what}"${got ? `: ${got}` : ""}`));
export const found = safe((what, got = "") => put(`${what}${got ? `: ${got}` : ""}`));
export const seen = safe((foes, how = "seen") => put(`${{ ambush: "jumped by", behind: "jumped out at" }[how] || "spotted by"} ${[].concat(foes).map(foe).join(" + ")}`));
export const oops = safe((e) => {
  const where = e && e.stack ? (String(e.stack).split("\n").find((l) => /\.js/.test(l)) || "").replace(/^.*\/([\w-]+\.js)\S*?(:\d+)(:\d+)?\)?.*$/, " $1$2") : e && e.filename ? ` ${String(e.filename).split("/").pop().split("?")[0]}:${e.lineno}` : "";
  const line = `! ${clock()} ${(e && e.message) || e}${where}`;
  const b = book();
  if (b.now && (b.now.lines.at(-1) || "").replace(/^! \S+/, "") !== line.replace(/^! \S+/, "")) put(line);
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
  put(`${boss ? "BOSS" : "FIGHT"} ${f.foes.map((o) => `${foe(o.id)} ${o.hp}`).join(" + ")}${{ behind: " (you jumped them)", ambush: " (it jumped you)", seen: " (they saw you first)" }[how] || ""}${sky && (sky.weather || sky.hour) ? ` [${[sky.weather, sky.hour].filter(Boolean).join(" ")}]` : ""}, HP ${f.run.hp}/${f.run.max}`);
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
      case "rid": if (e.id !== "toad") F.bits.push(`${card(e.id)} gone for good`); break;
      case "asks": F.bits.push(`asks "${e.text}"`); break;
      case "answered": F.bits.push(e.ok ? "right" : "wrong"); break;
      case "stage": F.bits.push(`STAGE ${e.n}`); break;
      case "partoff": F.bits.push(`"${e.name}" comes off`); break;
      case "jam": F.bits.push("jammed"); break;
      case "toad": F.bits.push(`${card(e.id)} is a toad`); break;
      case "weather": F.bits.push(`it turns to ${e.what}`); break;
      case "climbsout": F.bits.push(`${foe(e.id)} climbs out`); break;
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

// The short one has to fit in one chat message: no turns and no tunes, rooms run together, one deck.
const FITS = 7800;
function short(lines) {
  const out = [];
  let rooms = [];
  const walk = () => { if (rooms.length) out.push(`# ${rooms.join(" > ")}`); rooms = []; };
  let fight = null;
  lines.forEach((l, i) => {
    if (/^ {2}(T\d|you:|they:)|^~ |^\* NOTE|^spotted by/.test(l)) return;
    if (/^# /.test(l)) { rooms.push(l.replace(/^# \S+ /, "").replace(/ \([^)]*\)/, "").replace(/, \d+ coins$/, "").replace(/\/\d+$/, "")); return; }
    if (/^deck \d+:/.test(l) && !/^END/.test(lines[i + 1] || "")) return;
    walk();
    l = l.replace(/^Take one card: took/, "card:").replace(/^Take one card: /, "card: ");
    if (/^(FIGHT|BOSS)/.test(l)) { fight = l.replace(/, HP \d+\/\d+$/, "").replace(/ \[[^\]]*\]/, ""); return; }
    if (fight && /^ {2}(WON|LOST|RAN)/.test(l)) { out.push(`${fight}:${l.slice(1).replace(/, \d+ cards$/, "")}`); fight = null; return; }
    out.push(l);
  });
  walk();
  if (fight) out.push(fight);
  // Still too long: what was left on the table goes first, then the shops, then the middle.
  const size = () => out.reduce((n, l) => n + l.length + 1, 0);
  const trim = (fn) => { for (let i = 0; i < out.length && size() > FITS; i += 1) out[i] = fn(out[i]); };
  trim((l) => (/^FIGHT|^BOSS|^END|^START/.test(l) ? l : l.replace(/, left .*$| \(or: .*\)$/, "")));
  trim((l) => (/^shop,/.test(l) ? "shop" : l));
  trim((l) => (/^# /.test(l) && l.length > 60 ? `${l.slice(0, 57)}...` : l));
  while (size() > FITS) out.splice(Math.floor(out.length / 2), 1);
  return out;
}
export function text({ full = true, which = 0 } = {}) {
  const b = book();
  const r = [b.now, ...b.old].filter(Boolean)[which];
  if (!r) return "Nothing yet. Play a bit first.";
  const notes = r.lines.filter((l) => NOTE.test(l));
  return [`Dawnspire log, ${full ? "everything" : "short"}, ${new Date(r.at).toISOString().slice(0, 16).replace("T", " ")} UTC`, ...(notes.length ? ["NOTES", ...notes.map((l) => l.replace(/^\* NOTE /, "- ")), ""] : []), ...(full ? r.lines : short(r.lines))].join("\n");
}
export const runs = () => [book().now, ...book().old].filter(Boolean).map((r) => r.head);

// Copies while the tap is still warm, which is the only time a phone allows it.
function copy(words, box) {
  const old = () => { try { box.focus({ preventScroll: true }); box.select(); box.setSelectionRange(0, words.length); return document.execCommand("copy"); } catch { return false; } };
  try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(words).then(() => true, old); } catch { /* try the old way */ }
  return Promise.resolve(old());
}

// now: copy the short one straight away. Otherwise it just opens, to add a note.
export function open({ now = true, root = document.querySelector(".lf-host") || document.body } = {}) {
  const was = root.querySelector(".lf-log");
  if (was) was.remove();
  let full = false;
  let which = 0;
  const s = document.createElement("div");
  s.className = "lf-sheet lf-log";
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  s.setAttribute("aria-label", "The log of your run");
  s.innerHTML = `<div class="lf-sheet__in"><h2 class="lf-log__said" aria-live="polite">Your log</h2>
    <div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-log="short">Copy short log</button><button type="button" class="lf-btn" data-log="full">Copy everything</button></div>
    <form class="lf-log__note"><input type="text" maxlength="400" enterkeyhint="done" autocomplete="off" placeholder="Add a note about right now" aria-label="Add a note about right now" /><button type="submit" class="lf-btn">Add</button></form>
    <textarea class="lf-log__text k-box k-cream" readonly spellcheck="false" aria-label="The log"></textarea>
    <div class="lf-foot">${runs().length > 1 ? '<button type="button" class="lf-btn lf-btn--quiet" data-log="which">Run before</button>' : ""}<button type="button" class="lf-btn lf-btn--quiet" data-log="shut">Close</button></div></div>`;
  root.append(s);
  const box = s.querySelector("textarea");
  const said = s.querySelector("h2");
  const show = () => { box.value = text({ full, which }); };
  const take = () => { show(); return copy(box.value, box).then((ok) => { said.textContent = ok ? `Copied! ${full ? "Everything" : "The short one"}, ${box.value.length} letters` : "Hold the text below, select all, copy"; }); };
  if (now) take(); else show();
  s.addEventListener("keydown", (e) => { if (e.key === "Escape") s.remove(); e.stopPropagation(); });
  s.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const i = s.querySelector("input");
    if (!i.value.trim()) return;
    note(i.value);
    i.value = "";
    i.blur();
    show();
    said.textContent = "Noted. It's at the top of your log";
  });
  s.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-log]");
    if (!b) return;
    if (b.dataset.log === "shut") { s.remove(); return; }
    if (b.dataset.log === "which") { which = (which + 1) % runs().length; b.textContent = which + 1 < runs().length ? "Run before" : "This run"; show(); said.textContent = runs()[which].split(",")[0]; return; }
    full = b.dataset.log === "full";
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
