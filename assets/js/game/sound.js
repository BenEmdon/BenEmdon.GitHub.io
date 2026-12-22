/*
  Lamplight Keep: the audio layer.

  It has its own clock and nothing else in the game can touch it. The
  game says three things: which scene this is, whether there's a fight
  on, and that a noise happened. It never says "play": saying the same
  scene twice does nothing, however often, so no amount of walking,
  tapping or opening menus can start a tune over.

  A tune is rendered once to two loops of exactly the same length, one
  calm and one for fighting, and both are started on the same sample.
  The fight loop just sits there at no volume until it's wanted. Moving
  to another scene crossfades, and coming back picks up where you left.

  The notes are in tunes.js. The voices are the site's own recordings
  standing in for older instruments, plus a few made from scratch.
*/

import { shapeSample, playSample } from "../sample-voice.js?v=1";
import { TUNES, tuneSteps } from "./tunes.js?v=k1";

const AUDIO = new URL("../../audio/", import.meta.url).href;
const FILES = {
  ocarina: [[72, "ocarina-72.mp3"], [84, "ocarina-84.mp3"]],
  flute: [[81, "flute-81.mp3"], [84, "flute-84.mp3"]],
  strings: [[55, "strings-55.mp3"], [62, "strings-62.mp3"], [69, "strings-69.mp3"], [72, "strings-72.mp3"]],
  cello: [[60, "cello-60.mp3"]],
  harp: [[48, "harp-48.mp3"], [72, "harp-72.mp3"]],
  piano: [[60, "piano-60.mp3"], [72, "piano-72.mp3"], [84, "piano-84.mp3"]],
};

// Who plays what: a recording, how far left or right, how much of the
// room is on it, and how loud it is beside the others.
const BAND = {
  recorder: { from: "ocarina", pan: -0.15, verb: 0.4, vol: 1.05, grace: true },
  flute: { from: "flute", pan: 0.25, verb: 0.4, vol: 1.3, grace: true },
  lute: { from: "harp", pan: -0.35, verb: 0.22, vol: 0.42, strum: 0.014 },
  dulcimer: { from: "piano", pan: 0.35, verb: 0.35, vol: 1.9, ring: 0.5 },
  viol: { from: "cello", pan: 0.1, verb: 0.3, vol: 0.9 },
  vielle: { from: "strings", pan: 0.2, verb: 0.5, vol: 1.3 },
  shawm: { made: "reed", pan: 0.05, verb: 0.3, vol: 1.8, grace: true },
  gurdy: { made: "drone", pan: 0, verb: 0.25, vol: 0.5 },
  bell: { made: "bell", pan: 0.4, verb: 0.6, vol: 1.6 },
  drum: { made: "drum", pan: -0.05, verb: 0.16, vol: 0.85 },
};
const KEEP = 4; // tunes held in memory at once; a phone hasn't much

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/* ---------- voices made from scratch ---------- */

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

// A stone room. The noise is seeded, so a tune sounds the same each time.
function hall(ctx) {
  const len = Math.floor(ctx.sampleRate * 1.7);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  let s = 12345;
  for (let c = 0; c < 2; c += 1) {
    const d = buf.getChannelData(c);
    let low = 0;
    for (let i = 0; i < len; i += 1) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s / 0x3fffffff - 1) * (1 - i / len) ** 3.4; low += (v - low) * 0.42; d[i] = low; }
  }
  return buf;
}

const kitOf = (ctx) => ({
  // A shawm: loud, nasal, more edge than body.
  reed: wave(ctx, [0.55, 0.7, 0.85, 0.62, 0.5, 0.3, 0.24, 0.16, 0.1, 0.07, 0.05, 0.03]),
  // A hurdy-gurdy's wheel: every harmonic, falling away slowly.
  drone: wave(ctx, [1, 0.62, 0.5, 0.36, 0.3, 0.2, 0.17, 0.1, 0.08, 0.05]),
  soft: wave(ctx, [1, 0.12, 0.2, 0.04, 0.05]),
  square: wave(ctx, [1, 0, 0.33, 0, 0.2, 0, 0.14, 0, 0.1, 0, 0.07]),
  noise: hiss(ctx),
});

