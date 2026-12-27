/*
  The Long Road to Dawnspire: the audio layer.

  It has its own clock and nothing else in the game can touch it. The
  game says where it is, whether there's a fight on, whether there's a
  monster about, and that something just happened. It never says "play":
  saying the same thing twice does nothing, however often, so no amount of
  walking, tapping or opening menus can start a tune over.

  A tune changes when the scene does, or when a fight starts: a tune can
  name another one to fight to. Places pick up where you left them. A
  fight always starts from its first bar.

  A place has one way of playing, and it's a simple one, however many
  people are about. A monster about is danger(1), very near is danger(2):
  the same tune at the same place goes into the minor, from the next beat,
  and stays there a while after the monster's gone, or one pacing up and
  down would be a seesaw.

  A fight has two sizes. energy(2) says it matters now, and the rest of the
  band join in on the next bar. Everywhere else, energy does nothing.

  Two tunes are never on at once. One goes, there's a breath, and the next
  one comes in: from its beginning, or from the start of whichever line you
  were in the middle of when you left. A fight cuts straight in. When it's
  won the fight stops on the beat the cheer starts on, the cheer has the
  room to itself, and the place comes back once that's done. Fights and
  jingles are moved up or down to suit the tune of wherever you are.

  The notes are in tunes.js, and about.js has what little of them the page
  needs. The instruments and the mixing are in
  band.js, and run in a worker, a few seconds at a time and a few seconds
  ahead. The page's whole part in it is to hand each piece to the browser
  with the time it starts. No tune is ever held in full: a phone hasn't
  the room, and copying one in would cost the game a few frames.

  Nothing is timed by the page. The end of one piece asks for another, so
  when the clock stops, because you've looked away, so does everything.
*/

import { TUNES, JINGLES } from "./about.js?v=k3";

const AUDIO = new URL("../../audio/", import.meta.url).href;
const FILES = {
  ocarina: [[72, "ocarina-72.mp3"], [84, "ocarina-84.mp3"]],
  flute: [[81, "flute-81.mp3"], [84, "flute-84.mp3"]],
  strings: [[55, "strings-55.mp3"], [62, "strings-62.mp3"], [69, "strings-69.mp3"], [72, "strings-72.mp3"]],
  cello: [[60, "cello-60.mp3"]],
  harp: [[48, "harp-48.mp3"], [72, "harp-72.mp3"]],
  piano: [[36, "piano-36.mp3"], [48, "piano-48.mp3"], [60, "piano-60.mp3"], [72, "piano-72.mp3"], [84, "piano-84.mp3"]],
};
const RATE = 32000;
const PHONE = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
const PIECE = 48000; // samples in each piece: a second and a half
const AHEAD = 5; // pieces waiting their turn
const NOTES = PHONE ? 2e6 : 4e6; // samples of single notes the band keeps by
const LOUD = [0.76, 0.76, 0.86]; // a place: as it is, a monster near, very near
const FIGHT = [0.84, 1, 1.08]; // a fight: how it starts, when it matters, and the very last of it
const DAY = 0.8; // all of it, beside the noises
const DARK = 0.68;
const HOLD = 6; // seconds a fight has to have been easier before anybody leaves
const CALM = 1.5; // and how much of that before a monster's forgotten: they pace, and the music shouldn't
const STAY = 8; // seconds you hear a place as it is before a monster can spoil it
const LEAVE = 0.7; // how long a tune takes to go
const BREATH = 0.3; // and then nothing, for this long
const CUT = 0.22; // a fight doesn't wait
const MUTED = "lamplight-quiet"; // where the sound button's last answer is kept

// What the game calls a place, and the tune it has. A place that isn't here
// or in tunes.js keeps whatever's on.
const PLACES = {
  home: "homeD", wick: "homeD", nearly: "town", lowdamp: "town", underbough: "town", lastorders: "town",
  dunes: "desert", ruins: "desert", tide: "seaside", water: "seaside", beach: "seaside", field: "roadF", bigfield: "roadF", raft: "roadF", river: "roadF",
  quiet: "camp", rest: "camp", shrine: "camp", side: "cave", gardens: "grounds", castle: "halls", spire: "tower", dawnspire: "tower",
  seasidetemple: "templesea", tidetemple: "templesea", foresttemple: "templewood", deserttemple: "templesand", ruinstemple: "templesand", meadowtemple: "templefield", fieldtemple: "templefield", temple: "templewood",
  pond: "pondman", robot: "warden", firstwarden: "warden", darkwizard: "wizard", asleep: "rest", driven: "gone", ending: "won",
};

// Whoever has a tune to themselves. When one of the last ones goes down there's
// still somebody standing there, so it's quiet until the game says what's next.
const BOSSES = new Set(["boss", "landlord", "undertow", "tangle", "pondman", "asker", "twokings", "strawking", "mill", "captain", "bookwyrm", "cellarmother", "umber", "warden", "wizard", "becalyn"]);
const LAST = new Set(["warden", "wizard", "becalyn"]);

// Rooms you pass through on the way across somewhere. They're part of it, so
// what's on stays on, unless there isn't anything.
const PASSING = new Set(["quiet", "rest", "ruins", "inside"]);

// These are uneasy as they are. It takes a monster to make them worse.
const UNEASY = new Set(["halls", "cellars", "tower", "cave", "templesea", "templewood", "templesand", "templefield"]);

// Somewhere to put a tune once it's played. Needs no clock, so it can be
// ready before anybody's pressed anything.
const sheet = (ctx, frames, rate) => (ctx ? ctx.createBuffer(2, frames, rate) : new AudioBuffer({ numberOfChannels: 2, length: frames, sampleRate: rate }));

// Where a tune goes back to when it gets to the end, and the end, in
// seconds. One with an opening is played a little past its end, on into the
// repeat, so the join has the same thing on both sides. One that's only
// played once has time to ring.
const lap = ({ tempo, steps, loop = 0, once }) => {
  const step = 15 / tempo;
  const over = loop ? Math.min(steps - loop, Math.ceil(3 / step)) : 0;
  const to = (steps + over) * step + (once ? 2.5 : 0);
  return { from: over ? to - (steps - loop) * step : 0, to };
};

