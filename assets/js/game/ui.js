/*
  Lamplight Below: everything that is made of words.

  Text is ordinary page text over the picture, in the site's own type, so
  it stays sharp, can be read aloud, and can be reached with Tab. Screens
  are built when they are needed and thrown away after.
*/

import { paint, tables } from "./pixels.js?v=g1";
import * as art from "./art.js?v=g1";
import * as K from "./cards.js?v=g1";
import { FLOORS } from "./world.js?v=g1";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KIND = { 0: "in the way", 1: "common", 2: "uncommon", 3: "rare" };

export class UI {
  constructor(game, root) {
    this.game = game;
    this.root = root;
    const q = (name) => root.querySelector(`[data-game-${name}]`);
    this.el = {
      hud: q("hud"), oil: q("oil"), oilFill: q("oil-fill"), wicks: q("wicks"), key: q("key"), map: q("map"), prompt: q("prompt"), toast: q("toast"), banner: q("banner"),
      say: q("say"), sayText: q("say-text"), shade: q("shade"), shadeName: q("shade-name"), plan: q("plan"), gloom: q("gloom"), gloomFill: q("gloom-fill"), states: q("states"), wish: q("wish"),
      sheet: q("sheet"), sheetIn: q("sheet-in"), hand: q("hand"), detail: q("detail"), meet: q("meet"), walk: q("walk"), sparks: q("sparks"), end: q("end"), piles: q("piles"), mine: q("mine"), live: q("live"), bag: q("bag"),
    };
    this.lines = null;
    this.sheetOn = false;
    this.back = null;
    this.picked = -1;
    this.queue = [];
    this.timers = [];
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
    const table = tables({ cloak: this.game.cloak || "cobalt", below: true })[2];
    within.querySelectorAll("canvas[data-icon]").forEach((c) => {
      const [kind, id] = c.dataset.icon.split(":");
      if (kind === "card") paint(c, art.icon(id), table);
      else if (kind === "cloak") paint(c, art.hero.down[0], tables({ cloak: id, below: true })[2]);
      else if (kind === "key") paint(c, art.keyArt, table);
      else if (kind === "shade") paint(c, art.shade(id), table);
    });
  }

