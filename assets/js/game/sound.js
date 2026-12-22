/*
  Lamplight Below: music and noises.

  Six original tunes, written out below as notes over sixteenths, played
  on the music page's own recordings (ocarina, flute, harp, strings,
  cello, piano) with a few chip voices under them. A tune is rendered
  once, whole, then looped, the way the music maker does it, with the
  ring of its last notes folded back over the start so the seam is
  silent. Noises are small enough to play live.
*/

import { shapeSample, playSample } from "../sample-voice.js?v=1";

const AUDIO = new URL("../../audio/", import.meta.url).href;
const FILES = {
  ocarina: [[72, "ocarina-72.mp3"], [84, "ocarina-84.mp3"]],
  flute: [[81, "flute-81.mp3"], [84, "flute-84.mp3"]],
  strings: [[55, "strings-55.mp3"], [62, "strings-62.mp3"], [69, "strings-69.mp3"], [72, "strings-72.mp3"]],
  cello: [[60, "cello-60.mp3"]],
  harp: [[48, "harp-48.mp3"], [72, "harp-72.mp3"]],
  piano: [[36, "piano-36.mp3"], [48, "piano-48.mp3"], [60, "piano-60.mp3"], [72, "piano-72.mp3"], [84, "piano-84.mp3"]],
};
const VERB = { ocarina: 0.5, flute: 0.4, strings: 0.55, cello: 0.4, harp: 0.35, piano: 0.4 };

/* ---------- tunes ---------- */

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitch(name) {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`no such note: ${name}`);
  return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
// "a5/4 c5+e5/2 -/8": a note, a chord, a rest, each with its length.
export function line(text) {
  let step = 0;
  const notes = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === "|") continue;
    const [names, len] = token.split("/");
    const n = Number(len);
    if (names !== "-") for (const name of names.split("+")) notes.push({ step, len: n, midi: pitch(name) });
    step += n;
  }
  return { notes, steps: step };
}
const times = (text, n) => Array(n).fill(text).join(" ");
// A chord, rolled: its notes picked in an order, so many sixteenths each.
const roll = (chords, order, len) => chords.map((c) => { const n = c.split("+"); return order.map((i) => (i < 0 ? `-/${len}` : `${n[i % n.length]}/${len}`)).join(" "); }).join(" ");
const drum = (pattern) => {
  const notes = [];
  [...pattern.replace(/[\s|]/g, "")].forEach((ch, step) => {
    if (ch === "k") notes.push({ step, len: 2, midi: 40, vol: 15 });
    if (ch === "s") notes.push({ step, len: 1.6, midi: 76, vol: 9 });
    if (ch === "h") notes.push({ step, len: 0.5, midi: 100, vol: 4 });
    if (ch === "t") notes.push({ step, len: 0.8, midi: 92, vol: 6 });
  });
  return { notes, steps: pattern.replace(/[\s|]/g, "").length };
};

const MEADOW_A = `
  a5/4 c6/2 a5/2 f5/4 g5/4 | g5/6 e5/2 c5/8 | f5/4 a5/2 f5/2 d5/4 e5/4 | f5/3 g5/3 f5/2 d5/8 |
  a5/4 c6/2 a5/2 f5/4 a5/4 | bb5/3 a5/3 g5/2 e5/4 g5/4 | a5/2 g5/2 f5/4 c5/4 f5/4 | g5/12 -/4`;
const MEADOW_B = `
  d6/6 c6/2 bb5/4 d6/4 | c6/6 bb5/2 g5/8 | c6/4 a5/2 c6/2 e6/4 c6/4 | d6/3 c6/3 a5/2 f5/8 |
  bb5/4 a5/2 g5/2 d5/4 g5/4 | a5/2 bb5/2 c6/4 g5/4 e5/4 | f5/4 a5/2 g5/2 f5/4 c5/4 | f5/12 -/4`;
const MEADOW_CHORDS = ["f3+c4+f4+a4", "e3+c4+g4+c5", "d3+a3+f4+a4", "bb2+f3+bb3+d4", "f3+c4+f4+a4", "g3+bb3+e4+g4", "f3+a3+c4+f4", "c3+g3+c4+e4",
  "bb2+f3+d4+f4", "c3+g3+e4+g4", "a2+e3+c4+e4", "d3+a3+d4+f4", "g2+d3+bb3+d4", "c3+g3+bb3+e4", "f3+a3+c4+f4", "f3+c4+f4+a4"];