// The note at the bottom of whatever chord's there.
const rootAt = (list, step) => { let n = list[1]; for (let i = 0; i < list.length && list[i] <= step; i += 2) n = list[i + 1]; return n; };

// How far to move one thing to agree with another, from the scale each is
// in. A fourth or a fifth apart they agree already.
const suit = (from, to) => { const by = ((to - from + 18) % 12) - 6; return by === 5 || by === -5 ? 0 : by; };

// The start of the line you're in the middle of. Lines are four bars.
const line = ({ tempo, bar, steps, loop = 0 }, at) => {
  const step = 15 / tempo;
  let s = Math.floor(at / step + 0.01);
  if (s >= steps) s -= steps - loop;
  return s < loop ? 0 : (loop + Math.floor((s - loop) / (bar * 4)) * bar * 4) * step;
};

const loud = (id, take) => (TUNES[id].grows ? FIGHT : LOUD)[take];

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/* ---------- what the noises are made of ---------- */

function wave(ctx, parts) {
  const re = new Float32Array(parts.length + 1);
  const im = new Float32Array(parts.length + 1);
  parts.forEach((v, i) => { im[i + 1] = v; });
  return ctx.createPeriodicWave(re, im);
}

function hiss(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let r = 0x7fff;
  for (let i = 0; i < d.length; i += 1) { d[i] = (((r ^ (r >> 1)) & 1) * 2 - 1) * 0.6; r = (r >> 1) | (((r ^ (r >> 1)) & 1) << 14); }
  return buf;
}

const kitOf = (ctx) => ({
  reed: wave(ctx, [0.55, 0.7, 0.85, 0.62, 0.5, 0.3, 0.24, 0.16, 0.1, 0.07, 0.05, 0.03]),
  soft: wave(ctx, [1, 0.12, 0.2, 0.04, 0.05]),
  square: wave(ctx, [1, 0, 0.33, 0, 0.2, 0, 0.14, 0, 0.1, 0, 0.07]),
  noise: hiss(ctx),
});

/* ---------- the band, next door ---------- */

// The recordings, as plain numbers at the band's own rate.
async function recordings() {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const raw = {};
  await Promise.all(Object.entries(FILES).map(async ([name, files]) => {
    raw[name] = await Promise.all(files.map(async ([root, file]) => {
      const r = await fetch(`${AUDIO}${file}?v=k3`);
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      const buf = await new Off(1, 1, RATE).decodeAudioData(await r.arrayBuffer());
      return [root, buf.getChannelData(0).slice()];
    }));
  }));
  return raw;
}

// Somebody to ask for a piece of a tune: which, which take, from which
// sample, how many, and whose line it's for. In a worker if the browser
// will have one. If it won't, here on the page, in much smaller pieces.
async function hire() {
  const raw = await recordings();
  let worker = null;
  try {
    worker = new Worker(new URL("./band-worker.js?v=k3", import.meta.url), { type: "module" });
    const says = (what, send) => new Promise((yes, no) => {
      const late = setTimeout(() => no(new Error("no answer")), 20000);
      worker.onerror = (e) => { clearTimeout(late); no(e); };
      worker.onmessage = ({ data }) => { if (data === what) { clearTimeout(late); yes(); } };
      if (send) send();
    });
    await says("here");
    // Handed over, not copied: the page has no more use for them.
    await says("ready", () => worker.postMessage({ raw, most: NOTES }, Object.values(raw).flat().map(([, d]) => d.buffer)));
    const waiting = new Map();
    let job = 0;
    worker.onmessage = ({ data }) => { const w = waiting.get(data.job); waiting.delete(data.job); if (data.error) w.no(new Error(data.error)); else w.yes(data); };
    worker.onerror = () => { for (const w of waiting.values()) w.no(new Error("the band stopped")); waiting.clear(); };
    const play = (what) => new Promise((yes, no) => { job += 1; waiting.set(job, { yes, no }); worker.postMessage({ ...what, job }); });
    play.done = (line) => worker.postMessage({ done: line });
    return play;
  } catch {
    if (worker) worker.terminate();
    const [{ stage, tuneUp }, notes] = await Promise.all([import("./band.js?v=k3"), import("./tunes.js?v=k3")]);
    const kept = Object.values(raw).flat().every(([, d]) => d.length) ? raw : await recordings();
    const band = stage(tuneUp(kept), NOTES);
    let busy = Promise.resolve();
    const play = (what) => { const { id, take } = what; busy = busy.catch(() => {}).then(() => new Promise((yes) => { setTimeout(yes, 0); })).then(() => band.piece({ trims: (TUNES[id] || {}).trims?.[take], tune: (notes.TUNES[id] || notes.JINGLES[id]).takes[take], key: `${id} ${take} ${what.up || 0}`, gain: (TUNES[id] || JINGLES[id]).gains[take], ...what })); return busy; };
    play.done = (line) => band.done(line);
    play.small = 16000;
    return play;
  }
}

/* ---------- one take, going past ---------- */

let lines = 0;

// A take from somewhere in it onwards. It has its first piece ready when
// you get it, and asks for the rest once it's been started. Pieces share a
// few samples with their neighbours, one fading into the other, so nobody
// can hear where they meet.
class Reel {
  constructor(sound, id, take, from, up = 0) {
    lines += 1;
    Object.assign(this, { sound, id, take, up, line: lines, from: Math.round(from * RATE), had: 0, due: [], live: new Set(), end: Infinity });
    const tune = TUNES[id] || JINGLES[id];
    this.ends = tune.once ? Math.round(lap(tune).to * RATE) : Infinity;
  }

