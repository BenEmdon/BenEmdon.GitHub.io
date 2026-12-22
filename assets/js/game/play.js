/*
  Lamplight Below: the game itself.

  Walking, rooms, meetings, and the run that ties them together. The
  picture is view.js, the rules of the cards are cards.js, the screens
  made of ordinary page elements are ui.js. This file is the part that
  knows what is going on.

  The whole run comes from its seed. A save is the seed plus what you did
  about it, kept in this browser and nowhere else.
*/

import { mulberry32, hash, grain } from "./pixels.js?v=g2";
import * as K from "./cards.js?v=g2";
import * as W from "./world.js?v=g2";
import { Puzzle, slide, PW, PH } from "./puzzles.js?v=g2";
import { View } from "./view.js?v=g2";
import { UI } from "./ui.js?v=g2";
import * as S from "./story.js?v=g2";

const { T, IX, IY, RW, RH } = W;
const SAVE = "lamplight-run";
const PAST = "lamplight-past";
const FACE = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const WALK = 1.25;
const RUN = 1.9;

const read = (key, other) => { try { return JSON.parse(localStorage.getItem(key)) || other; } catch { return other; } };
const write = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private windows: this visit only */ } };

export class Game {
  constructor(root, sound) {
    this.root = root;
    this.sound = sound;
    this.past = read(PAST, { tries: 0, wins: 0, night: 1, last: null, met: {}, taught: false });
    this.view = new View(root.querySelector("[data-game-canvas]"));
    this.ui = new UI(this, root);
    this.tick = 0;
    this.keys = new Set();
    this.stick = null;
    this.sparks = [];
    this.beams = [];
    this.fade = 16;
    this.blend = 0;
    this.shake = 0;
    this.lampOn = true;
    this.cloak = this.past.cloak || "cobalt";
    this.night = false;
    this.meet = null;
    this.run = null;
    this.room = null;
    this.hero = { x: 0, y: 0, dir: "up", moving: false, stride: 0, lean: 0, hidden: false };
    this.cam = { x: 0, y: 0 };
    this.busy = false;
    this.meadow = W.makeMeadow();
    this.title();
  }

  /* ---------- the title ---------- */

  title() {
    this.mode = "title";
    this.meet = null;
    this.run = null;
    this.place = this.meadow;
    this.over = { solved: 0, open: false, lit: this.past.last === "won", sites: this.sitesFor("title") };
    this.hero.hidden = true;
    this.cam.x = 390;
    this.cam.y = 0;
    this.fadeTo(0);
    this.sound.tune("meadow");
    const saved = read(SAVE, null);
    this.ui.title(this.past, saved && saved.v === 2 ? saved : null);
  }

  sitesFor(seed) {
    const rng = mulberry32(hash(`${seed}/meadow`));
    const kinds = rng.shuffle(["blocks", "lamps", "beam", "walk", "chimes", "ice"]).slice(0, 3);
    return Object.fromEntries(W.SITES.map((s, i) => [s.id, { puzzle: new Puzzle(kinds[i], rng, 0), open: false }]));
  }

  begin({ satchel, cloak, seed }) {
    this.cloak = cloak;
    this.past.cloak = cloak;
    this.past.tries += 1;
    write(PAST, this.past);
    const word = seed || Math.random().toString(36).slice(2, 8);
    this.run = {
      v: 2, seed: word, satchel, cloak, night: seed ? 1 : this.past.night, // a shared temple is the same for everybody
      oil: 66, maxOil: 66, wicks: 0, deck: [], keeps: [], aside: [], uid: 1, draws: 0,
      where: "over", stone: false, stats: { rooms: 0, lit: 0, granted: 0, puzzles: 0, ticks: 0 },
    };
    for (const id of K.SATCHELS[satchel].deck) this.addCard({ id, up: false });
    this.goOver();
    this.hero.x = 20 * T;
    this.hero.y = 32 * T;
    this.hero.dir = "up";
    this.snapCam();
    this.fade = 16;
    this.fadeTo(0);
    this.ui.say(S.INTRO, { plain: true });
    this.save();
  }

  resume() {
    const d = read(SAVE, null);
    if (!d) { this.title(); return; }
    this.run = d.run;
    this.cloak = d.run.cloak;
    const where = d.run.where;
    this.goOver(d.over);
    if (where !== "over") this.goFloor(where, d);
    if (d.at) { this.hero.x = d.at[0]; this.hero.y = d.at[1]; this.hero.dir = d.at[2]; }
    this.snapCam();
    this.fade = 16;
    this.fadeTo(0);
    this.mode = "walk";
    this.enterRoom(true);
    this.ui.refresh();
  }

  save() {
    if (!this.run || this.mode === "over") return;
    const over = { solved: this.over.solved, open: this.over.open, sites: Object.fromEntries(Object.entries(this.over.sites).map(([id, s]) => [id, [s.puzzle.solved, s.open]])) };
    const d = { v: 2, run: this.run, over, at: this.safe || [this.hero.x, this.hero.y, this.hero.dir] };
    if (this.place.kind === "temple") {
      d.rooms = this.place.rooms.map((r) => ({ done: r.done, open: r.open, nookClear: r.nookClear, nookOpen: r.nookOpen, seen: r.seen, used: r.used, slept: r.slept, sold: r.sold, solved: r.puzzle && r.puzzle.solved }));
      d.unlocked = this.place.unlocked;
      d.hasKey = this.place.hasKey;
    }
    write(SAVE, d);
  }

  /* ---------- places ---------- */

  goOver(d) {
    this.place = this.meadow;
    this.mode = "walk";
    this.room = null;
    this.run.where = "over";
    this.over = { solved: 0, open: false, lit: false, sites: this.sitesFor(this.run.seed) };
    if (d) {
      this.over.solved = d.solved;
      this.over.open = d.open;
      for (const [id, [solved, open]] of Object.entries(d.sites)) {
        if (solved) this.over.sites[id].puzzle.open();
        this.over.sites[id].open = open;
      }
    }
    this.hero.hidden = false;
    this.sound.tune("meadow");
    this.ui.refresh();
  }

