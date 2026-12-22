/*
  The Long Road to Dawnspire: the audio layer.

  It has its own clock and nothing else in the game can touch it. The
  game says where it is, whether there's a fight on, how much is going on,
  whether there's a monster about, and that something just happened. It never says "play":
  saying the same thing twice does nothing, however often, so no amount of
  walking, tapping or opening menus can start a tune over.

  A tune changes when the scene does, or when a fight starts: a tune can
  name another one to fight to. Places pick up where you left them. A
  fight always starts from its first bar.

  How much is going on is energy(0), (1) or (2). Every tune is written for
  one or two players, a few, and everybody, and this is which of them you
  hear. It's the same tune in the same place in all three, so going from
  one to another is people joining in on the next bar, or drifting off.
  They join at once and leave slowly: it has to have been quieter for a
  while first, so walking past somebody isn't a seesaw. If nobody ever
  says, the band fills up by itself the longer you stay.

  A monster about is danger(1), very near is danger(2). Tunes that have it
  written go sour: the same tune at the same place, with everything flat
  that can be, from the next beat. A monster beats a town: while there's
  any danger, that's what you hear.

  Going from one place to another goes by way of quiet. The old tune
  thins out to one or two players for a bar, and the new one starts from
  there and grows.

  The notes are in tunes.js. The instruments and the mixing are in
  band.js, and run in a worker, which takes about a second to play a tune
  through once. After that it's a loop with no seam in it, and the ones
  with an opening don't play it again. Only what you can hear is playing;
  the rest is made ahead and waits.
*/

import { TUNES, JINGLES, tuneSteps } from "./tunes.js?v=k3";

const AUDIO = new URL("../../audio/", import.meta.url).href;
const FILES = {
  ocarina: [[72, "ocarina-72.mp3"], [84, "ocarina-84.mp3"]],
  flute: [[81, "flute-81.mp3"], [84, "flute-84.mp3"]],
  strings: [[55, "strings-55.mp3"], [62, "strings-62.mp3"], [69, "strings-69.mp3"], [72, "strings-72.mp3"]],
  cello: [[60, "cello-60.mp3"]],
  harp: [[48, "harp-48.mp3"], [72, "harp-72.mp3"]],
  piano: [[60, "piano-60.mp3"], [72, "piano-72.mp3"], [84, "piano-84.mp3"]],
};
const RATE = 32000;
const PHONE = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
const KEEP = PHONE ? 4 : 6; // takes held in memory at once; a phone hasn't much
const LOUD = [0.68, 0.84, 1, 0.76, 0.86]; // one or two, a few, everybody; a monster near, very near
const HOLD = 6; // seconds it has to have been quieter before anybody leaves
const CALM = 0.6; // and how much of that before a monster's forgotten
const FILL = [18, 50]; // when the rest join in, if the game never says
const MUTED = "lamplight-quiet"; // where the sound button's last answer is kept

// What the game calls a place, and the tune it has. A place that isn't here
// or in tunes.js keeps whatever's on.
const PLACES = {
  home: "kingdom", wick: "kingdom", nearly: "town", lowdamp: "town", underbough: "town", lastorders: "town",
  dunes: "desert", ruins: "desert", tide: "seaside", water: "seaside", beach: "seaside", field: "meadow", bigfield: "meadow", raft: "field", river: "field",
  quiet: "camp", rest: "camp", shrine: "camp", side: "cave", gardens: "grounds", castle: "halls", spire: "tower", dawnspire: "tower",
  landlord: "boss", captain: "boss", tangle: "boss", undertow: "boss", pond: "pondman", asleep: "rest", driven: "gone", ending: "won",
};

// Somewhere to put a tune once it's played. Needs no clock, so it can be
// ready before anybody's pressed anything.
const sheet = (ctx, frames, rate) => (ctx ? ctx.createBuffer(2, frames, rate) : new AudioBuffer({ numberOfChannels: 2, length: frames, sampleRate: rate }));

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
      const r = await fetch(AUDIO + file);
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      const buf = await new Off(1, 1, RATE).decodeAudioData(await r.arrayBuffer());
      return [root, buf.getChannelData(0).slice()];
    }));
  }));
  return raw;
}