function reed(ctx, kit, out, midi, t, dur, vol) {
  const g = ctx.createGain();
  const peak = (vol / 15) * 0.24;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.018);
  g.gain.setValueAtTime(peak, t + Math.max(0.02, dur - 0.035));
  g.gain.linearRampToValueAtTime(0, t + Math.max(0.04, dur + 0.02));
  const o = ctx.createOscillator();
  o.setPeriodicWave(kit.reed);
  o.frequency.setValueAtTime(hz(midi) * 0.985, t);
  o.frequency.linearRampToValueAtTime(hz(midi), t + 0.03);
  if (dur > 0.3) {
    const v = ctx.createOscillator();
    const d = ctx.createGain();
    v.frequency.value = 5.6;
    d.gain.setValueAtTime(0, t + 0.14);
    d.gain.linearRampToValueAtTime(11, t + 0.32);
    v.connect(d).connect(o.detune);
    v.start(t); v.stop(t + dur + 0.05);
  }
  const f = ctx.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 3400; f.Q.value = 0.8;
  o.connect(f).connect(g).connect(out);
  o.start(t); o.stop(t + dur + 0.05);
}

function drone(ctx, kit, out, midi, t, dur, vol) {
  const g = ctx.createGain();
  const peak = (vol / 15) * 0.42;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.12);
  g.gain.setValueAtTime(peak, t + Math.max(0.13, dur - 0.02));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.16);
  const f = ctx.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 1500; f.Q.value = 0.6;
  for (const cents of [-5, 6]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(kit.drone);
    o.frequency.value = hz(midi);
    o.detune.value = cents;
    o.connect(f);
    o.start(t); o.stop(t + dur + 0.2);
  }
  // The wheel isn't quite round.
  const w = ctx.createOscillator();
  const d = ctx.createGain();
  w.frequency.value = 3.1;
  d.gain.value = peak * 0.16;
  w.connect(d).connect(g.gain);
  w.start(t); w.stop(t + dur + 0.02);
  f.connect(g).connect(out);
}

function bell(ctx, kit, out, midi, t, dur, vol) {
  for (const [ratio, amp, len] of [[1, 1, 1.5], [2.76, 0.42, 0.7], [5.4, 0.18, 0.28]]) {
    if (hz(midi) * ratio > 11000) continue;
    const g = ctx.createGain();
    g.gain.setValueAtTime((vol / 15) * 0.3 * amp, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    const o = ctx.createOscillator();
    o.frequency.value = hz(midi) * ratio;
    o.connect(g).connect(out);
    o.start(t); o.stop(t + len + 0.02);
  }
}

// k is a tabor's skin, s its rim, t a tambourine, h its shake, c a clap.
function beat(ctx, kit, out, hit, t, vol) {
  const v = vol / 15;
  const puff = (type, freq, q, amp, len, at = 0) => {
    const s = ctx.createBufferSource();
    s.buffer = kit.noise; s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, t + at);
    g.gain.exponentialRampToValueAtTime(0.0005, t + at + len);
    s.connect(f).connect(g).connect(out);
    s.start(t + at, (t * 7.3) % 0.9); s.stop(t + at + len + 0.02);
  };
  if (hit === "k" || hit === "K") {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(hit === "k" ? 168 : 150, t);
    o.frequency.exponentialRampToValueAtTime(hit === "k" ? 72 : 80, t + 0.09);
    g.gain.setValueAtTime(v * 0.62, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + 0.28);
    puff("lowpass", 900, 0.7, v * 0.22, 0.04);
  } else if (hit === "s") { puff("bandpass", 1500, 1.6, v * 0.5, 0.06); puff("highpass", 4000, 0.7, v * 0.1, 0.03); }
  else if (hit === "t") { puff("bandpass", 6800, 2.2, v * 0.6, 0.17); puff("bandpass", 320, 1, v * 0.34, 0.05); }
  else if (hit === "h") puff("bandpass", 7600, 3, v * 0.5, 0.05);
  else if (hit === "c") { puff("bandpass", 1300, 1, v * 0.5, 0.03); puff("bandpass", 1300, 1, v * 0.5, 0.09, 0.018); }
}

/* ---------- rendering a tune ---------- */

// Pipers don't play a long note plain. Every so often one is led into
// with a flick from the note above, from the notes the tune already uses.
function graced(part) {
  const tones = [...new Set(part.notes.map((n) => n.midi))].sort((a, b) => a - b);
  let since = 0;
  const out = [];
  part.notes.forEach((n, i) => {
    since += 1;
    const above = tones.find((m) => m > n.midi && m - n.midi <= 3);
    const last = part.notes[i - 1];
    if (n.len >= 4 && above && since >= 2 && (!last || last.midi !== above)) {
      since = 0;
      out.push({ ...n, midi: above, len: 0.55, light: true }, { ...n, step: n.step + 0.5, len: n.len - 0.5 });
    } else out.push(n);
  });
  return out;
}

// A tune uses the same few dozen sounds over and over, so each different
// one is played once, end to end on one long strip, and then copied into
// place. It's about ten times quicker than playing every note.
const RING = { reed: 0.08, drone: 0.22, bell: 1.55, drum: 0.32, ocarina: 0.12, flute: 0.12, strings: 0.16, cello: 0.14, harp: 0.52, piano: 0.55 };