  goFloor(floor, d) {
    this.run.where = floor;
    this.run.aside = d ? this.run.aside : [];
    this.place = W.makeFloor(this.run.seed, floor);
    this.mode = "walk";
    // Never the same odd thing twice in a run.
    const ev = this.place.rooms.find((r) => r.type === "event");
    if (ev) {
      const order = mulberry32(hash(`${this.run.seed}/events`)).shuffle(S.EVENTS);
      ev.story = order[floor];
      ev.eventArt = ev.story.art;
    }
    if (d) {
      d.rooms.forEach((s, i) => {
        const r = this.place.rooms[i];
        Object.assign(r, { done: s.done, open: s.open, nookClear: s.nookClear, nookOpen: s.nookOpen, seen: s.seen, used: s.used, slept: s.slept, sold: s.sold });
        if (s.solved) r.puzzle.open();
        if (r.nook === "step" && r.nookClear) this.plank(r, false);
      });
      this.place.unlocked = d.unlocked;
      this.place.hasKey = d.hasKey;
    } else {
      const r = this.place.rooms[this.place.start];
      this.hero.x = (r.cx * RW + IX + 5.5) * T;
      this.hero.y = (r.cy * RH + IY + 5.7) * T;
      this.hero.dir = "down";
    }
    this.room = null;
    this.sound.tune(W.FLOORS[floor].id);
    this.sound.ready("meet");
    this.snapCam();
    this.ui.refresh();
  }

  // Leave by dither, arrive by dither.
  async travel(fn, sound = "stairs") {
    if (this.busy) return;
    this.busy = true;
    this.sound.play(sound);
    await this.fadeTo(16);
    fn();
    await this.fadeTo(0);
    this.busy = false;
  }

  fadeTo(n) {
    if (this.ui && this.ui.reduced) { this.fade = n; return Promise.resolve(); }
    this.fadeGoal = n;
    return new Promise((done) => { this.fadeDone = done; });
  }

  roomRect(r) { return [r.cx * RW * T, r.cy * RH * T, RW * T, RH * T]; }

