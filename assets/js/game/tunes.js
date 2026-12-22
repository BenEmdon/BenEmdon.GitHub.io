/*
  Lamplight Keep: the music, written down.

  Eighteen tunes. One is Greensleeves, which has been everybody's since
  about 1580. The rest are new, and they all follow the same few rules,
  which are the ones that tunes people can hum tend to follow:

  - One short idea, two bars long, said again and again. Say it, say it
    a bit differently, go somewhere else, come home and say it once more.
  - Mostly steps. A jump is an event, and it turns round afterwards.
  - The strong beats land on notes of the chord. The others pass between.
  - One highest note, near the end of a line, and a long note to breathe on.
  - The first half of a tune ends on a question, the second answers it.
    Medieval dances did this: every line twice, first open, then closed.

  The princess has a tune of her own: three steps up, a jump, and a long
  walk back down. The kingdom hums it, the story starts on it, Lord Umber
  has stolen it, and at the end everybody plays it.

  How it's written: a note is "name octave / length", in sixteenths. "-"
  is a rest, and ' makes a note short. A tune is a list of sections, each
  with its chords, one bar to a word ("D" or, two to a bar, "G,A"), and
  what everybody plays over them. The first player listed has the tune.
*/

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitch(name) {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`no such note: ${name}`);
  return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}

export function line(text) {
  let step = 0;
  const notes = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === "|") continue;
    const [names, len] = token.split("/");
    const n = parseFloat(len);
    if (names !== "-") for (const name of names.split("+")) notes.push({ step, len: n, midi: pitch(name), short: len.endsWith("'") });
    step += n;
  }
  return { notes, steps: step };
}

/* ---------- chords ---------- */

