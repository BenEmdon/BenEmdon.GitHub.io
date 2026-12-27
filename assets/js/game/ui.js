/*
  The Long Road to Dawnspire: everything on the map that's made of words.

  Whoever's talking, the little label for what's in front of you, a
  letter, a map, and the screens before and after a run. Text is ordinary
  page text over the picture, so it stays sharp and can be read aloud.
  The fights and everything about cards draw themselves (fights.js).
*/

import { closeup, paint } from "./bust.js?v=k3";
import * as V from "./voice.js?v=k3";
import { VERSION } from "./version.js?v=k3";
import { Look } from "./look.js?v=k3";
import * as S from "./story.js?v=k3";
import * as F from "./fights.js?v=k3";
import { PLACES, HOUR_WORD, ODD } from "./road.js?v=k3";
import { T } from "./castle.js?v=k3";
import * as Log from "./log.js?v=k3";

const Fights = F.Fights || F.default || F;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const NECKS = [["#d9594c", "Rust"], ["#d4a24c", "Mustard"], ["#567a48", "Moss"], ["#587aa8", "Harbour"], ["#7c6290", "Plum"], ["#d8a0a0", "Rose"]];

export class UI {
  constructor(game, root) {
    this.game = game;
    this.root = root;
    const q = (n) => root.querySelector(`[data-${n}]`);
    this.el = Object.fromEntries(["stage", "canvas", "hud", "hp", "hpfill", "coins", "tags", "banner", "toast", "flash", "prompt", "words", "bar", "sheet", "sheetin", "live", "deck", "map", "torch", "sound", "titled"].map((n) => [n, q(n)]));
    this.sheetOn = false;
    this.back = null;
    this.speech = null;
    this.scale = 1;
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.touch = window.matchMedia("(pointer: coarse)").matches;
    root.addEventListener("pointerdown", (e) => { const g = this.game; if (g && g.cut && g.cut.panels && !this.el.stage.contains(e.target) && !e.target.closest("button")) g.turnOver(); }); // the strip under the stage
    root.addEventListener("pointerdown", (e) => { this.touch = e.pointerType !== "mouse"; }, true);
    const on = (el, fn) => el.addEventListener("click", (e) => { e.stopPropagation(); fn(); this.root.focus({ preventScroll: true }); });
    on(this.el.deck, () => this.showBag());
    on(this.el.map, () => this.showMap());
    on(this.el.torch, () => game.flipTorch());
    on(this.el.prompt, () => game.act());
    // The moment you touch it, not when you let go: by then you've walked on and the ground's moved.
    this.el.stage.addEventListener("pointerdown", (e) => {
      if (this.sheetOn || e.button > 0 || !e.isPrimary || e.target.closest("button, a")) return;
      // On the words: on to the next.
      if (this.speech && e.target.closest("[data-toast]")) { if (game.tick - this.speech.from > 20) this.nextLine(); return; }
      const r = this.el.canvas.getBoundingClientRect();
      game.tapAt((e.clientX - r.left) / this.scale, (e.clientY - r.top) / this.scale);
    });
    this.el.sheet.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && this.acts && !b.disabled) { const f = this.acts[Number(b.dataset.act)]; if (f) f(b); } else if (e.target === this.el.sheet && this.back) this.back(); });
  }

  get reduced() { return this.motion.matches; }
  get open() { return this.sheetOn; }
  get talking() { return !!this.speech && !this.speech.short; }

  speakUp(text) { this.el.live.textContent = text; }

  /* ---------- sheets ---------- */

  sheet(html, back = null, cls = "") {
    this.el.sheetin.innerHTML = html;
    this.el.sheet.className = `dw-sheet ${cls}`;
    this.el.sheet.hidden = false;
    this.sheetOn = true;
    this.back = back;
    this.el.sheetin.scrollTop = 0;
    this.pictures();
    const first = this.el.sheetin.querySelector("[data-first]") || this.el.sheetin.querySelector("button:not(:disabled)");
    if (first) first.focus({ preventScroll: true });
    this.refresh();
  }

  shut() {
    this.el.sheet.hidden = true;
    this.el.sheetin.innerHTML = "";
    this.sheetOn = false;
    this.back = null;
    this.acts = null;
    this.root.classList.remove("is-titled");
    this.root.focus({ preventScroll: true });
    this.refresh();
  }

  // Little drawings inside a sheet: <canvas data-look="map/pip" data-x="3">
  pictures() {
    this.el.sheetin.querySelectorAll("canvas[data-look]").forEach((c) => {
      const x = c.getContext("2d");
      const big = c.dataset.look.startsWith("fight/");
      // Head to toe where there's room. On a short phone, head to knee.
      const room = Math.floor(this.el.sheetin.parentElement.clientHeight / (this.scale || 2)) - (c.closest(".kit.is-tall") ? 250 : 78);
      [c.width, c.height] = big ? [104, Math.max(110, Math.min(166, room))] : [34, 44];
      const put = () => Look.draw(x, c.dataset.look, c.width >> 1, big ? 162 : c.height - 4, { flip: "flip" in c.dataset, dir: c.dataset.dir || "down", neck: c.dataset.neck, act: big ? "idle" : "stand", t: 0 });
      if (big) Look.want([c.dataset.look]).then(put); else put();
      // One of its dots to one of everybody else's.
      c.style.width = `calc(var(--d) * ${c.width})`;
      c.style.height = `calc(var(--d) * ${c.height})`;
    });
    // Pip can't draw, but he tries.
    this.el.sheetin.querySelectorAll("canvas[data-him]").forEach((c) => {
      const x = c.getContext("2d");
      x.fillStyle = "#57406e";
      ["........##.............", ".......#.#.............", "........#..............", "......#######..........", "....##.......##........", "...#...........#.......", "..#...#....#....#......", "..#..............#.####", ".#................#....", ".#....######......#....", ".#................#....", "#..................#...", "###################....", "....#.........#........", "....##........##......."].forEach((r, y) => [...r].forEach((k, i) => { if (k === "#") x.fillRect(i, y, 1, 1); }));
    });
  }

  // Everything off the picture, while somebody else has it.
  quietly(on = false) { this.root.classList.toggle("is-quiet", !!on); this.el.words.hidden = true; }

  /* ---------- words ---------- */

  // One voice at a time, and always in the same place: along the bottom of the
  // picture. Somebody talking comes first. Anything else waits its turn.
  hushAll() { this.speech = null; this.later = []; this.unsay(); this.el.banner.hidden = true; clearTimeout(this.bannerTimer); }

  unsay() { this.el.toast.hidden = true; this.face = null; this.toasting = false; clearTimeout(this.toastTimer); }

  // Is anybody using the one place there is for words?
  get saying() { return !!this.speech || this.toasting || !this.el.banner.hidden; }

  words(text, who = "", o = null) {
    this.el.toast.innerHTML = `${who ? `<b>${esc(who)}</b>` : ""}${esc(text)}`;
    this.el.toast.classList.toggle("is-said", !!who);
    this.el.toast.classList.toggle("is-me", !!(o && o.me));
    // Whoever it is, close up, stood behind the words.
    const same = this.face && this.face.o === o;
    this.face = o && !same ? { o, c: closeup(o) } : same ? this.face : null;
    if (this.face && this.face.c) { this.face.long = text.length * 48; this.face.from = performance.now(); this.el.toast.prepend(this.face.c); }
    this.el.toast.classList.toggle("has-face", !!(this.face && this.face.c));
    this.el.toast.hidden = false;
    this.speakUp(who ? `${who}: ${text}` : text);
  }

  toast(text) {
    if (!text) return;
    if (this.speech || !this.el.banner.hidden) { this.later = [...(this.later || []).filter((t) => t !== text), text].slice(-2); return; }
    this.words(text);
    this.toasting = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.unsay(); this.nextUp(); }, Math.max(2200, text.length * 62));
  }

  // Whatever's been waiting for a quiet moment.
  nextUp() { if (this.later && this.later.length && !this.saying) this.toast(this.later.shift()); }

  // line is one line or a few. A chapter's stays up longer.
  banner(name, line = "", chapter = false) {
    if (Array.isArray(line)) { const [over, ...rest] = line; line = rest.join(" "); this.over1 = over; } else this.over1 = "";
    this.unsay();
    this.el.banner.classList.toggle("is-chapter", chapter);
    this.el.banner.innerHTML = `${this.over1 ? `<em>${esc(this.over1)}</em>` : ""}<strong>${esc(name)}</strong>${line ? `<span>${esc(line)}</span>` : ""}${this.along ? this.roadBar() : ""}`;
    this.along = false;
    this.el.banner.hidden = false;
    this.speakUp(`${name}. ${line}`);
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { this.el.banner.hidden = true; this.nextUp(); }, chapter ? 4600 : line ? 3200 : 1700);
  }

  // How far along the road you are: a dot for every stop, a gap for every
  // chapter, a square for a temple, a little fire for a camp, and the tower.
  roadBar() {
    const { road, stop } = this.game;
    const n = road.rows.length;
    const kind = (o) => (o.type === "lair" ? " is-boss" : o.type === "town" ? " is-camp" : o.temple ? " is-temple" : "");
    return `<i class="dw-road" role="img" aria-label="${stop.row} of ${n - 1} stops along the road">${road.rows.map(([o], i) => `${i && o.chapter === 6 && road.rows[i - 1][0].chapter === 5 ? "<em></em>" : ""}<b class="${i < stop.row ? "is-done" : i === stop.row ? "is-here" : ""}${kind(o)}${i && o.chapter !== road.rows[i - 1][0].chapter ? " is-new" : ""}"></b>`).join("")}</i>`;
  }

  flash(text) {
    if (!text) return;
    this.el.flash.textContent = text;
    this.el.flash.hidden = false;
    this.speakUp(text);
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => { this.el.flash.hidden = true; }, 900);
  }

  /* ---------- people talking ---------- */

  // [[who, words], ...], one after another, while you carry on walking.
  talk(said, { short = false } = {}) {
    if (!said.length) return;
    // Two rows at a time. Anything longer waits for the next one, at the end of a sentence.
    const list = said.flatMap(([o, text]) => {
      const out = [""];
      for (const bit of text.match(/[^.!?]+[.!?]+["']?\s*|.+$/g) || [text]) { const n = out.length - 1; if (out[n] && (out[n] + bit).trim().length > 72) out.push(bit); else out[n] += bit; }
      return out.map((t) => [o, t.trim()]);
    });
    this.unsay();
    this.el.banner.hidden = true;
    this.speech = { list, at: -1, until: 0, short, from: this.game.tick };
    this.nextLine();
  }

  nextLine() {
    const s = this.speech;
    if (!s) return;
    s.at += 1;
    if (s.at >= s.list.length) { this.speech = null; this.unsay(); this.nextUp(); return; }
    const [o, text] = s.list[s.at];
    this.words(text, this.called(o), o);
    o.said = this.game.tick; // a little hop, so you can see who it was
    s.until = this.game.tick + Math.max(s.short ? 80 : 110, 50 + text.length * 3.4);
    const VOICES = { pip: 11, queen: 6, baker: 3, guard: -6, smith: -7, landlord: -11, captain: -8, harbourmaster: -5, owl: 8, "old-knight": -8, witch: 4, "hero-her": 5, "hero-him": -2 };
    this.game.noise("talk", VOICES[o.who || o.lead] || (text.length % 5));
  }

  called(o) { return o.called || S.NAMES[o.who] || S.NAMES[o.lead] || (o.cargo ? S.NAMES["sand-merchant"] : ""); }

  // Called every frame.
  step() {
    const g = this.game;
    if (this.speech && g.tick >= this.speech.until && !this.open) this.nextLine();
    if (this.face && this.face.c && g.tick % 6 === 0) { const t = performance.now() - this.face.from; paint(this.face.c, this.face.o, { t, talking: t < this.face.long }); }
    const o = g.offer();
    const word = o ? o.word : "";
    if (word !== this.word) { this.word = word; this.el.prompt.hidden = !word; this.el.prompt.textContent = word; }
    this.signs();
    if (g.cut) {
      const page = g.cut.panels;
      const w = page ? null : g.cut.words;
      if (page && this.said !== g.cut.panel && g.cut.age > 6) {
        this.said = g.cut.panel;
        const { words, says: s } = page[g.cut.panel - 1], says = s && s[0] === "me" ? [V.me(g.run || g.past).who, V.line(g.run || g.past, s[1])[1]] : s;
        this.el.words.hidden = !words && !says;
        this.el.words.innerHTML = words ? `<span>${esc(words)}</span>` : says ? `<b>${esc(S.NAMES[says[0]] || "")}</b><span>${esc(says[1])}</span>` : "";
        if (words || says) this.speakUp(words || says[1]);
      }
      const each = w && w.length > 2 ? 116 : 90;
      const n = w ? Math.min(w.length, Math.floor((g.cut.age - 40) / each) + 1) : 0;
      if (!page && n !== this.said) { this.said = n; this.el.words.hidden = n < 1; if (n > 0) { this.el.words.innerHTML = w.slice(w.length > 2 ? n - 1 : 0, n).map((t) => `<span>${esc(t)}</span>`).join(""); this.speakUp(w[n - 1]); } }
    } else { this.said = -1; if (!this.el.words.hidden) this.el.words.hidden = true; if (!this.el.titled.hidden) this.el.titled.hidden = true; }
  }

  // What's through each way out, when there's more than one.
  signs() {
    const g = this.game;
    const p = g.place;
    const show = g.mode === "walk" && !g.cut && !this.open && p && p.exits.length > 1 && !p.chimes && g.hero.y < 9 && g.fade === 0 && !g.slide && !this.saying;
    const key = show ? p.id : "";
    if (key !== this.signed) {
      this.signed = key;
      this.el.tags.innerHTML = show ? p.exits.map((e) => `<div class="dw-tag k-tag k-glass"><b>${esc(e.to.name)}</b>${e.to.prize === "chest" ? "<small>a chest, fewer cards</small>" : e.to.prize === "crowd" ? "<small>more of them, better cards</small>" : ""}</div>`).join("") : "";
    }
    if (!show) return;
    const W = this.wide || this.el.stage.clientWidth;
    [...this.el.tags.children].forEach((el, i) => {
      const e = p.exits[i];
      const x = (e.x * T + 8 - g.cam.x) * this.scale;
      const y = (e.y * T - 6 - g.cam.y) * this.scale - el.offsetHeight;
      const half = W / 2 - 8;
      el.style.maxWidth = `${half}px`;
      const left = i ? Math.max(W / 2 + 4, Math.min(W - el.offsetWidth - 6, x - el.offsetWidth / 2)) : Math.max(6, Math.min(W / 2 - el.offsetWidth - 4, x - el.offsetWidth / 2));
      el.style.transform = `translate(${Math.round(left)}px, ${Math.round(Math.max(40, y))}px)`;
    });
  }

  refresh() {
    const g = this.game;
    const r = g.run;
    const on = !!r && g.mode !== "title";
    this.el.hud.hidden = !on;
    this.el.bar.hidden = !on;
    if (!on) return;
    this.el.hp.textContent = `${r.hp}/${r.max}`;
    this.el.hpfill.style.width = `${Math.round((r.hp / r.max) * 100)}%`;
    const low = r.hp <= r.max / 3;
    this.el.hpfill.parentNode.classList.toggle("k-coral", low);
    this.el.hpfill.parentNode.classList.toggle("k-mint", !low);
    this.el.coins.textContent = r.coins;
    const packed = !!g.w.flags.bag;
    this.el.deck.hidden = !packed;
    this.el.map.hidden = !g.w.flags.map;
    this.el.torch.hidden = !r.torch || !g.place || !g.dim();
    this.el.torch.setAttribute("aria-pressed", String(!!r.torchUp));
    this.el.torch.classList.toggle("lf-btn--go", !!r.torchUp);
    this.el.torch.textContent = r.torchUp ? "hide lantern" : "light lantern";
    this.el.torch.setAttribute("aria-label", r.torchUp ? "put the lantern away" : "take the lantern out");
  }

  /* ---------- small screens ---------- */

  ask(text, options) {
    this.sheet(`<p class="dw-big">${esc(text)}</p><div class="dw-list">${options.map((o, i) => `<button type="button" class="lf-btn" data-act="${i}" ${o.can === false ? "disabled" : ""}>${esc(o.label)}</button>`).join("")}</div>`, () => this.shut(), "is-low");
    this.acts = options.map((o) => () => { this.shut(); o.fn(); });
    this.speakUp(text);
  }

  // Folded paper. Tap and it's gone.
  letter(lines, done, { small = false, note = "" } = {}) {
    const out = () => { this.shut(); if (done) done(); };
    this.sheet(`<button type="button" class="dw-letter k-box k-cream${small ? " is-small" : ""}" data-act="0" data-first>${lines.map((l) => `<span>${esc(l)}</span>`).join("")}${note ? `<small>${esc(note)}</small>` : ""}</button>`, out, "is-paper");
    this.acts = [out];
    this.speakUp(lines.join(" "));
  }

  async showBag() {
    const g = this.game;
    if (this.open || g.mode !== "walk" || g.busy || !g.w.flags.bag) return;
    await g.away(() => Fights.bag(g.run));
  }

  // The road, except for the bits he made up. After the torch, his
  // scribble's somewhere else every time you look.
  showMap() {
    const g = this.game;
    if (this.open || g.mode !== "walk" || g.busy || !g.w.flags.map) return;
    const all = g.run.road.steps;
    const at = g.stop.step;
    if (g.run.torch) g.w.map = Math.min(all.length - 1, (g.w.map || 0) + 1);
    const him = all.length - 1 - (g.w.map || 0);
    const rows = all.slice().reverse().map((s, i) => {
      const n = all.length - 1 - i;
      const known = n <= at + 1 || n === all.length - 1;
      return `<li class="${n === at ? "is-here" : n < at ? "is-done" : ""}"><i class="dw-dot dw-dot--${s.area}"></i><b>${known ? esc(PLACES[s.area].name) : "?"}</b>${n === at ? "<em>you</em>" : ""}${g.run.lamps.includes(s.area) ? '<em class="is-lit">lit</em>' : ""}${n === him && n !== at ? `<canvas class="dw-him" width="23" height="15" data-him aria-label="a scribble"></canvas>` : ""}</li>`;
    }).join("");
    this.sheet(`<div class="dw-map k-box k-cream"><h2>The road</h2><ol>${rows}</ol><p>${esc(HOUR_WORD[g.stop.hour] ? `It's ${HOUR_WORD[g.stop.hour]}. ` : "")}${esc(g.road.odd ? `${ODD[g.road.odd].name}. ${ODD[g.road.odd].line}` : "")}</p><button type="button" class="lf-btn lf-btn--sm" data-act="0" data-first>fold it up</button></div>`, () => this.shut(), "is-paper");
    this.acts = [() => this.shut()];
    g.noise("rustle");
  }

  // Escape, on a computer. The game waits while it's up.
  showMenu(flip, quiet) {
    const g = this.game;
    if (this.open || g.mode !== "walk" || g.busy || this.talking || g.cut) return;
    const f = g.w.flags;
    const rows = [["Carry on", () => this.shut()], f.map && ["Map", () => { this.shut(); this.showMap(); }], f.bag && ["Deck", () => { this.shut(); this.showBag(); }], [quiet() ? "Sound on" : "Sound off", () => { flip(); this.shut(); }], ["Copy log", () => { this.shut(); Log.open(); }], ["Add a note", () => { this.shut(); const s = Log.open({ now: false }); s.querySelector("input").focus(); }], ["Stop for today", () => { g.save(); g.title(); }]].filter(Boolean);
    this.sheet(`<h2>A breather</h2><div class="dw-list">${rows.map(([l], i) => `<button type="button" class="lf-btn ${i ? "" : "lf-btn--go"}" data-act="${i}" ${i ? "" : "data-first"}>${l}</button>`).join("")}</div>`, () => this.shut());
    this.acts = rows.map((r) => r[1]);
  }

  /* ---------- before a run ---------- */

  title(past, saved) {
    this.root.classList.add("is-titled");
    const first = !past.tries;
    this.sheet(`<h1 class="sr-only">The Long Road to Dawnspire</h1>
      <div class="dw-list">${saved ? `<button type="button" class="lf-btn lf-btn--go" data-act="0" data-first>Carry on <small>${esc(PLACES[(saved.run.road.steps[saved.run.step] || {}).area || "wick"].name)}, ${saved.run.hp} HP</small></button>` : ""}<button type="button" class="lf-btn ${saved ? "" : "lf-btn--go"}" data-act="1" ${saved ? "" : "data-first"}>${first ? "Set off" : "New run"}</button></div>
      <a class="dw-home" href="./">&larr; the rest of the site</a>`, null, "is-title");
    this.root.querySelector("[data-version]").textContent = `v${VERSION}`;
    this.root.classList.add("is-titled");
    this.acts = [() => { this.game.noise("yes"); this.game.resume(); }, () => { this.game.noise("yes"); this.who(past); }];
  }

  who(past, pick = { who: past.who || "her", neck: past.neck || NECKS[0][0], mode: "normal" }) {
    const seed = new URLSearchParams(window.location.search).get("seed") || "";
    const word = this.seedWord ?? seed;
    const draw = () => {
      this.sheet(`<h2>Who's going?</h2>
        <div class="dw-pair" role="radiogroup" aria-label="Him or her">${["her", "him"].map((w, i) => `<button type="button" role="radio" aria-checked="${pick.who === w}" class="dw-who k-box k-${pick.who === w ? "sun" : "night"}" data-act="${i}"><canvas data-look="fight/hero-${w}"${i ? "" : " data-flip"} data-neck="${pick.neck}"></canvas><b>${w === "her" ? "Her" : "Him"}</b></button>`).join("")}</div>
        <div class="dw-necks" role="radiogroup" aria-label="Neckerchief">${NECKS.map(([c, n], i) => `<button type="button" role="radio" aria-checked="${pick.neck === c}" aria-label="${n}" title="${n}" class="${pick.neck === c ? "is-on" : ""}" style="--c:${i ? c : "#b44a40"}" data-act="${i + 2}"></button>`).join("")}</div>
        <p class="dw-level">Level <b>${past.level}</b>${past.level > 1 ? ` <button type="button" class="dw-again" data-act="11">${this.sure ? "Sure? Tap again" : "Start from level 1"}</button>` : ""}</p>
        <label class="dw-seed"><span>Same road as a friend? Type their word.</span><input type="text" maxlength="22" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="or leave it" value="${esc(this.seedWord ?? word)}" data-seed /></label>
        <div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-act="10" data-first>Choose a bag</button></div>
        <p class="dw-level"><button type="button" class="dw-again" data-act="9" aria-pressed="${pick.mode === "story"}">${pick.mode === "story" ? "Story mode is on: they have half the HP, and you can't stay down" : "Just looking round? Story mode"}</button></p>`, null, "is-who");
      const input = this.el.sheetin.querySelector("[data-seed]");
      input.addEventListener("input", () => { this.seedWord = input.value; });
      const again = (more) => () => { Object.assign(pick, more); this.game.noise("pick"); const n = [...this.el.sheetin.querySelectorAll("[data-act]")].indexOf(document.activeElement); draw(); const b = this.el.sheetin.querySelectorAll("[data-act]")[n]; if (b) b.focus({ preventScroll: true }); };
      this.acts = [again({ who: "her" }), again({ who: "him" }), ...NECKS.map(([c]) => again({ neck: c })), null, again({ mode: pick.mode === "story" ? "normal" : "story" }), () => { const s = input.value.replace(/[^a-z0-9 -]/gi, "").trim(); this.seedWord = undefined; this.game.noise("yes"); this.sure = false; this.game.begin({ ...pick, seed: s }); }, () => { if (this.sure) { this.game.startOver(); this.sure = false; } else this.sure = true; this.game.noise("tap"); draw(); }];
    };
    draw();
  }

  /* ---------- after one ---------- */

  over(o) {
    const lost = o.end === "lost", at = o.wake.indexOf(". ") + 1, bed = o.wake.slice(0, at), round = o.wake.slice(at + 1); // where you woke up, and then what's odd about it
    const E = S.ENDS[o.end] || S.STRETCH, mine = o.mine;
    const s = o.stats;
    const mins = Math.max(1, Math.round(s.ticks / 3600));
    const link = `${window.location.origin}${window.location.pathname}?seed=${encodeURIComponent(o.word)}`;
    const rows = [...(lost && o.fell && o.fell.length ? [["What got you", o.fell.map((id) => F.nameOf(id)).join(" and ")]] : []), ["Got as far as", lost ? `${o.chapter ? `${o.chapter}, ` : ""}${o.where}` : o.area], ["Fights", s.fights || 0], ["Times seen", s.seen || 0], ["Fires lit", o.lamps || 0], ["People helped", s.met || 0], ["Minutes", mins || 0]];
    this.sheet(`<div class="dw-woke"><h2>${lost ? esc(bed) : E.name}</h2>${(lost ? [round] : E.lines).filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      ${mine ? `<div class="dw-mine"><p><b>You</b>${esc(mine[1])}</p></div>` : ""}${F.levelBar(o.won)}
      <dl class="dw-stats">${rows.map(([k, v]) => `<div class="k-box k-night${typeof v === "string" ? " is-words" : ""}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p class="dw-hint">This road's word is <b>${esc(o.word)}</b>.${o.odd ? ` ${esc(o.odd)}` : ""}</p>
      <div class="lf-foot"><button type="button" class="lf-btn lf-btn--go" data-act="0" data-first>${lost ? "Try again" : "New run"}</button><button type="button" class="lf-btn" data-act="1">Same road again</button><button type="button" class="lf-btn lf-btn--sm" data-act="2">Copy a link</button><button type="button" class="lf-btn lf-btn--sm" data-act="3">Copy log</button><button type="button" class="lf-btn lf-btn--sm" data-act="4">Title</button></div>`, null, mine ? "is-over has-mine" : "is-over");
    const g = this.game;
    // One tap and you're choosing a bag again.
    this.acts = [() => { this.shut(); g.begin({ who: g.past.who, neck: g.past.neck, mode: o.mode, seed: "" }); }, () => { this.shut(); g.begin({ who: g.past.who, neck: g.past.neck, mode: o.mode, seed: o.word }); }, (b) => { const said = () => { b.textContent = "Copied"; }; if (navigator.clipboard) navigator.clipboard.writeText(link).then(said, () => { b.textContent = link; }); else b.textContent = link; }, () => Log.open(), () => { this.shut(); g.title(); }];
    if (mine) { const c = V.face(mine[0], mine[1]); if (c) this.el.sheetin.querySelector(".dw-mine").prepend(c); }
    F.fillBar(this.el.sheetin, o.won);
    this.speakUp(lost ? o.wake : E.name);
  }
}
