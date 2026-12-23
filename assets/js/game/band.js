/*
  The Long Road to Dawnspire: the band.

  Every instrument in the game, and the mixer they play through. It's
  plain arithmetic on arrays, with no browser in it, so it runs in a
  worker without holding up the game, and it gives the same samples
  every time.

  The sound it's after is a handheld console about 2006: short, clean,
  close-up instruments, not much room, one note per voice. Six of them
  are the site's own recordings. The rest are worked out here: strings
  that are plucked (a burst of noise going round a loop the length of
  the string), pipes and voices (a wave table that brightens as it's
  blown), and things that are struck (a few pure tones dying at their
  own speeds).

  Every note is brought to the same loudness before it's mixed, measured
  roughly the way an ear would, so the numbers in tunes.js mean what
  they say whoever's playing.
*/

import { shapeSample } from "../sample-voice.js?v=k3";

export const RATE = 32000;
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Noise from a seed, so nothing changes from one visit to the next.
const dice = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; }; };

/* ---------- filters ---------- */

function biquad(type, freq, q = 0.7, db = 0) {
  const w = (TAU * Math.min(freq, RATE * 0.47)) / RATE;
  const c = Math.cos(w);
  const a = Math.sin(w) / (2 * q);
  const A = 10 ** (db / 40);
  let b0; let b1; let b2; let a0 = 1 + a; let a1 = -2 * c; let a2 = 1 - a;
  if (type === "low") { b1 = 1 - c; b0 = b1 / 2; b2 = b0; }
  else if (type === "high") { b1 = -(1 + c); b0 = -b1 / 2; b2 = b0; }
  else if (type === "band") { b0 = a; b1 = 0; b2 = -a; }
  else if (type === "peak") { b0 = 1 + a * A; b1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a2 = 1 - a / A; }
  else { // high shelf
    const r = 2 * Math.sqrt(A) * a;
    b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r);
    a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

function filter(d, [b0, b1, b2, a1, a2], out = d) {
  let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0;
  for (let i = 0; i < d.length; i += 1) {
    const x = d[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

// Loudness the way the broadcast meters do it: lift the top, lose the
// bottom, then take the power.
const EAR_TOP = biquad("shelf", 1500, 0.707, 4);
const EAR_LOW = biquad("high", 38, 0.5);
const heard = (d) => filter(filter(d, EAR_TOP, new Float32Array(d.length)), EAR_LOW);

export function loudness(chans) {
  const win = Math.round(RATE * 0.4);
  const hop = Math.round(RATE * 0.1);
  const k = chans.map(heard);
  const blocks = [];
  for (let at = 0; at + win <= k[0].length; at += hop) {
    let s = 0;
    for (const d of k) for (let i = at; i < at + win; i += 1) s += d[i] * d[i];
    blocks.push(s / win);
  }
  const db = (p) => -0.691 + 10 * Math.log10(p + 1e-12);
  const mean = (list) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
  const loud = blocks.filter((p) => db(p) > -70);
  const gate = db(mean(loud)) - 10;
  return db(mean(loud.filter((p) => db(p) > gate)));
}

// Bring one note to the standard level by its loudest tenth of a second.
function level(d) {
  const k = heard(d);
  const win = Math.round(RATE * 0.1);
  let s = 0; let top = 1e-9;
  for (let i = 0; i < k.length; i += 1) {
    s += k[i] * k[i];
    if (i >= win) s -= k[i - win] * k[i - win];
    if (s > top) top = s;
  }
  const g = 0.1 / Math.sqrt(top / win);
  for (let i = 0; i < d.length; i += 1) d[i] *= g;
  return d;
}

const fade = (d, secs) => { const n = Math.min(d.length, Math.round(secs * RATE)); for (let i = 0; i < n; i += 1) d[d.length - 1 - i] *= i / n; return d; };

/* ---------- plucked strings ---------- */

function pluck(midi, secs, { bright, ring, soften = 3000, pick = 0.16, rel = 0.12, body = [] }) {
  const f = hz(midi);
  const period = RATE / f;
  const soft = 0.5 - 0.42 * bright; // how much top the string loses each trip
  const n = Math.max(2, Math.floor(period - soft - 0.2));
  const frac = period - soft - n;
  const c = (1 - frac) / (1 + frac);
  const t60 = ring * 2 ** ((55 - midi) / 24);
  const keep = 10 ** ((-3 * period) / (RATE * t60));
  // The pluck. Every harmonic a string gets when it's pulled aside at one
  // spot and let go, less whatever the finger's too soft to excite. (Plain
  // noise is the usual way, but then no two notes match.)
  const loop = new Float32Array(n);
  const spin = dice(5);
  for (let k = 1; k < n / 2.2 && k <= 60; k += 1) {
    const amp = (Math.sin(Math.PI * k * pick) / k ** 0.85) / (1 + ((k * f) / soften) ** 2);
    const ph = spin() * Math.PI;
    const turn = 2 * Math.cos((TAU * k) / n);
    let a = Math.sin(ph - (TAU * k) / n);
    let b = Math.sin(ph);
    for (let i = 0; i < n; i += 1) { loop[i] += amp * b; const c = turn * b - a; a = b; b = c; }
  }
  const out = new Float32Array(Math.round((secs + rel) * RATE));
  let last = 0; let ax = 0; let ay = 0; let at = 0;
  for (let i = 0; i < out.length; i += 1) {
    const x = loop[at];
    out[i] = x;
    const y = (x * (1 - soft) + last * soft) * keep;
    last = x;
    const z = c * y + ax - c * ay;
    ax = y; ay = z;
    loop[at] = z;
    at = at + 1 === n ? 0 : at + 1;
  }
  for (const [freq, q, db] of body) filter(out, biquad("peak", freq, q, db));
  const up = Math.round(0.0025 * RATE);
  for (let i = 0; i < up; i += 1) out[i] *= i / up;
  return fade(out, rel);
}

/* ---------- pipes, reeds, voices ---------- */

const bump = (f, at, wide, gain) => gain * Math.exp(-(((f - at) / wide) ** 2));

const tables = new Map(); // by who's blowing, then by pitch

function table(f, spec) {
  let mine = tables.get(spec);
  if (!mine) { mine = new Map(); tables.set(spec, mine); }
  if (mine.has(f)) return mine.get(f);
  const size = 2048;
  const d = new Float32Array(size);
  for (let k = 1; k * f < RATE * 0.42 && k <= 40; k += 1) {
    const amp = spec(k, k * f);
    if (Math.abs(amp) < 1e-4) continue;
    const ph = (k * k * 0.7) % TAU; // spread the phases, so there's no spike
    // Each step round a circle from the last one, which is a sine without
    // asking for one two thousand times.
    const turn = 2 * Math.cos((TAU * k) / size);
    let a = Math.sin(ph - (TAU * k) / size);
    let b = Math.sin(ph);
    for (let i = 0; i < size; i += 1) { d[i] += amp * b; const c = turn * b - a; a = b; b = c; }
  }
  mine.set(f, d);
  return d;
}

function blow(midi, secs, v) {
  const f = hz(midi);
  const dark = table(f, v.dark);
  const lit = v.lit ? table(f, v.lit) : dark;
  const rel = v.rel ?? 0.06;
  const n = Math.round((secs + rel) * RATE);
  const out = new Float32Array(n);
  const att = v.att ?? 0.02;
  const many = v.many ?? [[0, 5.2, 0]];
  const deep = v.vib ?? 8;
  const late = v.late ?? 0.22;
  const open = v.open ?? 0.09;
  for (const [cents, speed, phase, share = 1] of many) {
    let p = (phase * 2048) / TAU;
    const inc = (f * 2 ** (cents / 1200) * 2048) / RATE;
    let bend = 1;
    for (let i = 0; i < n; i += 1) {
      if ((i & 31) === 0) {
        const t = i / RATE;
        const sway = deep * clamp((t - late) / 0.25, 0, 1) * Math.sin(TAU * speed * t + phase);
        const scoop = v.scoop ? -v.scoop * Math.exp(-t / 0.018) : 0;
        bend = 2 ** ((sway + scoop) / 1200);
      }
      p += inc * bend;
      while (p >= 2048) p -= 2048;
      const a = p | 0;
      const b = (a + 1) & 2047;
      const w = p - a;
      const lo = dark[a] + (dark[b] - dark[a]) * w;
      if (lit !== dark) {
        const t = i / RATE;
        const m = Math.min(1, t / open) * (1 - 0.35 * clamp((t - 0.15) / 0.6, 0, 1));
        out[i] += share * (lo + (lit[a] + (lit[b] - lit[a]) * w - lo) * m);
      } else out[i] += share * lo;
    }
  }
  if (v.breath) {
    const roll = dice(midi * 17 + 3);
    const air = new Float32Array(n);
    for (let i = 0; i < n; i += 1) air[i] = roll();
    filter(air, biquad("band", Math.min(f * 2, 6000), 1.2));
    for (let i = 0; i < n; i += 1) out[i] += air[i] * v.breath * (1 + 5 * Math.exp(-i / (0.02 * RATE)));
  }
  const sag = v.sag ?? 0.85;
  const sink = Math.exp(-1 / (0.18 * RATE));
  let high = 1;
  for (let i = 0; i < n; i += 1) {
    const t = i / RATE;
    const up = t < att ? Math.sin((t / att) * (Math.PI / 2)) ** 2 : 1;
    const down = t > secs ? (1 - (t - secs) / rel) ** 2 : 1;
    if (t > att) high *= sink;
    out[i] *= up * down * (sag + (1 - sag) * high);
  }
  return out;
}

/* ---------- things you hit ---------- */

function strike(freq, modes, { knock = 0, tone = 2500, seed = 1 } = {}) {
  const long = Math.max(...modes.map((m) => m[2]));
  const out = new Float32Array(Math.round(long * RATE));
  for (const [ratio, amp, len] of modes) {
    const f = freq * ratio;
    if (f > RATE * 0.42) continue;
    const w = (TAU * f) / RATE;
    const die = 10 ** (-3 / (len * RATE));
    let e = amp;
    const n = Math.min(out.length, Math.round(len * RATE));
    const turn = 2 * Math.cos(w);
    let a = -Math.sin(w);
    let b = 0;
    for (let i = 0; i < n; i += 1) { out[i] += e * b; e *= die; const c = turn * b - a; a = b; b = c; }
  }
  if (knock) {
    const roll = dice(seed);
    const n = Math.round(0.03 * RATE);
    const hit = new Float32Array(n);
    for (let i = 0; i < n; i += 1) hit[i] = roll() * Math.exp(-i / (0.004 * RATE));
    filter(hit, biquad("band", tone, 0.9));
    for (let i = 0; i < n; i += 1) out[i] += hit[i] * knock;
  }
  return fade(out, 0.02);
}

function skin(from, to, drop, len, snap, tone, seed) {
  const n = Math.round(len * RATE);
  const out = new Float32Array(n);
  const roll = dice(seed);
  const slap = new Float32Array(n);
  let p = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / RATE;
    p += (TAU * (to + (from - to) * Math.exp(-t / drop))) / RATE;
    out[i] = (Math.sin(p) + 0.28 * Math.sin(p * 1.59 + 0.4) * Math.exp(-t / 0.05)) * 10 ** ((-3 * t) / len) * Math.min(1, i / 40);
    slap[i] = roll() * Math.exp(-t / 0.012);
  }
  filter(slap, biquad("band", tone, 0.8));
  for (let i = 0; i < n; i += 1) out[i] += slap[i] * snap;
  return fade(out, 0.02);
}

function rattle(len, bands, seed, soft = 0.001) {
  const n = Math.round(len * RATE);
  const out = new Float32Array(n);
  bands.forEach(([freq, q, amp, die, at = 0], b) => {
    const roll = dice(seed + b * 13);
    const d = new Float32Array(n);
    const start = Math.round(at * RATE);
    for (let i = start; i < n; i += 1) { const t = (i - start) / RATE; d[i] = roll() * Math.exp(-t / die) * Math.min(1, t / soft); }
    filter(d, biquad("band", freq, q));
    for (let i = 0; i < n; i += 1) out[i] += d[i] * amp;
  });
  return fade(out, 0.01);
}

const DRUMS = {
  k: () => skin(170, 88, 0.03, 0.34, 0.9, 1100, 11), // a tabor
  K: () => skin(140, 82, 0.035, 0.3, 0.35, 700, 12), // the same, softer
  b: () => skin(96, 52, 0.05, 0.7, 0.5, 420, 13), // the big drum
  d: () => skin(150, 104, 0.02, 0.4, 0.4, 600, 14), // a frame drum, open
  e: () => rattle(0.12, [[1900, 1.4, 1, 0.012], [420, 1.5, 1.2, 0.022]], 15), // its edge
  s: () => rattle(0.1, [[1500, 2.4, 1, 0.012], [3300, 1.5, 0.4, 0.006]], 16), // the tabor's rim
  t: () => rattle(0.26, [[7200, 3, 1, 0.055], [9800, 5, 0.8, 0.07], [900, 1, 0.5, 0.01]], 17), // a tambourine
  h: () => rattle(0.08, [[7600, 1.6, 1, 0.018]], 18, 0.008), // a shaker
  c: () => rattle(0.2, [[1350, 1.3, 1, 0.006], [1350, 1.3, 1, 0.006, 0.011], [1300, 1.1, 1.2, 0.035, 0.022]], 19), // hands
  n: () => rattle(0.22, [[1900, 0.8, 1, 0.05], [5200, 0.9, 0.6, 0.06], [210, 1.2, 1.4, 0.03]], 21), // a snare, slack
  r: () => rattle(0.07, [[2100, 0.8, 1, 0.022], [5200, 0.9, 0.6, 0.02]], 22, 0.004), // one stroke of a roll on it
  q: () => skin(132, 74, 0.045, 0.5, 0.35, 480, 23), // toms, low and high
  Q: () => skin(196, 118, 0.04, 0.4, 0.35, 650, 24),
  w: () => strike(860, [[1, 1, 0.09], [1.6, 0.5, 0.05]], { knock: 0.3, tone: 2200, seed: 25 }), // a wood block
  x: () => rattle(0.06, [[2600, 5, 1, 0.01], [3900, 4, 0.6, 0.006]], 26), // castanets
  X: () => rattle(0.05, [[2300, 5, 1, 0.008], [3500, 4, 0.5, 0.005]], 27),
  o: () => rattle(0.3, [[7800, 1.1, 1, 0.09]], 28, 0.004), // a long shake
  y: () => strike(3300, [[1, 1, 0.9], [2.41, 0.5, 0.6]], { knock: 0.02, tone: 6000, seed: 29 }), // a triangle
  z: () => rattle(1.6, [[5200, 0.6, 1, 0.4], [9000, 0.7, 0.8, 0.5], [2400, 0.8, 0.4, 0.2]], 30), // a cymbal
  j: () => rattle(0.4, [[8200, 8, 1, 0.12], [10400, 10, 0.7, 0.1], [6300, 7, 0.6, 0.09]], 20), // little bells
};

/* ---------- the players ---------- */

const pipe = (list) => (k) => list[k - 1] || 0;
const LUTE_BODY = [[190, 1.4, 4], [420, 1.6, 3], [2300, 1.2, -2]];
const aah = (k, f) => (1 / k ** 0.9) * (0.05 + bump(f, 700, 260, 1) + bump(f, 1150, 260, 0.55) + bump(f, 2700, 500, 0.16));
const ooh = (k, f) => (1 / k) * (0.04 + bump(f, 380, 220, 1) + bump(f, 850, 240, 0.3) + bump(f, 2500, 500, 0.05));

/*
  pan is left to right, room is how much of the hall is on it, legato is
  how much of its written length a note fills, and shy keeps a voice from
  shouting in its top notes.
*/
export const BAND = {
  ocarina: { from: "ocarina", pan: -0.12, room: 0.3, legato: 0.95 },
  flute: { from: "flute", pan: 0.18, room: 0.3, legato: 0.95 },
  strings: { from: "strings", pan: 0.22, room: 0.35, legato: 1 },
  cello: { from: "cello", pan: 0.08, room: 0.25, legato: 0.96 },
  harp: { from: "harp", pan: -0.3, room: 0.3, legato: 1, ring: 0.5 },
  piano: { from: "piano", pan: -0.04, room: 0.36, legato: 1, ring: 0.7 },
  felt: { from: "piano", pan: -0.06, room: 0.4, legato: 1, ring: 1.1, tame: 1500 }, // the same one with a blanket in it
  oldpiano: { from: "piano", pan: -0.1, room: 0.5, legato: 1, ring: 0.8, sour: 0.045 }, // nobody's tuned it since
  dulcimer: { from: "piano", pan: 0.32, room: 0.3, legato: 1, ring: 0.35 },
  lute: { play: (m, s) => pluck(m, s, { bright: 0.86, ring: 3.4, soften: 4200, pick: 0.17, body: LUTE_BODY, rel: 0.22 }), pan: -0.28, room: 0.16, legato: 1, strum: 0.012 },
  guitar: { play: (m, s) => pluck(m, s, { bright: 0.72, ring: 3.6, soften: 2100, pick: 0.23, body: [[110, 1.3, 3], [230, 1.5, 3], [2600, 1, -4]], rel: 0.45 }), pan: -0.24, room: 0.26, legato: 1, strum: 0.012 },
  oud: { play: (m, s) => pluck(m, s, { bright: 0.8, ring: 2, soften: 3400, pick: 0.13, body: [[150, 1.2, 5], [330, 1.5, 4]], rel: 0.14 }), pan: -0.2, room: 0.2, legato: 0.98, strum: 0.012 },
  bass: { play: (m, s) => pluck(m, s, { bright: 0.6, ring: 3, soften: 1900, pick: 0.24, body: [[110, 1.2, 3], [240, 1.5, 2]], rel: 0.1 }), pan: 0, room: 0.08, legato: 0.94 },
  pizz: { play: (m, s) => pluck(m, Math.min(s, 0.36), { bright: 0.7, ring: 0.95, soften: 2300, pick: 0.27, body: [[280, 1.2, 4]], rel: 0.12 }), pan: 0.24, room: 0.26, legato: 1 },
  horn: { play: (m, s) => blow(m, s, { dark: (k) => 1 / k ** 2.3, lit: (k, f) => (1 / k ** 1.15) / (1 + (f / 2600) ** 2), open: 0.07, att: 0.035, rel: 0.09, vib: 5, late: 0.4, scoop: 25, many: [[0, 4.8, 0.3], [5, 5.1, 2.1, 0.25]] }), pan: 0.12, room: 0.34, legato: 0.94 },
  shawm: { play: (m, s) => blow(m, s, { dark: (k, f) => (1 / k ** 0.75) * (0.25 + bump(f, 1100, 420, 1) + bump(f, 2500, 500, 0.3)) / (1 + (f / 3600) ** 4), att: 0.018, rel: 0.05, vib: 9, scoop: 30 }), pan: 0.06, room: 0.24, legato: 0.92 },
  organ: { play: (m, s) => blow(m, s, { dark: pipe([1, 0.55, 0.12, 0.3, 0.02, 0.06, 0, 0.1]), breath: 0.05, att: 0.025, rel: 0.08, vib: 0, sag: 1 }), pan: 0.2, room: 0.32, legato: 0.97 },
  gurdy: { play: (m, s) => blow(m, s, { dark: (k, f) => (1 / k ** 0.8) * (0.3 + bump(f, 900, 500, 0.8)) / (1 + (f / 2200) ** 3), att: 0.1, rel: 0.15, vib: 4, late: 0, sag: 1, many: [[0, 3.1, 0], [7, 2.7, 2, 0.35]] }), pan: 0, room: 0.2, legato: 1 },
  choir: { play: (m, s) => blow(m, s, { dark: aah, att: 0.12, rel: 0.22, vib: 16, late: 0.1, sag: 1, many: [[0, 4.9, 0], [-13, 5.4, 1.7, 0.4], [12, 5.1, 3.9, 0.4], [21, 4.6, 5.2, 0.2]] }), pan: -0.08, room: 0.5, legato: 1 },
  ghosts: { play: (m, s) => blow(m, s, { dark: ooh, att: 0.2, rel: 0.3, vib: 22, late: 0, sag: 1, many: [[0, 4.1, 0], [-15, 4.6, 2.2, 0.4], [14, 3.7, 4.1, 0.35]] }), pan: -0.1, room: 0.6, legato: 1 },
  fiddle: { play: (m, s) => blow(m, s, { dark: (k, f) => (1 / k ** 0.95) * (0.35 + bump(f, 480, 200, 0.7) + bump(f, 1300, 450, 0.8) + bump(f, 2900, 700, 0.7)) / (1 + (f / 5200) ** 4), att: 0.045, rel: 0.09, vib: 15, late: 0.16, scoop: 18 }), pan: -0.16, room: 0.3, legato: 0.98 },
  viola: { play: (m, s) => blow(m, s, { dark: (k, f) => (1 / k ** 1.25) * (0.4 + bump(f, 420, 220, 0.8) + bump(f, 1100, 420, 0.4)) / (1 + (f / 2600) ** 3), att: 0.1, rel: 0.2, vib: 10, late: 0.3, sag: 0.95 }), pan: -0.16, room: 0.36, legato: 1 },
  clarinet: { play: (m, s) => blow(m, s, { dark: (k, f) => (k % 2 ? 1 / k ** 1.25 : 0.1 / k) / (1 + (f / 2000) ** 3), breath: 0.015, att: 0.045, rel: 0.12, vib: 4, late: 0.4, sag: 0.95 }), pan: 0.12, room: 0.34, legato: 1 },
  whistle: { play: (m, s) => blow(m, s, { dark: pipe([1, 0.22, 0.1, 0.03]), breath: 0.07, att: 0.018, rel: 0.05, vib: 11, late: 0.2, scoop: 14 }), pan: 0.14, room: 0.34, legato: 0.94 },
  pan: { play: (m, s) => blow(m, s, { dark: pipe([1, 0.05, 0.2, 0.02, 0.06]), breath: 0.2, att: 0.03, rel: 0.1, vib: 10, late: 0.25, sag: 0.7 }), pan: 0.2, room: 0.4, legato: 0.93 },
  squeeze: { play: (m, s) => blow(m, s, { dark: (k, f) => (1 / k ** 0.7) * (0.3 + bump(f, 800, 500, 0.8) + bump(f, 2100, 700, 0.5)) / (1 + (f / 3400) ** 4), att: 0.035, rel: 0.06, vib: 0, sag: 0.95, many: [[0, 5, 0], [11, 5, 1.1, 0.7]] }), pan: 0.26, room: 0.22, legato: 0.95 },
  trumpet: { play: (m, s) => blow(m, s, { dark: (k) => 1 / k ** 1.7, lit: (k, f) => (1 / k ** 0.75) * (0.5 + bump(f, 1400, 700, 1)) / (1 + (f / 4200) ** 3), open: 0.045, att: 0.02, rel: 0.06, vib: 9, late: 0.3, scoop: 20 }), pan: 0.08, room: 0.3, legato: 0.92 },
  chip: { play: (m, s) => blow(m, s, { dark: (k, f) => (k % 2 ? 1 / k : 0.12 / k) / (1 + (f / 2600) ** 3), att: 0.01, rel: 0.05, vib: 12, late: 0.2, sag: 0.75 }), pan: -0.1, room: 0.2, legato: 0.92 },
  cittern: { play: (m, s) => pluck(m, s, { bright: 0.93, ring: 3.2, soften: 6200, pick: 0.11, body: [[260, 1.3, 3], [2900, 1.1, 2]], rel: 0.18 }), pan: 0.3, room: 0.18, legato: 1, strum: 0.01 },
  glass: { play: (m) => strike(hz(m), [[1, 1, 1.1], [3, 0.2, 0.35], [6.1, 0.08, 0.15]], { knock: 0.06, tone: 4200, seed: m }), pan: 0.3, room: 0.42, legato: 1 },
  marimba: { play: (m) => strike(hz(m), [[1, 1, 0.75], [3.93, 0.22, 0.18], [9.2, 0.07, 0.06]], { knock: 0.25, tone: 1500, seed: m }), pan: -0.18, room: 0.22, legato: 1 },
  chime: { play: (m) => strike(hz(m), [[1, 1, 1.5], [2.76, 0.3, 0.7], [5.4, 0.1, 0.25]], { knock: 0.08, tone: 5000, seed: m }), pan: 0.35, room: 0.4, legato: 1 },
  tower: { play: (m) => strike(hz(m), [[0.5, 0.5, 3], [1, 1, 2.6], [1.19, 0.55, 2], [1.5, 0.3, 1.4], [2, 0.6, 1.4], [2.52, 0.2, 0.8], [3.01, 0.18, 0.6], [4.1, 0.1, 0.4]], { knock: 0.2, tone: 2200, seed: m }), pan: -0.2, room: 0.5, legato: 1 },
  kettle: { play: (m) => strike(hz(m), [[1, 1, 0.9], [1.5, 0.45, 0.6], [1.98, 0.28, 0.45], [2.44, 0.16, 0.3]], { knock: 0.9, tone: 500, seed: m }), pan: 0.1, room: 0.3, legato: 1 },
  drum: { hits: DRUMS, pan: -0.04, room: 0.12, legato: 1 },
};

/* ---------- the recordings ---------- */

// shapeSample wants something that makes buffers. This will do.
const shelf = { createBuffer: (chans, len, sampleRate) => { const d = Array.from({ length: chans }, () => new Float32Array(len)); return { numberOfChannels: chans, length: len, sampleRate, duration: len / sampleRate, getChannelData: (c) => d[c] }; } };

// Two of the recordings are a hair flat. In cents.
const FLAT = { harp: { 72: 11 }, strings: { 69: 6 } };

// raw: { ocarina: [[72, Float32Array at RATE], ...], ... }
export function tuneUp(raw) {
  const sets = {};
  for (const [name, list] of Object.entries(raw)) {
    sets[name] = list.map(([root, d]) => {
      const buf = shelf.createBuffer(1, d.length, RATE);
      buf.getChannelData(0).set(d);
      const { buf: b, loop } = shapeSample(shelf, buf, name);
      return { root: root - (FLAT[name]?.[root] || 0) / 100, d: b.getChannelData(0), loop: loop && loop.map((s) => s * RATE) };
    }).sort((a, b) => a.root - b.root);
  }
  return sets;
}

const EASE = { ocarina: [0.012, 0.06], flute: [0.02, 0.07], strings: [0.045, 0.14], cello: [0.03, 0.1], harp: [0.002, 0], piano: [0.002, 0] };

function recorded(name, set, midi, secs, ring) {
  let s = set[0];
  for (const o of set) if (Math.abs(o.root - midi) < Math.abs(s.root - midi)) s = o;
  const [att, rel] = EASE[name];
  const step = 2 ** ((midi - s.root) / 12);
  const tail = ring ?? rel;
  const n = Math.round((secs + tail) * RATE);
  const out = new Float32Array(n);
  const vib = name === "ocarina" || name === "flute" ? (name === "ocarina" ? 9 : 5) : 0;
  let p = 0;
  let inc = step;
  for (let i = 0; i < n; i += 1) {
    const t = i / RATE;
    if (vib && (i & 31) === 0) inc = step * 2 ** ((vib * clamp((t - 0.25) / 0.3, 0, 1) * Math.sin(TAU * 5.1 * t)) / 1200);
    if (s.loop && p >= s.loop[1]) p -= s.loop[1] - s.loop[0];
    const a = p | 0;
    if (a + 2 >= s.d.length) break;
    // Four points and a curve through them: no fizz on the high notes.
    const y0 = s.d[a > 0 ? a - 1 : 0]; const y1 = s.d[a]; const y2 = s.d[a + 1]; const y3 = s.d[a + 2];
    const w = p - a;
    const c1 = 0.5 * (y2 - y0);
    const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
    const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
    const up = t < att ? t / att : 1;
    const down = t > secs ? (1 - (t - secs) / tail) ** 1.5 : 1;
    out[i] = (((c3 * w + c2) * w + c1) * w + y1) * up * down;
    p += inc;
  }
  return out;
}

/* ---------- the hall ---------- */

// Eight echoes feeding each other. Hand it what's sent in, in as many
// pieces as you like, and it carries on from the last one.
function hall(size) {
  const gaps = [1117, 1291, 1433, 1583, 1741, 1889, 2039, 2221].map((g) => Math.round(g * size));
  const lines = gaps.map((g) => new Float32Array(g));
  const at = new Int32Array(8);
  const dull = new Float64Array(8);
  const keep = gaps.map((g) => 10 ** ((-3 * g) / (RATE * 1.15 * size)));
  return (send, L, R) => {
    // A short stretch at a time, one echo after another. None of them comes
    // back sooner than the shortest gap, so nobody misses anything.
    const some = Math.min(512, gaps[0]);
    const sum = new Float64Array(some);
    const out = lines.map(() => new Float64Array(some));
    for (let from = 0; from < send.length; from += some) {
      const n = Math.min(some, send.length - from);
      sum.fill(0);
      for (let k = 0; k < 8; k += 1) {
        const line = lines[k]; const o = out[k]; const hold = keep[k]; const gap = gaps[k];
        let p = at[k]; let d = dull[k];
        for (let i = 0; i < n; i += 1) { d += (line[p] - d) * 0.55; const v = d * hold; o[i] = v; sum[i] += v; p += 1; if (p === gap) p = 0; }
        dull[k] = d;
      }
      for (let k = 0; k < 8; k += 1) {
        const line = lines[k]; const o = out[k]; const gap = gaps[k];
        let p = at[k];
        for (let i = 0; i < n; i += 1) { line[p] = send[from + i] + o[i] - sum[i] * 0.25; p += 1; if (p === gap) p = 0; }
        at[k] = p;
      }
      const [a, b, c, d, e, f, g, h] = out;
      for (let i = 0; i < n; i += 1) { L[from + i] += (a[i] + c[i] - e[i] + g[i]) * 0.4; R[from + i] += (b[i] - d[i] + f[i] + h[i]) * 0.4; }
    }
  };
}

/* ---------- reading a tune ---------- */

const LOUD = -18; // where every tune ends up, in the meters' units
const CEIL = 0.84;
const AIR = biquad("shelf", 3000, 0.707, 3.5); // a little air on top

// Round the peaks off.
const soften = (v) => { const a = Math.abs(v); return a > 0.6 ? Math.sign(v) * (0.6 + (CEIL - 0.6) * Math.tanh((a - 0.6) / (CEIL - 0.6))) : v; };

// Every note there is: who plays it, from which sample, how loud, where.
// Working this out plays nothing, so it's quick.
// up moves everybody but the drums, in semitones.
function read(tune, up = 0) {
  const step = 60 / tune.tempo / 4; // seconds in a sixteenth
  const steps = Math.max(...tune.parts.map((p) => p.steps));
  // A tune with an opening goes back to where the opening ends. It's played
  // a few seconds past its end, on into the repeat, and the join is made
  // there, where both sides of it are the same.
  const back = tune.loop || 0;
  const over = back ? Math.min(steps - back, Math.ceil(3 / step)) : 0;
  const round = Math.round((steps - back) * step * RATE); // once round, in whole samples
  const tail = tune.once ? 2.5 : 0; // room to ring
  const frames = Math.round(((steps + over) * step + tail) * RATE);
  const notes = [];
  for (const part of tune.parts) {
    const who = BAND[part.on];
    const roll = dice(part.on.length * 97 + part.notes.length);
    const tones = part.notes.map((n) => n.midi);
    const mid = tones.reduce((a, b) => a + b, 0) / Math.max(1, tones.length);
    const pan = (clamp(who.pan * 1.9, -0.72, 0.72) + 1) * (Math.PI / 4); // spread out, so you can tell them apart
    const [gl, gr] = [Math.cos(pan) * Math.SQRT2, Math.sin(pan) * Math.SQRT2];
    let was = -1;
    let nth = 0;
    for (const n of part.notes) {
      const secs = n.len * step * (n.short ? 0.45 : who.legato);
      nth = n.step === was ? nth + 1 : 0;
      was = n.step;
      // Nobody plays every note the same. The first beat leans, the last
      // half of a beat ducks, and a line swells a little as it climbs.
      const beat = n.step % tune.bar;
      const lean = beat === 0 ? 1.1 : n.step % (tune.beat || 4) === 0 ? 1 : 0.88;
      const arch = who.hits ? 1 : clamp(1 + (n.midi - mid) * 0.012, 0.88, 1.12);
      const g = (n.vol / 10) * lean * arch * (1 + roll() * 0.04);
      const late = who.strum ? nth * who.strum : 0;
      const slip = late + (n.step ? Math.abs(roll()) * 0.004 : 0);
      const at = Math.round((n.step * step + slip) * RATE);
      const midi = n.hit ? n.midi : n.midi + up;
      notes.push({ on: part.on, midi, hit: n.hit, secs, key: `${part.on}|${n.hit || midi}|${Math.round(secs * 1000)}`, at, l: g * gl, r: g * gr, send: g * who.room, again: n.step >= back, soon: n.step >= back && n.step < back + over });
    }
  }
  return { notes, round, frames, back, over, once: !!tune.once, size: tune.hall || 1, from: over ? frames - round : 0 };
}

// One note, on its own, at the standard level.
function sound({ on, midi, hit, secs }, sets) {
  const who = BAND[on];
  let d;
  if (who.hits) d = who.hits[hit]();
  else if (who.play) d = who.play(midi, secs);
  else d = recorded(who.from, sets[who.from], midi, secs, who.ring);
  if (who.sour) { // a second string that's drifted off the first
    const two = recorded(who.from, sets[who.from], midi - who.sour * 2, secs, who.ring);
    for (let i = 0; i < d.length; i += 1) d[i] += two[i] * 0.8;
  }
  if (who.tame) filter(d, biquad("low", who.tame, 0.6));
  return level(d);
}

/* ---------- playing it a few seconds at a time ---------- */

export const LAP = 256; // samples each piece shares with the next, one fading into the other

/*
  The way the game does it. Whole tunes are twenty megabytes each and
  take a phone some seconds, so nobody ever plays one through: you ask for
  the next few seconds of a take, from anywhere in it, and that's all
  that's made. A line is one listener going steadily forwards: ask for the
  piece after the last one and it carries on, echoes and all. Ask for
  anywhere else and it takes a run-up first, so the echoes are there.

  Notes are kept for next time, up to a limit, oldest out first.
*/
export function stage(sets, most = 3e6) {
  const kept = new Map();
  let held = 0;
  const scores = new Map();
  const lines = new Map();
  const note = (n) => {
    let d = kept.get(n.key);
    if (d) { kept.delete(n.key); kept.set(n.key, d); return d; }
    d = sound(n, sets);
    kept.set(n.key, d);
    held += d.length;
    for (const [k, v] of kept) { if (held <= most || v === d) break; kept.delete(k); held -= v.length; }
    return d;
  };
  // Everything that can be heard between two samples, dry.
  const mix = (s, a, b) => {
    const n = b - a;
    const [L, R, send] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for (const e of s.notes) {
      // Which times round this note's in here. It has to have been played
      // to know how long it is, so guess long and look again.
      const go = !s.once && e.again;
      const last = go ? Math.floor((b - 1 - e.at) / s.round) : 0;
      if ((go ? s.back && last < 0 : e.at >= b) || e.at + last * s.round + (e.secs + 3.2) * RATE < a) continue;
      const d = note(e);
      for (let k = last; ; k -= 1) {
        const first = e.at + k * s.round;
        if (first + d.length <= a || (k < 0 && s.back)) break;
        const i0 = Math.max(0, a - first);
        const i1 = Math.min(d.length, b - first);
        for (let i = i0, j = first + i0 - a; i < i1; i += 1, j += 1) { const v = d[i]; L[j] += v * e.l; R[j] += v * e.r; send[j] += v * e.send; }
        if (!go) break;
      }
    }
    return [L, R, send];
  };
  // The next lot of a line, wet and finished.
  const run = (line, n) => {
    const [L, R, send] = mix(line.s, line.at, line.at + n);
    line.wet(send, L, R);
    [L, R].forEach((d, c) => {
      const m = line.air[c];
      const [b0, b1, b2, a1, a2] = AIR;
      for (let i = 0; i < n; i += 1) {
        const x = d[i];
        const y = b0 * x + b1 * m[0] + b2 * m[1] - a1 * m[2] - a2 * m[3];
        m[1] = m[0]; m[0] = x; m[3] = m[2]; m[2] = y;
        d[i] = soften(y * line.gain);
      }
    });
    line.at += n;
    return [L, R];
  };
  return {
    // n samples of a take from `at`, and LAP more. key names the take and
    // gain is how loud it is (levels.js). An opening starts dead on; anything
    // else fades in over the end of the one before.
    piece({ tune, key, gain, up = 0, at, n, line: who, opening = false }) {
      let s = scores.get(key);
      if (!s) { s = read(tune, up); scores.set(key, s); }
      if (s.once) n = Math.max(0, Math.min(n, s.frames - LAP - at));
      let line = lines.get(who);
      const fresh = !line || line.due !== at || line.key !== key;
      if (fresh) {
        line = { s, key, gain, at: 0, wet: hall(s.size), air: [new Float64Array(4), new Float64Array(4)], held: null, due: at };
        const up = s.once || s.back ? Math.min(at, Math.round(1.3 * s.size * RATE)) : Math.round(1.3 * s.size * RATE);
        line.at = at - up;
        if (up) run(line, up);
        line.held = run(line, LAP);
        lines.set(who, line);
        if (lines.size > 12) lines.delete(lines.keys().next().value);
      }
      const more = run(line, n);
      const chans = more.map((d, c) => {
        const out = new Float32Array(n + LAP);
        out.set(line.held[c]);
        out.set(d, LAP);
        line.held[c] = out.slice(n);
        for (let i = 0; i < LAP; i += 1) { if (!opening) out[i] *= i / LAP; out[n + i] *= 1 - i / LAP; }
        return out;
      });
      line.due = at + n;
      return { chans, rate: RATE, frames: n + LAP };
    },
    done(who) { lines.delete(who); },
    get held() { return held; },
  };
}

/* ---------- playing one right through ---------- */

// Only the tools do this now, to see how loud a take comes out and to
// check that the pieces add up to the whole.
export function perform(tune, sets) {
  const s = read(tune);
  const { frames, round, over } = s;
  const [L, R, send] = [new Float32Array(frames), new Float32Array(frames), new Float32Array(frames)];
  const done = new Map();
  for (const e of s.notes) {
    let d = done.get(e.key);
    if (!d) { d = sound(e, sets); done.set(e.key, d); }
    for (const at of e.soon ? [e.at, e.at + round] : [e.at]) {
      for (let i = 0; i < d.length; i += 1) {
        let j = at + i;
        if (j >= frames) { if (over || s.once) break; j %= frames; } // what rings past the end belongs at the start
        L[j] += d[i] * e.l; R[j] += d[i] * e.r; send[j] += d[i] * e.send;
      }
    }
  }
  const wet = hall(s.size);
  // A tune that goes round from the top has its end still ringing at the
  // start, so it's run through twice and the second lap kept.
  if (!over && !s.once) wet(send, new Float32Array(frames), new Float32Array(frames));
  wet(send, L, R);
  for (const d of [L, R]) {
    const up = new Float32Array(frames + 512);
    if (!over && !s.once) up.set(d.subarray(frames - 512));
    up.set(d, 512);
    d.set(filter(up, AIR).subarray(512));
  }
  // The same loudness for every tune.
  const gain = 10 ** ((LOUD + (tune.soft || 0) - loudness([L, R])) / 20);
  let squeezed = 0;
  for (const d of [L, R]) for (let i = 0; i < frames; i += 1) { d[i] *= gain; if (Math.abs(d[i]) > 0.6) squeezed += 1; d[i] = soften(d[i]); }
  return { chans: [L, R], frames, rate: RATE, from: s.from / RATE, to: frames / RATE, squeezed: squeezed / (2 * frames), gain };
}