  // The next piece. Resolves once it's in hand.
  async ask() {
    const play = this.asked || await this.sound.hired(); // no wait once they've met
    this.asked = play;
    const at = this.from + this.had;
    const n = play.small || PIECE;
    this.had += n;
    this.due.push(at);
    const { chans, rate } = await play({ id: this.id, take: this.take, up: this.up, at, n, line: this.line, opening: at === this.from });
    if (this.over) return;
    if (chans[0].length > 256) this.play(at, chans, rate); else this.due.shift();
  }

  play(at, chans, rate) {
    const buffer = sheet(this.sound.ctx, chans[0].length, rate);
    chans.forEach((d, c) => (buffer.copyToChannel ? buffer.copyToChannel(d, c) : buffer.getChannelData(c).set(d)));
    this.sound.moved += chans[0].length;
    if (this.to) this.cue(at, buffer); else this.first = [at, buffer];
  }

  start(when, to) {
    this.when = when;
    this.to = to;
    if (!this.first) { this.drop(); return; } // it's already finished
    this.cue(...this.first);
    this.first = null;
    this.more();
  }

  // One piece, at its time. If it's late, from wherever it should be by now.
  cue(at, buffer) {
    this.due.shift();
    const { ctx } = this.sound;
    const when = this.when + (at - this.from) / RATE;
    const late = Math.max(0, ctx.currentTime + 0.005 - when);
    if (late) this.sound.lates += this.live.size ? 0 : 1;
    if (when >= this.end || late >= buffer.length / RATE) { this.more(); return; }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.to);
    src.start(when + late, late);
    if (this.end < Infinity) src.stop(this.end);
    this.live.add(src);
    src.onended = () => { this.live.delete(src); src.disconnect?.(); this.more(); if (this.end < Infinity && !this.live.size) this.drop(); };
  }

  more() {
    if (this.over || this.end < Infinity) return;
    const most = this.asked && this.asked.small ? 12 : AHEAD;
    while (this.live.size + this.due.length < most && this.from + this.had < this.ends) {
      const { had } = this;
      this.ask().catch(() => { // the band's gone; ask the next one
        if (this.over) return;
        this.due.length = 0;
        this.had = Math.min(this.had, had);
        clearTimeout(this.again);
        this.again = setTimeout(() => this.more(), 800);
      });
    }
  }

  stop(when) {
    this.end = Math.min(this.end, when);
    for (const s of this.live) try { s.stop(this.end); } catch { /* already gone */ }
    if (!this.live.size) this.drop();
  }

  drop() {
    if (this.over) return;
    this.over = true;
    clearTimeout(this.again);
    this.first = null;
    if (this.asked && this.asked.done) this.asked.done(this.line);
  }
}

/* ---------- the player ---------- */

export class Sound {
  constructor() {
    this.on = false;
    this.quiet = false;
    this.ctx = null;
    this.name = null; // the scene the game says it is
    this.base = null; // the last place that was a place, and not a boss
    this.heard = null; // whoever keeps the game's log
    this.done = false; // game over's said, and nothing starts till there's somewhere to be
    this.fell = null; // what was playing when you fell
    this.safe = false; // you've beaten the boss, so nothing here's uneasy
    this.clear = 0; // when whatever's finishing will have finished
    this.hot = 0; // whether there's a fight on
    this.asked = 1; // how much the game says a fight matters
    this.level = 1; // how much the band's making of it
    this.scare = 0; // how near the game says a monster is
    this.fear = 0; // how near the band thinks it is
    this.hold = HOLD;
    this.stay = STAY;
    this.deck = null; // what you can hear
    this.left = new Map(); // how far into each tune you'd got
    this.band = null;
    this.ready = new Map(); // openings you might want in a hurry
    this.lag = PHONE ? 0.4 : 0.15; // how long the band takes to answer
    this.lates = 0; // gaps anybody could have heard
    this.moved = 0; // samples handed over, for checking
    this.late = 0; // how much of a night it is
    this.short = null; // which one was last, and until when
    this.last = {};
    this.log = []; // every start and stop, for checking
  }

  // From a press: browsers want one. Safe to call on every single press.
  wake() {
    if (this.quiet || (this.keeps && !this.pressed)) return; // nobody's touched anything yet
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx({ latencyHint: PHONE ? "balanced" : "interactive" });
      this.out = this.ctx.createDynamicsCompressor();
      this.out.threshold.value = -9;
      this.out.ratio.value = 5;
      this.out.connect(this.ctx.destination);
      this.music = this.ctx.createGain();
      this.music.gain.value = this.late ? DARK : DAY;
      this.under = this.ctx.createGain(); // everything steps back for a jingle
      this.music.connect(this.under);
      this.under.connect(this.out);
      this.noises = this.ctx.createGain();
      this.noises.gain.value = 0.85;
      this.noises.connect(this.out);
      this.kit = kitOf(this.ctx);
    }
    if (!this.away && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    if (this.on) return;
    this.on = true;
    // The first press is often the one that leaves the title. See where it
    // goes before putting anything on, or two bars of the wrong tune play.
    if (this.keeps && !this.deck) setTimeout(() => { if (this.on) this.follow(); }, 180);
    else this.follow();
  }

  // Everything a page needs to do, in one go. Nothing makes a sound before
  // somebody presses something. The sound button's last answer is
  // remembered. A phone that takes the sound away for a call gives it back
  // on the next press.
  attach(root = document) {
    this.keeps = true;
    try { this.quiet = localStorage.getItem(MUTED) === "1"; } catch { /* default */ }
    const press = () => { this.pressed = true; this.wake(); };
    for (const kind of ["pointerup", "touchend", "click", "keydown"]) root.addEventListener(kind, press, { passive: true });
    document.addEventListener("visibilitychange", () => this.look(document.hidden));
    window.addEventListener("pagehide", () => this.look(true));
    window.addEventListener("pageshow", () => this.look(document.hidden));
    return this;
  }

  // The sound button.
  mute(quiet) {
    this.quiet = quiet;
    if (this.keeps) try { localStorage.setItem(MUTED, quiet ? "1" : "0"); } catch { /* this visit */ }
    if (quiet) {
      this.on = false;
      this.drop(0.08);
      if (this.ctx) setTimeout(() => { if (this.quiet) this.ctx.suspend().catch(() => {}); }, 200);
    } else this.wake();
  }

