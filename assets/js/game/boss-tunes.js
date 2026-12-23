/*
  The Long Road to Dawnspire: whoever's at the end of the road.

  One tune each, and each does what its owner does. The Landlord goes
  sideways and knocks. The Undertow comes up a step every time round. The
  Two Kings can't agree who's first.
  score.js explains the shorthand. In each part `band` is how the fight
  starts, and `more` is who joins in when it's going badly.
*/

import { song, jingle, play, pad, bass, under, same, thread, answer, beat, sizes } from "./score.js?v=k3";

const low = (text) => text.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) - 1}/`);
const LOW = { lo: 36, hi: 50 };

/* ---------- the Landlord: a tango, because it goes sideways ----------
   Two steps this way and one step back. His claws keep time, and every
   so often somebody knocks three times. That's the rent. */

export const landlord = () => {
  const KNOCK = "-/16";
  const A = `d5/2 eb/2 d/2 c#/2 d/4 g/4 | bb/6 a/2 g/4 -/4 | c/2 d/2 c/2 b4/2 c5/4 eb/4 | g/6 f/2 d/4 -/4
    | eb/2 f/2 eb/2 d/2 eb/4 g/4 | c6/6 bb5/2 a/4 g/4 | f#/2 g/2 a/2 f#/2 eb/4 c/4`;
  const A1 = `${A} | d/4 d/2' d/2' d/4' -/4`;
  const A2 = `${A} | g/4 g/2' g/2' g/4' -/4`;
  const B = `f5/6 g/2 f/4 d/4 | g/6 a/2 bb/8 | a/4 c6/4 bb5/2 a/2 g/4 | f/10 -/2 f/2 g/2
    | bb/6 a/2 g/4 d/4 | eb/2 f/2 g/2 a/2 bb/4 g/4 | a/4 c#6/4 bb5/2 a/2 g/2 e/2 | a/8 f#/4 d/4`;
  const TURN = "g4/2 g/2 bb/2 g/2 d5/4 -/4 | g4/2 g/2 bb/2 g/2 db5/4 -/4 | a4/2 a/2 c5/2 a4/2 eb5/4 d/4 | c/2 bb4/2 a/2 f#/2 d5/4 -/4";
  const CA = "Gm Gm Cm Gm/D | Eb Cm6 D7b9 D7";
  const CZ = "Gm Gm Cm Gm/D | Eb Cm6 D7b9 Gm";
  const CB = "Bb Eb F7 Bb | Gm Cm7 A7 D7";
  // Long, short, step, step.
  const SIDE = bass(["R/6 V/2 R/4 V/4"], { "-1": "R/4 R/2' R/2' R/4' -/4" }, LOW);
  const WALK = bass(["R/4 R/4 V/4 w/4"], { "-1": "R/4 R/2' R/2' R/4' -/4" }, LOW);
  const LEAN = (n = 3) => play(["-/2 c/2' -/2 c/2' c/2' -/2 c/2' -/2"], { "-1": "c/4 c/2' c/2' c/4' -/4" }, { lo: 55, hi: 70, n });
  const CLAWS = ["k-----k-n---k---", "x--x--x-x---x-xX"];
  const DOOR = ["k-----k---------", "x--x--x-----w-ww"];
  const RENT = ["w---w-w-w-------"];
  const kit = (extra = []) => beat([CLAWS[0], CLAWS[1], ...extra], { 2: DOOR, 4: DOOR, 8: RENT });
  return song({
    name: "Rent Day", where: "The Landlord", by: "New", tempo: 126, bar: 16, mode: "G A Bb C D Eb F#", hall: 1.2, settled: true,
    ...sizes([
      { intro: true, chords: "Gm Eb7 D7b9 D7", band: { keys: [9, "g4/2 g/2 bb/2 g/2 d5/4 -/4 | g4/2 g/2 bb/2 g/2 db5/4 -/4 | a4/2 a/2 c5/2 a4/2 eb5/4 d/4 | d/4 d/2' d/2' d/4' -/4"], low: [9, SIDE], drum: [5, beat(["k-----k-n---k---", "------------w-ww"], { 4: RENT })] }, more: { strings: [6, pad(55, 72)] } },
      { chords: CA, band: { strings: [11, A1], keys: [7, LEAN()], low: [9, SIDE], drum: [5, kit()] }, more: { ocarina: [6, answer(76, 86, { least: 7 })], cello: [6, thread(50, 62)] } },
      { chords: CZ, band: { ocarina: [10, A2], strings: [7, under(3, { least: 2 })], keys: [7, LEAN()], low: [9, SIDE], drum: [5, kit()] }, more: { squeeze: [4, play(["c/6 c/2' c/8"], {}, { lo: 55, hi: 70, n: 3 })], horn: [6, thread(50, 62)] } },
      { chords: CB, mode: "Bb C D Eb F G A", band: { flute: [10, B], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2"], {}, { lo: 53, hi: 67, n: 3 })], low: [9, WALK], drum: [5, beat(CLAWS, { 4: DOOR, 8: ["k---n---n-n-nnnn"] })] }, more: { strings: [7, pad(55, 72)], cello: [7, under(12, { least: 3 })] } },
      { chords: CZ, band: { strings: [11, A2], ocarina: [8, under(-3, { least: 2 })], keys: [7, LEAN()], low: [9, SIDE], drum: [6, kit()] }, more: { cello: [8, same(-12)], horn: [6, pad(52, 65)], squeeze: [4, play(["c/6 c/2' c/8"], {}, { lo: 55, hi: 70, n: 3 })] } },
      { chords: "Gm Eb7 D7b9 D7", band: { cello: [11, TURN], keys: [7, LEAN()], low: [9, SIDE], drum: [5, beat(["k-----k-n---k---", "------------w-ww"], { 4: RENT })] }, more: { strings: [6, play(["4/1 5/1 4/1 5/1 4/1 5/1 4/1 5/1 4/1 5/1 4/1 5/1 4/1 5/1 4/1 5/1"], {}, { lo: 55, hi: 67, n: 3 })] } },
    ]),
  });
};

/* ---------- the Undertow: it comes up ----------
   The same tune four times, a step higher each time, over a piano that
   goes up and comes back like water on a wall. Then it lets go, all the way
   to the bottom, and starts again. */

export const undertow = () => {
  const A = `g5/8 ab/4 | g/4 eb/4 c/4 | f/8 g/4 | f/4 d/4 b4/4 | c5/4 eb/4 g/4 | c6/8 bb5/4 | ab/4 f/4 db/4 | d/8 -/4`;
  const A2 = `g5/8 ab/4 | g/4 eb/4 c/4 | f/8 g/4 | f/4 d/4 b4/4 | c5/4 eb/4 g/4 | c6/6 bb5/2 ab/4 | g/6 ab/2 b4/4 | c5/8 -/4`;
  const B = "ab4/4 c5/4 eb/4 | d/8 b4/4 | g/4 f/4 d/4 | g/12 | ab/4 c5/4 f/4 | eb/6 d/2 c/4 | f/4 d/4 b4/4 | d5/8 -/4";
  const FALL = "bb5/4 ab/4 eb/4 | a/4 f#/4 d/4 | ab/4 f/4 db/4 | g/4 f/4 d/4";
  const CA = "Cm Ab Fm G7 | Cm Ab Db G7";
  const CZ = "Cm Ab Fm G7 | Cm Ab G7 Cm";
  const CB = "Abmaj7 G7 Bdim7 G7 | Fm Cm/Eb G7/D G7";
  const WAVE = (o = {}) => play(["0/1 1/1 2/1 3/1 4/1 5/1 6/1 5/1 4/1 3/1 2/1 1/1"], {}, { lo: 50, hi: 68, n: 4, ...o });
  const SWELL = play(["0/2 2/2 3/2 4/2 3/2 2/2"], {}, { lo: 50, hi: 68, n: 4 });
  const PULL = bass(["R/6 R/2 V/4", "R/6 R/2 w/4"], {}, LOW);
  const DEEP = "b-----b-q---";
  return song({
    name: "High Tide", where: "The Undertow", by: "New", tempo: 138, bar: 12, mode: "C D Eb F G Ab Bb", hall: 1.45, settled: true,
    ...sizes([
      { up: -4, intro: true, chords: "Cm Cm Db G7", band: { keys: [8, WAVE()], low: [9, bass(["R/12"], {}, LOW)], drum: [6, beat("b-----------", { 4: "b---b-b-bbbb" })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { up: -3, chords: CA, band: { cello: [12, low(A)], keys: [7, SWELL], low: [9, bass(["R/12"], {}, LOW)], drum: [5, beat("b-----b-----", { 8: "b---b-b-bbbb" })] }, more: { strings: [6, pad(55, 70)] } },
      { up: -2, chords: CZ, band: { strings: [11, A2], keys: [7, WAVE()], low: [9, PULL], drum: [5, beat(DEEP, { 8: "b---q-q-QQQQ" })] }, more: { cello: [8, same(-12)], ghosts: [4, pad(57, 72, 2)] } },
      { up: -1, chords: CB, band: { flute: [10, B.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + 1}/`)], keys: [7, WAVE()], cello: [8, thread(48, 60)], low: [9, PULL], drum: [5, beat([DEEP, "--h--h--h--h"], { 8: "b-q-Q-q-QQQQ" })] }, more: { strings: [7, play(["c/2' -/2 c/2' -/2 c/2' -/2"], {}, { lo: 55, hi: 72, n: 3 })], horn: [6, pad(50, 64)] } },
      { up: 0, chords: CZ, band: { ocarina: [11, A2], strings: [8, under(3, { least: 2 })], keys: [7, WAVE()], cello: [7, thread(48, 60)], low: [10, bass(["R/4 R/2 R/2 V/2 w/2"], {}, LOW)], drum: [6, beat(["b---q-b-q-q-", "--h--h--h--h"], { 1: "z---q-b-q-q-", 8: "b-b-b-q-QQQQ" })] }, more: { flute: [7, same(12)], horn: [7, under(12, { least: 3 })], choir: [5, pad(57, 74)] } },
      { up: 0, chords: "Abm/Eb D7 Db7 G7", band: { strings: [11, FALL], keys: [7, WAVE()], low: [9, bass(["R/12"], { 4: "R/4 R/4 V/4" }, LOW)], drum: [5, beat("b-----------", { 4: "z-----------" })] }, more: { cello: [8, same(-12)], ghosts: [5, pad(57, 72, 2)] } },
    ]),
  });
};

/* ---------- Becalyn, with something in her ----------
   Her own tune, three steps up, a jump and the long way down, with a beat
   missing out of every bar. Halfway through she gets a word in: it's in the
   major again, by itself, and very nearly gets to the end. */

export const becalyn = () => {
  const HERS = "f5/2 g/2 a/4 d6/6 | a5/2 bb/2 a/2 g/2 f/6 | g/2 a/2 bb/4 d6/6 | c#6/2 bb5/2 a/2 g/2 e/6 | f/2 g/2 a/4 d6/6";
  const A = `${HERS} | eb6/2 d/2 c/2 bb5/2 g/6 | a/2 bb/2 a/2 g/2 e/2 c#/4 | d/8 -/6`;
  const IT = `d5/2 eb/2 d/4 ab/6 | g/2 ab/2 g/4 eb/6 | d/2 eb/2 d/4 a/6 | c6/2 bb5/2 ab/4 gb/6
    | bb/2 a/2 g/4 d/6 | bb/2 ab/2 g/4 eb/6 | e/2 f/2 e/4 bb/6 | a/2 g/2 e/4 c#/6`;
  const HER = "f#5/6 g/2 a/6 | d6/8 a5/6 | b/4 a/4 g/6 | f#/8 -/6 | f#/6 g/2 a/6 | d6/4 c#/4 b5/6 | a/4 g/4 eb/6 | d/8 -/6";
  const TURN = "a5/2 bb/2 a/4 g#/6 | a/2 bb/2 a/4 d6/6 | bb5/2 a/2 g/4 eb/6 | e/2 g/2 bb/2 c#6/8";
  const CA = "Dm Bbmaj7 Gm A7 | Dm Ebmaj7 A7 Dm";
  const CI = "Dm Ebmaj7 Dm Ab7 | Gm Ebmaj7 C7 A7b9";
  const CH = "D Bm7 G D/F# | D Gmaj7 Eb7 Dm";
  const RUN = bass(["R/2 R/2 O/2 R/2 R/2 V/2 w/2"], {}, LOW);
  const TOLL = bass(["R/8 R/6"], {}, LOW);
  const SAW = (n = 3) => play(["0/2' 0/2' 1/2' 0/2' 2/2' 1/2' 0/2'"], {}, { lo: 50, hi: 64, n });
  const TURNED = play(["0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 0/1 2/1 4/1 5/1 4/1 2/1"], {}, { lo: 50, hi: 68, n: 4 });
  const KIT = ["b---n---b-n---", "h-h-h-h-h-h-h-"];
  // The third stage: nothing's holding back.
  const HEAVY = ["b---n---b-n-b-", "h-hhh-h-h-hhh-"];
  const KETTLE = bass(["R/8 V/2 R/2 R/2", "R/8 R/2 V/2 w/2"], {}, { lo: 38, hi: 50 });
  const BOX = "f#6/6 g/2 a/6 | d6/8 a5/6 | b/4 bb/4 g/6 | f/14";
  return song({
    name: "What the Light Woke", where: "Becalyn, on the way home", by: "New", tempo: 160, bar: 14, beat: 4, mode: "D E F G A Bb C", hall: 1.4, settled: true,
    ...sizes([
      { intro: true, chords: "D Bm7 Gm A7b9", mode: "D E F# G A B C#", band: { harp: [9, "f#5/6 g/2 a/6 | d6/8 a5/6 | b/4 bb/4 g/6 | f/14"], low: [7, bass(["-/14", "-/14", "R/14", "R/8 R/6"], {}, LOW)], drum: [6, beat("--------------", { 3: "b-------------", 4: "b---b---q-q-QQ" })] }, more: { ghosts: [5, pad(57, 74, 2)] } },
      { chords: CA, band: { strings: [11, A], keys: [7, SAW()], low: [9, RUN], drum: [5, beat(KIT[0], { 8: "b---n---q-q-QQ" })] }, more: { cello: [8, same(-12)], drum: [6, beat(KIT, { 8: "b---n---q-q-QQ" })] }, most: { horn: [8, same(-12)], choir: [6, pad(57, 74, 3)], kettle: [6, KETTLE], drum: [7, beat(HEAVY, { 1: ["z---n---b-n-b-", HEAVY[1]], 8: "b-n-b-n-q-q-QQ" })] } },
      { chords: CI, mode: "D Eb F G A Bb C", band: { cello: [12, low(IT)], strings: [7, play(["-/4 c/2' -/2 c/2' -/2 c/2'"], {}, { lo: 57, hi: 72, n: 3 })], low: [9, RUN], drum: [5, beat(["b-b-n---b-n---"], { 8: "b---n---rrrrrr" })] }, more: { horn: [7, same(-12)], choir: [5, pad(57, 74)], keys: [6, TURNED] }, most: { organ: [6, same(0)], kettle: [6, KETTLE], drum: [7, beat(["b-b-n---b-n-b-", "h-h-h-h-h-h-h-"], { 1: ["z-b-n---b-n-b-"], 8: "b---n---rrrrrr" })] } },
      { chords: CH, mode: "D E F# G A B C#", band: { flute: [10, HER], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2"], { 8: "0/8 -/6" }, { lo: 52, hi: 69, n: 4 })], low: [5, TOLL], drum: [4, beat("--------------", { 7: "b-------------", 8: "b---b---q-q-QQ" })] }, more: { cello: [6, thread(50, 62)], strings: [4, pad(55, 70, 2)] } },
      { up: 1, chords: CA, band: { ocarina: [11, A], strings: [9, under(3, { least: 2 })], keys: [7, TURNED], low: [10, RUN], drum: [6, beat(KIT, { 1: "z---n---b-n---", 8: "b-n-b-n-q-q-QQ" })] }, more: { cello: [8, same(-12)], choir: [5, pad(57, 74)], horn: [6, thread(50, 62)] }, most: { flute: [7, same(12)], horn: [8, same(-12)], organ: [5, pad(55, 72)], kettle: [6, KETTLE], drum: [7, beat(HEAVY, { 1: ["z---n---b-n-b-", HEAVY[1]], 5: ["z---n---b-n-b-", HEAVY[1]], 8: "b-n-b-n-q-q-QQ" })] } },
      { chords: "Dm Dm/F Ebmaj7 A7b9", band: { strings: [11, TURN], keys: [7, TURNED], low: [9, TOLL], drum: [5, beat("b-------b-----", { 4: "b---n---rrrrrr" })] }, more: { cello: [8, same(-12)], ghosts: [5, pad(57, 74, 2)] }, most: { horn: [8, same(-12)], organ: [6, pad(50, 67)], kettle: [6, KETTLE], drum: [7, beat(["b---b---b-b-b-"], { 4: "b-n-b-n-rrrrrr" })] } },
    ]),
  });
};

// And after. It starts where the fight stopped, finds its missing beat, and
// lets the sun in. Once through, and then it's quiet.
export const cured = () => song({
  name: "Only Her", where: "Becalyn, cured", by: "New", tempo: 72, bar: 12, mode: "D E F# G A B C#", hall: 1.4, calm: true, once: true, settled: true,
  simple: [
    { chords: "Dm Bbmaj7 Gm A7sus4", mode: "D E F G A Bb C", band: { keys: [9, "f5/6 g/2 a/4 | d6/8 a5/4 | bb/4 a/4 g/4 | e/8 -/4"], felt: [6, play(["0/4 2/4 3/4"], {}, { lo: 50, hi: 68, n: 4 })] } },
    { chords: "D Bm7 Gmaj7 D/F# | Em7 D/F# Gadd9,Gadd9,A7 D", band: { flute: [10, "f#5/6 g/2 a/4 | d6/8 a5/4 | b/4 a/4 g/4 | f#/12 | g/6 f#/2 e/4 | a/8 d/4 | b4/4 d5/4 c#/4 | d/12"], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 2/2"], { 8: "0/2 1/2 2/2 3/6" }, { lo: 50, hi: 68, n: 4 })], cello: [6, thread(50, 62)], low: [6, bass(["R/12"], {}, LOW)] } },
  ],
});

/* ---------- the Pond Man, standing up ----------
   His slow tune, the one he falls asleep to, in the minor and at a walk
   that shakes the lilies. Frogs in the gaps. */

export const pondman = () => {
  const HEAD = "g4/6 eb/2 bb4/8 | ab/4 g/4 f/8 | g/6 eb/2 c5/8 | bb4/4 ab/4 g/8 | c5/6 bb4/2 eb5/8 | d/4 c/4 bb4/8";
  const A = `${HEAD} | ab4/4 c5/4 bb4/4 f/4 | g/12 -/4`;
  const A2 = `${HEAD} | ab4/4 c5/4 b4/4 d5/4 | c5/12 -/4`;
  const B = "c5/4 d/4 eb/8 | d/4 eb/4 f/8 | eb/4 f/4 g/4 bb/4 | g/12 -/4 | ab/6 g/2 f/4 g/4 | f/6 eb/2 d/4 bb4/4 | b4/4 d5/4 f/4 ab/4 | g/12 -/4";
  const CA = "Cm7 Fm7 Abmaj7 Eb/G | Ab Gm7 Fm7 G7";
  const CZ = "Cm7 Fm7 Abmaj7 Eb/G | Ab Gm7 Fm7,G7 Cm";
  const CB = "Ab Bb Cm Eb/G | Ab Bb G7/B G7";
  const OOM = bass(["R/4' -/4 V/4' -/4", "R/4' -/4 V/4' w/4"], {}, LOW);
  const TREAD = bass(["R/6 R/2 V/4 w/4"], {}, LOW);
  const FROG = play(["-/4 c/2' -/4 c/2' c/2' -/2", "-/4 c/2' -/2 c/2' -/2 c/2' -/2"], {}, { lo: 57, hi: 70, n: 3 });
  const DRIP = play(["-/2 5/2' -/4 6/2' -/2 4/2' -/2", "-/6 7/2' 6/2' -/2 5/2' -/2"], {}, { lo: 53, hi: 67, n: 4 });
  const KIT = ["b-------q-------", "----w--w----w---"];
  return song({
    name: "The Pond Stood Up", where: "The Pond Man", by: "New", tempo: 112, bar: 16, mode: "C D Eb F G Ab Bb", hall: 1.35, settled: true,
    ...sizes([
      { intro: true, chords: "Cm7 Cm7 Fm7 G7", band: { marimba: [8, DRIP], low: [9, OOM], drum: [5, beat(KIT, { 4: "b---q---q-q-QQQQ" })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { chords: CA, band: { cello: [12, A], harp: [7, FROG], low: [9, OOM], drum: [5, beat(KIT)] }, more: { marimba: [6, DRIP], strings: [5, pad(55, 70)] } },
      { chords: CZ, band: { strings: [11, A2.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + 1}/`)], cello: [8, same(-12)], harp: [7, FROG], low: [9, OOM], drum: [5, beat(KIT, { 8: ["b---q---q-q-QQQQ"] })] }, more: { marimba: [6, DRIP], horn: [6, thread(50, 62)] } },
      { chords: CB, band: { strings: [11, B], cello: [8, under(12, { least: 2 })], harp: [7, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2"], {}, { lo: 50, hi: 68, n: 4 })], low: [9, TREAD], drum: [5, beat(["b-------q---q---", "--h---h---h---h-"], { 8: "b-b-q-q-QQQQQQQQ" })] }, more: { choir: [5, pad(57, 74)], flute: [6, same(12)] } },
      { chords: CZ, band: { ocarina: [10, A2.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + 1}/`)], strings: [8, under(3, { least: 2 })], cello: [8, same(-12)], keys: [7, FROG], low: [10, TREAD], drum: [6, beat(["b---n---q---n---", "--h---h---h---h-"], { 1: "z---n---q---n---", 8: "b---n---q-q-QQQQ" })] }, more: { horn: [7, same(-12)], choir: [5, pad(57, 74)], marimba: [6, DRIP] } },
      { chords: "Abmaj7 G7 Fm7 G7", band: { marimba: [11, "c5/2 eb/2 g/2 eb/2 c6/4 g5/4 | b4/2 d5/2 f/2 d/2 b/4 g/4 | ab4/2 c5/2 eb/2 c/2 ab/4 f/4 | g/2 f/2 d/2 f/2 g/4 -/4"], low: [9, OOM], drum: [5, beat(KIT, { 4: "b---q---q-q-QQQQ" })] }, more: { cello: [7, thread(48, 60)], ghosts: [5, pad(57, 72, 2)] } },
    ]),
  });
};

/* ---------- and when it goes the other way ----------
   Four bars of being very sorry for you, a wrong note, and the right one. */

export const over = () => jingle({
  name: "Never Mind", where: "Game over", by: "New", tempo: 92, bar: 16, mode: "G A Bb C D Eb F", hall: 1.3,
  form: [{ chords: "Gm Eb Am7b5,D7 Gm", band: {
    strings: [10, "d6/6 c/2 bb5/4 a/4 | g/6 a/2 bb/4 g/4 | eb/4 c/4 d/4 f#/4 | g/8 -/8"],
    cello: [8, "bb4/8 g4/8 | g4/6 f/2 eb/8 | c5/8 a4/4 c5/4 | bb4/8 -/8"],
    keys: [7, play(["0/4 1/4 2/4 1/4"], { 4: "c/8 -/8" }, { lo: 53, hi: 67, n: 3 })],
    low: [8, "g2/16 | eb2/16 | a2/8 d2/8 | g2/8 -/8"],
    marimba: [9, "-/16 | -/16 | -/16 | -/10 f#4/2' -/2 g4/2'"],
  } }],
});

/* ---------- she grows ----------
   Six bars, each a step up on the last. Then the fight. */

export const grows = () => jingle({
  name: "Taller", where: "Becalyn, just before", by: "New", tempo: 160, bar: 14, mode: "D Eb F G A Bb C", hall: 1.4, settled: true,
  form: [{ chords: "Dm Ebmaj7 E7 Fm Gb7 A7b9", band: {
    strings: [10, "f5/2 g/2 a/4 d6/6 | g5/2 a/2 bb/4 eb6/6 | g#5/2 a/2 b/4 e6/6 | ab5/2 bb/2 c6/4 f/6 | bb5/2 c6/2 db/4 gb/6 | g/6 e/4 c#/4"],
    cello: [9, same(-24)], choir: [6, pad(57, 74, 3)],
    keys: [7, play(["0/1 1/1 2/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1"], {}, { lo: 50, hi: 68, n: 4 })],
    low: [10, bass(["R/8 R/6"], { 6: "R/4 R/4 R/2 R/2 R/2" }, LOW)],
    drum: [7, beat("b-------------", { 3: "b-------b-----", 4: "b---b---b-----", 5: "b---b---b-b-b-", 6: "b-b-b-b-rrrrrr" })],
  } }],
});

/* ---------- the Captain: never the same trick twice ----------
   A march with its chin up. The tune's the same every time and somebody
   else always has it. */

export const captain = () => {
  const A = `e5/3 f#/1 g/4 b/4 a/2 g/2 | a/3 g/1 e/4 c/8 | d/3 e/1 f#/4 a/4 g/2 f#/2 | g/4 f#/2 e/2 d#/8
    | e/3 f#/1 g/4 b/4 c6/2 b5/2 | a/3 b/1 a/4 f#/4 d/4`;
  const A1 = `${A} | c/3 d/1 e/4 g/4 f#/2 e/2 | d#/2 d#/2 f#/2 f#/2 b/4 -/4`;
  const A2 = `${A} | c/3 d/1 e/4 d#/4 f#/4 | e/2 e/2 e/4 e/4 -/4`;
  const B = `g5/6 a/2 b/4 d6/4 | a5/6 g/2 f#/4 d/4 | e/4 g/4 c6/4 b5/4 | b/8 g/4 -/4 | c6/6 b5/2 a/4 e/4 | b/6 a/2 g/4 e/4 | f#/4 a/4 c6/4 a5/4 | b/2 b/2 a/2 a/2 f#/4 d#/4`;
  const CA = "Em Am D B7 | Em D Am B7"; const CZ = "Em Am D B7 | Em D Am,B7 Em";
  const CB = "G D/F# Cmaj7 G/B | Am Em D7 B7";
  const LEFT = bass(["R/4' V/4' R/4' w/4'"], { "-1": "R/2 R/2 R/4 R/4 -/4" }, LOW);
  const RIGHT = bass(["R/2 R/2 V/4 R/2 R/2 w/4"], { "-1": "R/2 R/2 R/4 R/4 -/4" }, LOW);
  const CHOP = play(["-/4 c/2' -/2 -/4 c/2' c/2'"], { "-1": "c/2' c/2' c/4' c/4' -/4" }, { lo: 55, hi: 70, n: 3 });
  const KIT = "b--rn-rrb-b-n-rr"; const END = "n-n-b---n---rrrr";
  return song({
    name: "Chin Up, Shoulders Back", where: "The Captain", by: "New", tempo: 138, bar: 16, mode: "E F# G A B C D", hall: 1.2, settled: true,
    ...sizes([
      { intro: true, chords: "Em Em Am B7", band: { low: [9, LEFT], drum: [6, beat("b--rn-rrb-b-n-rr", { 4: "b-n-b-n-rrrrrrrr" })] }, more: { horn: [8, "-/16 | e4/3 f#/1 g/4 b/8 | a/3 g/1 e/4 c5/8 | b4/12 -/4"] } },
      { chords: CA, band: { strings: [11, A1], keys: [7, CHOP], low: [9, LEFT], drum: [6, beat(KIT, { 8: END })] }, more: { cello: [7, same(-12)], horn: [6, thread(50, 62)] } },
      { chords: CZ, band: { horn: [11, low(A2)], harp: [7, CHOP], low: [9, LEFT], drum: [6, beat(KIT, { 8: END })] }, more: { strings: [8, same(12)], flute: [6, answer(76, 88, { least: 6 })] } },
      { chords: CB, band: { flute: [11, B], strings: [8, play(["0/2' 1/2' 2/2' 1/2' 0/2' 1/2' 2/2' 1/2'"], {}, { lo: 55, hi: 70, n: 3 })], low: [9, RIGHT], drum: [6, beat("b---n---b-b-n---", { 4: "b---n-n-b-n-rrrr", 8: "n-n-n-n-rrrrrrrr" })] }, more: { ocarina: [7, under(3, { least: 2 })], cello: [7, thread(50, 62)], choir: [4, pad(57, 72)] } },
      { up: 1, chords: CZ, band: { ocarina: [10, A2], strings: [9, under(3, { least: 2 })], cello: [8, same(-12)], keys: [7, CHOP], low: [10, RIGHT], drum: [7, beat([KIT, "h-h-h-h-h-h-h-h-"], { 1: "z--rn-rrb-b-n-rr", 8: END })] }, more: { horn: [7, pad(50, 65)], flute: [7, same(12)] } },
      { chords: "Cmaj7 D Am B7", band: { strings: [11, "e5/2 e/2 g/4 b/2 b/2 g/4 | f#/2 f#/2 a/4 d6/2 d/2 a5/4 | c6/2 b5/2 a/2 g/2 e/2 g/2 a/4 | b/2 a/2 f#/2 a/2 d#/8"], cello: [8, same(-12)], low: [9, RIGHT], drum: [6, beat(KIT, { 4: "b-n-b-n-rrrrrrrr" })] }, more: { horn: [7, pad(50, 65)], keys: [6, CHOP] } },
    ]),
  });
};

/* ---------- the Tangle: it tightens ----------
   Four plucked notes that go round and round, twice as many each time. */

export const tangle = () => {
  const HEAD = "e5/4 f/2 e/6 | c/4 d/2 a4/6 | b4/2 c5/2 d/2 b4/6 | e5/2 f/2 g#/2 b/6 | a/4 g/2 f/6 | g/4 f/2 e/6";
  const A1 = `${HEAD} | f/2 e/2 d/2 c/2 b4/2 a/2 | b4/8 -/4`; const A2 = `${HEAD} | d/2 f/2 e/2 d/2 b4/2 g#/2 | a4/8 -/4`;
  const B = "a5/6 b/2 c6/4 | b5/4 g/2 e/6 | f/6 g/2 a/4 | g/4 e/2 c/6 | d/6 e/2 f/4 | e/4 c/2 a4/6 | bb4/4 d5/2 f/6 | e/2 g#/2 b/2 d6/6";
  const CA = "Am F E7 E7 | F C/E Dm E7"; const CZ = "Am F E7 E7 | F C/E Dm,E7 Am"; const CB = "Am Em F C/E | Dm Am Bb E7";
  const P = { lo: 52, hi: 69, n: 4 };
  const LOOSE = play(["0/4 1/2 2/4 1/2"], {}, P); const TIGHT = play(["0/2 1/2 2/2 3/2 2/2 1/2"], {}, P); const KNOT = play(["0/1 1/1 2/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 2/1 1/1"], {}, P);
  const CREEP = bass(["R/6 V/6"], {}, LOW); const PULL = bass(["R/4 R/2 V/4 w/2"], {}, LOW); const KIT = "b-----b---n-";
  return song({
    name: "Every Knot I Know", where: "The Tangle", by: "New", tempo: 132, bar: 12, beat: 6, mode: "A B C D E F G", hall: 1.35, settled: true,
    ...sizes([
      { intro: true, chords: "Am Bb Am E7", band: { harp: [9, LOOSE], low: [9, CREEP], drum: [5, beat("b-----------", { 4: "b---n-rrrrrr" })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { chords: CA, band: { cello: [12, low(A1)], harp: [8, LOOSE], low: [9, CREEP], drum: [5, beat("b-----n-----", { 8: "b---n-q-q-QQ" })] }, more: { marimba: [6, TIGHT], strings: [5, pad(57, 72)] } },
      { chords: CZ, band: { flute: [10, A2], cello: [7, same(-12)], harp: [8, TIGHT], low: [9, PULL], drum: [5, beat(KIT, { 8: "b---n-q-q-QQ" })] }, more: { marimba: [6, KNOT], strings: [6, pad(57, 72)] } },
      { chords: CB, band: { strings: [11, B], keys: [7, TIGHT], low: [9, PULL], drum: [6, beat([KIT, "h-h-h-h-h-h-"], { 8: "b-n-b-rrrrrr" })] }, more: { cello: [7, thread(50, 62)], choir: [5, pad(57, 74)], horn: [6, under(12, { least: 3 })] } },
      { up: 1, chords: CZ, band: { ocarina: [10, A2], strings: [9, under(3, { least: 2 })], cello: [8, same(-12)], keys: [7, KNOT], low: [10, PULL], drum: [6, beat([KIT, "h-hhh-h-hhh-"], { 1: "z-----b---n-", 8: "b---n-q-q-QQ" })] }, more: { flute: [7, same(12)], horn: [6, pad(50, 64)], choir: [5, pad(57, 74)] } },
      { chords: "Am Bb Dm E7", band: { harp: [11, "a5/1 e/1 b/1 e/1 c6/1 e5/1 b/1 e/1 a/1 e/1 g/1 e/1 | bb/1 f/1 c6/1 f5/1 d6/1 f5/1 c6/1 f5/1 bb/1 f/1 a/1 f/1 | a/1 d/1 g/1 d/1 f/1 d/1 g/1 d/1 a/1 d/1 f/1 d/1 | g#/1 e/1 b4/1 e5/1 g#/1 b/1 d6/6"], low: [9, PULL], drum: [5, beat(KIT, { 4: "b-n-b-rrrrrr" })] }, more: { strings: [7, pad(55, 70)], cello: [7, thread(50, 62)] } },
    ]),
  });
};

/* ---------- the Asker: a question, a gap, an answer ---------- */

export const asker = () => {
  const ASK = "d5/2 eb/2 f#/2 g/2 a/4 -/4 | -/16 | a/2 bb/2 c6/2 a5/2 bb/4 -/4 | -/16";
  const TELL1 = "bb/4 a/2 g/2 d6/4 bb5/4 | a/2 g/2 f#/2 eb/2 f#/4 a/4 | g/4 eb/2 g/2 c6/4 bb5/2 g/2 | a/8 f#/4 -/4";
  const TELL2 = "bb/4 a/2 g/2 d6/4 bb5/4 | a/2 g/2 f#/2 eb/2 f#/4 a/4 | g/2 f/2 eb/2 c/2 eb/4 g/4 | f#/2 eb/2 d/4 d/4 -/4";
  const B = "g5/6 a/2 bb/4 d6/4 | c/6 bb5/2 a/8 | f/6 g/2 a/4 c6/4 | bb5/4 a/2 bb/2 g/8 | eb/6 f/2 g/4 bb/4 | a/4 g/4 d/8 | eb/4 g/4 c6/4 bb5/4 | a/4 f#/4 d/4 f#/4";
  const CQ = "D D Gm Gm | Gm D Cm D"; const CA = "D D Gm Gm | Gm D Cm D";
  const CB = "Gm F Dm Gm | Eb Gm/D Cm7 D7";
  const SAND = bass(["R/6 R/2 V/4 R/4", "R/2 R/2 -/4 R/2 R/2 w/4"], { "-1": "R/4 R/4 R/4 -/4" }, LOW);
  const TICK = ["k-------k-------", "x---x---x---x-x-"]; const WAIT = ["----------------", "X-x-X-x-X-x-XxXx"];
  const HITS = play(["-/16", "-/2 c/2' c/2' -/2 c/2' -/2 c/4'"], {}, { lo: 55, hi: 70, n: 3 });
  const DUNE = play(["0/2 1/2 2/2 3/2 2/2 1/2 0/2 2/2"], {}, { lo: 50, hi: 67, n: 4 });
  const tick = beat(TICK, { 2: WAIT, 4: WAIT, 8: ["k---k---n---nnnn"] }); const run = beat(["k--kn---k-k-n---", "x-x-x-x-x-x-x-x-"], { 2: ["n-n-n--nn-n-nnnn"], 4: ["n-n-n--nn-n-nnnn"], 8: ["k---k---q-q-QQQQ"] });
  return song({
    name: "Ask Me Another", where: "The Asker", by: "New", tempo: 128, bar: 16, mode: "D Eb F# G A Bb C", hall: 1.4, settled: true,
    ...sizes([
      { intro: true, chords: "D D Eb D", band: { ocarina: [9, "d5/2 eb/2 f#/2 eb/2 d/8 | -/16 | -/16 | -/16"], low: [8, bass(["R/16", "R/12 -/4"], {}, LOW)], drum: [5, beat(TICK, { 2: WAIT, 4: ["k---k---n-n-nnnn"] })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { chords: CQ, band: { ocarina: [11, `${ASK} | ${TELL1}`], harp: [7, HITS], low: [9, SAND], drum: [5, tick] }, more: { cello: [7, thread(50, 62)], marimba: [6, DUNE] } },
      { chords: CA, band: { strings: [11, `${ASK} | ${TELL2}`], keys: [8, HITS], cello: [8, same(-12)], low: [9, SAND], drum: [6, tick] }, more: { horn: [7, pad(50, 64)], harp: [7, DUNE] } },
      { chords: CB, mode: "G A Bb C D Eb F", band: { flute: [11, B], harp: [8, DUNE], low: [9, SAND], drum: [6, beat(["k--kn---k-k-n---", "x-x-x-x-x-x-x-x-"], { 8: "k-n-k-n-rrrrrrrr" })] }, more: { strings: [7, pad(55, 70)], cello: [7, under(12, { least: 3 })], choir: [5, pad(57, 72)] } },
      { up: 1, chords: CA, band: { strings: [11, `${ASK} | ${TELL2}`], ocarina: [8, under(-3, { least: 2 })], cello: [8, same(-12)], keys: [8, HITS], low: [10, SAND], drum: [7, run] }, more: { horn: [8, HITS], choir: [5, pad(57, 72)], marimba: [6, DUNE] } },
      { chords: "Gm D Eb D7", band: { cello: [12, "bb4/2 a/2 g/2 a/2 bb/4 d5/4 | a4/2 g/2 f#/2 g/2 a/8 | bb/2 a/2 g/2 bb/2 eb5/4 d/4 | c/2 a4/2 f#/2 a/2 d5/4 -/4"], harp: [8, DUNE], low: [9, SAND], drum: [6, beat(["k--kn---k-k-n---"], { 4: "k-n-k-n-rrrrrrrr" })] }, more: { strings: [8, same(12)], horn: [6, pad(50, 64)] } },
    ]),
  });
};

/* ---------- the Two Kings: after you, no, after you ----------
   One tune, and the other king has it too, one beat behind. */

export const twokings = () => {
  const A = `g5/4 d/2 g/2 bb/4 g/4 | g/4 eb/2 g/2 bb/4 bb/4 | bb/4 f/2 bb/2 d6/4 bb5/4 | bb/4 g/2 d/2 bb4/4 g5/4
    | g/4 eb/2 g/2 c6/4 c/4 | c/4 a5/2 c6/2 f5/4 a/4 | a/4 f#/2 a/2 d6/4 a5/4 | g/12 -/4`;
  const B = `d6/6 c/2 bb5/4 f/4 | f/4 g/4 a/4 c6/4 | c/6 bb5/2 g/4 eb/4 | eb/4 g/4 bb/4 bb/4 | bb/6 a/2 g/4 d/4 | d/4 g/4 a/4 a/4 | a/4 c6/4 a5/4 f#/4 | a/8 f#/4 d/4`;
  const later = (text, by) => `-/4 ${text.replace(/\|/g, "").trim().replace(/g\/12 -\/4$/, "g/12").replace(/ d\/4$/, "").replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + by}/`)}`;
  const CA = "Gm Eb Bb Gm | Cm F7 D7 Gm"; const CB = "Bb F Cm Eb | Gm D7sus4 D7 D7";
  const MARCH = bass(["R/4 R/4 V/4 R/4"], { "-1": "R/4 V/4 R/4 -/4" }, LOW); const HEAVY = bass(["R/2 R/2 O/4 V/2 V/2 w/4"], { "-1": "R/4 V/4 R/4 -/4" }, LOW);
  const STEP = play(["c/4' -/4 c/4' -/4", "c/4' -/4 c/4' c/4'"], {}, { lo: 53, hi: 68, n: 3 });
  const KIT = "b---n---b---n-n-";
  return song({
    name: "After You, Your Majesty", where: "The Two Kings", by: "New", tempo: 132, bar: 16, mode: "G A Bb C D Eb F", hall: 1.4, settled: true,
    ...sizes([
      { intro: true, chords: "Gm Gm Eb D7", band: { low: [9, MARCH], drum: [6, beat("b-------b-------", { 2: "b---b---b---b---", 4: "b---n---q-q-QQQQ" })] }, more: { horn: [7, pad(50, 65)] } },
      { chords: CA, band: { strings: [11, A], keys: [7, STEP], low: [9, MARCH], drum: [6, beat(KIT, { 8: "b---n---b-n-nnnn" })] }, more: { cello: [8, same(-12)], horn: [6, thread(50, 62)] } },
      { chords: CA, band: { strings: [11, A], horn: [9, later(A, -1)], low: [9, MARCH], drum: [6, beat(KIT, { 8: "b---n---q-q-QQQQ" })] }, more: { harp: [7, play(["0/2 1/2 2/2 3/2 2/2 1/2 0/2 1/2"], {}, { lo: 50, hi: 67, n: 4 })], choir: [5, pad(57, 72)] } },
      { chords: CB, mode: "Bb C D Eb F G A", band: { ocarina: [11, B], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2"], {}, { lo: 53, hi: 69, n: 4 })], low: [9, MARCH], drum: [5, beat("b---n---b-b-n---", { 8: "b-n-b-n-rrrrrrrr" })] }, more: { strings: [8, under(3, { least: 2 })], cello: [7, thread(50, 62)] } },
      { up: 2, chords: CA, band: { strings: [11, A], cello: [10, later(A, -1)], keys: [7, STEP], low: [10, HEAVY], drum: [7, beat([KIT, "h-h-h-h-h-h-h-h-"], { 1: "z---n---b---n-n-", 8: "b-n-b-n-q-q-QQQQ" })] }, more: { flute: [7, same(12)], horn: [7, later(A, -1)], choir: [5, pad(57, 74)] } },
      { chords: "Eb F Gm D7", band: { marimba: [11, "g5/2 g/2 eb/4 bb4/2 bb/2 eb5/4 | a/2 a/2 f/4 c/2 c/2 f/4 | bb/2 bb/2 g/4 d/2 d/2 g/4 | a/2 f#/2 d/2 f#/2 a/4 c6/4"], low: [9, HEAVY], drum: [6, beat(KIT, { 4: "b-n-b-n-rrrrrrrr" })] }, more: { strings: [7, pad(55, 70)], horn: [7, pad(50, 62, 2)] } },
    ]),
  });
};

/* ---------- the Straw King: whatever you play, he plays it back wrong ---------- */

export const strawking = () => {
  const A1 = "d5/2 g/2 b/2 a/4 g/2 | e/2 g/2 b/2 d6/6 | d5/2 g/2 bb/2 ab/4 g/2 | eb/2 g/2 bb/2 db6/6 | c/2 b5/2 a/2 b/4 g/2 | a/2 b/2 c6/2 e5/6 | d/2 f#/2 a/2 c6/2 b5/2 a/2 | b/4 g/2 d/6";
  const A2 = "d5/2 g/2 b/2 a/4 g/2 | e/2 g/2 b/2 d6/6 | d5/2 g/2 bb/2 ab/4 g/2 | eb/2 g/2 bb/2 db6/6 | c/2 b5/2 a/2 b/4 g/2 | a/2 b/2 c6/2 e5/6 | eb/2 g/2 bb/2 a/2 f#/2 d/2 | g/8 -/4";
  const B = "b5/4 c6/2 d/6 | c/4 b5/2 a/6 | bb/4 c6/2 db/6 | c/4 bb5/2 ab/6 | g/4 a/2 b/4 g/2 | e/4 g/2 c6/6 | b5/2 a/2 g/2 a/2 f#/2 d/2 | e/4 f#/2 a/6";
  const CA = "G Em7 Gm Eb7 | C,G Am D7 G"; const CZ = "G Em7 Gm Eb7 | C,G Am Eb,D7 G"; const CB = "G D/F# Eb7 Ab | G C G,D7 D7";
  const HOP = bass(["R/4' R/2' V/4' w/2'"], { "-1": "R/6 V/4 -/2" }, LOW); const JIG = bass(["R/4 V/2 R/4 V/2"], { "-1": "R/6 R/4 -/2" }, LOW);
  const CLAP = play(["-/4 c/2' -/4 c/2'", "-/4 c/2' -/2 c/2' c/2'"], {}, { lo: 55, hi: 70, n: 3 }); const REEL = play(["0/2 2/2 1/2 3/2 2/2 1/2"], {}, { lo: 53, hi: 69, n: 4 });
  const KIT = ["k---x-k---n-", "------------"]; const FULL = ["k---n-k-k-n-", "h-h-h-h-h-h-"];
  return song({
    name: "Borrowed Boots", where: "The Straw King", by: "New", tempo: 132, bar: 12, beat: 6, mode: "G A B C D E F#", hall: 1.2, settled: true,
    ...sizes([
      { intro: true, chords: "G Eb7 G D7", band: { harp: [9, CLAP], low: [9, HOP], drum: [5, beat(KIT, { 4: "k-n-k-nnnnnn" })] }, more: { marimba: [6, REEL] } },
      { chords: CA, band: { ocarina: [11, A1], harp: [8, CLAP], low: [9, HOP], drum: [5, beat(KIT, { 8: "k---n-n-n-nn" })] }, more: { cello: [7, thread(50, 62)], strings: [6, answer(74, 84, { least: 6 })] } },
      { chords: CZ, band: { strings: [11, A2], ocarina: [8, under(-3, { least: 2 })], keys: [7, CLAP], low: [9, JIG], drum: [6, beat(FULL, { 8: "k---n-q-q-QQ" })] }, more: { cello: [8, same(-12)], marimba: [6, REEL] } },
      { chords: CB, band: { flute: [11, B], harp: [8, REEL], cello: [7, thread(50, 62)], low: [9, HOP], drum: [5, beat(FULL, { 8: "k-n-k-rrrrrr" })] }, more: { strings: [7, pad(57, 72)], horn: [6, pad(52, 64, 2)] } },
      { up: 1, chords: CZ, band: { ocarina: [10, A2], strings: [10, same(0)], cello: [8, same(-12)], keys: [7, CLAP], low: [10, JIG], drum: [7, beat(FULL, { 1: ["z---n-k-k-n-", FULL[1]], 8: "k-n-k-q-q-QQ" })] }, more: { flute: [7, same(12)], horn: [6, pad(50, 64)], marimba: [6, REEL] } },
      { chords: "Gm Eb7 Ab D7", band: { cello: [12, "g4/2 bb/2 d5/2 g4/6 | g/2 bb/2 db5/2 eb/6 | c/2 ab4/2 eb/2 ab/6 | a/2 c5/2 f#/2 d/6"], harp: [7, CLAP], low: [9, HOP], drum: [5, beat(KIT, { 4: "k-n-k-rrrrrr" })] }, more: { strings: [8, same(12)], ghosts: [5, pad(57, 72, 2)] } },
    ]),
  });
};

/* ---------- the Mill: faster and faster ----------
   Same eight chords every time round, and the sails get in one more turn
   to the bar. Three, then four, then six, then twelve. */

export const mill = () => {
  const V3 = "a5/4 e/4 a/4 | b/4 g/4 d/4 | c6/4 a5/4 f/4 | e/8 g#/4 | a/4 b/4 c6/4 | d/4 b5/4 g/4 | f/4 a/4 d/4 | e/8 -/4";
  const V4 = "a5/3 e/3 a/3 c6/3 | b5/3 g/3 d/3 g/3 | c6/3 a5/3 f/3 a/3 | e/6 g#/3 b/3 | a/3 b/3 c6/3 e/3 | d/3 b5/3 g/3 b/3 | f/3 a/3 d6/3 a5/3 | g#/9 -/3";
  const V6 = "a5/2 e/2 a/2 c6/2 d/2 c/2 | b5/2 g/2 d/2 g/2 a/2 b/2 | c6/2 a5/2 f/2 a/2 b/2 c6/2 | b5/2 g#/2 e/2 g#/2 b/4 | a/2 b/2 c6/2 e/2 d/2 c/2 | d/2 b5/2 g/2 b/2 c6/2 d/2 | f5/2 a/2 d6/2 c/2 b5/2 g#/2 | a/8 -/4";
  const B = "e5/8 f/4 | g/12 | a/8 b/4 | c6/8 g5/4 | f/8 e/4 | d/8 f/4 | b/8 a/4 | g#/8 b/4";
  const CA = "Am G F E7 | Am G Dm E7"; const CZ = "Am G F E7 | Am G Dm,E7 Am"; const CB = "C G/B F C | Dm7 Dm E7 E7";
  const P = { lo: 50, hi: 67, n: 4 };
  const S3 = play(["0/4 1/4 2/4"], {}, P); const S4 = play(["0/3 1/3 2/3 3/3"], {}, P); const S6 = play(["0/2 1/2 2/2 3/2 2/2 1/2"], {}, P); const S12 = play(["0/1 1/1 2/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 2/1 1/1"], {}, P);
  const T3 = ["w---w---w---"]; const K3 = ["b---n---n---", "x---x---x---"]; const K4 = ["b--n--b--n--", "x--x--x--x--"]; const K6 = ["b-n-b-n-b-n-", "x-x-x-x-x-x-"]; const K12 = ["b-n-b-n-b-n-", "xxxxxxxxxxxx"];
  return song({
    name: "Round and Round and", where: "The Mill", by: "New", tempo: 126, bar: 12, mode: "A B C D E F G", hall: 1.2, settled: true,
    ...sizes([
      { intro: true, chords: "Am Am Am E7", band: { marimba: [9, S3], low: [8, bass(["R/12"], {}, LOW)], drum: [5, beat(T3, { 4: "w---w---n-nn" })] }, more: { harp: [6, S6] } },
      { chords: CA, band: { ocarina: [11, V3], harp: [8, S3], low: [9, bass(["R/4 V/4 V/4"], {}, LOW)], drum: [5, beat(K3, { 8: "b---n---nnnn" })] }, more: { cello: [7, thread(50, 62)], marimba: [6, S6] } },
      { chords: CA, band: { strings: [11, V4], harp: [8, S4], low: [9, bass(["R/3 V/3 R/3 V/3"], {}, LOW)], drum: [6, beat(K4, { 8: "b--n--nnnnnn" })] }, more: { cello: [8, same(-12)], horn: [6, pad(50, 64)] } },
      { chords: CB, mode: "C D E F G A B", band: { cello: [12, low(B)], strings: [7, play(["-/2 c/2' c/2' -/2 c/2' c/2'"], {}, { lo: 57, hi: 72, n: 3 })], keys: [7, S6], low: [9, bass(["R/6 V/6"], {}, LOW)], drum: [5, beat(K4, { 8: "b-n-b-rrrrrr" })] }, more: { flute: [7, same(12)], choir: [5, pad(57, 74)] } },
      { chords: CZ, band: { strings: [11, V6], cello: [8, same(-12)], keys: [7, S6], low: [10, bass(["R/2 V/2 R/2 V/2 R/2 w/2"], { "-1": "R/2 R/2 R/4 -/4" }, LOW)], drum: [6, beat(K6, { 1: ["z-n-b-n-b-n-", K6[1]], 8: "b-n-b---q-QQ" })] }, more: { flute: [7, same(12)], horn: [7, pad(50, 64)], choir: [5, pad(57, 72)] } },
      { up: 1, chords: CZ, band: { ocarina: [10, V6], strings: [9, under(3, { least: 2 })], keys: [8, S12], cello: [8, same(-12)], low: [10, bass(["R/2 V/2 R/2 V/2 R/2 w/2"], { "-1": "R/2 R/2 R/4 -/4" }, LOW)], drum: [7, beat(K12, { 1: ["z-n-b-n-b-n-", K12[1]], 8: "b-n-b---q-QQ" })] }, more: { flute: [7, same(12)], horn: [7, pad(50, 64)], choir: [5, pad(57, 72)] } },
    ]),
  });
};

/* ---------- the Bookwyrm: whispering, very fast, in a library ---------- */

export const bookwyrm = () => {
  const HEAD = "c5/1 db/1 c/1 b4/1 c5/2 f/2 ab/4 g/2 f/2 | e/1 f/1 e/1 d/1 e/2 g/2 bb/8 | ab/1 bb/1 ab/1 g/1 ab/2 c6/2 db/4 c/2 bb5/2 | c6/4 ab5/4 g/8 | f/1 g/1 f/1 e/1 f/2 ab/2 db6/4 ab5/4 | eb/1 f/1 eb/1 d/1 eb/2 ab/2 c6/4 ab5/4";
  const A1 = `${HEAD} | f/2 g/2 ab/2 bb/2 db6/4 bb5/4 | g/2 e/2 c/2 e/2 g/4 -/4`; const A2 = `${HEAD} | db/2 f/2 ab/2 f/2 e/2 c/2 db/2 e/2 | f/8 -/8`;
  const B = "ab5/4 c6/4 eb/8 | db/4 bb5/4 g/8 | ab/4 c6/4 f/8 | eb/4 c/4 ab5/8 | f/4 ab/4 db6/8 | c/4 ab5/4 f/8 | g/4 bb/4 db6/4 bb5/4 | c6/4 g5/4 e/4 g/4";
  const CA = "Fm C7 Fm,Bbm Fm,C7 | Db Ab/C Bbm C7"; const CZ = "Fm C7 Fm,Bbm Fm,C7 | Db Ab/C Db,C7 Fm"; const CB = "Ab Eb7/G Fm Ab | Db Fm/C Gm7b5 C7";
  const PAGE = play(["0/1 1/1 2/1 1/1 -/4 0/1 1/1 2/1 1/1 -/4", "0/1 1/1 2/1 3/1 -/4 -/2 3/1 2/1 1/1 0/1 -/2"], {}, { lo: 55, hi: 72, n: 4 }); const FLIP = play(["-/2 c/2' -/2 c/2' -/2 c/2' -/2 c/2'"], {}, { lo: 53, hi: 68, n: 3 });
  const LOWS = bass(["R/2' -/2 V/2' -/2 R/2' -/2 w/2' -/2"], { "-1": "R/2' -/2 R/2' -/10" }, LOW); const DRIVE = bass(["R/2 R/2 V/2 R/2 R/2 R/2 V/2 w/2"], { "-1": "R/2 R/2 R/4 -/8" }, LOW);
  const DUST = ["k-------k-------", "h-hhh-hhh-hhh-hh"]; const KIT = ["k---n---k-k-n---", "hhhhhhhhhhhhhhhh"];
  return song({
    name: "Loose Pages", where: "The Bookwyrm", by: "New", tempo: 138, bar: 16, mode: "F G Ab Bb C Db E", hall: 1.3, settled: true,
    ...sizes([
      { intro: true, chords: "Fm Db Gm7b5 C7", band: { harp: [9, PAGE], low: [8, LOWS], drum: [5, beat(DUST, { 4: "k---n---n-n-nnnn" })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { chords: CA, band: { flute: [11, A1], keys: [8, FLIP], low: [9, LOWS], drum: [5, beat(DUST, { 8: "k---n---n-n-nnnn" })] }, more: { harp: [6, PAGE], cello: [7, thread(50, 62)] } },
      { chords: CZ, band: { strings: [11, A2], flute: [7, under(-3, { least: 2 })], keys: [8, FLIP], low: [9, DRIVE], drum: [5, beat(KIT, { 8: "k-n-k---q-q-QQQQ" })] }, more: { cello: [8, same(-12)], marimba: [6, PAGE] } },
      { chords: CB, mode: "Ab Bb C Db Eb F G", band: { cello: [12, low(B)], harp: [8, play(["0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1"], {}, { lo: 53, hi: 70, n: 4 })], low: [9, DRIVE], drum: [5, beat("k---n---k---n---", { 8: "k-n-k-n-rrrrrrrr" })] }, more: { strings: [7, same(12)], choir: [5, pad(57, 74)] } },
      { up: 1, chords: CZ, band: { ocarina: [10, A2], strings: [9, same(0)], cello: [8, same(-12)], keys: [8, FLIP], low: [10, DRIVE], drum: [6, beat(KIT, { 1: ["z---n---k-k-n---", KIT[1]], 8: "k-n-k---q-q-QQQQ" })] }, more: { flute: [7, same(12)], horn: [6, pad(50, 64)], harp: [6, PAGE] } },
      { chords: "Bbm Fm/Ab Gm7b5 C7", band: { marimba: [11, "bb5/2 f/2 db/2 f/2 bb/2 f/2 db6/4 | ab5/2 f/2 c/2 f/2 ab/2 f/2 c6/4 | bb5/2 g/2 db/2 g/2 bb/2 g/2 db6/4 | c6/2 bb5/2 g/2 e/2 c/4 -/4"], low: [9, LOWS], drum: [5, beat(DUST, { 4: "k---n---rrrrrrrr" })] }, more: { strings: [7, pad(55, 70)], cello: [6, thread(50, 62)] } },
    ]),
  });
};

/* ---------- the Cellar Mother: a lullaby, in the wrong key ----------
   She'd like you to sleep. Eight feet keep time. */

export const cellarmother = () => {
  const A1 = "eb5/8 g/4 | f/8 ab/4 | bb/8 g/4 | ab/8 eb/4 | g/8 e/4 | ab/4 g/4 f/4 | gb/8 d/4 | g/8 -/4"; const A2 = "eb5/8 g/4 | f/8 ab/4 | bb/8 g/4 | ab/8 eb/4 | g/8 e/4 | ab/4 g/4 f/4 | f/4 d/4 b4/4 | c5/8 -/4";
  const B = "ab5/8 c6/4 | bb5/8 g/4 | ab/8 f/4 | g/8 eb/4 | f/8 a/4 | c6/4 bb5/4 g/4 | f#/4 a/4 c6/4 | b5/8 g/4";
  const CA = "Cm Fm Eb Abm | C7 Fm D7 G7"; const CZ = "Cm Fm Eb Abm | C7 Fm G7 Cm"; const CB = "Ab Eb/G Fm Cm | F7 Cm D7 G7";
  const P = { lo: 50, hi: 67, n: 4 };
  const LEGS = play(["0/1 1/1 0/1 2/1 1/1 2/1 0/1 1/1 0/1 3/1 2/1 1/1"], {}, P); const FEET = play(["0/2' 1/2' 2/2' 0/2' 1/2' 2/2'"], {}, P); const EGGS = play(["-/8 6/2' 6/2'", "-/12"], {}, { lo: 53, hi: 69, n: 4 });
  const ROCK = bass(["R/8 V/4"], {}, LOW); const SCUTTLE = bass(["R/2 R/2 V/2 R/2 R/2 w/2"], { "-1": "R/4 R/4 -/4" }, LOW);
  const TIP = ["b-----------", "x-x-x-x-x-x-"]; const KIT = ["b---n---b-n-", "xxx-xxx-xxx-"];
  return song({
    name: "Hush, All of You", where: "The Cellar Mother", by: "New", tempo: 132, bar: 12, mode: "C D Eb F G Ab Bb", hall: 1.5, settled: true,
    ...sizes([
      { intro: true, chords: "Cm Abm Cm G7", band: { glass: [9, "eb6/8 g/4 | eb/12 | eb/8 g/4 | d/12"], low: [8, ROCK], drum: [4, beat(TIP, { 4: "b---n-n-nnnn" })] }, more: { ghosts: [5, pad(57, 72, 2)] } },
      { chords: CA, band: { ocarina: [11, A1], harp: [8, FEET], low: [9, ROCK], drum: [5, beat(TIP, { 8: "b---n---nnnn" })] }, more: { marimba: [6, EGGS], strings: [6, pad(57, 72)] } },
      { chords: CZ, band: { cello: [12, low(A2)], keys: [8, LEGS], marimba: [6, EGGS], low: [9, ROCK], drum: [5, beat(TIP, { 8: "b---n---q-QQ" })] }, more: { strings: [7, same(0)], ghosts: [5, pad(60, 74, 2)] } },
      { chords: CB, band: { strings: [11, B], harp: [8, FEET], cello: [7, under(12, { least: 3 })], low: [9, SCUTTLE], drum: [6, beat(KIT, { 8: "b-n-b-rrrrrr" })] }, more: { choir: [5, pad(57, 74)], horn: [6, thread(50, 62)] } },
      { up: 1, chords: CZ, band: { strings: [11, A2], cello: [9, same(-12)], keys: [8, LEGS], low: [10, SCUTTLE], drum: [7, beat(KIT, { 1: ["z---n---b-n-", KIT[1]], 8: "b---n---q-QQ" })] }, more: { flute: [7, same(12)], choir: [5, pad(57, 74)], horn: [7, pad(50, 64)] } },
      { chords: "Abm Cm Db G7", band: { harp: [11, "ab5/1 b/1 eb6/1 ab5/1 b/1 eb6/1 ab5/1 b/1 eb6/1 b5/1 ab/1 eb/1 | g/1 c6/1 eb/1 g5/1 c6/1 eb/1 g5/1 c6/1 eb/1 c/1 g5/1 eb/1 | ab/1 db6/1 f/1 ab5/1 db6/1 f/1 ab5/1 db6/1 f/1 db/1 ab5/1 f/1 | d/1 g/1 b/1 d6/1 b5/1 g/1 f/2 d/4"], low: [9, ROCK], drum: [5, beat(TIP, { 4: "b-n-b-rrrrrr" })] }, more: { strings: [7, pad(55, 70)], cello: [6, thread(50, 62)] } },
    ]),
  });
};

/* ---------- the top of the tower, in two halves ----------
   First the old machine: wound up, and winding faster. Then it breaks, and
   whoever was inside climbs out with the same tune, and he's quick. */

export const warden = () => {
  const M = "b4/4 c#5/4 d/8 | f#/6 e/2 d/8 | g/4 f#/4 e/4 d/4 | c#/12 -/4 | b4/4 c#5/4 d/8 | a/6 g/2 f#/8 | e/4 g/4 f#/4 a#4/4 | b4/12 -/4";
  const B = "d5/6 e/2 f#/8 | g/6 f#/2 e/8 | f#/4 a/4 d6/4 c#/4 | b5/12 -/4 | g/6 a/2 b/8 | a/4 f#/4 d/8 | e/4 g/4 f#/4 e/4 | c#/8 a#/4 f#/4";
  const CA = "Bm D Em F#7 | Bm D Em,F#7 Bm"; const CB = "D Em D Bm | G D Em F#7";
  const P = { lo: 50, hi: 66, n: 4 };
  const G1 = play(["0/4' 2/4' 1/4' 3/4'"], {}, P); const G2 = play(["0/2' 2/2' 1/2' 3/2' 0/2' 2/2' 1/2' 3/2'"], {}, P); const G3 = play(["0/1 2/1 1/1 3/1 0/1 2/1 1/1 3/1 0/1 2/1 1/1 3/1 0/1 2/1 1/1 3/1"], {}, P);
  const STOMP = bass(["R/8 V/8"], {}, LOW); const TRUDGE = bass(["R/4 R/4 V/4 w/4"], { "-1": "R/4 V/4 R/4 -/4" }, LOW); const RUN = bass(["R/2 R/2 V/2 R/2 R/2 R/2 V/2 w/2"], { "-1": "R/4 V/4 R/4 -/4" }, LOW);
  const T1 = ["b-------n-------", "w---x---w---x---"]; const T2 = ["b---n---b---n---", "w-x-x-x-w-x-x-x-"]; const T3 = ["b---n---b-b-n---", "wxxxwxxxwxxxwxxx"];
  return song({
    name: "Wound Too Tight", where: "The top of the tower, inside the machine", by: "New", tempo: 120, bar: 16, mode: "B C# D E F# G A", hall: 1.4, settled: true,
    ...sizes([
      { intro: true, chords: "Bm Bm G F#7", band: { marimba: [9, G1], low: [9, STOMP], drum: [5, beat(T1, { 4: "b---n---n-n-nnnn" })] }, more: { tower: [6, play("1/16", { 2: "-/16", 4: "-/16" })] } },
      { chords: CA, band: { cello: [12, M], marimba: [7, G1], low: [9, STOMP], drum: [6, beat(T1, { 8: "b---n---n-n-nnnn" })] }, more: { horn: [7, same(-12)], strings: [6, pad(55, 70)] } },
      { chords: CA, band: { strings: [11, M.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + 1}/`)], cello: [8, same(-12)], marimba: [7, G2], low: [9, TRUDGE], drum: [6, beat(T2, { 8: "b---n---q-q-QQQQ" })] }, more: { horn: [7, pad(50, 64)], keys: [6, G2] } },
      { chords: CB, mode: "D E F# G A B C#", band: { flute: [11, B], harp: [8, G2], cello: [7, thread(50, 62)], low: [8, TRUDGE], drum: [5, beat(T2, { 8: "b-n-b-n-rrrrrrrr" })] }, more: { strings: [8, under(3, { least: 2 })], choir: [5, pad(57, 72)] } },
      { up: 1, chords: CA, band: { strings: [11, M.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + 1}/`)], horn: [9, same(-12)], keys: [8, G3], low: [10, RUN], drum: [7, beat(T3, { 1: ["z---n---b-b-n---", T3[1]], 8: "b---n---q-q-QQQQ" })] }, more: { ocarina: [8, same(0)], choir: [5, pad(57, 72)], marimba: [6, G3] } },
      { chords: "G Em F#7 F#7", band: { cello: [11, "b4/2 b/2 d5/4 b4/2 b/2 g/4 | b/2 b/2 e5/4 b4/2 b/2 g/4 | a#/2 a#/2 c#5/4 a#4/2 a#/2 f#/4 | e5/4 c#/4 a#4/4 -/4"], marimba: [7, G3], low: [9, RUN], drum: [6, beat(T3, { 4: "b-n-b-n-rrrrrrrr" })] }, more: { strings: [7, pad(55, 70)], horn: [6, pad(50, 62, 2)] } },
    ]),
  });
};

export const wizard = () => {
  const ONE = "b4/2 c#5/2 d/4 f#/3 e/1 d/4 | g/2 f#/2 e/2 d/2 c#/6 -/2 | b4/2 c#5/2 d/4 a/3 g/1 f#/4 | e/2 g/2 f#/2 a#4/2 b4/6 -/2";
  const TWO = "b5/1 a#/1 b/1 c#6/1 d/2' b5/2' f#/2 e/2 d/4 | g/1 f#/1 g/1 a/1 g/2' e/2' c#/6 -/2 | b5/1 a#/1 b/1 c#6/1 d/2' b5/2' a/2 g/2 f#/4 | e/2 g/2 f#/2 a#4/2 b4/4 -/4";
  const B = "g5/2' b/2' d6/2 c#/2 b5/4 g/4 | f#/2' a/2' c#6/2 b5/2 a/4 f#/4 | e/2' g/2' b/2 a/2 g/4 e/4 | f#/2 g/2 f#/2 e/2 c#/4 a#4/4 | g5/2' b/2' d6/2 c#/2 b5/4 g/4 | a/2' c#6/2' e/2 d/2 c#/4 a5/4 | d6/2 c#/2 b5/2 d6/2 f#5/8 | e/2 d/2 c#/2 a#4/2 f#5/4 -/4";
  const CH = "Bm,D Em,F#7 Bm,D Em,F#7,Bm,Bm"; const CA = `${CH} | ${CH}`; const CB = "G F#m7 Em7 F#7 | G A Bm F#7";
  const HAT = play(["-/2 c/2' -/2 c/2' -/2 c/2' c/2' -/2"], { "-1": "-/2 c/2' -/2 c/2' c/4' -/4" }, { lo: 54, hi: 69, n: 3 }); const SPARK = play(["0/1 1/1 2/1 3/1 -/4 3/1 2/1 1/1 0/1 -/4", "-/4 0/1 1/1 2/1 3/1 -/2 3/1 2/1 1/1 0/1 -/2"], {}, { lo: 55, hi: 72, n: 4 });
  const SLY = bass(["R/4' V/2' R/4' R/2' w/4'"], { "-1": "R/4' V/2' R/2 R/4' -/4" }, LOW); const DASH = bass(["R/2 R/2 V/2 R/2 R/2 R/2 V/2 w/2"], { "-1": "R/2 R/2 R/4 R/4 -/4" }, LOW);
  const KIT = ["k--k--n---k-n---", "x-x-x-x-x-x-x-x-"]; const FULL = ["k--kn-k-k--kn---", "hxhxhxhxhxhxhxhx"];
  return song({
    name: "Now You See Him", where: "The top of the tower, out of the machine", by: "New", tempo: 146, bar: 16, mode: "B C# D E F# G A", hall: 1.35, settled: true,
    ...sizes([
      { intro: true, chords: "Bm Em G F#7", band: { harp: [9, SPARK], low: [8, SLY], drum: [5, beat(KIT, { 4: "k---n---n-n-nnnn" })] }, more: { strings: [6, pad(55, 72)] } },
      { chords: CA, band: { ocarina: [11, `${ONE} | ${TWO}`], keys: [8, HAT], low: [9, SLY], drum: [5, beat(KIT, { 8: "k---n---q-q-QQQQ" })] }, more: { harp: [6, SPARK], cello: [7, thread(50, 62)] } },
      { chords: CA, band: { strings: [11, `${TWO} | ${ONE}`], flute: [8, under(-3, { least: 2 })], keys: [8, HAT], low: [9, DASH], drum: [6, beat(FULL, { 8: "k-n-k---q-q-QQQQ" })] }, more: { cello: [8, same(-12)], horn: [6, pad(50, 64)] } },
      { chords: CB, mode: "D E F# G A B C#", band: { flute: [11, B], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2"], {}, { lo: 53, hi: 69, n: 4 })], low: [9, SLY], drum: [5, beat(KIT, { 8: "k-n-k-n-rrrrrrrr" })] }, more: { strings: [7, pad(55, 72)], cello: [7, thread(50, 62)], ghosts: [5, pad(57, 72, 2)] } },
      { up: 1, chords: CA, band: { ocarina: [10, `${TWO} | ${TWO}`], strings: [10, same(0)], cello: [8, same(-12)], keys: [8, HAT], low: [10, DASH], drum: [7, beat(FULL, { 1: ["z--kn-k-k--kn---", FULL[1]], 8: "k-n-k---q-q-QQQQ" })] }, more: { flute: [7, same(12)], horn: [7, pad(50, 64)], choir: [5, pad(57, 72)] } },
      { chords: "G Em C#m7b5 F#7", band: { marimba: [11, "d6/2 b5/2 g/2 b/2 d6/4 -/4 | b5/2 g/2 e/2 g/2 b/4 -/4 | g/2 e/2 c#/2 e/2 g/4 b/4 | a#/2 f#/2 c#/2 e/2 f#/4 -/4"], low: [9, DASH], drum: [5, beat(KIT, { 4: "k-n-k-n-rrrrrrrr" })] }, more: { strings: [7, pad(55, 70)], cello: [7, thread(50, 62)] } },
    ]),
  });
};