// Answers a tune's name with the tune, played. In a worker if the browser
// will have one, and here on the page if it won't.
async function hire() {
  const raw = await recordings();
  try {
    const worker = new Worker(new URL("./band-worker.js?v=k3", import.meta.url), { type: "module" });
    await new Promise((yes, no) => {
      const late = setTimeout(() => no(new Error("no answer")), 8000);
      worker.onerror = (e) => { clearTimeout(late); no(e); };
      worker.onmessage = () => { clearTimeout(late); yes(); };
      worker.postMessage({ raw });
    });
    const waiting = new Map();
    let job = 0;
    worker.onmessage = ({ data }) => { const w = waiting.get(data.job); waiting.delete(data.job); if (data.error) w.no(new Error(data.error)); else w.yes(data); };
    worker.onerror = () => { for (const w of waiting.values()) w.no(new Error("the band stopped")); waiting.clear(); };
    return (id, take) => new Promise((yes, no) => { job += 1; waiting.set(job, { yes, no }); worker.postMessage({ job, id, take }); });
  } catch {
    const { perform, tuneUp } = await import("./band.js?v=k3");
    const sets = tuneUp(raw);
    return async (id, take) => perform((TUNES[id] || JINGLES[id]).takes[take], sets);
  }
}

/* ---------- the player ---------- */

export class Sound {
  constructor() {
    this.on = false;
    this.quiet = false;
    this.ctx = null;
    this.name = null; // the scene the game says it is
    this.hot = 0; // whether there's a fight on
    this.asked = 0; // how much the game says is going on
    this.level = 0; // how much the band's making of it
    this.told = false; // whether the game's ever said
    this.scare = 0; // how near the game says a monster is
    this.fear = 0; // how near the band thinks it is
    this.hold = HOLD;
    this.bridge = true; // go by way of quiet
    this.deck = null; // what you can hear
    this.left = new Map(); // how far into each tune you'd got
    this.made = new Map(); // tunes already played through, oldest first
    this.band = null;
    this.bits = new Map(); // the short ones, ready to go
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
      this.ctx = new Ctx({ latencyHint: "interactive" });
      this.out = this.ctx.createDynamicsCompressor();
      this.out.threshold.value = -9;
      this.out.ratio.value = 5;
      this.out.connect(this.ctx.destination);
      this.music = this.ctx.createGain();
      this.music.gain.value = 0.8;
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
    this.follow();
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
    const place = where && typeof where === "object" ? { town: "town", quiet: "quiet", cave: "cave", side: "side", home: "home" }[where.type] || where.area : where;
    let name = place;
    if (place) {
      const key = String(place).toLowerCase().replace(/[^a-z]/g, "");
      name = PLACES[key] || key;
      if (!TUNES[name]) { this.log.push(["what's", String(place)]); return; }
    }
    this.go(name);
  }

  // The same, by the tune's own name and nothing else.
  go(name) {
    if (this.name === name) return;
    this.name = name;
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
    if (id) this.make(id, this.take()).catch(() => {});
  }

  area(place) { this.scene(place); }

  // The three moods by name. The second number is how much: 1 or 2.
  mood(what, much = 1) {
    this.danger(what === "monster" ? much : 0);
    if (what !== "monster") this.energy(what === "people" ? Math.max(1, much) : 0);
  }

  // After dark everybody plays more softly, and never all of them.
  night(v) {
    if (!!v === !!this.late) return;
    this.late = v ? 1 : 0;
    this.swap();
  }

  heat(v) {
    if (!!v === !!this.hot) return;
    if (v) this.shush("find"); // there was something in the chest, and it wasn't pleased
    this.hot = v;
    this.fresh();
    if (this.on) this.follow();
  }

  // Everywhere starts small, and so does every fight.
  fresh() {
    clearTimeout(this.quieter);
    const tune = TUNES[this.want()];
    this.asked = (tune && tune.start) || 0;
    this.level = this.asked;
    clearTimeout(this.calmer);
    this.scare = 0;
    this.fear = 0;
  }

  // 0: nobody about. 1: something to see: a chest, somebody on their own.
  // 2: people, a town. In a fight, 1 is how it starts and 2 is when it
  // matters.
  energy(v) {
    this.told = true;
    this.lift(v);
  }

  lift(v) {
    const n = Math.max(0, Math.min(2, Math.round(v)));
    if (n === this.asked) return;
    this.asked = n;
    clearTimeout(this.quieter);
    if (n >= this.level) { this.level = n; this.swap(); }
    else this.quieter = setTimeout(() => { this.level = this.asked; this.swap(); }, this.hold * 1000);
  }

  // 0: no monster. 1: one about. 2: very near.
  danger(v) {
    const n = Math.max(0, Math.min(2, Math.round(v)));
    if (n === this.scare) return;
    this.scare = n;
    clearTimeout(this.calmer);
    if (n >= this.fear) { this.fear = n; this.swap(); }
    else this.calmer = setTimeout(() => { this.fear = this.scare; if (!this.fear) this.level = this.asked; this.swap(); }, this.hold * CALM * 1000);
  }

