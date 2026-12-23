/*
  The Long Road to Dawnspire: how the music's written down.

  tunes.js says what's played. This turns it into notes: it reads the
  shorthand, and it knows what the players know. A strummer finds the
  nearest way to hold the next chord. A bass player walks to it. A second
  fiddle fills in while the tune's holding a long note, and gets out of
  the way when it isn't.
*/

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const SIGN = { "#": 1, b: -1 };
const mod = (n, m = 12) => ((n % m) + m) % m;
export const pitch = (name) => {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`no such note: ${name}`);
  return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (SIGN[m[2]] || 0);
};

/* ---------- a line, written out ---------- */

// "f#5/3 e/1 d/2 -/2": note, octave, length in sixteenths. The octave
// carries on until it's changed, "-" is a rest, and ' makes a note short.
export function line(text, up = 0, bar = 0) {
  let step = 0;
  let octave = "5";
  const notes = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === "|") { if (bar && step % bar) throw new Error(`a bar is ${step % bar} long before step ${step}: ${text.slice(0, 60)}`); continue; }
    const m = /^(-|[a-g][#b]?)(\d?)\/(\d+)('?)$/.exec(token);
    if (!m) throw new Error(`can't read ${token}`);
    const len = Number(m[3]);
    if (m[1] !== "-") { if (m[2]) octave = m[2]; notes.push({ step, len, midi: pitch(m[1] + octave) + up, short: !!m[4] }); }
    step += len;
  }
  return { notes, steps: step };
}

/* ---------- chords ---------- */

const KINDS = {
  "": [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 9: [0, 4, 7, 10, 2], m9: [0, 3, 7, 10, 2], maj9: [0, 4, 7, 11, 2],
  add9: [0, 4, 7, 2], madd9: [0, 3, 7, 2], sus2: [0, 2, 7], sus4: [0, 5, 7], "7sus4": [0, 5, 7, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug: [0, 4, 8], "7b9": [0, 4, 7, 10, 1],
};
const rootOf = (s) => mod(SEMI[s[0].toLowerCase()] + (SIGN[s[1]] || 0));
const book = new Map();
export function chord(name, up = 0) {
  const key = `${name}^${up}`;
  if (!book.has(key)) {
    const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name);
    if (!m || !KINDS[m[2]]) throw new Error(`no such chord: ${name}`);
    const root = mod(rootOf(m[1]) + up);
    const tones = KINDS[m[2]].map((i) => mod(root + i));
    book.set(key, { name: key, root, tones, fifth: mod(root + KINDS[m[2]].find((i) => i > 5 && i < 9)), color: KINDS[m[2]].filter((i) => i !== 0 && i !== 7).map((i) => mod(root + i)), bass: m[3] ? mod(rootOf(m[3]) + up) : root });
  }
  return book.get(key);
}

// The scale as it stands over this chord: its own notes, bent to fit.
function scaleOver(c, scale) {
  const bent = scale.filter((pc) => c.tones.includes(pc) || !c.tones.some((t) => !scale.includes(t) && (mod(t - pc) === 1 || mod(pc - t) === 1)));
  return [...new Set([...bent, ...c.tones])];
}
const walk = (from, dir, set) => { let m = from + dir; while (!set.includes(mod(m))) m += dir; return m; };

/* ---------- hands ---------- */

// Ways to hold each chord in turn, moving as little as possible, keeping
// the notes that give it its colour, and staying off the tune's toes.
function grips(room, lo, hi, n) {
  let last = null;
  const mid = (lo + hi) / 2;
  return room.spans.map(({ step, len, c }) => {
    const free = [];
    for (let m = lo; m <= hi; m += 1) if (c.tones.includes(mod(m))) free.push(m);
    const held = room.lead.filter((l) => l.len >= 3 && l.step < step + len && l.step + l.len > step);
    const rub = new Map(free.map((m) => [m, held.reduce((s, l) => { const d = Math.abs(l.midi - m); return s + (d === 1 || d === 13 ? 1.6 : d === 11 ? 0.6 : d === 0 ? 0.3 : 0) * Math.min(4, l.len / 3); }, 0)]));
    let best = null;
    const lush = c.tones.includes(mod(c.root - 1));
    const muddy = (m) => (m < 57 && lush && mod(m) === mod(c.root - 1) ? 5 : 0);
    const pick = (from, hand, cost) => {
      if (best && cost >= best.cost) return;
      if (hand.length === n) {
        const has = new Set(hand.map((m) => mod(m)));
        let sum = cost;
        for (const t of c.color) if (!has.has(t)) sum += 5;
        if (!has.has(c.fifth)) sum += 1;
        // The bass has the root. In a chord with its neighbour in it, the
        // rest of the band leave it alone, or it grates.
        if (lush) sum += has.has(c.root) ? 2.5 : 0;
        else if (!has.has(c.root)) sum += 1.5;
        for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) if (hand[j] - hand[i] === 13) sum += 5;
        sum += Math.abs(hand.reduce((a, b) => a + b, 0) / n - mid) * 0.35;
        if (last) sum += hand.reduce((a, m, i) => a + Math.abs(m - last[i]), 0) * 0.55;
        if (!best || sum < best.cost) best = { cost: sum, hand };
        return;
      }
      for (let i = from; i < free.length; i += 1) {
        const gap = hand.length ? free[i] - hand[hand.length - 1] : 5;
        if (gap > 12) break;
        pick(i + 1, [...hand, free[i]], cost + rub.get(free[i]) + muddy(free[i]) + (gap === 1 ? 6 : gap === 2 ? 1.2 : gap > 9 ? 1 : 0));
      }
    };
    pick(0, [], 0);
    last = best ? best.hand : free.slice(0, n);
    return { step, len, hand: last };
  });
}

