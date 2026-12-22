/*
  Lamplight Keep: the game itself.

  Walking, being seen, fights, doors, and the run that ties them
  together. The picture is view.js, the rules of a fight are fight.js,
  the rooms are castle.js, and the screens made of ordinary page
  elements are ui.js. This file is the part that knows what's going on.

  A run comes from its seed. A save is the seed plus what you did about
  it, kept in this browser and nowhere else.
*/

import { mulberry32, hash } from "./pixels.js?v=k2";
import * as K from "./cards.js?v=k2";
import * as C from "./castle.js?v=k2";
import { FOES, AREAS, makeParty } from "./foes.js?v=k2";
import { Fight } from "./fight.js?v=k2";
import { View } from "./view.js?v=k2";
import { UI } from "./ui.js?v=k2";
import * as S from "./story.js?v=k2";
import { TUNES } from "./tunes.js?v=k2";

const { T, FACE } = C;
const SAVE = "lamplight-keep-2-run";
const PAST = "lamplight-keep-2-past";
const WALK = 11; // frames to a tile
const RUN = 7;
const LINGER = 42; // steps in one room before somebody comes to look
const ROOF_AT = AREAS.length - 1;
// A tune for a place, or the nearest one there is.
const NEAR = { kingdom: "camp", desert: "grounds", seaside: "grounds", forest: "grounds", field: "grounds" };
const tuneOf = (name) => (TUNES[name] ? name : NEAR[name] || "camp");

const read = (key, other) => { try { return JSON.parse(localStorage.getItem(key)) || other; } catch { return other; } };
const write = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private windows: this visit only */ } };

export class Game {
  constructor(root, sound) {
    this.root = root;
    this.sound = sound;
    this.past = { tries: 0, wins: 0, level: 1, last: null, met: {}, tips: {}, ends: {}, bags: {}, ...read(PAST, {}) };
    this.view = new View(root.querySelector("[data-game-canvas]"));
    this.ui = new UI(this, root);
    this.tick = 0;
    this.keys = [];
    this.running = false;
    this.sparks = [];
    this.fade = 16;
    this.shake = 0;
    this.lampLit = false;
    this.cloak = this.past.cloak || "cobalt";
    this.cut = null;
    this.fight = null;
    this.run = null;
    this.place = null;
    this.hero = { x: 6, y: 13, fx: 6, fy: 13, dir: "u", go: 0, pace: WALK, steps: 0, hidden: false };
    this.cam = { x: 0, y: 0 };
    this.busy = false;
    this.title();
  }

  keepPast() { write(PAST, this.past); }

  /* ---------- the title ---------- */

  title() {
    this.mode = "title";
    this.fight = null;
    this.stand = null;
    this.run = null;
    this.place = null;
    this.halt();
    this.lampLit = false;
    this.showCut(this.past.last === "won" ? "beacons" : "castle", this.past.last === "won" ? { since: -900 } : {});
    this.fadeTo(0);
    this.sound.scene("title");
    const saved = read(SAVE, null);
    this.ui.title(this.past, saved && saved.v === 2 ? saved : null);
  }

  begin({ bag, cloak, seed }) {
    const B = K.BAGS[bag];
    this.cloak = cloak;
    this.past.cloak = cloak;
    this.past.tries += 1;
    this.past.bags[bag] = (this.past.bags[bag] || 0) + 1;
    this.keepPast();
    const word = seed || Math.random().toString(36).slice(2, 8);
    this.run = {
      seed: word, bag, cloak, level: seed ? 1 : this.past.level, // a shared road is the same for everybody
      hp: B.hp, max: B.hp, coins: B.coins, deck: [], keeps: [], pebbles: B.pebbles, uid: 1, draws: 0, lantern: true,
      at: [0, 0, 0], side: false, flags: {}, drawn: [], told: [], stats: { seen: 0, fights: 0, passed: 0, foes: 0, ticks: 0, jumps: 0, down: 0 },
    };
    for (const id of B.deck) this.addCard({ id, up: false });
    this.run.keeps.push(...B.keeps);
    this.plan = C.plan(word);
    this.enter(this.plan[0][0][0], true);
    this.fade = 16;
    this.fadeTo(0);
    this.ui.tell(this.past.tries > 1 ? S.AGAIN[(this.past.tries - 2) % S.AGAIN.length] : S.INTRO, () => this.ui.banner(AREAS[0].name, AREAS[0].line));
  }

  resume() {
    const d = read(SAVE, null);
    if (!d || d.v !== 2) { this.title(); return; }
    this.run = d.run;
    this.cloak = d.run.cloak;
    this.plan = C.plan(d.run.seed);
    const [a, r, i] = d.run.at;
    this.enter(r === 9 ? this.roofStop() : this.plan[a][r][i], false, d.main);
    if (d.side) { this.parent = { place: this.place, stop: this.stop, at: d.main.at }; this.enter(this.sideStop(this.stop), false, d.side); }
    this.fade = 16;
    this.fadeTo(0);
  }

  // Saved on the way in and after everything that matters.
  save() {
    if (!this.run || this.mode === "over" || !this.place) return;
    const h = this.hero;
    const pack = (p, at) => ({
      at, foes: p.foes.filter((f) => !f.hunter).map((f) => (f.gone ? 1 : 0)), things: p.things.map((t) => ({ open: t.open, used: t.used, sold: t.sold, offer: t.offer })),
      done: !!p.done, gone: p.gone, lever: p.lever, steps: p.steps, hunted: !!p.hunted,
    });
    const here = pack(this.place, [h.x, h.y, h.dir]);
    write(SAVE, { v: 2, run: this.run, main: this.parent ? pack(this.parent.place, this.parent.at) : here, side: this.parent ? here : null });
  }

  /* ---------- places ---------- */

  roofStop() { return { type: "roof", name: "The Roof", id: `${ROOF_AT}.9.0`, area: ROOF_AT, row: 9 }; }

  sideStop(stop) { return { type: "side", name: C.WAYS[AREAS[stop.area].id][1], id: `${stop.id}.s`, area: stop.area, row: stop.row }; }

  next(stop) {
    if (stop.type === "roof" || stop.type === "side") return [];
    const rows = this.plan[stop.area];
    if (stop.row + 1 < rows.length) return rows[stop.row + 1];
    if (stop.area + 1 < this.plan.length) return [this.plan[stop.area + 1][0][0]];
    return [this.roofStop()];
  }