async function strip(Off, rate, sets, notes) {
  const spots = new Map();
  let at = 0;
  for (const n of notes) {
    if (spots.has(n.key)) continue;
    const len = n.d + RING[n.who.made || n.who.from] + 0.02;
    spots.set(n.key, { at, len, n });
    at += len + 0.02;
  }
  const ctx = new Off(1, Math.ceil(at * rate) + 1, rate);
  const kit = kitOf(ctx);
  const outs = { dry: ctx.destination, verb: ctx.destination };
  for (const { at: t, n } of spots.values()) {
    if (n.who.made === "reed") reed(ctx, kit, ctx.destination, n.midi, t, n.d, n.vol);
    else if (n.who.made === "drone") drone(ctx, kit, ctx.destination, n.midi, t, n.d, n.vol);
    else if (n.who.made === "bell") bell(ctx, kit, ctx.destination, n.midi, t, n.d, n.vol);
    else if (n.who.made === "drum") beat(ctx, kit, ctx.destination, n.hit, t, n.vol);
    else playSample(ctx, outs, { name: n.who.from, vib: n.who.from === "ocarina" }, sets[n.who.from], n, t, n.d, n.who.ring ?? null);
  }
  const all = (await ctx.startRendering()).getChannelData(0);
  const cut = new Map();
  for (const [key, o] of spots) cut.set(key, all.subarray(Math.round(o.at * rate), Math.round((o.at + o.len) * rate)));
  return cut;
}

