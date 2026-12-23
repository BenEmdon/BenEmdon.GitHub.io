/*
  The Long Road to Dawnspire: whoever's at the end of the road.

  One tune each, and each does what its owner does. The Landlord goes
  sideways and knocks. The Undertow comes up a step every time round.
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
  const BOX = "f#6/6 g/2 a/6 | d6/8 a5/6 | b/4 bb/4 g/6 | f/14";
  return song({
    name: "What the Light Woke", where: "Becalyn, on the way home", by: "New", tempo: 160, bar: 14, beat: 4, mode: "D E F G A Bb C", hall: 1.4, settled: true,
    ...sizes([
      { intro: true, chords: "D Bm7 Gm A7b9", mode: "D E F# G A B C#", band: { harp: [9, "f#5/6 g/2 a/6 | d6/8 a5/6 | b/4 bb/4 g/6 | f/14"], low: [7, bass(["-/14", "-/14", "R/14", "R/8 R/6"], {}, LOW)], drum: [6, beat("--------------", { 3: "b-------------", 4: "b---b---q-q-QQ" })] }, more: { ghosts: [5, pad(57, 74, 2)] } },
      { chords: CA, band: { strings: [11, A], keys: [7, SAW()], low: [9, RUN], drum: [5, beat(KIT[0], { 8: "b---n---q-q-QQ" })] }, more: { cello: [8, same(-12)], drum: [6, beat(KIT, { 8: "b---n---q-q-QQ" })] } },
      { chords: CI, mode: "D Eb F G A Bb C", band: { cello: [12, low(IT)], strings: [7, play(["-/4 c/2' -/2 c/2' -/2 c/2'"], {}, { lo: 57, hi: 72, n: 3 })], low: [9, RUN], drum: [5, beat(["b-b-n---b-n---"], { 8: "b---n---rrrrrr" })] }, more: { horn: [7, same(-12)], choir: [5, pad(57, 74)], keys: [6, TURNED] } },
      { chords: CH, mode: "D E F# G A B C#", band: { flute: [10, HER], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2"], { 8: "0/8 -/6" }, { lo: 52, hi: 69, n: 4 })], low: [5, TOLL], drum: [4, beat("--------------", { 7: "b-------------", 8: "b---b---q-q-QQ" })] }, more: { cello: [6, thread(50, 62)], strings: [4, pad(55, 70, 2)] } },
      { up: 1, chords: CA, band: { ocarina: [11, A], strings: [9, under(3, { least: 2 })], keys: [7, TURNED], low: [10, RUN], drum: [6, beat(KIT, { 1: "z---n---b-n---", 8: "b-n-b-n-q-q-QQ" })] }, more: { cello: [8, same(-12)], choir: [5, pad(57, 74)], horn: [6, thread(50, 62)] } },
      { chords: "Dm Dm/F Ebmaj7 A7b9", band: { strings: [11, TURN], keys: [7, TURNED], low: [9, TOLL], drum: [5, beat("b-------b-----", { 4: "b---n---rrrrrr" })] }, more: { cello: [8, same(-12)], ghosts: [5, pad(57, 74, 2)] } },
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