  camGoal() {
    const { w, h } = this.view.buf;
    const clampTo = (v, lo, hi) => (hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
    let x = this.hero.x - w / 2;
    let y = this.hero.y - h / 2 - 6;
    if (this.place.kind === "temple" && this.room) {
      const [rx, ry, rw, rh] = this.roomRect(this.room);
      x = clampTo(x, rx, rx + rw - w);
      y = clampTo(y, ry, ry + rh - h);
    } else {
      x = clampTo(x, 0, this.place.w * T - w);
      y = clampTo(y, 0, this.place.h * T - h);
    }
    return [x, y];
  }

  snapCam() {
    if (this.place.kind === "temple") this.room = W.roomAt(this.place, Math.floor(this.hero.x / T), Math.floor((this.hero.y - 1) / T));
    [this.cam.x, this.cam.y] = this.camGoal();
  }

  // One tune a floor, whichever room you're in. The exceptions are past the
  // big door, and sitting down at the fire or with the peddler.
  roomTune() {
    const r = this.room;
    if (r && r.type === "boss" && !r.done) return "boss";
    if (r && r.type === "hearth" && this.ui.sheetOn && !this.ui.inBag) return "hearth";
    return W.FLOORS[this.place.floor].id;
  }

  enterRoom(resumed = false) {
    const r = this.room;
    if (!r) return;
    const first = !r.seen;
    r.seen = true;
    if (first) this.run.stats.rooms += 1;
    if (["start", "hearth", "event"].includes(r.type)) r.done = true;
    if (r.shade && !r.done) {
      const x = (r.cx * RW + IX + 5.5) * T;
      const y = (r.cy * RH + IY + (r.type === "boss" ? 4 : 3.8)) * T;
      r.mite = { x, y, wait: 70, asleep: !!r.slept };
    }
    if (!resumed) this.safe = [this.hero.x, this.hero.y, this.hero.dir];
    if (r.type === "hearth") this.sound.ready("hearth");
    if (r.puzzle && !r.puzzle.solved && r.puzzle.kind === "chimes" && !resumed) this.chimeTune(r.puzzle, 50);
    this.save();
    this.ui.refresh();
  }

  /* ---------- what is in the way ---------- */

  // Everything the traveller can't walk through, asked by the tile.
  solid(tx, ty) {
    const p = this.place;
    const k = (p.t[ty] && p.t[ty][tx]) || " ";
    if (p.kind === "over") {
      if (k === "d") return !this.over.open;
      if (W.overSolid(k)) return true;
      const s = W.SITES.find((q) => tx >= q.ox && ty >= q.oy && tx < q.ox + PW && ty < q.oy + PH);
      return s ? this.inPuzzle(this.over.sites[s.id].puzzle, tx - s.ox, ty - s.oy) : false;
    }
    if (k === " " || k === "#" || k === "F" || k === "O") return true;
    const r = W.roomAt(p, tx, ty);
    if (!r) return true;
    const x = tx - r.cx * RW - IX;
    const y = ty - r.cy * RH - IY;
    if (k === "D") {
      if (r.shut) return true;
      const way = x < 0 ? "w" : x >= PW ? "e" : y < 0 ? "n" : "s";
      return !p.unlocked && (r.id === p.boss || r.doors[way] === p.boss);
    }
    if (k === "o") return true;
    if (r.puzzle) return this.inPuzzle(r.puzzle, x, y);
    if (r.nook) {
      if (x === 10 && y === 0) return true;
      if (x === 9 && y === 1) return !r.nookClear;
    }
    if (r.type === "hearth") return (x === 3 && y === 3) || (x === 7 && y === 3);
    if (r.type === "event") return x === 5 && y === 3;
    return false;
  }

  inPuzzle(p, x, y) {
    if (y === 0 && (x === 0 || x === PW - 1)) return true;
    return p.solid(x, y);
  }

  // The puzzle underfoot, and where in it.
  puzzleAt(tx, ty) {
    if (this.place.kind === "over") {
      const s = W.SITES.find((q) => tx >= q.ox && ty >= q.oy && tx < q.ox + PW && ty < q.oy + PH);
      return s ? { p: this.over.sites[s.id].puzzle, x: tx - s.ox, y: ty - s.oy, ox: s.ox, oy: s.oy, site: s } : null;
    }
    const r = W.roomAt(this.place, tx, ty);
    if (!r || !r.puzzle) return null;
    const ox = r.cx * RW + IX;
    const oy = r.cy * RH + IY;
    const x = tx - ox;
    const y = ty - oy;
    return x >= 0 && y >= 0 && x < PW && y < PH ? { p: r.puzzle, x, y, ox, oy, room: r } : null;
  }

  // Can those boots move from here to there? Whatever they already overlap
  // doesn't count, so nothing can close on you and hold.
  free(nx, ny) {
    const h = this.hero;
    for (const [dx, dy] of [[-5, -7], [5, -7], [-5, -1], [5, -1]]) {
      const tx = Math.floor((nx + dx) / T);
      const ty = Math.floor((ny + dy) / T);
      const wx = Math.floor((h.x + dx) / T);
      const wy = Math.floor((h.y + dy) / T);
      if (tx === wx && ty === wy) continue;
      if (this.solid(tx, ty)) return false;
    }
    return true;
  }

  tile() { return [Math.floor(this.hero.x / T), Math.floor((this.hero.y - 4) / T)]; }

  ahead() {
    const [dx, dy] = FACE[this.hero.dir];
    return [Math.floor((this.hero.x + dx * 13) / T), Math.floor((this.hero.y - 4 + dy * 12) / T)];
  }

  /* ---------- each sixtieth of a second ---------- */

  update() {
    this.tick += 1;
    if (this.fadeGoal !== undefined && this.fade !== this.fadeGoal && this.tick % 2 === 0) {
      this.fade += Math.sign(this.fadeGoal - this.fade);
      if (this.fade === this.fadeGoal && this.fadeDone) { const f = this.fadeDone; this.fadeDone = null; f(); }
    } else if (this.fadeDone && this.fade === this.fadeGoal) { const f = this.fadeDone; this.fadeDone = null; f(); }
    if (this.blend > 0 && this.tick % 4 === 0) this.blend -= 2;
    if (this.shake > 0) this.shake -= 1;
    for (const p of this.sparks) {
      if (p.still) { p.life = 0; continue; }
      p.x += p.vx || 0;
      p.y += p.vy || 0;
      p.vy = (p.vy || 0) + (p.g || 0);
      p.life -= 1;
    }
    this.sparks = this.sparks.filter((p) => p.life > 0);
    if (this.mode === "title") {
      const w = this.view.buf.w;
      this.cam.x = 31 * T - Math.round(w * (this.root.clientWidth < 640 ? 0.88 : 0.81)) + Math.sin(this.tick / 420) * 10;
      this.cam.y = 0;
      return;
    }
    if (this.run) this.run.stats.ticks += 1;
    if (this.room && this.place.kind === "temple" && this.mode === "walk" && !this.meet && !this.busy) this.sound.tune(this.roomTune());
    if (this.meet) { this.ui.meetTick(); return; }
    if (this.ringing && (this.ringing.left -= 1) <= 0) this.ringing = null;
    if (this.queue && this.queue.length && this.queue[0].at <= this.tick) this.queue.shift().fn();
    if (this.pushing && (this.pushing.left -= 1.25) <= 0) this.pushing = null;
    if (this.room && this.room.shut > 0 && this.room.shut < 8) this.room.shut += 1;
    if (this.mode === "walk" && !this.busy && !this.ui.open) this.walk();
    else this.hero.moving = false;
    const [gx, gy] = this.camGoal();
    const near = (a, b) => (Math.abs(b - a) < 0.6 ? b : a + Math.max(-7, Math.min(7, (b - a) * 0.16)));
    this.cam.x = near(this.cam.x, gx);
    this.cam.y = near(this.cam.y, gy);
  }

  heading() {
    let dx = 0;
    let dy = 0;
    if (this.stick) [dx, dy] = this.stick;
    if (this.keys.has("left")) dx -= 1;
    if (this.keys.has("right")) dx += 1;
    if (this.keys.has("up")) dy -= 1;
    if (this.keys.has("down")) dy += 1;
    return [Math.sign(dx), Math.sign(dy)];
  }

  walk() {
    const h = this.hero;
    if (h.hop) { this.hopOn(); return; }
    if (h.slide) { this.slideOn(); return; }
    let [dx, dy] = this.heading();
    const [tx, ty] = this.tile();
    const here = this.puzzleAt(tx, ty);
    const under = here ? here.p.floor(here.x, here.y) : "floor";
    const strict = under === "stone" || under === "warm";

    if (dx || dy) {
      // Facing holds through a diagonal, so a corner doesn't make you spin.
      const now = FACE[h.dir];
      if (!(dx && dy && ((now[0] && now[0] === dx) || (now[1] && now[1] === dy)))) h.dir = dx ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      if (strict && dx && dy) { if (FACE[h.dir][0]) dy = 0; else dx = 0; }
    }

    if (under === "ice" && !here.p.solved && (dx || dy)) {
      const [fx, fy] = FACE[h.dir];
      if (this.startSlide(here, fx, fy)) return;
    }

    h.moving = !!(dx || dy);
    if (h.moving) {
      const pace = (this.keys.has("run") ? RUN : WALK) * (dx && dy ? 0.78 : 1);
      h.stride += pace;
      const mx = dx * pace;
      const my = dy * pace;
      let moved = false;
      if (mx && this.free(h.x + mx, h.y)) { h.x += mx; moved = true; }
      else if (mx && !dy) moved = this.slip(mx, 0) || moved;
      if (my && this.free(h.x, h.y + my)) { h.y += my; moved = true; }
      else if (my && !dx) moved = this.slip(0, my) || moved;
      if (strict) {
        // Keep to the middle of an old stone while crossing it.
        const cx = tx * T + 8;
        const cy = ty * T + 12;
        if (dx && Math.abs(h.y - cy) > 0.5) h.y += Math.sign(cy - h.y) * 0.6;
        if (dy && Math.abs(h.x - cx) > 0.5) h.x += Math.sign(cx - h.x) * 0.6;
      }
      if (!moved) this.lean(); else h.lean = 0;
      if (moved && Math.floor(h.stride / 14) !== Math.floor((h.stride - pace) / 14)) this.footfall();
    } else { h.lean = 0; }

    this.arrive();
    this.stirShade();
  }

  // Round a corner instead of catching on it.
  slip(mx, my) {
    const h = this.hero;
    for (const s of [1, -1]) {
      for (let n = 1; n <= 6; n += 1) {
        const ox = my ? s * n : 0;
        const oy = mx ? s * n : 0;
        if (this.free(h.x + mx + ox, h.y + my + oy) && this.free(h.x + Math.sign(ox), h.y + Math.sign(oy))) {
          h.x += Math.sign(ox);
          h.y += Math.sign(oy);
          return true;
        }
      }
    }
    return false;
  }

  lean() {
    const h = this.hero;
    h.lean += 1;
    if (h.lean < 12 || this.pushing) return;
    const [ax, ay] = this.ahead();
    const at = this.puzzleAt(ax, ay);
    if (!at || at.p.kind !== "blocks") return;
    const [dx, dy] = FACE[h.dir];
    const i = at.p.blocks.indexOf(at.y * PW + at.x);
    if (i < 0) return;
    h.lean = 0;
    if (at.p.push(at.x, at.y, dx, dy)) {
      this.pushing = { puzzle: at.p, i, dx, dy, left: 16 };
      this.sound.play("push");
      if (at.p.solved) this.solved(at);
    }
  }

  startSlide(at, dx, dy) {
    const h = this.hero;
    const walls = at.p.made.walls;
    const [ex, ey] = slide(walls, at.x, at.y, dx, dy);
    if (ex === at.x && ey === at.y) return false;
    h.slide = { dx, dy, x: (at.ox + ex) * T + 8, y: (at.oy + ey) * T + 12, at, ex, ey };
    h.x = dx ? h.x : (at.ox + at.x) * T + 8;
    h.y = dy ? h.y : (at.oy + at.y) * T + 12;
    h.moving = false;
    this.sound.play("glass");
    return true;
  }

  slideOn() {
    const h = this.hero;
    const s = h.slide;
    h.x += s.dx * 2.5;
    h.y += s.dy * 2.5;
    h.moving = false;
    if (this.tick % 3 === 0) this.sparks.push({ x: h.x - 4 + (this.tick % 8), y: h.y, vx: -s.dx * 0.4, vy: -0.2, life: 12, k: "l" });
    if ((s.x - h.x) * s.dx + (s.y - h.y) * s.dy <= 0) {
      h.x = s.x;
      h.y = s.y;
      h.slide = null;
      const out = s.at.p.stand(s.ex, s.ey);
      if (out === "solved") this.solved(s.at);
    }
  }

  hopOn() {
    const h = this.hero;
    h.hop += 1;
    const t = h.hop / h.hopFor;
    h.x = h.from[0] + (h.to[0] - h.from[0]) * t;
    h.y = h.from[1] + (h.to[1] - h.from[1]) * t;
    if (h.hop >= h.hopFor) { h.hop = 0; [h.x, h.y] = h.to; this.sound.play("blocked"); }
  }

  footfall() {
    if (this.place.kind !== "over") return;
    const [tx, ty] = this.tile();
    if (this.place.t[ty][tx] !== "t") return;
    for (let i = 0; i < 3; i += 1) this.sparks.push({ x: this.hero.x - 6 + grain(this.tick, i) * 12, y: this.hero.y - 4, vx: (grain(this.tick, i, 2) - 0.5) * 1.2, vy: -0.9, g: 0.08, life: 16, k: i ? "c" : "a" });
    // Now and then somebody has dropped something.
    const key = `${tx},${ty}`;
    this.combed = this.combed || new Set();
    if (this.combed.has(key)) return;
    this.combed.add(key);
    if (this.run.found === undefined) this.run.found = 0;
    if (this.run.found < 5 && grain(tx, ty, hash(this.run.seed) & 1023) < 0.12) {
      this.run.found += 1;
      this.wicks(4);
      this.ui.toast("4 wicks, in the long grass");
    }
  }

  // Being somewhere: crossing rooms, stairs, old stones.
  arrive() {
    const h = this.hero;
    const [tx, ty] = this.tile();
    if (this.place.kind === "over") {
      if (this.place.t[ty][tx] === "d" && this.over.open) { this.descend(); return; }
    } else {
      const r = W.roomAt(this.place, tx, ty);
      const x = tx - r.cx * RW - IX;
      const y = ty - r.cy * RH - IY;
      const inside = x >= 0 && y >= 0 && x < PW && y < PH;
      if (r !== this.room) { this.room = r; this.enterRoom(); }
      if (r.shade && !r.done && !r.slept && !r.shut && inside) {
        const dx = h.x - (r.cx * RW + IX) * T;
        const dy = h.y - (r.cy * RH + IY) * T;
        if (dx > 9 && dy > 14 && dx < PW * T - 9 && dy < PH * T - 4) { r.shut = 1; this.sound.play("door"); this.shake = 8; }
      }
      if (r.type === "boss" && r.done && y >= 2 && y <= 3 && x >= 5 && x <= 5) { this.downstairs(); return; }
    }
    const at = this.puzzleAt(tx, ty);
    if (!at) return;
    const lx = h.x - tx * T;
    const ly = h.y - 4 - ty * T;
    const settled = lx > 3 && lx < 13 && ly > 3 && ly < 13;
    if (at.p.floor(at.x, at.y) === "ice" && !at.p.solved) {
      const [fx, fy] = FACE[h.dir];
      if (h.moving && !(lx > 2 && lx < 14 && ly > 1 && ly < 14)) return;
      if (h.moving) this.startSlide(at, fx, fy);
      return;
    }
    if (settled) {
      const out = at.p.stand(at.x, at.y);
      if (out === "warm" || out === "solved") this.sound.play("stone", at.p.made.path ? at.p.made.path.length - [...at.p.state.values()].filter((s) => s === "stone").length : 0);
      if (out === "fell") this.sound.play("push");
      if (out === "solved") this.solved(at);
      if (at.p.floor(at.x, at.y) === "floor") this.shore = [h.x, h.y];
      if (at.p.stranded(at.x, at.y)) {
        h.stuck = (h.stuck || 0) + 1;
        if (h.stuck > 50) { h.stuck = 0; this.goBack(at); }
      } else h.stuck = 0;
    }
  }

  async goBack(at) {
    this.busy = true;
    await this.fadeTo(16);
    at.p.reset();
    const [x, y] = this.shore || [(at.ox + 5) * T + 8, (at.oy + PH - 1) * T + 12];
    this.hero.x = x;
    this.hero.y = y;
    await this.fadeTo(0);
    this.busy = false;
    this.ui.toast("The floor sighs and puts itself back.");
  }

  stirShade() {
    const r = this.room;
    if (!r || !r.mite || r.done || r.slept || !r.shut || r.shut < 8) return;
    const m = r.mite;
    const h = this.hero;
    const dx = h.x - m.x;
    const dy = h.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    if (r.type !== "boss") {
      if (m.wait > 0) m.wait -= 1;
      else {
        const v = 0.42;
        const nx = m.x + (dx / d) * v;
        const ny = m.y + (dy / d) * v;
        m.x = nx;
        m.y = ny;
      }
    }
    if (d < (r.type === "boss" ? 34 : 15)) this.meeting(r.shade, r);
  }

  /* ---------- putting hands on things ---------- */

  // What the act button would do, for the little word over the picture.
  offer() {
    if (this.mode !== "walk" || this.ui.open || this.busy || this.meet) return null;
    const [ax, ay] = this.ahead();
    if (this.place.kind === "over") {
      const near = this.place.things.find((o) => o.talk && o.tx === ax && o.ty === ay);
      if (near) return { word: near.type === "sign" ? "read" : near.type === "standing" ? "touch" : near.type === "easel" ? "look" : "talk", fn: () => this.talk(near) };
      if (this.place.t[ay] && this.place.t[ay][ax] === "d" && !this.over.open) return { word: "try the door", fn: () => this.ui.say([`Shut tight. ${this.over.solved ? "One of the two bowls is burning." : "There are two cold bowls beside it."}`]) };
    } else {
      const r = this.room;
      const x = ax - r.cx * RW - IX;
      const y = ay - r.cy * RH - IY;
      if (r.type === "hearth" && x === 3 && y === 3) return { word: r.used ? "warm your hands" : "sit by the fire", fn: () => this.fire(r) };
      if (r.type === "hearth" && x === 7 && y === 3) return { word: "talk", fn: () => this.shop(r) };
      if (r.type === "event" && x === 5 && y === 3) return { word: "look", fn: () => this.event(r) };
      if (r.nook && x === 10 && y === 0 && !r.nookOpen) return { word: "open", fn: () => this.nookChest(r) };
      if (r.nook === "heave" && x === 9 && y === 1 && !r.nookClear) return { word: "look", fn: () => this.ui.say(["Rubble. Too heavy for hands alone. Something in your bag that heaves might shift it."]) };
      if (r.nook === "toss" && x === 9 && y === 1 && !r.nookClear) return { word: "look", fn: () => this.ui.say(["Bars, and a cold brazier on the far side of them. If you could light it from here."]) };
      const k = this.place.t[ay] && this.place.t[ay][ax];
      if (r.nook === "step" && k === "o") return { word: "look", fn: () => this.ui.say(["A gap, one long step wide."]) };
      if (k === "D" && !this.place.unlocked) {
        const way = x < 0 ? "w" : x >= PW ? "e" : y < 0 ? "n" : "s";
        const o = W.roomAt(this.place, ax, ay);
        if (o && (o.doors[way] === this.place.boss || r.doors[way] === this.place.boss)) return { word: this.place.hasKey ? "unlock" : "try the door", fn: () => this.unlock() };
      }
    }
    const at = this.puzzleAt(ax, ay);
    if (!at) return null;
    if (at.x === 0 && at.y === 0) return { word: "ring", fn: () => this.bell(at) };
    if (at.x === PW - 1 && at.y === 0) {
      const spot = at.site ? this.over.sites[at.site.id] : at.room;
      if (spot.open) return null;
      return at.p.solved ? { word: "open", fn: () => this.chest(at, spot) } : { word: "look", fn: () => this.ui.say(["A chest, behind bars. The bars look like they'd listen to reason."]) };
    }
    if (at.p.solved) return null;
    if (at.p.kind === "lamps" && at.p.solid(at.x, at.y)) return { word: "touch", fn: () => this.touch(at) };
    if (at.p.kind === "beam" && at.p.made.mirrors.some((m) => m.at === at.y * PW + at.x)) return { word: "turn", fn: () => this.touch(at) };
    if (at.p.kind === "chimes" && at.p.solid(at.x, at.y)) return { word: at.x === 5 ? "listen" : "ring", fn: () => this.touch(at) };
    if (at.p.kind === "blocks" && at.p.blocks.includes(at.y * PW + at.x)) return { word: "lean on it", fn: () => { this.hero.lean = 12; this.lean(); } };
    return null;
  }

  act() {
    const o = this.offer();
    if (o) o.fn();
  }

  talk(o) {
    this.sound.play("yes");
    if (o.talk === "keeper") { this.ui.say(S.keeperLines(this.past, this)); return; }
    if (o.talk === "standing") { this.stone(); return; }
    this.ui.say(S.TALK[o.talk](this.past, this));
  }

  stone() {
    if (this.run.stone) { this.ui.say(["It has said all it's going to today."]); return; }
    this.run.stone = true;
    if (this.night) {
      this.ui.say(["The stone is cold, and full of stars. You put a hand in, up to the wrist."], { then: () => this.pickCard({ title: "From among the stars", least: 2, count: 3 }) });
    } else {
      this.run.maxOil += 6;
      this.run.oil += 6;
      this.ui.say(["The stone has been in the sun all day. It lends you some.", "Your lantern holds 6 more oil."]);
    }
    this.save();
    this.ui.refresh();
  }

  touch(at) {
    const out = at.p.touch(at.x, at.y);
    if (!out) return;
    if (out.what === "lamp") this.sound.play("ember");
    if (out.what === "mirror") this.sound.play("glass");
    if (out.what === "listen") { this.chimeTune(at.p, 10); return; }
    if (out.what === "chime") {
      this.ringing = { p: at.p, i: out.i, left: 26 };
      this.sound.play("ring", out.i);
      if (!out.right) { this.later(24, () => this.sound.play("wrong")); this.chimeTune(at.p, 70); }
    }
    if (at.p.solved) this.solved(at);
  }

  later(n, fn) {
    this.queue = this.queue || [];
    this.queue.push({ at: this.tick + n, fn });
    this.queue.sort((a, b) => a.at - b.at);
  }

  chimeTune(p, wait) {
    this.queue = [];
    p.heard = 0;
    p.made.tune.forEach((i, n) => this.later(wait + n * 34, () => {
      if (p.solved) return;
      this.ringing = { p, i, left: 24 };
      this.sound.play("ring", i);
    }));
  }

  solved(at) {
    this.queue = [];
    this.run.stats.puzzles += 1;
    this.shake = 10;
    this.later(26, () => { this.sound.play("solved"); });
    this.later(70, () => {
      this.sound.play("door");
      const x = (at.ox + PW - 0.5) * T;
      const y = (at.oy + 0.5) * T;
      for (let i = 0; i < 22; i += 1) this.sparks.push({ x, y, vx: Math.cos(i * 0.285) * 1.1, vy: Math.sin(i * 0.285) * 0.9, life: 26, k: i % 3 ? "P" : "E" });
    });
    if (at.room) at.room.done = true;
    else {
      this.over.solved += 1;
      this.later(100, () => {
        if (this.over.solved === 2) { this.over.open = true; this.shake = 26; this.sound.play("door"); this.ui.toast("Away north, something heavy opens."); }
        else if (this.over.solved === 1) this.ui.toast("Away north, a bowl catches light.");
        else this.ui.toast("All three. That's plain showing off.");
        this.save();
      });
    }
    this.save();
    this.ui.refresh();
  }

  bell(at) {
    this.sound.play("bell");
    if (at.p.solved) { this.ui.say(["It rings, pleased with itself."]); return; }
    this.ui.ask(at.p.hint, [
      { label: "Put it all back", note: "start this one again", fn: () => { at.p.reset(); this.shore = null; if (at.p.kind === "chimes") this.chimeTune(at.p, 30); } },
      { label: "Burn oil and see", note: "10 oil, and it opens itself", can: this.run.oil > 10, fn: () => { this.oil(-10); at.p.open(); this.solved(at); } },
      { label: "Leave it", fn: () => {} },
    ], { title: at.p.title });
  }

  chest(at, spot) {
    spot.open = true;
    this.sound.play("chest");
    if (at.site) {
      if (this.over.solved === 3) this.keepsake("At the bottom of the third chest", 2);
      else this.pickCard({ title: "In the chest", count: 3 });
    } else if (at.room.type === "key") {
      this.place.hasKey = true;
      this.wicks(10);
      this.ui.say(["A key, heavy as a loaf, and 10 wicks.", "It fits the big door on this floor."], { icon: "key" });
    } else this.keepsake("In the chest", 2);
    this.save();
    this.ui.refresh();
  }

  nookChest(r) {
    r.nookOpen = true;
    if (r.nook === "step") this.plank(r, true);
    this.sound.play("chest");
    this.wicks(12);
    this.pickCard({ title: "Out of the way, so better", count: 3, least: 2, up: true });
    this.save();
  }

  // A way back over the gap, for somebody who has spent their one step.
  plank(r, now) {
    r.nookClear = true;
    this.place.t[r.cy * RH + IY + 1][r.cx * RW + IX + 9] = ".";
    if (now) this.ui.toast("There's a plank on this side. Over it goes.");
  }

  unlock() {
    if (!this.place.hasKey) { this.sound.play("no"); this.ui.say(["Locked, and proud of it. The key will be in a chest somewhere on this floor."]); return; }
    this.place.unlocked = true;
    this.sound.play("door");
    this.sound.ready("boss");
    this.shake = 14;
    this.ui.toast("The big door gives.");
    this.save();
    this.ui.refresh();
  }

  descend() {
    this.travel(() => {
      this.goFloor(0);
      this.enterRoom();
      this.ui.banner(W.FLOORS[0].name, W.FLOORS[0].line);
    });
  }

  downstairs() {
    const next = this.place.floor + 1;
    this.travel(() => {
      this.goFloor(next);
      this.enterRoom();
      this.ui.banner(W.FLOORS[next].name, W.FLOORS[next].line);
    });
  }

  /* ---------- cards as tools ---------- */

  tools() {
    return this.run.deck.filter((c) => K.CARDS[c.id].tool).map((c) => ({ card: c, tool: K.CARDS[c.id].tool, aside: this.run.aside.includes(c.uid) }));
  }

  // Can it do anything right here? A word if not.
  toolBlocked(tool) {
    const r = this.room;
    if (tool === "oil") return this.run.oil >= this.run.maxOil ? "Your lantern's full." : "";
    if (tool === "step") return this.hopTo() ? "" : "There's no gap in front of you to cross.";
    if (tool === "heave") return r && r.nook === "heave" && !r.nookClear && this.facing(r, 9, 1) ? "" : "Stand up against some rubble first.";
    if (tool === "toss") return r && r.nook === "toss" && !r.nookClear ? "" : "Nothing cold in sight that wants lighting.";
    if (tool === "slip") return r && r.shade && r.type !== "boss" && !r.done && !r.slept ? "" : r && r.type === "boss" ? "This one isn't going to nod off." : "Nobody here to slip past.";
    return "";
  }

  facing(r, x, y) {
    const [ax, ay] = this.ahead();
    return ax - r.cx * RW - IX === x && ay - r.cy * RH - IY === y;
  }

  hopTo() {
    const [dx, dy] = FACE[this.hero.dir];
    const [tx, ty] = this.tile();
    const gapAt = (x, y) => {
      if (this.place.kind === "temple" && this.place.t[y] && this.place.t[y][x] === "o") return true;
      const at = this.puzzleAt(x, y);
      return !!at && at.p.floor(at.x, at.y) === "gap";
    };
    if (!gapAt(tx + dx, ty + dy)) return null;
    for (const n of [2, 3]) {
      if (n === 3 && !gapAt(tx + dx * 2, ty + dy * 2)) return null;
      if (!this.solid(tx + dx * n, ty + dy * n)) return [(tx + dx * n) * T + 8, (ty + dy * n) * T + 12];
    }
    return null;
  }

  useTool(c) {
    const tool = K.CARDS[c.id].tool;
    if (this.toolBlocked(tool) || this.run.aside.includes(c.uid)) return false;
    this.run.aside.push(c.uid);
    const r = this.room;
    if (tool === "oil") { this.oil(8); this.sound.play("shelter"); }
    if (tool === "step") {
      const h = this.hero;
      h.from = [h.x, h.y];
      h.to = this.hopTo();
      h.hop = 1;
      h.hopFor = 26;
      this.sound.play("yes");
    }
    if (tool === "heave" || tool === "toss") {
      r.nookClear = true;
      this.shake = 10;
      this.sound.play(tool === "heave" ? "door" : "ember");
      const x = (r.cx * RW + IX + (tool === "heave" ? 9.5 : 10.5)) * T;
      const y = (r.cy * RH + IY + (tool === "heave" ? 1.5 : 2.2)) * T;
      for (let i = 0; i < 18; i += 1) this.sparks.push({ x, y, vx: Math.cos(i * 0.35) * 1.3, vy: Math.sin(i * 0.35) - 0.5, g: 0.06, life: 24, k: tool === "heave" ? (i % 2 ? "4" : "5") : "O", big: i % 3 === 0 });
    }
    if (tool === "slip") {
      r.slept = true;
      if (r.mite) r.mite.asleep = true;
      r.shut = 0;
      this.sound.play("door");
      this.ui.toast("It yawns. The doors forget what they were doing.");
    }
    this.save();
    this.ui.refresh();
    return true;
  }

  /* ---------- a meeting ---------- */

  async meeting(id, room) {
    if (this.meet || this.busy) return;
    this.busy = true;
    this.hero.moving = false;
    this.sound.play("dark");
    this.sound.tune(room.type === "boss" ? "boss" : "meet");
    await this.fadeTo(16);
    const rng = this.stream(`meet/${id}/${room.id}`);
    this.duel = new K.Meeting(id, this.run, rng, this.run.aside);
    this.meetRoom = room;
    this.meet = { id, filled: 0, shelter: 0, ember: 0, murk: 0, floats: [], gone: 0, shake: 0, hit: 0, lunge: 0, blink: 0 };
    this.sparks = [];
    this.past.met[id] = this.past.met[id] || 1;
    write(PAST, this.past);
    this.ui.meetStart();
    await this.fadeTo(0);
    this.busy = false;
    if (!this.past.taught) {
      this.past.taught = true;
      write(PAST, this.past);
      this.ui.say(S.FIRST_MEETING, { top: true });
    }
  }

  // The shade has let go, or gone home happy, or you're out of oil.
  async meetingOver() {
    const how = this.duel.over;
    const room = this.meetRoom;
    const id = this.meet.id;
    this.busy = true;
    if (how === "out") {
      this.sound.tune(null);
      this.sound.play("out");
      await this.ui.wait(1300);
      await this.fadeTo(16);
      this.busy = false;
      this.lose(id);
      return;
    }
    this.past.met[id] = Math.max(this.past.met[id] || 1, how === "granted" ? 3 : 2);
    write(PAST, this.past);
    this.run.stats[how] += 1;
    await this.ui.wait(how === "granted" ? 1500 : 1200);
    await this.fadeTo(16);
    this.meet = null;
    this.duel = null;
    this.ui.meetEnd();
    room.done = true;
    room.shut = 0;
    room.mite = null;
    this.sparks = [];
    if (this.run.keeps.includes("warmstone")) this.oil(4);
    if (how === "granted") this.oil(6);
    if (this.run.keeps.includes("smallmoon")) this.run.aside = [];
    const boss = room.type === "boss";
    let wicks = 12 + this.place.floor * 3 + (how === "granted" ? 8 : 0) + (boss ? 18 : 0);
    if (this.run.keeps.includes("coin")) wicks = Math.round(wicks * 1.5);
    this.wicks(wicks, true);
    if (boss) this.oil(Math.round(this.run.maxOil * 0.4));
    this.sound.tune(W.FLOORS[this.place.floor].id);
    this.ui.refresh();
    this.save();
    await this.fadeTo(0);
    this.busy = false;
    if (boss && this.place.floor === 2) { this.flame(); return; }
    const title = how === "granted" ? "It leaves you something, on purpose" : "It leaves something behind";
    this.pickCard({ title, line: `${wicks} wicks${how === "granted" ? ", and 6 oil" : ""}${boss ? `, and your lantern is ${Math.round(this.run.maxOil * 0.4)} oil fuller` : ""}.`, count: how === "granted" ? 4 : 3, least: boss ? 2 : 1, up: boss });
  }

  /* ---------- things you carry ---------- */

  // A fresh stream of chance for each thing that needs one, so going back
  // to a save never deals differently.
  stream(name) { return mulberry32(hash(`${this.run.seed}/${this.run.where}/${name}`)); }

  addCard(c) { this.run.deck.push({ id: c.id, up: !!c.up, uid: this.run.uid }); this.run.uid += 1; }
  dropCard(c) { this.run.deck = this.run.deck.filter((d) => d.uid !== c.uid); }
  trim(c) { const d = this.run.deck.find((q) => q.uid === c.uid); if (d) d.up = true; }

  oil(n) {
    this.run.oil = Math.max(1, Math.min(this.run.maxOil, this.run.oil + n));
    this.ui.refresh();
  }

  wicks(n, silent) {
    this.run.wicks = Math.max(0, this.run.wicks + n);
    if (n > 0 && !silent) this.sound.play("wick");
    this.ui.refresh();
  }

  addKeep(id) {
    this.run.keeps.push(id);
    if (id === "acorn") { this.run.maxOil += 12; this.run.oil += 12; }
    this.ui.refresh();
    this.save();
  }

  pickCard({ title, line, count = 3, least = 1, up = false, then }) {
    this.run.draws += 1;
    const rng = this.stream(`draw/${this.run.draws}`);
    const floor = this.run.where === "over" ? 0 : this.run.where;
    let cards = K.offerCards(rng, count, floor);
    if (least > 1) {
      const pool = Object.keys(K.CARDS).filter((id) => K.CARDS[id].rare >= least);
      cards = rng.shuffle(pool).slice(0, count).map((id) => ({ id, up: false }));
    }
    if (up) cards = cards.map((c) => ({ ...c, up: true }));
    this.ui.pick(title, line, cards, (c) => {
      if (c) { this.addCard(c); this.sound.play("yes"); }
      this.save();
      this.ui.refresh();
      if (then) then();
    });
  }

  keepsake(title, count) {
    this.run.draws += 1;
    const ids = K.offerKeeps(this.stream(`keep/${this.run.draws}`), count, this.run.keeps);
    if (!ids.length) { this.wicks(40); this.ui.toast("40 wicks"); return; }
    this.ui.keeps(title, ids, (id) => { if (id) this.addKeep(id); this.sound.play("yes"); });
  }

  /* ---------- rooms with somebody in ---------- */

  fire(r) {
    if (r.used) { this.ui.say(["It's a good fire. You've had your turn at it."]); return; }
    const rest = Math.round(this.run.maxOil * 0.35) + (this.run.keeps.includes("mug") ? 12 : 0);
    this.ui.ask(S.FIRE, [
      { label: "Rest", note: `oil ${rest}`, fn: () => { r.used = true; this.oil(rest); this.sound.play("shelter"); this.ui.toast("Warm through."); this.save(); } },
      { label: "Trim a card", note: "it's better for good", can: this.run.deck.some((c) => K.canTrim(c)), fn: () => this.ui.choose("Trim which one?", this.run.deck.filter((c) => K.canTrim(c)), (c) => { if (!c) return; r.used = true; this.trim(c); this.sound.play("solved"); this.ui.toast(`${K.CARDS[c.id].name} is trimmed.`); this.save(); }, { trim: true }) },
      { label: "Burn a card", note: "it's gone for good", can: this.run.deck.length > 5, fn: () => this.ui.choose("Burn which one?", this.run.deck, (c) => { if (!c) return; r.used = true; this.dropCard(c); this.sound.play("ember"); this.ui.toast(`${K.nameOf(c)} goes up nicely.`); this.save(); }) },
      { label: "Not yet", fn: () => {} },
    ], { title: "The fire" });
  }

  shop(r) {
    const rng = this.stream("shop");
    r.sold = r.sold || [];
    const cards = K.offerCards(rng, 4, this.place.floor + 1);
    const price = { 1: 22, 2: 34, 3: 52 };
    const stock = cards.map((c) => ({ kind: "card", c, cost: price[K.CARDS[c.id].rare] + (c.up ? 8 : 0) }));
    for (const id of K.offerKeeps(rng, 2, [])) stock.push({ kind: "keep", id, cost: 46 });
    stock.push({ kind: "drop", cost: 28 });
    this.sound.play("yes");
    this.ui.shop(S.PEDDLER, stock, r.sold, (i) => {
      const s = stock[i];
      if (r.sold.includes(i) || this.run.wicks < s.cost || (s.kind === "keep" && this.run.keeps.includes(s.id))) { this.sound.play("no"); return false; }
      const pay = () => { r.sold.push(i); this.wicks(-s.cost); this.sound.play("wick"); this.save(); };
      if (s.kind === "card") { pay(); this.addCard(s.c); }
      if (s.kind === "keep") { pay(); this.addKeep(s.id); }
      if (s.kind === "drop") { this.ui.choose("Which one's getting heavy?", this.run.deck, (c) => { if (c) { pay(); this.dropCard(c); this.save(); } this.shop(r); }); return false; }
      return true;
    });
  }

  event(r) {
    if (r.used) { this.ui.say(["You've had what there is to have here."]); return; }
    const e = r.story;
    const rng = this.stream("event");
    // Whatever a choice hands out waits until its last line has been read.
    const after = [];
    const api = {
      chance: (p) => rng() < p,
      wicks: (n) => this.wicks(n),
      oil: (n) => { this.oil(n); if (n < 0) this.sound.play("dark"); else this.sound.play("shelter"); },
      addCard: (c) => this.addCard(c),
      dropCard: (c) => this.dropCard(c),
      trim: (c) => { this.trim(c); this.sound.play("solved"); },
      canTrim: K.canTrim,
      trimRandom: (n) => rng.shuffle(this.run.deck.filter(K.canTrim)).slice(0, n).map((c) => { this.trim(c); return K.CARDS[c.id].name; }),
      pick: (o) => after.push(() => this.pickCard({ title: "What comes back", count: 3, ...o })),
      keep: () => after.push(() => this.keepsake("What it was holding", 1)),
      choose: (title, fn, test = () => true) => after.push(() => this.ui.choose(title, this.run.deck.filter(test), (c) => { if (c) fn(c); this.save(); this.ui.refresh(); })),
    };
    this.ui.ask(e.text, e.options.map((o) => ({
      label: o.label, note: o.note, can: o.can ? o.can(this.run) : true,
      fn: () => {
        r.used = true;
        const words = o.do(api);
        this.save();
        this.ui.say([words], { then: () => after.forEach((f) => f()) });
      },
    })), { title: "" });
  }

  /* ---------- the ends of it ---------- */

  flame() {
    this.ui.ask(S.FLAME.text, S.FLAME.options.map((o) => ({ label: o.label, note: o.note, fn: () => this.win(o.id) })), { title: "The flame", firm: true });
  }

  async win(how) {
    this.busy = true;
    this.mode = "over";
    this.past.wins += 1;
    this.past.last = "won";
    this.past.night = Math.max(this.past.night, this.run.night + 1);
    if (how === "half") this.past.half = (this.past.half || 0) + 1;
    write(PAST, this.past);
    write(SAVE, null);
    await this.fadeTo(16);
    this.place = this.meadow;
    this.room = null;
    this.hero.x = 29 * T + 6;
    this.hero.y = 8 * T - 3;
    this.hero.dir = "up";
    this.snapCam();
    this.sound.tune("meadow");
    await this.fadeTo(0);
    this.busy = false;
    const [a, b, c] = S.ENDINGS[how];
    this.ui.say([a], {
      then: () => {
        this.over.lit = true;
        this.shake = 8;
        this.sound.play("won");
        for (let i = 0; i < 60; i += 1) this.sparks.push({ x: 30 * T + 16, y: 2.6 * T, vx: Math.cos(i * 0.41) * (0.5 + (i % 7) / 5), vy: Math.sin(i * 0.41) * (0.5 + (i % 5) / 5), g: 0.012, life: 60 + (i % 30), k: i % 4 ? "P" : "O", big: i % 5 === 0 });
        this.ui.say([b, c], { then: () => this.ui.ending(true, this.run, null) });
      },
    });
  }

  lose(id) {
    this.mode = "over";
    this.past.last = id;
    write(PAST, this.past);
    write(SAVE, null);
    this.meet = null;
    this.duel = null;
    this.ui.meetEnd();
    this.place = this.meadow;
    this.room = null;
    this.hero.x = 24.5 * T;
    this.hero.y = 30 * T;
    this.hero.dir = "down";
    this.lampOn = false;
    this.snapCam();
    this.sound.tune("meadow");
    this.fadeTo(0);
    this.ui.say(S.PUT_OUT, { then: () => { this.lampOn = true; this.ui.ending(false, this.run, id); } });
  }

  giveUp() {
    write(SAVE, null);
    this.title();
  }

  /* ---------- drawing ---------- */

  draw() {
    this.beams = [];
    if (this.meet) this.view.drawMeeting(this);
    else {
      this.view.drawPlace(this);
      for (const b of this.beams) b();
    }
    this.view.present(this);
  }

  setNight(night, instant) {
    if (night === this.night) return;
    this.night = night;
    this.blend = instant ? 0 : 16;
  }
}
