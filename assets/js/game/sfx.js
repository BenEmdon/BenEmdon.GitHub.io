/*
  Lamplight Keep: every noise that isn't a tune.

  Nothing here is a recording. A noise is a few layers played at once: a
  thump for the weight, a hiss for the surface, and a pitch for the
  character. What hits you decides the layers, how hard decides how many,
  and the room decides how long it hangs about.

  It plays through the audio layer's own output, so there's one sound
  button and one clock. Anything this file has never heard of is passed
  along to the audio layer.
*/

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// The small sounds of things on the map (see `brush` and after it).
export const SMALL = new Set("brush leaves knock woodbreak plop wade wings pot potbreak ding scuff stonetap boards boing page shells cloth".split(" "));
const any = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// How big the place sounds.
const ROOM = { kingdom: 0.1, desert: 0.05, seaside: 0.08, forest: 0.16, field: 0.06, halls: 0.32, cellars: 0.5, tower: 0.42, side: 0.55 };
// What's under your boots: [a hiss's pitch, how sharp, how long, how loud, a thump].
const FLOOR = {
  kingdom: [1500, 1.2, 0.045, 0.1, 150], desert: [3200, 0.5, 0.085, 0.09, 0], seaside: [2500, 0.6, 0.08, 0.1, 90], forest: [2100, 1.6, 0.06, 0.12, 100], field: [2700, 0.9, 0.06, 0.1, 80],
  halls: [500, 0.7, 0.05, 0.13, 110], cellars: [1100, 2.4, 0.05, 0.15, 170], tower: [1900, 2, 0.04, 0.12, 190], grass: [4200, 0.8, 0.12, 0.11, 0], wood: [700, 3, 0.05, 0.22, 210],
};

/*
  A voice for everything that wants to fight you: what kind of throat, how
  low, how long. The same three things say it when it attacks, when it's
  hurt, and when it goes.
*/
const VOICE = {
  prickle: ["rattle", 330, 0.3], vulture: ["screech", 720, 0.4], devil: ["wind", 900, 0.5], gull: ["screech", 1150, 0.36], crab: ["clack", 900, 0.24], jelly: ["gurgle", 420, 0.4], bucketed: ["rubble", 260, 0.4],
  landlord: ["growl", 92, 0.6], ogre: ["growl", 150, 0.4], sandgolem: ["rubble", 210, 0.5], cavewolf: ["bark", 180, 0.22], woodwolf: ["bark", 140, 0.26], deadwood: ["creak", 150, 0.6], halberdier: ["helm", 140, 0.34],
  crow: ["screech", 620, 0.34], torchbearer: ["helm", 240, 0.22], paperwork: ["flutter", 2600, 0.4], boiler: ["rubble", 120, 0.6], longshadow: ["moan", 120, 0.8], nightwatch: ["clack", 1500, 0.3], shade: ["wind", 900, 0.3], pondman: ["moan", 58, 1.6], moths: ["buzz", 320, 0.44], branch: ["creak", 190, 0.55], toadstool: ["gurgle", 180, 0.4], looseend: ["buzz", 120, 0.4], tangle: ["creak", 84, 0.9],
  goose: ["honk", 330, 0.3], gate: ["helm", 170, 0.3], mudlump: ["gurgle", 120, 0.44], puddle: ["gurgle", 520, 0.4], scarecrow: ["moan", 260, 0.7], hound: ["bark", 210, 0.2], pike: ["helm", 140, 0.34], archer: ["helm", 200, 0.28],
  torchy: ["helm", 185, 0.3], papers: ["flutter", 2600, 0.4], blank: ["moan", 190, 0.7], captain: ["helm", 96, 0.55], eel: ["buzz", 84, 0.5], bellows: ["wind", 320, 0.6], cask: ["knock", 130, 0.3], turnip: ["bark", 340, 0.18], echo: ["moan", 420, 0.9],
  snuffer: ["wind", 640, 0.5], undertow: ["gurgle", 62, 1], leaning: ["moan", 130, 0.8], watch: ["clack", 1500, 0.3], lampmoths: ["buzz", 400, 0.4], ivy: ["creak", 280, 0.45], draught: ["wind", 1200, 0.7], umber: ["growl", 70, 0.9],
};
const TALK = { maren: ["soft", 74], child: ["soft", 81], baker: ["soft", 69], queen: ["soft", 70], brother: ["reed", 62], smith: ["reed", 50], umber: ["reed", 43], captain: ["reed", 48], landlord: ["reed", 45], ghost: ["sine", 60], cook: ["reed", 52], witch: ["reed", 66], maid: ["soft", 72], merchant: ["soft", 57], fisher: ["reed", 50], farmer: ["soft", 55], gardener: ["soft", 52], painter: ["soft", 60], peddler: ["soft", 58] };

export class Sfx {
  constructor(sound) {
    this.s = sound;
    this.last = {};
    this.worn = {};
    this.look = "kingdom";
    this.log = [];
    this.pan = 0;
  }

  /* what the audio layer does, it still does */
  scene(name) { this.s.scene(name); }
  heat(v) { this.s.heat(v); }
  energy(v) { this.s.energy?.(v); }
  danger(v) { this.s.danger?.(v); }
  night(v) { this.s.night?.(v); }
  bell(v) { this.s.bell?.(v); }
  mood(...a) { this.s.mood?.(...a); }
  jingle(id) { return this.s.jingle?.(id); }
  wake() { this.s.wake(); }
  mute(q) { this.s.mute(q); this.hush(); }
  get quiet() { return this.s.quiet; }
  get on() { return this.s.on; }