const spread = (bars, own, total) => Array.from({ length: total }, (_, i) => own[i + 1] || own[i - total] || bars[i % bars.length]);
const tokens = (text) => text.trim().split(/\s+/).filter((t) => t !== "|").map((t) => { const [who, len] = t.split("/"); return { who, len: parseFloat(len), short: len.endsWith("'") }; });

// Strumming and picking. 0 to 3 are the strings, low to high, 4 to 7 the
// same an octave up; c is all of them, u the top two, l the bottom two.
// Give it a few bars to go round, and any that are different: { 8: "..." }
// is the eighth bar, { -1: "..." } the last.
export const play = (bars, own = {}, { lo = 52, hi = 69, n = 4 } = {}) => (room) => {
  const held = grips(room, lo, hi, n);
  const grip = (step) => held.find((h) => step >= h.step && step < h.step + h.len).hand;
  const notes = [];
  spread([].concat(bars), own, room.bars).forEach((text, b) => {
    let step = b * room.bar;
    for (const { who, len, short } of tokens(text)) {
      if (who !== "-") {
        const h = grip(step);
        const which = who === "c" ? h : who === "u" ? h.slice(-2) : who === "l" ? h.slice(0, 2) : who.split("+").map((i) => h[i % n] + 12 * Math.floor(i / n));
        for (const midi of which) notes.push({ step, len, midi, short });
      }
      step += len;
    }
    if (step !== (b + 1) * room.bar) throw new Error(`a pattern is ${step - b * room.bar} long: ${text}`);
  });
  return { notes, steps: room.steps };
};

// Holding on. Each player keeps their note for as long as it still fits.
export const pad = (lo = 55, hi = 74, n = 3) => (room) => {
  const held = grips(room, lo, hi, n);
  const notes = [];
  for (let v = 0; v < n; v += 1) {
    let now = null;
    for (const { step, len, hand } of held) {
      if (now && now.midi === hand[v] && now.len < room.bar * 2) now.len += len;
      else { now = { step, len, midi: hand[v] }; notes.push(now); }
    }
  }
  return { notes, steps: room.steps };
};

