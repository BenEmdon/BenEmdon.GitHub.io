/*
  Lamplight Keep: everything that is made of words.

  Text is ordinary page text over the picture, in the site's own type, so
  it stays sharp, can be read aloud, and can be reached with Tab. Screens
  are built when they're needed and thrown away after. A fight is told
  from the log the rules leave behind, one thing at a time.
*/

import { paint, tables } from "./pixels.js?v=k1";
import * as art from "./art.js?v=k1";
import { picture, small } from "./icons.js?v=k1";
import { friend, mini, foeArt, princess, bird } from "./folk.js?v=k1";
import * as K from "./cards.js?v=k1";
import { FOES, AREAS } from "./foes.js?v=k1";
import { places } from "./view.js?v=k1";
import * as S from "./story.js?v=k1";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KIND = { attack: "attack", guard: "guard", skill: "skill", ally: "ally", artifact: "artifact", junk: "in the way" };
const RARE = ["", "", "uncommon ", "rare "];
const THROW = { fire: ["E", "P", "O", "Q"], frost: ["E", "R", "s", "S"], storm: ["E", "k", "k", "J"], steel: ["E", "u", "v", "w"], root: ["a", "b", "c", "d"], none: ["E", "m", "o", "p"] };
const TINT = { fire: "O", frost: "R", storm: "k", steel: "u", root: "b" };

const pic = (id, x = 3, cls = "") => `<canvas class="gpic ${cls}" data-icon="${id}" data-x="${x}" aria-hidden="true"></canvas>`;
const typeTag = (t, x = 2) => (t ? `<span class="gtype gtype--${t}">${pic(`small:${t}`, x)}${K.TYPES[t].name}</span>` : "");

