/*
  The Long Road to Dawnspire: the game itself.

  Walking, being seen, talking, wells, tides, lamps, and the run that
  ties it together. What a room is comes from road.js, what the rules of
  standing in it are from castle.js, the picture from mapview.js, the
  words from story.js, the screens from ui.js and the fights from
  fights.js. This file is the part that knows what's going on.

  A run comes from its seed. A save is the seed plus what you did about
  it, kept in this browser and nowhere else.
*/

import { dense, MAP } from "./dense.js?v=k3";
import { ready as fetchMoment } from "./comic.js?v=k3";
import { Look } from "./look.js?v=k3";
import * as E from "./events.js?v=k3";
import { TOUCH, nameAt, chance } from "./touch.js?v=k3";
import * as C from "./castle.js?v=k3";
import { TOP, codeOf, readCode } from "./later.js?v=k3";
import * as Levels from "./levels.js?v=k3";
import * as Road from "./road.js?v=k3";
import { FOES } from "./foes.js?v=k3";
import * as Run from "./run.js?v=k3";
import * as F from "./fights.js?v=k3";
import * as Log from "./log.js?v=k3";
import { MapView } from "./mapview.js?v=k3";
import { CUTS, TITLE } from "./cuts.js?v=k3";
import { STAGE } from "./backs.js?v=k3";
import { UI } from "./ui.js?v=k3";
import * as S from "./story.js?v=k3";
import * as V from "./voice.js?v=k3";

const Fights = F.Fights || F.default || F;
const { T, FACE } = C;
const SAVE = "dawnspire-run";
const PAST = "dawnspire-past";
const VERSION = 8;
const WALK = 11; // frames to a tile
const RUN = 7;
const OIL = 35;
const SWIM = 6;