  // Which take that is. Some tunes never go down to one or two, and a tune
  // with nothing written for monsters makes do with a few more players.
  take(id = this.want()) {
    const t = TUNES[id];
    if (!t) return 0;
    if (id !== this.want()) return Math.max(t.least || 0, t.start || 0);
    const fear = this.hot ? 0 : this.fear;
    if (fear && t.takes.length > 3) return 2 + fear;
    return Math.max(t.least || 0, this.late && !this.hot && !t.least ? Math.min(1, this.level) : this.level, fear ? 1 : 0);
  }

  // The tune there ought to be.
  want() {
    const here = TUNES[this.name];
    if (!here) return null;
    return this.hot && here.fight ? here.fight : this.name;
  }

  // One at a time, and never the same one twice at once. Anything made
  // ahead is dropped if you've gone somewhere else by the time it's up.
  make(id, take) {
    const key = `${id} ${take}`;
    if (this.made.has(key)) { const m = this.made.get(key); this.made.delete(key); this.made.set(key, m); return m; }
    if (!this.band) { this.band = hire(); this.band.catch(() => { this.band = null; }); }
    const p = (this.busy || Promise.resolve()).then(() => {
      if (!this.near(id)) throw new Error("not wanted now");
      return this.band || hire();
    }).then((play) => play(id, take)).then(({ chans, frames, rate, from, to }) => {
      const buffer = sheet(this.ctx, frames, rate);
      chans.forEach((d, c) => buffer.getChannelData(c).set(d));
      return { buffer, from, to };
    });
    this.busy = p.catch(() => {});
    this.made.set(key, p);
    p.catch((e) => { this.made.delete(key); if (e.message === "the band stopped") this.band = null; });
    // Never what you can hear, or the quiet version you'd leave by.
    const d = this.deck;
    const stay = d && d.now ? [`${d.id} ${d.now.take}`, `${d.id} ${TUNES[d.id].least || 0}`] : [];
    while (this.made.size > KEEP) { const spare = [...this.made.keys()].filter((k) => k !== key && !stay.includes(k)); const old = spare.find((k) => !this.near(k.split(" ")[0])) || spare[0]; if (!old) break; this.made.delete(old); }
    return p;
  }

  // Here, or the fight you might have here.
  near(id) { const here = TUNES[this.name]; return !!here && (id === this.name || id === here.fight); }

  // What you might need next, likeliest first.
  async ahead() {
    const id = this.want();
    const here = TUNES[id];
    if (!here) return;
    const now = this.take();
    const next = here.takes.length < 4 ? [1, 2, 0] : now > 2 ? [7 - now, this.level] : [3, now === 2 ? 0 : 2];
    const mine = next.filter((t) => t >= (here.least || 0) && t !== now).map((t) => [id, t]);
    const other = id === this.name ? here.fight : this.name;
    const theirs = other ? [[other, Math.max(TUNES[other].least || 0, TUNES[other].start || 0)], [other, 2]] : [];
    for (const [t, k] of [...mine.slice(0, 1), ...theirs.slice(0, 1), ...mine.slice(1), ...theirs.slice(1)]) {
      if (!this.on || this.want() !== id) return;
      try { await this.make(t, k); } catch { return; }
    }
  }

  // Get from what's playing to what should be.
  async follow() {
    const id = this.want();
    if (this.deck && this.deck.id === id) { this.swap(); return; }
    if (!id) { this.drop(0.5); return; }
    const take = this.take();
    let tune;
    try { tune = await this.make(id, take); } catch { if (this.on && this.want() === id && !this.made.has(`${id} ${take}`)) setTimeout(() => this.follow(), 1500); return; }
    if (!this.on || this.want() !== id || (this.deck && this.deck.id === id)) return;
    const fight = id !== this.name;
    const slow = !fight && await this.thin();
    if (!this.on || this.want() !== id || (this.deck && this.deck.id === id)) return;
    this.drop(fight ? 0.25 : slow ? 1.2 : 0.5);
    const { ctx } = this;
    const at = ctx.currentTime + 0.03;
    const from = fight || TUNES[id].once ? 0 : Math.min(this.left.get(id) || 0, tune.to - 0.05);
    const all = ctx.createGain();
    all.gain.setValueAtTime(0.0001, at);
    all.gain.linearRampToValueAtTime(1, at + (slow ? 0.8 : from ? 0.5 : 0.02));
    all.connect(this.music);
    this.deck = { id, fight, all, at, from, back: tune.from, to: tune.to, take, now: null };
    this.deck.now = this.enter(this.deck, tune, take, at, 0);
    this.log.push(["start", id, Math.round(from * 10) / 10, take]);
    this.swap();
    this.ahead().then(() => this.pack());
    clearInterval(this.filling);
    const since = ctx.currentTime;
    this.filling = setInterval(() => {
      if (this.told || !this.deck || this.deck.id !== id || this.want() !== id) { clearInterval(this.filling); return; }
      const t = this.ctx.currentTime - since;
      this.lift(Math.max(this.asked, t > FILL[1] && !TUNES[id].calm ? 2 : t > FILL[0] ? 1 : 0));
    }, 1000);
  }