// The bass. R is the chord's lowest note, V its fifth, O the octave, T the
// third, and w is the step that leads to wherever it's going next.
export const bass = (bars, own = {}, { lo = 33, hi = 47, calm = false } = {}) => (room) => {
  let at = (lo + hi) / 2 - 1;
  const floor = room.spans.map(({ step, len, c }) => {
    let m = lo;
    for (let k = lo; k <= hi; k += 1) if (mod(k) === c.bass && (mod(m) !== c.bass || Math.abs(k - at) < Math.abs(m - at))) m = k;
    at = m;
    return { step, len, c, m };
  });
  const notes = [];
  const near = (pc, m) => { let up = m + mod(pc - m); if (up > hi + 5) up -= 12; return up; };
  spread([].concat(bars), own, room.bars).forEach((text, b) => {
    let step = b * room.bar;
    for (const { who, len, short } of tokens(text)) {
      if (who !== "-") {
        const i = floor.findIndex((f) => step >= f.step && step < f.step + f.len);
        const { c, m } = floor[i];
        let midi = m;
        if (who === "V") midi = calm && mod(c.fifth - c.root) !== 7 ? near(c.color[0], m) : near(c.fifth, m);
        else if (who === "O") midi = m + 12;
        else if (who === "T") midi = near(c.color[0] ?? c.fifth, m);
        else if (who === "w") {
          const to = floor[i + 1] ? floor[i + 1].m : near(room.after.bass, m - 6);
          const set = scaleOver(c, room.scale);
          midi = to === m ? near(c.fifth, m) : walk(to, to > m ? -1 : 1, set);
          if (midi === m && Math.abs(to - m) > 1) midi = to + (to > m ? -1 : 1);
          // Nothing that creeps up by half a step, if it's meant to be calm.
          if (calm && Math.abs(to - midi) === 1 && to !== m) midi = m;
          // Not next door to whatever the tune's holding.
          const rubs = (p) => room.lead.some((l) => l.step < step + len && l.step + l.len > step && [1, 11].includes(mod(l.midi - p)));
          if (rubs(midi)) midi = [near(c.fifth, m), m].find((p) => !rubs(p)) ?? m;
        }
        notes.push({ step, len, midi, short });
      }
      step += len;
    }
    if (step !== (b + 1) * room.bar) throw new Error(`a bass bar is ${step - b * room.bar} long: ${text}`);
  });
  return { notes, steps: room.steps };
};

// A second voice close under the tune (or over it, with a gap below 0).
export const under = (gap = 3, { least = 1, rests = 0 } = {}) => (room) => ({
  steps: room.steps,
  notes: room.lead.filter((l) => l.len >= least && l.step >= rests * room.bar).map((l) => {
    const c = room.at(l.step);
    const set = l.len >= 3 || l.step % 4 === 0 ? c.tones : scaleOver(c, room.scale);
    const dir = gap > 0 ? -1 : 1;
    let midi = l.midi - gap;
    while (!set.includes(mod(midi))) midi += dir;
    return { ...l, midi, lead: undefined };
  }),
});

// Whatever the tune does, somewhere else. Nobody's sent up where it whistles.
export const same = (up = 0) => (room) => {
  const by = up > 0 && Math.max(...room.lead.map((l) => l.midi + up)) > 94 ? up - 12 : up;
  return { steps: room.steps, notes: room.lead.map((l) => ({ ...l, midi: l.midi + by })) };
};

// A slow line of its own through the thirds and sevenths.
export const thread = (lo, hi) => (room) => {
  let at = (lo + hi) / 2;
  const line2 = room.spans.map(({ step, len, c }) => {
    let best = null;
    for (let m = lo; m <= hi; m += 1) {
      if (!c.tones.includes(mod(m))) continue;
      const over = room.lead.filter((l) => l.step < step + len && l.step + l.len > step && l.len >= 3);
      const cost = Math.abs(m - at) + (c.color.includes(mod(m)) ? 0 : 3) + (m === at ? 1.5 : 0) + (m < 57 && mod(m - c.bass) === 11 ? 9 : 0) + over.reduce((s, l) => s + ([1, 11, 13].includes(Math.abs(l.midi - m)) ? 4 : mod(l.midi - m) === 0 ? 2 : 0), 0);
      if (!best || cost < best.cost) best = { cost, m };
    }
    at = best.m;
    return { step, len, midi: at, c };
  });
  const notes = [];
  line2.forEach((n, i) => {
    const next = line2[i + 1];
    const gap = next ? next.midi - n.midi : 0;
    if (n.len >= 8 && Math.abs(gap) >= 3) {
      notes.push({ step: n.step, len: n.len - 2, midi: n.midi }, { step: n.step + n.len - 2, len: 2, midi: walk(next.midi, gap > 0 ? -1 : 1, scaleOver(n.c, room.scale)) });
    } else notes.push({ step: n.step, len: n.len, midi: n.midi });
  });
  return { notes, steps: room.steps };
};