export async function renderTune(id, sets) {
  const tune = TUNES[id];
  const rate = 32000;
  const step = 60 / tune.tempo / 4;
  const dur = tuneSteps(tune) * step;
  const tail = 2.2;
  const frames = Math.round(dur * rate);
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const parts = tune.parts.map((part) => {
    const who = BAND[part.on];
    let was = -1;
    let nth = 0;
    const notes = (who.grace ? graced(part) : part.notes).map((n) => {
      nth = n.step === was ? nth + 1 : 0;
      was = n.step;
      const d = n.len * step * (who.made === "drone" ? 1 : who.made === "reed" ? 0.94 : n.len <= 2 ? 0.86 : 0.96);
      const vol = (n.vol || part.vol) * (n.light ? 0.7 : 1);
      return { who, midi: n.midi, hit: n.hit, d: who.made === "drum" ? 0.02 : d, vol, t: n.step * step + (who.strum ? nth * who.strum : 0), key: `${part.on}|${n.hit || n.midi}|${n.len}|${vol}` };
    });
    return { who, notes, fight: !!part.fight };
  });
  const cut = await strip(Off, rate, sets, parts.flatMap((p) => p.notes));
  const layer = async (fight) => {
    const mine = parts.filter((p) => p.fight === fight);
    if (!mine.length) return null;
    const ctx = new Off(2, frames + Math.ceil(tail * rate), rate);
    const dry = ctx.createGain();
    dry.connect(ctx.destination);
    const room = ctx.createConvolver();
    room.buffer = hall(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    room.connect(wet).connect(dry);
    for (const part of mine) {
      const buf = ctx.createBuffer(1, frames + Math.ceil(1.6 * rate), rate);
      const lane = buf.getChannelData(0);
      for (const n of part.notes) {
        const from = cut.get(n.key);
        const at = Math.round(n.t * rate);
        const len = Math.min(from.length, lane.length - at);
        for (let i = 0; i < len; i += 1) lane[at + i] += from[i];
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const vol = ctx.createGain();
      vol.gain.value = part.who.vol;
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (pan.pan) pan.pan.value = part.who.pan;
      const send = ctx.createGain();
      send.gain.value = part.who.verb;
      src.connect(vol);
      vol.connect(pan).connect(dry);
      vol.connect(send).connect(room);
      src.start(0);
    }
    const long = await ctx.startRendering();
    // The ring of the last bar belongs over the first one.
    const chans = [];
    for (let c = 0; c < 2; c += 1) {
      const src = long.getChannelData(c);
      const d = src.slice(0, frames);
      for (let i = frames; i < src.length; i += 1) d[i - frames] += src[i];
      chans.push(d);
    }
    return chans;
  };
  const calm = await layer(false);
  const fight = await layer(true);
  // Bring every tune to the same loudness. Both layers get one gain.
  let sum = 0;
  let peak = 0.001;
  for (const d of calm) for (let i = 0; i < d.length; i += 3) { sum += d[i] * d[i]; }
  const rms = Math.sqrt((sum * 3) / (calm[0].length * 2));
  let gain = 0.115 / Math.max(rms, 0.001);
  for (let c = 0; c < 2; c += 1) for (let i = 0; i < frames; i += 1) { const v = Math.abs(calm[c][i] + (fight ? fight[c][i] * 0.9 : 0)); if (v > peak) peak = v; }
  gain = Math.min(gain, 1.2 / peak);
  return { calm, fight, gain, rate, frames, seconds: frames / rate };
}

/* ---------- the player ---------- */

export class Sound {
  constructor() {
    this.on = false;
    this.quiet = false;
    this.ctx = null;
    this.name = null; // the scene the game says it is
    this.hot = 0;
    this.deck = null; // what you can hear
    this.left = new Map(); // how far into each tune you'd got
    this.made = new Map(); // rendered tunes, oldest first
    this.sets = null;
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
    if (this.on) this.follow();
  }

  heat(v) {
    this.hot = v;
    const d = this.deck;
    if (!d || !d.fight) return;
    const t = this.ctx.currentTime;
    d.fight.gain.cancelScheduledValues(t);
    d.fight.gain.setTargetAtTime(v ? 0.9 * d.level : 0, t, v ? 0.12 : 0.6);
  }

  async samples() {
    if (!this.sets) {
      this.sets = (async () => {
        const sets = {};
        await Promise.all(Object.entries(FILES).map(async ([name, files]) => {
          sets[name] = [];
          await Promise.all(files.map(async ([root, file]) => {
            try {
              const r = await fetch(AUDIO + file);
              if (!r.ok) return;
              const buf = await this.ctx.decodeAudioData(await r.arrayBuffer());
              sets[name].push([root, shapeSample(this.ctx, buf, name)]);
            } catch { /* one voice missing, the rest still play */ }
          }));
          sets[name].sort((a, b) => a[0] - b[0]);
        }));
        return sets;
      })();
    }
    return this.sets;
  }

  // One render at a time, and never the same one twice at once.
  make(id) {
    if (this.made.has(id)) { const m = this.made.get(id); this.made.delete(id); this.made.set(id, m); return m; }
    const p = (this.busy || Promise.resolve()).then(() => { if (this.name !== id) throw new Error("not wanted now"); return this.samples(); }).then((sets) => renderTune(id, sets)).then((r) => {
      const buffer = (chans) => { if (!chans) return null; const b = this.ctx.createBuffer(2, r.frames, r.rate); chans.forEach((d, c) => b.getChannelData(c).set(d)); return b; };
      return { calm: buffer(r.calm), fight: buffer(r.fight), gain: r.gain, seconds: r.seconds };
    });
    this.busy = p.catch(() => {});
    this.made.set(id, p);
    p.catch(() => this.made.delete(id));
    while (this.made.size > KEEP) this.made.delete([...this.made.keys()].find((k) => k !== id && !(this.deck && this.deck.id === k)));
    return p;
  }

  // Get from what's playing to what should be.
  async follow() {
    const id = this.name;
    if (this.deck && this.deck.id === id) return;
    if (!id || !TUNES[id]) { this.drop(0.5); return; }
    let tune;
    try { tune = await this.make(id); } catch { if (this.on && this.name === id && !this.made.has(id)) setTimeout(() => this.follow(), 1500); return; }
    if (!this.on || this.name !== id || (this.deck && this.deck.id === id)) return;
    this.drop(0.5);
    const { ctx } = this;
    const at = ctx.currentTime + 0.03;
    const from = (this.left.get(id) || 0) % tune.seconds;
    const all = ctx.createGain();
    all.gain.setValueAtTime(0.0001, at);
    all.gain.linearRampToValueAtTime(1, at + (from ? 0.5 : 0.12));
    all.connect(this.music);
    const srcs = [];
    const play = (buffer, gain) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer; src.loop = true;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g).connect(all);
      src.start(at, from);
      srcs.push(src);
      return g;
    };
    play(tune.calm, tune.gain);
    const fight = tune.fight ? play(tune.fight, 0) : null;
    this.deck = { id, srcs, all, fight, level: tune.gain, at, from, seconds: tune.seconds };
    this.log.push(["start", id, Math.round(from * 10) / 10]);
    if (this.hot) this.heat(this.hot);
  }

  where() { const d = this.deck; return d ? (((this.ctx.currentTime - d.at) + d.from) % d.seconds + d.seconds) % d.seconds : 0; }

  drop(over) {
    const d = this.deck;
    if (!d) return;
    this.left.set(d.id, this.where() % d.seconds);
    const t = this.ctx.currentTime;
    d.all.gain.cancelScheduledValues(t);
    d.all.gain.setTargetAtTime(0, t, over / 3);
    for (const s of d.srcs) { try { s.stop(t + over + 0.3); } catch { /* already gone */ } }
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