const TEMPLE_CHORDS = ["d3+a3+d4+f4", "c3+g3+c4+e4", "bb2+f3+bb3+d4", "a2+e3+a3+c#4", "d3+a3+d4+f4", "f3+c4+f4+a4", "g2+d3+g3+bb3", "a2+e3+a3+c#4"];
const TEMPLE_LEAD = `
  -/8 a5/4 g5/2 f5/2 | e5/12 -/4 | -/8 f5/4 e5/2 d5/2 | c#5/12 -/4 |
  d5/4 f5/4 a5/8 | c6/6 a5/2 f5/8 | bb5/4 a5/4 g5/4 d5/4 | e5/12 -/4`;
const TEMPLE_ANSWER = `
  d5/2 e5/2 f5/4 d5/8 | -/4 g5/2 e5/2 c5/8 | -/4 d5/2 f5/2 bb5/4 a5/4 | g5/4 e5/4 c#5/8 |
  a5/6 f5/2 d5/8 | -/4 a5/2 c6/2 f5/8 | d5/4 g5/4 bb5/4 g5/4 | a5/12 -/4`;

const temple = (tempo, shift, lead, answer, arp) => ({
  tempo, shift,
  parts: [
    { on: lead, vol: 9, ...line(`${TEMPLE_LEAD} ${times("-/16", 8)}`) },
    { on: answer, vol: 8, ...line(`${times("-/16", 8)} ${TEMPLE_ANSWER}`) },
    { on: arp, vol: 7, ...line(roll([...TEMPLE_CHORDS, ...TEMPLE_CHORDS], [0, 1, 2, 3, 2, 1, 2, 1], 2)) },
    { on: "strings", vol: 4, ...line(`${times("-/16", 8)} ${TEMPLE_CHORDS.map((c) => { const n = c.split("+"); return `${n[1]}+${n[3]}/16`; }).join(" ")}`) },
    { on: "tri", vol: 5, ...line([...TEMPLE_CHORDS, ...TEMPLE_CHORDS].map((c) => `${c.split("+")[0]}/10 -/6`).join(" ")) },
    { on: "noise", vol: 1, ...drum("----t-------t-t-".repeat(16)) },
  ],
});

const MEET_BASS = ["a2", "a2", "f2", "g2", "a2", "a2", "f2", "e2", "d3", "a2", "e2", "a2", "f2", "a2", "e2", "a2"];
const up = (n) => n.slice(0, -1) + (Number(n.slice(-1)) + 1);
const BOSS_BASS = ["d2", "d2", "bb2", "a2", "d2", "c2", "bb2", "a2", "g2", "d2", "a2", "a2"];