// Answering back. When the tune stops on a long note, a little run that
// steps up or down to the next one.
export const answer = (lo, hi, { least = 6, most = 4, by = 2, hold = 4 } = {}) => (room) => {
  const { lead } = room;
  const notes = [];
  let dir = 1;
  lead.forEach((l, i) => {
    const end = i + 1 < lead.length ? lead[i + 1].step : room.steps;
    const free = end - l.step;
    if (free < least) return;
    const k = Math.min(most, Math.floor((free - by) / by));
    if (k < 2) return;
    const c = end < room.steps ? room.at(end) : room.after;
    const here = scaleOver(room.at(Math.min(end - 1, l.step + free - 1)), room.scale);
    let to = null;
    for (let m = lo; m <= hi; m += 1) if (c.tones.includes(mod(m)) && (to === null || Math.abs(m - (lo + hi) / 2 - dir * 2) < Math.abs(to - (lo + hi) / 2 - dir * 2))) to = m;
    const run = [];
    let m = to;
    for (let j = 0; j < k; j += 1) { m = walk(m, -dir, here); run.unshift(m); }
    run.forEach((midi, j) => notes.push({ step: end - (k - j) * by, len: by, midi }));
    if (end < room.steps) notes.push({ step: end, len: hold, midi: to });
    dir = -dir;
  });
  // Nobody can play two notes at once here.
  notes.sort((a, b) => a.step - b.step);
  const clean = notes.filter((n, i) => !notes.some((o, j) => j > i && o.step === n.step));
  clean.forEach((n, i) => { const nx = clean[i + 1]; if (nx && n.step + n.len > nx.step) n.len = nx.step - n.step; });
  return { notes: clean, steps: room.steps };
};

// Drums: a letter to a sixteenth, a few rows at once. The letters are in
// band.js. Bars can be swapped the same way as for strumming.
const WEIGHT = { k: 9, K: 6, b: 10, q: 7, Q: 6, d: 7, e: 4, s: 4, n: 6, r: 3, t: 4, h: 2, o: 3, c: 5, j: 3, w: 4, x: 3, X: 2, y: 3, z: 6 };
export const beat = (rows, own = {}) => (room) => {
  const notes = [];
  const strip = [].concat(rows).map((r) => r.replace(/[\s|]/g, ""));
  for (let b = 0; b < room.bars; b += 1) {
    const mine = own[b + 1] || own[b - room.bars];
    const use = mine ? [].concat(mine).map((r) => r.replace(/[\s|]/g, "")) : strip;
    for (const r of use) for (let i = 0; i < room.bar; i += 1) {
      const hit = r[(mine ? i : b * room.bar + i) % r.length];
      if (WEIGHT[hit]) notes.push({ step: b * room.bar + i, len: 1, midi: 40, hit, by: WEIGHT[hit] / 6 });
    }
  }
  return { notes: notes.sort((a, b) => a.step - b.step), steps: room.steps };
};

/* ---------- putting a tune together ---------- */

// How long each sort of player's notes last, in seconds, if they don't last
// as long as they're written.
const FADES = { drum: 0.05, keys: 0.6, low: 0.7, marimba: 0.12, pizz: 0.12, glass: 0.25, kettle: 0.2, tower: 0.7, lute: 0.4, guitar: 0.6, felt: 0.8, oud: 0.3, cittern: 0.4, harp: 0.45, piano: 0.6, oldpiano: 0.6, dulcimer: 0.4, bass: 0.45 };
const CAP = 1.4; // but with only a few of them, nobody's pushed further than this
const LEVEL = 1.45; // the whole band beside whoever has the tune, in power
const push = (on, notes, tempo) => notes.reduce((e, n) => e + (n.vol / 10) ** 2 * Math.min((n.len * (n.short ? 0.45 : 1) * 15) / tempo, FADES[on] || 99), 0);

