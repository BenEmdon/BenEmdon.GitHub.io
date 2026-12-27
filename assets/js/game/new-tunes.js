/*
  The Long Road to Dawnspire: home and the road, started again.

  Three tunes for each, and every run has one of each for its own, start to
  finish. Your first run has "Up the Steps" and "Somebody to Find". The ones
  before them all did the same thing: a new note on the first beat of every
  bar, and nearly the same rhythm all the way through. People don't sing like
  that. These start late, hang on over the beat, and don't say every bar the
  same way.

  The road's are for the big field, the long walk with the castle in sight.
  When the tower's lit, it's the tune you left home with that everybody plays.
*/

import { song, stroll, pad, under, thread, answer, play, bend, bass, beat, same } from "./score.js?v=k3";

const friend = (lo, hi) => thread(lo, hi);

/* ---------- home, in a big stone hall ---------- */

// Up the steps, and wait at the top. Then the same from a step higher.
const homeD = () => {
  const UP = "-/4 a4/4 c5/4 f/4 | g/6 a/2 f/8 | -/4 bb4/4 d5/4 g/4 | a/6 bb/2 g/8 | -/4 c5/4 f/4 a/4 | c6/6 bb5/2 a/4 g/4";
  const A1 = `${UP} | f/6 g/2 a/4 d/4 | g/12 -/4`; const A2 = `${UP} | bb5/3 a/3 g/2 a/4 e/4 | f/12 -/4`;
  const B = "a5/4 d6/8 c/4 | bb5/6 a/2 bb/8 | g/4 c6/8 bb5/4 | a/6 g/2 a/8 | f/4 bb/8 a/4 | g/6 f/2 d/8 | -/4 e/4 g/4 bb/4 | a/8 g/4 -/4";
  const CA = "F Bbmaj7 Gm7 C7 | F/A Dm7 Bbmaj7 C7sus4,C7"; const CZ = "F Bbmaj7 Gm7 C7 | F/A Dm7 Gm7,C7 F";
  const M = { a: "ab", d: "db", e: "eb" };
  const DU = "Fm Bbm Gm7b5 Fm/C,C7 | Fm/Ab Dbmaj7";
  const DA = [bend(A1, M), `${DU} Bbm7 C7sus4,C7`]; const DZ = [bend(A2, M), `${DU} Bbm7,Ab/C Fm`];
  return stroll({
    name: "Up the Steps", where: "Home. Slow and grand, strings and a harp", by: "New", tempo: 80, bar: 16, mode: "F G A Bb C D E", fight: "fight", hall: 1.45,
    intro: { chords: "F Bbmaj7 F C7sus4,C7" }, chip: ["harp", ["0/2 1/2 2/2 3/2 2/4 1/4", "0/2 1/2 2/2 3/2 -/4 2/4"], { n: 4 }], left: ["R/8 V/4 O/4", "R/8 V/4 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "strings" },
      { chords: CZ, tune: A2, by: "ocarina", and: { cello: [6, friend(50, 62)] } },
      { chords: "Dm Gm7 C7 F/A | Bbmaj7 Gm7 C7/E C7sus4,C7", tune: B, by: "flute", and: { cello: [6, under(12, { least: 4 })] } },
      { chords: CZ, tune: A2, by: "strings", and: { ocarina: [6, answer(76, 86, { least: 6 })], cello: [7, friend(50, 62)] } },
    ],
    dark: {
      intro: "Fm Bbm Dbmaj7 C7sus4,C7", mode: "F G Ab Bb C Db Eb",
      parts: [DA, DZ, [bend(B, M), "Dbmaj7 Bbm7 C7sus4 Fm/Ab | Bbm7 Gm7b5 Eb7/G Fm/C,C7"], DZ],
      step: ["R/2' -/6 R/2' -/6", "R/2' -/6 V/4 w/4"], creep: ["R/2' -/4 R/2' R/2' -/2 w/4"], heart: "K--K------------",
      colour: ["guitar", 5, play(["-/4 u/2 -/10", "-/4 u/2 -/6 2/2 -/2"])],
    },
  });
};