  ready() {
    const { s } = this;
    if (!s.on || !s.ctx || s.ctx.state !== "running") return false;
    if (this.ctx === s.ctx) return true;
    const ctx = s.ctx;
    this.ctx = ctx;
    const wave = (parts) => { const re = new Float32Array(parts.length + 1); const im = new Float32Array(parts.length + 1); parts.forEach((v, i) => { im[i + 1] = v; }); return ctx.createPeriodicWave(re, im); };
    this.waves = { soft: wave([1, 0.14, 0.2, 0.05, 0.05]), reed: wave([0.55, 0.7, 0.85, 0.62, 0.5, 0.3, 0.24, 0.16, 0.1]), square: wave([1, 0, 0.33, 0, 0.2, 0, 0.14, 0, 0.1]) };
    const n = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i += 1) d[i] = Math.random() * 2 - 1;
    this.out = ctx.createGain();
    this.out.gain.value = 0.95;
    this.out.connect(s.out || ctx.destination);
    const len = Math.floor(ctx.sampleRate * 1.5);
    const room = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c += 1) { const r = room.getChannelData(c); let low = 0; for (let i = 0; i < len; i += 1) { low += ((Math.random() * 2 - 1) * (1 - i / len) ** 3 - low) * 0.5; r[i] = low; } }
    const verb = ctx.createConvolver();
    verb.buffer = room;
    this.send = ctx.createGain();
    this.send.gain.value = ROOM[this.look] || 0.1;
    this.send.connect(verb).connect(this.out);
    this.weather();
    return true;
  }

  // Which way it came from, -1 to 1, until the next noise.
  from(pan) { this.pan = clamp(pan, -0.8, 0.8); return this; }

  bus() {
    const { ctx } = this;
    if (!this.pan || !ctx.createStereoPanner) return this.out;
    const p = ctx.createStereoPanner();
    p.pan.value = this.pan;
    p.connect(this.out);
    return p;
  }

  play(name, n = 0, more) {
    if (!this.ready()) { this.pan = 0; return; }
    const t = this.ctx.currentTime;
    const make = NOISES[name];
    this.log.push(name);
    if (this.log.length > 200) this.log.shift();
    if (!make) { this.pan = 0; this.s.play(name, n); return; }
    const small = SMALL.has(name);
    const ago = t - (this.last[name] ?? -9);
    if (ago < (small ? 0.09 : name === "talk" ? 0.045 : 0.025)) { this.pan = 0; return; }
    this.last[name] = t;
    this.to = this.bus();
    // The same bush for the fifth time is quieter than the first.
    this.worn[name] = small ? Math.max(0, (this.worn[name] || 0) - ago / 2) + 1 : 0;
    if (this.worn[name] > 2) { const g = this.ctx.createGain(); g.gain.value = Math.max(0.35, 1 - (this.worn[name] - 2) * 0.13); g.connect(this.to); this.to = g; }
    this.pan = 0;
    make(this, t + 0.003, n, more);
  }

  // Get out of the way of something big.
  duck(deep = 0.35, back = 0.5) {
    const g = this.s.music && this.s.music.gain;
    if (!g || !this.ctx) return;
    this.full = this.full || g.value;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(this.full * deep, t, 0.02);
    g.setTargetAtTime(this.full, t + back, 0.28);
  }

  /* ---------- what noises are made of ---------- */

  tone(t, f, len, vol, { to = null, w = "sine", at = 0, slow = 0.004, wob = 0, rate = 6, wet = 1, hold = 0 } = {}) {
    const { ctx } = this;
    const s = t + at;
    const o = ctx.createOscillator();
    if (this.waves[w]) o.setPeriodicWave(this.waves[w]); else o.type = w;
    o.frequency.setValueAtTime(f, s);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(12, to), s + len);
    if (wob) { const l = ctx.createOscillator(); const d = ctx.createGain(); l.frequency.value = rate; d.gain.value = wob; l.connect(d).connect(o.frequency); l.start(s); l.stop(s + len + 0.03); }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.linearRampToValueAtTime(vol, s + Math.min(slow, len * 0.8));
    if (hold) g.gain.setValueAtTime(vol, s + len * hold);
    g.gain.exponentialRampToValueAtTime(0.0005, s + len);
    o.connect(g).connect(this.to);
    if (wet) g.connect(this.send);
    o.start(s); o.stop(s + len + 0.03);
  }

  puff(t, f, len, vol, { to = null, type = "bandpass", q = 1, at = 0, slow = 0.002, wob = 0, rate = 12 } = {}) {
    const { ctx } = this;
    const s = t + at;
    const b = ctx.createBufferSource();
    b.buffer = this.noise; b.loop = true;
    const x = ctx.createBiquadFilter();
    x.type = type; x.Q.value = q;
    x.frequency.setValueAtTime(f, s);
    if (to) x.frequency.exponentialRampToValueAtTime(to, s + len);
    if (wob) { const l = ctx.createOscillator(); const d = ctx.createGain(); l.frequency.value = rate; d.gain.value = wob; l.connect(d).connect(x.frequency); l.start(s); l.stop(s + len + 0.03); }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.linearRampToValueAtTime(vol, s + Math.min(slow, len * 0.9));
    g.gain.exponentialRampToValueAtTime(0.0005, s + len);
    b.connect(x).connect(g).connect(this.to);
    g.connect(this.send);
    b.start(s, Math.random() * 1.6); b.stop(s + len + 0.03);
  }

  // Struck metal: pitches that don't belong together.
  clang(t, f, len, vol, { at = 0 } = {}) { [[1, 1], [1.483, 0.7], [2.11, 0.55], [2.76, 0.42], [4.07, 0.24]].forEach(([r, a], i) => this.tone(t, f * r, len * (1 - i * 0.14), vol * a * 0.4, { at, w: i < 2 ? "square" : "sine" })); }
  thump(t, vol = 0.5, f = 160, len = 0.18, at = 0) { this.tone(t, f, len, vol, { to: 38, at, w: "sine", wet: 0.5 }); this.puff(t, 700, 0.03, vol * 0.5, { type: "lowpass", at }); }
  bits(t, n, over, fn) { for (let i = 0; i < n; i += 1) fn(t + (i / n) * over + any(0, over / n), i); }
  tune(t, midis, gap, len, vol, w = "soft", at = 0) { midis.forEach((m, i) => this.tone(t, hz(m), len, vol, { w, at: at + i * gap })); }

  // One throat, one mood: a for attack, h for hurt, f for falling, g for gathering itself.
  voice(id, mood = "a") {
    if (!this.ready()) return;
    const v = VOICE[id] || ["growl", 160, 0.4];
    this.to = this.bus();
    this.pan = 0;
    this.log.push(`${id}:${mood}`);
    const [kind, base, long] = v;
    const m = { a: [1, 1, 0.9], h: [1.4, 0.55, 0.8], f: [0.86, 1.7, 1], g: [0.7, 2, 0.7] }[mood];
    THROAT[kind](this, this.ctx.currentTime + 0.003, base * m[0] * any(0.95, 1.06), long * m[1], m[2], mood);
  }

  /* ---------- the air ---------- */

  // Every place breathes a bit. Very quiet, and never the same twice.
  place(look, side = false) {
    this.look = side ? "side" : look;
    this.air = side ? "cellars" : look;
    if (this.ctx && this.send) this.send.gain.setTargetAtTime(ROOM[this.look] || 0.1, this.ctx.currentTime, 0.2);
    this.weather();
  }

  hush() { if (this.wind) { const w = this.wind; this.wind = null; const t = this.ctx.currentTime; w.g.gain.setTargetAtTime(0, t, 0.15); for (const n of w.all) try { n.stop(t + 1); } catch { /* gone */ } } }

  weather() {
    if (!this.ctx) return;
    this.hush();
    const spec = { kingdom: [500, 0.5, 0.012, 0.1, 200], desert: [620, 1.6, 0.03, 0.13, 380], seaside: [520, 0.5, 0.05, 0.11, 330], forest: [900, 0.6, 0.016, 0.16, 400], field: [760, 0.9, 0.022, 0.12, 380], halls: [240, 0.7, 0.02, 0.07, 60], cellars: [190, 1, 0.04, 0.05, 50], tower: [460, 3, 0.026, 0.09, 230] }[this.air];
    if (!spec || this.s.quiet) return;
    const { ctx } = this;
    const [f, q, vol, rate, sweep] = spec;
    const b = ctx.createBufferSource(); b.buffer = this.noise; b.loop = true;
    const x = ctx.createBiquadFilter(); x.type = "bandpass"; x.frequency.value = f; x.Q.value = q;
    const l = ctx.createOscillator(); l.frequency.value = rate;
    const d = ctx.createGain(); d.gain.value = sweep;
    const swell = ctx.createGain(); swell.gain.value = vol * 0.7;
    const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, ctx.currentTime, 0.8);
    l.connect(d).connect(x.frequency); l.connect(swell).connect(g.gain);
    b.connect(x).connect(g).connect(this.out);
    b.start(); l.start();
    this.wind = { g, all: [b, l] };
  }

  // Called now and then while you walk about.
  murmur() {
    const list = { kingdom: ["chirp", "hammer"], desert: ["grit"], seaside: ["gulls", "bellbuoy"], forest: ["owl", "crick", "mutter"], field: ["crick", "crow"], halls: ["tick", "farsteps"], cellars: ["drip", "drip", "farsteps"], tower: ["creaky", "tick"] }[this.air];
    if (!list) return;
    this.from(any(-0.8, 0.8)).play(list[Math.floor(Math.random() * list.length)]);
  }
}