  // Looking elsewhere stops the clock where it is. Nothing is lost.
  look(away) {
    this.away = away;
    if (!this.ctx || !this.on) return;
    if (away) this.ctx.suspend().catch(() => {});
    else this.ctx.resume().catch(() => {});
  }

  // Where we are: anything in PLACES, or a tune's own name. Or a whole
  // room, and it works out which: a town has the towns' tune wherever it
  // is, and so has somewhere quiet, and everywhere else has its area's.
  scene(where) {
    if (this.base && PASSING.has(where && typeof where === "object" ? where.type : where)) { this.go(this.base); return; }
    const place = where && typeof where === "object" ? { town: "town", quiet: "quiet", cave: "cave", side: "side", home: "home" }[where.type] || where.area : where;
    let name = place;
    if (place) {
      const key = String(place).toLowerCase().replace(/[^a-z]/g, "");
      name = PLACES[key] || (TUNES[place] ? place : key);
      if (!TUNES[name]) { this.log.push(["what's", String(place)]); return; }
    }
    this.go(name);
  }

  // The same, by the tune's own name and nothing else.
  go(name) {
    // Straight back to the fight that floored you: that's "Never mind!"
    if (this.done && name && (name === this.name || name === this.fell)) { this.name = name; this.mind(); return; }
    if (this.name === name || (!name && this.hot)) return;
    this.name = name;
    this.done = false;
    this.safe = false;
    if (name && (TUNES[name].low || TUNES[name].fight)) this.base = name;
    this.hot = 0;
    this.fresh();
    if (this.on) this.follow();
    else this.warm();
  }

  // Work out the first tune while they're still looking at the title, so
  // the first press gets music and not a pause.
  warm() {
    if (!this.keeps || this.quiet || this.pressed || typeof AudioBuffer === "undefined") return;
    const id = this.want();
    if (id) this.open(id, this.take());
  }

  area(place) { this.scene(place); }

  // The two moods by name: "monster", and how near, 1 or 2, or anything else.
  mood(what, much = 1) {
    this.danger(what === "monster" ? much : 0);
  }

  // After dark everybody plays more softly.
  night(v) {
    if (!!v === !!this.late) return;
    this.late = v ? 1 : 0;
    if (this.music) this.music.gain.setTargetAtTime(this.late ? DARK : DAY, this.ctx.currentTime, 0.8);
  }

  // Somewhere that isn't right, monster or no monster: the same tune, gone
  // minor. A monster close by still makes it worse.
  spooky(v) {
    if (!!v === !!this.eerie) return;
    this.eerie = v ? 1 : 0;
    this.swap();
  }

  heat(v) {
    if (this.done) { if (v) this.mind(); return; } // it's over, unless you get up
    if (!!v === !!this.hot) return;
    if (v) { if (this.short) this.shush(this.short.id); } // there was something in the chest, and it wasn't pleased
    this.hot = v ? 1 : 0;
    this.fresh();
    clearTimeout(this.after);
    if (!this.on) return;
    // If you won, they're about to say so.
    if (v) this.follow(); else this.after = setTimeout(() => this.follow(), 80);
  }

  // Something's seen you. The fight's music starts here, and it's already
  // going when the picture changes.
  caught() {
    const here = TUNES[this.name];
    if (here && here.fight) this.heat(1);
  }

  // Every fight starts small, and nobody's seen a monster here yet.
  fresh() {
    clearTimeout(this.quieter);
    this.asked = 1;
    this.level = 1;
    clearTimeout(this.calmer);
    this.scare = 0;
    this.fear = 0;
  }

  // Only a fight listens to this: 1 is how it starts, 2 is when it matters.
  // The last fight has three stages and this says which. It never goes back.
  // Places sound the same however busy they are.
  energy(v) {
    const three = (TUNES[this.name] || { gains: [] }).gains.length === 3 && this.bossy();
    const n = Math.max(1, Math.min(three ? 3 : 2, Math.round(v)));
    if (n === this.asked || (three && n < this.level)) return;
    this.asked = n;
    clearTimeout(this.quieter);
    if (n > this.level) { this.level = n; this.swap(); }
    else this.quieter = setTimeout(() => { this.level = this.asked; this.swap(); }, this.hold * 1000);
  }

  // 0: no monster. 1: one about. 2: very near.
  danger(v) {
    const n = Math.max(0, Math.min(2, Math.round(v)));
    if (n === this.scare) return;
    this.scare = n;
    clearTimeout(this.calmer);
    if (n >= this.fear) { this.fear = n; this.swap(); }
    else this.calmer = setTimeout(() => { this.fear = this.scare; this.swap(); }, this.hold * CALM * 1000);
  }

  // Which take that is. Nothing written for monsters, no difference.
  take(id = this.want()) {
    const t = TUNES[id];
    if (!t || id !== this.want()) return 0;
    if (t.grows) return Math.min(t.gains.length, this.level) - 1;
    return Math.min(t.gains.length - 1, Math.max(this.fear, this.safe || UNEASY.has(id) ? 0 : this.eerie || 0));
  }

  // The tune there ought to be.
  want() {
    const here = TUNES[this.name];
    if (!here) return null;
    return this.hot && here.fight ? here.fight : this.name;
  }

  hired() {
    if (!this.band) {
      this.band = hire();
      this.band.catch(() => { this.band = null; });
    }
    return this.band;
  }

  // A take, with its first piece in hand. From the top, there might be one
  // ready.
  async reel(id, take, from = 0, up = 0) {
    const key = `${id} ${take} ${up}`;
    const had = from ? null : this.ready.get(key);
    if (had) { this.ready.delete(key); return had; }
    const asked = performance.now();
    const one = new Reel(this, id, take, from, up);
    try { await one.ask(); } catch (e) { if (String(e.message).includes("the band stopped")) this.band = null; one.drop(); throw e; }
    this.lag = Math.min(2, Math.max((performance.now() - asked) / 1000 + 0.05, this.lag * 0.8));
    return one;
  }