export const TUNES = {
  meadow: {
    tempo: 108,
    parts: [
      { on: "flute", vol: 10, ...line(`${MEADOW_A} ${times("-/16", 8)}`) },
      { on: "ocarina", vol: 10, ...line(`${times("-/16", 8)} ${MEADOW_B}`) },
      { on: "harp", vol: 8, ...line(roll(MEADOW_CHORDS, [0, 2, 1, 3, 2, 3, 1, 2], 2)) },
      { on: "strings", vol: 3, ...line(MEADOW_CHORDS.map((c, i) => { const n = c.split("+"); return i < 8 ? "-/16" : `${n[2]}+${n[3]}/16`; }).join(" ")) },
      { on: "soft", vol: 4, ...line(`${times("-/16", 4)} -/4 c5/2 f5/2 -/8 | -/12 c5/2 e5/2 | -/16 | -/4 e5/2 g5/2 c6/4 -/4 | ${times("-/16", 8)}`) },
      { on: "tri", vol: 6, ...line(MEADOW_CHORDS.map((c) => { const n = c.split("+"); return `${n[0]}/4 -/4 ${n[1]}/4 -/4`; }).join(" ")) },
      { on: "noise", vol: 1, ...drum("t---h-h-t---h-hh".repeat(16)) },
    ],
  },
  roots: temple(92, 0, "ocarina", "flute", "harp"),
  cistern: temple(84, -2, "flute", "ocarina", "piano"),
  quiet: temple(76, 3, "soft", "ocarina", "harp"),
  meet: {
    tempo: 138,
    parts: [
      { on: "pulse", vol: 6, ...line(`
        a5/2 -/2 a5/1 b5/1 c6/2 b5/2 a5/2 e5/4 | g5/2 e5/2 a5/8 -/4 | f5/2 -/2 f5/1 g5/1 a5/2 g5/2 f5/2 c5/4 | b4/2 d5/2 g5/8 -/4 |
        a5/2 -/2 a5/1 b5/1 c6/2 d6/2 e6/2 c6/4 | b5/2 g5/2 e5/8 -/4 | f5/2 a5/2 c6/4 b5/2 a5/2 f5/4 | g#5/8 e5/4 -/4 | ${times("-/16", 8)}`) },
      { on: "flute", vol: 10, ...line(`${times("-/16", 8)}
        d6/4 c6/2 a5/2 f5/4 a5/4 | c6/4 b5/2 a5/2 e5/8 | b5/4 g#5/2 b5/2 d6/4 b5/4 | c6/3 b5/3 a5/2 e5/8 |
        f5/2 g5/2 a5/2 c6/2 d6/4 c6/4 | e6/4 c6/4 a5/8 | b5/2 c6/2 b5/2 a5/2 g#5/4 b5/4 | a5/8 -/8`) },
      { on: "harp", vol: 7, ...line(roll(["a3+c4+e4", "a3+c4+e4", "f3+a3+c4", "g3+b3+d4", "a3+c4+e4", "a3+c4+e4", "f3+a3+c4", "e3+g#3+b3", "d3+f3+a3", "a3+c4+e4", "e3+g#3+b3", "a3+c4+e4", "f3+a3+c4", "a3+c4+e4", "e3+g#3+d4", "a3+c4+e4"], [-1, 1, 2, -1, -1, 1, 2, 1], 2)) },
      { on: "tri", vol: 9, ...line(MEET_BASS.map((n) => `${n}/2 -/1 ${n}/1 ${up(n)}/2 -/2 ${n}/2 -/1 ${n}/1 ${up(n)}/2 ${n}/2`).join(" ")) },
      { on: "noise", vol: 1, ...drum("k-h-s-hhk-h-s-h-".repeat(15) + "k-h-s-s-k-s-s-ss") },
    ],
  },
  boss: {
    tempo: 146,
    parts: [
      { on: "lead", vol: 8, ...line(`
        d5/3 f5/3 a5/2 g#5/2 a5/6 | f5/2 e5/2 d5/4 a4/8 | d5/3 f5/3 bb5/2 a5/2 g5/2 f5/4 | e5/8 c#5/4 a4/4 |
        d5/3 f5/3 a5/2 d6/8 | c6/3 bb5/3 g5/2 e5/8 | f5/4 d5/4 bb5/4 a5/4 | a5/12 -/4 |
        g5/2 a5/2 bb5/4 d6/4 bb5/4 | a5/2 g5/2 f5/4 d5/8 | e5/2 f5/2 g5/4 bb5/4 g5/4 | a5/6 g5/2 e5/4 c#5/4`) },
      { on: "strings", vol: 7, ...line(["d4+f4", "d4+f4", "d4+f4", "c#4+e4", "d4+f4", "c4+e4", "d4+f4", "c#4+e4", "bb3+d4", "a3+f4", "a3+e4", "c#4+g4"].map((c) => `${c}/3 -/3 ${c}/2 -/2 ${c}/3 -/3`).join(" ")) },
      { on: "cello", vol: 11, ...line(BOSS_BASS.map((n) => `${up(n)}/2 ${up(n)}/2 ${up(up(n))}/2 ${up(n)}/2 ${up(n)}/2 ${up(n)}/2 ${up(up(n))}/2 ${up(n)}/2`).join(" ")) },
      { on: "tri", vol: 9, ...line(BOSS_BASS.map((n) => `${n}/6 ${n}/6 ${n}/4`).join(" ")) },
      { on: "noise", vol: 1, ...drum("k--ks-h-k-k-s-hh".repeat(11) + "k-k-s-s-ssssssss") },
    ],
  },
  hearth: {
    tempo: 80,
    parts: [
      { on: "ocarina", vol: 9, ...line(`e5/4 g5/4 c6/4 | b5/6 a5/2 g5/4 | a5/4 f5/4 a5/4 | g5/12 | e5/4 g5/4 c6/4 | d6/6 c6/2 a5/4 | g5/4 e5/4 d5/4 | c5/12 | ${times("-/12", 8)}`) },
      { on: "flute", vol: 8, ...line(`${times("-/12", 8)} | g5/8 e5/4 | d5/6 e5/2 g5/4 | c6/8 a5/4 | g5/12 | e5/2 g5/2 a5/4 c6/4 | a5/6 g5/2 f5/4 | e5/4 g5/4 b4/4 | c5/12`) },
      { on: "piano", vol: 6, ...line(roll([...["c3+g3+e4", "b2+g3+d4", "f3+a3+c4", "c3+g3+e4", "a2+e3+c4", "f3+a3+c4", "g2+d3+b3", "c3+g3+e4"], ...["c3+g3+e4", "b2+g3+d4", "f3+a3+c4", "c3+g3+e4", "a2+e3+c4", "f3+a3+c4", "g2+d3+b3", "c3+g3+e4"]], [0, 1, 2, 1, 2, 1], 2)) },
    ],
  },
};
export const tuneSteps = (t) => Math.max(...t.parts.map((p) => p.steps));