  enter(stop, fresh, saved = null) {
    const { run } = this;
    this.mode = "walk";
    this.stop = stop;
    if (stop.type !== "side") { run.at = [stop.area, stop.row, stop.type === "roof" ? 0 : this.plan[stop.area][stop.row].indexOf(stop)]; this.parent = null; }
    const first = AREAS[stop.area].first && stop.row === 0 && stop.type !== "side";
    const p = C.makeRoom(run.seed, stop, this.next(stop), first);
    this.place = p;
    this.people(p, stop, first, fresh);
    const h = this.hero;
    Object.assign(h, { x: p.start[0], y: p.start[1], dir: "u", go: 0, hidden: false });
    if (stop.type === "roof") h.y -= 1;
    if (saved) {
      saved.foes.forEach((g, i) => { if (p.foes[i]) p.foes[i].gone = !!g; });
      saved.things.forEach((o, i) => { if (p.things[i]) Object.assign(p.things[i], o); });
      Object.assign(p, { done: saved.done, gone: saved.gone || [], lever: saved.lever, steps: saved.steps, hunted: saved.hunted });
      [h.x, h.y, h.dir] = saved.at;
    }
    this.settleIn(fresh);
  }

  // Everything that has to be put straight when the room changes.
  settleIn(fresh) {
    const h = this.hero;
    h.go = 0;
    h.fx = h.x;
    h.fy = h.y;
    this.lockDoors();
    this.halt();
    this.pebble = null;
    this.bird = null;
    this.throwing = false;
    this.sparks = [];
    this.sound.scene(this.tuneFor(this.stop));
    if (fresh) this.showDoors();
    else this.snapCam();
    if (fresh) this.save();
    this.ui.refresh();
    if (this.place.dark && fresh && !this.past.tips.dark) { this.past.tips.dark = true; this.keepPast(); this.soon = S.TIPS.dark; }
  }

  // Who's standing about, and what they've got to say.
  people(p, stop, first, fresh) {
    const { run } = this;
    const about = p.things.filter((o) => o.kind === "npc");
    const id = AREAS[stop.area].id;
    if (stop.type === "home") {
      about.forEach((o, i) => { o.look = S.HOME[i]; o.role = "home"; o.word = o.look === "smith" && !run.flags.shed; if (i % 2) o.flip = true; });
      return;
    }
    for (const o of about) {
      if (stop.type === "event") {
        const order = mulberry32(hash(`${run.seed}/events`)).shuffle(S.EVENTS);
        o.event = order.find((e) => e.id === run.flags[`at${stop.id}`]) || order.find((e) => e.areas.includes(stop.area) && !run.told.includes(e.id)) || order.find((e) => e.areas.includes(stop.area));
        o.look = o.event.look;
        o.word = true;
        run.flags[`at${stop.id}`] = o.event.id;
        if (fresh) run.told.push(o.event.id);
      } else if (first) { o.look = "guardhome"; o.role = "guide"; o.word = !this.past.tips.sneak; } else {
        const list = S.TALKS[id];
        const n = (hash(`${run.seed}/talk/${id}`) + stop.row) % list.length;
        o.talk = list[n];
        o.look = list[n].who;
        o.role = "talk";
        o.word = true;
      }
    }
  }

  tuneFor(stop) {
    const id = AREAS[stop.area].id;
    if (stop.type === "roof") return tuneOf("roof");
    if (stop.type === "camp" || stop.type === "shop") return tuneOf("camp");
    if (stop.type === "boss" && !this.place.done) return tuneOf(AREAS[stop.area].boss === "umber" ? "umber" : "boss");
    return tuneOf(id);
  }

  // The way on is shut until whoever's in front of it isn't.
  lockDoors() {
    const p = this.place;
    const shut = (p.type === "boss" && !p.done) || (p.type === "home" && !this.run.flags.shed);
    p.doors.forEach((d) => { d.shut = shut; });
  }

  // Down, or up. The room you left stays as you left it.
  async climb() {
    if (this.busy) return;
    this.busy = true;
    const h = this.hero;
    this.halt();
    this.sound.play("door");
    await this.fadeTo(16);
    if (this.parent) {
      const { place, stop, at } = this.parent;
      this.parent = null;
      this.run.side = false;
      this.place = place;
      this.stop = stop;
      [h.x, h.y, h.dir] = at;
      this.settleIn(false);
      this.save();
    } else {
      this.parent = { place: this.place, stop: this.stop, at: [h.x, h.y, "d"] };
      this.run.stats.down += 1;
      this.enter(this.sideStop(this.stop), true);
    }
    await this.fadeTo(0);
    this.busy = false;
    if (this.parent) this.ui.banner(this.stop.name, "Nobody comes down here. That's what the lid's for.");
    this.sayTip();
  }

  sayTip() { if (this.soon && !this.ui.open && !this.fight) { const t = this.soon; this.soon = null; this.ui.tell(t); } }

  async leave(d) {
    if (this.busy) return;
    this.busy = true;
    const p = this.place;
    const left = p.foes.filter((f) => !f.gone).length;
    this.run.stats.passed += left;
    this.sound.play("door");
    await this.fadeTo(16);
    const stop = d.to;
    this.enter(stop, true);
    await this.fadeTo(0);
    this.busy = false;
    if (stop.type === "roof") { this.ui.banner("The Roof", "You can see all the way to her house."); return; }
    if (stop.row === 0) this.ui.banner(AREAS[stop.area].name, AREAS[stop.area].line);
    else this.ui.banner(stop.name, stop.type === "boss" ? "It's too quiet. Then it's not quiet enough." : "");
    this.sayTip();
  }

  fadeTo(n) {
    if (this.ui && this.ui.reduced) { this.fade = n; return Promise.resolve(); }
    this.fadeGoal = n;
    return new Promise((r) => { const was = this.fadeDone; this.fadeDone = () => { if (was) was(); r(); }; });
  }

  /* ---------- painted scenes ---------- */

  showCut(id, look = {}) {
    if (id === null) { this.cut = null; return; }
    const same = this.cut && this.cut.id === id;
    if (same) { this.cut.look = { ...this.cut.look, ...look }; return; }
    this.cut = { id, look: { ...look }, age: 0, pan: 0, fade: this.ui && this.ui.reduced ? 0 : 16 };
    if (id === "beacons" && look.since === undefined) this.cut.look.since = this.tick + 50;
  }

  // Back to the room, by way of the dark.
  endCut() {
    if (!this.cut) return;
    this.cut = null;
    if (this.ui.reduced) return;
    this.fade = 16;
    this.fadeTo(0);
  }

  /* ---------- where you are ---------- */

  heroAt() {
    const h = this.hero;
    const t = h.go > 0 ? h.go / h.pace : 0;
    return [(h.x + (h.fx - h.x) * t) * T, (h.y + (h.fy - h.y) * t) * T];
  }

  camGoal() {
    const { w, h } = this.view.buf;
    const [x, y] = this.heroAt();
    const W0 = this.place.w * T;
    const H0 = this.place.h * T;
    const cx = W0 <= w ? (W0 - w) / 2 : Math.max(0, Math.min(W0 - w, x + 8 - w / 2));
    const cy = H0 <= h ? (H0 - h) / 2 : Math.max(-6, Math.min(H0 - h, y - h * 0.56));
    return [Math.round(cx), Math.round(cy)];
  }

  snapCam() { this.camHold = 0; if (this.place) [this.cam.x, this.cam.y] = this.camGoal(); }