  // Have the first second or so of something ready, in case.
  open(id, take) {
    const up = this.up(id);
    const key = `${id} ${take} ${up}`;
    if (this.ready.has(key)) return this.ready.get(key);
    const p = this.reel(id, take, 0, up);
    this.ready.set(key, p);
    p.catch(() => this.ready.delete(key));
    for (const [k, v] of this.ready) { if (this.ready.size <= 3) break; this.ready.delete(k); v.then((one) => one.drop()).catch(() => {}); }
    return p;
  }

  // The fight you might have here, or what they'd play if you won it.
  ahead() {
    const here = TUNES[this.name];
    if (!here || !this.on) return;
    if (this.hot || this.bossy()) this.open("cheer", 0);
    else if (here.fight) this.open(here.fight, 0);
  }

  // Another take of what's on, from the next beat or bar. When that is
  // depends on how quick the band's being, so if it turns up late it's
  // asked again for the one after. What was playing carries on till then.
  async another(deck, take, every) {
    for (let go = 1; ; go += 1) {
      const at = this.next(deck, every, this.lag);
      const one = await this.reel(deck.id, take, this.where(at, deck), deck.up);
      if (this.deck !== deck) { one.drop(); return null; }
      if (go === 3 || this.ctx.currentTime < at - 0.02) return [one, at];
      one.drop();
    }
  }


  // How far to move a fight or a jingle, to suit wherever you are. A cheer
  // suits the fight it's for.
  up(id) {
    if (id === "cheer") { const d = this.deck; const f = d && TUNES[d.id].grows ? d.id : (TUNES[this.name] || {}).fight || this.name; return TUNES[f] && TUNES[f].grows ? suit(JINGLES.cheer.key, TUNES[f].key + (d && d.id === f ? d.up : this.up(f))) : 0; }
    const here = TUNES[this.base];
    if (JINGLES[id]) return 0; // it's got the place to itself
    return here && here.fight === id ? suit(TUNES[id].key, here.key) : 0;
  }

  // Get from what's playing to what should be.
  async follow() {
    if (this.done) return;
    const id = this.want();
    if (this.deck && this.deck.id === id) { this.swap(); return; }
    const mine = {};
    this.going = mine;
    const next = TUNES[id];
    if (this.deck) this.drop(next && next.grows ? CUT : LEAVE);
    if (!id) return;
    const take = this.take();
    const up = this.up(id);
    const { from: back, to } = lap(next);
    const from = (next.grows && this.exact !== id) || next.once || !this.left.has(id) ? 0 : this.exact === id ? this.left.get(id) : line(next, this.left.get(id));
    this.exact = null;
    const stale = () => !this.on || this.want() !== id || this.going !== mine;
    let one;
    try { one = await this.reel(id, take, from, up); } catch { if (!stale()) setTimeout(() => { if (!stale()) this.follow(); }, 1500); return; }
    if (stale()) { one.drop(); return; }
    const { ctx } = this;
    const at = Math.ceil(Math.max(ctx.currentTime + 0.03, this.clear) * ctx.sampleRate) / ctx.sampleRate;
    const all = ctx.createGain();
    // Somewhere you've been before creeps back in. Anywhere new begins.
    all.gain.setValueAtTime(from ? 0.4 : 1, at);
    if (from) all.gain.linearRampToValueAtTime(1, at + 2);
    all.connect(this.music);
    this.deck = { id, fight: !!next.grows, all, at, from, back, to, take, up, now: null };
    this.deck.now = this.enter(this.deck, one, at, at, 0);
    this.deck.now.since = at;
    this.log.push(["start", id, Math.round(from * 10) / 10, take, up]);
    this.deck.told = this.note(from ? "resume" : "start", id, at);
    this.swap();
    this.ahead();
  }

  // The next time a beat or a bar comes round, at least this long from now.
  next(deck, every, least = 0) {
    const soon = Math.max(deck.at, this.ctx.currentTime + 0.08 + least);
    const into = this.where(soon, deck) % every;
    const at = soon + (into < 0.01 ? 0 : every - into);
    return Math.ceil(at * this.ctx.sampleRate) / this.ctx.sampleRate;
  }

  // One lot in, the other out. If it's quick, anybody still wandering off
  // from the change before goes with them.
  change(deck, one, due, over, apart = false) {
    const now = this.ctx.currentTime;
    const at = Math.max(due, now + 0.02);
    const old = deck.now;
    if (deck.going && over < 0.34) this.hush(deck.id, deck.going, at, over);
    deck.now = this.enter(deck, one, due, at, apart ? 0.02 : over);
    deck.now.since = at;
    if (old.since > at) { // it was still waiting to come in
      old.gain.gain.cancelScheduledValues(0);
      old.gain.gain.setValueAtTime(0, now);
    } else {
      // A mood's in another key, so it waits till the last one's gone.
      const from = apart ? Math.max(now, at - over) : at;
      old.gain.gain.setValueAtTime(loud(deck.id, old.take), from);
      old.gain.gain.linearRampToValueAtTime(0, from + (apart ? at - from : over));
      if (apart) old.src.stop(at + 0.01);
    }
    old.src.stop(at + over + 0.1);
    old.out = [at, over];
    if (!(old.since > at)) deck.going = old;
  }

  hush(id, one, at, over) {
    const t = this.ctx.currentTime;
    const [from, long] = one.out;
    if (t >= from + long) return;
    const g = one.gain.gain;
    g.cancelScheduledValues(t);
    const now = loud(id, one.take) * (1 - Math.max(0, t - from) / long);
    g.setValueAtTime(now, t);
    g.setValueAtTime(now, at);
    g.linearRampToValueAtTime(0, at + over);
    one.src.stop(at + over + 0.1);
  }