// Two notes next door to each other, held, are what makes a quiet tune
// itch. Whoever matters less moves to the nearest note of the chord that
// isn't next door to anybody, or sits that one out.
const RANK = { bass: 1, low: 1, keys: 5, cello: 2, strings: 4, ghosts: 4, choir: 4, harp: 5, guitar: 5, felt: 5, oud: 5 };
function settle(said, room) {
  const done = [];
  const next = (p, n) => done.some((o) => Math.min(o.step + o.len, n.step + n.len) - Math.max(o.step, n.step) >= 2 && [1, 11, 13].includes(Math.abs(o.midi - p)) && !(Math.abs(o.midi - p) === 11 && Math.min(o.midi, p) > 57));
  const order = [...said].sort((a, b) => (a.lead ? 0 : a.rank) - (b.lead ? 0 : b.rank));
  for (const part of order) {
    part.notes = part.notes.map((n) => {
      if (part.lead || part.drum || part.fixed || !next(n.midi, n)) return n;
      const { tones } = room.at(n.step);
      for (let d = 1; d <= 5; d += 1) for (const p of [n.midi - d, n.midi + d]) if (tones.includes(mod(p)) && !next(p, n) && !part.notes.some((o) => o !== n && o.step === n.step && o.midi === p)) return { ...n, midi: p };
      return null;
    }).filter(Boolean);
    if (!part.drum) done.push(...part.notes);
  }
}

// form: a list of sections. Each has its chords, one bar to a word, or
// "A,B" for two to a bar, and a band: { who: [how loud, what] }. The first
// one listed has the tune. `up` moves a whole section. Sections marked
// `intro` are only played once.
function take({ form, bar, mode, level, cap = 9, ...about }) {
  const parts = new Map();
  const sections = [];
  const words = (s) => s.trim().split(/\s+/).filter((w) => w !== "|").map((w) => w.split(","));
  const first = (s) => chord(words(s.chords)[0][0], s.up || 0);
  const home = form.findIndex((s) => !s.intro);
  let from = 0;
  let loop = 0;
  form.forEach((sec, k) => {
    const up = sec.up || 0;
    const list = words(sec.chords).map((w) => w.map((n) => chord(n, up)));
    const bars = list.length;
    const at = (step) => { const w = list[Math.floor(step / bar) % bars]; return w[Math.floor(((step % bar) * w.length) / bar)]; };
    const spans = [];
    list.forEach((w, b) => w.forEach((c, i) => { const last = spans[spans.length - 1]; const step = b * bar + (i * bar) / w.length; if (last && last.c === c && i) last.len += bar / w.length; else spans.push({ step, len: bar / w.length, c }); }));
    const room = { bar, bars, steps: bars * bar, at, spans, lead: [], scale: (sec.mode || mode).split(" ").map((n) => mod(rootOf(n) + up)), after: first(form[k + 1] || form[home]) };
    const all = Object.entries(sec.band).map(([name, [, what]], i) => {
      const said = { ...(typeof what === "string" ? line(what, up, bar) : what(room)) };
      if (!i && !sec.intro) room.lead = said.notes;
      const on = name.replace(/\d$/, "");
      return Object.assign(said, { lead: !i && !sec.intro, drum: on === "drum", fixed: on === "low", rank: RANK[on] || 3 });
    });
    if (about.settled) settle(all, room);
    Object.entries(sec.band).forEach(([name, [vol]], i) => {
      const said = all[i];
      if (said.steps !== room.steps) throw new Error(`${about.name}, section ${k}: ${name} has ${said.steps} steps, not ${room.steps}`);
      if (!parts.has(name)) parts.set(name, { on: name.replace(/\d$/, ""), notes: [] });
      for (const n of said.notes) parts.get(name).notes.push({ ...n, step: n.step + from, vol: vol * (n.by || 1) * (sec.intro ? 0.8 : 1), lead: !i && !sec.intro });
    });
    sections.push({ from, bars, at, lead: Object.keys(sec.band)[0], intro: !!sec.intro });
    // However many are playing, the tune stays on top of them.
    const here = [...parts.values()].flatMap((p) => p.notes.filter((n) => n.step >= from).map((n) => ({ n, on: p.on })));
    const power = (lead) => { const by = {}; for (const { n, on } of here) if (n.lead === lead) (by[on] ??= []).push(n); return Object.entries(by).reduce((e, [on, notes]) => e + push(on, notes, about.tempo), 0); };
    if (sec.intro) {
      const trim = Math.sqrt((bars * bar * 15) / about.tempo / power(false));
      for (const { n } of here) n.vol *= Math.min(1.6, trim);
    } else {
      const trim = Math.min(cap, Math.sqrt((power(true) * level) / power(false)));
      // More players, more noise, but nothing like as much as adding them up.
      const crowd = (Object.keys(sec.band).length / 10) ** 0.45;
      for (const { n } of here) n.vol *= crowd * (n.lead ? 1 : trim);
    }
    from += bars * bar;
    if (sec.intro) loop = from;
  });
  return { ...about, bar, mode, loop, parts: [...parts.values()].map((p) => ({ ...p, steps: from })), sections };
}