const read = (key, other) => { try { return JSON.parse(localStorage.getItem(key)) || other; } catch { return other; } };
const write = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private windows: this visit only */ } };
// The ways through that are worth seeing early.
const LOVELY = { arches: 3, shore: 3, dunes: 1.5, caravan: 1.5, ruins: 1.5, treetops: 1 };
const away = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export class Game {
  // sound: { band, sfx }, the music and the noises.
  constructor(root, sound) {
    this.root = root;
    this.sound = sound;
    this.past = { tries: 0, wins: 0, last: null, tips: {}, towns: {}, ends: {}, heard: {}, bosses: {}, who: "her", neck: "#d9594c", mode: null, ...read(PAST, {}) };
    Levels.settle(this.past);
    this.view = new MapView(root.querySelector("[data-canvas]"));
    this.ui = new UI(this, root);
    this.tick = 0;
    this.keys = [];
    this.running = false;
    this.sparks = [];
    this.fade = 16;
    this.shake = 0;
    this.later = [];
    this.cut = null;
    this.run = null;
    this.place = null;
    this.hero = { x: 5, y: 5, fx: 5, fy: 5, dir: "d", go: 0, pace: WALK };
    this.cam = { x: 0, y: 0 };
    this.busy = false;
    this.mode = "title";
    // What's on the screen, for when somebody adds a note to the log.
    Log.here(() => (this.run && this.place ? [`at ${this.hero.x},${this.hero.y} in ${this.stop.name}`, this.mode, ...(this.ui.speech ? [`talking to ${this.ui.called(this.ui.speech.list[Math.max(0, this.ui.speech.at)][0])}`] : []), ...this.place.foes.filter((f) => !f.gone && away(f, this.hero) < 7).map((f) => `${f.lead} ${f.state} at ${f.x},${f.y}`)] : [this.mode]));
  }

  keepPast() { write(PAST, this.past); }
  // Back to the first morning: your level, and what you've found out about everybody.
  startOver() { Levels.startOver(this.past); F.forgetAll(); this.keepPast(); }
  // The band, if it knows the word.
  band(name, ...args) { const b = this.sound.band; return typeof b[name] === "function" ? b[name](...args) : undefined; }
  noise(name, n) { try { this.sound.sfx.play(name, n); } catch { /* a quiet game is still a game */ } }
  get w() { return this.run.w; }
  get stream() { return (name) => Road.stream(this.run.seed, name); }

  /* ---------- the title, and starting ---------- */

  title() {
    // dawnspire.html?moment=tower goes straight to one of the big moments, then here.
    const look = this.looked ? "" : new URLSearchParams(window.location.search).get("moment");
    this.looked = true;
    if (Object.hasOwn(S.PAGES, look || "")) { this.mode = "moment"; fetchMoment(look); this.page(look).then(() => this.title()); return; }
    this.mode = "title";
    this.halt();
    this.run = null;
    this.busy = false;
    this.cut = null;
    this.ui.quietly();
    this.tray = false;
    const run = Run.beginRun({ seed: "title", mode: "normal", who: "her", bag: "candle", neck: this.past.neck });
    const road = Road.plan(run);
    road.odd = null;
    this.place = Road.room(run, road, road.rows[0][0]).floors.main;
    this.place.people = [];
    this.hero.off = true;
    this.snapCam();
    this.fadeTo(0);
    this.band("scene", "title");
    const saved = read(SAVE, null);
    this.ui.title(this.past, saved && saved.v === VERSION ? saved : null);
  }

  // Until every area's built, a seed that needs one that isn't is nudged
  // to the next one that doesn't. The same word always lands the same.
  seedOf(word) {
    const ok = (s) => { const r = Run.dealRun(s, "normal"); return [1, 2].every((n) => Road.built(r.steps[n].area)); };
    let s = word;
    for (let n = 2; !ok(s) && n < 400; n += 1) s = `${word}.${n}`;
    return s;
  }

  // A word nobody typed. Of a few dozen, the one whose road goes most of
  // the ways you haven't been yet. The word still decides everything.
  fresh(level) {
    const been = this.past.ways || {};
    let best = null;
    for (let n = 0; n < 24; n += 1) {
      const word = Math.random().toString(36).slice(2, 8);
      const s = this.seedOf(word);
      const { legs } = Road.plan({ seed: s, level, road: Run.dealRun(s, "normal", level) });
      const score = legs.reduce((a, l) => (l.ways || [l.way]).reduce((q, w) => q - (been[w] || 0) + (!been[w] && LOVELY[w] ? LOVELY[w] - l.step * 0.4 : 0), a), 0);
      if (!best || score > best[0]) best = [score, word];
    }
    return best[1];
  }

  // Who you are, which bag, a card to go with it, and you're on your way.
  async begin({ who, neck, mode, seed }) {
    // A friend's word says how hard and how far along it was, not just where it goes.
    const code = readCode(seed);
    const level = code.level || this.past.level || TOP;
    mode = Run.modeOf(code.mode || mode);
    Object.assign(this.past, { who, neck, mode });
    this.keepPast();
    const word = code.word || this.fresh(level);
    const s = this.seedOf(word);
    this.ui.shut();
    this.busy = true;
    await this.fadeTo(16);
    const bag = await this.away(() => (this.bagWith || Fights.pickBag)(s));
    if (!bag) { this.title(); return; }
    this.run = Run.beginRun({ seed: s, mode, who, bag, neck, level });
    this.run.level = level;
    this.run.w = { first: !this.past.tries, word: codeOf({ word, mode, level }), flags: { bag, map: true }, birds: 0, stats: { seen: 0, fights: 0, ticks: 0, sat: 0, lamps: 0 }, map: 0 };
    this.road = Road.plan(this.run);
    Log.begin(this.run);
    Log.say(`road: ${this.road.legs.map((l) => `${l.area} (${FOES[l.boss] ? FOES[l.boss].both || FOES[l.boss].name : "?"}${l.weather ? `, ${l.weather}` : ""})`).join(", ")}${this.road.odd ? `, ${this.road.odd}` : ""}`);
    this.busy = true;
    await this.away(() => (this.offerWith || Fights.offer)(this.run, { name: "home" }));
    // Counted once you've set off, not for looking at the bags.
    this.past.tries += 1;
    for (const w of this.road.legs.flatMap((l) => l.ways || [l.way])) { this.past.ways = this.past.ways || {}; this.past.ways[w] = (this.past.ways[w] || 0) + 1; }
    this.keepPast();
    this.hero.off = false;
    this.mode = "walk";
    this.fade = this.fadeGoal = 16;
    if (!this.past.wokeOnce) { this.place = null; await this.page("opening"); this.past.wokeOnce = true; this.keepPast(); }
    this.enter(this.road.rows[0][0], true);
    await this.dry();
    if (this.view.warm) this.view.warm();
    this.busy = false;
    this.fadeTo(0);
    this.audience();
  }

  // The King and the Queen. You can be halfway to the door by the time they're done.
  audience() {
    if (this.w.flags.court) return;
    this.w.flags.court = true;
    const who = (id) => this.place.people.find((o) => o.who === id);
    const lines = this.past.tries > 1 ? this.stream("lines/court").pick(S.COURT.again) : S.COURT.first;
    this.ui.talk(lines.map(([id, t]) => (id === "me" ? V.line(this.run, t) : [who(id), t])).filter(([o]) => o));
    this.save();
  }

  resume() {
    const d = read(SAVE, null);
    if (!d || d.v !== VERSION) { this.title(); return; }
    this.run = d.run;
    this.road = Road.plan(this.run);
    const stop = this.road.rows.flat().find((s) => s.id === d.stop) || this.road.rows[0][0];
    this.hero.off = false;
    this.busy = false;
    this.mode = "walk";
    this.ui.shut();
    this.fade = this.fadeGoal = 16;
    Log.resume(this.run);
    this.enter(stop, false, d);
    if (stop.type === "homeward") this.behind();
    this.dry().then(() => { this.fadeTo(0); if (stop.type !== "home") { this.ui.along = true; this.ui.banner(stop.name, this.chapterOf(stop)); } });
  }

  // Saved on the way in, and after everything that matters.
  save() {
    if (!this.run || this.mode !== "walk" || !this.room) return;
    const h = this.hero;
    const floors = {};
    for (const [name, p] of Object.entries(this.room.floors)) {
      floors[name] = {
        foes: p.foes.map((f) => [f.gone ? 1 : 0, f.state === "asleep" ? 1 : 0, f.state === "lurk" ? 1 : 0]), things: p.things.map((o) => ({ open: o.open, lit: o.lit, off: o.off, roll: o.roll, turn: o.turn, used: o.used, locked: o.locked })),
        beasts: (p.animals || []).map((o) => [o.x, o.y, o.off ? 1 : 0]), links: Object.fromEntries(Object.entries(p.links).map(([k, l]) => [k, l.shut])), cart: p.cart ? [p.cart.x, p.cart.y, p.cart.at, p.cart.had] : undefined, grown: p.grown, lever: p.lever, opened: p.opened, gone: p.gone, smashed: p.smashed, done: p.done,
      };
    }
    write(SAVE, { v: VERSION, run: this.run, stop: this.stop.id, floor: this.room.at, at: [h.x, h.y, h.dir, h.up ? 1 : 0], floors });
  }

  /* ---------- places ---------- */

  enter(stop, fresh, saved = null) {
    const { run } = this;
    this.stop = stop;
    this.since = this.tick;
    run.step = stop.step;
    const old = this.room;
    this.room = (this.ahead && this.ahead.get(stop.id)) || Road.room(run, this.road, stop);
    if (this.view.forget) for (const r of [old, ...(this.ahead ? this.ahead.values() : [])]) if (r && r !== this.room) for (const p of Object.values(r.floors)) this.view.forget(p);
    this.ahead = new Map();
    this.making = null;
    this.looked = this.tick;
    for (const [name, p] of Object.entries(this.room.floors)) { const d = saved && saved.floors && saved.floors[name]; if (d) this.putBack(p, d); }
    this.room.at = (saved && saved.floor) || "main";
    this.place = this.room.floors[this.room.at];
    const h = this.hero;
    [h.x, h.y] = this.place.start;
    h.dir = "u";
    if (saved && saved.at) { [h.x, h.y, h.dir] = saved.at; }
    else if (stop.type === "home") h.y -= 4; // clear of the words
    h.up = !!(saved && saved.at && saved.at[3]);
    this.tray = false;
    // The wind that was blowing is still blowing.
    if (this.place.gust && old && old.floors.main.gust && old !== this.room && !saved) Object.assign(this.place.gust, old.floors.main.gust, this.place.sand ? { state: "still", clock: Math.max(120, old.floors.main.gust.clock) } : {});
    this.lines();
    this.settle();
    this.shine();
    this.noteRoom();
    if (fresh) this.save();
  }

  // Which room it is by its map's name, so the same one can be opened again.
  noteRoom() {
    const { stop: s, place: p } = this;
    const sky = this.sky ? this.sky() : {};
    Log.room(`${s.row}/${this.road.rows.length - 1} ${s.area}`, `${p.name && this.room.at !== "main" ? p.name : s.name} [${s.way && s.map !== undefined ? `${s.way} ${s.map}${s.flip ? " flipped" : ""}` : s.type}${this.room.at !== "main" ? `/${this.room.at}` : ""}]`, [sky.weather, s.hour, s.type === "town" && "camp", s.temple && "temple"]);
  }

  putBack(p, d) {
    d.foes.forEach(([gone, asleep, lurk], i) => { const f = p.foes[i]; if (!f) return; f.gone = !!gone; if (!asleep && f.state === "asleep") f.state = "round"; if (!lurk && f.state === "lurk") f.gone = true; });
    d.things.forEach((o, i) => { const q = p.things[i]; if (!q) return; for (const k of Object.keys(o)) if (o[k] !== undefined) q[k] = o[k]; if (q.off && q.has) p.t[q.y][q.x] = "."; });
    (d.beasts || []).forEach(([x, y, off], i) => { const o = (p.animals || [])[i]; if (o) Object.assign(o, { x, y, fx: x, fy: y, off: !!off }); });
    for (const [k, shut] of Object.entries(d.links)) if (p.links[k]) p.links[k].shut = shut;
    if (p.cart && d.cart) { const [x, y, at, had] = d.cart; Object.assign(p.cart, { x, y, fx: x, fy: y, at, had, state: at >= p.cart.go.length ? "there" : "ready" }); }
    Object.assign(p, { grown: d.grown || [], lever: d.lever, opened: d.opened, gone: d.gone || [], smashed: d.smashed || [], done: d.done });
    if (p.done || (p.gated && p.opened)) p.exits.forEach((e) => { e.shut = false; });
  }

  // Everything that has to be put straight when the floor changes.
  settle() {
    if (this.stop && this.place && STAGE.want) STAGE.want(this.stop.area, this.sky()); // where a fight in here would be
    const h = this.hero;
    Object.assign(h, { go: 0, fx: h.x, fy: h.y, act: null, held: null, since: 0 });
    this.halt();
    this.riding = false;
    this.wantOut = null;
    if (this.mode !== "title") h.off = false;
    this.sparks = [];
    this.rings = [];
    this.prints = [];
    if ((this.place.t[h.y] || [])[h.x] !== "A") h.up = false;
    this.handTorch();
    this.ui.hushAll();
    // Nobody's looking straight at the door when you come through it.
    for (const f of this.place.foes) {
      if (f.gone || (f.boss && !f.den) || f.watcher || f.state !== "round") continue;
      const sees = () => C.seenBy(this.place, f, this.unseenBy()).some(([x, y]) => Math.abs(x - h.x) + Math.abs(y - h.y) < 2);
      for (let k = 0; k < 3 && sees(); k += 1) { f.face = C.TURN[f.face]; f.dir = f.face; f.wait = Math.max(f.wait, 80); }
      if (Math.abs(f.x - h.x) + Math.abs(f.y - h.y) < 3) f.wait = Math.max(f.wait, 110);
    }
    this.view.ready(this.place, true);
    this.snapCam();
    this.tune();
    this.ui.refresh();
  }

  // Home has three tunes and so has the road. A run has one of each, all the
  // way, and your first run has the first. The tower's lit to home's.
  air(what) {
    const mine = (all, of) => (this.run.w.first ? all[0] : this.stream(`tune/${of}`).pick(all));
    if (what === "road") return mine(["roadF", "roadD", "roadE"], "road");
    return mine(what === "lit" ? ["lit", "litE", "litF"] : ["homeD", "homeE", "homeF"], "home");
  }

  tuneName() {
    const { stop, place: p } = this;
    if (p.look === "inside" && stop.type !== "home") return "rest";
    if (["home", "garden"].includes(stop.type)) return this.air("home");
    if (stop.type === "town") return "town";
    if (stop.type === "quiet") return "quiet";
    if (stop.type === "homeward") return this.air("lit");
    if (stop.temple && Road.OUT.has(stop.area)) return `${stop.area}temple`;
    if (p.look === "cave") return "cave";
    if (p.look === "ruins") return "ruins";
    if (stop.area === "field") return this.air("road");
    return stop.area;
  }

  tune() {
    // A moment after the picture, so the two don't both want the same frame.
    clearTimeout(this.tuning);
    this.tuning = setTimeout(() => {
      if (!this.place || this.mode === "title") return;
      this.band("night", this.place.spooky || ["night", "deep"].includes(this.place.hour) ? 1 : 0);
    this.band("spooky", this.place.spooky ? 1 : 0);
      this.band("scene", this.tuneName());
      this.listen();
    }, 40);
  }

  // How the music feels: what's near, and whether it's seen you.
  listen() {
    const { place: p, hero: h } = this;
    if (!p || !this.run) return;
    const foes = p.foes.filter((f) => !f.gone && f.state !== "asleep" && f.state !== "lurk" && !f.watcher);
    const near = foes.reduce((n, f) => Math.min(n, away(f, h)), 99);
    const danger = foes.some((f) => ["hunt", "alert"].includes(f.state)) || near <= 3 ? 2 : near <= 6 ? 1 : 0;
    const bait = p.things.some((o) => ["chest", "hum-chest", "torch"].includes(o.name) && !o.open && !o.off && away(o, h) < 6);
    const energy = p.type === "town" || p.type === "home" ? 2 : bait || p.people.length ? 1 : 0;
    this.band("danger", danger);
    this.band("energy", p.type === "quiet" ? 0 : energy);
  }

  // Down, or up, or in. The floor you left stays as you left it.
  async climb(l) {
    if (this.busy || !l.to) return;
    this.busy = true;
    const key = Object.keys(this.place.links).find((k) => this.place.links[k] === l);
    this.halt();
    this.noise(l.name === "gap" ? "rustle" : l.name === "door" || l.name === "house-door" ? "door" : "climb");
    const other = this.room.floors[l.to];
    await Promise.all([this.fadeTo(16), this.view.ready(other, true)]);
    const end = other.links[key];
    this.room.at = l.to;
    this.place = other;
    const h = this.hero;
    // Come out standing beside it.
    const free = [["d", 0, 1], ["u", 0, -1], ["r", 1, 0], ["l", -1, 0]].find(([, dx, dy]) => !C.linkAt(other, end.x + dx, end.y + dy) && !C.solid(other, end.x + dx, end.y + dy) && !C.personAt(other, end.x + dx, end.y + dy) && C.tileAt(other, end.x + dx, end.y + dy) !== "D") || ["d", 0, 0];
    [h.dir] = free;
    h.x = end.x + free[1];
    h.y = end.y + free[2];
    this.settle();
    this.noteRoom();
    await this.fadeTo(0);
    this.busy = false;
    if (other.name && !other.named) { other.named = true; this.ui.banner(other.name); }
    if (other.under) this.tip("dark");
    if (other.den && other.foes.some((f) => f.den && !f.gone)) this.soon("den");
    if (other.sun && other.sun.beam && !other.opened) this.tip("mirror");
    this.save();
  }

  async leave(e) {
    if (this.busy) return;
    if (e.wrong) { this.wrongWay(); return; }
    const next = e.to;
    if (next.end) { this.stretch(); return; }
    this.busy = true;
    this.halt();
    this.noise("door");
    const from = this.stop;
    this.past3(this.place);
    // Whatever's next is nearly always painted by now. If not, you wait at the edge with the picture still on.
    await this.view.ready(this.peek(next).floors.main, true); await this.rehearsed(this.peek(next).floors.main, 14);
    const inside = (s) => (s.type === "town" ? "camp" : C.INSIDE.has(s.look || s.area) || s.area === "cellars" ? s.look || s.area : "out");
    if (from.type !== "home" && from.type !== "cave" && next.type !== "cave" && inside(from) === inside(next) && !this.ui.reduced && this.view.snap) await this.slideTo(next, e);
    else {
      await this.fadeTo(16);
      this.enter(next, true);
      await this.fadeTo(0);
    }
    const p = this.place;
    this.busy = false;
    const P = Road.PLACES[next.area];
    if (next.type === "homeward") this.behind();
    if (!["home", "garden"].includes(next.type)) this.ui.along = true;
    // A new chapter says so, and shows you the road.
    if (next.first) this.ui.banner(P.name, [this.chapterOf(next), Road.SKY[next.weather] || (next.step === 1 && this.road.odd ? `${Road.ODD[this.road.odd].name}. ${Road.ODD[this.road.odd].line}` : P.line)].filter(Boolean), true);
    else this.ui.banner(next.name, next.spooky && next.type === "danger" ? this.stream(`lines/spooky/${next.id}`).pick([...S.SPOOKY, ...(S.SPOOKY_TOO[next.area] || []), ...(S.SPOOKY_TOO[next.area] || [])]) : "");
    if (next.first && V.LINES[next.area]) this.mutter(next.area, { wait: 60, key: "area" });
    else if (next.type === "garden") this.mutter("garden", { wait: 30, key: "area" });
    else if (next.spooky && next.type === "danger") this.mutter("dark", { odds: 0.3, wait: 60, key: "dark" });
    if (next.type === "danger") {
      this.tip("sight");
      if (p.gust) this.soon("gust");
      if (p.sand) this.soon("sand");
      if (p.boats.length) this.soon("boats");
    }
    if (p.beam) this.soon("beam");
    if (p.chimes) this.soon("chimes");
    if (p.t.some((r) => r.includes("p"))) this.soon("briar");
    if (p.look === "temple-wardens" && next.type === "danger") this.soon("wardens");
    if (p.glim) this.soon(next.area === "dawnspire" ? "glim" : "candles");
    if (p.things.some((o) => o.name === "tray")) this.soon("tray");
    if (p.wet) this.soon("levers");
    if (p.lamps && this.run && this.run.torch) this.soon(p.order ? "order" : "lamps");
    if (next.way === "barley") this.soon("barley");
    if (next.type === "danger" && !Road.SIMPLE && ["caravan", "cliffs", "treetops", "river", "arches", "shore"].includes(next.way)) this.soon(next.way);
    if (p.exits.length > 1 && !p.chimes) this.soon("fork");
  }

  chapterOf(stop) { return stop.chapter ? `Chapter ${["", "one", "two", "three", "four", "five", "six"][stop.chapter]}` : ""; }

  // Off the top of one and in at the bottom of the next, without a blink. The
  // two are laid end to end, road to road, and the view travels up from one
  // to the other while you keep walking at the speed you were.
  async slideTo(next, e) {
    const h = this.hero;
    const { view } = this;
    const col = h.x - e.x;
    const was = [Math.round(this.cam.x), Math.round(this.cam.y)];
    const to = this.peek(next).floors.main;
    const door = to.door ?? to.start[0];
    const side = to.t[to.start[1]][door + col] !== undefined ? door + col : door;
    // The old ground, a bit wider than the window, since the view may lean to one side.
    const by = [(side - h.x) * T, (to.h - 2) * T];
    const [w0, h0] = [view.w, view.h];
    const lean = Math.min(96, Math.abs(by[0]) + 48);
    h.off = true;
    const { canvas } = view;
    const old = document.createElement("canvas");
    view.canvas = old; view.w = w0 + lean * 2; old.width = Math.ceil(view.w * MAP); old.height = Math.ceil(h0 * MAP); old.dots = true;
    const pen = view.ctx; view.ctx = dense(old.getContext("2d"), MAP);
    this.cam.x = was[0] - lean;
    this.still = true;
    try { this.draw(); } finally { this.still = false; view.canvas = canvas; view.ctx = pen; view.w = w0; }
    this.enter(next, true);
    h.off = false;
    h.dir = "u";
    // Three steps in, as long as there's nothing in the way.
    const p = this.place;
    let n = 1;
    while (n < 3 && !C.solid(p, side, p.h - 2 - n) && !C.foeAt(p, side, p.h - 2 - n) && !C.personAt(p, side, p.h - 2 - n) && !C.beastAt(p, side, p.h - 2 - n) && !C.thingAt(p, side, p.h - 2 - n)) n += 1;
    const long = n * WALK + (n < 3 ? 12 : 4);
    Object.assign(h, { x: side, y: p.h - 1 - n, fx: side, fy: p.h - 1, pace: long, go: long });
    view.drift = [0, 1].map((i) => ((view.drift || [0, 0])[i] - by[i]) % 1e6);
    this.slide = { old, x: was[0] - lean + by[0], y: was[1] + by[1] };
    const from = [was[0] + by[0], was[1] + by[1]];
    const goal = (() => { const go = h.go; h.go = 0; const q = this.camGoal(true); h.go = go; return q; })();
    for (let k = 0; k <= long; k += 1) {
      const u = k / long;
      const s = u * u * (3 - 2 * u);
      h.go = long - k;
      this.slide.age = k;
      [this.cam.x, this.cam.y] = [0, 1].map((i) => from[i] + (goal[i] - from[i]) * s);
      if (k % WALK === 5) this.noise("step", { wick: "kingdom" }[p.look] || p.look);
      await this.frames(1);
    }
    this.slide = null;
    h.go = 0; h.fx = h.x; h.fy = h.y;
    old.width = 0;
    this.save();
  }

  // The floor you're on, painted and ready to be looked at.
  async dry() { await this.view.ready(this.place, true); await this.rehearsed(this.place, 60); }

  // Whatever a room still needs painting, a little between frames, while the old picture's up. It gives up after so many goes.
  async rehearsed(p, goes) {
    if (!this.view.rehearse || p.practised) return;
    for (let i = 0; i < goes; i += 1) {
      if (this.view.rehearse(this, p, 9)) { Object.defineProperty(p, "practised", { value: true, enumerable: false, writable: true, configurable: true }); return; }
      await new Promise((r) => { setTimeout(r, 0); });
    }
  }

  peek(next) {
    this.ahead = this.ahead || new Map();
    if (!this.ahead.has(next.id)) this.ahead.set(next.id, Road.room(this.run, this.road, next));
    return this.ahead.get(next.id);
  }

  // Soon after you come in, what's next starts being painted: this room's other floors, then the rooms after.
  lookAhead() {
    if (!this.view.snap || this.busy) return;
    const left = Object.values(this.room.floors).find((p) => !p.seen);
    if (left) { this.view.ready(left); return; }
    const next = Road.following(this.road, this.stop).find((s) => !s.end && !(this.ahead && this.ahead.has(s.id)));
    // A piece of it a frame, or it'd hold your foot in the air.
    if (next && !(this.making && this.making.id === next.id)) this.making = { id: next.id, it: Road.roomSlowly(this.run, this.road, next) };
  }

  make() {
    const m = this.making;
    if (this.ahead && this.ahead.has(m.id)) { this.making = null; return; }
    const o = m.it.next();
    if (!o.done) return;
    this.making = null;
    this.ahead = this.ahead || new Map();
    this.ahead.set(m.id, o.value);
    this.view.ready(o.value.floors.main);
  }

  // The next room, drawn where nobody sees it, whenever you're not in a hurry.
  practise() {
    const p = [...Object.values(this.room.floors), ...(this.ahead ? [...this.ahead.values()].map((r) => r.floors.main) : [])].find((q) => q !== this.place && !q.practised && q.seen && q.seen._look);
    if (p && this.view.rehearse(this, p, 3)) Object.defineProperty(p, "practised", { value: true, enumerable: false, writable: true, configurable: true });
  }

  // Loud Shoes wear out once you've crept past three of them.
  past3(p) {
    const n = p.foes.filter((f) => !f.gone && !f.watcher && !f.boss && f.state !== "lurk").length;
    this.w.stats.passed = (this.w.stats.passed || 0) + n;
    const { deck } = this.run;
    if (!deck.some((c) => c.id === "loud")) { this.w.loud = 0; return; }
    this.w.loud = (this.w.loud || 0) + n;
    if (this.w.loud >= 3) { this.drop("loud"); this.frames(120).then(() => this.ui.toast("Your loud shoes have gone quiet. That's one less card.")); }
  }

  drop(id) { const { deck } = this.run; const i = deck.findIndex((c) => c.id === id); if (i >= 0) deck.splice(i, 1); this.w.loud = 0; }

  // The same clearing. No. Is it?
  async wrongWay() {
    this.busy = true;
    this.halt();
    this.noise("rustle");
    await this.fadeTo(16);
    const n = (this.lost2 = (this.lost2 || 0) + 1);
    for (const f of this.place.foes) if (!f.gone && !f.watcher) { [f.x, f.y] = f.home; Object.assign(f, { fx: f.x, fy: f.y, go: 0, at: 0, state: f.state === "asleep" ? "asleep" : "round", wait: 60 }); }
    this.toStart();
    await this.fadeTo(0);
    this.busy = false;
    if (n === 1) { this.coins(5); this.ui.toast(S.FINDS.wrong[0]); this.mutter("same"); } else this.ui.toast(S.FINDS.wrong[1 + (n % 3)]);
  }

  fadeTo(n) {
    if (this.ui && this.ui.reduced) { this.fade = n; return Promise.resolve(); }
    this.fadeGoal = n;
    if (this.fade === n) return Promise.resolve();
    return new Promise((r) => { const was = this.fadeDone; this.fadeDone = () => { if (was) was(); r(); }; });
  }

  frames(n) { return new Promise((r) => { this.later.push({ at: this.tick + n, r }); }); }

  // A picture with the whole screen to itself. Tap and it moves on.
  async show(id, long = 200, more = {}) {
    this.cut = { id, age: 0, long, ...more };
    this.ui.quietly(true);
    this.fade = 16;
    await this.fadeTo(0);
    await new Promise((r) => { this.cut.done = r; });
    await this.fadeTo(16);
    this.cut = null;
    this.ui.quietly(false);
  }

  // A page of the comic: a panel at a time, and a tap for the next.
  async page(id) {
    fetchMoment(id); // while it's fading
    if (this.pageWith) { this.pageWith(id); return; }
    const words = S.PAGES[id];
    this.halt();
    this.cut = { id: "page", page: id, panels: words, panel: 1, age: 0, all: 0, long: Infinity };
    this.ui.quietly(true);
    this.fade = 16;
    await this.fadeTo(0);
    if (this.cut) await new Promise((r) => { this.cut.done = r; });
    await this.fadeTo(16);
    this.cut = null;
    this.ui.quietly(false);
  }

  // A tap, or the button, while there's a picture up.
  turnOver() {
    const c = this.cut;
    if (!c.panels) { if (c.age > 40 && c.done) c.done(); return; }
    if (c.age < 16 || !c.done) return;
    if (c.panel < c.panels.length) { c.panel += 1; c.age = 0; this.noise("page"); return; }
    const d = c.done;
    c.done = null;
    d();
  }

  /* ---------- hints: each one once, ever ---------- */

  tip(id) {
    if (!S.TIPS[id] || this.past.tips[id]) return false;
    this.past.tips[id] = true;
    this.keepPast();
    this.ui.toast(S.TIPS[id]);
    return true;
  }

  soon(id) { if (S.TIPS[id] && !this.past.tips[id]) (this.tips = this.tips || []).push(id); }

  /* ---------- what you've got to say (voice.js) ---------- */

  // Something you say to yourself, once nobody else is talking. odds: not every time. If it isn't said soon, it isn't said.
  mutter(what, { odds = 1, wait = 30, key = "", first = false } = {}) {
    const k = `${this.stop.id}/${key || this.w.stats.ticks}`;
    if (odds < 1 && !V.now(this.run, `${what}/${k}`, odds)) return;
    const l = Array.isArray(what) ? V.line(this.run, what) : V.say(this.run, what, k);
    if (l) this.mine = { l, from: this.tick + wait, until: this.tick + wait + 900, stop: this.stop, first };
  }

  // Called now and then. Hints go first, and a bit of quiet after.
  mutters() {
    const m = this.mine;
    if (!m || this.tick < m.from || this.busy || this.mode !== "walk" || this.ui.open || this.ui.saying || (!m.first && this.tips && this.tips.length)) return;
    this.mine = null;
    if (this.tick < m.until && this.stop === m.stop) this.ui.talk([m.l], { short: true });
  }

  // What's in your bag that wasn't: something to keep, or something nobody would.
  inBag() { const { run } = this; return run ? { keeps: run.keeps.slice(), bad: run.deck.filter((c) => ["heavyheart", "doubt", "jinx"].includes(c.id)).length } : null; }
  noticed(was) {
    const is = this.inBag();
    if (!was || !is || !this.stop || this.mode !== "walk") return;
    const got = is.keeps.find((id) => !was.keeps.includes(id));
    if (is.bad > was.bad) this.mutter("curse", { odds: this.w.cursed ? 0.4 : 1 });
    else if (got && V.KEEPS[got]) this.mutter(V.KEEPS[got]); else if (got) this.mutter("keep", { odds: 0.5 });
    if (is.bad > was.bad) this.w.cursed = true;
  }

  /* ---------- where you are ---------- */

  heroAt() {
    const h = this.hero;
    const u = h.go > 0 ? h.go / h.pace : 0;
    return [(h.x + (h.fx - h.x) * u) * T, (h.y + (h.fy - h.y) * u) * T];
  }

  camGoal(snap = false) {
    const { w, h } = this.view;
    const p = this.place;
    const [W0, H0] = [p.w * T, p.h * T];
    let [x, y] = this.heroAt();
    if (this.mode === "title") { x = W0 / 2 + Math.sin(this.tick / 900) * 30; y = H0 * 0.42 + Math.sin(this.tick / 700) * 70; }
    const low = this.ui.foot || 0; // what the buttons cover
    // Whole dots between you and the edge of the window, so the ground never trembles.
    const cx = W0 <= w ? Math.round((W0 - w) / 2) : Math.max(0, Math.min(W0 - w, x + 8 - (w >> 1)));
    if (H0 + low <= h) return [cx, Math.round((H0 + low - h) / 2)];
    const top = this.stop && this.stop.type !== "side" && !this.place.under ? -44 : -14;
    // Up and down there's some slack, so a step or two doesn't move the whole place under your finger.
    const at = Math.round((h - low) * (p.look === "palace" ? 0.8 : 0.68)); // at home there are two people to look up at
    const slack = snap ? 0 : Math.round((h - low) * 0.09);
    const want = Math.max(y - at - slack, Math.min(y - at + slack, this.cam.y));
    const past = p.way === "garden" && p.type === "garden" ? 44 : 0; // so you can see it's a castle you've come out of
    return [cx, Math.max(top, Math.min(H0 + past - h + low, want))];
  }

  snapCam() { if (this.place) [this.cam.x, this.cam.y] = this.camGoal(true); }

  // How much shorter everybody's sight is, for all sorts of reasons.
  unseenBy() {
    const r = this.run;
    if (!r) return 0;
    // The Wardens were built to look for a light.
    if (this.place.look === "temple-wardens") return ((r.wear || []).includes("slippers") ? 1 : 0) - (r.torch && r.torchUp ? 2 : 0);
    const odd = this.road && this.road.odd;
    const dark = this.place.under || this.place.hour === "night" || this.place.hour === "deep";
    const on = (id) => (r.wear || []).includes(id) || (r.keeps || []).includes(id);
    return (on("slippers") ? 1 : 0) - (on("moth-cape") || on("mothcape") ? 1 : 0) - (r.deck.some((c) => c.id === "loud") ? 1 : 0) + (this.place.weather === "fog" ? 2 : 0) + (dark && r.torch ? (r.torchUp ? -1 : 1) : 0);
  }

  // Dark enough to want a torch. Out in the light it puts itself away.
  dim(p = this.place) { return !!(p.under || p.glim || p.look === "cellars" || ["night", "deep", "gloom"].includes(p.hour) || p.things.some((o) => o.name === "torch-stand" && !o.lit)); }

  handTorch() { const r = this.run; if (r && r.torch) r.torchUp = this.dim() && !r.torchAway; }

  flipTorch() {
    if (!this.run || !this.run.torch || this.mode !== "walk" || !this.dim()) return;
    this.run.torchUp = !this.run.torchUp;
    this.run.torchAway = !this.run.torchUp; // your choice, and it holds in the next dark place too
    this.noise(this.run.torchUp ? "wick" : "snuff");
    this.ui.refresh();
  }

  /* ---------- going somewhere ---------- */

  halt() { this.path = null; this.mark = null; this.goal = null; }

  tapAt(px, py) {
    if (this.cut) { this.turnOver(); return; }
    if (this.mode !== "walk" || this.busy || this.ui.open) return;
    // Where it was on the picture you were looking at, not where the view's got to since.
    const [cx, cy] = [this.view.cx ?? this.cam.x, this.view.cy ?? this.cam.y];
    if (this.riding) { this.getOut(Math.floor((px + cx) / T), Math.floor((py + cy) / T)); return; }
    const x = Math.floor((px + cx) / T);
    let y = Math.floor((py + cy) / T);
    const p = this.place;
    const who = this.onto(px + cx, py + cy, x, y); if (who) { this.goTo(who.x, who.y); return; }
    // Tall things are taller than their tile, so their heads count too.
    if (C.cartAt(p, x, y) || C.cartAt(p, x, y + 1)) { this.toCart(); return; }
    const what = (a, b) => C.foeAt(p, a, b) || C.personAt(p, a, b) || C.beastAt(p, a, b) || C.thingAt(p, a, b);
    // Up past the top is still the way out.
    if (y < 1 && C.exitAt(p, x, 1)) y = 1;
    // Only the bit they really cover, though: the ground behind them is still ground.
    const low = what(x, y + 1);
    if (!what(x, y) && low && !low.flat && (C.solid(p, x, y) || T - ((((py + cy) % T) + T) % T) <= (low.name ? 4 : 9))) y += 1;
    this.goTo(x, y);
  }

  // Whose picture that is, hat and all, or whose wagon: X and Y in the place's own units. The nearest to you of the ones it could be.
  onto(X, Y, x, y) {
    const p = this.place, here = p.people.filter((o) => !o.off && !o.follow && this.wants(o)), hit = here.filter((o) => Math.abs(X - o.x * T - 8) <= 10 && Y > (o.y + 1) * T - 39 && Y <= (o.y + 1) * T).sort((a, b) => b.y - a.y)[0];
    if (hit) return C.foeAt(p, x, y) ? null : hit;
    const cart = p.things.find((o) => !o.off && /^(wagon|stall)/.test(o.name) && !this.uses(o) && x >= o.x && x < o.x + o.w && y < o.y + o.h && Y > (o.y + o.h) * T - 58);
    if (!cart || !(C.solid(p, x, y) || y < 1)) return null;
    const far = (o) => Math.max(cart.x - o.x, 0, o.x - cart.x - cart.w + 1) + Math.max(cart.y - o.y, 0, o.y - cart.y - cart.h + 1);
    return here.filter((o) => far(o) < 3).sort((a, b) => far(a) - far(b) || Math.abs(X / T - a.x) - Math.abs(X / T - b.x))[0] || null;
  }

  // Is there anything under the mouse that you could use, talk to or knock?
  over(px, py) {
    const p = this.place;
    if (!p || this.mode !== "walk" || this.busy || this.ui.open || this.cut) return false;
    const x = Math.floor((px + (this.view.cx ?? this.cam.x)) / T);
    const y = Math.floor((py + (this.view.cy ?? this.cam.y)) / T);
    if (x < 0 || y < 0 || x >= p.w || y >= p.h) return false;
    if (this.onto(px + (this.view.cx ?? this.cam.x), py + (this.view.cy ?? this.cam.y), x, y)) return true;
    const on = (a, b) => C.foeAt(p, a, b) || C.personAt(p, a, b) || C.beastAt(p, a, b) || C.boatAt(p, a, b) || C.cartAt(p, a, b) || C.exitAt(p, a, b) || ((o) => o && !o.off && this.wordFor(o))(C.thingAt(p, a, b));
    return !!(on(x, y) || (y + 1 < p.h && on(x, y + 1)));
  }

  goTo(x, y) {
    const p = this.place;
    const h = this.hero;
    // A gate that's waiting for a light says so.
    if (y <= 2 && p.lamps && !p.opened && (C.exitAt(p, x, y) || C.tileAt(p, x, y) === "G")) { const n = p.things.filter((o) => o.name === "torch-stand" && !o.lit).length; this.noise("no"); this.ui.toast(this.run.torch ? (n === 1 ? "Shut. One fire's still out." : `Shut. ${["No", "One", "Two", "Three", "Four"][n]} fires are still out.`) : "Shut. Cold fires, and nothing to light them with. Yet."); return; }
    if (x === h.x && y === h.y) { this.halt(); const o = this.beside(x, y); if (o) { h.dir = C.dirTo(h, [o.x, o.y]); this.meet(o); } return; }
    const foe = C.foeAt(p, x, y);
    const who = C.personAt(p, x, y) || C.beastAt(p, x, y);
    const thing = C.thingAt(p, x, y);
    const boat = C.boatAt(p, x, y);
    const live = !!thing && this.uses(thing);
    const near = !!foe || !!who || (live && !thing.flat);
    let to = [x, y];
    // The squares beside somebody and in front of them are them, as far as a finger's concerned.
    const by = !near && !thing && !boat && !C.solid(p, x, y) && !C.exitAt(p, x, y) && !C.linkAt(p, x, y) ? this.beside(x, y) : null;
    if (by) {
      this.goal = { to, near: true, who: by, side: [x, y], foe: null, thing: null, slow: !!C.boatAt(p, h.x, h.y) };
      this.mark = [x, y];
      if (this.reroute() || this.goal.slow) { this.noise("tap"); return; }
      this.halt();
    }
    if (boat && !C.boatAt(p, h.x, h.y)) { this.goal = { boat, to }; this.mark = to; this.noise("tap"); return; }
    let poke = !near && C.solid(p, x, y) && (TOUCH[nameAt(p, x, y)] || {}).breaks ? [x, y] : null;
    if (!near && C.solid(p, x, y)) {
      // Not a place to stand: the nearest place that is, with a small sign to say so.
      const can = C.reachable(p, [h.x, h.y], h.up);
      let best = null;
      for (const [k, far] of can) { const [a, b] = [k % p.w, Math.floor(k / p.w)]; const d = Math.hypot(a - x, b - y) + far / 1000; if (!best || d < best[0]) best = [d, a, b]; }
      if (!best) { this.noise("no"); return; }
      if (poke && best[0] >= 1.2) poke = null;
      if (!poke) this.not = { x, y, at: this.tick };
      to = [best[1], best[2]];
      if (!poke && to[0] === h.x && to[1] === h.y) { h.dir = C.dirTo(h, [x, y]); this.halt(); this.noise("no"); return; }
    }
    if (poke && to[0] === h.x && to[1] === h.y) { h.dir = C.dirTo(h, poke); this.poke(x, y); return; }
    this.goal = { to, near, poke, foe: foe || null, who: who || null, thing: (near && thing) || null, slow: !!C.boatAt(p, h.x, h.y) };
    this.mark = near ? [x, y] : to;
    if (!this.reroute() && !this.goal.slow) { this.halt(); this.noise("no"); return; }
    this.noise("tap");
  }

  // Whoever has something for you and is right beside here, or facing it.
  beside(x, y) {
    return this.place.people.find((o) => !o.off && this.wants(o) && ((o.y === y && Math.abs(o.x - x) === 1) || [o.rest || "d", "d"].some((d) => o.x + FACE[d][0] === x && o.y + FACE[d][1] === y))) || null;
  }

  watched() {
    const set = new Set();
    for (const f of this.place.foes) if (!f.gone && f.state !== "alert") for (const [x, y] of C.seenBy(this.place, f, this.unseenBy())) set.add(y * this.place.w + x);
    return set;
  }

  reroute() {
    const { goal, hero: h, place: p } = this;
    if (!goal) return false;
    if (goal.side) { this.path = C.route(p, [h.x, h.y], goal.side, { avoid: this.watched(), up: !!h.up }) || C.route(p, [h.x, h.y], goal.side, { foes: false, up: !!h.up }); return !!this.path; }
    const live = goal.foe || goal.who;
    if (live) { goal.to = [live.x, live.y]; this.mark = goal.to; }
    const [w0, h0] = goal.thing ? [goal.thing.w, goal.thing.h] : [1, 1];
    const beside = () => { const o = goal.thing || { x: goal.to[0], y: goal.to[1] }; const dx = Math.max(o.x - h.x, 0, h.x - (o.x + w0 - 1)); const dy = Math.max(o.y - h.y, 0, h.y - (o.y + h0 - 1)); return dx + dy === 1; };
    if (goal.near && beside()) { this.path = []; return true; }
    // Things bigger than a tile can be got at from any side of them.
    let best = null;
    const avoid = this.watched();
    const tiles = [];
    if (goal.thing) for (let j = 0; j < h0; j += 1) for (let i = 0; i < w0; i += 1) tiles.push([goal.thing.x + i, goal.thing.y + j]); else tiles.push(goal.to);
    for (const t of tiles) { const q = C.route(p, [h.x, h.y], t, { avoid, near: goal.near, up: !!h.up }); if (q && (!best || q.length < best.length)) best = q; }
    // To one side of somebody, if it's not far, so you're not stood in front of their face.
    if (goal.who && best && !goal.who.go) {
      const sides = [-1, 1].map((d) => [goal.who.x + d, goal.who.y]).filter(([x, y]) => !C.solid(p, x, y) && !C.exitAt(p, x, y)).map((t) => C.route(p, [h.x, h.y], t, { avoid, up: !!h.up })).filter((q) => q && q.length <= best.length + 3).sort((a, b) => a.length - b.length);
      if (sides[0]) best = sides[0];
    }
    this.path = best || C.route(p, [h.x, h.y], goal.to, { near: goal.near, foes: false, up: !!h.up });
    return !!this.path;
  }

  // Go and stand beside the cart, and climb in the back.
  toCart() {
    const { cart } = this.place;
    const h = this.hero;
    if (cart.state === "there") { this.ui.talk([[cart, S.CART.there]], { short: true }); return; }
    let best = null;
    for (const [dx, dy] of [[0, 1], [1, 1], [-1, 0], [2, 0], [0, -1], [1, -1]]) { const q = C.route(this.place, [h.x, h.y], [cart.x + dx, cart.y + dy], { avoid: this.watched() }); if (q && (!best || q.length < best.length)) best = q; }
    if (!best) { this.noise("no"); return; }
    this.goal = { cart: true, to: best.length ? best[best.length - 1] : [h.x, h.y] };
    this.mark = [cart.x, cart.y];
    this.path = best;
    this.noise("tap");
  }

  getIn() {
    const { cart } = this.place;
    const h = this.hero;
    this.halt();
    if (cart.move > 0 || cart.state === "there") return;
    this.riding = true;
    h.off = true;
    Object.assign(h, { x: cart.x, y: cart.y, fx: cart.x, fy: cart.y, go: 0 });
    this.noise("rustle");
    this.tip("cart");
    if (cart.state === "ready") { cart.state = "rolls"; this.noise("chirp"); this.ui.talk([[cart, S.CART.off[cart.at ? 1 : 0]]], { short: true }); }
  }

  getOut(x, y) {
    const p = this.place;
    const { cart } = p;
    const h = this.hero;
    if (cart.move > 0) { this.wantOut = [x, y]; return false; }
    this.wantOut = null;
    const free = [];
    for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 2; i += 1) { const [a, b] = [cart.x + i, cart.y + j]; if ((i >= 0 && i < 2) !== (j === 0) && !C.solid(p, a, b) && !["D", "L"].includes(C.tileAt(p, a, b)) && !C.foeAt(p, a, b)) free.push([a, b]); }
    if (!free.length) return false;
    free.sort((q, r) => Math.hypot(q[0] - x, q[1] - y) - Math.hypot(r[0] - x, r[1] - y));
    const [a, b] = free[0];
    this.riding = false;
    h.off = false;
    h.dir = C.dirTo(h, [a, b]);
    Object.assign(h, { x: a, y: b, fx: a, fy: b, go: 0 });
    if (cart.state === "rolls") cart.state = "ready";
    this.noise("land");
    this.save();
    return true;
  }

  press(way) {
    if (this.riding) { const { cart } = this.place; const [dx, dy] = FACE[way]; this.getOut(cart.x + 0.5 + dx * 3, cart.y + dy * 3); return; } if (!this.keys.includes(way)) this.keys.push(way); this.halt(); }
  lift(way) { this.keys = this.keys.filter((k) => k !== way); }
  letGo() { this.keys = []; this.running = false; }

  // One frame of walking, always a whole tile at a time.
  walk() {
    const h = this.hero;
    if (h.go > 0) {
      h.go -= 1;
      if (h.go > 0) return;
      h.fx = h.x;
      h.fy = h.y;
      const rode = h.rode;
      h.rode = false;
      if (!rode && this.arrive()) return;
    }
    const way = this.keys[this.keys.length - 1] || null;
    if (this.lingers(way)) return;
    if (way) { this.step(way, true); return; }
    const g = this.goal;
    if (!g) return;
    if (g.foe && g.foe.gone) { this.halt(); return; }
    if (g.boat) { this.toBoat(g); return; }
    if (g.cart && !this.path.length) { this.getIn(); return; }
    if (g.foe || g.who || !this.path) {
      if (!this.reroute()) { if (g.slow && C.boatAt(this.place, h.x, h.y)) return; this.halt(); return; }
      g.slow = false;
    }
    if (!this.path.length) { this.reach(); return; }
    const [nx, ny] = this.path[0];
    if (this.step(C.dirTo(h, [nx, ny]))) { if (this.path) this.path.shift(); return; }
    if (!this.goal) return;
    if ((this.stuck = (this.stuck || 0) + 1) > 50) { this.stuck = 0; this.halt(); return; }
    if (this.stuck % 5 === 0 && !this.reroute()) this.halt();
  }

  // Go and wait where it comes in, and step on when it does.
  toBoat(g) {
    const p = this.place;
    const h = this.hero;
    if (C.boatAt(p, h.x, h.y)) { this.halt(); return; }
    for (const [d, [dx, dy]] of Object.entries(FACE)) if (C.boatAt(p, h.x + dx, h.y + dy) === g.boat) { h.dir = d; this.step(d); return; }
    if (this.path && this.path.length) { const [nx, ny] = this.path[0]; if (this.step(C.dirTo(h, [nx, ny]))) this.path.shift(); return; }
    if (g.there) return;
    g.there = true;
    const calls = C.berths(p, g.boat);
    const can = C.reachable(p, [h.x, h.y]);
    let best = null;
    for (const [k, d] of can) { const [a, b] = [k % p.w, Math.floor(k / p.w)]; if (C.boatAt(p, a, b)) continue; const n = calls.find(([x, y, wait]) => Math.abs(x - a) + Math.abs(y - b) === 1 && wait) || calls.find(([x, y]) => Math.abs(x - a) + Math.abs(y - b) === 1); if (n && (!best || d - n[2] * 4 < best[0])) best = [d - n[2] * 4, a, b]; }
    if (!best) { this.halt(); this.noise("no"); return; }
    this.path = C.route(p, [h.x, h.y], [best[1], best[2]], {}) || [];
  }

  step(way, byHand = false) {
    const h = this.hero;
    const p = this.place;
    h.dir = way;
    h.act = null;
    const x = h.x + FACE[way][0];
    const y = h.y + FACE[way][1];
    const up = C.level(p, h.x, h.y, x, y, h.up);
    const foe = up ? null : C.foeAt(p, x, y);
    if (foe) { if (byHand || (this.goal && this.goal.foe === foe)) this.strike(foe); return false; }
    const beast = C.beastAt(p, x, y);
    if (beast) { this.shoo(beast); return false; }
    const who = C.personAt(p, x, y);
    if (who) { if (byHand && this.wants(who) && this.tick - (this.poked || -99) > 30) { this.poked = this.tick; this.letGo(); this.meet(who); } return false; }
    const boat = C.boatAt(p, x, y);
    if (boat && boat.move > 0) return false;
    if (C.boatAt(p, h.x, h.y) && C.boatAt(p, h.x, h.y).move > 0) return false;
    this.idle = 0;
    const e = C.exitAt(p, x, y);
    if (e && e.shut) { if (byHand || this.goal) { this.halt(); this.notYet(); } return false; }
    const k = C.tileAt(p, x, y);
    if (C.cartAt(p, x, y)) { if (byHand) this.getIn(); return false; }
    if (C.solid(p, x, y)) { if (byHand) this.poke(x, y); return false; }
    if (up === null) return false;
    h.up = up;
    h.fx = h.x;
    h.fy = h.y;
    h.x = x;
    h.y = y;
    h.pace = p.follow ? (this.ui.speech ? 26 : 15) : this.running ? RUN : WALK; // nobody hurries, going home
    h.go = h.pace;
    // A floor that was only ever going to take it once.
    if (C.tileAt(p, h.fx, h.fy) === "%") { p.gone.push(h.fy * p.w + h.fx); this.noise("crumble"); this.puff(h.fx, h.fy, "#b89060", 8); }
    this.noise("step", k === "," ? "grass" : k === "=" || up || k === "I" ? "wood" : k === ";" ? "stone" : p.under ? "cellars" : { wick: "kingdom" }[p.look] || p.look);
    if (k === ",") this.puff(x, y, { desert: "#e8cc6c", field: "#f4cc64", seaside: "#b0d490" }[p.look] || "#a8c46a", 3);
    else if (["desert", "seaside"].includes(p.look) && !p.under && [".", "w"].includes(p.t[y][x])) { this.prints.push([h.fx, h.fy, way, this.tick]); if (this.prints.length > 40) this.prints.shift(); if (this.running) this.puff(h.fx, h.fy, "#f0dcb0", 3); }
    return true;
  }

  notYet() {
    if (this.shutTold && this.tick - this.shutTold < 120) return;
    this.shutTold = this.tick;
    this.noise("no");
    this.ui.toast(this.place.lamps && !this.place.opened ? "Shut. The fires are still out." : "Not yet. Somebody's in the way.");
  }

  // Standing on a new tile. True if that changed everything.
  arrive() {
    const p = this.place;
    const h = this.hero;
    const e = C.exitAt(p, h.x, h.y);
    if (e) { this.leave(e); return true; }
    const l = C.linkAt(p, h.x, h.y);
    if (l && !l.shut) { this.climb(l); return true; }
    const o = C.thingAt(p, h.x, h.y);
    if (o && o.flat) this.tread(o);
    this.snag(p.t[h.y][h.x]);
    this.gulls();
    this.passing();
    if (this.running && h.up) { this.noise("creaky"); this.tip("creak"); }
    this.greet();
    // Fast asleep isn't the same as deaf.
    if (this.running && !this.quiet) for (const f of p.foes) if (!f.gone && f.state === "asleep" && away(f, h) <= 2) this.wakes(f, 50);
    if (this.running && !this.quiet) for (const f of p.foes) if (!f.gone && ["round", "back"].includes(f.state) && away(f, h) <= 3 && !C.seenBy(p, f).length) C.noise(p, h.x, h.y, 3);
    if (this.sprung()) return true;
    return this.spotted();
  }

  wakes(f, wait = 60) {
    if (f.state !== "asleep") return;
    Object.assign(f, { state: "hunt", quick: true, sight: 3, wait, until: this.tick + 800 });
    this.noise("growl");
    this.shake = 6;
    this.ui.toast(S.FINDS.lid);
  }

  // Too near a nest, and the whole bay hears about it.
  gulls() {
    const p = this.place;
    const h = this.hero;
    const n = p.things.find((o) => o.name === "nest" && !(o.cool > this.tick) && Math.max(Math.abs(o.x - h.x), Math.abs(o.y - h.y)) <= 1);
    if (!n) return;
    n.cool = this.tick + 420;
    n.up = this.tick;
    this.shake = 6;
    this.noise("gulls");
    this.puff(n.x, n.y - 1, "#ffffff", 14);
    this.tip("nest");
    this.tellOn();
  }

  // Step on one path and the other one grows shut.
  snag(k) {
    const p = this.place;
    const other = { p: "q", q: "p", y: "z", z: "y" }[k];
    if (!other || p.grown.includes(other) || p.grown.includes(k)) return;
    p.grown.push(other);
    this.noise("creaky");
    this.shake = 6;
    p.t.forEach((r, y) => r.forEach((c, x) => { if (c === other) this.puff(x, y, "#6cae48", 6); }));
    this.save();
  }

  get quiet() { return this.place.weather === "rain"; }

  reach() {
    const g = this.goal;
    const h = this.hero;
    this.halt();
    if (!g) return;
    const o = g.foe || g.who || g.thing;
    if (!o && g.poke && Math.abs(g.poke[0] - h.x) + Math.abs(g.poke[1] - h.y) === 1) { h.dir = C.dirTo(h, g.poke); this.poke(...g.poke); return; }
    if (!o) return;
    h.dir = o.w > 1 || o.h > 1 ? this.facing(o) : C.dirTo(h, [o.x, o.y]);
    if (g.foe) { if (!g.foe.gone) this.strike(g.foe); } else if (g.who) this.meet(g.who); else this.use(g.thing);
  }

  facing(o) { const h = this.hero; return h.y > o.y + o.h - 1 ? "u" : h.y < o.y ? "d" : h.x < o.x ? "r" : "l"; }

  /* ---------- being seen ---------- */

  // Somebody was in there the whole time.
  sprung() {
    const h = this.hero;
    const f = this.place.foes.find((o) => !o.gone && o.state === "lurk" && away(o, h) <= 1);
    if (!f) return false;
    this.halt();
    this.busy = true;
    f.state = "alert";
    f.sight = 3;
    h.dir = C.dirTo(h, [f.x, f.y]);
    h.act = "startled";
    h.since = (this.tick * 1000) / 60;
    this.noise("jump");
    this.puff(f.x, f.y, "#a8c46a", 12);
    const yelp = V.now(this.run, `jumped/${this.stop.id}`, 0.4) && V.say(this.run, "jumped", this.stop.id);
    if (yelp) this.ui.talk([yelp], { short: true });
    this.frames(yelp ? 56 : 30).then(() => { this.busy = false; h.act = null; this.fight(f, "ambush"); });
    return true;
  }

  spotted() {
    if (this.busy || this.ui.open || this.mode !== "walk" || this.riding) return false;
    const h = this.hero;
    const p = this.place;
    for (const f of p.foes) {
      if (f.gone || f.state === "alert") continue;
      if (f.cool > this.tick) continue;
      // Nobody looks twice at somebody with a tray, as long as they keep moving.
      if (this.tray && f.state !== "hunt" && !f.boss && this.idle < 55) continue;
      const close = f.state === "hunt" && away(f, h) <= 1 && !h.up && C.joins(p, f.x, f.y, h.x, h.y);
      if (h.up || (!close && !C.seenBy(p, f, this.unseenBy()).some(([x, y]) => x === h.x && y === h.y))) continue;
      if (f.watcher) { this.told(f); continue; }
      if (f.boss) { this.boss(f); return true; }
      this.caught(f);
      return true;
    }
    if (p.beam && !(p.beam.cool > this.tick) && C.inBeam(p, h.x, h.y)) { p.beam.cool = this.tick + 260; this.shake = 6; this.tellOn(h); }
    return false;
  }

  // The big eye can't touch you. It just tells everybody.
  told(f) {
    f.cool = this.tick + 300;
    f.state = "alert";
    this.tip("watcher");
    this.tellOn();
    this.frames(70).then(() => { if (!f.gone) f.state = "round"; });
  }

  tellOn() {
    this.noise("spotted");
    const who = this.place.foes.filter((o) => !o.gone && !o.watcher && !o.boss && ["round", "heard", "back", "asleep"].includes(o.state)).sort((a, b) => away(a, this.hero) - away(b, this.hero))[0];
    if (who) { who.state = "hunt"; who.quick = true; who.until = this.tick + 420; who.wait = 10; }
  }

  // Whoever's near enough to hear it comes too.
  joiners(f) {
    if (f.boss) return [];
    const most = this.stop.step < 3 ? 2 : 3;
    const out = [];
    let n = f.party.length;
    for (const o of this.place.foes) {
      if (o === f || o.gone || o.boss || o.watcher || ["lurk", "asleep"].includes(o.state) || n + o.party.length > most || away(o, f) > (this.stop.step < 2 ? 3 : 4)) continue;
      out.push(o);
      n += o.party.length;
    }
    return out;
  }

  // Seen by a Warden: the chest locks itself, and the next one along looks round.
  tripped(f) {
    const p = this.place, h = this.hero;
    for (const o of p.things) if (o.vault && !o.open && !o.locked) { o.locked = true; this.noise("knock"); }
    const next = p.foes.filter((o) => o !== f && !o.gone && o.still).sort((a, b) => away(a, h) - away(b, h))[0];
    if (next) { next.face = next.dir = Math.abs(h.x - next.x) > Math.abs(h.y - next.y) ? (h.x > next.x ? "r" : "l") : h.y > next.y ? "d" : "u"; next.wait = 240; }
  }

  // It walks over, the way they do.
  async caught(f) {
    this.busy = true;
    this.halt();
    const h = this.hero;
    this.w.stats.seen += 1;
    if (this.tray) { this.tray = false; this.hero.held = null; this.noise("rattle"); this.ui.talk([[f, S.FINDS.drink]], { short: true }); await this.frames(50); }
    const more = f.still ? [] : this.joiners(f);
    if (f.still) this.tripped(f);
    for (const o of [f, ...more]) Object.assign(o, { state: "alert", go: 0, fx: o.x, fy: o.y });
    h.act = "startled";
    h.since = (this.tick * 1000) / 60;
    this.band("scene", null);
    this.noise("spotted");
    const yelp = !this.ui.speech && V.now(this.run, `spotted/${this.stop.id}`, 0.34) && V.say(this.run, "spotted", this.stop.id);
    if (yelp) this.ui.talk([yelp], { short: true });
    await this.frames(more.length || yelp ? 44 : 32);
    const way = C.route(this.place, [f.x, f.y], [h.x, h.y], { near: true, foes: false }) || [];
    for (const [x, y] of way) {
      f.face = C.dirTo(f, [x, y]);
      Object.assign(f, { fx: f.x, fy: f.y, x, y, go: 9, pace: 9 });
      for (let k = 0; k < 9; k += 1) { await this.frames(1); f.go = 8 - k; }
      Object.assign(f, { go: 0, pace: 0, fx: f.x, fy: f.y });
    }
    h.dir = C.dirTo(h, [f.x, f.y]);
    h.act = null;
    this.busy = false;
    this.fight(f, "seen", more);
  }

  // You got there first, if it hasn't seen you.
  strike(f) {
    if (this.busy || f.gone) return;
    this.halt();
    if (f.boss) { this.boss(f, f.den ? "behind" : "seen"); return; }
    if (this.tray) { this.tray = false; this.hero.held = null; this.noise("rattle"); }
    Object.assign(f, { go: 0, fx: f.x, fy: f.y });
    this.fight(f, f.state === "hunt" ? "seen" : "behind");
  }

  hurt(n, gently = false) {
    const r = this.run;
    r.hp = Math.max(gently ? 1 : 0, r.hp - n);
    this.hero.flash = 14;
    this.shake = 10;
    this.noise("ouch");
    this.ui.refresh();
    if (r.hp <= 0) this.lost();
  }

  toStart() { const h = this.hero; [h.x, h.y] = this.place.start; Object.assign(h, { fx: h.x, fy: h.y, go: 0, dir: "u", act: null }); this.halt(); this.snapCam(); }

  // In the water. You can swim. You can't swim well.
  async swept() {
    if (this.busy) return;
    this.busy = true;
    this.halt();
    this.noise("splash");
    this.puff(this.hero.x, this.hero.y, "#e8fbff", 16);
    this.hero.off = true;
    await this.frames(24);
    await this.fadeTo(16);
    this.hero.off = false;
    this.toStart();
    this.hurt(SWIM, true);
    await this.fadeTo(0);
    this.busy = false;
    this.ui.toast(S.FINDS.swim);
    this.mutter("wet", { odds: this.w.wet ? 0.3 : 1 }); this.w.wet = true;
    this.save();
  }

  /* ---------- fights ---------- */

  async fight(f, how, more = []) {
    if (this.mode !== "walk") return;
    const { run, stop } = this;
    this.mode = "fight";
    this.busy = true;
    this.halt();
    this.letGo();
    this.w.stats.fights += 1;
    const all = [f, ...more];
    this.ui.hushAll();
    if (stop.type === "cave" && !f.boss) how = "even";
    if (!this.past.tips[`how-${how}`] && S.SEEN[how]) { this.past.tips[`how-${how}`] = true; this.keepPast(); }
    this.ui.flash(f.boss && !(f.den && how === "behind") ? "" : S.SEEN[how]);
    Log.seen(all.flatMap((o) => o.party), how);
    this.band("scene", null);
    await this.frames(18);
    this.eye = [(f.x + this.hero.x) * 8, (f.y + this.hero.y) * 8 - 6]; // it closes on the two of you
    await this.fadeTo(16);
    this.eye = null;
    this.band("scene", f.boss ? null : this.tuneName()); // a boss brings their own
    if (!f.boss) this.band("heat", 1);
    this.ui.quietly(true);
    const was = this.inBag();
    const { result } = await (this.fightWith || Fights.start)({ run, foes: all.flatMap((o) => o.party), how: (f.boss && !(f.den && how === "behind")) || stop.type === "cave" ? "even" : how, boss: !!f.boss, gift: f.boss ? undefined : f.reward, hard: !!f.den || all.some((o) => o.heavy && o.reward === "keep"), name: `${stop.id}.${this.room.at}.${f.i}`, area: this.place.under ? this.place.look : stop.area, sky: this.sky() });
    this.ui.quietly(false);
    this.band("heat", 0);
    if (result === "lost") { this.busy = false; this.lost(); return; }
    this.mode = "walk";
    if (result === "won") for (const o of all) { o.gone = true; this.puff(o.x, o.y, "#fff2c0", 10); }
    else { for (const o of all) { o.state = "round"; o.at = 0; [o.x, o.y] = o.home; Object.assign(o, { fx: o.x, fy: o.y, go: 0, cool: this.tick + 200, wait: 60 }); } this.toStart(); }
    this.tune();
    this.ui.refresh();
    if (f.boss && result === "won") this.bossDown(f);
    else if (result === "won") {
      if (run.hp <= run.max * 0.3 && this.w.low !== stop.step) { this.w.low = stop.step; this.mutter("low"); } else this.mutter("won", { odds: 0.16 });
      this.noticed(was);
    }
    await this.fadeTo(0);
    this.busy = false;
    if (result === "won" && stop.ending === "top") { this.top(f); return; }
    if (result === "won" && stop.ending === "her") { this.cured(); return; }
    this.save();
  }

  // What it's like in here: a fight has the same light and the same weather.
  sky() { const p = this.place; const under = !!p.under || p.look === "inside" || C.INSIDE.has(p.look); return { weather: under ? "" : p.weather || "", hour: p.hour || this.stop.hour || "day", under, dark: !!p.dark, way: p.way, look: p.look, seed: this.run && this.run.seed, fog: (p.weather || (this.road && this.road.legs && (this.road.legs.find((l) => l.step === this.stop.step && l.area === this.stop.area) || {}).weather)) === "fog" }; }

  async boss(f, how = "seen") {
    if (this.busy) return;
    this.busy = true;
    this.halt();
    const id = f.lead;
    const met = this.past.bosses[id];
    const L = (met && S.LAIR_AGAIN[id]) || (S.LAIR[id] && (S.LAIR[id][this.stop.area] || S.LAIR[id].any)) || ["You again.", "No? Somebody like you."];
    this.past.bosses[id] = (met || 0) + 1;
    this.keepPast();
    f.state = "alert";
    this.band("scene", null);
    this.noise("spotted");
    this.shake = 18;
    this.noise(id);
    await this.frames(20);
    const mine = V.BOSS[id] && V.line(this.run, V.BOSS[id][0]);
    this.ui.talk([...L.map((text) => [f, text]), ...(mine ? [mine] : [])]);
    await this.frames(60);
    await this.until(() => !this.ui.speech); // a tap goes on to the next
    if (this.stop.ending === "her") {
      await this.until(() => !this.ui.speech);
      await this.fadeTo(16);
      this.band("scene", null);
      this.band("jingle", "grows");
      await this.page("change");
    }
    this.busy = false;
    this.fight(f, how);
  }

  bossDown(f) {
    const p = this.place;
    p.done = true;
    p.exits.forEach((e) => { e.shut = false; });
    this.noise("gateup");
    if (!this.stop.ending) { this.ui.toast(S.LAIR_WON[f.lead] || "The road's clear."); if (V.BOSS[f.lead] && V.BOSS[f.lead][1]) this.mutter(V.BOSS[f.lead][1]); }
  }

  /* ---------- the top of the tower ---------- */

  // He's down, and laughing. She's out, the lamp's lit, and it's only the walk home now.
  async top() {
    this.busy = true;
    this.halt();
    await this.fadeTo(16);
    this.band("scene", null);
    fetchMoment("tower"); // the next one's pictures
    await this.page("freed");
    this.band("scene", this.air("lit"));
    await this.page("tower");
    this.run.hp = this.run.max;
    this.w.flags.tower = true;
    const next = Road.following(this.road, this.stop)[0];
    this.enter(next, true);
    await this.dry();
    this.behind();
    this.ui.along = true;
    this.ui.banner(Road.PLACES.homeward.name, [this.chapterOf(next), Road.PLACES.homeward.line], true);
    await this.fadeTo(0);
    this.busy = false;
  }

  /* ---------- the way home ---------- */

  // She walks where you've walked, a step after you.
  behind() {
    const p = this.place;
    const h = this.hero;
    if (p.follow) return;
    p.follow = { who: "becalyn", x: h.x, y: Math.min(p.h - 1, h.y + 1), dir: "u", w: 1, h: 1, follow: true, fx: h.x, fy: h.y + 1, go: 0, pace: WALK, trail: [[h.x, h.y]], said: -99, told: Math.min(S.HOMEWARD.length - 1, S.HOMEWARD.filter(([at]) => 1 - h.y / (p.h - 2) > at + 0.1).length) }; // come back halfway and she carries on from there
    p.people.push(p.follow);
  }

  // Going home you hear her out: you stand and wait for the end of it before you're far enough for the next, and you don't leave the road till she's stopped walking. A tap on her words still goes on.
  lingers(way) {
    const p = this.place, f = p.follow, h = this.hero, to = this.path && this.path[0];
    if (!f || !(way ? way === "u" : this.goal && to && to[1] < h.y)) return false;
    const L = S.HOMEWARD, next = h.y - 1;
    if (this.ui.speech ? 1 - next / (p.h - 2) >= (L[f.told] || [0.97])[0] : next <= (p.exits[0] || { y: 0 }).y && !(f.off && this.tick - f.off > 110)) { h.dir = h.y < f.y && this.ui.speech ? "d" : "u"; return true; }
    return false;
  }

  // Funny first. Then less. Then there's only one of you walking.
  trails() {
    const p = this.place;
    const f = p.follow;
    const h = this.hero;
    const up = 1 - h.y / (p.h - 2);
    f.how = Math.max(f.how || 0, up);
    if (f.go > 0) f.go -= 1;
    if (!f.stay) {
      const last = f.trail[f.trail.length - 1];
      if (h.x !== last[0] || h.y !== last[1]) f.trail.push([h.x, h.y]);
      if (!f.go && f.trail.length > 2) {
        const [x, y] = f.trail.shift();
        if (x !== f.x || y !== f.y) Object.assign(f, { dir: C.dirTo(f, [x, y]), fx: f.x, fy: f.y, x, y, pace: h.pace, go: h.pace });
      }
    }
    // The ones who used to chase you put their heads down as you go by.
    for (const o of p.things) if (o.name === "warden" && !o.met && Math.abs(h.y - o.y) < 2) { o.met = this.tick; this.noise("stonetap"); }
    const L = S.HOMEWARD;
    if (f.told < L.length && up >= L[f.told][0] && !this.ui.speech) {
      const back = L[f.told][2] && V.line(this.run, L[f.told][2]);
      this.ui.talk([[f, L[f.told][1]], ...(back ? [back] : [])]);
      f.told += 1;
      if (f.told === 3) this.noise("rustle");
      if (f.told === 4) this.band("energy", 0);
      if (f.told === L.length) { f.stay = this.tick; f.dir = "d"; }
    }
    if (f.stay && !f.off && !this.ui.speech && (h.y < f.y - 4 || this.tick - f.stay > 420)) { f.off = this.tick; this.band("scene", null); this.ui.toast(S.HOMEWARD_STILL); }
  }

  // It's out of her. And then you really do go home.
  async cured() {
    this.busy = true;
    this.halt();
    await this.fadeTo(16);
    this.band("scene", "cured");
    await this.page("cure");
    this.band("scene", "ending");
    this.band("energy", 2);
    await this.page("home");
    this.ends("home");
  }

  until(f) { return new Promise((r) => { const look = () => { if (f()) r(); else this.frames(4).then(look); }; look(); }); }

  // Walk somewhere on your own two feet, in a scene.
  async stroll(x, y) {
    const h = this.hero;
    for (const [a, b] of C.route(this.place, [h.x, h.y], [x, y], { foes: false, up: !!h.up }) || []) {
      h.dir = C.dirTo(h, [a, b]);
      Object.assign(h, { fx: h.x, fy: h.y, x: a, y: b, go: 14, pace: 14 });
      this.noise("step", "stone");
      for (let k = 13; k >= 0; k -= 1) { await this.frames(1); h.go = k; }
    }
    Object.assign(h, { fx: h.x, fy: h.y, go: 0 });
  }

  // Home, and the light's on.
  ends(how) {
    this.mode = "over";
    this.busy = true;
    write(SAVE, null);
    Log.end(how);
    const all = this.road.legs.filter((l) => ["desert", "seaside", "forest", "field"].includes(l.area)).every((l) => this.run.lamps.includes(l.area));
    this.past.last = how;
    this.past.wins += 1;
    this.past.ends[how] = (this.past.ends[how] || 0) + 1;
    if (all) this.past.ends.all = (this.past.ends.all || 0) + 1;
    this.keepPast();
    this.fade = 16;
    this.ui.over(this.summary(all && this.run.lamps.length ? "all" : how));
    this.busy = false;
  }

  // Something picks you up, very carefully.
  async lost() {
    if (this.mode === "over") return;
    const fought = this.mode === "fight"; // a fight's already said it
    // In Story mode you get up again, wherever it was.
    if (!fought && this.run.mode === "story") { this.busy = true; this.halt(); const tune = this.tuneName(); await Fights.gameOver(this.run); this.run.hp = this.run.max; this.run.falls = (this.run.falls || 0) + 1; this.band("scene", tune); this.busy = false; this.ui.refresh(); this.ui.talk([V.say(this.run, "up")], { short: true }); this.save(); return; }
    this.mode = "over";
    this.busy = true;
    this.halt();
    if (!fought) { this.run.fell = null; await Fights.gameOver(this.run); }
    write(SAVE, null);
    Log.end("lost");
    this.past.last = "lost";
    this.keepPast();
    this.band("scene", null);
    this.ui.hushAll();
    await this.fadeTo(16);
    this.ui.over(this.summary("lost"));
    this.busy = false;
  }

  async stretch() {
    this.busy = true;
    this.halt();
    write(SAVE, null);
    Log.end("stretch");
    this.mode = "over";
    this.past.last = "stretch";
    this.past.ends.stretch = (this.past.ends.stretch || 0) + 1;
    this.keepPast();
    this.ui.hushAll();
    await this.fadeTo(16);
    this.band("scene", "ending");
    this.band("energy", 1);
    await this.show("sundown", 300);
    this.ui.over(this.summary("stretch"));
    this.busy = false;
  }

  summary(end) {
    const { run, road, stop } = this;
    const pick = Road.stream(`${run.seed}${stop.id}`, "lines/wake").pick(S.WAKE);
    // What it was worth goes on your own bar, whoever's road it was.
    const worth = Levels.worth(run, end);
    const story = run.mode === "story"; // it unlocks nothing
    const won = { ...Levels.gain(story ? { ...this.past } : this.past, story ? 0 : worth.all), worth: story ? { rows: [], all: 0 } : worth };
    this.keepPast();
    const mine = end === "stretch" ? null : V.say(run, end === "lost" ? "lost" : "home", stop.id);
    return { end, mine, won, word: this.w.word, mode: run.mode, chapter: this.chapterOf(stop), where: stop.name, area: Road.PLACES[stop.area].name, wake: pick, stats: this.w.stats, fell: run.fell || null, lamps: run.lamps.length, cards: run.deck.length, odd: road.odd ? Road.ODD[road.odd].was : "" };
  }

  /* ---------- the clock ---------- */

  puff(x, y, c, n = 10) { for (let i = 0; i < n; i += 1) this.sparks.push({ x: x * T + 3 + ((i * 7) % 11), y: y * T + 8, vx: Math.cos(i * 2.4) * 0.6, vy: -0.3 - (i % 4) * 0.22, g: 0.05, life: 16 + (i % 5) * 3, c, big: i % 3 === 0 }); }

  update() {
    this.tick += 1;
    if (this.fadeGoal !== undefined && this.fade !== this.fadeGoal) this.fade += Math.sign(this.fadeGoal - this.fade);
    if (this.fadeDone && this.fade === this.fadeGoal) { const f = this.fadeDone; this.fadeDone = null; f(); }
    if (this.shake > 0) this.shake -= 1;
    if (this.hero.flash > 0) this.hero.flash -= 1;
    if (this.later.length) { const now = this.later.filter((l) => l.at <= this.tick); if (now.length) { this.later = this.later.filter((l) => l.at > this.tick); now.forEach((l) => l.r()); } }
    if (this.sparks.length) {
      for (const p of this.sparks) { p.x += p.vx || 0; p.y += p.vy || 0; p.vy = (p.vy || 0) + (p.g || 0); p.life -= 1; }
      this.sparks = this.sparks.filter((p) => p.life > 0);
    }
    if (this.cut) { const c = this.cut; c.age += 1; c.all = (c.all || 0) + 1; if (c.age >= c.long && c.done) { const d = c.done; c.done = null; d(); } return; }
    if (this.place && this.mode === "title") { this.snapCam(); return; }
    if (this.mode !== "walk") return;
    this.w.stats.ticks += 1;
    const p = this.place;
    this.idle = this.hero.go > 0 ? 0 : (this.idle || 0) + 1;
    if (this.tick - (this.looked || 0) >= 24) { this.looked = this.tick; this.lookAhead(); }
    if (this.making) this.make(); else if (this.tick % 3 === 0 && !this.busy && this.view.rehearse) this.practise();
    if (this.mine && this.tick % 10 === 0) this.mutters();
    if (p.glim) p.torchAt = this.run.torchUp ? [this.hero.x, this.hero.y] : null;
    if (p.chimes && this.tick % 96 === 0) this.ring(p);
    if (p.glim && this.tick % 40 === 0) this.relight(p);
    if (!this.ui.open) {
      if (!this.busy) {
        this.world(p);
        for (const f of p.foes) {
          if (f.state === "hunt" && f.until && this.tick > f.until) { f.state = "back"; f.quick = false; f.path = C.route(p, [f.x, f.y], f.home, { foes: false }) || []; }
          if (!f.boss || f.den) C.stepFoe(p, f, [this.hero.x, this.hero.y, this.hero.up]);
        }
        this.beasts(p);
        this.walk();
        if (p.follow) this.trails();
        if (this.hero.go === 0 && !this.busy) this.spotted();
      }
    }
    if (this.tick % 10 === 0) this.shine();
    if (this.tick % 20 === 0) { this.listen(); if (this.tips && this.tips.length && !this.busy && !this.ui.open && !this.ui.saying) { const id = this.tips.shift(); this.tip(id); } this.hintNear(); }
    if (this.slide) return;
    // It moves when you do and stops when you do. Only a long way off does it hurry.
    const [gx, gy] = this.camGoal();
    const near = (a, b) => { const d = b - a; const most = Math.max(2.6, Math.abs(d) * 0.12); return Math.abs(d) <= most ? b : a + Math.sign(d) * most; };
    this.cam.x = near(this.cam.x, gx);
    this.cam.y = near(this.cam.y, gy);
  }

  // Wind, water and boats.
  world(p) {
    const h = this.hero;
    const on = C.boatAt(p, h.x, h.y);
    // Nobody pulls away while you've one foot on it.
    if (h.go > 0 && !h.rode) for (const b of p.boats) if (b.move === 0 && (b === on || b === C.boatAt(p, h.fx, h.fy))) b.wait = Math.max(b.wait, 2);
    for (const n of C.weather(p)) {
      if (n === "whistle") this.noise("wind", 0);
      else if (n === "gust") { this.noise("wind", 1); this.tip("gust"); } else if (n === "bell") { this.noise("bellbuoy"); this.tip("tide"); } else if (n === "tide") this.noise("wave"); else if (n === "draws") { this.noise("bellbuoy"); this.tip("surf"); } else if (n === "left") this.washedUp(p); else if (n === "wave" && this.tick % 2) this.noise("splash"); else if (n === "bump") this.noise("creaky"); else this.carted(n);
    }
    if (this.riding) { const { cart } = p; Object.assign(h, { x: cart.x, y: cart.y, fx: cart.fx, fy: cart.fy, go: cart.move, pace: C.CART }); if (this.wantOut && !cart.move) this.getOut(...this.wantOut); return; }
    if (on && on.move === (on.pace || C.BOAT) && h.go === 0) { const [dx, dy] = FACE[on.went]; Object.assign(h, { fx: h.x, fy: h.y, x: h.x + dx, y: h.y + dy, go: (on.pace || C.BOAT) + 1, pace: on.pace || C.BOAT, rode: true }); }
    if (h.go === 0 && p.tide && C.tileAt(p, h.x, h.y) === "~") { if (p.tide.surf) this.doused(p); else this.swept(); }
    if (p.tide && p.tide.surf && p.tide.level) this.prints = this.prints.filter(([x, y]) => !C.underWater(p, x, y));
    if (this.tick % 30 === 0) { this.prints = this.prints.filter((q) => this.tick - q[3] < 700); this.rings = this.rings.filter((q) => this.tick - q[2] < 50); }
    this.standing(p);
  }

  // A wave's got you. It puts you down further up the beach, minus something.
  doused(p) {
    const h = this.hero;
    if (this.busy) return;
    let best = null;
    for (const k of C.reachable(p, [h.x, h.y]).keys()) { const [x, y] = [k % p.w, Math.floor(k / p.w)]; if (p.t[y][x] === "w" || C.solid(p, x, y) || C.foeAt(p, x, y) || C.exitAt(p, x, y)) continue; const d = Math.abs(x - h.x) + Math.abs(y - h.y) * 1.4 - (y > h.y ? 0.5 : 0); if (!best || d < best[0]) best = [d, x, y]; }
    this.halt();
    this.letGo();
    this.noise("splash");
    this.puff(h.x, h.y, "#e8fbff", 16);
    this.shake = 6;
    if (!best) return;
    Object.assign(h, { fx: h.x, fy: h.y, x: best[1], y: best[2], go: 18, pace: 18, act: "startled", since: (this.tick * 1000) / 60 });
    this.frames(24).then(() => { if (h.act === "startled") h.act = null; });
    const r = this.run;
    const n = (this.w.doused = (this.w.doused || 0) + 1);
    if (r.coins > 0) { this.coins(-Math.min(3, r.coins)); this.ui.toast(S.SURF.coins[n % S.SURF.coins.length]); } else this.ui.toast(S.SURF.nothing);
  }

  // What the last wave left. The next one wants it back.
  washedUp(p) {
    for (const o of p.things) if (o.name === "shell") o.off = true;
    p.things = p.things.filter((o) => o.name !== "shell");
    const n = p.tide.n || 0;
    if (chance(n, p.w, 5) > 0.7) return;
    const spots = [...p.tide.far].filter(([k, d]) => d > 0 && d <= p.tide.reach && p.t[Math.floor(k / p.w)][k % p.w] === "w").map(([k]) => [k % p.w, Math.floor(k / p.w)]).filter(([x, y]) => Math.abs(y - this.hero.y) < 8);
    if (!spots.length) return;
    const [x, y] = spots[Math.floor(chance(n, p.h, 6) * spots.length)];
    p.things.push({ name: "shell", what: chance(n, 3, 7) < 0.2 ? "bottle" : "shell", x, y, w: 1, h: 1, flat: true });
  }

  // People face the way you'd meet them, and have a look about now and then.
  standing(p) {
    for (const o of p.people) {
      if (o.off || o.follow || o.turned > this.tick || o.act) continue;
      const beat = (this.tick + o.x * 97 + o.y * 61) % 520;
      o.dir = beat < 46 && o.rest !== "u" ? ((o.x + Math.floor(this.tick / 520)) % 2 ? "l" : "r") : o.rest || "d";
    }
  }

  /* ---------- everything answers ---------- */

  // Walking into it is touching it.
  poke(x, y) {
    const p = this.place;
    const o = C.thingAt(p, x, y);
    if (o && !o.flat && this.uses(o)) { if (this.tick - (this.poked || -99) > 30) { this.poked = this.tick; this.letGo(); this.halt(); this.use(o); } return; }
    const how = TOUCH[nameAt(p, x, y)];
    if (!how || !how.breaks) return;
    p.smashed.push(y * p.w + x);
    this.smash({ x, y }, how);
  }

  // A crate, a barrel or a pot. There's always something in it.
  smash(o, how) {
    if (!this.quiet) C.noise(this.place, o.x, o.y, how.far);
    this.noise(how.broke);
    this.puff(o.x, o.y, how.puff, 16);
    const name = `${this.stop.id}.${this.room.at}.${o.x}.${o.y}`;
    // HP, coins, or once in a while a card or an item. It's yours already, and the box says which.
    const got = Fights.pickup(this.run, name);
    this.ui.refresh();
    if (got.hp) this.puff(this.hero.x, this.hero.y, "#f59a9a", 8);
    this.broke();
    this.ui.toast(got.text);
    this.save();
  }

  // Does this do anything, right now? If it does it shines, it has a word on
  // the button, and touching it works. If it doesn't, it's scenery.
  uses(o) {
    if (o.off) return false;
    switch (o.name) {
      case "chest": case "hum-chest": return !o.open;
      case "torch": case "lever": case "mirror": case "crate": case "barrel": case "pot": case "tray": case "shell": return true;
      case "torch-stand": return !o.lit && !!this.run.torch;
      case "candle": return !!this.place.glim;
      case "odd": return !o.done;
      case "bonfire": return !this.w.flags[`warm${this.stop.id}`];
      case "bench": case "steps": case "gatehouse": return !!o.sit && !this.w.flags[`sat${this.stop.id}`];
      case "table": return !!o.soup && !o.used;
      default: return false;
    }
  }

  named(o, c) { const n = this.ui.called(o); if (n && c.dataset) c.dataset.name = n; return c; }

  // People with something for you, and not only something to say.
  wants(o) {
    return o.role === "shop" || (!!o.is && !o.done);
  }

  // Tell the drawing which ones those are.
  shine() {
    const { place: p, hero: h } = this;
    for (const o of p.things) o.use = this.uses(o) && (o.name !== "candle" || away(o, h) <= 3);
    for (const o of p.people) o.use = this.wants(o);
    for (const l of Object.values(p.links)) l.use = !l.shut && !["door", "ladder", "gap", "stairs"].includes(l.name);
  }

  // Anything that stirs when you brush past it.
  nudge(x, y) {
    const how = TOUCH[nameAt(this.place, x, y)];
    if (!how) return;
    (this.wob = this.wob || new Map()).set(`${x},${y}`, [this.tick, how.move]);
    if (how.puff) this.puff(x, y, how.puff, 3);
    if (how.noise) this.noise(how.noise);
  }

  // Things that notice you going by.
  passing() {
    const h = this.hero;
    const p = this.place;
    for (const [dx, dy] of Object.values(FACE)) {
      const [x, y] = [h.x + dx, h.y + dy];
      const name = nameAt(p, x, y);
      if (!name) continue;
      if (name === "water") { if (chance(x + this.tick, y, 2) < 0.12) { this.rings.push([x, y, this.tick]); if (chance(x, y + this.tick, 4) < 0.4) this.noise("plop"); } } else if (TOUCH[name] && TOUCH[name].kind === "pass") { this.wob = this.wob || new Map(); if (this.tick - ((this.wob.get(`${x},${y}`) || [-99])[0]) > 60) this.nudge(x, y); }
    }
    // Washing you brush past, a pot you clip.
    for (const o of p.things) {
      if (o.off || !TOUCH[o.name] || TOUCH[o.name].kind !== "pass" || o.name === "nest") continue;
      if (h.x < o.x - 1 || h.x > o.x + (o.w || 1) || Math.abs(h.y - o.y) > 1) continue;
      this.wob = this.wob || new Map();
      this.wob.set(`${o.x},${o.y}`, [this.tick, TOUCH[o.name].move]);
      if (this.tick - (o.brushed || -99) > 40) { o.brushed = this.tick; this.noise(TOUCH[o.name].noise); }
    }
  }

  // What the sand merchant's up to.
  carted(n) {
    const { cart } = this.place;
    if (!cart) return;
    if (n === "roll") { if (cart.at % 2) this.noise("chirp"); } else if (n === "tea") { this.noise("place"); this.ui.talk([[cart, S.CART.tea[cart.at % S.CART.tea.length]]], { short: true }); } else if (n === "looks" && this.riding) {
      this.ui.talk([[cart, S.CART.found]], { short: true });
      this.getOut(this.hero.x, this.hero.y + 2);
      this.tellOn();
    } else if (n === "ready" && !this.riding) this.ui.talk([[cart, S.CART.ready]], { short: true });
    else if (n === "there" && this.riding) { this.ui.talk([[cart, S.CART.there]], { short: true }); this.getOut(this.hero.x, this.hero.y - 2); }
  }

  hintNear() {
    if (this.stop.type !== "danger" && this.stop.type !== "cave") return;
    const { place: p, hero: h } = this;
    if (this.busy || this.ui.open || this.ui.saying) return;
    const f = p.foes.find((o) => !o.gone && o.state === "round" && !o.watcher && away(o, h) <= 4);
    if (f && !this.past.tips.behind) this.tip("behind");
    else if (C.tileAt(p, h.x, h.y) === ",") this.tip("grass");
  }

  draw() {
    if (this.mode === "title") TITLE(this.view, this);
    else if (this.cut) CUTS[this.cut.id](this.view, this.cut, this);
    else if (this.place) this.view.draw(this);
  }

  /* ---------- beasts ---------- */

  beasts(p) {
    const h = this.hero;
    for (const b of p.animals || []) {
      if (b.off) continue;
      if (b.go > 0) { b.go -= 1; if (b.go === 0) { b.fx = b.x; b.fy = b.y; } continue; }
      if (b.path && b.path.length) { const [x, y] = b.path.shift(); b.dir = C.dirTo(b, [x, y]); Object.assign(b, { fx: b.x, fy: b.y, x, y, go: b.quick ? 6 : 16, pace: b.quick ? 6 : 16 }); continue; }
      b.quick = false;
      if (b.wait > 0) { b.wait -= 1; }
      if (b.dance) {
        // Round and round, one square at a time. They wait for you. Just.
        if (b.wait > 0) continue;
        const d = b.dance[b.at % 4];
        const [x, y] = [b.x + FACE[d][0], b.y + FACE[d][1]];
        b.dir = d;
        if (C.solid(p, x, y) || C.foeAt(p, x, y) || C.beastAt(p, x, y) || (x === h.x && y === h.y)) { b.wait = 20; if (C.solid(p, x, y)) b.at += 1; continue; }
        Object.assign(b, { fx: b.x, fy: b.y, x, y, go: 22, pace: 22, wait: 10 });
        b.at += 1;
      } else if (b.who === "goose") {
        if (away(b, h) <= 2 && !(b.cool > this.tick)) { b.cool = this.tick + 280; b.dir = C.dirTo(b, [h.x, h.y]); this.noise("honk"); this.ui.talk([[b, S.GOOSE[(b.honks = (b.honks || 0) + 1) % 3]], ...(this.w.honked ? [] : [V.say(this.run, "goose")])], { short: true }); this.w.honked = true; if (!this.quiet) C.noise(p, b.x, b.y, 9); } else if (b.wait <= 0) { b.wait = 80; const d = "udlr"[(this.tick >> 4) % 4]; const [x, y] = [b.x + FACE[d][0], b.y + FACE[d][1]]; if (!C.solid(p, x, y) && !C.boatAt(p, x, y) && ![",", "D", "L"].includes(C.tileAt(p, x, y)) && !C.foeAt(p, x, y) && (x !== h.x || y !== h.y)) b.path = [[x, y]]; }
      }
    }
  }

  // It'll move. It won't like it.
  shoo(b) {
    if (b.dance || b.act === "sit" || b.go > 0 || (b.path && b.path.length)) return;
    const p = this.place;
    const to = Object.values(FACE).map(([dx, dy]) => [b.x + dx, b.y + dy]).filter(([x, y]) => !C.solid(p, x, y) && !C.boatAt(p, x, y) && !["D", "L"].includes(C.tileAt(p, x, y)) && !C.foeAt(p, x, y) && !C.personAt(p, x, y) && (x !== this.hero.x || y !== this.hero.y));
    if (to.length) { b.path = [to[(this.tick >> 2) % to.length]]; b.wait = 60; } else if (!C.boatAt(p, this.hero.x, this.hero.y)) {
      // Nowhere to go but where you are. You both pretend that didn't happen.
      const h = this.hero;
      const [x, y] = [h.x, h.y];
      Object.assign(h, { fx: x, fy: y, x: b.x, y: b.y, go: WALK, pace: WALK });
      Object.assign(b, { fx: b.x, fy: b.y, x, y, go: WALK, pace: WALK, wait: 60 });
    }
  }

  /* ---------- people ---------- */

  // Who says what this time. The road's word deals it, and nothing else does,
  // so a friend on the same road hears the same people say the same things.
  // What they call out as you go by, and whether they've had their turn.
  lines() {
    const { stop } = this;
    for (const p of Object.values(this.room.floors)) for (const o of [...p.people.filter((q) => stop.type !== "home" && !q.follow), ...p.things.filter((q) => q.name === "odd")]) {
      o.is = this.isFor(o);
      o.say = o.role === "shop" ? E.CAMPS[stop.area].shop[1] : o.is && o.is.hail;
      o.back = o.role === "shop" ? E.CAMPS[stop.area].shop[2] : o.is && o.is.back;
      o.done = !!this.w.flags[this.doneKey(o)];
    }
  }

  isFor(o) { return o.role === "bakes" ? E.BAKES : o.role === "charms" ? E.CHARMS : o.role === "shop" ? null : E.EVENTS[o.id || o.who]; }
  doneKey(o) { return `done${this.stop.id}/${o.id || o.role || o.who}`; }

  // Walking past is enough for them to call out. Once.
  greet() {
    const h = this.hero;
    if (this.ui.saying) return;
    const o = this.place.people.find((q) => !q.off && !q.greeted && !q.done && q.say && away(q, h) <= 3);
    if (!o) return;
    o.greeted = true;
    // And you, now and then. Never twice to the same person.
    const back = o.back && !(this.w.backed ||= []).includes(o.say) && V.now(this.run, `back/${this.doneKey(o)}`, 0.7);
    if (back) this.w.backed.push(o.say);
    this.speak(o, [o.say], back ? V.line(this.run, o.back) : null);
  }

  speak(o, list, back = null) {
    if (away(o, this.hero) < 2) { o.dir = C.dirTo(o, [this.hero.x, this.hero.y]); o.turned = this.tick + 50; }
    this.ui.talk([...list.map((t) => [o, t]), ...(back ? [back] : [])]);
  }

  // A tap on somebody. On the road that's a shop, or something happens.
  meet(o) {
    if (o.dance || o.who === "cat") return;
    if (o.who === "goose") { this.shoo(o); return; }
    if (o.follow) return;
    if (this.stop.type === "home") { if (!this.ui.speech) { const L = S.COURT.more[o.who] || ["..."]; o.n = (o.n || 0) + 1; this.speak(o, [L[(o.n - 1) % L.length]]); } return; }
    o.greeted = true;
    if (o.role === "shop") this.shop(o);
    else if (!o.done) this.happens(o);
  }

  // Two or three things you could do about it. effects.js does them.
  async happens(o) {
    if (!o.is || this.busy) return;
    const key = this.doneKey(o);
    const r = this.stream(`event/${key}`);
    const choices = o.is.choices(r, this.run).slice();
    // You can always say no, if there's no choice that's free.
    if (!choices.some((c) => Fights.can(this.run, c.does) && !c.does.some((e) => e.coins < 0 || (e.hp !== undefined && parseFloat(e.hp) < 0) || e.lose || e.curse || e.fight || c.hide))) choices.push({ say: "Not today", does: [] });
    if (o.who) o.dir = C.dirTo(o, [this.hero.x, this.hero.y]);
    Log.met(o.who ? this.ui.called(o) : o.id);
    this.noise(o.who === "owl" ? "owl" : "talk", 2);
    const i = await this.away(() => (this.eventWith || Fights.event)(this.run, { who: this.named(o, this.view.portrait(o.who ? `map/${o.who}` : `prop/${o.pic}`, this.place.look)), words: o.is.words, choices }, { name: key }));
    if (i === "lost") { this.lost(); return; }
    if (i >= 0 && choices[i].does.length) {
      o.done = true;
      this.w.flags[key] = true;
      this.w.stats.met = (this.w.stats.met || 0) + 1;
    }
    this.shine();
    this.broke();
    this.ui.refresh();
    this.save();
  }

  // The bonfire. Light it, and it's yours to sit by.
  async fire(o) {
    const { area } = this.stop;
    if (!o.lit) {
      const i = await this.away(() => (this.eventWith || Fights.event)(this.run, { who: this.view.portrait("prop/bonfire", this.place.look, "dead"), words: E.FIRE.cold.words[area], choices: [{ say: E.FIRE.cold.light, does: [{ coins: -OIL }] }, { say: E.FIRE.cold.leave, does: [] }] }, { name: `fire${this.stop.id}` }));
      if (i === 0) this.lights(o);
      return;
    }
    const i = await this.away(() => (this.eventWith || Fights.event)(this.run, { who: this.view.portrait("prop/bonfire", this.place.look, "lit"), words: E.FIRE.lit.words, choices: E.FIRE.lit.choices() }, { name: `sit${this.stop.id}` }));
    if (i >= 0) { this.w.flags[`warm${this.stop.id}`] = true; this.w.stats.sat += 1; }
    this.shine();
    this.save();
  }

  // Off to a screen that belongs to the fights, and back.
  async away(fn) {
    this.outs = (this.outs || 0) + 1;
    this.busy = true;
    this.halt();
    this.letGo();
    this.ui.hushAll();
    this.ui.quietly(true);
    let out;
    const was = this.outs === 1 && this.mode === "walk" ? this.inBag() : null;
    try { out = await fn(); } finally { this.outs -= 1; if (!this.outs) { this.ui.quietly(false); this.busy = false; } this.ui.refresh(); }
    if (was && !this.outs) this.noticed(was);
    return out;
  }

  // The right way out rings, louder the nearer you are.
  ring(p) {
    const h = this.hero;
    const near = Math.min(...p.exits.filter((e) => e.rings).map((e) => away(e, h)));
    if (near < 12) this.noise("chime", 1 - near / 12);
  }

  // Anybody carrying fire lights whatever you've put out.
  relight(p) {
    for (const f of p.foes) {
      if (f.gone || f.lead !== "torchbearer" || f.state === "asleep") continue;
      const c = p.things.find((o) => o.name === "candle" && !o.lit && away(o, f) <= 1);
      if (c) { c.lit = true; this.noise("wick"); }
    }
  }

  coins(n) { this.run.coins += n; this.broke(); this.noise("coins"); this.ui.refresh(); }
  // A bad penny only leaves when all the good ones have.
  broke() { if (this.run.coins <= 0 && this.run.deck.some((c) => c.id === "penny")) { this.drop("penny"); this.ui.toast("Not a coin left. The bad penny's gone with them."); } }
  heal(n) { const r = this.run; r.hp = Math.min(r.max, r.hp + n); this.noise("heal"); this.ui.refresh(); this.puff(this.hero.x, this.hero.y, "#f59a9a", 8); }

  hold(what, n) { this.hero.held = what; const h = this.hero; this.frames(n).then(() => { if (h.held === what) h.held = null; }); }

  /* ---------- things to do ---------- */

  // Whatever is in front of you, for the button and the little label.
  offer() {
    if (this.mode !== "walk" || this.busy || this.ui.open || !this.place) return null;
    // While somebody's talking there's only that to look at.
    if (this.ui.speech) return null;
    const h = this.hero;
    const p = this.place;
    const x = h.x + FACE[h.dir][0];
    const y = h.y + FACE[h.dir][1];
    const f = C.foeAt(p, x, y);
    if (f && !f.boss) return { word: "jump out", fn: () => this.strike(f) };
    const o = C.personAt(p, x, y);
    if (o && this.wants(o)) return { word: o.role === "shop" ? "shop" : "talk", fn: () => this.meet(o) };
    const t = C.thingAt(p, x, y) || C.thingAt(p, h.x, h.y);
    if (t) { const word = this.wordFor(t); if (word) return { word, fn: () => this.use(t) }; }
    if (this.riding) return { word: "climb out", fn: () => this.getOut(h.x, h.y - 2) };
    if (C.cartAt(p, x, y) && p.cart.state !== "there") return { word: "climb in", fn: () => this.getIn() };
    const e = C.exitAt(p, x, y);
    if (e && !e.shut) return { word: "go on", fn: () => this.step(h.dir, true) };
    return null;
  }

  act() { const o = this.offer(); if (this.ui.speech && !this.ui.open && this.tick - this.ui.speech.from > 20) this.ui.nextLine(); else if (o) o.fn(); else if (this.cut) this.turnOver(); }

  wordFor(o) {
    if (!this.uses(o)) return null;
    switch (o.name) {
      case "chest": return "open it";
      case "hum-chest": return "open it";
      case "torch": return "take it";
      case "torch-stand": return "light it";
      case "lever": return "pull it";
      case "candle": return o.lit ? "snuff it" : this.run.torch ? "light it" : null;
      case "mirror": return "turn it";
      case "odd": return o.is.word || "look";
      case "bonfire": return o.lit ? "sit by it" : "look";
      case "crate": case "barrel": case "pot": return "smash it";
      case "bench": case "steps": case "gatehouse": return "sit down";
      case "table": return "eat it";
      default: return null;
    }
  }

  tread(o) {
    if (o.name === "shell") { o.off = true; this.puff(o.x, o.y, "#ffe9f0", 8); if (o.what === "bottle") { this.noise("pick"); this.ui.toast(S.SURF.bottle[(this.w.bottles = (this.w.bottles || 0) + 1) % S.SURF.bottle.length]); this.coins(4); } else { this.coins(2); this.tip("shell"); } }
    else if (o.name === "tray" && !this.tray) { o.off = true; this.tray = true; this.hero.held = "tray"; this.noise("pick"); this.ui.toast(S.FINDS.tray); } else if (o.name === "torch") this.takeTorch(o);
  }

  use(o) {
    if (this.busy || !this.uses(o)) return;
    switch (o.name) {
      case "chest": if (o.locked) { this.noise("no"); this.ui.toast(S.FINDS.locked); } else if (!o.open) this.openChest(o); break;
      case "hum-chest": if (!o.open) this.humChest(o); break;
      case "torch": this.takeTorch(o); break;
      case "torch-stand": this.lightStand(o); break;
      case "lever": this.place.lever = this.place.lever ? 0 : 1; this.noise("lever"); this.shake = 10; if (this.place.wet) this.noise("splash"); if (!this.quiet) C.noise(this.place, o.x, o.y, 6); this.save(); break;
      case "mirror": this.turn(o); break;
      case "candle": o.lit = !o.lit; this.noise(o.lit ? "wick" : "snuff"); this.puff(o.x, o.y - 1, o.lit ? "#ffd35c" : "#b8b0c8", 6); this.save(); break;
      case "odd": this.happens(o); break;
      case "bonfire": this.fire(o); break;
      case "bench": case "steps": case "gatehouse": this.sit(o); break;
      case "crate": case "barrel": case "pot": o.off = true; this.place.t[o.y][o.x] = "."; this.smash(o, TOUCH[o.name]); break;
      case "table": o.used = true; this.ui.toast(S.FINDS.soup.join(" ")); this.heal(10); this.coins(-Math.min(1, this.run.coins)); this.save(); break;
      default:
    }
  }

  async openChest(o) {
    this.busy = true;
    this.hero.dir = this.facing(o);
    o.shaking = true;
    this.noise("rattle");
    await this.frames(26);
    o.shaking = false;
    o.open = true;
    this.noise("chest");
    this.puff(o.x, o.y, "#ffe08a", 14);
    this.band("jingle", "find");
    await this.frames(24);
    this.busy = false;
    // The lid's louder than it looks. Whoever was sleeping on it hears about it.
    const near = this.place.foes.find((f) => !f.gone && f.state === "asleep" && f.heavy && away(f, o) <= 4);
    await this.gives(o.holds === "rare" ? "rare" : "cards", `${this.stop.id}.${this.room.at}.${o.x}`);
    if (near) this.wakes(near, 70); else if (!this.mine) this.mutter("chest", { odds: 0.3 });
    this.save();
  }

  // A chest is cards. The ones that hum have better cards, and now and then an item.
  async gives(what, name) {
    // Nobody walks off, or gets walked up to, between the lid and the cards.
    this.busy = true;
    this.halt();
    this.ui.toast(S.FINDS.chest[what]);
    await this.frames(36);
    await this.away(() => Fights.chest(this.run, { rare: what === "rare", name }));
    this.busy = false;
    this.ui.refresh();
  }

  // A better chest, and everybody knows you've opened it.
  async humChest(o) {
    this.noise("humming");
    await this.openChest(Object.assign(o, { holds: "rare" }));
    const up = this.place.foes.filter((f) => !f.gone && !f.watcher && !f.boss);
    if (!up.length) return;
    this.noise("spotted");
    this.ui.toast(S.FINDS.hummed);
    for (const f of up) { f.state = "hunt"; f.sight = Math.max(3, f.sight); f.quick = true; f.until = this.tick + 900; f.wait = 24; }
  }

  async takeTorch(o) {
    if (o.off) return;
    this.busy = true;
    this.halt();
    o.off = true;
    const h = this.hero;
    this.run.torch = true;
    this.run.torchUp = true; this.run.torchAway = false;
    this.band("scene", null);
    h.dir = "d";
    h.act = "cheer";
    this.shake = 0;
    this.noise("wick");
    this.puff(h.x, h.y, "#ffb04a", 20);
    this.band("jingle", "torch");
    this.ui.flash(S.FINDS.torch[0]);
    await this.frames(60);
    await this.fadeTo(16);
    await this.show("torch", 330, { words: S.FINDS.torch });
    await this.fadeTo(0);
    h.act = null;
    this.busy = false;
    this.tune();
    this.mutter("lantern", { wait: 0, first: true });
    this.soon("torch");
    this.ui.refresh();
    Log.found("the lantern");
    this.shine();
    this.save();
  }

  lightStand(o) {
    if (o.lit) return;
    if (!this.run.torch) { this.ui.toast("Cold. You'd need a flame."); return; }
    o.lit = true;
    this.run.torchUp = true;
    this.ui.refresh();
    this.noise("wick");
    this.puff(o.x, o.y - 1, "#ffb04a", 14);
    // Down in the cellars, somebody was asleep behind that.
    if (this.stop.way === "lamps") {
      const f = this.place.foes.filter((q) => !q.gone && q.state === "lurk").sort((a, b) => away(a, o) - away(b, o))[0];
      if (f) { Object.assign(f, { state: "hunt", sight: 3, until: this.tick + 700, wait: 40 }); this.noise("growl"); this.ui.toast(S.FINDS.woke); this.shake = 10; }
    }
    const left = this.place.things.filter((t) => t.name === "torch-stand" && !t.lit).length;
    if (this.place.opened) { this.save(); return; }
    // Some want lighting in order: the dots over each one say which.
    if (this.place.order) {
      const all = this.place.things.filter((t) => t.name === "torch-stand");
      if (all.some((t) => !t.lit && t.nth < o.nth)) { this.frames(26).then(() => { for (const t of all) { if (t.lit) this.puff(t.x, t.y - 1, "#8c86b0", 8); t.lit = false; } this.noise("no"); this.ui.toast("Out they go. One dot first, then two."); this.shine(); }); return; }
    }
    if (left) this.ui.toast(left === 1 ? "One more, somewhere." : `${left} more, somewhere.`);
    else if (this.stop.way === "lamps" && !this.place.gated && !this.place.exits.some((e) => e.shut)) { this.place.opened = true; this.handTorch(); this.noise("solved"); this.shine(); this.ui.toast("That's all of them. You can see right to the stairs."); }
    else this.opens();
    this.save();
  }

  opens() { this.place.opened = true; this.handTorch(); this.ui.refresh(); if (this.place.gated) this.place.exits.forEach((e) => { e.shut = false; }); this.frames(20).then(() => { this.noise("gateup"); this.noise("solved"); this.shake = 14; this.ui.toast("Something heavy slides open."); this.save(); }); }

  turn(o) {
    o.turn = o.turn === "/" ? "\\" : "/";
    this.noise("lever");
    const { hit } = C.sunbeam(this.place);
    if (hit && !this.place.opened) this.opens();
    else this.save();
  }

  async lights(o) {
    this.busy = true;
    this.broke();
    this.w.stats.lamps += 1;
    this.w.flags[`lit${this.stop.area}`] = true;
    this.past.towns[this.stop.area] = true;
    this.keepPast();
    if (!this.run.lamps.includes(this.stop.area)) this.run.lamps.push(this.stop.area);
    o.catching = true;
    this.noise("wick");
    await this.frames(50);
    o.catching = false;
    o.lit = true;
    this.noise("townlamp");
    this.band("jingle", "lamp");
    this.puff(o.x, o.y - 1, "#ffd35c", 30);
    this.shake = 8;
    for (const q of this.place.people) q.act = "cheer";
    this.busy = false;
    this.ui.talk([...this.place.people.slice(0, 2).map((q, i) => [q, S.CHEERS[(i + this.stop.step) % S.CHEERS.length]]), V.say(this.run, "lamp", this.stop.id)].filter(Boolean));
    this.frames(220).then(() => { for (const q of this.place.people) q.act = null; this.ui.toast(S.LIT[this.stop.area]); });
    this.ui.refresh();
    this.save();
  }

  async shop(o) { this.noise("buy"); Log.met(this.ui.called(o) || "a shop"); await this.away(() => (this.shopWith || Fights.shop)(this.run, { name: `${this.stop.id}.shop`, who: (o && o.say) || undefined, extra: this.road.odd === "market" })); this.broke(); this.save(); }

  async sit(o) {
    const key = `sat${this.stop.id}`;
    if (this.w.flags[key]) { this.ui.toast(S.SIT.done); return; }
    this.busy = true;
    this.w.flags[key] = true;
    this.w.stats.sat += 1;
    const h = this.hero;
    h.act = "sit";
    h.dir = "d";
    this.noise("place");
    await this.frames(70);
    this.ui.toast(S.SIT[this.stop.area] || "You sit down.");
    await this.frames(110);
    this.heal(8);
    await this.frames(50);
    h.act = null;
    this.busy = false;
    this.mutter("sit", { odds: 0.7 });
    void o;
    this.save();
  }
}