  card(c, { cost = true, e = null, attrs = "", price = "" } = {}) {
    const d = K.CARDS[c.id];
    return `<button type="button" class="gcard gcard--${d.rare || 0}${d.rite ? " gcard--rite" : ""}" ${attrs}>
      ${cost ? `<span class="gcard__cost">${K.costOf(c)}</span>` : ""}${d.tool ? `<span class="gcard__tool" title="Also a tool">tool</span>` : ""}
      <canvas data-icon="card:${d.icon}" width="14" height="12" aria-hidden="true"></canvas>
      <span class="gcard__name">${esc(K.nameOf(c))}</span>
      <span class="gcard__text">${esc(K.textOf(c, e))}</span>${d.tool ? `<span class="gcard__use">${esc(K.TOOLS[d.tool].text)}</span>` : ""}${price ? `<span class="gcard__price">${price}</span>` : ""}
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
    this.toastTimer = setTimeout(() => { this.el.toast.hidden = true; }, 2600);
  }

  banner(name, lineText) {
    this.el.banner.innerHTML = `<strong>${esc(name)}</strong><span>${esc(lineText)}</span>`;
    this.el.banner.hidden = false;
    this.speakUp(`${name}. ${lineText}`);
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { this.el.banner.hidden = true; }, 3400);
  }

  /* ---------- talk ---------- */

  say(lines, { then, top = false } = {}) {
    this.lines = { list: lines.filter(Boolean), at: 0, shown: 0, then };
    this.el.say.hidden = false;
    this.el.say.classList.toggle("is-top", top);
    this.sayNext(true);
    this.refresh();
  }

  sayNext(first) {
    const l = this.lines;
    if (!l) return;
    if (!first) {
      const text = l.list[l.at];
      if (l.shown < text.length) { l.shown = text.length; this.sayPaint(); return; }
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
    l.shown = this.reduced ? l.list[l.at].length : 0;
    this.speakUp(l.list[l.at]);
    this.sayPaint();
  }

  sayPaint() {
    const l = this.lines;
    const text = l.list[l.at];
    this.el.sayText.innerHTML = `${esc(text.slice(0, l.shown))}<span class="game__unsaid">${esc(text.slice(l.shown))}</span>`;
    this.el.say.classList.toggle("is-done", l.shown >= text.length);
  }

  // Called every frame.
  step() {
    const l = this.lines;
    if (l && l.shown < l.list[l.at].length && this.game.tick % 2 === 0) {
      l.shown = Math.min(l.list[l.at].length, l.shown + 2);
      if (this.game.tick % 6 === 0) this.game.sound.play("talk", (l.shown * 7) % 5);
      this.sayPaint();
    }
    const o = this.game.mode === "walk" ? this.game.offer() : null;
    const word = o ? o.word : "";
    if (word !== this.word) {
      this.word = word;
      this.el.prompt.hidden = !word;
      this.el.prompt.textContent = word;
    }
    if (this.game.place && this.game.place.kind === "temple" && this.game.tick % 12 === 0) this.map();
  }

  ask(text, options, { title = "", firm = false } = {}) {
    const acts = options.map((o) => () => { this.shut(); o.fn(); });
    this.sheet(`<div class="gask">${title ? `<h3>${esc(title)}</h3>` : ""}<p>${esc(text)}</p>
      <div class="gask__list">${options.map((o, i) => `<button type="button" class="gbtn gbtn--wide" data-act="${i}" ${o.can === false ? "disabled" : ""}><span>${esc(o.label)}</span>${o.note ? `<small>${esc(o.note)}</small>` : ""}</button>`).join("")}</div></div>`,
    firm ? null : acts[acts.length - 1], "is-low");
    this.acts = acts;
    this.speakUp(`${title} ${text}`);
  }

  /* ---------- choosing cards ---------- */

  pick(title, lineText, cards, done) {
    const finish = (c) => { this.shut(); done(c); };
    this.sheet(`<h3>${esc(title)}</h3><p class="gnote">${lineText ? `${esc(lineText)} ` : ""}Take one for your bag, or don't.</p>
      <div class="gcards gcards--pick">${cards.map((c, i) => this.card(c, { attrs: `data-act="${i}"` })).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn" data-act="${cards.length}">leave them</button></p>`, null);
    this.acts = [...cards.map((c) => () => finish(c)), () => finish(null)];
    this.confirmFirst = true;
    this.speakUp(`${title}. ${cards.map((c) => `${K.nameOf(c)}: ${K.textOf(c)}`).join(" ")}`);
  }

  keeps(title, ids, done) {
    this.sheet(`<h3>${esc(title)}</h3><p class="gnote">A keepsake works for the rest of the run.${ids.length > 1 ? " Take one." : ""}</p>
      <div class="gask__list">${ids.map((id, i) => `<button type="button" class="gbtn gbtn--wide gkeep" data-act="${i}"><canvas data-icon="card:${K.KEEPS[id].icon}" width="14" height="12" aria-hidden="true"></canvas><span>${esc(K.KEEPS[id].name)}</span> <small>${esc(K.KEEPS[id].text)}</small></button>`).join("")}</div>`, null);
    this.acts = ids.map((id) => () => { this.shut(); done(id); });
  }

  choose(title, cards, done, { trim = false } = {}) {
    const finish = (c) => { this.shut(); done(c); };
    const list = cards.slice().sort((a, b) => K.CARDS[a.id].name.localeCompare(K.CARDS[b.id].name));
    this.sheet(`<h3>${esc(title)}</h3>${trim ? `<p class="gnote">Shown the way they'd be once trimmed.</p>` : ""}
      <div class="gcards">${list.map((c, i) => this.card(trim ? { ...c, up: true } : c, { attrs: `data-act="${i}"` })).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn" data-act="${list.length}">never mind</button></p>`, () => finish(null));
    this.acts = [...list.map((c) => () => finish(c)), () => finish(null)];
    this.confirmFirst = true;
  }

  shop(lines, stock, sold, buy) {
    const g = this.game;
    const render = () => {
      const money = g.run.wicks;
      const at = (s, i) => {
        const gone = sold.includes(i) || (s.kind === "keep" && g.run.keeps.includes(s.id));
        const off = gone || money < s.cost;
        const price = gone ? "gone" : `${s.cost} wicks`;
        if (s.kind === "card") return this.card(s.c, { attrs: `data-act="${i}" ${off ? "disabled" : ""}`, price });
        const name = s.kind === "keep" ? K.KEEPS[s.id].name : "Take one off my hands";
        const text = s.kind === "keep" ? K.KEEPS[s.id].text : "Remove a card from your bag.";
        const pic = s.kind === "keep" ? K.KEEPS[s.id].icon : "borrow";
        return `<button type="button" class="gcard gcard--keep" data-act="${i}" ${off ? "disabled" : ""}><canvas data-icon="card:${pic}" width="14" height="12" aria-hidden="true"></canvas><span class="gcard__name">${esc(name)}</span><span class="gcard__text">${esc(text)}</span><span class="gcard__price">${price}</span></button>`;
      };
      this.sheet(`<h3>The peddler</h3><p class="gnote">${esc(lines[0])} You have ${money} wicks.</p>
        <div class="gcards">${stock.map(at).join("")}</div>
        <p class="gfoot"><button type="button" class="gbtn" data-act="${stock.length}">done</button></p>`, () => this.shut());
      this.acts = [...stock.map((s, i) => () => { if (buy(i)) render(); }), () => this.shut()];
      this.confirmFirst = true;
    };
    render();
  }

  /* ---------- the bag ---------- */

  bag() {
    const g = this.game;
    if (!g.run || g.busy || (this.open && !this.inBag)) return;
    if (this.inBag) { this.inBag = false; this.shut(); return; }
    const inMeet = !!g.meet;
    const tools = inMeet ? [] : g.tools();
    const deck = g.run.deck.slice().sort((a, b) => K.CARDS[a.id].name.localeCompare(K.CARDS[b.id].name));
    const acts = [];
    const act = (fn) => { acts.push(fn); return acts.length - 1; };
    const toolRows = tools.map(({ card, tool, aside }) => {
      const why = aside ? (g.run.keeps.includes("smallmoon") ? "Spent. Back after a meeting." : "Spent. Back on the next floor.") : g.toolBlocked(tool);
      const n = act(() => { this.inBag = false; this.shut(); g.useTool(card); });
      return `<button type="button" class="gbtn gbtn--wide gkeep" data-act="${n}" ${why ? "disabled" : ""}><canvas data-icon="card:${K.CARDS[card.id].icon}" width="14" height="12" aria-hidden="true"></canvas><span>${esc(K.TOOLS[tool].name)}</span> <small>${esc(why || `Uses ${K.nameOf(card)}. It sits out until the next floor.`)}</small></button>`;
    }).join("");
    this.sheet(`<h3>Your bag</h3>
      ${inMeet ? "" : `<h4>Cards that are also tools</h4>${toolRows ? `<div class="gask__list">${toolRows}</div>` : `<p class="gnote">None yet. Some cards can also hop a gap, shift rubble, or light something out of reach.</p>`}`}
      <h4>Keepsakes</h4>${g.run.keeps.length ? `<ul class="gkeeps">${g.run.keeps.map((id) => `<li><canvas data-icon="card:${K.KEEPS[id].icon}" width="14" height="12" aria-hidden="true"></canvas><span>${esc(K.KEEPS[id].name)}</span> <small>${esc(K.KEEPS[id].text)}</small></li>`).join("")}</ul>` : `<p class="gnote">None yet.</p>`}
      <h4>${deck.length} cards</h4><div class="gcards">${deck.map((c) => this.card(c, { attrs: "disabled data-plain" })).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn" data-first data-act="${act(() => { this.inBag = false; this.shut(); })}">close</button>
      ${inMeet ? "" : `<button type="button" class="gbtn" data-act="${act(() => { this.inBag = false; this.ask("Give up on this run? It won't be kept.", [{ label: "Give up", fn: () => g.giveUp() }, { label: "Stay", fn: () => {} }]); })}">give up this run</button>`}</p>
      <p class="gnote">This run's word is <b>${esc(g.run.seed)}</b>. Anybody who starts with the same word gets the same temple.</p>`, () => { this.inBag = false; this.shut(); });
    this.acts = acts;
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
    const where = saved && (saved.run.where === "over" ? "in the meadow" : `in ${FLOORS[saved.run.where].name.replace("The", "the")}`);
    this.sheet(`<div class="gtitle">
        <h2 class="gtitle__name">Lamplight<br />Below</h2>
        <p>The lamp's gone out. Go and get it back.</p>
        <div class="gask__list">
          ${saved ? `<button type="button" class="gbtn gbtn--wide" data-act="${act(() => { this.shut(); g.sound.play("yes"); g.resume(); })}"><span>Carry on</span> <small>${esc(where)}, ${saved.run.oil} oil left</small></button>` : ""}
          ${word ? `<button type="button" class="gbtn gbtn--wide" data-act="${act(() => this.setup(word))}"><span>Play this temple</span> <small>somebody sent you ${esc(word)}</small></button>` : ""}
          <button type="button" class="gbtn gbtn--wide" data-act="${act(() => this.setup(null))}"><span>${saved ? "Start again" : "Begin"}</span> <small>${past.night > 1 ? `night ${past.night}, a little gloomier` : "a new temple, about half an hour"}</small></button>
          <button type="button" class="gbtn gbtn--wide" data-act="${act(() => this.setup(this.today()))}"><span>Today's temple</span> <small>the same one for everybody, until midnight</small></button>
        </div></div>`, null, "is-title");
    this.acts = acts;
  }

  setup(seed) {
    const g = this.game;
    this.kit = this.kit || { satchel: "bold", cloak: g.cloak };
    const cloaks = { cobalt: "Blue", rust: "Rust", moss: "Moss", plum: "Plum" };
    const acts = [];
    const act = (fn) => { acts.push(fn); return acts.length - 1; };
    const again = () => { const at = document.activeElement && document.activeElement.dataset.act; this.setup(seed); const b = this.el.sheetIn.querySelector(`[data-act="${at}"]`); if (b && !this.touch) b.focus({ preventScroll: true }); };
    this.sheet(`<h3>There's a hook by the gate</h3><p class="gnote">Whose cloak is it? Yours, if it fits.</p>
      <div class="gcloaks">${Object.keys(cloaks).map((id) => `<button type="button" class="gbtn gcloak" aria-pressed="${this.kit.cloak === id}" data-act="${act(() => { this.kit.cloak = id; g.sound.play("pick"); again(); })}"><canvas data-icon="cloak:${id}" width="16" height="20" aria-hidden="true"></canvas><span>${cloaks[id]}</span></button>`).join("")}</div>
      <h3>And three bags under it</h3><p class="gnote">Each has a few cards in already.</p>
      <div class="gask__list">${Object.entries(K.SATCHELS).map(([id, s]) => {
        const count = {};
        for (const c of s.deck) count[c] = (count[c] || 0) + 1;
        const inside = Object.entries(count).map(([c, n]) => `${n > 1 ? `${n} ` : ""}${K.CARDS[c].name}`).join(", ");
        return `<button type="button" class="gbtn gbtn--wide gkeep" aria-pressed="${this.kit.satchel === id}" data-act="${act(() => { this.kit.satchel = id; g.sound.play("pick"); again(); })}"><canvas data-icon="card:${s.icon}" width="14" height="12" aria-hidden="true"></canvas><span>${esc(s.name)}</span> <small>${esc(s.line)} ${esc(inside)}.</small></button>`;
      }).join("")}</div>
      <p class="gfoot"><button type="button" class="gbtn gbtn--go" data-first data-act="${act(() => { this.shut(); g.sound.play("yes"); g.begin({ ...this.kit, seed }); })}">set off</button> <button type="button" class="gbtn" data-act="${act(() => g.title())}">back</button></p>`, () => g.title());
    this.acts = acts;
  }

  ending(won, run, id) {
    const g = this.game;
    const s = run.stats;
    const mins = Math.max(1, Math.round(s.ticks / 3600));
    const link = `${window.location.origin}${window.location.pathname}?run=${encodeURIComponent(run.seed)}`;
    const words = `Lamplight Below: ${won ? "brought the flame home" : `put out by ${K.SHADES[id].name}`} in ${mins} min. ${s.granted} wishes granted, ${s.lit} shades lit. Same temple: ${link}`;
    this.sheet(`<div class="gask"><h3>${won ? "The lamp is lit" : "Out like a light"}</h3>
      <p>${won ? "It'll burn till morning, and then I'm afraid it'll do it again." : `${esc(K.SHADES[id].name)} had the last word. ${esc(K.SHADES[id].note)}`}</p>
      <dl class="gstats"><div><dt>time</dt><dd>${mins} min</dd></div><div><dt>rooms</dt><dd>${s.rooms}</dd></div><div><dt>puzzles</dt><dd>${s.puzzles}</dd></div><div><dt>shades lit</dt><dd>${s.lit}</dd></div><div><dt>wishes granted</dt><dd>${s.granted}</dd></div><div><dt>temple</dt><dd>${esc(run.seed)}</dd></div></dl>
      <div class="gask__list">
        <button type="button" class="gbtn gbtn--wide" data-first data-act="0"><span>Back to the gate</span> <small>${won ? `night ${g.past.night} is a little gloomier` : "different bag this time, perhaps"}</small></button>
        <button type="button" class="gbtn gbtn--wide" data-act="1"><span>Copy it for a friend</span> <small>how you did, and a link to this same temple</small></button>
      </div></div>`, null);
    this.acts = [() => { this.shut(); g.title(); }, () => {
      const done = () => this.toast("Copied.");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(words).then(done, () => this.toast(`The word for this temple is ${run.seed}`));
      else this.toast(`The word for this temple is ${run.seed}`);
    }];
    window.dispatchEvent(new CustomEvent("lamplight-past"));
  }

  /* ---------- the edges of the picture ---------- */

  refresh() {
    const g = this.game;
    const { el } = this;
    const playing = !!g.run && g.mode !== "title";
    this.root.classList.toggle("is-meeting", !!g.meet);
    this.root.classList.toggle("is-titled", g.mode === "title");
    el.hud.hidden = !playing;
    el.meet.hidden = !g.meet;
    el.walk.hidden = !!g.meet;
    el.shade.hidden = !g.meet;
    if (!playing) { el.map.hidden = true; el.mine.innerHTML = ""; return; }
    const oil = g.meet && this.shown ? this.shown.oil : g.run.oil;
    el.oil.textContent = `${oil}/${g.run.maxOil}`;
    el.oilFill.style.width = `${Math.round((oil / g.run.maxOil) * 100)}%`;
    el.hud.classList.toggle("is-low", oil <= g.run.maxOil * 0.3);
    el.wicks.textContent = g.run.wicks;
    el.key.hidden = !(g.place.kind === "temple" && g.place.hasKey && !g.place.unlocked);
    el.map.hidden = g.place.kind !== "temple" || !!g.meet;
    const mine = g.run.keeps.map((id) => `<span class="gmini" title="${esc(`${K.KEEPS[id].name}: ${K.KEEPS[id].text}`)}"><canvas data-icon="card:${K.KEEPS[id].icon}" width="14" height="12" role="img" aria-label="${esc(K.KEEPS[id].name)}"></canvas></span>`).join("");
    if (mine !== this.mineWas) { this.mineWas = mine; el.mine.innerHTML = mine; this.icons(el.mine); }
    el.bag.disabled = false;
    if (g.meet) this.meetPaint();
    if (g.place.kind === "temple") this.map();
  }

  map() {
    const g = this.game;
    const c = this.el.map;
    const p = g.place;
    if (p.kind !== "temple") return;
    const cw = 7;
    const ch = 6;
    c.width = 4 * cw + 1;
    c.height = 3 * ch + 1;
    const x = c.getContext("2d");
    x.clearRect(0, 0, c.width, c.height);
    const blink = (g.tick >> 4) % 2;
    for (const r of p.rooms) {
      const near = Object.values(r.doors).some((id) => p.rooms[id].seen);
      if (!r.seen && !near) continue;
      const px = r.cx * cw + 1;
      const py = r.cy * ch + 1;
      x.fillStyle = r === g.room ? (blink ? "#fff6da" : "#ffd98a") : r.done ? "#ffd98a" : r.seen ? "#8a9ef0" : "#3b4fae";
      x.fillRect(px, py, 5, 4);
      if (r.seen) {
        if (r.doors.e !== undefined) x.fillRect(px + 5, py + 1, 2, 1);
        if (r.doors.s !== undefined) x.fillRect(px + 2, py + 4, 1, 2);
        if (r.doors.w !== undefined) x.fillRect(px - 1, py + 1, 1, 1);
        if (r.doors.n !== undefined) x.fillRect(px + 2, py - 1, 1, 1);
      }
      if (r.id === p.boss) { x.fillStyle = "#15256e"; x.fillRect(px + 1, py + 1, 1, 1); x.fillRect(px + 3, py + 1, 1, 1); x.fillRect(px + 2, py + 2, 1, 1); }
      if (r.type === "hearth" && r.seen) { x.fillStyle = "#a8541c"; x.fillRect(px + 2, py + 1, 1, 2); }
    }
  }

  /* ---------- a meeting ---------- */

  meetStart() {
    const g = this.game;
    this.queue = [];
    this.picked = -1;
    const d = g.duel;
    this.shown = { gloom: d.it.gloom, murk: d.it.murk, ember: 0, oil: g.run.oil, shelter: d.me.shelter, spark: d.me.spark, wish: 0 };
    d.log.length = 0;
    this.over = false;
    this.el.shadeName.textContent = d.def.name;
    this.refresh();
    this.speakUp(`${d.def.name}. ${d.def.want} ${d.wish.rule}`);
    if (!this.touch) this.focusHand(0);
  }

  meetEnd() {
    this.shown = null;
    this.queue = [];
    this.el.hand.innerHTML = "";
    this.refresh();
  }

  get waiting() { return this.queue.length > 0 || this.over || this.game.busy || !this.game.duel || !!this.game.duel.over; }

  meetPaint() {
    const g = this.game;
    const d = g.duel;
    if (!d || !this.shown) return;
    const { el } = this;
    const s = this.shown;
    el.gloom.textContent = `${s.gloom}/${d.it.max}`;
    el.gloomFill.style.width = `${(s.gloom / d.it.max) * 100}%`;
    const settled = !this.queue.length;
    if (settled) {
      el.plan.textContent = d.over ? "…" : d.plan();
      el.plan.title = d.over ? "" : d.planNote();
    }
    const st = [];
    if (s.murk) st.push(["murk", s.murk, "Soaks up that much light until its next turn."]);
    if (s.ember) st.push(["ember", s.ember, "Takes this much gloom at the end of your turn, then cools by one."]);
    if (d.it.dazzle) st.push(["dazzled", d.it.dazzle, "Its dark is a third weaker for this many turns."]);
    if (d.it.gather) st.push(["heavier", `+${d.it.gather}`, "Every dark it throws is this much heavier."]);
    el.states.innerHTML = st.map(([n, v, t]) => `<span class="gstate gstate--${n}" title="${t}">${n} ${v}</span>`).join("");
    el.wish.innerHTML = `<span class="gwish__want">${esc(d.def.want)}</span><span class="gwish__rule">${esc(d.wish.rule)}</span><span class="gwish__pips" aria-label="${s.wish} of ${d.wish.need}">${Array.from({ length: d.wish.need }, (_, i) => `<i class="${i < s.wish ? "is-on" : ""}"></i>`).join("")}</span>`;
    el.sparks.innerHTML = `${Array.from({ length: Math.max(3, s.spark) }, (_, i) => `<i class="${i < s.spark ? "is-on" : ""}"></i>`).join("")}<span class="sr-only">${s.spark} sparks</span>`;
    const mine = [];
    if (s.shelter) mine.push(["shelter", s.shelter]);
    if (d.me.kindle) mine.push(["kindle", d.me.kindle]);
    if (d.me.damp) mine.push(["damp", d.me.damp]);
    el.piles.innerHTML = `${mine.map(([n, v]) => `<span class="gstate gstate--${n}">${n} ${v}</span>`).join("")}<span class="gpile">${d.pile.length} to draw</span>`;
    if (settled) this.handPaint();
  }

  handPaint() {
    const d = this.game.duel;
    const { el } = this;
    const had = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-hand]");
    const at = had ? Number(had.dataset.hand) : -1;
    el.hand.innerHTML = d.hand.map((c, i) => {
      const def = K.CARDS[c.id];
      return `<button type="button" class="ghand gcard--${def.rare || 0}${d.canPlay(c) ? "" : " is-dear"}${i === this.picked ? " is-picked" : ""}" data-hand="${i}" aria-label="${esc(`${K.nameOf(c)}, ${d.costNow(c)} ${d.costNow(c) === 1 ? "spark" : "sparks"}. ${K.textOf(c, d)}`)}"><span class="gcard__cost">${d.costNow(c)}</span><canvas data-icon="card:${def.icon}" width="14" height="12" aria-hidden="true"></canvas><span class="gcard__name">${esc(K.nameOf(c))}</span></button>`;
    }).join("");
    el.hand.style.setProperty("--n", Math.max(5, d.hand.length));
    this.icons(el.hand);
    if (at >= 0 || (!this.touch && document.activeElement === this.root && !this.open)) this.focusHand(Math.min(Math.max(at, 0), d.hand.length - 1));
    if (this.picked >= d.hand.length) this.picked = -1;
    this.detail();
    el.end.disabled = !!d.over;
    el.end.classList.toggle("is-ready", !d.hand.some((c) => d.canPlay(c) && c.id !== "soot"));
  }

  focusHand(i) {
    const b = this.el.hand.querySelector(`[data-hand="${i}"]`);
    if (b) b.focus({ preventScroll: true });
    else this.el.end.focus({ preventScroll: true });
  }

  detail() {
    const d = this.game.duel;
    if (!d) return;
    const c = d.hand[this.picked];
    if (!c) {
      this.el.detail.innerHTML = d.over ? "" : `<span class="muted">${esc(d.def.name)} plans <b>${esc(d.plan())}</b>: ${esc(d.planNote())}.</span>`;
      return;
    }
    const def = K.CARDS[c.id];
    const cost = d.costNow(c);
    this.el.detail.innerHTML = `<b>${esc(K.nameOf(c))}</b> <span class="muted">${cost} ${cost === 1 ? "spark" : "sparks"}, ${def.rite ? "stays all meeting" : KIND[def.rare || 1]}</span><br />${esc(K.textOf(c, d))}${this.touch && d.canPlay(c) ? ` <span class="gdo">Tap again to play.</span>` : ""}`;
  }

  select(i) {
    if (this.picked === i) return;
    this.picked = i;
    this.el.hand.querySelectorAll("[data-hand]").forEach((b) => b.classList.toggle("is-picked", Number(b.dataset.hand) === i));
    this.detail();
  }

  playCard(i) {
    const g = this.game;
    if (this.waiting || this.open) return;
    const c = g.duel.hand[i];
    if (!c) return;
    if (!g.duel.canPlay(c)) { g.sound.play("no"); this.select(i); return; }
    g.duel.play(i);
    this.picked = -1;
    this.drain();
  }

  endTurn() {
    if (this.waiting || this.open) return;
    this.picked = -1;
    this.game.sound.play("pick");
    this.game.duel.finish();
    this.drain();
  }

  drain() {
    const d = this.game.duel;
    this.queue.push(...d.log.splice(0));
    this.hold = 0;
    if (!this.queue.length) this.meetPaint();
  }

  // Play back what the rules did, one thing at a time.
  meetTick() {
    const g = this.game;
    const m = g.meet;
    const d = g.duel;
    if (!m || !d) return;
    const goal = this.shown ? 1 - this.shown.gloom / d.it.max : 0;
    m.filled += Math.max(-0.02, Math.min(0.02, goal - m.filled));
    for (const k of ["shake", "hit", "lunge", "blink", "veil"]) if (m[k] > 0) m[k] -= k === "veil" ? 0.5 : 1;
    if (m.leaving && g.tick % 4 === 0) m.gone = Math.min(16, m.gone + 1);
    m.floats = m.floats.filter((f) => (f.age += 1) < 44);
    if (this.hold > 0) { this.hold -= 1; return; }
    if (!this.queue.length) {
      if (d.over && !this.over) { this.over = true; g.meetingOver(); }
      return;
    }
    const e = this.queue.shift();
    this.shown = { ...this.shown, ...e.now };
    m.shelter = this.shown.shelter;
    m.ember = this.shown.ember;
    m.murk = this.shown.murk;
    this.hold = this.effect(e, m, g);
    if (!this.queue.length) this.refresh();
    else this.meetPaint();
    if (this.el.oil) this.refreshOil();
  }

  refreshOil() {
    const g = this.game;
    const oil = this.shown ? this.shown.oil : g.run.oil;
    this.el.oil.textContent = `${oil}/${g.run.maxOil}`;
    this.el.oilFill.style.width = `${Math.round((oil / g.run.maxOil) * 100)}%`;
    this.el.hud.classList.toggle("is-low", oil <= g.run.maxOil * 0.3);
  }

  effect(e, m, g) {
    const w = g.view.buf.w;
    const h = g.view.buf.h;
    const mid = (h - 16) * 0.66 - 34;
    const at = () => ((m.floats.length * 17) % 40) - 20;
    const slow = this.reduced ? 0.6 : 1;
    const beat = (n) => Math.round(n * slow);
    switch (e.type) {
      case "play": g.sound.play("card", (e.card.uid || "").toString().length); return beat(5);
      case "light": {
        g.sound.play(e.ember ? "ember" : "light", (m.floats.length % 3) * 2);
        m.blink = 7;
        m.floats.push({ text: e.through > 0 ? `-${e.through}` : "0", x: at(), y: mid - 18, age: 0, k: e.through > 0 ? "P" : "Y" });
        for (let i = 0; i < 9 + Math.min(14, e.through); i += 1) {
          const a = i * 0.7 + g.tick;
          g.sparks.push(e.ember
            ? { x: w / 2 + Math.cos(a) * 24, y: mid + 14 + Math.sin(a) * 14, vx: 0, vy: -0.7, life: 26, k: "O" }
            : { x: w / 2 + 8, y: (h - 16) * 0.66 + 30, vx: (Math.cos(a) * 26 - 8) / 14, vy: (mid - ((h - 16) * 0.66 + 30) + Math.sin(a) * 18) / 14, life: 14 + (i % 5), k: i % 3 ? "P" : "E", big: i % 4 === 0 });
        }
        return beat(12);
      }
      case "ember": g.sound.play("ember"); return beat(9);
      case "shelter": g.sound.play("shelter"); m.floats.push({ text: `+${e.n}`, x: 24, y: h - 42, age: 0, k: "7" }); return beat(8);
      case "oil": g.sound.play("shelter"); m.floats.push({ text: `+${e.n}`, x: -24, y: h - 42, age: 0, k: "k" }); return beat(10);
      case "dark": {
        m.lunge = 14;
        m.veil = 7;
        if (e.through > 0) { g.sound.play("dark"); m.shake = 12; m.hit = 16; m.floats.push({ text: `-${e.through}`, x: -24, y: h - 42, age: 0, k: "G" }); }
        else { g.sound.play("blocked"); m.floats.push({ text: "0", x: -24, y: h - 42, age: 0, k: "7" }); }
        return beat(26);
      }
      case "wish":
        g.sound.play("wish");
        for (let i = 0; i < 14; i += 1) g.sparks.push({ x: w / 2 - 30 + i * 4.4, y: mid + 26, vx: 0, vy: -0.5 - (i % 3) * 0.2, life: 40, k: i % 2 ? "R" : "E" });
        return beat(20);
      case "soot": g.sound.play("no"); return beat(16);
      case "gather": g.sound.play("dark"); m.lunge = 14; return beat(20);
      case "damp": g.sound.play("no"); m.veil = 9; return beat(20);
      case "murk": g.sound.play("push"); return beat(20);
      case "rest": return beat(12);
      case "lit":
        g.sound.play("lit");
        m.leaving = true;
        for (let i = 0; i < 70; i += 1) g.sparks.push({ x: w / 2 + Math.cos(i * 2.4) * (i % 34), y: mid + Math.sin(i * 2.4) * (i % 30), vx: Math.cos(i * 2.4) * 0.6, vy: Math.sin(i * 2.4) * 0.5 - 0.4, life: 46 + (i % 26), k: i % 4 ? "P" : "E", big: i % 6 === 0 });
        return beat(30);
      case "granted":
        g.sound.play("granted");
        m.leaving = true;
        for (let i = 0; i < 60; i += 1) g.sparks.push({ x: w / 2 - 32 + (i * 7.3) % 64, y: mid + 34 - ((i * 5) % 50), vx: Math.sin(i) * 0.15, vy: -0.35 - (i % 5) * 0.09, life: 70 + (i % 30), k: ["R", "E", "I", "P"][i % 4] });
        this.toast("Its wish is granted.");
        return beat(40);
      case "out": m.veil = 16; return beat(30);
      default: return 0;
    }
  }

  /* ---------- input ---------- */

  click(e) {
    const b = e.target.closest("button");
    if (!b) {
      if (this.lines) this.sayNext();
      else if (e.target.closest("[data-game-stage]") && !this.sheetOn && !this.game.meet) this.game.act();
      return;
    }
    if (b.disabled) return;
    if (b.dataset.act !== undefined && this.acts) {
      // On a phone the first tap shows a card, the second takes it.
      if (this.confirmFirst && this.touch && b.classList.contains("gcard") && !b.classList.contains("is-picked")) {
        this.el.sheetIn.querySelectorAll(".is-picked").forEach((o) => o.classList.remove("is-picked"));
        b.classList.add("is-picked");
        this.game.sound.play("pick");
        return;
      }
      const fn = this.acts[Number(b.dataset.act)];
      if (fn) fn();
      return;
    }
    if (this.lines) { this.sayNext(); return; }
    if (b.dataset.hand !== undefined) {
      const i = Number(b.dataset.hand);
      if (this.touch && this.picked !== i) { this.select(i); this.game.sound.play("pick"); return; }
      this.playCard(i);
      return;
    }
    if (b === this.el.end) this.endTurn();
    if (b === this.el.bag) this.bag();
  }

  // Arrow keys walk between whatever can be pressed, by where it is.
  move(dir) {
    const zone = this.sheetOn ? this.el.sheetIn : this.game.meet ? this.el.meet : null;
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
      if (this.sheetOn) best.scrollIntoView({ block: "nearest" });
      this.game.sound.play("pick");
    } else if (this.sheetOn) this.el.sheetIn.scrollBy({ top: dy * 60 });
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
    if (this.game.meet) {
      if (at && at.closest("[data-hand]")) this.playCard(Number(at.dataset.hand));
      else if (at === this.el.end) this.endTurn();
      else this.focusHand(0);
      return;
    }
    this.game.act();
  }

  cancel() {
    if (this.lines) { this.sayNext(); return; }
    if (this.sheetOn) { if (this.back) this.back(); return; }
    if (this.game.meet) this.endTurn();
  }
}