/* ---------- throats ---------- */

const THROAT = {
  growl: (s, t, f, l, v) => { s.tone(t, f, l, 0.26 * v, { to: f * 0.7, w: "sawtooth", wob: f * 0.16, rate: 27, slow: 0.05 }); s.tone(t, f * 1.51, l * 0.8, 0.12 * v, { to: f, w: "square", wob: f * 0.2, rate: 34, slow: 0.05 }); s.puff(t, f * 5, l, 0.2 * v, { to: f * 3, q: 0.8, slow: 0.05 }); },
  screech: (s, t, f, l, v) => { s.tone(t, f * 0.8, l, 0.15 * v, { to: f * 1.3, w: "reed", wob: f * 0.09, rate: 31, slow: 0.02 }); s.puff(t, f * 3, l * 0.8, 0.14 * v, { q: 3 }); },
  honk: (s, t, f, l, v, m) => { for (const at of m === "a" ? [0, l * 0.75] : [0]) { s.tone(t, f, l * 0.6, 0.24 * v, { to: f * 0.72, w: "reed", at, slow: 0.012 }); s.tone(t, f * 1.02, l * 0.6, 0.14 * v, { to: f * 0.7, w: "square", at }); } },
  bark: (s, t, f, l, v, m) => { for (const at of m === "a" ? [0, l * 1.1] : [0]) { s.tone(t, f * 1.5, l, 0.3 * v, { to: f * 0.6, w: "sawtooth", at }); s.puff(t, f * 6, l * 0.7, 0.3 * v, { to: f * 2, at }); } },
  gurgle: (s, t, f, l, v) => { s.bits(t, 5, l * 0.8, (at) => { const g = f * any(0.8, 1.7); s.tone(at, g, 0.09, 0.2 * v, { to: g * 1.9, w: "sine" }); }); s.tone(t, f * 0.7, l, 0.2 * v, { to: f * 0.5, w: "triangle", wob: f * 0.2, rate: 11, slow: 0.05 }); s.puff(t, f * 3, l, 0.1 * v, { type: "lowpass", slow: 0.05 }); },
  buzz: (s, t, f, l, v) => { s.tone(t, f, l, 0.13 * v, { w: "sawtooth", wob: f * 0.12, rate: 47, slow: 0.06, hold: 0.6 }); s.puff(t, f * 9, l, 0.09 * v, { q: 5, wob: f * 3, rate: 40, slow: 0.05 }); },
  creak: (s, t, f, l, v) => { s.bits(t, Math.round(9 + l * 14), l, (at, i) => s.puff(at, f * (4 + i * 0.16), 0.03, 0.3 * v, { q: 7 })); s.tone(t, f, l, 0.1 * v, { to: f * 1.35, w: "sawtooth", slow: l * 0.3, wob: f * 0.1, rate: 17 }); },
  rattle: (s, t, f, l, v) => s.bits(t, 9, l, (at) => s.puff(at, f * any(7, 11), 0.026, 0.24 * v, { q: 6 })),
  clack: (s, t, f, l, v) => s.bits(t, 4, l, (at, i) => { s.puff(at, f * (1 + (i % 2) * 0.5), 0.03, 0.4 * v, { q: 8 }); s.tone(at, f * (1 + (i % 2) * 0.4), 0.03, 0.1 * v, { w: "square" }); }),
  rubble: (s, t, f, l, v) => { s.bits(t, 8, l, (at) => s.puff(at, any(300, 1100), 0.06, 0.3 * v, { q: 2 })); s.tone(t, f * 0.4, l, 0.24 * v, { to: f * 0.25 }); },
  knock: (s, t, f, l, v) => { for (const at of [0, 0.1]) { s.tone(t, f * 1.6, 0.14, 0.36 * v, { to: f, at }); s.puff(t, 900, 0.03, 0.2 * v, { at, q: 3 }); } },
  helm: (s, t, f, l, v) => { s.tone(t, f, l, 0.16 * v, { to: f * 0.78, w: "reed", slow: 0.02 }); s.puff(t, f * 4, l * 0.7, 0.16 * v, { q: 2.5 }); s.clang(t, 900, 0.12, 0.1 * v); },
  moan: (s, t, f, l, v) => { s.tone(t, f * 1.1, l, 0.17 * v, { to: f * 0.8, w: "triangle", wob: f * 0.03, rate: 5, slow: l * 0.3 }); s.tone(t, f * 1.66, l, 0.07 * v, { to: f * 1.16, wob: f * 0.04, rate: 6, slow: l * 0.35 }); s.puff(t, f * 4, l, 0.07 * v, { q: 4, slow: l * 0.3 }); },
  wind: (s, t, f, l, v) => { s.puff(t, f * 0.6, l, 0.4 * v, { to: f * 2.2, q: 3, slow: l * 0.4 }); s.tone(t, f * 0.5, l, 0.05 * v, { to: f, slow: l * 0.4 }); },
  flutter: (s, t, f, l, v) => s.bits(t, 10, l, (at) => s.puff(at, any(1800, 4200), 0.03, 0.2 * v, { q: 1.2 })),
};

/* ---------- being hit with things ---------- */

// n is how hard, 0 to 8.
const STRUCK = {
  plain: (s, t, n) => { s.puff(t, 1500, 0.06, 0.4, { to: 400 }); },
  fire: (s, t, n) => { s.puff(t, 500, 0.34 + n * 0.02, 0.42, { to: 2600, slow: 0.03 }); s.bits(t, 7 + n, 0.36, (at) => s.puff(at, any(2500, 6000), 0.02, 0.2, { q: 3 })); },
  frost: (s, t, n) => { s.bits(t, 5 + n, 0.16, (at) => { const f = any(2100, 5200); s.tone(at, f, 0.2, 0.07, { w: "sine" }); }); s.puff(t, 5200, 0.12, 0.3, { q: 1.5 }); s.puff(t, 1900, 0.05, 0.3, { q: 4, at: 0.02 }); },
  storm: (s, t, n) => { for (let i = 0; i < 4; i += 1) s.tone(t, any(1400, 2600), 0.05, 0.13, { to: 180, w: "sawtooth", at: i * 0.035 }); s.puff(t, 6000, 0.2, 0.34, { to: 1500, wob: 1800, rate: 60 }); s.tone(t, 70, 0.3, 0.2, { w: "sawtooth", wob: 30, rate: 50, at: 0.03 }); },
  root: (s, t, n) => { s.bits(t, 5, 0.09, (at) => s.puff(at, any(500, 1500), 0.04, 0.4, { q: 5 })); s.puff(t, 3000, 0.2, 0.13, { q: 0.6, at: 0.05 }); },
  stone: (s, t, n) => { s.tone(t, 90, 0.32, 0.4, { to: 34 }); s.bits(t, 6 + n, 0.3, (at) => s.puff(at, any(260, 1300), 0.05, 0.3, { q: 2.5 })); },
  steel: (s, t, n) => { s.clang(t, any(520, 620), 0.42, 0.36); s.puff(t, 5200, 0.05, 0.36, { q: 2 }); },
  light: (s, t, n) => { s.tune(t, [79, 83, 86, 91], 0.018, 0.42, 0.1, "sine"); s.puff(t, 7400, 0.3, 0.16, { q: 0.8 }); },
  shadow: (s, t, n) => { s.tone(t, 420, 0.4, 0.2, { to: 58, w: "sawtooth", wob: 22, rate: 13 }); s.tone(t, 396, 0.4, 0.16, { to: 52, w: "square" }); s.puff(t, 900, 0.36, 0.24, { to: 140, q: 2 }); },
};