/* ---------- voices ---------- */

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function wave(ctx, duty, knee = 0) {
  const N = 48;
  const re = new Float32Array(N + 1);
  const im = new Float32Array(N + 1);
  for (let k = 1; k <= N; k += 1) {
    const soften = knee ? 1 / (1 + (k / knee) ** 2) : 1;
    re[k] = (2 / (Math.PI * k)) * Math.sin(2 * Math.PI * k * duty) * soften;
    im[k] = (2 / (Math.PI * k)) * (1 - Math.cos(2 * Math.PI * k * duty)) * soften;
  }
  return ctx.createPeriodicWave(re, im);
}

function hiss(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let r = 0x7fff;
  for (let i = 0; i < d.length; i += 1) {
    d[i] = (((r ^ (r >> 1)) & 1) * 2 - 1) * 0.6;
    r = (r >> 1) | (((r ^ (r >> 1)) & 1) << 14);
  }
  return buf;
}

function hall(ctx) {
  const len = Math.floor(ctx.sampleRate * 1.9);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return buf;
}

function chip(ctx, kit, out, kind, midi, t, dur, vol) {
  const g = ctx.createGain();
  const peak = (vol / 15) * (kind === "tri" ? 0.55 : 0.32);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.005);
  if (kind === "soft") g.gain.setTargetAtTime(peak * 0.25, t + 0.01, 0.12);
  else if (kind !== "tri") g.gain.linearRampToValueAtTime(peak * 0.6, t + Math.max(0.01, dur * 0.8));
  g.gain.setTargetAtTime(0, t + Math.max(0.01, dur - 0.02), 0.012);
  const o = ctx.createOscillator();
  if (kind === "tri") o.type = "triangle";
  else o.setPeriodicWave(kit[kind]);
  o.frequency.value = hz(midi);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.12);
}

function hit(ctx, kit, out, midi, t, dur, vol) {
  const g = ctx.createGain();
  g.gain.setValueAtTime((vol / 15) * 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.03, dur));
  if (midi < 50) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
    g.gain.setValueAtTime(0.34, t);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.2);
    return;
  }
  const s = ctx.createBufferSource();
  s.buffer = kit.noise;
  s.loop = true;
  s.playbackRate.value = Math.min(1, 2 ** ((midi - 96) / 12));
  s.connect(g).connect(out);
  s.start(t, (midi * 0.013) % 0.9);
  s.stop(t + dur + 0.05);
}

const kitOf = (ctx) => ({ pulse: wave(ctx, 0.25, 14), lead: wave(ctx, 0.5, 8), soft: wave(ctx, 0.5, 5), noise: hiss(ctx) });

/* ---------- the player ---------- */

const STRIKES_UP = new Set(["meet", "boss"]);