export class UI {
  constructor(game, root) {
    this.game = game;
    this.root = root;
    const q = (name) => root.querySelector(`[data-game-${name}]`);
    this.el = {
      stage: q("stage"), hud: q("hud"), hp: q("hp"), hpFill: q("hp-fill"), coins: q("coins"), where: q("where"), prompt: q("prompt"), toast: q("toast"), banner: q("banner"),
      say: q("say"), sayWho: q("say-who"), sayText: q("say-text"), foes: q("foes"), pals: q("pals"), mystate: q("mystate"),
      sheet: q("sheet"), sheetIn: q("sheet-in"), hand: q("hand"), detail: q("detail"), fight: q("fight"), walk: q("walk"), energy: q("energy"), end: q("end"), piles: q("piles"), works: q("works"), mine: q("mine"), live: q("live"), bag: q("bag"), pebble: q("pebble"), types: q("types"),
    };
    this.lines = null;
    this.sheetOn = false;
    this.back = null;
    this.picked = -1;
    this.queue = [];
    this.plates = new Map();
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.touch = window.matchMedia("(pointer: coarse)").matches;
    root.addEventListener("click", (e) => this.click(e));
    root.addEventListener("pointerdown", (e) => { this.touch = e.pointerType !== "mouse"; }, true);
    root.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const c = e.target.closest && e.target.closest("[data-hand]");
      if (c && !this.open && c !== document.activeElement) c.focus({ preventScroll: true });
    });
    root.addEventListener("focusin", (e) => {
      const c = e.target.closest && e.target.closest("[data-hand]");
      if (c) this.select(Number(c.dataset.hand));
    });
  }

  get reduced() { return this.motion.matches; }
  get open() { return this.sheetOn || !!this.lines; }

  /* ---------- pieces ---------- */

  icons(within) {
    const list = within.querySelectorAll("canvas[data-icon]:not([data-done])");
    if (!list.length) return;
    const table = tables({ cloak: this.game.cloak || "cobalt", below: true })[2];
    list.forEach((c) => {
      const [kind, id, extra] = c.dataset.icon.split(":");
      let s = null;
      let t = table;
      if (kind === "card" && id === "ally") s = friend(extra);
      else if (kind === "card") s = picture(id) || art.icon(id);
      else if (kind === "small") s = small(id);
      else if (kind === "cloak") { s = art.hero.down[0]; t = tables({ cloak: id, below: true })[2]; } else if (kind === "foe") s = mini(id, "d", 0, FOES[id].type);
      else if (kind === "big") s = foeArt(id, FOES[id].type);
      else if (kind === "folk") s = { cat: friend("cat"), painter: art.painter, well: art.well, easel: art.easel, statue: art.statue, bell: art.bell, books: picture("ledger"), mirror: art.crystal[1], guard: mini("pike", "d", 0, "steel"), fire: art.brazier.on[0], bird: bird[0], princess: princess[0], peddler: art.peddler }[id];
      if (!s) return;
      paint(c, s, t);
      const x = Number(c.dataset.x) || 3;
      c.style.width = `${s.w * x}px`;
      c.style.height = `${s.h * x}px`;
      c.dataset.done = "1";
    });
  }

  card(c, { attrs = "", price = "" } = {}) {
    const d = K.CARDS[c.id];
    const words = K.wordsOf(c).filter((w) => !["ally", "artifact"].includes(w));
    return `<button type="button" class="gcard gcard--${d.type || "none"} gcard--r${d.rare}${c.up ? " is-up" : ""}" ${attrs}>
      <span class="gcard__top"><span class="gcard__cost">${d.kind === "junk" ? "-" : K.costOf(c)}</span><span class="gcard__name">${esc(K.nameOf(c))}</span></span>
      <span class="gcard__art">${pic(`card:${d.icon}`, d.icon.startsWith("ally:") ? 3 : 4)}</span>
      <span class="gcard__kind">${d.type ? pic(`small:${d.type}`, 2) : ""}${d.type ? `${K.TYPES[d.type].name} ` : ""}${KIND[d.kind]}</span>
      <span class="gcard__text">${esc(K.textOf(c))}</span>${words.length ? `<span class="gcard__use">${words.map((w) => esc(K.WORDS[w])).join("<br />")}</span>` : ""}${price ? `<span class="gcard__price">${price}</span>` : ""}
    </button>`;
  }

  speakUp(text) { this.el.live.textContent = text; }
  wait(ms) { return new Promise((r) => setTimeout(r, this.reduced ? Math.min(ms, 500) : ms)); }

  sheet(html, back = null, cls = "") {
    this.el.sheetIn.innerHTML = html;
    this.el.sheet.className = `game__sheet ${cls}`;
    this.el.sheet.hidden = false;
    this.sheetOn = true;
    this.confirmFirst = false;
    this.back = back;
    this.icons(this.el.sheetIn);
    this.el.sheetIn.scrollTop = 0;
    const first = this.el.sheetIn.querySelector("[data-first]") || this.el.sheetIn.querySelector("button:not(:disabled)");
    if (first && !this.touch) first.focus({ preventScroll: true });
    else this.root.focus({ preventScroll: true });
    this.refresh();
  }

  shut() {
    this.el.sheet.hidden = true;
    this.el.sheetIn.innerHTML = "";
    this.sheetOn = false;
    this.inBag = false;
    this.back = null;
    this.acts = null;
    this.root.focus({ preventScroll: true });
    this.refresh();
  }

  toast(text) {
    this.el.toast.textContent = text;
    this.el.toast.hidden = false;
    this.speakUp(text);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.el.toast.hidden = true; }, Math.max(2400, text.length * 55));
  }

  banner(name, line = "") {
    this.el.banner.innerHTML = `<strong>${esc(name)}</strong>${line ? `<span>${esc(line)}</span>` : ""}`;
    this.el.banner.hidden = false;
    this.speakUp(`${name}. ${line}`);
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { this.el.banner.hidden = true; }, line ? 3400 : 1800);
  }

  /* ---------- talk ---------- */

  tell(lines, then) {
    this.lines = { list: lines.filter(Boolean), at: 0, shown: 0, then };
    this.el.say.hidden = false;
    this.sayNext(true);
    this.refresh();
  }

  sayNext(first) {
    const l = this.lines;
    if (!l) return;
    if (!first) {
      if (l.shown < l.list[l.at].text.length) { l.shown = l.list[l.at].text.length; this.sayPaint(); return; }
      l.at += 1;
      this.game.sound.play("pick");
    }
    if (l.at >= l.list.length) {
      this.lines = null;
      this.el.say.hidden = true;
      this.refresh();
      if (l.then) l.then();
      return;
    }
    const { who, text } = l.list[l.at];
    l.shown = this.reduced ? text.length : 0;
    this.el.sayWho.textContent = who ? S.WHO[who] : "";
    this.el.sayWho.hidden = !who;
    this.speakUp(`${who ? `${S.WHO[who]}: ` : ""}${text}`);
    this.sayPaint();
  }

  sayPaint() {
    const l = this.lines;
    const { text } = l.list[l.at];
    this.el.sayText.innerHTML = `${esc(text.slice(0, l.shown))}<span class="game__unsaid">${esc(text.slice(l.shown))}</span>`;
    this.el.say.classList.toggle("is-done", l.shown >= text.length);
  }

  // Called every frame.
  step() {
    const l = this.lines;
    if (l && l.shown < l.list[l.at].text.length && this.game.tick % 2 === 0) {
      l.shown = Math.min(l.list[l.at].text.length, l.shown + 2);
      if (this.game.tick % 6 === 0) this.game.sound.play("talk", ((l.shown * 7) % 5) + (l.list[l.at].who === "maren" ? 6 : l.list[l.at].who === "umber" ? -14 : l.list[l.at].who === "captain" ? -8 : 0));
      this.sayPaint();
    }
    const o = this.game.offer();
    const word = o ? o.word : "";
    if (word !== this.word) {
      this.word = word;
      this.el.prompt.hidden = !word;
      this.el.prompt.textContent = word;
    }
  }

  ask(text, options, { title = "", firm = false, picture: look = "" } = {}) {
    const acts = options.map((o) => () => { this.shut(); o.fn(); });
    this.sheet(`<div class="gask">${look ? `<div class="gask__pic">${pic(`folk:${look}`, 4)}</div>` : ""}${title ? `<h3>${esc(title)}</h3>` : ""}<p>${esc(text)}</p>
      <div class="gask__list">${options.map((o, i) => `<button type="button" class="gbtn gbtn--wide" data-act="${i}" ${o.can === false ? "disabled" : ""}><span>${esc(o.label)}</span>${o.note ? `<small>${esc(o.note)}</small>` : ""}</button>`).join("")}</div></div>`,
    firm ? null : acts[acts.length - 1], "is-low");
    this.acts = acts;
    this.speakUp(`${title} ${text}`);
  }

  /* ---------- choosing cards ---------- */

  pick(title, cards, done) {
    const finish = (c) => { this.shut(); done(c); };
    this.sheet(`<h3>${esc(title)}</h3><p class="gnote">Take one for your deck, or leave them for 8 coins.${this.touch ? " Tap twice to take." : ""}</p>
      <div class="gcards gcards--pick">${cards.map((c, i) => this.card(c, { attrs: `data-act="${i}"` })).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn" data-act="${cards.length}">leave them</button></p>`, null);
    this.acts = [...cards.map((c) => () => finish(c)), () => finish(null)];
    this.confirmFirst = true;
    this.speakUp(`${title}. ${cards.map((c) => `${K.nameOf(c)}: ${K.textOf(c)}`).join(" ")}`);
  }

  keepRow(id, attrs = "") {
    const k = K.KEEPS[id];
    return `<button type="button" class="gbtn gbtn--wide gkeep${k.tier === 2 ? " gkeep--big" : ""}" ${attrs}>${pic(`card:${k.icon}`, 3)}<span>${esc(k.name)}</span> <small>${esc(k.text)}</small></button>`;
  }

  keeps(title, ids, done) {
    this.sheet(`<h3>${esc(title)}</h3><p class="gnote">A keepsake works by itself, for the rest of the run.${ids.length > 1 ? " Take one." : ""}</p>
      <div class="gask__list">${ids.map((id, i) => this.keepRow(id, `data-act="${i}"`)).join("")}</div>`, null);
    this.acts = ids.map((id) => () => { this.shut(); done(id); });
  }

  choose(title, cards, done, { better = false } = {}) {
    const finish = (c) => { this.shut(); done(c); };
    const list = cards.slice().sort((a, b) => K.CARDS[a.id].name.localeCompare(K.CARDS[b.id].name));
    this.sheet(`<h3>${esc(title)}</h3>${better ? `<p class="gnote">Shown the way they'd be afterwards.</p>` : ""}
      <div class="gcards">${list.map((c, i) => this.card(better ? { ...c, up: true } : c, { attrs: `data-act="${i}"` })).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn" data-act="${list.length}">never mind</button></p>`, () => finish(null));
    this.acts = [...list.map((c) => () => finish(c)), () => finish(null)];
    this.confirmFirst = true;
  }

  shop(line, stock, sold, buy) {
    const g = this.game;
    const render = () => {
      const money = g.run.coins;
      const at = (s, i) => {
        const gone = sold.includes(i) || (s.kind === "keep" && g.run.keeps.includes(s.id));
        const off = gone || money < s.cost;
        const price = gone ? "gone" : `${s.cost} coins`;
        if (s.kind === "card") return this.card(s.c, { attrs: `data-act="${i}" ${off ? "disabled" : ""}`, price });
        const [name, text, icon] = s.kind === "keep" ? [K.KEEPS[s.id].name, K.KEEPS[s.id].text, K.KEEPS[s.id].icon] : s.kind === "drop" ? ["Take one off my hands", "Lose a card from your deck.", "scissors"] : ["Hot soup", "Heal 20 HP.", "mug"];
        return `<button type="button" class="gcard gcard--other" data-act="${i}" ${off ? "disabled" : ""}><span class="gcard__top"><span class="gcard__name">${esc(name)}</span></span><span class="gcard__art">${pic(`card:${icon}`, 4)}</span><span class="gcard__kind">${s.kind === "keep" ? "keepsake" : "service"}</span><span class="gcard__text">${esc(text)}</span><span class="gcard__price">${price}</span></button>`;
      };
      this.sheet(`<div class="gask__pic">${pic("folk:peddler", 4)}</div><h3>The peddler</h3><p class="gnote">${esc(line)} You have ${money} coins.</p>
        <div class="gcards">${stock.map(at).join("")}</div>
        <p class="gfoot"><button type="button" class="gbtn" data-act="${stock.length}">done</button></p>`, () => this.shut());
      this.acts = [...stock.map((s, i) => () => { if (buy(i)) render(); }), () => this.shut()];
      this.confirmFirst = true;
    };
    render();
  }

  /* ---------- the bag, and the chart ---------- */

  chart() {
    return `<ul class="gchart">${K.RING.map((t) => `<li>${typeTag(t)} <span>${K.TYPES[t].verb}</span> ${typeTag(K.beats(t))}</li>`).join("")}</ul>
      <p class="gnote">Hit a weak spot and it does double. The other way round, half. Cards with no type always do what they say.</p>`;
  }

  types() {
    if (this.open) return;
    this.sheet(`<h3>What beats what</h3>${this.chart()}<p class="gfoot"><button type="button" class="gbtn" data-first data-act="0">close</button></p>`, () => this.shut());
    this.acts = [() => this.shut()];
  }

  showBag() {
    const g = this.game;
    if (this.inBag) { this.shut(); return; }
    if (!g.run || g.busy || this.open || g.mode !== "walk") return;
    const inFight = !!g.fight;
    const deck = g.run.deck.slice().sort((a, b) => K.CARDS[a.id].name.localeCompare(K.CARDS[b.id].name));
    const { run } = g;
    this.sheet(`<h3>Your deck, ${deck.length} cards</h3><div class="gcards">${deck.map((c) => this.card(c, { attrs: "disabled data-plain" })).join("")}</div>
      <h4>Keepsakes</h4>${run.keeps.length ? `<div class="gask__list">${run.keeps.map((id) => this.keepRow(id, "disabled data-plain")).join("")}</div>` : `<p class="gnote">None yet. Chests and big ones have them.</p>`}
      <h4>What beats what</h4>${this.chart()}
      <p class="gfoot"><button type="button" class="gbtn" data-first data-act="0">close</button>
      ${inFight ? "" : `<button type="button" class="gbtn" data-act="1">give up this run</button>`}</p>
      <p class="gnote">This castle's word is <b>${esc(run.seed)}</b>. Anybody who starts with the same word gets the same one.</p>`, () => this.shut());
    this.acts = [() => this.shut(), () => { this.shut(); this.ask("Give up on this run? It won't be kept.", [{ label: "Give up", fn: () => g.giveUp() }, { label: "Stay", fn: () => {} }]); }];
    this.inBag = true;
  }

  /* ---------- the title, and the end ---------- */

  today() {
    const d = new Date();
    const m = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"][d.getMonth()];
    return `${m}-${d.getDate()}-${d.getFullYear()}`;
  }

  title(past, saved) {
    const g = this.game;
    const asked = new URLSearchParams(window.location.search).get("run");
    const word = asked && /^[a-z0-9-]{1,24}$/i.test(asked) ? asked.toLowerCase() : null;
    const acts = [];
    const act = (fn) => { acts.push(fn); return acts.length - 1; };
    const row = (fn, name, note) => `<button type="button" class="gbtn gbtn--wide" data-act="${act(fn)}"><span>${name}</span> <small>${note}</small></button>`;
    this.sheet(`<div class="gtitle">
        <h2 class="gtitle__name">Lamplight<br />Keep</h2>
        <p>She's at the top. You have a light.</p>
        <div class="gask__list">
          ${saved ? row(() => { this.shut(); g.sound.play("yes"); g.resume(); }, "Carry on", `${esc(saved.run.at[1] === 9 ? "on the roof" : `in ${AREAS[saved.run.at[0]].name.replace("The", "the")}`)}, ${saved.run.hp} HP`) : ""}
          ${word ? row(() => this.setup(word), "Play this castle", `somebody sent you ${esc(word)}`) : ""}
          ${row(() => this.setup(null), saved ? "Start again" : "Begin", past.level > 1 ? `castle ${past.level}, a little harder` : "a new castle, about half an hour")}
          ${row(() => this.setup(this.today()), "Today's castle", "the same for everybody, until midnight")}
        </div></div>`, null, "is-title");
    this.acts = acts;
  }

  setup(seed) {
    const g = this.game;
    this.kit = this.kit || { satchel: "warm", cloak: g.cloak };
    const cloaks = { cobalt: "Blue", rust: "Rust", moss: "Moss", plum: "Plum" };
    const acts = [];
    const act = (fn) => { acts.push(fn); return acts.length - 1; };
    const again = () => { const at = document.activeElement && document.activeElement.dataset.act; const top = this.el.sheetIn.scrollTop; this.setup(seed); this.el.sheetIn.scrollTop = top; const b = this.el.sheetIn.querySelector(`[data-act="${at}"]`); if (b && !this.touch) b.focus({ preventScroll: true }); };
    this.sheet(`<h3>There's a hook by the gate</h3><p class="gnote">Whose cloak is it? Yours, if it fits.</p>
      <div class="gcloaks">${Object.keys(cloaks).map((id) => `<button type="button" class="gbtn gcloak" aria-pressed="${this.kit.cloak === id}" data-act="${act(() => { this.kit.cloak = id; g.sound.play("pick"); again(); })}">${pic(`cloak:${id}`, 3)}<span>${cloaks[id]}</span></button>`).join("")}</div>
      <h3>And four bags under it</h3><p class="gnote">Ten cards in each. This is how you'll fight, to begin with.</p>
      <div class="gask__list">${Object.entries(K.SATCHELS).map(([id, s]) => {
        const count = {};
        for (const c of s.deck) count[c] = (count[c] || 0) + 1;
        const inside = Object.entries(count).map(([c, n]) => `${n > 1 ? `${n} ` : ""}${K.CARDS[c].name}`).join(", ");
        return `<button type="button" class="gbtn gbtn--wide gkeep" aria-pressed="${this.kit.satchel === id}" data-act="${act(() => { this.kit.satchel = id; g.sound.play("pick"); again(); })}">${pic(`card:${s.icon}`, s.icon.startsWith("ally") ? 2 : 3)}<span>${esc(s.name)}</span> <small>${esc(s.line)} ${esc(inside)}.</small></button>`;
      }).join("")}</div>
      <p class="gfoot gfoot--stick"><button type="button" class="gbtn gbtn--go" data-first data-act="${act(() => { this.shut(); g.sound.play("yes"); g.begin({ ...this.kit, seed }); })}">set off</button> <button type="button" class="gbtn" data-act="${act(() => g.title())}">back</button></p>`, () => g.title());
    this.acts = acts;
  }

  ending(how, run, id) {
    const g = this.game;
    const s = run.stats;
    const mins = Math.max(1, Math.round(s.ticks / 3600));
    const link = `${window.location.origin}${window.location.pathname}?run=${encodeURIComponent(run.seed)}`;
    const e = how && S.ENDINGS[how];
    const words = `Lamplight Keep: ${e ? `${e.title.toLowerCase()}, she's out` : `stopped by ${FOES[id].name}`} in ${mins} min. Seen ${s.seen} times, ${s.fights} fights, ${s.passed} dodged. Same castle: ${link}`;
    const found = Object.keys(g.past.ends).length;
    this.sheet(`<div class="gask"><div class="gask__pic">${e ? pic("folk:princess", 5) : pic(`big:${id}`, 2)}</div><h3>${e ? esc(e.title) : "Out like a light"}</h3>
      <p>${e ? esc(e.end) : `${esc(FOES[id].name)} had the last word. ${esc(FOES[id].note)}`}</p>
      <dl class="gstats"><div><dt>time</dt><dd>${mins} min</dd></div><div><dt>times seen</dt><dd>${s.seen}</dd></div><div><dt>fights won</dt><dd>${s.fights}</dd></div><div><dt>sneaked past</dt><dd>${s.passed}</dd></div><div><dt>endings found</dt><dd>${found} of 3</dd></div><div><dt>castle</dt><dd>${esc(run.seed)}</dd></div></dl>
      <div class="gask__list">
        <button type="button" class="gbtn gbtn--wide" data-first data-act="0"><span>Back to the road</span> <small>${e ? `castle ${g.past.level} is a little harder` : "different bag this time, perhaps"}</small></button>
        <button type="button" class="gbtn gbtn--wide" data-act="1"><span>Copy it for a friend</span> <small>how you did, and a link to this same castle</small></button>
      </div></div>`, null);
    this.acts = [() => { this.shut(); g.title(); }, () => {
      const done = () => this.toast("Copied.");
      const no = () => this.toast(`This castle's word is ${run.seed}`);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(words).then(done, no);
      else no();
    }];
  }

  /* ---------- the edges of the picture ---------- */

  refresh() {
    const g = this.game;
    const { el } = this;
    const playing = !!g.run && g.mode !== "title";
    this.root.classList.toggle("is-fighting", !!g.fight && !!g.stand);
    this.root.classList.toggle("is-titled", g.mode === "title");
    this.root.classList.toggle("is-throwing", !!g.throwing);
    el.hud.hidden = !playing;
    el.fight.hidden = !g.fight || !g.stand;
    el.walk.hidden = !!g.fight && !!g.stand;
    el.foes.hidden = !g.fight || !g.stand;
    el.pals.hidden = !g.fight || !g.stand;
    el.bag.disabled = !playing;
    if (!playing) { el.mine.innerHTML = ""; this.kept = ""; return; }
    const { run } = g;
    const hp = g.stand ? g.stand.hp : run.hp;
    el.hp.textContent = `${hp}/${run.max}`;
    el.hpFill.style.width = `${Math.round((hp / run.max) * 100)}%`;
    el.hud.classList.toggle("is-low", hp <= run.max * 0.3);
    el.coins.textContent = run.coins;
    el.where.textContent = g.stop.type === "roof" ? "the roof" : `${AREAS[g.stop.area].name.replace("The ", "").replace("Castle ", "").toLowerCase()} ${g.stop.row + 1}/${g.plan[g.stop.area].length}`;
    el.pebble.innerHTML = `${pic("card:pebble", 2)}<span>${g.throwing ? "where?" : `pebble ${run.pebbles}`}</span>`;
    this.icons(el.pebble);
    const kept = run.keeps.join();
    if (kept !== this.kept) {
      this.kept = kept;
      el.mine.innerHTML = run.keeps.map((id) => `<span class="gmini" title="${esc(`${K.KEEPS[id].name}: ${K.KEEPS[id].text}`)}">${pic(`card:${K.KEEPS[id].icon}`, 2)}</span>`).join("");
      this.icons(el.mine);
    }
  }

  /* ---------- a fight ---------- */

  fightStart(how) {
    const g = this.game;
    this.plates.forEach((p) => p.remove());
    this.plates = new Map();
    this.el.foes.innerHTML = "";
    this.el.pals.innerHTML = "";
    this.picked = -1;
    this.queue = [];
    this.hold = 0;
    this.over = false;
    g.stand = { foes: [], allies: [], hp: g.run.hp, block: 0, me: g.fight.me, target: g.fight.target, floats: [], beams: [], shake: 0, hurt: 0, leap: 0, veil: 0 };
    const f = g.fight;
    this.see(f.log[0] ? f.log[0].now : null);
    this.drain();
    this.refresh();
    if (how === "ambush") this.toast("You got the jump on them. 1 more energy and 2 more cards.");
    else if (g.foe && !g.foe.boss) this.toast("It saw you.");
  }

  fightEnd() {
    this.plates.forEach((p) => p.remove());
    this.plates = new Map();
    this.el.foes.innerHTML = "";
    this.el.pals.innerHTML = "";
    this.queue = [];
    this.refresh();
  }

  // Bring the picture up to a moment in the log.
  see(now) {
    const { stand, fight } = this.game;
    if (!now) return;
    stand.hp = now.hp;
    stand.me = now.me;
    stand.block = now.me.block;
    for (const n of now.foes) {
      let f = stand.foes.find((o) => o.uid === n.uid);
      if (!f) {
        if (n.hp <= 0) continue;
        const src = fight.foes.find((o) => o.uid === n.uid);
        stand.foes = stand.foes.filter((o) => !o.gone);
        f = { uid: n.uid, id: src.id, name: src.name, gone: 0 };
        stand.foes.push(f);
      }
      Object.assign(f, n);
    }
    for (const n of now.allies) {
      let a = stand.allies.find((o) => o.uid === n.uid);
      if (!a) { const src = fight.allies.find((o) => o.uid === n.uid); if (!src && n.hp <= 0) continue; stand.allies = stand.allies.filter((o) => !o.gone); a = { uid: n.uid, id: src ? src.id : "cat", def: src && src.def, gone: 0 }; stand.allies.push(a); }
      Object.assign(a, n);
    }
  }

  plate(o, foe) {
    let p = this.plates.get(o.uid);
    if (p) return p;
    p = document.createElement(foe ? "button" : "div");
    p.className = foe ? "gfoe" : "gpal";
    if (foe) { p.type = "button"; p.tabIndex = -1; p.dataset.foe = o.uid; }
    p.innerHTML = foe
      ? `<span class="gfoe__plan"></span><span class="gfoe__cast"></span><span class="gfoe__foot"><span class="gfoe__name"></span><span class="gbar"><i></i><b></b></span><span class="gfoe__marks"></span><span class="gfoe__weak"></span></span>`
      : `<span class="gbar"><i></i><b></b></span>`;
    (foe ? this.el.foes : this.el.pals).append(p);
    this.plates.set(o.uid, p);
    return p;
  }

  marks(o) {
    const list = [["block", o.block], ["burn", o.burn, "fire"], ["chill", o.chill, "frost"], ["shock", o.shock, "storm"], ["power", o.power], ["thorns", o.thorns]];
    return list.filter(([, n]) => n > 0).map(([w, n, icon]) => `<span class="gmark gmark--${w}" title="${esc(K.WORDS[w])}">${pic(`small:${icon || w}`, 1.5)}${n}</span>`).join("");
  }

  fightPaint() {
    const g = this.game;
    const { stand, fight } = g;
    const { el } = this;
    if (!stand || !fight) return;
    const still = !this.queue.length && !fight.over;
    const { w, h } = g.view.buf;
    const scale = g.view.scale || 3;
    const at = places(w, h, Math.max(1, stand.foes.length));
    const cardIn = still && this.picked >= 0 ? fight.hand[this.picked] : null;
    const alive = stand.foes.filter((f) => !f.gone);
    stand.target = fight.aim ? fight.aim.uid : null;
    stand.foes.forEach((f, i) => {
      const p = this.plate(f, true);
      p.hidden = f.gone > 0;
      if (f.gone) return;
      const wide = Math.min(w / Math.max(1, stand.foes.length), 100);
      p.style.left = `${at.foes[i][0] * scale}px`;
      p.style.width = `${wide * scale}px`;
      p.style.height = `${(at.floor + 5) * scale + 58}px`;
      p.classList.toggle("is-aim", alive.length > 1 && stand.target === f.uid);
      const real = fight.foe(f.uid);
      const plan = still && real ? fight.planOf(real) : null;
      const [planEl, castEl, foot] = p.children;
      const planHtml = plan ? `${pic(`small:${plan.icon === "burn" ? "fire" : plan.icon === "chill" ? "frost" : plan.icon === "shock" ? "storm" : plan.icon}`, 2)}<b>${esc(plan.short)}</b>` : "";
      if (planEl.dataset.was !== planHtml) { planEl.dataset.was = planHtml; planEl.innerHTML = planHtml; }
      planEl.hidden = !plan;
      planEl.className = `gfoe__plan gfoe__plan--${plan ? plan.icon : ""}`;
      let cast = "";
      if (cardIn && real && fight.canPlay(cardIn)) {
        const c = fight.forecast(cardIn, real);
        if (c && (c.all || c.random || stand.target === f.uid)) cast = `<b>${c.random ? `${c.v} x${c.times}` : c.total}</b>${c.x > 1 ? " super effective" : c.x < 1 ? " resisted" : ""}${!c.random && c.total >= f.hp + f.block ? " KO" : ""}`;
        castEl.className = `gfoe__cast${c && c.x > 1 ? " is-super" : c && c.x < 1 ? " is-weak" : ""}`;
      }
      castEl.innerHTML = cast;
      castEl.hidden = !cast;
      foot.children[0].textContent = f.name;
      this.bar(foot.children[1], f.hp, f.max);
      const marks = this.marks(f);
      if (foot.children[2].dataset.was !== marks) { foot.children[2].dataset.was = marks; foot.children[2].innerHTML = marks; }
      const weak = `${typeTag(f.type, 1.5)}<span class="gweak">weak to ${pic(`small:${K.beatenBy(f.type)}`, 1.5)}</span>`;
      if (foot.children[3].dataset.was !== weak) { foot.children[3].dataset.was = weak; foot.children[3].innerHTML = weak; }
      p.setAttribute("aria-label", plan ? `${f.name}, ${K.TYPES[f.type].name}, ${f.hp} HP. ${plan.text} Weak to ${K.TYPES[K.beatenBy(f.type)].name}.` : f.name);
      this.icons(p);
    });
    stand.allies.forEach((a, i) => {
      const p = this.plate(a, false);
      p.hidden = a.gone > 0 || !at.allies[i];
      if (p.hidden) return;
      p.style.left = `${at.allies[i][0] * scale}px`;
      p.style.top = `${(at.allies[i][1] + 2) * scale}px`;
      this.bar(p.children[0], a.hp, a.max);
    });
    const { me } = stand;
    el.energy.innerHTML = `<b>${me.energy}</b><span>energy</span>`;
    el.energy.classList.toggle("is-empty", me.energy <= 0);
    const mine = this.marks({ ...me, block: stand.block });
    if (el.mystate.dataset.was !== mine) { el.mystate.dataset.was = mine; el.mystate.innerHTML = mine; this.icons(el.mystate); }
    const works = fight.works.map((o) => `<span class="gmini" title="${esc(K.textOf(o.card))}">${pic(`card:${K.CARDS[o.id].icon}`, 2)}</span>`).join("");
    if (el.works.dataset.was !== works) { el.works.dataset.was = works; el.works.innerHTML = works; this.icons(el.works); }
    el.piles.textContent = `${fight.pile.length} to draw, ${fight.gone.length} used`;
    if (still) this.handPaint();
    else el.hand.classList.add("is-busy");
    this.refresh();
  }

  bar(el, hp, max) {
    el.children[0].style.width = `${Math.max(0, Math.round((hp / max) * 100))}%`;
    el.children[1].textContent = `${hp}/${max}`;
    el.classList.toggle("is-low", hp <= max * 0.3);
  }

  handPaint() {
    const d = this.game.fight;
    const { el } = this;
    el.hand.classList.remove("is-busy");
    const had = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-hand]");
    const at = had ? Number(had.dataset.hand) : -1;
    const html = d.hand.map((c, i) => {
      const def = K.CARDS[c.id];
      const cost = d.costNow(c);
      return `<button type="button" class="ghand gcard--${def.type || "none"}${d.canPlay(c) ? "" : " is-dear"}${i === this.picked ? " is-picked" : ""}" data-hand="${i}" aria-label="${esc(`${K.nameOf(c)}, ${cost} energy. ${K.textOf(c)}`)}"><span class="gcard__cost">${def.kind === "junk" ? "-" : cost}</span>${def.type ? `<span class="ghand__type">${pic(`small:${def.type}`, 1.5)}</span>` : ""}<span class="ghand__art">${pic(`card:${def.icon}`, def.icon.startsWith("ally:") ? 2 : 3)}</span><span class="gcard__name">${esc(K.nameOf(c))}</span><span class="ghand__short">${esc(K.shortOf(c))}</span></button>`;
    }).join("");
    el.hand.innerHTML = html;
    el.hand.style.setProperty("--n", Math.max(5, d.hand.length));
    el.hand.classList.toggle("is-many", d.hand.length > 6);
    this.icons(el.hand);
    if (at >= 0 || (!this.touch && document.activeElement === this.root && !this.open)) this.focusHand(Math.min(Math.max(at, 0), d.hand.length - 1));
    if (this.picked >= d.hand.length) this.picked = -1;
    this.detail();
    el.end.disabled = !!d.over;
    el.end.classList.toggle("is-ready", !d.hand.some((c) => d.canPlay(c)));
  }

  focusHand(i) {
    const b = this.el.hand.querySelector(`[data-hand="${i}"]`);
    if (b) b.focus({ preventScroll: true });
    else this.el.end.focus({ preventScroll: true });
  }

  detail() {
    const d = this.game.fight;
    if (!d) return;
    const c = d.hand[this.picked];
    let html;
    if (!c) {
      const f = d.aim;
      html = d.over || !f ? "" : `<b>${esc(f.name)}</b> ${typeTag(f.type, 1.5)}<br />${esc(d.planOf(f).text)}`;
    } else {
      const def = K.CARDS[c.id];
      const words = K.wordsOf(c);
      html = `<b>${esc(K.nameOf(c))}</b> <span class="muted">${def.kind === "junk" ? "" : `${d.costNow(c)} energy, `}${RARE[def.rare]}${KIND[def.kind]}</span> ${typeTag(def.type, 1.5)}<br />${esc(K.textOf(c))}${words.length ? ` <span class="muted">${esc(K.WORDS[words[0]])}</span>` : ""}${!d.canPlay(c) ? ` <span class="gno">${esc(d.why(c))}</span>` : this.touch ? ` <span class="gdo">Tap it again${d.alive().length > 1 && def.kind === "attack" ? ", or tap an enemy" : ""}.</span>` : ""}`;
    }
    this.el.detail.innerHTML = html;
    this.icons(this.el.detail);
  }

  select(i) {
    if (this.picked === i || this.queue.length) return;
    this.picked = i;
    this.el.hand.querySelectorAll("[data-hand]").forEach((b) => b.classList.toggle("is-picked", Number(b.dataset.hand) === i));
    this.detail();
    this.castOnly();
  }

  // Just the numbers over their heads, without touching the hand.
  castOnly() {
    const was = this.handPaint;
    this.handPaint = () => {};
    this.fightPaint();
    this.handPaint = was;
  }

  playCard(i, uid) {
    const g = this.game;
    if (this.queue.length || this.open || g.busy || !g.fight) return;
    const c = g.fight.hand[i];
    if (!c) return;
    if (!g.fight.canPlay(c)) { g.sound.play("no"); this.picked = -1; this.select(i); return; }
    this.playing = c;
    g.fight.play(i, uid);
    this.picked = -1;
    this.drain();
  }

  endTurn() {
    const g = this.game;
    if (this.queue.length || this.open || g.busy || !g.fight || g.fight.over) return;
    this.picked = -1;
    g.sound.play("pick");
    g.fight.finish();
    this.drain();
  }

  aimAt(uid) {
    const f = this.game.fight;
    if (this.queue.length || !f.foe(uid)) return;
    f.target = uid;
    this.game.sound.play("pick");
    this.detail();
    this.castOnly();
  }

  aimNext(way) {
    const f = this.game.fight;
    const list = f.alive();
    if (list.length < 2) return;
    const i = list.indexOf(f.aim);
    this.aimAt(list[(i + way + list.length) % list.length].uid);
  }

  drain() {
    this.queue.push(...this.game.fight.log.splice(0));
    this.hold = 0;
    if (!this.queue.length) this.fightPaint();
    else this.el.hand.classList.add("is-busy");
  }

  // Play back what the rules did, one thing at a time.
  fightTick() {
    const g = this.game;
    const m = g.stand;
    if (!m || !g.fight) return;
    for (const k of ["shake", "hurt", "leap", "veil"]) if (m[k] > 0) m[k] -= 1;
    for (const o of [...m.foes, ...m.allies]) { for (const k of ["flash", "hurt", "lunge", "leap"]) if (o[k] > 0) o[k] -= 1; if (o.dying && g.tick % 2 === 0) o.gone = Math.min(16, (o.gone || 0) + 1); }
    m.floats = m.floats.filter((f) => (f.age += 1) < 46);
    m.beams = m.beams.filter((b) => (b.left -= 1) > 0);
    if (g.fade > 0) return;
    if (this.hold > 0) { this.hold -= 1; return; }
    // Several quiet things can happen in one frame; anything you'd watch gets its own beat.
    while (this.queue.length) {
      const e = this.queue.shift();
      this.see(e.now);
      this.hold = Math.round(this.effect(e, m, g) * (this.reduced ? 0.6 : 1));
      if (!this.queue.length) { this.fightPaint(); break; }
      if (this.hold > 0) { this.fightPaint(); break; }
    }
    if (!this.queue.length && this.hold <= 0 && g.fight.over && !this.over) { this.over = true; g.fightOver(); }
  }

  spray(g, x, y, n, keys, { speed = 1, up = 0.3, g: fall = 0.05, life = 24 } = {}) {
    for (let i = 0; i < n; i += 1) { const a = i * 2.4 + g.tick; const v = speed * (0.4 + ((i * 7) % 10) / 10); g.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g: fall, life: life * (0.6 + ((i * 3) % 8) / 10), k: keys[i % keys.length], big: i % 4 === 0 }); }
  }

  effect(e, m, g) {
    const foe = (uid) => m.foes.find((f) => f.uid === uid) || { x: 60, y: 60 };
    const pal = (uid) => m.allies.find((a) => a.uid === uid) || { x: 60, y: 120 };
    const float = (o, text, k, dy = -40, big = false) => m.floats.push({ text, x: Math.round((o.x || 60) + (((m.floats.length * 13) % 26) - 13)), y: Math.round((o.y || 80) + dy), age: 0, k, big });
    const me = { x: m.hx || 20, y: m.hy || 120 };
    const s = g.sound;
    switch (e.type) {
      case "play": {
        const d = K.CARDS[e.card.id];
        s.play("card", d.type ? K.RING.indexOf(d.type) : 0);
        m.leap = 12;
        if (d.kind === "attack") { const t = foe(g.fight.target); const keys = THROW[d.type || "none"]; m.beams.push({ x0: me.x + 6, y0: me.y - 14, x1: t.x || 90, y1: (t.y || 80) - 34, left: 11, for: 11, arc: 10, k: keys }); return 10; }
        return 4;
      }
      case "hit": {
        const f = foe(e.uid);
        const keys = THROW[e.kind || "none"];
        if (e.n > 0) { f.flash = 7; f.hurt = 10; f.tint = TINT[e.kind] || "E"; }
        s.play(e.lost <= 0 ? "blocked" : e.x > 1 ? "super" : e.x < 1 ? "weak" : "hit", Math.min(8, Math.floor(e.lost / 5)));
        if (e.x > 1) { m.shake = 10; float(f, `${e.n}`, "O", -52, true); this.spray(g, f.x, f.y - 38, 26, keys, { speed: 2.2 }); } else { float(f, `${e.n}`, e.lost > 0 ? (e.x < 1 ? "w" : "l") : "s", -46); this.spray(g, f.x, f.y - 38, 6 + Math.min(14, e.lost), keys, { speed: 1.4 }); }
        if (e.x > 1 && !this.reduced) this.toastFast("Super effective!");
        return e.x > 1 ? 17 : 10;
      }
      case "fall": { const f = foe(e.uid); f.dying = true; f.gone = 1; s.play("fall"); this.spray(g, f.x, f.y - 36, 44, ["Y", "X", "E", "P"], { speed: 1.6, up: 0.6, g: -0.01, life: 40 }); return 22; }
      case "prick": { const f = foe(e.uid); f.flash = 5; f.tint = "b"; float(f, `${e.n}`, "b", -30); s.play("weak", 1); return 8; }
      case "burned": { const f = foe(e.uid); f.flash = 6; f.tint = "O"; float(f, `${e.n}`, "O", -30); s.play("ember"); this.spray(g, f.x, f.y - 10, 16, ["O", "P", "Q"], { speed: 0.9, up: 1.2, g: -0.02 }); return 14; }
      case "burn": case "chill": case "shock": { const f = foe(e.uid); f.flash = 4; f.tint = { burn: "O", chill: "R", shock: "k" }[e.type]; s.play({ burn: "ember", chill: "glass", shock: "zap" }[e.type]); return 8; }
      case "stun": foe(e.uid).flash = 5; s.play("no"); return 8;
      case "stunned": s.play("talk", -6); return 16;
      case "shrug": this.toastFast("It's too big to fall for that."); s.play("no"); return 14;
      case "block": s.play("shelter"); float(me, `+${e.n}`, "s", -28); return 6;
      case "heal": s.play("heal"); float(me, `+${e.n}`, "b", -28); this.spray(g, me.x, me.y - 8, 10, ["b", "a", "E"], { speed: 0.6, up: 0.8, g: -0.02 }); return 9;
      case "thorns": case "power": s.play("yes"); return 6;
      case "energy": s.play("lit"); return 6;
      case "place": s.play("place"); this.spray(g, me.x + 10, me.y - 20, 20, ["P", "E", "k"], { speed: 1.2 }); return 14;
      case "join": { const a = pal(e.uid); a.leap = 14; s.play("join"); return 14; }
      case "lunge": { const a = pal(e.uid); a.leap = 14; s.play("jump"); return 6; }
      case "act": { const f = foe(e.uid); f.lunge = e.plan.hit ? 16 : 8; return e.plan.hit ? 8 : 5; }
      case "ouch":
        if (e.n > 0) { s.play(e.how ? "ember" : "ouch", Math.min(6, Math.floor(e.n / 4))); m.hurt = 14; m.shake = Math.min(14, 4 + e.n); m.veil = e.n > 9 ? 5 : 3; float(me, `${e.n}`, "G", -28, e.n > 9); this.spray(g, me.x, me.y - 8, 8, ["G", "H", "I"], { speed: 1.3 }); return 15; }
        s.play("blocked"); float(me, "0", "s", -28); return 11;
      case "allyhit": { const a = pal(e.uid); a.hurt = 12; float(a, `${e.n}`, "G", -26); s.play("hit", 0); return 12; }
      case "allyfall": { const a = pal(e.uid); a.dying = true; a.gone = 1; s.play("fall"); return 12; }
      case "foeblock": { const f = foe(e.uid); s.play("shelter"); float(f, `+${e.n}`, "s", -44); return 12; }
      case "foepower": { const f = foe(e.uid); f.flash = 6; f.tint = "G"; s.play("dark"); return 13; }
      case "foethorns": s.play("dark"); return 11;
      case "foeheal": { const f = foe(e.uid); s.play("heal"); float(f, `+${e.n}`, "b", -44); return 12; }
      case "curse": m.veil = 4; s.play({ burn: "ember", chill: "glass", shock: "zap" }[e.what]); this.toastFast(`${e.what[0].toUpperCase()}${e.what.slice(1)} ${e.n} on you.`); return 14;
      case "junk": s.play("no"); this.toastFast(e.n === 1 ? "A bruise goes in your deck." : `${e.n} bruises go in your deck.`); return 16;
      case "call": s.play("call"); this.toastFast(`${FOES[e.id].name} turns up.`); return 18;
      case "turncoat": { const f = foe(e.uid); f.flash = 8; f.tint = TINT[e.to]; s.play("wish"); this.toastFast(`Now he's ${K.TYPES[e.to].name}. Weak to ${K.TYPES[K.beatenBy(e.to)].name}.`); return 16; }
      case "again": m.veil = 10; s.play("won"); this.toastFast("The spare wick catches."); return 40;
      case "won": s.play("fanfare"); return 20;
      case "lost": m.veil = 16; return 30;
      case "end": return 6;
      default: return 0;
    }
  }

  toastFast(text) {
    this.toast(text);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.el.toast.hidden = true; }, 1100);
  }

  /* ---------- input ---------- */

  click(e) {
    const g = this.game;
    const b = e.target.closest("button");
    if (this.lines && !(b && b.closest(".game__tray"))) { this.sayNext(); return; }
    if (!b) {
      if (e.target.closest("[data-game-stage]") && !this.sheetOn && !g.fight && g.place) {
        const r = this.el.stage.getBoundingClientRect();
        const scale = g.view.scale || 3;
        g.tapAt((e.clientX - r.left) / scale, (e.clientY - r.top) / scale);
      }
      return;
    }
    if (b.disabled) return;
    if (b.dataset.act !== undefined && this.acts) {
      // On a phone the first tap shows a card, the second takes it.
      if (this.confirmFirst && this.touch && b.classList.contains("gcard") && !b.classList.contains("is-picked")) {
        this.el.sheetIn.querySelectorAll(".is-picked").forEach((o) => o.classList.remove("is-picked"));
        b.classList.add("is-picked");
        g.sound.play("pick");
        return;
      }
      const fn = this.acts[Number(b.dataset.act)];
      if (fn) fn();
      return;
    }
    if (b.dataset.hand !== undefined) {
      const i = Number(b.dataset.hand);
      if (this.touch && this.picked !== i) { this.select(i); g.sound.play("pick"); return; }
      this.playCard(i);
      return;
    }
    if (b.dataset.foe !== undefined && g.fight) {
      // With a card up, tapping somebody throws it at them.
      const card = g.fight.hand[this.picked];
      if (this.touch && card && K.CARDS[card.id].kind === "attack") { this.playCard(this.picked, b.dataset.foe); return; }
      this.aimAt(b.dataset.foe);
      return;
    }
    if (b === this.el.end) this.endTurn();
    if (b === this.el.bag) this.showBag();
    if (b === this.el.types) this.types();
    if (b === this.el.pebble) g.aimPebble();
  }

  // Arrow keys walk between whatever can be pressed, by where it is.
  move(dir) {
    if (this.game.fight && !this.sheetOn) {
      if (dir === "up" || dir === "down") { this.aimNext(dir === "up" ? -1 : 1); return true; }
      const list = [...this.el.hand.querySelectorAll("[data-hand]"), this.el.end];
      const i = list.indexOf(document.activeElement);
      const to = list[(i + (dir === "right" ? 1 : -1) + list.length) % list.length];
      if (to) { to.focus({ preventScroll: true }); this.game.sound.play("pick"); }
      return true;
    }
    const zone = this.sheetOn ? this.el.sheetIn : null;
    if (!zone) return false;
    const list = [...zone.querySelectorAll("button:not(:disabled)")];
    if (!list.length) return true;
    const from = document.activeElement;
    if (!list.includes(from)) { list[0].focus({ preventScroll: true }); return true; }
    const a = from.getBoundingClientRect();
    const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    let best = null;
    let least = Infinity;
    for (const b of list) {
      if (b === from) continue;
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2 - (a.left + a.width / 2);
      const y = r.top + r.height / 2 - (a.top + a.height / 2);
      const along = x * dx + y * dy;
      const across = Math.abs(x * dy) + Math.abs(y * dx);
      if (along <= 4) continue;
      const cost = along + across * 2.2;
      if (cost < least) { least = cost; best = b; }
    }
    if (best) {
      best.focus({ preventScroll: true });
      best.scrollIntoView({ block: "nearest" });
      this.game.sound.play("pick");
    } else this.el.sheetIn.scrollBy({ top: dy * 60 });
    return true;
  }

  // The act button, wherever you are.
  press() {
    if (this.lines) { this.sayNext(); return; }
    const at = document.activeElement;
    if (this.sheetOn) {
      if (at && at.tagName === "BUTTON" && this.el.sheetIn.contains(at)) at.click();
      return;
    }
    if (this.game.fight) {
      if (at && at.closest("[data-hand]")) this.playCard(Number(at.dataset.hand));
      else if (at === this.el.end) this.endTurn();
      else this.focusHand(0);
      return;
    }
    this.game.act();
  }

  cancel() {
    if (this.lines) { this.sayNext(); return; }
    if (this.sheetOn) { if (this.back) this.back(); }
  }
}