Object.assign(STRUCK, { crush: STRUCK.stone, pierce: STRUCK.steel, ice: STRUCK.frost, lightning: STRUCK.storm, dark: STRUCK.shadow, growth: STRUCK.root });

/* ---------- the list ---------- */

const NOISES = {
  /* fingers */
  tap: (s, t) => { s.tone(t, hz(84), 0.04, 0.05, { w: "soft", wet: 0 }); },
  pick: (s, t) => { s.puff(t, 3600, 0.025, 0.1, { q: 1.4 }); s.tone(t, hz(79), 0.05, 0.05, { w: "soft", wet: 0 }); },
  yes: (s, t) => s.tune(t, [76, 83, 88], 0.05, 0.16, 0.08),
  no: (s, t) => { s.tone(t, 150, 0.1, 0.16, { to: 110, w: "square" }); s.tone(t, 130, 0.12, 0.14, { to: 90, w: "square", at: 0.08 }); },
  talk: (s, t, n, who) => { const [w, m] = TALK[who] || ["soft", 66]; s.tone(t, hz(m + n), 0.05, w === "reed" ? 0.03 : 0.045, { w, wet: 0.3 }); },
  buy: (s, t) => { s.bits(t, 5, 0.16, (at) => s.clang(at, any(2300, 3100), 0.1, 0.1)); s.tune(t, [83, 88], 0.09, 0.3, 0.09, "square", 0.12); },
  coins: (s, t, n) => s.bits(t, clamp(3 + n, 3, 12), 0.08 * clamp(3 + n, 3, 9), (at, i) => { s.tone(at, hz(88 + (i % 4) * 2), 0.1, 0.055, { w: "square" }); s.clang(at, 2700, 0.05, 0.04); }),

  /* boots, floors, doors */
  step: (s, t, n, on) => {
    const [f, q, l, v, th] = FLOOR[on] || FLOOR.kingdom;
    s.foot = !s.foot;
    const k = s.foot ? 1 : 0.86;
    s.puff(t, f * k * any(0.92, 1.08), l, v, { q });
    if (th) s.tone(t, th * k, 0.05, v * 0.5, { to: th * 0.5 });
  },
  rustle: (s, t) => { s.bits(t, 7, 0.24, (at) => s.puff(at, any(3000, 6200), 0.06, 0.12, { q: 1 })); },
  splash: (s, t) => { s.puff(t, 1100, 0.3, 0.3, { to: 3000 }); s.bits(t, 6, 0.4, (at) => { const f = any(500, 1300); s.tone(at, f, 0.06, 0.1, { to: f * 1.8 }); }); },
  door: (s, t) => { s.bits(t, 11, 0.26, (at, i) => s.puff(at, 420 + i * 24, 0.03, 0.22, { q: 8 })); s.thump(t, 0.5, 120, 0.24, 0.3); s.clang(t, 700, 0.1, 0.1, { at: 0.3 }); },
  gateup: (s, t) => { s.duck(0.5, 0.5); s.bits(t, 12, 0.7, (at) => { s.clang(at, any(260, 340), 0.09, 0.2); s.puff(at, 700, 0.06, 0.26, { q: 3 }); }); s.tone(t, 60, 0.8, 0.3, { to: 80, w: "sawtooth", wob: 8, rate: 17, slow: 0.1 }); s.thump(t, 0.7, 110, 0.35, 0.78); },
  lever: (s, t) => { s.puff(t, 900, 0.05, 0.4, { q: 4 }); s.clang(t, 330, 0.2, 0.3, { at: 0.07 }); s.thump(t, 0.4, 130, 0.14, 0.07); },
  crumble: (s, t) => { s.bits(t, 10, 0.4, (at) => s.puff(at, any(240, 1400), 0.06, 0.3, { q: 2.4 })); s.tone(t, 110, 0.4, 0.3, { to: 40 }); },
  climb: (s, t) => { for (let i = 0; i < 5; i += 1) { s.puff(t, 700 + (i % 2) * 140, 0.05, 0.3, { q: 5, at: i * 0.13 }); s.tone(t, 190 + (i % 2) * 30, 0.06, 0.16, { to: 110, at: i * 0.13 }); } },
  chest: (s, t) => { s.clang(t, 900, 0.08, 0.16); s.bits(t + 0.08, 12, 0.24, (at, i) => s.puff(at, 500 + i * 40, 0.03, 0.2, { q: 9 })); s.thump(t, 0.3, 150, 0.12, 0.32); s.tune(t, [67, 71, 74, 79, 83, 86, 91], 0.055, 0.5, 0.075, "soft", 0.34); s.puff(t, 6000, 0.7, 0.07, { at: 0.36, slow: 0.2 }); },
  toss: (s, t) => s.puff(t, 700, 0.18, 0.2, { to: 2600, q: 2, slow: 0.05 }),
  land: (s, t) => { for (const [at, v] of [[0, 0.5], [0.09, 0.3], [0.15, 0.16], [0.19, 0.08]]) { s.puff(t, 2500, 0.025, v, { q: 6, at }); s.tone(t, 1450, 0.03, v * 0.3, { at }); } },

  /* lights */
  wick: (s, t) => { s.puff(t, 700, 0.32, 0.34, { to: 3400, q: 0.8, slow: 0.05 }); s.bits(t + 0.1, 6, 0.3, (at) => s.puff(at, any(3000, 6500), 0.016, 0.16, { q: 3 })); s.tune(t, [76, 83], 0.07, 0.34, 0.06, "sine", 0.1); },
  snuff: (s, t) => { s.puff(t, 4200, 0.26, 0.24, { to: 500, q: 0.8 }); s.tone(t, 300, 0.2, 0.06, { to: 120 }); },
  townlamp: (s, t) => { s.duck(0.3, 1.6); s.puff(t, 400, 0.9, 0.5, { to: 4200, q: 0.7, slow: 0.25 }); s.thump(t, 0.4, 90, 0.4, 0.5); s.tune(t, [55, 62, 67, 71, 74, 79, 83], 0.06, 1.8, 0.09, "soft", 0.5); s.tune(t, [91, 95, 98], 0.12, 1.2, 0.04, "sine", 0.95); },
  cheer: (s, t) => { for (let i = 0; i < 9; i += 1) { const f = any(260, 620); s.tone(t, f, any(0.3, 0.6), 0.045, { to: f * 1.35, w: "reed", at: any(0, 0.3), slow: 0.08 }); } s.bits(t + 0.1, 26, 1, (at) => s.puff(at, any(1000, 2200), 0.02, 0.15, { q: 1.4 })); },
  solved: (s, t) => { s.tune(t, [67, 72, 76, 79, 84, 88], 0.075, 0.4, 0.09); s.puff(t, 6400, 0.6, 0.07, { at: 0.3, slow: 0.2 }); },

  /* being about to be in trouble */
  spotted: (s, t) => { s.duck(0.15, 0.7); s.tone(t, hz(83), 0.09, 0.22, { w: "reed" }); s.tone(t, hz(89), 0.5, 0.22, { w: "reed", at: 0.09, wob: 14, rate: 11 }); s.tone(t, hz(82), 0.5, 0.13, { w: "square", at: 0.09 }); s.thump(t, 0.6, 130, 0.3, 0.09); },
  heard: (s, t) => { s.tone(t, 520, 0.1, 0.08, { to: 640, w: "reed" }); s.tone(t, 640, 0.18, 0.08, { to: 860, w: "reed", at: 0.12 }); },
  jump: (s, t) => { s.duck(0.3, 0.6); s.puff(t, 900, 0.14, 0.3, { to: 4600, slow: 0.05 }); s.tune(t, [72, 79, 84], 0.04, 0.2, 0.12, "square", 0.08); s.thump(t, 0.5, 170, 0.2, 0.1); },
  dark: (s, t) => { s.duck(0.2, 0.8); s.tone(t, 180, 0.7, 0.24, { to: 45, w: "sawtooth", wob: 9, rate: 9 }); s.puff(t, 1400, 0.7, 0.26, { to: 120, type: "lowpass" }); s.thump(t, 0.6, 100, 0.4); },
  out: (s, t) => { s.duck(0.05, 2); s.puff(t, 3400, 0.8, 0.3, { to: 200, q: 0.8 }); s.tune(t, [67, 63, 60, 55, 48], 0.22, 0.7, 0.12, "soft", 0.15); s.tone(t, 60, 1.4, 0.24, { to: 30, at: 0.9 }); },
  curse: (s, t) => { s.duck(0.15, 1.3); s.tone(t, 233, 1.1, 0.13, { to: 220, w: "reed", wob: 5, rate: 5, slow: 0.2 }); s.tone(t, 330, 1.1, 0.11, { to: 311, w: "reed", wob: 6, rate: 6, slow: 0.25 }); s.bits(t, 9, 1, (at) => s.puff(at, any(1500, 3600), 0.13, 0.08, { q: 7, slow: 0.05 })); s.thump(t, 0.5, 80, 0.5, 0.05); },
  humming: (s, t) => { s.tone(t, 116, 0.8, 0.07, { w: "reed", wob: 3, rate: 5, slow: 0.3 }); s.tone(t, 123, 0.8, 0.05, { w: "reed", slow: 0.3 }); },

  /* a fight */
  draw: (s, t, n) => { for (let i = 0; i < clamp(n, 1, 6); i += 1) s.puff(t, 2600 + i * 260, 0.045, 0.14, { to: 5200, q: 1.2, at: i * 0.055 }); },
  yourturn: (s, t) => { s.tone(t, hz(79), 0.5, 0.07, { w: "soft" }); s.tone(t, hz(86), 0.6, 0.06, { w: "soft", at: 0.09 }); },
  theirturn: (s, t) => { s.thump(t, 0.42, 105, 0.26); s.thump(t, 0.3, 95, 0.24, 0.16); },
  card: (s, t, n) => { s.puff(t, 1500, 0.09, 0.26, { to: 5200, q: 1 }); s.tone(t, hz(62 + n * 2), 0.1, 0.06, { w: "soft", at: 0.03 }); },
  swing: (s, t) => { s.puff(t, 500, 0.17, 0.42, { to: 3300, q: 1.8, slow: 0.08 }); },
  cast: (s, t, n) => { s.tune(t, [64, 68, 71, 76].map((m) => m + n), 0.03, 0.26, 0.05, "sine"); s.puff(t, 1800, 0.3, 0.15, { to: 6000, slow: 0.15 }); },
  hit: (s, t, n, type) => { (STRUCK[type] || STRUCK.plain)(s, t, n); s.thump(t, 0.34 + n * 0.05, 190 - n * 9, 0.13 + n * 0.018); },
  super: (s, t, n, type) => { s.duck(0.22, 0.45); (STRUCK[type] || STRUCK.plain)(s, t, 8); s.thump(t, 0.85, 150, 0.42); s.tone(t, 52, 0.55, 0.4, { to: 28 }); s.puff(t, 3200, 0.34, 0.5, { to: 200, type: "lowpass" }); s.tune(t, [79, 84, 91, 96], 0.045, 0.3, 0.08, "square", 0.06); },
  weak: (s, t) => { s.puff(t, 420, 0.07, 0.26, { type: "lowpass" }); s.tone(t, 170, 0.07, 0.14, { to: 130, w: "triangle" }); },
  blocked: (s, t) => { s.clang(t, any(760, 860), 0.24, 0.3); s.puff(t, 3800, 0.05, 0.34, { q: 3 }); s.thump(t, 0.26, 210, 0.09); },
  shelter: (s, t) => { s.tone(t, 260, 0.2, 0.12, { to: 390, w: "triangle" }); s.clang(t, 620, 0.2, 0.12, { at: 0.03 }); },
  ouch: (s, t, n) => { s.duck(0.35, 0.35); s.thump(t, 0.6 + n * 0.05, 150, 0.24); s.puff(t, 1000, 0.13 + n * 0.02, 0.44, { to: 180, type: "lowpass" }); s.tone(t, 420, 0.2, 0.13, { to: 170, w: "square" }); },
  ember: (s, t) => { s.puff(t, 600, 0.26, 0.26, { to: 2400, slow: 0.03 }); s.bits(t, 9, 0.34, (at) => s.puff(at, any(2500, 6500), 0.016, 0.2, { q: 3 })); },
  glass: (s, t) => { s.bits(t, 5, 0.18, (at) => s.tone(at, any(2400, 5200), 0.3, 0.06)); s.puff(t, 5600, 0.2, 0.1, { slow: 0.08 }); },
  zap: (s, t) => { for (let i = 0; i < 5; i += 1) s.tone(t, any(1200, 2600), 0.035, 0.11, { to: 240, w: "sawtooth", at: i * 0.03 }); s.puff(t, 5600, 0.16, 0.18, { wob: 2000, rate: 60 }); },
  heal: (s, t) => { s.tune(t, [67, 71, 74, 79, 83], 0.065, 0.5, 0.075, "sine"); s.puff(t, 5200, 0.5, 0.05, { slow: 0.2 }); },
  lit: (s, t) => s.tune(t, [79, 86, 91], 0.04, 0.24, 0.07, "soft"),
  place: (s, t) => { s.thump(t, 0.4, 170, 0.14); s.clang(t, 440, 0.4, 0.14, { at: 0.02 }); s.tune(t, [60, 67, 72], 0.05, 0.4, 0.06, "soft", 0.05); },
  join: (s, t) => { s.puff(t, 800, 0.2, 0.2, { to: 3600, slow: 0.08 }); s.tune(t, [67, 74, 79, 86], 0.055, 0.26, 0.09, "soft", 0.06); },
  fall: (s, t) => { s.tone(t, 620, 0.5, 0.14, { to: 70, w: "square" }); s.puff(t, 1600, 0.55, 0.26, { to: 160, at: 0.05 }); s.thump(t, 0.5, 120, 0.26, 0.34); },
  bigfall: (s, t) => { s.duck(0.05, 2.2); for (let i = 0; i < 5; i += 1) s.thump(t, 0.7 - i * 0.06, 130 - i * 12, 0.4, i * 0.19); s.puff(t, 3000, 1.8, 0.5, { to: 90, type: "lowpass" }); s.tone(t, 180, 1.6, 0.22, { to: 26, w: "sawtooth", wob: 18, rate: 8 }); s.tune(t, [72, 76, 79, 84, 88, 91], 0.09, 0.9, 0.08, "soft", 1.05); },
  rage: (s, t) => { s.duck(0.1, 1.2); s.tone(t, 55, 1.3, 0.4, { to: 82, w: "sawtooth", wob: 12, rate: 21, slow: 0.2 }); s.puff(t, 260, 1.2, 0.4, { to: 1700, slow: 0.7 }); s.thump(t, 0.9, 140, 0.5, 1); },
  gather: (s, t) => { s.duck(0.25, 1.1); s.tone(t, 70, 1.3, 0.2, { to: 420, w: "sawtooth", slow: 1, wob: 14, rate: 13 }); s.puff(t, 200, 1.3, 0.3, { to: 5200, slow: 1.1 }); s.bits(t, 12, 1.2, (at, i) => s.tone(at, 300 + i * 90, 0.09, 0.05, { w: "square" })); },
  fizzle: (s, t) => { s.tone(t, 500, 0.6, 0.14, { to: 90, w: "square", wob: 30, rate: 9 }); s.puff(t, 3000, 0.5, 0.2, { to: 300 }); },
  ult: (s, t, n, id) => { s.duck(0.02, 1.9); s.thump(t, 1, 170, 0.7); s.tone(t, 48, 1.7, 0.6, { to: 24 }); s.puff(t, 4600, 1.5, 0.6, { to: 110, type: "lowpass" }); (ULT[id] || ULT.umber)(s, t); },
  won: (s, t) => { s.tune(t, [60, 64, 67, 72, 76, 79, 84, 88, 91, 96], 0.07, 1.1, 0.08); s.puff(t, 500, 1.6, 0.2, { to: 7000, slow: 0.9 }); s.thump(t, 0.5, 100, 0.5, 0.7); },
  prize: (s, t) => { s.tune(t, [72, 76, 79, 84], 0.07, 0.3, 0.09, "soft"); s.tune(t, [84, 88, 91], 0, 0.8, 0.05, "sine", 0.3); },
  anvil: (s, t) => { for (const at of [0, 0.26, 0.4]) { s.clang(t, 1180, 0.5, 0.26, { at }); s.puff(t, 5600, 0.04, 0.3, { q: 3, at }); } s.tune(t, [79, 86], 0.06, 0.4, 0.07, "sine", 0.5); },
  snip: (s, t) => { for (const at of [0, 0.13]) { s.puff(t, 6200, 0.05, 0.3, { q: 5, at }); s.clang(t, 2600, 0.06, 0.12, { at }); } },
  bird: (s, t) => { for (let i = 0; i < 4; i += 1) { const f = 2200 + i * 210; s.tone(t, f, 0.08, 0.06, { to: f * 1.35, at: i * 0.11 }); } s.bits(t, 6, 0.5, (at) => s.puff(at, 2400, 0.04, 0.1)); },

  /* the new fights */
  flip: (s, t, r) => { s.puff(t, 1700, 0.07, 0.26, { to: 4600, q: 1.1 }); if (r >= 2) s.tune(t, [76, 83], 0.05, 0.3, 0.06, "soft", 0.05); if (r === 3) { s.duck(0.4, 0.7); s.tune(t, [72, 76, 79, 84, 88], 0.05, 0.7, 0.09, "soft", 0.04); s.puff(t, 6200, 0.7, 0.07, { slow: 0.3 }); } if (r === 4) { s.duck(0.1, 1.4); s.thump(t, 0.8, 120, 0.5); s.tune(t, [48, 55, 60, 67, 72, 76, 79, 84], 0.05, 1.5, 0.1, "reed"); s.clang(t, 520, 1.4, 0.2, { at: 0.05 }); } if (r === 5) { s.duck(0.05, 2); s.thump(t, 0.9, 150, 0.5); s.tune(t, [60, 64, 67, 71, 74, 79, 83, 86, 91, 95], 0.055, 1.6, 0.1, "soft"); s.tune(t, [96, 91, 98, 103], 0.12, 0.9, 0.05, "sine", 0.6); } },
  hum: (s, t, r) => { const l = r === 5 ? 1.1 : r === 4 ? 0.76 : 0.42; s.duck(0.4, l); s.tone(t, 110, l, 0.12, { to: r >= 4 ? 440 : 260, w: "sawtooth", slow: l * 0.8, wob: 6, rate: 18 }); s.puff(t, 500, l, 0.18, { to: 4600, slow: l * 0.85 }); s.bits(t, Math.round(l * 18), l, (at, i) => s.tone(at, 700 + i * 110, 0.05, 0.03, { w: "sine" })); },
  take: (s, t, r) => { s.puff(t, 3600, 0.16, 0.26, { to: 900 }); s.tune(t, r >= 4 ? [60, 67, 72, 76, 79, 84, 91] : r === 3 ? [67, 72, 76, 84] : [72, 79], 0.06, 0.7, 0.09, "soft", 0.05); if (r >= 4) s.thump(t, 0.6, 100, 0.4, 0.42); },
  cornerstone: (s, t) => { s.duck(0.05, 1.6); s.thump(t, 0.9, 110, 0.6); s.tune(t, [43, 55, 59, 62, 67, 71, 74], 0.05, 1.5, 0.11, "reed"); s.clang(t, 430, 1.6, 0.24, { at: 0.1 }); },
  power: (s, t) => { s.tone(t, 150, 0.32, 0.18, { to: 420, w: "sawtooth", slow: 0.1 }); s.thump(t, 0.4, 130, 0.16, 0.08); },
  clang: (s, t) => { s.duck(0.3, 0.4); s.clang(t, 980, 0.7, 0.5); s.clang(t, 1460, 0.4, 0.24, { at: 0.012 }); s.puff(t, 5200, 0.05, 0.5, { q: 2 }); s.thump(t, 0.5, 230, 0.12); },
  split: (s, t) => { s.tone(t, 220, 0.2, 0.3, { to: 90, w: "triangle" }); s.puff(t, 900, 0.16, 0.36, { to: 260, type: "lowpass" }); for (const at of [0.16, 0.26]) s.tone(t, 330, 0.16, 0.26, { to: 620, w: "sine", at }); },
  trapset: (s, t) => { s.bits(t, 5, 0.26, (at) => s.puff(at, 1900, 0.02, 0.24, { q: 8 })); s.tone(t, 300, 0.05, 0.16, { w: "square", at: 0.28 }); },
  trap: (s, t) => { s.puff(t, 3600, 0.03, 0.6, { q: 4 }); s.clang(t, 720, 0.24, 0.4); s.thump(t, 0.6, 180, 0.2, 0.01); s.bits(t, 6, 0.18, (at) => s.puff(at, any(700, 1800), 0.03, 0.24, { q: 4 })); },
  deposit: (s, t) => { s.puff(t, 4600, 0.18, 0.3, { to: 900 }); s.clang(t, 1900, 0.2, 0.18, { at: 0.16 }); s.tone(t, 392, 0.14, 0.14, { w: "square", at: 0.2, to: 294 }); s.tone(t, 294, 0.24, 0.14, { w: "square", at: 0.34, to: 220 }); },
  giveback: (s, t) => { s.puff(t, 900, 0.18, 0.28, { to: 4600 }); s.tune(t, [67, 72, 79], 0.06, 0.3, 0.1, "soft", 0.05); },
  swallow: (s, t) => { s.tone(t, 420, 0.24, 0.26, { to: 90, w: "sine" }); s.tone(t, 130, 0.16, 0.3, { to: 60, w: "triangle", at: 0.22 }); s.puff(t, 2200, 0.24, 0.2, { to: 240 }); },
  water: (s, t, n) => { s.puff(t, 300 + n * 90, 0.6, 0.16 + n * 0.05, { to: 1200 + n * 260, slow: 0.25 }); s.bits(t, 3 + n, 0.5, (at) => { const f = any(260, 640); s.tone(at, f, 0.09, 0.09, { to: f * 1.9 }); }); },
  smoke: (s, t) => { s.puff(t, 700, 0.7, 0.34, { to: 2600, slow: 0.2, q: 0.6 }); for (const at of [0.3, 0.44]) s.puff(t, 480, 0.09, 0.4, { at, q: 2 }); },
  torch: (s, t) => { s.duck(0.3, 0.8); s.puff(t, 380, 0.7, 0.5, { to: 3600, q: 0.7, slow: 0.08 }); s.bits(t + 0.1, 14, 0.7, (at) => s.puff(at, any(2400, 6500), 0.016, 0.22, { q: 3 })); s.tune(t, [64, 71, 76, 83], 0.05, 0.8, 0.08, "soft", 0.06); },
  snore: (s, t) => { s.puff(t, 260, 0.5, 0.2, { to: 420, slow: 0.3, wob: 90, rate: 22 }); s.tone(t, 900, 0.3, 0.05, { to: 1300, at: 0.55, slow: 0.1 }); },
  wake: (s, t) => { s.duck(0.2, 0.7); s.bits(t, 12, 0.4, (at) => s.puff(at, any(240, 900), 0.06, 0.34, { q: 2 })); s.thump(t, 0.8, 120, 0.4, 0.2); },
  grows: (s, t) => { s.bits(t, 14, 0.42, (at, i) => s.puff(at, 460 + i * 60, 0.03, 0.22, { q: 7 })); s.tone(t, 120, 0.42, 0.12, { to: 220, w: "sawtooth", slow: 0.2 }); },
  tie: (s, t) => { s.bits(t, 9, 0.24, (at) => s.puff(at, any(900, 1800), 0.03, 0.26, { q: 5 })); s.tone(t, 240, 0.12, 0.16, { to: 150, w: "triangle", at: 0.22 }); },
  cleanse: (s, t) => { s.duck(0.3, 0.9); s.tune(t, [76, 79, 83, 88, 91, 95], 0.07, 0.9, 0.08, "sine"); s.puff(t, 4200, 0.9, 0.12, { to: 7000, slow: 0.4 }); },
  caught: (s, t) => { s.duck(0.05, 2); s.tune(t, [55, 62, 67, 71, 74, 79], 0.1, 1.6, 0.1, "soft"); s.puff(t, 700, 1.1, 0.2, { to: 5200, slow: 0.6 }); },
  bargain: (s, t) => { s.duck(0.03, 2.4); s.tone(t, 98, 1.8, 0.2, { to: 92, w: "reed", wob: 4, rate: 5, slow: 0.3 }); s.tone(t, 139, 1.8, 0.14, { to: 131, w: "reed", wob: 5, rate: 6, slow: 0.4 }); s.tune(t, [83, 82, 77, 76], 0.24, 0.6, 0.05, "sine", 0.3); s.thump(t, 0.7, 90, 0.6, 1.2); },

  /* the air, now and then */
  // Things on the map you brush past, knock or poke. Small, soft, and a bit
  // different every time. Do one over and over and it gets quieter still.
  brush: (s, t) => s.bits(t, 4, 0.13, (at) => s.puff(at, any(2600, 5200), 0.05, 0.05, { q: 1 })),
  leaves: (s, t) => { s.bits(t, 9, any(0.26, 0.38), (at) => s.puff(at, any(1900, 4800), 0.07, 0.075, { q: 1.2 })); s.puff(t, any(300, 420), 0.09, 0.09, { q: 3 }); },
  knock: (s, t) => { const f = any(190, 290); for (const [at, v] of Math.random() < 0.4 ? [[0, 1], [any(0.1, 0.14), 0.5]] : [[0, 1]]) { s.tone(t, f, 0.09, 0.15 * v, { to: f * 0.7, at, w: "triangle" }); s.puff(t, f * 4.2, 0.035, 0.2 * v, { q: 5, at }); } },
  woodbreak: (s, t) => { s.puff(t, 1300, 0.07, 0.26, { to: 500, q: 1.4 }); s.bits(t, 6, 0.26, (at) => { const f = any(240, 620); s.tone(at, f, 0.06, 0.06, { to: f * 0.7, w: "triangle" }); s.puff(at, f * 4, 0.04, 0.12, { q: 5 }); }); },
  plop: (s, t) => { const f = any(260, 420); s.tone(t, f, 0.09, 0.13, { to: f * 2.4 }); s.puff(t, 1500, 0.14, 0.06, { to: 2800, at: 0.03 }); s.tone(t, f * 1.7, 0.06, 0.04, { to: f * 3, at: any(0.1, 0.16) }); },
  wade: (s, t) => { s.puff(t, any(700, 1000), 0.2, 0.09, { to: any(1700, 2400), slow: 0.05 }); s.bits(t, 2, 0.16, (at) => { const f = any(500, 1000); s.tone(at, f, 0.05, 0.03, { to: f * 1.7 }); }); },
  wings: (s, t) => { const n = Math.round(any(6, 9)); for (let i = 0; i < n; i += 1) s.puff(t, 1100 - i * 40, 0.05, 0.13 * (1 - i / (n + 2)), { to: 600, q: 1, at: i * any(0.052, 0.062), slow: 0.02 }); if (Math.random() < 0.5) s.tone(t, any(2300, 3000), 0.06, 0.03, { to: 3500 }); },
  pot: (s, t) => { const f = any(520, 700); s.tone(t, f, 0.16, 0.1, { to: f * 0.96, w: "triangle" }); s.tone(t, f * 2.6, 0.07, 0.035); s.puff(t, 2300, 0.02, 0.1, { q: 4 }); s.tone(t, f * 1.03, 0.1, 0.045, { w: "triangle", at: 0.12 }); },
  potbreak: (s, t) => { s.puff(t, 2600, 0.08, 0.24, { to: 900 }); s.bits(t, 7, 0.24, (at) => { const f = any(900, 2300); s.tone(at, f, 0.07, 0.045, { w: "triangle" }); s.puff(at, f * 1.6, 0.03, 0.08, { q: 5 }); }); },
  ding: (s, t) => { const f = hz([84, 86, 88, 91][Math.floor(Math.random() * 4)]); s.tone(t, f, 0.8, 0.055); s.tone(t, f * 2.76, 0.3, 0.018); s.tone(t, f, 0.5, 0.02, { at: any(0.16, 0.22) }); },
  scuff: (s, t) => s.puff(t, any(1700, 2500), any(0.08, 0.13), 0.075, { to: any(900, 1300), q: 0.8, slow: 0.02 }),
  stonetap: (s, t) => { const f = any(700, 950); s.puff(t, f * 2, 0.03, 0.18, { q: 6 }); s.tone(t, f, 0.045, 0.05, { to: f * 0.8, w: "triangle" }); s.puff(t, f * 1.6, 0.025, 0.07, { q: 6, at: any(0.07, 0.11) }); },
  boards: (s, t) => { const f = any(120, 170); s.tone(t, f, 0.07, 0.11, { to: f * 0.75, w: "triangle" }); s.puff(t, f * 5, 0.03, 0.08, { q: 4 }); if (Math.random() < 0.2) s.bits(t + 0.05, 5, 0.14, (at, i) => s.puff(at, 520 + i * 20, 0.02, 0.05, { q: 8 })); },
  boing: (s, t) => { const f = any(150, 200); s.tone(t, f, 0.26, 0.12, { to: f * 2.1, w: "sine", wob: 16, rate: 15 }); s.puff(t, 480, 0.05, 0.07, { type: "lowpass" }); },
  page: (s, t) => { s.puff(t, 2100, 0.12, 0.085, { to: 4700, q: 1, slow: 0.05 }); s.puff(t, 4200, 0.05, 0.05, { at: 0.11 }); },
  shells: (s, t) => s.bits(t, 4, 0.18, (at) => { const f = any(1900, 3100); s.tone(at, f, 0.09, 0.03, { w: "triangle" }); s.puff(at, f, 0.02, 0.05, { q: 6 }); }),
  cloth: (s, t) => { s.puff(t, 700, 0.16, 0.1, { to: 1500, q: 0.9, slow: 0.06 }); s.puff(t, 1100, 0.1, 0.05, { to: 600, at: 0.14, slow: 0.03 }); },

  chirp: (s, t) => { for (let i = 0; i < 3; i += 1) s.tone(t, 2900 + (i % 2) * 500, 0.06, 0.018, { to: 3600, at: i * 0.1 }); },
  hammer: (s, t) => { for (const at of [0, 0.5, 1]) s.clang(t, 1400, 0.3, 0.025, { at }); },
  grit: (s, t) => s.puff(t, 2600, 1.6, 0.05, { to: 4000, slow: 0.8 }),
  gulls: (s, t) => { for (let i = 0; i < 3; i += 1) s.tone(t, 1500, 0.26, 0.022, { to: 1000, w: "reed", at: i * 0.3, slow: 0.05 }); },
  bellbuoy: (s, t) => { s.clang(t, 410, 1.6, 0.05); s.clang(t, 410, 1.6, 0.03, { at: 1.1 }); },
  owl: (s, t) => { for (const [at, l] of [[0, 0.24], [0.4, 0.16], [0.6, 0.5]]) s.tone(t, 330, l, 0.05, { to: 300, at, slow: 0.06 }); },
  crick: (s, t) => s.bits(t, 12, 0.7, (at) => s.tone(at, 4300, 0.02, 0.012, { w: "square" })),
  mutter: (s, t) => s.bits(t, 8, 1.2, (at) => { const f = any(110, 190); s.tone(at, f, 0.11, 0.03, { to: f * any(0.8, 1.2), w: "reed", slow: 0.03 }); }),
  crow: (s, t) => { for (const at of [0, 0.34]) { s.tone(t, 620, 0.2, 0.022, { to: 470, w: "sawtooth", at, wob: 60, rate: 40 }); } },
  tick: (s, t) => { for (let i = 0; i < 4; i += 1) s.puff(t, i % 2 ? 2100 : 2600, 0.02, 0.05, { q: 9, at: i * 0.5 }); },
  farsteps: (s, t) => { for (let i = 0; i < 5; i += 1) s.thump(t, 0.05, 130 + (i % 2) * 20, 0.09, i * 0.36); },
  drip: (s, t) => { const f = any(900, 1700); s.tone(t, f, 0.07, 0.08, { to: f * 1.7 }); s.tone(t, f * 0.8, 0.06, 0.03, { to: f * 1.3, at: 0.16 }); },
  creaky: (s, t) => s.bits(t, 14, 0.9, (at, i) => s.puff(at, 420 + i * 12, 0.03, 0.05, { q: 9 })),
};