export class Sound {
  constructor() {
    this.on = false;
    this.ctx = null;
    this.want = null; // the tune this moment calls for
    this.playing = null; // the one you can hear
    this.left = new Map(); // how far in each one got
    this.rendered = new Map();
    this.sets = null;
  }

  // Only ever from a press: browsers want one, and so would anybody. It's
  // called on every press, so with music already going it does nothing.
  start() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.music = this.ctx.createGain();
      this.music.gain.value = 0.62;
      this.music.connect(this.master);
      this.kit = kitOf(this.ctx);
    }
    if (this.on && this.ctx.state === "running") return;
    this.on = true;
    this.ctx.resume().catch(() => { /* it will try again on the next press */ });
    this.follow();
  }

  stop() {
    this.on = false;
    this.halt(0.1);
    if (this.ctx) this.ctx.suspend().catch(() => {});
  }

  pause(quiet) {
    if (!this.ctx || !this.on) return;
    if (quiet) this.ctx.suspend().catch(() => {});
    else this.ctx.resume().catch(() => {});
  }

  halt(over = 0.4) {
    if (!this.playing) return;
    const { id, src, gain, from } = this.playing;
    const t = this.ctx.currentTime;
    this.left.set(id, (t - from) % src.buffer.duration);
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0, t, over / 3);
    try { src.stop(t + over + 0.2); } catch { /* already stopped */ }
    this.playing = null;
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

  async render(id) {
    const tune = TUNES[id];
    const sets = await this.samples();
    const rate = 32000;
    const beat = 60 / tune.tempo / 4;
    const steps = tuneSteps(tune);
    const dur = steps * beat;
    const tail = 2;
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Off(2, Math.ceil((dur + tail) * rate), rate);
    const kit = kitOf(ctx);
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    dry.connect(ctx.destination);
    const verb = ctx.createConvolver();
    verb.buffer = hall(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    verb.connect(wet).connect(dry);
    for (const part of tune.parts) {
      for (const n of part.notes) {
        const t = n.step * beat;
        const d = n.len * beat;
        const midi = n.midi + (part.on === "noise" ? 0 : tune.shift || 0);
        if (part.on === "noise") hit(ctx, kit, dry, midi, t, d, n.vol);
        else if (FILES[part.on]) playSample(ctx, { dry, verb }, { name: part.on, verb: VERB[part.on], vib: part.on === "ocarina" }, sets[part.on], { midi, vol: part.vol }, t, d, 0.6);
        else chip(ctx, kit, dry, part.on, midi, t, d, part.vol);
      }
    }
    const full = await ctx.startRendering();
    // Fold the tail over the front.
    const len = Math.floor(dur * rate);
    const out = this.ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c += 1) {
      const from = full.getChannelData(c);
      const to = out.getChannelData(c);
      to.set(from.subarray(0, len));
      for (let i = len; i < from.length; i += 1) to[i - len] += from[i];
    }
    // Every tune comes out about as loud as the next.
    let sum = 0;
    let peak = 0;
    for (const v of out.getChannelData(0)) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
    const gain = Math.min(0.15 / Math.sqrt(sum / len || 1), 0.9 / (peak || 1));
    for (let c = 0; c < 2; c += 1) { const d = out.getChannelData(c); for (let i = 0; i < len; i += 1) d[i] *= gain; }
    return out;
  }

  // A tune, written out once and kept. The last few used stay about.
  ready(id) {
    if (!this.on || !this.ctx) return null;
    let got = this.rendered.get(id);
    if (!got) {
      got = this.render(id);
      got.catch(() => this.rendered.delete(id));
    }
    this.rendered.delete(id);
    this.rendered.set(id, got);
    if (this.rendered.size > 5) this.rendered.delete(this.rendered.keys().next().value);
    return got;
  }

  // Say what should be playing. Saying it again changes nothing.
  tune(id) {
    if (this.want === id) return;
    this.want = id;
    this.follow();
  }

  // Get from what's playing to what's wanted. The old tune carries on until
  // the new one is ready to take over.
  async follow() {
    const id = this.want;
    if (!this.on || !this.ctx) return;
    if (!id) { this.halt(0.5); return; }
    if (this.playing && this.playing.id === id) return;
    let buf;
    try { buf = await this.ready(id); } catch { return; }
    if (this.want !== id || !this.on || (this.playing && this.playing.id === id)) return;
    this.halt(0.5);
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    // Places pick up where they left off. A meeting always opens at the top.
    const at = STRIKES_UP.has(id) ? 0 : this.left.get(id) || 0;
    src.buffer = buf;
    src.loop = true;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 0.25);
    src.connect(gain).connect(this.music);
    src.start(t, at);
    this.playing = { id, src, gain, from: t - at };
  }

  note(kind, midi, at, dur, vol) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + at + 0.01;
    if (kind === "noise") hit(this.ctx, this.kit, this.master, midi, t, dur, vol);
    else chip(this.ctx, this.kit, this.master, kind, midi, t, dur, vol);
  }

  run(kind, notes, gap, dur, vol) { notes.forEach((n, i) => n && this.note(kind, n, i * gap, dur, vol)); }

  play(name, n = 0) {
    switch (name) {
      case "talk": this.note("soft", 74 + n, 0, 0.03, 4); break;
      case "pick": this.note("soft", 79, 0, 0.05, 6); break;
      case "yes": this.run("soft", [76, 83], 0.05, 0.08, 7); break;
      case "no": this.run("soft", [64, 59], 0.07, 0.09, 7); break;
      case "card": this.note("noise", 98, 0, 0.05, 8); this.note("soft", 72 + n, 0.02, 0.08, 6); break;
      case "light": this.run("pulse", [76 + n, 83 + n, 88 + n], 0.035, 0.09, 6); break;
      case "ember": this.note("noise", 84, 0, 0.18, 8); this.note("tri", 57, 0, 0.12, 9); break;
      case "shelter": this.run("tri", [60, 67], 0.05, 0.12, 11); break;
      case "dark": this.note("noise", 70, 0, 0.22, 15); this.run("lead", [45, 41, 38], 0.05, 0.12, 8); break;
      case "blocked": this.note("noise", 90, 0, 0.08, 10); this.note("tri", 55, 0, 0.1, 10); break;
      case "wish": this.run("soft", [79, 84, 91], 0.09, 0.3, 9); break;
      case "lit": this.run("pulse", [67, 72, 76, 79, 84, 88], 0.06, 0.16, 6); break;
      case "granted": this.run("soft", [72, 76, 79, 84, 83, 79, 84, 91], 0.1, 0.4, 9); break;
      case "out": this.run("tri", [69, 65, 62, 57, 50], 0.22, 0.4, 11); break;
      case "push": this.note("noise", 60, 0, 0.2, 14); break;
      case "ring": this.note("soft", [67, 72, 76, 81][n], 0, 0.5, 11); this.note("tri", [67, 72, 76, 81][n] + 12, 0, 0.3, 4); break;
      case "bell": this.run("soft", [88, 88], 0.12, 0.4, 7); break;
      case "wrong": this.run("lead", [50, 49], 0.1, 0.12, 7); break;
      case "solved": this.run("soft", [72, 76, 79, 81, 84, 88, 91], 0.075, 0.3, 9); this.run("tri", [48, 0, 0, 55, 0, 0, 60], 0.075, 0.3, 10); break;
      case "chest": this.run("pulse", [65, 67, 69, 0, 72, 0, 77], 0.11, 0.2, 6); this.run("tri", [53, 0, 57, 0, 60, 0, 65], 0.11, 0.3, 10); break;
      case "door": this.note("noise", 58, 0, 0.3, 15); this.note("tri", 40, 0.05, 0.2, 13); break;
      case "stairs": this.run("tri", [64, 60, 57, 52, 48], 0.1, 0.12, 11); break;
      case "wick": this.run("soft", [84, 91], 0.05, 0.12, 7); break;
      case "glass": this.run("soft", [90, 85], 0.04, 0.1, 6); break;
      case "stone": this.note("tri", 62 + (n % 8), 0, 0.09, 9); break;
      case "won": this.run("soft", [65, 69, 72, 77, 76, 72, 77, 81, 84], 0.14, 0.6, 9); this.run("tri", [53, 0, 0, 57, 0, 0, 65], 0.14, 0.5, 11); break;
      default:
    }
  }
}