  // Put one take on, at the same place in the tune as everybody else. It
  // was due then, and comes in at.
  enter(deck, one, due, at, over) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(over ? 0.0001 : loud(deck.id, one.take), at);
    if (over) gain.gain.linearRampToValueAtTime(loud(deck.id, one.take), at + over);
    gain.connect(deck.all);
    one.start(due, gain);
    return { src: one, gain, take: one.take };
  }

  // Change who's playing, without the tune noticing.
  async swap() {
    const { deck } = this;
    if (!this.on || !deck || !deck.now || deck.id !== this.want()) return;
    const take = this.take();
    if (deck.take === take) return;
    deck.take = take;
    // Players come and go on the bar. So does a mood, and quickly, or you'd
    // hear both at once and they don't agree.
    const t = TUNES[deck.id];
    const mood = !t.grows && !(take && deck.now.take);
    clearTimeout(this.soon);
    // You've only just got here. Hear what it's like first.
    const early = mood && take ? deck.at + this.stay - this.ctx.currentTime : 0;
    if (early > 0) { deck.take = deck.now.take; this.soon = setTimeout(() => this.swap(), early * 1000 + 20); return; }
    let got;
    try { got = await this.another(deck, take, (t.bar * 15) / t.tempo); } catch { if (this.deck === deck) deck.take = deck.now.take; return; }
    if (!got) return;
    if (deck.take !== take || deck.now.take === take) { got[0].drop(); return; }
    const more = take > deck.now.take;
    this.change(deck, ...got, mood ? 0.14 : more ? 0.35 : 2.4, mood);
    this.log.push([mood ? (more ? "sour" : "sweet") : more ? "join" : "leave", deck.id, take]);
  }

  // Start a tune from somewhere in the middle. Only its own page does this.
  jump(id, at) {
    if (this.deck && this.deck.id === id) this.drop(0.06);
    this.left.set(id, at);
    this.exact = id;
    if (this.name === id) this.follow(); else this.go(id);
  }

  // How far into the tune this is, or will be.
  where(when = this.ctx ? this.ctx.currentTime : 0, d = this.deck) {
    if (!d) return 0;
    const t = Math.max(0, when - d.at) + d.from;
    if (TUNES[d.id].once) return Math.min(t, d.to);
    return t < d.to ? t : d.back + ((t - d.to) % (d.to - d.back));
  }

  drop(over, when = this.ctx.currentTime) {
    const d = this.deck;
    if (!d) return;
    const now = this.ctx.currentTime;
    if (now > d.at) this.left.set(d.id, this.where());
    const g = d.all.gain;
    // Down to nothing, and it's nothing when it gets there.
    const was = when > d.at ? (d.from ? 0.4 + 0.6 * Math.max(0, Math.min(1, (when - d.at) / 2)) : 1) : 0;
    g.cancelScheduledValues(now);
    if (when <= now) g.cancelScheduledValues(0);
    g.setValueAtTime(was, when);
    if (was) { g.exponentialRampToValueAtTime(0.004, when + over); g.setValueAtTime(0, when + over + 0.001); }
    d.now.src.stop(when + over + 0.01);
    if (d.going) d.going.src.stop(when + over + 0.01);
    // It hardly matters how long it takes to go if it hadn't come.
    if (now > d.at) this.clear = Math.max(this.clear, when + over + (over > CUT ? BREATH : 0));
    this.log.push(["stop", d.id]);
    if (now > d.at) { this.fell = d.id; this.note("stop", d.id, when + over); } else clearTimeout(d.told);
    this.deck = null;
  }

  /* ---------- short ones ---------- */

  // One of the jingles, by itself. The tune stops for it, and picks up again
  // when the last of it has died away. Nothing's ever on top of anything.
  // Resolves when it's done.
  async jingle(what) {
    const id = what === "gameover" ? "over" : what;
    if (!this.on || !JINGLES[id]) return;
    const asked = this.ctx.currentTime;
    if (this.short) this.shush(this.short.id);
    this.short = { id, till: asked + 2 };
    const mine = this.short;
    const won = id === "cheer";
    // Game over: the fight stops where it is, and nothing follows.
    if (id === "over") { this.done = true; clearTimeout(this.after); this.drop(0.3); this.going = null; }
    if (won) {
      clearTimeout(this.after);
      // No boss, no boss music. Once he's gone it's only a place again. But
      // at the very top there's somebody waiting, so nothing yet.
      if (this.name && this.bossy()) { this.name = LAST.has(this.name) || this.base === "tower" ? null : this.base; this.safe = true; this.fresh(); }
    }
    let bit;
    try { bit = await this.reel(id, 0, 0, this.up(id)); } catch { this.follow(); return; }
    if (!this.on || mine.off || this.ctx.currentTime - asked > 2) { bit.drop(); if (won && !mine.off) this.follow(); return; } // too late to mean anything
    const { ctx, deck } = this;
    const long = JINGLES[id].rings;
    let t;
    if (won && deck && deck.fight && this.ctx.currentTime > deck.at) {
      // On the fight's own next beat, and the fight's gone when it lands.
      t = this.next(deck, 60 / TUNES[deck.id].tempo, 0.1);
      this.drop(0.1, t - 0.12);
    } else {
      if (deck) this.drop(CUT);
      t = Math.max(ctx.currentTime + 0.02, this.clear);
    }
    const solo = ctx.createGain();
    solo.gain.setValueAtTime(0.8, t);
    solo.gain.setValueAtTime(0.8, t + long - 0.5);
    solo.gain.linearRampToValueAtTime(0, t + long);
    solo.connect(this.out);
    bit.start(t, solo);
    bit.stop(t + long + 0.01);
    this.over = bit;
    this.solo = solo;
    mine.at = t;
    mine.till = t + long;
    this.clear = t + long + BREATH / 2; // nothing starts on top of it
    this.log.push(["jingle", id]);
    mine.told = [this.note("start", id, t), this.note("stop", id, t + long)];
    this.follow();
    await new Promise((yes) => { setTimeout(yes, (t - ctx.currentTime + long) * 1000); });
  }

  // A line in the game's log, when it's really heard and when it's really
  // gone. Two starts with no stop between them would be two tunes at once.
  note(what, id, at) {
    return setTimeout(() => {
      if (!this.heard) this.heard = import("./log.js?v=k3").then((l) => l.tune || (() => {})).catch(() => () => {});
      Promise.resolve(this.heard).then((say) => say(what, id));
    }, Math.max(0, at - this.ctx.currentTime) * 1000);
  }

  bossy() { return BOSSES.has(this.name); }

  // Never mind! The sad tune breaks off, and the fight goes on from where it was.
  mind() {
    if (!this.done) return;
    this.done = false;
    const id = this.fell;
    this.shush("over");
    if (this.short && this.short.id === "over") this.short.off = true;
    if (this.want() === id) this.exact = id;
    if (this.on) this.follow();
  }

  // Cut one off, if it's that one.
  shush(id) {
    const b = this.short;
    if (!b || b.id !== id || b.off || !this.ctx || b.till < this.ctx.currentTime) return;
    b.off = true;
    const t = this.ctx.currentTime;
    if (this.over) {
      const g = this.solo.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0.8, t);
      g.linearRampToValueAtTime(0, t + 0.06);
      this.over.stop(t + 0.07);
    }
    this.clear = t + 0.08;
    if (b.told) { b.told.forEach(clearTimeout); if (t > b.at) this.note("stop", id, t + 0.07); }
  }

  // One deep bell, a long way off (0) to right here (1). It waits for the
  // next bar, and it's on whatever chord's there.
  bell(near = 0) {
    if (!this.on || !this.ctx || this.ctx.state !== "running") return;
    const { ctx, deck } = this;
    let at = ctx.currentTime + 0.05;
    const b = this.short;
    const over = b && !b.off && b.till > ctx.currentTime ? b.id : null;
    if (over === "carried") return; // it has his bell in it already
    let root = over ? JINGLES[over].roots[1] : 2; // a D, if nobody's playing
    if (deck && deck.now) {
      const t = TUNES[deck.id];
      at = this.next(deck, (t.bar * 15) / t.tempo);
      const step = Math.round((this.where(at, deck) * t.tempo) / 15) % t.steps;
      root = rootAt(!t.grows && deck.now.take ? t.low : t.roots, step) + deck.up;
    }
    if (at < (this.rung || 0)) return; // it's already on its way
    this.rung = at + 0.5;
    const v = Math.max(0, Math.min(1, near));
    const f = hz(45 + ((root - 45) % 12 + 12) % 12);
    const dull = ctx.createBiquadFilter();
    dull.type = "lowpass";
    dull.frequency.value = 500 + 3500 * v * v;
    const all = ctx.createGain();
    all.gain.value = 0.06 + 0.2 * v;
    dull.connect(all).connect(this.out);
    for (const [ratio, loud, long] of [[0.5, 0.5, 6], [1, 1, 5], [1.19, 0.18, 3], [1.5, 0.22, 2.6], [2, 0.55, 2.8], [3.01, 0.2, 1.4], [4.1, 0.1, 0.8]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f * ratio;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(loud, at + 0.008 + 0.05 * (1 - v));
      g.gain.exponentialRampToValueAtTime(0.0005, at + long);
      o.connect(g).connect(dull);
      o.start(at);
      o.stop(at + long + 0.05);
    }
    this.log.push(["bell", Math.round(v * 10) / 10]);
  }

  /* ---------- noises ---------- */

  play(name, n = 0) {
    if (!this.on || !this.ctx || this.ctx.state !== "running") return;
    const recipe = NOISES[name];
    if (!recipe) return;
    const t = this.ctx.currentTime;
    if (t - (this.last[name] || -1) < (name === "talk" ? 0.045 : 0.03)) return;
    this.last[name] = t;
    recipe(this, t + 0.002, n);
  }

  tone(t, freq, len, vol, { to = null, wave: w = "square", at = 0, slow = 0.004 } = {}) {
    const { ctx } = this;
    const o = ctx.createOscillator();
    if (w === "sine" || w === "triangle") o.type = w;
    else o.setPeriodicWave(this.kit[w]);
    const s = t + at;
    o.frequency.setValueAtTime(freq, s);
    if (to) o.frequency.exponentialRampToValueAtTime(to, s + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(vol, s + slow);
    g.gain.exponentialRampToValueAtTime(0.0006, s + len);
    o.connect(g).connect(this.noises);
    o.start(s); o.stop(s + len + 0.02);
  }

  puff(t, freq, len, vol, { to = null, type = "bandpass", q = 1, at = 0 } = {}) {
    const { ctx } = this;
    const b = ctx.createBufferSource();
    b.buffer = this.kit.noise; b.loop = true;
    const f = ctx.createBiquadFilter();
    const s = t + at;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, s);
    if (to) f.frequency.exponentialRampToValueAtTime(to, s + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, s);
    g.gain.exponentialRampToValueAtTime(0.0006, s + len);
    b.connect(f).connect(g).connect(this.noises);
    b.start(s, Math.random() * 0.8); b.stop(s + len + 0.02);
  }

  tune(t, midis, gap, len, vol, w = "soft") { midis.forEach((m, i) => this.tone(t, hz(m), len, vol, { wave: w, at: i * gap })); }
}