  // A look at the doors first, then down to you.
  showDoors() {
    this.snapCam();
    if (this.view.buf.h >= this.place.h * T || this.ui.reduced || this.place.type === "side") return;
    this.cam.y = -6;
    this.camHold = 52;
  }

  typeOf(id) { return FOES[id].type; }
  // How much shorter everybody's sight is, for all sorts of reasons.
  unseenBy() {
    const r = this.run;
    if (!r) return 0;
    return (r.keeps.includes("slippers") ? 1 : 0) + (r.flags.soup && this.place.look === "halls" ? 1 : 0) + (this.place.dark ? (r.lantern ? -1 : 2) : 0) - (r.deck.some((c) => c.id === "loud") ? 1 : 0);
  }
  get lantern() { return !this.run || this.run.lantern; }
  flipLantern() {
    if (this.mode !== "walk" || this.busy || this.ui.open || this.fight || !this.place || !this.place.dark) return;
    this.run.lantern = !this.run.lantern;
    this.sound.play(this.run.lantern ? "wick" : "out");
    this.ui.refresh();
  }

  /* ---------- going somewhere ---------- */

  halt() { this.path = null; this.mark = null; this.want = null; this.goal = null; }

  // A tap on the floor. Tap somewhere else and you turn round.
  tapAt(px, py) {
    if (this.mode !== "walk" || this.busy || this.ui.open || this.fight) return;
    const x = Math.floor((px + this.cam.x) / T);
    let y = Math.floor((py + this.cam.y) / T);
    if (this.throwing) { this.toss(x, y); return; }
    const p = this.place;
    // Tall things are taller than their tile, so their heads count too.
    if (!C.foeAt(p, x, y) && !C.thingAt(p, x, y) && C.solid(p, x, y) && (C.foeAt(p, x, y + 1) || C.thingAt(p, x, y + 1) || C.doorAt(p, x, y + 1))) y += 1;
    this.goTo(x, y);
  }

  goTo(x, y) {
    const p = this.place;
    const h = this.hero;
    const foe = C.foeAt(p, x, y) || (this.run.keeps.includes("nose") ? C.lurkAt(p, x, y) : null);
    const thing = C.thingAt(p, x, y);
    if (x === h.x && y === h.y) { this.halt(); return; }
    let near = !!foe || !!thing;
    let to = [x, y];
    if (!near && C.solid(p, x, y)) {
      // Not a place to stand: the nearest place that is.
      let best = null;
      for (let yy = 0; yy < p.h; yy += 1) for (let xx = 0; xx < p.w; xx += 1) {
        if (C.solid(p, xx, yy) || C.tileAt(p, xx, yy) === "D") continue;
        const d = Math.hypot(xx - x, yy - y);
        if (d < 2.3 && (!best || d < best[0]) && C.route(p, [h.x, h.y], [xx, yy])) best = [d, xx, yy];
      }
      if (!best) { this.sound.play("no"); return; }
      to = [best[1], best[2]];
      near = false;
    }
    this.goal = { to, near, foe: foe || null, thing: thing || null };
    this.mark = foe || thing ? [x, y] : to;
    if (!this.reroute()) { this.halt(); this.sound.play("no"); return; }
    this.sound.play("tap");
  }

  watched() {
    const set = new Set();
    for (const f of this.place.foes) if (!f.gone && f.state !== "alert") for (const [x, y] of C.seenBy(this.place, f, this.unseenBy())) set.add(y * this.place.w + x);
    return set;
  }

  reroute() {
    const { goal, hero: h, place: p } = this;
    if (!goal) return false;
    if (goal.foe) { goal.to = [goal.foe.x, goal.foe.y]; this.mark = goal.to; }
    if (goal.near && Math.abs(h.x - goal.to[0]) + Math.abs(h.y - goal.to[1]) === 1) { this.path = []; return true; }
    const path = C.route(p, [h.x, h.y], goal.to, { avoid: this.watched(), near: goal.near }) || C.route(p, [h.x, h.y], goal.to, { near: goal.near, foes: false });
    this.path = path;
    return !!path;
  }