export function chord(name) {
  const m = /^([A-G])([#b]?)(m|dim|5)?$/.exec(name);
  if (!m) throw new Error(`no such chord: ${name}`);
  const root = (SEMI[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? 11 : 0)) % 12;
  const kind = m[3] || "";
  return { root, third: kind === "5" ? null : kind ? 3 : 4, fifth: kind === "dim" ? 6 : 7, tones: [0, kind === "5" ? 0 : kind ? 3 : 4, kind === "dim" ? 6 : 7].map((i) => (root + i) % 12) };
}

// The notes of a chord as a player would hold it down.
// R root, V fifth and O octave in the bass. 0 to 5, going up, for the
// strings in the middle. x y z, close together, for whoever holds on, and
// r and f, the bare root and fifth, for holding on underneath a tune
// without getting in its way. That's most of what sounds old about it.
function hand(name) {
  const c = chord(name);
  const low = 36 + ((c.root + 0) % 12);
  const mid = 40 + ((c.root - 4 + 12) % 12);
  const third = c.third ?? 12;
  const close = [];
  for (let n = 57; close.length < 3; n += 1) if (c.tones.includes(n % 12)) close.push(n);
  const r = 55 + ((c.root - 7 + 12) % 12);
  const f = r + c.fifth > 69 ? r + c.fifth - 12 : r + c.fifth;
  return { r, f, R: low, V: low + c.fifth > 49 ? low + c.fifth - 12 : low + c.fifth, O: low + 12, 0: mid, 1: mid + c.fifth, 2: mid + 12, 3: mid + 12 + third, 4: mid + 12 + c.fifth, 5: mid + 24, 6: mid + 24 + third, x: close[0], y: close[1], z: close[2] };
}

/* ---------- ways of saying what somebody plays ---------- */

// The same bar over every chord.
const pat = (text, up = 0) => ({ bar, bars, at }) => {
  const one = text.trim().split(/\s+/).map((t) => t.split("/"));
  const span = one.reduce((n, [, len]) => n + parseFloat(len), 0);
  const notes = [];
  for (let from = 0; from < bars * bar; from += span) {
    let step = from;
    for (const [who, len] of one) {
      const n = parseFloat(len);
      // If the chord moves on halfway through a note, so does the note.
      for (let a = step; who !== "-" && a < step + n;) {
        let b = a + 1;
        while (b < step + n && at(b) === at(a)) b += 1;
        const h = hand(at(a));
        for (const k of who.split("+")) notes.push({ step: a, len: b - a, midi: h[k] + up, short: len.endsWith("'") });
        a = b;
      }
      step += n;
    }
  }
  return { notes, steps: bars * bar };
};

// Drums: one letter to a sixteenth. The letters are in band.js.
const WEIGHT = { k: 9, K: 6, b: 10, d: 7, e: 4, s: 4, t: 4, h: 2, c: 5, j: 3 };
const beat = (...rows) => ({ bar, bars }) => {
  const notes = [];
  for (const row of rows) {
    const r = row.replace(/[\s|]/g, "");
    for (let step = 0; step < bars * bar; step += 1) { const hit = r[step % r.length]; if (WEIGHT[hit]) notes.push({ step, len: 1, midi: 40, hit, by: WEIGHT[hit] / 6 }); }
  }
  return { notes: notes.sort((a, b) => a.step - b.step), steps: bars * bar };
};

// Second voice: the tune's shadow, a third or so underneath, on a note of
// the chord whenever it matters.
const under = (text, scale, gap = 3) => ({ at }) => {
  const mode = scale.split(" ").map((n) => pitch(`${n}4`) % 12);
  const { notes, steps } = line(text);
  return { steps, notes: notes.map((n) => {
    const { tones } = chord(at(n.step));
    const firm = n.step % 4 === 0 || n.len >= 3;
    let m = n.midi - gap;
    while (!(firm ? tones : mode).includes(m % 12)) m -= 1;
    return { ...n, midi: m };
  }) };
};
const shift = (text, by) => text.replace(/([a-g][#b]?)(\d)/g, (m, n, o) => `${n}${Number(o) + by}`);
const low = (text) => shift(text, -1);
const high = (text) => shift(text, 1);
const rest = (bars, bar) => Array(bars).fill(`-/${bar}`).join(" ");

/* ---------- putting a tune together ---------- */

const BEHIND = 0.78; // everybody but the tune sits back this much

function song({ form, bar, ...about }) {
  const parts = new Map();
  const sections = [];
  let from = 0;
  for (const { chords, band } of form) {
    const list = chords.trim().split(/\s+/).filter((c) => c !== "|").map((c) => c.split(","));
    const bars = list.length;
    const at = (step) => { const c = list[Math.floor(step / bar) % bars]; return c[Math.floor(((step % bar) * c.length) / bar)]; };
    const names = Object.keys(band);
    names.forEach((name, i) => {
      const [vol, what] = band[name];
      const said = typeof what === "string" ? line(what) : what({ bar, bars, at });
      if (said.steps !== bars * bar) throw new Error(`${about.name}: ${name} has ${said.steps} steps, not ${bars * bar}`);
      if (!parts.has(name)) parts.set(name, { on: name.replace(/\d$/, ""), notes: [] });
      for (const n of said.notes) parts.get(name).notes.push({ ...n, step: n.step + from, vol: vol * (n.by || 1) * (i ? BEHIND : 1), ...(i ? {} : { lead: true }) });
    });
    sections.push({ from, bars, at, lead: names[0] });
    from += bars * bar;
  }
  return { ...about, bar, parts: [...parts.values()].map((p) => ({ ...p, steps: from })), sections };
}

/* ================ the title: Greensleeves ================ */

const GREEN_A = `c5/4 d5/2 e5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/4 a4/2 a4/3 g#4/1 a4/2 | b4/4 g#4/2 e4/4 a4/2
  | c5/4 d5/2 e5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 | a4/12`;
const GREEN_B = `g5/6 g5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/4 a4/2 a4/3 g#4/1 a4/2 | b4/4 g#4/2 e4/6
  | g5/6 g5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 | a4/12`;
const GREEN_CA = "Am G Am,F E | Am G Am,E Am";
const GREEN_CB = "C G Am,F E | C G Am,E Am";
const GREEN_L = "0/2 2/2 3/2 4/2 3/2 2/2";

const title = song({
  name: "Greensleeves", where: "The title", by: "Traditional, about 1580", tempo: 88, bar: 12, beat: 6, mode: "a b c d e f g f# g#",
  form: [
    { chords: GREEN_CA, band: { ocarina: [8, GREEN_A], lute: [6, pat(GREEN_L)] } },
    { chords: GREEN_CB, band: { flute: [9, GREEN_B], lute: [6, pat(GREEN_L)], strings: [3, pat("r+f/12")], bass: [6, pat("R/6 V/6")], drum: [3, beat("K-----t-----")] } },
    { chords: GREEN_CA, band: { ocarina: [9, GREEN_A], harp: [6, pat("0/2 2/2 3/2 5/2 4/2 3/2")], strings: [4, pat("r+f/12")], bass: [6, pat("R/6 V/6")], drum: [3, beat("K---h-t---h-")] } },
    { chords: GREEN_CB, band: { flute: [9, GREEN_B], ocarina: [5, under(GREEN_B, "a b c d e f g")], lute: [6, pat(GREEN_L)], strings: [4, pat("r+f/12")], bass: [7, pat("R/4 R/2 V/4 V/2")], drum: [3, beat("k---h-t---h-")] } },
  ],
});

/* ================ Maren ================
   Everything else that's hers is made of this. */

const MAREN_1 = "b4/6 c5/2 d5/4 | g5/8 d5/4 | e5/4 d5/4 c5/4 | b4/12";
const MAREN_2 = "b4/6 c5/2 d5/4 | e5/8 c5/4 | b4/4 a4/4 g4/4 | a4/12";
const MAREN_4 = "b4/6 c5/2 d5/4 | g5/6 f#5/2 e5/4 | d5/4 b4/4 a4/4 | g4/12";
const MAREN_A = `${MAREN_1} | ${MAREN_2} | ${MAREN_1} | ${MAREN_4}`;
const MAREN_B = "g5/6 a5/2 b5/4 | a5/8 f#5/4 | g5/4 f#5/4 e5/4 | d5/12 | e5/6 f#5/2 g5/4 | d5/8 b4/4 | c5/4 b4/4 g4/4 | a4/12";
const MAREN_CA = "G G C G | G C G D | G G C G | G C D G";
const MAREN_CB = "Em D C G | C G C D";

// The same thing in the minor, slowly, before anything's happened.
const ONCE = "f5/6 g5/2 a5/4 | d6/8 a5/4 | bb5/4 a5/4 g5/4 | f5/12 | f5/6 g5/2 a5/4 | bb5/8 g5/4 | f5/4 e5/4 d5/4 | e5/12";
const ONCE_2 = "f5/6 g5/2 a5/4 | d6/8 a5/4 | bb5/4 a5/4 g5/4 | f5/12 | f5/6 g5/2 a5/4 | d6/6 c6/2 bb5/4 | a5/4 f5/4 e5/4 | d5/12";
const ONCE_B = "a5/6 g5/2 f5/4 | g5/8 e5/4 | f5/6 e5/2 d5/4 | c#5/12 | d5/6 e5/2 f5/4 | g5/8 bb5/4 | a5/4 g5/4 e5/4 | a5/12";
const ONCE_C = "Dm Dm Gm Dm | F Gm Dm A";
const ONCE_C2 = "Dm Dm Gm Dm | F Gm Am Dm";

const story = song({
  name: "Once, a Lamp", where: "Story scenes. The princess's tune in the minor", by: "New", tempo: 78, bar: 12, mode: "d e f g a bb c c#", hall: 1.3,
  form: [
    { chords: ONCE_C, band: { ocarina: [8, low(ONCE)], harp: [7, pat("0/2 1/2 2/2 3/2 4/2 3/2")] } },
    { chords: ONCE_C2, band: { flute: [9, ONCE_2], harp: [7, pat("0/2 1/2 2/2 3/2 4/2 3/2")], strings: [4, pat("r+f/12")], bass: [5, pat("R/12")], chime: [3, pat("-/8 5/4")] } },
    { chords: "F C Dm A | Bb Gm A A", band: { ocarina: [8, ONCE_B], harp: [7, pat("0/2 1/2 2/2 3/2 4/2 3/2")], strings: [4, pat("r+f/12")], bass: [5, pat("R/12")] } },
    { chords: ONCE_C2, band: { flute: [9, ONCE_2], choir: [3, pat("r+f/12")], harp: [7, pat("0/2 1/2 2/2 3/2 4/2 3/2")], bass: [5, pat("R/12")], chime: [3, pat("-/8 5/4")] } },
  ],
});

const ROOF_L = "0/2 2/2 3/2 4/2 3/2 2/2";
const roof = song({
  name: "Maren's Window", where: "The roof, when you find her", by: "New", tempo: 88, bar: 12, mode: "g a b c d e f#", hall: 1.15,
  form: [
    { chords: MAREN_CA.replace(/ \|.*/, "") + " G C G D", band: { harp2: [12, `${MAREN_1} | ${MAREN_2}`], harp: [5, pat("0/4 2/4 3/4")] } },
    { chords: "G G C G | G C D G", band: { ocarina: [9, high(`${MAREN_1} | ${MAREN_4}`)], harp: [6, pat(ROOF_L)], strings: [3, pat("r+f/12")], bass: [6, pat("R/12")] } },
    { chords: MAREN_CB, band: { flute: [9, MAREN_B], harp: [6, pat(ROOF_L)], strings: [4, pat("r+f/12")], bass: [6, pat("R/8 V/4")], chime: [3, pat("5/12 -/12")] } },
    { chords: "G G C G | G C D G", band: { ocarina: [9, high(`${MAREN_1} | ${MAREN_4}`)], flute: [5, under(high(`${MAREN_1} | ${MAREN_4}`), "g a b c d e f#")], harp: [6, pat(ROOF_L)], strings: [4, pat("r+f/12")], bass: [6, pat("R/8 V/4")], chime: [3, pat("-/8 5/4")] } },
  ],
});

/* ================ the road: five places ================ */

/* ---------- the kingdom: a town with its washing out, in D ---------- */

const TOWN_A = "f#5/4 e5/2 d5/2 a4/4 d5/4 | e5/4 f#5/2 g5/2 e5/8 | f#5/4 e5/2 d5/2 b4/4 d5/4 | a4/12 -/4";
const TOWN_Z = "f#5/4 e5/2 d5/2 a4/4 d5/4 | e5/4 f#5/2 g5/2 a5/8 | b5/4 a5/2 g5/2 f#5/4 e5/4 | d5/12 -/4";
const TOWN_B = "g5/4 g5/2 a5/2 b5/4 g5/4 | f#5/4 f#5/2 g5/2 a5/8 | e5/4 e5/2 f#5/2 g5/4 e5/4 | f#5/12 -/4 | g5/4 g5/2 a5/2 b5/4 g5/4 | f#5/4 g5/2 f#5/2 d5/8 | e5/4 f#5/2 e5/2 d5/4 b4/4 | a4/12 -/4";
const TOWN_HER = "f#5/6 g5/2 a5/8 | d6/8 a5/8 | b5/4 a5/4 g5/8 | f#5/12 -/4 | f#5/6 g5/2 a5/8 | d6/6 c#6/2 b5/8 | a5/8 f#5/4 e5/4 | d5/12 -/4";
const TOWN = `${TOWN_A} | ${TOWN_Z}`;
const TOWN_C = "D Em Bm A | D A G,D D";
const TOWN_CB = "G D Em D | G D C,G A";
const TOWN_L = "0/4 3+4/2' 2/2 1/4 3+4/2' 2/2";
const D_MIX = "d e f# g a b c#";

const kingdom = song({
  name: "Bread and Banners", where: "The kingdom, where you set out", by: "New", tempo: 112, bar: 16, mode: "d e f# g a b c# c", fight: "fight",
  form: [
    { chords: TOWN_C, band: { ocarina: [9, TOWN], lute: [6, pat(TOWN_L)], bass: [7, pat("R/6 R/2 V/8")], drum: [3, beat("K---t---K-K-t---")] } },
    { chords: TOWN_C, band: { ocarina: [9, TOWN], flute: [5, under(TOWN, D_MIX)], lute: [6, pat(TOWN_L)], bass: [7, pat("R/6 R/2 V/8")], drum: [4, beat("k--ht-h-k-kht-h-")] } },
    { chords: TOWN_CB, band: { flute: [9, TOWN_B], lute: [6, pat(TOWN_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 O/4 V/4 O/4")], marimba: [4, pat("4/2 -/2 3/2 -/2 4/2 3/2 2/2 -/2")], drum: [4, beat("k---c-h-k-k-c-h-")] } },
    { chords: TOWN_C, band: { ocarina: [9, TOWN], flute: [5, under(TOWN, D_MIX)], lute: [6, pat(TOWN_L)], bass: [7, pat("R/6 R/2 V/8")], drum: [4, beat("k--ht-h-k-kht-h-")] } },
    { chords: "D D G D | D G D,A D", band: { ocarina: [8, TOWN_HER], harp: [6, pat("0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2")], strings: [4, pat("r+f/16")], bass: [6, pat("R/16")] } },
  ],
});

/* ---------- the seaside: six-eight, rocking, in G with a flat seventh ---------- */

const SEA_A = "b4/4 c5/2 d5/4 b4/2 | c5/4 d5/2 e5/6 | d5/4 b4/2 g4/4 b4/2 | a4/10 -/2";
const SEA_Z = "b4/4 c5/2 d5/4 b4/2 | c5/4 d5/2 e5/4 g5/2 | d5/4 b4/2 a4/4 b4/2 | g4/10 -/2";
const SEA_B = "d5/4 e5/2 f5/4 e5/2 | d5/4 c5/2 d5/6 | c5/4 d5/2 e5/4 d5/2 | c5/10 -/2 | d5/4 e5/2 f5/4 e5/2 | g5/6 e5/6 | d5/4 c5/2 b4/4 g4/2 | a4/10 -/2";
const SEA_LONG = "d5/6 b4/6 | c5/6 e5/6 | d5/12 | a4/10 -/2 | d5/6 b4/6 | c5/6 g5/6 | d5/6 a4/6 | g4/10 -/2";
const SEA = `${SEA_A} | ${SEA_Z}`;
const SEA_C = "G C G D | G C G,D G";
const SEA_CB = "Dm G C F | Dm C G D";
const SEA_L = "0/4 3+4/2' 1/4 3+4/2'";
const G_MIX = "g a b c d e f";

const seaside = song({
  name: "Salt on the Lute", where: "The seaside", by: "New", tempo: 116, bar: 12, beat: 6, mode: "g a b c d e f f#", fight: "fight",
  form: [
    { chords: SEA_C, band: { flute: [9, high(SEA)], lute: [6, pat(SEA_L)], bass: [7, pat("R/6 V/6")], drum: [3, beat("K---h-t---h-")] } },
    { chords: SEA_C, band: { flute: [9, high(SEA)], organ: [4, SEA_LONG], lute: [6, pat(SEA_L)], bass: [7, pat("R/6 V/6")], drum: [3, beat("K---h-t---h-")] } },
    { chords: SEA_CB, band: { ocarina: [10, high(SEA_B)], flute: [5, under(high(SEA_B), G_MIX)], lute: [6, pat(SEA_L)], strings: [4, pat("r+f/12")], bass: [7, pat("R/4 R/2 V/4 V/2")], drum: [4, beat("k---h-t-h-h-")] } },
    { chords: SEA_C, band: { flute: [9, high(SEA)], organ: [5, SEA_LONG], lute: [6, pat(SEA_L)], bass: [7, pat("R/4 R/2 V/4 V/2")], drum: [4, beat("k---h-t-h-h-")] } },
    { chords: SEA_C, band: { harp2: [13, high(SEA_LONG)], harp: [6, pat("0/2 1/2 2/2 3/2 4/2 3/2")], strings: [4, pat("r+f/12")], bass: [6, pat("R/12")], drum: [2, beat("------j-----")] } },
  ],
});

/* ---------- the desert: slow, in D, with the raised third ---------- */

const DUNE_A = "d5/6 eb5/2 f#5/4 eb5/4 | d5/12 -/4 | eb5/6 d5/2 c5/4 bb4/4 | a4/12 -/4";
const DUNE_Z = "d5/6 eb5/2 f#5/4 g5/4 | a5/8 g5/4 f#5/4 | g5/6 f#5/2 eb5/4 c5/4 | d5/12 -/4";
const DUNE_B = "g5/6 a5/2 bb5/4 a5/4 | g5/12 -/4 | f#5/6 g5/2 a5/4 g5/4 | f#5/12 -/4 | g5/6 a5/2 bb5/4 g5/4 | a5/8 g5/4 f#5/4 | g5/6 f#5/2 eb5/4 c5/4 | d5/12 -/4";
const DUNE = `${DUNE_A} | ${DUNE_Z}`;
const DUNE_C = "D D Cm D | D D,Gm Cm D";
const DUNE_CB = "Gm Gm D D | Gm D,Gm Cm D";
const HIJAZ = "d eb f# g a bb c";
const DUNE_L = "0/4 2/2 3/2 4/4 3/2 2/2";

const desert = song({
  name: "The Long Dune", where: "The desert", by: "New", tempo: 92, bar: 16, mode: HIJAZ, fight: "fight",
  form: [
    { chords: DUNE_C, band: { oud2: [15, DUNE], oud: [5, pat("0/8 1/8")], gurdy: [2, pat("0+1/16")], drum: [4, beat("d-----e-d---e---")] } },
    { chords: DUNE_C, band: { ocarina: [9, DUNE], oud: [6, pat(DUNE_L)], bass: [6, pat("R/6 R/2 V/8")], drum: [4, beat("d--ee-e-d---e-e-", "j-------j-------")] } },
    { chords: DUNE_CB, band: { flute: [9, DUNE_B], oud: [6, pat(DUNE_L)], strings: [4, pat("r+f/16")], bass: [6, pat("R/6 R/2 V/8")], drum: [4, beat("d--ee-e-d-e-e-e-", "j-------j-------")] } },
    { chords: DUNE_C, band: { ocarina: [9, DUNE], flute: [5, under(DUNE, HIJAZ, 4)], oud: [6, pat(DUNE_L)], strings: [3, pat("r+f/16")], bass: [6, pat("R/6 R/2 V/8")], drum: [4, beat("d--ee-e-d---e-e-", "j-------j-------")] } },
  ],
});

/* ---------- the forest: three-four, in E, half awake ---------- */

const WOOD_A = "b4/4 e5/4 f#5/4 | g5/8 f#5/4 | d5/4 e5/4 d5/4 | b4/12";
const WOOD_Z = "b4/4 e5/4 f#5/4 | g5/8 a5/4 | f#5/4 e5/4 d5/4 | e5/12";
const WOOD_B = "b5/8 a5/4 | g5/8 e5/4 | f#5/4 g5/4 a5/4 | d5/12 | g5/8 f#5/4 | e5/8 c#5/4 | d5/4 e5/4 d5/4 | b4/12";
const WOOD = `${WOOD_A} | ${WOOD_Z}`;
const WOOD_C = "Em Em G Bm | Em C D Em";
const WOOD_CB = "Em C D G | Em A G Bm";
const WOOD_H = "0/2 1/2 2/2 4/2 3/2 2/2";
const E_DOR = "e f# g a b c# d";

const forest = song({
  name: "Moss and Owls", where: "The forest", by: "New", tempo: 96, bar: 12, mode: "e f# g a b c c# d", hall: 1.25, fight: "fight",
  form: [
    { chords: WOOD_C, band: { ocarina: [9, WOOD], harp: [6, pat(WOOD_H)] } },
    { chords: WOOD_C, band: { ocarina: [9, WOOD], harp: [6, pat(WOOD_H)], pizz: [5, pat("R/4 -/2 V/2 -/4", 12)], strings: [3, pat("r+f/12")], drum: [2, beat("--------h---", "K-----------")] } },
    { chords: WOOD_CB, band: { flute: [9, WOOD_B], harp: [6, pat(WOOD_H)], strings: [4, pat("r+f/12")], bass: [6, pat("R/12")], marimba: [4, pat("-/4 4/2 -/2 3/2 -/2")] } },
    { chords: WOOD_C, band: { ocarina: [9, WOOD], flute: [5, under(WOOD, E_DOR)], harp: [6, pat(WOOD_H)], pizz: [5, pat("R/4 -/2 V/2 -/4", 12)], strings: [3, pat("r+f/12")], drum: [2, beat("--------h---", "K-----------")] } },
    { chords: "Em D C Bm | Em D C Bm", band: { marimba: [13, "b5/2 -/2 g5/2 -/2 e5/2 -/2 | a5/2 -/2 f#5/2 -/2 d5/2 -/2 | g5/2 -/2 e5/2 -/2 c5/2 -/2 | f#5/2 -/6 b4/2 -/2 | b5/2 -/2 g5/2 -/2 e5/2 -/2 | a5/2 -/2 f#5/2 -/2 d5/2 -/2 | g5/2 -/2 e5/2 -/2 c5/2 -/2 | f#5/2 -/10"], harp: [5, pat(WOOD_H)], strings: [3, pat("r+f/12")], bass: [6, pat("R/12")], drum: [2, beat("--------h---", "K-----------")] } },
  ],
});

/* ---------- the big field: the one for walking to, in D ---------- */

const SKY_A = "f#5/6 g5/2 a5/4 f#5/4 | e5/6 f#5/2 d5/8 | g5/6 a5/2 b5/4 g5/4 | a5/12 -/4";
const SKY_Z = "f#5/6 g5/2 a5/4 d6/4 | b5/6 a5/2 g5/8 | f#5/4 g5/4 e5/4 c#5/4 | d5/12 -/4";
const SKY_B = "c6/6 b5/2 a5/4 g5/4 | b5/6 a5/2 g5/8 | a5/6 g5/2 f#5/4 e5/4 | f#5/12 -/4 | c6/6 b5/2 a5/4 g5/4 | b5/6 a5/2 b5/4 d6/4 | a5/6 g5/2 e5/4 g5/4 | a5/12 -/4";
const SKY_LOW = "f#5/12 e5/4 | d5/12 -/4 | f#5/8 a5/8 | e5/12 -/4 | f#5/12 g5/4 | b5/8 g5/8 | a5/8 f#5/8 | e5/12 -/4";
const SKY = `${SKY_A} | ${SKY_Z}`;
const SKY_C = "D A,D G D | D G D,A D";
const SKY_CB = "C,Am G D D | C,Am G A A";
const SKY_L = "0/2 2/2 3+4/2 2/2 1/2 2/2 3+4/2 2/2";
const TREAD = beat("k---c---k-k-c---", "--h---h---h---h-");

const field = song({
  name: "Big Sky Road", where: "The big field, with the castle at the far side", by: "New", tempo: 126, bar: 16, mode: "d e f# g a b c# c", fight: "fight",
  form: [
    { chords: SKY_C, band: { horn: [9, low(SKY)], lute: [6, pat(SKY_L)], bass: [7, pat("R/4 R/4 V/4 R/4")], drum: [4, beat("k---t---k---t---")] } },
    { chords: SKY_C, band: { flute: [10, SKY], horn: [5, under(low(SKY), D_MIX)], lute: [6, pat(SKY_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, TREAD] } },
    { chords: SKY_CB, band: { flute: [10, SKY_B], ocarina: [5, under(SKY_B, "d e f# g a b c")], lute: [6, pat(SKY_L)], strings: [4, pat("r+f/8 r+f/8")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, TREAD] } },
    { chords: SKY_C, band: { horn: [11, low(SKY)], flute: [6, SKY], lute: [6, pat(SKY_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, TREAD] } },
    { chords: "Bm G D A | Bm G D A", band: { ocarina: [8, SKY_LOW], harp: [6, pat("0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2")], strings: [4, pat("r+f/16")], bass: [6, pat("R/16")], drum: [3, beat("K-------K-------", "--h---h---h---h-")] } },
  ],
});

/* ================ the castle ================ */

/* ---------- the grounds: three-four at dusk, in the old D mode ---------- */

const HEDGE_A = "a5/4 g5/2 f5/2 e5/4 | f5/8 d5/4 | g5/4 f5/2 e5/2 d5/4 | e5/12";
const HEDGE_Z = "a5/4 g5/2 f5/2 e5/4 | f5/8 a5/4 | g5/4 f5/2 e5/2 c5/4 | d5/12";
const HEDGE_B = "f5/4 g5/2 a5/2 c6/4 | a5/8 f5/4 | g5/4 a5/2 b5/2 d6/4 | b5/8 g5/4 | c6/4 b5/2 a5/2 g5/4 | a5/8 f5/4 | g5/4 f5/2 e5/2 d5/4 | e5/12";
const HEDGE = `${HEDGE_A} | ${HEDGE_Z}`;
const HEDGE_C = "Dm,Dm,C Dm G Am | Dm,Dm,C F C Dm";
const HEDGE_CB = "F F G G | C F G Am";
const HEDGE_L = "0/4 3+4/4' 3+4/4'";
const D_DOR = "d e f g a b c";

const grounds = song({
  name: "Under the Hedge", where: "The castle gardens", by: "New", tempo: 112, bar: 12, mode: D_DOR, fight: "duel",
  form: [
    { chords: HEDGE_C, band: { ocarina: [9, HEDGE], lute: [6, pat(HEDGE_L)], bass: [6, pat("R/12")] } },
    { chords: HEDGE_C, band: { ocarina: [9, HEDGE], pizz: [5, pat("3/2 -/2 4/2 -/2 2/2 -/2")], lute: [6, pat(HEDGE_L)], bass: [6, pat("R/8 V/4")], drum: [3, beat("K---t---t---")] } },
    { chords: HEDGE_CB, band: { flute: [9, HEDGE_B], lute: [6, pat("0/2 2/2 3/2 4/2 3/2 2/2")], strings: [4, pat("r+f/12")], bass: [6, pat("R/8 V/4")], drum: [3, beat("K---t---t-h-")] } },
    { chords: HEDGE_C, band: { ocarina: [9, HEDGE], flute: [5, under(HEDGE, D_DOR)], lute: [6, pat(HEDGE_L)], strings: [3, pat("r+f/12")], bass: [6, pat("R/8 V/4")], drum: [3, beat("K---t---t-h-")] } },
  ],
});

/* ---------- the halls: on tiptoe, in G, stopping to listen ---------- */

const BOOTS_A = "g5/2' -/2 g5/2' -/2 bb5/4 a5/4 | g5/2' -/2 f5/2' -/2 d5/8 | f5/2' -/2 f5/2' -/2 a5/4 g5/4 | f5/2' -/2 d5/2' -/2 c5/8";
const BOOTS_Z = "g5/2' -/2 g5/2' -/2 bb5/4 c6/4 | d6/4 c6/4 bb5/4 g5/4 | a5/2' -/2 a5/2' -/2 f5/4 a5/4 | g5/2' -/2 f5/2' -/2 g5/8";
const BOOTS_B = "d6/8 bb5/4 d6/4 | c6/12 a5/4 | bb5/8 g5/4 bb5/4 | a5/12 -/4 | d6/8 bb5/4 d6/4 | c6/8 a5/4 f5/4 | g5/4 a5/4 bb5/4 g5/4 | a5/12 -/4";
const BOOTS = `${BOOTS_A} | ${BOOTS_Z}`;
const BOOTS_C = "Gm Gm F F | Gm Bb F Gm";
const BOOTS_CB = "Bb F Gm D | Bb F Gm D";
const TIPTOE = "0/2' -/2 3/2' 4/2' 1/2' -/2 3/2' 4/2'";
const G_DOR = "g a bb c d e f";

const halls = song({
  name: "Polished Boots", where: "The castle halls", by: "New", tempo: 112, bar: 16, mode: "g a bb c d e f f#", fight: "duel",
  form: [
    { chords: BOOTS_C, band: { pizz2: [15, BOOTS], pizz: [5, pat(TIPTOE)], bass: [6, pat("R/2' -/6 V/2' -/6")], drum: [3, beat("K---s---K---s-s-")] } },
    { chords: BOOTS_C, band: { ocarina: [9, BOOTS], lute: [6, pat(TIPTOE)], bass: [6, pat("R/2' -/6 V/2' -/6")], drum: [3, beat("K---s---K---s-s-")] } },
    { chords: BOOTS_CB, band: { flute: [9, BOOTS_B], lute: [6, pat("0/2 2/2 3/2 4/2 3/2 2/2 3/2 2/2")], strings: [4, pat("r+f/16")], bass: [6, pat("R/8 V/8")], drum: [3, beat("K---h---K-K-h---")] } },
    { chords: BOOTS_C, band: { ocarina: [9, BOOTS], pizz2: [5, under(BOOTS, G_DOR)], lute: [6, pat(TIPTOE)], cello: [4, pat("0/8 1/8")], bass: [6, pat("R/2' -/6 V/2' -/6")], drum: [4, beat("K---s-h-K---s-sh")] } },
  ],
});

/* ---------- the cellars: slow, in A, with a lot of dark round it ---------- */

const DRAIN_A = "e5/8 c5/4 d5/4 | b4/12 -/4 | c5/8 a4/4 c5/4 | b4/12 -/4";
const DRAIN_Z = "e5/8 c5/4 d5/4 | f5/8 d5/4 e5/4 | c5/4 d5/4 b4/8 | a4/12 -/4";
const DRAIN_B = "a4/6 b4/2 c5/8 | b4/6 a4/2 g4/8 | f4/6 g4/2 a4/8 | e4/12 -/4 | a4/6 b4/2 c5/8 | d5/6 c5/2 b4/8 | a4/6 b4/2 a4/4 f4/4 | e4/12 -/4";
const DRAIN = `${DRAIN_A} | ${DRAIN_Z}`;
const DRAIN_C = "Am Em F Em | Am Dm Am,Em Am";
const DRAIN_CB = "Am Em F Em | Am G F Em";

const cellars = song({
  name: "What the Drain Said", where: "The cellars, and anywhere dark", by: "New", tempo: 80, bar: 16, mode: "a b c d e f g", hall: 1.5, fight: "duel",
  form: [
    { chords: DRAIN_C, band: { ocarina: [8, DRAIN], dulcimer: [5, pat("0/4 1/2 3/2 2/4 -/4")], bass: [5, pat("R/16")], chime: [2, pat("-/64 -/12 5/4 -/48")] } },
    { chords: DRAIN_C, band: { ocarina: [8, DRAIN], dulcimer: [5, pat("0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2")], ghosts: [3, pat("r+f/16")], bass: [6, pat("R/16")], drum: [2, beat("b---------------", "----------e---e-")] } },
    { chords: DRAIN_CB, band: { cello: [8, DRAIN_B], dulcimer: [5, pat("2/2 3/2 4/2 3/2 2/2 3/2 4/2 3/2")], ghosts: [3, pat("r+f/16")], bass: [6, pat("R/16")], drum: [2, beat("b---------------", "----------e---e-")] } },
  ],
});

/* ---------- the tower: the same idea, a step higher each time, in A ---------- */

const STEPS_A = "a4/4 b4/2 c5/2 e5/4 d5/4 | b4/4 c5/2 d5/2 g5/4 f5/4 | c5/4 d5/2 e5/2 a5/4 g5/4 | e5/4 g5/2 a5/2 g5/8 | a4/4 b4/2 c5/2 e5/4 d5/4 | b4/4 c5/2 d5/2 g5/4 f5/4 | a5/4 b5/2 a5/2 g5/4 e5/4 | a5/12 -/4";
const STEPS_B = "c6/6 b5/2 a5/8 | g5/6 a5/2 e5/8 | f5/6 g5/2 a5/4 c6/4 | b5/12 -/4 | c6/6 b5/2 a5/8 | g5/6 a5/2 e5/8 | f5/4 g5/4 a5/4 f5/4 | e5/12 -/4";
const STEPS_C = "Am G F C | Am G Am,Em Am";
const STEPS_CB = "Am C F G | Am C F Em";
const STEPS_L = "0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2";

const tower = song({
  name: "Three Hundred Steps", where: "Climbing the tower", by: "New", tempo: 126, bar: 16, mode: "a b c d e f g", hall: 1.2, fight: "duel",
  form: [
    { chords: STEPS_C, band: { ocarina: [9, STEPS_A], dulcimer: [5, pat(STEPS_L)], bass: [6, pat("R/8 R/4 V/4")] } },
    { chords: STEPS_C, band: { ocarina: [9, STEPS_A], dulcimer: [5, pat(STEPS_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/4 V/4 R/4")], drum: [4, beat("k---t---k---t-h-")] } },
    { chords: STEPS_CB, band: { flute: [10, STEPS_B], horn: [5, under(low(STEPS_B), "a b c d e f g")], dulcimer: [5, pat(STEPS_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, beat("k---t-h-k-k-t-h-")] } },
    { chords: STEPS_C, band: { flute: [10, STEPS_A], ocarina: [6, under(STEPS_A, "a b c d e f g")], dulcimer: [5, pat(STEPS_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, beat("k---t-h-k-k-t-h-")] } },
  ],
});

/* ================ fights ================ */

/* ---------- on the road: a stamp and a clap, in E ---------- */

const CARDS_A = "e5/3 e5/3 f#5/2 g5/4 e5/4 | d5/3 d5/3 e5/2 f#5/4 d5/4 | c5/3 c5/3 d5/2 e5/4 c5/4 | b4/12 -/4";
const CARDS_Z = "e5/3 e5/3 f#5/2 g5/4 e5/4 | d5/3 d5/3 e5/2 f#5/4 a5/4 | g5/3 g5/3 g5/2 f#5/4 d5/4 | e5/12 -/4";
const CARDS_B = "b5/6 a5/2 g5/8 | a5/6 g5/2 f#5/8 | g5/6 f#5/2 e5/4 g5/4 | f#5/12 -/4 | b5/6 a5/2 g5/8 | a5/6 g5/2 f#5/4 a5/4 | g5/4 f#5/4 e5/4 g5/4 | f#5/12 -/4";
const CARDS = `${CARDS_A} | ${CARDS_Z}`;
const CARDS_C = "Em D C Bm | Em D C,D Em";
const CARDS_CB = "Em D C Bm | Em D C B";
const CARDS_L = "0/3 3+4/3 2/2 0/2 3+4/2 2/2 3+4/2";
const CARDS_R = "R/3 R/3 R/2 O/4 V/4";
const STOMP = beat("k---c---k---c---", "--h---h---h---hh");
const E_MIN = "e f# g a b c d";

const fight = song({
  name: "Cards on the Table", where: "Fights on the road", by: "New", tempo: 144, bar: 16, mode: "e f# g a b c d d#",
  form: [
    { chords: CARDS_C, band: { shawm: [10, CARDS], lute: [7, pat(CARDS_L)], bass: [8, pat(CARDS_R)], drum: [5, beat("k---c---k---c---")] } },
    { chords: CARDS_C, band: { flute: [11, CARDS], shawm: [5, under(CARDS, E_MIN)], lute: [7, pat(CARDS_L)], strings: [4, pat("r+f/3 r+f/3 r+f/10")], bass: [8, pat(CARDS_R)], drum: [5, STOMP] } },
    { chords: CARDS_CB, band: { flute: [11, CARDS_B], horn: [5, under(low(CARDS_B), E_MIN)], lute: [7, pat(CARDS_L)], strings: [4, pat("r+f/16")], bass: [8, pat("R/2 R/2 O/2 R/2 R/2 R/2 O/2 V/2")], drum: [5, STOMP] } },
    { chords: CARDS_C, band: { shawm: [10, CARDS], flute: [6, CARDS], lute: [7, pat(CARDS_L)], strings: [4, pat("r+f/3 r+f/3 r+f/10")], bass: [8, pat(CARDS_R)], drum: [5, STOMP] } },
    { chords: "Em D C D | Em D C D", band: { marimba: [14, "e5/2 g5/2 b5/2 g5/2 e5/2 g5/2 b5/4 | d5/2 f#5/2 a5/2 f#5/2 d5/2 f#5/2 a5/4 | c5/2 e5/2 g5/2 e5/2 c5/2 e5/2 g5/4 | d5/2 f#5/2 a5/2 f#5/2 d5/8 | e5/2 g5/2 b5/2 g5/2 e5/2 g5/2 b5/4 | d5/2 f#5/2 a5/2 f#5/2 d5/2 f#5/2 a5/4 | c5/2 e5/2 g5/2 e5/2 c5/2 e5/2 g5/4 | d5/2 f#5/2 a5/2 f#5/2 d5/8"], lute: [5, pat(CARDS_L)], bass: [8, pat(CARDS_R)], drum: [5, STOMP] } },
  ],
});

/* ---------- in the castle: a saltarello, the hopping dance, in D ---------- */

const DUEL_A = "d5/4 d5/2 f5/2 e5/2 d5/2 | a4/4 c5/2 d5/6 | c5/4 c5/2 e5/2 d5/2 c5/2 | g4/4 a4/2 c5/6";
const DUEL_Z = "d5/4 d5/2 f5/2 e5/2 d5/2 | f5/4 g5/2 a5/6 | g5/4 f5/2 e5/4 c5/2 | d5/10 -/2";
const DUEL_B = "a5/4 g5/2 f5/6 | g5/4 f5/2 e5/6 | f5/4 e5/2 d5/6 | e5/10 -/2 | a5/4 g5/2 f5/6 | bb5/4 a5/2 g5/6 | a5/4 g5/2 f5/4 d5/2 | e5/10 -/2";
const DUEL = `${DUEL_A} | ${DUEL_Z}`;
const DUEL_C = "Dm Dm C C | Dm F C Dm";
const DUEL_CB = "F C Bb A | F Gm Dm A";
const DUEL_L = "0/4 3+4/2 1/4 3+4/2";
const HOP = beat("k---t-k-k-t-", "--h-----h---");
const D_MIN = "d e f g a bb c";

const duel = song({
  name: "Steel on Stone", where: "Fights in the castle", by: "New", tempo: 152, bar: 12, beat: 6, mode: "d e f g a bb c c#",
  form: [
    { chords: DUEL_C, band: { shawm: [10, DUEL], lute: [7, pat(DUEL_L)], bass: [8, pat("R/4 R/2 V/4 R/2")], drum: [5, beat("k---t-k---t-")] } },
    { chords: DUEL_C, band: { flute: [11, DUEL], shawm: [5, under(DUEL, D_MIN)], lute: [7, pat(DUEL_L)], strings: [4, pat("r+f/12")], bass: [8, pat("R/4 R/2 V/4 R/2")], drum: [5, HOP] } },
    { chords: DUEL_CB, band: { flute: [11, DUEL_B], horn: [5, under(low(DUEL_B), D_MIN)], lute: [7, pat(DUEL_L)], strings: [4, pat("r+f/12")], bass: [8, pat("R/2 R/2 R/2 V/2 R/2 R/2")], drum: [5, HOP] } },
    { chords: DUEL_C, band: { shawm: [10, DUEL], flute: [6, DUEL], lute: [7, pat(DUEL_L)], strings: [4, pat("r+f/12")], bass: [8, pat("R/2 R/2 R/2 V/2 R/2 R/2")], drum: [5, HOP] } },
    { chords: DUEL_CB, band: { horn: [11, low(DUEL_B)], dulcimer: [5, pat("2/2 3/2 4/2 5/2 4/2 3/2")], strings: [4, pat("r+f/12")], bass: [8, pat("R/2 R/2 R/2 V/2 R/2 R/2")], drum: [5, HOP] } },
  ],
});

/* ---------- a boss: a bell, a choir, and a bass that creeps downstairs ---------- */

const DOOR_A = "d5/12 eb5/4 | d5/8 a4/8 | bb4/12 a4/4 | a4/16 | d5/12 eb5/4 | f5/8 ab5/8 | g5/8 eb5/8 | d5/16";
const DOOR_B = "f5/2 e5/2 f5/4 a5/4 g5/4 | e5/2 d5/2 e5/4 a5/4 g5/4 | f5/2 e5/2 f5/4 a5/4 g5/4 | d5/2 c5/2 d5/4 g5/4 f5/4 | d5/2 c5/2 d5/4 f5/4 g5/4 | a5/8 e5/8 | bb5/8 g5/4 bb5/4 | a5/12 -/4";
const DOOR_C = "Dm Dm Gm Dm | Dm Bdim Eb Dm";
const DOOR_CB = "Dm A F G | Bb A Gm A";
const DOOR_LOW = "d3/4 d3/4 d3/4 d3/4 | c#3/4 c#3/4 c#3/4 c#3/4 | c3/4 c3/4 c3/4 c3/4 | b2/4 b2/4 b2/4 b2/4 | bb2/4 bb2/4 bb2/4 bb2/4 | a2/4 a2/4 a2/4 a2/4 | g2/4 g2/4 g2/4 g2/4 | a2/4 a2/4 a2/4 a2/4";
const CREEP = "0/2 0/2 1/2 0/2 2/2 1/2 3/2 1/2";
const DREAD = beat("b-------b-----b-", "----s-------s---");

const boss = song({
  name: "The Big Door", where: "Bosses", by: "New", tempo: 132, bar: 16, mode: "d eb e f g ab a bb b c c#", hall: 1.35,
  form: [
    { chords: DOOR_C, band: { ghosts2: [8, DOOR_A], cello: [6, pat(CREEP)], bass: [8, pat("R/8 R/8")], tower: [4, pat("2/4 -/28")], drum: [4, beat("b-------b-----b-")] } },
    { chords: DOOR_C, band: { horn: [11, DOOR_A], choir: [5, pat("x+y+z/16")], cello: [6, pat(CREEP)], bass: [8, pat("R/4 R/4 R/4 R/4")], tower: [4, pat("2/4 -/28")], drum: [4, DREAD] } },
    { chords: DOOR_CB, band: { flute: [11, DOOR_B], choir: [5, pat("x+y+z/16")], strings: [4, pat("r+f/2' -/2 r+f/2' -/2 r+f/2' -/2 r+f/2' -/2")], bass: [8, DOOR_LOW], drum: [5, beat("b---s---b-b-s---", "--h---h---h---h-")] } },
    { chords: DOOR_CB, band: { shawm: [11, DOOR_B], choir: [6, pat("x+y+z/16")], dulcimer: [4, pat("2/2 3/2 4/2 5/2 4/2 3/2 4/2 3/2")], bass: [8, DOOR_LOW], tower: [3, pat("2/4 -/60")], drum: [5, beat("b---s---b-b-s-ss", "--h---h---h---h-")] } },
  ],
});

/* ---------- Lord Umber: his own tune, and then the one he stole ---------- */

const UMBER_A = "a5/2 a5/2 bb5/4 a5/4 f5/4 | g5/2 g5/2 a5/4 g5/4 eb5/4 | f5/2 f5/2 g5/4 f5/4 d5/4 | e5/8 c#5/8 | a5/2 a5/2 bb5/4 a5/4 f5/4 | g5/2 g5/2 a5/4 bb5/4 g5/4 | a5/4 f5/4 e5/4 c#5/4 | d5/12 -/4";
const UMBER_HER = "f5/6 g5/2 a5/8 | d6/8 a5/8 | bb5/4 a5/4 g5/8 | f5/12 -/4 | f5/6 g5/2 a5/8 | d6/6 c6/2 bb5/8 | a5/8 f5/4 e5/4 | d5/12 -/4";
const UMBER_C = "Dm Eb Bb A | Dm Gm Dm,A Dm";
const UMBER_CH = "Dm Dm Gm Dm | F Bb Dm,A Dm";
const MARCH = "R/2 R/2 O/2 R/2 R/2 R/2 O/2 V/2";

const umber = song({
  name: "He Swallowed the Lamp", where: "Lord Umber, at the very top", by: "New", tempo: 148, bar: 16, mode: "d eb e f g a bb c c#", hall: 1.3,
  form: [
    { chords: UMBER_C, band: { horn: [10, low(UMBER_A)], strings: [5, pat("r+f/2' -/2 r+f/2' -/2 r+f/2' -/2 r+f/2' -/2")], bass: [8, pat(MARCH)], tower: [4, pat("2/4 -/60")], drum: [5, beat("b---s---b-b-s---")] } },
    { chords: UMBER_C, band: { shawm: [11, UMBER_A], horn: [5, under(low(UMBER_A), D_MIN)], choir: [5, pat("x+y+z/16")], bass: [8, pat(MARCH)], drum: [5, beat("b---s---b-b-s---", "h-h-h-h-h-h-h-h-")] } },
    { chords: UMBER_CH, band: { ghosts2: [9, UMBER_HER], dulcimer: [5, pat("0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2")], cello: [5, pat("0/16")], bass: [6, pat("R/16")], tower: [3, pat("2/4 -/60")], drum: [3, beat("b-------b-------")] } },
    { chords: UMBER_CH, band: { flute: [12, UMBER_HER], horn: [6, under(low(UMBER_HER), D_MIN)], choir: [6, pat("x+y+z/16")], dulcimer: [4, pat("2/2 3/2 4/2 5/2 4/2 3/2 4/2 3/2")], bass: [8, pat(MARCH)], drum: [5, beat("b---s---b-b-s-ss", "h-h-h-h-h-h-h-h-")] } },
  ],
});

/* ================ sitting down, and going home ================ */

/* ---------- a fire: in F, for putting your feet up ---------- */

const KETTLE_A = "c5/8 a4/4 | d5/8 c5/4 | g4/4 a4/4 bb4/4 | a4/12 | c5/8 a4/4 | d5/8 f5/4 | e5/4 d5/4 g4/4 | a4/12";
const KETTLE_Z = "c5/8 a4/4 | d5/8 c5/4 | g4/4 a4/4 bb4/4 | a4/12 | c5/8 a4/4 | d5/8 f5/4 | e5/4 d5/4 e5/4 | f5/12";
const KETTLE_B = "a5/8 g5/4 | f5/8 d5/4 | e5/4 f5/4 g5/4 | c5/12 | a5/8 g5/4 | f5/8 e5/4 | d5/4 e5/4 f5/4 | g5/12";
const KETTLE_C = "F Bb C F | F Bb C F";
const KETTLE_CB = "F Dm C Am | F Dm Bb C";

const camp = song({
  name: "Kettle On", where: "A fire, the peddler, anywhere safe", by: "New", tempo: 82, bar: 12, mode: "f g a bb c d e",
  form: [
    { chords: KETTLE_C, band: { lute2: [16, high(KETTLE_A)], lute: [5, pat("0/4 2/4 3/4")] } },
    { chords: KETTLE_C, band: { flute: [8, high(KETTLE_Z)], lute: [6, pat("0/2 2/2 3/2 4/2 3/2 2/2")], strings: [3, pat("r+f/12")], bass: [6, pat("R/12")] } },
    { chords: KETTLE_CB, band: { ocarina: [8, KETTLE_B], lute: [6, pat("0/2 2/2 3/2 4/2 3/2 2/2")], strings: [4, pat("r+f/12")], bass: [6, pat("R/8 V/4")], chime: [3, pat("-/8 5/4")] } },
    { chords: KETTLE_C, band: { flute: [8, high(KETTLE_Z)], ocarina: [4, under(high(KETTLE_Z), "f g a bb c d e")], lute: [6, pat("0/2 2/2 3/2 4/2 3/2 2/2")], strings: [3, pat("r+f/12")], bass: [6, pat("R/8 V/4")] } },
  ],
});

/* ---------- the ending: her tune, and the town's, with everybody in ---------- */

const HILLS_B = "b5/6 c#6/2 d6/8 | c#6/6 b5/2 a5/8 | b5/4 a5/4 g5/8 | a5/12 -/4 | b5/6 a5/2 g5/8 | a5/6 g5/2 f#5/8 | g5/4 f#5/4 e5/4 g5/4 | a5/12 -/4";

const won = song({
  name: "Every Hill", where: "The ending", by: "New", tempo: 120, bar: 16, mode: "d e f# g a b c#",
  form: [
    { chords: "D D G D | D G D,A D", band: { ocarina: [9, TOWN_HER], harp: [6, pat("0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2")], strings: [4, pat("r+f/16")], bass: [6, pat("R/8 V/8")] } },
    { chords: "D D G D | D G D,A D", band: { horn: [11, low(TOWN_HER)], flute: [6, TOWN_HER], lute: [6, pat(SKY_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], chime: [3, pat("5/8 4/8")], drum: [4, TREAD] } },
    { chords: "G A G D | G D Em A", band: { flute: [10, HILLS_B], ocarina: [5, under(HILLS_B, D_MIX)], lute: [6, pat(SKY_L)], strings: [4, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], drum: [4, TREAD] } },
    { chords: TOWN_C, band: { flute: [9, TOWN], ocarina: [5, under(TOWN, D_MIX)], lute: [6, pat(TOWN_L)], horn: [4, pat("0/8 1/8", 12)], bass: [7, pat("R/4 O/4 V/4 O/4")], drum: [4, beat("k---c-h-k-k-c-h-", "j---j---j---j---")] } },
    { chords: "D D G D | D G D,A D", band: { flute: [11, TOWN_HER], ocarina: [5, under(TOWN_HER, D_MIX)], horn: [6, low(TOWN_HER)], lute: [6, pat(SKY_L)], strings: [5, pat("r+f/16")], bass: [7, pat("R/4 R/2 R/2 V/4 R/4")], chime: [3, pat("5/4 4/4 5/4 6/4")], drum: [4, TREAD] } },
  ],
});

/* ================ the book ================
   In the order you'd meet them. `fight` names the tune for a fight there;
   the bosses don't have one, because they are one. */

export const TUNES = { title, story, kingdom, seaside, desert, forest, field, fight, grounds, halls, cellars, tower, duel, boss, umber, camp, roof, won };

export const tuneSteps = (t) => Math.max(...t.parts.map((p) => p.steps));
export const TUNE_IDS = Object.keys(TUNES);