// A few notes swapped for others wherever they turn up: { b: "bb" }. With a
// list of bars, only in those. How a tune goes into the minor.
export const bend = (text, map, bars = null) => text.split("|").map((bar, i) => (bars && !bars.includes(i + 1) ? bar : bar.replace(/(^|\s)([a-g][#b]?)(?=\d?\/)/g, (m, gap, n) => gap + (map[n] || n)))).join("|");

// What a tune turns into with a monster about. Same tune, same players on
// it, new chords, and nearly everybody else gone home: a slow bass, a held
// note, and a bit of whatever the place usually sounds like. When it's very
// near there's a pulse as well.
//   dark: { intro: chords, parts: [[tune, chords, mode], ...], mode,
//           step, creep, heart, colour: [who, how loud, what] }
function shadow(simple, { intro, parts, mode, step, creep, heart, colour }) {
  let k = -1;
  const make = (close) => {
    k = -1;
    return simple.map((sec) => {
      const { up, intro: opening } = sec;
      const hand = simple.some((q) => q.band.low); // the piano's left hand has the bass, or somebody plucks it
      const low = [8, bass(close ? creep : step, {}, hand ? { lo: 36, hi: 50, calm: true } : { calm: true })];
      const on1 = hand ? "low" : "bass";
      const pulse = close ? { drum: [3, beat(heart)] } : {};
      if (opening) return { up, intro: true, chords: intro, mode, band: { [on1]: low, ghosts: [close ? 5 : 4, pad(57, 72, 2)], ...pulse } };
      k += 1;
      const [tune, chords, own] = parts[k];
      const [who, [loud]] = Object.entries(sec.band)[0];
      const [on, vol, what] = colour;
      const name = on === who ? `${on}2` : on; // two of them, then
      const inner = who === "cello" ? {} : { cello: [6, thread(48, 60)] };
      const third = k % 2 ? { ghosts: [close ? 5 : 4, pad(55, 70, close ? 3 : 2)] } : { [name]: [vol, what] };
      const more = close ? { ...inner, ...(k % 2 ? { [name]: [vol, what] } : { [who === "strings" ? "strings2" : "strings"]: [5, pad(55, 70)] }) } : {};
      return { up, chords, mode: own || mode, band: { [who]: [loud, tune], [on1]: low, ...third, ...more, ...pulse } };
    });
  };
  return { near: make(false), close: make(true) };
}

// Something short, played once over the top of everything.
export const jingle = ({ form, ...about }) => { const t = take({ ...about, form, level: 1.2 }); return { ...t, once: true, takes: [t] }; };

// A place has its tune in the simple way, and two more for when a monster's
// about: near, and very near. That's all, however busy it gets. A fight has
// two, and grows from one into the other when it matters.
export function song({ simple, few, full, all, near, close, dark, ...about }) {
  if (!simple) return { ...about, ...both(about, few, full, all) };
  if (dark) ({ near, close } = shadow(simple, dark));
  const takes = [take({ ...about, form: simple, level: about.whole ? LEVEL : about.step ? 1 : 0.8 })];
  if (near) takes.push(take({ ...about, form: near, level: 1, cap: dark ? CAP : 9 }), take({ ...about, form: close, level: 1.35 }));
  return { ...takes[0], takes };
}
// The calm places. Somebody has the tune, short chords come in off the beat,
// and a left hand's always on its way somewhere. From the second verse on
// there's a voice that answers.
//   chip: [who, bars, how]    left: bars for the bass, or it's written out
export function stroll({ intro, verses, chip: [who, bars, how = {}], left, ...about }) {
  const reach = { lo: 53, hi: 69, n: 3, ...how };
  const hand = (text) => (typeof text === "string" && /\d\//.test(text) ? text : bass(text, {}, { lo: 36, hi: 50, calm: true }));
  const simple = verses.map(({ tune, by, and = {}, loud = 10, low, chips, ...sec }) => ({ ...sec, band: { [by]: [loud, tune], [who]: [6.5, play(chips || bars, {}, reach)], low: [7, hand(low || left)], ...and } }));
  const { low: first, chips: opening, ...start } = intro;
  simple.unshift({ ...start, intro: true, band: { [who]: [7, play(opening || bars, {}, reach)], low: [7, hand(first || left)] } });
  const { dark } = about;
  return song({ ...about, step: true, ...(dark ? { dark: { ...dark, parts: dark.parts.map(([tune, ...rest]) => [ease(tune), ...rest]) } } : {}), calm: true, settled: true, simple });
}

// The two sizes of a fight from one list: `band` is who starts it, and
// `more` is who else turns up when it matters. `most` is everybody, for
// the one fight that has a third stage.
export const sizes = (form) => {
  const few = form.map(({ more, most, ...sec }) => sec);
  const full = form.map(({ more, most, ...sec }) => ({ ...sec, band: { ...sec.band, ...more } }));
  if (!form.some((sec) => sec.most)) return { few, full };
  return { few, full, all: form.map(({ more, most, ...sec }) => ({ ...sec, band: { ...sec.band, ...more, ...most } })) };
};
const both = (about, few, full, all) => {
  const takes = [take({ ...about, form: few, level: 1.1 }), take({ ...about, form: full, level: LEVEL })];
  if (all) takes.push(take({ ...about, form: all, level: 1.7 }));
  return { ...takes[1], takes, grows: true };
};

// With the pedal down: every note of a strum or a roll goes on ringing until
// the chord changes, or it's played again.
export const held = (what) => (room) => {
  const { notes, steps } = what(room);
  const ends = (step) => { const h = room.spans.find((x) => step >= x.step && step < x.step + x.len); return h.step + h.len; };
  return { steps, notes: notes.map((n) => { const again = notes.find((o) => o.step > n.step && o.midi === n.midi); return { ...n, short: false, len: Math.min(again ? again.step : steps, ends(n.step)) - n.step }; }) };
};

// The same tune with nothing clipped or skipped: short notes run on to the
// next one, and the quickest are left out.
export const ease = (text) => {
  const bars = text.split("|").map((bar) => {
    const out = [];
    for (const t of bar.trim().split(/\s+/)) {
      const [who, len] = t.split("/");
      const n = parseFloat(len);
      const last = out[out.length - 1];
      if (last && last[0] !== "-" && (n === 1 || (who === "-" && (n <= 2 || last[2])))) last[1] += n;
      else out.push([who, n, len.endsWith("'")]);
    }
    return out;
  });
  // A note that gets left out might have been the one that said which octave.
  let oct = 4;
  const had = text.split("|").map((bar) => bar.trim().split(/\s+/).filter((t) => t[0] !== "-").map((t) => { const m = t.match(/^([a-g][#b]?)(\d)?/); if (m[2]) oct = Number(m[2]); return [m[1], oct]; }));
  return bars.map((bar, b) => { let i = 0; const src = had[b]; return bar.map(([who, n]) => { if (who === "-") return `-/${n}`; const name = who.replace(/\d$/, ""); while (src[i][0] !== name) i += 1; const said = `${name}${src[i][1]}/${n}`; i += 1; return said; }).join(" "); }).join(" | ");
};

/*
  How a place sounds. A tune on something soft, and one instrument rolling
  its chords underneath with the pedal down. No drums, and nobody short.

  Each verse says who has the tune (by). roll is who rolls, and how. On the
  road there's a step as well: a bass, going somewhere. Towns, fires and
  cellars don't have one. `whole` is for the ending, which has everybody:
  the chords held, a low line, and whoever keeps the tune company (and).
*/
export function calm({ intro, verses, roll: [who, bars], step, whole, ...about }) {
  // At the end of a verse the hand stops moving and lets the last chord ring,
  // unless there's another chord still to come in that bar.
  const last = (sec) => !/,\S*$/.test(sec.chords.trim());
  const stop = (bar) => { const out = []; let n = 0; const all = bar.trim().split(/\s+/).map((t) => t.split("/")); const long = all.reduce((a, [, k]) => a + parseFloat(k), 0); for (const [w, k] of all) { if (n >= long / 2 - 1) break; out.push([w, parseFloat(k)]); n += parseFloat(k); } out[out.length - 1][1] += long - n; return out.map(([w, k]) => `${w}/${k}`).join(" "); };
  const rolls = (own, sec) => held(play(own || bars, sec && last(sec) ? { "-1": stop([].concat(own || bars)[0]) } : {}));
  // Alone first. A cello keeps the second half company, and when the tune
  // comes round for the last time somebody sings along underneath.
  const friends = (sec, by, k) => {
    if (whole) return {};
    const again = verses.findIndex((v) => v.tune === sec.tune) < k && !verses.slice(k + 1).some((v) => v.tune === sec.tune);
    return { ...(k >= Math.ceil(verses.length / 2) && by !== "cello" ? { cello: [step ? 3.5 : 4.5, thread(50, 62)] } : {}), ...(again && k > 1 ? { [other(by === "clarinet" ? "viola" : "clarinet", [by])]: [4.5, under(3, { least: 3 })] } : {}) };
  };
  const other = (name, taken) => (taken.includes(name) ? `${name}2` : name);
  const simple = verses.map(({ tune, by, and, loud = 10, roll, ...sec }, k) => ({ ...sec, band: {
    [by]: [loud, tune], ...(and ? { [other(and[0], [by])]: [6, and[1]] } : {}), [other(who, [by])]: [7, rolls(roll, sec)],
    ...friends({ tune }, by, k),
    ...(step ? { bass: [6, bass(step, {}, { calm: true })] } : {}),
    ...(whole ? { strings: [6, pad(55, 72, 3)], cello: [6, thread(48, 60)], bass: [7, bass(["R/16", "R/12 w/4"], {}, { calm: true })], ...(k === verses.length - 1 ? { choir: [3, pad(55, 70, 2)] } : {}) } : {}),
  } }));
  if (intro) simple.unshift({ ...intro, intro: true, band: { [who]: [8, rolls(intro.roll, null)] } });
  const { dark } = about;
  return song({ ...about, step: !!step, whole, ...(dark ? { dark: { ...dark, parts: dark.parts.map(([tune, ...rest]) => [ease(tune), ...rest]) } } : {}), calm: true, settled: true, simple });
}

// A fight that doesn't shout. Same tune, same pulse, but the brass is a
// horn, the bright strings are a guitar, the reedy ones have gone home, and
// whoever's on the drums has put a cloth over them.
const SOFTER = { trumpet: "horn", whistle: "flute", shawm: "clarinet", cittern: null, chip: null, squeeze: null, lute: "guitar" };
const cloth = (what) => (room) => { const { notes, steps } = what(room); return { steps, notes: notes.filter((n) => !("hro".includes(n.hit) && n.step % 2) && !(n.hit === "h" && n.step % 4 === 0)).map((n) => ({ ...n, by: n.by * 0.6 })) }; };
export const softly = (form) => form.map((sec) => {
  const band = {};
  for (const [name, [vol, what]] of Object.entries(sec.band)) {
    const on = name.replace(/\d$/, "");
    let to = on in SOFTER ? SOFTER[on] : name;
    if (!to && Object.keys(band).length) continue;
    to ||= "clarinet";
    if (to in band || (to !== name && to in sec.band)) to = `${to}2`;
    if (to in band) continue;
    band[to] = [vol, on === "drum" ? cloth(what) : what];
  }
  return { ...sec, band };
});

// Tunes are worked out the first time somebody asks for them.
export function shelf(list) {
  const out = {};
  for (const [id, make] of Object.entries(list)) { let made; Object.defineProperty(out, id, { enumerable: true, get: () => { made ??= make(); return made; } }); }
  return out;
}

export const tuneSteps = (t) => Math.max(...t.parts.map((p) => p.steps));