// The five enormous things.
const ULT = {
  landlord: (s, t) => { s.bits(t, 22, 1.1, (at) => s.clang(at, any(1700, 3200), 0.14, 0.12)); s.clang(t, 760, 1.2, 0.36, { at: 0.02 }); s.puff(t, 700, 1.2, 0.4, { to: 2600, slow: 0.3, at: 0.3 }); },
  tangle: (s, t) => { s.bits(t, 30, 1.2, (at) => s.puff(at, any(280, 1300), 0.06, 0.4, { q: 6 })); s.tone(t, 62, 1.4, 0.34, { to: 130, w: "sawtooth", wob: 14, rate: 15, slow: 0.4 }); },
  captain: (s, t) => { s.bits(t, 9, 0.5, (at) => s.puff(at, 1900, 0.04, 0.34, { q: 1 })); for (const at of [0.1, 0.3, 0.46, 0.7]) s.clang(t, any(480, 640), 0.8, 0.4, { at }); },
  undertow: (s, t) => { s.puff(t, 260, 1.8, 0.8, { to: 2400, slow: 0.6 }); s.puff(t, 3200, 1.4, 0.4, { to: 300, at: 0.6 }); s.bits(t, 16, 1.6, (at) => { const f = any(200, 700); s.tone(at, f, 0.12, 0.13, { to: f * 2 }); }); },
  umber: (s, t) => { s.puff(t, 300, 1.6, 0.8, { to: 3600, slow: 0.4 }); s.tone(t, 110, 1.6, 0.3, { to: 41, w: "sawtooth", wob: 26, rate: 23 }); s.bits(t, 30, 1.5, (at) => s.puff(at, any(2400, 6500), 0.02, 0.26, { q: 3 })); },
};
export { NOISES, VOICE, THROAT };