  // The bridge: down to one or two players from the next beat, and a bar
  // of that before anybody else comes in. True if there was one.
  async thin() {
    const { deck } = this;
    if (!this.bridge || !deck || !deck.now || deck.fight) return false;
    if (!deck.over) {
      const t = TUNES[deck.id];
      const few = t.least || 0;
      const bar = (t.bar * 15) / t.tempo;
      if (deck.now.take !== few) {
        if (!this.made.has(`${deck.id} ${few}`)) return false;
        let tune;
        try { tune = await this.made.get(`${deck.id} ${few}`); } catch { return false; }
        if (this.deck !== deck) return false;
        deck.take = few;
        this.change(deck, tune, few, this.next(deck, 60 / t.tempo), 0.3);
        this.log.push(["thin", deck.id, few]);
      }
      deck.over = this.next(deck, bar, 60 / t.tempo);
    }
    const wait = deck.over - this.ctx.currentTime;
    if (wait > 0) await new Promise((yes) => { setTimeout(yes, wait * 1000); });
    if (this.deck === deck) deck.over = 0;
    return this.deck === deck;
  }

  // The next time a beat or a bar comes round, at least this long from now.
  next(deck, every, least = 0) {
    const soon = this.ctx.currentTime + 0.08 + least;
    const into = this.where(soon, deck) % every;
    return soon + (into < 0.01 ? 0 : every - into);
  }

  // One lot in, the other out. If it's quick, anybody still wandering off
  // from the change before goes with them.
  change(deck, tune, take, at, over) {
    const old = deck.now;
    if (deck.going && over < 0.34) this.hush(deck.going, at, over);
    deck.now = this.enter(deck, tune, take, at, over);
    deck.now.since = at;
    if (old.since > at) { // it was still waiting to come in
      old.gain.gain.cancelScheduledValues(0);
      old.gain.gain.setValueAtTime(0, this.ctx.currentTime);
    } else {
      old.gain.gain.setValueAtTime(LOUD[old.take], at);
      old.gain.gain.linearRampToValueAtTime(0, at + over);
    }
    try { old.src.stop(at + over + 0.1); } catch { /* already gone */ }
    old.out = [at, over];
    if (!(old.since > at)) deck.going = old;
  }

  hush(one, at, over) {
    const t = this.ctx.currentTime;
    const [from, long] = one.out;
    if (t >= from + long) return;
    const g = one.gain.gain;
    g.cancelScheduledValues(t);
    const loud = LOUD[one.take] * (1 - Math.max(0, t - from) / long);
    g.setValueAtTime(loud, t);
    g.setValueAtTime(loud, at);
    g.linearRampToValueAtTime(0, at + over);
    try { one.src.stop(at + over + 0.1); } catch { /* already gone */ }
  }

  // Put one take on, at the same place in the tune as everybody else.
  enter(deck, tune, take, at, over) {
    const { ctx } = this;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(over ? 0.0001 : LOUD[take], at);
    if (over) gain.gain.linearRampToValueAtTime(LOUD[take], at + over);
    gain.connect(deck.all);
    const src = ctx.createBufferSource();
    src.buffer = tune.buffer;
    src.loop = !TUNES[deck.id].once;
    if (src.loop) { src.loopStart = tune.from; src.loopEnd = tune.to; }
    src.connect(gain);
    src.start(at, this.where(at, deck));
    return { src, gain, take };
  }

  // Change who's playing, without the tune noticing.
  async swap() {
    const { deck } = this;
    if (!this.on || !deck || !deck.now || deck.id !== this.want()) return;
    const take = this.take();
    if (deck.take === take) return;
    deck.take = take;
    let tune;
    try { tune = await this.make(deck.id, take); } catch { if (this.deck === deck) deck.take = deck.now.take; return; }
    if (this.deck !== deck || deck.take !== take || deck.now.take === take) return;
    // Players come and go on the bar. A change of mood is on the beat, and
    // quick, or you'd hear both at once and they don't agree.
    const t = TUNES[deck.id];
    const mood = take > 2 !== deck.now.take > 2;
    const more = take > deck.now.take;
    this.change(deck, tune, take, this.next(deck, mood ? 60 / t.tempo : (t.bar * 15) / t.tempo), mood ? 0.18 : more ? 0.35 : 2.4);
    this.log.push([mood ? (more ? "sour" : "sweet") : more ? "join" : "leave", deck.id, take]);
    if (mood) this.ahead();
  }

