/*
  The Long Road to Dawnspire: the audio layer.

  It has its own clock and nothing else in the game can touch it. The
  game says four things: which scene this is, whether there's a fight on,
  how much is going on, and that a noise happened. It never says "play":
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
  while first, so walking past a monster isn't a seesaw. If nobody ever
  says, the band fills up by itself the longer you stay.

  The notes are in tunes.js. The instruments and the mixing are in
  band.js, and run in a worker, which takes about a second to play a tune
  through once. After that it's a loop with no seam in it, and the ones
  with an opening don't play it again. Only what you can hear is playing;
  the rest is made ahead and waits.
*/

import { TUNES } from "./tunes.js?v=m7";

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
const KEEP = 5; // takes held in memory at once; a phone hasn't much
const LOUD = [0.68, 0.84, 1]; // one or two, a few, everybody
const HOLD = 6; // seconds it has to have been quieter before anybody leaves
const FILL = [18, 50]; // when the rest join in, if the game never says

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
    const worker = new Worker(new URL("./band-worker.js?v=m7", import.meta.url), { type: "module" });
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
    const { perform, tuneUp } = await import("./band.js?v=m7");
    const sets = tuneUp(raw);
    return async (id, take) => perform(TUNES[id].takes[take], sets);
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
    this.hold = HOLD;
    this.deck = null; // what you can hear
    this.left = new Map(); // how far into each tune you'd got
    this.made = new Map(); // tunes already played through, oldest first
    this.band = null;
    this.last = {};
    this.log = []; // every start and stop, for checking
  }

  // From a press: browsers want one. Safe to call on every single press.
  wake() {
    if (this.quiet) return;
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
      this.music.connect(this.out);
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

  // The sound button.
  mute(quiet) {
    this.quiet = quiet;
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

  scene(name) {
    if (this.name === name) return;
    this.name = name;
    this.hot = 0;
    this.fresh();
    if (this.on) this.follow();
  }

  heat(v) {
    if (!!v === !!this.hot) return;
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
  }

  // 0: nobody about. 1: more to see, or somebody to talk to. 2: something
  // with teeth. In a fight, 1 is how it starts and 2 is when it matters.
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

  // Which take that is. Some tunes never go down to one or two.
  take(id = this.want()) {
    const t = TUNES[id];
    return t ? Math.max(t.least || 0, id === this.want() ? this.level : t.start || 0) : 0;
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
      const buffer = this.ctx.createBuffer(2, frames, rate);
      chans.forEach((d, c) => buffer.getChannelData(c).set(d));
      return { buffer, from, to };
    });
    this.busy = p.catch(() => {});
    this.made.set(key, p);
    p.catch((e) => { this.made.delete(key); if (e.message === "the band stopped") this.band = null; });
    while (this.made.size > KEEP) { const old = [...this.made.keys()].find((k) => k !== key && !this.near(k.split(" ")[0])); if (!old) break; this.made.delete(old); }
    return p;
  }

  // Here, or the fight you might have here.
  near(id) { const here = TUNES[this.name]; return !!here && (id === this.name || id === here.fight); }

  // What you might need next, likeliest first.
  async ahead() {
    const id = this.want();
    const here = TUNES[id];
    const mine = [1, 2, 0].filter((t) => t >= (here.least || 0) && t !== this.take()).map((t) => [id, t]);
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
    this.drop(fight ? 0.25 : 0.5);
    const { ctx } = this;
    const at = ctx.currentTime + 0.03;
    const from = fight ? 0 : Math.min(this.left.get(id) || 0, tune.to - 0.05);
    const all = ctx.createGain();
    all.gain.setValueAtTime(0.0001, at);
    all.gain.linearRampToValueAtTime(1, at + (from ? 0.5 : 0.02));
    all.connect(this.music);
    this.deck = { id, all, at, from, back: tune.from, to: tune.to, take, now: null };
    this.deck.now = this.enter(this.deck, tune, take, at, 0);
    this.log.push(["start", id, Math.round(from * 10) / 10, take]);
    this.swap();
    this.ahead();
    clearInterval(this.filling);
    const since = ctx.currentTime;
    this.filling = setInterval(() => {
      if (this.told || !this.deck || this.deck.id !== id) { clearInterval(this.filling); return; }
      const t = this.ctx.currentTime - since;
      this.lift(Math.max(this.asked, t > FILL[1] && !TUNES[id].calm ? 2 : t > FILL[0] ? 1 : 0));
    }, 1000);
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
    src.loop = true;
    src.loopStart = tune.from;
    src.loopEnd = tune.to;
    src.connect(gain);
    src.start(at, this.where(at, deck));
    return { src, gain, take };
  }

  // Change who's playing, on the next bar, without the tune noticing.
  async swap() {
    const { deck } = this;
    if (!this.on || !deck || !deck.now || deck.id !== this.want()) return;
    const take = this.take();
    if (deck.take === take) return;
    deck.take = take;
    let tune;
    try { tune = await this.make(deck.id, take); } catch { if (this.deck === deck) deck.take = deck.now.take; return; }
    if (this.deck !== deck || deck.take !== take || deck.now.take === take) return;
    const bar = (TUNES[deck.id].bar * 15) / TUNES[deck.id].tempo;
    const soon = this.ctx.currentTime + 0.08;
    const into = this.where(soon, deck) % bar;
    const at = soon + (into < 0.01 ? 0 : bar - into);
    const more = take > deck.now.take;
    const over = more ? 0.35 : 2.4;
    const old = deck.now;
    deck.now = this.enter(deck, tune, take, at, over);
    old.gain.gain.setValueAtTime(LOUD[old.take], at);
    old.gain.gain.linearRampToValueAtTime(0, at + over);
    try { old.src.stop(at + over + 0.1); } catch { /* already gone */ }
    this.log.push([more ? "join" : "leave", deck.id, take]);
  }

  // Start a tune from somewhere in the middle. Only its own page does this.
  jump(id, at) {
    if (this.deck && this.deck.id === id) this.drop(0.06);
    this.left.set(id, at);
    if (this.name === id) this.follow(); else this.scene(id);
  }

  // How far into the tune this is, or will be.
  where(when = this.ctx ? this.ctx.currentTime : 0, d = this.deck) {
    if (!d) return 0;
    const t = Math.max(0, when - d.at) + d.from;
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
