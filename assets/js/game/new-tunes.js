/*
  The Long Road to Dawnspire: home and the road, started again.

  Three tunes for each, to choose from. The ones before them all did the same
  thing: a new note on the first beat of every bar, and nearly the same
  rhythm all the way through. People don't sing like that. These start late,
  hang on over the beat, and don't say every bar the same way.
*/

import { stroll, pad, under, thread, answer, play } from "./score.js?v=k3";

const friend = (lo, hi) => thread(lo, hi);

/* ---------- home, in a big stone hall ---------- */

// Up the steps, and wait at the top. Then the same from a step higher.
const homeD = () => {
  const UP = "-/4 a4/4 c5/4 f/4 | g/6 a/2 f/8 | -/4 bb4/4 d5/4 g/4 | a/6 bb/2 g/8 | -/4 c5/4 f/4 a/4 | c6/6 bb5/2 a/4 g/4";
  const A1 = `${UP} | f/6 g/2 a/4 d/4 | g/12 -/4`; const A2 = `${UP} | bb5/3 a/3 g/2 a/4 e/4 | f/12 -/4`;
  const B = "a5/4 d6/8 c/4 | bb5/6 a/2 bb/8 | g/4 c6/8 bb5/4 | a/6 g/2 a/8 | f/4 bb/8 a/4 | g/6 f/2 d/8 | -/4 e/4 g/4 bb/4 | a/8 g/4 -/4";
  const CA = "F Bbmaj7 Gm7 C7 | F/A Dm7 Bbmaj7 C7sus4,C7"; const CZ = "F Bbmaj7 Gm7 C7 | F/A Dm7 Gm7,C7 F";
  return stroll({
    name: "Up the Steps", where: "Home. Slow and grand, strings and a harp", by: "New", tempo: 80, bar: 16, mode: "F G A Bb C D E", hall: 1.45,
    intro: { chords: "F Bbmaj7 F C7sus4,C7" }, chip: ["harp", ["0/2 1/2 2/2 3/2 2/4 1/4", "0/2 1/2 2/2 3/2 -/4 2/4"], { n: 4 }], left: ["R/8 V/4 O/4", "R/8 V/4 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "strings" },
      { chords: CZ, tune: A2, by: "ocarina", and: { cello: [6, friend(50, 62)] } },
      { chords: "Dm Gm7 C7 F/A | Bbmaj7 Gm7 C7/E C7sus4,C7", tune: B, by: "flute", and: { cello: [6, under(12, { least: 4 })] } },
      { chords: CZ, tune: A2, by: "strings", and: { ocarina: [6, answer(76, 86, { least: 6 })], cello: [7, friend(50, 62)] } },
    ],
  });
};