const GROUND = [[900, 0.05], [1700, 0.06], [700, 0.07], [1300, 0.06]];
const NOISES = {
  tap: (s, t) => s.tone(t, hz(81), 0.05, 0.07, { wave: "soft" }),
  pick: (s, t) => s.tone(t, hz(76), 0.04, 0.06, { wave: "soft" }),
  yes: (s, t) => s.tune(t, [76, 83], 0.06, 0.13, 0.1),
  no: (s, t) => s.tune(t, [52, 49], 0.07, 0.1, 0.09, "square"),
  talk: (s, t, n) => s.tone(t, hz(70 + n), 0.045, 0.045, { wave: "soft" }),
  step: (s, t, n) => { const [f, v] = GROUND[n] || GROUND[0]; s.puff(t, f, 0.035, v, { q: 1.4 }); },
  door: (s, t) => { s.puff(t, 240, 0.28, 0.35, { to: 120, type: "lowpass" }); s.tone(t, 96, 0.2, 0.2, { to: 58, wave: "triangle", at: 0.05 }); },
  toss: (s, t) => s.tone(t, 420, 0.16, 0.06, { to: 900, wave: "soft" }),
  land: (s, t) => { s.puff(t, 2600, 0.03, 0.3, { q: 3 }); s.puff(t, 2100, 0.03, 0.2, { q: 3, at: 0.08 }); s.puff(t, 1900, 0.03, 0.1, { q: 3, at: 0.14 }); },
  spotted: (s, t) => { s.tune(t, [81, 81, 88], 0.075, 0.14, 0.15, "reed"); s.puff(t, 5200, 0.1, 0.12); },
  jump: (s, t) => { s.tone(t, 260, 0.14, 0.12, { to: 780 }); s.puff(t, 1400, 0.12, 0.16, { to: 4200, at: 0.03 }); },
  dark: (s, t) => { s.tone(t, 150, 0.34, 0.2, { to: 62, wave: "reed" }); s.puff(t, 700, 0.3, 0.18, { to: 160, type: "lowpass" }); },
  out: (s, t) => { s.tune(t, [69, 65, 62, 57, 50], 0.16, 0.34, 0.13); s.puff(t, 1600, 0.7, 0.12, { to: 180, at: 0.6 }); },
  chest: (s, t) => { s.puff(t, 420, 0.12, 0.3); s.tune(t, [67, 72, 76, 79, 84], 0.07, 0.24, 0.1); },
  shelter: (s, t) => { s.tone(t, 330, 0.12, 0.13, { to: 420, wave: "triangle" }); s.puff(t, 1900, 0.07, 0.16, { q: 2 }); },
  blocked: (s, t) => { s.puff(t, 3100, 0.09, 0.3, { q: 5 }); s.tone(t, 1240, 0.12, 0.07, { wave: "soft" }); },
  wick: (s, t) => s.tune(t, [88, 95], 0.05, 0.12, 0.07, "square"),
  solved: (s, t) => { s.puff(t, 4200, 0.12, 0.2, { q: 4 }); s.tune(t, [72, 79, 84, 88], 0.06, 0.2, 0.1); },
  ember: (s, t) => { s.puff(t, 700, 0.3, 0.3, { to: 2400 }); s.puff(t, 3000, 0.16, 0.1, { at: 0.06 }); },
  glass: (s, t) => { s.tone(t, hz(96), 0.3, 0.08, { wave: "sine" }); s.tone(t, hz(103), 0.24, 0.06, { wave: "sine", at: 0.04 }); s.puff(t, 7000, 0.08, 0.1); },
  zap: (s, t) => { for (let i = 0; i < 4; i += 1) s.tone(t, 1500 - i * 260, 0.04, 0.1, { to: 300, at: i * 0.03 }); s.puff(t, 5200, 0.12, 0.16); },
  bird: (s, t) => { for (let i = 0; i < 3; i += 1) s.tone(t, 2100 + i * 240, 0.08, 0.06, { to: 2900, wave: "sine", at: i * 0.12 }); },
  card: (s, t, n) => { s.puff(t, 2400 + n * 300, 0.05, 0.16, { to: 900 }); s.tone(t, hz(64 + n * 2), 0.07, 0.07, { wave: "soft" }); },
  hit: (s, t, n) => { s.puff(t, 900 - n * 50, 0.09 + n * 0.008, 0.42, { to: 260, type: "lowpass" }); s.tone(t, 190 - n * 9, 0.1, 0.22, { to: 70, wave: "triangle" }); },
  super: (s, t, n) => { s.puff(t, 2600, 0.2, 0.46, { to: 240, type: "lowpass" }); s.tone(t, 240, 0.2, 0.3, { to: 52, wave: "triangle" }); s.tune(t, [79, 84, 91], 0.035, 0.16, 0.1 + n * 0.004, "square"); },
  weak: (s, t) => { s.puff(t, 520, 0.06, 0.2, { type: "lowpass" }); s.tone(t, 130, 0.06, 0.09, { wave: "triangle" }); },
  fall: (s, t) => { s.tone(t, 520, 0.36, 0.13, { to: 90 }); s.puff(t, 1200, 0.4, 0.2, { to: 180, at: 0.06 }); },
  heal: (s, t) => s.tune(t, [72, 76, 79, 84], 0.055, 0.22, 0.08),
  lit: (s, t) => s.tune(t, [79, 86], 0.04, 0.14, 0.09),
  place: (s, t) => { s.puff(t, 360, 0.12, 0.34, { type: "lowpass" }); s.tune(t, [60, 67, 72, 79], 0.045, 0.3, 0.09); },
  join: (s, t) => { s.tune(t, [67, 74, 79], 0.06, 0.18, 0.1); s.puff(t, 3400, 0.1, 0.1, { at: 0.02 }); },
  ouch: (s, t, n) => { s.tone(t, 330, 0.17, 0.17, { to: 110 }); s.puff(t, 700, 0.12 + n * 0.02, 0.36, { to: 160, type: "lowpass" }); },
  call: (s, t) => s.tune(t, [57, 64, 57], 0.09, 0.16, 0.13, "reed"),
  wish: (s, t) => { s.tune(t, [60, 66, 72, 78, 84], 0.05, 0.22, 0.08, "square"); },
  fanfare: (s, t) => { s.tune(t, [67, 67, 67, 74], 0.1, 0.2, 0.13, "reed"); s.tune(t + 0.4, [71, 74, 79], 0, 0.6, 0.07, "reed"); },
  won: (s, t) => { s.tune(t, [60, 67, 72, 76, 79, 84, 88, 91], 0.075, 0.6, 0.1); s.puff(t, 500, 1.2, 0.2, { to: 6000 }); },
};