  // Start a tune from somewhere in the middle. Only its own page does this.
  jump(id, at) {
    if (this.deck && this.deck.id === id) this.drop(0.06);
    this.left.set(id, at);
    if (this.name === id) this.follow(); else this.go(id);
  }

  // How far into the tune this is, or will be.
  where(when = this.ctx ? this.ctx.currentTime : 0, d = this.deck) {
    if (!d) return 0;
    const t = Math.max(0, when - d.at) + d.from;
    if (TUNES[d.id].once) return Math.min(t, d.to);
    return t < d.to ? t : d.back + ((t - d.to) % (d.to - d.back));
  }

  drop(over) {
    const d = this.deck;
    if (!d) return;
    this.left.set(d.id, this.where());
    const t = this.ctx.currentTime;
    d.all.gain.cancelScheduledValues(t);
    d.all.gain.setTargetAtTime(0, t, over / 3);
    try { d.now.src.stop(t + over + 0.3); } catch { /* already gone */ }
    this.log.push(["stop", d.id]);
    this.deck = null;
  }

  /* ---------- short ones ---------- */

  // One of the jingles, over the top. The tune steps back for it and
  // carries on underneath. Resolves when it's done.
  async jingle(id) {
    if (!this.on || !JINGLES[id]) return;
    const asked = this.ctx.currentTime;
    this.short = { id, till: asked + 2 };
    const mine = this.short;
    if (id === "cheer" && this.name && this.bossy()) this.go(null); // no boss, no boss music
    let bit;
    try { bit = await this.bit(id); } catch { return; }
    if (!this.on || mine.off || this.ctx.currentTime - asked > 2) return; // too late to mean anything
    const { ctx } = this;
    const t = ctx.currentTime + 0.02;
    const long = bit.duration;
    const g = this.under.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.12, t, 0.04);
    g.setTargetAtTime(1, t + long - 2.2, 0.5);
    if (this.over) try { this.over.stop(t + 0.05); } catch { /* already gone */ }
    const src = ctx.createBufferSource();
    src.buffer = bit;
    if (!this.solo) { this.solo = ctx.createGain(); this.solo.gain.value = 0.8; this.solo.connect(this.out); }
    src.connect(this.solo);
    src.start(t);
    this.over = src;
    mine.till = t + long;
    this.log.push(["jingle", id]);
    await new Promise((yes) => { setTimeout(yes, (long - 2) * 1000); });
  }

  bossy() { return ["boss", "umber"].includes(this.name); }

  // Cut one off, if it's that one.
  shush(id) {
    const b = this.short;
    if (!b || b.id !== id || b.off || !this.ctx || b.till < this.ctx.currentTime) return;
    b.off = true;
    const t = this.ctx.currentTime;
    if (this.over) try { this.over.stop(t + 0.03); } catch { /* already gone */ }
    this.under.gain.cancelScheduledValues(t);
    this.under.gain.setTargetAtTime(1, t, 0.05);
  }

  bit(id) {
    if (!this.bits.has(id)) {
      if (!this.band) { this.band = hire(); this.band.catch(() => { this.band = null; }); }
      const p = this.band.then((play) => play(id, 0)).then(({ chans, frames, rate }) => {
        const buffer = sheet(this.ctx, frames, rate);
        chans.forEach((d, c) => buffer.getChannelData(c).set(d));
        return buffer;
      });
      this.bits.set(id, p);
      p.catch(() => this.bits.delete(id));
    }
    return this.bits.get(id);
  }

  // Have them all ready, once there's nothing more pressing.
  async pack() {
    for (const id of Object.keys(JINGLES)) { if (!this.on) return; try { await this.bit(id); } catch { return; } }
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
    let root = over ? JINGLES[over].sections[0].at(0).bass : 2; // a D, if nobody's playing
    if (deck && deck.now) {
      const t = TUNES[deck.id];
      at = this.next(deck, (t.bar * 15) / t.tempo);
      const { sections } = t.takes[deck.now.take];
      const step = Math.round((this.where(at, deck) * t.tempo) / 15) % tuneSteps(t);
      const s = sections.find((x) => step < x.from + x.bars * t.bar) || sections[0];
      root = s.at(step - s.from).bass;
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