// An old court dance in three. The long note's the second one.
const homeE = () => {
  const HEAD = "f#5/4 a/8 | g/2 f#/2 e/8 | d/4 g/6 f#/2 | e/8 c#/2 d/2 | e/4 b/8 | a/2 g/2 f#/8";
  const A1 = `${HEAD} | g/4 b/6 g/2 | a/10 -/2`; const A2 = `${HEAD} | g/2 f#/2 e/4 c#/4 | d/10 -/2`;
  const B = "b5/4 d6/8 | c#/2 b5/2 a/6 f#/2 | g/4 b/6 a/2 | f#/10 e/2 | d/4 f#/4 b/4 | a/6 g/2 e/4 | f#/2 g/2 a/4 c#6/4 | b5/6 a/4 -/2";
  const CA = "D A/C# G/B A7 | Em7 D/F# G A7"; const CZ = "D A/C# G/B A7 | Em7 D/F# Em7,A7,A7 D"; const CB = "Bm F#m7 Gmaj7 D/F# | Bm7 Em7 A7 A7sus4,A7";
  return stroll({
    name: "The Empty Chair", where: "Home. A slow court dance, in three", by: "New", tempo: 88, bar: 12, mode: "D E F# G A B C#", hall: 1.45,
    intro: { chords: "D G/B D A7" }, chip: ["harp", ["-/4 c/4 2/2 1/2", "-/4 c/4 c/4"]], left: ["R/8 V/4", "R/8 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "strings", and: { cello: [6, friend(50, 62)] } },
      { chords: CB, tune: B, by: "flute", and: { strings: [6, pad(55, 69, 2)] } },
      { chords: CA, tune: A1, by: "strings", and: { flute: [6, under(-3, { least: 4 })] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
  });
};

// Two swings to a bar, and it always comes in late, like somebody humming.
const homeF = () => {
  const HEAD = "-/2 d5/2 g/2 b/4 a/2 | g/6 e/4 d/2 | -/2 e/2 g/2 c6/4 b5/2 | a/10 -/2 | -/2 b/2 c6/2 d/4 b5/2 | a5/2 b/2 g/2 e/6";
  const A1 = `${HEAD} | a/4 g/2 f#/4 d/2 | a/10 -/2`; const A2 = `${HEAD} | -/2 a/2 b/2 a/4 f#/2 | g/10 -/2`;
  const B = "e5/6 g/4 f#/2 | e/2 f#/2 g/2 b/6 | d6/4 b5/2 a/4 g/2 | a/10 -/2 | c6/6 b5/4 a/2 | b/2 a/2 g/2 d/6 | eb/4 g/2 c6/4 a5/2 | -/2 a/2 g/2 f#/6";
  return stroll({
    name: "Humming in the Hall", where: "Home. Somebody humming, over a harp", by: "New", tempo: 84, bar: 12, beat: 6, mode: "G A B C D E F#", hall: 1.35,
    intro: { chords: "G Cmaj7 G D7" }, chip: ["harp", ["0/2 1/2 2/2 -/2 3/2 2/2", "0/2 1/2 2/2 -/2 2/2 1/2"], { n: 4 }], left: ["R/6 V/6", "R/6 V/4 w/2"],
    verses: [
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D/F# D7", tune: A1, by: "ocarina" },
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D7 G", tune: A2, by: "flute", and: { cello: [6, friend(50, 62)] } },
      { chords: "Em Em7/D G/B D | Cmaj7 G/B Cm6 D7", tune: B, by: "strings", and: { ocarina: [5, answer(76, 86, { least: 6 })] } },
      { chords: "G Em7 Cmaj7 D | G/B Cmaj7 D7 G", tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
  });
};

/* ---------- and out ---------- */

// Long, long, short. The big note comes early, and then it looks round.
const roadD = () => {
  const HEAD = "d5/3 e/3 a/2 f#/8 | -/2 e/2 a/2 g/2 f#/3 e/3 d/2 | b4/3 d5/3 g/2 f#/8 | -/2 d/2 e/2 f#/2 e/8 | d/3 e/3 a/2 b/8 | -/2 a/2 b/2 d6/2 b5/3 a/3 f#/2";
  const A1 = `${HEAD} | g/3 f#/3 d/2 b4/4 d5/4 | e/12 -/4`; const A2 = `${HEAD} | g/3 f#/3 e/2 f#/4 c#/4 | d/12 -/4`;
  const B = "f#5/6 g/6 a/4 | b/8 -/2 a/2 f#/2 d/2 | e/6 f#/6 g/4 | a/12 -/4 | b/6 a/6 d6/4 | c#/3 b5/3 a/2 f#/8 | g/6 a/6 b/4 | a/8 -/2 a4/2 b/2 c#5/2";
  const CA = "D D/F# Gmaj7 A7sus4 | D Bm7 G A7"; const CZ = "D D/F# Gmaj7 A7sus4 | D Bm7 Em7,A7 D";
  return stroll({
    name: "New Boots", where: "The road. Bright, with a skip in it", by: "New", tempo: 112, bar: 16, mode: "D E F# G A B C#", hall: 1.25,
    intro: { chords: "D Gmaj7 D A7sus4" }, chip: ["harp", ["-/2 1/2 2/2 3/2 -/2 3/2 2/2 1/2", "-/2 2/2 3/2 2/2 -/2 1/2 2/2 3/2"], { n: 4 }], left: ["R/6 V/6 O/4", "R/6 V/6 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "flute", and: { cello: [6, friend(50, 62)] } },
      { chords: "Bm7 G Em7 A | G F#m7 Em7 A7", tune: B, by: "strings", and: { keys: [6, play(["-/4 c/2' -/2 -/4 c/2' c/2'"], {}, { lo: 57, hi: 71, n: 3 })] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
  });
};

// Three quick steps and a long look, over and over, from somewhere new.
const roadE = () => {
  const HEAD = "c5/2 e/2 d/2 g/6 | -/2 e/2 d/2 e/4 c/2 | d/2 f/2 e/2 a/6 | -/2 f/2 e/2 d/6 | c/2 e/2 g/2 a/4 g/2 | c6/4 b5/2 g/4 e/2";
  const A1 = `${HEAD} | f/4 e/2 d/4 a4/2 | d5/10 -/2`; const A2 = `${HEAD} | f/4 e/2 d/4 b4/2 | c5/10 -/2`;
  const B = "a5/6 g/4 e/2 | f/6 c/6 | g/6 f/4 d/2 | e/10 -/2 | a/2 b/2 c6/2 b5/4 a/2 | g/4 e/2 c/6 | f/4 a/2 ab/4 f/2 | -/2 g/2 a/2 b/4 -/2";
  return stroll({
    name: "Round the Next Bend", where: "The road. Rolling along, flute and harp", by: "New", tempo: 112, bar: 12, beat: 6, mode: "C D E F G A B", hall: 1.3,
    intro: { chords: "C Fmaj7 C G7" }, chip: ["harp", ["-/2 1/2 2/2 -/2 3/2 2/2", "-/2 2/2 3/2 -/2 2/2 1/2"], { n: 4 }], left: ["R/4 V/2 O/4 V/2", "R/4 V/2 R/4 w/2"],
    verses: [
      { chords: "C C/E Dm7 G | C/E Am7 Dm7 G7", tune: A1, by: "flute" },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7,G7 C", tune: A2, by: "ocarina", and: { cello: [6, friend(50, 62)] } },
      { chords: "Am7 F G C/E | F C/E F,Fm G7", tune: B, by: "strings", and: { flute: [5, answer(76, 88, { least: 6 })] } },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7 G7", tune: A1, by: "strings", and: { ocarina: [6, under(-3, { least: 4 })] } },
      { chords: "C C/E Dm7 G | C/E Am7 Dm7,G7 C", tune: A2, by: "flute", and: { strings: [6, under(4, { least: 2 })], cello: [6, friend(50, 62)] } },
    ],
  });
};

// You've left, and there's somebody to find. It opens out in the middle.
const roadF = () => {
  const HEAD = "-/4 e5/2 f#/2 g/4 b/4 | a/6 g/2 f#/2 g/6 | -/4 d/2 e/2 f#/4 a/4 | g/6 f#/2 e/2 d/6 | -/4 c/2 e/2 g/4 c6/4 | b5/3 a/3 g/2 d/8";
  const A1 = `${HEAD} | -/4 e/2 f#/2 g/4 a/4 | f#/12 -/4`; const A2 = `${HEAD} | c6/3 b5/3 a/2 f#/4 d#/4 | e/12 -/4`;
  const B = "d6/8 b5/4 a/2 g/2 | a/3 b/3 g/2 e/8 | c6/8 a5/4 g/2 e/2 | f#/3 g/3 a/2 d/8 | -/4 b/2 c6/2 d/4 b5/4 | c6/3 b5/3 a/2 g/8 | a/4 g/2 f#/2 e/4 g/4 | f#/8 d#/4 -/4";
  const CA = "Em Cmaj7 D G/B | Cmaj7 G/B Am7 B7"; const CZ = "Em Cmaj7 D G/B | Cmaj7 G/B Am7,B7 Em";
  return stroll({
    name: "Somebody to Find", where: "The road. A bit wistful, then it opens out", by: "New", tempo: 104, bar: 16, mode: "E F# G A B C D", hall: 1.35,
    intro: { chords: "Em Cmaj7 G/B D" }, chip: ["harp", ["-/2 1/2 2/2 3/2 -/2 2/2 3/2 1/2", "-/2 1/2 3/2 2/2 -/2 1/2 2/2 3/2"], { n: 4 }], left: ["R/6 V/2 O/4 V/4", "R/6 V/2 O/4 w/4"],
    verses: [
      { chords: CA, tune: A1, by: "ocarina" },
      { chords: CZ, tune: A2, by: "strings", and: { cello: [6, friend(50, 62)] } },
      { chords: "G Em7 Am7 D7 | G Cmaj7 Am7 B7", tune: B, by: "flute", and: { strings: [6, pad(55, 70, 2)] } },
      { chords: CZ, tune: A2, by: "ocarina", and: { flute: [6, answer(78, 90, { least: 6 })], cello: [6, friend(50, 62)] } },
    ],
  });
};

export const FRESH = { homeD, homeE, homeF, roadD, roadE, roadF };