// An old court dance in three. The long note's the second one.
const homeE = () => {
  const HEAD = "f#5/4 a/8 | g/2 f#/2 e/8 | d/4 g/6 f#/2 | e/8 c#/2 d/2 | e/4 b/8 | a/2 g/2 f#/8";
  const A1 = `${HEAD} | g/4 b/6 g/2 | a/10 -/2`; const A2 = `${HEAD} | g/2 f#/2 e/4 c#/4 | d/10 -/2`;
  const B = "b5/4 d6/8 | c#/2 b5/2 a/6 f#/2 | g/4 b/6 a/2 | f#/10 e/2 | d/4 f#/4 b/4 | a/6 g/2 e/4 | f#/2 g/2 a/4 c#6/4 | b5/6 a/4 -/2";
  const CA = "D A/C# G/B A7 | Em7 D/F# G A7"; const CZ = "D A/C# G/B A7 | Em7 D/F# Em7,A7,A7 D"; const CB = "Bm F#m7 Gmaj7 D/F# | Bm7 Em7 A7 A7sus4,A7";
  const M = { "f#": "f", "c#": "c", b: "bb" };
  const DU = "Dm Am7/C Gm/Bb Am7 | Em7b5 Dm/F";
  const DA = [bend(A1, M), `${DU} Gm A7sus4,A7sus4,A7`]; const DZ = [bend(A2, M), `${DU} Em7b5,Am7,Am7 Dm`];
  return stroll({
    name: "The Empty Chair", where: "Home. A slow court dance, in three", by: "New", tempo: 88, bar: 12, mode: "D E F# G A B C#", fight: "fight", hall: 1.45,
    intro: { chords: "D G/B D A7" }, chip: ["harp", ["-/4 c/4 2/2 1/2", "-/4 c/4 c/4"]], left: ["R/8 V/4", "R/8 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "strings", and: { cello: [6, friend(50, 62)] } },
      { chords: CB, tune: B, by: "flute", and: { strings: [6, pad(55, 69, 2)] } },
      { chords: CA, tune: A1, by: "strings", and: { flute: [6, under(-3, { least: 4 })] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
    dark: {
      intro: "Dm Gm/Bb Dm A7", mode: "D E F G A Bb C",
      parts: [DA, DZ, [bend(B, M), "Bbmaj7 F/A Gm7 Dm/F | Bbmaj7 Am7 F Gm,Gm,A7"], DA, DZ],
      step: ["R/2' -/10", "R/2' -/6 V/2' -/2"], creep: ["R/2' R/2' -/4 w/2' -/2"], heart: "KK----------",
      colour: ["guitar", 5, play(["-/4 u/2' -/2 u/2' -/2", "-/12"])],
    },
  });
};

// Two swings to a bar, and it always comes in late, like somebody humming.
const homeF = () => {
  const HEAD = "-/2 d5/2 g/2 b/4 a/2 | g/6 e/4 d/2 | -/2 e/2 g/2 c6/4 b5/2 | a/10 -/2 | -/2 b/2 c6/2 d/4 b5/2 | a5/2 b/2 g/2 e/6";
  const A1 = `${HEAD} | a/4 g/2 f#/4 d/2 | a/10 -/2`; const A2 = `${HEAD} | -/2 a/2 b/2 a/4 f#/2 | g/10 -/2`;
  const B = "e5/6 g/4 f#/2 | e/2 f#/2 g/2 b/6 | d6/4 b5/2 a/4 g/2 | a/10 -/2 | c6/6 b5/4 a/2 | b/2 a/2 g/2 d/6 | eb/4 g/2 c6/4 a5/2 | -/2 a/2 g/2 f#/6";
  const M = { b: "bb", e: "eb", "f#": "f" };
  const DU = "Gm Ebmaj7 Cm7 D7sus4 | Gm/Bb Cm7";
  const DA = [bend(A1, M), `${DU} Dm/F D7sus4,D7`]; const DZ = [bend(A2, M), `${DU} Dm7 Gm`];
  return stroll({
    name: "Humming in the Hall", where: "Home. Somebody humming, over a harp", by: "New", tempo: 84, bar: 12, beat: 6, mode: "G A B C D E F#", fight: "fight", hall: 1.35,
    intro: { chords: "G Cmaj7 G D7" }, chip: ["harp", ["0/2 1/2 2/2 -/2 3/2 2/2", "0/2 1/2 2/2 -/2 2/2 1/2"], { n: 4 }], left: ["R/6 V/6", "R/6 V/4 w/2"],
    verses: [
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D/F# D7", tune: A1, by: "ocarina" },
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D7 G", tune: A2, by: "flute", and: { cello: [6, friend(50, 62)] } },
      { chords: "Em Em7/D G/B D | Cmaj7 G/B Cm6 D7", tune: B, by: "strings", and: { ocarina: [5, answer(76, 86, { least: 6 })] } },
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D7 G", tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
    dark: {
      intro: "Gm Ebmaj7 Gm D7", mode: "G A Bb C D Eb F",
      parts: [DA, DZ, [bend(B, M), "Ebmaj7 Gm/D Gm/Bb Dm7 | Cm7 Gm/Bb Cm6 Dm7"], DZ],
      step: ["R/2' -/10", "R/2' -/4 V/2' -/4"], creep: ["R/2' R/2' -/2 V/2' -/4"], heart: "K-K---------",
      colour: ["harp", 5, play(["-/2 1/2 2/2 3/2 2/2 -/2", "-/12"])],
    },
  });
};

/* ---------- and out ---------- */

// Long, long, short. The big note comes early, and then it looks round.
const roadD = () => {
  const HEAD = "d5/3 e/3 a/2 f#/8 | -/2 e/2 a/2 g/2 f#/3 e/3 d/2 | b4/3 d5/3 g/2 f#/8 | -/2 d/2 e/2 f#/2 e/8 | d/3 e/3 a/2 b/8 | -/2 a/2 b/2 d6/2 b5/3 a/3 f#/2";
  const A1 = `${HEAD} | g/3 f#/3 d/2 b4/4 d5/4 | e/12 -/4`; const A2 = `${HEAD} | g/3 f#/3 e/2 f#/4 c#/4 | d/12 -/4`;
  const B = "f#5/6 g/6 a/4 | b/8 -/2 a/2 f#/2 d/2 | e/6 f#/6 g/4 | a/12 -/4 | b/6 a/6 d6/4 | c#/3 b5/3 a/2 f#/8 | g/6 a/6 b/4 | a/8 -/2 a4/2 b/2 c#5/2";
  const CA = "D D/F# Gmaj7 A7sus4 | D Bm7 G A7"; const CZ = "D D/F# Gmaj7 A7sus4 | D Bm7 Em7,A7 D";
  const M = { "f#": "f", "c#": "c", b: "bb" };
  const DU = "Dm Am7/C Gm7/Bb Am7 | Dm,Bb Bb";
  const DA = [bend(A1, M), `${DU} Gm A7sus4,A7`]; const DZ = [bend(A2, M), `${DU} C7,F Dm`];
  return stroll({
    name: "New Boots", where: "The big field. Bright, with a skip in it", by: "New", tempo: 112, bar: 16, mode: "D E F# G A B C#", fight: "fight", hall: 1.25,
    intro: { chords: "D Gmaj7 D A7sus4" }, chip: ["harp", ["-/2 1/2 2/2 3/2 -/2 3/2 2/2 1/2", "-/2 2/2 3/2 2/2 -/2 1/2 2/2 3/2"], { n: 4 }], left: ["R/6 V/6 O/4", "R/6 V/6 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "flute", and: { cello: [6, friend(50, 62)] } },
      { chords: "Bm7 G Em7 A | G F#m7 Em7 A7", tune: B, by: "strings", and: { keys: [6, play(["-/4 c/2' -/2 -/4 c/2' c/2'"], {}, { lo: 57, hi: 71, n: 3 })] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
    dark: {
      intro: "Dm Bbmaj7 Dm A7sus4", mode: "D E F G A Bb C",
      parts: [DA, DZ, [bend(B, M), "Dm Bb C F | Gm F Em7b5 A7sus4"], DZ],
      step: ["R/2' -/6 R/2' -/6", "R/2' -/6 V/4 w/4"], creep: ["R/2' -/4 R/2' R/2' -/2 w/4"], heart: "K--K------------",
      colour: ["guitar", 5, play(["-/4 u/2 -/10", "-/4 u/2 -/6 2/2 -/2"])],
    },
  });
};

// Three quick steps and a long look, over and over, from somewhere new.
const roadE = () => {
  const HEAD = "c5/2 e/2 d/2 g/6 | -/2 e/2 d/2 e/4 c/2 | d/2 f/2 e/2 a/6 | -/2 f/2 e/2 d/6 | c/2 e/2 g/2 a/4 g/2 | c6/4 b5/2 g/4 e/2";
  const A1 = `${HEAD} | f/4 e/2 d/4 a4/2 | d5/10 -/2`; const A2 = `${HEAD} | f/4 e/2 d/4 b4/2 | c5/10 -/2`;
  const B = "a5/6 g/4 e/2 | f/6 c/6 | g/6 f/4 d/2 | e/10 -/2 | a/2 b/2 c6/2 b5/4 a/2 | g/4 e/2 c/6 | f/4 a/2 ab/4 f/2 | -/2 g/2 a/2 b/4 -/2";
  const M = { e: "eb", a: "ab", b: "bb" };
  const DU = "Cm Cm/Bb Fm/Ab Gm7 | Ab Eb/G";
  const DA = [bend(A1, M), `${DU} Fm7 G7sus4,G7`]; const DZ = [bend(A2, M), `${DU} Fm7,Bb7 Cm`];
  return stroll({
    name: "Round the Next Bend", where: "The big field. Rolling along, flute and harp", by: "New", tempo: 112, bar: 12, beat: 6, mode: "C D E F G A B", fight: "fight", hall: 1.3,
    intro: { chords: "C Fmaj7 C G7" }, chip: ["harp", ["-/2 1/2 2/2 -/2 3/2 2/2", "-/2 2/2 3/2 -/2 2/2 1/2"], { n: 4 }], left: ["R/4 V/2 O/4 V/2", "R/4 V/2 R/4 w/2"],
    verses: [
      { chords: "C C/E Dm7 G | C/E Am7 Dm7 G7", tune: A1, by: "flute" },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7,G7 C", tune: A2, by: "ocarina", and: { cello: [6, friend(50, 62)] } },
      { chords: "Am7 F G C/E | F C/E F,Fm G7", tune: B, by: "strings", and: { flute: [5, answer(76, 88, { least: 6 })] } },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7 G7", tune: A1, by: "strings", and: { ocarina: [6, under(-3, { least: 4 })] } },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7,G7 C", tune: A2, by: "flute", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
    dark: {
      intro: "Cm Abmaj7 Cm G7", mode: "C D Eb F G Ab Bb",
      parts: [DA, DZ, [bend(B, M).replace("g/2 ab/2 bb/4", "g/2 ab/2 b/4"), "Ab Fm Gm7 Cm/Eb | Fm7 Cm/Eb Fm G7"], DA, DZ],
      step: ["R/2' -/10", "R/2' -/4 V/2' -/4"], creep: ["R/2' R/2' -/2 V/2' -/4"], heart: "K-K---------",
      colour: ["harp", 5, play(["-/2 1/2 2/2 3/2 2/2 -/2", "-/12"])],
    },
  });
};

// You've left, and there's somebody to find. It opens out in the middle.
const roadF = () => {
  const HEAD = "-/4 e5/2 f#/2 g/4 b/4 | a/6 g/2 f#/2 g/6 | -/4 d/2 e/2 f#/4 a/4 | g/6 f#/2 e/2 d/6 | -/4 c/2 e/2 g/4 c6/4 | b5/3 a/3 g/2 d/8";
  const A1 = `${HEAD} | -/4 e/2 f#/2 g/4 a/4 | f#/12 -/4`; const A2 = `${HEAD} | c6/3 b5/3 a/2 f#/4 d#/4 | e/12 -/4`;
  const B = "d6/8 b5/4 a/2 g/2 | a/3 b/3 g/2 e/8 | c6/8 a5/4 g/2 e/2 | f#/3 g/3 a/2 d/8 | -/4 b/2 c6/2 d/4 b5/4 | c6/3 b5/3 a/2 g/8 | a/4 g/2 f#/2 e/4 g/4 | f#/8 d#/4 -/4";
  const CA = "Em Cmaj7 D G/B | Cmaj7 G/B Am7 B7"; const CZ = "Em Cmaj7 D G/B | Cmaj7 G/B Am7,B7 Em";
  const M = { "f#": "f" };
  const DU = "Em Fmaj7 Dm G/B | Cmaj7 Em/B";
  const DA = [bend(A1, M), `${DU} Am7 Bm7b5`]; const DZ = [bend(A2, M, [1, 2, 3, 4, 5, 6]), `${DU} Am7,B7 Em`];
  return stroll({
    name: "Somebody to Find", where: "The big field. A bit wistful, then it opens out", by: "New", tempo: 104, bar: 16, mode: "E F# G A B C D", fight: "fight", hall: 1.35,
    intro: { chords: "Em Cmaj7 G/B D" }, chip: ["harp", ["-/2 1/2 2/2 3/2 -/2 2/2 3/2 1/2", "-/2 1/2 3/2 2/2 -/2 1/2 2/2 3/2"], { n: 4 }], left: ["R/6 V/2 O/4 V/4", "R/6 V/2 O/4 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "strings", and: { cello: [6, friend(50, 62)] } },
      { chords: "G Em7 Am7 D7 | G Cmaj7 Am7 B7", tune: B, by: "flute", and: { strings: [6, pad(55, 70, 2)] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { flute: [6, answer(78, 90, { least: 6 })], cello: [6, friend(50, 62)] } },
    ],
    dark: {
      intro: "Em Fmaj7 Em Bm7b5", mode: "E F G A B C D",
      parts: [DA, DZ, [bend(B, M, [1, 2, 3, 4, 5, 6, 7]), "G Em7 Am7 Dm7 | Em7 Cmaj7 Am7 B7"], DZ],
      step: ["R/2' -/6 R/2' -/6", "R/2' -/6 V/4 w/4"], creep: ["R/2' -/4 R/2' R/2' -/2 w/4"], heart: "K--K------------",
      colour: ["guitar", 5, play(["-/4 u/2 -/10", "-/4 u/2 -/6 2/2 -/2"])],
    },
  });
};

/* ---------- the tower's lit ----------
   The tune you left home with, with everybody playing it, because home's
   what you can see from up there. A run up to it, the tune, and once more a
   step higher. Once through. */

const LEFT = { lo: 36, hi: 50 };
const everybody = ({ rise, up, tune, chords, last, end, roll, stride, kit, drums, ...about }) => {
  const RUN = [8, play([roll], {}, { lo: 52, hi: 70, n: 4 })];
  return song({
    by: "New", hall: 1.45, once: true, settled: true, whole: true, ...about,
    simple: [
      { chords: up, band: { strings: [10, rise], choir: [6, pad(57, 72)], harp: RUN, low: [9, bass([`R/${about.bar}`], {}, LEFT)], drum: [5, beat(drums.one, drums.rise)] } },
      { chords, band: { strings: [11, tune], ocarina: [9, same(0)], horn: [8, pad(50, 66)], cello: [7, thread(50, 62)], harp: [7, RUN[1]], low: [9, bass([stride], { "-1": `R/${about.bar}` }, LEFT)], drum: [6, beat(kit, { 1: [drums.crash, kit[1]], 4: drums.fill, 8: drums.big })] } },
      { up: 2, chords: end, band: { strings: [11, last], ocarina: [9, same(0)], flute: [7, same(12)], horn: [9, same(-12)], choir: [7, pad(57, 74)], cello: [8, thread(50, 62)],
        harp: [7, play([roll], { 7: `0/2 1/2 2/2 3/2 4/${about.bar - 8}`, 8: `-/${about.bar}` }, { lo: 52, hi: 70, n: 4 })], low: [10, bass([stride], { 7: `R/${about.bar}`, 8: `-/${about.bar}` }, LEFT)],
        drum: [7, beat(kit, { 1: [drums.crash, kit[1]], 4: drums.fill, 6: drums.big, 7: drums.done, 8: "-".repeat(about.bar) })] } },
    ],
  });
};
const SQUARE = { one: "b---------------", rise: { 3: "b-------b-------", 4: "b---b---rrrrrrrr" }, crash: "z---n---b-b-n---", fill: "b---n---b-n-nnnn", big: "b---n---q-q-QQQQ", done: "z---------------" };
const ROUND = { one: "b-----------", rise: { 3: "b-----b-----", 4: "b---b-rrrrrr" }, crash: "z---n---n---", fill: "b---n-n-nnnn", big: "b---q-q-QQQQ", done: "z-----------" };

const lit = () => {
  const UP = "-/4 a4/4 c5/4 f/4 | g/6 a/2 f/8 | -/4 bb4/4 d5/4 g/4 | a/6 bb/2 g/8";
  return everybody({
    name: "All the Way Home", where: "The tower, lit, if you left to Up the Steps", tempo: 112, bar: 16, mode: "F G A Bb C D E",
    up: "Dm7 Bb C7sus4 C7", rise: "f5/8 a/8 | bb/8 d6/8 | c/8 f/8 | e/6 d/2 c/8",
    chords: "F Bbmaj7 Gm7 C7 | F/A Dm7 Bbmaj7 C7sus4,C7", tune: `${UP} | -/4 c5/4 f/4 a/4 | c6/6 bb5/2 a/4 g/4 | f/6 g/2 a/4 d/4 | g/12 -/4`,
    end: "F/A Bbmaj7 Gm7 C7 | Dm7 Gm7,C7 F F", last: "-/4 c5/4 f/4 a/4 | c6/6 bb5/2 a/8 | -/4 bb4/4 d5/4 g/4 | bb/6 a/2 g/8 | f/4 a/4 d6/8 | c/3 bb5/1 a/4 bb/4 e6/4 | f/16 | -/16",
    roll: "0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1", stride: "R/4 R/4 V/4 w/4", kit: ["b---n---b-b-n---", "h-h-h-h-h-h-h-h-"], drums: SQUARE,
  });
};

const litE = () => {
  const HEAD = "f#5/4 a/8 | g/2 f#/2 e/8 | d/4 g/6 f#/2 | e/8 c#/2 d/2 | e/4 b/8 | a/2 g/2 f#/8";
  return everybody({
    name: "Every Chair Taken", where: "The tower, lit, if you left to The Empty Chair", tempo: 120, bar: 12, mode: "D E F# G A B C#",
    up: "Bm7 G A7sus4 A7", rise: "d5/4 f#/8 | g/4 b/8 | a/4 d6/8 | c#/6 b5/2 a/4",
    chords: "D A/C# G/B A7 | Em7 D/F# G A7", tune: `${HEAD} | g/4 b/6 g/2 | a/10 -/2`,
    end: "D A/C# G/B D/A | Em7 A7sus4,A7sus4,A7 D D", last: "f#5/4 a/8 | g/2 f#/2 e/8 | d/4 g/6 b/2 | a/10 f#/2 | g/4 b/8 | a/4 d6/4 c#/4 | d/12 | -/12",
    roll: "0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 2/1 3/1 2/1 1/1", stride: "R/4 V/4 w/4", kit: ["b---n---n---", "h-h-h-h-h-h-"], drums: ROUND,
  });
};

const litF = () => {
  const HEAD = "-/2 d5/2 g/2 b/4 a/2 | g/6 e/4 d/2 | -/2 e/2 g/2 c6/4 b5/2 | a/10 -/2 | -/2 b/2 c6/2 d/4 b5/2 | a5/2 b/2 g/2 e/6";
  return everybody({
    name: "The Whole Hall Humming", where: "The tower, lit, if you left to Humming in the Hall", tempo: 112, bar: 12, beat: 6, mode: "G A B C D E F#",
    up: "Em7 C D7sus4 D7", rise: "e5/6 g/6 | c/6 e/6 | d/6 g/6 | f#/4 a/2 c6/6",
    chords: "G Em7 Cmaj7 D | G/B Cmaj7 D/F# D7", tune: `${HEAD} | a/4 g/2 f#/4 d/2 | a/10 -/2`,
    end: "G/B Em7 Cmaj7 D7 | Em7 Cmaj7,D7 G G", last: "-/2 d5/2 g/2 b/4 a/2 | g/6 b/6 | -/2 e/2 g/2 c6/4 b5/2 | a/6 c6/6 | b5/4 g/2 e/4 g/2 | b/2 a/2 g/2 a/4 f#/2 | g/12 | -/12",
    roll: "0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 2/1 3/1 2/1 1/1", stride: "R/6 V/4 w/2", kit: ["b-----n---n-", "h-h-h-h-h-h-"], drums: { ...ROUND, crash: "z-----n---n-", fill: "b-----nnn-nn", big: "b-----q-QQQQ" },
  });
};

export const FRESH = { homeD, homeE, homeF, roadD, roadE, roadF, lit, litE, litF };