  press(way) { if (!this.keys.includes(way)) this.keys.push(way); this.halt(); }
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
      if (this.arrive()) return;
    }
    let way = this.keys[this.keys.length - 1] || null;
    if (!way && this.goal) {
      if (this.goal.foe && this.goal.foe.gone) { this.halt(); return; }
      if (this.goal.foe || !this.path) { if (!this.reroute()) { this.halt(); return; } }
      if (!this.path.length) { this.reach(); return; }
      const [nx, ny] = this.path[0];
      way = C.dirTo(h, [nx, ny]);
      if (this.step(way)) { if (this.path) this.path.shift(); return; } // a step can stop you, if somebody's heard it
      if (!this.reroute() || (this.stuck = (this.stuck || 0) + 1) > 40) { this.stuck = 0; this.halt(); }
      return;
    }
    if (way) this.step(way, true);
  }

  step(way, byHand = false) {
    const h = this.hero;
    const p = this.place;
    h.dir = way;
    const x = h.x + FACE[way][0];
    const y = h.y + FACE[way][1];
    const foe = C.foeAt(p, x, y);
    if (foe) { if (byHand || (this.goal && this.goal.foe === foe)) this.jump(foe); return false; }
    if (C.solid(p, x, y)) return false;
    const d = C.doorAt(p, x, y);
    if (d && d.shut) { if (byHand && !this.told) { this.told = true; this.sound.play("no"); this.ui.toast(p.type === "home" ? S.SMITH.shut : "Locked. Somebody large has the key."); } return false; }
    this.told = false;
    h.fx = h.x;
    h.fy = h.y;
    h.x = x;
    h.y = y;
    h.pace = this.running ? RUN : WALK;
    h.go = h.pace;
    h.steps += 1;
    // A floor that was only ever going to take it once.
    if (C.tileAt(p, h.fx, h.fy) === "%") { p.gone.push(h.fy * p.w + h.fx); this.sound.play("land"); for (let i = 0; i < 8; i += 1) this.sparks.push({ x: h.fx * T + 2 + i * 1.6, y: h.fy * T + 8, vx: (i - 4) * 0.08, vy: 0.2, g: 0.07, life: 22, k: i % 2 ? "bark2" : "stone2" }); }
    this.sound.play("step", p.area);
    this.linger();
    return true;
  }

  // Take too long about it and somebody comes in after you.
  linger() {
    const p = this.place;
    p.steps += 1;
    const limit = LINGER + (p.w > 13 ? 22 : 0);
    if (p.hunted || !["patrol", "treasure", "captain", "side"].includes(p.type) || (AREAS[p.area].first && this.stop.row === 0)) return;
    if (p.steps === limit - 12) { if (this.past.tips.linger) this.ui.toast("Somebody's heard you. They're on their way."); else { this.past.tips.linger = true; this.keepPast(); this.halt(); this.soon = S.TIPS.linger; } this.sound.play("no"); }
    if (p.steps >= limit) this.hunt = true;
  }

  sendHunter() {
    const p = this.place;
    const [x, y] = p.start;
    if (C.foeAt(p, x, y) || Math.abs(this.hero.x - x) + Math.abs(this.hero.y - y) < 3) return;
    this.hunt = false;
    p.hunted = true;
    const rng = this.stream("hunter", true);
    const party = makeParty(rng, p.area, AREAS[p.area].tier < 1 ? 1 : 2, 9);
    p.foes.push({ i: p.foes.length, party, lead: party[0], reward: "coins", big: false, x, y, home: [x, y], fx: x, fy: y, go: 0, dir: "u", face: "u", round: "U...", at: 0, wait: 30, sight: p.indoor ? 4 : 3, wide: false, state: "hunt", gone: false, hunter: true });
    this.sound.play("spotted");
    this.ui.toast("Somebody's come in behind you.");
  }

  // Standing on a new tile. True if that changed everything.
  arrive() {
    const p = this.place;
    const h = this.hero;
    const d = C.doorAt(p, h.x, h.y);
    if (d) { this.halt(); this.leave(d); return true; }
    if (this.sprung()) return true;
    if (this.hunt) this.sendHunter();
    if (this.soon) { this.halt(); this.sayTip(); }
    return this.spotted();
  }

  reach() {
    const g = this.goal;
    const h = this.hero;
    this.halt();
    if (!g) return;
    if (g.foe && !g.foe.gone) { h.dir = C.dirTo(h, [g.foe.x, g.foe.y]); this.jump(g.foe); } else if (g.thing) { h.dir = C.dirTo(h, [g.thing.x, g.thing.y]); this.use(g.thing); }
  }

  /* ---------- being seen ---------- */

  // Somebody was in there the whole time.
  sprung() {
    const h = this.hero;
    const f = this.place.foes.find((o) => !o.gone && o.state === "lurk" && Math.abs(o.x - h.x) + Math.abs(o.y - h.y) <= 1 && !(this.goal && this.goal.foe === o));
    if (!f) return false;
    this.halt();
    this.busy = true;
    f.state = "alert";
    f.sight = 3;
    h.dir = C.dirTo(h, [f.x, f.y]);
    this.sound.play("jump");
    this.frames(26).then(() => { this.busy = false; this.fightWith(f, "lurk"); });
    return true;
  }

  // Whoever's near enough to hear it comes too.
  joiners(f) {
    if (f.boss) return [];
    const early = AREAS[this.place.area].tier < 0.5;
    const most = early ? 2 : 3;
    const out = [];
    let n = f.party.length;
    for (const o of this.place.foes) {
      if (o === f || o.gone || o.boss || o.big || o.state === "lurk" || n + o.party.length > most) continue;
      if (Math.abs(o.x - f.x) + Math.abs(o.y - f.y) > (early ? 4 : 5)) continue;
      out.push(o);
      n += o.party.length;
    }
    return out;
  }

  spotted() {
    if (this.busy || this.fight || this.ui.open) return false;
    const h = this.hero;
    for (const f of this.place.foes) {
      if (f.gone || f.state === "alert") continue;
      if (C.seenBy(this.place, f, this.unseenBy()).some(([x, y]) => x === h.x && y === h.y)) { this.caught(f); return true; }
    }
    return false;
  }

  // It walks over, the way they do.
  async caught(f) {
    this.busy = true;
    this.halt();
    this.run.stats.seen += 1;
    f.state = "alert";
    f.go = 0;
    f.fx = f.x;
    f.fy = f.y;
    const more = this.joiners(f);
    for (const o of more) { o.state = "alert"; o.go = 0; o.fx = o.x; o.fy = o.y; }
    this.sound.play("spotted");
    await this.frames(more.length ? 46 : 34);
    const h = this.hero;
    if (!f.boss) {
      const way = C.route(this.place, [f.x, f.y], [h.x, h.y], { near: true, foes: false }) || [];
      for (const [x, y] of way) {
        f.face = C.dirTo(f, [x, y]);
        f.fx = f.x; f.fy = f.y; f.x = x; f.y = y; f.go = C.STEP;
        for (let k = 0; k < 9; k += 1) { f.go = Math.max(0, C.STEP - Math.round((k + 1) * (C.STEP / 9))); await this.frames(1); }
        f.go = 0; f.fx = f.x; f.fy = f.y;
      }
      h.dir = C.dirTo(h, [f.x, f.y]);
    }
    this.busy = false;
    this.fightWith(f, "seen", more);
  }

  // You got there first.
  jump(f) {
    if (this.busy || f.gone) return;
    f.go = 0;
    if (f.state === "lurk") f.state = "alert";
    this.halt();
    if (!f.boss) this.run.stats.jumps += 1;
    this.fightWith(f, f.boss ? "seen" : "ambush");
  }

  frames(n) { return new Promise((r) => { this.later = this.later || []; this.later.push({ at: this.tick + n, r }); }); }

  toss(x, y) {
    const p = this.place;
    const h = this.hero;
    this.throwing = false;
    this.ui.refresh();
    if (C.tileAt(p, x, y) === "#" || Math.hypot(x - h.x, y - h.y) > 7.5) { this.sound.play("no"); this.ui.toast("Not over there."); return; }
    this.run.pebbles -= 1;
    this.pebble = { x0: h.x * T + 7, y0: h.y * T, x1: x * T + 7, y1: y * T + 9, age: 0, for: 22, to: [x, y] };
    this.sound.play("toss");
    this.ui.refresh();
  }

  aimPebble() {
    if (this.mode !== "walk" || this.busy || this.ui.open || this.fight || !this.run) return;
    if (this.run.pebbles < 1) { this.sound.play("no"); this.ui.toast("No pebbles left."); return; }
    this.throwing = !this.throwing;
    if (this.throwing) this.ui.toast(this.ui.touch ? "Tap where to throw it." : "Click where, or press V again to throw it ahead.");
    this.ui.refresh();
  }

  // From the keyboard: four tiles the way you're facing, or as far as it goes.
  pebbleAhead() {
    if (!this.throwing) { this.aimPebble(); return; }
    let [x, y] = [this.hero.x, this.hero.y];
    const [dx, dy] = FACE[this.hero.dir];
    for (let i = 0; i < 4 && !["#", "o"].includes(C.tileAt(this.place, x + dx, y + dy)); i += 1) { x += dx; y += dy; }
    this.toss(x, y);
  }

  /* ---------- the clock ---------- */

  update() {
    this.tick += 1;
    if (this.fadeGoal !== undefined && this.fade !== this.fadeGoal && this.tick % 2 === 0) this.fade += Math.sign(this.fadeGoal - this.fade) * 2;
    if (this.fadeDone && this.fade === this.fadeGoal) { const f = this.fadeDone; this.fadeDone = null; f(); }
    if (this.cut) { const c = this.cut; c.age += 1; if (c.fade > 0 && this.tick % 2 === 0) c.fade -= 1; const u = (c.age / 1100) % 2; const v = u < 1 ? u : 2 - u; c.pan = v * v * (3 - 2 * v); }
    if (this.shake > 0) this.shake -= 1;
    if (this.later && this.later.length) { const now = this.later.filter((l) => l.at <= this.tick); if (now.length) { this.later = this.later.filter((l) => l.at > this.tick); now.forEach((l) => l.r()); } }
    if (this.sparks.length) {
      for (const p of this.sparks) { p.x += p.vx || 0; p.y += p.vy || 0; p.vy = (p.vy || 0) + (p.g || 0); p.life -= 1; }
      this.sparks = this.sparks.filter((p) => p.life > 0);
    }
    if (this.mode === "title") return;
    if (this.run) this.run.stats.ticks += 1;
    if (this.fight) { this.ui.fightTick(); return; }
    if (this.pebble && (this.pebble.age += 1) >= this.pebble.for) {
      const [x, y] = this.pebble.to;
      this.pebble = null;
      this.sound.play("land");
      for (let i = 0; i < 10; i += 1) this.sparks.push({ x: x * T + 8, y: y * T + 10, vx: Math.cos(i) * 0.7, vy: Math.sin(i) * 0.5 - 0.6, g: 0.06, life: 16, k: i % 2 ? "stone2" : "stone3" });
      C.noise(this.place, x, y);
    }
    if (this.bird) { const b = this.bird; b.x += b.vx; b.y += b.vy + Math.sin(this.tick / 9) * 0.6; if (b.y > b.to) { b.vx = 0; b.vy = 0; } }
    if (this.mode === "walk" && !this.busy && !this.ui.open) {
      for (const f of this.place.foes) if (!f.boss && !this.cut) C.stepFoe(this.place, f, [this.hero.x, this.hero.y]);
      this.walk();
      if (this.hero.go === 0 && !this.busy && !this.fight) this.spotted();
    }
    if (this.camHold > 0 && !this.ui.open && this.fade === 0) this.camHold = this.hero.go > 0 ? 0 : this.camHold - 1;
    if (this.camHold > 0) return;
    const [gx, gy] = this.camGoal();
    const near = (a, b) => (Math.abs(b - a) < 0.6 ? b : a + Math.max(-9, Math.min(9, (b - a) * 0.16)));
    this.cam.x = near(this.cam.x, gx);
    this.cam.y = near(this.cam.y, gy);
  }

  draw() {
    if (this.cut) this.view.drawStory(this);
    else if (this.fight && this.stand) this.view.drawFight(this);
    else if (this.place) this.view.drawPlace(this);
  }

  /* ---------- things to do ---------- */

  // Whatever is in front of you, for the button and the little label.
  offer() {
    if (this.mode !== "walk" || this.busy || this.ui.open || this.fight || !this.place) return null;
    const h = this.hero;
    const x = h.x + FACE[h.dir][0];
    const y = h.y + FACE[h.dir][1];
    const f = C.foeAt(this.place, x, y);
    if (f) return { word: "jump out", fn: () => this.jump(f) };
    const o = C.thingAt(this.place, x, y);
    if (o) { const word = { chest: o.open ? null : "open", cursed: o.open ? null : "open?", fire: o.used ? null : "sit down", peddler: "look", npc: o.used ? null : "talk", princess: "talk", torch: o.open ? null : "light it", lever: "pull", way: this.parent ? "climb out" : { well: "climb down", cave: "go in", burrow: "crawl in", ladder: "climb up", trapdoor: "lift it" }[C.WAYS[this.place.look][0]], fountain: "look in" }[o.kind]; if (word) return { word, fn: () => this.use(o) }; }
    const d = C.doorAt(this.place, x, y);
    if (d && !d.shut) return { word: `${d.to.name}: ${C.STOPS[d.to.type].word}`, fn: () => this.step(h.dir, true) };
    return null;
  }

  act() { const o = this.offer(); if (o) o.fn(); }

  use(o) {
    switch (o.kind) {
      case "chest": if (!o.open) this.openChest(o); break;
      case "cursed": if (!o.open) this.cursedChest(o); break;
      case "fire": this.fire(o); break;
      case "peddler": this.shop(o); break;
      case "princess": this.roof(); break;
      case "torch": this.light(o); break;
      case "lever": this.pull(o); break;
      case "way": this.climb(); break;
      case "fountain": this.ui.toast("Somebody's dropped a lot of marbles down here."); break;
      case "npc": this.talk(o); break;
      default:
    }
  }

  // Light them all and something opens.
  light(o) {
    if (o.open) return;
    const p = this.place;
    o.open = true;
    this.sound.play("wick");
    for (let i = 0; i < 14; i += 1) this.sparks.push({ x: o.x * T + 8, y: o.y * T, vx: Math.cos(i * 1.7) * 0.4, vy: -0.4 - (i % 4) * 0.15, g: 0.01, life: 26 + i, k: i % 2 ? "ember3" : "gold4" });
    const left = p.things.filter((t) => t.kind === "torch" && !t.open).length;
    if (left) this.ui.toast(left === 1 ? "One more like it, somewhere." : `${left} more like it, somewhere.`);
    else this.frames(20).then(() => { this.sound.play("solved"); this.shake = 14; this.ui.toast("Something heavy slides open."); });
    this.save();
  }

  pull() {
    const p = this.place;
    p.lever = p.lever ? 0 : 1;
    this.sound.play("place");
    this.shake = 10;
    C.noise(p, this.hero.x, this.hero.y);
    this.ui.toast("One gate goes up. The other comes down. Everybody heard it.");
    this.save();
  }

  talk(o) {
    const { run, past } = this;
    const face = () => { o.face = { u: "d", d: "u", l: "l", r: "l" }[this.hero.dir]; o.flip = this.hero.dir === "l"; };
    face();
    if (o.role === "home") {
      if (o.look === "smith") { this.shed(o); return; }
      const list = S.HOME_TALK[o.look];
      const n = `${o.look}Talk`;
      const i = Math.min((o.times = (o.times || 0) + 1) - 1, list.length - 1);
      this.ui.tell(list[(i + (past.tries > 1 ? past.tries - 1 : 0)) % list.length]);
      void n;
      return;
    }
    if (o.role === "guide") {
      this.ui.tell(past.tips.sneak ? S.HOME_TALK.guardhome[1] : S.TIPS.sneak);
      past.tips.sneak = true;
      o.word = false;
      this.keepPast();
      return;
    }
    if (o.role === "talk") {
      const { talk } = o;
      this.ui.tell(talk.lines, () => {
        if (!talk.gift || o.used) { o.word = false; return; }
        o.used = true;
        this.ui.tell([{ who: talk.who, text: talk.gift.word }], () => {
          const g = talk.gift;
          if (g.coins) { this.coins(g.coins); this.ui.toast(`${this.lastCoins} coins.`); }
          if (g.hp) { this.heal(g.hp); this.ui.toast(`${g.hp} HP.`); }
          if (g.pebbles) { run.pebbles += g.pebbles; this.ui.toast(`${g.pebbles} pebbles.`); }
          this.save();
          this.ui.refresh();
        });
      });
      return;
    }
    if (o.used) { this.ui.toast("Nothing more to say."); return; }
    const e = o.event;
    this.ui.ask(e.text, e.options.map((q) => ({
      label: q.label, note: q.note, can: !q.need || run.coins >= q.need,
      fn: () => { o.used = true; const words = q.go(this.api(o)); this.save(); this.ui.tell([{ who: null, text: words }], () => this.nextGift()); },
    })), { title: e.title, picture: e.look, stay: true });
  }

  // One thing out of the smith's shed, before the gate opens.
  shed(o) {
    const { run } = this;
    if (run.flags.shed) { this.ui.tell(S.SMITH.done); return; }
    const three = mulberry32(hash(`${run.seed}/shed`)).shuffle(K.SHED).slice(0, 3);
    this.ui.ask(S.SMITH.open, three.map((q) => ({
      label: q.label, note: q.note,
      fn: () => {
        run.flags.shed = q.id;
        o.word = false;
        const words = q.go(this.api(o));
        this.lockDoors();
        this.save();
        this.ui.tell([{ who: "smith", text: words }], () => this.nextGift());
      },
    })), { title: S.SMITH.title, picture: "smith", stay: true });
  }

  // What an odd thing is allowed to do to you. Anything with a screen of
  // its own waits its turn.
  api(o) {
    this.gifts = [];
    const later = (fn) => this.gifts.push(fn);
    return {
      hp: (n) => { if (n > 0) this.heal(n); else this.run.hp = Math.max(1, this.run.hp + n); this.ui.refresh(); },
      max: (n) => { this.run.max += n; this.run.hp += n; this.ui.refresh(); },
      coins: (n) => this.coins(n),
      card: (id, up = false) => { this.addCard({ id, up }); if (K.CARDS[id].kind === "curse") this.tipCurse(); },
      offer: (n, lean = null, bonus = 0) => later(() => this.offerCards("Take one", { n, lean, bonus })),
      better: (n = 1) => { for (let i = 0; i < n; i += 1) later(() => this.better()); },
      purge: () => later(() => this.purge()),
      copy: () => later(() => this.ui.choose("Copy which one?", this.run.deck, (c) => { if (c) { this.addCard({ id: c.id, up: c.up }); this.sound.play("yes"); } this.nextGift(); })),
      uncurse: () => { const list = this.run.deck.filter((c) => K.CARDS[c.id].kind === "curse"); list.forEach((c) => this.dropCard(c)); this.ui.refresh(); return list.length; },
      keep: (tier) => later(() => this.offerKeep("It gives you something", tier, 1)),
      half: () => { const list = mulberry32(hash(`${this.run.seed}/half`)).shuffle(this.run.deck.filter((c) => K.canBetter(c))); list.slice(0, Math.ceil(list.length / 2)).forEach((c) => { c.up = true; }); },
      flag: (name) => { this.run.flags[name] = true; },
      pebbles: (n) => { this.run.pebbles += n; this.ui.refresh(); },
      fight: () => later(() => { const rng = this.stream("bell"); const foe = { party: [rng.pick(AREAS[this.place.area].foes), rng.pick(AREAS[this.place.area].foes), rng.pick(AREAS[this.place.area].foes)], reward: "keep2", x: o.x, y: o.y, big: true }; this.fightWith(foe, "seen"); }),
    };
  }

  after(fn) { fn(); }

  nextGift() {
    const g = this.gifts && this.gifts.shift();
    if (g) g();
    else { this.gifts = null; this.save(); this.ui.refresh(); this.sayTip(); }
  }

  tipCurse() { if (!this.past.tips.curse) { this.past.tips.curse = true; this.keepPast(); this.soon = S.TIPS.curse; } }

  // Something bad gets into the bag, and says so.
  curse(id, why) {
    this.addCard({ id, up: false });
    this.sound.play("dark");
    this.tipCurse();
    this.ui.curse(id, why, () => this.nextGift());
  }

  cursedChest(o) {
    const rng = this.stream("cursed", true);
    const id = rng.pick(K.CURSES);
    this.ui.ask("It's humming. It's not a nice tune. Whatever's in there is very good, and it isn't in there alone.", [
      { label: "Open it", note: `a strong keepsake. ${K.CARDS[id].name} joins your deck`, fn: () => { o.open = true; this.sound.play("chest"); this.gifts = [() => this.curse(id, "It was in the lid.")]; this.offerKeep("In the humming chest", 2, 2); } },
      { label: "Leave it humming", note: "", fn: () => {} },
    ], { title: "A chest with something wrong with it", picture: "cursed" });
  }

  openChest(o) {
    o.open = true;
    this.sound.play("chest");
    for (let i = 0; i < 26; i += 1) this.sparks.push({ x: o.x * T + 8, y: o.y * T + 6, vx: Math.cos(i * 0.8) * 0.7, vy: -0.9 - (i % 4) * 0.2, g: 0.04, life: 34 + (i % 12), k: i % 3 ? "gold4" : "bone4", big: i % 7 === 0 });
    this.gifts = [];
    const area = Math.round(AREAS[this.place.area].tier);
    this.busy = true;
    this.frames(24).then(() => {
      this.busy = false;
      if (o.holds === "keep") this.offerKeep("In the chest", 1, 2);
      else if (o.holds === "rare") this.offerCards("Somebody hid these", { n: 3, bonus: 0.6 });
      else if (o.holds === "cards") this.offerCards("In the chest", { n: 3, bonus: 0.15 });
      else if (o.holds === "heart") { this.heal(18); this.ui.toast("Somebody's packed lunch. 18 HP."); this.nextGift(); } else { const n = 30 + area * 8; this.coins(n); this.ui.toast(`${this.lastCoins} coins.`); this.nextGift(); }
    });
  }

  fire(o) {
    if (o.used) { this.ui.toast("It's a good fire. You've had your turn at it."); return; }
    const r = this.run;
    const boss = this.place.type === "boss";
    const rest = Math.round(r.max * (boss ? 0.2 : 0.35)) * (r.keeps.includes("spoon") ? 2 : 1);
    const done = () => { o.used = true; this.save(); this.ui.refresh(); };
    const bad = r.deck.some((c) => K.CARDS[c.id].kind === "curse");
    this.ui.ask(boss ? S.BOSS_FIRE : S.FIRES[this.place.look], [
      { label: "Rest", note: `heal ${Math.min(rest, r.max - r.hp)} HP`, fn: () => { this.heal(rest); done(); this.sound.play("shelter"); this.ui.toast("Warm through."); } },
      { label: "Upgrade a card", note: "better for good", can: r.deck.some((c) => K.canBetter(c)), fn: () => { this.gifts = []; this.better(() => done()); } },
      { label: bad ? "Burn a card, or a curse" : "Burn a card", note: "gone for good", can: r.deck.length > 5, fn: () => { this.gifts = []; this.purge(() => done()); } },
      { label: "Not yet", fn: () => {} },
    ], { title: "The fire", picture: "fire" });
  }

  shop(o) {
    const rng = this.stream("shop", true);
    const r0 = this.run.deck;
    const tier = AREAS[this.place.area].tier;
    o.sold = o.sold || [];
    const price = { 1: 32, 2: 48, 3: 74 };
    const stock = K.offerCards(rng, 5, tier, null, 0.12).map((c) => ({ kind: "card", c, cost: price[K.CARDS[c.id].rare] + (c.up ? 12 : 0) }));
    K.offerKeeps(rng, 1, [], 1).forEach((id) => stock.push({ kind: "keep", id, cost: 85 }));
    K.offerKeeps(rng, 1, ["heart"], 2).forEach((id) => stock.push({ kind: "keep", id, cost: 135 }));
    stock.push({ kind: "drop", cost: 40, bad: r0.some((c) => K.CARDS[c.id].kind === "curse") });
    stock.push({ kind: "soup", cost: 25 });
    this.ui.shop(r0.some((c) => K.CARDS[c.id].kind === "curse") ? S.PEDDLER[4] : S.PEDDLER[hash(this.run.seed + this.stop.id) % 4], stock, o.sold, (i) => {
      const s = stock[i];
      const r = this.run;
      if (o.sold.includes(i) || r.coins < s.cost || (s.kind === "keep" && r.keeps.includes(s.id))) { this.sound.play("no"); return false; }
      const pay = () => { o.sold.push(i); r.coins -= s.cost; this.sound.play("wick"); this.save(); this.ui.refresh(); };
      if (s.kind === "drop") { this.ui.choose("Which one do they take?", r.deck, (c) => { if (c) { this.dropCard(c); pay(); } this.shop(o); }); return false; }
      pay();
      if (s.kind === "card") this.addCard({ ...s.c });
      if (s.kind === "keep") this.addKeep(s.id);
      if (s.kind === "soup") this.heal(20);
      return true;
    });
  }

  /* ---------- a fight ---------- */

  stream(name, fixed = false) {
    const r = this.run;
    return mulberry32(hash(`${r.seed}/${this.stop.id}/${name}/${fixed ? 0 : (r.draws += 1)}`));
  }

  async fightWith(foe, how, more = []) {
    if (this.fight || this.busy) return;
    this.busy = true;
    this.halt();
    this.letGo();
    this.throwing = false;
    this.foe = foe;
    this.also = more;
    const party = [...foe.party, ...more.flatMap((o) => o.party)].slice(0, 3);
    if (foe.boss && S.MEETS[foe.lead] && !foe.met) {
      foe.met = true;
      this.busy = false;
      const lines = S.MEETS[foe.lead];
      this.ui.tell(this.past.tips.boss ? lines : [...lines, ...S.TIPS.boss], () => this.fightWith(foe, how));
      this.past.tips.boss = true;
      return;
    }
    this.sound.play(how === "ambush" ? "jump" : "dark");
    this.sound.heat(1);
    await this.fadeTo(16);
    this.fight = new Fight(party, this.run, this.stream(`fight/${foe.i ?? "x"}`), how);
    this.hadHp = this.run.hp;
    for (const id of party) this.past.met[id] = Math.max(1, this.past.met[id] || 0);
    this.keepPast();
    this.sparks = [];
    this.ui.fightStart(how, more.length);
    await this.fadeTo(0);
    this.busy = false;
    if (!this.past.tips.fight) {
      this.past.tips.fight = true;
      this.keepPast();
      this.ui.tell(S.TIPS.fight);
    }
  }

  async fightOver() {
    const won = this.fight.over === "won";
    const hexed = this.fight.hexed.slice();
    const foe = this.foe;
    this.busy = true;
    await this.ui.wait(won ? 900 : 1500);
    if (!won) {
      this.sound.scene(null);
      this.sound.play("out");
      await this.fadeTo(16);
      const last = this.fight.alive()[0];
      this.fight = null;
      this.stand = null;
      this.ui.fightEnd();
      this.busy = false;
      this.lose(last ? last.id : foe.party[0]);
      return;
    }
    await this.fadeTo(16);
    this.run.stats.fights += 1;
    this.run.stats.foes += this.fight.foes.length;
    for (const f of this.fight.foes) this.past.met[f.id] = 2;
    this.keepPast();
    this.fight = null;
    this.stand = null;
    this.sparks = [];
    this.ui.fightEnd();
    if (this.run.keeps.includes("mug")) this.heal(5);
    foe.gone = true;
    for (const o of this.also || []) o.gone = true;
    this.hero.go = 0;
    this.hero.fx = this.hero.x;
    this.hero.fy = this.hero.y;
    this.sound.heat(0);
    if (foe.boss) { this.place.done = true; this.lockDoors(); this.sound.scene(this.tuneFor(this.stop)); }
    this.ui.refresh();
    this.save();
    await this.fadeTo(0);
    this.busy = false;
    // Close calls leave a mark.
    const close = !foe.boss && this.run.hp < this.run.max * 0.2 && this.hadHp > this.run.hp;
    this.marks = hexed.map((id) => () => this.curse(id, `${FOES[foe.lead].name} got that one through.`));
    if (close && !hexed.length) { const id = this.stream("close").pick(K.CURSES); this.marks.push(() => this.curse(id, "That was much too close. Something came away with you.")); }
    if (foe.boss) this.bossDown(foe.lead);
    else this.spoils(foe, (this.also || []).reduce((n, o) => n + o.party.length, 0));
  }

  // What was in the bubble.
  spoils(foe, more = 0) {
    const area = AREAS[this.place.area].tier;
    const lean = this.typeOf(foe.party[0]);
    const extra = foe.party.length - 1 + more;
    this.gifts = this.marks || [];
    this.coins(Math.round(9 + area * 3 + extra * 6));
    const small = this.lastCoins;
    switch (foe.reward) {
      case "cards": this.ui.toast(`${small} coins, and a card.`); this.offerCards("It dropped some cards", { n: 3, lean: lean === "plain" ? null : lean, bonus: extra * 0.07 }); break;
      case "coins": { const n = Math.round(26 + area * 8 + extra * 10); this.coins(n); this.ui.toast(`${small + this.lastCoins} coins.`); this.nextGift(); break; }
      case "heart": { const n = 14 + extra * 6; this.run.max += 2; this.heal(n + 2); this.ui.toast(`${small} coins, ${n} HP, and 2 more max HP.`); this.nextGift(); break; }
      case "anvil": this.ui.toast(`${small} coins, and a whetstone.`); this.better(); break;
      case "purge": this.ui.toast(`${small} coins, and some scissors.`); this.purge(); break;
      case "keep": this.offerKeep("It was sitting on these", 1, 3); break;
      case "keep2": this.offerKeep("They've left these", 2, 2); break;
      default: this.nextGift();
    }
  }

  bossDown(id) {
    this.gifts = this.marks || [];
    this.coins(Math.round(45 + AREAS[this.place.area].tier * 10));
    this.shake = 24;
    const last = this.place.area === ROOF_AT;
    const go = () => {
      if (last) { this.run.hp = Math.max(this.run.hp, Math.round(this.run.max * 0.5)); this.save(); this.ui.refresh(); return; }
      this.gifts.push(() => this.offerCards("From the big one", { n: 3, bonus: 0.32 }));
      this.gifts.push(() => this.birdComes());
      this.offerKeep("Take one. It'll change things.", 2, 3);
    };
    this.ui.tell(S.FALLS[id], () => {
      if (id !== "captain") { go(); return; }
      const P = S.SPARE;
      this.ui.ask(P.text, [
        { ...P.keys, fn: () => { this.coins(80); go(); } },
        { ...P.home, fn: () => { this.run.flags.spared = true; this.ui.tell(P.home.said, go); } },
      ], { title: "The Captain", picture: "captain", firm: true });
    });
  }

  // A note from upstairs, and room to answer.
  birdComes() {
    const a = this.place.area;
    const lines = S.BIRDS[AREAS[a].id];
    const [x, y] = this.heroAt();
    this.bird = { x: x + 70, y: y - 60, vx: -0.9, vy: 0.7, to: y + 2 };
    this.sound.play("bird");
    this.ui.tell(lines, () => {
      const have = S.DRAWINGS.filter((d) => !this.run.drawn.includes(d.id));
      this.ui.ask("There's a stub of pencil folded into the wing.", have.map((d) => ({
        label: d.label, note: d.note, fn: () => {
          this.run.drawn.push(d.id);
          this.bird = null;
          if (d.id === "lamp") this.heal(20);
          if (d.id === "sandwich") { this.run.max += 10; this.run.hp += 10; }
          if (d.id === "bird") { this.run.pebbles += 2; const c = K.offerCards(this.stream("bird"), 1, AREAS[a].tier, null, 0.4)[0]; this.addCard(c); this.gifts.push(() => { this.ui.toast(`${K.nameOf(c)} joins your deck.`); this.nextGift(); }); }
          if (d.id === "purse") this.coins(60);
          if (d.id === "eraser") this.gifts.push(() => this.purge());
          if (d.id === "sword") this.gifts.push(() => this.better());
          this.gifts.push(() => { this.heal(Math.round(this.run.max * 0.25)); this.run.pebbles = Math.max(2, this.run.pebbles); this.ui.toast("The way on is open."); this.nextGift(); });
          this.ui.tell([{ who: "maren", text: d.reply }], () => this.nextGift());
        },
      })), { title: "Send something back", firm: true, picture: "bird", stay: true });
    });
  }

  /* ---------- the bag ---------- */

  addCard(c) { this.run.deck.push({ id: c.id, up: !!c.up, uid: `c${(this.run.uid += 1)}` }); }
  dropCard(c) { this.run.deck = this.run.deck.filter((d) => d.uid !== c.uid); }

  addKeep(id) {
    const r = this.run;
    r.keeps.push(id);
    if (id === "shell") { r.max += 20; r.hp += 20; }
    if (id === "nose") this.ui.refresh();
    if (id === "heart") { r.max = Math.round((r.max * 2) / 3); r.hp = Math.min(r.hp, r.max); }
    this.ui.refresh();
  }

  heal(n) { this.run.hp = Math.min(this.run.max, this.run.hp + n); this.ui.refresh(); }

  coins(n) {
    const v = n > 0 && this.run.keeps.includes("coin") ? Math.round(n * 1.5) : n;
    this.lastCoins = v;
    this.run.coins = Math.max(0, this.run.coins + v);
    if (v > 0) this.sound.play("wick");
    this.ui.refresh();
  }

  offerCards(title, { n = 3, lean = null, bonus = 0 } = {}) {
    const many = n + (this.run.keeps.includes("mirror") ? 2 : 0);
    const list = K.offerCards(this.stream("cards"), many, AREAS[this.place.area].tier, lean, bonus);
    this.ui.pick(title, list, (c) => {
      if (c) { this.addCard(c); this.sound.play("yes"); } else this.coins(8);
      this.nextGift();
    });
  }

  offerKeep(title, tier, n) {
    const ids = K.offerKeeps(this.stream("keeps"), n, this.run.keeps, tier);
    if (!ids.length) { this.coins(60); this.nextGift(); return; }
    this.ui.keeps(title, ids, (id) => { if (id) this.addKeep(id); this.sound.play("yes"); this.nextGift(); });
  }

  better(done) {
    const list = this.run.deck.filter((c) => K.canBetter(c));
    if (!list.length) { this.nextGift(); return; }
    this.ui.choose("Upgrade which one?", list, (c) => { if (c) { c.up = true; this.sound.play("solved"); this.ui.toast(`${K.nameOf(c)}: ${K.textOf(c)}`); if (done) done(); } this.nextGift(); }, { better: true });
  }

  purge(done) {
    if (this.run.deck.length < 6) { this.nextGift(); return; }
    this.ui.choose("Lose which one?", this.run.deck, (c) => { if (c) { this.dropCard(c); this.sound.play("ember"); this.ui.toast(`${K.nameOf(c)} is gone.`); if (done) done(); } this.nextGift(); });
  }

  /* ---------- the end of it ---------- */

  roof() {
    if (this.mode !== "walk") return;
    const r = this.run;
    const drew = r.drawn.map((d) => S.ROOF_DREW[d]).filter(Boolean).slice(-1).map((text) => ({ who: "maren", text }));
    this.ui.tell([...S.ROOF.slice(0, 2), ...drew, S.ROOF[2]], () => {
      const ways = ["lamp"];
      if (r.stats.seen <= 6) ways.push("quiet");
      if (r.flags.spared) ways.push("guard");
      this.ui.ask(S.ROOF_ASK, ways.map((id) => ({ label: S.ENDINGS[id].label, note: S.ENDINGS[id].note, fn: () => this.win(id) })), { title: "The top of the tower", firm: true });
    });
  }

  win(id) {
    const e = S.ENDINGS[id];
    this.mode = "over";
    write(SAVE, null);
    this.past.wins += 1;
    this.past.level = Math.max(this.past.level, this.run.level + 1);
    this.past.last = "won";
    this.past.ends[id] = (this.past.ends[id] || 0) + 1;
    this.keepPast();
    this.sound.scene("won");
    this.lampLit = true;
    this.shake = 10;
    this.sound.play("won");
    this.ui.tell(e.lines, () => { this.showCut("dawn", id === "guard" ? { guards: true } : {}); this.ui.ending(id, this.run, null); }, { hold: true });
  }

  lose(id) {
    this.mode = "over";
    this.past.last = id;
    this.keepPast();
    write(SAVE, null);
    this.place = null;
    this.mode = "title";
    this.lampLit = false;
    this.sound.scene("title");
    this.fadeTo(0);
    this.ui.refresh();
    this.ui.tell(S.PUT_OUT, () => this.ui.ending(null, this.run, id), { hold: true });
  }

  giveUp() {
    write(SAVE, null);
    this.title();
  }
}
